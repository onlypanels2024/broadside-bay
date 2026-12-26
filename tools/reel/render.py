# python3 render.py look | python3 render.py seg A B out.mp4   (needs: http server on 8766 from the repo, with /f -> /tmp/reel)
import sys,subprocess,os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
  b=pw.chromium.launch();p=b.new_page(viewport={'width':1080,'height':1920});er=[];p.on('pageerror',lambda e:er.append(str(e)))
  p.goto('http://127.0.0.1:8768/tools/reel/reel.html');p.wait_for_timeout(500);p.evaluate('document.fonts.ready');N=p.evaluate('N')
  if sys.argv[1]=='look':
    for t in map(float,sys.argv[2].split(',')):p.evaluate(f'seek({round(t*30)})');p.wait_for_timeout(120);p.screenshot(path=f'/tmp/reel/look_{t:05.2f}.jpg',type='jpeg',quality=90)
  else:
    a,z,o=int(sys.argv[2]),min(N,int(sys.argv[3])),sys.argv[4]
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-g','30','-color_range','tv','-movflags','+faststart',o+'.tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(a,z):p.evaluate(f'seek({i})');f.stdin.write(p.screenshot(type='jpeg',quality=95))
    f.stdin.close();assert f.wait()==0;os.rename(o+'.tmp.mp4',o)
  print(N,er);b.close()
