import sys,json
from playwright.sync_api import sync_playwright
L=[('1_te_wheke',sys.argv[1],'Battle Te Wheke','The giant octopus rises from the deep'),('2_canoes',sys.argv[2],'Sail Pacific canoes','Buy one with gold and keep it for good'),('3_arrows',sys.argv[3],'Arrows vs cannons','Every canoe has its own weapon'),('4_reef_serpent',sys.argv[4],'Hunt the Reef Serpent','Every captain online can join the fight'),('5_storm_bird',sys.argv[5],'Brave the Storm Bird','It brings the storm with it')]
with sync_playwright() as pw:
  b=pw.chromium.launch();p=b.new_page(viewport={'width':1080,'height':1920})
  p.goto('http://127.0.0.1:8768/tools/reel/store_frame.html')
  for n,f,h,s in L:
    w=p.evaluate("async([f,h,s])=>{document.querySelector('h1').textContent=h;document.querySelector('p').textContent=s;const i=document.querySelector('img');i.src='/s/'+f+'.jpg';await i.decode();await document.fonts.ready;const r=document.createRange();r.selectNodeContents(document.querySelector('h1'));return r.getBoundingClientRect().width}",[f,h,s])
    p.screenshot(path=f'/home/claude/out/store/{n}.jpg',type='jpeg',quality=95);print(n,round(w))
  b.close()
