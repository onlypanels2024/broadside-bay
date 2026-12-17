# Season 2 (Christmas is Coming) promotional reel for Facebook and Instagram adverts: real gameplay filmed from the game,
# 1080x1920, 30 fps, silent (Gary adds his own sound). The game's clock is stepped frame by frame, so the film is smooth.
#   python3 tests/browser/reel_xmas.py preview   -> one still per scene (shots/reel_prev_*.jpg)
#   python3 tests/browser/reel_xmas.py           -> frames in /tmp/claude-0/reel/<scene>/, then encoded with ffmpeg
import json, os, sys, shutil, subprocess
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
HERE = os.path.dirname(os.path.abspath(__file__)); SHOTS = os.path.join(HERE, 'shots')
WORK = '/tmp/claude-0/reel'; FPS = 30
PREVIEW = 'preview' in sys.argv[1:]
ONLY = [a for a in sys.argv[1:] if a != 'preview']

CLOCK = """(()=>{const R0=Date.now();let fake=0;const q=[];window.__fake=()=>fake;
  Date.now=()=>R0+fake;performance.now=()=>fake;window.requestAnimationFrame=cb=>{q.push(cb);return q.length;};window.cancelAnimationFrame=()=>{};
  window.__step=ms=>{fake+=ms;const c=q.splice(0);for(const f of c){try{f(fake);}catch(e){console.error(e);}}};
  window.__run=on=>{clearInterval(window.__ri);if(on)window.__ri=setInterval(()=>window.__step(33.333),33);};window.__run(true);})()"""
CAP_CSS = """#reelcap{position:fixed;left:5%;right:5%;z-index:60;text-align:center;pointer-events:none}
#reelcap .box{display:inline-block;background:rgba(9,30,40,.84);border:2px solid rgba(232,196,110,.55);border-radius:16px;padding:14px 18px 15px;box-shadow:0 10px 34px rgba(0,0,0,.45)}
#reelcap b{display:block;font-family:var(--display);font-weight:800;font-size:30px;letter-spacing:.04em;color:#ffe9b8;text-transform:uppercase;line-height:1.08;text-shadow:0 2px 10px rgba(0,0,0,.5)}
#reelcap span{display:block;margin-top:8px;font-family:var(--body);font-weight:700;font-size:17px;color:#e8f1f4;line-height:1.3}
#reelcap i{display:inline-block;margin-top:10px;font-style:normal;font-family:var(--body);font-weight:800;font-size:15px;letter-spacing:.06em;color:#1b1206;background:linear-gradient(180deg,#f6d98c,#d9a441);padding:7px 14px;border-radius:999px;text-transform:uppercase}"""

