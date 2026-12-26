// Broadside Bay referee running on Firebase. Every hit and every sinking is checked here
// before it counts. Phones show hits instantly; gold and kills only arrive once approved.
// It is also the only thing that changes online progress (gold, XP, upgrades, ships): phones
// send requests to /requests/<uid>, and the result is written to /saves/<uid>.
// Deployed automatically by .github/workflows/firebase.yml (project overboard-2104).
const { onValueCreated } = require('firebase-functions/v2/database');
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const W = require('./webshop.js');
const { setGlobalOptions } = require('firebase-functions/v2');
const logger = require('firebase-functions/logger');
const admin = require('firebase-admin');
const R = require('./referee');
const E = require('./economy');
const D = require('./drawcheck');
const crypto = require('crypto');

// ---- the No ads subscription: Google Play says whether it's paid, and until when ----
const APP_ID = 'com.broadsidebay.game', NOADS_SKU = 'noads_monthly';
let playAuth = null;
async function playSubUntil(token) {
  if (!playAuth) { const { GoogleAuth } = require('google-auth-library'); playAuth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }); }
  const client = await playAuth.getClient();
  const r = await client.request({ url: `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${APP_ID}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}` });
  const sub = r.data || {};
  const ok = ['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD', 'SUBSCRIPTION_STATE_CANCELED'].includes(sub.subscriptionState);
  const exp = Math.max(0, ...(sub.lineItems || []).filter(l => l.productId === NOADS_SKU).map(l => Date.parse(l.expiryTime) || 0));
  return { until: ok && exp > Date.now() ? exp : 0, state: sub.subscriptionState || '?' };
}
// a token from the phone (just bought) or the one kept from before (renewals); one subscription per Google account
async function noAdsCheck(db, uid, tok) {
  if (!(await isGoogle(uid))) return { pre: 'sign in with Google to use No ads' };
  const mine = (await db.ref(`ref/subs/${uid}`).get()).val();
  const token = typeof tok === 'string' && /^[A-Za-z0-9._-]{20,600}$/.test(tok) ? tok : mine && mine.tok;
  if (!token) return { pre: 'no subscription found' };
  const h = crypto.createHash('sha256').update(token).digest('hex').slice(0, 40);
  const owner = (await db.ref(`ref/subtok/${h}`).get()).val();
  if (owner && owner !== uid) return { pre: 'subscription belongs to another captain' };
  try {
    const v = await playSubUntil(token);
    await db.ref(`ref/subtok/${h}`).set(uid);
    await db.ref(`ref/subs/${uid}`).set({ tok: token, until: v.until, state: v.state, at: Date.now() });
    await db.ref('status/billing').set({ ok: true, at: Date.now() });
    return { opts: { noAdsUntil: v.until } };
  } catch (e) {
    const err = String(e && e.message || e).slice(0, 300);
    logger.error('google play check failed', { uid, err });
    let who = ''; try { who = (await (await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/email', { headers: { 'Metadata-Flavor': 'Google' } })).text()); } catch (x) {}
    await db.ref('status/billing').set({ ok: false, err, sa: who, at: Date.now() });
    return { pre: 'could not reach Google Play' };
  }
}

// ---- one-off purchases (Founder's Pack, Lifetime No ads, Season Pass): Google Play says whether each was paid
async function playProductPaid(sku, token) {
  if (!playAuth) { const { GoogleAuth } = require('google-auth-library'); playAuth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }); }
  const client = await playAuth.getClient();
  const r = await client.request({ url: `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${APP_ID}/purchases/products/${sku}/tokens/${encodeURIComponent(token)}` });
  return !!r.data && r.data.purchaseState === 0;   // 0 = paid (1 = cancelled, 2 = pending)
}
// each purchase token counts once, for one captain
async function buyCheck(db, uid, id, tok) {
  const P = E.STORE[id];
  if (!P) return { pre: 'unknown product' };
  if (!(await isGoogle(uid))) return { pre: 'sign in with Google to buy' };
  if (!(typeof tok === 'string' && /^[A-Za-z0-9._-]{20,600}$/.test(tok))) return { pre: 'no purchase found' };
  const h = crypto.createHash('sha256').update(tok).digest('hex').slice(0, 40);
  if ((await db.ref(`ref/buytok/${h}`).get()).val()) return { pre: 'purchase already used' };
  if (tok.startsWith('cs_')) {   // bought in the browser version, through Stripe
    try {
      const why = await stripeProblem(uid, id, tok);
      if (why) return { pre: why };
    } catch (e) {
      logger.error('stripe purchase check failed', { uid, id, err: String(e && e.message || e).slice(0, 300) });
      return { pre: 'could not reach Stripe' };
    }
    return { opts: { bought: { id } }, h };
  }
  try {
    if (!(await playProductPaid(P.sku, tok))) return { pre: 'purchase not paid (yet)' };
    await db.ref('status/billing').set({ ok: true, at: Date.now() });
  } catch (e) {
    const err = String(e && e.message || e).slice(0, 300);
    logger.error('google play purchase check failed', { uid, id, err });
    await db.ref('status/billing').set({ ok: false, err, at: Date.now() });
    return { pre: 'could not reach Google Play' };
  }
  return { opts: { bought: { id } }, h };
}

admin.initializeApp();
setGlobalOptions({ region: 'europe-west1', maxInstances: 10, memory: '256MiB' });

// ---- leaderboards (written only here, read by every signed-in captain)
// board/w<week>/<uid> = {n: name, s: ships sunk, g: gold earned, c: captains sunk} for this week (Monday to Sunday, UTC)
// board/all/<uid> = {n, xp, s} for Google captains (guests start over each time, so they only appear weekly)
const googleCache = new Map();
async function googleUser(uid) {
  if (googleCache.has(uid)) return googleCache.get(uid);
  let g = null;
  try { const u = await admin.auth().getUser(uid); if (u.providerData.some(p => p.providerId === 'google.com')) g = { name: (u.displayName || '').split(' ')[0] }; } catch (e) {}
  googleCache.set(uid, g); return g;
}
const isGoogle = async uid => !!(await googleUser(uid));
const cleanName = n => String(n || '').replace(/[^\p{L}\p{N} '_-]/gu, '').trim().slice(0, 16) || 'Captain';
async function boardAdd(db, uid, name, add, save) {
  const wk = E.weekOf(Date.now());
  await db.ref(`board/w${wk}/${uid}`).transaction(r => {
    const o = r || { s: 0, g: 0, c: 0 };
    o.n = name ? cleanName(name) : (o.n || 'Captain'); o.s = (o.s | 0) + (add.s | 0); o.g = (o.g | 0) + (add.g | 0); o.c = (o.c | 0) + (add.c | 0); return o;
  });
  if (add.s || add.g) {   // this season's board
    const sn = E.seasonAt(Date.now()).no;
    await db.ref(`board/s${sn}/${uid}`).transaction(r => { const o = r || { s: 0, g: 0 }; o.n = name ? cleanName(name) : (o.n || 'Captain'); o.s = (o.s | 0) + (add.s | 0); o.g = (o.g | 0) + (add.g | 0); return o; });
  }
  if (save && save.fleet && add.s) {
    const f = (await db.ref(`fleets/${save.fleet}`).get()).val();
    if (f) await db.ref(`board/f${wk}/${save.fleet}`).transaction(r => ({ n: f.n, tag: f.tag, s: ((r && r.s) | 0) + add.s }));
  }
  if (save && name && await isGoogle(uid)) await db.ref(`board/all/${uid}`).set({ n: cleanName(name), xp: save.xp | 0, s: save.sunk | 0 });
}

// ---- port battles: board/p<week>/<port>/<fleet> = {n, tag, s}
const holderCache = new Map();
async function portHolder(db, port, week) {
  const key = week + ':' + port, c = holderCache.get(key);
  if (c && Date.now() - c.at < 300000) return c.fid;
  let fid = null;
  try { const snap = await db.ref(`board/p${week}/${port}`).orderByChild('s').limitToLast(1).get(); snap.forEach(x => { fid = x.key; }); } catch (e) {}
  holderCache.set(key, { fid, at: Date.now() }); return fid;
}
async function portScore(db, fid, port, pts) {
  if (!fid || port < 0 || !pts) return;
  const f = (await db.ref(`fleets/${fid}`).get()).val(); if (!f) return;
  const ev = E.eventAt(Date.now()), mul = ev && ev.id === 'fleet2' ? 2 : 1;
  await db.ref(`board/p${E.weekOf(Date.now())}/${port}/${fid}`).transaction(r => ({ n: f.n, tag: f.tag, s: ((r && r.s) | 0) + pts * mul }));
  try {
    const wk = E.weekOf(Date.now()); let lead = null;
    const snap = await db.ref(`board/p${wk}/${port}`).orderByChild('s').limitToLast(1).get(); snap.forEach(x => { lead = x.key; });
    const prev = (await db.ref(`ref/portlead/${wk}/${port}`).get()).val();
    if (lead && lead !== prev) {
      await db.ref(`ref/portlead/${wk}/${port}`).set(lead);
      if (prev) {
        const lost = (await db.ref(`fleets/${prev}`).get()).val(), won = (await db.ref(`fleets/${lead}`).get()).val();
        const names = ['Port Solace', 'Coral Haven', 'Blackrock Harbour'];
        if (lost && won) await Promise.all(Object.keys(lost.m || {}).map(u => notify(db, u, 'Port battle!', `[${won.tag}] ${won.n} took the lead at ${names[port]}. Sail out and win it back!`)));
      }
    }
  } catch (e) { logger.warn('port lead check failed', { err: String(e && e.message || e) }); }
}

async function strike(db, uid, reason) {
  const res = await db.ref(`ref/strikes/${uid}`).transaction(n => (n || 0) + 1);
  const count = res.snapshot.val();
  await db.ref(`ref/log`).push({ uid, reason, at: Date.now() });
  logger.warn('referee strike', { uid, reason, count });
  if (count >= R.LIMITS.strikesToBan) {
    await db.ref(`banned/${uid}`).set(true);
    await db.ref(`players/${uid}`).remove();
    logger.warn('referee removed a player from online play', { uid });
  }
}

exports.refereeHit = onValueCreated('/hits/{id}', async (event) => {
  const db = admin.database();
  const hit = event.data.val();
  await event.data.ref.remove();
  if (!hit) return;
  const [s, v] = await Promise.all([db.ref(`players/${hit.s}`).get(), db.ref(`players/${hit.v}`).get()]);
  const shooter = s.val(), victim = v.val();
  if (typeof hit.s === 'string' && typeof hit.v === 'string') {
    const [fs, fv] = await Promise.all([db.ref(`saves/${hit.s}/fleet`).get(), db.ref(`saves/${hit.v}/fleet`).get()]);
    const inDuel = shooter && victim && shooter.du === hit.v && victim.du === hit.s;
    if (fs.val() && fs.val() === fv.val() && !inDuel) return;   // same fleet: no damage, no kill credit (unless they agreed to duel)
  }
  const verdict = R.judgeHit(hit, shooter, victim, Date.now());
  if (!verdict.ok) {
    if (verdict.strike) await strike(db, verdict.strike, verdict.reason);
    return;
  }
  const res = await db.ref(`ref/lives/${hit.v}`).transaction(life => R.addHit(life, hit));
  if (R.isGodMode(res.snapshot.val(), victim)) {
    await strike(db, hit.v, 'kept sailing after a sinking amount of damage');
    await db.ref(`ref/lives/${hit.v}/hits`).set(0);
  }
});

exports.refereeDeath = onValueCreated('/deaths/{id}', async (event) => {
  const db = admin.database();
  const death = event.data.val();
  await event.data.ref.remove();
  if (!death || typeof death.v !== 'string') return;
  const lifeRef = db.ref(`ref/lives/${death.v}`);
  const life = (await lifeRef.get()).val();
  await lifeRef.remove();
  await db.ref(`stats/${death.v}/deaths`).transaction(n => (n || 0) + 1);
  const vp = (await db.ref(`players/${death.v}`).get()).val() || {};
  const verdict = R.judgeDeath(death, life, Date.now());
  const kp = verdict ? (await db.ref(`players/${verdict.killer}`).get()).val() || {} : {};
  // a duel both captains agreed to: no gold lost, the winner gets the duel prize instead
  const duel = !!verdict && vp.du === verdict.killer && kp.du === death.v;
  // otherwise the captain who sank loses half the gold in their hold
  if (!duel) await db.ref(`saves/${death.v}`).transaction(s => E.applyDeath(s));
  else await db.ref(`saves/${death.v}`).transaction(s => { const o = E.norm(s); o.dn = (o.dn | 0) + 1; return o; });
  if (!verdict) return;
  const name = vp.n || 'a captain';
  if (duel) {
    await db.ref(`saves/${verdict.killer}`).transaction(s => E.applyDuelWin(s, Date.now()));
    await db.ref(`rewards/${verdict.killer}`).push({ g: E.DUEL.g, n: String(name).slice(0, 16), t: Date.now(), d: 1 });
    return;
  }
  const kres = await db.ref(`saves/${verdict.killer}`).transaction(s => E.applyPvpKill(s, Date.now()));
  const kname = kp.n;
  await portScore(db, kres.snapshot.val() && kres.snapshot.val().fleet, E.portNear(kp.x, kp.z), E.PORT_PTS.captain);
  await boardAdd(db, verdict.killer, kname, { s: 1, g: E.PVP.g, c: 1 }, kres.snapshot.val());
  // the reward itself is already in the killer's save; this just tells their phone to show a banner
  await db.ref(`rewards/${verdict.killer}`).push({ g: E.PVP.g, n: String(name).slice(0, 16), t: Date.now() });
  await db.ref(`stats/${verdict.killer}/kills`).transaction(n => (n || 0) + 1);
});

// Is this drawing allowed? Built-in rules first, then the AI. Returns {ok, why}.
async function judgeDrawing(db, uid, dw, reported) {
  if ((await db.ref(`ref/baddw/${dw}`).get()).val()) return { ok: false, why: 'this drawing has been removed before' };
  const rules = E.drawRules(dw);
  if (!rules.ok) return { ok: false, why: rules.why };
  try {
    const ai = await D.aiCheck(dw, reported);
    logger.info('drawing checked', { uid, dw, rude: ai.rude, what: ai.what, model: ai.model, overruled: ai.overruled || null, reported: !!reported });
    await db.ref('status/checker').set({ ok: true, model: ai.model, at: Date.now() });
    // the AI's description is only for our logs; players just see that it isn't allowed
    return ai.rude ? { ok: false, why: 'not allowed', what: ai.what } : { ok: true, why: '' };
  } catch (e) {
    logger.error('drawing checker failed', { uid, err: String(e && e.message || e) });
    await db.ref('status/checker').set({ ok: false, err: String(e && e.message || e).slice(0, 300), at: Date.now() });
    return { ok: false, why: 'checker offline', offline: true };
  }
}

// A captain's own drawing needs approving before it goes on a ship ('check' asks; 'look' with a drawing
// that hasn't been approved yet is checked first). Each captain gets a few checks an hour (the AI costs money).
async function checkFirst(db, uid, rid, dw) {
  const cur = E.norm((await db.ref(`saves/${uid}`).get()).val());
  if (cur.dok && cur.dok[dw]) return;
  let allowed = false;
  await db.ref(`saves/${uid}`).transaction(save => { const q = E.checkQuota(save, Date.now()); allowed = q.ok; return q.save; });
  const verdict = allowed ? await judgeDrawing(db, uid, dw, false) : { ok: false, why: 'too many drawings checked this hour' };
  await db.ref(`saves/${uid}`).transaction(save => E.applyCheck(save, dw, verdict.ok, verdict.why, Date.now()));
}

exports.refereeRequest = onValueCreated({ ref: '/requests/{uid}/{rid}', timeoutSeconds: 60 }, async (event) => {
  const db = admin.database();
  const { uid, rid } = event.params;
  const req = event.data.val();
  await event.data.ref.remove();
  if (!req) return;
  if ((await db.ref(`banned/${uid}`).get()).val()) return;
  const dw = typeof req.dw === 'string' && /^[0-9a-f]{64}$/.test(req.dw) ? req.dw : null;
  if (dw && (req.k === 'check' || (req.k === 'look' && typeof req.lk === 'string' && req.lk[6] === 'z'))) await checkFirst(db, uid, rid, dw);
  if (req.k === 'erase') { await eraseCaptain(db, uid); return; }
  if (req.k === 'fleet') { await fleetRequest(db, uid, rid, req); return; }
  if (req.k === 'check') {
    await db.ref(`saves/${uid}`).transaction(save => { const out = E.norm(save); out.last = save && typeof save.last === 'string' && save.last > rid ? save.last : rid; return out; });
    return;
  }
  const player = (await db.ref(`players/${uid}`).get()).val();
  // a kraken reward needs that kraken really sunk (shared health at 0) and this captain to have hit it
  let pre = null;
  if (req.k === 'kill' && req.e === 'kraken') {
    const kr = (await db.ref(`kraken/${req.id}`).get()).val(), sl = Number(req.id);
    const fresh = Number.isFinite(sl) && Math.abs(Date.now() - sl * E.KRAKEN.slot) < 1800000;
    if (!fresh || !kr || kr.hp > 0 || !kr.hits || (kr.hits[uid] | 0) < E.KRAKEN.minHits) pre = 'kraken not earned';
    if (fresh) await db.ref(`kraken/${sl - 3}`).remove();
  }
  // a shark reward needs a real shark window, its shared health at 0, and this captain to have hit it
  if (req.k === 'kill' && req.e === 'shark') {
    const sh = (await db.ref(`shark/${req.id}`).get()).val(), sl = Number(req.id);
    const fresh = Number.isFinite(sl) && Math.abs(Date.now() - sl * E.SHARK.slot) < 1800000 && E.sharkRises(sl);
    if (!fresh || !sh || sh.hp > 0 || !sh.hits || (sh.hits[uid] | 0) < E.SHARK.minHits) pre = 'shark not earned';
    if (Number.isFinite(sl)) await db.ref(`shark/${sl - 4}`).remove();
  }
  // a Season 3 sea monster: a real monster window, its shared health at 0, and this captain to have hit it
  if (req.k === 'kill' && req.e === 'seam') {
    const sm = (await db.ref(`seam/${req.id}`).get()).val(), sl = Number(req.id);
    const fresh = Number.isInteger(sl) && Math.abs(Date.now() - sl * E.SEAM.slot) < 1800000 && !!E.seamKind(sl);
    if (!fresh || !sm || sm.hp > 0 || !sm.hits || (sm.hits[uid] | 0) < E.SEAM.minHits) pre = 'monster not earned';
    if (Number.isInteger(sl)) await db.ref(`seam/${sl - 4}`).remove();
  }
  // Santa's Evil Helper: a real evening window, its shared health at 0, and this captain hit it at least ELF.minHits times
  if (req.k === 'kill' && req.e === 'elf') {
    const sl = Number(req.id), b = Number.isInteger(sl) ? (await db.ref(`elf/${sl}`).get()).val() : null;
    const start = sl * 86400000 + E.ELF.at, fresh = Number.isInteger(sl) && E.elfSlot(start) === sl && Date.now() >= start && Date.now() < start + E.ELF.life + 1800000;
    if (!fresh || !b || b.hp > 0 || !b.hits || (b.hits[uid] | 0) < E.ELF.minHits) pre = 'boss not earned';
    if (Number.isInteger(sl)) await db.ref(`elf/${sl - 2}`).remove();
  }
  // sinking near a port your fleet holds pays more
  let opts = null, port = -1, myFleet = null;
  if (req.k === 'kill' && player) {
    port = E.portNear(player.x, player.z);
    myFleet = (await db.ref(`saves/${uid}/fleet`).get()).val();
    if (port >= 0 && myFleet && (await portHolder(db, port, E.weekOf(Date.now()) - 1)) === myFleet) opts = { goldMul: E.PORT_BONUS };
  }
  // season reward: this captain must be in that season's top 10 (by ships sunk)
  if (req.k === 'season') {
    const n = Number(req.id); const top = [];
    try { const snap = await db.ref(`board/s${n}`).orderByChild('s').limitToLast(10).get(); snap.forEach(x => { top.push(x.key); }); } catch (e) {}
    if (Number.isInteger(n) && n < E.seasonAt(Date.now()).no && top.includes(uid)) opts = { ...(opts || {}), seasonTop: n };
  }
  if (req.k === 'noads') { const c = await noAdsCheck(db, uid, req.tok); if (c.pre) pre = c.pre; else opts = { ...(opts || {}), ...c.opts }; }
  let buyTok = null;
  if (req.k === 'buy') { const c = await buyCheck(db, uid, req.id, req.tok); if (c.pre) pre = c.pre; else { opts = { ...(opts || {}), ...c.opts }; buyTok = c.h; } }
  let verdict = null;
  const res = await db.ref(`saves/${uid}`).transaction(save => {
    verdict = pre ? { save: E.norm(save), ok: false, reason: pre } : E.processRequest(save, req, player, Date.now(), opts);
    const out = verdict.save;
    // tells the phone which of its requests have been dealt with
    out.last = save && typeof save.last === 'string' && save.last > rid ? save.last : rid;
    return out;
  });
  if (verdict && !verdict.ok) logger.info('request refused', { uid, k: req.k, reason: verdict.reason });
  if (verdict && verdict.ok && buyTok) await db.ref(`ref/buytok/${buyTok}`).set({ uid, id: req.id, at: Date.now() });
  // a repaired ship starts counting hits afresh (otherwise hits from before the repair look like ignoring damage)
  if (verdict && verdict.ok && (req.k === 'repair' || req.k === 'adfix')) await db.ref(`ref/lives/${uid}`).remove();
  if (verdict && verdict.ok && req.k === 'kill') await portScore(db, myFleet, port, E.PORT_PTS[req.e] || 0);
  if (verdict && verdict.ok && req.k === 'kill') await boardAdd(db, uid, player && player.n, { s: ['sloop', 'galleon', 'boss', 'fireship', 'merchant', 'kraken', 'shark', 'seam', 'elf'].includes(req.e) ? 1 : 0, g: E.KILL[req.e].g }, res.snapshot.val());
  else if (verdict && verdict.ok && (req.k === 'daily' || req.k === 'quest') && await isGoogle(uid)) await boardAdd(db, uid, player && player.n, {}, res.snapshot.val());
  if (verdict && verdict.strike) await strike(db, uid, 'claims: ' + verdict.reason);
});

// Another captain reported a drawing. The AI looks again (told it was reported); if it agrees, or three
// different captains report the same drawing, it is taken off the ship and can never be used again.
exports.refereeReport = onValueCreated({ ref: '/reports/{uid}/{rid}', timeoutSeconds: 60 }, async (event) => {
  const db = admin.database();
  const { uid } = event.params;
  const rep = event.data.val();
  await event.data.ref.remove();
  if (!rep || typeof rep.tg !== 'string' || !/^[0-9a-f]{64}$/.test(rep.dw || '') || rep.tg === uid) return;
  const dw = rep.dw;
  await db.ref(`ref/reports/${dw}/${uid}`).set(Date.now());
  const count = Object.keys((await db.ref(`ref/reports/${dw}`).get()).val() || {}).length;
  await db.ref('ref/log').push({ uid, reason: 'reported a drawing', target: rep.tg, dw, count, at: Date.now() });
  if ((await db.ref(`ref/baddw/${dw}`).get()).val()) return;
  let remove = count >= 3, why = remove ? 'reported by ' + count + ' captains' : '';
  if (!remove && count === 1) {   // one AI look per drawing is enough; more reports then count towards 3
    const v = await judgeDrawing(db, rep.tg, dw, true);
    if (!v.ok && !v.offline) { remove = true; why = v.what || v.why; }
  }
  if (!remove) return;
  await db.ref(`ref/baddw/${dw}`).set({ at: Date.now(), why, by: rep.tg });
  await db.ref(`saves/${rep.tg}`).transaction(s => (s ? E.removeDrawing(s, dw) : s));
  logger.warn('drawing removed', { target: rep.tg, dw, why });
  await strike(db, rep.tg, 'rude drawing: ' + why);
});

// ---- fleets: fleets/<id> = {n, tag, col, em, own, m: {uid: name}, at}; fleettags/<TAG> = id; saves/<uid>/fleet = id
async function fleetRequest(db, uid, rid, req) {
  let msg = { ok: false, why: 'unknown fleet request' };
  try { msg = await fleetDo(db, uid, req); } catch (e) { logger.error('fleet request failed', { uid, err: String(e && e.message || e) }); msg = { ok: false, why: 'something went wrong, try again' }; }
  await db.ref(`saves/${uid}`).transaction(save => {
    const out = E.norm(save); out.fmsg = { ok: !!msg.ok, why: String(msg.why || ''), t: Date.now() };
    out.last = save && typeof save.last === 'string' && save.last > rid ? save.last : rid; return out;
  });
}
async function fleetDo(db, uid, req) {
  const g = await googleUser(uid);
  if (!g) return { ok: false, why: 'sign in with Google to join a fleet' };
  const player = (await db.ref(`players/${uid}/n`).get()).val();
  const name = cleanName(player || g.name);
  const save = E.norm((await db.ref(`saves/${uid}`).get()).val());
  if (req.op === 'create') {
    const f = E.fleetForm(req); if (!f.ok) return f;
    const pre = E.fleetPay(save); if (!pre.ok) return pre;
    for (const t of [f.n, f.tag]) { let ai; try { ai = await D.aiCheckText('fleet name', t); } catch (e) { return { ok: false, why: 'the name checker is offline, try again later' }; }
      if (ai.rude) return { ok: false, why: 'that name is not allowed (' + ai.what + ')' }; }
    const fid = db.ref('fleets').push().key;
    const claim = await db.ref(`fleettags/${f.tag}`).transaction(cur => (cur ? undefined : fid));
    if (!claim.committed) return { ok: false, why: 'the tag ' + f.tag + ' is taken' };
    let paid = false;
    await db.ref(`saves/${uid}`).transaction(sv => { const r = E.fleetPay(sv); paid = r.ok; if (!r.ok) return undefined; r.save.fleet = fid; return r.save; });
    if (!paid) { await db.ref(`fleettags/${f.tag}`).remove(); return { ok: false, why: 'not enough gold' }; }
    await db.ref(`fleets/${fid}`).set({ n: f.n, tag: f.tag, col: f.col, em: f.em, own: uid, m: { [uid]: name }, at: Date.now() });
    return { ok: true, why: 'fleet founded' };
  }
  if (req.op === 'join') {
    if (save.fleet) return { ok: false, why: 'leave your fleet first' };
    const fid = String(req.fid || ''); if (!/^[A-Za-z0-9_-]{1,30}$/.test(fid)) return { ok: false, why: 'unknown fleet' };
    let full = false, gone = false;
    const res = await db.ref(`fleets/${fid}`).transaction(f => { gone = false; full = false; if (!f) { gone = true; return f; } const m = f.m || {}; if (Object.keys(m).length >= E.FLEET.max) { full = true; return undefined; } m[uid] = name; f.m = m; return f; });
    if (gone || !res.snapshot.val()) return { ok: false, why: 'that fleet no longer exists' };
    if (full) return { ok: false, why: 'that fleet is full' };
    await db.ref(`saves/${uid}/fleet`).set(fid);
    return { ok: true, why: 'joined ' + res.snapshot.val().n };
  }
  if (req.op === 'leave') {
    if (!save.fleet) return { ok: true, why: 'not in a fleet' };
    await leaveFleet(db, save.fleet, uid);
    return { ok: true, why: 'left the fleet' };
  }
  if (req.op === 'kick') {
    const who = String(req.who || ''); const f = save.fleet && (await db.ref(`fleets/${save.fleet}`).get()).val();
    if (!f || f.own !== uid) return { ok: false, why: 'only the fleet\'s founder can do that' };
    if (who === uid || !(f.m || {})[who]) return { ok: false, why: 'not in your fleet' };
    await leaveFleet(db, save.fleet, who);
    return { ok: true, why: 'captain removed' };
  }
  return { ok: false, why: 'unknown fleet request' };
}
async function leaveFleet(db, fid, uid) {
  const res = await db.ref(`fleets/${fid}`).transaction(f => {
    if (!f) return f; const m = f.m || {}; delete m[uid];
    if (!Object.keys(m).length) return null;
    f.m = m; if (f.own === uid) f.own = Object.keys(m)[0]; return f;
  });
  await db.ref(`saves/${uid}/fleet`).remove();
  if (!res.snapshot.exists()) {   // last captain left: the fleet and its tag are gone
    const tags = (await db.ref('fleettags').orderByValue().equalTo(fid).get()).val() || {};
    await Promise.all(Object.keys(tags).map(t => db.ref(`fleettags/${t}`).remove()));
  }
}

// ---- notifications (only for captains who switched them on: their phone saved a token under tokens/<uid>)
async function notify(db, uid, title, body) {
  try {
    const tok = (await db.ref(`tokens/${uid}`).get()).val();
    if (!tok || typeof tok.t !== 'string') return;
    await admin.messaging().send({ token: tok.t, notification: { title, body }, android: { priority: 'high', notification: { channelId: 'game' } } });
    await db.ref('status/notify').set({ ok: true, at: Date.now() });
  } catch (e) {
    const msg = String(e && e.message || e);
    logger.warn('notification failed', { uid, err: msg });
    if (/registration-token-not-registered|invalid-registration-token|not a valid FCM/i.test(msg)) await db.ref(`tokens/${uid}`).remove();
    else await db.ref('status/notify').set({ ok: false, err: msg.slice(0, 300), at: Date.now() });
  }
}
exports.notifyDuel = onValueCreated('/duelreq/{uid}/{from}', async (event) => {
  const m = event.data.val(); if (!m || m.ok) return;
  await notify(admin.database(), event.params.uid, 'Duel challenge!', `${cleanName(m.n)} challenges you to a duel in the arena.`);
});
exports.notifyCoop = onValueCreated('/coopreq/{uid}/{from}', async (event) => {
  const m = event.data.val(); if (!m || m.ok) return;
  await notify(admin.database(), event.params.uid, 'Wave battle invite', `${cleanName(m.n)} wants to fight a Wave battle with you.`);
});
exports.notifyFriend = onValueCreated('/friendreq/{uid}/{from}', async (event) => {
  const m = event.data.val(); if (!m) return;
  await notify(admin.database(), event.params.uid, 'Friend request', `${cleanName(m.n)} wants to be shipmates.`);
});

// ---- "Delete my online data": everything stored about this captain, then the sign-in account itself
async function eraseCaptain(db, uid) {
  try {
    const save = E.norm((await db.ref(`saves/${uid}`).get()).val());
    if (save.fleet) await leaveFleet(db, save.fleet, uid);
    const friends = (await db.ref(`friends/${uid}`).get()).val() || {};
    await Promise.all(Object.keys(friends).map(f => db.ref(`friends/${f}/${uid}`).remove()));
    const wk = E.weekOf(Date.now()), sn = E.seasonAt(Date.now()).no;
    const paths = [`saves/${uid}`, `players/${uid}`, `online/${uid}`, `stats/${uid}`, `tokens/${uid}`, `friends/${uid}`, `friendreq/${uid}`, `duelreq/${uid}`, `coopreq/${uid}`,
      `rewards/${uid}`, `requests/${uid}`, `board/all/${uid}`, `board/w${wk}/${uid}`, `board/w${wk - 1}/${uid}`, `board/s${sn}/${uid}`, `board/s${sn - 1}/${uid}`, `ref/lives/${uid}`, `ref/strikes/${uid}`];
    const sub = (await db.ref(`ref/subs/${uid}`).get()).val();
    if (sub && sub.tok) paths.push(`ref/subtok/${crypto.createHash('sha256').update(sub.tok).digest('hex').slice(0, 40)}`);
    paths.push(`ref/subs/${uid}`);
    await Promise.all(paths.map(p => db.ref(p).remove()));
    await admin.auth().deleteUser(uid).catch(() => {});
    logger.info('captain erased', { uid });
  } catch (e) { logger.error('erase failed', { uid, err: String(e && e.message || e) }); }
}

// ---- the browser version's shop (webshop.js). Without a Stripe key in the settings it simply says it is closed.
let stripeClient = null;
function stripe() {
  if (!process.env.STRIPE_KEY) return null;
  if (!stripeClient) { const Stripe = require('stripe'); stripeClient = new Stripe(process.env.STRIPE_KEY); }
  return stripeClient;
}
async function mayUseShop(uid) {
  if (!W.isTestKey(process.env.STRIPE_KEY)) return !!process.env.STRIPE_KEY;
  const u = await admin.auth().getUser(uid);
  return W.mayBuy(process.env.STRIPE_KEY, process.env.STRIPE_TESTERS, u.emailVerified ? u.email : '');
}
async function stripeProblem(uid, id, tok) {
  const c = stripe(); if (!c) return 'the web shop is closed';
  if (!(await mayUseShop(uid))) return 'test purchases are for testers only';
  return W.sessionProblem(await c.checkout.sessions.retrieve(tok), uid, id, E.seasonAt(Date.now()).no);
}
exports.webCheckout = onCall({ cors: ['https://broadsidebay.web.app'], maxInstances: 5 }, async (r) => {
  const uid = r.auth && r.auth.uid, id = r.data && r.data.id, db = admin.database();
  if (!uid || !(await isGoogle(uid))) throw new HttpsError('unauthenticated', 'Sign in with Google to buy.');
  if (!Object.hasOwn(W.ITEMS, id)) throw new HttpsError('invalid-argument', 'That item is not sold here.');
  if ((await db.ref(`banned/${uid}`).get()).val()) throw new HttpsError('permission-denied', 'This captain cannot buy.');
  const c = stripe();
  if (!c || !(await mayUseShop(uid))) throw new HttpsError('failed-precondition', 'The web shop is not open yet.');
  const now = Date.now(), n = E.seasonAt(now).no;
  if (((await db.ref(`saves/${uid}/pp`).get()).val() || []).includes(n)) throw new HttpsError('already-exists', "You already have this season's pass.");
  // at most one new payment page every 5 seconds per captain
  const t = await db.ref(`ref/webshop/${uid}`).transaction(v => (v && now - v < 5000 ? undefined : now));
  if (!t.committed) throw new HttpsError('resource-exhausted', 'One moment, then try again.');
  try { const s = await c.checkout.sessions.create(W.sessionParams(uid, id, n)); return { url: s.url }; }
  catch (e) { logger.error('stripe checkout failed', { uid, id, err: String(e && e.message || e).slice(0, 300) }); throw new HttpsError('unavailable', 'Could not open the payment page. You have not been charged.'); }
});
exports.stripeWebhook = onRequest({ maxInstances: 5 }, async (q, res) => {
  const c = stripe();
  if (!c || !process.env.STRIPE_WEBHOOK_SECRET) { res.status(503).send('closed'); return; }
  let ev;
  try { ev = c.webhooks.constructEvent(q.rawBody, q.get('stripe-signature'), process.env.STRIPE_WEBHOOK_SECRET); }
  catch (e) { res.status(400).send('bad signature'); return; }
  const pi = W.refundedPayment(ev);
  if (pi) {   // Stripe repeats messages, so each refund is only acted on once
    try {
      const db = admin.database(), seen = db.ref(`ref/refunds/${pi}`);
      if (!(await seen.get()).val()) {
        const sold = W.passSold((await c.checkout.sessions.list({ payment_intent: pi, limit: 1 })).data[0]);
        if (sold) await db.ref(`saves/${sold.uid}`).transaction(s => (s === null ? s : W.takePass(s, sold.season)));
        await seen.set({ at: Date.now(), uid: sold ? sold.uid : null, season: sold ? sold.season : null });
        logger.info('web shop refund', { pi, sold });
      }
    } catch (e) { logger.error('web shop refund failed', { pi, err: String(e && e.message || e).slice(0, 300) }); res.status(500).send('try again'); return; }
    res.status(200).send('ok'); return;
  }
  const w = W.eventRequest(ev);
  if (w) await admin.database().ref(`requests/${w.uid}`).push({ ...w.req, t: admin.database.ServerValue.TIMESTAMP });
  res.status(200).send('ok');
});

// ---- fan page: email the Broadside Bay inbox when an adventure waits for approval ----
const FM = require('./fanmail');
exports.fanPendingMail = onValueCreated('/fan/pending/{id}', async (event) => {
  try { await FM.sendFanMail(admin.database(), event.params.id, event.data.val() || {}, logger); }
  catch (e) { logger.error('fan mail failed', { id: event.params.id, err: String(e && e.message || e) }); }
});
