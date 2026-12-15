// Season 4 design: the Sunken City (a lost city on the sea bed) and the diving bell that takes you down to it.
// Underwater views are drawn by their own renderer (K.shoot); the surface marker and the bell barge sit in the game's sea.
// Design stage only: not used by the game yet.
function sunkenKit(){if(window.__SK)return window.__SK;const K={},B=beastKit(),fbm=B.fbm,v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  // seeded random so every picture shows the same city
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;},rr=(a,b)=>a+(b-a)*rnd();
  const paint=(W,H,fn)=>{const c=document.createElement('canvas'),h=document.createElement('canvas');c.width=h.width=W;c.height=h.height=H;
    const cx=c.getContext('2d'),hx=h.getContext('2d'),ci=cx.createImageData(W,H),hi=hx.createImageData(W,H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,[r,g,b,ht,a]=fn(x/W,y/H);ci.data[o]=r;ci.data[o+1]=g;ci.data[o+2]=b;ci.data[o+3]=a===undefined?255:a;const hv=Math.max(0,Math.min(255,(ht||0)*255));hi.data[o]=hi.data[o+1]=hi.data[o+2]=hv;hi.data[o+3]=255;}
    cx.putImageData(ci,0,0);hx.putImageData(hi,0,0);const T=new THREE.CanvasTexture(c),Bm=new THREE.CanvasTexture(h);T.encoding=THREE.sRGBEncoding;[T,Bm].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;});return [T,Bm];};
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,t)));
  const tn=(u,v,f,o)=>{const a=u*TAU,b=v*TAU,R=f/TAU*1.2;return fbm(Math.cos(a)*R+7,Math.sin(a)*R+3,Math.cos(b)*R+Math.sin(b)*R*.7+11,o||5);};
  // ---- textures ----
  // ancient cut stone: courses of big blocks, worn edges, cracks, green-black algae creeping up from below
  [K.stT,K.stB]=paint(512,512,(u,v)=>{const rows=6,y=v*rows,row=Math.floor(y),fy=y-row,w=row%2?.5:0,x=u*3+w,fx=x-Math.floor(x);
    const ed=Math.min(fy,1-fy,fx*3,(1-fx)*3),mort=ed<.04?1:0,bev=Math.min(1,ed*10);const m=tn(u,v,5),n=tn(u,v,23,3),blk=(Math.floor(x)*13+row*7)%5/5;
    let c=mix([150,146,128],[184,176,152],.5+m*.8+blk*.3-.15);c=mix(c,[92,96,84],Math.max(0,n-.15)*2);
    const crack=0;
    const alg=Math.max(0,tn(u,v,4,3)+.2+v*.0);c=mix(c,[46,78,58],alg*.75);
    if(mort)c=mix(c,[52,58,52],.6);return [...c,(.35+bev*.5+m*.15-crack*.4)*(mort?.2:1)];});
  // pale veined marble for the columns
  [K.mbT,K.mbB]=paint(256,512,(u,v)=>{const m=tn(u,v,4),vein=Math.max(0,1-Math.abs(tn(u*1.2,v,7,5)+.1)*34);let c=mix([214,210,196],[236,232,220],.5+m);
    c=mix(c,[150,154,146],vein*.25);c=mix(c,[60,92,72],Math.max(0,tn(u,v,6,3)+.1)*.6);return [...c,.6+m*.2-vein*.3];});
  // bronze gone green: verdigris streaks over dark bronze
  [K.vgT,K.vgB]=paint(256,256,(u,v)=>{const m=tn(u,v,6),s=tn(u*.3,v*2.5,9,4);let c=mix([58,92,76],[92,160,132],.5+m);c=mix(c,[70,52,30],Math.max(0,s-.1)*1.6);
    return [...c,.5+m*.3];});
  // sand with ripples
  [K.sdT,K.sdB]=paint(512,512,(u,v)=>{const rip=Math.sin((v*40+tn(u,v,3)*3)*TAU)*.5+.5,m=tn(u,v,6);let c=mix([150,142,112],[190,182,150],.5+m*.6+rip*.15);
    c=mix(c,[90,94,78],Math.max(0,tn(u,v,14,3)-.2)*1.5);return [...c,.4+rip*.4];});
  // light dancing on the sea bed (caustics): the bright web between overlapping cells
  {const N=34,pts=[];for(let i=0;i<N;i++)pts.push([rnd(),rnd()]);
    [K.caT]=paint(256,256,(u,v)=>{let d1=9,d2=9;for(const [px,py] of pts)for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const d=Math.hypot(u-px-ox,v-py-oy);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
      const e=Math.pow(Math.max(0,1-(d2-d1)*14),3)*255;return [e*.8,e,e,0];});}
  // ancient runes for the glowing obelisks
  {const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,128,512);x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';
    for(let r=0;r<12;r++){const cy=26+r*40;x.beginPath();for(let k=0;k<4;k++){const a=[rr(30,98),cy+rr(-14,14)],b=[rr(30,98),cy+rr(-14,14)];x.moveTo(...a);x.lineTo(...b);}x.stroke();if(rnd()<.5){x.beginPath();x.arc(64,cy,rr(6,12),0,TAU);x.stroke();}}
    K.ruT=new THREE.CanvasTexture(c);}
  // soft round glow, and a top-down light shaft
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
  const rayTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,256);
    const id=x.getImageData(0,0,64,256);for(let i=0;i<64;i++){const f=Math.pow(Math.sin(i/63*Math.PI),2);for(let j=0;j<256;j++)id.data[(j*64+i)*4+3]*=f;}x.putImageData(id,0,0);return new THREE.CanvasTexture(c);})();
  K.glowTex=glowTex;
  // ---- materials ----
  const std=(o)=>new THREE.MeshStandardMaterial(o);
  K.m={stone:std({map:K.stT,bumpMap:K.stB,bumpScale:.06,roughness:.95,color:'#93a7a2'}),
    marble:std({map:K.mbT,bumpMap:K.mbB,bumpScale:.03,roughness:.7,color:'#b9cbc6'}),
    verd:std({map:K.vgT,bumpMap:K.vgB,bumpScale:.04,roughness:.5,metalness:.55,side:THREE.DoubleSide}),
    dark:std({color:'#06141a',roughness:1}),
    sand:std({map:K.sdT,bumpMap:K.sdB,bumpScale:.08,roughness:1,color:'#8ea5a2'}),
    glow:std({color:'#1fd0f0',emissive:'#00b8f0',emissiveIntensity:1.5,roughness:.2,transparent:true,opacity:.88}),
    win:new THREE.MeshBasicMaterial({color:'#5fe8ff'}),
    rune:std({color:'#3a4a46',map:K.stT,emissive:'#33dcff',emissiveMap:K.ruT,emissiveIntensity:1.6,roughness:.9}),
    kelp:std({color:'#3a4a1e',roughness:.8,side:THREE.DoubleSide,transparent:true,opacity:.86}),
    brass:std({color:'#d9a94e',metalness:.45,roughness:.35,emissive:'#2a1a06'}),
    porthole:new THREE.MeshBasicMaterial({color:'#ffd98a'}),
    wood:std({color:'#3e2a18',roughness:.9}),
    iron:std({color:'#2a2a2c',metalness:.7,roughness:.5})};
  const M=(geo,m,cast)=>{const o=new THREE.Mesh(geo,m);o.castShadow=cast!==false;o.receiveShadow=true;return o;};
  const tile=(m,rx,ry)=>{const c=m.clone();['map','bumpMap'].forEach(k=>{if(c[k]){c[k]=c[k].clone();c[k].needsUpdate=true;c[k].repeat.set(rx,ry);}});return c;};
  // ---- building blocks ----
  // a fluted column, whole or snapped off with a jagged top
  K.column=(h,r,broken)=>{const g=new THREE.Group(),sh=broken?h*rr(.35,.8):h,geo=new THREE.CylinderGeometry(r*.92,r,sh,28,10,false);const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),rad=Math.hypot(x,z);if(rad<.01)continue;const f=1-.07*Math.pow(Math.abs(Math.sin(a*10)),.6);
      let yy=y;if(broken&&y>sh/2-.01)yy=y-Math.abs(fbm(x*1.3,z*1.3,h,3))*r*1.6;p.setXYZ(i,x*f,yy,z*f);}geo.computeVertexNormals();
    const s=M(geo,tile(K.m.marble,1,Math.max(1,sh/6)));s.position.y=sh/2+r*.5;g.add(s);
    const base=M(new THREE.BoxGeometry(r*2.6,r*.5,r*2.6),K.m.stone);base.position.y=r*.25;g.add(base);
    const tor=M(new THREE.TorusGeometry(r*.98,r*.16,8,28),K.m.marble);tor.rotation.x=Math.PI/2;tor.position.y=r*.62;g.add(tor);
    if(!broken){const cap=M(new THREE.CylinderGeometry(r*1.35,r*.95,r*.8,28),K.m.marble);cap.position.y=sh+r*.9;g.add(cap);
      const ab=M(new THREE.BoxGeometry(r*2.9,r*.45,r*2.9),K.m.stone);ab.position.y=sh+r*1.52;g.add(ab);}
    g.userData.top=broken?0:sh+r*1.75;return g;};
  // column drums lying where they fell
  K.fallen=(n,r,a)=>{const g=new THREE.Group();for(let i=0;i<n;i++){const d=M(new THREE.CylinderGeometry(r,r,r*2.2,24),K.m.marble);d.rotation.z=Math.PI/2;d.rotation.x=rr(-.2,.2);
      d.position.set(i*r*2.4+rr(-.3,.3),r,rr(-.4,.4)*i*.4);d.rotation.y=rr(-.15,.15);g.add(d);}g.rotation.y=a;return g;};
  // blocks: one instanced mesh per city, filled by walls and rubble
  const blocks=[];const addBlock=(x,y,z,sx,sy,sz,ry,rx,rz)=>blocks.push([x,y,z,sx,sy,sz,ry||0,rx||0,rz||0]);
  // a ruined ring wall, eaten away from the top, with gaps for the canals and gates, its fallen blocks on the ground
  K.ring=(r,courses,thick,gaps,decay)=>{const bh=1.5,bw=3.2;const n=Math.round(TAU*r/bw);for(let c=0;c<courses;c++)for(let i=0;i<n;i++){const a=(i+(c%2)*.5)/n*TAU;
      if(gaps.some(gp=>Math.abs(Math.atan2(Math.sin(a-gp),Math.cos(a-gp)))<.09+bw/r))continue;const ruin=fbm(Math.cos(a)*r*.06,Math.sin(a)*r*.06,r,4)*1.4+c/courses*decay;
      const x=Math.cos(a)*r,z=Math.sin(a)*r;if(ruin>.55){if(rnd()<.25){const d=rr(2,7)*(rnd()<.5?-1:1);addBlock(Math.cos(a)*(r+d),bh/2*rr(.4,1),Math.sin(a)*(r+d),bw*.95,bh,thick*.9,rnd()*TAU,rr(-.5,.5),rr(-.5,.5));}continue;}
      addBlock(x,c*bh+bh/2,z,bw*.97,bh*.96,thick,-a+Math.PI/2,0,rr(-.02,.02));}};
  // a round tower with glowing windows; ruined ones lose their roof and lean
  K.tower=(h,r,ruined)=>{const g=new THREE.Group(),hh=ruined?h*rr(.5,.8):h,geo=new THREE.CylinderGeometry(r*.88,r,hh,20,8);
    if(ruined){const p=geo.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>hh/2-.01)p.setY(i,p.getY(i)-Math.abs(fbm(p.getX(i),p.getZ(i),h,3))*r*2.5);geo.computeVertexNormals();}
    const t=M(geo,tile(K.m.stone,2,hh/6));t.position.y=hh/2;g.add(t);
    const rows=Math.floor(hh/5);for(let j=1;j<rows;j++)for(let k=0;k<5;k++){const a=k/5*TAU+j*.6,w=M(new THREE.BoxGeometry(.7,1.5,.3),(j+k)%2===0?K.m.win:K.m.dark,false);
      w.position.set(Math.cos(a)*r*.93,j*5,Math.sin(a)*r*.93);w.rotation.y=-a+Math.PI/2;g.add(w);}
    const band=M(new THREE.TorusGeometry(r*.97,.22,6,24),K.m.verd);band.rotation.x=Math.PI/2;band.position.y=hh*.62;g.add(band);
    if(!ruined){const ro=M(new THREE.ConeGeometry(r*1.3,r*2.6,20),K.m.verd);ro.position.y=hh+r*1.3;g.add(ro);const sp=M(new THREE.ConeGeometry(.15,r*1.4,6),K.m.verd);sp.position.y=hh+r*3.1;g.add(sp);}
    else g.rotation.z=rr(-.14,.14);g.userData.h=hh;return g;};
  // a block house with a dark doorway, roofs mostly fallen in
  K.house=(w,d,h)=>{const g=new THREE.Group(),b=M(new THREE.BoxGeometry(w,h,d),tile(K.m.stone,w/6,h/6));b.position.y=h/2;g.add(b);
    const dr=M(new THREE.BoxGeometry(1.8,3,.3),K.m.dark,false);dr.position.set(0,1.5,d/2+.01);g.add(dr);
    if(rnd()<.4){const ro=M(new THREE.ConeGeometry(Math.max(w,d)*.75,h*.6,4),K.m.verd);ro.rotation.y=Math.PI/4;ro.position.y=h+h*.3;ro.scale.z=d/w;g.add(ro);}
    return g;};
  // obelisk with runes that still glow
  K.obelisk=(h)=>{const g=new THREE.Group(),o=M(new THREE.CylinderGeometry(h*.05,h*.075,h,4),K.m.rune);o.rotation.y=Math.PI/4;o.position.y=h/2;g.add(o);
    const p=M(new THREE.ConeGeometry(h*.072,h*.12,4),K.m.verd);p.rotation.y=Math.PI/4;p.position.y=h+h*.06;g.add(p);
    const bs=M(new THREE.BoxGeometry(h*.2,h*.06,h*.2),K.m.stone);bs.position.y=h*.03;g.add(bs);return g;};
  // tall kelp ribbons that sway
  K.kelp=(L)=>{const geo=new THREE.PlaneGeometry(.5,L,1,30),p=geo.attributes.position,ph=rnd()*9;for(let i=0;i<p.count;i++){const y=p.getY(i)+L/2,t=y/L;
      p.setXYZ(i,p.getX(i)*(1-t*.5)+Math.sin(y*.12+ph)*t*3,y,Math.sin(y*.09+ph*2)*t*2+p.getX(i)*Math.sin(y*.3));}geo.computeVertexNormals();return M(geo,K.m.kelp,false);};
  const coralCols=['#d4644e','#e08a3c','#9a4e9e','#c94f7c','#e6c45a','#4fa3a0'];
  K.coral=(s)=>{const g=new THREE.Group(),col=coralCols[Math.floor(rnd()*coralCols.length)],m=std({color:col,roughness:.8});
    if(rnd()<.5){const geo=B.displace(new THREE.IcosahedronGeometry(s,3),s*.35,1.6/s,s*.25);const o=M(geo,m);o.scale.y=.6;g.add(o);}
    else for(let i=0;i<7;i++){const h=s*rr(1.2,2.6),b=M(new THREE.CylinderGeometry(s*.05,s*.12,h,5),m);b.position.y=h/2;b.rotation.set(rr(-.6,.6),0,rr(-.6,.6));b.position.x=rr(-.4,.4)*s;g.add(b);}
    return g;};
  // ---- treasure: an old chest burst open, gold spilling out, glowing so divers can find it in the gloom ----
  K.chest=()=>{const g=new THREE.Group(),wd=std({color:'#4a3018',roughness:.85}),gold=std({color:'#ffcf5a',emissive:'#a86a00',emissiveIntensity:.6,metalness:.9,roughness:.25});
    const body=M(new THREE.BoxGeometry(2.2,1.2,1.4),wd);body.position.y=.6;g.add(body);
    [-.8,0,.8].forEach(x=>{const bd=M(new THREE.BoxGeometry(.14,1.24,1.44),gold);bd.position.set(x,.6,0);g.add(bd);});
    const lid=new THREE.Group();lid.position.set(0,1.2,-.7);const lt=M(new THREE.CylinderGeometry(.7,.7,2.2,16,1,false,0,Math.PI),wd);lt.rotation.z=Math.PI/2;lt.position.z=.7;lid.add(lt);lid.rotation.x=-1.9;g.add(lid);
    for(let i=0;i<26;i++){const c=M(new THREE.CylinderGeometry(.16,.16,.05,10),gold,false);c.position.set(rr(-1,1),1.15+rr(0,.35),rr(-.55,.55));c.rotation.set(rr(-.6,.6),0,rr(-.6,.6));g.add(c);}
    for(let i=0;i<14;i++){const c=M(new THREE.CylinderGeometry(.16,.16,.05,10),gold,false);const a=rnd()*TAU,r=rr(1.2,2.4);c.position.set(Math.cos(a)*r,.05,Math.sin(a)*r);c.rotation.set(rr(-.3,.3),0,rr(-.3,.3));g.add(c);}
    const pe=M(new THREE.SphereGeometry(.3,16,12),std({color:'#e8f4ff',metalness:.3,roughness:.1,emissive:'#4a6a7a',emissiveIntensity:.4}));pe.position.set(.4,1.45,.1);g.add(pe);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#ffcf60',transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(9,9,1);sp.position.y=1.4;g.add(sp);
    const L=new THREE.PointLight('#ffc860',1.6,16,2);L.position.y=2.2;g.add(L);return g;};
  // ---- the whole city on the sea bed ----
  K.city=()=>{seed=7;blocks.length=0;const g=new THREE.Group();
    const bed=M(new THREE.PlaneGeometry(900,900,90,90),tile(K.m.sand,40,40),false);{const p=bed.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=Math.hypot(x,y);p.setZ(i,fbm(x*.01,y*.01,1,4)*8*Math.min(1,Math.max(0,(d-120)/80))+fbm(x*.05,y*.05,2,2)*.6);}bed.geometry.computeVertexNormals();}
    bed.rotation.x=-Math.PI/2;g.add(bed);
    const ca=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshBasicMaterial({map:K.caT,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false}));K.caT.repeat.set(16,16);ca.rotation.x=-Math.PI/2;ca.position.y=.15;g.add(ca);K.caustic=ca;
    // three rings of walls (the old harbour rings), gaps facing the four winds
    const G4=[0,Math.PI/2,Math.PI,-Math.PI/2];K.ring(46,6,3,G4,.9);K.ring(78,5,3.4,G4,1.1);K.ring(110,4,3.4,G4,1.3);
    // the temple: round stepped podium, a ring of columns, a cracked bronze dome and the glowing heart-stone
    const T=new THREE.Group();T.scale.setScalar(1.35);g.add(T);[[27,2.6],[23,2.6],[19,2.6]].forEach(([r,h],i)=>{const s=M(new THREE.CylinderGeometry(r,r+.6,h,64),tile(K.m.stone,r/3,1));s.position.y=h/2+i*h;T.add(s);});
    const top=7.8,CR=15;for(let i=0;i<16;i++){const a=i/16*TAU,br=[3,4,9,10,11].includes(i),c=K.column(16,1.15,br);c.position.set(Math.cos(a)*CR,top,Math.sin(a)*CR);T.add(c);
      if(br&&i!==4){const f=K.fallen(4,1.05,a+rr(-.6,.6));const fr=(CR+rr(9,13))*1.35;f.position.set(Math.cos(a)*fr,0,Math.sin(a)*fr);g.add(f);}}
    const eY=top+16+1.15*1.75;for(let i=0;i<16;i++){if([3,4,9,10].includes(i))continue;const a=(i+.5)/16*TAU,L=TAU*CR/16+1,b=M(new THREE.BoxGeometry(L,1.6,2.6),K.m.marble);b.position.set(Math.cos(a)*CR,eY+.8,Math.sin(a)*CR);b.rotation.y=-a+Math.PI/2;T.add(b);}
    const drum=M(new THREE.CylinderGeometry(13.6,14,3.2,48,1,true),tile(K.m.stone,10,1));drum.material.side=THREE.DoubleSide;drum.position.y=eY+3.2;T.add(drum);
    const dg=new THREE.SphereGeometry(13.6,56,28,.4,TAU*.84,0,Math.PI/2);{const p=dg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=fbm(x*.2,y*.2,z*.2,3)*.35;p.setXYZ(i,x*(1+d*.03),y*(1+d*.03),z*(1+d*.03));}dg.computeVertexNormals();}
    const dome=M(dg,K.m.verd);dome.position.y=eY+4.8;T.add(dome);
    // bronze ribs, none across the broken-open side of the dome
    for(let i=0;i<12;i++){const a=i/12*TAU;if(a>2.55&&a<3.95)continue;const rib=M(new THREE.TorusGeometry(13.75,.32,6,40,Math.PI/2),K.m.verd);rib.rotation.y=-a;rib.position.y=eY+4.8;T.add(rib);}
    const fin=M(new THREE.CylinderGeometry(1.4,2,3,16),K.m.verd);fin.position.y=eY+4.8+13.6+1;T.add(fin);const fs=M(new THREE.ConeGeometry(.5,5,8),K.m.verd);fs.position.y=eY+4.8+13.6+5;T.add(fs);
    for(let i=0;i<14;i++){addBlock(rr(-6,6)+Math.cos(.2)*20,rr(.5,2),rr(-5,5)+Math.sin(.2)*20+2,rr(1.5,3),rr(.6,1.2),rr(1.5,3),rnd()*TAU,rr(-.4,.4),rr(-.4,.4));}
    // heart-stone: a cluster of glowing crystals on an altar under the dome
    const H=new THREE.Group();H.position.y=top;T.add(H);const alt=M(new THREE.CylinderGeometry(3.2,3.8,2.2,8),K.m.stone);alt.position.y=1.1;H.add(alt);
    [[0,0,1],[1.3,.4,.55],[-1.1,.6,.6],[.3,-1.2,.5],[-.6,1.1,.45]].forEach(([x,z,s])=>{const c=M(new THREE.OctahedronGeometry(1.5*s,0),K.m.glow,false);c.scale.set(1,3.2,1);c.position.set(x,2.2+3.2*1.5*s*.8,z);c.rotation.set(x*.15,rnd(),z*.15);H.add(c);});
    const hl=new THREE.PointLight('#4ff0ff',3,130,1.6);hl.position.y=8;H.add(hl);
    const gs=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#5ff3ff',transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));gs.scale.set(40,40,1);gs.position.y=7;gs.material.opacity=.95;H.add(gs);
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.2,4,34,24,1,true),new THREE.MeshBasicMaterial({map:rayTex,color:'#4ff0ff',transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.rotation.x=Math.PI;beam.position.y=19;H.add(beam);
    K.heart=H;
    // treasure chests to find: on the avenue, in the temple, at the gate, among the towers and under the fallen arch
    K.chests=[];[[7,0,66,.4],[0,10.5,9,0],[-8,0,120,2.2],[58,0,18,1],[-62,0,-44,-.6]].forEach(([x,y,z,r])=>{const c=K.chest();c.position.set(x,y,z);c.rotation.y=r;g.add(c);K.chests.push(c);});
    // grand stairway from the inner gate up to the temple
    for(let i=0;i<12;i++){const st=M(new THREE.BoxGeometry(16,.9,2.1),tile(K.m.stone,3,.4));st.position.set(0,i*.87+.45,36+(11-i)*1.9);if(!(i===7||i===3))g.add(st);}
    // the avenue of obelisks out to the great gate
    for(let k=0;k<4;k++)[-1,1].forEach(sd=>{const o=K.obelisk(k===1&&sd>0?9:15);o.position.set(sd*10,0,58+k*12);if(k===1&&sd>0){o.rotation.z=.9;o.position.y=2;o.position.x+=6;}g.add(o);});
    const lamp=(x,y,z,sz)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#5ff3ff',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(sz,sz,1);sp.position.set(x,y,z);g.add(sp);};
    for(let k=0;k<4;k++)[-1,1].forEach(sd=>{if(k===1&&sd>0)return;lamp(sd*10,16.5,58+k*12,7);});
    // the great gate: two colossal columns, the lintel broken in two
    const gL=K.column(34,3.2,false),gR=K.column(34,3.2,false);gL.position.set(-13,0,112);gR.position.set(13,0,112);g.add(gL,gR);
    const l1=M(new THREE.BoxGeometry(17,4,5.5),tile(K.m.stone,3,1));l1.position.set(-6.5,34+3.2*1.75+2,112);l1.rotation.z=-.05;g.add(l1);
    const l2=M(new THREE.BoxGeometry(15,4,5.5),tile(K.m.stone,3,1));l2.position.set(8,6.5,118);l2.rotation.set(.12,.2,-1.05);g.add(l2);
    // districts between the rings: towers and houses
    const place=(rMin,rMax,n,fn)=>{let c=0,t=0;while(c<n&&t<n*20){t++;const a=rnd()*TAU,r=rr(rMin,rMax);if(Math.abs(Math.atan2(Math.sin(a*4),Math.cos(a*4)))<.25)continue;fn(Math.cos(a)*r,Math.sin(a)*r,a);c++;}};
    place(52,72,10,(x,z,a)=>{const t=K.tower(rr(18,32),rr(3,4.5),rnd()<.45);t.position.set(x,0,z);g.add(t);});
    place(52,72,18,(x,z,a)=>{const h=K.house(rr(6,10),rr(6,9),rr(5,9));h.position.set(x,0,z);h.rotation.y=-a+Math.PI/2;g.add(h);});
    place(84,104,9,(x,z,a)=>{const t=K.tower(rr(14,26),rr(2.6,3.8),rnd()<.55);t.position.set(x,0,z);g.add(t);});
    place(84,104,26,(x,z,a)=>{const h=K.house(rr(5,9),rr(5,8),rr(4,7));h.position.set(x,0,z);h.rotation.y=-a+Math.PI/2;g.add(h);});
    place(20,42,8,(x,z,a)=>{if(Math.hypot(x,z)<29)return;const c=K.column(rr(10,14),.9,true);c.position.set(x,0,z);g.add(c);});
    // great arcades (old aqueducts) striding over the rings
    const arcade=(a0,r0,r1,h,fallen)=>{const n=Math.round((r1-r0)/9),grp=new THREE.Group();for(let i=0;i<=n;i++){const r=r0+i*(r1-r0)/n;if(fallen.includes(i))continue;const p=M(new THREE.BoxGeometry(3.4,h,3.4),tile(K.m.stone,1,h/6));p.position.set(r,h/2,0);grp.add(p);
        if(i<n&&!fallen.includes(i+1)){const sp=(r1-r0)/n,ar=M(new THREE.TorusGeometry(sp/2-1.7,1.5,6,20,Math.PI),K.m.stone);ar.position.set(r+sp/2,h,0);grp.add(ar);const top=M(new THREE.BoxGeometry(sp,2.4,3.6),tile(K.m.stone,2,.5));top.position.set(r+sp/2,h+sp/2-1.7+1.5,0);grp.add(top);}}
      fallen.forEach(i=>{for(let k=0;k<6;k++)addBlock(r0+i*(r1-r0)/n+rr(-5,5),rr(.6,1.6),rr(-5,5),rr(2,3.4),rr(1.4,2.4),rr(2,3.4),rnd()*TAU,rr(-.5,.5),rr(-.5,.5));});
      grp.rotation.y=-a0;g.add(grp);};
    arcade(Math.PI/4,40,116,20,[5]);arcade(Math.PI*1.25,40,116,20,[]);arcade(-Math.PI/4,40,116,18,[3,4]);
    // rubble everywhere
    for(let i=0;i<260;i++){const a=rnd()*TAU,r=rr(25,125);addBlock(Math.cos(a)*r,rr(.3,.8),Math.sin(a)*r,rr(1,3),rr(.6,1.4),rr(1,2.6),rnd()*TAU,rr(-.4,.4),rr(-.4,.4));}
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),K.m.stone,blocks.length);const o=new THREE.Object3D();
    blocks.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.scale.set(b[3],b[4],b[5]);o.rotation.set(b[7],b[6],b[8]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.castShadow=im.receiveShadow=true;g.add(im);
    // life: kelp forests along the walls, coral on everything, a school of fish circling a tower
    for(let i=0;i<34;i++){const a=rnd()*TAU,r=[52,78,110][i%3]+rr(-5,8),cl=new THREE.Group();for(let j=0;j<rr(3,7);j++){const k=K.kelp(rr(14,38));k.position.set(rr(-3,3),0,rr(-3,3));k.rotation.y=rnd()*TAU;cl.add(k);}cl.position.set(Math.cos(a)*r,0,Math.sin(a)*r);g.add(cl);}
    for(let i=0;i<120;i++){const a=rnd()*TAU,r=rr(20,120),c=K.coral(rr(.8,2.4));c.position.set(Math.cos(a)*r,0,Math.sin(a)*r);g.add(c);}
    [46,78].forEach(r=>{for(let i=0;i<40;i++){const a=rnd()*TAU,c=K.coral(rr(.6,1.4));c.position.set(Math.cos(a)*r,(r===46?6:5)*1.5*rr(.3,1),Math.sin(a)*r);g.add(c);}});
    {const fg=new THREE.SphereGeometry(.45,8,6);fg.scale(1,.22,.2);const fm=std({color:'#8fb0bc',metalness:.7,roughness:.35});const n=420,fi=new THREE.InstancedMesh(fg,fm,n);
      for(let i=0;i<n;i++){const a=rnd()*TAU,r=rr(8,22),y=rr(18,34);o.position.set(-40+Math.cos(a)*r,y+Math.sin(a*3)*3,30+Math.sin(a)*r);o.rotation.set(0,-a,0);o.scale.setScalar(rr(.8,1.4));o.updateMatrix();fi.setMatrixAt(i,o.matrix);}g.add(fi);}
    return g;};
  // ---- the diving bell: riveted bronze, glowing portholes, lowered on a chain ----
  K.bell=(chainLen,noLight)=>{const g=new THREE.Group();const prof=[[0,3.3],[.7,3.26],[1.3,3.02],[1.66,2.5],[1.84,1.7],[1.98,.7],[2.22,.08],[2.3,0],[2.1,-.02]].map(([x,y])=>new THREE.Vector2(x,y));
    // polished brass with a little green in the seams, bright enough to read as the hero in the dark water
    const bm=K.m.brass.clone();bm.map=K.vgT;bm.color.set('#ffd28a');bm.metalness=.35;bm.roughness=.4;bm.emissive=new THREE.Color('#3a2408');bm.side=THREE.DoubleSide;const b=M(new THREE.LatheGeometry(prof,40),bm);g.add(b);
    [[2.28,.12,.16],[1.9,1.6,.11],[1.6,2.6,.1]].forEach(([r,y,t])=>{const band=M(new THREE.TorusGeometry(r,t,8,48),K.m.brass);band.rotation.x=Math.PI/2;band.position.y=y;g.add(band);});
    const rg=new THREE.SphereGeometry(.07,6,4),ri=new THREE.InstancedMesh(rg,K.m.brass,120),o=new THREE.Object3D();let k=0;[[2.2,.3],[1.93,1.42],[1.88,1.78],[1.62,2.45]].forEach(([r,y])=>{for(let i=0;i<30;i++){const a=i/30*TAU;o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.updateMatrix();ri.setMatrixAt(k++,o.matrix);}});g.add(ri);
    for(let i=0;i<4;i++){const a=i/4*TAU+.4,p=new THREE.Group();const rim=M(new THREE.TorusGeometry(.42,.1,8,24),K.m.brass);p.add(rim);const gl=new THREE.Mesh(new THREE.CircleGeometry(.4,24),K.m.porthole);p.add(gl);
      for(let j=0;j<8;j++){const bo=M(new THREE.SphereGeometry(.05,5,4),K.m.brass);bo.position.set(Math.cos(j/8*TAU)*.52,Math.sin(j/8*TAU)*.52,.02);p.add(bo);}
      p.position.set(Math.cos(a)*1.9,1.25,Math.sin(a)*1.9);p.lookAt(Math.cos(a)*5,1.1,Math.sin(a)*5);g.add(p);}
    const eye=M(new THREE.TorusGeometry(.4,.12,8,20),K.m.iron);eye.position.y=3.65;g.add(eye);
    // chain up to the surface
    const n=Math.floor((chainLen||0)/.55);if(n>0){const ci=new THREE.InstancedMesh(new THREE.TorusGeometry(.2,.06,6,12),K.m.iron,n);for(let i=0;i<n;i++){o.position.set(0,4.1+i*.55,0);o.rotation.set(0,i%2?Math.PI/2:0,0);o.scale.set(1,1.5,1);o.updateMatrix();ci.setMatrixAt(i,o.matrix);}g.add(ci);}
    // warm lamp inside, its light spilling out under the rim
    if(!noLight){const L=new THREE.PointLight('#ffc070',2.2,26,1.8);L.position.y=.6;g.add(L);}const ls=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#ffcf80',transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));ls.scale.set(7,7,1);ls.position.y=.4;g.add(ls);
    // air bubbles escaping from the rim
    const bub=std({color:'#e8fbff',roughness:.05,metalness:.1,transparent:true,opacity:.45});for(let i=0;i<34;i++){const s=rr(.06,.22),bb=new THREE.Mesh(new THREE.SphereGeometry(s,8,6),bub);const a=rnd()*TAU;bb.position.set(Math.cos(a)*(2.3+rr(-.1,.5)),rr(0,9)+i*.12,Math.sin(a)*(2.3+rr(-.1,.5)));g.add(bb);}
    return g;};
  // ---- underwater scene and its own renderer ----
  K.under=()=>{if(K.U)return K.U;const U={};const W=1920,Hh=1080;const cv=document.createElement('canvas');cv.width=W;cv.height=Hh;
    const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setSize(W,Hh,false);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
    const S=new THREE.Scene();{const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#3aa2b6');gr.addColorStop(.3,'#0f5a72');gr.addColorStop(.62,'#082e40');gr.addColorStop(1,'#03121c');x.fillStyle=gr;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;S.background=t;}
    S.fog=new THREE.FogExp2('#0a3a4c',.0078);
    S.add(new THREE.HemisphereLight('#7fd2e2','#06181e',.55));const sun=new THREE.DirectionalLight('#bfefff',1.05);sun.position.set(60,200,40);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const sc=sun.shadow.camera;sc.left=sc.bottom=-150;sc.right=sc.top=150;sc.near=10;sc.far=420;sun.shadow.bias=-.0006;S.add(sun);
    const city=K.city();S.add(city);
    // light shafts from the surface
    const rm=new THREE.MeshBasicMaterial({map:rayTex,color:'#bff4ff',transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});U.rays=[];
    seed=99;for(let i=0;i<30;i++){const w=rr(10,30),h=190,ray=new THREE.Mesh(new THREE.PlaneGeometry(w,h),rm);ray.position.set(rr(-170,170),h/2-6,rr(-170,170));ray.rotation.z=.18;S.add(ray);U.rays.push(ray);}
    // the surface seen from below
    const su=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),new THREE.MeshBasicMaterial({map:K.caT,color:'#bdf6ff',transparent:true,opacity:.22,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));su.rotation.x=Math.PI/2;su.position.y=170;S.add(su);
    // drifting specks (marine snow)
    {const n=6000,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=rr(-200,200);p[i*3+1]=rr(0,150);p[i*3+2]=rr(-200,200);}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(p,3));
      S.add(new THREE.Points(gg,new THREE.PointsMaterial({color:'#d9fbff',size:.35,transparent:true,opacity:.55,depthWrite:false})));}
    const cam=new THREE.PerspectiveCamera(50,W/Hh,.5,1200);U.R=R;U.S=S;U.cam=cam;U.city=city;U.cv=cv;K.U=U;return U;};
  K.size=(w,h)=>{const U=K.under();U.R.setSize(w,h,false);U.cv.width=w;U.cv.height=h;U.R.setViewport(0,0,w,h);U.cam.aspect=w/h;U.cam.updateProjectionMatrix();};
  K.shoot=(pos,tgt,fov)=>{const U=K.under();U.cam.fov=fov||50;U.cam.updateProjectionMatrix();U.cam.position.set(...pos);U.cam.lookAt(...tgt);
    U.rays.forEach(r=>{r.rotation.y=Math.atan2(U.cam.position.x-r.position.x,U.cam.position.z-r.position.z);});U.R.render(U.S,U.cam);return U.cv.toDataURL('image/png');};
  // ---- at the surface: tower tips breaking the waves, the heart-stone glow beneath, and the bell barge ----
  K.surface=()=>{seed=21;const g=new THREE.Group();
    [[-8,-5,5.5,1.4,false],[9,4,3.2,1.2,true],[2,12,4.2,1.1,false],[-12,9,2.2,1,true]].forEach(([x,z,h,r,ru])=>{const t=K.tower(h+4,r,ru);t.position.set(x,-4,z);g.add(t);const c=K.coral(.5);c.position.set(x+r,.1,z);g.add(c);});
    const dt=M(new THREE.SphereGeometry(4,32,16,0,TAU,0,.7),K.m.verd);dt.position.set(1,-2.4,-1);g.add(dt);const fs=M(new THREE.ConeGeometry(.3,3,8),K.m.verd);fs.position.set(1,2.6,-1);g.add(fs);
    // drawn over the waves (no depth test) so the glow is smooth instead of cut up by the wave tops
    const gl=new THREE.Mesh(new THREE.CircleGeometry(26,48),new THREE.MeshBasicMaterial({map:glowTex,color:'#3fe9ff',transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));gl.renderOrder=5;gl.rotation.x=-Math.PI/2;gl.position.y=.08;g.add(gl);
    const gl2=gl.clone();gl2.scale.setScalar(.45);gl2.material=gl.material.clone();gl2.material.opacity=.5;gl2.position.y=.1;gl2.renderOrder=5;g.add(gl2);
    // floating debris: a broken spar and barrels
    for(let i=0;i<5;i++){const b=M(new THREE.CylinderGeometry(.35,.35,.9,10),K.m.wood);b.position.set(rr(-16,16),.15,rr(-16,16));b.rotation.set(Math.PI/2,rnd(),rnd());g.add(b);}
    return g;};
  K.barge=()=>{const g=new THREE.Group();if(typeof longKit==='function'){const oak=longKit().m.oak;K.m.wood=oak;}const deck=M(new THREE.BoxGeometry(7,.6,5),K.m.wood);deck.position.y=.25;g.add(deck);
    for(let i=0;i<6;i++){const pl=M(new THREE.BoxGeometry(7.1,.08,.7),K.m.wood);pl.position.set(0,.58,-2.1+i*.84);g.add(pl);}
    [-1,1].forEach(s=>{const f=M(new THREE.CylinderGeometry(.6,.6,7.2,12),K.m.wood);f.rotation.z=Math.PI/2;f.position.set(0,0,s*2.7);g.add(f);});
    // A-frame crane over the open well, winch drum, the bell hanging ready
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sz])=>{const p=M(new THREE.CylinderGeometry(.14,.18,7.6,8),K.m.wood);p.position.set(sx*1.4,3.7,sz*1.6);p.rotation.set(-sz*.2,0,sx*.17);g.add(p);});
    const beam=M(new THREE.BoxGeometry(.4,.4,2.4),K.m.wood);beam.position.set(0,7.3,0);g.add(beam);const bx=M(new THREE.BoxGeometry(2.4,.3,.3),K.m.wood);bx.position.set(0,7.3,0);g.add(bx);
    const wd=M(new THREE.CylinderGeometry(.5,.5,1.8,16),K.m.iron);wd.rotation.z=Math.PI/2;wd.position.set(-2.6,1.2,0);g.add(wd);[-1,1].forEach(s=>{const h=M(new THREE.BoxGeometry(.25,1.4,.25),K.m.wood);h.position.set(-2.6+s*1,.9,0);g.add(h);});
    const bell=K.bell(0,true);bell.scale.setScalar(.62);bell.position.set(0,3.6,0);g.add(bell);const cn=M(new THREE.CylinderGeometry(.05,.05,1.6,5),K.m.iron);cn.position.set(0,6.4,0);g.add(cn);
    // (no extra lights at the surface: a new light in the game scene would change the colour of everything else)
    const lp=M(new THREE.BoxGeometry(.3,.5,.3),K.m.porthole);lp.position.set(2.8,2.2,1.6);g.add(lp);
    g.userData.bell=bell;return g;};
  window.__SK=K;return K;}
