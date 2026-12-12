// Integration test against `npx wrangler dev --local --port 8788` with a fresh local D1.
// Run: node --test worker/api.test.mjs   (BASE env var overrides the address)
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.BASE || 'http://127.0.0.1:8788';
const TOKEN = 'XXXX.DUMMY.TOKEN.XXXX'; // Turnstile test secret accepts it
const stamp = Date.now().toString(36);
const send = (path, body, headers = {}) => fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

let n = 0; const phone = () => '9' + String(Date.now() % 1e8).padStart(8, '0') + (n++ % 10);

test('join hands out the next number from 19, and refuses the same WhatsApp twice', async () => {
  const wa = phone();
  const r1 = await send('/api/join', { name: 'Meera', whatsapp: wa, email: `meera-${stamp}@example.com`, wants: ['Films'], guide: true, token: TOKEN });
  assert.equal(r1.status, 200);
  const j1 = await r1.json();
  assert.ok(Number.isInteger(j1.number) && j1.number >= 19, 'number ' + j1.number);
  const r2 = await send('/api/join', { name: 'Meera again', whatsapp: '+91 ' + wa, token: TOKEN });
  assert.equal(r2.status, 409);
  const r3 = await send('/api/join', { name: 'Arjun', whatsapp: phone(), token: TOKEN });
  assert.equal((await r3.json()).number, j1.number + 1);
});

test('two joins at once get different numbers', async () => {
  const rs = await Promise.all([1, 2, 3].map(i => send('/api/join', { name: 'P' + i, whatsapp: phone(), token: TOKEN }).then(r => r.json())));
  const nums = rs.map(r => r.number);
  assert.equal(new Set(nums).size, 3, JSON.stringify(rs));
});

test('bad input is refused with the field named', async () => {
  const r = await send('/api/join', { name: 'X', whatsapp: '123', token: TOKEN });
  assert.equal(r.status, 400);
  assert.equal((await r.json()).field, 'whatsapp');
});

test('missing bot token is refused', async () => {
  const r = await send('/api/join', { name: 'X', whatsapp: phone() });
  assert.equal(r.status, 403);
});

test('another site cannot post', async () => {
  const r = await send('/api/join', { name: 'X', whatsapp: phone(), token: TOKEN }, { Origin: 'https://evil.example' });
  assert.equal(r.status, 403);
});

test('listings stay hidden until approved, and never show email', async () => {
  const name = 'Listing ' + stamp;
  const r = await send('/api/listing', { name, whatsapp: phone(), crafts: ['Rap'], rate: 'food', token: TOKEN });
  assert.equal(r.status, 200);
  let pub = await (await fetch(BASE + '/api/listings')).json();
  assert.ok(!pub.some(p => p.name === name));
  const data = await (await fetch(BASE + '/api/admin/data')).json(); // DEV_ADMIN on localhost
  const mine = data.listings.find(l => l.name === name);
  const a = await send('/api/admin/listing', { id: mine.id, status: 'approved' });
  assert.equal(a.status, 200);
  pub = await (await fetch(BASE + '/api/listings', { cache: 'no-store' })).json();
  const shown = pub.find(p => p.name === name);
  assert.ok(shown);
  assert.equal(shown.email, undefined);
  assert.equal(shown.whatsapp, undefined);
  assert.deepEqual(shown.crafts, ['Rap']);
});

test('stage request saves', async () => {
  const r = await send('/api/stage', { name: 'Sana', whatsapp: phone(), what: 'Guitar, 10 minutes', token: TOKEN });
  assert.equal(r.status, 200);
});

test('admin export neutralises formulas', async () => {
  await send('/api/stage', { name: '=HYPERLINK("x")', whatsapp: phone(), what: 'x', token: TOKEN });
  const t = await (await fetch(BASE + '/api/admin/export?t=stage')).text();
  assert.ok(t.includes(`"'=HYPERLINK`));
});

test('site files are served and private files are not', async () => {
  assert.equal((await fetch(BASE + '/')).status, 200);
  for (const p of ['/worker/index.js', '/wrangler.jsonc', '/.dev.vars', '/package.json', '/docs/superpowers/specs/2026-12-13-v11-design.md']) {
    const r = await fetch(BASE + p);
    const body = await r.text();
    assert.ok(!body.includes('TURNSTILE_SECRET=') && !body.includes('export default {'), p + ' leaked');
  }
});

test('rate limit stops a flood', async () => {
  let saw429 = false;
  for (let i = 0; i < 10 && !saw429; i++) {
    const r = await send('/api/stage', { name: 'Flood', whatsapp: phone(), what: 'x', token: TOKEN });
    if (r.status === 429) saw429 = true;
  }
  assert.ok(saw429);
});
