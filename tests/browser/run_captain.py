# Create your captain: the creator from the menu, man or woman, the choices saved by the referee, pass clothes only
# when owned, and the captain at the wheel of the ship (own ship; another player's too).
import json, os
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    A = b.new_context(viewport={'width': 400, 'height': 800}).new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    sv = lambda: A.evaluate("window.__fakeTree().saves.google_gary")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:0,earned:0,sunk:0,xp:3000,daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    E("openMenu()"); A.wait_for_timeout(300)
    assert A.is_visible('#menucap'), 'Your captain in the menu'
    A.click('#menucap'); A.wait_for_timeout(2500)
    A.screenshot(path=os.path.join(OUT, 'cap_creator_male.png'))
    assert A.locator('#cap-hat-helm').count() == 0, "no jarl's helm without the pass"
    # a woman captain: braids, cavalier hat, purple short coat, eye patch and cutlass
    A.click('#cap-body-f'); A.wait_for_timeout(1200)
    A.click('#captab-hair'); A.click('#cap-hair-braids'); A.wait_for_timeout(800)
    A.click('#captab-hat'); A.click('#cap-hat-cavalier'); A.wait_for_timeout(800)
    A.click('#captab-coat'); A.click('#cap-coat-short'); A.locator('#capopts .capsw button').nth(4).click(); A.wait_for_timeout(800)
    A.click('#captab-extras'); A.click('#cap-extrastaptoaddortakeoff-eyepatch'); A.click('#cap-extrastaptoaddortakeoff-cutlass'); A.wait_for_timeout(1500)
    A.screenshot(path=os.path.join(OUT, 'cap_creator_female.png'))
    A.click('#capsave'); A.wait_for_timeout(2500)
    code = sv().get('cap'); print('saved captain', code, E(f"JSON.stringify(capDecode('{code}'))"))
    o = json.loads(E(f"JSON.stringify(capDecode('{code}'))"))
    assert o['body'] == 'f' and o['hair'] == 'braids' and o['hat'] == 'cavalier' and o['coat'] == 'short' and o['coatCol'] == 4 and sorted(o['extras']) == ['cutlass', 'eyepatch']
    assert E("!!pship.children[0].userData.cap"), 'captain at the wheel'
    E("$('menuov').hidden=true;closeMenu();0")
    E("const o=cam.lookAt.bind(cam);cam.lookAt=function(v){if(window.__cv){cam.position.set(...window.__cv[0]);return o(new THREE.Vector3(...window.__cv[1]))}return o(v)};P.v=0;0")
    E("const c=pship.children[0].userData.cap;c.updateMatrixWorld(true);const p=new THREE.Vector3();c.getWorldPosition(p);const f=new THREE.Vector3(1,0,0).applyQuaternion(pship.getWorldQuaternion(new THREE.Quaternion()));const sd=new THREE.Vector3(-f.z,0,f.x);window.__cv=[[p.x+f.x*2.6+sd.x*1.6,p.y+1.1,p.z+f.z*2.6+sd.z*1.6],[p.x,p.y+.5,p.z]];0")
    A.wait_for_timeout(1500); A.screenshot(path=os.path.join(OUT, 'cap_deck.png'))
    E("window.__cv=null;0"); A.wait_for_timeout(800); A.screenshot(path=os.path.join(OUT, 'cap_game.png'))
    # with the pass clothes owned, the jarl's helm and fur-collar coat can be worn
    A.evaluate("window.__fakeDb.ref('saves/google_gary/own').set(['s4helm','s4coat'])"); A.wait_for_timeout(1500)
    E("openMenu()"); A.wait_for_timeout(300); A.click('#menucap'); A.wait_for_timeout(1500)
    A.click('#cap-body-m'); A.click('#captab-hat'); A.wait_for_timeout(300); A.click('#cap-hat-helm'); A.click('#captab-coat'); A.click('#cap-coat-fur'); A.wait_for_timeout(1500)
    A.screenshot(path=os.path.join(OUT, 'cap_creator_pass.png'))
    A.click('#capsave'); A.wait_for_timeout(2500)
    o = json.loads(E(f"JSON.stringify(capDecode('{sv().get('cap')}'))")); print('with pass clothes', o)
    assert o['hat'] == 'helm' and o['coat'] == 'fur'
    b.close()
print('errors', errors)
assert not errors
print('CAPTAIN OK')
