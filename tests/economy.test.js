// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const E = require('../functions/economy.js');

const NOW = Date.UTC(2026, 9, 14, 12);   // a Wednesday in season 1 (Gold Rush): no weekend event, pirates at normal pay
const atSea = { x: 80, z: 60, al: 1, t: NOW - 500 };
const seaAt = t => ({ ...atSea, t: t - 300 });
const inPort = { x: 21, z: 0, al: 1, t: NOW - 500, dk: 1 };
const rich = (extra = {}) => ({ ...E.fresh(), gold: 20000, xp: 9500, ...extra });

test('sinking a pirate at sea pays gold, XP and counts the ship', () => {
  const r = E.processRequest(null, { k: 'kill', e: 'sloop' }, atSea, NOW);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual([r.save.gold, r.save.xp, r.save.sunk, r.save.earned], [70, 20, 1, 70]);
});

test('kill claims from a harbour, a missing or a sunk ship are refused', () => {
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'sloop' }, inPort, NOW).ok, false);
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'sloop' }, null, NOW).ok, false);
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'sloop' }, { ...atSea, al: 0 }, NOW).ok, false);
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'sloop' }, { ...atSea, t: NOW - 60000 }, NOW).ok, false);
});

test('a burst of kills is fine, but claiming faster than pirates appear is not', () => {
  let s = null, ok = 0;
  for (let i = 0; i < 20; i++) { const r = E.processRequest(s, { k: 'kill', e: 'sloop' }, atSea, NOW + i * 200); s = r.save; if (r.ok) ok++; }
  assert.strictEqual(ok, 12, 'the first 12 quick kills count, the rest are refused');
  // a minute later the bucket has refilled 8 kills' worth
  let later = 0;
  for (let i = 0; i < 10; i++) { const r = E.processRequest(s, { k: 'kill', e: 'sloop' }, seaAt(NOW + 64000 + i * 100), NOW + 64000 + i * 100); s = r.save; if (r.ok) later++; }
  assert.ok(later >= 8 && later <= 9, 'refilled about 8 kills, got ' + later);
});

test('spamming fake kills earns a strike', () => {
  let s = null, strikes = 0;
  for (let i = 0; i < 40; i++) { const r = E.processRequest(s, { k: 'kill', e: 'galleon' }, atSea, NOW + i * 10); s = r.save; if (r.strike) strikes++; }
  assert.ok(strikes >= 1);
});

test('bosses can only be claimed one per two minutes', () => {
  let r = E.processRequest(null, { k: 'kill', e: 'boss' }, atSea, NOW);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, 550);
  r = E.processRequest(r.save, { k: 'kill', e: 'boss' }, seaAt(NOW + 30000), NOW + 30000);
  assert.strictEqual(r.ok, false);
  r = E.processRequest(r.save, { k: 'kill', e: 'boss' }, seaAt(NOW + 125000), NOW + 125000);
  assert.strictEqual(r.ok, true);
});

test('upgrades: only in harbour, only if affordable, never past the maximum', () => {
  assert.strictEqual(E.processRequest(rich(), { k: 'up', id: 'reload' }, atSea, NOW).ok, false);
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 100 }, { k: 'up', id: 'reload' }, inPort, NOW).ok, false);
  let s = rich();
  for (let i = 0; i < 3; i++) { const r = E.processRequest(s, { k: 'up', id: 'reload' }, inPort, NOW); assert.strictEqual(r.ok, true); s = r.save; }
  assert.strictEqual(s.up.reload, 3);
  assert.strictEqual(s.gold, 20000 - 140 - 250 - 360);
  assert.strictEqual(E.processRequest(s, { k: 'up', id: 'reload' }, inPort, NOW).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'up', id: 'godmode' }, inPort, NOW).ok, false);
});

test('ships: need the rank and the gold, bought in harbour, switch only to owned ships', () => {
  const low = { ...E.fresh(), gold: 20000, xp: 100 };
  assert.strictEqual(E.processRequest(low, { k: 'ship', id: 'corvette' }, inPort, NOW).reason, 'rank too low');
  const poor = { ...E.fresh(), gold: 100, xp: 9999 };
  assert.strictEqual(E.processRequest(poor, { k: 'ship', id: 'frigate' }, inPort, NOW).reason, 'not enough gold');
  assert.strictEqual(E.processRequest(rich(), { k: 'ship', id: 'manowar' }, atSea, NOW).reason, 'not in harbour');
  const r = E.processRequest(rich(), { k: 'ship', id: 'manowar' }, inPort, NOW);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.save.ship, 'manowar'); assert.strictEqual(r.save.gold, 11000);
  const back = E.processRequest(r.save, { k: 'ship', id: 'brig' }, inPort, NOW);
  assert.strictEqual(back.ok, true); assert.strictEqual(back.save.gold, 11000);
});

test('tampered saves are cleaned up: unknown ships, impossible upgrades, negative gold', () => {
  const s = E.norm({ gold: -50, xp: 'lots', up: { hull: 99, reload: 2 }, ships: { yacht: true, frigate: true }, ship: 'yacht' });
  assert.deepStrictEqual([s.gold, s.xp, s.up.hull, s.up.reload, s.ships.yacht, s.ships.frigate, s.ship], [0, 0, 3, 2, undefined, true, 'brig']);
});

test('sinking costs half the gold in the hold; sinking a captain pays 150 gold and 120 XP', () => {
  assert.strictEqual(E.applyDeath({ ...E.fresh(), gold: 301 }).gold, 151);
  const k = E.applyPvpKill(E.fresh());
  assert.deepStrictEqual([k.gold, k.xp, k.sunk], [150, 120, 1]);
});

test('a reset starts a fresh voyage but keeps the kill-rate limiter', () => {
  let s = null;
  for (let i = 0; i < 12; i++) s = E.processRequest(s, { k: 'kill', e: 'sloop' }, atSea, NOW).save;
  const r = E.processRequest(s, { k: 'reset' }, null, NOW);
  assert.strictEqual(r.save.gold, 0);
  assert.strictEqual(E.processRequest(r.save, { k: 'kill', e: 'sloop' }, atSea, NOW).ok, false);
});

test('paint: starter colours for everyone, the rest by rank, drawings from Bosun', () => {
  const DW = '0f'.repeat(32);
  let r = E.processRequest(null, { k: 'look', lk: '1213001' }, null, NOW);
  assert.strictEqual(r.ok, true); assert.deepStrictEqual(r.save.paint, { lk: '1213001' });
  // gilded hull (index b = 11) needs Admiral
  assert.strictEqual(E.processRequest(null, { k: 'look', lk: 'b000001' }, null, NOW).ok, false);
  assert.strictEqual(E.processRequest({ ...E.fresh(), xp: 9000 }, { k: 'look', lk: 'b000001' }, null, NOW).ok, true);
  // own drawing needs rank 2 and a valid drawing
  assert.strictEqual(E.processRequest(null, { k: 'look', lk: '000100z', dw: DW }, null, NOW).ok, false);
  r = E.processRequest(E.applyCheck({ ...E.fresh(), xp: 300 }, DW, true, '', NOW), { k: 'look', lk: '000100z', dw: DW }, atSea, NOW);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.save.paint.dw, DW);
  assert.strictEqual(E.processRequest({ ...E.fresh(), xp: 300 }, { k: 'look', lk: '000100z', dw: 'xyz' }, null, NOW).ok, false);
  // a drawing is dropped when the emblem isn't the drawing
  assert.deepStrictEqual(E.processRequest(null, { k: 'look', lk: '0001003', dw: DW }, null, NOW).save.paint, { lk: '0001003' });
  // nonsense codes
  for (const lk of ['zzzzzzz', '000100', 42, '0001001x']) assert.strictEqual(E.processRequest(null, { k: 'look', lk }, null, NOW).ok, false);
});

test('a tampered save loses paint it could not have unlocked', () => {
  assert.strictEqual(E.norm({ xp: 0, paint: { lk: 'b000001' } }).paint, undefined);
  assert.deepStrictEqual(E.norm({ xp: 9999, paint: { lk: 'b000001' } }).paint, { lk: 'b000001' });
});

test('switching to a ship you own works from the main menu, but not out at sea', () => {
  const s = { ...E.fresh(), ships: { brig: true, frigate: true } };
  assert.strictEqual(E.processRequest(s, { k: 'ship', id: 'frigate' }, null, NOW).ok, true);
  assert.strictEqual(E.processRequest(s, { k: 'ship', id: 'frigate' }, inPort, NOW).ok, true);
  assert.strictEqual(E.processRequest(s, { k: 'ship', id: 'frigate' }, atSea, NOW).ok, false);
  // buying still needs the harbour
  assert.strictEqual(E.processRequest(rich(), { k: 'ship', id: 'frigate' }, null, NOW).ok, false);
});

