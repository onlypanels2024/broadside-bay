# Website pictures for Season 4 (Rise of the Deep): real in-game screenshots, phone size (540x960), touch controls,
# with a caption card like the website's other screenshots. Also the Season 4 news picture (720x900).
# Saves to tests/browser/shots/site4_*.png; the website copies are made from these.
import json, os, sys
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[1:]
CAP_CSS = """#sitecap{position:fixed;left:6%;right:6%;z-index:50;background:rgba(9,30,40,.86);border:1px solid rgba(214,178,98,.38);border-radius:12px;padding:12px 14px 13px;text-align:center;pointer-events:none;box-shadow:0 8px 30px rgba(0,0,0,.35)}
#sitecap b{display:block;font-family:var(--display);font-weight:800;font-size:25px;letter-spacing:.05em;color:#f3e6c4;text-transform:uppercase;line-height:1.1}
#sitecap span{display:block;margin-top:6px;font-family:var(--body);font-weight:600;font-size:15px;color:#dbe6ea}"""
errors = []

def session(pw, save, w=360, h=640, dsf=1.5, touch=True):
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, has_touch=touch, is_mobile=touch)
    A = ctx.new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set(" + json.dumps(save) + ")")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=120000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};0")
    return b, A, E

def at(A, E, t):
    # (one clock shift for the whole game: serverNowMs moves, and krakenNow follows it)
    E(f"window.__refShift={t}-Date.now();window.__wxShift=0;if(!window.__sn0)window.__sn0=serverNowMs;serverNowMs=()=>window.__sn0()+window.__refShift;WIN.chk=0;XM.chk=0;P.inv=1e9;0")
    A.wait_for_timeout(3000); A.evaluate("document.getElementById('dailyov').hidden=true")

def shot(A, name, title=None, sub=None, top='15%'):
    A.evaluate("""([css,t,s,top])=>{document.getElementById('banner').classList.remove('show');document.getElementById('dailyov').hidden=true;
      for(const id of ['hudnote','note','toast','fwhud'])if(document.getElementById(id))document.getElementById(id).style.opacity=0;
      let st=document.getElementById('sitecapcss');if(!st){st=document.createElement('style');st.id='sitecapcss';st.textContent=css;document.head.appendChild(st);}
      let c=document.getElementById('sitecap');if(c)c.remove();if(t){c=document.createElement('div');c.id='sitecap';c.style.top=top;const b=document.createElement('b');b.textContent=t;c.appendChild(b);if(s){const p=document.createElement('span');p.textContent=s;c.appendChild(p);}
        (document.body.classList.contains('diving')&&!document.getElementById('divehud').hidden?document.getElementById('divehud'):document.body).appendChild(c);}}""",
               [CAP_CSS, title, sub, top])
    # (the game camera eases after the ship is moved: put it where it settles)
    A.evaluate("__t.ev(" + json.dumps("if(!window.__cv&&state==='play'){const ck=camK*(1+(SHIP().scale-1)*.55);camPos.set(P.x+Math.cos(P.a)*3,27*ck,P.z+Math.sin(P.a)*3+25*ck);}0") + ")")
    A.wait_for_timeout(900); A.screenshot(path=os.path.join(OUT, 'site4_' + name + '.png')); print('saved', name)

# a clear winter day in Season 4
CLEAR = "(()=>{let best=null;for(let t=Date.UTC(2027,1,16,8);t<=Date.UTC(2027,1,26,0);t+=900000){const w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})()"
SAVE = {'gold': 200000, 'earned': 0, 'sunk': 0, 'xp': 9500, 'daily': {'d': 0, 'st': 1}}

