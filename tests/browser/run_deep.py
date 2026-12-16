# Season 4 (Rise of the Deep): longships for sale only in the season, bought through the referee, kept afterwards;
# longship crews throw axes, spears and arrows; the Season 3 canoes come back for €0.99 each (Google Play) once their
# season is over. Time is moved with window.__wxShift, so it works whatever today's date is.
import json, os
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots'); os.makedirs(OUT, exist_ok=True)
errors = []
def ms(*a): return int(datetime(*a, tzinfo=timezone.utc).timestamp() * 1000)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 400, 'height': 800})
    A = ctx.new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    sv = lambda: A.evaluate("window.__fakeTree().saves.google_gary")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeShop={};window.__fakeDb.ref('saves/google_gary').set({gold:9000,earned:0,sunk:0,xp:9500,ships:{brig:true},ship:'brig',daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(1500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    def dock():
        E("P.x=PORTS[0].x+21;P.z=PORTS[0].z;P.v=0;0"); A.wait_for_timeout(1500); A.click('#dock'); A.wait_for_timeout(1200); A.click('#tabYard'); A.wait_for_timeout(400)
    def undock():
        A.click('#next'); A.wait_for_timeout(800)
    def when(*d):
        t = ms(*d); E(f"window.__wxShift={t}-Date.now();window.__refShift=window.__wxShift;0")

    # 1. Season 3 (January 2027): canoes for gold, no longships yet
    when(2027, 1, 6, 12)
    dock()
    assert not A.is_visible('#ship-karvi'), 'no longships before Season 4'
    assert A.inner_text('#ship-drua') == '1900 gold', 'canoes still for gold in Season 3'
    undock()

    # 2. Season 4 (17 February 2027): the three longships for gold, the canoes for €0.99
    when(2027, 2, 17, 12)
    assert E("seasonAt(krakenNow()).id") == 'deep' and E("seasonAt(krakenNow()).no") == 4
    dock()
    for sid in ('karvi', 'snekkja', 'drakkar'): assert A.is_visible('#ship-' + sid), sid + ' for sale'
    assert A.inner_text('#ship-karvi') == '750 gold' and A.inner_text('#ship-snekkja') == '2100 gold' and A.inner_text('#ship-drakkar') == '4600 gold'
    for sid in ('outrigger', 'drua', 'doublecanoe'): assert A.inner_text('#ship-' + sid) == '€0.99', sid + ' for €0.99'
    A.screenshot(path=os.path.join(OUT, 'deep_yard.png'), full_page=True)
    # buy the karvi with gold
    A.click('#ship-karvi'); A.wait_for_timeout(2500)
    s = sv(); print('after buying:', E("shipId"), 'gold', s.get('gold'), 'ships', s.get('ships'))
    assert E("shipId") == 'karvi' and s['ships'].get('karvi') is True and s.get('gold') == 9000 - 750, 'karvi bought for 750'
    assert E("pship.userData.canoe") == 'karvi', 'my ship is the karvi'
    # buy the drua for €0.99 (stand-in Google Play): it joins the shipyard, the karvi stays my ship
    A.click('#ship-drua'); A.wait_for_timeout(3000)
    s = sv(); print('after paying for the drua:', s.get('ships'))
    assert s['ships'].get('drua') is True and E("shipId") == 'karvi' and s.get('gold') == 9000 - 750, 'drua bought with money, not gold'
    dock_txt = A.inner_text('#ship-drua'); print('drua button now:', dock_txt)
    assert dock_txt == 'Sail this ship'
    A.screenshot(path=os.path.join(OUT, 'deep_yard_after_buy.png'), full_page=True)
    undock()

    # 3. at sea: each longship crew throws its own weapon, and no cannon smoke
    E("P.x=PORTS[0].x+60;P.z=PORTS[0].z+40;P.v=0;up.broadside=1;if(aim!=='side')toggleAim();firing=true;0")
    A.wait_for_function("__t.ev(\"balls.some(b=>b.cw==='axe')\")", timeout=8000)
    assert not E("balls.some(b=>b.owner==='p'&&!b.cw)"), 'no cannonballs from a longship'
    A.screenshot(path=os.path.join(OUT, 'deep_karvi_firing.png'))
    E("firing=false;0")
    for sid, w in (('snekkja', 'spear'), ('drakkar', 'bow')):
        E(f"owned['{sid}']=true;switchShip('{sid}');firing=true;0")
        A.wait_for_function(f"__t.ev(\"balls.some(b=>b.cw==='{w}')\")", timeout=8000)
        assert E(f"pship.userData.canoe") == sid, sid
        A.screenshot(path=os.path.join(OUT, f'deep_{sid}_firing.png'))
        E("firing=false;0")
    # close-up of each longship on the water, for the colour/size check
    for sid in ('karvi', 'snekkja', 'drakkar'):
        E(f"switchShip('{sid}');P.v=0;0"); A.wait_for_timeout(700)
        A.screenshot(path=os.path.join(OUT, f'deep_{sid}.png'))
    E("switchShip('karvi');0")

    # 4. after the season (7 April 2027): no longships for gold, my karvi is still mine
    when(2027, 4, 7, 12)
    assert E("seasonAt(krakenNow()).id") == 'kraken'
    E("delete owned.snekkja;delete owned.drakkar;0")
    dock()
    assert A.is_visible('#ship-karvi') and not A.is_visible('#ship-snekkja'), 'kept longship shown, others gone (their €0.99 sale comes with Season 5)'
    b.close()
print('errors', errors)
assert not errors
print('DEEP OK')
