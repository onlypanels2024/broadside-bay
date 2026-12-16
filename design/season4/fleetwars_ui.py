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
       '<div class="fl"><span>12,480</span><small>THIS WEEK · ENDS SUN MIDNIGHT</small><span>10,960</span></div>'
       f'<div style="margin-top:6px;font-size:12px;font-weight:700;text-align:center;color:var(--parch)">Fort held by {tag("WLF",RED)} · +10 points every 10 seconds</div></div>'
       f'<div class="feed"><div>{tag("WLF",RED)} Gary sank {tag("IRT",BLUE)} Liam <span style="color:var(--brass-hi)">+50</span></div><div>{tag("IRT",BLUE)} Sven hit the fort</div><div>{tag("WLF",RED)} Fort guard sank {tag("IRT",BLUE)} Ana</div></div>'
       '<div class="panel" style="right:12px;top:132px;text-align:center"><div class="lbl">Your war marks</div><div class="val" style="color:var(--brass-hi)">240</div><div style="font-size:10px;color:var(--muted)">60 more to Silver chest</div></div>'
       '<div class="pad"><i></i></div><div class="hint">Drag to steer</div><div class="rbtn" style="right:20px;bottom:24px;width:92px;height:92px;font-size:15px">FIRE</div>')
PAGE = ('<div style="position:absolute;inset:0;background:rgba(6,20,28,.8)"></div><div style="position:absolute;inset:0;padding:14px 12px;overflow:hidden">'
  '<div class="lbl" style="color:var(--brass)">Season 4 · every week</div><div style="font-family:var(--display);font-weight:800;font-size:26px;margin-bottom:8px">Fort Wars</div>'
  f'<div class="card"><div class="lbl">The Frozen Fort this week</div><div style="margin:6px 0;font-size:14px;font-weight:700">Held by {tag("WLF",RED)} Sea Wolves</div>'
  '<div style="font-size:13px;color:var(--parch);line-height:1.4">Open all week, day and night. Attack it any time with your fleet or on your own. When its fleet is offline, the fort guns and fort guard ships defend it. Whoever has the most war points on Sunday at midnight holds it next week.</div>'
  '<div class="cta" style="margin-top:10px;padding:10px;text-align:center;font-size:14px">SAIL TO THE FORT · 3d 14h left</div></div>'
  '<div class="card"><div class="lbl" style="margin-bottom:6px">Your war marks this week: 240</div><div class="sbar" style="height:10px;background:rgba(0,0,0,.4)"><i style="width:40%;background:linear-gradient(90deg,#c99a45,#f1d897)"></i></div>'
  '<div class="row2"><span>Bronze chest · 100 marks</span><b>1,000 gold ✓</b></div><div class="row2"><span>Silver chest · 300 marks</span><b>2,500 gold + 500 XP</b></div><div class="row2"><span>Gold chest · 600 marks</span><b>5,000 gold + war banner</b></div>'
  '<div style="font-size:11px;color:var(--muted);margin-top:4px">Marks: sink a ship 10 · hit the fort 2 · every minute in the ring 1</div></div>'
  f'<div class="card"><div class="lbl" style="margin-bottom:4px">War points this week</div><div class="row2"><span>1. {tag("WLF",RED)} Sea Wolves</span><b>12,480</b></div><div class="row2"><span>2. {tag("IRT",BLUE)} Iron Tide</span><b>10,960</b></div>'
  f'<div class="row2"><span>3. {tag("KRK","#5b3b78")} Kraken Crew</span><b>6,300</b></div><div style="font-size:11px;color:var(--muted);margin-top:4px">The fleet holding the fort gets 25% more gold at sea all next week.</div></div></div>')
RES = ('<div style="position:absolute;inset:0;background:rgba(0,10,16,.55)"></div><div class="res" style="top:120px;padding:20px">'
  f'<div class="lbl" style="color:var(--brass)">Fort Wars · week 3 is over</div><div style="font-family:var(--display);font-weight:800;font-size:28px;margin:6px 0;color:#ffcf6a">THE FORT IS YOURS</div>'
  f'<div class="fl" style="margin:8px 0 12px"><span>{tag("WLF",RED)} 12,480</span><span style="font-size:12px;color:var(--muted)">to</span><span>10,960 {tag("IRT",BLUE)}</span></div>'
  '<div class="row"><span>Your war marks</span><b>640 · Gold chest</b></div><div class="row"><span>Gold chest</span><b>5,000 gold + war banner</b></div><div class="row"><span>Winning fleet bonus</span><b>+2,000 gold</b></div>'
  '<div class="row"><span>Next week</span><b>+25% gold at sea</b></div><div class="row" style="border:none"><span>Best captain</span><b>Gary · 31 sinkings</b></div><div class="cta">OPEN CHEST</div></div>')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    for name, bg, html in [('1 In battle', GAME, HUD), ('2 Fort Wars page', BG, PAGE), ('3 Weekly result', GAME, RES)]:
        pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({u(bg)})">{html}</body></html>')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400); pg.screenshot(path=os.path.join(OUT, name + '.png')); print(name, 'ok', flush=True)
    b.close()
