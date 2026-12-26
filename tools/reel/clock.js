// a clock the camera can step: normal until __film(true), then time only moves with __step(ms)
(()=>{const rNow=performance.now.bind(performance),RD=Date,rST=setTimeout.bind(window),rRAF=requestAnimationFrame.bind(window);let on=false,p0=0,v=0,q=[],id=1,tm=[];
const D0=RD.parse('2027-01-12T11:00:00Z')-RD.now();                       // no Christmas snow, so the reel does not go out of date
const now=()=>on?p0+v:rNow();const base=RD.now()-rNow();
class D extends RD{constructor(...a){if(a.length)super(...a);else super(base+now()+D0);}static now(){return Math.round(base+now()+D0);}}
window.Date=D;performance.now=now;
window.requestAnimationFrame=f=>{if(!on)return rRAF(t=>on?q.push(f):f(now()));q.push(f);return id++;};
window.setTimeout=(f,ms=0,...a)=>{if(!on)return rST(f,ms,...a);tm.push({t:v+ms,f:()=>f(...a)});return 1e9+id++;};
window.__film=x=>{p0=now();v=0;on=x;if(!x){const l=q;q=[];l.forEach(f=>rRAF(f));}};
window.__step=ms=>{v+=ms;const d=tm.filter(t=>t.t<=v);tm=tm.filter(t=>t.t>v);d.forEach(t=>t.f());const l=q;q=[];l.forEach(f=>f(now()));};})();
