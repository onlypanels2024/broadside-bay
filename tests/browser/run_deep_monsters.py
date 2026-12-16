# Season 4 monsters: the Kraken Queen (with her three young) rises in the kraken's slots, three times as tough;
# the World Serpent comes out in about one sea-monster window in five. Both hurt ships and can be hurt; screenshots.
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
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:0,earned:0,sunk:0,xp:9500,daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    E("window.__winter=false;0")   # plain sea for these pictures; the winter look has its own test
    # a clear daytime kraken slot in Season 4
    t = E("(()=>{for(let k=Math.ceil(Date.UTC(2027,1,16,9)/KR.slot);k*KR.slot<Date.UTC(2027,1,28);k++){const t=k*KR.slot;const w=weatherAt(t+60000);if(w.day>.9&&w.fog<.1&&w.rain<.1&&!seamKind(Math.floor(t/SEAM.slot)))return t+60000;}return 0})()")
    assert t
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;P.inv=1e9;0")
    A.wait_for_function("__t.ev('kraken.on&&kraken.qn&&kraken.rise>=1&&!!kraken.young')", timeout=60000)
    print('queen health', E("kraken.hp"), '/', E("kraken.max"), 'young', E("kraken.young.length"))
    assert E("kraken.max") in (300, 450) and E("kraken.young.length") == 3
    E("P.x=kraken.x+34;P.z=kraken.z+8;P.v=0;0"); A.wait_for_timeout(2500)
    assert E("$('bossname').textContent") == 'The Kraken Queen'
    A.screenshot(path=os.path.join(OUT, 'queen.png'))
    # a hit on the queen counts on the shared health
    E("window.__h=kraken.hp;krakenHurt({x:kraken.x,z:kraken.z});0"); assert E("kraken.hp===window.__h-1")
    # her young: a ship close by gets struck, and they can be driven off
    E("P.inv=0;P.hp=P.max||9;window.__p0=P.hp;const y=kraken.young[0];P.x=y.x+8;P.z=y.z;P.v=0;y.atk=0;0")
    A.wait_for_function("__t.ev('P.hp<window.__p0')", timeout=15000); print('a young one struck the ship')
    E("P.inv=1e9;0")
    for _ in range(12): E("const y=kraken.young[1];youngShot({x:y.x,z:y.z,life:1});0")
    assert E("kraken.young[1].hp") <= 0
    # the queen strikes too
    E("P.inv=0;P.hp=P.max||9;window.__p0=P.hp;P.x=kraken.x+20;P.z=kraken.z;P.v=0;kraken.atkT=0;0")
    A.wait_for_function("__t.ev('P.hp<window.__p0')", timeout=15000); print('the queen struck the ship')
    E("P.inv=1e9;0")

    # the World Serpent: a window in Season 4, in clear daylight
    t = E("(()=>{for(let s=Math.floor(Date.UTC(2027,1,16)/SEAM.slot);s<Math.floor(Date.UTC(2027,2,20)/SEAM.slot);s++){if(seamKind(s)!=='wserp')continue;const w=weatherAt(s*SEAM.slot+60000);if(w.day>.9&&w.fog<.1&&w.rain<.1)return s*SEAM.slot+60000;}return 0})()")
    assert t
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;0")
    A.wait_for_function("__t.ev('seam.on&&seam.kind===\"wserp\"&&seam.rise>=1')", timeout=60000)
    assert E("seam.max") == 300
    E("P.x=seam.cx+40;P.z=seam.cz+40;P.v=0;0"); A.wait_for_timeout(2500)
    assert E("$('bossname').textContent") == 'The World Serpent'
    A.screenshot(path=os.path.join(OUT, 'wserp.png'))
    E("const p=seam.pts[5];window.__h=seam.hp;seamShot({x:p.x,z:p.z,life:1});0"); assert E("seam.hp===window.__h-1"), 'hit on its body'
    E("P.inv=0;P.hp=P.max||9;window.__p0=P.hp;const h=new THREE.Vector3();seam.g.children[0].userData.head.getWorldPosition(h);P.x=h.x+6;P.z=h.z;P.v=0;seam.atkT=0;0")
    A.wait_for_function("__t.ev('P.hp<window.__p0')", timeout=15000); print('the serpent struck the ship')
    A.screenshot(path=os.path.join(OUT, 'wserp_close.png'))
    b.close()
print('errors', errors)
assert not errors
print('DEEP MONSTERS OK')
