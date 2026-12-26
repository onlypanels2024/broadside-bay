# Website pictures of every ship, rendered in the game itself: each ship on a clear day in open water, no game buttons,
# a three-quarter view. Saves tests/browser/shots/ship_<id>.png at 960x720.
import json, os, sys
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
SHIPS = ['brig', 'schooner', 'corvette', 'frigate', 'galleon', 'manowar', 'outrigger', 'drua', 'doublecanoe', 'karvi', 'snekkja', 'drakkar']
ONLY = sys.argv[1:] or SHIPS
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    A = b.new_context(viewport={'width': 480, 'height': 360}, device_scale_factor=2).new_page()
    A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:200000,earned:0,sunk:0,xp:60000,daily:{d:0,st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=120000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    # a clear, bright day in Season 1 (no winter, no Christmas)
    t = E("(()=>{let best=null;for(let t=Date.UTC(2026,9,26,8);t<=Date.UTC(2026,10,6,18);t+=900000){const w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3-(t%KR.slot<KR.life+90000?1:0)-(sharkRises(Math.floor(t/SH.slot))?1:0);if(!best||sc>best.s)best={s:sc,t};}return best.t})()")
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;XM.chk=0;WIN.chk=0;localCx='0000';P.inv=1e12;__t.noAI();0")
    A.wait_for_timeout(2500)
    E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};document.body.classList.add('diving');0")
    # open water, well away from islands and ports
    E("let best=null;for(let x=-240;x<=240;x+=20)for(let z=-240;z<=240;z+=20){if(Math.hypot(x-ARENA_D.x,z-ARENA_D.z)<ARENA_D.r+60||(typeof FORT!=='undefined'&&Math.hypot(x-FORT.x,z-FORT.z)<90))continue;const d=Math.min(...islands.map(i=>Math.hypot(x-i.x,z-i.z)-i.r));if(!best||d>best.d)best={x,z,d};}window.__spot=best;0")
    for sid in ONLY:
        E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;0")   # (same clear moment for every ship)
        E(f"owned['{sid}']=true;switchShip('{sid}');P.x=__spot.x;P.z=__spot.z;P.a=-Math.PI*0.62;P.v=0;__t.noAI();0")
        A.wait_for_timeout(1500)
        E("const k=({manowar:1.55,galleon:1.35,karvi:.6,snekkja:.62,drakkar:.66,outrigger:.72,drua:.8,doublecanoe:.8})[SHIP().id]||1,f=new THREE.Vector3(Math.cos(P.a),0,Math.sin(P.a)),s=new THREE.Vector3(-f.z,0,f.x);"
          "window.__cv=[[P.x+f.x*5*k+s.x*12.5*k,5.6*k,P.z+f.z*5*k+s.z*12.5*k],[P.x+f.x*0.6*k,(SHIP().scale>1.1?2.9:1.7)*k,P.z+f.z*0.6*k]];0")
        A.wait_for_timeout(2200)
        A.screenshot(path=os.path.join(OUT, f'ship_{sid}.png')); print('saved', sid, flush=True)
    b.close()
print('errors', errors)
