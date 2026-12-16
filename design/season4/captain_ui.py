# Season 4 design: the "Create your captain" screen, in the game's style.
# usage: python3 design/season4/captain_ui.py PICS_DIR BACKGROUND.png OUT.png   (PICS_DIR holds cap_*.png and face_*.png)
import os, sys, base64, importlib.util
spec = importlib.util.spec_from_file_location('h', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dive_hud.py'))
src = open(spec.origin).read().split('def top(')[0].replace('IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)', '')
ns = {'__file__': spec.origin}; exec(src, ns); CSS = ns['CSS']
from playwright.sync_api import sync_playwright
PICS, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FEM = len(sys.argv) > 4 and sys.argv[4] == 'female'   # Gary 16 Dec: players choose a male or a female captain
u = lambda f: 'data:image/png;base64,' + base64.b64encode(open(f if os.path.isabs(f) else os.path.join(PICS, f), 'rb').read()).decode()
CSS += """
.tabs{position:absolute;left:12px;right:12px;top:468px;display:flex;gap:5px}.tabs span{flex:1;text-align:center;padding:7px 0;border-radius:12px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);border:1px solid rgba(214,178,98,.25);background:rgba(8,24,32,.7)}
.tabs span.on{color:#1d1406;background:linear-gradient(#f1d897,#c99a45);border-color:transparent}
.sheet{position:absolute;left:0;right:0;bottom:0;top:506px;background:rgba(7,26,36,.94);border-top:1px solid rgba(214,178,98,.35);padding:12px 14px}
.opts{display:flex;gap:8px}.opt{flex:1;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(214,178,98,.25);overflow:hidden;text-align:center}.opt.on{border:2px solid var(--brass-hi);box-shadow:0 0 12px rgba(241,216,151,.4)}
.opt img{width:100%;height:62px;object-fit:cover;object-position:50% 8%;display:block;background:#2a3a44}.opt b{display:block;font-size:12px;padding:3px 0 5px}
.sw{display:flex;gap:9px;margin:2px 0 8px}.sw i{width:28px;height:28px;border-radius:50%;display:block;border:2px solid rgba(255,255,255,.15)}.sw i.on{border-color:var(--brass-hi);box-shadow:0 0 0 2px rgba(241,216,151,.35)}
.lab{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin:2px 0 6px}
"""
skins = ['#f3d2b8', '#e8b98f', '#c98e62', '#a86c43', '#7d4b2c', '#5a3520']
coats = ['#7a1e22', '#1f3a5f', '#2f4a2c', '#2a2a2e', '#5a2a5e', '#8a6a3a', '#e9e1cc']
html = (f'<div style="position:absolute;inset:0;background:linear-gradient(rgba(6,20,28,.35),rgba(6,20,28,.75))"></div>'
  '<div class="big" style="top:18px;font-size:24px;color:var(--parch)">CREATE YOUR CAPTAIN</div>'
  f'<img src="{u("cap_6.png" if FEM else "cap_0.png")}" style="position:absolute;left:105px;top:56px;height:410px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55))">'
  '<div class="panel" style="left:14px;top:70px;width:118px"><div class="lbl">Name</div><div class="val" style="font-size:15px">' + ('Captain Anne' if FEM else 'Captain Gary') + '</div></div>'
  '<div style="position:absolute;left:14px;top:136px;display:flex;flex-direction:column;gap:6px">' + ''.join(f'<span style="width:92px;padding:7px 0;text-align:center;border-radius:14px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;' + ('color:#1d1406;background:linear-gradient(#f1d897,#c99a45)' if on else 'color:var(--muted);border:1px solid rgba(214,178,98,.35);background:rgba(8,24,32,.7)') + f'">{t}</span>' for t, on in [('Male', not FEM), ('Female', FEM)]) + '</div>'
  '<div class="rbtn small" style="right:16px;top:74px;width:54px;height:54px;font-size:18px">&#8635;</div><div class="tag" style="right:12px;top:132px;font-size:10px">Turn</div>'
  '<div class="tabs"><span>Face</span><span>Hair</span><span>Beard</span><span class="on">Hat</span><span>Coat</span><span>Extras</span></div>'
  '<div class="sheet"><div class="lab">Hat</div><div class="opts">'
  + ''.join(f'<div class="opt{" on" if i == 0 else ""}"><img src="{u(f"face_{k}.png")}"><b>{n}</b></div>' for i, (k, n) in enumerate([(6, 'Tricorn'), (7, 'Bicorne'), (8, 'Cavalier'), (9, 'Bandana')] if FEM else [(0, 'Tricorn'), (2, 'Bicorne'), (1, 'Cavalier'), (3, 'Bandana')]))
  + '</div><div class="lab" style="margin-top:8px">Skin</div><div class="sw">' + ''.join(f'<i style="background:{c}"{" class=on" if i == (3 if FEM else 2) else ""}></i>' for i, c in enumerate(skins))
  + '</div><div class="lab">Coat colour</div><div class="sw">' + ''.join(f'<i style="background:{c}"{" class=on" if i == 0 else ""}></i>' for i, c in enumerate(coats))
  + '</div><div class="cta" style="margin-top:2px;padding:12px;text-align:center">SET SAIL</div></div>')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({u(BG)})">{html}</body></html>')
    pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400); pg.screenshot(path=OUT); b.close()
print('ok')
