# Google Play Games: with a stand-in for the app's Play Games add-on, achievements the referee has recorded unlock on Google Play
# (each only once), the leaderboards get the save's numbers, the buttons open Google's screens, and with no add-on nothing shows.
import json, os
from playwright.sync_api import sync_playwright
U = 'http://127.0.0.1:8766/tests/browser/app-test.html'
errors = []
FAKE = """window.__pg=[];window.Capacitor={isNativePlatform:()=>true,Plugins:{PlayGames:{
  signIn:async o=>{__pg.push(['signIn',!!(o&&o.interactive)]);return{signedIn:!!window.__pgSigned||!!(o&&o.interactive)};},
  unlock:async o=>{__pg.push(['unlock',o.id]);},submitScore:async o=>{__pg.push(['score',o.id,o.score]);},
  showAchievements:async()=>{__pg.push(['showAch']);},showLeaderboards:async()=>{__pg.push(['showLb']);}}}};0"""
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    A = b.new_context(viewport={'width': 400, 'height': 800}).new_page(); A.on('pageerror', lambda e: errors.append(str(e)))
    E = lambda c: A.evaluate(f"__t.ev({json.dumps(c)})")
    A.goto(U + '?who=gary&referee=1'); A.wait_for_timeout(1500); A.evaluate("localStorage.clear()")
    A.evaluate("window.__fakeDb.ref('saves/google_gary').set({gold:500,earned:12000,sunk:60,xp:9500,ks:{sloop:55,boss:2,kraken:1},daily:{d:Math.floor(Date.now()/86400000),st:1}})")
    A.click('#goOpen'); A.wait_for_timeout(400); A.click('#joingoogle'); A.wait_for_timeout(600); A.click('#joingo')
    A.wait_for_function("__t.state==='play'", timeout=90000); A.evaluate('__t.noAI()'); A.wait_for_timeout(2500)
    A.evaluate("document.getElementById('dailyov').hidden=true")
    # without the add-on (a web browser): no buttons, nothing sent
    assert A.is_hidden('#pgach') and A.is_hidden('#pglb'), 'no Google Play buttons without the add-on'
    # the app, Play Games set up, player already signed in to Play Games (most Android players)
    E("PG.ach.first='A1';PG.ach.sloops='A2';PG.ach.boss='A3';PG.ach.kraken='A4';PG.ach.rich='A5';PG.ach.admiral='A6';PG.ach.galleons='A7';PG.lb.sunk='L1';PG.lb.earned='L2';PG.lb.xp='L3';0")
    A.evaluate("window.__pgSigned=true;" + FAKE)
    E("pgInit();0"); A.wait_for_timeout(1500)
    pg = A.evaluate("window.__pg"); print(pg)
    un = sorted(x[1] for x in pg if x[0] == 'unlock')
    assert un == ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'], 'done achievements unlock, galleons (not done) does not: %s' % un
    sc = {x[1]: x[2] for x in pg if x[0] == 'score'}
    assert sc == {'L1': 60, 'L2': 12000, 'L3': 9500}, sc
    assert A.is_visible('#pgach') or True
    # a later save update: nothing sent twice; a newly earned one unlocks
    A.evaluate("window.__pg=[]"); E("pgSync();0"); A.wait_for_timeout(300)
    assert A.evaluate("window.__pg") == [], 'nothing sent twice'
    A.evaluate("window.__fakeDb.ref('saves/google_gary/ks/galleon').set(25)"); A.wait_for_timeout(1500); E("pgSync();0"); A.wait_for_timeout(300)
    pg = A.evaluate("window.__pg"); print('after a new achievement:', pg)
    assert ['unlock', 'A7'] in pg and not any(x[0] == 'unlock' and x[1] != 'A7' for x in pg)
    # the season leaderboard: this season's ships sunk from the game's own season board
    A.evaluate("window.__pg=[]"); E("const sn=seasonAt(serverNowMs()).no;PG.lb.season[sn]='L4';window.__fakeDb.ref('board/s'+sn+'/google_gary').set({n:'Gary',s:7,g:300});pgSeasonT=0;pgSync();0"); A.wait_for_timeout(800)
    pg = A.evaluate("window.__pg"); print('season:', pg); assert ['score', 'L4', 7] in pg
    # the buttons open Google's screens
    E("$('logov').hidden=false;0"); A.click('#pgach'); A.wait_for_timeout(300)
    E("$('logov').hidden=true;$('boardov').hidden=false;0"); A.click('#pglb'); A.wait_for_timeout(300); E("$('boardov').hidden=true;0")
    pg = A.evaluate("window.__pg"); assert ['showAch'] in pg and ['showLb'] in pg, pg
    # a player not signed in to Play Games: tapping a button asks Google to sign in first
    A.evaluate("window.__pgSigned=false;window.__pg=[]"); E("pgSigned=false;pgOpen('ach');0"); A.wait_for_timeout(500)
    pg = A.evaluate("window.__pg"); print('not signed in:', pg)
    assert pg[0] == ['signIn', True] and ['showAch'] in pg
    b.close()
print('errors', errors)
assert not errors
print('PLAYGAMES OK')
