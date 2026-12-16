// Broadside Bay economy referee: the ONLY thing allowed to change online gold, XP, upgrades and ships.
// Phones send requests ("I sank a sloop", "buy Quick reload"); this decides what actually happens.
// Pure functions, no Firebase calls, so it can be unit-tested (and run in the browser test harness).
(function (root) {
  'use strict';
  const PORTS = [[0, 0], [175, -160], [-165, 175]];
  const SAFE_R = 30;
  const RANK_XP = [0, 250, 700, 1500, 3000, 5500, 9000];           // Deckhand .. Admiral
  const SHIPS = {
    brig: { rank: 1, price: 0, hull: 5 },
    corvette: { rank: 2, price: 800, hull: 7 },
    frigate: { rank: 3, price: 2000, hull: 9 },
    galleon: { rank: 5, price: 4500, hull: 12 },
    manowar: { rank: 7, price: 9000, hull: 15 },
    schooner: { rank: 2, price: 600, hull: 4 },
    // Season 3 canoes: for sale only in the Voyagers season, kept for good once bought
    outrigger: { rank: 2, price: 700, hull: 4, season: 'voyagers' },
    drua: { rank: 3, price: 1900, hull: 8, season: 'voyagers' },
    doublecanoe: { rank: 5, price: 4200, hull: 11, season: 'voyagers' },
    // Season 4 longships: for sale only in the Rise of the Deep season, kept for good once bought
    karvi: { rank: 2, price: 750, hull: 5, season: 'deep' },
    snekkja: { rank: 3, price: 2100, hull: 8, season: 'deep' },
    drakkar: { rank: 6, price: 4600, hull: 11, season: 'deep' },
  };
  const SHIP_ORDER = ['brig', 'corvette', 'frigate', 'galleon', 'manowar', 'schooner', 'outrigger', 'drua', 'doublecanoe', 'karvi', 'snekkja', 'drakkar'];
  const UPGRADES = {
    broadside: { max: 1, price: () => 350 },
    reload: { max: 3, price: l => 140 + l * 110 },
    sails: { max: 3, price: l => 120 + l * 90 },
    hull: { max: 3, price: l => 150 + l * 120 },
    triple: { max: 1, price: () => 250 },
  };
  const REPAIR = 60;
  // Online, coins dropped by a sunk ship are included in the kill reward (pickups are just for show).
  const KILL = {
    sloop: { g: 70, xp: 20, pts: 1 },
    galleon: { g: 210, xp: 50, pts: 2.5 },
    boss: { g: 550, xp: 250, pts: 0 },
    fireship: { g: 120, xp: 35, pts: 1.5 },
    // sea events: each has its own minimum time between claims (gap, ms)
    treasure: { g: 400, xp: 60, pts: 0, gap: 60000 },
    merchant: { g: 500, xp: 80, pts: 0, gap: 150000 },
    escort: { g: 300, xp: 70, pts: 0, gap: 150000 },
    kraken: { g: 900, xp: 400, pts: 0, gap: 240000 },
    // the Ironfang: a rare shark (about once an hour)
    shark: { g: 1500, xp: 600, pts: 0, gap: 600000 },
    // Season 3 sea monsters (Giant Clam, Reef Serpent, Storm Bird): paid like the megalodon, about once an hour
    seam: { g: 1500, xp: 600, pts: 0, gap: 600000 },
    // Santa's Evil Helper: a Christmas boss, once an evening in December
    elf: { g: 2000, xp: 800, pts: 0, gap: 3600000 },
    // a spare treasure map (picked up while already following one) is traded for a little gold
    map: { g: 40, xp: 0, pts: 0, gap: 30000 },
  };
  // How fast pirates can realistically be sunk: a bucket of 12 "sloop points" refilled at 8 per minute,
  // and at most one boss every 2 minutes (bosses appear every 4).
  const RATE = { cap: 12, perMin: 8, bossGapMs: 120000, maxRejects: 12, freshMs: 15000 };
  const PVP = { g: 150, xp: 120 };
  const DUEL = { g: 100, xp: 60 };
  // The kraken: everyone online sees the same one. A new one can rise every 8 minutes and stays 4 minutes.
  const KRAKEN = { slot: 480000, life: 240000, hp: 100, minHits: 3 };
  // The Ironfang shark: it may surface in any 10-minute window (one in six) and hunts for 3 minutes. Must match the game.
  const SHARK = { slot: 600000, life: 180000, hp: 150, odds: 6, minHits: 3 };
  const sharkRises = slot => { let a = (Math.imul(slot ^ 0x5bd1e995, 2654435761)) >>> 0; a ^= a >>> 15; a = Math.imul(a, 0x2c1b3c6d) >>> 0; a ^= a >>> 12; return a % SHARK.odds === 0; };
  // Ship paint. A 7-letter code (hull, trim, sails, stripe, emblem colour, flag, emblem), each a base-36 index,
  // plus an optional 16x16 drawing (64 hex digits) when the emblem is the captain's own (index 35).
  // The rank needed for each choice; must match PAINT_RANK in the game (a test checks this).
  const PAINT_RANK = {"h":[1,1,1,1,1,2,2,3,4,5,6,7],"t":[1,1,1,1,1,2,2,3,4,5,6],"s":[1,1,1,1,2,3,4,4,5,6,7],"p":[1,1,1,1,2,2,3,4,5],"c":[1,1,1,1,2,3,3,4],"f":[1,1,1,1,2,2,3,4,5],"e":[1,1,1,1,2,2,3,3,4,4,5,7],"draw":2};
  const PAINT_SLOTS = 'htspcfe', DRAW_E = 35, LK_RE = /^[0-9a-z]{7}$/, DW_RE = /^[0-9a-f]{64}$/;

  const num = v => typeof v === 'number' && Number.isFinite(v);
  const inHarbour = (x, z) => num(x) && num(z) && PORTS.some(([px, pz]) => Math.hypot(x - px, z - pz) < SAFE_R);
  const rankIdx = xp => { let r = 0; RANK_XP.forEach((t, i) => { if (xp >= t) r = i; }); return r; };

  // Change the ship being sailed: its upgrades are put away and the new ship's own come out (a new ship has none).
  function useShip(s, id) {
    if (s.ship === id) return;
    const ups = { ...(s.ups || {}) };
    if (Object.values(s.up).some(v => v > 0)) ups[s.ship] = { ...s.up }; else delete ups[s.ship];
    s.up = { ...fresh().up, ...(ups[id] || {}) }; delete ups[id];
    if (Object.keys(ups).length) s.ups = ups; else delete s.ups;
    s.ship = id;
  }
  function fresh() {
    return { gold: 0, earned: 0, sunk: 0, xp: 0, up: { hull: 0, sails: 0, reload: 0, triple: 0, broadside: 0 }, ships: { brig: true }, ship: 'brig' };
  }
  function norm(s) {
    const f = fresh();
    if (!s || typeof s !== 'object') return f;
    const o = { ...f, ...s };
    for (const k of ['gold', 'earned', 'sunk', 'xp']) o[k] = num(o[k]) && o[k] >= 0 ? Math.floor(o[k]) : 0;
    o.up = { ...f.up };
    for (const k in f.up) { const v = s.up && s.up[k]; o.up[k] = num(v) ? Math.max(0, Math.min(UPGRADES[k].max, Math.floor(v))) : 0; }
    o.ships = { brig: true };
    if (s.ships && typeof s.ships === 'object') for (const k in s.ships) if (SHIPS[k] && s.ships[k] === true) o.ships[k] = true;
    o.ship = o.ships[s.ship] ? s.ship : 'brig';
    // each ship keeps its own upgrades: 'up' is the ship being sailed, 'ups' holds the other owned ships'
    o.ups = {};
    if (s.ups && typeof s.ups === 'object') for (const id in s.ups) {
      if (!o.ships[id] || id === o.ship || !s.ups[id] || typeof s.ups[id] !== 'object') continue;
      const u = {}; let any = false;
      for (const k in f.up) { const v = s.ups[id][k]; u[k] = num(v) ? Math.max(0, Math.min(UPGRADES[k].max, Math.floor(v))) : 0; if (u[k]) any = true; }
      if (any) o.ups[id] = u;
    }
    if (!Object.keys(o.ups).length) delete o.ups;
    if (s.rl && typeof s.rl === 'object') o.rl = { ...s.rl }; else delete o.rl;
    const pt = s.paint && checkPaint(s.paint.lk, s.paint.dw, o.xp);
    if (pt) o.paint = pt; else delete o.paint;
    // drawings the checker has approved for this captain (newest last), and the last check's answer
    o.dok = {};
    if (s.dok && typeof s.dok === 'object') { const keys = Object.keys(s.dok).filter(k => DW_RE.test(k)).sort((a, b) => (s.dok[a] | 0) - (s.dok[b] | 0)).slice(-12); for (const k of keys) o.dok[k] = num(s.dok[k]) ? s.dok[k] : 1; }
    if (!Object.keys(o.dok).length) delete o.dok;
    if (s.dchk && typeof s.dchk === 'object' && DW_RE.test(s.dchk.dw || '')) o.dchk = { dw: s.dchk.dw, ok: !!s.dchk.ok, why: String(s.dchk.why || '').slice(0, 80), t: num(s.dchk.t) ? s.dchk.t : 0 }; else delete o.dchk;
    if (s.ck && typeof s.ck === 'object' && num(s.ck.n) && num(s.ck.t)) o.ck = { n: s.ck.n, t: s.ck.t }; else delete o.ck;
    // daily chest {d: last day claimed, st: streak} and today's quests {d: day, p: [progress x3], c: [claimed x3]}
    // lifetime counts for the captain's log and achievements
    o.ks = {}; for (const k of ['sloop', 'galleon', 'boss', 'fireship', 'merchant', 'kraken', 'shark', 'seam', 'elf', 'treasure', 'escort', 'captain', 'duel']) { const v = s.ks && s.ks[k]; if (num(v) && v > 0) o.ks[k] = Math.floor(v); }
    if (!Object.keys(o.ks).length) delete o.ks;
    for (const k of ['dn', 'bs', 'scl', 'xd', 'prl']) { if (num(s[k]) && s[k] > 0) o[k] = Math.floor(s[k]); else delete o[k]; }
    // things bought or won (Founder's Pack, Season Pass items), Season Passes bought (season numbers),
    // XP earned this season {n: season, x}, pass rewards claimed this season {n, f: free bits, p: pass bits},
    // last repair video (af) and last free-chest video (ac), in ms
    if (Array.isArray(s.own)) o.own = [...new Set(s.own.filter(x => typeof x === 'string' && /^[a-z0-9]{2,16}$/.test(x)))].slice(0, 60); else delete o.own;
    if (o.own && !o.own.length) delete o.own;
    if (Array.isArray(s.pp)) o.pp = [...new Set(s.pp.filter(x => Number.isInteger(x) && x > 0))].slice(-30); else delete o.pp;
    if (o.pp && !o.pp.length) delete o.pp;
    if (s.px && Number.isInteger(s.px.n) && num(s.px.x)) o.px = { n: s.px.n, x: Math.max(0, Math.floor(s.px.x)) }; else delete o.px;
    if (s.pc && Number.isInteger(s.pc.n)) o.pc = { n: s.pc.n, f: Number.isInteger(s.pc.f) ? s.pc.f & 1048575 : 0, p: Number.isInteger(s.pc.p) ? s.pc.p & 1048575 : 0 }; else delete o.pc;
    for (const k of ['af', 'ac']) { if (num(s[k]) && s[k] > 0) o[k] = Math.floor(s[k]); else delete o[k]; }
    if (typeof s.title === 'string' && (ACH.some(a => a.id === s.title) || (XTI.some(t => t.id === s.title) && owns(o, s.title)))) o.title = s.title; else delete o.title;
    if (typeof s.cx === 'string' && COS_RE.test(s.cx)) o.cx = s.cx; else delete o.cx;
    if (typeof s.cap === 'string' && CAP_RE.test(s.cap)) o.cap = s.cap; else delete o.cap;
    // Fort Wars: this week's war marks {w: week, m: marks, c: chests claimed, lt: last minute counted, lh: last fort hit}, last win bonus week
    if (s.fw && Number.isInteger(s.fw.w)) o.fw = { w: s.fw.w, m: Math.max(0, s.fw.m | 0), c: (s.fw.c | 0) & 7, lt: num(s.fw.lt) ? s.fw.lt : 0, lh: num(s.fw.lh) ? s.fw.lh : 0 }; else delete o.fw;
    if (Number.isInteger(s.fww)) o.fww = s.fww; else delete o.fww;
    // Sunken City dives: today's count {d, n} and the dive under way {id: city slot, t: start, done}
    if (s.dv && Number.isInteger(s.dv.d) && Number.isInteger(s.dv.n)) o.dv = { d: s.dv.d, n: s.dv.n }; else delete o.dv;
    if (s.dvs && Number.isInteger(s.dvs.id) && num(s.dvs.t)) o.dvs = { id: s.dvs.id, t: s.dvs.t, done: s.dvs.done ? 1 : 0 }; else delete o.dvs;
    // your island: {st: spot, sz: size 0-2, v: vault level, it: placed items}
    if (s.isl && typeof s.isl === 'object' && Number.isInteger(s.isl.st) && ISL.sites[s.isl.st]) {
      const sz = Number.isInteger(s.isl.sz) ? Math.max(0, Math.min(2, s.isl.sz)) : 0, R = ISL.r[sz] * 10;
      const it = (Array.isArray(s.isl.it) ? s.isl.it : []).filter(i => Array.isArray(i) && i.length === 5 && i.every(Number.isInteger) && ISL_T[i[0]] && Math.hypot(i[1], i[2]) <= R && i[3] >= 0 && i[3] < 8 && i[4] >= 0 && i[4] < 8).slice(0, ISL.max);
      o.isl = { st: s.isl.st, sz, v: Number.isInteger(s.isl.v) ? Math.max(0, Math.min(ISL.vaultMax, s.isl.v)) : 0, it };
    } else delete o.isl;
    if (s.sg0 === true) o.sg0 = true; else delete o.sg0;
    if (Array.isArray(s.sr)) o.sr = s.sr.filter(x => Number.isInteger(x) && x > 0).slice(-20); else delete o.sr;
    if (o.sr && !o.sr.length) delete o.sr;
    if (typeof s.kl === 'string' && /^[0-9]{1,9}$/.test(s.kl)) o.kl = s.kl; else delete o.kl;
    if (typeof s.shl === 'string' && /^[0-9]{1,9}$/.test(s.shl)) o.shl = s.shl; else delete o.shl;
    if (typeof s.sml === 'string' && /^[0-9]{1,9}$/.test(s.sml)) o.sml = s.sml; else delete o.sml;
    if (typeof s.ell === 'string' && /^[0-9]{1,9}$/.test(s.ell)) o.ell = s.ell; else delete o.ell;
    // Advent calendar: doors opened (bit d-1 for 1-24 December) in the year ay
    if (Number.isInteger(s.av) && Number.isInteger(s.ay)) { o.av = s.av & 0xffffff; o.ay = s.ay; } else { delete o.av; delete o.ay; }
    // video rewards today {d: day, n: gold videos, c: 1 when today's chest was doubled}; no-ads subscription paid until na (ms)
    if (s.ad && typeof s.ad === 'object' && num(s.ad.d)) o.ad = { d: s.ad.d, n: num(s.ad.n) ? Math.max(0, Math.floor(s.ad.n)) : 0, c: s.ad.c ? 1 : 0 }; else delete o.ad;
    if (num(s.na) && s.na > 0) o.na = Math.floor(s.na); else delete o.na;
    if (typeof s.fleet === 'string' && /^[A-Za-z0-9_-]{1,30}$/.test(s.fleet)) o.fleet = s.fleet; else delete o.fleet;
    if (s.fmsg && typeof s.fmsg === 'object') o.fmsg = { ok: !!s.fmsg.ok, why: String(s.fmsg.why || '').slice(0, 80), t: num(s.fmsg.t) ? s.fmsg.t : 0 }; else delete o.fmsg;
    if (s.daily && num(s.daily.d) && num(s.daily.st)) o.daily = { d: s.daily.d, st: Math.max(1, Math.min(999, Math.floor(s.daily.st))) }; else delete o.daily;
    if (s.q && num(s.q.d) && Array.isArray(s.q.p) && Array.isArray(s.q.c)) o.q = { d: s.q.d, p: [0, 1, 2].map(i => num(s.q.p[i]) ? Math.max(0, Math.floor(s.q.p[i])) : 0), c: [0, 1, 2].map(i => s.q.c[i] === true) }; else delete o.q;
    return o;
  }
  // Is this paint allowed for a captain with this much XP? Returns the cleaned paint or null.
  function checkPaint(lk, dw, xp) {
    if (typeof lk !== 'string' || !LK_RE.test(lk)) return null;
    const rank = rankIdx(xp) + 1;
    for (let i = 0; i < 7; i++) {
      const k = PAINT_SLOTS[i], v = parseInt(lk[i], 36);
      const need = k === 'e' && v === DRAW_E ? PAINT_RANK.draw : PAINT_RANK[k][v];
      if (!need || need > rank) return null;
    }
    if (parseInt(lk[6], 36) === DRAW_E) { if (typeof dw !== 'string' || !DW_RE.test(dw)) return null; return { lk, dw }; }
    return { lk };
  }
  /*DRAWRULES*/function drawRules(dw){
  // Built-in check for well-known hate symbols in a 16x16 drawing (64 hex digits, row by row).
  // Backs up the AI check; the same code is in the game (a test keeps the two identical).
  if(typeof dw!=='string'||!/^[0-9a-f]{64}$/.test(dw))return{ok:false,why:'not a drawing'};
  const on=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&((parseInt(dw[(y*16+x)>>2],16)>>(3-((y*16+x)&3)))&1)===1;
  let n=0;for(let i=0;i<256;i++)if(on(i&15,i>>4))n++;
  if(n<3)return{ok:false,why:'too empty'};
  for(let a=2;a<=7;a++)for(const th of [1,2])for(const mir of [1,-1]){
    if(a*th*2+th>16)continue;
    const cells=new Set(),c=a;
    const put=(x,y)=>{for(let i=0;i<th;i++)for(let j=0;j<th;j++)cells.add(((mir>0?x:2*a-x)*th+i)+','+(y*th+j));};
    for(let k=-a;k<=a;k++){put(c,c+k);put(c+k,c);}
    for(let k=0;k<=a;k++){put(c+k,c-a);put(c+a,c+k);put(c-k,c+a);put(c-a,c-k);}
    const size=(2*a+1)*th;
    for(let oy=0;oy+size<=16;oy++)for(let ox=0;ox+size<=16;ox++){
      let miss=0,extra=0;
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){const want=cells.has(x+','+y),got=on(ox+x,oy+y);if(want&&!got)miss++;if(!want&&got)extra++;}
      if(miss<=(a>=4?1:0)&&extra<=Math.max(1,Math.floor((size*size-cells.size)*.06)))return{ok:false,why:'hate symbol'};
    }
  }
  return{ok:true};
}/*ENDDRAWRULES*/
  /*DAILYDEF*/const DAILY_CHEST=[100,150,200,300,400,500,750];
const QUESTS=[
  {id:'sloops',t:'Sink {n} pirate sloops',ev:'sloop',n:6,g:200,xp:60},
  {id:'galleons',t:'Sink {n} pirate galleons',ev:'galleon',n:2,g:250,xp:80},
  {id:'boss',t:'Sink a boss ship',ev:'boss',n:1,g:400,xp:150},
  {id:'captain',t:'Sink another captain',ev:'captain',n:1,g:300,xp:120},
  {id:'gold',t:'Earn {n} gold from sinkings',ev:'gold',n:600,g:200,xp:60},
  {id:'fit',t:'Fit {n} upgrades in a harbour',ev:'upgrade',n:2,g:150,xp:40},
  {id:'any',t:'Sink {n} ships of any kind',ev:'ship',n:10,g:300,xp:100},
];
const dayOf=now=>Math.floor(now/86400000);
// The same three quests for every captain on a given day (UTC).
function questsFor(day){let a=(day*2654435761)>>>0;const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const pool=QUESTS.map((q,i)=>i),out=[];while(out.length<3){const k=Math.floor(rnd()*pool.length);out.push(pool.splice(k,1)[0]);}return out.sort((x,y)=>x-y);}
/*ENDDAILYDEF*/
  /*ACHDEF*/// Achievements come from the captain's online record. Some give a title; some unlock looks (cosmetics).
const ACH=[
  {id:'first',n:'First Blood',d:'Sink your first ship',st:'sunk',need:1,ti:'Sea Dog'},
  {id:'sloops',n:'Sloop Hunter',d:'Sink 50 pirate sloops',st:'ks.sloop',need:50,ti:'Sloop Hunter'},
  {id:'galleons',n:'Galleon Breaker',d:'Sink 25 pirate galleons',st:'ks.galleon',need:25,ti:'Galleon Breaker'},
  {id:'boss',n:'Boss Slayer',d:'Sink a boss ship',st:'ks.boss',need:1,ti:'Boss Slayer'},
  {id:'bosses',n:'Terror of the Bosses',d:'Sink 10 boss ships',st:'ks.boss',need:10,ti:'Terror of the Bosses'},
  {id:'kraken',n:'Kraken Slayer',d:'Help slay the kraken',st:'ks.kraken',need:1,ti:'Kraken Slayer'},
  {id:'treasure',n:'Treasure Hunter',d:'Dig up 5 treasures',st:'ks.treasure',need:5,ti:'Treasure Hunter'},
  {id:'raider',n:'Raider',d:'Sink 5 merchant ships',st:'ks.merchant',need:5,ti:'Raider'},
  {id:'guardian',n:'Guardian of Trade',d:'Escort 5 convoys to port',st:'ks.escort',need:5,ti:'Guardian of Trade'},
  {id:'hunter',n:'Captain Hunter',d:'Sink 10 other captains',st:'ks.captain',need:10,ti:'Captain Hunter'},
  {id:'rich',n:'Wealthy',d:'Earn 10,000 gold',st:'earned',need:10000,ti:'the Wealthy'},
  {id:'faithful',n:'Faithful',d:'Open the daily chest 7 days in a row',st:'bs',need:7,ti:'the Faithful'},
  {id:'admiral',n:'Admiral of the Fleet',d:'Reach the rank of Admiral',st:'xp',need:9000,ti:'Admiral of the Fleet'},
  {id:'sotl',n:'Ship of the Line',d:'Own a Man-o\'-War',st:'ship.manowar',need:1,ti:'Ship of the Line'},
  {id:'fleet',n:'Fleet Sailor',d:'Join a fleet',st:'fleet',need:1,ti:'Fleet Sailor'},
  {id:'duelist',n:'Duelist',d:'Win 5 duels',st:'ks.duel',need:5,ti:'the Duelist'},
  {id:'champ',n:'Season Champion',d:'Finish a season in the top 10',st:'sr',need:1,ti:'Season Champion'},
  {id:'shark',n:'Shark Hunter',d:'Help destroy the megalodon',st:'ks.shark',need:1,ti:'Shark Hunter'},
  {id:'elf',n:'Naughty List',d:'Help sink Santa\'s Evil Helper',st:'ks.elf',need:1,ti:'Naughty List Breaker'},
];
// Titles from the shop and the Season Pass (not achievements): the captain has one when s.own lists its id.
const XTI=[{id:'founder',ti:'Founder'},{id:'s1cap',ti:'Gold Rush Captain'},{id:'s2cap',ti:'Christmas Captain'},{id:'s3cap',ti:'Navigator'},{id:'s4cap',ti:'Bane of the Deep'}];
const owns=(s,id)=>!!s&&Array.isArray(s.own)&&s.own.includes(id);
// Looks, 4 slots: wake trail, cannonball, figurehead, pet. Each option needs an achievement (a), something owned (o), or nothing.
const COS={
  trail:[{n:'White foam'},{n:'Golden wake',a:'treasure'},{n:'Purple wake',a:'kraken'},{n:'Emerald wake',a:'guardian'},{n:'Champion\'s blaze',a:'champ'},{n:'Steel wake',a:'shark'},{n:'Founder\'s wake',o:'founder'},{n:'Gold Rush wake',o:'s1wake'},{n:'Candy cane wake',o:'s2wake'},{n:'Wayfinder wake',o:'s3wake'},{n:'Frost wake',o:'s4wake'},{n:'Atlantean wake',o:'atlwake'}],
  ball:[{n:'Iron'},{n:'Fireballs',a:'hunter'},{n:'Purple shot',a:'kraken'},{n:'Gold shot',a:'rich'},{n:'Founder\'s shot',o:'founder'},{n:'Gold Rush shot',o:'s1shot'},{n:'Snowball shot',o:'s2shot'},{n:'Ink shot',o:'s3shot'},{n:'Star shot',o:'star'},{n:'Ice shot',o:'s4shot'}],
  fig:[{n:'None'},{n:'Mermaid',a:'faithful'},{n:'Lion',a:'admiral'},{n:'Eagle',a:'bosses'},{n:'Sea serpent',a:'raider'},{n:'Dragon head',o:'dragfig',k:7},{n:'World Serpent',o:'sfig',k:8}],
  pet:[{n:'None'},{n:'Parrot',a:'first'},{n:'Monkey',a:'boss'},{n:'Raven',o:'raven'}],
  // a 5th, optional digit of the look code (older codes have 4 digits and mean plain sails)
  sail:[{n:'Plain sails'},{n:'Woven sails',o:'s3sail'},{n:'Raven sails',o:'s4sail'}],
};
const COS_SLOTS=['trail','ball','fig','pet'];
function achStat(s,st){if(!s)return 0;if(st==='sr')return Array.isArray(s.sr)?s.sr.length:0;if(st.startsWith('ks.'))return (s.ks&&s.ks[st.slice(3)])|0;if(st==='ship.manowar')return s.ships&&s.ships.manowar?1:0;if(st==='fleet')return s.fleet?1:0;return s[st]|0;}
const achDone=(s,a)=>achStat(s,a.st)>=a.need;
// the look code: one character per slot, 0-9 then a-z (so a slot can have up to 36 choices); the 5th (sails) is optional
const COS_RE=/^[0-9a-z]{4,5}$/,cosDigit=c=>parseInt(c,36);
function cosOk(s,cx){if(typeof cx!=='string'||!COS_RE.test(cx))return false;
  if(cx.length===5){const o=COS.sail[cosDigit(cx[4])];if(!o||(o.o&&!owns(s,o.o)))return false;}
  return COS_SLOTS.every((k,i)=>{const o=COS[k][cosDigit(cx[i])];if(!o)return false;if(o.o)return owns(s,o.o);if(!o.a)return true;const a=ACH.find(x=>x.id===o.a);return !!a&&achDone(s,a);});}
// Create your captain (Season 4): one character per choice (0-9, a-z), then two for the extras (a bitmask).
// Order: body, skin, hair, hair colour, beard, hat, coat, coat colour, trim, extras. A woman captain has no beard;
// the jarl's helm and the fur-collar coat come from the Season 4 Pass.
const CAP={body:['m','f'],skin:6,hair:['short','long','curly','braids','bun','bald'],hairCol:8,beard:['none','stubble','goatee','full','braided'],
  hat:['tricorn','bicorne','cavalier','bandana','none','helm'],coat:['long','short','waistcoat','shirt','fur'],coatCol:7,trim:['gold','silver'],
  extras:['eyepatch','parrot','hook','pegleg','earring','cutlass','pistol'],need:{hat:{helm:'s4helm'},coat:{fur:'s4coat'}}};
const CAP_RE=/^[0-9a-z]{11}$/;
function capDecode(c){if(typeof c!=='string'||!CAP_RE.test(c))return null;const d=i=>parseInt(c[i],36),n=(k,i)=>Array.isArray(CAP[k])?CAP[k][d(i)]:(d(i)<CAP[k]?d(i):undefined);
  const o={body:n('body',0),skin:n('skin',1),hair:n('hair',2),hairCol:n('hairCol',3),beard:n('beard',4),hat:n('hat',5),coat:n('coat',6),coatCol:n('coatCol',7),trim:n('trim',8)},x=parseInt(c.slice(9),36);
  if(Object.values(o).some(v=>v===undefined)||x>=(1<<CAP.extras.length))return null;o.extras=CAP.extras.filter((e,i)=>x&(1<<i));if(o.body==='f'&&o.beard!=='none')return null;return o;}
function capEncode(o){const e=(k)=>(Array.isArray(CAP[k])?CAP[k].indexOf(o[k]):o[k]).toString(36);let x=0;(o.extras||[]).forEach(v=>{const i=CAP.extras.indexOf(v);if(i>=0)x|=1<<i;});
  return e('body')+e('skin')+e('hair')+e('hairCol')+e('beard')+e('hat')+e('coat')+e('coatCol')+e('trim')+x.toString(36).padStart(2,'0');}
function capOk(s,c){const o=capDecode(c);if(!o)return false;for(const k in CAP.need){const it=CAP.need[k][o[k]];if(it&&!owns(s,it))return false;}return true;}
// Your island (Season 4, kept for good): bought with gold, then built up piece by piece wherever you like. Prices approved
// by Gary on 16 Dec 2026. Each captain's island is their own (only they see it), at one of the spots below near a harbour.
const ISL={price:15000,sites:[[32,48],[-37,45],[-46,-25],[33,-40],[226,-150],[134,-111],[146,-203],[-140,221],[-224,151],[-132,135]],
  r:[9,12,15],sizeP:[0,10000,20000],max:60,near:75,roof:500,roofs:['red','blue','green','slate'],towerUp:5000,towerMax:3,vaultUp:6000,vaultMax:5,vaultCap:5000,
  cost:{hut:1200,house:1800,house2:2500,tavern:4500,windmill:2500,stall:1200,statue:3500,wall:800,fence:150,path:100,garden:300,palm:200,
    lighthouse:4000,jetty:1500,tower:3000,shipyard:6000,vault:6000,ilant:0,rune:0,lhouse:0,karm:0,gqueen:0,qcrown:0,wbanner:0},
  one:['lighthouse','shipyard','vault','ilant','rune','lhouse','karm','gqueen','qcrown','wbanner'],need:{ilant:'ilant',rune:'rune',lhouse:'lhouse',karm:'karm',gqueen:'gqueen',qcrown:'qcrown',wbanner:'wbanner'},
  roofed:['hut','house','house2','tavern']};
const ISL_T=Object.keys(ISL.cost);
// an island item is [type number, x*10, z*10, turn (0-7, eighths of a circle), extra (roof colour or tower level)]
function islSite(s){return s&&s.isl&&ISL.sites[s.isl.st]?ISL.sites[s.isl.st]:null;}
function islHas(s,t){return !!(s&&s.isl&&Array.isArray(s.isl.it)&&s.isl.it.some(i=>ISL_T[i[0]]===t));}
function vaultCap(s){const v=s&&s.isl?s.isl.v|0:0;return v>0?ISL.vaultCap*Math.pow(2,v-1):0;}
function islNear(s,p,d){const st=islSite(s);return !!st&&!!p&&typeof p.x==='number'&&Math.hypot(p.x-st[0],p.z-st[1])<(d||ISL.near);}
/*ENDACHDEF*/
  /*SEASONDEF*/// Seasons last 6 weeks (season 1 began Monday 12 October 2026); each has a theme. Weekends bring an event.
const SEASON0_WEEK=2963;
const SEASONS=[
  {id:'gold',n:'Gold Rush',d:'Treasure maps turn up twice as often, and dug-up treasure pays 50% more.'},
  {id:'kraken',n:'Kraken Season',d:'The kraken is tougher, stays longer and pays 50% more.'},
  {id:'ghost',n:'Ghost Fleet',d:'Ghostly pirates haunt the sea. Every pirate sunk pays 25% more.'},
  {id:'storm',n:'Storm Season',d:'Storms roll in far more often. Hold on to your hat.'},
];
// Season 2 is a one-off Christmas season (23 Nov 2026 - 3 Jan 2027) and season 3 a one-off Voyagers season (4 Jan - 14 Feb 2027);
// Season 4 is a one-off Rise of the Deep season (15 Feb - 28 Mar 2027); the cycle above carries on after it, starting with Kraken Season.
const XMAS={id:'xmas',n:'Christmas is Coming',d:'Snow on the islands, lights on every ship, and treasure turns into presents that pay 50% more. In December, Santa\'s Evil Helper sails in every evening at 8pm (Malta time).'};
// Season 3: Pacific voyaging canoes for sale (kept for good), and Te Wheke the giant octopus rises in place of the kraken.
// Season 4: winter seas, Viking longships for sale (kept for good), the Kraken Queen and the World Serpent.
const DEEP={id:'deep',n:'Rise of the Deep',d:'Winter comes to the bay. Viking longships join the shipyard: buy one with gold this season and keep it for good. The Kraken Queen rises with her young, and the World Serpent coils up from the deep.'};
// A season ship is sold for gold only in its own season; after it, for real money (Google Play, STORE.sh*).
const SEASON_NO={voyagers:3,deep:4};
// Season 4's Kraken Queen rises in place of the kraken: three times as tough, with her young; pays more, and the crown
// trophy for your island the first time she's beaten.
const QUEEN={hp:300,g:3000,xp:1200,n:'The Kraken Queen'};
const VOYAGERS={id:'voyagers',n:'Season of the Voyagers',d:'Pacific voyaging canoes join the bay: buy one with gold this season and keep it for good. Te Wheke, the giant octopus, rises in place of the kraken.'};
// New Year party (31 Dec - 1 Jan, Malta time): a disco in the bay and double gold.
const NEWYEAR={from:1798671600000,to:1798844400000,id:'newyear',n:'New Year party',d:'A disco in the bay! Every ship you sink pays double gold, the bosses too.'};
// Malta's calendar date: December and the New Year are always UTC+1 there.
const mtDate=now=>new Date(now+3600000);
// Advent calendar, 1-24 December (Malta time): one door a day; open ADVENT.star doors to win the Star shot.
const ADVENT={gold:[100,100,150,100,150,200,250,100,150,150,200,150,250,300,150,200,200,250,300,350,250,300,400,1000],star:20};
function adventDay(now){const d=mtDate(now);return d.getUTCMonth()===11&&d.getUTCDate()<=24?d.getUTCDate():0;}
// Santa's Evil Helper: a boss ship that sails in at 8pm Malta time every evening in December 2026 and stays 15 minutes.
// Its slot is the day number (days since 1970); everyone shares its health.
const ELF={hp:300,minHits:3,at:19*3600000,life:900000,from:1796083200000,to:1798761600000,n:'Santa\'s Evil Helper'};
function elfSlot(now){if(now<ELF.from||now>=ELF.to)return -1;const d=Math.floor(now/86400000),t=now-d*86400000;return t>=ELF.at&&t<ELF.at+ELF.life?d:-1;}
// Season 3 sea monsters (Giant Clam, Reef Serpent, Storm Bird), only in the Season of the Voyagers. One may come out in any
// 10-minute window (never with the megalodon), about once an hour and stays 3 minutes; everyone shares its health.
// The clam has a pearl one time in four (+300 gold). The Storm Bird brings a storm with it.
const SEAM={slot:600000,life:180000,hp:150,odds:5,minHits:3,pearl:300,kinds:['clam','serpent','bird'],n:{clam:'The Giant Clam',serpent:'The Reef Serpent',bird:'The Storm Bird'}};
function seamHash(slot,k){let a=(slot^k)>>>0;a^=a>>>16;a=Math.imul(a,0x85ebca6b)>>>0;a^=a>>>13;a=Math.imul(a,0xc2b2ae35)>>>0;a^=a>>>16;return a>>>0;}
// Season 4: the World Serpent comes out in about one window in five instead (a team fight: much tougher, stays longer, pays more,
// and each one beaten gives a serpent scale; WSERP.figAt scales make the serpent figurehead).
const WSERP={hp:300,life:300000,g:2500,xp:1000,figAt:5,n:'The World Serpent'};
function seamKind(slot){const id=seasonAt(slot*SEAM.slot).id;if((id!=='voyagers'&&id!=='deep')||sharkRises(slot)||seamHash(slot,0x27d4eb2f)%SEAM.odds!==0)return null;return id==='deep'?'wserp':SEAM.kinds[seamHash(slot,0x165667b1)%3];}
const seamHp=k=>k==='wserp'?WSERP.hp:SEAM.hp,seamLife=k=>k==='wserp'?WSERP.life:SEAM.life;
function seamPearl(slot){return seamKind(slot)==='clam'&&seamHash(slot,0x3c6ef372)%4===0;}
const WEEKENDS=[
  {id:'gold2',n:'Double gold weekend',d:'Every ship you sink pays double gold.'},
  {id:'kraken2',n:'Kraken weekend',d:'The kraken pays double, and stays longer.'},
  {id:'fleet2',n:'Fleet tournament',d:'Port battle points count double.'},
];
const LAUNCH={from:1793574000000,to:1794783600000,id:'launch',n:'Launch double gold',d:'Every ship you sink pays double gold, the kraken and the megalodon too.'};
const weekNo=now=>Math.floor((now/86400000+3)/7);
function seasonAt(now){const w=weekNo(now)-SEASON0_WEEK,n=Math.floor(w/6),c=n>3?n-3:n,k=((c%SEASONS.length)+SEASONS.length)%SEASONS.length;return Object.assign({no:n+1,weeksLeft:6-(w-n*6)},n===1?XMAS:n===2?VOYAGERS:n===3?DEEP:SEASONS[k]);}
function eventAt(now){if(LAUNCH.from&&now>=LAUNCH.from&&now<LAUNCH.to)return LAUNCH;if(now>=NEWYEAR.from&&now<NEWYEAR.to)return NEWYEAR;const d=(Math.floor(now/86400000)+4)%7;if(d!==6&&d!==0)return null;return WEEKENDS[((weekNo(now)%WEEKENDS.length)+WEEKENDS.length)%WEEKENDS.length];}
// gold multiplier for a reward at a moment in time
function eventMul(kind,now){const S=seasonAt(now),E=eventAt(now);let m=1;
  if((S.id==='gold'||S.id==='xmas')&&kind==='treasure')m*=1.5;
  if(S.id==='kraken'&&kind==='kraken')m*=1.5;
  if(S.id==='ghost'&&['sloop','galleon','fireship','boss'].includes(kind))m*=1.25;
  if(E&&E.id==='gold2'&&['sloop','galleon','fireship','boss','merchant','kraken'].includes(kind))m*=2;
  if(E&&E.id==='kraken2'&&kind==='kraken')m*=2;
  if(E&&(E.id==='launch'||E.id==='newyear')&&['sloop','galleon','fireship','boss','merchant','kraken','shark','elf'].includes(kind))m*=2;
  return m;}
// The shop (Google Play): Founder's Pack (on sale until 30 Nov 2026, Malta time), Lifetime No ads, Season Pass,
// and ships from past seasons (each one its own purchase, only after its season has ended).
const STORE={founder:{sku:'founder_pack',g:2000,until:1796079600000},lifetime:{sku:'noads_lifetime'},pass:{sku:'season_pass'},
  sh_outrigger:{sku:'ship_outrigger',ship:'outrigger',season:'voyagers'},sh_drua:{sku:'ship_drua',ship:'drua',season:'voyagers'},sh_doublecanoe:{sku:'ship_double_canoe',ship:'doublecanoe',season:'voyagers'}};
// a season ship's season is over (then it can only be bought with real money)
const seasonOver=(season,now)=>!!SEASON_NO[season]&&seasonAt(now).no>SEASON_NO[season];
const NA_LIFETIME=4102444800000;   // "no ads until the year 2100"
// The Season Pass: 10 steps, each needs PASS.step more XP earned this season. [free reward, pass reward]:
// a number is gold; w/b/t are this season's wake, cannonballs and title (a season without its own items pays PASS.swap gold).
const PASS={sailTier:7,step:300,tiers:[[100,300],[100,'b'],[150,400],[150,500],[200,'t'],[200,600],[250,700],[250,800],[300,1000],[500,'w']],swap:750,
  items:{1:{w:'s1wake',b:'s1shot',t:'s1cap'},2:{w:'s2wake',b:'s2shot',t:'s2cap'},3:{w:'s3wake',b:'s3shot',t:'s3cap',s:'s3sail'}}};
// Season 4's own pass: 20 steps of PASS.step XP (approved by Gary on 16 Dec 2026). A reward is gold (a number), something to
// own {o} (ship looks, title, captain clothes, island pieces) or extra Sunken City dives {d}.
const PASS4={tiers:[[100,300],[100,{o:'s4shot'}],[{o:'ilant'},400],[150,{o:'s4coat'}],[150,{o:'s4cap'}],[{o:'rune'},500],[200,{o:'raven'}],[200,{o:'lhouse'}],[{d:1},600],[250,{o:'s4wake'}],
  [250,{o:'s4helm'}],[300,700],[300,{o:'dragfig'}],[{d:1},800],[350,{o:'s4sail'}],[400,{o:'karm'}],[400,1000],[450,1200],[500,1500],[1000,{o:'gqueen'}]]};
const passSteps=n=>n===4?PASS4.tiers.length:PASS.tiers.length;
// a season with its own sails gives them on the pass at step PASS.sailTier+1 (instead of that step's gold)
function passReward(n,i,prem){if(n===4){const T4=PASS4.tiers[i];if(!T4)return null;const r4=T4[prem?1:0];return typeof r4==='number'?{g:r4}:r4;}const T=PASS.tiers[i];if(!T)return null;const it0=PASS.items[n];if(prem&&i===PASS.sailTier&&it0&&it0.s)return{o:it0.s};const r=T[prem?1:0];if(typeof r==='number')return{g:r};const it=PASS.items[n];return it&&it[r]?{o:it[r]}:{g:PASS.swap};}
// Season 4's Sunken City: it rises in a new spot every 10 minutes and stays a minute; sail onto it and dive in the bell.
// Air for about 35 seconds a chest (5 chests); 2 free dives a day (plus extra ones from the Season 4 Pass). Chests 0, 3 and 4
// hold 300-600 gold, the temple chest (1) 1,000 gold and an Atlantean pearl, the hidden chest (2) 1,500 gold.
// Out of air: the bell is pulled up and you keep half the gold. 5 pearls trade for the Atlantean wake.
const SUNK={slot:600000,show:60000,air:175000,free:2,temple:1000,hidden:1500,pearls:5};
const sunkOn=slot=>seasonAt(slot*SUNK.slot).id==='deep';
function sunkChest(slot,i){if(i===1)return SUNK.temple;if(i===2)return SUNK.hidden;return 300+(seamHash(slot,0x51ed27+i*7919)%301);}
// Fort Wars (from Season 4, every week): the Frozen Fort out at sea. Fleets (or captains alone) attack it any time; the fleet
// with the most war points at Sunday midnight (UTC) holds it all next week and its captains get 25% more gold at sea.
// Everyone earns war marks towards the week's three chests. Numbers as in the Fort Wars designs (Dec 2026).
const FORT={x:-200,z:35,r:17,ring:46,near:76,marks:{sink:10,hit:2,min:1},pts:{sink:50,min:60,hit:5},
  chests:[{m:100,g:1000,xp:0},{m:300,g:2500,xp:500},{m:600,g:5000,xp:0,o:'wbanner'}],win:2000,bonus:1.25};
const fortOpen=now=>seasonAt(now).no>=4;
const fortIn=(p,extra)=>!!p&&typeof p.x==='number'&&Math.hypot(p.x-FORT.x,p.z-FORT.z)<FORT.ring+(extra||0);
/*ENDSEASONDEF*/
  const docked = p => !!p && inHarbour(p.x, p.z);
  // XP also counts towards this season's Season Pass
  function addXp(s, v, now) {
    s.xp += v; const n = seasonAt(num(now) ? now : Date.now()).no;
    if (!s.px || s.px.n !== n) s.px = { n, x: 0 };
    s.px = { n, x: s.px.x + v };
  }
  const atSea = (p, now) => !!p && p.al === 1 && num(p.t) && now - p.t <= RATE.freshMs && !inHarbour(p.x, p.z);

  // req = {k:'kill'|'up'|'repair'|'ship'|'look'|'reset', e?, id?, lk?, dw?}; player = this captain's /players record (or null)
  // Returns {save, ok, reason, strike}
  function processRequest(saveIn, req, player, now, opts) {
    const s = norm(saveIn);
    const no = (reason, strike) => ({ save: s, ok: false, reason, strike: !!strike });
    if (!req || typeof req.k !== 'string') return no('malformed');
    switch (req.k) {
      case 'kill': {
        const K = KILL[req.e];
        if (!K) return no('unknown ship type');
        if (!atSea(player, now)) return no('not at sea');
        const rl = s.rl ? { ...s.rl } : { b: RATE.cap, t: now, lb: 0, rj: 0 };
        rl.b = Math.min(RATE.cap, (num(rl.b) ? rl.b : RATE.cap) + Math.max(0, now - (num(rl.t) ? rl.t : now)) / 60000 * RATE.perMin);
        rl.t = now;
        const reject = reason => {
          rl.rj = (rl.rj | 0) + 1; const strike = rl.rj >= RATE.maxRejects; if (strike) rl.rj = 0;
          s.rl = rl; return no(reason, strike);
        };
        if (req.e === 'boss') { if (now - (rl.lb || 0) < RATE.bossGapMs) return reject('boss claimed too soon'); rl.lb = now; }
        else if (K.gap) {
          const key = 'l' + req.e[0] + req.e[1];
          if (now - (rl[key] || 0) < K.gap) return reject(req.e + ' claimed too soon');
          if (req.e === 'kraken') { if (!/^[0-9]{1,9}$/.test(String(req.id)) || String(s.kl) === String(req.id)) return reject('kraken already claimed'); s.kl = String(req.id); }
          if (req.e === 'shark') { if (!/^[0-9]{1,9}$/.test(String(req.id)) || String(s.shl) === String(req.id)) return reject('shark already claimed'); s.shl = String(req.id); }
          if (req.e === 'seam') { if (!/^[0-9]{1,9}$/.test(String(req.id)) || String(s.sml) === String(req.id)) return reject('monster already claimed'); s.sml = String(req.id); }
          if (req.e === 'elf') { if (!/^[0-9]{1,9}$/.test(String(req.id)) || String(s.ell) === String(req.id)) return reject('boss already claimed'); s.ell = String(req.id); }
          rl[key] = now;
        }
        else { if (rl.b < K.pts) return reject('sinking faster than pirates appear'); rl.b -= K.pts; }
        rl.rj = 0; s.rl = rl;
        const ship = ['sloop', 'galleon', 'boss', 'fireship', 'merchant', 'kraken', 'shark', 'seam', 'elf'].includes(req.e);
        s.ks = { ...(s.ks || {}), [req.e]: ((s.ks && s.ks[req.e]) | 0) + 1 };
        // Season 4: the Kraken Queen and the World Serpent pay their own rewards
        const queen = req.e === 'kraken' && seasonAt(now).id === 'deep', wserp = req.e === 'seam' && seamKind(Number(req.id)) === 'wserp';
        const base = queen ? QUEEN : wserp ? WSERP : K;
        const g = Math.round(base.g * (opts && opts.goldMul || 1) * eventMul(req.e, now));
        s.gold += g; s.earned += g; addXp(s, base.xp, now); if (ship) s.sunk += 1;
        if (queen && !owns(s, 'qcrown')) s.own = [...new Set((s.own || []).concat(['qcrown']))];
        if (ship && fortOpen(now) && fortIn(player, 30)) fortMarks(s, now, FORT.marks.sink);
        if (wserp) { s.scl = (s.scl | 0) + 1; if (s.scl >= WSERP.figAt && !owns(s, 'sfig')) s.own = [...new Set((s.own || []).concat(['sfig']))]; }
        if (req.e === 'seam' && seamPearl(Number(req.id))) { s.gold += SEAM.pearl; s.earned += SEAM.pearl; }
        questEvent(s, req.e, 1, now); if (ship) questEvent(s, 'ship', 1, now); questEvent(s, 'gold', g, now);
        return { save: s, ok: true };
      }
      case 'up': {
        const U = UPGRADES[req.id];
        if (!U) return no('unknown upgrade');
        if (!docked(player)) return no('not in harbour');
        const lvl = s.up[req.id];
        if (lvl >= U.max) return no('already fitted');
        const price = U.price(lvl);
        if (s.gold < price) return no('not enough gold');
        s.gold -= price; s.up[req.id] = lvl + 1; questEvent(s, 'upgrade', 1, now);
        return { save: s, ok: true };
      }
      case 'repair': {
        // free at your own island's shipyard
        if (islHas(s, 'shipyard') && islNear(s, player, 40)) return { save: s, ok: true };
        if (!docked(player)) return no('not in harbour');
        if (s.gold < REPAIR) return no('not enough gold');
        s.gold -= REPAIR; return { save: s, ok: true };
      }
      case 'ship': {
        const S = SHIPS[req.id];
        if (!S) return no('unknown ship');
        // switching to a ship you already own: in harbour, or before setting sail (from the main menu)
        if (s.ships[req.id]) { if (atSea(player, now) && !(islHas(s, 'jetty') && islNear(s, player, 40))) return no('not in harbour'); useShip(s, req.id); return { save: s, ok: true }; }
        if (!docked(player)) return no('not in harbour');
        if (S.season && seasonAt(now).id !== S.season) return no('only for sale in its season');
        if (rankIdx(s.xp) + 1 < S.rank) return no('rank too low');
        if (s.gold < S.price) return no('not enough gold');
        s.gold -= S.price; s.ships[req.id] = true; useShip(s, req.id);
        return { save: s, ok: true };
      }
      case 'look': {
        const pt = checkPaint(req.lk, req.dw, s.xp);
        if (!pt) return no('paint not unlocked');
        if (pt.dw && !(s.dok && s.dok[pt.dw])) return no('drawing not approved');
        s.paint = pt; return { save: s, ok: true };
      }
      case 'daily': {
        const day = dayOf(now), d = s.daily;
        if (d && d.d >= day) return no('already claimed today');
        const st = d && d.d === day - 1 ? d.st + 1 : 1;
        const g = DAILY_CHEST[Math.min(st, DAILY_CHEST.length) - 1];
        s.daily = { d: day, st }; s.bs = Math.max(s.bs | 0, st); s.gold += g; addXp(s, 10 * Math.min(st, 7), now);
        return { save: s, ok: true, g };
      }
      case 'quest': {
        const i = Number(req.id); if (![0, 1, 2].includes(i)) return no('unknown quest');
        const day = dayOf(now); const q = questDay(s, day); const Q = QUESTS[questsFor(day)[i]];
        if (q.c[i]) return no('already claimed');
        if (q.p[i] < Q.n) return no('quest not finished');
        q.c[i] = true; s.gold += Q.g; addXp(s, Q.xp, now);
        return { save: s, ok: true };
      }
      case 'title': {
        if (req.id === '' || req.id === 'none') { delete s.title; return { save: s, ok: true }; }
        const x = XTI.find(t => t.id === req.id);
        if (x) { if (!owns(s, x.id)) return no('title not earned'); s.title = x.id; return { save: s, ok: true }; }
        const a = ACH.find(x => x.id === req.id);
        if (!a || !achDone(s, a)) return no('title not earned');
        s.title = a.id; return { save: s, ok: true };
      }
      // Create your captain: the look is checked (pass clothes must be owned) and kept with the save
      // your island: buy it, grow it, place and move things, roofs, towers and the vault
      case 'isl': return islRequest(s, req, player, no);
      // Fort Wars: a minute in the ring, a hit on the fort, a weekly chest, the winners' bonus
      case 'fort': {
        if (!fortOpen(now)) return no('Fort Wars has not started');
        if (req.op === 'tick') { if (opts && opts.fortHolder) return no('your fleet holds the fort'); if (!atSea(player, now) || !fortIn(player, 4)) return no('not in the ring'); const f = fortWeek(s, now); if (now - f.lt < 55000) return no('too soon'); f.lt = now; fortMarks(s, now, FORT.marks.min); return { save: s, ok: true, fp: FORT.pts.min }; }
        if (req.op === 'hit') { if (opts && opts.fortHolder) return no('your fleet holds the fort'); if (!atSea(player, now) || !fortIn(player, 30)) return no('too far from the fort'); const f = fortWeek(s, now); if (now - f.lh < 2800) return no('too soon'); f.lh = now; fortMarks(s, now, FORT.marks.hit); return { save: s, ok: true, fp: FORT.pts.hit }; }
        if (req.op === 'chest') { const i = req.ii, C = FORT.chests[i]; if (!C) return no('unknown chest'); const f = fortWeek(s, now); if (f.m < C.m) return no('not enough war marks'); if (f.c & (1 << i)) return no('already claimed');
          f.c |= 1 << i; s.gold += C.g; s.earned += C.g; if (C.xp) addXp(s, C.xp, now); if (C.o) s.own = [...new Set((s.own || []).concat([C.o]))]; return { save: s, ok: true }; }
        if (req.op === 'win') { const wk = weekOf(now) - 1; if (!(opts && opts.fortHolder)) return no('your fleet did not hold the fort'); if (s.fww === wk) return no('already claimed'); s.fww = wk; s.gold += FORT.win; s.earned += FORT.win; return { save: s, ok: true }; }
        return no('unknown fort request');
      }
      // the Sunken City: start a dive (uses a free dive, then an extra one), finish it with the chests found, trade pearls
      case 'dive': {
        if (req.op === 'trade') { if ((s.prl | 0) < SUNK.pearls) return no('not enough pearls'); s.prl -= SUNK.pearls; if (!s.prl) delete s.prl; s.own = [...new Set((s.own || []).concat(['atlwake']))]; return { save: s, ok: true }; }
        if (req.op === 'start') {
          const sl = Number(req.id); if (!/^[0-9]{1,9}$/.test(String(req.id)) || !sunkOn(sl)) return no('no Sunken City now');
          if (now < sl * SUNK.slot || now > sl * SUNK.slot + SUNK.show + 15000) return no('the city has sunk');
          if (s.dvs && s.dvs.id === sl) return no('already dived here');
          const d = dayOf(now), used = s.dv && s.dv.d === d ? s.dv.n : 0;
          if (used >= SUNK.free) { if (!(s.xd > 0)) return no('no dives left today'); s.xd--; if (!s.xd) delete s.xd; }
          s.dv = { d, n: used + 1 }; s.dvs = { id: sl, t: now, done: 0 }; return { save: s, ok: true };
        }
        if (req.op === 'end') {
          const D = s.dvs; if (!D || D.done) return no('no dive under way');
          if (now - D.t > SUNK.air + 60000) return no('too late');
          const bits = Number.isInteger(req.iv) && req.iv >= 0 && req.iv < 32 ? req.iv : 0, out = req.ir === 1;
          let g = 0; for (let i = 0; i < 5; i++) if (bits & (1 << i)) g += sunkChest(D.id, i);
          if (out) g = Math.floor(g / 2);
          s.gold += g; s.earned += g; if (bits & 2) s.prl = (s.prl | 0) + 1;
          s.dvs = { ...D, done: 1 }; questEvent(s, 'gold', g, now); return { save: s, ok: true, g };
        }
        return no('unknown dive request');
      }
      case 'cap': {
        if (!capOk(s, req.c)) return no('captain look not allowed');
        s.cap = req.c; return { save: s, ok: true };
      }
      case 'cos': {
        if (!cosOk(s, req.cx)) return no('look not unlocked');
        if (req.cx === '0000') delete s.cx; else s.cx = req.cx; return { save: s, ok: true };
      }
      case 'season': {
        const n = Number(req.id); if (!Number.isInteger(n) || n < 1) return no('unknown season');
        if (!(opts && opts.seasonTop === n)) return no('not in that season\'s top 10');
        if ((s.sr || []).includes(n)) return no('already claimed');
        s.sr = (s.sr || []).concat([n]).slice(-20); s.gold += 1000; return { save: s, ok: true };
      }
      case 'starter': {
        if (s.sg0) return no('starter reward already given');
        s.sg0 = true; s.gold += 300; return { save: s, ok: true };
      }
      // a short video watched (or skipped with the No ads subscription): a little gold, a few times a day
      case 'adgold': {
        const day = dayOf(now), a = s.ad && s.ad.d === day ? { ...s.ad } : { d: day, n: 0, c: 0 };
        if (a.n >= ADS.perDay) return no('no more video rewards today');
        a.n += 1; s.ad = a; s.gold += ADS.gold; return { save: s, ok: true, g: ADS.gold };
      }
      // today's chest paid again, once, after a video
      case 'chest2': {
        const day = dayOf(now), d = s.daily, a = s.ad && s.ad.d === day ? { ...s.ad } : { d: day, n: 0, c: 0 };
        if (!(d && d.d === day)) return no('open today\'s chest first');
        if (a.c) return no('already doubled today');
        const g = DAILY_CHEST[Math.min(d.st, DAILY_CHEST.length) - 1];
        a.c = 1; s.ad = a; s.gold += g; return { save: s, ok: true, g };
      }
      // the No ads subscription; the referee has already asked Google Play when it runs out (opts.noAdsUntil)
      case 'noads': {
        if (!(opts && num(opts.noAdsUntil))) return no('subscription not confirmed by Google Play');
        if (owns(s, 'lifetime')) s.na = NA_LIFETIME;
        else if (opts.noAdsUntil > 0) s.na = Math.floor(opts.noAdsUntil); else delete s.na;
        return { save: s, ok: true };
      }
      // a purchase Google Play has confirmed to the referee (opts.bought)
      case 'buy': {
        const id = req.id;
        if (!STORE[id]) return no('unknown product');
        if (!(opts && opts.bought && opts.bought.id === id)) return no('purchase not confirmed by Google Play');
        const own = add => { s.own = [...new Set((s.own || []).concat([add]))]; };
        if (id === 'founder') { if (owns(s, 'founder')) return no('already a Founder'); own('founder'); s.gold += STORE.founder.g; }
        if (id === 'lifetime') { own('lifetime'); s.na = NA_LIFETIME; }
        if (STORE[id].ship) { if (!seasonOver(STORE[id].season, now)) return no('still on sale for gold this season'); if (s.ships[STORE[id].ship]) return no('already own this ship'); s.ships[STORE[id].ship] = true; }
        if (id === 'pass') { const n = seasonAt(now).no; if ((s.pp || []).includes(n)) return no('already have this season\'s pass'); s.pp = (s.pp || []).concat([n]).slice(-30); }
        return { save: s, ok: true };
      }
      // claim a Season Pass reward: id 'f3' = free step 4, 'p3' = pass step 4
      case 'pass': {
        const m = /^([fp])([0-9]{1,2})$/.exec(String(req.id || ''));
        if (!m) return no('unknown reward');
        const prem = m[1] === 'p', i = +m[2], n = seasonAt(now).no;
        if (i >= passSteps(n)) return no('unknown reward');
        const xp = s.px && s.px.n === n ? s.px.x : 0;
        if (xp < (i + 1) * PASS.step) return no('step not reached');
        if (prem && !(s.pp || []).includes(n)) return no('no Season Pass');
        const pc = s.pc && s.pc.n === n ? { ...s.pc } : { n, f: 0, p: 0 };
        const bit = 1 << i, key = prem ? 'p' : 'f';
        if (pc[key] & bit) return no('already claimed');
        const r = passReward(n, i, prem);
        pc[key] |= bit; s.pc = pc;
        if (r.g) s.gold += r.g;
        if (r.o) s.own = [...new Set((s.own || []).concat([r.o]))];
        if (r.d) s.xd = (s.xd | 0) + r.d;   // extra Sunken City dives
        return { save: s, ok: true, g: r.g || 0 };
      }
      // a repair video at sea (or with No ads, the button): one every few minutes
      case 'adfix': {
        if (now - (s.af || 0) < ADS.fixGap) return no('repair video too soon');
        s.af = now; return { save: s, ok: true };
      }
      // the free chest after a video, every few hours
      case 'advent': {
        const d = adventDay(now), y = mtDate(now).getUTCFullYear();
        if (!d) return no('the Advent calendar is closed');
        let bits = s.ay === y ? (s.av | 0) : 0;
        if (bits & (1 << (d - 1))) return no('today\'s door is already open');
        bits |= 1 << (d - 1); s.av = bits; s.ay = y;
        const g = ADVENT.gold[d - 1]; s.gold += g;
        let n = 0; for (let b = bits; b; b &= b - 1) n++;
        if (n >= ADVENT.star && !owns(s, 'star')) s.own = (s.own || []).concat(['star']);
        return { save: s, ok: true, g };
      }
      case 'adchest': {
        if (now - (s.ac || 0) < ADS.chestGap) return no('free chest not ready');
        s.ac = now; s.gold += ADS.chest; return { save: s, ok: true, g: ADS.chest };
      }
      case 'reset': {
        const f = fresh(); if (s.rl) f.rl = s.rl; if (s.na) f.na = s.na; if (s.ad) f.ad = s.ad; if (s.sg0) f.sg0 = true; if (s.sr) f.sr = s.sr; for (const k of ['ks', 'dn', 'bs', 'own', 'pp', 'px', 'pc', 'af', 'ac', 'av', 'ay']) if (s[k]) f[k] = s[k];   // the captain's log survives a new voyage   // keep the rate limiter so a reset can't be used to farm
        const pt = s.paint && checkPaint(s.paint.lk, s.paint.dw, 0); if (pt) f.paint = pt;   // keep colours a Deckhand may use
        return { save: f, ok: true };
      }
      default: return no('unknown request');
    }
  }
  // Video rewards: gold per video and videos per day
  const ADS = { gold: 100, perDay: 5, fixGap: 300000, chest: 150, chestGap: 4 * 3600000 };
  // Drawing checks cost a little money (AI), so each captain gets CHECKS.perHour of them.
  const CHECKS = { perHour: 15 };
  function checkQuota(saveIn, now) {
    const s = norm(saveIn); const ck = s.ck && now - s.ck.t < 3600000 ? { ...s.ck } : { n: 0, t: now };
    if (ck.n >= CHECKS.perHour) return { save: s, ok: false };
    ck.n++; s.ck = ck; return { save: s, ok: true };
  }
  // Record the checker's answer; approved drawings may then be used as an emblem.
  function applyCheck(saveIn, dw, ok, why, now) {
    const s = norm(saveIn);
    s.dchk = { dw, ok: !!ok, why: String(why || '').slice(0, 80), t: now };
    if (ok) { s.dok = { ...(s.dok || {}), [dw]: now }; const k = Object.keys(s.dok).sort((a, b) => s.dok[a] - s.dok[b]); while (k.length > 12) delete s.dok[k.shift()]; }
    return s;
  }
  // A drawing was found to be rude after all (reports): take it off the ship and out of the approved list.
  function removeDrawing(saveIn, dw) {
    const s = norm(saveIn);
    if (s.dok) { delete s.dok[dw]; if (!Object.keys(s.dok).length) delete s.dok; }
    if (s.paint && s.paint.dw === dw) s.paint = { lk: s.paint.lk.slice(0, 6) + '1' };
    return s;
  }
  // Today's quest record (a new day starts fresh).
  function questDay(s, day) { if (!s.q || s.q.d !== day) s.q = { d: day, p: [0, 0, 0], c: [false, false, false] }; return s.q; }
  // Something happened that may count towards today's quests.
  function questEvent(s, ev, amount, now) {
    const day = dayOf(now), q = questDay(s, day);
    questsFor(day).forEach((qi, i) => { const Q = QUESTS[qi]; if (Q.ev === ev && !q.c[i]) q.p[i] = Math.min(Q.n, q.p[i] + amount); });
  }
  // A captain sank: they lose half the gold in their hold.
  function fortWeek(s, now) { const w = weekOf(now); if (!s.fw || s.fw.w !== w) s.fw = { w, m: 0, c: 0, lt: 0, lh: 0 }; return s.fw; }
  function fortMarks(s, now, n) { fortWeek(s, now).m += n; }
  function islRequest(s, req, player, no) {
    const op = req.op, pay = g => { if (s.gold < g) return false; s.gold -= g; return true; };
    if (op === 'buy') {
      if (s.isl) return no('you already have an island');
      if (!Number.isInteger(req.ii) || !ISL.sites[req.ii]) return no('unknown spot');
      if (!docked(player)) return no('buy it in a harbour');
      if (!pay(ISL.price)) return no('not enough gold');
      s.isl = { st: req.ii, sz: 0, v: 0, it: [] }; return { save: s, ok: true };
    }
    if (!s.isl) return no('no island yet');
    if (!islNear(s, player)) return no('sail to your island first');
    const I = s.isl, it = I.it, R = ISL.r[I.sz] * 10, inside = (x, z) => Number.isInteger(x) && Number.isInteger(z) && Math.hypot(x, z) <= R;
    if (op === 'size') { if (I.sz >= 2) return no('already the biggest'); if (!pay(ISL.sizeP[I.sz + 1])) return no('not enough gold'); I.sz++; return { save: s, ok: true }; }
    if (op === 'put') {
      const t = ISL_T.indexOf(req.id); if (t < 0) return no('unknown item');
      if (it.length >= ISL.max) return no('your island is full');
      if (!inside(req.ix, req.iz) || !Number.isInteger(req.ir) || req.ir < 0 || req.ir > 7) return no('not on the island');
      if (ISL.one.includes(req.id) && islHas(s, req.id)) return no('only one of these');
      if (ISL.need[req.id] && !owns(s, ISL.need[req.id])) return no('not yours yet');
      if (!pay(ISL.cost[req.id])) return no('not enough gold');
      it.push([t, req.ix, req.iz, req.ir, req.id === 'tower' ? 1 : 0]); if (req.id === 'vault') I.v = 1; return { save: s, ok: true };
    }
    const i = req.ii; if (!Number.isInteger(i) || !it[i]) return no('unknown item');
    const T = ISL_T[it[i][0]];
    if (op === 'move') { if (!inside(req.ix, req.iz) || !Number.isInteger(req.ir) || req.ir < 0 || req.ir > 7) return no('not on the island'); it[i] = [it[i][0], req.ix, req.iz, req.ir, it[i][4]]; return { save: s, ok: true }; }
    if (op === 'roof') { if (!ISL.roofed.includes(T)) return no('no roof'); if (!Number.isInteger(req.iv) || req.iv < 0 || req.iv >= ISL.roofs.length || req.iv === it[i][4]) return no('pick another colour'); if (!pay(ISL.roof)) return no('not enough gold'); it[i][4] = req.iv; return { save: s, ok: true }; }
    if (op === 'tup') { if (T !== 'tower') return no('not a tower'); if (it[i][4] >= ISL.towerMax) return no('fully upgraded'); if (!pay(ISL.towerUp)) return no('not enough gold'); it[i][4]++; return { save: s, ok: true }; }
    if (op === 'vault') { if (T !== 'vault') return no('not the vault'); if (I.v >= ISL.vaultMax) return no('fully upgraded'); if (!pay(ISL.vaultUp)) return no('not enough gold'); I.v++; it[i][4] = I.v - 1; return { save: s, ok: true }; }
    return no('unknown island request');
  }
  // sunk: half the gold in the hold is lost; gold up to the island vault's size is kept safe
  function applyDeath(saveIn) { const s = norm(saveIn); s.gold -= Math.floor(Math.max(0, s.gold - vaultCap(s)) / 2); s.dn = (s.dn | 0) + 1; return s; }
  // Won a duel both captains agreed to.
  function applyDuelWin(saveIn, now) { const s = norm(saveIn); s.gold += DUEL.g; s.earned += DUEL.g; addXp(s, DUEL.xp, now); s.ks = { ...(s.ks || {}), duel: ((s.ks && s.ks.duel) | 0) + 1 }; return s; }
  // A captain sank another captain (already confirmed by the hit referee).
  function applyPvpKill(saveIn, now) { const s = norm(saveIn); s.gold += PVP.g; s.earned += PVP.g; addXp(s, PVP.xp, now); s.sunk += 1; s.ks = { ...(s.ks || {}), captain: ((s.ks && s.ks.captain) | 0) + 1 };
    if (num(now)) { questEvent(s, 'captain', 1, now); questEvent(s, 'ship', 1, now); questEvent(s, 'gold', PVP.g, now); } return s; }

  // Fleets: Google captains of rank 2 (Bosun) or more can found one for 500 gold; up to 20 captains each.
  const FLEET = { price: 500, rank: 2, max: 20, colours: 9, emblems: 11 };
  // Checks the details of a new fleet. Returns {ok, why, n, tag, col, em}.
  function fleetForm(req) {
    const n = String(req && req.n || '').replace(/[^\p{L}\p{N} '_-]/gu, '').replace(/\s+/g, ' ').trim();
    const tag = String(req && req.tag || '').toUpperCase();
    if (n.length < 3 || n.length > 20) return { ok: false, why: 'fleet names need 3 to 20 letters' };
    if (!/^[A-Z0-9]{2,4}$/.test(tag)) return { ok: false, why: 'tags are 2 to 4 letters or numbers' };
    const col = Number(req.col), em = Number(req.em);
    if (!Number.isInteger(col) || col < 0 || col >= FLEET.colours) return { ok: false, why: 'unknown flag colour' };
    if (!Number.isInteger(em) || em < 1 || em > FLEET.emblems) return { ok: false, why: 'unknown emblem' };
    return { ok: true, n, tag, col, em };
  }
  // Paying for a new fleet (the referee also checks the tag is free and the name is polite).
  function fleetPay(saveIn) {
    const s = norm(saveIn);
    if (s.fleet) return { save: s, ok: false, why: 'you are already in a fleet' };
    if (rankIdx(s.xp) + 1 < FLEET.rank) return { save: s, ok: false, why: 'founding a fleet needs the rank of Bosun' };
    if (s.gold < FLEET.price) return { save: s, ok: false, why: 'founding a fleet costs ' + FLEET.price + ' gold' };
    s.gold -= FLEET.price; return { save: s, ok: true };
  }
  // Port battles: fleets earn points for their port by sinking ships within PORT_R of it. Last week's winner holds
  // the port this week, and its captains get PORT_BONUS more gold for sinkings near it.
  const PORT_R = 70, PORT_BONUS = 1.25, PORT_PTS = { sloop: 1, galleon: 2, fireship: 2, boss: 5, merchant: 3, kraken: 5, captain: 3 };
  const portNear = (x, z) => num(x) && num(z) ? PORTS.findIndex(([px, pz]) => Math.hypot(x - px, z - pz) < PORT_R) : -1;
  // Leaderboard weeks start on Monday 00:00 UTC.
  const weekOf = now => Math.floor((now / 86400000 + 3) / 7);
  const api = { FORT, fortOpen, fortIn, SUNK, sunkOn, sunkChest, ISL, ISL_T, islSite, islHas, vaultCap, islNear, CAP, capDecode, capEncode, capOk, PASS4, passSteps, COS_RE, XMAS, VOYAGERS, DEEP, QUEEN, WSERP, seamHp, seamLife, SEASON_NO, seasonOver, NEWYEAR, ADVENT, adventDay, ELF, elfSlot, useShip, STORE, PASS, passReward, XTI, owns, NA_LIFETIME, addXp, ADS, seasonAt, eventAt, eventMul, SEASONS, WEEKENDS, DUEL, applyDuelWin, PORT_R, PORT_BONUS, PORT_PTS, portNear, ACH, COS, COS_SLOTS, achDone, achStat, cosOk, KRAKEN, SHARK, sharkRises, SEAM, seamKind, seamPearl, LAUNCH, FLEET, fleetForm, fleetPay, weekOf, processRequest, questsFor, dayOf, QUESTS, DAILY_CHEST, applyDeath, applyPvpKill, fresh, norm, rankIdx, inHarbour, checkPaint, drawRules, checkQuota, applyCheck, removeDrawing, CHECKS, PAINT_RANK, SHIPS, SHIP_ORDER, UPGRADES, KILL, RATE, PVP, RANK_XP, REPAIR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ECONOMY = api;
})(typeof self !== 'undefined' ? self : this);
