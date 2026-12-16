# Your island: bought in a harbour, built up piece by piece through the referee (size, roofs, tower and vault
# upgrades, pass trophies), towers fire at pirates, the lighthouse takes you home, free repairs at the shipyard.
import json, os
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    A = b.new_context(viewport={'width': 400, 'height': 800}).new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    sv = lambda: A.evaluate("window.__fakeTree().saves.google_gary")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:200000,earned:0,sunk:0,xp:9500,own:['gqueen','qcrown','lhouse'],daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    E("window.__winter=false;window.__xmas=false;XM.chk=0;0")
    # buy it in the harbour
    E("P.x=PORTS[0].x+21;P.z=PORTS[0].z;P.v=0;0"); A.wait_for_timeout(1500)
    E("openMenu()"); A.wait_for_timeout(300); assert A.is_visible('#menuisl'); A.click('#menuisl'); A.wait_for_timeout(2500)
    A.screenshot(path=os.path.join(OUT, 'isl_buy.png'))
    A.click('#islbuy'); A.wait_for_timeout(2500); s = sv(); print('bought:', s.get('isl'), 'gold', s.get('gold'))
    assert s['isl']['st'] in range(10) and s['gold'] == 185000
    A.click('#islovclose'); E("closeMenu();0")
    # sail to it: the build button shows up
    E("const p=islPos();P.x=p.x+p.r*1.2+12;P.z=p.z;P.a=Math.PI;P.v=0;0"); A.wait_for_timeout(2500)
    assert A.is_visible('#islbtn'), 'build button at the island'
    A.click('#islbtn'); A.wait_for_timeout(2500)
    A.screenshot(path=os.path.join(OUT, 'isl_build_empty.png'))
    def build(name, x, z, r=0, size_ok=True):
        A.click('#islit-' + name); A.wait_for_timeout(400)
        E(f"ISLV.place.x={x};ISLV.place.z={z};ISLV.place.r={r};islGhostAt();0"); A.wait_for_timeout(200)
        A.click('#islok'); A.wait_for_timeout(1300)
    A.click('#isl-size'); A.wait_for_timeout(1500); A.click('#isl-size'); A.wait_for_timeout(1500)
    assert sv()['isl']['sz'] == 2, 'large island'
    for args in [('tavern', -1, -.6, 1), ('house2', -6, -3, 3), ('house', -6.6, 2, 3), ('hut', -4, 6.6, 2), ('stall', 3.4, 3, 0), ('stall', 1, 4.6, 0), ('windmill', -2.4, -7, 1),
                 ('statue', 3.6, .6, 6), ('vault', 3.2, -5.4, 7), ('lighthouse', 10, -6.4, 0), ('jetty', 12, 1, 0), ('tower', 9, 6, 0), ('tower', -10, -6, 0), ('shipyard', -9, 7, 3),
                 ('palm', -8, -6.5), ('palm', 5.5, 7.5), ('palm', 7.4, -1.8), ('garden', -3, 1.6), ('garden', 6.2, -3), ('path', 4, 1.4, 0), ('fence', -3, 3.4, 0),
                 ('gqueen', 0, 9, 6), ('qcrown', -1, -11, 2), ('lhouse', -11.5, 1, 2), ('wall', 8, -10, 1)]:
        build(*args)
    A.wait_for_timeout(2000); s = sv(); n = len(s['isl']['it']); print('pieces on the island:', n, 'gold left', s['gold'])
    assert n == 25
    # roof colour, tower and vault upgrades
    I = s['isl']['it']; T = E("JSON.stringify(ISL_T)"); T = json.loads(T)
    ti = next(i for i, it in enumerate(I) if T[it[0]] == 'tower'); vi = next(i for i, it in enumerate(I) if T[it[0]] == 'vault'); hi = next(i for i, it in enumerate(I) if T[it[0]] == 'house')
    for idx, btn in ((hi, '#isl-roof'), (ti, '#isl-tup'), (vi, '#isl-vault')):
        E(f"ISLV.sel={idx};islRender();0"); A.wait_for_timeout(300); A.click(btn); A.wait_for_timeout(1500)
    s = sv(); print('vault level', s['isl']['v'], 'tower', s['isl']['it'][ti][4], 'roof', s['isl']['it'][hi][4])
    assert s['isl']['v'] == 2 and s['isl']['it'][ti][4] == 2 and s['isl']['it'][hi][4] == 1
    A.wait_for_timeout(1500); A.screenshot(path=os.path.join(OUT, 'isl_build_done.png'))
    A.click('#islclose'); A.wait_for_timeout(1500)
    A.screenshot(path=os.path.join(OUT, 'isl_game.png'))
    E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};0")
    E("const p=islPos();window.__cv=[[p.x+24,13,p.z+30],[p.x+1,2,p.z+1]];0"); A.wait_for_timeout(1500)
    A.screenshot(path=os.path.join(OUT, 'isl_view.png'))
    E("window.__cv=null;0")
    # towers fire at a pirate sloop near the island
    E("const p=islPos();spawnShip('sloop',p.x+26,p.z+10);0"); A.wait_for_function("__t.ev(\"balls.some(b=>b.tw)\")", timeout=15000); print('towers fired')
    E("__t.noAI();0")
    # free repairs at the shipyard
    E("P.hp=1;updHud();ISLV.last=-99;0"); A.wait_for_timeout(1500); assert E("P.hp===maxHp()"), 'repaired for free'
    # the lighthouse: home in one tap from far away
    E("P.x=PORTS[1].x+60;P.z=PORTS[1].z;P.v=0;0"); A.wait_for_timeout(1500)
    assert A.is_visible('#islhome'); A.click('#islhome'); A.wait_for_timeout(1200)
    d = E("Math.hypot(P.x-islPos().x,P.z-islPos().z)"); print('distance from island after sailing home:', round(d, 1)); assert d < 40
    b.close()
print('errors', errors)
assert not errors
print('ISLAND OK')
