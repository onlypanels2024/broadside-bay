# Sunken City (Season 4): rises somewhere new for a minute, a dive from your ship, steer the bell, grab chests,
# rise with the haul (paid by the referee), 2 free dives a day.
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
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:0,earned:0,sunk:0,xp:3000,daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    # a clear-day city window in Season 4
    t = E("(()=>{for(let s=Math.floor(Date.UTC(2027,1,16,9)/SUNK.slot);;s++){const w=weatherAt(s*SUNK.slot+15000);if(w.day>.9&&w.fog<.1&&w.rain<.1)return s*SUNK.slot+15000;}})()")
    E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;window.__winter=false;0")
    A.wait_for_timeout(3000); print(E("JSON.stringify({slot:Math.floor(krakenNow()/SUNK.slot),age:krakenNow()%SUNK.slot,sc:SC.slot,g:!!SC.g,dv:DV.on})"))
    A.wait_for_function("__t.ev('!!SC.g')", timeout=30000)
    E("P.x=SC.x+30;P.z=SC.z+10;P.v=0;0"); A.wait_for_timeout(2000)
    A.screenshot(path=os.path.join(OUT, 'dive_surface.png'))
    assert not A.is_visible('#divebtn')
    E("P.x=SC.x+8;P.z=SC.z+4;P.v=0;0"); A.wait_for_timeout(1500)
    assert A.is_visible('#divebtn'), 'dive button on the city'; print(A.inner_text('#divebtn'))
    A.click('#divebtn'); A.wait_for_timeout(3000)
    assert E("DV.on"); A.screenshot(path=os.path.join(OUT, 'dive_start.png'))
    # steer to each chest and grab it (four of them), then rise
    for i in (2, 0, 1, 3):
        E(f"const c=sunkenKit().chests[{i}];DV.bx=c.position.x+2;DV.bz=c.position.z+2;0"); A.wait_for_timeout(700)
        if i == 1: A.screenshot(path=os.path.join(OUT, 'dive_temple.png'))
        A.click('#dgrab'); A.wait_for_timeout(500)
    A.click('#drise'); A.wait_for_timeout(2500)
    A.screenshot(path=os.path.join(OUT, 'dive_end.png'))
    s = sv(); want = E(f"[2,0,1,3].reduce((a,i)=>a+sunkChest(DV.slot,i),0)"); print('gold', s.get('gold'), 'expected', want, 'pearls', s.get('prl'), 'dives', s.get('dv'))
    assert s['gold'] == want and s.get('prl') == 1 and s['dv']['n'] == 1
    A.click('#dendok'); A.wait_for_timeout(800); assert not E("DV.on")
    b.close()
print('errors', errors)
assert not errors
print('DIVE OK')