test("the game's paint ranks match the referee's", () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src-artifact.html'), 'utf8');
  const m = src.match(/const PAINT_RANK=(\{.*?\});/);
  assert.ok(m, 'PAINT_RANK found in the game');
  assert.deepStrictEqual(JSON.parse(m[1]), E.PAINT_RANK);
  // and each palette in the game has exactly one rank per colour
  const pal = src.match(/const PAINT=\{([\s\S]*?)\n\};/)[1];
  for (const k of ['h', 't', 's', 'p', 'c', 'f']) {
    const row = pal.match(new RegExp('\\b' + k + ':\\[(.*?)\\]'))[1].split(',').length;
    assert.strictEqual(row, E.PAINT_RANK[k].length, 'slot ' + k);
  }
  const em = src.match(/const EMBLEMS=\[(.*?)\];/)[1].split(',').length;
  assert.strictEqual(em, E.PAINT_RANK.e.length);
});

const enc = f => { const b = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) b.push(f(x, y) ? 1 : 0); let h = ''; for (let k = 0; k < 64; k++) { let n = 0; for (let j = 0; j < 4; j++) n = n << 1 | b[k * 4 + j]; h += n.toString(16); } return h; };
const swas = (ox, oy, a, mir, th = 1) => (x, y) => { x = Math.floor((x - ox) / th); y = Math.floor((y - oy) / th); if (x < 0 || y < 0 || x > 2 * a || y > 2 * a) return false; if (mir) x = 2 * a - x; const c = a; return x === c || y === c || (y === 0 && x >= c) || (x === 2 * a && y >= c) || (y === 2 * a && x <= c) || (x === 0 && y <= c); };

test('built-in drawing rules catch swastikas of any size or direction, not ordinary shapes', () => {
  for (const a of [[3, 3, 4, 0], [1, 2, 6, 1], [5, 5, 2, 0], [0, 0, 3, 1, 2], [0, 0, 7, 0], [8, 1, 3, 1]]) assert.strictEqual(E.drawRules(enc(swas(...a))).ok, false, JSON.stringify(a));
  const ok = [
    (x, y) => (x === 2 || x === 8 || x === 14 || y === 2 || y === 8 || y === 14) && x >= 2 && x <= 14 && y >= 2 && y <= 14, // window
    (x, y) => (x === 8 && y > 3 && y < 13) || (y === 8 && x > 3 && x < 13), // plus
    (x, y) => Math.hypot(x - 7.5, y - 7.5) < 6 && Math.hypot(x - 7.5, y - 7.5) > 4, // ring
    (x, y) => x === y || x === 15 - y, // X
  ];
  for (const f of ok) assert.strictEqual(E.drawRules(enc(f)).ok, true);
  assert.strictEqual(E.drawRules('0'.repeat(64)).ok, false, 'empty');
});

test("the game's built-in drawing rules are the referee's, word for word", () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src-artifact.html'), 'utf8');
  const eco = require('fs').readFileSync(require('path').join(__dirname, '..', 'functions', 'economy.js'), 'utf8');
  const grab = t => t.slice(t.indexOf('/*DRAWRULES*/'), t.indexOf('/*ENDDRAWRULES*/'));
  assert.ok(grab(eco).length > 200);
  assert.strictEqual(grab(src), grab(eco));
});

test('a drawing can only go on a ship once the checker approved it', () => {
  const DW = enc((x, y) => x === y);
  let s = { ...E.fresh(), xp: 300 };
  assert.strictEqual(E.processRequest(s, { k: 'look', lk: '000100z', dw: DW }, null, NOW).reason, 'drawing not approved');
  s = E.applyCheck(s, DW, false, 'rude shape', NOW);
  assert.strictEqual(E.processRequest(s, { k: 'look', lk: '000100z', dw: DW }, null, NOW).ok, false);
  assert.deepStrictEqual([s.dchk.ok, s.dchk.why], [false, 'rude shape']);
  s = E.applyCheck(s, DW, true, 'a line', NOW);
  assert.strictEqual(E.processRequest(s, { k: 'look', lk: '000100z', dw: DW }, null, NOW).ok, true);
});

test('only the newest 12 approved drawings are kept, and a removed drawing comes off the ship', () => {
  let s = { ...E.fresh(), xp: 300 };
  for (let i = 0; i < 15; i++) s = E.applyCheck(s, i.toString(16).padStart(64, 'a'), true, '', NOW + i);
  assert.strictEqual(Object.keys(s.dok).length, 12);
  const DW = 'e'.padStart(64, 'a');
  s = E.processRequest(s, { k: 'look', lk: '000100z', dw: DW }, null, NOW).save;
  assert.strictEqual(s.paint.dw, DW);
  s = E.removeDrawing(s, DW);
  assert.deepStrictEqual(s.paint, { lk: '0001001' });
  assert.strictEqual(s.dok[DW], undefined);
});

test('drawing checks are limited per hour (the AI costs money)', () => {
  let s = null, ok = 0;
  for (let i = 0; i < 20; i++) { const q = E.checkQuota(s, NOW + i); s = q.save; if (q.ok) ok++; }
  assert.strictEqual(ok, E.CHECKS.perHour);
  assert.strictEqual(E.checkQuota(s, NOW + 3600001).ok, true);
});

const DAY = 86400000;
test('daily chest: once a day, bigger every day in a row, back to day 1 after a missed day', () => {
  const t0 = Math.floor(NOW / DAY) * DAY + 3600000;
  let s = null; const got = [];
  for (let d = 0; d < 9; d++) { const r = E.processRequest(s, { k: 'daily' }, null, t0 + d * DAY); assert.strictEqual(r.ok, true); got.push(r.g); s = r.save;
    assert.strictEqual(E.processRequest(s, { k: 'daily' }, null, t0 + d * DAY + 5000).ok, false, 'twice the same day'); }
  assert.deepStrictEqual(got, [100, 150, 200, 300, 400, 500, 750, 750, 750]);
  const r = E.processRequest(s, { k: 'daily' }, null, t0 + 10 * DAY);
  assert.strictEqual(r.g, 100, 'missed a day: streak starts again');
});

test('quests: progress comes from what the referee approved, rewards only once and only when finished', () => {
  // find a day whose quests include sinking sloops
  let day = Math.floor(NOW / DAY); while (!E.questsFor(day).some(q => E.QUESTS[q].id === 'sloops')) day++;
  const t = day * DAY + 1000, i = E.questsFor(day).findIndex(q => E.QUESTS[q].id === 'sloops'), Q = E.QUESTS[E.questsFor(day)[i]];
  let s = null;
  assert.strictEqual(E.processRequest(s, { k: 'quest', id: String(i) }, null, t).reason, 'quest not finished');
  for (let k = 0; k < Q.n; k++) s = E.processRequest(s, { k: 'kill', e: 'sloop' }, seaAt(t + k * 1000), t + k * 1000).save;
  assert.strictEqual(s.q.p[i], Q.n);
  const g0 = s.gold, r = E.processRequest(s, { k: 'quest', id: String(i) }, null, t + 20000);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, g0 + Q.g);
  assert.strictEqual(E.processRequest(r.save, { k: 'quest', id: String(i) }, null, t + 21000).reason, 'already claimed');
  // the next day is a fresh start
  assert.strictEqual(E.processRequest(r.save, { k: 'quest', id: String(i) }, null, t + DAY).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'quest', id: '7' }, null, t).ok, false);
});

test('sinking a captain counts towards the captain quest', () => {
  let day = Math.floor(NOW / DAY); while (!E.questsFor(day).some(q => E.QUESTS[q].id === 'captain')) day++;
  const i = E.questsFor(day).findIndex(q => E.QUESTS[q].id === 'captain');
  const s = E.applyPvpKill(null, day * DAY + 5);
  assert.strictEqual(s.q.p[i], 1);
});

test("the game's daily quest list is the referee's, word for word", () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src-artifact.html'), 'utf8');
  const eco = require('fs').readFileSync(require('path').join(__dirname, '..', 'functions', 'economy.js'), 'utf8');
  const grab = t => t.slice(t.indexOf('/*DAILYDEF*/'), t.indexOf('/*ENDDAILYDEF*/'));
  assert.ok(grab(eco).length > 200); assert.strictEqual(grab(src), grab(eco));
});

