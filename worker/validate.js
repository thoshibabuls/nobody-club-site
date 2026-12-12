// Server-side checks for every form. The browser checks too, but only these count.

export const WANTS = ['Films', 'Plays', 'Comedy', 'Open mics', 'Music', 'Poetry', 'Workshops'];

export const CRAFTS = [
  'Acting (lead, supporting, theatre)', 'Junior artist', 'Dubbing and voice', 'Stand up', 'Improv',
  'Poetry and spoken word', 'Storytelling', 'Rap', 'Music (vocals, instruments, production)',
  'Writing (screen, stage, lyrics)', 'Direction', 'Assistant direction (1st AD, 2nd AD)',
  'Cinematography and camera', 'Editing', 'Colour', 'Sound (recording, design, mix)',
  'Production design and art', 'Costume', 'Makeup', 'Photography', 'Graphic design and posters',
  'Animation', 'Choreography and dance', 'Production and line producing', 'Casting'
];

export const RATES = ['free', 'food', 'paid'];

// Trim, drop control characters, collapse whitespace, cap by code points (so emoji and Telugu are not cut mid-character).
export function cleanText(v, max) {
  if (typeof v !== 'string') return '';
  const s = v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, max).join('').trim();
}

export function isEmail(v) {
  return typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

// A WhatsApp number as digits with the country code: 10-digit Indian numbers get 91 in front. null when not a number.
export function cleanPhone(v) {
  let d = String(v == null ? '' : v).replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : null;
}

// '' when empty, null when invalid, else a bare lower-case handle.
export function cleanInstagram(v) {
  let s = cleanText(v, 120);
  if (!s) return '';
  s = s.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
  return /^[a-zA-Z0-9._]{1,30}$/.test(s) ? s.toLowerCase() : null;
}

// '' when empty, null when not an http(s) link, else a normalised URL.
export function cleanUrl(v) {
  const s = cleanText(v, 300);
  if (!s) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!u.hostname.includes('.')) return null;
    return u.href.replace(/\/$/, u.pathname === '/' && !s.endsWith('/') ? '' : '/');
  } catch { return null; }
}

const fail = (field, error) => ({ ok: false, field, error });
const pick = (arr, allowed) => Array.isArray(arr) ? [...new Set(arr.filter(x => allowed.includes(x)))] : [];

function person(b) {
  const name = cleanText(b.name, 60);
  if (!name) return fail('name', 'Add your name.');
  const whatsapp = cleanPhone(b.whatsapp);
  if (!whatsapp) return fail('whatsapp', 'Add your WhatsApp number: 10 digits, or with the country code.');
  const email = cleanText(b.email, 254).toLowerCase();
  if (email && !isEmail(email)) return fail('email', 'Check the email, or leave it empty.');
  return { ok: true, name, whatsapp, email };
}

export function validJoin(b = {}) {
  const p = person(b); if (!p.ok) return p;
  return { ok: true, value: { name: p.name, whatsapp: p.whatsapp, email: p.email, wants: pick(b.wants, WANTS), guide: b.guide ? 1 : 0 } };
}

export function validListing(b = {}) {
  const p = person(b); if (!p.ok) return { ...p, error: p.field === 'name' ? 'Add the name you want to be found by.' : p.error };
  const crafts = pick(b.crafts, CRAFTS);
  if (!crafts.length) return fail('crafts', 'Pick at least one craft.');
  if (!RATES.includes(b.rate)) return fail('rate', 'Pick a rate. Free is as respected as paid.');
  const link = cleanUrl(b.link);
  if (link === null) return fail('link', 'Add a full web link, or leave it empty.');
  return { ok: true, value: { name: p.name, whatsapp: p.whatsapp, email: p.email, crafts, rate: b.rate, link,
    area: cleanText(b.area, 60), languages: cleanText(b.languages, 80) } };
}

export function validStage(b = {}) {
  const p = person(b); if (!p.ok) return p;
  const what = cleanText(b.what, 200);
  if (!what) return fail('what', 'Tell us what you do on stage.');
  const link = cleanUrl(b.link);
  if (link === null) return fail('link', 'Add a full web link, or leave it empty.');
  return { ok: true, value: { name: p.name, whatsapp: p.whatsapp, email: p.email, what, link, note: cleanText(b.note, 500) } };
}
