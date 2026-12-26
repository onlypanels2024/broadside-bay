# Cross-platform: one captain in the Android app's build (phone screen, touch), one in the browser version (PC), same sea.
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8766/tests/browser/'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':1280,'height':720})
  PC=c.new_page();PH=c.new_page();PH.set_viewport_size({'width':400,'height':800});errs=[]
  for p in(PC,PH):p.on('pageerror',lambda e:errs.append(str(e)))
  PC.goto(B+'web-test.html?who=pc&referee=1');PC.wait_for_timeout(1500);PH.goto(B+'app-test.html?who=phone');PH.wait_for_timeout(2000)
  print('PC page is the browser version:',PC.locator('#getapp').count()==1,'| phone page is the app build:',PH.locator('#getapp').count()==0)
  for p,n in((PC,'PcCaptain'),(PH,'PhoneCaptain')):p.click('#goOpen');p.wait_for_timeout(500);p.fill('#guestname',n);p.click('#joinguest')
  for p in(PC,PH):p.wait_for_function("__t.state==='play'",timeout=90000);p.evaluate('__t.noAI()')
  PC.evaluate("__t.P.x=60;__t.P.z=40;__t.P.a=-Math.PI/2;__t.P.v=0");PH.evaluate("__t.P.x=60;__t.P.z=24;__t.P.a=Math.PI;__t.P.v=0");PC.wait_for_timeout(3500)
  see=lambda p:p.evaluate("[...__t.NET.peers.values()].filter(r=>r.ship).map(r=>r.pr.n)")
  a,d=see(PC),see(PH);print('PC sees',a,'| phone sees',d,'|',PC.inner_text('#onlinetxt'));assert 'PhoneCaptain' in a and 'PcCaptain' in d
  PC.screenshot(path='tests/browser/cross_pc.png');PH.screenshot(path='tests/browser/cross_phone.png')
  def fight(s,t,name):
    h=t.evaluate('__t.P.hp')
    for _ in range(6):
      s.evaluate("__t.P.v=0;__t.P.cool=0");t.evaluate("__t.P.v=0;__t.P.inv=0");s.evaluate('__t.shoot()');s.wait_for_timeout(1300)
      if t.evaluate('__t.P.hp')<h:break
    n=t.evaluate('__t.P.hp');print(name,h,'->',n);assert n<h
  fight(PC,PH,'PC hits phone:');PC.evaluate("__t.P.z=40;__t.P.a=0");PH.evaluate("__t.P.z=24;__t.P.a=Math.PI/2");PH.wait_for_timeout(1500);fight(PH,PC,'phone hits PC:')
  print('errors',errs);assert not errs;print('ALL PASS');b.close()
