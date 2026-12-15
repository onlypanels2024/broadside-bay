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
  return K;}
