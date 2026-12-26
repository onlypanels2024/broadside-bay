const test = require('node:test'), assert = require('node:assert');
const W = require('../functions/webshop.js');
const paid = (o = {}) => ({ id: 'cs_test_a1b2c3d4e5f6g7h8i9j0', payment_status: 'paid', currency: 'eur', amount_total: 399, metadata: { uid: 'gary123', item: 'pass', season: '2' }, ...o });
test('a paid pass is accepted for the captain who paid', () => assert.equal(W.sessionProblem(paid(), 'gary123', 'pass', 2), null));
test('refused: another captain, unpaid, wrong amount, wrong season, wrong item', () => {
  assert.match(W.sessionProblem(paid(), 'maria99', 'pass', 2), /someone else/);
  assert.match(W.sessionProblem(paid({ payment_status: 'unpaid' }), 'gary123', 'pass', 2), /not paid/);
  assert.match(W.sessionProblem(paid({ payment_status: 'no_payment_required' }), 'gary123', 'pass', 2), /not paid/);
  assert.match(W.sessionProblem(paid({ amount_total: 1 }), 'gary123', 'pass', 2), /wrong amount/);
  assert.match(W.sessionProblem(paid(), 'gary123', 'pass', 3), /another season/);
  assert.match(W.sessionProblem(paid(), 'gary123', 'lifetime', 2), /unknown product/);
});
test('test keys only work for testers; live keys for everyone; no key for nobody', () => {
  assert.equal(W.mayBuy('rk_test_x', 'a@b.com', 'A@b.com'), true);
  assert.equal(W.mayBuy('rk_test_x', 'a@b.com', 'c@d.com'), false);
  assert.equal(W.mayBuy('rk_test_x', '', ''), false);
  assert.equal(W.mayBuy('rk_live_x', '', 'c@d.com'), true);
  assert.equal(W.mayBuy('', 'a@b.com', 'a@b.com'), false);
});
test('the payment page: 3.99 euro with VAT included, Managed Payments, tied to the captain', () => {
  const p = W.sessionParams('gary123', 'pass', 3), pr = p.line_items[0].price_data;
  assert.equal(pr.unit_amount, 399); assert.equal(pr.tax_behavior, 'inclusive'); assert.equal(p.managed_payments.enabled, true);
  assert.deepEqual(p.metadata, { uid: 'gary123', item: 'pass', season: '3' }); assert.equal(p.payment_method_types, undefined);
});
test('Stripe events: only really paid ones become a buy request', () => {
  const ev = (type, o) => ({ type, data: { object: paid(o) } });
  assert.deepEqual(W.eventRequest(ev('checkout.session.completed')), { uid: 'gary123', req: { k: 'buy', id: 'pass', tok: 'cs_test_a1b2c3d4e5f6g7h8i9j0' } });
  assert.ok(W.eventRequest(ev('checkout.session.async_payment_succeeded')));
  assert.equal(W.eventRequest(ev('checkout.session.completed', { payment_status: 'unpaid' })), null);
  assert.equal(W.eventRequest(ev('checkout.session.async_payment_failed')), null);
  assert.equal(W.eventRequest(ev('checkout.session.completed', { metadata: { uid: '../saves/x', item: 'pass' } })), null);
});
let Stripe = null; try { Stripe = require('../functions/node_modules/stripe'); } catch (e) {}
test('a forged Stripe message is rejected, a signed one is accepted', { skip: !Stripe }, () => {
  const c = new Stripe('rk_test_' + 'x'.repeat(24)), sec = 'whsec_test', body = JSON.stringify({ id: 'evt_1', object: 'event', type: 'checkout.session.completed', data: { object: paid() } });
  assert.throws(() => c.webhooks.constructEvent(body, 't=1,v1=bad', sec));
  const h = c.webhooks.generateTestHeaderString({ payload: body, secret: sec });
  assert.ok(W.eventRequest(c.webhooks.constructEvent(body, h, sec)));
});

test('refunds: only a full refund counts, and only that season\'s pass is taken back', () => {
  const ev = (o, type = 'charge.refunded') => ({ type, data: { object: { payment_intent: 'pi_3AbCdEfGh12345', refunded: true, ...o } } });
  assert.equal(W.refundedPayment(ev()), 'pi_3AbCdEfGh12345');
  assert.equal(W.refundedPayment(ev({ refunded: false })), null);
  assert.equal(W.refundedPayment(ev({}, 'charge.succeeded')), null);
  assert.equal(W.refundedPayment(ev({ payment_intent: null })), null);
  assert.deepEqual(W.passSold(paid()), { uid: 'gary123', season: 2 });
  assert.equal(W.passSold(paid({ metadata: { uid: '../x', item: 'pass', season: '2' } })), null);
  assert.equal(W.passSold(undefined), null);
  const save = { gold: 500, pp: [1, 2], own: ['x'] };
  assert.deepEqual(W.takePass(save, 2), { gold: 500, pp: [1], own: ['x'] });
  assert.deepEqual(W.takePass({ gold: 5, pp: [2] }, 2), { gold: 5 });
  assert.deepEqual(save.pp, [1, 2]); assert.equal(W.takePass(null, 2), null);
});
