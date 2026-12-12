import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accessEmail } from './access.js';

const env = { ACCESS_TEAM: 'nobodyclub', ACCESS_AUD: 'aud123', DEV_ADMIN: '1' };

test('no token on the real domain: refused, even with DEV_ADMIN set', async () => {
  assert.equal(await accessEmail(new Request('https://thenobodyclub.com/api/admin/data'), env), null);
});

test('forged token: refused', async () => {
  const fake = btoa(JSON.stringify({ alg: 'none' })) + '.' + btoa(JSON.stringify({ email: 'x@y.z', aud: 'aud123' })) + '.sig';
  const r = new Request('https://thenobodyclub.com/api/admin/data', { headers: { 'Cf-Access-Jwt-Assertion': fake } });
  assert.equal(await accessEmail(r, env), null);
});

test('localhost dev bypass works only with DEV_ADMIN=1', async () => {
  assert.equal(await accessEmail(new Request('http://localhost:8788/x'), env), 'dev@localhost');
  assert.equal(await accessEmail(new Request('http://localhost:8788/x'), { ...env, DEV_ADMIN: '' }), null);
});