test('fleets: sensible names and tags only; founding needs Bosun and 500 gold, once', () => {
  assert.deepStrictEqual(E.fleetForm({ n: '  The  Black Tide ', tag: 'tide', col: 2, em: 2 }), { ok: true, n: 'The Black Tide', tag: 'TIDE', col: 2, em: 2 });
  assert.strictEqual(E.fleetForm({ n: 'ab', tag: 'TIDE', col: 2, em: 2 }).ok, false);
  assert.strictEqual(E.fleetForm({ n: 'Good name', tag: 'TOOLONG', col: 2, em: 2 }).ok, false);
  assert.strictEqual(E.fleetForm({ n: 'Good name', tag: 'OK', col: 99, em: 2 }).ok, false);
  assert.strictEqual(E.fleetForm({ n: 'Good name', tag: 'OK', col: 1, em: 0 }).ok, false);
  assert.strictEqual(E.fleetPay({ ...E.fresh(), gold: 900, xp: 100 }).ok, false, 'Deckhand');
  assert.strictEqual(E.fleetPay({ ...E.fresh(), gold: 400, xp: 300 }).ok, false, 'not enough gold');
  const r = E.fleetPay({ ...E.fresh(), gold: 900, xp: 300 }); assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, 400);
  assert.strictEqual(E.fleetPay({ ...r.save, fleet: 'abc' }).ok, false, 'already in one');
});

test('the Ironfang shark pays 1500 once per appearance, and its windows are rare but real', () => {
  let s = null;
  let r = E.processRequest(s, { k: 'kill', e: 'shark', id: '123' }, atSea, NOW); assert.strictEqual(r.ok, true); s = r.save;
  assert.strictEqual(s.gold, 1500); assert.strictEqual(s.ks.shark, 1); assert.strictEqual(s.sunk, 1);
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'shark', id: '123' }, seaAt(NOW + 700000), NOW + 700000).ok, false, 'same shark twice');
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'shark', id: '124' }, seaAt(NOW + 60000), NOW + 60000).ok, false, 'too soon');
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'shark', id: '124' }, seaAt(NOW + 700000), NOW + 700000).ok, true, 'the next shark pays');
  assert.strictEqual(E.norm(s).shl, '123');
  let n = 0; for (let i = 0; i < 6000; i++) if (E.sharkRises(i)) n++;
  assert.ok(n > 700 && n < 1300, 'about one window in six: ' + n);
});

test('sea events pay once per their gap; a kraken only once per appearance', () => {
  let s = null;
  let r = E.processRequest(s, { k: 'kill', e: 'treasure' }, atSea, NOW); assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, 600, 'Gold Rush season: treasure pays 50% more'); s = r.save;
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'treasure' }, seaAt(NOW + 30000), NOW + 30000).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'treasure' }, seaAt(NOW + 61000), NOW + 61000).ok, true);
  r = E.processRequest(s, { k: 'kill', e: 'kraken', id: '777' }, atSea, NOW); assert.strictEqual(r.ok, true); s = r.save;
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'kraken', id: '777' }, seaAt(NOW + 900000), NOW + 900000).ok, false, 'same kraken twice');
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'kraken', id: '778' }, seaAt(NOW + 900000), NOW + 900000).ok, true);
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'merchant' }, inPort, NOW).ok, false, 'not from a harbour');
});

test('Shark Hunter: the megalodon unlocks its title and the steel wake', () => {
  let s = E.processRequest(null, { k: 'kill', e: 'sloop' }, atSea, NOW).save;
  assert.strictEqual(E.processRequest(s, { k: 'title', id: 'shark' }, null, NOW).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '5000' }, null, NOW).ok, false, 'steel wake needs the megalodon');
  s = E.processRequest(s, { k: 'kill', e: 'shark', id: '42' }, seaAt(NOW + 1000), NOW + 1000).save;
  assert.strictEqual(E.processRequest(s, { k: 'title', id: 'shark' }, null, NOW + 2000).ok, true);
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '5000' }, null, NOW + 2000).ok, true);
});

test('launch week doubles gold for everything, then ends', () => {
  assert.strictEqual(E.eventAt(NOW), null, 'off until the dates are set');
  E.LAUNCH.from = NOW - 1000; E.LAUNCH.to = NOW + 7 * 86400000;
  try {
    assert.strictEqual(E.eventAt(NOW).id, 'launch');
    for (const k of ['sloop', 'kraken', 'shark', 'merchant']) assert.strictEqual(E.eventMul(k, NOW), 2, k);
    assert.notStrictEqual((E.eventAt(NOW + 8 * 86400000) || {}).id, 'launch', 'over after a week');
  } finally { E.LAUNCH.from = 0; E.LAUNCH.to = 0; }
});

test('achievements come from the referee\'s counts; titles and looks only once earned', () => {
  let s = null;
  assert.strictEqual(E.processRequest(s, { k: 'title', id: 'first' }, null, NOW).ok, false);
  s = E.processRequest(s, { k: 'kill', e: 'sloop' }, atSea, NOW).save;
  assert.strictEqual(s.ks.sloop, 1);
  let r = E.processRequest(s, { k: 'title', id: 'first' }, null, NOW); assert.strictEqual(r.ok, true); assert.strictEqual(r.save.title, 'first'); s = r.save;
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '0001' }, null, NOW).ok, true, 'parrot after first blood');
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '0201' }, null, NOW).ok, false, 'purple shot needs the kraken');
  s = E.processRequest(s, { k: 'kill', e: 'kraken', id: '5' }, seaAt(NOW + 1000), NOW + 1000).save;
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '2201' }, null, NOW).ok, true);
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '9999' }, null, NOW).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'title', id: 'admiral' }, null, NOW).ok, false);
  assert.strictEqual(E.applyDeath(s).dn, 1);
  assert.strictEqual(E.applyPvpKill(s).ks.captain, 1);
  assert.strictEqual(E.processRequest(s, { k: 'reset' }, null, NOW).save.ks.kraken, 1, 'the log survives a new voyage');
});

test("the game's achievements are the referee's, word for word", () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src-artifact.html'), 'utf8');
  const eco = require('fs').readFileSync(require('path').join(__dirname, '..', 'functions', 'economy.js'), 'utf8');
  const grab = t => t.slice(t.indexOf('/*ACHDEF*/'), t.indexOf('/*ENDACHDEF*/'));
  assert.ok(grab(eco).length > 500); assert.strictEqual(grab(src), grab(eco));
});

test('port battles: points only near a port; the holding fleet earns 25% more gold there', () => {
  assert.strictEqual(E.portNear(50, 0), 0); assert.strictEqual(E.portNear(175, -100), 1); assert.strictEqual(E.portNear(0, 150), -1);
  const r = E.processRequest(null, { k: 'kill', e: 'sloop' }, { ...atSea, x: 50, z: 0 }, NOW, { goldMul: E.PORT_BONUS });
  assert.strictEqual(r.save.gold, Math.round(70 * 1.25));
});

test('a duel win pays the duel prize and counts towards Duelist', () => {
  const s = E.applyDuelWin(E.fresh());
  assert.deepStrictEqual([s.gold, s.xp, s.ks.duel], [100, 60, 1]);
});

test('the starter reward is given once per captain, even after a new voyage', () => {
  let r = E.processRequest(null, { k: 'starter' }, null, NOW); assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, 300);
  assert.strictEqual(E.processRequest(r.save, { k: 'starter' }, null, NOW).ok, false);
  const reset = E.processRequest(r.save, { k: 'reset' }, null, NOW).save;
  assert.strictEqual(E.processRequest(reset, { k: 'starter' }, null, NOW).ok, false);
});

test('schooner costs 600 at Bosun; fire ships pay and count as ships', () => {
  const r = E.processRequest({ ...E.fresh(), gold: 700, xp: 300 }, { k: 'ship', id: 'schooner' }, inPort, NOW);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, 100);
  const k = E.processRequest(null, { k: 'kill', e: 'fireship' }, atSea, NOW);
  assert.deepStrictEqual([k.save.gold, k.save.sunk, k.save.ks.fireship], [120, 1, 1]);
});

test('Season 4 longships: for sale only in Rise of the Deep, kept for good', () => {
  const jan = Date.UTC(2027, 0, 6, 12), feb = Date.UTC(2027, 1, 17, 12), april = Date.UTC(2027, 3, 7, 12);
  const port = t => ({ ...inPort, t: t - 500 });
  const rich = { ...E.fresh(), gold: 10000, xp: 9000 };
  assert.strictEqual(E.processRequest(rich, { k: 'ship', id: 'karvi' }, port(jan), jan).ok, false, 'not before Season 4');
  let s = rich;
  for (const [id, price] of [['karvi', 750], ['snekkja', 2100], ['drakkar', 4600]]) {
    const r = E.processRequest(s, { k: 'ship', id }, port(feb), feb);
    assert.strictEqual(r.ok, true, id); assert.strictEqual(s.gold - r.save.gold, price, id + ' price'); s = r.save;
  }
  // ranks: Bosun / Quartermaster / Commodore
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 249 }, { k: 'ship', id: 'karvi' }, port(feb), feb).ok, false);
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 5499 }, { k: 'ship', id: 'drakkar' }, port(feb), feb).ok, false);
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 5500 }, { k: 'ship', id: 'drakkar' }, port(feb), feb).ok, true);
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 9000 }, { k: 'ship', id: 'snekkja' }, port(april), april).ok, false, 'not after Season 4');
  assert.strictEqual(E.norm(s).ships.drakkar, true);
});

