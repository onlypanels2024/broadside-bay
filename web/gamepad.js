/* ================= game controller (PS4 / PS5 / Xbox pad) =================
   Does nothing until a pad button is pressed. Touch and keyboard switch it off again.
   Sailing: stick or d-pad steer · R2 or Cross fire · L1 swap cannons · Square use (dock, dig, dive...) · Triangle quests · R1 chat · Options menu
   Panels: d-pad or stick move · Cross choose · Circle back · L1/R1 tabs · right stick scroll (or turn the ship in the shipwright; L2/R2 zoom) */
const GP={on:false,seen:false,b:[],p:[],el:null,id:'',rect:null,box:null,rep:0,dir:'',fire:false,armed:false,hold:false,cx:0,cy:0,stick:false,actT:0,act:null};
// the island builder and the dive only exist from Season 4 on
const gpDive=()=>typeof DV!=='undefined'&&DV.on,gpIsl=()=>typeof ISLV!=='undefined'&&ISLV.mode;
// the words on screen follow the controller in your hands: Xbox and most PC pads say RT / LB / X, PlayStation pads say R2 / L1 / Square
const gpXbox=p=>!!p&&!/054c|playstation|dualshock|dualsense/i.test(p.id||'');
const gpSay=t=>t&&GP.xbox?t.replace(/\bR2\b/g,'RT').replace(/\bL1\b/g,'LB').replace(/\bSquare\b/g,'X').replace(/\bCross\b/g,'A'):t;
const TUT_GP=['Steer and sail with the left stick. Head out of the harbour.','Hold R2 to shoot your front cannon. Sink the target ahead of you!','Ships also have cannons along each side. Press L1 to switch to them.','Turn so the target is beside you, then hold R2 to fire a broadside!',null,'Sail back into the harbour and press Square to dock.','Buy an upgrade with your gold. Pick Sails and press Cross.'];
const GPB={X:0,O:1,SQ:2,TR:3,L1:4,R1:5,L2:6,R2:7,OPT:9,UP:12,DN:13,LF:14,RT:15};
const gpCur=document.createElement('div');gpCur.id='gpcur';gpCur.hidden=true;document.body.appendChild(gpCur);
function gpPad(){let l=[];try{l=navigator.getGamepads?[...navigator.getGamepads()]:[];}catch(e){}l=l.filter(p=>p&&p.connected);return l.find(p=>p.mapping==='standard')||l[0]||null;}
function gpSet(on){if(GP.on===on)return;GP.on=on;GP.xbox=on&&gpXbox(gpPad());document.body.classList.toggle('gp',on);document.body.classList.toggle('gpx',GP.xbox);
  if(on){$('hint').textContent=gpSay('Left stick to steer · R2 to fire · L1 switches cannons');if(MODE==='story'&&story.tut&&TUT_GP[story.step])$('objective').textContent=gpSay(TUT_GP[story.step]);}
  else{gpFocus(null);gpCur.hidden=true;if(joy&&joy.id==='gp')joy=null;if(GP.fire){GP.fire=false;firing=false;}if(gpDive())DV.steer=null;gpAct(null);}}
addEventListener('pointerdown',e=>{if(e.isTrusted)gpSet(false);},true);
addEventListener('keydown',e=>{if(e.isTrusted)gpSet(false);},true);
// a pad that drops out mid-battle pauses the game
addEventListener('gamepaddisconnected',()=>{if(GP.on&&!gpPad()){const was=state;gpSet(false);if(was==='play'&&!gpDive()&&!gpIsl()){openMenu();showBanner('Controller disconnected');}}});
const gpShown=e=>e&&!e.hidden&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
function gpBox(){const o=[...document.querySelectorAll('.overlay')].filter(gpShown);if(o.length){const z=e=>+getComputedStyle(e).zIndex||0;return o.reduce((a,b)=>z(b)>=z(a)?b:a);}
  if(gpDive())return gpShown($('dend'))?$('dend'):null;
  if(gpIsl())return $('islpanel');
  if(gpShown($('chatbox')))return $('chatbox');return null;}
