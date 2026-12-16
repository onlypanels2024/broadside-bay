# Season 4 design: Fleet Wars screens (in-battle score, the Fleet Wars page, the result), in the game's style.
# usage: python3 design/season4/fleetwars_ui.py GAME_VIEW.png BACKGROUND.png OUT_DIR
import os, sys, base64, importlib.util
spec = importlib.util.spec_from_file_location('h', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dive_hud.py'))
src = open(spec.origin).read().split('def top(')[0].replace('IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)', '')
ns = {'__file__': spec.origin}; exec(src, ns); CSS = ns['CSS']
from playwright.sync_api import sync_playwright
GAME, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(OUT, exist_ok=True)
u = lambda f: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
RED, BLUE = '#c0392b', '#2f5f9e'
CSS += f"""
.score{{position:absolute;left:12px;right:12px;top:12px;background:rgba(8,24,32,.82);border:1px solid rgba(214,178,98,.4);border-radius:12px;padding:8px 10px}}
.sbar{{display:flex;height:12px;border-radius:6px;overflow:hidden;margin:6px 0 4px}}.sbar i{{display:block;height:100%}}
.fl{{display:flex;justify-content:space-between;align-items:center;font-family:var(--display);font-weight:800;font-size:15px}}.fl small{{font-family:var(--body);font-size:11px;color:var(--muted);font-weight:700;letter-spacing:.08em}}
.feed{{position:absolute;left:12px;top:132px;font-size:12px;font-weight:700;line-height:1.6;text-shadow:0 1px 3px #000}}
.card{{background:rgba(8,24,32,.86);border:1px solid rgba(214,178,98,.4);border-radius:12px;padding:12px;margin-bottom:10px}}
.row2{{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(214,178,98,.15);font-size:13px;font-weight:600}}.row2:last-child{{border:none}}.row2 b{{font-family:var(--display);color:var(--brass-hi)}}
.badge{{display:inline-block;padding:2px 7px;border-radius:6px;font-size:11px;font-weight:800;color:#fff}}
"""
tag = lambda t, c: f'<span class="badge" style="background:{c}">{t}</span>'
HUD = (f'<div class="score"><div class="fl"><span style="color:#ff8a7a">{tag("WLF",RED)} Sea Wolves</span><span>Iron Tide {tag("IRT",BLUE)}</span></div>'
       f'<div class="sbar"><i style="width:54%;background:linear-gradient(90deg,#7a1e18,{RED})"></i><i style="width:46%;background:linear-gradient(90deg,{BLUE},#16305a)"></i></div>'
       '<div class="fl"><span>1,240</span><small>WAR ENDS IN 18:42</small><span>1,060</span></div>'
       f'<div style="margin-top:6px;font-size:12px;font-weight:700;text-align:center;color:var(--parch)">Fort held by {tag("WLF",RED)} · +10 points every 10 seconds</div></div>'
       f'<div class="feed"><div>{tag("WLF",RED)} Gary sank {tag("IRT",BLUE)} Liam <span style="color:var(--brass-hi)">+50</span></div><div>{tag("IRT",BLUE)} Sven hit the fort</div><div>{tag("WLF",RED)} Fort cannons hit {tag("IRT",BLUE)} Ana</div></div>'
       '<div class="pad"><i></i></div><div class="hint">Drag to steer</div><div class="rbtn" style="right:20px;bottom:24px;width:92px;height:92px;font-size:15px">FIRE</div>')
PAGE = ('<div style="position:absolute;inset:0;background:rgba(6,20,28,.8)"></div><div style="position:absolute;inset:0;padding:14px 12px;overflow:hidden">'
  '<div class="lbl" style="color:var(--brass)">Season 4</div><div style="font-family:var(--display);font-weight:800;font-size:26px;margin-bottom:8px">Fleet Wars</div>'
  f'<div class="card"><div class="lbl">This week\'s war</div><div class="fl" style="margin:8px 0"><span>{tag("WLF",RED)} Sea Wolves</span><span style="font-size:12px;color:var(--muted)">vs</span><span>Iron Tide {tag("IRT",BLUE)}</span></div>'
  '<div style="font-size:13px;color:var(--parch);line-height:1.4">Battle at the <b>Frozen Fort</b>, Saturday 8 pm. One hour. Sink their ships and hold the fort ring.</div>'
  '<div class="cta" style="margin-top:10px;padding:10px;text-align:center;font-size:14px">SAIL TO THE WAR · 2d 6h</div></div>'
  '<div class="card"><div class="lbl" style="margin-bottom:4px">How to score</div><div class="row2"><span>Sink an enemy fleet ship</span><b>+50</b></div><div class="row2"><span>Hold the fort ring</span><b>+10 / 10 s</b></div>'
  '<div class="row2"><span>Hit the enemy\'s fort</span><b>+5</b></div><div class="row2"><span>Win the war</span><b>+300 season points</b></div></div>'
  f'<div class="card"><div class="lbl" style="margin-bottom:4px">Season standings</div><div class="row2"><span>1. {tag("KRK","#5b3b78")} Kraken Crew</span><b>2,100</b></div><div class="row2"><span>2. {tag("WLF",RED)} Sea Wolves</span><b>1,800</b></div>'
  f'<div class="row2"><span>3. {tag("IRT",BLUE)} Iron Tide</span><b>1,500</b></div><div class="row2"><span>4. {tag("GLD","#d9b23c")} Gold Coast</span><b>900</b></div>'
  '<div style="font-size:12px;color:var(--muted);margin-top:6px">Top 3 fleets when Season 4 ends win the war banner, gold for every member and a Fleet Fort for their islands.</div></div></div>')
RES = ('<div style="position:absolute;inset:0;background:rgba(0,10,16,.55)"></div><div class="res" style="top:120px;padding:20px">'
  f'<div class="lbl" style="color:var(--brass)">The war is over</div><div style="font-family:var(--display);font-weight:800;font-size:30px;margin:6px 0;color:#ffcf6a">VICTORY</div>'
  f'<div class="fl" style="margin:8px 0 12px"><span>{tag("WLF",RED)} 1,620</span><span style="font-size:12px;color:var(--muted)">to</span><span>1,180 {tag("IRT",BLUE)}</span></div>'
  '<div class="row"><span>Gold for you</span><b>+2,000</b></div><div class="row"><span>XP</span><b>+800</b></div><div class="row"><span>Your sinkings</span><b>4</b></div><div class="row"><span>Fleet season points</span><b>+300</b></div>'
  '<div class="row" style="border:none"><span>Best captain</span><b>Gary · 6 sinkings</b></div><div class="cta">BACK TO SEA</div></div>')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    for name, bg, html in [('1 In battle', GAME, HUD), ('2 Fleet Wars page', BG, PAGE), ('3 War result', GAME, RES)]:
        pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({u(bg)})">{html}</body></html>')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400); pg.screenshot(path=os.path.join(OUT, name + '.png')); print(name, 'ok', flush=True)
    b.close()
