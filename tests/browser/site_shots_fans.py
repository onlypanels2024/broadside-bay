# Fan page preview + checks with a fake backend (no real Firebase writes).
# Run: (cd docs && python3 -m http.server 8767) then python3 tests/browser/site_shots_fans.py
import base64, json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IMG = os.path.join(ROOT, 'docs', 'img')
def durl(p): return 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(IMG, p), 'rb').read()).decode()
T = 1798236000000  # 26 Dec 2026
SAMPLE = [  # preview-only samples, never written to the real database
 dict(id='a', n='Jo', ti='Santa\'s Evil Helper went down at 8pm sharp', st='Five of us waited by the north island. He took two of our ships but we got him with the last broadside. 2,000 gold each!', t=T, th={'0': durl('seasons/s2_evilhelper.jpg'), '1': durl('seasons/s2_snow.jpg')}),
 dict(id='b', n='Mark', ti='My galleon is finally done', st='Took me all season but the galleon is mine. Gold Rush wake on and ready for the Kraken.', t=T-86400000, th={'0': durl('ships/galleon.jpg')}),
 dict(id='c', n='Ella', ti='Kraken at dawn', st='Three tentacles left and one ship standing. Never been so nervous in a game!', t=T-2*86400000, th={'0': durl('seasons/s1_kraken.jpg')}),
 dict(id='d', n='Sam', ti='New Year party fireworks', st='The whole bay lit up at midnight. Happy New Year captains!', t=T-3*86400000, th={'0': durl('seasons/s2_newyear.jpg')}),
]
PENDING = [
 dict(id='p1', uid='u1', n='Luke', ti='Shark Hunter at last', st='The megalodon nearly had me twice. 1,500 gold and the Shark Hunter title!', t=T, th={'0': durl('seasons/s1_megalodon.jpg')}, im={'0': durl('seasons/s1_megalodon.jpg'), '1': durl('seasons/s1_goldrush.jpg')}),
]
FAKE = """
window.__sent = []; window.__acts = [];
window.__FAN_BACKEND = {
  onUser: cb => setTimeout(() => cb(window.__USER || null), 0),
  signIn: () => Promise.resolve(), signOut: () => Promise.resolve(),
  guest: () => Promise.resolve('anon1'),
  watchApproved: cb => setTimeout(() => cb(window.__APPROVED || []), 0),
  full: id => Promise.resolve(null),
  send: (uid, p) => { window.__sent.push({uid, p}); return Promise.resolve(); },
  watchPending: cb => setTimeout(() => cb(window.__PENDING || []), 0),
  approve: p => { __acts.push(['approve', p.id]); return Promise.resolve(); },
  reject: p => { __acts.push(['reject', p.id]); return Promise.resolve(); },
  ban: p => { __acts.push(['ban', p.id]); return Promise.resolve(); },
  removeLive: id => Promise.resolve()
};"""
OUT = os.path.join(ROOT, 'shots'); os.makedirs(OUT, exist_ok=True)
URL = 'http://localhost:8767/fans.html'
errs = []
NONAV = True
def page(b, vp, user=None, approved=SAMPLE, pending=None, ua=None):
    ctx = b.new_context(viewport=vp, device_scale_factor=1, user_agent=ua) if ua else b.new_context(viewport=vp, device_scale_factor=1)
    pre = f"window.__USER={json.dumps(user)};window.__APPROVED={json.dumps(approved)};window.__PENDING={json.dumps(pending)};"
    ctx.add_init_script(pre + FAKE)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(1200)
    if NONAV: pg.add_style_tag(content='nav{position:absolute!important}')
    return pg
