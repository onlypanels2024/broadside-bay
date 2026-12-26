from common import *
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS);c=b.new_context(viewport={'width':720,'height':1000},device_scale_factor=1.5);c.add_init_script(CLOCK);p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)))
  join(p,'web-test.html','gary');sky(p);print(E(p,"JSON.stringify({gfx:gfxQ,hq:HQ.on,ship:shipId,hp:P.hp,side:canSide(),x:P.x,z:P.z,isl:islands.slice(0,8).map(i=>[i.x|0,i.z|0,i.r.toFixed(1),!!i.port])})"))
  E(p,"P.x=60;P.z=40;P.a=-Math.PI/2;for(const [k,x,z] of [['sloop',46,26],['galleon',76,30],['sloop',72,48]])spawnShip(k,x,z)");print(E(p,"enemies.map(e=>e.kind+':'+e.x)+''"))
  p.evaluate('__film(true)')
  t=time.time()
  for i in range(60):p.evaluate('__step(33.34)')
  print('step',(time.time()-t)/60);t=time.time();p.screenshot(path='/tmp/p1.jpg',type='jpeg',quality=92);print('shot',time.time()-t)
  p.set_viewport_size({'width':1080,'height':640});p.evaluate('__step(33)');p.evaluate('__step(33)');p.screenshot(path='/tmp/p2.jpg',type='jpeg');print(er[:3]);b.close()
