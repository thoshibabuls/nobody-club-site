import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanText, isEmail, cleanInstagram, cleanUrl, cleanPhone, validJoin, validListing, validStage } from './validate.js';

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

test('cleanPhone keeps Indian mobile numbers as 91 + 10 digits', () => {
  assert.equal(cleanPhone('98765 43210'), '919876543210');
  assert.equal(cleanPhone('+91 98765-43210'), '919876543210');
  assert.equal(cleanPhone('09876543210'), '919876543210');
  assert.equal(cleanPhone('+44 7700 900123'), '447700900123');
  assert.equal(cleanPhone('12345'), null);
  assert.equal(cleanPhone(''), null);
});

test('validJoin: WhatsApp required, email optional, no Instagram', () => {
  const ok = validJoin({ name: ' Meera ', whatsapp: '98765 43210', email: 'MEERA@Example.com', wants: ['Films', 'Nope', 'Poetry'], guide: true, instagram: 'x' });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value, { name: 'Meera', whatsapp: '919876543210', email: 'meera@example.com', wants: ['Films', 'Poetry'], guide: 1 });
  assert.equal(validJoin({ name: 'A', whatsapp: '9876543210' }).value.email, '');
  assert.deepEqual(validJoin({ name: '', whatsapp: '9876543210' }), { ok: false, field: 'name', error: 'Add your name.' });
  assert.equal(validJoin({ name: 'A', whatsapp: '123' }).field, 'whatsapp');
  assert.equal(validJoin({ name: 'A', whatsapp: '9876543210', email: 'nope' }).field, 'email');
});

test('validListing', () => {
  const ok = validListing({ name: 'Arjun', whatsapp: '9876543210', crafts: ['Stand up', 'Hacking'], rate: 'free', link: 'youtu.be/x' });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value.crafts, ['Stand up']);
  assert.equal(ok.value.link, 'https://youtu.be/x');
  assert.equal(validListing({ name: 'A', whatsapp: '9876543210', crafts: [], rate: 'free' }).field, 'crafts');
  assert.equal(validListing({ name: 'A', crafts: ['Rap'], rate: 'free' }).field, 'whatsapp');
  assert.equal(validListing({ name: 'A', whatsapp: '9876543210', crafts: ['Rap'], rate: 'millions' }).field, 'rate');
});

test('validStage', () => {
  assert.equal(validStage({ name: 'Sana', whatsapp: '9876543210', what: 'Guitar, 10 min' }).ok, true);
  assert.equal(validStage({ name: 'Sana', whatsapp: '9876543210', what: '' }).field, 'what');
  assert.equal(validStage({ name: 'Sana', what: 'x' }).field, 'whatsapp');
});
