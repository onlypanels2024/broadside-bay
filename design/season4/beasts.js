// Season 4 design, round 2: the Kraken Queen and the World Serpent rebuilt as beasts, not cartoons.
// Organic shapes come from noise displacement; skins are painted from noise (wet, wrinkled, scarred), with barnacles.
// Design stage only: not used by the game yet.
function beastKit(){if(window.__BK)return window.__BK;const K={};const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  // ---- noise ----
  const hash=(x,y,z)=>{let h=x*374761393+y*668265263+z*1274126177;h=(h^(h>>>13))*1274126177;h=h^(h>>>16);return (h>>>0)/4294967295;};
  const sm=t=>t*t*(3-2*t);
  const vn=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=sm(x-X),fy=sm(y-Y),fz=sm(z-Z);let r=0;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)r+=hash(X+i,Y+j,Z+k)*(i?fx:1-fx)*(j?fy:1-fy)*(k?fz:1-fz);return r*2-1;};
  const fbm=(x,y,z,o)=>{let a=.5,f=1,s=0;for(let i=0;i<(o||4);i++){s+=a*vn(x*f,y*f,z*f);a*=.5;f*=2.03;}return s;};
  K.fbm=fbm;
  // ridged noise for wrinkles and veins
  const ridge=(x,y,z)=>{let a=.5,f=1,s=0;for(let i=0;i<3;i++){s+=a*(1-Math.abs(vn(x*f,y*f,z*f)));a*=.5;f*=2.1;}return s;};
  // push every vertex out along its normal by a noise amount: lumps, wrinkles, muscle
  K.displace=(geo,amp,freq,wr)=>{geo.computeVertexNormals();const p=geo.attributes.position,n=geo.attributes.normal;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=fbm(x*freq,y*freq,z*freq,4)*amp+(wr?(ridge(x*freq*3,y*freq*3,z*freq*3)-.55)*wr:0);
      p.setXYZ(i,x+n.getX(i)*d,y+n.getY(i)*d,z+n.getZ(i)*d);}geo.computeVertexNormals();return geo;};
  // ---- painted skins (colour + matching height map for the bump) ----
  const paint=(W,H,fn)=>{const c=document.createElement('canvas'),h=document.createElement('canvas');c.width=h.width=W;c.height=h.height=H;
    const cx=c.getContext('2d'),hx=h.getContext('2d'),ci=cx.createImageData(W,H),hi=hx.createImageData(W,H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,[r,g,b,ht]=fn(x/W,y/H);ci.data[o]=r;ci.data[o+1]=g;ci.data[o+2]=b;ci.data[o+3]=255;const hv=Math.max(0,Math.min(255,ht*255));hi.data[o]=hi.data[o+1]=hi.data[o+2]=hv;hi.data[o+3]=255;}
    cx.putImageData(ci,0,0);hx.putImageData(hi,0,0);const T=new THREE.CanvasTexture(c),B=new THREE.CanvasTexture(h);T.encoding=THREE.sRGBEncoding;[T,B].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;});return [T,B,c];};
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  // tileable noise on a torus so the skin repeats without seams
  const tn=(u,v,f,o)=>{const a=u*TAU,b=v*TAU,R=f/TAU*1.2;return fbm(Math.cos(a)*R+7,Math.sin(a)*R+3,Math.cos(b)*R+Math.sin(b)*R*.7+11,o||5);};
  const tr=(u,v,f)=>{const a=u*TAU,b=v*TAU,R=f/TAU*1.2;return ridge(Math.cos(a)*R+2,Math.sin(a)*R+5,Math.cos(b)*R+Math.sin(b)*R*.7+9);};
  // kraken skin: deep oxblood to near black, mottled, wrinkled, pale scars, faint glowing pores
  [K.qT,K.qB]=paint(512,512,(u,v)=>{const m=tn(u,v,6),w=tr(u,v,22),s=tr(u,v,5),t=Math.max(0,Math.min(1,.5+m*1.1));
    let c=mix([70,12,24],[132,34,46],t);c=mix(c,[28,6,14],Math.max(0,(w-.62))*2.2);
    const scar=Math.max(0,(s-.93)*14);c=mix(c,[196,150,140],Math.min(1,scar));
    const spot=Math.max(0,tn(u,v,28)-.32)*3;c=mix(c,[190,90,70],Math.min(.6,spot));
    return [...c,.5+m*.35-(w-.6)*.6+scar*.3];});
  // under-side of the arms: pale, fleshy
  [K.uT,K.uB]=paint(256,256,(u,v)=>{const m=tn(u,v,8),w=tr(u,v,26);const c=mix([200,150,132],[226,186,166],.5+m);return [...mix(c,[150,90,80],Math.max(0,w-.7)*2),.5+m*.3];});
  // serpent scales: rows of overlapping scales, dark green-black with a bronze edge, worn and scratched
  [K.sT,K.sB]=paint(512,512,(u,v)=>{const rows=18,cols=12,y=v*rows,row=Math.floor(y),x=u*cols+(row%2)*.5,fx=x-Math.floor(x)-.5,fy=y-row;
    const d=Math.sqrt(fx*fx*1.6+(fy-.15)*(fy-.15)),edge=Math.max(0,Math.min(1,(d-.36)*8)),dome=Math.max(0,1-d*1.9);
    const m=tn(u,v,5),tint=Math.max(0,Math.min(1,.5+m));let c=mix([12,24,20],[34,56,44],tint*.8+dome*.35);c=mix(c,[86,72,44],edge*.45);
    const scratch=Math.max(0,(tr(u,v,30)-.9)*9);c=mix(c,[150,150,130],Math.min(.5,scratch));
    return [...c,dome*.8+(1-edge)*.2-scratch*.2];});
  [K.bT,K.bB]=paint(256,256,(u,v)=>{const y=v*10,f=y-Math.floor(y),m=tn(u,v,6);const plate=Math.max(0,Math.sin(f*Math.PI));let c=mix([74,66,46],[112,100,72],plate*.8+m*.2);
    c=mix(c,[70,60,40],Math.max(0,.2-plate)*3);return [...c,plate*.9];});
  [K.sT,K.sB].forEach(t=>t.repeat.set(1,4));
  K.irisT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const gr=x.createRadialGradient(128,128,4,128,128,128);
    gr.addColorStop(0,'#fff2a0');gr.addColorStop(.35,'#ffb020');gr.addColorStop(.75,'#c04a08');gr.addColorStop(1,'#2a0804');x.fillStyle=gr;x.fillRect(0,0,256,256);
    for(let i=0;i<160;i++){const a=Math.random()*TAU,r0=20+Math.random()*30,r1=80+Math.random()*45;x.strokeStyle=Math.random()<.5?'rgba(90,20,0,.5)':'rgba(255,230,140,.35)';x.lineWidth=1+Math.random()*2;
      x.beginPath();x.moveTo(128+Math.cos(a)*r0,128+Math.sin(a)*r0);x.lineTo(128+Math.cos(a+.1)*r1,128+Math.sin(a+.1)*r1);x.stroke();}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;})();
  const wet=(map,bump,bs,ex)=>std(Object.assign({map,bumpMap:bump,bumpScale:bs,roughness:.32,metalness:.05},ex||{}));
  K.m={queen:wet(K.qT,K.qB,.12),under:wet(K.uT,K.uB,.06,{roughness:.45}),serp:wet(K.sT,K.sB,.07,{roughness:.26,metalness:.2}),belly:wet(K.bT,K.bB,.1,{roughness:.4}),
    bone:std({color:L('#c8bb9c'),roughness:.55}),cup:std({color:L('#a8665c'),roughness:.35}),boneDk:std({color:L('#6e6252'),roughness:.7}),coral:std({color:L('#7a2a22'),roughness:.8}),
    barn:std({color:L('#9a9484'),roughness:.9}),barnIn:std({color:L('#2a2622'),roughness:.9}),
    eye:std({map:K.irisT,emissiveMap:K.irisT,emissive:L('#ffffff'),emissiveIntensity:.9,roughness:.08}),pupil:std({color:L('#060304'),roughness:.2}),
    beak:std({color:L('#141016'),roughness:.25,metalness:.1}),mouth:std({color:L('#4a0c10'),roughness:.5}),tongue:std({color:L('#6a1418'),roughness:.4}),
    fang:std({color:L('#e8dcc0'),roughness:.3}),memb:std({color:L('#3a2a22'),roughness:.5,side:THREE.DoubleSide,transparent:true,opacity:.5,depthWrite:false}),
    pearl:std({color:L('#e8e2d6'),metalness:.2,roughness:.18}),
    foam:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),spray:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false})};
  // ---- shapes ----
  // a muscular tube: tapers, bulges a little, then gets noise-displaced; uv runs along (u) and around (v)
  K.limb=(pts,r0,r1,m,o)=>{o=o||{};const cv=new THREE.CatmullRomCurve3(pts),N=o.seg||90,R=o.radial||18,geo=new THREE.TubeGeometry(cv,N,1,R,false),pos=geo.attributes.position,uv=geo.attributes.uv;
    const fr=cv.computeFrenetFrames(N,false),len=cv.getLength();
    for(let i=0;i<=N;i++){const t=i/N,c=cv.getPointAt(t),r=(r0+(r1-r0)*Math.pow(t,o.pw||.85))*(1+(o.bulge||.08)*Math.sin(t*Math.PI*3));
      for(let j=0;j<=R;j++){const k=i*(R+1)+j,a=j/R*TAU,flat=o.flat||1;const p=c.clone().addScaledVector(fr.normals[i],Math.cos(a)*r*flat).addScaledVector(fr.binormals[i],Math.sin(a)*r);pos.setXYZ(k,p.x,p.y,p.z);
        uv.setXY(k,t*len/(o.uvLen||6),j/R);}}
    K.displace(geo,o.amp===undefined?r0*.07:o.amp,o.freq||.9,o.wr===undefined?r0*.05:o.wr);
    const me=new THREE.Mesh(geo,m);me.castShadow=true;me.receiveShadow=true;me.userData.cv=cv;me.userData.fr=fr;me.userData.r=[r0,r1];return me;};
  // barnacle clusters stuck to a surface point
  K.barnacles=(g,p,nrm,n,s)=>{for(let i=0;i<n;i++){const off=v3((Math.random()-.5),(Math.random()-.5),(Math.random()-.5)).multiplyScalar(s*1.6);off.sub(nrm.clone().multiplyScalar(off.dot(nrm)));
      const b=new THREE.Mesh(new THREE.CylinderGeometry(s*.12,s*.3,s*.35,7,1,false),K.m.barn);b.position.copy(p).add(off);b.quaternion.setFromUnitVectors(v3(0,1,0),nrm);g.add(b);
      const h=new THREE.Mesh(new THREE.CircleGeometry(s*.1,7),K.m.barnIn);h.position.copy(b.position).addScaledVector(nrm,s*.18);h.quaternion.setFromUnitVectors(v3(0,0,1),nrm);g.add(h);}};
  // sucker cups: a raised rim with a dark centre, two staggered rows on the inner side of a limb
  K.cups=(limb,from,to,n,sc)=>{const g=new THREE.Group(),cv=limb.userData.cv,fr=limb.userData.fr,[r0,r1]=limb.userData.r;
    const rimG=new THREE.TorusGeometry(1,.2,6,16),pitG=new THREE.CircleGeometry(.9,16);
    for(let i=0;i<n;i++){const t=from+(to-from)*i/n,fi=Math.round(t*(fr.normals.length-1)),r=r0+(r1-r0)*Math.pow(t,.85),p=cv.getPointAt(t),nm=fr.normals[fi].clone(),bn=fr.binormals[fi].clone();
      const side=(i%2?1:-1)*.42,dir=nm.clone().multiplyScalar(Math.cos(side)).addScaledVector(bn,Math.sin(side)).normalize(),cs=r*(.2+.08*(1-t))*(sc||1);
      const rim=new THREE.Mesh(rimG,K.m.cup);rim.scale.set(cs,cs,cs*.6);rim.position.copy(p).addScaledVector(dir,r*.97);rim.quaternion.setFromUnitVectors(v3(0,0,1),dir);g.add(rim);
      const pit=new THREE.Mesh(pitG,K.m.mouth);pit.scale.setScalar(cs);pit.position.copy(rim.position).addScaledVector(dir,cs*.05);pit.quaternion.copy(rim.quaternion);g.add(pit);}
    return g;};
  // a writhing arm path: up out of the sea, a muscular sweep, a twist, and a coiled tip
  K.armPath=(base,dir,len,hgt,curl,twist)=>{const pts=[],n=30,side=v3(-dir.z,0,dir.x);for(let i=0;i<=n;i++){const t=i/n;
      let out=len*(t<.72?t:.72+(t-.72)*.5),y=hgt*Math.sin(Math.PI*Math.min(1,t*1.25))*(1-.35*t)-1.2*(1-t)*(1-t),sw=Math.sin(t*Math.PI*2.2+twist)*len*.09;
      if(t>.72){const k=(t-.72)/.28,a=k*Math.PI*1.7*curl,rr=len*.1*(1-k*.5);out+=Math.sin(a)*rr;y+=(1-Math.cos(a))*rr*.9-k*rr*.3;}
      pts.push(base.clone().addScaledVector(dir,out).addScaledVector(side,sw).add(v3(0,y,0)));}return pts;};
  // ================= THE KRAKEN QUEEN =================
  K.queen=()=>{const g=new THREE.Group(),Q=K.m.queen;
    // mantle: a heavy bulbous sac leaning back, ridged and lumpy
    const prof=[[0,-1.8],[4.4,-1.8],[5.2,-.2],[5.4,1.6],[5.2,3.4],[4.9,5.2],[4.4,7.0],[3.6,8.6],[2.6,9.8],[1.3,10.6],[0,10.9]].map(([x,y])=>new THREE.Vector2(x,y));
    const mg=new THREE.LatheGeometry(prof,64);const mp=mg.attributes.position;for(let i=0;i<mp.count;i++){const y=mp.getY(i);mp.setX(i,mp.getX(i)*(1+.06*Math.sin(y*.9)));mp.setZ(i,mp.getZ(i)*(1-.04*Math.sin(y*.7)));}
    K.displace(mg,.45,.35,.35);const mantle=new THREE.Mesh(mg,Q);mantle.rotation.z=.32;mantle.position.x=-1.0;mantle.castShadow=true;g.add(mantle);
    // the face: a heavy brow and two deep sockets; octopus eyes with horizontal bar pupils, glowing amber
    [-1,1].forEach(s=>{const sock=new THREE.Mesh(K.displace(new THREE.SphereGeometry(1.5,24,18),.12,1.4,.1),Q);sock.scale.set(.7,.8,1.0);sock.position.set(3.7,3.0,s*2.2);g.add(sock);
      const pit=new THREE.Mesh(new THREE.SphereGeometry(1.3,20,14),K.m.mouth);pit.scale.set(.5,.85,1.05);pit.position.set(4.05,3.0,s*2.25);g.add(pit);const e=new THREE.Mesh(new THREE.SphereGeometry(1.25,24,18),K.m.eye);e.scale.set(.5,.8,1.0);e.position.set(4.3,3.0,s*2.25);e.rotation.y=-s*.35;g.add(e);
      const pu=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,1.1,8),K.m.pupil);pu.rotation.x=Math.PI/2;pu.scale.set(1.2,1.25,1.2);pu.position.set(4.9,3.0,s*2.25);pu.rotation.y=-s*.35;g.add(pu);
      const brow=new THREE.Mesh(K.displace(new THREE.SphereGeometry(1.3,20,14),.15,1.2,.12),Q);brow.scale.set(.75,.45,1.25);brow.position.set(3.9,4.05,s*2.0);brow.rotation.x=-s*.35;g.add(brow);
      // wrinkled lower lid
      const lid=new THREE.Mesh(new THREE.TorusGeometry(.85,.2,8,20,Math.PI),Q);lid.position.set(4.35,2.75,s*2.25);lid.rotation.set(0,Math.PI/2-s*.35,Math.PI);g.add(lid);});
    // siphon and beak below the face
    const siph=K.limb([v3(3.2,.4,-3.2),v3(4.6,.0,-4.2),v3(5.6,-.6,-4.6)],.8,.5,Q,{seg:20,radial:14});g.add(siph);
    const beak=new THREE.Group();[1,-1].forEach(s=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.75,2.0,10),K.m.beak);c.rotation.z=-Math.PI/2+s*.35;c.position.set(4.6,1.0+s*.25,0);c.scale.z=.7;beak.add(c);});g.add(beak);
    // webbing (the skirt between the arm roots), lumpy and drooping into the sea
    const web=new THREE.Mesh(K.displace(new THREE.CylinderGeometry(5.0,8.5,2.6,48,4,true),.5,.4,.2),Q);web.position.set(-.2,-.6,0);g.add(web);
    // twelve heavy arms: thick at the root, writhing, coiled tips, pale cups underneath, barnacles near the roots
    for(let i=0;i<12;i++){const a=.45+i/11*(TAU-.9),c=Math.cos(a),s=Math.sin(a),dir=v3(c,0,s),raised=i%3!==1;
      const len=raised?15+(i%4)*2.2:18+(i%3)*2,hgt=raised?8+(i%5)*1.6:2.6;
      const pts=K.armPath(v3(c*4.8-.4,-.2,s*4.8),dir,len,hgt,raised?1.05:.55,i*1.7);
      const arm=K.limb(pts,1.55,.1,Q,{seg:110,radial:16,uvLen:5,bulge:.1});g.add(arm);g.add(K.cups(arm,.12,.95,40));
      const p=pts[3],nm=v3(0,1,0);if(i%2===0)K.barnacles(g,p.clone().add(v3(0,1.1,0)),nm,4,.6);}
    // two long hunting arms raised high, ending in broad clubs studded with hooked cups
    [-1,1].forEach(s=>{const pts=[v3(3.0,-.6,s*2.6),v3(5.8,5,s*4.4),v3(7.6,11,s*5.6),v3(7.2,17,s*6.6),v3(5.2,21,s*7.2),v3(3.4,22.5,s*7.6)];const arm=K.limb(pts,1.0,.45,Q,{seg:90,radial:14});g.add(arm);
      const club=new THREE.Mesh(K.displace(new THREE.SphereGeometry(1.4,24,16),.15,1.2,.1),Q);club.scale.set(1.0,2.0,.85);club.position.copy(pts[5]).add(v3(-.9,1.4,0));club.rotation.z=.55;g.add(club);
      for(let k=0;k<14;k++){const a=k/14*TAU,hk=new THREE.Mesh(new THREE.ConeGeometry(.12,.6,6),K.m.bone);const off=v3(Math.cos(a)*1.05,Math.sin(k*1.9)*1.9,Math.sin(a)*.95);hk.position.copy(club.position).add(off);
        hk.quaternion.setFromUnitVectors(v3(0,1,0),off.clone().normalize());g.add(hk);}});
    // her crown: jagged coral and bone growing out of the top of the mantle, pearls grown into it, barnacles around
    const top=v3(-3.2,10.2,0);for(let i=0;i<11;i++){const a=i/11*TAU,r=1.7+(i%3)*.25,base=top.clone().add(v3(Math.cos(a)*r,-(i%2)*.3,Math.sin(a)*r));
      const h=2.2+(i%3)*1.3+(i%2?0:.8),tip=base.clone().add(v3(Math.cos(a)*.9-.6,h,Math.sin(a)*.9));
      const sp=K.limb([base,base.clone().lerp(tip,.5).add(v3(.25,0,0)),tip],.75,.05,i%3===0?K.m.bone:K.m.coral,{seg:16,radial:8,amp:.06,freq:2,wr:.03});g.add(sp);
      if(i%2===0){const br=K.limb([base.clone().lerp(tip,.45),base.clone().lerp(tip,.45).add(v3(Math.cos(a+1)*.8,1.1,Math.sin(a+1)*.8))],.18,.03,K.m.coral,{seg:8,radial:6,amp:.03,freq:3,wr:0});g.add(br);}
      if(i%3===1){const pr=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),K.m.pearl);pr.position.copy(base.clone().lerp(tip,.25));g.add(pr);}}
    for(let i=0;i<7;i++){const a=i/7*TAU+.3;K.barnacles(g,top.clone().add(v3(Math.cos(a)*2.4,-1.1,Math.sin(a)*2.4)),v3(Math.cos(a)*.5,1,Math.sin(a)*.5).normalize(),5,.55);}
    // scars and barnacles on the mantle
    [[2.6,6.5,2.6],[1.2,8.2,-2.4],[3.5,4.8,-3.4],[-2.4,5.5,3.8]].forEach(([x,y,z])=>K.barnacles(g,v3(x,y,z),v3(x+1,1.2,z).normalize(),6,.6));
    // white water: foam rings and spray where she breaks the surface
    const foam=new THREE.Mesh(new THREE.RingGeometry(5,14,64),K.m.foam);foam.rotation.x=-Math.PI/2;foam.position.y=-.3;g.add(foam);
    g.traverse(o=>{if(o.isMesh&&o!==foam)o.castShadow=true;});return g;};
  // her young: the same skin, a lumpy mantle and thick writhing arms, about ship-sized
  K.young=(seed)=>{const g=new THREE.Group(),Q=K.m.queen;const prof=[[0,-.8],[1.6,-.8],[1.9,.4],[1.8,1.6],[1.4,2.7],[.8,3.4],[0,3.6]].map(([x,y])=>new THREE.Vector2(x,y));
    const mg=K.displace(new THREE.LatheGeometry(prof,36),.16,.9,.1);const m=new THREE.Mesh(mg,Q);m.rotation.z=.35;m.position.x=-.4;g.add(m);
    [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),K.m.eye);e.scale.set(.6,.75,.95);e.position.set(1.45,1.0,s*.8);g.add(e);
      const pu=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,6),K.m.pupil);pu.rotation.x=Math.PI/2;pu.position.set(1.72,1.0,s*.8);g.add(pu);
      const br=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),Q);br.scale.set(.7,.4,1.1);br.position.set(1.4,1.45,s*.75);g.add(br);});
    for(let i=0;i<8;i++){const a=.4+i/7*(TAU-.8)+(seed||0)*.4,c=Math.cos(a),s=Math.sin(a),raised=i%2===0;
      const arm=K.limb(K.armPath(v3(c*1.4,-.3,s*1.4),v3(c,0,s),raised?5.5:6.5,raised?3.2:1.0,raised?1:.5,i+seed),.55,.05,Q,{seg:60,radial:12,uvLen:3});g.add(arm);g.add(K.cups(arm,.15,.9,12));}
    const foam=new THREE.Mesh(new THREE.RingGeometry(1.8,4.5,36),K.m.foam);foam.rotation.x=-Math.PI/2;foam.position.y=-.3;g.add(foam);
    g.traverse(o=>{if(o.isMesh&&o!==foam)o.castShadow=true;});return g;};
  // ================= THE WORLD SERPENT =================
  K.serpent=()=>{const g=new THREE.Group(),S=K.m.serp;
    // one continuous body: three great arches through the sea, then the neck rearing up
    const P=[];const arch=(x0,x1,h,zz)=>{for(let i=0;i<=8;i++){const t=i/8;P.push(v3(x0+(x1-x0)*t,-3.2+(h+3.2)*Math.sin(Math.PI*t),zz*Math.sin(Math.PI*t*2)));}};
    arch(-60,-44,6.5,2);arch(-42,-24,8.8,-2.5);arch(-22,-2,11,2.8);
    const segs=[];for(let k=0;k<3;k++){const sp=P.slice(k*9,k*9+9),r=1.1+.45*k;const b=K.limb(sp,r,r*1.12,S,{seg:70,radial:20,uvLen:2.6,bulge:.04,amp:.08,freq:.6,wr:.06,pw:1});g.add(b);segs.push(b);
      // armoured belly plates along the underside
      const bl=K.limb(sp.map(p=>p.clone().add(v3(0,-r*.55,0))),r*.62,r*.66,K.m.belly,{seg:70,radial:12,uvLen:1.2,bulge:0,amp:0,wr:0,pw:1});bl.scale.set(1,1,.92);g.add(bl);}
    const neck=[v3(0,-3,0),v3(4,1,.6),v3(7.5,7,1.2),v3(8.8,13,1.4),v3(8.2,18,1.2),v3(9.6,21.5,1.0)];const nk=K.limb(neck,2.4,1.7,S,{seg:90,radial:22,uvLen:2.6,bulge:.05,amp:.1,freq:.5,wr:.08,pw:1});g.add(nk);segs.push(nk);
    // bony spines down the back with torn membrane between them
    segs.forEach((b,bi)=>{const cv=b.userData.cv,fr=b.userData.fr,n=bi===3?16:12,r=b.userData.r[0];let prev=null;
      for(let i=1;i<n;i++){const t=i/n,p=cv.getPointAt(t);if(p.y<-.3){prev=null;continue;}const tg=cv.getTangentAt(t),up=v3(0,1,0).sub(tg.clone().multiplyScalar(tg.y)).normalize();
        const h=r*(1.4+.9*Math.sin(t*Math.PI))*(bi===3?1.3-.4*t:1),base=p.clone().addScaledVector(up,r*.85),tip=base.clone().addScaledVector(up,h).addScaledVector(tg,-h*.45);
        const sp=K.limb([base,base.clone().lerp(tip,.55).addScaledVector(tg,-h*.1),tip],r*.22,.02,K.m.bone,{seg:10,radial:7,amp:.02,freq:2,wr:0});g.add(sp);
        if(prev){const sh=new THREE.BufferGeometry(),a=prev[0],b2=prev[1],c=base,d=tip.clone().lerp(base,.4+Math.random()*.3);
          sh.setAttribute('position',new THREE.Float32BufferAttribute([a.x,a.y,a.z,b2.x,b2.y,b2.z,c.x,c.y,c.z,b2.x,b2.y,b2.z,d.x,d.y,d.z,c.x,c.y,c.z],3));sh.computeVertexNormals();g.add(new THREE.Mesh(sh,K.m.memb));}
        prev=[base,tip.clone().lerp(base,.35)];
        if(i%4===0)K.barnacles(g,p.clone().addScaledVector(up.clone().negate().add(v3(0,0,1)).normalize(),r*.95),v3(0,0,1),4,.45);}});
    // the head: a long armoured skull, heavy brow, open jaws full of fangs, horns swept back, a frill of spines
    const hd=new THREE.Group();hd.position.copy(neck[5]).add(v3(1.4,.6,0));hd.rotation.z=-.3;g.add(hd);g.userData.head=hd;
    const skull=new THREE.Mesh(K.displace(new THREE.SphereGeometry(2.0,32,24),.12,.9,.08),S);skull.scale.set(1.55,.85,.95);hd.add(skull);
    const sn=new THREE.Mesh(K.displace(new THREE.CylinderGeometry(.7,1.45,4.4,24,8),.1,.9,.06),S);sn.rotation.z=-Math.PI/2;sn.position.set(3.9,.05,0);sn.scale.z=.82;hd.add(sn);
    const jw=new THREE.Mesh(K.displace(new THREE.CylinderGeometry(.5,1.15,4.1,20,8),.08,.9,.05),S);jw.rotation.z=-Math.PI/2+.5;jw.position.set(3.2,-1.75,0);jw.scale.z=.78;hd.add(jw);
    const mouth=new THREE.Mesh(new THREE.SphereGeometry(1.1,20,14),K.m.mouth);mouth.scale.set(2.6,.6,.8);mouth.position.set(3.2,-.95,0);hd.add(mouth);
    [-1,1].forEach(f=>hd.add(K.limb([v3(1.8,-1.05,0),v3(3.4,-1.15,f*.04),v3(4.3,-1.0,f*.16)],.16,.03,K.m.tongue,{seg:14,radial:8,amp:0,wr:0})));
    for(let k=0;k<12;k++)[-1,1].forEach(s=>{const L=(k%3===0?.95:.55)*(1-k*.03),t=new THREE.Mesh(new THREE.ConeGeometry(.12,L,7),K.m.fang);t.position.set(1.5+k*.42,-.45,s*(.62-k*.02));t.rotation.set(s*.12,0,Math.PI);hd.add(t);
      const b=new THREE.Mesh(new THREE.ConeGeometry(.11,L*.85,7),K.m.fang);b.position.set(1.6+k*.37,-1.5+k*.14,s*(.55-k*.02));b.rotation.x=-s*.12;hd.add(b);});
    [-1,1].forEach(s=>{const so=new THREE.Mesh(new THREE.SphereGeometry(.6,16,12),K.m.mouth);so.scale.set(.9,.6,.5);so.position.set(1.4,.72,s*1.12);hd.add(so);
      const e=new THREE.Mesh(new THREE.SphereGeometry(.44,16,12),K.m.eye);e.scale.set(.9,.55,.6);e.position.set(1.55,.72,s*1.2);hd.add(e);
      const pu=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.5,6),K.m.pupil);pu.position.set(1.86,.72,s*1.32);hd.add(pu);
      const brow=new THREE.Mesh(K.displace(new THREE.SphereGeometry(.8,16,12),.06,2,.04),S);brow.scale.set(1.5,.45,.6);brow.position.set(1.2,1.25,s*1.0);brow.rotation.y=-s*.2;hd.add(brow);
      // main horns sweeping back, and a row of smaller horns along the skull
      hd.add(K.limb([v3(-.4,1.2,s*.8),v3(-2.2,2.6,s*1.4),v3(-4.4,2.6,s*2.0),v3(-5.8,1.4,s*2.2),v3(-6.2,.2,s*2.0)],.55,.04,K.m.bone,{seg:30,radial:10,amp:.03,freq:2,wr:.03}));
      for(let k=0;k<4;k++)hd.add(K.limb([v3(-.6-k*.8,1.5-k*.1,s*.4),v3(-1.4-k*.8,2.3-k*.2,s*.55)],.22-k*.03,.02,K.m.boneDk,{seg:8,radial:6,amp:0,wr:0}));
      // frill of spines behind the jaw with membrane
      for(let k=0;k<5;k++){const a=-.3-k*.35,base=v3(-.4,-.6,s*1.2),tip=base.clone().add(v3(-1.8*Math.cos(a+.2),1.8*Math.sin(a+.2)*-1,s*1.0));hd.add(K.limb([base,tip],.14,.02,K.m.bone,{seg:6,radial:5,amp:0,wr:0}));}
      const nos=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),K.m.pupil);nos.position.set(5.9,.4,s*.42);hd.add(nos);
      K.barnacles(hd,v3(.2,.9,s*1.4),v3(0,.4,s).normalize(),5,.4);});
    // the tail breaking the surface far behind, with a ragged fin of spines
    const tail=K.limb([v3(-70,-2.5,5),v3(-67,2,6),v3(-64.5,5,7.5),v3(-63,6.2,9.5)],.9,.06,S,{seg:30,radial:12,amp:.04});g.add(tail);
    for(let k=0;k<5;k++){const b=v3(-66+k*.6,3+k*.6,6.5+k*.6);g.add(K.limb([b,b.clone().add(v3(-.6,2.2-k*.2,.4))],.18,.02,K.m.bone,{seg:6,radial:5,amp:0,wr:0}));}
    // foam and spray where each arch enters and leaves the sea
    [-60,-44,-42,-24,-22,-2,0,-70].forEach(x=>{const f=new THREE.Mesh(new THREE.RingGeometry(1.6,4.4,32),K.m.foam);f.rotation.x=-Math.PI/2;f.position.set(x,-.25,x===-70?5:0);g.add(f);
      for(let k=0;k<5;k++){const sp=new THREE.Mesh(new THREE.SphereGeometry(.6+Math.random()*.8,8,6),K.m.spray);sp.position.set(x+(Math.random()-.5)*3,.3+Math.random()*1.5,(Math.random()-.5)*3);g.add(sp);}});
    g.traverse(o=>{if(o.isMesh&&o.material!==K.m.foam&&o.material!==K.m.spray)o.castShadow=true;});return g;};
  window.__BK=K;return K;}
