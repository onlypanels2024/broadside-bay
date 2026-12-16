# Season 4 Pass: 20 steps, the approved rewards claimed through the referee, the new ship looks chosen in the
# Captain's log (frost wake, ice shot, dragon head, raven, raven sails) and shown on the ship.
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
    sv = lambda: A.evaluate("window.__fakeTree().saves.google_gary")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeShop={};window.__fakeDb.ref('saves/google_gary').set({gold:0,earned:0,sunk:0,xp:9500,pp:[4],px:{n:4,x:6000},daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    t = ms(2027, 2, 20, 12)
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1000)
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;window.__winter=false;const sn0=serverNowMs;serverNowMs=()=>sn0()+window.__wxShift;0"); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    assert E("seasonAt(serverNowMs()).no") == 4
    A.wait_for_timeout(1500); A.evaluate("document.getElementById('dailyov').hidden=true")   # (the moved clock can bring up a new day's chest)
    E("openMenu()"); A.wait_for_timeout(200); A.click('#menushop'); A.wait_for_timeout(600)
    assert A.locator('.ptier').count() == 20, 'twenty steps'
    A.screenshot(path=os.path.join(OUT, 'pass4_top.png'))
    # claim every step on both tracks
    for i in range(20):
        for tr in 'fp':
            A.locator(f'#pr-{tr}{i}').click(); A.wait_for_timeout(250)
    A.wait_for_timeout(2500); s = sv()
    print('own', s.get('own'), 'extra dives', s.get('xd'), 'gold', s.get('gold'))
    for item in ['s4shot', 'ilant', 's4coat', 's4cap', 'rune', 'raven', 'lhouse', 's4wake', 's4helm', 'dragfig', 's4sail', 'karm', 'gqueen']:
        assert item in s.get('own', []), item
    assert s.get('xd') == 2
    assert s.get('gold') == sum([100,100,150,150,200,200,250,250,300,300,350,400,400,450,500,1000]) + sum([300,400,500,600,700,800,1000,1200,1500])
    A.evaluate("document.querySelector('#storeov .card,#storeov').scrollTop=99999"); A.wait_for_timeout(300)
    A.screenshot(path=os.path.join(OUT, 'pass4_claimed.png'))
    A.click('#storeclose'); A.wait_for_timeout(300)
    # pick the new looks in the Captain's log
    E("openLog&&openLog();0") if E("typeof openLog==='function'") else A.click('#menulog')
    A.wait_for_timeout(500)
    for sel in ['#cos-trail10', '#cos-ball9', '#cos-fig5', '#cos-pet3', '#cos-sail2']:
        A.click(sel); A.wait_for_timeout(1500)
    A.wait_for_timeout(1500); print('look code', sv().get('cx'))
    assert sv().get('cx') == 'a9532'
    A.screenshot(path=os.path.join(OUT, 'pass4_log.png'), full_page=True)
    E("$('logov').hidden=true;$('menuov').hidden=true;0")
    E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};P.v=0;0")
    E("const p=new THREE.Vector3();pship.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(pship.getWorldQuaternion(new THREE.Quaternion()));const sd=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[p.x+sd.x*9+f.x*5,p.y+4,p.z+sd.z*9+f.z*5],[p.x+f.x*.5,p.y+2.2,p.z+f.z*.5]];0")
    A.wait_for_timeout(1500); A.screenshot(path=os.path.join(OUT, 'pass4_ship.png'))
    E("const p=new THREE.Vector3();pship.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(pship.getWorldQuaternion(new THREE.Quaternion()));const sd=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[p.x+sd.x*6+f.x*7,p.y+3,p.z+sd.z*6+f.z*7],[p.x+f.x*3,p.y+1.8,p.z+f.z*3]];0")
    A.wait_for_timeout(1200); A.screenshot(path=os.path.join(OUT, 'pass4_dragonfig.png'))
    E("window.__cv=null;up.broadside=1;if(aim!=='side')toggleAim();firing=true;0"); A.wait_for_timeout(1400)
    assert E("balls.some(b=>b.m.material===M.iceball)"), 'ice shot'
    A.screenshot(path=os.path.join(OUT, 'pass4_iceshot.png')); E("firing=false;0")
    # the World Serpent figurehead after five scales
    A.evaluate("window.__fakeDb.ref('saves/google_gary/own').transaction(o=>(o||[]).concat(['sfig']))"); A.wait_for_timeout(1500)
    E("econRequest({k:'cos',cx:'a9632'});localCx='a9632';setShip(shipId);0"); A.wait_for_timeout(2000)
    E("const p=new THREE.Vector3();pship.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(pship.getWorldQuaternion(new THREE.Quaternion()));const sd=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[p.x+sd.x*6+f.x*7,p.y+3,p.z+sd.z*6+f.z*7],[p.x+f.x*3,p.y+1.8,p.z+f.z*3]];0")
    A.wait_for_timeout(1500); A.screenshot(path=os.path.join(OUT, 'pass4_serpentfig.png'))
    b.close()
print('errors', errors)
assert not errors
print('PASS4 OK')
