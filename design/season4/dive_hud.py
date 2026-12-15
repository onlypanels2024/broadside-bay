# Season 4 design: puts the planned dive controls (air, depth, treasure, steer pad, GRAB / RISE / DIVE) over the
# dive pictures from preview.py, in the game's own fonts and colours, at the size of an upright phone.
# usage: python3 design/season4/dive_hud.py IN_DIR OUT_DIR    
import os, sys, base64
from playwright.sync_api import sync_playwright
IN, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
# the game's own font files, embedded so the picture page can always use them
_FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'www', 'fonts')
_f = lambda n: 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(_FD, n), 'rb').read()).decode()
CSS = f"""
@font-face{{font-family:Cinzel;font-weight:600;src:url({_f('cinzel-latin-600-normal.woff2')})}}
@font-face{{font-family:Cinzel;font-weight:800;src:url({_f('cinzel-latin-800-normal.woff2')})}}
@font-face{{font-family:'Barlow Semi Condensed';font-weight:600;src:url({_f('barlow-semi-condensed-latin-600-normal.woff2')})}}
@font-face{{font-family:'Barlow Semi Condensed';font-weight:700;src:url({_f('barlow-semi-condensed-latin-700-normal.woff2')})}}
:root{{--display:"Cinzel",serif;--body:"Barlow Semi Condensed",sans-serif;--brass:#d6b262;--brass-hi:#f1d897;--parch:#efe4c8;--muted:#a9c0c8;--text:#eef5f7}}
*{{box-sizing:border-box;margin:0}} body{{width:400px;height:800px;overflow:hidden;position:relative;font-family:var(--body);color:var(--text);background:#000 center/cover no-repeat}}
.panel{{position:absolute;background:rgba(8,24,32,.74);border:1px solid rgba(214,178,98,.38);border-radius:10px;padding:7px 11px;box-shadow:0 6px 18px rgba(0,0,0,.4)}}
.lbl{{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}}
.val{{font-family:var(--display);font-weight:800;font-size:19px;line-height:1.05;color:var(--text)}}
.bar{{height:9px;border-radius:5px;background:rgba(0,0,0,.5);border:1px solid rgba(160,230,255,.45);overflow:hidden;margin-top:5px;width:118px}}
.fill{{height:100%;background:linear-gradient(90deg,#2a9fd0,#8ff0ff)}}
.fill.low{{background:linear-gradient(90deg,#8a1a12,#ff5a40)}}
.rbtn{{position:absolute;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:var(--display);font-weight:800;letter-spacing:.14em;
  border:2px solid var(--brass);background:radial-gradient(circle at 40% 32%,#3b4a52,#151d22 62%,#090d10);box-shadow:inset 0 0 0 6px rgba(214,178,98,.18),0 8px 24px rgba(0,0,0,.55);color:var(--brass-hi)}}
.rbtn::before{{content:"";position:absolute;inset:14px;border-radius:50%;border:1px dashed rgba(214,178,98,.4)}}
.small{{width:64px;height:64px;font-size:11px;border-width:1px;color:var(--parch)}} .small::before{{display:none}}
.up{{width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:13px solid var(--brass-hi);margin-bottom:4px}}
.hot{{box-shadow:0 0 0 4px rgba(255,90,64,.55),0 0 30px rgba(255,90,64,.8),inset 0 0 0 6px rgba(214,178,98,.18)}}
.pad{{position:absolute;left:34px;bottom:40px;width:118px;height:118px;border-radius:50%;border:2px solid rgba(239,228,200,.35);background:rgba(8,24,32,.25)}}
.pad i{{position:absolute;left:38px;top:24px;width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f1d897,#a88a45);box-shadow:0 4px 12px rgba(0,0,0,.5)}}
.hint{{position:absolute;left:20px;bottom:12px;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:rgba(239,228,200,.85);text-shadow:0 1px 4px #000}}
.big{{position:absolute;left:0;right:0;text-align:center;font-family:var(--display);font-weight:800;text-shadow:0 3px 10px rgba(0,0,0,.8)}}
.sub{{position:absolute;left:30px;right:30px;text-align:center;font-size:15px;font-weight:600;color:var(--parch);text-shadow:0 2px 6px #000}}
.mark{{position:absolute;width:62px;height:62px;border-radius:50%;border:2px solid #ffd76a;box-shadow:0 0 18px rgba(255,200,80,.8),inset 0 0 12px rgba(255,200,80,.5)}}
.tag{{position:absolute;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#ffe39a;text-shadow:0 1px 4px #000;white-space:nowrap}}
.vig{{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(150,10,0,.55) 100%)}}
.res{{position:absolute;left:28px;right:28px;top:190px;background:rgba(7,26,36,.92);border:1px solid rgba(214,178,98,.5);border-radius:16px;padding:22px 22px 24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.6)}}
.row{{display:flex;justify-content:space-between;padding:9px 2px;border-bottom:1px solid rgba(214,178,98,.18);font-size:16px;font-weight:600}} .row b{{font-family:var(--display);color:var(--brass-hi)}}
.cta{{margin-top:20px;padding:14px;border-radius:10px;background:linear-gradient(#f1d897,#c99a45);color:#1d1406;font-family:var(--display);font-weight:800;letter-spacing:.16em;font-size:17px}}
"""
def top(air, depth, tre, low=False):
    return (f'<div class="panel" style="left:14px;top:14px"><div class="lbl">Air</div><div class="bar"><div class="fill{" low" if low else ""}" style="width:{air}%"></div></div></div>'
            f'<div class="panel" style="left:164px;top:14px;text-align:center"><div class="lbl">Depth</div><div class="val">{depth} m</div></div>'
            f'<div class="panel" style="right:14px;top:14px;text-align:center"><div class="lbl">Treasure</div><div class="val">{tre}</div></div>')
