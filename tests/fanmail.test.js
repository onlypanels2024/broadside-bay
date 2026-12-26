// Fan-page approval email: content and the no-password case.
const test = require('node:test');
const assert = require('node:assert');
const FM = require('../functions/fanmail');
const p = { n: 'Jo <b>', ti: 'Kraken at dawn', st: 'We won!', th: { 0: 'data:image/jpeg;base64,AAAA' }, im: { 0: 'x', 1: 'y' } };
test('email goes to the Broadside Bay inbox with the story and a link', () => {
  const m = FM.buildMail(p, 3);
  assert.strictEqual(m.to, 'showfee.app@gmail.com');
  assert.match(m.subject, /Kraken at dawn/);
  assert.match(m.text, /3 adventures are waiting/);
  assert.match(m.html, /fans\.html/);
  assert.match(m.html, /Jo &lt;b&gt;/);           // player text cannot inject HTML
  assert.strictEqual(m.attachments.length, 1);
});
test('no app password: nothing is sent and nothing breaks', async () => {
  delete process.env.GMAIL_APP_PASSWORD;
  const warns = [];
  const ok = await FM.sendFanMail({}, 'id1', p, { warn: (...a) => warns.push(a), info() {} });
  assert.strictEqual(ok, false); assert.strictEqual(warns.length, 1);
});
