// Season 4 design: your own island. It grows in three stages as you build it up:
//   1 Castaway camp  -> 2 Harbour town -> 3 Sea fortress.
// Built from the game's own materials (M) so it looks like it belongs in Broadside Bay. Flies your own flag and emblem.
// Design stage only: not used by the game yet.
function islandKit(){const K={};let seed=11;const rnd2=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;},rr=(a,b)=>a+(b-a)*rnd2();
  const stone=std({color:L('#a8a294'),roughness:.95,flatShading:true}),stoneD=std({color:L('#7d786d'),roughness:.95,flatShading:true}),
    gold=std({color:L('#ffcf55'),metalness:1,roughness:.25,emissive:L('#6a4200'),emissiveIntensity:.4}),dark=std({color:L('#1a130d'),roughness:1}),
    fire=std({color:L('#ffb050'),emissive:L('#ff6a10'),emissiveIntensity:2.4}),glass=std({color:L('#ffe3a0'),emissive:L('#ffb347'),emissiveIntensity:1.4}),
    canvas=std({color:L('#e9dfc6'),roughness:.9,side:THREE.DoubleSide}),thatch=std({color:L('#b8914e'),roughness:1,flatShading:true});
  K.mat={stone,gold};
  const add=(g,geo,mat,x,y,z,ry,cast)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=cast!==false;m.receiveShadow=true;g.add(m);return m;};
  const glow=(g,x,y,z,s,col)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:L(col||'#ffc46a'),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));sp.position.set(x,y,z);sp.scale.setScalar(s);g.add(sp);};
  // ground: a bigger island than the wild ones, sand ring, grass top, a rocky headland
  K.ground=(g,r,lift)=>{const sg=new THREE.SphereGeometry(1,64,16,0,TAU,0,Math.PI/2),p=sg.attributes.position,s0=rr(0,9);
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),n=1+.1*Math.sin(a*3+s0)+.06*Math.sin(a*5+s0*2);p.setXYZ(i,x*r*1.3*n,y*1.6,z*r*1.3*n);}
    sg.computeVertexNormals();const sand=add(g,sg,M.sand,0,-.6,0,0,false);
    const gg=new THREE.SphereGeometry(1,48,12,0,TAU,0,Math.PI/2),gp=gg.attributes.position;for(let i=0;i<gp.count;i++){const x=gp.getX(i),y=gp.getY(i),z=gp.getZ(i),a=Math.atan2(z,x),n=1+.12*Math.sin(a*4+s0);gp.setXYZ(i,x*r*.95*n,y*(lift||.8),z*r*.95*n);}
    gg.computeVertexNormals();add(g,gg,M.grass,0,.6,0,0,false);
    for(let i=0;i<7;i++){const a=rr(-.9,.9)+Math.PI*1.1,d=r*rr(1.05,1.4),rk=add(g,new THREE.DodecahedronGeometry(rr(.6,1.4),0),M.rock,Math.cos(a)*d,rr(-.1,.5),Math.sin(a)*d,rr(0,6));rk.scale.y=rr(.6,1.1);}};
  const hut=(g,x,z,ry,w,d,h,roofM)=>{add(g,new THREE.BoxGeometry(w,h,d),M.wall,x,.6+h/2,z,ry);const ro=add(g,new THREE.ConeGeometry(Math.max(w,d)*.8,h*.75,4),roofM||M.roof,x,.6+h+h*.37,z,ry+Math.PI/4);ro.scale.z=d/w;
    const dr=add(g,new THREE.BoxGeometry(.5,.9,.05),dark,0,0,0);dr.position.set(x+Math.sin(ry)*(d/2+.01),.6+.45,z+Math.cos(ry)*(d/2+.01));dr.rotation.y=ry;};
  const jetty=(g,x0,z0,len,ry)=>{const j=new THREE.Group();j.position.set(x0,0,z0);j.rotation.y=ry;g.add(j);add(j,new THREE.BoxGeometry(len,.25,2.2),M.plank,len/2,.8,0);
    for(let i=0;i<=Math.round(len/2.2);i++)[-1,1].forEach(z=>add(j,new THREE.CylinderGeometry(.13,.13,2.4,6),M.plank,i*len/Math.round(len/2.2),0,z));
    add(j,new THREE.CylinderGeometry(.35,.35,.7,10),M.barrel,len-1,1.28,.6);add(j,new THREE.BoxGeometry(.6,.6,.6),M.barrel,len-1.8,1.23,-.6,.5);return j;};
  // your flag on a tall pole, cloth rippling, with your colour and emblem (the same flag the ship flies)
  K.flag=(g,x,y0,z,h,col,em,ecol)=>{add(g,new THREE.CylinderGeometry(.08,.1,h,8),M.mast,x,y0+h/2,z);add(g,new THREE.SphereGeometry(.14,10,8),gold,x,y0+h+.1,z);
    const fg=new THREE.PlaneGeometry(2.4,1.4,16,4),p=fg.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)+1.2)/2.4;p.setZ(i,Math.sin(u*5)*.18*u);}fg.computeVertexNormals();
    const t=(typeof flagTex==='function')?flagTex(col,em,ecol):null;const fm=std({map:t||null,color:t?0xffffff:L(col),side:THREE.DoubleSide,roughness:.8});const f=add(g,fg,fm,x+1.25,y0+h-.75,z);f.rotation.y=-.3;};
  const cannon=(g,x,y,z,ry)=>{const c=new THREE.Group();c.position.set(x,y,z);c.rotation.y=ry;g.add(c);add(c,new THREE.CylinderGeometry(.16,.24,1.5,10),M.iron,0,.35,.55).rotation.x=Math.PI/2-.08;
    add(c,new THREE.BoxGeometry(.7,.3,.9),M.plank,0,.12,0);[-1,1].forEach(s=>add(c,new THREE.CylinderGeometry(.2,.2,.08,10),M.plank,s*.38,.15,.2).rotation.z=Math.PI/2);return c;};
  // round stone tower with battlements and a cannon on top
  const tower=(g,x,z,h,r,gun)=>{add(g,new THREE.CylinderGeometry(r,r*1.12,h,14),stone,x,.5+h/2,z);for(let i=0;i<10;i++){const a=i/10*TAU;add(g,new THREE.BoxGeometry(.42,.5,.42),stone,x+Math.cos(a)*r*.92,.5+h+.25,z+Math.sin(a)*r*.92,-a);}
    add(g,new THREE.CylinderGeometry(r*1.02,r*1.02,.25,14),stoneD,x,.5+h*.7,z);for(let k=0;k<2;k++){const a=k*Math.PI+.6;add(g,new THREE.BoxGeometry(.3,.6,.1),dark,x+Math.cos(a)*r*1.0,.5+h*.45,z+Math.sin(a)*r*1.0,-a+Math.PI/2);}
    if(gun!==false)cannon(g,x,.5+h,z,Math.atan2(x,z));};
  // a run of stone wall with battlements between two points
  const wall=(g,x0,z0,x1,z1,h)=>{const L2=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),mx=(x0+x1)/2,mz=(z0+z1)/2;add(g,new THREE.BoxGeometry(L2,h,1),stone,mx,.5+h/2,mz,-a);
    const n=Math.floor(L2/.9);for(let i=0;i<n;i++){if(i%2)continue;const t=(i+.5)/n-.5;add(g,new THREE.BoxGeometry(.5,.45,1.05),stone,mx+Math.cos(a)*t*L2,.5+h+.22,mz+Math.sin(a)*t*L2,-a);}};
  // the treasure vault: squat stone strongroom, golden dome, a great iron door with gold studs
  const vault=(g,x,z,ry)=>{const v=new THREE.Group();v.position.set(x,0,z);v.rotation.y=ry;g.add(v);add(v,new THREE.BoxGeometry(4,3,4),stone,0,.6+1.5,0);add(v,new THREE.BoxGeometry(4.4,.4,4.4),stoneD,0,.6+3.1,0);
    add(v,new THREE.SphereGeometry(1.8,24,12,0,TAU,0,Math.PI/2),gold,0,.6+3.3,0);add(v,new THREE.ConeGeometry(.2,1,8),gold,0,.6+5.4,0);
    add(v,new THREE.BoxGeometry(1.6,2,.15),M.iron,0,.6+1,2.03);for(let i=0;i<3;i++)for(let j=0;j<4;j++)add(v,new THREE.SphereGeometry(.07,6,4),gold,-.5+i*.5,.6+.4+j*.45,2.12);
    [-1,1].forEach(s=>{add(v,new THREE.CylinderGeometry(.3,.35,3.2,10),stoneD,s*1.6,.6+1.6,2.2);glow(v,s*1.6,.6+3.6,2.2,1.6);add(v,new THREE.SphereGeometry(.16,8,6),fire,s*1.6,.6+3.4,2.2);});
    for(let i=0;i<8;i++)add(v,new THREE.CylinderGeometry(.2,.2,.06,10),gold,rr(-1,1),.62,2.6+rr(0,.8));return v;};
  // lighthouse, the game's own red and white one, a little taller
  const lighthouse=(g,x,z,h)=>{const tr=y=>1-.3*(y/h);add(g,new THREE.CylinderGeometry(.7,1,h,16),M.lhWhite,x,.5+h/2,z);[.3,.6].forEach(f=>add(g,new THREE.CylinderGeometry(tr(h*f+.4)+.03,tr(h*f-.4)+.03,.8,16),M.lhRed,x,.5+h*f,z));
    add(g,new THREE.CylinderGeometry(.95,.95,.28,16),M.iron,x,.5+h+.1,z);add(g,new THREE.SphereGeometry(.48,14,10),M.lamp,x,.5+h+.6,z);add(g,new THREE.ConeGeometry(.82,.9,16),M.lhRed,x,.5+h+1.4,z);glow(g,x,.5+h+.6,z,4.2);};
  // slipway with a new ship being built: keel and ribs, scaffold, timber stacks
  const shipyard=(g,x,z,ry)=>{const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);const ramp=add(s,new THREE.BoxGeometry(9,.3,3.4),M.plank,0,.45,0);ramp.rotation.z=-.08;
    add(s,new THREE.BoxGeometry(7.4,.3,.3),M.mast,0,1.1,0).rotation.z=-.08;for(let i=0;i<9;i++){const xx=-3.2+i*.8,h=1.3-Math.abs(i-4)*.12,rib=add(s,new THREE.TorusGeometry(h,.09,5,14,Math.PI),M.mast,xx,1.2+h-.08*xx,0);rib.rotation.y=Math.PI/2;rib.rotation.x=Math.PI;rib.position.y=1.15-.08*xx+h;rib.scale.y=-1;}
    [-1,1].forEach(sd=>{for(let i=0;i<3;i++)add(s,new THREE.CylinderGeometry(.07,.07,3.2,6),M.mast,-2.8+i*2.8,1.9,sd*1.7);add(s,new THREE.BoxGeometry(6.4,.08,.5),M.plank,0,2.6,sd*1.7);});
    for(let i=0;i<5;i++)add(s,new THREE.CylinderGeometry(.16,.16,3,6),M.bark,-5.5,.7+i%3*.3,-1+i*.4).rotation.z=Math.PI/2;return s;};
  const palms=(g,n,r,ar)=>{for(let i=0;i<n;i++){const a=ar?rr(ar[0],ar[1]):rr(0,TAU),d=rr(r*.3,r*.85);makePalm(g,Math.cos(a)*d,.9,Math.sin(a)*d,rr(3,4.4),rr(-.5,.5),rr(0,TAU));}};
  const bushes=(g,n,r)=>{for(let i=0;i<n;i++){const b=add(g,new THREE.DodecahedronGeometry(rr(.35,.7),0),i%2?M.bush2:M.bush,0,0,0);const a=rr(0,TAU),d=rr(r*.2,r*.9);b.position.set(Math.cos(a)*d,1.0,Math.sin(a)*d);b.scale.y=.7;}};
  // ---- pieces the player can buy and place anywhere on the island (Gary, 15 Dec: fully customisable) ----
  const roofs={red:M.roof,blue:std({color:L('#2f5d8a'),roughness:.8}),green:std({color:L('#3f6b3a'),roughness:.8}),slate:std({color:L('#4a4f57'),roughness:.8})};
  const keep=(g,x,z,ry)=>{const k=new THREE.Group();k.position.set(x,0,z);k.rotation.y=ry||0;g.add(k);add(k,new THREE.BoxGeometry(3.4,7,3.4),stone,0,.5+3.5,0);
    for(let i=0;i<12;i++){const s2=Math.floor(i/3),t=(i%3-1)*1.1,xs=[[t,1.6],[1.6,t],[t,-1.6],[-1.6,t]][s2];add(k,new THREE.BoxGeometry(.5,.5,.5),stone,xs[0],.5+7.25,xs[1]);}
    for(let j=0;j<3;j++)add(k,new THREE.BoxGeometry(.35,.7,.1),glass,0,.5+2+j*1.8,1.72,0,false);return k;};
  const tavern=(g,x,z,ry,roof)=>{const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry||0;g.add(t);add(t,new THREE.BoxGeometry(4,2.6,3),M.wall,0,.6+1.3,0);
    const r1=add(t,new THREE.CylinderGeometry(1.8,1.8,4.3,3),roof||M.roof,0,.6+2.6+.55,0);r1.rotation.z=Math.PI/2;r1.scale.z=.9;add(t,new THREE.BoxGeometry(.9,1.4,.08),dark,0,.6+.7,1.53);
    [-1.3,1.3].forEach(xx=>add(t,new THREE.BoxGeometry(.6,.6,.08),glass,xx,.6+1.5,1.53,0,false));add(t,new THREE.BoxGeometry(.06,.9,.06),M.iron,1.9,.6+2.2,1.6);
    add(t,new THREE.BoxGeometry(.7,.5,.06),M.plank,2.2,.6+1.8,1.6);add(t,new THREE.CylinderGeometry(.3,.3,.6,10),M.barrel,-2.4,.9,1.2);add(t,new THREE.CylinderGeometry(.3,.3,.6,10),M.barrel,-2.4,.9,.5);return t;};
  const stall=(g,x,z,ry,col)=>{const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry||0;g.add(t);add(t,new THREE.BoxGeometry(1.8,.8,1),M.plank,0,.6+.4,0);
    [[-.8,-.45],[.8,-.45],[-.8,.45],[.8,.45]].forEach(([a2,b2])=>add(t,new THREE.CylinderGeometry(.05,.05,1.9,5),M.mast,a2,.6+.95,b2));
    const aw=add(t,new THREE.BoxGeometry(2.1,.08,1.4),std({color:L(col||'#c8402e'),roughness:.8}),0,.6+1.9,0);aw.rotation.x=.18;
    for(let i=0;i<5;i++)add(t,new THREE.SphereGeometry(.14,8,6),[M.flowerY,M.flowerR,M.parrotG||M.bush2][i%3],-.6+i*.3,.6+.9,0);return t;};
  const windmill=(g,x,z,ry)=>{const w=new THREE.Group();w.position.set(x,0,z);w.rotation.y=ry||0;g.add(w);add(w,new THREE.CylinderGeometry(.9,1.3,4.5,10),M.wall,0,.6+2.25,0);add(w,new THREE.ConeGeometry(1.1,1.2,10),M.roof,0,.6+5.1,0);
    const hub=new THREE.Group();hub.position.set(0,.6+4.2,1.1);w.add(hub);for(let i=0;i<4;i++){const bl=new THREE.Group();bl.rotation.z=i*Math.PI/2+.3;hub.add(bl);add(bl,new THREE.BoxGeometry(.12,2.6,.06),M.plank,0,1.3,0);add(bl,new THREE.BoxGeometry(.6,2,.03),canvas,.36,1.5,0);}return w;};
  const statue=(g,x,z,ry)=>{const s3=new THREE.Group();s3.position.set(x,0,z);s3.rotation.y=ry||0;g.add(s3);add(s3,new THREE.BoxGeometry(1.4,1,1.4),stone,0,.6+.5,0);
    add(s3,new THREE.CylinderGeometry(.3,.45,1.6,10),gold,0,.6+1.8,0);add(s3,new THREE.SphereGeometry(.28,12,10),gold,0,.6+2.85,0);add(s3,new THREE.CylinderGeometry(.42,.42,.12,12),gold,0,.6+3.12,0);add(s3,new THREE.CylinderGeometry(.24,.28,.3,12),gold,0,.6+3.3,0);
    const sw=add(s3,new THREE.BoxGeometry(.08,1.4,.08),gold,.5,.6+2.4,0);sw.rotation.z=-.5;return s3;};
  const garden=(g,x,z,n)=>{for(let i=0;i<(n||5);i++){const b=add(g,new THREE.DodecahedronGeometry(rr(.3,.5),0),i%2?M.bush2:M.bush,x+rr(-1,1),1.0,z+rr(-1,1));b.scale.y=.7;
    for(let k=0;k<3;k++)add(g,new THREE.SphereGeometry(.09,5,4),k%2?M.flowerY:M.flowerR,b.position.x+rr(-.4,.4),1.25,b.position.z+rr(-.4,.4),0,false);}};
  K.items={hut:(g,x,z,ry,o)=>hut(g,x,z,ry||0,2.2,1.8,1.7,roofs[o&&o.roof||'red']),house:(g,x,z,ry,o)=>hut(g,x,z,ry||0,2.8,2.2,2.2,roofs[o&&o.roof||'red']),
    tavern:(g,x,z,ry,o)=>tavern(g,x,z,ry,roofs[o&&o.roof||'red']),stall:(g,x,z,ry,o)=>stall(g,x,z,ry,o&&o.col),windmill:(g,x,z,ry)=>windmill(g,x,z,ry),
    vault:(g,x,z,ry)=>vault(g,x,z,ry||0),lighthouse:(g,x,z)=>lighthouse(g,x,z,8),keep:(g,x,z,ry)=>keep(g,x,z,ry),tower:(g,x,z)=>tower(g,x,z,5,1.4),
    wall:(g,x,z,ry,o)=>wall(g,x,z,o.x1,o.z1,3),jetty:(g,x,z,ry,o)=>jetty(g,x,z,(o&&o.len)||10,ry||0),shipyard:(g,x,z,ry)=>shipyard(g,x,z,ry||0),
    palm:(g,x,z)=>makePalm(g,x,.9,z,rr(3.2,4.4),rr(-.4,.4),rr(0,TAU)),garden:(g,x,z,ry,o)=>garden(g,x,z,o&&o.n),statue:(g,x,z,ry)=>statue(g,x,z,ry),
    cannon:(g,x,z,ry)=>cannon(g,x,1.2,z,ry||0),campfire:(g,x,z)=>{for(let i=0;i<4;i++){const lg=add(g,new THREE.CylinderGeometry(.09,.11,1.1,6),M.bark,x,1.25,z);lg.rotation.order='YXZ';lg.rotation.set(Math.PI/2-.35,i*.8,0);}add(g,new THREE.ConeGeometry(.35,.9,8),fire,x,1.6,z,0,false);glow(g,x,1.7,z,2.6,'#ff9a40');},
    flag:(g,x,z,ry,o)=>K.flag(g,x,o&&o.y0||.9,z,o&&o.h||6,o.col,o.em,o.ecol)};
  // build an island from a list of placed items: [[item,x,z,rotation,options],...]
  K.build=(r,items,lift)=>{seed=31;const g=new THREE.Group();K.ground(g,r,lift||.8);items.forEach(([n,x,z,ry,o])=>K.items[n](g,x,z,ry,o||{}));g.userData.r=r;return g;};
  // build-mode helpers: a square grid over the grass, and a see-through green "ghost" of the item being placed
  K.grid=(r,y)=>{const pts=[],s=1.5,n=Math.ceil(r/s);for(let i=-n;i<=n;i++){const a=i*s,h=Math.sqrt(Math.max(0,r*r-a*a));if(h<=0)continue;pts.push(a,y,-h,a,y,h,-h,y,a,h,y,a);}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const l=new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0xfff2c0,transparent:true,opacity:.55,depthTest:false}));l.renderOrder=4;return l;};
  K.ghost=(name,ry,o)=>{const g=new THREE.Group();K.items[name](g,0,0,ry||0,o||{});const gm=new THREE.MeshBasicMaterial({color:0x00ff55,transparent:true,opacity:.75,depthWrite:false,fog:false});
    g.traverse(m=>{if(m.isMesh){m.material=gm;m.castShadow=false;}});const ring=new THREE.Mesh(new THREE.RingGeometry(1.7,2,40),new THREE.MeshBasicMaterial({color:0x5cff8a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthTest:false}));ring.rotation.x=-Math.PI/2;ring.position.y=1.45;ring.renderOrder=5;g.add(ring);return g;};
  // small picture of one item for the build shop (own renderer, see-through background)
  K.thumb=(name,o,dist)=>{if(!K.TR){const cv=document.createElement('canvas');cv.width=cv.height=256;const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(256,256,false);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.setClearColor(0,0);
      const S=new THREE.Scene();S.add(new THREE.HemisphereLight(0xdff2ff,0x5a4630,.9));const d=new THREE.DirectionalLight(0xfff2dd,1.4);d.position.set(5,9,7);S.add(d);K.TR={R,S,cv,cam:new THREE.PerspectiveCamera(32,1,.1,200)};}
    const T=K.TR,g=new THREE.Group();K.items[name](g,0,0,0,o||{});T.S.add(g);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3()).length();
    const D=(dist||1.25)*sz;T.cam.position.set(c.x+D*.55,c.y+D*.42,c.z+D*.72);T.cam.lookAt(c);T.R.render(T.S,T.cam);const u=T.cv.toDataURL('image/png');T.S.remove(g);return u;};
  // ---- the three stages ----
  K.island=(level,look)=>{seed=11+level;const g=new THREE.Group(),L0=look||{col:'#a8302a',em:'star',ecol:'#ece8dc'};
    if(level===1){const r=5;K.ground(g,r,.55);
      // a castaway camp: palm-leaf hut, sail-cloth shelter, campfire, a half-buried chest, a short jetty and your flag
      const h=new THREE.Group();g.add(h);add(h,new THREE.BoxGeometry(2.2,1.2,1.8),M.plank,-1.2,1.2,-.8,.3);const ro=add(h,new THREE.ConeGeometry(1.9,1.4,4),thatch,-1.2,2.5,-.8,.3+Math.PI/4);
      const sh=add(g,new THREE.PlaneGeometry(2.6,2),canvas,1.6,1.6,-1.6,.5);sh.rotation.x=-.7;[[0.5,-2.2],[2.6,-1]].forEach(([x,z])=>add(g,new THREE.CylinderGeometry(.06,.06,1.9,5),M.mast,x,1.5,z));
      for(let i=0;i<4;i++){const lg=add(g,new THREE.CylinderGeometry(.09,.11,1.1,6),M.bark,.6,1.25,1.1,i*.8);lg.rotation.z=Math.PI/2-.35;lg.rotation.order='YXZ';lg.rotation.y=i*.8;}
      add(g,new THREE.ConeGeometry(.35,.9,8),fire,.6,1.6,1.1,0,false);glow(g,.6,1.7,1.1,2.6,'#ff9a40');
      const ch=add(g,new THREE.BoxGeometry(1,.6,.7),M.barrel,-2.4,1.05,1.4,.4);ch.rotation.z=.15;add(g,new THREE.BoxGeometry(1.04,.12,.74),gold,-2.4,1.3,1.4,.4);
      jetty(g,r*1.1,0,6,0);K.flag(g,-.2,.9,2.4,5,L0.col,L0.em,L0.ecol);palms(g,4,r);bushes(g,6,r);
      g.userData.dock=new THREE.Vector3(r*1.1+6,0,2.6);}
    if(level===2){const r=7.5;K.ground(g,r,.7);
      // harbour town: long dock, warehouse, three houses, the lighthouse, a first cannon tower and the vault
      jetty(g,r*1.05,-1,12,0);jetty(g,r*.8,4.5,8,.35);
      add(g,new THREE.BoxGeometry(5,2.4,3),M.wall,3.2,.6+1.2,-3.6,.1);const wr=add(g,new THREE.CylinderGeometry(1.7,1.7,5.2,3,1,false),M.roof,3.2,.6+2.4+.6,-3.6);wr.rotation.z=Math.PI/2;wr.rotation.y=.1;wr.scale.z=.9;
      hut(g,-2.5,3.2,.4,2.4,2,1.8);hut(g,-4.8,.6,1.2,2,1.8,1.6);hut(g,.4,4.4,-.2,2.2,1.8,1.7);
      lighthouse(g,r*.95,-r*.55,8);tower(g,-r*.75,-r*.55,4,1.3);vault(g,-1.2,-2,.15);
      K.flag(g,1.6,.9,.8,7,L0.col,L0.em,L0.ecol);palms(g,5,r,[1.6,4.6]);bushes(g,8,r);
      for(let i=0;i<6;i++)add(g,new THREE.CylinderGeometry(.32,.32,.7,10),M.barrel,r*1.05+1+rr(0,9),1.28,-1.6+rr(-.2,.2));
      g.userData.dock=new THREE.Vector3(r*1.05+7,0,-3.6);}
    if(level===3){const r=10;K.ground(g,r,.95);
      // sea fortress: curtain walls and four cannon towers round the vault and keep, a harbour mole, the shipyard, lighthouse
      const T=[[-6,-6],[6,-6],[6,5],[-6,5]];T.forEach(([x,z])=>tower(g,x,z,5,1.4));for(let i=0;i<4;i++){const [a,b]=[T[i],T[(i+1)%4]];if(i===1){const mz=(a[1]+b[1])/2;wall(g,a[0],a[1]+1.3,a[0],mz-1.4,3.2);wall(g,a[0],mz+1.4,b[0],b[1]-1.3,3.2);
          add(g,new THREE.BoxGeometry(1.2,4.2,3.4),stoneD,a[0],.5+2.1,mz);add(g,new THREE.BoxGeometry(.3,2.4,2),M.iron,a[0]+.5,.5+1.2,mz);}
        else{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);wall(g,a[0]+dx/l*1.3,a[1]+dz/l*1.3,b[0]-dx/l*1.3,b[1]-dz/l*1.3,3.2);}}
      // keep: tall square tower with your flag
      add(g,new THREE.BoxGeometry(3.4,7,3.4),stone,-2.6,.5+3.5,1.4);for(let i=0;i<12;i++){const s=Math.floor(i/3),t=(i%3-1)*1.1,xs=[[t,1.6],[1.6,t],[t,-1.6],[-1.6,t]][s];add(g,new THREE.BoxGeometry(.5,.5,.5),stone,-2.6+xs[0],.5+7.25,1.4+xs[1]);}
      for(let k=0;k<3;k++)add(g,new THREE.BoxGeometry(.35,.7,.1),glass,-2.6,.5+2+k*1.8,3.12,0,false);
      K.flag(g,-2.6,7.5,1.4,4.5,L0.col,L0.em,L0.ecol);vault(g,2,-1.2,-Math.PI/2);
      hut(g,1.6,3.2,0,2,1.6,1.6);
      // harbour outside the gate: stone mole, two jetties, lighthouse at the end
      wall(g,8,-1,16,-1,1.2);jetty(g,8.5,2.2,10,0);jetty(g,8.5,-4.4,8,0);lighthouse(g,17,-1,9);shipyard(g,-r*.6,r*1.15,Math.PI*.95);
      [[-9,-1],[0,-9.5],[0,9]].forEach(([x,z])=>cannon(g,x,1.2,z,Math.atan2(x,z)));
      palms(g,6,r*1.05,[2.2,4.1]);bushes(g,10,r);for(let i=0;i<8;i++)add(g,new THREE.CylinderGeometry(.32,.32,.7,10),M.barrel,9+rr(0,7),1.28,1.2+rr(-.2,.2));
      g.userData.dock=new THREE.Vector3(14,0,4.6);}
    return g;};
  // ==== DETAILED, REALISTIC VERSIONS (Gary 15 Dec: "a little more detailed and realistic to match the rest of the game") ====
  // painted textures: honey limestone blocks (Maltese stone), lime plaster, clay roof tiles, cobbles, awning stripes
  const nz=(x,y,s)=>{const h=(a,b)=>{const t=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return t-Math.floor(t);};const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v;};
  const fb=(x,y,s)=>(nz(x,y,s)*.5+nz(x*2.1,y*2.1,s+1)*.28+nz(x*4.3,y*4.3,s+2)*.14+nz(x*9,y*9,s+3)*.08);
  const paint=(W,H,fn)=>{const c=document.createElement('canvas'),h=document.createElement('canvas');c.width=h.width=W;c.height=h.height=H;const cx=c.getContext('2d'),hx=h.getContext('2d'),ci=cx.createImageData(W,H),hi=hx.createImageData(W,H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,[r,g,b,ht]=fn(x/W,y/H,x,y);ci.data[o]=r;ci.data[o+1]=g;ci.data[o+2]=b;ci.data[o+3]=255;const hv=Math.max(0,Math.min(255,ht*255));hi.data[o]=hi.data[o+1]=hi.data[o+2]=hv;hi.data[o+3]=255;}
    cx.putImageData(ci,0,0);hx.putImageData(hi,0,0);const T=new THREE.CanvasTexture(c),B=new THREE.CanvasTexture(h);T.encoding=THREE.sRGBEncoding;[T,B].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;});return [T,B];};
  const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)));
  const TX={};
  // limestone ashlar: 6 courses per tile, staggered blocks, each block its own shade, worn edges, darker near the ground
  TX.lime=paint(512,512,(u,v)=>{const rows=6,y=v*rows,row=Math.floor(y),fy=y-row,off=(row%2)*.5,bw=[.5,.33,.5,.25][row%4],x=u/bw+off,col=Math.floor(x),fx=x-col;
    const e=Math.min(fy,1-fy,fx*bw*rows,(1-fx)*bw*rows),mort=e<.05,bev=Math.min(1,e*9),sh=nz(col*3.1,row*7.3,5),n=fb(u*14,v*14,3);
    let c=mx([206,186,138],[230,214,170],sh*.9+n*.5-.2);c=mx(c,[170,150,108],Math.max(0,fb(u*5,v*5,9)-.55)*2.2);if(mort)c=[168,156,128];
    return [...c.map(t=>t*(.86+bev*.14)),mort?.15:.45+bev*.4+n*.15];});
  TX.plaster=paint(256,256,(u,v)=>{const n=fb(u*10,v*10,4),s=fb(u*3,v*3,8);let c=mx([238,230,212],[226,214,192],n);c=mx(c,[204,190,164],Math.max(0,s-.6)*2);return [...c,.5+n*.25];});
  // clay roof tiles in rows of rounded tiles, each tile slightly different, shadow under every row
  const tiles=(base,dk)=>paint(256,256,(u,v)=>{const rows=8,y=v*rows,row=Math.floor(y),fy=y-row,x=u*8+(row%2)*.5,ti=Math.floor(x),fx=x-ti,rnd=nz(ti*5.7,row*3.3,2);
    const curve=Math.sin(fx*Math.PI),edge=fy>.84?(1-(fy-.84)/.16):1,shade=.62+.38*curve;let c=mx(base,dk,rnd*.9);c=c.map(t=>t*shade*(.75+.25*edge));c=mx(c,[90,86,70],Math.max(0,fb(u*6,v*6,7)-.62)*1.6);
    return [...c,curve*.8*edge+.1];});
  TX.tile={red:tiles([196,92,56],[160,66,42]),blue:tiles([62,104,150],[40,74,112]),green:tiles([84,122,74],[58,92,52]),slate:tiles([96,102,110],[66,70,78])};
  TX.cobble=paint(256,256,(u,v)=>{let best=9,sec=9,id=0;for(let i=0;i<36;i++){const px=(i%6+.5+(nz(i,1,3)-.5)*.6)/6,py=(Math.floor(i/6)+.5+(nz(i,2,3)-.5)*.6)/6;for(const ox of[-1,0,1])for(const oy of[-1,0,1]){const d=Math.hypot(u-px-ox,v-py-oy);if(d<best){sec=best;best=d;id=i;}else if(d<sec)sec=d;}}
    const gap=(sec-best)<.018,dome=Math.max(0,1-best*9);let c=mx([150,140,122],[196,186,164],nz(id,9,1));c=c.map(t=>t*(.8+.2*dome));if(gap)c=[74,66,54];return [...c,gap?0:.3+dome*.6];});
  TX.straw=paint(256,256,(u,v)=>{const s=fb(u*40,v*3,6),l=nz(u*90,v*2,2);let c=mx([196,160,92],[150,116,60],s);c=c.map(t=>t*(.8+.2*l));return [...c,.3+s*.6];});
  const stripe=(col)=>{const c=document.createElement('canvas');c.width=128;c.height=8;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#efe6cf':col;x.fillRect(i*16,0,16,8);}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;};
  // materials whose texture repeats to the real size of the surface (so blocks and tiles stay the same size everywhere)
  const matCache={};const tm=(key,rx,ry,extra)=>{const k=key+rx.toFixed(2)+ry.toFixed(2);if(matCache[k])return matCache[k];const [T,B]=key.startsWith('tile_')?TX.tile[key.slice(5)]:TX[key];
    const t=T.clone(),b=B.clone();t.needsUpdate=b.needsUpdate=true;t.repeat.set(rx,ry);b.repeat.set(rx,ry);const tint={lime:L('#e6cf9f'),plaster:L('#f2ece0')}[key];return matCache[k]=std(Object.assign({map:t,bumpMap:b,bumpScale:.04,roughness:.92},tint?{color:tint}:{},extra||{}));};
  const box=(g,w,h,d,key,x,y,z,ry,S)=>{S=S||2.4;const geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv,n=geo.attributes.normal;
    for(let i=0;i<uv.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));const [U,V]=ax>.5?[d,h]:ay>.5?[w,d]:[w,h];uv.setXY(i,uv.getX(i)*U/S,uv.getY(i)*V/S);}return add(g,geo,tm(key,1,1),x,y,z,ry);};
  const cyl=(g,r0,r1,h,key,x,y,z,seg,S)=>{S=S||2.4;return add(g,new THREE.CylinderGeometry(r0,r1,h,seg||20),tm(key,Math.max(1,Math.round(TAU*r1/S)),h/S),x,y,z);};
  const shutterM={green:std({color:L('#3f6b4c'),roughness:.7}),blue:std({color:L('#2f5d8a'),roughness:.7}),red:std({color:L('#8a3a2c'),roughness:.7})},glassD=std({color:L('#22323c'),roughness:.15,metalness:.4}),frameM=std({color:L('#efe9dc'),roughness:.8}),timber=std({color:L('#4a3420'),roughness:.9});
  // pitched roof: two tiled slopes with real overhang, tiled ridge, plaster gable ends
  const gable=(g,w,d,h,y,key,ov)=>{ov=ov||.35;const R=new THREE.Group();R.position.y=y;g.add(R);const hw=w/2+ov,hd=d/2+ov,drop=ov*h/(d/2),S=1.2,sl=Math.hypot(hd,h+drop);
    [1,-1].forEach(s=>{const geo=new THREE.BufferGeometry(),P=[-hw,h,0,hw,h,0,hw,-drop,s*hd,-hw,-drop,s*hd],UV=[0,sl/S,2*hw/S,sl/S,2*hw/S,0,0,0];
      geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));geo.setIndex(s>0?[0,3,2,0,2,1]:[0,1,2,0,2,3]);geo.computeVertexNormals();
      const m=new THREE.Mesh(geo,tm('tile_'+key,1,1,{side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;R.add(m);
      const fas=add(R,new THREE.BoxGeometry(2*hw,.1,.06),timber,0,-drop-.04,s*hd);});
    const rg=add(R,new THREE.CylinderGeometry(.13,.13,2*hw+.1,10,1,false,0,Math.PI),tm('tile_'+key,1,1),0,h+.02,0);rg.rotation.z=Math.PI/2;rg.rotation.x=-Math.PI/2;
    [1,-1].forEach(s=>{const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute([s*w/2,0,-d/2,s*w/2,0,d/2,s*w/2,h,0],3));sg.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,d/2.4,0,d/4.8,h/2.4],2));
      sg.setIndex(s>0?[0,2,1]:[0,1,2]);sg.computeVertexNormals();const m=new THREE.Mesh(sg,tm('plaster',1,1));m.castShadow=true;R.add(m);});return R;};
  // window: white frame, glazing bars, stone sill and coloured shutters folded open; lit ones glow warm
  const win=(g,x,y,z,ry,w,h,lit,sc)=>{const W2=new THREE.Group();W2.position.set(x,y,z);W2.rotation.y=ry;g.add(W2);add(W2,new THREE.BoxGeometry(w,h,.04),lit?glass:glassD,0,0,0,0,false);
    [[0,h/2,w+.12,.08],[0,-h/2,w+.12,.08]].forEach(([a,b,ww,hh])=>add(W2,new THREE.BoxGeometry(ww,hh,.1),frameM,a,b,.03,0,false));[-1,1].forEach(s=>add(W2,new THREE.BoxGeometry(.08,h,.1),frameM,s*w/2,0,.03,0,false));
    add(W2,new THREE.BoxGeometry(.04,h,.07),frameM,0,0,.03,0,false);add(W2,new THREE.BoxGeometry(w,.04,.07),frameM,0,h*.1,.03,0,false);box(W2,w+.3,.1,.22,'lime',0,-h/2-.07,.08,0);
    if(sc){[-1,1].forEach(s=>{const sh=add(W2,new THREE.BoxGeometry(w/2+.02,h+.04,.05),shutterM[sc],s*(w*.75+.06),0,.05);for(let k=0;k<5;k++)add(W2,new THREE.BoxGeometry(w/2-.06,.02,.03),timber,s*(w*.75+.06),-h/2+.15+k*h/5.2,.09,0,false);});}return W2;};
  const door=(g,x,y,z,ry,w,h)=>{const D=new THREE.Group();D.position.set(x,y,z);D.rotation.y=ry;g.add(D);add(D,new THREE.BoxGeometry(w,h,.06),M.plank,0,h/2,0);for(let k=1;k<4;k++)add(D,new THREE.BoxGeometry(.02,h,.08),timber,-w/2+k*w/4,h/2,0,0,false);
    box(D,.18,h+.18,.16,'lime',-w/2-.09,h/2+.09,.04);box(D,.18,h+.18,.16,'lime',w/2+.09,h/2+.09,.04);box(D,w+.54,.2,.18,'lime',0,h+.12,.05);add(D,new THREE.SphereGeometry(.04,6,4),M.iron,w*.3,h*.5,.06,0,false);box(D,w+.4,.12,.4,'lime',0,.06,.18);return D;};
  const chimney=(g,x,y,z,h)=>{box(g,.55,h,.55,'lime',x,y+h/2,z);box(g,.7,.12,.7,'lime',x,y+h+.06,z);add(g,new THREE.CylinderGeometry(.12,.12,.25,8),std({color:L('#8a4a32')}),x,y+h+.24,z);};
  // house: limestone footing and corner quoins, plaster walls, framed windows with shutters, a proper door, tiled pitched roof, chimney
  const houseD=(g,x,z,ry,w,d,h,roof,floors,sc)=>{const H=new THREE.Group();H.position.set(x,0,z);H.rotation.y=ry||0;g.add(H);sc=sc||['green','blue','red'][Math.floor(rr(0,3))];
    box(H,w+.24,.45,d+.24,'lime',0,.6+.2,0);box(H,w,h,d,'plaster',0,.6+.4+h/2,0);for(let k=0;k<Math.floor(h/.5);k++)[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>box(H,k%2?.36:.24,.46,k%2?.24:.36,'lime',sx*(w/2-.1),.6+.4+.25+k*.5,sz*(d/2-.1)));
    const fl=floors||1,fh=h/fl;for(let f=0;f<fl;f++){const yy=.6+.4+fh*f+fh*.55;const n=Math.max(1,Math.floor(w/1.4));for(let i=0;i<n;i++){const xx=-w/2+(i+.5)*w/n;if(f===0&&Math.abs(xx)<.6&&n%2)continue;win(H,xx,yy,d/2+.02,0,.5,.7,f===fl-1&&i===0,sc);win(H,xx,yy,-d/2-.02,Math.PI,.5,.7,false,sc);}
      win(H,w/2+.02,yy,0,Math.PI/2,.45,.65,false,sc);win(H,-w/2-.02,yy,0,-Math.PI/2,.45,.65,f===0,sc);if(f>0)box(H,w+.06,.12,d+.06,'lime',0,.6+.4+fh*f,0);}
    door(H,n2(w),.6+.4,d/2+.03,0,.7,1.25);gable(H,w+.04,d+.04,d*.42,.6+.4+h,roof||'red');chimney(H,w*.3,.6+.4+h,-d*.15,d*.42+.4);return H;};
  const n2=w=>Math.floor(w/1.4)%2?0:0;
  // hut: plank walls on a stone base, thatched roof with a fringe, one shuttered window
  const hutD=(g,x,z,ry)=>{const H=new THREE.Group();H.position.set(x,0,z);H.rotation.y=ry||0;g.add(H);box(H,2.3,.35,1.9,'lime',0,.6+.15,0);
    const wl=add(H,new THREE.BoxGeometry(2.1,1.4,1.7),M.plank,0,.6+.3+.7,0);for(let k=0;k<6;k++)add(H,new THREE.BoxGeometry(2.12,.03,1.72),timber,0,.6+.4+k*.24,0,0,false);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(H,new THREE.BoxGeometry(.14,1.5,.14),timber,a*1.03,.6+1.0,b*.83));door(H,0,.6+.3,.87,0,.6,1.05);win(H,1.07,.6+1.15,0,Math.PI/2,.4,.45,true,'green');
    const R=new THREE.Group();R.position.y=.6+1.7;H.add(R);[1,-1].forEach(s=>{const sl=add(R,new THREE.BoxGeometry(2.7,.18,1.45),std({map:TX.straw[0],bumpMap:TX.straw[1],bumpScale:.05,roughness:1}),0,.42,s*.55);sl.rotation.x=s*.62;});
    add(R,new THREE.CylinderGeometry(.14,.14,2.8,8),timber,0,.85,0).rotation.z=Math.PI/2;return H;};
  // tavern: limestone ground floor, timber-framed upper floor with a balcony, hanging sign, lanterns, barrels and a bench outside
  const tavernD=(g,x,z,ry,roof)=>{const T=new THREE.Group();T.position.set(x,0,z);T.rotation.y=ry||0;g.add(T);const w=4.6,d=3.4;box(T,w+.2,.4,d+.2,'lime',0,.6+.2,0);box(T,w,2,d,'lime',0,.6+.4+1,0);box(T,w+.3,.14,d+.3,'lime',0,.6+2.45,0);
    box(T,w+.2,1.9,d+.2,'plaster',0,.6+2.5+.95,0);for(let i=0;i<=6;i++){const xx=-w/2-.1+i*(w+.2)/6;add(T,new THREE.BoxGeometry(.12,1.9,.06),timber,xx,.6+3.45,d/2+.13,0,false);add(T,new THREE.BoxGeometry(.12,1.9,.06),timber,xx,.6+3.45,-d/2-.13,0,false);}
    [2.55,4.35].forEach(yy=>{add(T,new THREE.BoxGeometry(w+.3,.12,.06),timber,0,.6+yy,d/2+.13,0,false);add(T,new THREE.BoxGeometry(w+.3,.12,.06),timber,0,.6+yy,-d/2-.13,0,false);});
    for(let i=0;i<3;i++){const xx=-1.5+i*1.5;if(i!==1)win(T,xx,.6+1.5,d/2+.02,0,.7,.8,true,'red');win(T,xx,.6+3.4,d/2+.16,0,.55,.7,i!==2,'red');}door(T,0,.6+.4,d/2+.03,0,.9,1.4);
    const bal=new THREE.Group();bal.position.set(0,.6+2.55,d/2+.6);T.add(bal);add(bal,new THREE.BoxGeometry(3.4,.12,1),M.plank,0,0,0);for(let i=0;i<=12;i++)add(bal,new THREE.BoxGeometry(.05,.6,.05),timber,-1.65+i*.275,.33,.46,0,false);
    add(bal,new THREE.BoxGeometry(3.4,.07,.08),timber,0,.64,.46);[-1.6,1.6].forEach(xx=>{const br=add(bal,new THREE.BoxGeometry(.1,.1,1),timber,xx,-.3,-.1);br.rotation.x=.6;});
    gable(T,w+.24,d+.24,1.5,.6+4.45,roof||'red',.4);chimney(T,-w*.32,.6+4.45,0,1.8);
    const sb=add(T,new THREE.BoxGeometry(.06,.06,.9),M.iron,w/2+.05,.6+2.1,d/2-.2);const sign=add(T,new THREE.BoxGeometry(.06,.6,.8),std({color:L('#6a3e22'),roughness:.8}),w/2+.05,.6+1.65,d/2+.05);add(T,new THREE.BoxGeometry(.08,.62,.82),gold,w/2+.05,.6+1.65,d/2+.05).scale.set(1,.12,1);
    add(T,new THREE.TorusGeometry(.16,.04,6,12),gold,w/2+.1,.6+1.65,d/2+.05).rotation.y=Math.PI/2;
    [-1,1].forEach(s=>{add(T,new THREE.BoxGeometry(.2,.3,.2),M.iron,s*.8,.6+1.9,d/2+.18);add(T,new THREE.BoxGeometry(.14,.2,.14),glass,s*.8,.6+1.85,d/2+.18,0,false);glow(T,s*.8,.6+1.85,d/2+.3,1.1);});
    for(let i=0;i<3;i++){const b=add(T,new THREE.CylinderGeometry(.3,.26,.75,12),M.barrel,-w/2-.5,.6+.38+(i===2?.75:0),d/2-.4-(i%2)*.65);add(T,new THREE.TorusGeometry(.29,.03,4,14),M.iron,b.position.x,b.position.y+.22,b.position.z).rotation.x=Math.PI/2;}
    add(T,new THREE.BoxGeometry(1.6,.08,.4),M.plank,1.4,.6+.5,d/2+.55);[-.6,.6].forEach(xx=>add(T,new THREE.BoxGeometry(.08,.42,.35),M.plank,1.4+xx,.6+.25,d/2+.55));return T;};
  // round tower: battered limestone base, string course, arrow slits, oak door, corbelled battlements, a cannon on top
  const towerD=(g,x,z,h,r,gun)=>{const T=new THREE.Group();T.position.set(x,0,z);g.add(T);cyl(T,r*1.12,r*1.28,1,'lime',0,.6+.5,0,24);cyl(T,r,r*1.1,h,'lime',0,.6+.9+h/2-.4,0,24);
    const top=.6+.5+h;add(T,new THREE.TorusGeometry(r*1.06,.09,6,32),tm('lime',4,1),0,.6+h*.55,0).rotation.x=Math.PI/2;
    for(let i=0;i<16;i++){const a=i/16*TAU;const c=box(T,.22,.4,.3,'lime',Math.cos(a)*(r+.08),top-.15,Math.sin(a)*(r+.08),-a);}cyl(T,r*1.18,r*1.12,.35,'lime',0,top+.12,0,24);
    for(let i=0;i<12;i++){if(i%2)continue;const a=i/12*TAU;box(T,.55,.5,.36,'lime',Math.cos(a)*r*1.06,top+.55,Math.sin(a)*r*1.06,-a+Math.PI/2);}
    for(let k=0;k<4;k++){const a=k/4*TAU+.4;add(T,new THREE.BoxGeometry(.09,.55,.06),dark,Math.cos(a)*(r*1.04+.01),.6+h*.7,Math.sin(a)*(r*1.04+.01),-a+Math.PI/2,false);}
    const dz=r*1.08;door(T,0,.6+.9,dz,0,.65,1.15);add(T,new THREE.CylinderGeometry(r*1.05,r*1.05,.1,24),M.plank,0,top+.32,0);if(gun!==false)cannon(T,0,top+.38,0,Math.atan2(x,z));return T;};
  // stone wall: limestone curtain with a walkway, merlons on the outer edge, buttresses
  const wallD=(g,x0,z0,x1,z1,h)=>{const L2=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),W=new THREE.Group();W.position.set((x0+x1)/2,0,(z0+z1)/2);W.rotation.y=-a;g.add(W);
    box(W,L2,h,1.1,'lime',0,.6+h/2,0);add(W,new THREE.BoxGeometry(L2,.08,1.12),M.plank,0,.6+h+.03,0);const n=Math.floor(L2/.8);for(let i=0;i<n;i+=2)box(W,.5,.5,.28,'lime',-L2/2+(i+.5)*L2/n,.6+h+.3,.42);
    for(let i=0;i<n;i+=2)box(W,.5,.3,.2,'lime',-L2/2+(i+.5)*L2/n,.6+h+.2,-.46);for(let b=-L2/2+1.2;b<L2/2-.6;b+=2.6){const bt=box(W,.5,h*.85,.6,'lime',b,.6+h*.42,.75);}return W;};
  // keep: square limestone tower, corner turrets with tiled caps, lit windows, machicolations
  const keepD=(g,x,z,ry,roof)=>{const K2=new THREE.Group();K2.position.set(x,0,z);K2.rotation.y=ry||0;g.add(K2);box(K2,3.9,1,3.9,'lime',0,.6+.5,0);box(K2,3.5,7,3.5,'lime',0,.6+1+3.5-.5,0);
    [3,5.4].forEach(yy=>box(K2,3.62,.14,3.62,'lime',0,.6+yy,0));for(let s=0;s<4;s++)for(let i=0;i<6;i++){const a=s*Math.PI/2,t=-1.45+i*.58;box(K2,.2,.32,.24,'lime',Math.cos(a)*1.84-Math.sin(a)*t,.6+7.25,Math.sin(a)*1.84+Math.cos(a)*t,-a);}
    box(K2,3.9,.35,3.9,'lime',0,.6+7.55,0);for(let s=0;s<4;s++)for(let i=0;i<4;i++){if(i%2)continue;const a=s*Math.PI/2,t=-1.2+i*.8;box(K2,.5,.5,.3,'lime',Math.cos(a)*1.8-Math.sin(a)*t,.6+7.98,Math.sin(a)*1.8+Math.cos(a)*t,-a);}
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{cyl(K2,.45,.45,1.4,'lime',a*1.85,.6+7.6,b*1.85,14);add(K2,new THREE.ConeGeometry(.62,1.1,14),tm('tile_'+(roof||'red'),2,1),a*1.85,.6+8.85,b*1.85);});
    for(let f=0;f<3;f++)[0,1,2,3].forEach(s=>{const a=s*Math.PI/2;win(K2,Math.sin(a)*1.77,.6+2.2+f*1.9,Math.cos(a)*1.77,a,.35,.7,f===1&&s===0||f===2&&s===2,null);});door(K2,0,.6+1,1.79,0,.9,1.6);return K2;};
  // treasure vault: limestone strongroom with pilasters and cornice, ribbed gold dome with a lantern, steps, studded iron door, torches
  const vaultD=(g,x,z,ry)=>{const V=new THREE.Group();V.position.set(x,0,z);V.rotation.y=ry||0;g.add(V);box(V,4.6,.5,4.6,'lime',0,.6+.25,0);box(V,4,3,4,'lime',0,.6+.5+1.5,0);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(V,.5,3,.5,'lime',a*2,.6+.5+1.5,b*2));box(V,4.5,.3,4.5,'lime',0,.6+3.6,0);box(V,4.2,.25,4.2,'lime',0,.6+3.85,0);cyl(V,1.95,2.05,.5,'lime',0,.6+4.2,0,32);
    add(V,new THREE.SphereGeometry(1.9,40,20,0,TAU,0,Math.PI/2),gold,0,.6+4.45,0);for(let i=0;i<8;i++){const rb=add(V,new THREE.TorusGeometry(1.92,.06,6,24,Math.PI/2),gold,0,.6+4.45,0);rb.rotation.y=i/8*TAU;}
    cyl(V,.3,.3,.5,'lime',0,.6+6.5,0,12);add(V,new THREE.SphereGeometry(.3,12,8),gold,0,.6+6.85,0);add(V,new THREE.ConeGeometry(.08,.6,8),gold,0,.6+7.3,0);
    for(let i=0;i<3;i++)box(V,2.4-i*.3,.18,.5,'lime',0,.6+.09+i*.18,2.55-i*.25);add(V,new THREE.BoxGeometry(1.5,2.1,.12),M.iron,0,.6+.5+1.05,2.03);
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)add(V,new THREE.SphereGeometry(.05,6,4),gold,-.55+i*.37,.6+.75+j*.38,2.1,0,false);box(V,1.9,.3,.25,'lime',0,.6+2.75,2.08);
    [-1,1].forEach(s=>{add(V,new THREE.BoxGeometry(.08,.5,.08),M.iron,s*1.25,.6+2.4,2.2);add(V,new THREE.CylinderGeometry(.12,.06,.25,8),M.iron,s*1.25,.6+2.7,2.25);add(V,new THREE.ConeGeometry(.12,.35,8),fire,s*1.25,.6+2.95,2.25,0,false);glow(V,s*1.25,.6+3,2.3,1.5);});
    for(let i=0;i<10;i++)add(V,new THREE.CylinderGeometry(.14,.14,.04,10),gold,rr(-1,1),.62,2.9+rr(0,.6),0,false);return V;};
  // windmill: plastered stone tower, door and windows, tiled cap, four lattice sails half-dressed with canvas
  const windmillD=(g,x,z,ry)=>{const Wm=new THREE.Group();Wm.position.set(x,0,z);Wm.rotation.y=ry||0;g.add(Wm);cyl(Wm,1.2,1.5,.5,'lime',0,.6+.25,0,20);cyl(Wm,.95,1.3,4.6,'plaster',0,.6+.5+2.3,0,20);
    add(Wm,new THREE.TorusGeometry(1.07,.07,6,28),tm('lime',3,1),0,.6+3,0).rotation.x=Math.PI/2;door(Wm,0,.6+.5,1.3,0,.6,1.1);win(Wm,0,.6+3.6,1.0,0,.35,.5,true,'blue');win(Wm,-1.12,.6+2.2,0,-Math.PI/2,.35,.5,false,'blue');
    add(Wm,new THREE.ConeGeometry(1.15,1.4,20),tm('tile_red',3,1),0,.6+5.8,0);add(Wm,new THREE.SphereGeometry(.12,8,6),gold,0,.6+6.55,0);
    const hub=new THREE.Group();hub.position.set(0,.6+4.7,1.15);Wm.add(hub);add(hub,new THREE.CylinderGeometry(.16,.16,.5,10),timber,0,0,-.1).rotation.x=Math.PI/2;
    for(let i=0;i<4;i++){const A=new THREE.Group();A.rotation.z=i*Math.PI/2+.35;hub.add(A);add(A,new THREE.BoxGeometry(.1,3.4,.08),timber,0,1.7,.1);
      for(let k=0;k<7;k++)add(A,new THREE.BoxGeometry(.8,.03,.04),timber,.4,.75+k*.42,.12,0,false);[0,.8].forEach(xx=>add(A,new THREE.BoxGeometry(.03,2.6,.04),timber,xx,2.0,.12,0,false));if(i%2===0)add(A,new THREE.BoxGeometry(.76,2.4,.02),canvas,.4,2.05,.14);}return Wm;};
  // market stall: plank counter, striped awning, crates of fruit, baskets, a lantern
  const stallD=(g,x,z,ry,col)=>{const S=new THREE.Group();S.position.set(x,0,z);S.rotation.y=ry||0;g.add(S);add(S,new THREE.BoxGeometry(2.2,.9,1),M.plank,0,.6+.45,.1);add(S,new THREE.BoxGeometry(2.3,.07,1.1),timber,0,.6+.93,.1);
    [[-1.05,-.35],[1.05,-.35],[-1.05,.55],[1.05,.55]].forEach(([a,b])=>add(S,new THREE.BoxGeometry(.08,2.2,.08),timber,a,.6+1.1,b));
    const aw=add(S,new THREE.BoxGeometry(2.6,.05,1.7),std({map:stripe(col||'#c8402e'),roughness:.85}),0,.6+2.15,.25);aw.rotation.x=.22;for(let i=0;i<8;i++){const fl=add(S,new THREE.BoxGeometry(.32,.18,.02),std({map:stripe(col||'#c8402e'),roughness:.85}),-1.14+i*.325,.6+1.92,1.05);}
    const fruit=[std({color:L('#f08a1c'),roughness:.5}),std({color:L('#c8202a'),roughness:.45}),std({color:L('#8ab83a'),roughness:.5}),std({color:L('#f0d040'),roughness:.5})];
    [-.65,0,.65].forEach((xx,j)=>{add(S,new THREE.BoxGeometry(.55,.22,.45),M.plank,xx,.6+1.07,.1);for(let k=0;k<6;k++)add(S,new THREE.SphereGeometry(.08,8,6),fruit[(j+k)%4],xx-.18+(k%3)*.18,.6+1.22,.0+Math.floor(k/3)*.18,0,false);});
    [[1.4,.9],[1.55,.4],[-1.45,.8]].forEach(([a,b],j)=>{add(S,new THREE.CylinderGeometry(.24,.18,.32,12,1,true),std({color:L('#b08a50'),roughness:1,side:THREE.DoubleSide}),a,.6+.16,b);for(let k=0;k<4;k++)add(S,new THREE.SphereGeometry(.08,8,6),fruit[(j+k+1)%4],a+(k%2-.5)*.14,.6+.3,b+(Math.floor(k/2)-.5)*.14,0,false);});
    add(S,new THREE.BoxGeometry(.6,.4,.5),M.plank,-1.6,.6+.2,.1);add(S,new THREE.BoxGeometry(.14,.2,.14),glass,1.0,.6+1.85,.55,0,false);glow(S,1.0,.6+1.85,.6,.9);return S;};
  // statue of the captain: stepped limestone plinth, gold figure with hat, coat and raised cutlass
  const statueD=(g,x,z,ry)=>{const S=new THREE.Group();S.position.set(x,0,z);S.rotation.y=ry||0;g.add(S);box(S,1.9,.3,1.9,'lime',0,.6+.15,0);box(S,1.5,.3,1.5,'lime',0,.6+.45,0);box(S,1.1,1.1,1.1,'lime',0,.6+.6+.55,0);box(S,1.3,.15,1.3,'lime',0,.6+1.72,0);
    const F=new THREE.Group();F.position.y=.6+1.8;S.add(F);[-1,1].forEach(s=>add(F,new THREE.CylinderGeometry(.1,.12,.7,10),gold,s*.12,.35,0));add(F,new THREE.CylinderGeometry(.2,.32,.75,14),gold,0,.85,0);add(F,new THREE.CylinderGeometry(.22,.2,.45,14),gold,0,1.3,0);
    add(F,new THREE.SphereGeometry(.15,14,10),gold,0,1.68,0);add(F,new THREE.CylinderGeometry(.32,.32,.04,16),gold,0,1.82,0);const hat=add(F,new THREE.CylinderGeometry(.14,.18,.18,16),gold,0,1.92,0);
    const arm=add(F,new THREE.CylinderGeometry(.06,.07,.55,8),gold,.28,1.5,0);arm.rotation.z=-.9;const sw=add(F,new THREE.BoxGeometry(.05,.75,.02),gold,.62,1.95,0);sw.rotation.z=-.35;add(F,new THREE.CylinderGeometry(.06,.07,.5,8),gold,-.25,1.15,0).rotation.z=.35;return S;};
  const fenceD=(g,x0,z0,x1,z1)=>{const L2=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),F=new THREE.Group();F.position.set(x0,0,z0);F.rotation.y=-a;g.add(F);const n=Math.max(2,Math.round(L2/.9));
    for(let i=0;i<=n;i++)add(F,new THREE.BoxGeometry(.08,.7,.08),timber,i*L2/n,.6+.35,0);[.35,.62].forEach(yy=>add(F,new THREE.BoxGeometry(L2,.05,.04),M.plank,L2/2,.6+yy,0));return F;};
  const pathD=(g,x0,z0,x1,z1)=>{const L2=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),P=add(g,new THREE.BoxGeometry(L2,.08,1.1),tm('cobble',Math.max(1,L2/1.2),1),(x0+x1)/2,.62,(z0+z1)/2,-a,false);return P;};
  // ground dressing: grass tufts, wild flowers and pebbles, so the island isn't bare green
  K.dress=(g,r,lift)=>{const tuft=std({color:L('#4f7a2e'),roughness:1}),tuft2=std({color:L('#6b8f3a'),roughness:1}),peb=std({color:L('#b9b2a0'),roughness:1,flatShading:true});
    for(let i=0;i<70;i++){const a=rr(0,TAU),d=rr(.1,.92)*r,x=Math.cos(a)*d,z=Math.sin(a)*d,y=K.gy(g,x,z);for(let k=0;k<4;k++){const b=add(g,new THREE.ConeGeometry(.04,rr(.25,.45),4),k%2?tuft:tuft2,x+rr(-.12,.12),y+.12,z+rr(-.12,.12),0,false);b.rotation.set(rr(-.4,.4),0,rr(-.4,.4));}
      if(i%3===0)add(g,new THREE.SphereGeometry(.05,5,4),i%2?M.flowerY:M.flowerR,x,y+.28,z,0,false);}
    for(let i=0;i<40;i++){const a=rr(0,TAU),d=rr(1,1.25)*r,x=Math.cos(a)*d,z=Math.sin(a)*d;const p=add(g,new THREE.DodecahedronGeometry(rr(.08,.22),0),peb,x,K.gy(g,x,z)+.03,z,rr(0,6),false);p.scale.y=.5;}};
  // height of the ground under a point (so buildings stand on the grass instead of sinking into it)
  K.gy=(g,x,z)=>{const u=g.userData.gnd;if(!u)return .6;const a=Math.atan2(z,x),rho=Math.hypot(x,z),n1=1+.12*Math.sin(a*4+u.s0),s1=rho/(u.r*.95*n1),gy=s1<1?.6+u.lift*Math.sqrt(1-s1*s1):-9;
    const n2=1+.1*Math.sin(a*3+u.s0)+.06*Math.sin(a*5+u.s0*2),s2=rho/(u.r*1.3*n2),sy=s2<1?-.6+1.6*Math.sqrt(1-s2*s2):-9;return Math.max(gy,sy,.6);};
  const ground0=K.ground;K.ground=(g,r,lift)=>{const before=seed;const s0=(()=>{seed=before;return rr(0,9);})();seed=before;ground0(g,r,lift);g.userData.gnd={r,lift:lift||.8,s0};};
  // the detailed pieces replace the simple ones in the shop
  Object.assign(K.items,{hut:(g,x,z,ry)=>hutD(g,x,z,ry),house:(g,x,z,ry,o)=>houseD(g,x,z,ry,o.w||3,o.d||2.4,o.h||(o.floors===2?3.4:1.9),o.roof||'red',o.floors||1,o.sh),
    tavern:(g,x,z,ry,o)=>tavernD(g,x,z,ry,o.roof),stall:(g,x,z,ry,o)=>stallD(g,x,z,ry,o.col),windmill:(g,x,z,ry)=>windmillD(g,x,z,ry),vault:(g,x,z,ry)=>vaultD(g,x,z,ry),
    keep:(g,x,z,ry,o)=>keepD(g,x,z,ry,o.roof),tower:(g,x,z)=>towerD(g,x,z,5,1.45),wall:(g,x,z,ry,o)=>wallD(g,x,z,o.x1,o.z1,3),statue:(g,x,z,ry)=>statueD(g,x,z,ry),
    fence:(g,x,z,ry,o)=>fenceD(g,x,z,o.x1,o.z1),path:(g,x,z,ry,o)=>pathD(g,x,z,o.x1,o.z1)});
  // place every item on the ground where it stands (jetty, lighthouse and shipyard stay at the shore)
  K.build=(r,items,lift)=>{seed=31;const g=new THREE.Group();K.ground(g,r,lift||.8);const shore=['jetty','lighthouse','shipyard','cannon'];
    items.forEach(([n,x,z,ry,o])=>{o=o||{};if(shore.includes(n)){K.items[n](g,x,z,ry,o);return;}const cx=o.x1!==undefined?(x+o.x1)/2:x,cz=o.z1!==undefined?(z+o.z1)/2:z;
      const sub=new THREE.Group();sub.position.y=Math.max(0,K.gy(g,cx,cz)-.6-(n==='path'?0:.08));g.add(sub);K.items[n](sub,x,z,ry,o);});K.dress(g,r,lift||.8);g.userData.r=r;return g;};
  return K;}
