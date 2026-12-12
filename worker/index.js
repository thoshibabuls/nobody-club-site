// The Nobody Club: serves the static site and a small API backed by D1.
import { validJoin, validListing, validStage } from './validate.js';
import { accessEmail } from './access.js';

const HOUR = 3600e3;
const FIRST = 19; // the first number a public join can get
const LIMIT = 5; // posts per route, per visitor, per hour (RATE_LIMIT overrides, for local tests)

const SEC = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Resource-Policy': 'same-origin'
};
const out = (status, data, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...SEC, ...extra } });

async function sha(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function readJson(request) {
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return null;
  const text = await request.text();
  if (text.length > 8192) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; }
}

// Same-site check: a browser always sends Origin on a POST; refuse other sites.
function sameOrigin(request) {
  const o = request.headers.get('Origin');
  return !o || o === new URL(request.url).origin;
}

async function human(token, ip, env) {
  if (!env.TURNSTILE_SECRET) return false;
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const j = await r.json();
    return j.success === true;
  } catch { return false; }
}

async function limited(db, ipHash, route, max) {
  const since = Date.now() - HOUR;
  await db.prepare('DELETE FROM hits WHERE at < ?').bind(Date.now() - 24 * HOUR).run();
  const row = await db.prepare('SELECT COUNT(*) AS n FROM hits WHERE ip_hash = ? AND route = ? AND at > ?').bind(ipHash, route, since).first();
  if ((row?.n || 0) >= max) return true;
  await db.prepare('INSERT INTO hits (ip_hash, route, at) VALUES (?, ?, ?)').bind(ipHash, route, Date.now()).run();
  return false;
}

async function post(request, env, route, validate, save) {
  if (!sameOrigin(request)) return out(403, { ok: false, error: 'origin' });
  const body = await readJson(request);
  if (!body) return out(400, { ok: false, error: 'Send the form again.' });
  const v = validate(body);
  if (!v.ok) return out(400, { ok: false, field: v.field, error: v.error });
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const ipHash = await sha((env.IP_SALT || '') + '|' + ip);
  if (!(await human(body.token, ip, env))) return out(403, { ok: false, error: 'bot' });
  if (await limited(env.DB, ipHash, route, Number(env.RATE_LIMIT) || LIMIT)) return out(429, { ok: false, error: 'Too many tries. Wait an hour, or write to us.' });
  return save(v.value, ipHash);
}

const saveJoin = env => async (m, ipHash) => {
  // 001 is the founder and 002 to 018 are kept back, so the first public number is 019.
  const sql = 'INSERT INTO members (number, name, whatsapp, email, wants, guide, ip_hash) ' +
    'SELECT MAX(COALESCE(MAX(number), 0), ' + (FIRST - 1) + ') + 1, ?, ?, ?, ?, ?, ? FROM members RETURNING number';
  for (let i = 0; i < 2; i++) {
    try {
      const row = await env.DB.prepare(sql).bind(m.name, m.whatsapp, m.email, JSON.stringify(m.wants), m.guide, ipHash).first();
      return out(200, { ok: true, number: row.number });
    } catch (e) {
      const msg = String(e && e.message || e);
      if (/UNIQUE.*members\.whatsapp/i.test(msg)) return out(409, { ok: false, error: 'already' });
      if (!/UNIQUE|PRIMARY/i.test(msg) || i) throw e;
    }
  }
};

const saveListing = env => async (l, ipHash) => {
  await env.DB.prepare('INSERT INTO listings (name, whatsapp, email, crafts, area, languages, rate, link, ip_hash) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(l.name, l.whatsapp, l.email, JSON.stringify(l.crafts), l.area, l.languages, l.rate, l.link, ipHash).run();
  return out(200, { ok: true });
};

const saveStage = env => async (s, ipHash) => {
  await env.DB.prepare('INSERT INTO stage_requests (name, whatsapp, email, what, link, note, ip_hash) VALUES (?,?,?,?,?,?,?)')
    .bind(s.name, s.whatsapp, s.email, s.what, s.link, s.note, ipHash).run();
  return out(200, { ok: true });
};

async function publicListings(env) {
  const { results } = await env.DB.prepare(
    "SELECT id, name, crafts, area, languages, rate, link FROM listings WHERE status = 'approved' ORDER BY id DESC LIMIT 500").all();
  return out(200, results.map(r => ({ ...r, crafts: JSON.parse(r.crafts || '[]') })), { 'Cache-Control': 'public, max-age=60' });
}

// CSV with spreadsheet formula injection neutralised.
function csv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const cell = v => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  return [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\r\n');
}

const TABLES = { members: 'SELECT * FROM members ORDER BY number', listings: 'SELECT * FROM listings ORDER BY id DESC', stage: 'SELECT * FROM stage_requests ORDER BY id DESC' };

async function admin(request, env, path) {
  const who = await accessEmail(request, env);
  if (!who) return out(401, { ok: false, error: 'Sign in first.' });
  if (path === '/api/admin/data' && request.method === 'GET') {
    const [members, listings, stage] = await Promise.all(Object.values(TABLES).map(q => env.DB.prepare(q).all().then(r => r.results)));
    return out(200, { who, members, listings, stage });
  }
  if (path === '/api/admin/listing' && request.method === 'POST') {
    if (!sameOrigin(request)) return out(403, { ok: false, error: 'origin' });
    const b = await readJson(request);
    if (!b || !Number.isInteger(b.id) || !['pending', 'approved', 'hidden'].includes(b.status)) return out(400, { ok: false });
    await env.DB.prepare('UPDATE listings SET status = ? WHERE id = ?').bind(b.status, b.id).run();
    return out(200, { ok: true });
  }
  if (path === '/api/admin/export' && request.method === 'GET') {
    const t = new URL(request.url).searchParams.get('t');
    if (!TABLES[t]) return out(400, { ok: false });
    const { results } = await env.DB.prepare(TABLES[t]).all();
    return new Response(csv(results), { headers: { ...SEC, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="nobody-club-${t}.csv"` } });
  }
  return out(404, { ok: false });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    try {
      if (path.startsWith('/api/admin/')) return await admin(request, env, path);
      if (path === '/api/config' && request.method === 'GET') return out(200, { turnstile: env.TURNSTILE_SITE_KEY || '' }, { 'Cache-Control': 'public, max-age=300' });
      if (path === '/api/listings' && request.method === 'GET') return await publicListings(env);
      if (request.method === 'POST') {
        if (path === '/api/join') return await post(request, env, 'join', validJoin, saveJoin(env));
        if (path === '/api/listing') return await post(request, env, 'listing', validListing, saveListing(env));
        if (path === '/api/stage') return await post(request, env, 'stage', validStage, saveStage(env));
      }
      if (path.startsWith('/api/')) return out(404, { ok: false, error: 'Not here.' });
    } catch (e) {
      console.error(e);
      return out(500, { ok: false, error: 'Something broke on our side. Try again in a minute.' });
    }
    return env.ASSETS.fetch(request);
  }
};
