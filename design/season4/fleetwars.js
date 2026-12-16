// Season 4 design: Fleet Wars. Two fleets fight over a sea fort; the fleet holding the fort's ring and sinking the
// most enemy ships wins the week. Builds on the game's fleets (tag, colour, emblem) and port battles.
// Design stage only: not used by the game yet.
function fleetKit(){if(window.__FK)return window.__FK;const K={};
  // the war fort: a fortified island with four cannon towers, walls, a keep flying the holding fleet's flag
  // the war fort (Gary 16 Dec: bigger, it's a team effort): an island fortress with an outer curtain wall and eight
  // cannon towers, two sea gates, an inner citadel with its own four towers and a great keep flying the holding fleet's flag,
  // barracks, a lighthouse, gun batteries on every side
  K.fort=(holder)=>{const I=islandKit(),RED=holder,it=[],R=13,ri=6;
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2+Math.PI/8;it.push(['tower',Math.cos(a)*R,Math.sin(a)*R]);}
    for(let k=0;k<8;k++){const a0=k/8*Math.PI*2+Math.PI/8,a1=(k+1)/8*Math.PI*2+Math.PI/8,x0=Math.cos(a0)*R,z0=Math.sin(a0)*R,x1=Math.cos(a1)*R,z1=Math.sin(a1)*R,dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l;
      if(k===1||k===5){const mx=(x0+x1)/2,mz=(z0+z1)/2;it.push(['wall',x0+ux*1.6,z0+uz*1.6,0,{x1:mx-ux*2,z1:mz-uz*2}],['wall',mx+ux*2,mz+uz*2,0,{x1:x1-ux*1.6,z1:z1-uz*1.6}],['tower',mx-ux*2.6,mz-uz*2.6],['tower',mx+ux*2.6,mz+uz*2.6]);}
      else it.push(['wall',x0+ux*1.6,z0+uz*1.6,0,{x1:x1-ux*1.6,z1:z1-uz*1.6}]);}
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>it.push(['tower',a*ri,b*ri]));
    [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c,d],k)=>{const x0=a*ri,z0=b*ri,x1=c*ri,z1=d*ri,ux=Math.sign(x1-x0),uz=Math.sign(z1-z0);it.push(['wall',x0+ux*1.6,z0+uz*1.6,0,{x1:x1-ux*1.6,z1:z1-uz*1.6}]);});
    it.push(['keep',0,0,0,{roof:'slate'}],['flag',0,0,0,Object.assign({y0:8.2,h:6},RED)],['house',-9.5,-1,Math.PI/2,{roof:'slate',w:4.4,d:2.6}],['house',9.5,1,-Math.PI/2,{roof:'slate',w:4.4,d:2.6}],['house',-1,9.5,0,{roof:'slate',w:4,d:2.4}],
      ['path',0,-6,0,{x1:0,z1:-13}],['path',0,6,0,{x1:0,z1:13}],['lighthouse',19,-8]);
    for(let k=0;k<12;k++){const a=k/12*Math.PI*2;it.push(['cannon',Math.cos(a)*16.2,Math.sin(a)*16.2,-a+Math.PI/2]);}
    const g=I.build(17,it,1.0);return g;};
  // the ring round the fort: glowing in the colour of the fleet that holds it, with a brighter arc showing capture progress
  K.ring=(col,prog)=>{const g=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:L(col),transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const r=new THREE.Mesh(new THREE.RingGeometry(43,44.4,128),m);r.rotation.x=-Math.PI/2;r.position.y=.15;g.add(r);
    const p=new THREE.Mesh(new THREE.RingGeometry(44.6,45.8,128,1,0,Math.PI*2*(prog||.6)),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));p.rotation.x=-Math.PI/2;p.position.y=.16;g.add(p);
    for(let i=0;i<36;i++){const a=i/36*Math.PI*2,b=new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,1.6,8),new THREE.MeshStandardMaterial({color:L('#2a2420'),roughness:.8}));b.position.set(Math.cos(a)*43.7,.3,Math.sin(a)*43.7);g.add(b);
      const lt=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:L(col),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));lt.position.set(Math.cos(a)*43.7,1.4,Math.sin(a)*43.7);lt.scale.setScalar(2.2);g.add(lt);}return g;};
  // a fleet ship: any ship type, sails and flags in the fleet's colours, fleet emblem on the flag
  K.ship=(kind,F)=>{const g=makeShip(lookFor(kind,{sail:F.sail,stripe:F.stripe||F.col,flag:F.col,emblem:F.em,ecol:'#ece8dc',fflag:F.col,fem:F.em,fecol:'#ece8dc',guns:true}));return g;};
  // name tag over a ship: [TAG] Name in the fleet's colour
  K.tag=(text,col)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='bold 54px sans-serif';const w=x.measureText(text).width+40;
    x.fillStyle='rgba(8,20,28,.72)';x.beginPath();x.roundRect?x.roundRect((512-w)/2,22,w,84,20):x.rect((512-w)/2,22,w,84);x.fill();x.fillStyle=col;x.fillRect((512-w)/2,22,12,84);x.fillStyle='#f2ead8';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256+6,66);
    const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false}));s.renderOrder=12;s.scale.set(6.4,1.6,1);return s;};
  // cannon fire: a muzzle flash and a drifting puff of smoke
  K.smoke=(g,x,y,z,s,flash)=>{for(let i=0;i<5;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:L(i?'#d8d4cc':'#efe9df'),transparent:true,opacity:.75-i*.1,depthWrite:false}));sp.position.set(x+i*.5*s,y+i*.25*s,z+(i%2?.3:-.3)*s);sp.scale.setScalar((1.6+i*.6)*s);g.add(sp);}
    if(flash){const f=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:L('#ffb24a'),transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));f.position.set(x,y,z);f.scale.setScalar(2.4*s);g.add(f);}};
  // a cannonball in flight with a short trail
  K.ball=(g,a,b,t)=>{const p=a.clone().lerp(b,t);p.y+=Math.sin(t*Math.PI)*3;const m=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),new THREE.MeshStandardMaterial({color:L('#1a1a1a'),metalness:.7,roughness:.4}));m.position.copy(p);g.add(m);
    for(let i=1;i<6;i++){const q=a.clone().lerp(b,t-i*.025);q.y+=Math.sin((t-i*.025)*Math.PI)*3;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:L('#e8e2d6'),transparent:true,opacity:.5-i*.08,depthWrite:false}));s.position.copy(q);s.scale.setScalar(.6+i*.15);g.add(s);}};
  // a sinking enemy: tilted, low in the water, smoking
  K.sinking=(g,ship)=>{ship.rotation.z=.35;ship.position.y-=.9;K.smoke(g,ship.position.x,ship.position.y+2.5,ship.position.z,1.4,false);};
  window.__FK=K;return K;}
