// Season 4 design: the rewards on the Season 4 Pass ("Rise of the Deep").
// Ship looks (raven sails, dragon figurehead, raven pet, frost wake, ice shot), captain outfit (jarl's helm, fur-trimmed
// winter coat), island pieces (longhouse, rune stone, ice lanterns, Kraken beak trophy, golden Kraken Queen statue).
// Design stage only: not used by the game yet.
function passKit(){if(window.__PK)return window.__PK;const K={},rr=(a,b)=>a+(b-a)*Math.random();
  const add=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  const nz=(x,y,s)=>{const h=(a,b)=>{const t=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return t-Math.floor(t);};const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v;};
  const cvs=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;};
  // ---- raven sails: red and cream stripes with a black raven, wings spread ----
  const raven2D=(x,cx,cy,s,col)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle=col;
    // body and head in profile (facing left), heavy beak, fanned tail
    x.beginPath();x.ellipse(0,6,13,22,-.25,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(-10,-20,9,8,0,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(-16,-24);x.lineTo(-34,-18);x.lineTo(-16,-15);x.fill();
    for(let k=-2;k<=2;k++){x.beginPath();x.moveTo(4,22);x.lineTo(12+k*7,50);x.lineTo(18+k*7,48);x.fill();}
    // two wings raised, each with five long flight feathers
    [-1,1].forEach(d=>{x.beginPath();x.moveTo(0,-2);x.quadraticCurveTo(d*22,-22,d*40,-30);x.lineTo(d*44,-22);x.quadraticCurveTo(d*20,0,0,8);x.fill();
      for(let k=0;k<5;k++){const a=-1.25+k*.22;x.beginPath();x.moveTo(d*(24+k*4),-24+k*5);x.lineTo(d*(24+k*4+Math.cos(a)*34),-24+k*5+Math.sin(a)*34);x.lineTo(d*(30+k*4+Math.cos(a)*30),-20+k*5+Math.sin(a)*30);x.lineTo(d*(30+k*4),-18+k*5);x.fill();}});
    x.fillStyle='#efe4c8';x.beginPath();x.arc(-12,-22,1.8,0,Math.PI*2);x.fill();x.restore();};
  K.ravenSailTex=cvs(512,512,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#efe4c8':'#9c2a22';x.fillRect(i*w/8,0,w/8,h);}const id=x.getImageData(0,0,w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,n=(nz(i*.3,j*.05,4)-.5)*30;id.data[o]+=n;id.data[o+1]+=n;id.data[o+2]+=n;}x.putImageData(id,0,0);
    x.globalAlpha=.92;raven2D(x,w/2,h*.5,3.2,'#141010');x.globalAlpha=1;x.strokeStyle='rgba(60,30,20,.35)';x.lineWidth=3;for(let j=1;j<6;j++){x.beginPath();x.moveTo(0,j*h/6);x.lineTo(w,j*h/6);x.stroke();}});
  // ---- raven pet: glossy black feathers, heavy beak, bright eye ----
  K.raven=()=>{const g=new THREE.Group(),blk=std({color:L('#121218'),roughness:.3,metalness:.3}),bk=std({color:L('#1e1c1a'),roughness:.4}),fe=std({color:L('#16161e'),roughness:.32,metalness:.3,side:THREE.DoubleSide});
    const body=add(g,new THREE.SphereGeometry(.12,22,16),blk,0,.15,0);body.scale.set(1.45,.9,.8);body.rotation.z=.3;
    const neck=add(g,new THREE.SphereGeometry(.075,18,14),blk,.12,.24,0);neck.scale.set(1,1.15,.9);const head=add(g,new THREE.SphereGeometry(.068,20,16),blk,.18,.32,0);head.scale.set(1.15,.95,.9);
    for(let k=0;k<9;k++){const t=add(g,new THREE.ConeGeometry(.018,.07,5),blk,.15+((k%3)-1)*.02,.19-Math.floor(k/3)*.02,((k%3)-1)*.025);t.rotation.z=Math.PI*.85;}
    const up=add(g,new THREE.ConeGeometry(.03,.13,12),bk,.29,.325,0);up.rotation.z=-Math.PI/2-.12;up.scale.set(1,1,.75);const lo=add(g,new THREE.ConeGeometry(.02,.09,10),bk,.27,.3,0);lo.rotation.z=-Math.PI/2+.05;lo.scale.set(1,1,.7);
    [-1,1].forEach(s=>{add(g,new THREE.SphereGeometry(.013,10,8),std({color:L('#0a0806'),roughness:.05}),.215,.345,s*.052);add(g,new THREE.SphereGeometry(.004,6,4),std({color:0xffffff,emissive:L('#ffffff'),emissiveIntensity:.6}),.222,.35,s*.062);
      for(let k=0;k<7;k++){const f=add(g,new THREE.PlaneGeometry(.2-k*.012,.045),fe,-.05-k*.025,.19-k*.012,s*(.082+k*.004));f.rotation.set(s*.15,0,.28+k*.06);}
      for(let k=0;k<4;k++){const f=add(g,new THREE.PlaneGeometry(.12,.04),fe,.0-k*.03,.22-k*.01,s*.075);f.rotation.set(s*.2,0,.15+k*.05);}
      const lg=add(g,new THREE.CylinderGeometry(.009,.008,.09,6),bk,.03,.03,s*.035);for(let k=-1;k<=1;k++){const t=add(g,new THREE.CylinderGeometry(.004,.003,.055,5),bk,.06,-.01,s*.035+k*.014);t.rotation.set(k*.5,0,-1.45);}});
    for(let k=0;k<6;k++){const t=add(g,new THREE.PlaneGeometry(.24,.04),fe,-.26,.07,(k-2.5)*.016);t.rotation.set(Math.PI/2,(k-2.5)*.1,.32);}return g;};
  // ---- ice shot: a cannonball cased in jagged frost ----
  K.iceShot=()=>{const g=new THREE.Group();add(g,new THREE.SphereGeometry(.2,24,18),std({color:L('#2a3038'),metalness:.8,roughness:.4}));
    for(let i=0;i<22;i++){const a=i*2.4,y=Math.cos(i*1.7)*.18,r=Math.sqrt(.04-y*y*.9)+.02;const c=add(g,new THREE.ConeGeometry(.045,rr(.12,.24),5),std({color:L('#bfefff'),emissive:L('#3aa7d8'),emissiveIntensity:.35,roughness:.08,metalness:.1,transparent:true,opacity:.85}),Math.cos(a)*r,y,Math.sin(a)*r);
      c.lookAt(c.position.clone().multiplyScalar(3));c.rotateX(Math.PI/2);}return g;};
  // ---- frost wake swatch (2D picture for the pass) ----
  K.frostWakeTex=cvs(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#0b3a55');g.addColorStop(1,'#145a7a');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){const t=Math.random(),y=h/2+(Math.random()-.5)*h*(.15+.7*t),xx=w*(1-t);x.fillStyle=`rgba(${200+Math.random()*55|0},${235+Math.random()*20|0},255,${.25+Math.random()*.6})`;x.beginPath();x.arc(xx,y,1+Math.random()*4*(1-t*.5),0,7);x.fill();}
    for(let i=0;i<40;i++){x.strokeStyle='rgba(220,250,255,.8)';x.lineWidth=1.2;const xx=Math.random()*w*.8,y=h/2+(Math.random()-.5)*h*.5;for(let k=0;k<3;k++){x.beginPath();const a=k*Math.PI/3;x.moveTo(xx-Math.cos(a)*5,y-Math.sin(a)*5);x.lineTo(xx+Math.cos(a)*5,y+Math.sin(a)*5);x.stroke();}}});
  // ---- captain outfit: jarl's helm (rounded iron cap, nose guard, brow band, rivets, fur trim; no horns) ----
  K.jarlHelm=()=>{const g=new THREE.Group(),ir=std({color:L('#6d7177'),metalness:.85,roughness:.38}),br=std({color:L('#b8893a'),metalness:.9,roughness:.32}),
      fur=std({color:L('#6a5236'),roughness:1,map:cvs(128,64,(x,w,h)=>{const id=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,v=120+nz(i*.9,j*.08,3)*135;id.data[o]=v;id.data[o+1]=v*.85;id.data[o+2]=v*.66;id.data[o+3]=255;}x.putImageData(id,0,0);})});
    const cap=add(g,new THREE.SphereGeometry(.128,40,24,0,Math.PI*2,0,Math.PI*.5),ir,0,.04,-.012);cap.scale.set(.9,1.12,1.02);
    [0,Math.PI/2].forEach(a=>{const rib=add(g,new THREE.TorusGeometry(.13,.009,6,40,Math.PI),br,0,.04,-.012);rib.rotation.y=a;rib.scale.set(.9,1.12,1.02);});
    const band=add(g,new THREE.TorusGeometry(.118,.012,8,40),br,0,.045,-.012);band.rotation.x=Math.PI/2;band.scale.set(.9,1.02,1);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(g,new THREE.SphereGeometry(.0055,6,4),ir,Math.cos(a)*.107,.045,Math.sin(a)*.12-.012);}
    const ng=add(g,new THREE.BoxGeometry(.022,.085,.01),ir,0,.0,.112);ng.rotation.x=-.12;[-1,1].forEach(s=>{const sp=add(g,new THREE.TorusGeometry(.024,.006,6,14,Math.PI),ir,s*.03,.02,.104);sp.rotation.set(0,0,Math.PI);});
    const fr=add(g,new THREE.TorusGeometry(.12,.024,10,40,Math.PI*1.3),fur,0,.03,-.015);fr.rotation.set(Math.PI/2,0,Math.PI*.35);fr.scale.set(.92,1,1);return g;};
  // ---- island pieces ----
  const wood=std({color:L('#5a3d24'),roughness:.85}),dwood=std({color:L('#3a2616'),roughness:.9}),stone=std({color:L('#8d9095'),roughness:.95,flatShading:true});
  // longhouse: curved walls of upright planks, a turf roof with grass, carved dragon heads crossed on both gable ends, round shields along the walls
  K.longhouse=(gg,x,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,0,z||0);g.rotation.y=ry||0;(gg||new THREE.Group()).add(g);const L2=7,W=3.2;
    const wg=new THREE.CylinderGeometry(W/2,W/2,L2,28,6,true,0,Math.PI),p=wg.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i),f=1-.1*Math.pow(2*yy/L2,2);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}wg.computeVertexNormals();
    for(let i=0;i<34;i++){const t=(i/33-.5)*L2*.94,f=1-.1*Math.pow(2*t/L2,2);[-1,1].forEach(s=>{const pl=add(g,new THREE.BoxGeometry(.2,1.8,.1),i%2?wood:dwood,t,.6+.9,s*W/2*f*.92);pl.rotation.x=s*.08;});}
    // turf roof: an arched sheet over the walls, eaves just above the plank walls
    const roof=new THREE.PlaneGeometry(L2+.6,1,24,24),rp=roof.attributes.position,R=W*.62;for(let i=0;i<rp.count;i++){const xx=rp.getX(i),v=rp.getY(i),an=v*Math.PI*.72,f=1-.08*Math.pow(2*xx/(L2+.6),2);rp.setXYZ(i,xx,R*Math.cos(an)*f+nz(i*.3,xx,2)*.05,R*Math.sin(an)*f);}roof.computeVertexNormals();
    const rf=add(g,roof,std({color:L('#5e7a32'),roughness:1,side:THREE.DoubleSide,map:cvs(128,128,(x,w,h)=>{const id=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,v=nz(i*.4,j*.4,6);id.data[o]=110+v*60;id.data[o+1]=140+v*70;id.data[o+2]=70+v*30;id.data[o+3]=255;}x.putImageData(id,0,0);})}),0,1.55,0);
    for(let i=0;i<60;i++){const a=rr(-1.3,1.3),t=rr(-L2/2,L2/2);const tf=add(g,new THREE.ConeGeometry(.05,.22,4),std({color:L('#6e8c3a'),roughness:1}),t,1.55+Math.cos(a*.72)*W*.6,Math.sin(a*.72)*W*.6);tf.rotation.x=a*.72;}
    [-1,1].forEach(e=>{const end=add(g,new THREE.CircleGeometry(W/2*.9,24,0,Math.PI),dwood,e*L2/2*.97,.6,0);end.rotation.y=e*Math.PI/2;add(g,new THREE.BoxGeometry(.1,1.5,.9),std({color:L('#2a1a10')}),e*L2/2*.99,.6+.75,0);
      const dh=longKit().dragon(.22);dh.position.set(e*(L2/2+.25),3.5,.35);dh.rotation.set(0,e>0?0:Math.PI,.5);g.add(dh);const dh2=longKit().dragon(.22);dh2.position.set(e*(L2/2+.25),3.5,-.35);dh2.rotation.set(0,e>0?0:Math.PI,.5);g.add(dh2);});
    const shc=['#a8302a','#efe4c8','#1f4f86','#c9a24a'];for(let i=0;i<10;i++){const t=(i/9-.5)*L2*.8;[-1,1].forEach(s=>{const sh=add(g,new THREE.CylinderGeometry(.34,.34,.05,20),std({color:L(shc[(i+(s>0?1:0))%4]),roughness:.7}),t,1.7,s*(W/2*.95+.06));sh.rotation.x=Math.PI/2;
      add(g,new THREE.SphereGeometry(.08,10,8),std({color:L('#8d8f94'),metalness:.8,roughness:.4}),t,1.7,s*(W/2*.95+.1));});}
    add(g,new THREE.CylinderGeometry(.12,.14,.6,8),stone,1.8,2.9+.3,0);return g;};
  // rune stone: a tall grey standing stone carved with a serpent band of runes that glows faint blue
  K.runeStone=(gg,x,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,0,z||0);g.rotation.y=ry||0;(gg||new THREE.Group()).add(g);
    const rt=cvs(256,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();for(let i=0;i<=60;i++){const t=i/60,yy=40+t*430,xx=w/2+Math.sin(t*9)*70;i?x.lineTo(xx,yy):x.moveTo(xx,yy);}x.stroke();
      x.lineWidth=4;for(let i=0;i<14;i++){const t=i/14,yy=55+t*400,xx=w/2+Math.sin(t*9)*70;x.beginPath();x.moveTo(xx-14,yy-10);x.lineTo(xx+6,yy+12);x.moveTo(xx+8,yy-12);x.lineTo(xx-4,yy+8);x.stroke();}x.beginPath();x.arc(w/2,40,20,0,7);x.stroke();});
    const sg=new THREE.BoxGeometry(1.2,3,.55,6,12,3),p=sg.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i),t=(yy+1.5)/3;p.setX(i,p.getX(i)*(1-.25*t*t)+nz(i*.1,yy,3)*.06);p.setZ(i,p.getZ(i)*(1-.2*t)+nz(yy,i*.1,4)*.04);}sg.computeVertexNormals();
    add(g,sg,std({color:L('#8a8d90'),roughness:.95,emissive:L('#3fd0ff'),emissiveMap:rt,emissiveIntensity:1.4}),0,.6+1.5,0);for(let i=0;i<6;i++){const r=add(g,new THREE.DodecahedronGeometry(rr(.15,.3),0),stone,rr(-1,1),.7,rr(-.8,.8));r.scale.y=.5;}return g;};
  // ice lanterns: an iron lantern on a post with a cold blue flame
  K.iceLantern=(gg,x,z)=>{const g=new THREE.Group();g.position.set(x||0,0,z||0);(gg||new THREE.Group()).add(g);const ir=std({color:L('#2a2c30'),metalness:.7,roughness:.5});
    add(g,new THREE.CylinderGeometry(.06,.08,1.6,8),ir,0,.6+.8,0);add(g,new THREE.BoxGeometry(.32,.06,.32),ir,0,.6+1.62,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(g,new THREE.BoxGeometry(.03,.4,.03),ir,a*.14,.6+1.85,b*.14));
    add(g,new THREE.BoxGeometry(.26,.36,.26),std({color:L('#bfefff'),emissive:L('#4fd4ff'),emissiveIntensity:1.4,transparent:true,opacity:.6}),0,.6+1.85,0);add(g,new THREE.ConeGeometry(.22,.2,4),ir,0,.6+2.15,0).rotation.y=Math.PI/4;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:L('#6fe0ff'),transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.position.y=.6+1.85;sp.scale.setScalar(1.6);g.add(sp);return g;};
  // Kraken beak trophy: the hooked black beak of a kraken, ridged and chipped, mounted on a dark plinth with severed tentacle tips curling round it
  K.beakTrophy=(gg,x,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,0,z||0);g.rotation.y=ry||0;(gg||new THREE.Group()).add(g);const BK=beastKit(),bm=std({color:L('#141210'),roughness:.32,metalness:.15}),gm=std({color:L('#3a2a1e'),roughness:.4});
    add(g,new THREE.CylinderGeometry(1,1.15,.5,10),stone,0,.6+.25,0);add(g,new THREE.CylinderGeometry(.85,.95,.4,10),std({color:L('#3a2616'),roughness:.8}),0,.6+.7,0);
    // three Kraken arms (real Kraken Queen skin and suckers) rising out of the plinth and curling over, one clutching a rusted anchor
    const arm=(ang,h,curl,r0,spin)=>{const pts=[];for(let k=0;k<=40;k++){const t=k/40,a=ang+t*spin,rad=.35+t*.5*(1-t)+Math.max(0,t-.6)*.9,y=t*h-(t>.7?(t-.7)*(t-.7)*curl*3:0);pts.push(new THREE.Vector3(Math.cos(a)*rad,.6+1.0+y,Math.sin(a)*rad));}
      const L=BK.limb(pts,r0,.03,BK.m.queen,{seg:90,radial:16,uvLen:3,bulge:.08});g.add(L);g.add(BK.cups(L,.1,.95,26));return pts;};
    arm(0,3.2,3.2,.32,2.6);arm(2.2,2.3,2.6,.24,-2.1);const p3=arm(4.2,1.8,2,.2,1.8);
    const an=new THREE.Group(),rust=std({color:L('#5a3a26'),roughness:.8,metalness:.5});an.position.copy(p3[30]);an.rotation.z=.5;g.add(an);add(an,new THREE.CylinderGeometry(.05,.05,.9,8),rust,0,-.3,0);const ac=add(an,new THREE.TorusGeometry(.3,.05,8,20,Math.PI),rust,0,-.72,0);ac.rotation.z=Math.PI;add(an,new THREE.TorusGeometry(.1,.03,6,14),rust,0,.18,0);
    return g;};
  // golden Kraken Queen statue: the real Kraken Queen model cast in gold on a stepped plinth
  K.goldQueen=(gg,x,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,0,z||0);g.rotation.y=ry||0;(gg||new THREE.Group()).add(g);add(g,new THREE.CylinderGeometry(2,2.3,.5,12),stone,0,.6+.25,0);add(g,new THREE.CylinderGeometry(1.6,1.8,.5,12),stone,0,.6+.75,0);
    const q=beastKit().queen();const gold=std({color:L('#ffcf55'),metalness:1,roughness:.28,emissive:L('#5a3800'),emissiveIntensity:.35});q.traverse(m=>{if(m.isMesh){m.material=gold;m.castShadow=true;}});
    const b=new THREE.Box3().setFromObject(q),s=4/Math.max(b.max.y-b.min.y,b.max.x-b.min.x);q.scale.setScalar(s);q.position.y=.6+1-b.min.y*s;g.add(q);return g;};
  window.__PK=K;return K;}
