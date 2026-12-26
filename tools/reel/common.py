import json,time,sys,os
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8766/tests/browser/'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist']
CLOCK=open(os.path.join(os.path.dirname(__file__),'clock.js')).read()
SAVE="{gold:4200,earned:90000,sunk:300,xp:90000,up:{hull:5,sails:3,reload:3,triple:1,broadside:1},ships:{brig:true,SHIP:true},ship:'SHIP',tut:1,daily:{d:Math.floor(Date.now()/86400000),st:1}}"
def E(p,c):return p.evaluate(f"__t.ev({json.dumps(c)})")
def join(p,page,who,ship='manowar',extra=''):
  p.goto(B+page+f'?who={who}&referee=1'+extra);p.wait_for_timeout(1500)
  p.evaluate(f"window.__fakeDb.ref('saves/google_{who}').set("+SAVE.replace('SHIP',ship)+")")
  p.click('#goOpen');p.wait_for_timeout(500);p.click('#joingoogle');p.wait_for_timeout(800);p.click('#joingo')
  p.wait_for_function("__t.state==='play'",timeout=120000);p.evaluate('__t.noAI()')
  p.add_style_tag(content='#banner,#tutbox,#qchip,#chatbtn,#objective,#hudnote,#fps{visibility:hidden!important}#menubtn::after{display:none!important}')
def sky(p,cond="w.day>.95&&w.kind==='clear'&&w.cloud<.05",kraken=False):
  k="&&((t)=>{const a=krakenNow()-(window.__wxShift||0)+t,s=a-Math.floor(a/KR.slot)*KR.slot;return s>20000&&s<100000})(k*5000)" if kraken else ''
  s=E(p,"(()=>{const t0=Date.now();for(let k=0;k<120000;k++){const w=weatherAt(t0+k*5000);if("+cond+k+")return k*5000;}return -1;})()")
  assert s>=0,'no such sky';E(p,f"window.__wxShift={s};WX.envT=0")
