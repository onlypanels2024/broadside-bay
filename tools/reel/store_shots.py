# python3 store_shots.py SCENE -> /tmp/store/SCENE_###.jpg : real gameplay stills for the Google Play pictures (phone screen, 360 px wide at 3x)
from common import *
S=sys.argv[1];O='/tmp/store';os.makedirs(O,exist_ok=True)
SHIP={'wheke':'drua','canoes':'doublecanoe','serpent':'outrigger','bird':'drua','clam':'doublecanoe','battle':'drua'}[S]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=ARGS);c=b.new_context(viewport={'width':432,'height':630},device_scale_factor=2.5,has_touch=True,is_mobile=True);c.add_init_script(CLOCK);c.add_init_script("try{localStorage.setItem('bb-gfx','2');localStorage.setItem('bb-snd','0')}catch(e){}")
  p=c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)));join(p,'app-test.html','gary',SHIP);p.add_style_tag(content='#online{visibility:hidden!important}')
  if S in('serpent','bird','clam'):
    wx='w.day>.8' if S!='bird' else 'w.day>.5'
    t=E(p,"(()=>{for(let s=Math.floor(Date.UTC(2027,0,5)/SEAM.slot),k=0;k<5600;k++,s++){if(seamKind(s)!=='"+S+"')continue;const w=weatherAt(s*SEAM.slot+45000);if("+wx+('' if S=='bird' else "&&w.kind==='clear'")+")return s*SEAM.slot+30000;}return -1;})()")
    assert t>0;E(p,f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;WX.envT=0;P.inv=1e9")
    p.wait_for_function("__t.ev('seam.on&&!!seam.g')",timeout=90000);d={'serpent':12,'bird':9,'clam':13}[S]
    E(p,f"P.x=seam.x+(seam.kind==='serpent'?10*Math.sign(Math.cos(seam.a)):2);P.z=seam.z+{d};P.a=0;P.v=1;aim='side';updAim();seam.rot=ROT".replace('ROT',os.environ.get('ROT','1.57')))
  elif S=='wheke':
    sky(p,"w.day>.8&&w.kind==='clear'&&w.cloud<.1",True);p.wait_for_timeout(5000);E(p,"P.x=kraken.x-1;P.z=kraken.z+17;P.a=-.2;P.v=1;P.inv=1e9;aim='front';updAim()")
  else:
    sky(p,"w.day>.95&&w.kind==='clear'&&w.cloud<.05" if S=='battle' else "w.dusk>.6&&w.cloud<.05");p.wait_for_timeout(1500)
    E(p,"P.x=52;P.z=46;P.a=-.35;P.v=6;P.inv=1e9;aim='side';updAim()")
    if S=='battle':E(p,"for(const [k,x,z,a] of [['galleon',60,35,-.3],['sloop',58,57,-.4],['sloop',70,45,2.9]]){spawnShip(k,x,z);const e=enemies[enemies.length-1];e.a=a;}")
    else:E(p,"window.__mates=[['outrigger',57,37],['drua',49,57]].map(([id,x,z])=>{const g=makeShip(lookFor(id,{guns:true}));g.scale.setScalar(SHIPS.find(s=>s.id===id).scale);scene.add(g);return {g,x,z};})")
  p.evaluate('__film(true)')
  for i in range(110):
    if S in('serpent','bird','clam'):E(p,"P.inv=1e9;firing="+('true' if i%40>8 else 'false')+";P.v=Math.min(P.v,2);P.a=-.25;")
    elif S=='wheke':E(p,"P.inv=1e9;firing=true;P.v=Math.min(P.v,1);P.a=-.2;P.z=kraken.z+15;P.x=kraken.x-1")
    elif S=='battle':E(p,"P.inv=1e9;firing=true;P.v=5")
    else:E(p,"P.v=6;for(const m of __mates){m.x+=6*Math.cos(-.35)/30;m.z+=6*Math.sin(-.35)/30;m.g.position.set(m.x,wh(m.x,m.z,clock),m.z);m.g.rotation.y=.35;}")
    p.evaluate('__step(33.334)')
    if i>=45 and i%8==5:p.screenshot(path=f'{O}/{S}_{i:03d}.jpg',type='jpeg',quality=95)
  print(S,er[:3],E(p,"seasonAt(krakenNow()).n"));b.close()
