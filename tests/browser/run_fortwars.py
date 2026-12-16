# Fort Wars (Season 4, weekly): the Frozen Fort at sea, its guns and guard ships, war marks through the referee
# (ring minutes, fort hits, sinkings near the fort), fleet points on the weekly board, the three chests, the holder's bonus.
import json, os
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
T = 1802779200000   # Wed 17 Feb 2027 12:00 UTC: Season 4
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    A = b.new_context(viewport={'width': 400, 'height': 800}).new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    sv = lambda: A.evaluate("window.__fakeTree().saves.google_gary")
    def shot(path, **k):
        A.evaluate("document.getElementById('dailyov').hidden=true"); A.wait_for_timeout(300); A.screenshot(path=path, **k)
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    wk = (T // 86400000 + 3) // 7
    A.evaluate(f"""(()=>{{const db=window.__fakeDb;
      db.ref('fleets/fW').set({{n:'Sea Wolves',tag:'WOLF',col:1,em:2,own:'google_gary',m:{{google_gary:'Gary'}}}});db.ref('fleets/fK').set({{n:'Kings Navy',tag:'KING',col:4,em:11,own:'x',m:{{x:'Bob'}}}});
      db.ref('board/fw{wk-1}/fK').set({{n:'Kings Navy',tag:'KING',s:900}});db.ref('board/fw{wk-1}/fW').set({{n:'Sea Wolves',tag:'WOLF',s:400}});
      db.ref('board/fw{wk}/fK').set({{n:'Kings Navy',tag:'KING',s:120}});
      db.ref('saves/google_gary').set({{gold:1000,earned:0,sunk:0,xp:9500,fleet:'fW',daily:{{d:Math.floor(Date.now()/86400000),st:1}}}});}})()""")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1000)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    E(f"window.__wxShift={T}-Date.now();window.__refShift=window.__wxShift;window.__winter=false;const sn0=serverNowMs;serverNowMs=()=>sn0()+window.__wxShift;0")
    A.wait_for_timeout(1500); A.evaluate("document.getElementById('dailyov').hidden=true")
    E("loadFort()"); A.wait_for_timeout(1200)
    print('fort data:', E("JSON.stringify(fortData())")); assert E("fwHolder().tag") == 'KING' and not E("fwMine()")
    # sail into the ring: the fort is built, its guns fire, guard ships come out
    E("P.inv=9999;P.x=FORT.x+44;P.z=FORT.z;P.a=Math.PI;P.v=0;0"); A.wait_for_timeout(3500)
    assert E("!!FW.g") and A.is_visible('#fwhud'), 'fort and war marks panel'
    A.wait_for_function("__t.ev(\"balls.some(b=>b.fw)\")", timeout=10000); print('fort guns fired')
    assert E("FW.guards.length") >= 1, 'a guard ship came out'; print('guard ships:', E("FW.guards.length"))
    shot(path=os.path.join(OUT, 'fw_ring.png'))
    E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};0")
    E("window.__cv=[[FORT.x+38,24,FORT.z+44],[FORT.x,3,FORT.z]];0"); A.wait_for_timeout(1500); shot(path=os.path.join(OUT, 'fw_fort.png'))
    E("window.__cv=null;0")
    E("__t.noAI();FW.guardT=999;0")
    # a minute in the ring: 1 mark
    E("FW.tickT=59.6;0"); A.wait_for_timeout(2500); s = sv(); print('after a ring minute:', s.get('fw')); assert s['fw']['m'] == 1
    # a hit on the fort: 2 marks
    E("P.x=FORT.x+30;P.z=FORT.z;P.v=0;0"); A.wait_for_timeout(1500)
    E("shoot(P,Math.PI,30,'p');0"); A.wait_for_timeout(2500); s = sv(); print('after a fort hit:', s['fw']['m']); assert s['fw']['m'] == 3
    # a sinking near the fort: 10 marks
    E("econKill('galleon')"); A.wait_for_timeout(2500); s = sv(); print('after a sinking:', s['fw']['m']); assert s['fw']['m'] == 13
    pts = A.evaluate(f"window.__fakeTree().board.fw{wk}.fW.s"); print('Sea Wolves fleet points this week:', pts); assert pts == 60 + 5 + 50
    # chests: set 650 marks and open all three from the Fort Wars page
    A.evaluate("(()=>{const r=window.__fakeDb.ref('saves/google_gary/fw/m');r.set(650);})()"); A.wait_for_timeout(1500)
    E("loadFort()"); A.wait_for_timeout(800)
    A.evaluate("document.getElementById('dailyov').hidden=true"); g0 = sv()["gold"]; E("openMenu()"); A.wait_for_timeout(300); assert A.is_visible('#menufw'); A.click('#menufw'); A.wait_for_timeout(3000)
    shot(path=os.path.join(OUT, 'fw_page.png'), full_page=True)
    for i in range(3): A.click(f'#fwchest-{i}'); A.wait_for_timeout(1500)
    s = sv(); print('gold', g0, '->', s['gold'], '| war banner owned:', 'wbanner' in (s.get('own') or [])); assert s['gold'] == g0 + 8500 and 'wbanner' in s['own']
    assert E("[0,1,2].every(fwChestDone)")
    shot(path=os.path.join(OUT, 'fw_page_opened.png'), full_page=True)
    A.click('#fwclose'); E("closeMenu();0")
    # Sea Wolves held it last week: no guns on us, and the winners' bonus once
    A.evaluate(f"window.__fakeDb.ref('board/fw{wk-1}/fW').set({{n:'Sea Wolves',tag:'WOLF',s:1500}})"); E("loadFort()"); A.wait_for_timeout(1200)
    assert E("fwMine()"); E("balls.forEach(b=>b.life=0);FW.cool=0;P.x=FORT.x+44;P.z=FORT.z;0"); A.wait_for_timeout(3000)
    assert not E("balls.some(b=>b.fw)"), 'fort guns hold fire for the holding fleet'
    shot(path=os.path.join(OUT, 'fw_held.png'))
    g1 = sv()['gold']; E("openMenu()"); A.wait_for_timeout(300); A.click('#menufw'); A.wait_for_timeout(1500)
    assert A.is_visible('#fwwin'); A.click('#fwwin'); A.wait_for_timeout(1500); s = sv(); print('winners bonus:', g1, '->', s['gold']); assert s['gold'] == g1 + 2000
    A.click('#fwclose'); E("closeMenu();0")
    # holders get 25% more gold for a sinking
    g2 = sv()['gold']; E("econKill('sloop')"); A.wait_for_timeout(2500); g3 = sv()['gold']; print('holder sloop pay:', g3 - g2)
    # the war banner shows as an island piece
    assert E("islThumb('wbanner').startsWith('data:image')")
    E("P.x=FORT.x+90;P.z=FORT.z+30;0"); A.wait_for_timeout(1200); shot(path=os.path.join(OUT, 'fw_map.png'))
    b.close()
print('errors', errors)
assert not errors
print('FORT WARS OK')