test('season ships after their season: one Google Play purchase each, only once the season is over', () => {
  const jan = Date.UTC(2027, 0, 6, 12), feb = Date.UTC(2027, 1, 17, 12);
  const buy = (sv, id, t, ok = true) => E.processRequest(sv, { k: 'buy', id }, null, t, ok ? { bought: { id } } : undefined);
  const port = t => ({ ...inPort, t: t - 500 });
  // in Season 4 the canoes are no longer sold for gold
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 9000 }, { k: 'ship', id: 'outrigger' }, port(feb), feb).ok, false);
  // during their own season they can't be bought with money
  assert.strictEqual(buy(E.fresh(), 'sh_drua', jan).ok, false, 'still on sale for gold');
  // not without Google Play's word
  assert.strictEqual(buy(E.fresh(), 'sh_drua', feb, false).ok, false);
  // after the season: each canoe once, no rank or harbour needed, the ship you're sailing doesn't change
  let s = E.fresh();
  for (const [id, ship] of [['sh_outrigger', 'outrigger'], ['sh_drua', 'drua'], ['sh_doublecanoe', 'doublecanoe']]) {
    const r = buy(s, id, feb); assert.strictEqual(r.ok, true, id); assert.strictEqual(E.norm(r.save).ships[ship], true); assert.strictEqual(E.norm(r.save).ship, 'brig'); s = r.save;
  }
  assert.strictEqual(buy(s, 'sh_outrigger', feb).ok, false, 'already own it');
  // and then it can be sailed like any owned ship
  assert.strictEqual(E.processRequest(s, { k: 'ship', id: 'doublecanoe' }, port(feb), feb).ok, true);
  assert.deepStrictEqual(Object.keys(E.STORE).filter(k => E.STORE[k].ship).map(k => E.STORE[k].sku), ['ship_outrigger', 'ship_drua', 'ship_double_canoe']);
});

test('Season 3 canoes: for sale only in the Voyagers season, kept for good', () => {
  const jan = Date.UTC(2027, 0, 6, 12), march = Date.UTC(2027, 2, 3, 12);
  const port = t => ({ ...inPort, t: t - 500 });
  const rich = { ...E.fresh(), gold: 10000, xp: 9000 };
  // too early: not for sale before the season
  assert.strictEqual(E.processRequest(rich, { k: 'ship', id: 'outrigger' }, port(NOW), NOW).ok, false);
  // in the season: prices 700 / 1,900 / 4,200
  let s = rich;
  for (const [id, price] of [['outrigger', 700], ['drua', 1900], ['doublecanoe', 4200]]) {
    const r = E.processRequest(s, { k: 'ship', id }, port(jan), jan);
    assert.strictEqual(r.ok, true, id); assert.strictEqual(s.gold - r.save.gold, price, id + ' price'); s = r.save;
  }
  // rank still counts
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 0 }, { k: 'ship', id: 'doublecanoe' }, port(jan), jan).ok, false);
  // after the season: no new sales, but your own canoe is still yours to sail
  assert.strictEqual(E.processRequest({ ...E.fresh(), gold: 9000, xp: 9000 }, { k: 'ship', id: 'drua' }, port(march), march).ok, false);
  const sw = E.processRequest(s, { k: 'ship', id: 'outrigger' }, port(march), march);
  assert.strictEqual(sw.ok, true); assert.strictEqual(sw.save.ship, 'outrigger');
  assert.strictEqual(E.norm(sw.save).ships.doublecanoe, true, 'kept in the save');
  // the season pass items for season 3
  assert.strictEqual(E.XTI.find(x => x.id === 's3cap').ti, 'Navigator');
  assert.strictEqual(E.COS.trail[9].n, 'Wayfinder wake');
});

test('Woven sails: a Season 3 pass reward (step 8), and a 5th look digit only if owned', () => {
  assert.deepStrictEqual(E.passReward(3, 7, true), { o: 's3sail' }, 'Season 3 pass step 8 gives the sails');
  assert.deepStrictEqual(E.passReward(3, 7, false), { g: 250 }, 'the free reward at step 8 stays gold');
  assert.deepStrictEqual(E.passReward(2, 7, true), { g: 800 }, 'Season 2 is unchanged');
  assert.deepStrictEqual(E.passReward(1, 7, true), { g: 800 }, 'Season 1 is unchanged');
  const none = { ...E.fresh() }, own = { ...E.fresh(), own: ['s3sail'] };
  assert.strictEqual(E.cosOk(none, '0000'), true); assert.strictEqual(E.cosOk(none, '00001'), false, 'not owned');
  assert.strictEqual(E.cosOk(own, '00001'), true); assert.strictEqual(E.cosOk(own, '00002'), false, 'no such sail');
  // claiming it on the pass through the referee
  const jan = Date.UTC(2027, 0, 20, 12), n = E.seasonAt(jan).no;
  const s = { ...E.fresh(), pp: [n], px: { n, x: 3000 } };
  const r = E.processRequest(s, { k: 'pass', id: 'p7' }, null, jan);
  assert.strictEqual(r.ok, true); assert.ok(r.save.own.includes('s3sail'));
  assert.strictEqual(E.processRequest(r.save, { k: 'cos', cx: '00001' }, null, jan).save.cx, '00001');
});

test('seasons and weekend events', () => {
  const sat = Date.UTC(2026, 9, 17, 12), wed = Date.UTC(2026, 9, 14, 12);
  assert.strictEqual(E.seasonAt(wed).no, 1); assert.strictEqual(E.seasonAt(wed).id, 'gold');
  assert.strictEqual(E.seasonAt(Date.UTC(2026, 10, 25)).id, 'xmas', 'season 2 (Christmas) after six weeks');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 0, 6)).id, 'voyagers', 'season 3 is the Voyagers');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 0, 3, 23)).id, 'xmas', 'Christmas runs to the end of 3 January');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 1, 14, 22)).id, 'voyagers', 'Voyagers runs to the end of 14 February');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 1, 15, 0, 1)).id, 'deep', 'season 4 is Rise of the Deep, from 15 February');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 1, 17)).no, 4);
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 2, 28, 22)).id, 'deep', 'Rise of the Deep runs to the end of 28 March');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 2, 31)).id, 'kraken', 'Kraken Season comes next');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 4, 12)).id, 'ghost');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 5, 23)).id, 'storm');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 7, 4)).id, 'gold', 'the cycle carries on after the one-off seasons');
  assert.strictEqual(E.seasonAt(Date.UTC(2027, 8, 15)).id, 'kraken');
  // every season number is used once and in order, from now to 2030
  let last = 0; for (let t = Date.UTC(2026, 9, 12, 12); t < Date.UTC(2030, 0, 1); t += 86400000) { const n = E.seasonAt(t).no; assert.ok(n === last || n === last + 1, 'season ' + n + ' after ' + last); last = n; }
  assert.strictEqual(E.eventAt(wed), null); assert.ok(E.eventAt(sat));
  // a double gold weekend doubles a sloop's pay
  let t = sat; while (E.eventAt(t).id !== 'gold2') t += 7 * 86400000;
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'sloop' }, { ...atSea, t: t - 300 }, t).save.gold, 140);
  // season reward only for a referee-confirmed top 10 place, once
  assert.strictEqual(E.processRequest(null, { k: 'season', id: '1' }, null, NOW).ok, false);
  const r = E.processRequest(null, { k: 'season', id: '1' }, null, NOW, { seasonTop: 1 }); assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold, 1000);
  assert.strictEqual(E.processRequest(r.save, { k: 'season', id: '1' }, null, NOW, { seasonTop: 1 }).ok, false);
});

test("the game's seasons are the referee's, word for word", () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src-artifact.html'), 'utf8');
  const eco = require('fs').readFileSync(require('path').join(__dirname, '..', 'functions', 'economy.js'), 'utf8');
  const grab = t => t.slice(t.indexOf('/*SEASONDEF*/'), t.indexOf('/*ENDSEASONDEF*/'));
  assert.ok(grab(eco).length > 500); assert.strictEqual(grab(src), grab(eco));
});

