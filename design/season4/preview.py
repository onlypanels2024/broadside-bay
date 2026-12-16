# Season 4 design previews: loads the real game page, adds the design models to the sea and takes stills.
# usage: python3 design/season4/preview.py OUTDIR shots...   (shots: fleet karvi snekkja drakkar crew dragon)
import json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
SHOTS = [a for a in sys.argv[2:] if a not in ('beast','winter','portrait')] or ['fleet']
PORTRAIT = 'portrait' in sys.argv[2:]   # phone held upright, as the game is played
WINTER = 'winter' in sys.argv[2:]
BEAST = 'beast' in sys.argv[2:]
SRC = open(os.path.join(HERE, 'longships.js')).read() + '\n' + open(os.path.join(HERE, 'monsters.js')).read() + '\n' + open(os.path.join(HERE, 'beasts.js')).read() + '\n' + open(os.path.join(HERE, 'winter.js')).read() + '\n' + open(os.path.join(HERE, 'sunken.js')).read() + '\n' + open(os.path.join(HERE, 'island.js')).read() + '\n' + open(os.path.join(HERE, 'captain.js')).read() + '\n' + open(os.path.join(HERE, 'season4pass.js')).read() + '\n' + open(os.path.join(HERE, 'fleetwars.js')).read()

SETUP = r"""
window.D4={};window.__xmas=false;
// good clear daylight
D4.at=t=>{window.__wxShift=t-Date.now();window.__refShift=window.__wxShift;};
(()=>{let best=null;const t0=Date.UTC(2027,1,16,8),t1=Date.UTC(2027,1,26,16);for(let t=t0;t<=t1;t+=900000){const w=weatherAt(t),s=(w.day>.9?1:-5)-w.cloud*1.5-w.rain*3-w.fog*2;if(!best||s>best.s)best={s,t};}D4.at(best.t);})();
showBanner=function(){};hudNote=function(){};seamKind=()=>null;sharkRises=()=>false;krakenTick=function(){};try{if(kraken&&kraken.g)kraken.g.visible=false;}catch(e){}/* no surprise sea monsters, sharks or kraken in the design pictures */P.inv=1e9;enemies.forEach(e=>e.hp=-99);
// open water well away from islands and ports
(()=>{let bx=0,bz=0,bd=-1;for(let k=0;k<400;k++){const x=(Math.random()-.5)*300,z=(Math.random()-.5)*300;let d=1e9;islands.forEach(i=>{d=Math.min(d,Math.hypot(i.x-x,i.z-z)-i.r*2);});if(d>bd){bd=d;bx=x;bz=z;}}D4.x=bx;D4.z=bz;})();
P.x=D4.x+200;P.z=D4.z+200;P.v=0;
D4.place=(kind,x,z,a,k,lift)=>{const K=longKit(),g=new THREE.Group(),body=K[kind]();body.scale.setScalar(k);body.position.y=(lift||body.userData.lift)*k+.24;g.add(body);g.position.set(D4.x+x,0,D4.z+z);g.rotation.y=a;scene.add(g);return g;};
D4.cam=(px,py,pz,tx,ty,tz)=>{window.__cv=[[D4.x+px,py,D4.z+pz],[D4.x+tx,ty,D4.z+tz]];};
0"""