def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width': 360, 'height': 640}, device_scale_factor=3, has_touch=True, is_mobile=True)
        ctx.add_init_script(CLOCK)
        A = ctx.new_page(); errs = []; A.on('pageerror', lambda e: errs.append(str(e)))
        E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
        A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(2500); A.evaluate("localStorage.clear()")
        A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:4200,earned:0,sunk:0,xp:9500,daily:{d:0,st:1}})")
        A.click('#goOpen'); A.wait_for_timeout(600); A.click('#joingoogle'); A.wait_for_timeout(900); A.click('#joingo')
        A.wait_for_function("__t.state==='play'", timeout=180000); A.evaluate('__t.noAI()'); A.wait_for_timeout(2500)
        A.evaluate("document.getElementById('dailyov').hidden=true")
        A.evaluate("s=>{const st=document.createElement('style');st.textContent=s;document.head.appendChild(st);}", CAP_CSS)
        E("P.inv=1e12;camK=1.12;0")
        A.evaluate("s=>{const st=document.createElement('style');st.textContent=s;document.head.appendChild(st);}", "#banner,#dock,#viewhint{visibility:hidden!important}")

        def clean():
            A.evaluate("""()=>{if(!document.getElementById('dailyov').dataset.keep)document.getElementById('dailyov').hidden=true;document.getElementById('banner').classList.remove('show');
              for(const id of ['hudnote','note','toast','fwhud'])if(document.getElementById(id))document.getElementById(id).style.opacity=0;
              document.querySelectorAll('.overlay:not([hidden])').forEach(o=>{if(!o.dataset.keep)o.hidden=true;});}""")

        def cap(title=None, sub=None, pill=None, top='14%', a=1.0):
            A.evaluate("""([t,s,p,top,a])=>{let c=document.getElementById('reelcap');if(!t){if(c)c.remove();return;}
              if(!c||c.dataset.k!==t+'|'+s+'|'+p){if(c)c.remove();c=document.createElement('div');c.id='reelcap';c.dataset.k=t+'|'+s+'|'+p;const bx=document.createElement('div');bx.className='box';
                const b=document.createElement('b');b.textContent=t;bx.appendChild(b);if(s){const e=document.createElement('span');e.textContent=s;bx.appendChild(e);}if(p){const e=document.createElement('i');e.textContent=p;bx.appendChild(e);}c.appendChild(bx);document.body.appendChild(c);}
              c.style.top=top;c.style.opacity=a;c.style.transform='translateY('+((1-a)*24)+'px) scale('+(0.94+a*0.06)+')';}""", [title, sub, pill, top, a])

        def shift(t):
            E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;XM.chk=0;WIN.chk=0;0")

        def film(name, secs, each=None, caps=()):
            """caps: list of (t0, t1, title, sub, pill, top): shown from t0 to t1 with a quick fade in/out"""
            print(name, E("JSON.stringify({xm:XM.on,ny:XM.ny,night:+WX.night.toFixed(2),elf:typeof elf!=='undefined'&&!!elf.g,grass:M.grass.color.getHexString()})"))
            A.evaluate("__run(false)")
            n = 1 if PREVIEW else int(secs * FPS)
            d = os.path.join(WORK, name); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            for i in range(n):
                t = (secs * 0.6) if PREVIEW else i / FPS
                if PREVIEW: A.evaluate(f"__step({t*1000})")
                if each: each(t)
                shown = None
                for (t0, t1, ti, su, pi, top) in caps:
                    if t0 <= t < t1: shown = (ti, su, pi, top, max(0, min(1, (t - t0) / .35, (t1 - t) / .3)))
                if shown: cap(shown[0], shown[1], shown[2], shown[3], shown[4])
                else: cap(None)
                clean()
                path = os.path.join(SHOTS, f'reel_prev_{name}.jpg') if PREVIEW else os.path.join(d, f'{i:05d}.jpg')
                A.screenshot(path=path, type='jpeg', quality=92)
                if not PREVIEW: A.evaluate("__step(33.3333)")
            cap(None); A.evaluate("__run(true)"); print('filmed', name, n, 'frames')

        def warm(ms):
            A.evaluate("__run(false)"); A.evaluate(f"(()=>{{for(let i=0;i<{int(ms/33.3)};i++)__step(33.333)}})()"); A.evaluate("__run(true)")

        def want(n): return not ONLY or n in ONLY

        # 1. Hook: a battle among the snowy islands in daylight, Christmas lights on the ships
        if want('battle'):
            t = E("(()=>{let best=null;for(let t=Date.UTC(2026,11,18,9);t<=Date.UTC(2026,11,23,14);t+=900000){const w=weatherAt(t),sc=w.day-w.cloud*2-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})()")
            shift(t); warm(1500)
            E("const I=islands.filter(i=>!i.port).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];P.x=I.x+I.r+5;P.z=I.z+12;P.a=-Math.PI/2;P.v=5;"
              "spawnShip('sloop',P.x+7,P.z-13);spawnShip('sloop',P.x-6,P.z-19);for(const e of enemies){e.mode='attack';}up.broadside=1;if(aim!=='side')toggleAim();0")
            warm(1200)
            def each(t):
                E(f"P.a=-Math.PI/2+{t}*0.18;P.v=Math.max(P.v,4.5);firing={'true' if (t % 1.6) < .5 else 'false'};P.hp=Math.max(P.hp,3);0")
            film('battle', 4.0, each, [(0.15, 3.85, 'Pirate battles on your phone', 'Christmas has come to the bay', 'Free to play', '61%')])
            E("firing=false;0")
        # 2. Snow on every island, lights on every ship (dusk, sailing past a snowy harbour)
        if want('lights'):
            t = E("((a,b)=>{let best=null;for(let t=a;t<=b;t+=300000){const w=weatherAt(t),sc=w.dusk*2-w.cloud-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})(Date.UTC(2026,11,19,12),Date.UTC(2026,11,23,12))")
            shift(t); __t = E("__t.noAI();0"); warm(1500)
            E("const I=islands.find(i=>i.port);P.x=I.x+I.r+12;P.z=I.z+14;P.a=-Math.PI/2+.3;P.v=5;"
              "spawnShip('merchant',P.x-10,P.z-10);enemies[enemies.length-1].mode='roam';0")
            warm(1500)
            film('lights', 3.5, lambda t: E("P.v=Math.max(P.v,4.5);0"), [(0.15, 3.85, 'Snow on every island', 'Lights on every ship', None, '62%')])
        # 3. Santa's Evil Helper, every December evening
        if want('elf'):
            shift(E("((a,b)=>{let best=null;for(let t=a;t<=b;t+=300000){const w=weatherAt(t),sc=(1-w.day)*2-w.cloud-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})(Date.UTC(2026,11,19,12),Date.UTC(2026,11,23,12))")); E("window.__elfForce=1;__t.noAI();0"); warm(3000)
            E("P.x=(elf.x??elf.cx)+3;P.z=(elf.z??elf.cz)+21;P.a=-Math.PI/2;P.v=0;up.broadside=1;if(aim!=='side')toggleAim();0") if E("typeof elf!=='undefined'&&!!elf.g") else print('no elf model', E("typeof elf"))
            warm(1500)
            film('elf', 4.5, lambda t: E(f"P.v=1.5;firing={'true' if (t % 1.2) < .5 else 'false'};0"),
                 [(0.15, 4.35, "Santa's Evil Helper", 'Every December evening at 8pm (Malta time). Sink it together for 2,000 gold', None, '62%')])
            E("firing=false;0")
        # 4. Advent calendar + presents
        if want('advent'):
            shift(E("Date.UTC(2026,11,17,12)")); E("__t.noAI();0"); warm(800)
            A.evaluate("const o=document.getElementById('dailyov');o.dataset.keep=1;o.hidden=false;"); E("renderAdvent();0"); A.wait_for_timeout(400)
            A.evaluate("document.getElementById('advbox').scrollIntoView({block:'end'})")
            film('advent', 3.0, None, [(0.15, 2.85, 'Advent calendar', 'A new door every day until 24 December. Presents pay 50% more', None, '3%')])
            A.evaluate("const o=document.getElementById('dailyov');delete o.dataset.keep;o.hidden=true;")
        # 5. New Year party: a disco in the bay with double gold
        if want('party'):
            shift(E("((a,b)=>{let best=null;for(let t=a;t<=b;t+=300000){const w=weatherAt(t),sc=(1-w.day)*2-w.cloud-w.rain*3-w.fog*3;if(!best||sc>best.s)best={s:sc,t};}return best.t})(Date.UTC(2026,11,31,0),Date.UTC(2027,0,1,20))")); E("__t.noAI();XM.chk=0;0"); warm(3000)
            E("P.x=PORTS[0].x+30;P.z=PORTS[0].z+22;P.a=-Math.PI/2;P.v=3;spawnShip('sloop',P.x+12,P.z-14);enemies[enemies.length-1].mode='attack';up.broadside=1;if(aim!=='side')toggleAim();0")
            warm(1500)
            film('party', 3.5, lambda t: E(f"P.v=Math.max(P.v,3);firing={'true' if (t % 1.4) < .5 else 'false'};0"),
                 [(0.15, 3.35, 'New Year party', 'A disco in the bay and double gold, 31 Dec – 1 Jan', None, '60%')])
            E("firing=false;0")
            # 6. End card over the party: season's greetings and the call to download
            import base64; icon = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, '..', '..', 'docs', 'img', 'icon.png'), 'rb').read()).decode()
            A.evaluate("""(icon)=>{const d=document.createElement('div');d.id='reelend';d.style.cssText='position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 22px;background:rgba(4,16,24,.55);backdrop-filter:blur(3px);opacity:0';
              d.innerHTML='<img src="'+icon+'" style="width:92px;height:92px;border-radius:22px;box-shadow:0 8px 30px rgba(0,0,0,.5);margin-bottom:18px" onerror="this.remove()">'+
              '<div style="font-family:var(--display);font-weight:800;font-size:36px;line-height:1.08;color:#ffe9b8;text-transform:uppercase;letter-spacing:.03em;text-shadow:0 3px 14px rgba(0,0,0,.6)">Merry Christmas<br>&amp; Happy New Year</div>'+
              '<div style="margin-top:12px;font-family:var(--body);font-weight:700;font-size:18px;color:#e8f1f4">to all our captains, from Broadside Bay</div>'+
              '<div style="margin-top:30px;font-family:var(--body);font-weight:800;font-size:19px;letter-spacing:.05em;text-transform:uppercase;color:#1b1206;background:linear-gradient(180deg,#f6d98c,#d9a441);padding:14px 24px;border-radius:999px;box-shadow:0 8px 26px rgba(0,0,0,.45)">Play free on Google Play</div>'+
              '<div style="margin-top:14px;font-family:var(--body);font-weight:700;font-size:15px;color:#cfe0e6">Android · Online multiplayer · Made in Malta</div>';document.body.appendChild(d);}""", icon)
            film('end', 4.5, lambda t: A.evaluate(f"document.getElementById('reelend').style.opacity={min(1, t / .45)}"))
        print('errors', errs[:5])
        b.close()

if __name__ == '__main__':
    main()