test('video rewards: gold a few times a day, chest doubled once after opening it, no ads only when Google Play confirms', () => {
  const now = Date.UTC(2026, 9, 13, 12); let s = E.fresh();
  assert.equal(E.processRequest(s, { k: 'chest2' }, null, now).ok, false);
  s = E.processRequest(s, { k: 'daily' }, null, now).save;
  let r = E.processRequest(s, { k: 'chest2' }, null, now); assert.ok(r.ok); s = r.save;
  assert.equal(E.processRequest(s, { k: 'chest2' }, null, now).ok, false);
  const g0 = s.gold;
  for (let i = 0; i < E.ADS.perDay; i++) { r = E.processRequest(s, { k: 'adgold' }, null, now); assert.ok(r.ok); s = r.save; }
  assert.equal(s.gold - g0, E.ADS.perDay * E.ADS.gold);
  assert.equal(E.processRequest(s, { k: 'adgold' }, null, now).ok, false);
  assert.ok(E.processRequest(s, { k: 'adgold' }, null, now + 86400000).ok);   // a new day
  assert.equal(E.processRequest(s, { k: 'noads' }, null, now).ok, false);
  r = E.processRequest(s, { k: 'noads' }, null, now, { noAdsUntil: now + 30 * 86400000 }); assert.ok(r.ok); assert.equal(E.norm(r.save).na, now + 30 * 86400000);
  r = E.processRequest(r.save, { k: 'noads' }, null, now, { noAdsUntil: 0 }); assert.equal(E.norm(r.save).na, undefined);
  assert.ok(E.processRequest(E.processRequest(s, { k: 'reset' }, null, now).save, { k: 'adgold' }, null, now).ok === false);   // a new voyage doesn't reset the daily limit
});

test('each ship keeps its own upgrades: a new ship starts with none, an old one gets its own back', () => {
  const full = { hull: 3, sails: 3, reload: 3, triple: 1, broadside: 1 };
  let s = rich({ up: { ...full }, ships: { brig: true }, ship: 'brig' });
  // buy a frigate: it starts bare, the brig's upgrades are put away
  let r = E.processRequest(s, { k: 'ship', id: 'frigate' }, inPort, NOW);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.save.ship, 'frigate');
  assert.deepStrictEqual(r.save.up, { hull: 0, sails: 0, reload: 0, triple: 0, broadside: 0 });
  assert.deepStrictEqual(r.save.ups.brig, full);
  // upgrade the frigate's sails once
  r = E.processRequest(r.save, { k: 'up', id: 'sails' }, inPort, NOW);
  assert.strictEqual(r.save.up.sails, 1);
  // back to the brig: its own upgrades come back, the frigate's are kept
  r = E.processRequest(r.save, { k: 'ship', id: 'brig' }, inPort, NOW);
  assert.deepStrictEqual(r.save.up, full);
  assert.deepStrictEqual(r.save.ups, { frigate: { hull: 0, sails: 1, reload: 0, triple: 0, broadside: 0 } });
  // and to the frigate again
  r = E.processRequest(r.save, { k: 'ship', id: 'frigate' }, inPort, NOW);
  assert.strictEqual(r.save.up.sails, 1);
  assert.deepStrictEqual(r.save.ups.brig, full);
  // upgrades can't be smuggled onto ships you don't own, or above the maximum
  const bad = E.norm({ ...r.save, ups: { manowar: full, brig: { hull: 99 } } });
  assert.strictEqual(bad.ups.manowar, undefined);
  assert.strictEqual(bad.ups.brig.hull, 3);
  // a captain from before this change: the ship being sailed keeps its upgrades, other owned ships start bare
  const old = E.norm({ ...E.fresh(), gold: 5000, xp: 9500, up: { ...full }, ships: { brig: true, frigate: true }, ship: 'frigate' });
  assert.deepStrictEqual(old.up, full);
  r = E.processRequest(old, { k: 'ship', id: 'brig' }, inPort, NOW);
  assert.deepStrictEqual(r.save.up, { hull: 0, sails: 0, reload: 0, triple: 0, broadside: 0 });
});

test('a spare treasure map pays 40 gold, no XP, at most once every 30 seconds', () => {
  let r = E.processRequest(null, { k: 'kill', e: 'map' }, atSea, NOW);
  assert.strictEqual(r.ok, true);assert.deepStrictEqual([r.save.gold, r.save.xp, r.save.sunk], [40, 0, 0]);
  const s = r.save;
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'map' }, seaAt(NOW + 10000), NOW + 10000).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'map' }, seaAt(NOW + 31000), NOW + 31000).ok, true);
});

test('shop: Founder\'s Pack, Lifetime No ads and Season Pass only with a purchase Google Play confirmed', () => {
  const ok = id => ({ bought: { id } });
  let r = E.processRequest(null, { k: 'buy', id: 'founder' }, null, NOW, null);
  assert.strictEqual(r.ok, false);                                     // no confirmation, nothing
  r = E.processRequest(null, { k: 'buy', id: 'founder' }, null, NOW, ok('pass'));
  assert.strictEqual(r.ok, false);                                     // confirmed for something else
  r = E.processRequest(null, { k: 'buy', id: 'founder' }, null, NOW, ok('founder'));
  assert.strictEqual(r.ok, true); assert.deepStrictEqual([r.save.own, r.save.gold], [['founder'], 2000]);
  assert.strictEqual(E.processRequest(r.save, { k: 'buy', id: 'founder' }, null, NOW, ok('founder')).ok, false);   // only once
  // Founder title and looks
  let s = r.save;
  assert.strictEqual(E.processRequest(s, { k: 'title', id: 'founder' }, null, NOW).ok, true);
  assert.strictEqual(E.processRequest(null, { k: 'title', id: 'founder' }, null, NOW).ok, false);
  assert.strictEqual(E.processRequest(s, { k: 'cos', cx: '6400' }, null, NOW).ok, true);
  assert.strictEqual(E.processRequest(null, { k: 'cos', cx: '6400' }, null, NOW).ok, false);
  assert.strictEqual(E.norm({ title: 'founder' }).title, undefined);    // can't be written in without owning it
  // Lifetime No ads: survives the monthly subscription check finding nothing
  r = E.processRequest(s, { k: 'buy', id: 'lifetime' }, null, NOW, ok('lifetime'));
  assert.strictEqual(r.save.na, E.NA_LIFETIME);
  r = E.processRequest(r.save, { k: 'noads' }, null, NOW, { noAdsUntil: 0 });
  assert.strictEqual(r.save.na, E.NA_LIFETIME);
  // a new voyage keeps everything bought
  r = E.processRequest(r.save, { k: 'reset' }, null, NOW);
  assert.deepStrictEqual([r.save.own, r.save.na], [['founder', 'lifetime'], E.NA_LIFETIME]);
});

test('Season Pass: XP this season climbs the steps; pass rewards need the pass; each claimed once; a new season starts over', () => {
  const n = E.seasonAt(NOW).no;
  let s = E.fresh();
  for (let i = 0; i < 4; i++) s = E.processRequest(s, { k: 'kill', e: 'galleon' }, seaAt(NOW + i * 60000), NOW + i * 60000).save;
  assert.deepStrictEqual(s.px, { n, x: 200 });
  assert.strictEqual(E.processRequest(s, { k: 'pass', id: 'f0' }, null, NOW).ok, false);          // 200 < 300
  s = E.norm({ ...s, px: { n, x: 1600 } });
  let r = E.processRequest(s, { k: 'pass', id: 'f4' }, null, NOW);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.save.gold - s.gold, 200);
  assert.strictEqual(E.processRequest(r.save, { k: 'pass', id: 'f4' }, null, NOW).ok, false);    // once
  assert.strictEqual(E.processRequest(r.save, { k: 'pass', id: 'f5' }, null, NOW).ok, false);    // 1,600 < 1,800
  assert.strictEqual(E.processRequest(r.save, { k: 'pass', id: 'p4' }, null, NOW).ok, false);    // no pass
  r = E.processRequest(r.save, { k: 'buy', id: 'pass' }, null, NOW, { bought: { id: 'pass' } });
  assert.deepStrictEqual(r.save.pp, [n]);
  assert.strictEqual(E.processRequest(r.save, { k: 'buy', id: 'pass' }, null, NOW, { bought: { id: 'pass' } }).ok, false);
  r = E.processRequest(r.save, { k: 'pass', id: 'p4' }, null, NOW);
  assert.strictEqual(r.ok, true);
  const item = E.passReward(n, 4, true);
  if (item.o) { assert.ok(r.save.own.includes(item.o)); assert.strictEqual(E.processRequest(r.save, { k: 'title', id: item.o }, null, NOW).ok, true); }
  // next season: XP, claims and the pass start over
  const later = NOW + 7 * 7 * 86400000, n2 = E.seasonAt(later).no;
  assert.ok(n2 > n);
  assert.strictEqual(E.processRequest(r.save, { k: 'pass', id: 'f0' }, null, later).ok, false);
  const q = E.processRequest(r.save, { k: 'daily' }, null, later).save;
  assert.deepStrictEqual(q.px, { n: n2, x: 10 });
  assert.strictEqual(E.passReward(99, 9, true).g, E.PASS.swap);         // a season without its own items pays gold
});

