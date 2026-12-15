// Season 4 design: the Kraken Queen, her young, and the World Serpent. Design stage only: not used by the game yet.
function monKit(){if(window.__MK)return window.__MK;const K={};const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const rnd=(()=>{let s=29;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})();
  const ctex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=4;return t;};
  // mottled skin: base colour, darker blotches, fine speckle
  const skin=(base,dk,lt,spots)=>ctex(512,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);
    for(let i=0;i<140;i++){x.fillStyle=dk;x.globalAlpha=.08+rnd()*.14;x.beginPath();x.ellipse(rnd()*w,rnd()*h,8+rnd()*40,6+rnd()*22,rnd()*3,0,TAU);x.fill();}
    for(let i=0;i<5000;i++){x.fillStyle=rnd()<.5?dk:lt;x.globalAlpha=.06+rnd()*.08;x.fillRect(rnd()*w,rnd()*h,2,2);}
    if(spots){x.globalAlpha=1;for(let i=0;i<60;i++){const X=rnd()*w,Y=rnd()*h,r=3+rnd()*6;const gr=x.createRadialGradient(X,Y,0,X,Y,r*2.2);gr.addColorStop(0,spots);gr.addColorStop(.45,spots);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.beginPath();x.arc(X,Y,r*2.2,0,TAU);x.fill();}}x.globalAlpha=1;});
  // glowing spots need their own emissive map: black everywhere but the spots
  const glowMap=(seed)=>ctex(512,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);let s=seed;const r2=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    for(let i=0;i<60;i++){const X=r2()*w,Y=r2()*h,r=3+r2()*6;const gr=x.createRadialGradient(X,Y,0,X,Y,r*2.2);gr.addColorStop(0,'#7ff7e8');gr.addColorStop(.45,'#3fd8c8');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.beginPath();x.arc(X,Y,r*2.2,0,TAU);x.fill();}});
  K.qT=skin('#7a1f3a','#3a0c22','#b0466a','#5ff0dc');K.qG=glowMap(29);
  K.m={queen:std({map:K.qT,bumpMap:K.qT,bumpScale:.06,roughness:.42,emissiveMap:K.qG,emissive:L('#ffffff'),emissiveIntensity:.9}),
    under:std({color:L('#f0c6b4'),roughness:.5}),suck:std({color:L('#e8a890'),roughness:.45}),pit:std({color:L('#5a1a28'),roughness:.8}),
    gold:std({color:L('#d8a838'),metalness:.75,roughness:.3}),coral:std({color:L('#ff6a52'),roughness:.55}),pearl:std({color:L('#f6f0e6'),metalness:.15,roughness:.2}),
    eye:std({color:L('#ffd23a'),emissive:L('#ff9a10'),emissiveIntensity:1.2,roughness:.2}),pupil:std({color:L('#140608'),roughness:.3}),
    frill:std({color:L('#a8306a'),roughness:.45,side:THREE.DoubleSide,transparent:true,opacity:.92,emissive:L('#3a0a2a'),emissiveIntensity:.4}),
    foam:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false})};
  // a tapering tube along a curve (an arm, a neck, a tail); r(t) gives the radius along it, flat squashes it sideways
  K.tube=(pts,r0,r1,m,seg,flat)=>{const cv=new THREE.CatmullRomCurve3(pts),N=seg||48,geo=new THREE.TubeGeometry(cv,N,1,12,false),pos=geo.attributes.position,c=v3(),T=v3(),Nn=v3(),B=v3();
    const fr=cv.computeFrenetFrames(N,false);
    for(let i=0;i<=N;i++){const t=i/N,r=r0+(r1-r0)*Math.pow(t,.9);c.copy(cv.getPointAt(t));for(let j=0;j<=12;j++){const k=i*13+j,a=j/12*TAU;const n=fr.normals[i],b=fr.binormals[i];
        const p=c.clone().addScaledVector(n,Math.cos(a)*r*(flat||1)).addScaledVector(b,Math.sin(a)*r);pos.setXYZ(k,p.x,p.y,p.z);}}
    geo.computeVertexNormals();const me=new THREE.Mesh(geo,m);me.castShadow=true;me.userData.cv=cv;me.userData.fr=fr;return me;};
  // suckers down one side of an arm
  K.suckers=(arm,r0,r1,n,from)=>{const g=new THREE.Group(),cv=arm.userData.cv;for(let i=0;i<n;i++){const t=(from||.08)+i/n*(.92-(from||.08)),r=r0+(r1-r0)*t,p=cv.getPointAt(t),tg=cv.getTangentAt(t);
      const fr=arm.userData.fr,fi=Math.min(fr.normals.length-1,Math.round(t*(fr.normals.length-1))),dn=fr.normals[fi].clone().normalize(),side=fr.binormals[fi].clone().normalize();[-1,1].forEach(s=>{const sr=r*.32,c=new THREE.Mesh(new THREE.CylinderGeometry(sr,sr*.85,sr*.5,10),K.m.suck);
        c.position.copy(p).addScaledVector(dn,r*.88).addScaledVector(side,s*r*.35);c.quaternion.setFromUnitVectors(v3(0,1,0),dn);g.add(c);});}return g;};
  K.curl=(base,dir,len,hgt,turns,lean)=>{const pts=[],n=26,side=v3(-dir.z,0,dir.x);for(let i=0;i<=n;i++){const t=i/n;
      let out=len*Math.pow(t,.8),y=hgt*Math.sin(Math.PI*Math.min(1,t*1.15))*(1-.25*t),sw=Math.sin(t*Math.PI*1.5)*len*.12*(lean||1);
      if(t>.7){const k=(t-.7)/.3,a=k*Math.PI*1.6*(turns||1),rr=len*.13*(1-k*.6);out=len*.7*Math.pow(.7,.8)/Math.pow(.7,.8)*1+Math.sin(a)*rr+len*.18*k;y+=(1-Math.cos(a))*rr*.9;}
      pts.push(base.clone().addScaledVector(dir,out).addScaledVector(side,sw).add(v3(0,y,0)));}return pts;};
  // ---------- the Kraken Queen ----------
  K.queen=()=>{const g=new THREE.Group(),Q=K.m.queen;
    // mantle: a tall rounded head that leans back, with a pale throat
    const prof=[[0,-1.5],[4.6,-1.5],[5.0,.6],[4.8,2.6],[4.2,4.6],[3.4,6.6],[2.4,8.2],[1.2,9.4],[0,10]].map(([x,y])=>new THREE.Vector2(x,y));
    const head=new THREE.Mesh(new THREE.LatheGeometry(prof,28),Q);head.scale.set(.95,1,1.05);head.rotation.z=.18;head.castShadow=true;g.add(head);
    // a frilled fin round the back of the mantle, like a royal collar
    for(let i=0;i<9;i++){const a=Math.PI*.55+i/8*Math.PI*.9,sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(1.6,1.8,.4,3.4);sh.quadraticCurveTo(-.6,1.8,0,0);
      const f=new THREE.Mesh(new THREE.ShapeGeometry(sh,10),K.m.frill);f.position.set(Math.cos(a)*3.9-.6,5.2,Math.sin(a)*4.1);f.rotation.set(0,-a+Math.PI/2,-.35);f.scale.setScalar(1.15);g.add(f);}
    // the crown: a gold band with coral points and pearls, set on top of the mantle
    const band=new THREE.Mesh(new THREE.TorusGeometry(1.9,.32,10,32),K.m.gold);band.rotation.x=Math.PI/2;band.position.set(-.9,8.55,0);band.rotation.y=.18;g.add(band);
    for(let i=0;i<9;i++){const a=i/9*TAU,tall=i%2?1.4:2.4,pt=new THREE.Mesh(new THREE.ConeGeometry(.34,tall,6),i%2?K.m.gold:K.m.coral);pt.position.set(-.9+Math.cos(a)*1.9,8.7+tall/2,Math.sin(a)*1.9);pt.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);g.add(pt);
      if(!(i%2)){const p=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),K.m.pearl);p.position.set(-.9+Math.cos(a)*1.9,8.7+tall+.15,Math.sin(a)*1.9);g.add(p);}}
    // great golden eyes with slit pupils and heavy lids
    [-1,1].forEach(s=>{const lid=new THREE.Mesh(new THREE.SphereGeometry(1.15,14,10),Q);lid.scale.set(.55,.55,1.05);lid.position.set(4.0,3.3,s*1.85);lid.rotation.x=-s*.45;g.add(lid);
      const e=new THREE.Mesh(new THREE.SphereGeometry(.95,16,12),K.m.eye);e.scale.set(.5,.62,1);e.position.set(4.35,2.95,s*1.85);e.rotation.x=-s*.45;g.add(e);
      const pu=new THREE.Mesh(new THREE.BoxGeometry(.1,1.0,.22),K.m.pupil);pu.position.set(4.82,2.95,s*1.85);pu.rotation.x=-s*.45;g.add(pu);});
    // twelve arms reaching out of the sea, arched, with suckers and glowing spots
    for(let i=0;i<12;i++){const a=.55+i/11*(TAU-1.1),c=Math.cos(a),s=Math.sin(a),dir=v3(c,0,s),raised=i%2===0;
      const pts=K.curl(v3(c*4.2,-1.2,s*4.2),dir,raised?13+(i%3)*2:15+(i%3)*2,raised?9+(i%4)*1.5:2.2,raised?1:.6,i%3?1:-1);
      const arm=K.tube(pts,1.3,.1,Q,90);g.add(arm);g.add(K.suckers(arm,1.3,.1,12,.12));}
    // two long feeding arms raised high, ending in clubs studded with hooked suckers
    [-1,1].forEach(s=>{const pts=[v3(3.2,-.5,s*2.2),v3(6,6,s*4),v3(7.5,13,s*5.5),v3(6.5,18,s*6.5),v3(4.5,20.5,s*7)];const arm=K.tube(pts,.9,.35,Q,70);g.add(arm);
      const club=new THREE.Mesh(new THREE.SphereGeometry(1.2,16,12),Q);club.scale.set(1.0,1.8,.8);club.position.copy(pts[4]).add(v3(-.6,.9,s*.2));club.rotation.z=.5;g.add(club);
      for(let k=0;k<10;k++){const a=k/10*TAU,hk=new THREE.Mesh(new THREE.ConeGeometry(.16,.55,6),K.m.gold);hk.position.copy(club.position).add(v3(Math.cos(a)*.9,Math.sin(k*1.7)*1.4,Math.sin(a)*.75));hk.lookAt(club.position);hk.rotateX(-Math.PI/2);g.add(hk);}});
    // a beard of fine tendrils under the eyes, and foam where she breaks the surface
    for(let i=0;i<7;i++){const z=(i-3)*.55,pts=[v3(4.4,1.4,z),v3(5.3,0,z*1.15),v3(5.6,-1.6,z*1.3)];g.add(K.tube(pts,.32,.06,Q,16));}
    const foam=new THREE.Mesh(new THREE.RingGeometry(5,11,48),K.m.foam);foam.rotation.x=-Math.PI/2;foam.position.y=-.3;g.add(foam);
    g.traverse(o=>{if(o.isMesh&&o!==foam)o.castShadow=true;});return g;};
  // ---------- her young: small, round-headed, big-eyed, the same colours ----------
  K.young=(seed)=>{const g=new THREE.Group(),Q=K.m.queen;const prof=[[0,-.6],[1.5,-.6],[1.7,.4],[1.5,1.5],[1.0,2.4],[0,2.9]].map(([x,y])=>new THREE.Vector2(x,y));
    const head=new THREE.Mesh(new THREE.LatheGeometry(prof,20),Q);head.rotation.z=.25;g.add(head);
    [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.48,14,10),K.m.eye);e.scale.set(.6,.75,1);e.position.set(1.35,.9,s*.62);g.add(e);
      const pu=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.12),K.m.pupil);pu.position.set(1.62,.9,s*.62);g.add(pu);});
    for(let i=0;i<6;i++){const a=.6+i/5*(TAU-1.2)+(seed||0)*.3,c=Math.cos(a),s=Math.sin(a),len=3.6+(i%2)*1.2;
      const arm=K.tube(K.curl(v3(c*1.2,-.5,s*1.2),v3(c,0,s),len,i%2?2.6:1.0,i%2?1:.6,i%3?1:-1),.45,.06,Q,60);g.add(arm);}
    const foam=new THREE.Mesh(new THREE.RingGeometry(1.6,3.6,32),K.m.foam);foam.rotation.x=-Math.PI/2;foam.position.y=-.3;g.add(foam);
    g.traverse(o=>{if(o.isMesh&&o!==foam)o.castShadow=true;});return g;};
  // ---------- the World Serpent (Jormungandr) ----------
  K.sT=skin('#2f5a4a','#14261f','#6a9a7a');
  K.sm={body:std({map:K.sT,bumpMap:K.sT,bumpScale:.08,roughness:.38,metalness:.1}),belly:std({color:L('#d8d0a8'),roughness:.5}),fin:std({color:L('#3f8a8a'),roughness:.4,side:THREE.DoubleSide,transparent:true,opacity:.9,emissive:L('#0a2a2a'),emissiveIntensity:.5}),
    horn:std({color:L('#e8dcc0'),roughness:.4}),eye:std({color:L('#ffe25a'),emissive:L('#ffb020'),emissiveIntensity:1.3,roughness:.2}),teeth:std({color:L('#f4ecd8'),roughness:.3}),mouth:std({color:L('#5a1418'),roughness:.6}),
    scale:std({color:L('#1f3f34'),roughness:.35,metalness:.15})};
  K.serpent=()=>{const g=new THREE.Group(),S=K.sm;
    // the body breaks the surface in great arches, each loop dipping below the waves
    const arches=[[-46,5.2,9],[-30,7.2,11],[-12,9.0,13]];const pts=[];
    arches.forEach(([x,h,w],k)=>{pts.push(v3(x-w*.5,-3,(k%2?3:-3)),v3(x-w*.25,h*.8,(k%2?2:-2)),v3(x,h,0),v3(x+w*.25,h*.8,(k%2?-2:2)),v3(x+w*.5,-3,(k%2?-3:3)));});
    // then the neck rearing up out of the sea towards the head
    pts.push(v3(4,-2,0),v3(7,4,1),v3(8.5,10,1.5),v3(8,15,1.2),v3(9.5,18.5,.8));
    // split into visible arches (skip the underwater joins)
    const seg=(a,b,r0,r1)=>{const sp=pts.slice(a,b);const t=K.tube(sp,r0,r1,S.body,60);g.add(t);return t;};
    const bodies=[seg(0,5,.9,1.25),seg(5,10,1.3,1.6),seg(10,15,1.65,1.9),seg(15,20,2.0,1.5)];
    // a ridge of fins along the back, and scales picked out down the sides
    bodies.forEach((b,bi)=>{const cv=b.userData.cv,n=bi===3?14:10;for(let i=1;i<n;i++){const t=i/n,p=cv.getPointAt(t),tg=cv.getTangentAt(t),r=(bi===3?2.0-.5*t:1+.3*bi)*1.0;
        if(p.y<-.5)continue;const up=v3(0,1,0).sub(tg.clone().multiplyScalar(tg.y)).normalize(),sh=new THREE.Shape();sh.moveTo(-.9,0);sh.quadraticCurveTo(-.2,1.9,.9,2.3);sh.quadraticCurveTo(.6,1,.9,0);
        const f=new THREE.Mesh(new THREE.ShapeGeometry(sh,8),S.fin);f.position.copy(p).addScaledVector(up,r*.85);const q=new THREE.Quaternion().setFromUnitVectors(v3(0,1,0),up);f.quaternion.copy(q);
        f.rotateY(Math.atan2(-tg.z,tg.x)-f.rotation.y*0);f.scale.setScalar(.8+.25*bi);g.add(f);}});
    // the head: long and armoured, open jaws, swept-back horns, a frill behind the jaw
    const hd=new THREE.Group(),neckEnd=pts[19];hd.position.copy(neckEnd).add(v3(1.2,.6,0));hd.rotation.z=-.35;g.add(hd);
    const skull=new THREE.Mesh(new THREE.SphereGeometry(1.7,18,14),S.body);skull.scale.set(1.5,.9,.95);hd.add(skull);
    const snout=new THREE.Mesh(new THREE.CylinderGeometry(.55,1.15,3.2,14),S.body);snout.rotation.z=-Math.PI/2;snout.position.set(3.0,-.1,0);snout.scale.z=.85;hd.add(snout);
    const jaw=new THREE.Mesh(new THREE.CylinderGeometry(.4,.95,3.0,12),S.body);jaw.rotation.z=-Math.PI/2+.38;jaw.position.set(2.6,-1.25,0);jaw.scale.z=.8;hd.add(jaw);
    const mouth=new THREE.Mesh(new THREE.SphereGeometry(.9,12,10),S.mouth);mouth.scale.set(2.2,.5,.75);mouth.position.set(2.6,-.75,0);hd.add(mouth);
    for(let k=0;k<9;k++)[-1,1].forEach(s=>{const t=new THREE.Mesh(new THREE.ConeGeometry(.11,.45,6),S.teeth);t.position.set(1.4+k*.42,-.55,s*.5);t.rotation.z=Math.PI;hd.add(t);
      const b=new THREE.Mesh(new THREE.ConeGeometry(.1,.4,6),S.teeth);b.position.set(1.5+k*.38,-1.05+k*.1,s*.42);hd.add(b);});
    [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),S.eye);e.scale.set(.8,.6,.6);e.position.set(1.2,.62,s*1.05);hd.add(e);
      const pu=new THREE.Mesh(new THREE.BoxGeometry(.06,.42,.1),K.m.pupil);pu.position.set(1.52,.62,s*1.16);hd.add(pu);
      const brow=new THREE.Mesh(new THREE.ConeGeometry(.35,1.4,6),S.scale);brow.position.set(1.0,1.15,s*.95);brow.rotation.set(s*.2,0,-1.25);hd.add(brow);
      const horn=K.tube([v3(-.6,1.0,s*.7),v3(-2.2,2.2,s*1.3),v3(-3.6,2.0,s*1.9),v3(-4.4,1.2,s*2.1)],.38,.05,S.horn,24);hd.add(horn);
      for(let k=0;k<4;k++){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-1.2,.6,-2.4,.2);sh.quadraticCurveTo(-1.2,-.2,0,0);const f=new THREE.Mesh(new THREE.ShapeGeometry(sh,8),S.fin);
        f.position.set(-.6,-.4-k*.35,s*1.05);f.rotation.set(s*.3,s*.5,-.2-k*.2);hd.add(f);}
      const nos=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),K.m.pupil);nos.position.set(4.5,.25,s*.32);hd.add(nos);});
    // the tail tip flicking out of the water far behind
    const tail=K.tube([v3(-58,-2,6),v3(-56,3,7),v3(-54,5.5,8.5),v3(-52.5,6,10)],.7,.05,S.body,24);g.add(tail);
    const tf=new THREE.Shape();tf.moveTo(0,0);tf.quadraticCurveTo(1.2,1.6,.2,3);tf.quadraticCurveTo(-.4,1.4,0,0);const tfm=new THREE.Mesh(new THREE.ShapeGeometry(tf,10),S.fin);tfm.position.set(-52.5,6,10);tfm.rotation.set(.4,.8,-.4);tfm.scale.setScalar(1.3);g.add(tfm);
    // foam where each arch enters and leaves the sea
    [[-50.5,-2.5],[-41.5,2.5],[-35.5,-2.5],[-24.5,2.5],[-18.5,-2.5],[-5.5,2.5],[4,-2],[-57,6]].forEach(([x,z])=>{const f=new THREE.Mesh(new THREE.RingGeometry(1.4,3.6,28),K.m.foam);f.rotation.x=-Math.PI/2;f.position.set(x,-.25,z);g.add(f);});
    g.traverse(o=>{if(o.isMesh&&o.material!==K.m.foam)o.castShadow=true;});return g;};
  window.__MK=K;return K;}