def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        c = b.new_context(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7) if PORTRAIT else b.new_context(viewport={'width': 960, 'height': 540}, device_scale_factor=2)
        A = c.new_page(); errs = []; A.on('pageerror', lambda e: errs.append(str(e)))
        E = lambda s: A.evaluate(f"__t.ev({json.dumps(s)})")
        A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear();localStorage.setItem('bb-gfx','2')")
        A.evaluate("window.__fakeAds={noAds:true};window.__fakeDb.ref('saves/google_gary').set({gold:5000,earned:0,sunk:0,xp:9500,ships:{brig:true},ship:'brig',daily:{d:Math.floor(Date.now()/86400000),st:1}})")
        A.evaluate('window.__xmas=false');A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
        A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
        A.evaluate("document.getElementById('dailyov').hidden=true")
        A.add_style_tag(content="*{visibility:hidden!important} #c{visibility:visible!important}")
        E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};0")
        E(SRC + "\nwindow.longKit=longKit;window.monKit=monKit;window.beastKit=beastKit;window.winterKit=winterKit;window.sunkenKit=sunkenKit;window.islandKit=islandKit;window.captainKit=captainKit;window.passKit=passKit;window.fleetKit=fleetKit;0")
        E(SETUP)
        if BEAST: E("window.__BEAST=1;0")
        A.wait_for_timeout(2500)
        # the three ships side by side, then each one alone
        E("D4.k=D4.place('karvi',0,-14,Math.PI*.1,.6);D4.s=D4.place('snekkja',0,0,Math.PI*.1,.5);D4.d=D4.place('drakkar',0,15,Math.PI*.1,.45);0")
        # the Kraken Queen with three of her young and a snekkja for size; the World Serpent with a drakkar
        if WINTER:
            E("(()=>{const W=winterKit();W.apply(D4.x,D4.z,false);const o=cam.lookAt;let last=performance.now();cam.lookAt=function(v){const n=performance.now();W.tick(Math.min(.1,(n-last)/1000),cam);last=n;return o.call(cam,v);};"
              "let bi=null,bd=1e9;islands.forEach(I=>{const d=Math.hypot(I.x-D4.x,I.z-D4.z);if(!I.port&&d<bd&&d>30){bd=d;bi=I;}});D4.isl=bi;})();0")
        views = {
          'queen':   "D4.cam(-30,10,62,4,14,130)",
          'queenface': "D4.cam(-14,16,108,8,13,136)",
          'young':   "D4.cam(-40,7,92,4,2,116)",
          'serpent': "D4.cam(78,6,-112,30,5,-150)",
          'serpenthead': "(()=>{const h=D4.sv.userData.head,p=new THREE.Vector3();h.getWorldPosition(p);window.__cv=[[p.x+14,p.y+3,p.z+14],[p.x,p.y-1,p.z]];})()",
          'fleet':   "D4.cam(-26,9,-24,0,2,2)",
          'karvi':   "D4.cam(-6,3.2,-21,0,1.8,-14)",
          'snekkja': "D4.cam(-8,3.6,-6.5,0,2,0)",
          'drakkar': "D4.cam(-9,4,9,1,2.2,15)",
          'dragon':  "(()=>{const h=D4.d.children[0].userData.head,p=new THREE.Vector3();h.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(D4.d.quaternion),sd=new THREE.Vector3(0,0,1).applyQuaternion(D4.d.quaternion);window.__cv=[[p.x+f.x*3.2+sd.x*2.6,p.y+.5,p.z+f.z*3.2+sd.z*2.6],[p.x-f.x*.6,p.y-.15,p.z-f.z*.6]];})()",
          'crew':    "(()=>{const g=D4.s,c=g.position,f=new THREE.Vector3(1,0,0).applyQuaternion(g.quaternion),sd=new THREE.Vector3(0,0,1).applyQuaternion(g.quaternion);window.__cv=[[c.x+f.x*2.6+sd.x*2.4,2.1,c.z+f.z*2.6+sd.z*2.4],[c.x+f.x*.6,.95,c.z+f.z*.6]];})()",
          'sterns':  "D4.cam(9,4,-22,0,2,2)",
          # the real in-game camera (landscape, normal zoom: 31 up, 15 back) with the player's brig alongside for size
          'game_karvi':   "D4.game(D4.k)",
          'game_snekkja': "D4.game(D4.s)",
          'game_drakkar': "D4.game(D4.d)",
          'game_all':     "D4.game(D4.s,1)",
          'wfleet':  "D4.cam(-30,7,-30,0,1.5,0)",
          'wisland': "(()=>{const I=D4.isl;window.__cv=[[I.x+I.r*2.6,4.5,I.z+I.r*2.6],[I.x,1.5,I.z]];})()",
          'wberg':   "D4.cam(20,5,-20,60,6,-70)",
          'wnight':  "(()=>{let best=null;for(let t=Date.UTC(2027,1,16,0);t<=Date.UTC(2027,1,28,0);t+=900000){const w=weatherAt(t),sc=(w.day<.06?1:-5)-w.cloud*2-w.rain*3-w.fog*2;if(!best||sc>best.s)best={s:sc,t};}D4.at(best.t);const W=winterKit();if(!W.sky){W.sky=W.aurora();scene.add(W.sky);}window.__cv=[[D4.x-22,4,D4.z+30],[D4.x+10,16,D4.z-60]];})()",
        }
        E("D4.game=(g,all)=>{[D4.k,D4.s,D4.d].forEach(o=>o.visible=!!all||o===g);const x=g.position.x,z=g.position.z;window.__cv=all?[[x,46,z+22],[x,0,z-2]]:[[x,31,z+15],[x,0,z-1.5]];window.__keep=[x-(all?13:9),z+2];};0")
        # the Sunken City: underwater views come from their own renderer; the surface site sits clear of the icebergs and their shadows
        UNDER = {
          'u_wide':   "[[46,40,178],[0,12,8],52]",
          'u_gate':   "[[5,5,150],[0,24,112],55]",
          'u_temple': "[[0,10,98],[0,20,0],50]",
          'u_heart':  "[[-44,17,6],[0,16,0],50]",
          'u_streets':"[[66,7,30],[44,13,-22],55]",
          'u_bell':   "[[-6,33,100],[-20,34,80],48]",
          # the dive, as the player sees it on the phone (camera follows the bell)
          'd_descent': "[[24,96,170],[2,8,46],62,[12,72,140]]",
          'd_explore': "[[16,27,100],[5,2,46],62,[8,16,80]]",
          'd_grab':    "[[-7,21,37],[0,12,6],56,[0,15.5,9]]",
          'd_rise':    "[[-44,26,62],[-30,52,28],60,[-30,44,30]]",
        }
        if any(x[:2] in ('u_','s_','d_') for x in SHOTS):
            E("(()=>{const K=sunkenKit(),U=K.under(),b=K.bell(150);b.position.set(-20,31,80);b.rotation.y=.5;U.S.add(b);D4.ub=b;"
              # the site goes on open water: nearest spot with no island within 60 and clear of the longships
              "let best=null;for(let a=0;a<TAU;a+=.2)for(let r=60;r<=160;r+=10){const x=D4.x+Math.cos(a)*r,z=D4.z+Math.sin(a)*r;let d=1e9;islands.forEach(I=>{d=Math.min(d,Math.hypot(I.x-x,I.z-z)-I.r);});if(d>60&&(!best||r<best.r))best={x,z,r};}"
              "D4.sx=best.x-D4.x;D4.sz=best.z-D4.z;const sf=K.surface();sf.position.set(best.x,0,best.z);scene.add(sf);const bg=K.barge();bg.position.set(best.x-17,0,best.z+12);bg.rotation.y=.5;scene.add(bg);"
              "D4.sb=D4.place('snekkja',D4.sx-26,D4.sz+22,Math.PI*.15,.5);})();0")
        views.update({
          's_surface': "(()=>{const x=D4.x+D4.sx-4,z=D4.z+D4.sz+8;window.__cv=[[x,31,z+15],[x,0,z-1.5]];window.__keep=[x+13,z+9];})()",
          's_low':     "D4.cam(D4.sx-38,6,D4.sz+40,D4.sx-6,1.5,D4.sz+2)",
          's_barge':   "D4.cam(D4.sx-26,4.5,D4.sz+20,D4.sx-17,3,D4.sz+12)",
          # the game's own phone camera (upright phone: 47 up, 44 back) over the barge, your brig alongside
          'd_surface': "(()=>{const x=D4.x+D4.sx-12,z=D4.z+D4.sz+12;window.__cv=[[x,47,z+44],[x,0,z-3]];window.__keep=[x+2,z+9];})()",
        })
        # your own island: the three stages side by side on open water, your brig moored at the fortress
        if any(x[:2]=='i_' for x in SHOTS):
            E("(()=>{let best=null;for(let a=0;a<TAU;a+=.15)for(let r=80;r<=260;r+=10){const x=D4.x+Math.cos(a)*r,z=D4.z+Math.sin(a)*r;let d=1e9;islands.forEach(I=>{d=Math.min(d,Math.hypot(I.x-x,I.z-z)-I.r);});[[60,-70],[-90,-40],[30,110],[-40,-150]].forEach(([bx,bz])=>{d=Math.min(d,Math.hypot(D4.x+bx-x,D4.z+bz-z)-30);});if(d>100&&(!best||r<best.r))best={x,z,r};}"
              "const K=islandKit();D4.I=[];[[-62,1],[0,2],[70,3]].forEach(([dx,lv])=>{const g=K.island(lv);g.position.set(best.x+dx,0,best.z);scene.add(g);D4.I.push(g);});})();0")
        IV = {1:(16,9,22,0,2,0),2:(22,12,30,0,2.5,0),3:(30,17,40,2,3,0)}
        for lv,(a1,a2,a3,b1,b2,b3) in IV.items():
            views['i_%d'%lv]="(()=>{const c=D4.I[%d].position,dk=D4.I[2].userData.dock;window.__cv=[[c.x+%s,%s,c.z+%s],[c.x+%s,%s,c.z+%s]];window.__keep=[D4.I[2].position.x+dk.x,D4.I[2].position.z+dk.z];})()"%(lv-1,a1,a2,a3,b1,b2,b3)
        views['i_all']="(()=>{const c=D4.I[1].position,dk=D4.I[2].userData.dock;window.__cv=[[c.x+4,36,c.z+120],[c.x+4,0,c.z+4]];window.__keep=[D4.I[2].position.x+dk.x,D4.I[2].position.z+dk.z];})()"
        views['i_game']="(()=>{const c=D4.I[2].position,dk=D4.I[2].userData.dock;const x=c.x+5,z=c.z+2;window.__cv=[[x,47,z+44],[x,0,z-3]];window.__keep=[c.x+dk.x,c.z+dk.z];})()"
        # fully customisable island (Gary 15 Dec): bought bare with gold, then items bought and placed anywhere
        if any(x[:2]=='c_' for x in SHOTS):
            E("""(()=>{let best=null;for(let a=0;a<TAU;a+=.15)for(let r=80;r<=260;r+=10){const x=D4.x+Math.cos(a)*r,z=D4.z+Math.sin(a)*r;let d=1e9;islands.forEach(I=>{d=Math.min(d,Math.hypot(I.x-x,I.z-z)-I.r);});[[60,-70],[-90,-40],[30,110],[-40,-150]].forEach(([bx,bz])=>{d=Math.min(d,Math.hypot(D4.x+bx-x,D4.z+bz-z)-30);});if(d>110&&(!best||r<best.r))best={x,z,r};}
              const K=islandKit(),RED={col:'#a8302a',em:'star',ecol:'#ece8dc'},BLUE={col:'#1f4f86',em:'anchor',ecol:'#f2e6c4'};
              const L={
               bare:[8,[['jetty',7.6,0,0,{len:7}],['flag',-.5,1.5,0,RED],['palm',-3.6,-2.2],['palm',2.4,-3.6],['palm',-3.8,3]],.6],
               build:[10,[['jetty',10.4,-1,0,{len:10}],['vault',-1,-2.6,.15],['house',-5.4,1.6,1.1,{roof:'red'}],['hut',-1.4,4.4,.3,{roof:'red'}],['lighthouse',9,-5.4],['flag',2.4,.6,0,RED],['palm',-6,-4],['palm',4.2,5.6],['garden',1.4,5.2,0,{n:4}],['campfire',-3.6,-6],['path',1.2,-.6,0,{x1:9.6,z1:-1}]],.8],
               fort:[12,[['tower',-7,-7],['tower',7,-7],['tower',7,6],['tower',-7,6],['wall',-5.7,-7,0,{x1:5.7,z1:-7}],['wall',-7,-5.7,0,{x1:-7,z1:4.7}],['wall',-5.7,6,0,{x1:5.7,z1:6}],['wall',7,-5.7,0,{x1:7,z1:-2}],['wall',7,1.5,0,{x1:7,z1:4.7}],
                 ['keep',-2.8,1.6],['flag',-2.8,1.6,0,Object.assign({y0:7.5,h:4.5},RED)],['vault',2.4,-1.6,-Math.PI/2],['house',2.4,3.4,0,{roof:'slate'}],['jetty',9.5,2.4,0,{len:10}],['jetty',9.5,-4.6,0,{len:8}],['lighthouse',19,-1.2],
                 ['shipyard',-6,13.4,Math.PI*.95],['cannon',-10.6,-1,-Math.PI/2],['cannon',0,-11,Math.PI],['palm',-9,9],['palm',9.5,9],['garden',0,9.5,0,{n:5}],['path',-1,1.2,0,{x1:7.6,z1:-.2}],['path',7.6,-.2,0,{x1:10,z1:2.2}]],.95],
               town:[12,[['tavern',-1,-.6,.2,{roof:'blue'}],['stall',3.4,3,-.3,{col:'#2f7fc8'}],['stall',1,4.6,0,{col:'#e0a12a'}],['stall',-1.8,4.4,.3,{col:'#c8402e'}],['house',-6,-3,1.2,{roof:'blue',floors:2}],['house',-6.6,2,1.5,{roof:'green'}],['hut',-4,6.6,.9,{roof:'blue'}],
                 ['windmill',-2.4,-7,.4],['statue',3.6,.6,-.9],['vault',3.2,-5.4,-.4],['lighthouse',8,-6.4],['jetty',10.5,1,0,{len:11}],['jetty',8.4,6.6,.45,{len:8}],['flag',6,2.6,0,BLUE],
                 ['palm',-8,-6.5],['palm',-9,4.5],['palm',5.5,7.5],['palm',7.4,-1.8],['garden',-3,1.6,0,{n:4}],['garden',6.2,-3,0,{n:4}],['garden',-8.4,-.6,0,{n:3}],['path',1.6,1.6,0,{x1:10,z1:1}],['path',-1,2,0,{x1:1.6,z1:1.6}],['fence',-4.6,3.4,0,{x1:-1.4,z1:3.4}],['fence',-4.6,-.2,0,{x1:-4.6,z1:3.4}]],.9]};
              D4.C={};[['bare',-80,0],['build',0,0],['fort',85,0],['town',0,-95]].forEach(([k,dx,dz])=>{const [r,it,lf]=L[k],g=K.build(r,it,lf);g.position.set(best.x+dx,0,best.z+dz);scene.add(g);D4.C[k]=g;});
              const B=D4.C.build;B.add(K.grid(9.2,.6+.8+.06));const gh=K.ghost('tower');gh.position.set(5.6,0,-1.8);B.add(gh);
              D4.TH={};['house','tavern','stall','windmill','tower','wall','vault','lighthouse','statue','palm','garden','jetty'].forEach(n=>{D4.TH[n]=K.thumb(n,n==='wall'?{x1:4,z1:0}:n==='stall'?{col:'#c8402e'}:n==='jetty'?{len:6}:{} ,n==='palm'||n==='garden'?1.5:1.75);});})();0""")
        CV = {'fort':(21,12,27,2,3,0),'town':(20,11,26,0,2,0)}
        for k,(a1,a2,a3,b1,b2,b3) in CV.items():
            views['c_'+k]="(()=>{const c=D4.C['%s'].position;window.__cv=[[c.x+%s,%s,c.z+%s],[c.x+%s,%s,c.z+%s]];window.__keep=[c.x+16,c.z+5];})()"%(k,a1,a2,a3,b1,b2,b3)
        views['c_bare']="(()=>{const c=D4.C.bare.position;const x=c.x+3,z=c.z+1;window.__cv=[[x,47,z+44],[x,0,z-3]];window.__keep=[c.x+13,c.z+4];})()"
        views['c_build']="(()=>{const c=D4.C.build.position;window.__cv=[[c.x+1,36,c.z+19],[c.x+1,0,c.z+.5]];window.__keep=[c.x+16,c.z+3];})()"
        import base64
        # Season 4 pass rewards: a picture of each reward, and your ship wearing the new looks
        if 'p_thumbs' in SHOTS:
            js = """(()=>{const P=passKit(),C=captainKit(),out={};const sh=(o,cam,w,h)=>C.portrait(o,w||400,h||400,cam);const fit=(o,k)=>{const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()).length()*(k||2.1);return [[c.x+z*.55,c.y+z*.35,c.z+z*.75],[c.x,c.y,c.z]];};
              const one=(n,o,k)=>{out[n]=sh(o,fit(o,k));};
              one('raven',P.raven(),1.7);one('iceshot',P.iceShot(),2.2);one('dragon',longKit().dragon(.5),1.7);one('longhouse',P.longhouse(),1.7);one('runestone',P.runeStone(),2.0);one('lantern',P.iceLantern(),2.0);one('beak',P.beakTrophy(),1.9);one('goldqueen',P.goldQueen(),1.6);
              const cap=C.make({skin:2,hair:'long',hairCol:1,beard:'full',hat:'none',coat:'long',coatCol:3,extras:['cutlass']});let H=null;cap.children.forEach(c=>{if(c.isGroup&&Math.abs(c.position.y-1.7)<.01)H=c;});const hm=P.jarlHelm();H.add(hm);
              const fur=std({color:L('#6a5236'),roughness:1});const fg=new THREE.TorusGeometry(.2,.075,16,60),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const f=1+.09*Math.sin(i*12.9898)*Math.cos(i*4.1);fp.setXYZ(i,fp.getX(i)*f,fp.getY(i)*f,fp.getZ(i)*(1+.25*Math.abs(Math.sin(i*7.7))));}fg.computeVertexNormals();
              const fc=new THREE.Mesh(fg,fur);fc.position.y=1.47;fc.rotation.x=Math.PI/2;fc.scale.set(1,.75,1);cap.add(fc);const rv=P.raven();rv.scale.setScalar(.6);rv.position.set(-.22,1.47,-.02);rv.rotation.y=Math.PI;cap.add(rv);
              out['captain']=C.portrait(cap,600,1100,[[.85,1.1,4.1],[0,.98,0]]);out['helm']=C.portrait(cap,400,400,[[.3,1.78,1.0],[0,1.72,0]]);
              out['ravensail']=P.ravenSailTex.image.toDataURL('image/png');out['frostwake']=P.frostWakeTex.image.toDataURL('image/png');return JSON.stringify(out);})()"""
            th=json.loads(E(js))
            for k,v in th.items(): open(os.path.join(OUT,'pass_'+k+'.png'),'wb').write(base64.b64decode(v.split(',')[1]))
            print('pass thumbs ok',flush=True)
        if any(x in SHOTS for x in ('p_ship','p_ship2')):
            # your brig wearing raven sails, the dragon figurehead and the raven pet
            E("""(()=>{const P=passKit(),inner=pship.children[0],sg=Object.entries(G).filter(([k])=>/sail|jib|lateen/i.test(k)&&!/yard/i.test(k)).map(e=>e[1]);let n=0;pship.traverse(m=>{if(m.isMesh&&sg.includes(m.geometry)&&m.material.map){m.material=m.material.clone();m.material.map=P.ravenSailTex;m.material.needsUpdate=true;n++;}});
              const b=new THREE.Box3().setFromObject(inner);const bow=inner.worldToLocal(b.max.clone());let maxX=-9;inner.traverse(m=>{if(m.isMesh){const bb=new THREE.Box3().setFromObject(m),p=inner.worldToLocal(bb.max.clone());}});
              const d=longKit().dragon(.34);d.position.set(LB+.15,edge(LB).yt+.05,0);inner.add(d);const rv=P.raven();rv.scale.setScalar(1.6);rv.position.set(-LS+.75,edge(-LS+.75).yt+.1,0);rv.rotation.y=Math.PI;inner.add(rv);window.__sailN=n;})();0""")
        views['p_ship']="(()=>{const p=new THREE.Vector3();pship.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(pship.getWorldQuaternion(new THREE.Quaternion()));const sd=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[p.x+sd.x*9+f.x*5,p.y+4,p.z+sd.z*9+f.z*5],[p.x+f.x*.5,p.y+2.2,p.z+f.z*.5]];window.__keep=[P.x,P.z];})()"
        views['p_ship2']="(()=>{const p=new THREE.Vector3();pship.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(pship.getWorldQuaternion(new THREE.Quaternion()));const sd=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[p.x+f.x*6+sd.x*3,p.y+2.2,p.z+f.z*6+sd.z*3],[p.x+f.x*2,p.y+1.6,p.z+f.z*2]];window.__keep=[P.x,P.z];})()"
        # Fleet Wars: two fleets fighting over a sea fort on open water
        if any(x[:2]=='f_' for x in SHOTS):
            E("""(()=>{let best=null;for(let a=0;a<TAU;a+=.15)for(let r=90;r<=300;r+=10){const x=D4.x+Math.cos(a)*r,z=D4.z+Math.sin(a)*r;let d=1e9;islands.forEach(I=>{d=Math.min(d,Math.hypot(I.x-x,I.z-z)-I.r);});
                [[60,-70],[-90,-40],[30,110],[-40,-150]].forEach(([bx,bz])=>{d=Math.min(d,Math.hypot(D4.x+bx-x,D4.z+bz-z)-30);});if(d>100&&(!best||r<best.r))best={x,z,r};}
              const K=fleetKit(),C=new THREE.Vector3(best.x,0,best.z);D4.FC=C;const RED={col:'#a3271c',sail:'#ece2cb',em:'skull'},BLUE={col:'#22345a',sail:'#2c3d5a',em:'anchor',stripe:'#ece8dc'};
              const fort=K.fort({col:RED.col,em:RED.em,ecol:'#ece8dc'});fort.position.copy(C);scene.add(fort);const ring=K.ring(RED.col,.62);ring.position.copy(C);scene.add(ring);
              const fx=new THREE.Group();fx.position.copy(C);scene.add(fx);D4.FS={};
              const put=(kind,F,x,z,tx,tz,name,key)=>{const sh=K.ship(kind,F);sh.position.set(C.x+x,0,C.z+z);sh.rotation.y=Math.atan2(-(tz-z),tx-x);scene.add(sh);const sc=(shipById(kind).scale||1);const t=K.tag(name,F.col);t.position.set(C.x+x,6.5*sc+2,C.z+z);scene.add(t);D4.FS[key]=sh;return sh;};
              put('frigate',RED,-20,28,10,0,'[WLF] Gary','r1');put('brig',RED,14,31,30,0,'[WLF] Marco','r2');put('galleon',RED,-34,6,-10,-30,'[WLF] Leanne','r3');put('schooner',RED,32,14,40,-10,'[WLF] Jake','r4');put('corvette',RED,-6,36,-30,30,'[WLF] Rita','r5');
              put('manowar',BLUE,6,-38,-10,0,'[IRT] Sven','b1');put('corvette',BLUE,-24,-32,-20,0,'[IRT] Ana','b2');put('frigate',BLUE,36,-18,15,10,'[IRT] Kofi','b3');put('galleon',BLUE,-38,-14,-30,0,'[IRT] Mia','b5');const b4=put('brig',BLUE,4,42,10,50,'[IRT] Liam','b4');K.sinking(fx,new THREE.Object3D());
              b4.rotation.z=.35;b4.position.y=-.9;K.smoke(fx,4,2.5,42,1.6,false);
              K.smoke(fx,-19,1.6,25.5,1,true);K.smoke(fx,-23,1.6,-29.5,1,true);K.smoke(fx,5,2.2,-35,1.2,true);K.smoke(fx,33,1.6,-15.5,.9,true);K.smoke(fx,-32,2,4,1.2,true);K.smoke(fx,-12,3,-10,1.3,true);K.smoke(fx,12,3,10,1.3,true);
              K.ball(fx,new THREE.Vector3(-19,2,25),new THREE.Vector3(-23,2,-30),.4);K.ball(fx,new THREE.Vector3(5,2.5,-35),new THREE.Vector3(14,2,30),.55);K.ball(fx,new THREE.Vector3(33,2,-15),new THREE.Vector3(32,2,14),.5);
              K.ball(fx,new THREE.Vector3(-9,6,-9),new THREE.Vector3(-23,2,-31),.6);K.smoke(fx,-9.5,6.8,-9.5,.9,true);})();0""")
        views['f_game']="(()=>{const C=D4.FC;const x=C.x+1,z=C.z+6;window.__cv=[[x,60,z+56],[x,0,z-3]];window.__keep=null;})()"
        views['f_battle']="(()=>{const C=D4.FC;window.__cv=[[C.x-52,11,C.z+62],[C.x+2,4,C.z]];window.__keep=null;})()"
        views['f_fort']="(()=>{const C=D4.FC;window.__cv=[[C.x+30,17,C.z+40],[C.x-2,4,C.z]];window.__keep=null;})()"
        # create your captain: six example captains, portraits for the creator screen, and one at the wheel of your ship
        CAPS = [dict(skin=2,hair='long',hairCol=1,beard='full',hat='tricorn',coat='long',coatCol=0,extras=['cutlass']),
                dict(skin=4,body='f',hair='braids',hairCol=0,beard='none',hat='cavalier',coat='long',coatCol=1,extras=['parrot','earring','cutlass']),
                dict(old=True,skin=1,hair='bald',hairCol=5,beard='braided',hat='bicorne',coat='long',coatCol=3,trim='silver',extras=['hook','pegleg','eyepatch']),
                dict(skin=1,hair='curly',hairCol=7,beard='stubble',hat='bandana',coat='waistcoat',coatCol=2,extras=['pistol','earring'],bandCol='#1f3a5f'),
                dict(skin=1,body='f',hair='bun',hairCol=4,beard='none',hat='bicorne',coat='short',coatCol=4,extras=['cutlass','pistol']),
                dict(skin=5,hair='short',hairCol=0,beard='goatee',hat='tricorn',coat='long',coatCol=2,extras=['parrot','cutlass'],parrotCol='#d8402a'),
                # female base captain for the creator screen (Gary 16 Dec: choose male or female), with each hat
                dict(skin=3,body='f',hair='long',hairCol=0,beard='none',hat='tricorn',coat='long',coatCol=0,extras=['cutlass','earring']),
                dict(skin=3,body='f',hair='long',hairCol=0,beard='none',hat='bicorne',coat='long',coatCol=0,extras=['cutlass','earring']),
                dict(skin=3,body='f',hair='long',hairCol=0,beard='none',hat='cavalier',coat='long',coatCol=0,extras=['cutlass','earring']),
                dict(skin=3,body='f',hair='long',hairCol=0,beard='none',hat='bandana',coat='long',coatCol=0,extras=['cutlass','earring'],bandCol='#1f3a5f')]
        if any(x[:2]=='k_' for x in SHOTS):
            E("window.__CAPS="+json.dumps(CAPS)+";0")
        if 'k_portraits' in SHOTS:
            for i in range(len(CAPS)):
                d=E("(()=>{const K=captainKit(),c=K.make(window.__CAPS[%d]);return K.portrait(c,600,1100,[[.85,1.1,4.1],[0,.98,0]]);})()"%i)
                open(os.path.join(OUT,'cap_%d.png'%i),'wb').write(base64.b64decode(d.split(',')[1]))
                d=E("(()=>{const K=captainKit(),c=K.make(window.__CAPS[%d]);return K.portrait(c,600,600,[[.32,1.76,1.05],[0,1.72,0]]);})()"%i)
                open(os.path.join(OUT,'face_%d.png'%i),'wb').write(base64.b64decode(d.split(',')[1]))
            print('portraits ok',flush=True)
        if any(x in SHOTS for x in ('k_deck','k_game')):
            # the captain and a ship's wheel on the quarterdeck of your own ship
            E("""(()=>{const K=captainKit(),inner=pship.children[0];let top=1,cx=-1.95;inner.children.forEach(m=>{if(m.geometry===G.castle){const b=new THREE.Box3().setFromObject(m);inner.worldToLocal(b.max);top=Math.max(top,0);D4.cTop=m.position.y+m.scale.y*(m.geometry.parameters?m.geometry.parameters.height/2:.3);cx=m.position.x;}});
              const y=(D4.cTop||1.2);const w=K.wheel();w.scale.setScalar(.55);w.position.set(cx+.55,y,0);w.rotation.y=-Math.PI/2;inner.add(w);const c=K.make(window.__CAPS[0]);c.scale.setScalar(.55);c.position.set(cx+.05,y,0);c.rotation.y=Math.PI/2;inner.add(c);D4.cap=c;})();0""")
        views['k_deck']="(()=>{D4.cap.updateMatrixWorld(true);const p=new THREE.Vector3();D4.cap.getWorldPosition(p);const q=new THREE.Vector3(1.2,0,0).applyQuaternion(D4.cap.getWorldQuaternion(new THREE.Quaternion()));window.__cv=[[p.x+q.x*3.2+1.4,p.y+1.5,p.z+q.z*3.2+1.4],[p.x,p.y+.6,p.z]];window.__keep=[P.x,P.z];})()"
        views['k_game']="(()=>{const x=P.x,z=P.z;window.__cv=[[x,47,z+44],[x,0,z-3]];window.__keep=[x,z];})()"
        import base64
        placed = False
        if 'c_thumbs' in SHOTS:
            th=json.loads(E("JSON.stringify(D4.TH)"))
            for k,v in th.items(): open(os.path.join(OUT,'thumb_'+k+'.png'),'wb').write(base64.b64decode(v.split(',')[1]))
            print('thumbs ok',flush=True)
        for s in SHOTS:
            if s in ('c_thumbs','k_portraits','p_thumbs'): continue
            if s in UNDER:
                if PORTRAIT and not getattr(main,'sized',False): E("sunkenKit().size(1080,2160);0"); main.sized=True
                E("(()=>{const v="+UNDER[s]+";if(v[3])D4.ub.position.set(...v[3]);else D4.ub.position.set(-20,31,80);})();0")
                d=E("sunkenKit().shoot(..."+UNDER[s]+".slice(0,2),"+UNDER[s]+"[2])")
                open(os.path.join(OUT,s+'.png'),'wb').write(base64.b64decode(d.split(',')[1]))
                # where the treasure chests land on screen (for placing the on-screen markers)
                print(s,'ok',errs[-2:],E("JSON.stringify(sunkenKit().chests.map(c=>{const v=new THREE.Vector3();c.getWorldPosition(v);v.y+=1;v.project(sunkenKit().U.cam);return [Math.round((v.x+1)*200),Math.round((1-v.y)*400),+v.z.toFixed(2)];}))"),flush=True); continue
            if s in ('queen','queenface','young','serpent','serpenthead') and not placed:
                placed = True
                E("(()=>{const M=(window.__BEAST?beastKit():monKit()),q=M.queen();q.scale.setScalar(2.2);q.position.set(D4.x+10,0,D4.z+140);q.rotation.y=Math.PI*.8;scene.add(q);D4.q=q;"
                  "[[-22,118,.4],[30,122,2.2],[6,108,1.2]].forEach(([x,z,r],i)=>{const y=M.young(i);y.position.set(D4.x+x,0,D4.z+z);y.rotation.y=r;scene.add(y);});"
                  "const sv=M.serpent();sv.scale.setScalar(.65);sv.position.set(D4.x+40,0,D4.z-150);sv.rotation.y=Math.PI*.15;scene.add(sv);D4.sv=sv;"
                  "D4.place('snekkja',-4,96,Math.PI*.35,.5);D4.place('drakkar',60,-128,Math.PI*1.1,.45);})();0")
            E("window.__keep=null;[D4.k,D4.s,D4.d].forEach(o=>o.visible=true);0")
            E(views[s] + ";0")
            # bring the (hidden) player ship next to the shot: the game draws the sea around it
            E("(()=>{const t=window.__cv[1],k=window.__keep;P.x=k?k[0]:t[0]+45;P.z=k?k[1]:t[2]+45;P.v=0;if(typeof pship!=='undefined'&&pship){pship.visible=!!k;(pship.userData.ground||[]).forEach(o=>o.visible=!!k);}})();0"); A.wait_for_timeout(3000)
            A.screenshot(path=os.path.join(OUT, f'{s}.png'))
            print(s, 'ok', errs[-2:], flush=True)
        b.close()
main()