test('repair video every 5 minutes, free chest every 4 hours', () => {
  let r = E.processRequest(null, { k: 'adfix' }, null, NOW);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(E.processRequest(r.save, { k: 'adfix' }, null, NOW + 200000).ok, false);
  assert.strictEqual(E.processRequest(r.save, { k: 'adfix' }, null, NOW + 300000).ok, true);
  r = E.processRequest(null, { k: 'adchest' }, null, NOW);
  assert.deepStrictEqual([r.ok, r.save.gold], [true, 150]);
  assert.strictEqual(E.processRequest(r.save, { k: 'adchest' }, null, NOW + 3 * 3600000).ok, false);
  assert.strictEqual(E.processRequest(r.save, { k: 'adchest' }, null, NOW + 4 * 3600000).ok, true);
});

test('Christmas: presents pay more, New Year doubles gold, Advent calendar, Santa\'s Evil Helper', () => {
  const xm = Date.UTC(2026, 11, 2, 12), at = { ...atSea };
  // presents (treasure) pay 50% more in the Christmas season
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'treasure' }, { ...at, t: xm - 300 }, xm).save.gold, 600);
  // New Year party: double gold, Malta time (31 Dec 00:00 to 2 Jan 00:00)
  assert.notStrictEqual((E.eventAt(Date.UTC(2026, 11, 30, 22, 59)) || {}).id, 'newyear');
  assert.strictEqual(E.eventAt(Date.UTC(2026, 11, 30, 23, 1)).id, 'newyear');
  assert.strictEqual(E.eventAt(Date.UTC(2027, 0, 1, 22, 59)).id, 'newyear');
  const ny = Date.UTC(2026, 11, 31, 12);
  assert.strictEqual(E.processRequest(null, { k: 'kill', e: 'sloop' }, { ...at, t: ny - 300 }, ny).save.gold, 140);
  // Advent: one door a day, 1-24 December, Malta time
  assert.strictEqual(E.processRequest(null, { k: 'advent' }, null, Date.UTC(2026, 10, 30, 12)).ok, false, 'not before December');
  let s = E.fresh(), r = E.processRequest(s, { k: 'advent' }, null, Date.UTC(2026, 10, 30, 23, 30));
  assert.ok(r.ok, 'midnight in Malta opens door 1'); assert.strictEqual(r.g, 100); s = r.save;
  assert.strictEqual(E.processRequest(s, { k: 'advent' }, null, Date.UTC(2026, 11, 1, 20)).ok, false, 'once a day');
  assert.strictEqual(E.processRequest(s, { k: 'advent' }, null, Date.UTC(2026, 11, 25, 12)).ok, false, 'closed after the 24th');
  for (let d = 2; d <= 20; d++) { r = E.processRequest(s, { k: 'advent' }, null, Date.UTC(2026, 11, d, 12)); assert.ok(r.ok); s = r.save; }
  assert.ok(E.owns(s, 'star'), '20 doors win the Star shot'); assert.strictEqual(E.norm(s).av, (1 << 20) - 1);
  r = E.processRequest(s, { k: 'reset' }, null, Date.UTC(2026, 11, 21, 12)); assert.strictEqual(r.save.av, (1 << 20) - 1, 'a new voyage keeps the calendar');
  // Santa's Evil Helper: 8pm Malta (19:00 UTC) for 15 minutes, December only
  assert.strictEqual(E.elfSlot(Date.UTC(2026, 11, 5, 19, 5)), Math.floor(Date.UTC(2026, 11, 5) / 86400000));
  assert.strictEqual(E.elfSlot(Date.UTC(2026, 11, 5, 19, 16)), -1); assert.strictEqual(E.elfSlot(Date.UTC(2026, 10, 30, 19, 5)), -1);
  const bt = Date.UTC(2026, 11, 5, 19, 10), id = String(Math.floor(bt / 86400000));
  r = E.processRequest(null, { k: 'kill', e: 'elf', id }, { ...at, t: bt - 300 }, bt);
  assert.ok(r.ok); assert.strictEqual(r.save.gold, 2000); assert.strictEqual(r.save.ks.elf, 1);
  assert.strictEqual(E.processRequest(r.save, { k: 'kill', e: 'elf', id }, { ...at, t: bt + 3700000 }, bt + 3700300).ok, false, 'once per evening');
  assert.ok(E.ACH.some(a => a.id === 'elf'));
  // Christmas pass items and the kraken's moved to season 3
  assert.deepStrictEqual(E.passReward(2, 9, true), { o: 's2wake' }); assert.deepStrictEqual(E.passReward(3, 9, true), { o: 's3wake' });
  assert.ok(E.XTI.some(t => t.id === 's2cap' && t.ti === 'Christmas Captain'));
});

test('Season 4: the Kraken Queen pays 3,000 and the crown once; the World Serpent pays 2,500 and a scale, five scales make the figurehead', () => {
  const a = Math.floor(Date.UTC(2027, 1, 15) / E.SEAM.slot), b = Math.floor(Date.UTC(2027, 2, 29) / E.SEAM.slot);
  const slots = []; for (let s = a; s < b; s++) { const k = E.seamKind(s); if (k) { assert.strictEqual(k, 'wserp'); assert.ok(!E.sharkRises(s)); slots.push(s); } }
  const hours = (b - a) / 6; assert.ok(slots.length > hours * .85 && slots.length < hours * 1.2, 'about once an hour: ' + slots.length);
  for (let s = b; s < b + 3000; s++) assert.strictEqual(E.seamKind(s), null, 'none after Season 4');
  assert.strictEqual(E.seamHp('wserp'), 300); assert.strictEqual(E.seamHp('clam'), 150);
  let s = { ...E.fresh(), xp: 9500 };
  // the serpent, five times
  slots.slice(0, 5).forEach((sl, i) => {
    const T = sl * E.SEAM.slot + 120000, r = E.processRequest(s, { k: 'kill', e: 'seam', id: String(sl) }, seaAt(T), T);
    assert.strictEqual(r.ok, true, 'serpent ' + i); assert.strictEqual(r.save.gold - s.gold, 2500); assert.strictEqual(r.save.xp - s.xp, 1000); s = r.save;
    assert.strictEqual(E.norm(s).scl, i + 1); assert.strictEqual(E.owns(s, 'sfig'), i === 4, 'figurehead after five scales');
  });
  // the queen (a kraken slot in Season 4), twice: the crown only once
  const k1 = Math.floor(Date.UTC(2027, 1, 17, 10) / E.KRAKEN.slot), T1 = k1 * E.KRAKEN.slot + 60000;
  let r = E.processRequest(s, { k: 'kill', e: 'kraken', id: String(k1) }, seaAt(T1), T1); assert.strictEqual(r.ok, true);
  assert.strictEqual(r.save.gold - s.gold, 3000); assert.strictEqual(r.save.xp - s.xp, 1200); assert.ok(E.owns(r.save, 'qcrown')); s = r.save;
  const T2 = T1 + 3 * E.KRAKEN.slot; r = E.processRequest(s, { k: 'kill', e: 'kraken', id: String(k1 + 3) }, seaAt(T2), T2); assert.strictEqual(r.ok, true);
  assert.strictEqual(r.save.own.filter(x => x === 'qcrown').length, 1);
  // the old kraken after Season 4 pays its usual 900
  const T3 = Date.UTC(2027, 3, 7, 10), k3 = Math.floor(T3 / E.KRAKEN.slot);
  const r3 = E.processRequest(E.fresh(), { k: 'kill', e: 'kraken', id: String(k3) }, seaAt(T3), T3); assert.strictEqual(r3.save.gold, Math.round(900 * E.eventMul('kraken', T3)), 'the usual kraken pay (Kraken Season adds its 50%)');
});

