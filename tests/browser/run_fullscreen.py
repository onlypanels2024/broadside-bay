# Browser version: full screen from the title button, the menu line and the F key; the button hides where it isn't possible (iPhone).
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8767/play/'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);A=b.new_page(viewport={'width':1440,'height':810});errs=[];A.on('pageerror',lambda e:errs.append(str(e)))
  fs=lambda:A.evaluate("!!document.fullscreenElement")
  A.goto(U);A.wait_for_timeout(3000);assert A.is_visible('#fsbtn');A.screenshot(path='/tmp/fs_title.png')
  A.click('#fsbtn');A.wait_for_timeout(2500);assert fs() and A.inner_text('#fsbtnl')=='Exit full screen';A.click('#fsbtn');A.wait_for_timeout(2500);assert not fs();print('PASS title button')
  A.keyboard.press('f');A.wait_for_timeout(2500);assert fs();A.keyboard.press('f');A.wait_for_timeout(2500);assert not fs();print('PASS F key')
  A.click('#goOpen');A.wait_for_timeout(2500)
  if A.is_visible('#guestname'):A.fill('#guestname','');A.type('#guestname','Fifi');A.wait_for_timeout(300);assert not fs() and A.input_value('#guestname')=='Fifi';print('PASS typing f in a name does nothing');A.click('#joinback')
  A.click('#goWaves');A.wait_for_timeout(5000);A.click('#menubtn');A.wait_for_timeout(500);A.click('#fstog');A.wait_for_timeout(2500);assert fs() and A.inner_text('#fsv')=='On';A.locator('#fstog').scroll_into_view_if_needed();A.screenshot(path='/tmp/fs_menu.png');print('PASS menu line')
  A.close();B=b.new_page(viewport={'width':390,'height':844});B.add_init_script("Object.defineProperty(Document.prototype,'fullscreenEnabled',{get:()=>false});Object.defineProperty(Document.prototype,'webkitFullscreenEnabled',{get:()=>false})");B.goto(U);B.wait_for_timeout(2500);assert not B.is_visible('#fsbtn');print('PASS hidden where not possible')
  B.close();C=b.new_page(viewport={'width':412,'height':860});C.goto(U);C.wait_for_timeout(2500);C.screenshot(path='/tmp/fs_phone.png');print('errors',errs);assert not errs;b.close()
