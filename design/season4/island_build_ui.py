# Season 4 design: the screens for a fully customisable island (Gary, 15 Dec):
#   buy the bare island with gold -> build mode (shop tray, place anything anywhere) -> upgrades.
# usage: python3 design/season4/island_build_ui.py PICS_DIR OUT_DIR   (PICS_DIR holds c_bare.png, c_build.png, thumb_*.png)
import os, sys, base64, importlib.util
spec = importlib.util.spec_from_file_location('h', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dive_hud.py'))
src = open(spec.origin).read().split('def top(')[0].replace('IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)', '')
ns = {'__file__': spec.origin}; exec(src, ns); CSS = ns['CSS']
from playwright.sync_api import sync_playwright
PICS, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
u = lambda f: 'data:image/png;base64,' + base64.b64encode(open(os.path.join(PICS, f), 'rb').read()).decode()
CSS += """
.tray{position:absolute;left:0;right:0;bottom:0;padding:10px 10px 16px;background:linear-gradient(rgba(7,26,36,.0),rgba(7,26,36,.94) 18%);}
.tabs{display:flex;gap:6px;margin:0 4px 8px}.tabs span{padding:6px 10px;border-radius:14px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);border:1px solid rgba(214,178,98,.25);background:rgba(8,24,32,.6)}
.tabs span.on{color:#1d1406;background:linear-gradient(#f1d897,#c99a45);border-color:transparent}
.cards{display:flex;gap:8px;overflow:hidden}.card{flex:0 0 92px;border-radius:10px;background:rgba(8,24,32,.82);border:1px solid rgba(214,178,98,.3);padding:6px 4px 7px;text-align:center}
.card.on{border:2px solid #5cff8a;box-shadow:0 0 14px rgba(92,255,138,.5)}.card img{width:74px;height:74px;object-fit:contain;display:block;margin:0 auto 2px}
.card b{display:block;font-size:13px;line-height:1.1}.card i{font-style:normal;font-size:12px;font-weight:700;color:var(--brass-hi)}
.tool{position:absolute;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,.5)}
.field{margin:12px 0 4px;padding:10px 12px;border-radius:8px;background:rgba(0,0,0,.35);border:1px solid rgba(214,178,98,.4);text-align:left;font-size:16px;font-weight:600}
"""
coin = '<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff0b0,#d6a530);margin-right:5px;vertical-align:-1px"></span>'
FR = {}
FR['1 Buy the island'] = ('c_bare.png', '<div style="position:absolute;inset:0;background:rgba(0,10,16,.35)"></div>'
  '<div class="res" style="top:auto;bottom:40px;padding:18px 20px 20px"><div class="lbl" style="color:var(--brass)">Your own island</div>'
  '<div style="font-family:var(--display);font-weight:800;font-size:25px;margin:4px 0 8px">Claim This Island</div>'
  '<div style="font-size:15px;color:var(--parch);line-height:1.35">An island that is yours for good. Build whatever you like on it, wherever you like, and make it bigger as you earn more gold.</div>'
  '<div class="field"><span class="lbl" style="display:block;margin-bottom:2px">Name your island</span>Gary\'s Haven</div>'
  f'<div class="cta" style="margin-top:14px">BUY ISLAND</div><div style="margin-top:8px;font-size:13px;color:var(--muted)">{coin}15,000 gold · example price</div></div>')
cards = [('tower', 'Cannon Tower', '3,000', True), ('wall', 'Stone Wall', '800', False), ('tavern', 'Tavern', '4,500', False), ('windmill', 'Windmill', '2,500', False), ('stall', 'Market Stall', '1,200', False)]
FR['2 Build mode'] = ('c_build.png',
  '<div class="panel" style="left:14px;top:14px"><div class="lbl" style="color:var(--brass)">Build mode</div><div class="val" style="font-size:16px">Gary\'s Haven</div></div>'
  f'<div class="panel" style="left:182px;top:14px;text-align:center"><div class="lbl">Gold</div><div class="val">{coin}8,450</div></div>'
  '<div class="rbtn small" style="right:14px;top:12px;width:58px;height:58px">DONE</div>'
  '<div class="tag" style="left:226px;top:232px;font-size:13px">Cannon Tower</div>'
  '<div class="tool" style="left:222px;top:390px;background:#1d2a30;border:1px solid var(--brass);color:var(--brass-hi)">&#8635;</div>'
  '<div class="tool" style="left:274px;top:390px;background:#1f7a3e;border:1px solid #8ff0b0;color:#fff">&#10003;</div>'
  '<div class="tool" style="left:326px;top:390px;background:#7a1f1f;border:1px solid #f0a08f;color:#fff">&#10005;</div>'
  '<div class="hint" style="bottom:auto;top:446px;left:150px">Drag to move · &#8635; to turn</div>'
  '<div class="tray"><div class="tabs"><span class="on">All</span><span>Buildings</span><span>Defences</span><span>Decor</span><span>Upgrades</span></div><div class="cards">'
  + ''.join(f'<div class="card{" on" if on else ""}"><img src="{u("thumb_" + t + ".png")}"><b>{n}</b><i>{coin}{p}</i></div>' for t, n, p, on in cards) + '</div></div>')
ups = [('Island size', 'Medium: room for twice as much', '10,000', 'Small → Medium'), ('Treasure Vault', 'Keeps more of your gold safe', '6,000', 'Level 1 → 2'),
       ('Cannon Towers', 'Longer range, faster reload', '5,000', 'Level 1 → 2'), ('Lighthouse', 'Sail home in one tap, from anywhere', '4,000', 'Level 1 → 2'), ('Roof colours', 'Red, blue, green or slate', '500', 'Paint')]
FR['3 Upgrades'] = ('c_build.png', '<div style="position:absolute;inset:0;background:rgba(0,10,16,.55)"></div><div class="res" style="top:60px;padding:16px 18px 18px"><div class="lbl" style="color:var(--brass)">Gary\'s Haven</div>'
  '<div style="font-family:var(--display);font-weight:800;font-size:24px;margin:4px 0 10px">Upgrades</div>'
  + ''.join(f'<div class="row" style="align-items:center;text-align:left"><span><b style="font-size:15px;color:var(--text)">{n}</b> <span style="font-size:11px;color:var(--brass);letter-spacing:.08em">{lv.upper()}</span><br><span style="font-size:13px;color:var(--muted)">{d}</span></span>'
            f'<span style="flex:0 0 auto;padding:6px 10px;border-radius:8px;background:linear-gradient(#f1d897,#c99a45);color:#1d1406;font-weight:700;font-size:13px">{coin}{p}</span></div>' for n, d, p, lv in ups)
  + '<div style="margin-top:12px;font-size:13px;color:var(--muted)">All prices are examples</div></div>')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    for name, (bgf, html) in FR.items():
        pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({u(bgf)})">{html}</body></html>')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400); pg.screenshot(path=os.path.join(OUT, name + '.png')); print(name, 'ok', flush=True)
    b.close()
