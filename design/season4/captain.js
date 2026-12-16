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
  // ==== round 2 (Gary chose to keep building in code): sculpted head, real proportions, draped coat with folds, hands with fingers ====
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),bump=(d,w)=>Math.exp(-(d*d)/(w*w));
  // hair with strands, skin with pores and a little colour in the cheeks
  const strands=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d'),id=x.createImageData(64,256);for(let j=0;j<256;j++)for(let i=0;i<64;i++){const o=(j*64+i)*4,n=nz(i*.9,j*.04,5)*.7+nz(i*2.3,j*.1,6)*.3;const v=120+n*135;id.data[o]=id.data[o+1]=id.data[o+2]=v;id.data[o+3]=255;}
    x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,1);return t;})();
  const pores=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),id=x.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const o=(j*128+i)*4,v=200+nz(i*.5,j*.5,11)*40+nz(i*2,j*2,12)*15;id.data[o]=id.data[o+1]=id.data[o+2]=v;id.data[o+3]=255;}
    x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t;})();
  const skinM=(i)=>cache['s'+i]||(cache['s'+i]=std({color:L(K.SKIN[i]),map:pores,bumpMap:pores,bumpScale:.0015,roughness:.62}));
  const hairM=(i)=>cache['h'+i]||(cache['h'+i]=std({color:L(K.HAIR[i]),map:strands,bumpMap:strands,bumpScale:.004,roughness:.55,side:THREE.DoubleSide}));
  // a sculpted head: brow ridge, eye sockets, cheekbones, nose, lips, jaw and chin shaped from a sphere
  const headGeo=(fem,seed)=>{const geo=new THREE.SphereGeometry(1,72,56),p=geo.attributes.position,jw=fem?.86:1,ns=fem?.8:1+((seed||0)%3)*.08;
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const fr=Math.max(0,z);
      x*=.8;z*=.92;if(y<-.15){const t=(-y-.15);x*=1-.34*t*(2-jw);z+=fr*t*.12;}if(z<0&&y>-.1){z*=1.08;y*=1.03;}
      let d=0;d+=.07*bump(y-.27,.08)*bump(x,.55)*fr;[-1,1].forEach(s=>{d-=.085*bump(x-s*.3,.13)*bump(y-.12,.1)*fr;d+=.05*bump(x-s*.5,.14)*bump(y+.05,.13)*fr;});
      d+=.26*ns*bump(x,.085+.05*cl(-(y-.15),0,.4))*bump(y+.13,.17)*fr*cl((.18-y)*3,0,1);d+=.05*bump(x,.2)*bump(y+.4,.05)*fr;d-=.025*bump(x,.22)*bump(y+.45,.012)*fr;d+=.06*bump(x,.22)*bump(y+.68,.1)*fr;
      const r=Math.hypot(x,y,z);p.setXYZ(i,x+x/r*d,y+y/r*d,z+z/r*d);}geo.computeVertexNormals();return geo;};
  // cloth that hangs in folds (vertical ripples that grow towards the hem)
  const folds=(geo,amp,n,from,to)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),t=cl((to-y)/(to-from),0,1),r=Math.hypot(x,z);if(r<1e-4)continue;
      const f=1+amp*t*(Math.sin(a*n)*.6+Math.sin(a*n*2.3+1)*.25+nz(a*3,y*6,4)*.3-.15);p.setX(i,x*f);p.setZ(i,z*f);}geo.computeVertexNormals();return geo;};
  const hand=(g,pos,dir,sk,curl,s)=>{const H=new THREE.Group();H.position.copy(pos);g.add(H);H.quaternion.setFromUnitVectors(V3(0,-1,0),dir.clone().normalize());
    const pm=add(H,new THREE.BoxGeometry(.075,.08,.032),sk,0,-.04,0);pm.geometry.translate(0,0,0);
    for(let f=0;f<4;f++){const F=new THREE.Group();F.position.set(-.028+f*.019,-.08,0);F.rotation.x=curl;H.add(F);const L1=.035-Math.abs(f-1.5)*.004;add(F,new THREE.CylinderGeometry(.0085,.009,L1,8),sk,0,-L1/2,0);
      const F2=new THREE.Group();F2.position.y=-L1;F2.rotation.x=curl*.8;F.add(F2);add(F2,new THREE.CylinderGeometry(.0075,.0085,L1*.85,8),sk,0,-L1*.42,0);add(F2,new THREE.SphereGeometry(.0076,8,6),sk,0,-L1*.85,0);}
    const T=new THREE.Group();T.position.set(s*.04,-.03,.012);T.rotation.set(.4,0,-s*.7);H.add(T);add(T,new THREE.CylinderGeometry(.01,.011,.045,8),sk,0,-.022,0);add(T,new THREE.SphereGeometry(.0095,8,6),sk,0,-.045,0);return H;};
  // ==== detail pass (Gary: "a good start, but I want more detail") ====
  const cvs=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;};
  const goldVine=(x,x0,y0,len,vert,sc)=>{x.save();x.strokeStyle='#e9c25a';x.fillStyle='#f3d888';x.lineWidth=2.2*sc;x.beginPath();for(let i=0;i<=len;i+=2){const a=Math.sin(i/(9*sc))*4*sc;vert?x.lineTo(x0+a,y0+i):x.lineTo(x0+i,y0+a);}x.stroke();
    for(let i=6;i<len;i+=18*sc){const a=Math.sin(i/(9*sc))*4*sc,s=(Math.floor(i/(18*sc))%2?1:-1);x.beginPath();vert?x.ellipse(x0+a+s*5*sc,y0+i,4*sc,2*sc,s*.6,0,TAU):x.ellipse(x0+i,y0+a+s*5*sc,2*sc,4*sc,s*.6,0,TAU);x.fill();x.beginPath();vert?x.arc(x0+a-s*4*sc,y0+i+6*sc,1.6*sc,0,TAU):x.arc(x0+i+6*sc,y0+a-s*4*sc,1.6*sc,0,TAU);x.fill();}x.restore();};
  // frock coat cloth: wool with gold-embroidered borders down both front edges and round the hem
  const coatTex=(col)=>cache['ct'+col]||(cache['ct'+col]=cvs(1024,1024,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);const id=x.getImageData(0,0,w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,n=(nz(i*.7,j*.7,3)-.5)*22+(((i>>1)+(j>>1))%2?6:-6);id.data[o]+=n;id.data[o+1]+=n;id.data[o+2]+=n;}x.putImageData(id,0,0);
    const band=(x0,y0,bw,bh,vert)=>{x.fillStyle='rgba(0,0,0,.22)';x.fillRect(x0,y0,bw,bh);x.strokeStyle='#d9ad45';x.lineWidth=3;x.strokeRect(x0+3,y0+3,bw-6,bh-6);goldVine(x,vert?x0+bw/2:x0,vert?y0:y0+bh/2,vert?bh:bw,vert,1.3);};
    band(0,0,46,h,true);band(w-46,0,46,h,true);band(0,h-58,w,58,false);for(let k=0;k<7;k++){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(52,h*.18+k*h*.075,26,5);x.fillRect(w-78,h*.18+k*h*.075,26,5);}}));
  // cuff and collar facing with gold lace edging
  const laceTex=(col)=>cache['lt'+col]||(cache['lt'+col]=cvs(256,64,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);x.fillStyle='#d9ad45';x.fillRect(0,0,w,9);x.fillRect(0,h-9,w,9);goldVine(x,0,h/2,w,false,.9);}));
  // brocade waistcoat: damask flowers woven into the cloth
  const brocade=(col)=>cache['br'+col]||(cache['br'+col]=std({map:cvs(256,256,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);x.fillStyle='rgba(230,190,110,.38)';x.strokeStyle='rgba(230,190,110,.45)';x.lineWidth=2;
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const cx=i*64+(j%2)*32+16,cy=j*64+16;for(let p=0;p<6;p++){x.beginPath();x.ellipse(cx+Math.cos(p/6*TAU)*8,cy+Math.sin(p/6*TAU)*8,7,3,p/6*TAU,0,TAU);x.fill();}x.beginPath();x.arc(cx,cy,3,0,TAU);x.stroke();x.beginPath();x.moveTo(cx,cy+12);x.quadraticCurveTo(cx+14,cy+24,cx,cy+34);x.stroke();}}),roughness:.55,metalness:.1}));
  // face colouring: warmer cheeks, nose and ears, shadowed eye sockets, a dark shave line on the men, lines on older faces
  const faceTex=(i,fem,old)=>cache['f'+i+fem+old]||(cache['f'+i+fem+old]=cvs(512,256,(x,w,h)=>{x.fillStyle=K.SKIN[i];x.fillRect(0,0,w,h);const rg=(cx,cy,r,c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);};
    const fx=128;[-1,1].forEach(s=>{rg(fx+s*34,146,30,'rgba(200,70,60,.22)');rg(fx+s*16,118,13,'rgba(60,30,30,.28)');});rg(fx,150,12,'rgba(190,70,60,.22)');rg(fx-128,130,24,'rgba(200,80,70,.15)');rg(fx+128,130,24,'rgba(200,80,70,.15)');
    if(!fem){x.fillStyle='rgba(40,40,50,.16)';x.beginPath();x.ellipse(fx,180,58,30,0,0,TAU);x.fill();}
    if(old){x.strokeStyle='rgba(70,40,30,.28)';x.lineWidth=1.3;for(let k=0;k<3;k++){x.beginPath();x.moveTo(fx-26,92+k*6);x.quadraticCurveTo(fx,88+k*6,fx+26,92+k*6);x.stroke();}[-1,1].forEach(s=>{for(let k=0;k<3;k++){x.beginPath();x.moveTo(fx+s*28,114+k*4);x.lineTo(fx+s*36,112+k*5);x.stroke();}x.beginPath();x.moveTo(fx+s*10,150);x.quadraticCurveTo(fx+s*22,162,fx+s*20,176);x.stroke();});}
    const id=x.getImageData(0,0,w,h);for(let k=0;k<id.data.length;k+=4){const n=(nz((k/4)%w*.9,Math.floor(k/4/w)*.9,13)-.5)*10;id.data[k]+=n;id.data[k+1]+=n;id.data[k+2]+=n;}x.putImageData(id,0,0);}));
  K.make=(o)=>{o=Object.assign({skin:2,body:'m',hair:'long',hairCol:1,beard:'full',hat:'tricorn',coat:'long',coatCol:0,trim:'gold',shirt:'#ece4d2',pants:'#3a2c22',boots:'#221812',extras:[]},o||{});
    const g=new THREE.Group(),F=o.body==='f',sk=skinM(o.skin),hm=hairM(o.hairCol),cm=cloth(K.COAT[o.coatCol]),tr=o.trim==='silver'?SILVER:GOLD,X=o.extras||[],sw=F?.88:1,hip=F?1.06:1;
    const facing=K.COAT[o.coatCol]==='#e9e1cc'?'#7a1e22':'#e8e0cc';
    // legs in breeches, tall boots with turned-down tops and heels (or a wooden peg leg)
    [-1,1].forEach(s=>{const peg=X.includes('pegleg')&&s>0,lx=s*.1*hip;limb(g,[lx,.98,0],[lx+s*.012,.55,.015],.088*hip,.066,cloth(o.pants,.85));
      if(peg){limb(g,[lx+s*.012,.55,.015],[lx+s*.02,.05,.03],.045,.03,WOOD);add(g,new THREE.CylinderGeometry(.035,.03,.05,10),IRON,lx+s*.02,.025,.03);[.5,.42].forEach(yy=>add(g,new THREE.TorusGeometry(.05,.012,6,14),IRON,lx+s*.014,yy,.016).rotation.x=Math.PI/2);}
      else{const bg=new THREE.LatheGeometry([[0,0],[.058,0],[.064,.03],[.06,.09],[.052,.16],[.06,.3],[.066,.44],[.083,.5],[.09,.56],[.086,.58],[0,.58]].map(([a,b])=>new THREE.Vector2(a,b)),22);folds(bg,.05,7,.2,.42);
        add(g,bg,leather(o.boots),lx+s*.012,0,.01);const ft=add(g,new THREE.SphereGeometry(.06,18,12),leather(o.boots),lx+s*.012,.04,.085);ft.scale.set(.92,.62,1.75);add(g,new THREE.BoxGeometry(.11,.03,.25),leather('#140d08'),lx+s*.012,.015,.06);
        add(g,new THREE.BoxGeometry(.07,.05,.06),leather('#140d08'),lx+s*.012,.025,-.06);}});
    // torso with chest and waist, shirt front, waistcoat, belt with buckle, sash with hanging ends
    const torso=add(g,lathe([[0,.93],[.17*hip,.93],[.175*hip,1.0],[.16,1.1],[.17*sw,1.2],[.195*sw,1.32],[.2*sw,1.4],[.17*sw,1.47],[.09,1.52],[.05,1.55],[0,1.55]],32),(o.coat==='shirt'?cloth(o.shirt):brocade(o.vest||'#5b3a26')));torso.scale.z=.7;
    if(F){[-1,1].forEach(s=>{const b=add(g,new THREE.SphereGeometry(.07,16,12),torso.material,s*.065,1.33,.09);b.scale.set(1,.85,.8);});}
    const shirtF=add(g,new THREE.BoxGeometry(.12,.3,.02),cloth(o.shirt),0,1.35,.128);for(let i=0;i<6;i++)add(g,new THREE.TorusGeometry(.02,.008,5,10,Math.PI),cloth(o.shirt),0,1.44-i*.025,.14).rotation.z=Math.PI;
    if(o.coat!=='shirt')for(let i=0;i<5;i++)add(g,new THREE.SphereGeometry(.012,8,6),tr,.04,1.02+i*.07,.122);
    const belt=add(g,new THREE.TorusGeometry(.178*hip,.028,8,32),leather('#2a1a10'),0,.98,0);belt.rotation.x=Math.PI/2;belt.scale.y=.7;const bk=add(g,new THREE.TorusGeometry(.03,.009,6,4),tr,0,.98,.128);bk.rotation.z=Math.PI/4;
    const sash=cloth(o.sashCol||'#8e2424');const sa=add(g,new THREE.TorusGeometry(.182*hip,.035,8,32),sash,0,1.03,0);sa.rotation.x=Math.PI/2;sa.scale.y=.7;[[-.11,.0],[-.14,.06]].forEach(([dx,rz],i)=>{const e=add(g,new THREE.BoxGeometry(.05,.22-i*.04,.012),sash,dx,.9-i*.02,.1);e.rotation.z=rz+.1;});
    // frock coat: open front, wide skirts with a back vent hanging in folds, deep turned-back cuffs, collar and lapels, gold edging and buttons
    if(o.coat==='long'||o.coat==='short'){const lo=o.coat==='long'?.4:.8;const cg=lathe([[.15,lo],[.3*hip,lo],[.27*hip,lo+.18],[.215*hip,.92],[.2,1.02],[.2*sw,1.18],[.215*sw,1.32],[.215*sw,1.41],[.17*sw,1.49],[.1,1.54]],48,Math.PI/2+.36,TAU-.72);folds(cg,.09,9,lo,.98);
      const cmD=std({map:coatTex(K.COAT[o.coatCol]),bumpMap:weave,bumpScale:.003,roughness:.85});const co=add(g,cg,cmD);co.scale.z=.76;const lin=add(g,cg,std({color:L(o.lining||(o.coatCol===6?'#7a1e22':'#c9a24a')),roughness:.35,metalness:.15,side:THREE.BackSide}));lin.scale.set(.995,1,.755);
      const hemG=new THREE.TorusGeometry(.3*hip,.01,5,48,TAU-.72);const hem=add(g,hemG,tr,0,lo+.012,0);hem.rotation.set(Math.PI/2,0,Math.PI/2+.36);hem.scale.y=.76;
      [-1,1].forEach(s=>{const ed=add(g,new THREE.BoxGeometry(.012,1.5-lo-.08,.012),tr,s*.08,(lo+1.5)/2-.02,.17);ed.rotation.z=-s*.04;const lp=add(g,new THREE.BoxGeometry(.065,.3,.012),cm,s*.095,1.33,.145);add(g,new THREE.BoxGeometry(.008,.3,.014),tr,s*.128,1.33,.15).rotation.z=s*.22;lp.rotation.set(-.15,s*.25,s*.22);
        for(let i=0;i<5;i++)add(g,new THREE.SphereGeometry(.0135,10,8),tr,s*.115,1.0+i*.075,.152);const pk=add(g,new THREE.BoxGeometry(.13,.05,.02),cm,s*.17,.86,.14);pk.rotation.y=s*.4;add(g,new THREE.BoxGeometry(.13,.008,.022),tr,s*.17,.885,.141).rotation.y=s*.4;});
      const col=add(g,new THREE.TorusGeometry(.1,.032,10,24,Math.PI*1.15),cm,0,1.5,-.015);col.rotation.set(Math.PI/2+.5,0,-Math.PI*.075);}
    if(o.coat==='waistcoat'){const wc=add(g,folds(lathe([[.178,.9],[.178,1.0],[.2*sw,1.3],[.18*sw,1.42],[.1,1.5]],32,Math.PI/2+.22,TAU-.44),.02,6,.9,1.2),Object.assign(cm.clone(),{side:THREE.DoubleSide}));wc.scale.z=.74;
      for(let i=0;i<6;i++)add(g,new THREE.SphereGeometry(.012,8,6),tr,.035,.98+i*.07,.128);}
    // arms: upper arm, bent elbow, forearm; sleeves with deep cuffs; hands with fingers (hook on the right if chosen)
    const sl=o.coat==='long'||o.coat==='short'?cm:cloth(o.shirt),cuff=o.coat==='long'||o.coat==='short';
    const ARMS=[[-1,V3(-.215*sw,1.44,0),V3(-.285,1.2,-.03),V3(-.25,1.0,.07),.9],[1,V3(.215*sw,1.44,0),V3(.29,1.19,.02),V3(.3,.97,.08),.35]];
    ARMS.forEach(([s,sh,el,wr,curl])=>{add(g,new THREE.SphereGeometry(.064,16,12),sl,sh.x,sh.y-.015,sh.z);limb(g,sh.toArray(),el.toArray(),.07,.06,sl);limb(g,el.toArray(),wr.toArray(),.062,.052,sl);
      if(cuff){const c=add(g,new THREE.CylinderGeometry(.078,.068,.09,18,1,true),std({map:laceTex(facing),roughness:.8,side:THREE.DoubleSide}),0,0,0);c.position.copy(wr).addScaledVector(el.clone().sub(wr).normalize(),.03);c.quaternion.setFromUnitVectors(V3(0,1,0),el.clone().sub(wr).normalize());
        for(let k=0;k<3;k++)add(g,new THREE.SphereGeometry(.009,6,4),tr,c.position.x+s*.06,c.position.y+(k-1)*.022,c.position.z+.03);}
      const ruf=add(g,new THREE.ConeGeometry(.055,.05,14,1,true),Object.assign(cloth(o.shirt).clone(),{side:THREE.DoubleSide}),0,0,0);ruf.position.copy(wr).addScaledVector(wr.clone().sub(el).normalize(),.015);ruf.quaternion.setFromUnitVectors(V3(0,1,0),el.clone().sub(wr).normalize());
      const hp=wr.clone().addScaledVector(wr.clone().sub(el).normalize(),.03);
      if(s>0&&X.includes('hook')){const hk=add(g,new THREE.TorusGeometry(.04,.011,8,16,Math.PI*1.35),SILVER,hp.x,hp.y-.07,hp.z);hk.rotation.y=Math.PI/2;add(g,new THREE.CylinderGeometry(.03,.036,.06,12),WOOD,hp.x,hp.y-.01,hp.z);}
      else hand(g,hp,wr.clone().sub(el),sk,curl,s);});
    // head and neck
    const H=new THREE.Group();H.position.set(0,1.7,.005);g.add(H);add(H,new THREE.CylinderGeometry(.048,.058,.12,16),sk,0,-.115,-.005);
    const hd=add(H,headGeo(F,o.skin),std({map:faceTex(o.skin,F,!!o.old),bumpMap:pores,bumpScale:.0015,roughness:.6}),0,0,0);hd.scale.setScalar(.112);
    [-1,1].forEach(s=>{const ear=add(H,new THREE.SphereGeometry(.026,12,10),sk,s*.09,-.005,-.012);ear.scale.set(.42,1,.72);ear.rotation.y=s*.3;
      const pat=s<0&&X.includes('eyepatch');if(pat){const p=add(H,new THREE.SphereGeometry(.03,16,10,0,TAU,0,Math.PI*.4),plain('#141414',{roughness:.5}),s*.029,.016,.084);p.rotation.x=Math.PI/2;const st=add(H,new THREE.TorusGeometry(.105,.004,5,40),plain('#141414'),0,.03,-.005);st.rotation.set(Math.PI/2-.3,0,.3);}
      else{const e=add(H,new THREE.SphereGeometry(.0145,16,12),plain('#f1ede4',{roughness:.25}),s*.029,.014,.081);add(H,new THREE.SphereGeometry(.0075,12,10),plain(['#3a2614','#28536e','#3b5d33','#4a3020'][(o.skin+o.hairCol)%4],{roughness:.15}),s*.029,.014,.0925);
        add(H,new THREE.SphereGeometry(.0035,8,6),plain('#050505',{roughness:.1}),s*.029,.014,.0965);const ul=add(H,new THREE.SphereGeometry(.0158,14,8,0,TAU,0,Math.PI*.45),sk,s*.029,.016,.081);ul.rotation.x=.35;
        const ll=add(H,new THREE.SphereGeometry(.0152,14,8,0,TAU,Math.PI*.62,Math.PI*.38),sk,s*.029,.013,.081);}
      const eb=add(H,new THREE.BoxGeometry(.03,.007,.012),hm,s*.03,.035,.094);eb.rotation.set(-.2,0,-s*(F?.05:.14));});
    const lips=add(H,new THREE.TorusGeometry(.016,.0055,6,16,Math.PI),plain(F?'#a0504a':'#8a5048',{roughness:.5}),0,-.05,.093);lips.rotation.z=Math.PI;lips.scale.y=.5;
    if(X.includes('earring'))add(H,new THREE.TorusGeometry(.011,.0028,6,14),GOLD,.093,-.035,-.008);
    // hair: a full shell with strands, plus the chosen cut
    const shell=(phiLen,scl)=>{const s2=add(H,new THREE.SphereGeometry(.118,40,26,0,TAU,0,phiLen),hm,0,.012,-.012);s2.scale.set(.86*(scl||1),1.02,1.0);return s2;};
    if(o.hair!=='bald'){shell(Math.PI*(o.hair==='short'?.34:.37));const sb=add(H,new THREE.SphereGeometry(.12,36,22,Math.PI*.2,Math.PI*.6,Math.PI*.3,Math.PI*.4),hm,0,.0,-.008);sb.rotation.y=Math.PI;sb.scale.set(.9,1.1,1);}
    if(o.hair==='long'){const tail=new THREE.CatmullRomCurve3([V3(0,-.01,-.11),V3(0,-.1,-.135),V3(0,-.22,-.13),V3(.005,-.3,-.12)]);const tg=new THREE.TubeGeometry(tail,20,.028,12);add(H,tg,hm);add(H,new THREE.TorusGeometry(.027,.009,6,14),cloth('#141414'),0,-.04,-.125).rotation.x=1.25;}
    // a woman captain's long hair falls over her shoulders (Gary 16 Dec: male or female captains)
    if(o.hair==='long'&&F)[-1,1].forEach(s=>{const c=new THREE.CatmullRomCurve3([V3(s*.085,.0,-.02),V3(s*.1,-.12,-.01),V3(s*.12,-.25,.02),V3(s*.13,-.36,.04)]);const tg=new THREE.TubeGeometry(c,24,.032,12),tp=tg.attributes.position;
      for(let i=0;i<tp.count;i++){const t=Math.floor(i/13)/24,c0=c.getPoint(t),f=1-t*.45;tp.setXYZ(i,c0.x+(tp.getX(i)-c0.x)*f*.7,c0.y+(tp.getY(i)-c0.y)*f,c0.z+(tp.getZ(i)-c0.z)*f*1.2);}tg.computeVertexNormals();add(H,tg,hm);});
    if(o.hair==='braids')[-1,1].forEach(s=>{for(let i=0;i<10;i++){const b=add(H,new THREE.SphereGeometry(.021-i*.0011,12,8),hm,s*(.085-i*.003),-.03-i*.034,-.03+i*.006);b.rotation.z=(i%2?.5:-.5);b.scale.set(1,1.25,1);}add(H,new THREE.TorusGeometry(.012,.004,6,10),GOLD,s*.056,-.37,.03).rotation.x=Math.PI/2;});
    if(o.hair==='bun'){add(H,new THREE.SphereGeometry(.05,20,14),hm,0,.06,-.105);add(H,new THREE.TorusGeometry(.05,.008,6,20),hm,0,.06,-.105).rotation.y=.8;}
    if(o.hair==='curly'){const cv=add(H,new THREE.SphereGeometry(.13,48,32,0,TAU,0,Math.PI*.4),hm,0,.012,-.018),p=cv.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.16*Math.abs(Math.sin(x*140+nz(y*60,z*60,8)*6)*Math.sin(z*140+y*90));p.setXYZ(i,x*f,y*f,z*f);}cv.geometry.computeVertexNormals();cv.scale.set(.9,1,1);}
    if(o.hair==='bald'){const bs=add(H,new THREE.SphereGeometry(.12,30,20,Math.PI+.35,Math.PI-.7,Math.PI*.4,Math.PI*.2),hm,0,.0,-.01);bs.scale.set(.88,1,1);}
    // beards
    const beard=(len)=>{const bg=new THREE.SphereGeometry(.105,40,28,0,TAU,Math.PI*.57,Math.PI*.43),p=bg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z<-.02){p.setZ(i,z*.35);}const f=1+.08*nz(x*120,y*120,9);p.setXYZ(i,p.getX(i)*f,(y<-.06?y*len:y)*f,p.getZ(i)*f);}bg.computeVertexNormals();const b=add(H,bg,hm,0,-.012,.012);b.scale.set(.86,1,1);return b;};
    if(o.beard==='full')beard(1.25);if(o.beard==='braided'){beard(1.15);for(let i=0;i<6;i++)add(H,new THREE.SphereGeometry(.02-i*.0018,12,8),hm,0,-.15-i*.03,.07-i*.004);add(H,new THREE.TorusGeometry(.012,.004,6,10),SILVER,0,-.33,.05).rotation.x=Math.PI/2;}
    if(o.beard==='goatee'){const gt=add(H,new THREE.ConeGeometry(.028,.075,14),hm,0,-.11,.07);gt.rotation.x=Math.PI+.25;}
    if(o.beard!=='none'&&o.beard!=='stubble'){[-1,1].forEach(s=>{const m=add(H,new THREE.CylinderGeometry(.009,.004,.05,8),hm,s*.021,-.037,.088);m.rotation.z=s*1.25;});}
    if(o.beard==='stubble'){const st=add(H,new THREE.SphereGeometry(.1,30,20,0,TAU,Math.PI*.5,Math.PI*.42),plain(K.HAIR[o.hairCol],{roughness:.95,transparent:true,opacity:.22,depthWrite:false}),0,-.01,.008);st.scale.set(.87,.95,1.02);}
    // hats
    const felt=std({color:L(o.hatCol||'#191513'),roughness:.85,map:weave,bumpMap:weave,bumpScale:.003,side:THREE.DoubleSide});
    if(o.hat==='tricorn'){const br=new THREE.CylinderGeometry(.25,.25,.014,72,1),p=br.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z);if(r>.12)p.setY(i,p.getY(i)+Math.pow(Math.max(0,Math.cos(1.5*(a-Math.PI/2))),.6)*(r-.12)*1.05);}br.computeVertexNormals();
      const hb=add(H,br,felt,0,.085,-.01);hb.rotation.y=Math.PI;add(H,new THREE.CylinderGeometry(.108,.12,.11,36),felt,0,.14,-.01);
      const tg=new THREE.TorusGeometry(.25,.006,6,96),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i),a=Math.atan2(-y,x),r=Math.hypot(x,y);tp.setZ(i,tp.getZ(i)+Math.pow(Math.max(0,Math.cos(1.5*(a-Math.PI/2))),.6)*(r-.12)*1.05);}const tt=add(H,tg,tr,0,.093,-.01);tt.rotation.set(-Math.PI/2,0,Math.PI);}
    if(o.hat==='bicorne'){add(H,new THREE.CylinderGeometry(.112,.12,.07,30),felt,0,.1,-.012);const sh=new THREE.Shape();sh.moveTo(-.25,0);sh.quadraticCurveTo(-.2,.2,0,.2);sh.quadraticCurveTo(.2,.2,.25,0);sh.quadraticCurveTo(0,.05,-.25,0);
      [.018,-.04].forEach((zz,k)=>{const eg=new THREE.ExtrudeGeometry(sh,{depth:.014,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:24});const b=add(H,eg,felt,0,.09,zz);b.rotation.x=k?.12:-.12;
        const ed=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-.25,0,0),V3(-.18,.16,0),V3(0,.2,0),V3(.18,.16,0),V3(.25,0,0)]),40,.0045,6),tr);ed.position.set(0,.09,zz+(k?-.002:.02));ed.rotation.x=b.rotation.x;H.add(ed);});
      const ck=add(H,new THREE.CylinderGeometry(.032,.032,.012,18),plain('#c8302a',{roughness:.6}),.07,.2,.045);ck.rotation.x=Math.PI/2;add(H,new THREE.SphereGeometry(.012,8,6),tr,.07,.2,.052);}
    if(o.hat==='bandana'){const bn=add(H,new THREE.SphereGeometry(.124,40,22,0,TAU,0,Math.PI*.47),cloth(o.bandCol||'#8e2424'),0,.013,-.012);bn.scale.set(.88,1.03,1.01);const kn=add(H,new THREE.SphereGeometry(.025,12,10),cloth(o.bandCol||'#8e2424'),.0,.03,-.125);
      [-1,1].forEach(s=>{const tl=add(H,new THREE.BoxGeometry(.035,.13,.008),cloth(o.bandCol||'#8e2424'),s*.022,-.03,-.13);tl.rotation.set(.2,0,s*.25);});for(let i=0;i<18;i++){const a=i/18*TAU;add(H,new THREE.SphereGeometry(.007,6,4),cloth('#efe6d4'),Math.cos(a)*.1,.06+Math.sin(a*2)*.02,Math.sin(a)*.1);}}
    if(o.hat==='cavalier'){const cb=new THREE.CylinderGeometry(.28,.28,.012,64),p=cb.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>.14)p.setY(i,p.getY(i)+(x<0?(r-.14)*.9*Math.max(0,-x/r):-(r-.14)*.15));}cb.computeVertexNormals();
      add(H,cb,felt,0,.09,-.01);add(H,new THREE.CylinderGeometry(.105,.12,.14,36),felt,0,.155,-.01);add(H,new THREE.TorusGeometry(.115,.012,8,36),tr,0,.105,-.01).rotation.x=Math.PI/2;
      const fc=new THREE.CatmullRomCurve3([V3(-.11,.12,.02),V3(-.22,.24,-.04),V3(-.16,.36,-.16),V3(.02,.36,-.27),V3(.12,.3,-.3)]);for(let k=0;k<3;k++){const fe=add(H,new THREE.TubeGeometry(fc,40,.026-k*.006,10),plain(k?'#c8302a':(o.feather||'#ece6d8'),{roughness:.9}));fe.scale.set(1,1-k*.04,.35);fe.position.x=k*.01;}}
    // extras
    if(X.includes('cutlass')||!X.length){const S=new THREE.Group();S.position.set(-.2*hip,.94,.05);S.rotation.set(.25,0,-.38);g.add(S);add(S,new THREE.BoxGeometry(.034,.56,.022),leather('#2a1a10'),0,-.28,0);add(S,new THREE.BoxGeometry(.04,.05,.026),tr,0,-.54,0);add(S,new THREE.BoxGeometry(.04,.04,.026),tr,0,-.02,0);
      add(S,new THREE.CylinderGeometry(.013,.015,.11,10),leather('#3a2414'),0,.065,0);const gd=add(S,new THREE.TorusGeometry(.045,.008,8,18,Math.PI*1.2),tr,0,.075,.0);gd.rotation.y=Math.PI/2;add(S,new THREE.SphereGeometry(.018,10,8),tr,0,.125,0);add(S,new THREE.BoxGeometry(.09,.012,.02),tr,0,.02,0);}
    if(X.includes('pistol')){const P=new THREE.Group();P.position.set(.09,1.0,.14);P.rotation.set(0,0,1.25);g.add(P);add(P,new THREE.CylinderGeometry(.011,.012,.2,10),IRON,0,.08,0);const gr=add(P,new THREE.BoxGeometry(.03,.1,.034),WOOD,.012,-.045,0);gr.rotation.z=.45;add(P,new THREE.SphereGeometry(.016,8,6),tr,.03,-.09,0);}
    if(X.includes('parrot')){const P=new THREE.Group();P.position.set(.215*sw,1.52,-.02);g.add(P);const pc=plain(o.parrotCol||'#2f9f45',{roughness:.55}),wc=plain(o.parrotWing||'#2f6ad0',{roughness:.55});
      const bd=add(P,new THREE.SphereGeometry(.05,18,14),pc,0,.06,0);bd.scale.set(.85,1.35,1);bd.rotation.x=-.25;add(P,new THREE.SphereGeometry(.036,16,12),pc,0,.15,.025);const bk=add(P,new THREE.ConeGeometry(.014,.04,10),plain('#2e2a26'),0,.14,.064);bk.rotation.x=Math.PI/2+.8;
      [-1,1].forEach(s=>{add(P,new THREE.SphereGeometry(.007,8,6),plain('#f2f0e8'),s*.022,.16,.047);add(P,new THREE.SphereGeometry(.004,6,4),plain('#050505'),s*.024,.16,.052);const w=add(P,new THREE.SphereGeometry(.04,14,10),wc,s*.042,.055,-.012);w.scale.set(.32,1.3,.9);w.rotation.z=s*.12;});
      const tl=add(P,new THREE.BoxGeometry(.028,.16,.008),wc,0,-.07,-.05);tl.rotation.x=.45;const t2=add(P,new THREE.BoxGeometry(.02,.13,.008),plain('#c8302a'),0,-.06,-.045);t2.rotation.x=.4;
      [-1,1].forEach(s=>add(P,new THREE.TorusGeometry(.012,.004,6,10,Math.PI),plain('#6a6a6a'),s*.015,-.005,.02).rotation.y=Math.PI/2);}
    // ---- more detail: cravat with lace, sword belt across the chest, pouches, powder horn, spyglass, rings, nostrils, lashes, hat braid and cockade ----
    const lace=std({color:L(o.shirt),roughness:.8,side:THREE.DoubleSide});add(g,new THREE.CylinderGeometry(.062,.066,.05,18),cloth(o.shirt),0,1.55,.0);
    for(let k=0;k<5;k++)[-1,1].forEach(s=>{const j=add(g,new THREE.SphereGeometry(.03-k*.002,14,10),lace,s*.012,1.51-k*.03,.12+k*.004);j.scale.set(1.1,.55,.3);j.rotation.z=s*.35;});
    const bd=new THREE.Group();g.add(bd);const bpath=new THREE.CatmullRomCurve3([V3(.2*sw,1.47,.04),V3(.12,1.36,.16),V3(-.02,1.17,.17),V3(-.15,.98,.15),V3(-.22,.88,.08)]);add(bd,new THREE.TubeGeometry(bpath,40,.022,6),leather('#3b2414')).scale.set(1,1,.92);
    const bb=bpath.getPoint(.5);add(bd,new THREE.BoxGeometry(.055,.05,.015),tr,bb.x,bb.y,bb.z+.01).rotation.z=.7;add(bd,new THREE.BoxGeometry(.03,.03,.017),leather('#3b2414'),bb.x,bb.y,bb.z+.012).rotation.z=.7;
    for(let k=1;k<10;k++){if(k===5)continue;const pp=bpath.getPoint(k/10);add(bd,new THREE.SphereGeometry(.006,6,4),tr,pp.x,pp.y,pp.z+.018);}
    [[.15,.9,.11],[.06,.89,.15]].forEach(([px,py,pz],k)=>{const pu=add(g,new THREE.BoxGeometry(.07,.08,.04),leather(k?'#4a2c18':'#3b2414'),px,py,pz);pu.rotation.y=-.3;add(g,new THREE.BoxGeometry(.074,.035,.044),leather('#2a1a10'),px,py+.03,pz+.003).rotation.y=-.3;add(g,new THREE.SphereGeometry(.007,6,4),tr,px,py+.02,pz+.025);});
    const horn=new THREE.Group();horn.position.set(.19,.84,.02);horn.rotation.set(.2,0,.5);g.add(horn);const hc=new THREE.CatmullRomCurve3([V3(0,0,0),V3(.05,-.05,.02),V3(.13,-.07,.03)]);const hg=new THREE.TubeGeometry(hc,16,.03,10),hp2=hg.attributes.position;
    for(let i=0;i<hp2.count;i++){const t=Math.floor(i/11)/16;const c0=hc.getPoint(t);const f=1-t*.75;hp2.setXYZ(i,c0.x+(hp2.getX(i)-c0.x)*f,c0.y+(hp2.getY(i)-c0.y)*f,c0.z+(hp2.getZ(i)-c0.z)*f);}hg.computeVertexNormals();add(horn,hg,plain('#e8dcc0',{roughness:.4}));add(horn,new THREE.CylinderGeometry(.032,.032,.015,12),tr,0,0,0).rotation.z=Math.PI/2;add(horn,new THREE.CylinderGeometry(.008,.01,.03,8),tr,.14,-.07,.03).rotation.z=Math.PI/2;
    const spy=new THREE.Group();spy.position.set(-.06,.86,.16);spy.rotation.set(0,0,.15);g.add(spy);[[.022,.07],[.019,.06],[.016,.05]].forEach(([r,l],k)=>add(spy,new THREE.CylinderGeometry(r,r,l,14),k%2?leather('#3b2414'):plain('#c9a04a',{metalness:.9,roughness:.3}),0,-k*.055,0));
    if(!X.includes('hook'))add(g,new THREE.TorusGeometry(.0095,.003,6,12),GOLD,.31,.88,.09).rotation.x=Math.PI/2;add(g,new THREE.TorusGeometry(.0095,.003,6,12),o.trim==='silver'?SILVER:GOLD,-.26,.89,.075).rotation.x=Math.PI/2;
    [-1,1].forEach(s=>{add(H,new THREE.SphereGeometry(.0045,8,6),plain('#3a1e18'),s*.0085,-.027,.106);if(!(s<0&&X.includes('eyepatch'))){const lash=add(H,new THREE.TorusGeometry(.0148,.0016,4,12,Math.PI),plain('#1a120c'),s*.029,.0175,.088);lash.rotation.x=-.5;}});
    if(o.hat==='tricorn'){const ck=add(H,new THREE.CylinderGeometry(.024,.024,.008,20),plain('#151515',{roughness:.7}),-.085,.135,.1);ck.rotation.set(Math.PI/2-.3,0,.5);add(H,new THREE.SphereGeometry(.008,8,6),tr,-.083,.137,.105);}
    if(o.hat==='bicorne'||o.hat==='cavalier'){}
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
