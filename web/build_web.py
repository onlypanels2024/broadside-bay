# Builds the browser version: www/ (exactly what the Android app uses) + controller support + web page details -> docs/play/
# The Android app's own files are not touched. Run from the repo root after build_app.py:  python3 web/build_web.py
import os,shutil,json
from PIL import Image
PLAY='https://play.google.com/store/apps/details?id=com.broadsidebay.game';URL='https://broadsidebay.web.app/play/'
s=open('www/index.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
# controller
rep("/* ================= loop ================= */\n",open('web/gamepad.js').read()+"/* ================= loop ================= */\n")
rep("  if(state!=='paused')update(dt);render(dt);}\nrequest","  gpTick(dt);if(state!=='paused')update(dt);render(dt);}\nrequest")
rep("$('objective').textContent=ONPC&&TUT_PC[n]||T.t;","$('objective').textContent=GP.on&&gpSay(TUT_GP[n])||ONPC&&TUT_PC[n]||T.t;")
rep("  if(joy){stick.hidden=false;","  if(joy&&joy.id!=='gp'){stick.hidden=false;")
# the shop (Season Pass only: there are no ads to remove here)
SHOP='live'
rep("(!!capPlug('NativePurchases')||!!window.__fakeShop)","(!!capPlug('NativePurchases')||webShop()||!!window.__fakeShop)")
rep("const NP=capPlug('NativePurchases');if(!NP){say('The shop is only in the Android app.');return;}","const NP=capPlug('NativePurchases');if(!NP&&webShop()&&id==='pass')return webBuy(id,say);if(!NP){say('The shop is only in the Android app.');return;}")
rep("  {const life=owns(sv,'lifetime');const d=box('','No ads'","  if(!webShop()){const life=owns(sv,'lifetime');const d=box('','No ads'")
rep("so your purchase follows you to any phone.'","so your purchase follows you to any phone or computer.'")
rep("/* ================= game controller (PS4",open('web/shop.js').read().replace('@SHOP@',SHOP)+"/* ================= game controller (PS4")
i=s.rindex('</style>',0,s.index('<canvas id="c"'));s=s[:i]+open('web/gamepad.css').read()+'.getapp{display:inline-block}\n.fsbtn{position:absolute;right:calc(20px + env(safe-area-inset-right,0px));top:calc(18px + env(safe-area-inset-top,0px));z-index:2;display:flex;align-items:center;gap:9px;padding:10px 16px;border:1px solid var(--line);border-radius:12px;background:var(--glass);color:var(--brass-hi);font:700 14px var(--body);letter-spacing:.04em;cursor:pointer}.fsbtn[hidden]{display:none}.fsbtn:focus-visible{outline:2px solid var(--parch);outline-offset:3px}@media(max-width:520px){.fsbtn span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}\n.getqr{display:none;position:absolute;left:24px;bottom:24px;align-items:center;gap:12px;padding:10px 16px 10px 10px;border:1px solid var(--line);border-radius:14px;background:var(--glass);color:var(--text);text-decoration:none;font-size:14px;text-align:left}.getqr img{border-radius:6px;display:block}.getqr b{display:block;color:var(--brass-hi)}@media(min-width:1000px) and (min-height:600px) and (hover:hover) and (pointer:fine){.getqr{display:flex}}\n'+s[i:]
# the shop's answer stays in view at the bottom of the panel (it used to sit below the screen)
i=s.rindex('</style>',0,s.index('<canvas id="c"'));s=s[:i]+'#storemsg:not(:empty){position:sticky;bottom:14px;z-index:3;margin:12px auto;padding:12px 16px;border:1px solid var(--brass);border-radius:12px;background:#0b2532;color:var(--parch);font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.6)}\n'+s[i:]
# full screen
rep("/* ================= loop ================= */\n",open('web/fullscreen.js').read()+"/* ================= loop ================= */\n")
rep('        <button class="setrow" id="gfxtog">','        <button class="setrow" id="fstog" hidden>Full screen <span id="fsv">Off</span></button>\n        <button class="setrow" id="gfxtog">')
s=s.replace('<div class="overlay" id="start">','<div class="overlay" id="start">\n  <button class="fsbtn" id="fsbtn" hidden><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4"/></svg><span id="fsbtnl">Full screen</span></button>',1)
# web page details
D='Pirate ship battles in your browser. Sail a shared open sea, sink rival pirates and battle the kraken. Free to play, with a keyboard, touch or a game controller.'
rep('<title>Broadside Bay</title>','<title>Play Broadside Bay: Pirate Battles</title>\n<meta name="description" content="%s">\n<link rel="canonical" href="%s">\n<meta property="og:title" content="Play Broadside Bay in your browser">\n<meta property="og:description" content="%s">\n<meta property="og:image" content="https://broadsidebay.web.app/img/share.jpg">\n<meta property="og:url" content="%s">\n<meta property="og:type" content="website">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n<link rel="manifest" href="manifest.webmanifest">'%(D,URL,D,URL))
rep('on any phone.','on any phone or computer.')
i=s.index('id="noadsnote" hidden></div>')+len('id="noadsnote" hidden></div>')
s=s[:i]+'\n      <a class="linkbtn getapp" id="getapp" href="%s" target="_blank" rel="noopener">Also on Android: get it on Google Play</a>'%PLAY+s[i:]
# computers and TVs: a QR code for the phone version, bottom left of the title screen
s=s.replace('<div class="overlay" id="start">','<div class="overlay" id="start">\n  <a class="getqr" href="%s" target="_blank" rel="noopener" tabindex="-1"><img src="qr-google-play.svg" width="112" height="112" alt="QR code that opens Broadside Bay on Google Play"><span><b>On your phone or tablet</b>Scan to get it on Google Play</span></a>'%PLAY,1)
O='docs/play';shutil.rmtree(O,ignore_errors=True);shutil.copytree('www',O)
open(O+'/index.html','w').write(s)
ic=Image.open('android-app/assets/icon-only.png').convert('RGB')
for n in (192,512):ic.resize((n,n),Image.LANCZOS).save(f'{O}/icon-{n}.png')
shutil.copy('docs/img/qr-google-play.svg',O)
json.dump({'name':'Broadside Bay','short_name':'Broadside Bay','description':D,'start_url':'/play/','scope':'/play/','display':'fullscreen','background_color':'#071a24','theme_color':'#071a24',
 'icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in (192,512)]},open(O+'/manifest.webmanifest','w'),indent=1)
print('built',O,len(s))
