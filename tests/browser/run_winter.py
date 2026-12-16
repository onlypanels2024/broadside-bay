# Season 4 winter look: on only in Rise of the Deep (open sea and story), off again after it with the old colours back.
# Snowy islands and pines, ice floes round the ship, icebergs ships bump off, the northern lights on a clear night.
import json, os
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
errors = []
def ms(*a): return int(datetime(*a, tzinfo=timezone.utc).timestamp() * 1000)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    A = b.new_context(viewport={'width': 400, 'height': 800}).new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:0,earned:0,sunk:0,xp:500,daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    def when(*d):
        t = ms(*d); E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;WIN.chk=0;XM.chk=0;0")
    # a clear day in Season 3 first, to note the normal sea colour
    when(2027, 2, 10, 12)
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    sea0 = E("WATER0.uDeep.getHexString()"); assert not E("WIN.on"), 'no winter in Season 3'
    # the clearest daytime moment in the first week of Season 4
    t = E("(()=>{let best=null;for(let t=Date.UTC(2027,1,15,8);t<=Date.UTC(2027,1,22,0);t+=900000){const w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})()")
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;WIN.chk=0;XM.chk=0;0")
    A.wait_for_function("__t.ev('WIN.on&&WIN.floes.length>10')", timeout=20000); A.wait_for_timeout(1500)
    print('sea colour', sea0, '->', E("WATER0.uDeep.getHexString()"), 'floes', E("WIN.floes.length"), 'icebergs', E("WIN.bergs.length"))
    assert E("WATER0.uDeep.getHexString()") != sea0 and E("WIN.bergs.length") >= 8
    assert E("M.grass.color.getHexString()===L('#f2f7fb').getHexString()"), 'snow on the islands'
    # sail to a harbour island and a small island for the pictures
    E("const I=islands.find(i=>i.port);P.x=I.x+I.r+14;P.z=I.z+6;P.a=Math.PI;P.v=0;0"); A.wait_for_timeout(2500)
    A.screenshot(path=os.path.join(OUT, 'winter_harbour.png'))
    E("const I=islands.filter(i=>!i.port).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];P.x=I.x+I.r+12;P.z=I.z+4;P.a=Math.PI;P.v=0;0"); A.wait_for_timeout(2500)
    A.screenshot(path=os.path.join(OUT, 'winter_island.png'))
    # an iceberg: built when near, and the ship can't sail through it
    E("const B=WIN.bergs[0];P.x=B.x+B.r+12;P.z=B.z;P.a=Math.PI;P.v=0;0"); A.wait_for_timeout(2500)
    assert E("!!WIN.bergs[0].g"), 'iceberg built when near'
    A.screenshot(path=os.path.join(OUT, 'winter_iceberg.png'))
    E("const B=WIN.bergs[0];P.x=B.x+1;P.z=B.z;0"); A.wait_for_timeout(300)
    d = E("Math.hypot(P.x-WIN.bergs[0].x,P.z-WIN.bergs[0].z)"); print('distance from iceberg centre after bumping', round(d, 1), 'radius', round(E("WIN.bergs[0].r"), 1))
    assert d >= E("WIN.bergs[0].r"), 'pushed out of the iceberg'
    # a clear night: the northern lights
    t = E("(()=>{let best=null;for(let t=Date.UTC(2027,1,15,0);t<=Date.UTC(2027,1,28,0);t+=900000){const w=weatherAt(t),sc=(w.day<.06?1:-5)-w.cloud*2-w.rain*3-w.fog*2;if(!best||sc>best.s)best={s:sc,t};}return best.t})()")
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;0"); A.wait_for_timeout(4000)
    assert E("!!WIN.sky&&WIN.sky.visible"), 'northern lights at night'
    A.screenshot(path=os.path.join(OUT, 'winter_night.png'))
    # after Season 4: all back to normal
    when(2027, 4, 7, 12); A.wait_for_function("__t.ev('!WIN.on')", timeout=20000); A.wait_for_timeout(500)
    assert E("WATER0.uDeep.getHexString()") == sea0 and E("WIN.floes.length") == 0 and E("WIN.bergs.length") == 0
    assert not E("M.grass.color.getHexString()===L('#f2f7fb').getHexString()"), 'snow gone'
    A.screenshot(path=os.path.join(OUT, 'winter_after.png'))
    b.close()
print('errors', errors)
assert not errors
print('WINTER OK')
