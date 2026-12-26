# Makes console/BroadsideBay_controller_test.html: the whole game in one file, offline, to try on a computer or TV.
# Built from src-artifact.html, so it has no Firebase: it can't touch anyone's online progress.
import re,base64,glob,json
s=open('src-artifact.html').read()
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
s,n=re.subn(r'<script src="https://cdnjs[^>]*three\.min\.js"></script>\n<script src="[^"]*GLTFLoader\.js"></script>',
 lambda m:'<script>'+open('www/vendor/three.min.js').read()+'</script>\n<script>'+open('www/vendor/GLTFLoader.js').read()+'</script>',s);assert n==1
s,n=re.subn(r'<link rel="preconnect"[^>]*>\n<link rel="stylesheet" href="https://fonts[^>]*>\n','',s);assert n==1
F=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%('Cinzel' if 'cinzel' in f else 'Barlow Semi Condensed',re.search(r'-(\d00)-',f)[1],b(f)) for f in sorted(glob.glob('www/fonts/*.woff2')))
s=s.replace('<style>','<style>\n'+F,1)
snd={f[len('www/snd/'):-4]:b(f) for f in glob.glob('www/snd/*/*.mp3')}
mdl={f.split('/')[-1]:b(f) for f in glob.glob('www/models/*.glb')}
pre='<script>window.__snd='+json.dumps(snd)+';window.__mdl='+json.dumps(mdl)+';window.__bin=t=>{const a=atob(t),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer;};</script>\n'
a='fetch(`snd/${inst}/${noteName(m)}.mp3`).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})';assert s.count(a)==1
s=s.replace(a,'new Promise(r=>r(__bin(__snd[inst+"/"+noteName(m)])))')
s,n=re.subn(r'new THREE\.GLTFLoader\(\)\.load\(',"((u,ok,p,bad)=>{try{new THREE.GLTFLoader().parse(__bin(__mdl[u.split('/').pop()]),'',ok,bad);}catch(e){if(bad)bad(e);}})(",s);assert n==3
i=s.index('<canvas id="c"');s=s[:i]+pre+s[i:]
s='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>\n'+s+'</body></html>'
open('console/BroadsideBay_controller_test.html','w').write(s);print(len(s)//1000,'KB')
