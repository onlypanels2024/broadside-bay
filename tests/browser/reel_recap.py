# "The story so far" recap advert (Facebook/Instagram, Android only): Season 1 Gold Rush, Season 2 Christmas is Coming,
# and Season 3 Season of the Voyagers as the big finale. Real gameplay filmed from the game with a stepped clock,
# 1080x1920, 30 fps, silent. Same filming method as reel_xmas.py.
#   python3 tests/browser/reel_recap.py preview [scene ...]  -> one still per scene in shots/recap_prev_*.jpg
#   python3 tests/browser/reel_recap.py [scene ...]          -> frames in /tmp/claude-0/recap/<scene>/
import base64, json, os, sys, shutil
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from reel_xmas import CLOCK, CAP_CSS
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
HERE = os.path.dirname(os.path.abspath(__file__)); SHOTS = os.path.join(HERE, 'shots')
WORK = '/tmp/claude-0/recap'; FPS = 30
PREVIEW = 'preview' in sys.argv[1:]
ONLY = [a for a in sys.argv[1:] if a != 'preview']
ORDER = ['hook', 's1', 'kraken', 'shark', 'colours', 's2', 'elf', 'candy', 'party', 's3', 'canoes', 'wheke', 'clam', 'serpent', 'bird', 'end']

JS = """window.__rc={
 day:(a,b)=>{let best=null;for(let t=a;t<=b;t+=600000){const w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3-(t%KR.slot<KR.life+90000?1:0)-(sharkRises(Math.floor(t/SH.slot))?1:0)-(seamKind(Math.floor(t/SEAM.slot))?1:0);if(!best||sc>best.s)best={s:sc,t};}return best.t;},
 night:(a,b)=>{let best=null;for(let t=a;t<=b;t+=300000){const w=weatherAt(t),sc=(1-w.day)*2-w.cloud-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t;},
 kraken:(a,b)=>{let best=null;for(let k=Math.ceil(a/KR.slot);k*KR.slot<b;k++){const t=k*KR.slot+70000,w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3-(seamKind(Math.floor(t/SEAM.slot))||sharkRises(Math.floor(t/SH.slot))?2:0);if(!best||sc>best.s)best={s:sc,t};}return best.t;},
 shark:(a,b)=>{let best=null;for(let s=Math.ceil(a/SH.slot);s*SH.slot<b;s++){if(!sharkRises(s))continue;const t=s*SH.slot+50000,w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3-(t%KR.slot<KR.life+90000?2:0);if(!best||sc>best.s)best={s:sc,t};}return best&&best.t;},
 seam:(kind,a,b)=>{let best=null;for(let s=Math.ceil(a/SEAM.slot);s*SEAM.slot<b;s++){if(seamKind(s)!==kind)continue;const t=s*SEAM.slot+(kind==='bird'?70000:50000),w=weatherAt(t),sc=(kind==='bird'?0:w.day-w.cloud*2-w.rain*3-w.fog*3)-(t%KR.slot<KR.life+90000?2:0);if(!best||sc>best.s)best={s:sc,t};}return best&&best.t;}};0"""
D = lambda y, m, d, h=0: f"Date.UTC({y},{m-1},{d},{h})"

