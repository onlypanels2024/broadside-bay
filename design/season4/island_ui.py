# Season 4 design: the "Your Island" screen (what you have built, what the next stage adds), in the game's style.
# usage: python3 design/season4/island_ui.py BACKGROUND.png OUT.png
import os, sys, base64, importlib.util
spec = importlib.util.spec_from_file_location('h', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dive_hud.py'))
src = open(spec.origin).read().split('def top(')[0].replace('IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)', '')
ns = {'__file__': spec.origin}; exec(src, ns); CSS = ns['CSS']
from playwright.sync_api import sync_playwright
BG, OUT = sys.argv[1], sys.argv[2]
rows = [('Treasure Vault', 'Keeps your gold safe', 'built'), ('Lighthouse', 'Sail home in one tap', 'built'), ('Harbour', 'Moor and switch your ships', 'built'),
        ('Cannon Towers', 'Fire on enemies that come close', 'next'), ('Fortress Walls', 'Your flag on the keep', 'next'), ('Shipyard', 'Build new ships here', 'next')]
li = ''.join(f'<div class="row" style="align-items:center;text-align:left"><span><b style="font-size:15px;color:{"var(--text)" if st=="built" else "var(--brass-hi)"}">{n}</b><br><span style="font-size:13px;color:var(--muted)">{d}</span></span>'
             f'<span style="font-size:12px;font-weight:700;letter-spacing:.12em;color:{"#7fe3a0" if st=="built" else "var(--brass)"}">{"BUILT" if st=="built" else "STAGE 3"}</span></div>' for n, d, st in rows)
html = (f'<div style="position:absolute;inset:0;background:rgba(0,10,16,.5)"></div><div class="res" style="top:70px;padding:18px 20px 20px">'
        '<div class="lbl" style="color:var(--brass)">Your island</div><div style="font-family:var(--display);font-weight:800;font-size:25px;margin:4px 0 2px">Harbour Town</div>'
        '<div style="display:flex;gap:6px;justify-content:center;margin:8px 0 10px">' + ''.join(f'<i style="width:54px;height:6px;border-radius:3px;background:{c};display:block"></i>' for c in ['#d6b262', '#d6b262', 'rgba(255,255,255,.15)']) + '</div>'
        '<div style="font-size:13px;color:var(--muted);margin-bottom:6px">Stage 2 of 3</div>' + li +
        '<div class="cta" style="margin-top:16px">BUILD SEA FORTRESS</div><div style="margin-top:8px;font-size:13px;color:var(--muted)">25,000 gold · example price</div></div>')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    bg = 'data:image/png;base64,' + base64.b64encode(open(BG, 'rb').read()).decode()
    pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({bg})">{html}</body></html>')
    pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400); pg.screenshot(path=OUT); b.close()
print('ok')
