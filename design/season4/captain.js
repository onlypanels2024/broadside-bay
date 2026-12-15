// Season 4 design: create your captain. A dressed-up captain built from parts the player picks:
// skin tone, face, hair and colour, beard, hat, coat and colours, and extras (eye patch, parrot, hook, peg leg, earring, cutlass).
// The captain stands at the wheel of the player's ship. Design stage only: not used by the game yet.
function captainKit(){if(window.__CK)return window.__CK;const K={};
  const nz=(x,y,s)=>{const h=(a,b)=>{const t=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return t-Math.floor(t);};const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v;};
  // woven cloth and leather grain, so coats and boots aren't flat plastic
  const weave=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),id=x.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const o=(j*128+i)*4,w=((i>>1)+(j>>1))%2?232:206,n=nz(i*.2,j*.2,3)*30;id.data[o]=id.data[o+1]=id.data[o+2]=w+n-15;id.data[o+3]=255;}
    x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,6);return t;})();
  const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),id=x.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const o=(j*128+i)*4,n=nz(i*.15,j*.15,7)*.6+nz(i*.6,j*.6,9)*.4;id.data[o]=id.data[o+1]=id.data[o+2]=170+n*80;id.data[o+3]=255;}
    x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;})();
  const cache={};const cloth=(col,rough)=>cache['c'+col]||(cache['c'+col]=std({color:L(col),map:weave,bumpMap:weave,bumpScale:.004,roughness:rough||.9}));
  const leather=(col)=>cache['l'+col]||(cache['l'+col]=std({color:L(col),map:grain,bumpMap:grain,bumpScale:.006,roughness:.6}));
  const plain=(col,o)=>cache['p'+col+JSON.stringify(o||{})]||(cache['p'+col+JSON.stringify(o||{})]=std(Object.assign({color:L(col),roughness:.6},o||{})));
  const GOLD=plain('#e3b54a',{metalness:1,roughness:.3}),SILVER=plain('#c9ccd2',{metalness:1,roughness:.3}),IRON=plain('#3b3d42',{metalness:.8,roughness:.45}),WOOD=plain('#6b4a2e',{roughness:.8});
  K.SKIN=['#f3d2b8','#e8b98f','#c98e62','#a86c43','#7d4b2c','#5a3520'];K.HAIR=['#1e1612','#3d2716','#6e4524','#a7713a','#d9b26a','#8a8a86','#e8e4dc','#8c2a1c'];
  K.COAT=['#7a1e22','#1f3a5f','#2f4a2c','#2a2a2e','#5a2a5e','#8a6a3a','#e9e1cc'];
  const add=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const lathe=(pts,seg,ts,tl)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg||28,ts||0,tl||TAU);
  // a limb between two points
  const limb=(g,a,b,r0,r1,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=add(g,new THREE.CylinderGeometry(r1,r0,d.length(),14),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    add(g,new THREE.SphereGeometry(Math.max(r0,r1)*.98,14,10),m,...b);return o;};
  // ---- one captain from a list of choices ----
  K.make=(o)=>{o=Object.assign({skin:2,body:'m',hair:'long',hairCol:1,beard:'full',hat:'tricorn',coat:'long',coatCol:0,trim:'gold',shirt:'#efe8d8',pants:'#3a2c22',boots:'#2a1c14',extras:[]},o||{});
    const g=new THREE.Group(),F=o.body==='f',sk=plain(K.SKIN[o.skin],{roughness:.55}),hm=plain(K.HAIR[o.hairCol],{roughness:.75}),cm=cloth(K.COAT[o.coatCol]),tr=o.trim==='silver'?SILVER:GOLD,X=o.extras||[];
    const sw=F?.9:1;// shoulders a little narrower for a woman captain
    // legs and boots (peg leg replaces the right lower leg)
    [-1,1].forEach(s=>{const peg=X.includes('pegleg')&&s>0;limb(g,[s*.11,.95,0],[s*.12,.52,.02],.085,.075,cloth(o.pants,.85));
      if(peg){limb(g,[s*.12,.52,.02],[s*.12,.06,.02],.05,.035,WOOD);add(g,new THREE.CylinderGeometry(.04,.04,.04,10),IRON,s*.12,.03,.02);add(g,new THREE.TorusGeometry(.06,.015,6,14),IRON,s*.12,.5,.02).rotation.x=Math.PI/2;}
      else{const bt=add(g,lathe([[0,0],[.075,0],[.08,.06],[.072,.38],[.088,.46],[.09,.5],[0,.5]],18),leather(o.boots),s*.12,0,0);const toe=add(g,new THREE.SphereGeometry(.075,14,10),leather(o.boots),s*.12,.045,.08);toe.scale.set(1,.6,1.5);
        add(g,new THREE.BoxGeometry(.16,.025,.26),leather('#1a120c'),s*.12,.012,.05);}});
    // body: shirt, waistcoat, belt with buckle, sash
    const torso=add(g,lathe([[0,.92],[.16,.92],[.17,1.0],[.16*sw+.0,1.12],[.185*sw,1.28],[.19*sw,1.38],[.15*sw,1.46],[.06,1.5],[0,1.5]],28),cloth(o.coat==='shirt'?o.shirt:'#5a4030'));torso.scale.z=.72;
    if(o.coat!=='shirt'){for(let i=0;i<5;i++)add(g,new THREE.SphereGeometry(.014,8,6),tr,0,1.02+i*.085,.13);}
    const belt=add(g,new THREE.TorusGeometry(.172,.025,6,28),leather('#2a1a10'),0,.99,0);belt.rotation.x=Math.PI/2;belt.scale.y=.72;add(g,new THREE.BoxGeometry(.07,.055,.02),tr,0,.99,.13);
    if(F||o.sash){const sa=add(g,new THREE.TorusGeometry(.175,.03,6,28),cloth('#9a2a2a'),0,1.04,0);sa.rotation.x=Math.PI/2;sa.scale.y=.72;}
    // long coat open at the front, flaring to the knees, with turned-back cuffs, lapels, gold trim and buttons
    if(o.coat==='long'||o.coat==='short'){const lo=o.coat==='long'?.42:.82;const cg=lathe([[.12,lo],[.27,lo],[.24,lo+.2],[.2,.95],[.19*sw,1.1],[.205*sw,1.3],[.2*sw,1.4],[.15*sw,1.48],[.08,1.52]],30,Math.PI/2+.42,TAU-.84);
      const co=add(g,cg,Object.assign(cm.clone(),{side:THREE.DoubleSide}));co.scale.z=.78;const hem=add(g,new THREE.TorusGeometry(.27,.012,5,30,TAU-.84),tr,0,lo+.01,0);hem.rotation.set(Math.PI/2,0,Math.PI/2+.42);hem.scale.y=.78;
      [-1,1].forEach(s=>{const lp=add(g,new THREE.BoxGeometry(.06,.36,.015),cloth(K.COAT[o.coatCol]==='#e9e1cc'?'#7a1e22':'#e9e1cc'),s*.085,1.3,.135);lp.rotation.z=s*.18;
        for(let i=0;i<4;i++)add(g,new THREE.SphereGeometry(.016,8,6),tr,s*.11,1.05+i*.09,.14);});
      const col=add(g,new THREE.TorusGeometry(.1,.035,8,20,Math.PI*1.2),cm,0,1.48,-.01);col.rotation.set(Math.PI/2+.4,0,Math.PI*-.1);}
    if(o.coat==='waistcoat'){for(let i=0;i<5;i++)add(g,new THREE.SphereGeometry(.015,8,6),tr,0,1.0+i*.09,.135);const wc=add(g,lathe([[.17,.95],[.172,1.1],[.19*sw,1.3],[.17*sw,1.42],[.1,1.48]],28,Math.PI/2+.25,TAU-.5),Object.assign(cm.clone(),{side:THREE.DoubleSide}));wc.scale.z=.76;}
    // shirt collar and ruffle
    add(g,new THREE.CylinderGeometry(.06,.075,.06,14),cloth(o.shirt),0,1.53,0);if(o.coat!=='shirt'){const rf=add(g,new THREE.ConeGeometry(.05,.14,10),cloth(o.shirt),0,1.42,.12);rf.rotation.x=Math.PI;}
    // arms: sleeves with cuffs, hands; left hand on hip, right arm free (hook replaces the right hand)
    const sl=o.coat==='long'||o.coat==='short'?cm:cloth(o.shirt);
    const ARM=[[-1,[-.21*sw,1.42,0],[-.27,1.18,-.02],[-.2,.98,.08]],[1,[.21*sw,1.42,0],[.27,1.16,.06],[.25,.94,.16]]];
    ARM.forEach(([s,sh,el,wr])=>{limb(g,sh,el,.062,.058,sl);limb(g,el,wr,.056,.05,sl);if(o.coat==='long'||o.coat==='short'){const cf=add(g,new THREE.CylinderGeometry(.068,.062,.07,14),cloth(K.COAT[o.coatCol]==='#e9e1cc'?'#7a1e22':'#e9e1cc'),...wr);cf.lookAt(new THREE.Vector3(...el).add(new THREE.Vector3(...el).sub(new THREE.Vector3(...wr))));cf.rotateX(Math.PI/2);}
      const hd=new THREE.Vector3(...wr).add(new THREE.Vector3(...wr).sub(new THREE.Vector3(...el)).setLength(.06));
      if(s>0&&X.includes('hook')){const hk=add(g,new THREE.TorusGeometry(.045,.012,6,14,Math.PI*1.3),SILVER,hd.x,hd.y-.03,hd.z);hk.rotation.y=Math.PI/2;add(g,new THREE.CylinderGeometry(.035,.04,.05,10),WOOD,hd.x,hd.y+.02,hd.z);}
      else{const h=add(g,new THREE.SphereGeometry(.048,14,10),sk,hd.x,hd.y,hd.z);h.scale.set(.8,1.1,.6);const th=add(g,new THREE.SphereGeometry(.018,8,6),sk,hd.x+s*-.02,hd.y+.01,hd.z+.03);th.scale.set(1,1.6,1);}});
    // head: jaw, cheeks, nose, brow, ears, eyes with irises, mouth
    const H=new THREE.Group();H.position.set(0,1.69,0);g.add(H);add(H,new THREE.CylinderGeometry(.05,.06,.1,12),sk,0,-.1,0);
    const sk2=add(H,new THREE.SphereGeometry(.12,28,22),sk,0,.02,0);sk2.scale.set(.88,1.05,.95);const jaw=add(H,new THREE.SphereGeometry(.1,22,16),sk,0,-.04,.02);jaw.scale.set(.85,.75,.95);
    const nose=add(H,new THREE.SphereGeometry(.022,12,10),sk,0,.0,.115);nose.scale.set(.9,1.5,1.2);const nb=add(H,new THREE.CylinderGeometry(.01,.016,.05,8),sk,0,.025,.108);nb.rotation.x=.35;
    const brow=add(H,new THREE.BoxGeometry(.13,.018,.03),sk,0,.055,.09);brow.rotation.x=-.2;
    [-1,1].forEach(s=>{const ear=add(H,new THREE.SphereGeometry(.024,10,8),sk,s*.105,.01,-.005);ear.scale.set(.5,1,.8);
      const pat=s<0&&X.includes('eyepatch');if(pat){const p=add(H,new THREE.CylinderGeometry(.03,.03,.012,16),plain('#141414'),s*.04,.035,.104);p.rotation.x=Math.PI/2;const st=add(H,new THREE.TorusGeometry(.122,.006,5,30),plain('#141414'),0,.045,0);st.rotation.set(Math.PI/2-.25,0,.25);}
      else{const e=add(H,new THREE.SphereGeometry(.017,12,10),plain('#f4f1ea',{roughness:.3}),s*.04,.032,.098);e.scale.set(1,.7,.5);add(H,new THREE.SphereGeometry(.0085,10,8),plain(['#3a2a1a','#2a5a7a','#3a6a3a'][o.skin%3],{roughness:.2}),s*.04,.032,.106);
        const lid=add(H,new THREE.SphereGeometry(.019,12,8,0,TAU,0,Math.PI/2),sk,s*.04,.034,.096);lid.scale.set(1,.5,.55);lid.rotation.x=-.25;}
      const eb=add(H,new THREE.BoxGeometry(.04,.009,.012),hm,s*.042,.058,.105);eb.rotation.z=-s*.12;});
    add(H,new THREE.BoxGeometry(.04,.006,.01),plain('#7a3a30'),0,-.05,.107);
    if(X.includes('earring'))add(H,new THREE.TorusGeometry(.012,.003,6,12),GOLD,.11,-.02,0);
    // hair
    const hairCap=(cut)=>{const c=add(H,new THREE.SphereGeometry(.128,26,18,0,TAU,0,cut),hm,0,.03,-.008);c.scale.set(.92,1.05,1);return c;};
    if(o.hair!=='bald'&&o.hat!=='bandana'||o.hair!=='bald')hairCap(Math.PI*.42);
    if(o.hair==='long'){const bk=add(H,new THREE.SphereGeometry(.13,22,16,Math.PI*.15,Math.PI*.7,Math.PI*.3,Math.PI*.45),hm,0,.0,-.0);bk.rotation.y=Math.PI;bk.scale.set(.95,1.3,1);
      const tail=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-.02,-.12),new THREE.Vector3(0,-.12,-.15),new THREE.Vector3(0,-.26,-.14)]);add(H,new THREE.TubeGeometry(tail,12,.03,10),hm);add(H,new THREE.TorusGeometry(.03,.01,6,12),cloth('#141414'),0,-.04,-.13).rotation.x=1.2;}
    if(o.hair==='braids')[-1,1].forEach(s=>{for(let i=0;i<9;i++)add(H,new THREE.SphereGeometry(.024-i*.0012,10,8),hm,s*.1,-.04-i*.04,-.02+i*.004);});
    if(o.hair==='bun')add(H,new THREE.SphereGeometry(.055,16,12),hm,0,.08,-.11);
    if(o.hair==='curly')for(let i=0;i<26;i++){const a=i/26*TAU,yy=.0+(i%3)*.04;add(H,new THREE.SphereGeometry(.035,10,8),hm,Math.cos(a)*.11,yy,Math.sin(a)*.1-.01);}
    // beard and moustache
    if(o.beard==='full'||o.beard==='braided'){const bd=add(H,new THREE.SphereGeometry(.1,20,16,0,TAU,Math.PI*.45,Math.PI*.55),hm,0,-.01,.025);bd.scale.set(.95,1.25,1.05);
      if(o.beard==='braided')for(let i=0;i<5;i++)add(H,new THREE.SphereGeometry(.022-i*.002,10,8),hm,0,-.16-i*.035,.07);}
    if(o.beard==='goatee'){const gt=add(H,new THREE.ConeGeometry(.03,.07,12),hm,0,-.115,.085);gt.rotation.x=Math.PI;}
    if(o.beard!=='none'&&o.beard!=='stubble'){const mu=add(H,new THREE.TorusGeometry(.032,.011,8,16,Math.PI),hm,0,-.03,.11);mu.rotation.z=Math.PI;}
    if(o.beard==='stubble'){const st=add(H,new THREE.SphereGeometry(.102,20,14,0,TAU,Math.PI*.5,Math.PI*.5),plain(K.HAIR[o.hairCol],{roughness:.9,transparent:true,opacity:.45}),0,-.03,.022);st.scale.set(.86,.8,.97);}
    // hats
    const hatM=leather('#1c1612');
    if(o.hat==='tricorn'){const br=new THREE.CylinderGeometry(.26,.26,.012,48,1),p=br.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z);if(r>.13)p.setY(i,p.getY(i)+Math.pow(Math.max(0,Math.cos(3*(a-Math.PI/2))),2)*(r-.13)*.9);}br.computeVertexNormals();
      add(H,br,hatM,0,.11,0);add(H,new THREE.CylinderGeometry(.11,.125,.1,24),hatM,0,.16,0);const tg=new THREE.TorusGeometry(.26,.006,5,60),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i),a=Math.atan2(y,x),r=Math.hypot(x,y);tp.setZ(i,tp.getZ(i)-Math.pow(Math.max(0,Math.cos(3*(-a-Math.PI/2))),2)*(r-.13)*.9);}
      const t2=add(H,tg,o.trim==='silver'?SILVER:GOLD,0,.118,0);t2.rotation.x=Math.PI/2;}
    if(o.hat==='bicorne'){const bc=add(H,new THREE.CylinderGeometry(.24,.24,.03,40,1,false,0,Math.PI),hatM,0,.13,0);bc.rotation.set(Math.PI/2,Math.PI/2,0);bc.scale.set(1,1,.5);const tb=add(H,new THREE.TorusGeometry(.24,.008,5,40,Math.PI),tr,0,.13,0);tb.rotation.y=Math.PI/2;tb.scale.set(1,.5,1);
      add(H,new THREE.SphereGeometry(.03,10,8),plain('#c8302a'),0,.2,.04);}
    if(o.hat==='bandana'){const bn=add(H,new THREE.SphereGeometry(.132,26,16,0,TAU,0,Math.PI*.48),cloth(o.bandCol||'#9a2a2a'),0,.03,-.005);bn.scale.set(.93,1.05,1);for(let i=0;i<14;i++)add(H,new THREE.SphereGeometry(.008,6,4),cloth('#f0e8d8'),Math.cos(i)*.09,.08+Math.sin(i*3)*.03,Math.sin(i)*.09);
      [[-.03,-.1],[.03,-.12]].forEach(([dx,dy],i)=>{const tl=add(H,new THREE.BoxGeometry(.04,.12,.01),cloth(o.bandCol||'#9a2a2a'),dx,dy+.06,-.13);tl.rotation.z=i?.3:-.25;});}
    if(o.hat==='cavalier'){const cb=add(H,new THREE.CylinderGeometry(.27,.27,.012,48),hatM,0,.11,0);cb.rotation.z=.12;add(H,new THREE.CylinderGeometry(.115,.125,.13,24),hatM,0,.18,0);add(H,new THREE.TorusGeometry(.12,.012,6,24),tr,0,.13,0).rotation.x=Math.PI/2;
      const fc=new THREE.CatmullRomCurve3([new THREE.Vector3(-.1,.16,.02),new THREE.Vector3(-.2,.3,-.05),new THREE.Vector3(-.12,.42,-.18),new THREE.Vector3(.05,.4,-.28)]);const fe=add(H,new THREE.TubeGeometry(fc,24,.028,8),plain(o.feather||'#e8e2d4',{roughness:.9}));fe.scale.set(1,1,.35);}
    // extras: cutlass on the hip, flintlock in the belt, parrot on the shoulder
    if(X.includes('cutlass')||!X.length){const S=new THREE.Group();S.position.set(-.2,.92,.04);S.rotation.set(.2,0,-.35);g.add(S);add(S,new THREE.BoxGeometry(.035,.5,.02),leather('#2a1a10'),0,-.25,0);add(S,new THREE.BoxGeometry(.012,.06,.012),tr,0,-.5,0);
      add(S,new THREE.CylinderGeometry(.012,.012,.1,8),leather('#3a2414'),0,.05,0);const gd=add(S,new THREE.TorusGeometry(.04,.008,6,14,Math.PI),tr,0,.08,.0);gd.rotation.y=Math.PI/2;add(S,new THREE.SphereGeometry(.016,8,6),tr,0,.11,0);}
    if(X.includes('pistol')){const P=new THREE.Group();P.position.set(.08,.99,.15);P.rotation.set(0,0,1.2);g.add(P);add(P,new THREE.CylinderGeometry(.012,.012,.2,8),IRON,0,.08,0);add(P,new THREE.BoxGeometry(.03,.09,.03),WOOD,.0,-.04,0).rotation.z=.5;}
    if(X.includes('parrot')){const P=new THREE.Group();P.position.set(.2*sw,1.5,-.02);g.add(P);const pc=o.parrotCol||'#2fa84a';const b=add(P,new THREE.SphereGeometry(.05,16,12),plain(pc,{roughness:.6}),0,.05,0);b.scale.set(.9,1.3,1);
      add(P,new THREE.SphereGeometry(.034,14,10),plain(pc,{roughness:.6}),0,.13,.02);const bk=add(P,new THREE.ConeGeometry(.012,.035,8),plain('#2a2a2a'),0,.12,.055);bk.rotation.x=Math.PI/2+.6;
      [-1,1].forEach(s=>{add(P,new THREE.SphereGeometry(.006,6,4),plain('#111'),s*.02,.14,.045);const w=add(P,new THREE.SphereGeometry(.035,12,8),plain('#c8302a',{roughness:.6}),s*.04,.05,-.01);w.scale.set(.4,1.2,1);});
      const tl=add(P,new THREE.BoxGeometry(.03,.14,.01),plain('#2f6ad0',{roughness:.6}),0,-.06,-.04);tl.rotation.x=.4;}
    g.userData.h=1.95;return g;};
  // ---- the ship's wheel the captain stands at ----
  K.wheel=()=>{const g=new THREE.Group();add(g,new THREE.BoxGeometry(.12,.75,.12),WOOD,0,.375,0);const W=new THREE.Group();W.position.set(0,.85,.08);g.add(W);add(W,new THREE.TorusGeometry(.32,.025,8,32),WOOD).rotation.y=0;
    for(let i=0;i<8;i++){const a=i/8*TAU,sp=add(W,new THREE.CylinderGeometry(.014,.018,.82,8),WOOD,0,0,0);sp.rotation.z=a;add(W,new THREE.CylinderGeometry(.018,.012,.1,8),WOOD,Math.sin(a)*-.44,Math.cos(a)*.44,0).rotation.z=a;}
    add(W,new THREE.CylinderGeometry(.06,.06,.08,14),GOLD,0,0,0).rotation.x=Math.PI/2;return g;};
  // small renderer for the creator screen (see-through background)
  K.portrait=(cap,w,h,cam)=>{if(!K.R){const cv=document.createElement('canvas');const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.1;R.setClearColor(0,0);R.shadowMap.enabled=true;
      const S=new THREE.Scene();S.add(new THREE.HemisphereLight(0xe8f2ff,0x5a4a38,.75));const k=new THREE.DirectionalLight(0xfff0dc,1.5);k.position.set(2,4,3);k.castShadow=true;S.add(k);const rim=new THREE.DirectionalLight(0x9fd0ff,.9);rim.position.set(-3,2,-3);S.add(rim);
      K.R={R,S,cv,cam:new THREE.PerspectiveCamera(30,1,.05,50)};}
    const T=K.R;T.cv.width=w;T.cv.height=h;T.R.setSize(w,h,false);T.R.setViewport(0,0,w,h);T.cam.aspect=w/h;T.cam.updateProjectionMatrix();T.S.add(cap);T.cam.position.set(...cam[0]);T.cam.lookAt(...cam[1]);T.R.render(T.S,T.cam);const u=T.cv.toDataURL('image/png');T.S.remove(cap);return u;};
  window.__CK=K;return K;}