def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width': 360, 'height': 640}, device_scale_factor=3, has_touch=True, is_mobile=True)
        ctx.add_init_script(CLOCK)
        A = ctx.new_page(); errs = []; A.on('pageerror', lambda e: errs.append(str(e)))
        E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
        A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(2500); A.evaluate("localStorage.clear()")
        A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:6800,earned:0,sunk:0,xp:30000,daily:{d:0,st:1}})")
        A.click('#goOpen'); A.wait_for_timeout(600); A.click('#joingoogle'); A.wait_for_timeout(900); A.click('#joingo')
        A.wait_for_function("__t.state==='play'", timeout=180000); A.evaluate('__t.noAI()'); A.wait_for_timeout(2500)
        A.evaluate("document.getElementById('dailyov').hidden=true")
        A.evaluate("s=>{const st=document.createElement('style');st.textContent=s;document.head.appendChild(st);}", CAP_CSS + "#banner,#dock,#viewhint{visibility:hidden!important}")
        E("P.inv=1e12;camK=1.12;" + JS)

        def clean():
            A.evaluate("""()=>{if(!document.getElementById('dailyov').dataset.keep)document.getElementById('dailyov').hidden=true;
              for(const id of ['hudnote','note','toast','fwhud'])if(document.getElementById(id))document.getElementById(id).style.opacity=0;
              document.querySelectorAll('.overlay:not([hidden])').forEach(o=>{if(!o.dataset.keep)o.hidden=true;});}""")

        def cap(title=None, sub=None, pill=None, top='14%', a=1.0):
            A.evaluate("""([t,s,p,top,a])=>{let c=document.getElementById('reelcap');if(!t){if(c)c.remove();return;}
              if(!c||c.dataset.k!==t+'|'+s+'|'+p){if(c)c.remove();c=document.createElement('div');c.id='reelcap';c.dataset.k=t+'|'+s+'|'+p;const bx=document.createElement('div');bx.className='box';
                const b=document.createElement('b');b.textContent=t;bx.appendChild(b);if(s){const e=document.createElement('span');e.textContent=s;bx.appendChild(e);}if(p){const e=document.createElement('i');e.textContent=p;bx.appendChild(e);}c.appendChild(bx);document.body.appendChild(c);}
              c.style.top=top;c.style.opacity=a;c.style.transform='translateY('+((1-a)*24)+'px) scale('+(0.94+a*0.06)+')';}""", [title, sub, pill, top, a])

        def warm(ms):
            A.evaluate("__run(false)"); A.evaluate(f"(()=>{{for(let i=0;i<{int(ms/33.3)};i++)__step(33.333)}})()"); A.evaluate("__run(true)")

        def at(t, cx='0000', ship=None, extra=''):
            """move the game clock to t (all of the game's events follow it), set looks and ship, clear the sea"""
            E(f"window.__elfForce=undefined;window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;XM.chk=0;WIN.chk=0;localCx='{cx}';__t.noAI();firing=false;{extra}0")
            if ship: E(f"owned['{ship}']=true;switchShip('{ship}');0")
            warm(2500)

        def place(js):
            E(js + ";const ck=camK*(1+(SHIP().scale-1)*.55);camPos.set(P.x+Math.cos(P.a)*3,27*ck,P.z+Math.sin(P.a)*3+25*ck);0"); warm(1200)

        def broadside(): E("up.broadside=1;if(aim!=='side')toggleAim();0")

        def film(name, secs, each=None, caps=()):
            A.evaluate("__run(false)")
            n = 1 if PREVIEW else int(round(secs * FPS))
            d = os.path.join(WORK, name); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            for i in range(n):
                t = (secs * 0.6) if PREVIEW else i / FPS
                if PREVIEW: A.evaluate(f"__step({t*1000})")
                if each: each(t)
                shown = None
                for (t0, t1, ti, su, pi, top) in caps:
                    if t0 <= t < t1: shown = (ti, su, pi, top, max(0, min(1, (t - t0) / .35, (t1 - t) / .3)))
                cap(*shown) if (shown and not os.environ.get('NOCAP')) else cap(None)   # NOCAP=1: pictures without captions (website)
                clean()
                A.screenshot(path=os.path.join(SHOTS, f'recap_prev_{name}.jpg') if PREVIEW else os.path.join(d, f'{i:05d}.jpg'), type='jpeg', quality=92)
                if not PREVIEW: A.evaluate("__step(33.3333)")
            cap(None); A.evaluate("__run(true)"); print('filmed', name, n, flush=True)

        fire = lambda period=1.4, on=.5, extra='': (lambda t: E(f"{extra}firing={'true' if (t % period) < on else 'false'};0"))
        want = lambda n: not ONLY or n in ONLY
        S1 = (D(2026, 10, 26, 8), D(2026, 11, 8, 18)); S2 = (D(2026, 12, 18, 8), D(2026, 12, 23, 18)); S3 = (D(2027, 1, 6, 8), D(2027, 1, 20, 18))

        # ---- the hook ----
        if want('hook'):
            at(E(f"__rc.day({S1[0]},{S1[1]})"), ship='frigate'); broadside()
            place("const I=islands.filter(i=>!i.port).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];P.x=I.x+I.r+5;P.z=I.z+12;P.a=-Math.PI/2;P.v=5;"
                  "spawnShip('sloop',P.x+7,P.z-13);spawnShip('galleon',P.x-6,P.z-19);for(const e of enemies)e.mode='attack'")
            film('hook', 3.5, fire(1.3, .5, "P.v=Math.max(P.v,4.5);P.hp=Math.max(P.hp,3);"), [(0.1, 3.4, 'Broadside Bay', 'The story so far', 'Free on Android', '61%')])
        # ---- Season 1: Gold Rush ----
        if want('s1'):
            at(E(f"__rc.day({S1[0]}+86400000,{S1[1]})"), cx='7500', ship='manowar'); broadside()
            place("P.x=PORTS[1].x+28;P.z=PORTS[1].z+20;P.a=-Math.PI/2-.4;P.v=6;spawnShip('sloop',P.x+8,P.z-12);enemies[enemies.length-1].mode='attack'")
            film('s1', 3.5, fire(1.2, .55, "P.v=Math.max(P.v,5);"), [(0.1, 3.4, 'Season 1 · Gold Rush', 'Treasure paid 50% more. Captains rose from the Brig to the mighty Man-o\u2019-War', None, '61%')])
        if want('kraken'):
            at(E(f"__rc.kraken({S1[0]},{S1[1]})"), cx='7500', ship='galleon'); broadside()
            place("P.x=kraken.x+3;P.z=kraken.z+19;P.a=-Math.PI/2;P.v=0")
            film('kraken', 4.0, fire(1.1, .5, "P.v=1;"), [(0.1, 3.9, 'The kraken', 'Every captain online joins the fight', None, '62%')])
        if want('shark'):
            at(E(f"__rc.shark({S1[0]},{S1[1]})"), cx='7500', ship='galleon'); broadside()
            place("P.x=shark.x+3;P.z=shark.z+16;P.a=-Math.PI/2;P.v=2")
            film('shark', 4.0, fire(1.1, .5, "P.v=Math.max(P.v,2);"), [(0.1, 3.9, 'The megalodon', '1,500 gold and the Shark Hunter title for those who bring it down', None, '62%')])
        if want('colours'):
            at(E(f"__rc.day({S1[0]},{S1[1]})"), ship='manowar')
            E("openDress();0"); A.evaluate("document.getElementById('dressov').dataset.keep=1"); warm(800)
            def spin(t): E(f"if(typeof dressSpin!=='undefined')dressSpin={t*.6};0")
            film('colours', 3.0, None, [(0.1, 2.9, 'Your colours', 'Paint your hull, sails and flag. Everyone sees them at sea', None, '4%')])
            A.evaluate("delete document.getElementById('dressov').dataset.keep"); E("closeDress();0"); warm(800)
        # ---- Season 2: Christmas is Coming ----
        if want('s2'):
            at(E(f"__rc.day({S2[0]},{S2[1]})"), ship='frigate'); broadside()
            place("const I=islands.filter(i=>!i.port).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];P.x=I.x+I.r+5;P.z=I.z+12;P.a=-Math.PI/2;P.v=5;"
                  "spawnShip('sloop',P.x+7,P.z-13);spawnShip('sloop',P.x-6,P.z-19);for(const e of enemies)e.mode='attack'")
            film('s2', 3.5, fire(1.3, .5, "P.v=Math.max(P.v,4.5);"), [(0.1, 3.4, 'Season 2 · Christmas is Coming', 'On now: snow on every island, lights on every ship', 'On now', '61%')])
        if want('elf'):
            at(E(f"__rc.night({S2[0]},{S2[1]})"), ship='galleon', extra='window.__elfForce=1;'); E("window.__elfForce=1;0"); warm(2000); broadside()
            place("P.x=(elf.x??elf.cx)+3;P.z=(elf.z??elf.cz)+21;P.a=-Math.PI/2;P.v=0")
            film('elf', 4.0, fire(1.2, .5, "P.v=1.5;"), [(0.1, 3.9, "Santa's Evil Helper", 'Every December evening at 8pm (Malta time)', None, '62%')])
        if want('candy'):
            at(E(f"__rc.day({S2[0]},{S2[1]})"), cx='8600', ship='corvette'); broadside()
            place("P.x=PORTS[2].x+26;P.z=PORTS[2].z+18;P.a=-Math.PI/2+.5;P.v=6;spawnShip('sloop',P.x+9,P.z-11);enemies[enemies.length-1].mode='attack'")
            film('candy', 3.0, fire(1.0, .55, "P.v=Math.max(P.v,5.5);"), [(0.1, 2.9, 'Season 2 pass', 'Candy Cane wake, Snowball shot and the Christmas Captain title', None, '61%')])
        if want('party'):
            at(E(f"__rc.night({D(2026,12,31,0)},{D(2027,1,1,20)})"), cx='8600', ship='frigate'); broadside()
            place("P.x=PORTS[0].x+30;P.z=PORTS[0].z+22;P.a=-Math.PI/2;P.v=3;spawnShip('sloop',P.x+12,P.z-14);enemies[enemies.length-1].mode='attack'")
            film('party', 3.5, fire(1.4, .5, "P.v=Math.max(P.v,3);"), [(0.1, 3.4, 'New Year party', 'A disco in the bay and double gold, 31 Dec – 1 Jan', None, '60%')])
        # ---- the finale: Season 3, Season of the Voyagers ----
        if want('s3'):
            at(E(f"__rc.day({S3[0]},{S3[1]})"), cx='97001', ship='doublecanoe')
            place("const I=islands.filter(i=>!i.port).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];P.x=I.x+I.r+6;P.z=I.z+10;P.a=-Math.PI/2-.3;P.v=6")
            film('s3', 4.0, lambda t: E("P.v=Math.max(P.v,5.5);0"), [(0.1, 3.9, 'Coming 4 January', 'Season 3 · Season of the Voyagers', None, '61%')])
        if want('canoes'):
            at(E(f"__rc.day({S3[0]}+86400000,{S3[1]})"), cx='97001', ship='drua'); broadside()
            place("P.x=PORTS[1].x+26;P.z=PORTS[1].z+20;P.a=-Math.PI/2+.3;P.v=5;spawnShip('sloop',P.x+8,P.z-12);enemies[enemies.length-1].mode='attack';spawnShip('sloop',P.x-8,P.z-17);enemies[enemies.length-1].mode='attack'")
            film('canoes', 3.5, fire(1.1, .55, "P.v=Math.max(P.v,4.5);"), [(0.1, 3.4, 'Three voyaging canoes', 'Sling stones, bows and spears. Woven sails and the Wayfinder wake', None, '61%')])
        if want('wheke'):
            at(E(f"__rc.kraken({S3[0]},{S3[1]})"), cx='97001', ship='doublecanoe'); broadside()
            place("P.x=kraken.x+3;P.z=kraken.z+19;P.a=-Math.PI/2;P.v=0")
            film('wheke', 4.0, fire(1.1, .5, "P.v=1;"), [(0.1, 3.9, 'Te Wheke', 'The giant octopus of Pacific legend rises in place of the kraken', None, '62%')])
        for kind, title, sub, secs in [('clam', 'The Giant Clam', 'It may hide a pearl', 3.0), ('serpent', 'The Reef Serpent', '1,500 gold and 600 XP for each sea monster', 3.0), ('bird', 'The Storm Bird', 'It brings the storm with it', 3.5)]:
            if not want(kind): continue
            at(E(f"__rc.seam('{kind}',{S3[0]},{D(2027,2,10)})"), cx='97001', ship='outrigger'); broadside()
            E("camK=" + ("1.75" if kind == 'bird' else "1.12") + ";0")   # (the Storm Bird circles high: the phone's normal, wider view)
            place("const gp=seam.g?seam.g.position:{x:seam.cx,z:seam.cz};P.x=gp.x+(seam.kind==='bird'?5:3);P.z=gp.z+(seam.kind==='bird'?-9:16);P.a=-Math.PI/2;P.v=1")
            film(kind, secs, fire(1.1, .5, "P.v=Math.max(P.v,1);"), [(0.1, secs - .1, title, sub, None, '62%')])
        if want('end'):
            at(E(f"__rc.day({S3[0]},{S3[1]})"), cx='97001', ship='doublecanoe')
            place("P.x=PORTS[0].x+24;P.z=PORTS[0].z+18;P.a=-Math.PI/2-.2;P.v=5")
            icon = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, '..', '..', 'docs', 'img', 'icon.png'), 'rb').read()).decode()
            A.evaluate("""(icon)=>{const d=document.createElement('div');d.id='reelend';d.style.cssText='position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 22px;background:rgba(4,16,24,.58);backdrop-filter:blur(3px);opacity:0';
              d.innerHTML='<img src="'+icon+'" style="width:96px;height:96px;border-radius:22px;box-shadow:0 8px 30px rgba(0,0,0,.5);margin-bottom:18px">'+
              '<div style="font-family:var(--display);font-weight:800;font-size:34px;line-height:1.08;color:#ffe9b8;text-transform:uppercase;letter-spacing:.03em;text-shadow:0 3px 14px rgba(0,0,0,.6)">Season 3 sets sail<br>4 January</div>'+
              '<div style="margin-top:12px;font-family:var(--body);font-weight:700;font-size:18px;color:#e8f1f4">Your ship is waiting, captain</div>'+
              '<div style="margin-top:28px;font-family:var(--body);font-weight:800;font-size:19px;letter-spacing:.05em;text-transform:uppercase;color:#1b1206;background:linear-gradient(180deg,#f6d98c,#d9a441);padding:14px 24px;border-radius:999px;box-shadow:0 8px 26px rgba(0,0,0,.45)">Play free on Google Play</div>'+
              '<div style="margin-top:14px;font-family:var(--body);font-weight:800;font-size:16px;color:#cfe0e6">For Android phones · Online multiplayer</div>';document.body.appendChild(d);}""", icon)
            film('end', 5.0, lambda t: (E("P.v=Math.max(P.v,4.5);0"), A.evaluate(f"document.getElementById('reelend').style.opacity={min(1, t / .45)}")))
        print('errors', errs[:5])
        b.close()

if __name__ == '__main__':
    main()
