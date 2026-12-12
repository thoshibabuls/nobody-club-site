// Verifies the Cloudflare Access login token on admin requests, so the admin API stays shut
// even if the Access rule in the dashboard were removed by mistake.

const b64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const json = bytes => JSON.parse(new TextDecoder().decode(bytes));

let certCache = { at: 0, keys: [] };

async function keys(team) {
  if (Date.now() - certCache.at < 3600e3 && certCache.keys.length) return certCache.keys;
  const r = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('certs ' + r.status);
  certCache = { at: Date.now(), keys: (await r.json()).keys || [] };
  return certCache.keys;
}

// Returns the signed-in email, or null.
export async function accessEmail(request, env) {
  if (env.DEV_ADMIN === '1' && new URL(request.url).hostname === 'localhost') return 'dev@localhost';
  if (env.DEV_ADMIN === '1' && new URL(request.url).hostname === '127.0.0.1') return 'dev@localhost';
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM || !env.ACCESS_AUD) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const head = json(b64url(parts[0])), body = json(b64url(parts[1]));
    if (head.alg !== 'RS256') return null;
    const jwk = (await keys(env.ACCESS_TEAM)).find(k => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
    if (!ok) return null;
    const now = Math.floor(Date.now() / 1000);
    const aud = Array.isArray(body.aud) ? body.aud : [body.aud];
    if (!aud.includes(env.ACCESS_AUD)) return null;
    if (body.iss !== `https://${env.ACCESS_TEAM}.cloudflareaccess.com`) return null;
    if (!body.exp || body.exp < now) return null;
    if (env.ADMIN_EMAILS && !env.ADMIN_EMAILS.split(',').map(s => s.trim().toLowerCase()).includes(String(body.email).toLowerCase())) return null;
    return body.email || null;
  } catch { return null; }
}
