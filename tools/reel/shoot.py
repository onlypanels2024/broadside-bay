# python3 shoot.py SCENE [every]  -> frames in /tmp/reel/SCENE/%04d.jpg  (every>1 = quick look)
from common import *
S=sys.argv[1];EV=int(sys.argv[2]) if len(sys.argv)>2 else 1;O=f'/tmp/reel/{S}'+('' if EV==1 else '_look');os.makedirs(O,exist_ok=True)
SOLO="#online{visibility:hidden!important}"
keys=lambda p,*k:E(p,"for(const k in keys)keys[k]=false;"+''.join(f"keys.{x}=true;" for x in k))
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS);c=b.new_context(viewport={'width':720,'height':1008},device_scale_factor=1.5);c.add_init_script(CLOCK);c.add_init_script("try{localStorage.setItem('bb-gfx','2');localStorage.setItem('bb-snd','0')}catch(e){}")
  er=[];c.on('page',lambda q:q.on('pageerror',lambda e:er.append(str(e))));p=c.new_page();cast=[(p,'')]
  c.route('**/fakefirebase.js',lambda r:r.fulfill(content_type='text/javascript',body=open('tests/browser/fakefirebase.js').read().replace("displayName:'Gary Falzon'","displayName:who==='phone'?'Jack':'Anne'")))
  if S=='pad':p.add_init_script("""window.__pad={id:'DualSense Wireless Controller (Vendor: 054c)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};window.__padOn=false;navigator.getGamepads=()=>window.__padOn?[window.__pad]:[];""")
  if S=='kraken':
    join(p,'web-test.html','gary');p.add_style_tag(content=SOLO);sky(p,"w.day>.8&&w.kind==='clear'&&w.cloud<.1",True);p.wait_for_timeout(5000)
    E(p,"P.x=kraken.x-1;P.z=kraken.z+19;P.a=-.1;P.v=1.5;P.inv=99;aim='side';updAim()");n=120
  elif S=='cross':
    c2=c;q=c.new_page();p.set_viewport_size({'width':1000,'height':640});p.set_default_timeout(120000);q.set_default_timeout(200000);q.set_viewport_size({'width':390,'height':760})
    p.set_default_navigation_timeout(200000);join(q,'app-test.html','phone','galleon');q.evaluate('__film(true)');join(p,'web-test.html','pc');q.evaluate('__film(false)');cast=[(p,'pc'),(q,'ph')]
    [g.add_style_tag(content=SOLO) for g in (p,q)]
    E(q,"$('hint').textContent='Drag here to steer';setPaintSlot('s',9);setPaintSlot('h',8);econRequest({k:'look',lk:paint.lk,dw:''});saveCareer()");p.wait_for_timeout(9000)
    print('phone look',E(q,'paint.lk'),'seen on PC',E(p,'JSON.stringify([...NET.peers.values()].map(r=>[r.pr.n,r.pr.lk,r.pr.xp]))'),flush=True)
    if len(sys.argv)>3:p.screenshot(path='/tmp/reel/t.jpg',type='jpeg');sys.exit()
    sky(p);sh=E(p,"window.__wxShift");E(q,f"window.__wxShift={sh};WX.envT=0")
    E(p,"P.x=60;P.z=45;P.a=0;P.v=6;P.inv=99;aim='side';updAim()");E(q,"P.x=63;P.z=59;P.a=0;P.v=6;P.inv=99;aim='side';updAim()");n=135
  elif S=='pad':
    join(p,'web-test.html','gary','frigate');p.add_style_tag(content=SOLO);sky(p,"w.dusk>.75&&w.cloud<.05");p.wait_for_timeout(1500);n=120
    E(p,"P.x=60;P.z=52;P.a=-1.9;P.v=11;P.inv=99;aim='front';updAim();for(const [k,x,z,a] of [['sloop',57,36,.1],['galleon',69,24,2.6],['sloop',80,36,3]]){spawnShip(k,x,z);const e=enemies[enemies.length-1];e.a=a;}");p.evaluate("window.__padOn=true")
  else:
    join(p,'web-test.html','gary');p.add_style_tag(content=SOLO);sky(p);p.wait_for_timeout(1500);n=165
    E(p,"P.x=60;P.z=46;P.a=-Math.PI/2;P.v=7;P.inv=99;aim='side';updAim();for(const [k,x,z,a] of [['galleon',73,36,-1.6],['sloop',47,38,-1.5],['galleon',49,22,-1.2],['sloop',72,20,-1.9]]){spawnShip(k,x,z);const e=enemies[enemies.length-1];e.a=a;e.mode='attack';e.v=5;}")
  for g,_ in cast:g.evaluate('__film(true)')
  for i in range(45):
    for g,_ in cast:g.evaluate('__step(33.334)')                          # let the camera settle
  t0=time.time();log=[]
  for i in range(n):
    t=i/30
    if S=='battle':
      keys(p,'KeyW',*(['KeyA'] if 2.6<t<3.4 else []));E(p,f"firing={'true' if (.15<t<.45 or 1.3<t<1.6 or 2.5<t<2.8 or 3.7<t<4.9) else 'false'};P.inv=9")
    elif S=='kraken':keys(p);E(p,f"firing={'true' if t>.25 else 'false'};P.inv=9;P.z=Math.max(P.z,kraken.z+17)")
    elif S=='cross':
      E(p,f"P.inv=9;firing={'true' if .4<t<.7 or 2.4<t<2.7 else 'false'}");E(q,f"P.inv=9;firing={'true' if 1.4<t<1.7 or 3.3<t<3.6 else 'false'}")
      for g,_ in cast:keys(g,'KeyW')
    else:
      import math
      a=-1.57+.95*math.sin(t*1.75-.5);x,y=math.cos(a),math.sin(a);f=int(t*2.2)%2==0 and t>.3
      p.evaluate(f"__pad.axes[0]={x};__pad.axes[1]={y};__pad.buttons[7].pressed={'true' if f else 'false'};__pad.buttons[7].value={1 if f else 0}");E(p,"P.inv=9");log.append([x,y,f])
    for g,k in cast:
      g.evaluate('__step(33.334)')
      if i%EV==0:g.screenshot(path=f'{O}/{k}{i:04d}.jpg',type='jpeg',quality=93)
    if i==9:print('s/frame',round((time.time()-t0)/10,2),flush=True)
  if log:json.dump(log,open(f'{O}/pad.json','w'))
  print(S,n,round(time.time()-t0),'s; errors',er[:3], E(p,"HQ.on+' '+enemies.length"));b.close()
