import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanText, isEmail, cleanInstagram, cleanUrl, validJoin, validListing, validStage } from './validate.js';

test('cleanText trims, collapses spaces, strips control chars, caps length', () => {
  assert.equal(cleanText('  Meera \n  Rao\u0000 ', 40), 'Meera Rao');
  assert.equal(cleanText('a'.repeat(300), 80).length, 80);
  assert.equal(cleanText(undefined, 10), '');
  assert.equal(cleanText('మీరా 🎤', 40), 'మీరా 🎤');
});

test('isEmail accepts normal addresses and rejects junk', () => {
  assert.ok(isEmail('meera@example.com'));
  assert.ok(isEmail('a.b+c@sub.example.co.in'));
  assert.ok(!isEmail('meera@'));
  assert.ok(!isEmail('meera example.com'));
  assert.ok(!isEmail('x@y'));
  assert.ok(!isEmail('a'.repeat(250) + '@example.com'));
});

test('cleanInstagram keeps a bare handle', () => {
  assert.equal(cleanInstagram('@Meera.Rao_'), 'meera.rao_');
  assert.equal(cleanInstagram('https://www.instagram.com/meera.rao/'), 'meera.rao');
  assert.equal(cleanInstagram('bad handle!'), null);
  assert.equal(cleanInstagram(''), '');
});

test('cleanUrl only allows http(s)', () => {
  assert.equal(cleanUrl('youtube.com/watch?v=1'), 'https://youtube.com/watch?v=1');
  assert.equal(cleanUrl('javascript:alert(1)'), null);
  assert.equal(cleanUrl(''), '');
});

test('validJoin', () => {
  const ok = validJoin({ name: ' Meera ', email: 'MEERA@Example.com', wants: ['Films', 'Nope', 'Poetry'], guide: true });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value, { name: 'Meera', email: 'meera@example.com', instagram: '', wants: ['Films', 'Poetry'], guide: 1 });
  assert.deepEqual(validJoin({ name: '', email: 'a@b.co' }), { ok: false, field: 'name', error: 'Add your name.' });
  assert.deepEqual(validJoin({ name: 'A', email: 'nope' }), { ok: false, field: 'email', error: 'Add an email we can reach you on.' });
  assert.equal(validJoin({ name: 'A', email: 'a@b.co', instagram: 'bad handle!' }).field, 'instagram');
});

test('validListing', () => {
  const ok = validListing({ name: 'Arjun', email: 'a@b.co', crafts: ['Stand up', 'Hacking'], rate: 'free', link: 'youtu.be/x' });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value.crafts, ['Stand up']);
  assert.equal(ok.value.link, 'https://youtu.be/x');
  assert.equal(validListing({ name: 'A', email: 'a@b.co', crafts: [], rate: 'free' }).field, 'crafts');
  assert.equal(validListing({ name: 'A', email: 'a@b.co', crafts: ['Rap'], rate: 'millions' }).field, 'rate');
});

test('validStage', () => {
  assert.equal(validStage({ name: 'Sana', email: 'a@b.co', what: 'Guitar, 10 min' }).ok, true);
  assert.equal(validStage({ name: 'Sana', email: 'a@b.co', what: '' }).field, 'what');
});