with sync_playwright() as pw:
    if not ONLY or 'longship' in ONLY or 'news' in ONLY:
        b, A, E = session(pw, SAVE)
        at(A, E, E(CLEAR))
        print('winter check', E("JSON.stringify({t:krakenNow(),s:seasonAt(krakenNow()).id,w:winterOn(),on:WIN.on,b:WIN.bergs&&WIN.bergs.length,ww:window.__winter})"))
        E("owned.drakkar=true;switchShip('drakkar');0"); A.wait_for_timeout(1500)
        E("const B=WIN.bergs.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];P.x=B.x-B.r-9;P.z=B.z+14;P.a=-Math.PI/2;P.v=3;0"); A.wait_for_timeout(2500)
        E("spawnShip('sloop',P.x+15,P.z-6);const e=enemies[enemies.length-1];e.mode='roam';e.a=-Math.PI/2;e.v=0;up.broadside=1;if(aim!=='side')toggleAim();firing=true;0"); A.wait_for_timeout(1300)
        shot(A, 'longship', 'Rise of the Deep', 'Season 4: Viking longships in winter seas', top='66%')
        E("firing=false;0")
        if not ONLY or 'news' in ONLY:
            # news picture: the drakkar close up among the ice (no game buttons)
            A.set_viewport_size({'width': 480, 'height': 600}); E("document.body.classList.add('diving');__t.noAI();P.v=0;0")
            A.evaluate("document.querySelectorAll('#hud,#ctrl,#controls,.hud,#fwhud,#minimap,#map').forEach(e=>e.style.visibility='hidden')")
            E("const f=new THREE.Vector3(Math.cos(P.a),0,Math.sin(P.a)),s=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[P.x-f.x*9+s.x*11,6.5,P.z-f.z*9+s.z*11],[P.x+f.x*1.5,1.6,P.z+f.z*1.5]];0")
            A.wait_for_timeout(1800); shot(A, 'news_raw')
        b.close()
    if not ONLY or 'queen' in ONLY:
        b, A, E = session(pw, SAVE)
        t = E("(()=>{for(let k=Math.ceil(Date.UTC(2027,1,16,9)/KR.slot);k*KR.slot<Date.UTC(2027,2,20);k++){const t=k*KR.slot;const w=weatherAt(t+60000);if(w.day>.9&&w.fog<.1&&w.rain<.1&&!seamKind(Math.floor(t/SEAM.slot)))return t+60000;}return 0})()")
        at(A, E, t); A.wait_for_timeout(3000)
        E("P.x=kraken.x+4;P.z=kraken.z+34;P.a=-Math.PI/2;P.v=0;firing=true;camPos.set(P.x+Math.cos(P.a)*3,27*camK*(1+(SHIP().scale-1)*.55),P.z+Math.sin(P.a)*3+25*camK*(1+(SHIP().scale-1)*.55));0"); A.wait_for_timeout(4500)
        print('queen dz', E("JSON.stringify({dz:P.z-kraken.z,dx:P.x-kraken.x,v:P.v,hp:P.hp})"))
        shot(A, 'queen', 'The Kraken Queen', 'She rises with her young. Bring your fleet', top='68%')
        b.close()
    if not ONLY or 'serpent' in ONLY:
        b, A, E = session(pw, SAVE)
        t = E("(()=>{for(let s=Math.floor(Date.UTC(2027,1,16)/SEAM.slot);s<Math.floor(Date.UTC(2027,2,28)/SEAM.slot);s++){if(seamKind(s)!=='wserp')continue;const sp=wserpSpot(s);if(Math.hypot(sp.x-FORT.x,sp.z-FORT.z)<150||islands.some(i=>Math.hypot(sp.x-i.x,sp.z-i.z)<i.r+45))continue;const w=weatherAt(s*SEAM.slot+60000);if(w.day>.9&&w.fog<.1&&w.rain<.1)return s*SEAM.slot+60000;}return 0})()")
        at(A, E, t); A.wait_for_timeout(3000)
        E("let x=0,z=0;seam.pts.forEach(p=>{x+=p.x;z+=p.z;});x/=seam.pts.length;z/=seam.pts.length;P.x=x;P.z=z+13;P.a=-Math.PI/2;P.v=0;firing=true;0"); A.wait_for_timeout(4500)
        print('serpent', E("JSON.stringify({n:seam.pts.length,on:!!seam.g,kind:seam.kind})"))
        shot(A, 'serpent', 'The World Serpent', 'Coiled up from the deep. 300 hits to bring it down', top='68%')
        b.close()
    if not ONLY or 'island' in ONLY:
        sv = dict(SAVE); sv['own'] = ['gqueen', 'qcrown', 'lhouse']
        b, A, E = session(pw, sv)
        at(A, E, E(CLEAR))
        E("P.x=PORTS[0].x+21;P.z=PORTS[0].z;P.v=0;0"); A.wait_for_timeout(1500)
        E("openMenu()"); A.wait_for_timeout(300); A.evaluate('id=>document.querySelector(id).click()', '#menuisl'); A.wait_for_timeout(2500); A.evaluate('id=>document.querySelector(id).click()', '#islbuy'); A.wait_for_timeout(2500)
        A.evaluate('id=>document.querySelector(id).click()', '#islovclose'); E("closeMenu();0")
        E("const p=islPos();P.x=p.x+p.r*1.2+12;P.z=p.z;P.a=Math.PI;P.v=0;0"); A.wait_for_timeout(2500)
        print('island', A.evaluate("JSON.stringify(window.__fakeTree().saves.google_gary.isl||null)"), E("JSON.stringify({p:islPos(),btn:$('islbtn').hidden,P:[P.x,P.z]})"))
        A.evaluate('id=>document.querySelector(id).click()', '#islbtn'); A.wait_for_timeout(2500)
        A.evaluate('id=>document.querySelector(id).click()', '#isl-size'); A.wait_for_timeout(1500); A.evaluate('id=>document.querySelector(id).click()', '#isl-size'); A.wait_for_timeout(1500)
        for (name, x, z, r) in [('tavern', -1, -.6, 1), ('house2', -6, -3, 3), ('house', -6.6, 2, 3), ('hut', -4, 6.6, 2), ('stall', 3.4, 3, 0), ('stall', 1, 4.6, 0), ('windmill', -2.4, -7, 1),
                 ('statue', 3.6, .6, 6), ('vault', 3.2, -5.4, 7), ('lighthouse', 10, -6.4, 0), ('jetty', 12, 1, 0), ('tower', 9, 6, 0), ('tower', -10, -6, 0), ('shipyard', -9, 7, 3),
                 ('palm', -8, -6.5, 0), ('palm', 5.5, 7.5, 0), ('palm', 7.4, -1.8, 0), ('garden', -3, 1.6, 0), ('garden', 6.2, -3, 0), ('path', 4, 1.4, 0), ('fence', -3, 3.4, 0),
                 ('gqueen', 0, 9, 6), ('qcrown', -1, -11, 2), ('lhouse', -11.5, 1, 2), ('wall', 8, -10, 1)]:
            A.evaluate('id=>document.querySelector(id).click()', '#islit-' + name); A.wait_for_timeout(300)
            E(f"ISLV.place.x={x};ISLV.place.z={z};ISLV.place.r={r};islGhostAt();0"); A.wait_for_timeout(150)
            A.evaluate('id=>document.querySelector(id).click()', '#islok'); A.wait_for_timeout(1100)
        A.wait_for_timeout(1500); A.evaluate('id=>document.querySelector(id).click()', '#islclose'); A.wait_for_timeout(1500)
        E("const p=islPos();P.x=p.x+20;P.z=p.z+22;P.a=-2.3;P.v=0;0"); A.wait_for_timeout(1500)
        E("const p=islPos();window.__cv=[[p.x+30,27,p.z+40],[p.x,0,p.z+3]];$('islbtn').style.visibility='hidden';0"); A.wait_for_timeout(2000)
        shot(A, 'island', 'Your own island', 'Buy it, build it and defend it your way', top='68%')
        E("window.__cv=null;0"); b.close()
    if not ONLY or 'captain' in ONLY:
        b, A, E = session(pw, SAVE)
        E("openMenu()"); A.wait_for_timeout(300); A.click('#menucap'); A.wait_for_timeout(2500)
        A.click('#cap-body-f'); A.wait_for_timeout(1000)
        A.click('#captab-hair'); A.click('#cap-hair-braids'); A.wait_for_timeout(600)
        A.click('#captab-hat'); A.click('#cap-hat-cavalier'); A.wait_for_timeout(600)
        A.click('#captab-coat'); A.click('#cap-coat-short'); A.locator('#capopts .capsw button').nth(4).click(); A.wait_for_timeout(600)
        A.click('#captab-extras'); A.click('#cap-extrastaptoaddortakeoff-eyepatch'); A.click('#cap-extrastaptoaddortakeoff-cutlass'); A.wait_for_timeout(1500)
        shot(A, 'captain')
        b.close()
    if not ONLY or 'fort' in ONLY:
        b, A, E = session(pw, dict(SAVE, fleet='fW'))
        A.evaluate("""(()=>{const db=window.__fakeDb;db.ref('fleets/fW').set({n:'Sea Wolves',tag:'WOLF',col:1,em:2,own:'google_gary',m:{google_gary:'Gary'}});db.ref('fleets/fK').set({n:'Kings Navy',tag:'KING',col:4,em:11,own:'x',m:{x:'Bob'}});})()""")
        t = E("(()=>{let best=null;for(let t=Date.UTC(2027,1,16,8);t<=Date.UTC(2027,1,26,0);t+=900000){if(sharkRises(Math.floor(t/SH.slot))||seamKind(Math.floor(t/SEAM.slot))||t%KR.slot<KR.life+60000)continue;const w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})()"); wk = (t // 86400000 + 3) // 7
        A.evaluate(f"window.__fakeDb.ref('board/fw{wk-1}/fK').set({{n:'Kings Navy',tag:'KING',s:900}});window.__fakeDb.ref('board/fw{wk}/fK').set({{n:'Kings Navy',tag:'KING',s:420}});window.__fakeDb.ref('board/fw{wk}/fW').set({{n:'Sea Wolves',tag:'WOLF',s:310}})")
        at(A, E, t); E("loadFort()"); A.wait_for_timeout(1500)
        E("P.x=FORT.x+3;P.z=FORT.z+27;P.a=-Math.PI/2;P.v=0;0"); A.wait_for_timeout(5000)
        shot(A, 'fort', 'Fort Wars', 'Every week, fleets fight for the Frozen Fort', top='60%')
        b.close()
    if not ONLY or 'dive' in ONLY:
        b, A, E = session(pw, SAVE)
        t = E("(()=>{for(let s=Math.floor(Date.UTC(2027,1,16,9)/SUNK.slot);;s++){const w=weatherAt(s*SUNK.slot+15000);if(w.day>.9&&w.fog<.1&&w.rain<.1)return s*SUNK.slot+15000;}})()")
        at(A, E, t); A.wait_for_timeout(2000)
        E("P.x=SC.x+8;P.z=SC.z+4;P.v=0;0"); A.wait_for_timeout(1500)
        A.click('#divebtn'); A.wait_for_timeout(3000)
        E("const c=sunkenKit().chests[1];DV.bx=c.position.x+2;DV.bz=c.position.z+2;0"); A.wait_for_timeout(1500)
        shot(A, 'dive', 'The Sunken City', 'Dive for the lost treasure before your air runs out', top='13%')
        b.close()
    if 'night' in ONLY:   # (the northern lights are in the sky, out of the game camera's view: not used on the website)
        b, A, E = session(pw, SAVE)
        t = E("(()=>{let best=null;for(let t=Date.UTC(2027,1,15,0);t<=Date.UTC(2027,1,28,0);t+=900000){const w=weatherAt(t),sc=(w.day<.06?1:-5)-w.cloud*2-w.rain*3-w.fog*2;if(!best||sc>best.s)best={s:sc,t};}return best.t})()")
        at(A, E, t); A.wait_for_timeout(3000)
        E("owned.snekkja=true;switchShip('snekkja');const B=WIN.bergs[0];P.x=B.x+B.r+14;P.z=B.z;P.a=Math.PI/2;P.v=0;0"); A.wait_for_timeout(3500)
        shot(A, 'night', 'Northern lights', 'Winter nights over the bay', top='15%')
        b.close()
print('errors', errors)