const gpItems=box=>[...box.querySelectorAll('button,summary,input,select,a[href]:not(.getqr),[role=button]')].filter(e=>!e.disabled&&gpShown(e));
function gpFocus(e){if(GP.el&&GP.el!==e)GP.el.classList.remove('gpf');GP.el=e;if(!e)return;GP.id=e.id;e.classList.add('gpf');e.scrollIntoView({block:'nearest',inline:'nearest'});GP.rect=e.getBoundingClientRect();}
const gpMid=r=>[r.left+r.width/2,r.top+r.height/2];
// panels are often redrawn after a choice, so find the same button again, or the one nearest to where it was
function gpKeep(box){const same=GP.box===box;GP.box=box;if(same&&GP.el&&box.contains(GP.el)&&!GP.el.disabled&&gpShown(GP.el)){if(!GP.el.classList.contains('gpf'))GP.el.classList.add('gpf');return;}
  const L=gpItems(box);if(!L.length){gpFocus(null);return;}
  let e=null;if(same&&GP.rect){e=GP.id&&L.find(x=>x.id===GP.id);if(!e){const [x,y]=gpMid(GP.rect),d=q=>{const [a,b]=gpMid(q.getBoundingClientRect());return Math.hypot(a-x,b-y);};e=L.reduce((a,b)=>d(b)<d(a)?b:a);}}
  gpFocus(e||L.find(x=>x.classList.contains('btn')&&!x.classList.contains('ghost'))||L[0]);}
function gpMove(box,dir){const L=gpItems(box);if(!GP.el||!L.includes(GP.el)){gpKeep(box);return;}
  const a=GP.el.getBoundingClientRect(),h=dir==='l'||dir==='r',s=dir==='l'||dir==='u'?-1:1;let best=null,bd=1e9;
  for(const e of L){if(e===GP.el)continue;const b=e.getBoundingClientRect(),[ax,ay]=gpMid(a),[bx,by]=gpMid(b);
    const fwd=h?(s>0?b.left-a.right:a.left-b.right):(s>0?b.top-a.bottom:a.top-b.bottom);if(fwd<-4)continue;
    const gap=h?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right);
    const off=h?Math.abs(by-ay):Math.abs(bx-ax);if(h&&gap>0)continue;
    const d=Math.max(0,fwd)+gap*2+off*.3;if(d<bd){bd=d;best=e;}}
  if(best)gpFocus(best);}
