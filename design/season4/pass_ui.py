# Season 4 design: the Season 4 Pass screen ("Rise of the Deep"), 20 steps, in the game's style.
# usage: python3 design/season4/pass_ui.py PICS_DIR BACKGROUND.png OUT_DIR   (PICS_DIR holds pass_*.png)
import os, sys, base64, importlib.util
spec = importlib.util.spec_from_file_location('h', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dive_hud.py'))
src = open(spec.origin).read().split('def top(')[0].replace('IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)', '')
ns = {'__file__': spec.origin}; exec(src, ns); CSS = ns['CSS']
from playwright.sync_api import sync_playwright
PICS, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(OUT, exist_ok=True)
u = lambda f: 'data:image/png;base64,' + base64.b64encode(open(f if os.path.isabs(f) else os.path.join(PICS, f), 'rb').read()).decode()
CSS += """
.wrap{position:absolute;inset:0;background:rgba(6,20,28,.86);padding:14px 12px}
.prog{height:12px;border-radius:6px;background:rgba(0,0,0,.45);border:1px solid rgba(214,178,98,.45);overflow:hidden;margin:8px 0 4px}.prog i{display:block;height:100%;width:38%;background:linear-gradient(90deg,#c99a45,#f1d897)}
.hd{display:grid;grid-template-columns:52px 1fr 1fr;gap:6px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:10px 0 4px;text-align:center}
.r{display:grid;grid-template-columns:52px 1fr 1fr;gap:6px;margin-bottom:6px}.st{font-family:var(--display);font-weight:800;font-size:17px;text-align:center;padding-top:6px}.st small{display:block;font-family:var(--body);font-size:9px;color:var(--muted);letter-spacing:.04em}
.c{display:flex;align-items:center;gap:6px;border-radius:9px;padding:4px 6px;background:rgba(255,255,255,.04);border:1px solid rgba(214,178,98,.22);min-height:50px;font-size:12px;font-weight:600;line-height:1.15}
.c.p{background:linear-gradient(rgba(214,178,98,.12),rgba(214,178,98,.05));border-color:rgba(214,178,98,.5)}.c.got{opacity:.55}.c img{width:44px;height:44px;object-fit:contain;flex:0 0 44px}
.coin{flex:0 0 30px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff0b0,#d6a530 60%,#8a6418);box-shadow:inset 0 -2px 3px rgba(0,0,0,.3);margin:0 7px}
.ico{flex:0 0 44px;height:44px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:var(--display);font-weight:800;font-size:13px;color:#1d1406;background:linear-gradient(#f1d897,#c99a45)}
.tag2{font-size:9px;font-weight:700;letter-spacing:.1em;color:var(--brass);text-transform:uppercase;display:block}
"""
# (step, free reward, pass reward). A reward is ('gold', amount) or (picture, name, kind)
STEPS = [(1, ('gold', 100), ('gold', 300)), (2, ('gold', 100), ('pass_iceshot.png', 'Ice shot', 'Cannonballs')), (3, ('pass_lantern.png', 'Ice lanterns', 'Island'), ('gold', 400)),
         (4, ('gold', 150), ('pass_captain.png', 'Fur-collar coat', 'Captain')), (5, ('gold', 150), ('TITLE', 'Bane of the Deep', 'Title')), (6, ('pass_runestone.png', 'Rune stone', 'Island'), ('gold', 500)),
         (7, ('gold', 200), ('pass_raven.png', 'Raven', 'Pet')), (8, ('gold', 200), ('pass_longhouse.png', 'Viking longhouse', 'Island')), (9, ('DIVE', 'Extra dive', 'Sunken City'), ('gold', 600)),
         (10, ('gold', 250), ('pass_frostwake.png', 'Frost wake', 'Wake')), (11, ('gold', 250), ('pass_helm.png', "Jarl's helm", 'Captain')), (12, ('gold', 300), ('gold', 700)),
         (13, ('gold', 300), ('pass_dragon.png', 'Dragon figurehead', 'Ship')), (14, ('DIVE', 'Extra dive', 'Sunken City'), ('gold', 800)), (15, ('gold', 350), ('pass_ravensail.png', 'Raven sails', 'Sails')),
         (16, ('gold', 400), ('pass_beak.png', 'Kraken arm trophy', 'Island')), (17, ('gold', 400), ('gold', 1000)), (18, ('gold', 450), ('gold', 1200)), (19, ('gold', 500), ('gold', 1500)),
         (20, ('gold', 1000), ('pass_goldqueen.png', 'Golden Kraken Queen', 'Island statue'))]
def cell(r, prem, got):
    cls = 'c' + (' p' if prem else '') + (' got' if got else '')
    if r[0] == 'gold': return f'<div class="{cls}"><span class="coin"></span><span>{r[1]:,} gold</span></div>'
    if r[0] == 'TITLE': ic = '<span class="ico" style="font-size:9px;text-align:center;line-height:1.05">TITLE</span>'
    elif r[0] == 'DIVE': ic = '<span class="ico" style="background:linear-gradient(#bff4ff,#3aa7d8)">+1</span>'
    else: ic = f'<img src="{u(r[0])}">'
    return f'<div class="{cls}">{ic}<span><span class="tag2">{r[2]}</span>{r[1]}</span></div>'
def page(steps, first):
    head = ('<div class="lbl" style="color:var(--brass)">Season 4 Pass</div><div style="font-family:var(--display);font-weight:800;font-size:24px">Rise of the Deep</div>'
            '<div style="font-size:12px;color:var(--muted)">8 weeks left · 20 steps · 300 XP each</div><div class="prog"><i></i></div><div style="font-size:12px;color:var(--parch)">Step 7 of 20 · 2,280 / 6,000 season XP</div>'
            '<div class="cta" style="margin-top:10px;padding:11px;text-align:center;font-size:15px">GET THE SEASON PASS · €3.99</div>') if first else '<div class="lbl" style="color:var(--brass)">Season 4 Pass · steps 11 to 20</div>'
    rows = ''.join(f'<div class="r"><div class="st">{n}<small>{n*300:,} XP</small></div>{cell(f, False, n <= 7)}{cell(p, True, False)}</div>' for n, f, p in steps)
    return f'<div class="wrap">{head}<div class="hd"><span></span><span>Free</span><span>Season Pass</span></div>{rows}</div>'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    for name, html in [('1 Season 4 Pass steps 1-10', page(STEPS[:10], True)), ('2 Season 4 Pass steps 11-20', page(STEPS[10:], False))]:
        pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({u(BG)})">{html}</body></html>')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400); pg.screenshot(path=os.path.join(OUT, name + '.png')); print(name, 'ok', flush=True)
    b.close()
