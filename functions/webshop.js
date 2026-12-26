'use strict';
// The browser version's shop: Stripe Checkout with Managed Payments (Stripe is the seller of record and handles VAT).
//  1. webCheckout  : a signed-in Google captain asks to buy; we make a Stripe payment page tied to that captain
//  2. stripeWebhook: Stripe tells us it was paid; we hand the referee an ordinary 'buy' request
//  3. stripePaid   : the referee asks Stripe itself whether that payment page was really paid, by this captain, for this item
// Test keys only work for the testers in STRIPE_TESTERS, so nobody can get a real pass with Stripe's test card.
const ITEMS = {
  pass: { name: 'Broadside Bay Season Pass', cents: 399, tax: 'txcd_10201003',
    desc: 'Unlocks the Season Pass rewards for the current season in Broadside Bay.' },
};
const BACK = 'https://broadsidebay.web.app/play/';
const isTestKey = k => /^(sk|rk)_test_/.test(k || '');
const testers = s => String(s || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
const mayBuy = (key, list, email) => !!key && (!isTestKey(key) || testers(list).includes(String(email || '').toLowerCase()));

function sessionParams(uid, id, season) {
  const it = ITEMS[id];
  return {
    mode: 'payment',
    managed_payments: { enabled: true },
    line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: it.cents, tax_behavior: 'inclusive',
      product_data: { name: `${it.name} (Season ${season})`, description: it.desc, tax_code: it.tax } } }],
    client_reference_id: uid,
    metadata: { uid, item: id, season: String(season) },
    integration_identifier: 'broadside_web_qkvmzwtr',
    success_url: BACK + '?paid={CHECKOUT_SESSION_ID}',
    cancel_url: BACK + '?paid=no',
  };
}
// null = fine, otherwise the reason the referee refuses
function sessionProblem(s, uid, id, season) {
  if (!s || !ITEMS[id]) return 'unknown product';
  const m = s.metadata || {};
  if (m.uid !== uid) return 'someone else paid for this';
  if (m.item !== id) return 'paid for something else';
  if (s.payment_status !== 'paid') return 'purchase not paid (yet)';
  if (s.currency !== 'eur' || s.amount_total !== ITEMS[id].cents) return 'wrong amount paid';
  if (id === 'pass' && m.season !== String(season)) return 'this pass was for another season';
  return null;
}
const PAID_EVENTS = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
// the 'buy' request to give the referee for a Stripe event, or null when there is nothing to do
function eventRequest(ev) {
  const s = ev && ev.data && ev.data.object;
  if (!s || !PAID_EVENTS.includes(ev.type) || s.payment_status !== 'paid') return null;
  const m = s.metadata || {};
  if (!m.uid || !/^[A-Za-z0-9_-]{6,128}$/.test(m.uid) || !ITEMS[m.item]) return null;
  return { uid: m.uid, req: { k: 'buy', id: m.item, tok: s.id } };
}
// ---- refunds: a pass that was fully refunded is taken back (rewards already claimed stay)
// the Stripe payment a full refund belongs to, or null
function refundedPayment(ev) {
  const c = ev && ev.type === 'charge.refunded' && ev.data && ev.data.object;
  const pi = c && c.refunded === true && (typeof c.payment_intent === 'string' ? c.payment_intent : c.payment_intent && c.payment_intent.id);
  return typeof pi === 'string' && /^pi_[A-Za-z0-9_]{8,80}$/.test(pi) ? pi : null;
}
// whose pass, for which season, from the payment page that sold it; null when it wasn't one of ours
function passSold(s) {
  const m = s && s.metadata || {}, n = Number(m.season);
  return m.item === 'pass' && /^[A-Za-z0-9_-]{6,128}$/.test(m.uid || '') && Number.isInteger(n) && n > 0 ? { uid: m.uid, season: n } : null;
}
// the save without that season's pass
function takePass(save, season) {
  if (!save || !Array.isArray(save.pp)) return save;
  const o = { ...save, pp: save.pp.filter(n => n !== season) };
  if (!o.pp.length) delete o.pp;
  return o;
}
module.exports = { refundedPayment, passSold, takePass, ITEMS, isTestKey, mayBuy, sessionParams, sessionProblem, eventRequest };