function gpBack(box){
  if(gpIsl()&&box===$('islpanel')){if(ISLV.place)$('islcancel').click();else $('islclose').click();return;}
  if(box===$('chatbox')){box.hidden=true;return;}
  const no={coopov:'coopno',duelov:'duelno'}[box.id];if(no){$(no).click();return;}
  dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape'}));}
function gpTab(box,s){const L=[...box.querySelectorAll('.tab')].filter(gpShown);if(L.length<2)return;const i=L.findIndex(t=>t.classList.contains('on'));const t=L[(i+s+L.length)%L.length];t.click();gpFocus(t);}
function gpScroll(v,dt){let e=GP.el||GP.box;while(e&&e!==document.body){if(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.scrollTop+=v*900*dt;return;}e=e.parentElement;}}
// the one thing Square does right now gets the Square badge
function gpAct(e){if(GP.act===e)return;if(GP.act)GP.act.classList.remove('gpact');GP.act=e;if(e)e.classList.add('gpact');}
const GP_ACTS=['dock','divebtn','dig','islbtn','islhome','fixbtn'];
function gpRumble(kind){if(!GP.on||!buzzOn)return;const p=gpPad(),v=p&&p.vibrationActuator;if(!v||!v.playEffect)return;const k=kind==='heavy'?[320,1,.7]:kind==='medium'?[160,.55,.5]:[70,0,.35];
  try{const r=v.playEffect('dual-rumble',{startDelay:0,duration:k[0],strongMagnitude:k[1],weakMagnitude:k[2]});if(r&&r.catch)r.catch(()=>{});}catch(e){}}
{const phone=buzz;buzz=k=>{if(GP.on)gpRumble(k);else phone(k);};}
function gpTick(dt){const p=gpPad();if(!p)return;
  GP.p=GP.b;GP.b=p.buttons.map((b,i)=>i===6||i===7?b.value>.35||b.pressed:b.pressed);
  const B=GP.b,hit=i=>B[i]&&!GP.p[i],dz=(x,y)=>{const m=Math.hypot(x||0,y||0);if(m<.18)return[0,0];const k=Math.min(1,(m-.18)/.77)/m;return[x*k,y*k];};
  const [lx,ly]=dz(p.axes[0],p.axes[1]),[rx,ry]=dz(p.axes[2],p.axes[3]);
  const px=(B[GPB.RT]?1:0)-(B[GPB.LF]?1:0),py=(B[GPB.DN]?1:0)-(B[GPB.UP]?1:0);
  if(!GP.on){if(!B.some((b,i)=>b&&!GP.p[i])&&Math.hypot(lx,ly)<.5)return;audio();gpSet(true);const bx=gpBox();if(bx){gpKeep(bx);GP.armed=false;GP.hold=true;return;}}   // the first press only wakes the pad
  const box=gpBox();
  // a button held while a panel closes must be let go before it fires
  if(!B[GPB.X]&&!B[GPB.R2])GP.armed=!box;else if(box)GP.armed=false;
  const sail=state==='play'&&!box&&!gpDive()&&!gpIsl();
  if(sail){gpFocus(null);GP.box=null;gpCur.hidden=true;
    let x=lx,y=ly;if(px||py){const m=Math.hypot(px,py);x=px/m;y=py/m;}
    const m=Math.hypot(x,y);if(m>.02){if(!joy||joy.id==='gp')joy={id:'gp',ox:0,oy:0,dx:x*60,dy:y*60};$('hint').hidden=true;}else if(joy&&joy.id==='gp')joy=null;
    const f=GP.armed&&(B[GPB.X]||B[GPB.R2]);if(f)firing=true;else if(GP.fire)firing=false;GP.fire=f;fb.classList.toggle('on',f);
    GP.actT-=dt;if(GP.actT<=0){GP.actT=.15;gpAct(GP_ACTS.map(i=>$(i)).find(e=>gpShown(e)&&!e.disabled)||null);}
    if(hit(GPB.L1))toggleAim();
    if(hit(GPB.OPT)){$('menubtn').click();return;}
    if(hit(GPB.SQ)&&GP.act&&gpShown(GP.act)){GP.act.click();return;}
    if(hit(GPB.TR)&&gpShown($('qchip'))){$('qchip').click();return;}
    if(hit(GPB.R1)&&gpShown($('chatbtn')))$('chatbtn').click();
    return;}
  if(joy&&joy.id==='gp')joy=null;if(GP.fire){GP.fire=false;firing=false;fb.classList.remove('on');}gpAct(null);
  if(gpDive()&&!box){let x=lx,y=ly;if(px||py){const m=Math.hypot(px,py);x=px/m;y=py/m;}DV.steer=x||y?{x,y}:null;
    if(hit(GPB.X)&&!$('dgrab').disabled)$('dgrab').click();if(hit(GPB.TR))$('drise').click();return;}
  if(!box)return;
  gpKeep(box);
  const isl=gpIsl()&&box===$('islpanel');
  if(isl){if(lx||ly){if(gpCur.hidden){GP.cx=innerWidth/2;GP.cy=innerHeight/2;}GP.stick=true;GP.cx=Math.max(0,Math.min(innerWidth,GP.cx+lx*innerWidth*.45*dt));GP.cy=Math.max(0,Math.min(innerHeight,GP.cy+ly*innerWidth*.45*dt));gpCur.hidden=false;
      gpCur.style.left=GP.cx+'px';gpCur.style.top=GP.cy+'px';if(ISLV.place)islTap(GP.cx,GP.cy);}
    if(px||py){GP.stick=false;gpCur.hidden=true;}
    if(ISLV.place){if(hit(GPB.L1))$('islrotl').click();if(hit(GPB.R1))$('islrotr').click();if(hit(GPB.X)&&GP.stick){$('islok').click();return;}}
    else if(hit(GPB.X)&&GP.stick){islTap(GP.cx,GP.cy);return;}
  }else gpCur.hidden=true;
  // d-pad (and stick) steps, repeating while held
  let dir='';const sx=isl?0:lx,sy=isl?0:ly;if(px)dir=px>0?'r':'l';else if(py)dir=py>0?'d':'u';else if(Math.max(Math.abs(sx),Math.abs(sy))>.5)dir=Math.abs(sx)>Math.abs(sy)?(sx>0?'r':'l'):(sy>0?'d':'u');
  if(GP.hold){if(!dir)GP.hold=false;dir='';}
  if(dir){if(dir!==GP.dir){gpMove(box,dir);GP.rep=.38;}else{GP.rep-=dt;if(GP.rep<=0){GP.rep=.12;gpMove(box,dir);}}}GP.dir=dir;
  if(showcase){view.yaw+=rx*2.4*dt;view.pitch+=ry*1.6*dt;if(rx||ry)view.idle=0;clampV();if(B[GPB.R2])viewZoom(1-dt*.9);if(B[GPB.L2])viewZoom(1+dt*.9);}
  else if(ry)gpScroll(ry,dt);
  if(!isl){if(hit(GPB.L1))gpTab(box,-1);if(hit(GPB.R1))gpTab(box,1);}
  if(hit(GPB.X)&&GP.el){const e=GP.el;if(e.tagName==='INPUT')e.focus();else e.click();return;}
  if(hit(GPB.O)||hit(GPB.OPT)&&box.id==='menuov')gpBack(box);}