ctrls = ('<div class="pad"><i></i></div><div class="hint">Drag to steer the bell</div>'
         '<div class="rbtn" style="right:20px;bottom:24px;width:92px;height:92px;font-size:15px">GRAB</div>')
rise = lambda hot='': f'<div class="rbtn small {hot}" style="right:34px;bottom:130px"><div class="up"></div>RISE</div>'
FR = {
 'd_surface': ('1 At the city: Dive', '<div class="panel" style="left:14px;top:14px"><div class="lbl">Hull</div><div style="display:flex;gap:3px;margin-top:5px">'+'<i style="width:15px;height:10px;background:#c8352a;border-radius:2px;display:block"></i>'*5+'</div></div>'
    '<div class="panel" style="left:164px;top:14px;text-align:center"><div class="lbl">Gold</div><div class="val">1,250</div></div>'
    '<div class="big" style="top:150px;font-size:30px;color:#9ff3ff">THE SUNKEN CITY</div><div class="sub" style="top:194px">Your ship is over the lost city. The diving bell is ready.</div>'
    '<div class="rbtn hot" style="right:20px;bottom:24px;width:92px;height:92px;font-size:15px;box-shadow:0 0 0 4px rgba(95,243,255,.45),0 0 30px rgba(95,243,255,.7)">DIVE</div>'
    '<div class="hint">Sail onto the glow, then tap DIVE</div>'),
 'd_descent': ('2 Going down', top(100,41,'0 / 5')+'<div class="big" style="top:640px;font-size:22px;color:var(--parch)">GOING DOWN…</div>'),
 'd_explore': ('3 Exploring the city', top(72,118,'1 / 5')+ctrls+rise()+'<div class="mark" style="left:137px;top:510px"></div><div class="tag" style="left:96px;top:580px">Treasure! Steer over it</div>'),
 'd_grab': ('4 Grabbing the treasure', top(48,104,'2 / 5')+ctrls+rise()+'<div class="big" style="top:110px;font-size:30px;color:#ffe39a">+800 GOLD</div><div class="sub" style="top:150px;color:#d9f4ff">and an Atlantean pearl</div>'),
 'd_rise': ('5 Air running low', '<div class="vig"></div>'+top(12,96,'3 / 5',True)+ctrls+rise('hot')+'<div class="big" style="top:150px;font-size:26px;color:#ff8a70">AIR RUNNING LOW!</div><div class="sub" style="top:190px">Tap RISE to bring the bell back up</div>'),
 'd_up': ('6 Back at the surface', '<div style="position:absolute;inset:0;background:rgba(0,10,16,.45)"></div><div class="res"><div class="lbl" style="color:var(--brass)">The bell is up</div>'
    '<div style="font-family:var(--display);font-weight:800;font-size:26px;margin:6px 0 14px">Treasure Haul</div>'
    '<div class="row"><span>Gold</span><b>+2,400</b></div><div class="row"><span>Atlantean pearls</span><b>3</b></div><div class="row"><span>Relic</span><b>Heart-stone shard</b></div>'
    '<div class="row" style="border:none"><span>Chests found</span><b>3 / 5</b></div><div class="cta">SAIL ON</div></div>'),
}
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 400, 'height': 800}, device_scale_factor=2.7)
    for k, (name, html) in FR.items():
        src = os.path.join(IN, ('d_surface' if k == 'd_up' else k) + '.png')
        bg = 'data:image/png;base64,' + base64.b64encode(open(src, 'rb').read()).decode()
        pg.set_content(f'<html><head><style>{CSS}</style></head><body style="background-image:url({bg})">{html}</body></html>')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
        pg.screenshot(path=os.path.join(OUT, name + '.png')); print(name, 'ok', flush=True)
    b.close()