test('Season 3 sea monsters: about once an hour, only in the season, never with the megalodon, pay 1500 (+300 for a pearl)', () => {
  const a = Math.floor(Date.UTC(2027, 0, 4) / E.SEAM.slot), b = Math.floor(Date.UTC(2027, 1, 15) / E.SEAM.slot);
  const c = { clam: 0, serpent: 0, bird: 0 }; let n = 0, pearls = 0, pearlSlot = null, plainSlot = null;
  for (let s = a; s < b; s++) { const k = E.seamKind(s); if (!k) continue; n++; c[k]++; assert.ok(!E.sharkRises(s), 'not with the megalodon');
    if (E.seamPearl(s)) { pearls++; pearlSlot = pearlSlot || s; } else if (k !== 'clam' || plainSlot === null) plainSlot = plainSlot || s; }
  const hours = (b - a) / 6;
  assert.ok(n > hours * .85 && n < hours * 1.2, 'about once an hour: ' + n + ' in ' + hours + ' hours');
  for (const k in c) assert.ok(c[k] > n / 3 * .8, 'each monster takes its turn: ' + JSON.stringify(c));
  assert.ok(pearls > c.clam * .15 && pearls < c.clam * .35, 'about one clam in four has a pearl');
  // none outside Season 3
  for (let s = Math.floor(Date.UTC(2026, 10, 1) / E.SEAM.slot), e = s + 3000; s < e; s++) assert.strictEqual(E.seamKind(s), null);
  for (let s = b; s < b + 3000; s++) assert.ok(E.seamKind(s) === null || E.seamKind(s) === 'wserp', 'only the World Serpent in Season 4');
  // the reward: once per monster, 1500 gold and 600 XP, plus 300 when the clam had a pearl
  const T = pearlSlot * E.SEAM.slot + 120000;
  let s = { ...E.fresh(), xp: 9500 };
  let r = E.processRequest(s, { k: 'kill', e: 'seam', id: String(plainSlot) }, seaAt(T), T); assert.strictEqual(r.ok, true); s = r.save;
  assert.strictEqual(s.gold, 1500); assert.strictEqual(s.ks.seam, 1);
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'seam', id: String(plainSlot) }, seaAt(T + 700000), T + 700000).ok, false, 'same monster twice');
  assert.strictEqual(E.processRequest(s, { k: 'kill', e: 'seam', id: String(pearlSlot) }, seaAt(T + 60000), T + 60000).ok, false, 'too soon');
  r = E.processRequest(s, { k: 'kill', e: 'seam', id: String(pearlSlot) }, seaAt(T + 700000), T + 700000); assert.strictEqual(r.ok, true);
  assert.strictEqual(r.save.gold, 1500 + 1500 + 300, 'pearl bonus');
});

test('Season 4 Pass: 20 steps of 300 XP with the approved rewards; extra dives; new looks can be worn and stay chosen', () => {
  const T = Date.UTC(2027, 1, 20, 12);
  assert.strictEqual(E.passSteps(4), 20); assert.strictEqual(E.passSteps(3), 10);
  assert.deepStrictEqual(E.passReward(4, 4, true), { o: 's4cap' }); assert.strictEqual(E.XTI.find(x => x.id === 's4cap').ti, 'Bane of the Deep');
  assert.deepStrictEqual(E.passReward(4, 19, true), { o: 'gqueen' }); assert.deepStrictEqual(E.passReward(4, 19, false), { g: 1000 });
  assert.strictEqual(E.passReward(4, 20, true), null);
  let s = { ...E.fresh(), pp: [4], px: { n: 4, x: 20 * 300 } };
  const claim = (id) => { const r = E.processRequest(s, { k: 'pass', id }, null, T); if (r.ok) s = r.save; return r; };
  // every step, both tracks
  for (let i = 0; i < 20; i++) for (const t of ['f', 'p']) assert.strictEqual(claim(t + i).ok, true, t + i);
  assert.strictEqual(claim('p19').ok, false, 'not twice'); assert.strictEqual(claim('p20').ok, false, 'no step 21');
  for (const id of ['s4shot', 'ilant', 's4coat', 's4cap', 'rune', 'raven', 'lhouse', 's4wake', 's4helm', 'dragfig', 's4sail', 'karm', 'gqueen']) assert.ok(E.owns(s, id), id);
  assert.strictEqual(E.norm(s).xd, 2, 'two extra dives from the free track');
  assert.strictEqual(E.norm(s).pc.p, (1 << 20) - 1, 'all 20 pass steps marked');
  // not enough XP for step 20 without the XP
  const low = { ...E.fresh(), pp: [4], px: { n: 4, x: 19 * 300 } };
  assert.strictEqual(E.processRequest(low, { k: 'pass', id: 'f19' }, null, T).ok, false);
  // the new looks: frost wake (11th wake, code letter 'a'), ice shot, dragon head, raven, raven sails
  const cx = 'a' + '9' + '5' + '3' + '2';
  let r = E.processRequest(s, { k: 'cos', cx }, null, T); assert.strictEqual(r.ok, true, r.reason);
  assert.strictEqual(E.norm(r.save).cx, cx, 'a 5-character look code is kept');
  assert.strictEqual(E.processRequest(E.fresh(), { k: 'cos', cx }, null, T).ok, false, 'not without owning them');
});

test('woven sails (Season 3) stay chosen after the next request (the look code used to be cut back to 4 digits)', () => {
  let s = { ...E.fresh(), own: ['s3sail'] };
  let r = E.processRequest(s, { k: 'cos', cx: '00001' }, null, Date.now()); assert.strictEqual(r.ok, true);
  r = E.processRequest(r.save, { k: 'daily' }, null, Date.now());
  assert.strictEqual(E.norm(r.save).cx, '00001');
});

test('Create your captain: looks are checked, a woman captain has no beard, the jarl\'s helm and fur coat need the pass', () => {
  const o = { body: 'f', skin: 3, hair: 'braids', hairCol: 7, beard: 'none', hat: 'cavalier', coat: 'short', coatCol: 4, trim: 'silver', extras: ['eyepatch', 'earring'] };
  const c = E.capEncode(o); assert.strictEqual(c.length, 11); assert.deepStrictEqual(E.capDecode(c), o);
  let r = E.processRequest(E.fresh(), { k: 'cap', c }, null, Date.now()); assert.strictEqual(r.ok, true); assert.strictEqual(E.norm(r.save).cap, c);
  assert.strictEqual(E.processRequest(E.fresh(), { k: 'cap', c: E.capEncode({ ...o, beard: 'full' }) }, null, Date.now()).ok, false, 'no beard on a woman captain');
  const helm = E.capEncode({ ...o, body: 'm', beard: 'full', hat: 'helm', coat: 'fur' });
  assert.strictEqual(E.processRequest(E.fresh(), { k: 'cap', c: helm }, null, Date.now()).ok, false, 'pass clothes not owned');
  assert.strictEqual(E.processRequest({ ...E.fresh(), own: ['s4helm', 's4coat'] }, { k: 'cap', c: helm }, null, Date.now()).ok, true);
  assert.strictEqual(E.processRequest(E.fresh(), { k: 'cap', c: 'zzzzzzzzzzz' }, null, Date.now()).ok, false);
});

test('your island: bought with gold in a harbour, built up near it, roofs, towers, vault keeps gold safe, free repairs, jetty', () => {
  const T = Date.UTC(2027, 1, 20, 12), port = { ...inPort, t: T - 300 }, site = E.ISL.sites[0];
  const near = { ...atSea, x: site[0] + 10, z: site[1], t: T - 300 }, far = { ...atSea, x: 200, z: 200, t: T - 300 };
  const req = (sv, r, p) => E.processRequest(sv, { k: 'isl', ...r }, p, T);
  let s = { ...E.fresh(), gold: 100000, xp: 9000, own: ['gqueen'] };
  assert.strictEqual(req(s, { op: 'buy', ii: 0 }, far).ok, false, 'only in a harbour');
  assert.strictEqual(req({ ...s, gold: 14999 }, { op: 'buy', ii: 0 }, port).ok, false, '15,000 gold');
  let r = req(s, { op: 'buy', ii: 0 }, port); assert.ok(r.ok); s = r.save; assert.strictEqual(s.gold, 85000);
  assert.strictEqual(req(s, { op: 'put', id: 'house', ix: 0, iz: 0, ir: 0 }, far).ok, false, 'build at the island');
  const put = (id, ix, iz) => { const r2 = req(s, { op: 'put', id, ix, iz, ir: 2 }, near); if (r2.ok) s = r2.save; return r2; };
  let g = s.gold; assert.ok(put('house2', 20, 10).ok); assert.strictEqual(g - s.gold, 2500);
  assert.strictEqual(put('tavern', 200, 0).ok, false, 'off the island (radius 9 at first)');
  r = req(s, { op: 'size' }, near); assert.ok(r.ok); assert.strictEqual(s.gold - r.save.gold, 10000); s = r.save;
  assert.ok(put('tavern', 110, 0).ok, 'fits on the medium island');
  g = s.gold; assert.ok(put('gqueen', -30, 0).ok); assert.strictEqual(g, s.gold, 'pass pieces are free'); assert.strictEqual(put('gqueen', 30, 30).ok, false, 'only one');
  assert.strictEqual(put('rune', 0, 30).ok, false, 'not owned');
  // roof colour 500, tower upgrade 5,000 (up to level 3)
  g = s.gold; r = req(s, { op: 'roof', ii: 0, iv: 2 }, near); assert.ok(r.ok); s = r.save; assert.strictEqual(g - s.gold, 500);
  assert.ok(put('tower', 50, -50).ok); const ti = s.isl.it.length - 1;
  for (let k = 0; k < 2; k++) { r = req(s, { op: 'tup', ii: ti }, near); assert.ok(r.ok); s = r.save; }
  assert.strictEqual(req(s, { op: 'tup', ii: ti }, near).ok, false, 'level 3 is the top');
  // move something for free
  g = s.gold; r = req(s, { op: 'move', ii: 0, ix: -40, iz: -40, ir: 5 }, near); assert.ok(r.ok); s = r.save; assert.strictEqual(s.gold, g);
  // the vault: 6,000, holds 5,000, each upgrade doubles it
  assert.ok(put('vault', 0, -60).ok); assert.strictEqual(E.vaultCap(s), 5000);
  const vi = s.isl.it.findIndex(i => E.ISL_T[i[0]] === 'vault'); r = req(s, { op: 'vault', ii: vi }, near); assert.ok(r.ok); s = r.save; assert.strictEqual(E.vaultCap(s), 10000);
  const sunk = E.applyDeath({ ...s, gold: 30000 }); assert.strictEqual(sunk.gold, 30000 - 10000, 'only the gold above the vault is halved');
  assert.strictEqual(E.applyDeath({ ...s, gold: 8000 }).gold, 8000, 'all safe');
  // free repairs need the shipyard, switching ships needs the jetty
  assert.strictEqual(E.processRequest({ ...s, gold: 0 }, { k: 'repair' }, near, T).ok, false);
  assert.ok(put('shipyard', 60, 60).ok); assert.ok(E.processRequest({ ...s, gold: 0 }, { k: 'repair' }, { ...near, x: site[0] + 5 }, T).ok, 'free repair');
  s.ships.frigate = true;
  assert.strictEqual(E.processRequest(s, { k: 'ship', id: 'frigate' }, { ...near, x: site[0] + 5 }, T).ok, false);
  assert.ok(put('jetty', 80, 0).ok); assert.ok(E.processRequest(s, { k: 'ship', id: 'frigate' }, { ...near, x: site[0] + 5 }, T).ok, 'switch ships at your jetty');
  // kept through the clean-up
  assert.deepStrictEqual(E.norm(s).isl, s.isl);
});

