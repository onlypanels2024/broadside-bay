// Fan page rules: anyone sends posts for review; only the Broadside Bay account approves them.
const test = require('node:test');
const assert = require('node:assert');
const targaryen = require('targaryen');
const rules = require('../database.rules.json');

const T0 = 1_700_000_000_000;
const TS = { '.sv': 'timestamp' };
const g = uid => ({ uid, token: { firebase: { sign_in_provider: 'google.com' }, email: uid + '@gmail.com', email_verified: true } });
const guest = uid => ({ uid, token: { firebase: { sign_in_provider: 'anonymous' } } });
const ADMIN = { uid: 'GARY', token: { firebase: { sign_in_provider: 'google.com' }, email: 'showfee.app@gmail.com', email_verified: true } };
const pic = n => 'data:image/jpeg;base64,' + 'A'.repeat(n);
const post = uid => ({ uid, n: 'Captain Jo', ti: 'My first kraken', st: 'We fought the kraken at dawn and won!', t: TS, th: { 0: pic(100) }, im: { 0: pic(1000) } });
const db0 = (data = {}) => targaryen.database(rules, data, T0);
const send = (db, auth, id, p, now = T0) => db.as(auth).update('/fan', { ['pending/' + id]: p, ['last/' + auth.uid]: TS }, { now });

test('a Google player can send a post for review', () => {
  assert.strictEqual(send(db0(), g('A'), 'p1', post('A')).allowed, true);
});
test('anyone can post without a Google account (hidden guest sign-in); signed-out cannot', () => {
  assert.strictEqual(send(db0(), guest('A'), 'p1', post('A')).allowed, true);
  assert.strictEqual(db0().as(null).write('/fan/pending/p1', post('A')).allowed, false);
});
test('guests still cannot see waiting posts or approve', () => {
  const db = send(db0(), guest('A'), 'p1', post('A')).newDatabase;
  assert.strictEqual(db.as(guest('A')).read('/fan/pending').allowed, false);
  assert.strictEqual(db.as(guest('A')).write('/fan/pending/p1', null).allowed, false);
});
test('cannot post as someone else, or without the 10-minute stamp', () => {
  assert.strictEqual(send(db0(), g('A'), 'p1', post('B')).allowed, false);
  assert.strictEqual(db0().as(g('A')).write('/fan/pending/p1', post('A'), { now: T0 }).allowed, false);
});
test('one post per 10 minutes', () => {
  const r = send(db0(), g('A'), 'p1', post('A'));
  assert.strictEqual(send(r.newDatabase, g('A'), 'p2', post('A'), T0 + 60_000).allowed, false);
  assert.strictEqual(send(r.newDatabase, g('A'), 'p2', post('A'), T0 + 600_000).allowed, true);
});
test('limits: 3 pictures, JPEG only, size and text length', () => {
  const p = post('A'); p.im = { 0: pic(10), 1: pic(10), 2: pic(10), 3: pic(10) };
  assert.strictEqual(send(db0(), g('A'), 'p1', p).allowed, false);
  const q = post('A'); q.im = { 0: 'data:image/png;base64,AAAA' };
  assert.strictEqual(send(db0(), g('A'), 'p1', q).allowed, false);
  const s = post('A'); s.im = { 0: pic(400001) };
  assert.strictEqual(send(db0(), g('A'), 'p1', s).allowed, false);
  const t = post('A'); t.st = 'x'.repeat(1501);
  assert.strictEqual(send(db0(), g('A'), 'p1', t).allowed, false);
  const u = post('A'); u.extra = 'x';
  assert.strictEqual(send(db0(), g('A'), 'p1', u).allowed, false);
});
test('players cannot see waiting posts or approve their own', () => {
  const db = send(db0(), g('A'), 'p1', post('A')).newDatabase;
  assert.strictEqual(db.as(g('A')).read('/fan/pending').allowed, false);
  assert.strictEqual(db.as(g('A')).write('/fan/approved/p1', { n: 'x', ti: 'abc', st: 'abcdefghijk', t: 1, th: { 0: pic(5) } }).allowed, false);
  assert.strictEqual(db.as(g('A')).write('/fan/pending/p1', null).allowed, false);
});
test('Gary approves: post goes public, waiting copy removed', () => {
  const db = send(db0(), g('A'), 'p1', post('A')).newDatabase;
  assert.strictEqual(db.as(ADMIN).read('/fan/pending').allowed, true);
  const r = db.as(ADMIN).update('/fan', {
    'approved/p1': { n: 'Captain Jo', ti: 'My first kraken', st: 'We fought the kraken at dawn and won!', t: T0, th: { 0: pic(100) } },
    'full/p1': { 0: pic(1000) }, 'pending/p1': null }, { now: T0 + 5000 });
  assert.strictEqual(r.allowed, true);
  assert.strictEqual(r.newDatabase.as(null).read('/fan/approved').allowed, true);
  assert.strictEqual(r.newDatabase.as(null).read('/fan/full/p1').allowed, true);
  assert.strictEqual(r.newDatabase.as(ADMIN).write('/fan/approved/p1', null).allowed, true);
});
test('a fan-page ban stops posting', () => {
  const db = db0({ fan: { banned: { A: true } } });
  assert.strictEqual(send(db, g('A'), 'p1', post('A')).allowed, false);
});
