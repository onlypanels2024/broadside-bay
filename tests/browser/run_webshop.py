# The browser version's shop: hidden from ordinary players, opens Stripe's page, comes back, the referee gives the pass once.
# Stripe and the checkout function are stand-ins here (python3 tests/browser/make_test_page.py docs/play/index.html first).
import json
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8766/tests/browser/app-test.html';D='tests/browser/';SID='cs_test_'+'a1B2c3D4'*7
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':1280,'height':800})
  K=c.new_page();K.goto(U+'?who=keeper&referee=1');K.wait_for_timeout(1200);K.evaluate('window.requestAnimationFrame=()=>0')   # the referee, and keeps the stand-in database alive while the other page is on Stripe
  A=c.new_page();A.set_default_timeout(90000);errs=[];A.on('pageerror',lambda e:errs.append(str(e)));mode={'v':'ok'};calls=[]
  def fn(r):
    if r.request.method=='OPTIONS':return r.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
    calls.append((r.request.headers.get('authorization'),r.request.post_data))
    body={'result':{'url':'https://checkout.stripe.com/c/pay/'+SID}} if mode['v']=='ok' else {'result':{'url':'https://evil.example/pay'}} if mode['v']=='evil' else {'error':{'message':'The web shop is not open yet.','status':'FAILED_PRECONDITION'}}
    r.fulfill(status=200 if mode['v']!='closed' else 400,headers={'Access-Control-Allow-Origin':'*'},content_type='application/json',body=json.dumps(body))
  c.route('**/webCheckout',fn);c.route('https://checkout.stripe.com/**',lambda r:r.fulfill(content_type='text/html',body='<h1>Stripe payment page (stand-in)</h1>'))
  E=lambda s:A.evaluate(f"__t.ev({json.dumps(s)})")
  def sea(q):
    A.goto(U+'?who=gary'+q);A.wait_for_timeout(1500)
    A.evaluate("firebase.auth=Object.assign(()=>({currentUser:{getIdToken:async()=>'tok'}}),firebase.auth)")
  def join():
    A.click('#goOpen');A.wait_for_selector('#joingoogle:visible,#joingo:visible')
    if A.is_visible('#joingoogle'):A.click('#joingoogle')
    A.click('#joingo');A.wait_for_function("__t.state==='play'",timeout=90000);A.evaluate('__t.noAI()');A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
  def pp():return A.evaluate("(window.__fakeTree().saves.google_gary||{}).pp")
  sea('');A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:900,earned:1200,sunk:30,xp:2500,daily:{d:Math.floor(Date.now()/86400000),st:1}})")
  join();E("openMenu()");A.wait_for_timeout(300);live=E("WEB_SHOP")=='live';assert A.is_visible('#menushop')==live;print('PASS shop is',E('WEB_SHOP')+': ordinary signed-in players','see it' if live else 'do not see it')
  sea('&shop=test');join();E("openMenu()");A.wait_for_timeout(300);assert A.is_visible('#menushop');A.click('#menushop');A.wait_for_timeout(500)
  t=A.text_content('#storebody');assert 'Get the Season Pass' in t and 'No ads for life' not in t and 'a month' not in t;print('PASS shop sells the Season Pass only');A.screenshot(path=D+'web_shop.png')
  buy=lambda:(A.locator('#storebody button',has_text='Get the Season Pass').click(),A.wait_for_timeout(900))
  mode['v']='closed';buy();box=A.locator('#storemsg').bounding_box();assert box['y']+box['height']<=800,box;A.screenshot(path=D+'web_shop_message.png');print('PASS message is on screen');print('PASS closed:',A.inner_text('#storemsg'));assert 'not open' in A.inner_text('#storemsg')
  mode['v']='evil';buy();assert 'evil' not in A.url and 'not been charged' in A.inner_text('#storemsg');print('PASS only ever goes to Stripe')
  mode['v']='ok';buy();A.wait_for_timeout(800);assert A.url.startswith('https://checkout.stripe.com/');assert calls[-1][0]=='Bearer tok' and json.loads(calls[-1][1])=={'data':{'id':'pass'}};print('PASS opens the payment page');assert not K.evaluate("(window.__fakeTree().saves.google_gary||{}).pp")
  sea('&paid=no');print('PASS cancelled:',A.inner_text('#noadsnote'));assert 'not been charged' in A.inner_text('#noadsnote');assert 'paid' not in A.url
  sea('&paid='+SID);assert 'Payment received' in A.inner_text('#noadsnote');A.screenshot(path=D+'web_paid.png');print('PASS thank-you note')
  sea('&paid='+SID);join();A.wait_for_timeout(7000);print('PASS pass given:',pp());assert pp() and len(pp())==1
  E("openMenu()");A.wait_for_timeout(300);A.click('#menushop');A.wait_for_timeout(500);assert A.locator('#storebody button',has_text='Get the Season Pass').count()==0 and 'Season Pass ✓' in A.text_content('#storebody');A.screenshot(path=D+'web_shop_owned.png');print('PASS shown as owned, cannot be bought twice')
  assert not errs,errs;print('ALL PASS');b.close()
