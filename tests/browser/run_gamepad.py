# Plays the game with a pretend PS4 pad: menus, sailing, firing, cannons, dock, pause, unplugging, island cursor, back to touch.
import json,sys
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8766/tests/browser/app-test.html';D='tests/browser/'
X,O,SQ,TR,L1,R1,L2,R2,OPT,UP,DN,LF,RT=0,1,2,3,4,5,6,7,9,12,13,14,15
PAD="""window.__pad={connected:true,mapping:'standard',index:0,id:'fake',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0})),rum:[]};
window.__pad.vibrationActuator={playEffect:(k,o)=>{__pad.rum.push(o.duration);return Promise.resolve('complete')}};window.__plug=true;navigator.getGamepads=()=>window.__plug?[window.__pad]:[];"""
bad=[]
def ok(n,c,x=''):
  print(('PASS ' if c else 'FAIL ')+n,x,flush=True)
  if not c:bad.append(n)
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);A=b.new_page(viewport={'width':1280,'height':720});A.set_default_timeout(60000)
  errs=[];A.on('pageerror',lambda e:errs.append(str(e)));A.add_init_script(PAD)
  E=lambda c:A.evaluate(f"__t.ev({json.dumps(c)})")
  # wait for whole game frames, so slow test machines can't miss a press
  def fr(n=2):A.evaluate("n=>new Promise(r=>{const f0=__t.ev('last');let c=0,l=f0;const t=()=>{const q=__t.ev('last');if(q!==l){l=q;c++;}c>=n?r():setTimeout(t,5)};t()})",n)
  def down(i,v=True):A.evaluate("([i,v])=>{__pad.buttons[i]={pressed:v,value:v?1:0}}",[i,v]);fr()
  def tap(i):down(i);down(i,False)
  def stick(x,y,a=0):A.evaluate("([x,y,a])=>{__pad.axes[a]=x;__pad.axes[a+1]=y}",[x,y,a]);fr()
  foc=lambda:E("GP.el?(GP.el.id||GP.el.textContent.trim().slice(0,30)):null")
  def goto(id):
    for _ in range(40):
      if foc()==id:return True
      r=E(f"(()=>{{const a=GP.el.getBoundingClientRect(),b=$('{id}').getBoundingClientRect();return[b.left+b.width/2-a.left-a.width/2,b.top+b.height/2-a.top-a.height/2,a.height]}})()")
      prev=foc();tap((DN if r[1]>0 else UP) if abs(r[1])>12 else (RT if r[0]>0 else LF))
      if foc()==prev:tap(RT if r[0]>0 else LF)
    return False
  A.goto(U+'?who=gary');A.wait_for_timeout(1500);A.evaluate("localStorage.clear()");A.reload();A.wait_for_timeout(2500)
  ok('pad ignored until used',not E("GP.on"))
  tap(DN);ok('first press only wakes pad',E("GP.on") and foc()=='goTut',foc());A.screenshot(path=D+'gp_title.png')
  ok('can reach First voyage',goto('goTut'));tap(X);A.wait_for_function("__t.state==='play'");fr(5)
  ok('tutorial speaks pad','left stick' in A.inner_text('#objective'));ok('Cross did not fire on start',not E("firing"));A.screenshot(path=D+'gp_play.png')
  x0=E("[P.x,P.z]");a0=E("P.a");stick(0,1);fr(25);ok('stick steers and sails',abs(E("P.a")-a0)>.2 and E("P.v")>1,E("[P.a,P.v]"));stick(0,0);ok('stick released',E("joy===null"))
  E("P.x+=30");fr(4);ok('step 2','R2' in A.inner_text('#objective'))
  n=E("balls.length");down(R2);fr(3);ok('R2 fires',E("firing") and E("balls.length")>n);ok('rumble',A.evaluate("__pad.rum.length")>0);down(R2,False);ok('R2 released',not E("firing"))
  E("P.a=Math.atan2(story.tg.z-P.z,story.tg.x-P.x)");E("story.tg.hp=0");fr(4);tap(L1);ok('L1 swaps cannons',E("aim")=='side');fr(3)
  E("story.tg.hp=0");fr(3);E("story.step");
  for _ in range(20):
    if E("story.step")!=4:break
    E("const c=pickups.find(p=>p.k==='coin');if(c){P.x=c.x;P.z=c.z;}");fr(4)
  E("P.x=PORTS[0].x+18;P.z=PORTS[0].z;P.v=0");fr(12);ok('dock shows Square',E("GP.act&&GP.act.id")=='dock');A.screenshot(path=D+'gp_dock.png')
  tap(SQ);fr(3);ok('Square docks',E("state")=='shop',foc());tap(R1);ok('R1 next tab',E("$('tabYard').classList.contains('on')"));tap(L1);ok('L1 back',E("$('tabUp').classList.contains('on')"))
  g=E("gold");ok('reach sails',goto('buy-sails'));A.screenshot(path=D+'gp_shop.png');tap(X);ok('Cross buys',E("gold")<g);ok('focus kept after redraw',foc() is not None,foc())
  ok('reach leave',goto('next'));tap(X);fr(3);ok('story box',A.is_visible('#storyov'),foc());ok('reach storygo',goto('storygo'));tap(X);fr(4)
  # wave battle: pause, back, unplug
  ok('title again',E("state")=='title');ok('reach waves',goto('goWaves'));tap(X);A.wait_for_function("__t.state==='play'");fr(4)
  tap(OPT);fr();ok('Options opens menu',E("state")=='paused' and A.is_visible('#menuov'),foc());A.screenshot(path=D+'gp_menu.png');tap(O);ok('Circle resumes',E("state")=='play')
  tap(OPT);fr();tap(OPT);ok('Options closes menu',E("state")=='play')
  A.evaluate("__plug=false;dispatchEvent(new Event('gamepaddisconnected'))");fr();ok('unplug pauses',E("state")=='paused' and not E("GP.on"));A.evaluate("__plug=true");tap(X);ok('wake again',E("GP.on") and E("state")=='paused');tap(O);ok('resumed',E("state")=='play')
  # every panel: opens with something selected, Circle leaves it
  E("toMenu()");fr(3)
  for bt,ov in [('goDress','dressov')]:
    ok('reach '+bt,goto(bt));tap(X);fr(3);y=E("view.yaw");stick(1,0,2);fr(3);stick(0,0,2);ok(ov+' open, right stick turns ship',A.is_visible('#'+ov) and E("view.yaw")!=y,foc());A.screenshot(path=D+'gp_dress.png');tap(O);fr(3);ok(ov+' Circle back',not A.is_visible('#'+ov))
  seen=E("gpItems(gpBox()).map(e=>e.id)");print('title items',seen)
  un=E("""(()=>{const L=gpItems(gpBox()),got=new Set([L[0]]),q=[L[0]];while(q.length){const e=q.pop();for(const d of 'lrud'){gpFocus(e);gpMove(gpBox(),d);if(!got.has(GP.el)){got.add(GP.el);q.push(GP.el)}}}return L.filter(e=>!got.has(e)).map(e=>e.id||e.textContent.slice(0,20))})()""");ok('title: all buttons reachable',un==[],un)
  # Season 4: build on the island with the stick cursor, then a dive
  A.goto(U+'?who=gary&referee=1');A.wait_for_timeout(1500);A.evaluate("localStorage.clear()")
  A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:200000,earned:0,sunk:0,xp:9500,own:[],daily:{d:Math.floor(Date.now()/86400000),st:1}})")
  A.click('#goOpen');A.wait_for_timeout(600);tap(DN);ok('join panel',goto('joingoogle'),foc());tap(X);A.wait_for_timeout(800);ok('join go',goto('joingo'));tap(X)
  A.wait_for_function("__t.state==='play'",timeout=90000);A.evaluate('__t.noAI()');E("$('dailyov').hidden=true;window.__winter=false;window.__xmas=false;0")
  E("P.x=PORTS[0].x+21;P.z=PORTS[0].z;P.v=0;0");A.wait_for_timeout(1500);tap(OPT);A.wait_for_timeout(400);ok('menu to island',goto('menuisl'),foc());tap(X);A.wait_for_timeout(2500);ok('buy island',goto('islbuy'));tap(X);A.wait_for_timeout(2500)
  for _ in range(4):
    if E("state==='play'&&!gpBox()"):break
    tap(O);A.wait_for_timeout(300)
  ok('Circle all the way back to sea',E("state==='play'&&!gpBox()"),foc())
  E("const p=islPos();P.x=p.x+p.r*1.2+12;P.z=p.z;P.v=0;0");A.wait_for_timeout(2500);fr(6);ok('Square builds',E("GP.act&&GP.act.id")=='islbtn',E("GP.act&&GP.act.id"));tap(SQ);A.wait_for_timeout(1500)
  ok('island panel',E("ISLV.mode"),foc());tap(DN);tap(X);A.wait_for_timeout(600)
  if not E("!!ISLV.place"):print('focused',foc());goto(E("[...document.querySelectorAll('.islit')].find(e=>!e.disabled).id"));tap(X);fr(3)
  ok('piece picked',E("!!ISLV.place"),E("ISLV.place&&ISLV.place.n"));p0=E("[ISLV.place.x,ISLV.place.z]");stick(-.6,-.5);fr(6);stick(0,0);ok('stick moves the piece',E("[ISLV.place.x,ISLV.place.z]")!=p0,E("[ISLV.place.x,ISLV.place.z]"))
  r0=E("ISLV.place.r");tap(R1);ok('R1 turns it',E("ISLV.place.r")!=r0);A.screenshot(path=D+'gp_island.png');n=E("islPos().I.it.length");tap(X);A.wait_for_timeout(2500);ok('Cross builds it',E("islPos().I.it.length")==n+1);tap(O);fr();ok('Circle leaves island',not E("ISLV.mode") and E("state")=='play')
  E("diveStart(5);0");A.wait_for_timeout(1500);bx=E("[DV.bx,DV.by]");stick(.9,.4);fr(12);stick(0,0);ok('stick steers bell',E("[DV.bx,DV.by]")!=bx,E("[DV.bx,DV.by]"));A.screenshot(path=D+'gp_dive.png')
  tap(TR);fr(3);ok('Triangle rises',A.is_visible('#dend'),foc());tap(X);fr(2);ok('back on ship',not E("DV.on"))
  A.mouse.click(640,5);fr();ok('touch/mouse hands back',not E("GP.on") and not E("document.querySelector('.gpf')"))
  ok('no errors',errs==[],errs);b.close()
print('FAILED:',bad) if bad else print('ALL PASS');sys.exit(bool(bad))
