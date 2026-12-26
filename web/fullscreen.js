/* ================= full screen (browser version): a button on the title screen, a line in the menu, and the F key ================= */
const FS=(()=>{const d=document,r=d.documentElement;const can=!!((d.fullscreenEnabled||d.webkitFullscreenEnabled)&&(r.requestFullscreen||r.webkitRequestFullscreen));
  const is=()=>!!(d.fullscreenElement||d.webkitFullscreenElement);
  const upd=()=>{const on=is();$('fstog').hidden=$('fsbtn').hidden=!can;$('fsv').textContent=on?'On':'Off';$('fsbtnl').textContent=on?'Exit full screen':'Full screen';};
  // a browser only allows this from a click or key press, not from a game controller
  const go=async()=>{if(!can)return;const pad=GP.on;try{if(is())await (d.exitFullscreen||d.webkitExitFullscreen).call(d);else await (r.requestFullscreen||r.webkitRequestFullscreen).call(r);}
    catch(e){showBanner(pad?'Press F on the keyboard or click for full screen':'Full screen was blocked by the browser');}};
  ['fullscreenchange','webkitfullscreenchange'].forEach(e=>d.addEventListener(e,upd));
  $('fstog').onclick=$('fsbtn').onclick=()=>{audio();go();};
  addEventListener('keydown',e=>{if(e.code!=='KeyF'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||''))return;go();});
  upd();return{can,is,go};})();