with sync_playwright() as p:
    b = p.chromium.launch()
    D = {'width': 1440, 'height': 900}; M = {'width': 390, 'height': 844}
    pg = page(b, D); pg.screenshot(path=f'{OUT}/fan_desktop.png', full_page=True)
    pg.click('#grid .card'); pg.wait_for_timeout(400); pg.screenshot(path=f'{OUT}/fan_desktop_reader.png')
    pg = page(b, M); pg.screenshot(path=f'{OUT}/fan_phone.png', full_page=True)
    pg = page(b, D, approved=[]); pg.locator('#log').screenshot(path=f'{OUT}/fan_empty.png')
    # signed-in player: real files through the shrink code, then send
    U = {'uid': 'u9', 'name': 'Jo Borg', 'email': 'jo@gmail.com', 'verified': True}
    pg = page(b, D, user=U)
    pg.set_input_files('#file', [os.path.join(IMG, 's4_fortwars.jpg'), os.path.join(IMG, 'hero.jpg')]); pg.wait_for_timeout(1500)
    pg.fill('#fTitle', 'Fort Wars: we held the fort'); pg.fill('#fStory', 'Our crew held the fort for the full 10 minutes on Saturday night.')
    pg.locator('#share').screenshot(path=f'{OUT}/fan_form.png')
    pg.check('#fAgree'); pg.click('#send'); pg.wait_for_timeout(500)
    sent = pg.evaluate('window.__sent')
    assert len(sent) == 1, sent
    s = sent[0]['p']; assert s['n'] == 'Jo' and len(s['im']) == 2
    for k in ('th', 'im'):
        for v in s[k].values(): assert v.startswith('data:image/jpeg;base64,') and len(v) <= (58000 if k == 'th' else 390000), (k, len(v))
    print('sent ok, sizes', [len(v) for v in s['th'].values()], [len(v) for v in s['im'].values()])
    pg.locator('#share').screenshot(path=f'{OUT}/fan_form_sent.png')
    # Facebook in-app browser warning
    pg = page(b, M, ua='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile [FBAN/EMA;FBAV/400]')
    pg.click('#gsign'); pg.wait_for_timeout(200); assert pg.is_visible('#inapp')
    pg.locator('#share').screenshot(path=f'{OUT}/fan_phone_fbapp.png')
    # guest (no account): only a name is needed
    pg = page(b, D)
    assert pg.is_visible('#form') and pg.is_hidden('#whoIn')
    pg.set_input_files('#file', [os.path.join(IMG, 's4_queen.jpg')]); pg.wait_for_timeout(1200)
    pg.fill('#fTitle', 'Met the Queen'); pg.fill('#fStory', 'She sank me twice before I got her.'); pg.check('#fAgree')
    pg.click('#send'); pg.wait_for_timeout(300)
    assert 'Please add your captain name' in pg.inner_text('#formMsg')
    pg.locator('#share').screenshot(path=f'{OUT}/fan_guest_noname.png')
    pg.fill('#fName', 'xX_SeaDog_Xx'); pg.click('#send'); pg.wait_for_timeout(500)
    g = pg.evaluate('window.__sent'); assert len(g) == 1 and g[0]['uid'] == 'anon1' and g[0]['p']['n'] == 'xX_SeaDog_Xx', g
    pg = page(b, D); pg.fill('#fName', 'xX_SeaDog_Xx'); pg.fill('#fTitle', 'Met the Queen'); pg.fill('#fStory', 'She sank me twice before I got her.')
    pg.set_input_files('#file', [os.path.join(IMG, 's4_queen.jpg')]); pg.wait_for_timeout(1200)
    pg.locator('#share').screenshot(path=f'{OUT}/fan_guest_form.png')
    # admin
    A = {'uid': 'gary', 'name': 'Broadside Bay', 'email': 'showfee.app@gmail.com', 'verified': True}
    pg = page(b, D, user=A, pending=PENDING); pg.locator('#log').screenshot(path=f'{OUT}/fan_admin.png')
    pg.click('button[data-a=approve]'); pg.wait_for_timeout(200)
    assert pg.evaluate('window.__acts') == [['approve', 'p1']]
    # a player must not see the admin box
    pg = page(b, D, user=U, pending=PENDING); assert pg.is_hidden('#admin')
    b.close()
print('page errors:', errs or 'none')
sys.exit(1 if errs else 0)