test('Sunken City: Season 4 only, a minute to start, 2 free dives a day then pass dives, chests paid once, half when out of air, pearls', () => {
  const sl = Math.floor(Date.UTC(2027, 1, 20, 12) / E.SUNK.slot), T = sl * E.SUNK.slot + 20000;
  const dive = (sv, r, t) => E.processRequest(sv, { k: 'dive', ...r }, null, t);
  assert.strictEqual(E.sunkOn(Math.floor(Date.UTC(2027, 0, 20) / E.SUNK.slot)), false, 'not in Season 3');
  let s = { ...E.fresh(), xd: 1 };
  assert.strictEqual(dive(s, { op: 'start', id: String(sl) }, sl * E.SUNK.slot + 120000).ok, false, 'after its minute');
  let r = dive(s, { op: 'start', id: String(sl) }, T); assert.ok(r.ok); s = r.save;
  assert.strictEqual(dive(s, { op: 'start', id: String(sl) }, T + 1000).ok, false, 'one dive per city');
  // all five chests: 3 x 300-600, temple 1,000 + pearl, hidden 1,500
  r = dive(s, { op: 'end', iv: 31, ir: 0 }, T + 170000); assert.ok(r.ok);
  const want = [0, 1, 2, 3, 4].reduce((a, i) => a + E.sunkChest(sl, i), 0);
  assert.strictEqual(r.save.gold, want); assert.ok(want >= 900 + 2500 && want <= 1800 + 2500); assert.strictEqual(r.save.prl, 1); s = r.save;
  assert.strictEqual(dive(s, { op: 'end', iv: 31, ir: 0 }, T + 171000).ok, false, 'paid once');
  // second free dive today, out of air: half
  const sl2 = sl + 1, T2 = sl2 * E.SUNK.slot + 10000; r = dive(s, { op: 'start', id: String(sl2) }, T2); assert.ok(r.ok); s = r.save;
  const g0 = s.gold; r = dive(s, { op: 'end', iv: 4, ir: 1 }, T2 + 175000); assert.strictEqual(r.save.gold - g0, 750); s = r.save;
  // third dive today uses the pass's extra dive, the fourth is refused
  const sl3 = sl + 2, T3 = sl3 * E.SUNK.slot + 10000; r = dive(s, { op: 'start', id: String(sl3) }, T3); assert.ok(r.ok); s = r.save; assert.strictEqual(E.norm(s).xd, undefined);
  assert.strictEqual(dive(s, { op: 'start', id: String(sl + 3) }, (sl + 3) * E.SUNK.slot + 10000).reason, 'no dives left today');
  // five pearls: the Atlantean wake
  assert.strictEqual(dive({ ...E.fresh(), prl: 4 }, { op: 'trade' }, T).ok, false);
  r = dive({ ...E.fresh(), prl: 5 }, { op: 'trade' }, T); assert.ok(r.ok); assert.ok(E.owns(r.save, 'atlwake')); assert.strictEqual(E.norm(r.save).prl, undefined);
});

test('Fort Wars: from Season 4, marks for kills near the fort, ring minutes and fort hits; weekly chests once; winners bonus once; holders earn no marks', () => {
  const T = Date.UTC(2027, 1, 17, 12), at = (t, x = E.FORT.x + 44, z = E.FORT.z) => ({ x, z, al: 1, t: t - 300 });
  const fort = (sv, r, p, t, o) => E.processRequest(sv, { k: 'fort', ...r }, p, t, o);
  assert.strictEqual(fort(rich(), { op: 'tick' }, at(Date.UTC(2027, 0, 20, 12)), Date.UTC(2027, 0, 20, 12)).ok, false, 'not before Season 4');
  let s = rich(); let r = fort(s, { op: 'tick' }, at(T), T); assert.ok(r.ok); assert.strictEqual(r.fp, 60); s = r.save;
  assert.strictEqual(fort(s, { op: 'tick' }, at(T + 30000), T + 30000).ok, false, 'one ring minute at a time');
  assert.strictEqual(fort(s, { op: 'tick' }, at(T + 61000, E.FORT.x + 80), T + 61000).ok, false, 'outside the ring');
  r = fort(s, { op: 'hit' }, at(T + 1000, E.FORT.x + 30), T + 1000); assert.ok(r.ok); s = r.save;
  assert.strictEqual(fort(s, { op: 'hit' }, at(T + 2000, E.FORT.x + 30), T + 2000).ok, false, 'hits counted once every 3 s');
  assert.strictEqual(E.norm(s).fw.m, 3);
  assert.strictEqual(fort(s, { op: 'tick' }, at(T + 70000), T + 70000, { fortHolder: true }).ok, false, 'holders earn no marks at their own fort');
  // a sinking near the fort: 10 marks
  r = E.processRequest(s, { k: 'kill', e: 'galleon' }, at(T + 5000, E.FORT.x + 40), T + 5000); assert.ok(r.ok); s = r.save; assert.strictEqual(E.norm(s).fw.m, 13);
  assert.strictEqual(fort(s, { op: 'chest', ii: 0 }, null, T + 6000).ok, false, 'not enough marks');
  s.fw.m = 650; const g0 = s.gold, x0 = s.xp;
  r = fort(s, { op: 'chest', ii: 0 }, null, T + 6000); assert.ok(r.ok); s = r.save; assert.strictEqual(s.gold, g0 + 1000);
  r = fort(s, { op: 'chest', ii: 1 }, null, T + 6000); assert.ok(r.ok); s = r.save; assert.strictEqual(s.gold, g0 + 3500); assert.ok(s.xp > x0);
  r = fort(s, { op: 'chest', ii: 2 }, null, T + 6000); assert.ok(r.ok); s = r.save; assert.strictEqual(s.gold, g0 + 8500); assert.ok(s.own.includes('wbanner'));
  assert.strictEqual(fort(s, { op: 'chest', ii: 2 }, null, T + 6000).ok, false, 'each chest once a week');
  // a new week: marks start again, chests open again
  const T2 = T + 7 * 86400000; r = fort(s, { op: 'tick' }, at(T2), T2); s = r.save; assert.strictEqual(E.norm(s).fw.m, 1); assert.strictEqual(E.norm(s).fw.c, 0);
  assert.strictEqual(fort(s, { op: 'win' }, null, T2).ok, false, 'only the holding fleet');
  r = fort(s, { op: 'win' }, null, T2, { fortHolder: true }); assert.ok(r.ok); const g1 = r.save.gold; assert.strictEqual(g1, s.gold + 2000); s = r.save;
  assert.strictEqual(fort(s, { op: 'win' }, null, T2 + 1000, { fortHolder: true }).ok, false, 'once a week');
  // the war banner goes on your island
  assert.ok(E.ISL.need.wbanner && E.ISL.one.includes('wbanner'));
});
