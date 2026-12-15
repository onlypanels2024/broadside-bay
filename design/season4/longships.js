// Season 4 design: three Viking longships (karvi, snekkja, drakkar) with Norse crews.
// Builds on the Season 3 canoe kit (canoeKit) for rods, ropes, lashings, sails and limbs, so the look matches.
// Design stage only: nothing here is used by the game yet.
function longKit(){if(window.__LK)return window.__LK;const V=canoeKit(),K={};const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const rnd=(()=>{let s=11;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})();
  const ctex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=4;return t;};
  // oak planking: long grain along the strakes, tar-dark seams, a few iron rivets
  const oak=(base,dk,lt)=>ctex(1024,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);
    for(let i=0;i<6000;i++){x.fillStyle=rnd()<.5?dk:lt;x.globalAlpha=.05+rnd()*.07;x.fillRect(rnd()*w,rnd()*h,6+rnd()*26,1);}
    for(let i=0;i<260;i++){const y0=rnd()*h,f=.003+rnd()*.008,ph=rnd()*9;x.strokeStyle=rnd()<.55?dk:lt;x.globalAlpha=.1+rnd()*.2;x.lineWidth=.6+rnd()*2;x.beginPath();
      for(let X=0;X<=w;X+=8){const Y=y0+Math.sin(X*f+ph)*4;X?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();}
    x.globalAlpha=1;for(let y=0;y<h;y+=64){x.fillStyle='rgba(20,12,6,.55)';x.fillRect(0,y,w,3);for(let X=10;X<w;X+=38){x.fillStyle='rgba(40,40,44,.8)';x.fillRect(X,y+6,4,4);}}});
  K.oakT=oak('#8a6a44','#4a3420','#b48e5e');K.tarT=oak('#3c2a1c','#1a120a','#5e4430');
  const M=o=>std(Object.assign({roughness:.7},o));
  K.m={oak:M({map:K.oakT,bumpMap:K.oakT,bumpScale:.04,side:THREE.DoubleSide,roughness:.6}),tar:M({map:K.tarT,bumpMap:K.tarT,bumpScale:.04,side:THREE.DoubleSide,roughness:.55}),
    iron:M({color:L('#5d6066'),metalness:.6,roughness:.45}),gold:M({color:L('#c99a32'),metalness:.7,roughness:.35}),red:M({color:L('#9e2418'),roughness:.6}),
    white:M({color:L('#e9e2d0'),roughness:.7}),black:M({color:L('#1e1a18'),roughness:.6}),teeth:M({color:L('#efe6cf'),roughness:.4})};
  // striped wool sails (vertical stripes, a woven lattice on the drakkar)
  const sailT=(cols,lattice)=>ctex(512,512,(x,w,h)=>{const n=cols.length*2;for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.fillRect(i*w/n,0,w/n+1,h);}
    if(lattice){x.strokeStyle='rgba(120,20,12,.85)';x.lineWidth=10;for(let k=-8;k<16;k++){x.beginPath();x.moveTo(k*64,0);x.lineTo(k*64+h,h);x.stroke();x.beginPath();x.moveTo(k*64+h,0);x.lineTo(k*64,h);x.stroke();}}
    for(let i=0;i<14000;i++){x.fillStyle=rnd()<.5?'rgba(60,40,20,.06)':'rgba(255,255,255,.07)';x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1);}
    for(let Y=0;Y<h;Y+=64){x.fillStyle='rgba(70,50,30,.25)';x.fillRect(0,Y,w,2);}});
  K.sail={karvi:M({map:sailT(['#d9cba8','#c2ab7e']),side:THREE.DoubleSide,roughness:.95,emissive:L('#3a2a14'),emissiveIntensity:.35}),
    snekkja:M({map:sailT(['#b3261a','#efe6d2']),side:THREE.DoubleSide,roughness:.95,emissive:L('#3a1410'),emissiveIntensity:.35}),
    drakkar:M({map:sailT(['#b3261a','#e8dcc0'],1),side:THREE.DoubleSide,roughness:.95,emissive:L('#3a1410'),emissiveIntensity:.35})};
  // shield faces: painted halves, quarters and bands in the old colours
  const shT=(a,b,pat)=>ctex(256,256,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;
    if(pat===0){x.fillRect(0,0,w/2,h);}else if(pat===1){x.fillRect(0,0,w/2,h/2);x.fillRect(w/2,h/2,w/2,h/2);}else if(pat===2){for(let k=0;k<6;k++){x.beginPath();x.moveTo(w/2,h/2);x.arc(w/2,h/2,w,k*Math.PI/3,k*Math.PI/3+Math.PI/6);x.fill();}}else{x.fillRect(0,h*.38,w,h*.24);}
    for(let i=0;i<3000;i++){x.fillStyle=rnd()<.5?'rgba(40,25,10,.1)':'rgba(255,255,255,.08)';x.fillRect(rnd()*w,rnd()*h,2,1);}
    x.strokeStyle='rgba(30,18,8,.35)';x.lineWidth=2;for(let X=20;X<w;X+=34){x.beginPath();x.moveTo(X,0);x.lineTo(X,h);x.stroke();}});
  K.shields=[['#b3261a','#e9e2d0',0],['#e0b02c','#1e1a18',1],['#1f4f86','#e9e2d0',2],['#2c6a34','#e0b02c',3],['#e9e2d0','#b3261a',1],['#1e1a18','#e0b02c',2]].map(([a,b,p])=>M({map:shT(a,b,p),roughness:.65}));
  K.shield=(r,mi)=>{const g=new THREE.Group(),f=new THREE.Mesh(new THREE.CircleGeometry(r,24),K.shields[mi%K.shields.length]);g.add(f);
    const bk=new THREE.Mesh(new THREE.CircleGeometry(r,24),K.m.oak);bk.rotation.y=Math.PI;bk.position.z=-.012;g.add(bk);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r,r*.06,5,28),K.m.tar);g.add(rim);
    const boss=new THREE.Mesh(new THREE.SphereGeometry(r*.22,12,8,0,TAU,0,Math.PI/2),K.m.iron);boss.rotation.x=Math.PI/2;g.add(boss);
    g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;};
  // clinker hull: overlapping strakes (a small step at each plank edge), long low sheer and tall swept ends
  K.hull=(o)=>{const {L:Ln,B,D}=o,NS=64,NST=o.strakes||7,PER=4,NC=NST*PER,up=o.up||1.6,P=[],UV=[],I=[],CO=[];
    const sec=t=>{const a=Math.abs(t),w=Math.max(.02,B/2*Math.pow(Math.max(0,1-Math.pow(a,2.4)),.55)),d=D*(1-.25*a*a),top=up*Math.pow(a,3.2)+.12*a*a;return{x:t*Ln/2,w,d,top};};
    const rows=[];
    for(let i=0;i<=NS;i++){const t=-1+2*i/NS,s=sec(t);
      for(let j=0;j<=NC;j++){const v=j/NC,st=Math.floor(v*NST-1e-6),fr=v*NST-st,f=(v-1)*Math.PI/2*1.0;
        // half-section from keel (v=0) to sheer (v=1), mirrored later: a shallow V turning out to flared sides
        const ang=v*Math.PI/2,r=1+.05*(1-fr)*(st>0?1:0);const yy=s.top-s.d*Math.cos(ang)*(1-.12*v),zz=s.w*Math.pow(Math.sin(ang),.8)*(1+.12*v)*r;
        rows.push([s.x,yy,zz,t,v,st]);}}
    // two sides: +z and -z, plus an inner skin slightly inside
    const W=NC+1;const push=(side,inner)=>{const base=P.length/3;for(let i=0;i<=NS;i++)for(let j=0;j<=NC;j++){const [x,y,z,t,v,st]=rows[i*W+j];const sc=inner?.93:1;P.push(x,y-(inner?.02:0),side*z*sc);UV.push(t*2.2,v*(NST/8));
        const hgt=v,wet=hgt<.38&&!inner?1:0,c=(inner?.55:.62)+.38*hgt;CO.push(c*(wet?.6:1),c*(wet?.68:1),c*(wet?.66:1));}
      for(let i=0;i<NS;i++)for(let j=0;j<NC;j++){const a=base+i*W+j,b=a+1,c=a+W,d=c+1;if((side>0)!==inner)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c);}};
    push(1,false);push(-1,false);push(1,true);push(-1,true);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(CO,3));geo.setIndex(I);geo.computeVertexNormals();
    const hm=(o.m||K.m.oak).clone();hm.vertexColors=true;const g=new THREE.Group(),h=new THREE.Mesh(geo,hm);h.castShadow=true;h.receiveShadow=true;g.add(h);g.userData.sec=sec;
    // gunwale rail, floorboards (deck), ribs and rowing benches
    [-1,1].forEach(sd=>{const pts=[];for(let i=0;i<=30;i++){const t=(-1+2*i/30)*.96,s=sec(t);pts.push(v3(s.x,s.top+.01,sd*s.w*1.12));}g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,.06,5,false),K.m.tar));});
    const fy=sec(0).top-sec(0).d*.42;const n=Math.round(Ln*.5/.26);for(let i=0;i<n;i++){const x=-Ln*.25+(i+.5)*Ln*.5/n,t=x/(Ln/2),s=sec(t),p=new THREE.Mesh(new THREE.BoxGeometry(.22,.05,s.w*1.25),K.m.oak);p.position.set(x,fy,0);p.receiveShadow=true;g.add(p);}
    const nr=Math.round(Ln*.8/.7);for(let r=0;r<=nr;r++){const t=(r/nr*2-1)*.8,s=sec(t),pts=[];for(let j=0;j<=10;j++){const v=j/10,ang=v*Math.PI/2;pts.push(v3(s.x,s.top-s.d*Math.cos(ang)*(1-.12*v)+.03,s.w*Math.pow(Math.sin(ang),.8)*(1+.12*v)*.9));}
      const half=pts.slice(),other=pts.map(p=>v3(p.x,p.y,-p.z)).reverse();g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(other.concat(half.slice(1))),20,.035,4,false),K.m.tar));}
    g.userData.floor=fy;g.userData.Ln=Ln;return g;};
  // the tall swept posts at bow and stern; the bow can carry a carved dragon head, the stern a spiral
  K.post=(hull,end,ht,curl,m)=>{const s=hull.userData.sec(end*.99),x=s.x,y=s.top;const pts=[v3(x-end*.9,y-.5,0),v3(x-end*.1,y-.05,0),v3(x+end*.3,y+ht*.45,0),v3(x+end*.45,y+ht*.85,0),v3(x+end*.3,y+ht,0)];
    if(curl){pts.push(v3(x+end*.05,y+ht*.98,0),v3(x-end*.05,y+ht*.85,0),v3(x+end*.1,y+ht*.78,0));}
    const cv=new THREE.CatmullRomCurve3(pts),geo=new THREE.TubeGeometry(cv,40,.12,6,false),pos=geo.attributes.position,c=v3();
    for(let i=0;i<pos.count;i++){const k=Math.floor(i/7)/40;c.copy(cv.getPoint(k));const p=v3().fromBufferAttribute(pos,i).sub(c);p.z*=.55;p.multiplyScalar(1-k*.35);p.add(c);pos.setXYZ(i,p.x,p.y,p.z);}
    geo.computeVertexNormals();const me=new THREE.Mesh(geo,m||K.m.tar);me.castShadow=true;hull.add(me);return cv;};
  // carved dragon head: long snout, open jaws with teeth, flared nostrils, eyes, swept-back crest and horns
  K.dragon=(sc)=>{const g=new THREE.Group(),R=K.m.red,G=K.m.gold,T=K.m.tar;
    const skull=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),R);skull.scale.set(1.25,.9,.75);g.add(skull);
    const snout=new THREE.Mesh(new THREE.CylinderGeometry(.12,.22,.8,12),R);snout.rotation.z=-Math.PI/2;snout.position.set(.5,-.04,0);snout.scale.z=.8;g.add(snout);
    const jaw=new THREE.Mesh(new THREE.CylinderGeometry(.08,.15,.72,10),R);jaw.rotation.z=-Math.PI/2+.32;jaw.position.set(.46,-.27,0);jaw.scale.z=.75;g.add(jaw);
    const mouth=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),K.m.black);mouth.scale.set(2.2,.5,.6);mouth.position.set(.5,-.17,0);g.add(mouth);
    for(let k=0;k<7;k++)[-1,1].forEach(s=>{const t=new THREE.Mesh(new THREE.ConeGeometry(.025,.09,5),K.m.teeth);t.position.set(.2+k*.1,-.1,s*.085);t.rotation.z=Math.PI;g.add(t);
      const b=new THREE.Mesh(new THREE.ConeGeometry(.022,.08,5),K.m.teeth);b.position.set(.22+k*.09,-.24+k*.03,s*.07);g.add(b);});
    [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),G);e.position.set(.12,.1,s*.21);g.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),K.m.black);p.position.set(.15,.11,s*.265);g.add(p);
      const brow=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,6),G);brow.position.set(.05,.2,s*.2);brow.rotation.set(s*.3,0,-1.2);g.add(brow);
      const nos=new THREE.Mesh(new THREE.TorusGeometry(.04,.016,5,10),G);nos.position.set(.86,.05,s*.06);nos.rotation.y=Math.PI/2;g.add(nos);
      const horn=new THREE.Mesh(new THREE.ConeGeometry(.06,.55,8),G);horn.position.set(-.3,.3,s*.14);horn.rotation.set(s*.25,0,1.0);g.add(horn);
      // gold scrollwork bands along the snout
      [.25,.55].forEach(x=>{const bd=new THREE.Mesh(new THREE.TorusGeometry(.2-.06*x,.02,5,16),G);bd.position.set(x,-.03,0);bd.rotation.y=Math.PI/2;bd.scale.y=.9;g.add(bd);});});
    for(let k=0;k<6;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.07,.32-k*.03,5),R);f.position.set(-.25-k*.17,.28-k*.06,0);f.rotation.z=1.15;g.add(f);}
    g.scale.setScalar(sc);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;};
  // a square sail on a yard with a gentle belly
  K.square=(w,h,m)=>{const sg=new THREE.Group(),geo=new THREE.PlaneGeometry(w,h,24,18),pos=geo.attributes.position,bel=h*.13;
    const zz=(u,v)=>bel*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),u=x/w+.5,v=y/h+.5;pos.setX(i,x*(1-.04*v));pos.setY(i,y+h/2);pos.setZ(i,zz(u,v));}
    geo.computeVertexNormals();const me=new THREE.Mesh(geo,m);me.castShadow=true;sg.add(me);
    const edge=(a,b)=>sg.add(V.rod(a,b,.03,V.m.rope,4));const c=[v3(-w/2,0,0),v3(w/2,0,0),v3(w/2*.96,h,0),v3(-w/2*.96,h,0)];edge(c[0],c[1]);edge(c[1],c[2]);edge(c[2],c[3]);edge(c[3],c[0]);
    // reef lines across the cloth, and sheets from the lower corners
    for(let k=1;k<4;k++){const v=k/4,pts=[];for(let j=0;j<=12;j++){const u=j/12;pts.push(v3((u-.5)*w*(1-.04*v),v*h,zz(u,v)+.02));}sg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.012,3,false),V.m.rope));}
    sg.add(V.rod(v3(-w/2-.4,h,0),v3(w/2+.4,h,0),.08,K.m.oak));return sg;};
  K.oar=(len)=>{const g=new THREE.Group();g.add(V.rod(v3(0,0,0),v3(0,len,0),.035,K.m.oak,6));const b=new THREE.Mesh(new THREE.BoxGeometry(.16,len*.22,.025),K.m.oak);b.position.y=len*.89;g.add(b);return g;};
  // Norse warriors: wool tunic, trousers and leg wraps, beard, round shield; helmet with nose guard (never horns)
  K.wool=['#7a2a1e','#2f4a6a','#5e6a3a','#8a7a5a','#6a3a5a'].map(c=>std({color:L(c),roughness:.95}));K.trou=std({color:L('#5a4a3a'),roughness:.95});
  K.skins=['#e7c2a2','#d9ad8a','#f0cfb2','#c99a78'].map(c=>std({color:L(c),roughness:.6}));K.hairs=['#c9a25a','#7a4a22','#3a2414','#b8662a','#d8c08a'].map(c=>std({color:L(c),roughness:.85}));
  K.axe=(sc)=>{const g=new THREE.Group();g.add(V.rod(v3(0,-.28,0),v3(0,.28,0),.018,K.m.oak,6));const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(.16,.06),new THREE.Vector2(.2,-.1),new THREE.Vector2(.04,-.04)]);
    const hd=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.015,bevelEnabled:false}),K.m.iron);hd.position.set(0,.2,-.008);g.add(hd);g.scale.setScalar(sc||1);return g;};
  K.viking=(kind,seed)=>{const g=new THREE.Group(),sk=K.skins[seed%4],hair=K.hairs[seed%5],tun=K.wool[seed%5];
    const hipL=v3(.09,.5,0),hipR=v3(-.09,.5,0),fL=v3(.12,.03,.16),fR=v3(-.12,.03,-.14);
    V.limb(g,hipL,fL,.25,v3(0,0,1),.075,.055,K.trou);V.limb(g,hipR,fR,.25,v3(0,0,1),.075,.055,K.trou);
    [fL,fR].forEach(f=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.085,.06,.19),K.m.tar);b.position.copy(f).add(v3(0,0,.03));g.add(b);
      for(let k=0;k<3;k++){const w=new THREE.Mesh(new THREE.TorusGeometry(.06,.012,4,10),std({color:L('#d8ccb0'),roughness:.9}));w.rotation.x=Math.PI/2;w.position.set(f.x*.75+(f===fL?.02:-.02),.12+k*.06,f.z*.55);g.add(w);}});
    // tunic down to the knee, belt with buckle
    const prof=[[.001,.0],[.17,0],[.16,.1],[.15,.2],[.175,.32],[.19,.38],[.15,.43],[.06,.45],[.001,.45]].map(([x,y])=>new THREE.Vector2(x,y));
    const tor=new THREE.Mesh(new THREE.LatheGeometry(prof,14),tun);tor.position.y=.38;tor.scale.z=.72;tor.castShadow=true;g.add(tor);
    const belt=new THREE.Mesh(new THREE.TorusGeometry(.155,.02,5,18),K.m.tar);belt.rotation.x=Math.PI/2;belt.scale.y=.75;belt.position.y=.6;g.add(belt);
    const bk=new THREE.Mesh(new THREE.BoxGeometry(.05,.04,.02),K.m.gold);bk.position.set(0,.6,.12);g.add(bk);
    [-1,1].forEach(s=>{const sh=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),tun);sh.position.set(s*.19,.8,0);g.add(sh);});
    const nk=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,.09,10),sk);nk.position.y=.86;g.add(nk);
    const hd=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),sk);hd.position.y=.97;hd.scale.set(.9,1.08,.98);hd.castShadow=true;g.add(hd);
    const nose=new THREE.Mesh(new THREE.ConeGeometry(.02,.05,6),sk);nose.position.set(0,.96,.1);nose.rotation.x=Math.PI/2+.4;g.add(nose);
    [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.011,8,6),V.eyeW);e.position.set(s*.034,.99,.088);g.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(.008,6,5),std({color:L('#3a5a7a'),roughness:.4}));p.position.set(s*.034,.99,.096);g.add(p);});
    // big beard, moustache, hair falling to the shoulders (often braided)
    const bd=new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),hair);bd.scale.set(1,1.25,.7);bd.position.set(0,.9,.055);g.add(bd);
    const mo=new THREE.Mesh(new THREE.BoxGeometry(.08,.015,.02),hair);mo.position.set(0,.945,.1);g.add(mo);
    const back=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),hair);back.scale.set(1,1.15,.9);back.position.set(0,.95,-.03);g.add(back);
    if(seed%2){[-1,1].forEach(s=>{const br=new THREE.Mesh(new THREE.CylinderGeometry(.018,.01,.22,6),hair);br.position.set(s*.07,.85,.04);g.add(br);});}
    if(seed%3!==2){// iron helmet with a nose guard
      const hel=new THREE.Mesh(new THREE.SphereGeometry(.112,14,10,0,TAU,0,Math.PI*.52),K.m.iron);hel.position.set(0,1.0,-.005);hel.scale.y=1.12;g.add(hel);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.108,.012,5,18),K.m.iron);rim.rotation.x=Math.PI/2;rim.position.y=1.0;g.add(rim);
      const ng=new THREE.Mesh(new THREE.BoxGeometry(.022,.08,.015),K.m.iron);ng.position.set(0,.96,.112);g.add(ng);}
    const SL=v3(.19,.8,0),SR=v3(-.19,.8,0),hand=p=>{const h=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),sk);h.position.copy(p);g.add(h);};
    // round shield on the left arm (or slung on the back for archers)
    const shI=seed%K.shields.length;
    if(kind==='axe'){const H=v3(-.2,1.18,-.12);V.limb(g,SR,H,.28,v3(-1,0,-.3),.05,.04,tun);hand(H);const ax=K.axe(1.1);ax.position.copy(H).add(v3(0,.18,-.02));ax.rotation.x=-.5;g.add(ax);
      const F=v3(.22,.7,.28);V.limb(g,SL,F,.27,v3(1,-.5,.2),.05,.04,tun);hand(F);const sh=K.shield(.24,shI);sh.position.copy(F).add(v3(.05,.05,.06));sh.rotation.y=.25;g.add(sh);
      const ax2=K.axe(.9);ax2.position.set(-.14,.58,.1);ax2.rotation.z=.3;g.add(ax2);}
    else if(kind==='spear'){const H=v3(-.26,1.08,-.2);V.limb(g,SR,H,.27,v3(-1,-.5,0),.05,.04,tun);hand(H);const d=v3(0,.32,1).normalize();g.add(V.aim(V.spear(1.8),H.clone().addScaledVector(d,.25),d));
      const F=v3(.22,.72,.3);V.limb(g,SL,F,.27,v3(1,-.5,.2),.05,.04,tun);hand(F);const sh=K.shield(.25,shI);sh.position.copy(F).add(v3(.05,.04,.06));sh.rotation.y=.2;g.add(sh);}
    else{const H=v3(.1,.9,.5),Dr=v3(-.06,.94,.07);V.limb(g,SL,H,.27,v3(1,-.3,0),.05,.04,tun);V.limb(g,SR,Dr,.27,v3(-1,.2,-.4),.05,.04,tun);hand(H);hand(Dr);
      const R=.52,a=1.0,c=v3(H.x,H.y,H.z-R),bow=new THREE.Mesh(new THREE.TorusGeometry(R,.017,4,24,2*a),K.m.tar);bow.rotation.set(0,-Math.PI/2,-a);bow.position.copy(c);g.add(bow);
      const t1=v3(H.x,c.y+R*Math.sin(a),c.z+R*Math.cos(a)),t2=v3(H.x,c.y-R*Math.sin(a),c.z+R*Math.cos(a));g.add(V.rod(t1,Dr,.005,V.m.lash,3),V.rod(t2,Dr,.005,V.m.lash,3));
      g.add(V.aim(V.arrow(.62),Dr.clone().add(H).multiplyScalar(.5).add(v3(0,0,.06)),v3().subVectors(H,Dr)));
      const sh=K.shield(.24,shI);sh.position.set(0,.7,-.15);sh.rotation.y=Math.PI;g.add(sh);}
    g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;};
  K.crew=(ship,kind,spots)=>spots.forEach(([x,y,z,face],i)=>{const w=K.viking(kind,i+(kind==='axe'?0:kind==='spear'?2:4));w.position.set(x,y,z);w.rotation.y=face||0;ship.add(w);});
  // shields hung along the rails, oars run out through the oar ports
  K.dress=(g,h,from,to,count,shY,oarN,oarLen,rowing,wl)=>{[-1,1].forEach(sd=>{for(let i=0;i<count;i++){const t=from+(to-from)*(i+.5)/count,s=h.userData.sec(t),sh=K.shield(.32,i+(sd>0?0:3));
      sh.position.set(s.x,s.top+shY,sd*(s.w*1.12+.03));sh.rotation.y=sd>0?0:Math.PI;g.add(sh);}
    for(let i=0;i<oarN;i++){const t=from+(to-from)*(i+.5)/oarN,s=h.userData.sec(t),o=K.oar(oarLen);o.position.set(s.x,s.top-.1,sd*s.w*.6);
      // each oar slopes just enough for its blade to meet the water (wl = waterline in the ship's own units), so both sides show
      const dip=wl===undefined?.55:Math.asin(Math.min(.95,Math.max(.1,(s.top-.1-(wl+.1))/(.89*oarLen*Math.cos(rowing?.18:0)))));
      o.rotation.set(sd*(Math.PI/2+dip),0,rowing?.18:0);g.add(o);}});};
  // 1: Karvi (quick): small coastal longship, plain wool sail, a short curled stern, throwing axes
  K.karvi=()=>{const g=new THREE.Group(),h=K.hull({L:9,B:1.9,D:.95,up:1.25,strakes:6,m:K.m.oak});g.add(h);
    K.post(h,1,1.6,true,K.m.oak);K.post(h,-1,1.3,true,K.m.oak);K.dress(g,h,-.7,.7,6,.18,5,3.2,1,-1.07);
    const fy=h.userData.floor,mx=.4;g.add(V.rod(v3(mx,fy,0),v3(mx,fy+5,0),.08,K.m.oak));const s=K.square(4.2,3.1,K.sail.karvi);s.position.set(mx+.12,fy+1.7,0);s.rotation.y=Math.PI/2;g.add(s);
    const top=v3(mx,fy+5,0);[[4.3,h.userData.sec(.96).top,0],[-4.3,h.userData.sec(-.96).top,0],[mx,h.userData.sec(.05).top,1.0],[mx,h.userData.sec(.05).top,-1.0]].forEach(p=>g.add(V.rope(top,v3(...p))));
    const st=K.oar(3);st.position.set(-3.6,h.userData.sec(-.8).top,.95);st.rotation.set(.3,0,2.4);g.add(st);
    K.crew(g,'axe',[[1.9,fy+.03,.35,Math.PI/2],[-1.6,fy+.03,-.35,-Math.PI/2]]);g.userData.lift=.62;return g;};
  // 2: Snekkja (raider): the classic warship, red and white stripes, spiral stern, spear throwers
  K.snekkja=()=>{const g=new THREE.Group(),h=K.hull({L:12,B:2.2,D:1.05,up:1.7,strakes:7,m:K.m.oak});g.add(h);
    K.post(h,1,2.1,true,K.m.tar);K.post(h,-1,1.9,true,K.m.tar);K.dress(g,h,-.75,.75,10,.2,8,3.6,1,-1.13);
    const fy=h.userData.floor,mx=.3;g.add(V.rod(v3(mx,fy,0),v3(mx,fy+6.2,0),.09,K.m.oak));const s=K.square(5.6,3.9,K.sail.snekkja);s.position.set(mx+.12,fy+2,0);s.rotation.y=Math.PI/2;g.add(s);
    const top=v3(mx,fy+6.2,0);[[5.8,h.userData.sec(.96).top,0],[-5.8,h.userData.sec(-.96).top,0],[mx-.4,h.userData.sec(.05).top,1.15],[mx-.4,h.userData.sec(.05).top,-1.15],[mx+.6,h.userData.sec(.05).top,1.15],[mx+.6,h.userData.sec(.05).top,-1.15]].forEach(p=>g.add(V.rope(top,v3(...p))));
    const st=K.oar(3.6);st.position.set(-4.8,h.userData.sec(-.8).top,1.05);st.rotation.set(.3,0,2.4);g.add(st);
    K.crew(g,'spear',[[2.4,fy+.03,.45,0],[-.9,fy+.03,.45,0],[2.4,fy+.03,-.45,Math.PI],[-.9,fy+.03,-.45,Math.PI]]);g.userData.lift=.68;return g;};
  // 3: Drakkar (dragon ship): the great warship, carved dragon head at the bow, latticed red sail, archers
  K.drakkar=()=>{const g=new THREE.Group(),h=K.hull({L:15,B:2.6,D:1.2,up:2.0,strakes:8,m:K.m.tar});g.add(h);
    const cv=K.post(h,1,2.6,false,K.m.tar);K.post(h,-1,2.4,true,K.m.tar);
    const head=K.dragon(1.5),tp=cv.getPoint(1);head.position.copy(tp).add(v3(.25,.2,0));head.rotation.z=-.12;g.add(head);g.userData.head=head;
    // dragon tail at the stern post tip
    const tail=new THREE.Mesh(new THREE.ConeGeometry(.12,.6,6),K.m.red);const ts=h.userData.sec(-.99);tail.position.set(ts.x-.2,ts.top+2.5,0);tail.rotation.z=.9;g.add(tail);
    K.dress(g,h,-.78,.75,14,.22,11,4.0,1,-1.2);
    const fy=h.userData.floor,mx=.2;g.add(V.rod(v3(mx,fy,0),v3(mx,fy+7.2,0),.11,K.m.oak));const s=K.square(6.8,4.6,K.sail.drakkar);s.position.set(mx+.14,fy+2.3,0);s.rotation.y=Math.PI/2;g.add(s);
    const vane=new THREE.Mesh(new THREE.PlaneGeometry(.5,.35),std({color:L('#c99a32'),metalness:.7,roughness:.35,side:THREE.DoubleSide}));vane.position.set(mx+.25,fy+7.35,0);g.add(vane);
    const top=v3(mx,fy+7.2,0);[[7.3,h.userData.sec(.96).top,0],[-7.3,h.userData.sec(-.96).top,0],[mx-.5,h.userData.sec(.05).top,1.35],[mx-.5,h.userData.sec(.05).top,-1.35],[mx+.7,h.userData.sec(.05).top,1.35],[mx+.7,h.userData.sec(.05).top,-1.35]].forEach(p=>g.add(V.rope(top,v3(...p))));
    // steering oar on the right side (the steerboard) and the chieftain's tent at the stern
    const st=K.oar(4.2);st.position.set(-6,h.userData.sec(-.8).top,1.25);st.rotation.set(.3,0,2.4);g.add(st);
    const tent=new THREE.Mesh(new THREE.CylinderGeometry(.01,1.0,1.3,4,1,true),std({color:L('#d9cba8'),roughness:.95,side:THREE.DoubleSide,map:sailT(['#d9cba8','#b3261a'])}));tent.rotation.y=Math.PI/4;tent.scale.set(1.2,1,.9);tent.position.set(-4.0,fy+.68,0);g.add(tent);
    K.crew(g,'bow',[[3.2,fy+.03,.5,0],[1.3,fy+.03,.5,0],[-1.8,fy+.03,.5,0],[3.2,fy+.03,-.5,Math.PI],[1.3,fy+.03,-.5,Math.PI],[-1.8,fy+.03,-.5,Math.PI]]);
    g.userData.lift=.75;return g;};
  window.__LK=K;return K;}
