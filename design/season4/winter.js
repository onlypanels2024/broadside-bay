// Season 4 design: the winter look. Colder sea, snowy islands (the game's own Christmas snow, without the Christmas
// dressing), snowfall, drifting ice floes and icebergs, and the northern lights at night. Design stage only.
function winterKit(){if(window.__WK)return window.__WK;const K={on:false,objs:[]};const v3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const r=(a,b)=>a+Math.random()*(b-a);
  K.sea={uDeep:L('#0c2c42'),uMid:L('#1b5872'),uShallow:L('#62a6b0'),uSand:L('#d3e6e6')};
  K.iceM=std({color:L('#eaf6fb'),roughness:.32,metalness:.02,emissive:L('#5aa8c8'),emissiveIntensity:.12});
  K.iceDk=std({color:L('#a8d4e4'),roughness:.25,emissive:L('#2a7ea8'),emissiveIntensity:.15});
  K.snowM=std({color:L('#ffffff'),roughness:.9});
  K.underM=new THREE.MeshBasicMaterial({color:L('#7fd6e6'),transparent:true,opacity:.35,depthWrite:false});
  // a flat ice floe: an irregular slab with a snowy top and a pale glow under the water
  K.sideM=std({color:L('#6cc4d8'),roughness:.15,transparent:true,opacity:.85,emissive:L('#1f7fa0'),emissiveIntensity:.25});
  K.floe=(rad)=>{const g=new THREE.Group(),n=14+Math.floor(Math.random()*8),pts=[];for(let i=0;i<n;i++){const a=i/n*TAU+r(-.12,.12),rr=rad*r(.7,1.05)*(i%3===0?r(.75,.9):1);pts.push(new THREE.Vector2(Math.cos(a)*rr,Math.sin(a)*rr));}
    const sh=new THREE.Shape(pts),geo=new THREE.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelThickness:.05,bevelSize:.08,bevelSegments:1});geo.rotateX(-Math.PI/2);
    const ice=new THREE.Mesh(geo,[K.iceM,K.sideM]);ice.position.y=-.14;ice.castShadow=true;ice.receiveShadow=true;g.add(ice);
    for(let i=0;i<5;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(r(.3,.8)*rad*.35,10,6),K.snowM);d.scale.y=.18;const a=r(0,TAU),dd=r(0,rad*.5);d.position.set(Math.cos(a)*dd,.12,Math.sin(a)*dd);g.add(d);}
    const ck=new THREE.Mesh(new THREE.PlaneGeometry(rad*1.4,.06),std({color:L('#2a6a88'),roughness:.4}));ck.rotation.set(-Math.PI/2,0,r(0,3));ck.position.y=.105;g.add(ck);
    const top=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=>p.clone().multiplyScalar(.78))),1),K.snowM);top.rotation.x=-Math.PI/2;top.position.y=.1;g.add(top);
    const glow=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=>p.clone().multiplyScalar(1.25))),1),K.underM);glow.rotation.x=-Math.PI/2;glow.position.y=-.05;g.add(glow);
    // a few broken chunks round the edge
    for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry(r(.25,.6),0),K.iceDk);const a=r(0,TAU);c.position.set(Math.cos(a)*rad*1.2,0,Math.sin(a)*rad*1.2);c.scale.y=.5;c.rotation.set(r(0,3),r(0,3),0);g.add(c);}
    return g;};
  // an iceberg: jagged, layered, blue in the cracks
  K.berg=(h)=>{const g=new THREE.Group(),geo=new THREE.IcosahedronGeometry(1,3),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.32*Math.sin(x*4.1+z*2.3)+.22*Math.sin(y*5.7)+.12*Math.sin(x*11+y*9)+.06*Math.round(Math.sin(y*14)*2)/2+r(-.05,.05);p.setXYZ(i,x*k,Math.max(-.3,y)*k*1.5,z*k);}
    geo.computeVertexNormals();const m=new THREE.Mesh(geo,std({color:L('#f2fafd'),roughness:.4,flatShading:true,emissive:L('#4aa0c8'),emissiveIntensity:.14}));m.scale.set(h*.9,h,h*.75);m.castShadow=true;g.add(m);
    const cr=new THREE.Mesh(geo,K.iceDk);cr.scale.set(h*.88,h*.98,h*.73);cr.position.y=-.05;g.add(cr);
    const glow=new THREE.Mesh(new THREE.CircleGeometry(h*1.4,24),K.underM);glow.rotation.x=-Math.PI/2;glow.position.y=-.05;g.add(glow);
    for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry(h*r(.06,.14),1),K.iceDk);const a=r(0,TAU),d=h*r(1.0,1.5);c.position.set(Math.cos(a)*d,0,Math.sin(a)*d);c.scale.y=.6;c.rotation.set(r(0,3),r(0,3),0);g.add(c);}
    return g;};
  // the northern lights: tall rippling curtains, green at the hem fading to purple above, slowly moving
  K.auroraM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 vU;uniform float t;void main(){vU=uv;vec3 p=position;p.z+=sin(p.x*.02+t*.3)*18.+sin(p.x*.05-t*.5)*6.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'varying vec2 vU;uniform float t;float h(float n){return fract(sin(n)*43758.5453);}float ns(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}'+
      'void main(){float x=vU.x*60.;float rays=.55+.45*ns(x*3.+t*.6)*ns(x*.7-t*.2);float hem=smoothstep(0.,.08,vU.y)*(1.-smoothstep(.15,1.,vU.y));'+
      'float band=.6+.4*ns(x*.4+t*.15);vec3 g=vec3(.15,1.,.55),pu=vec3(.55,.25,.95),c=mix(g,pu,smoothstep(.25,.9,vU.y));float a=hem*rays*band*(1.-abs(vU.x-.5)*1.6);'+
      'gl_FragColor=vec4(c*a*1.6,a);}'});
  K.aurora=()=>{const g=new THREE.Group();[[0,0,1],[40,-30,.8],[-60,25,.7]].forEach(([x,z,s],i)=>{const geo=new THREE.PlaneGeometry(420,70*s,160,8);geo.translate(0,35*s,0);
      const m=new THREE.Mesh(geo,K.auroraM);m.position.set(x,45+i*8,z-260-i*40);m.rotation.x=-.25;m.frustumCulled=false;g.add(m);});return g;};
  // fully frozen islands: snow over the sand, frosted palms on the harbour islands, snowy pines on all the others
  K.pineM=std({color:L('#1d4433'),roughness:.85,flatShading:true});K.pineSnow=std({color:L('#f4f9fc'),roughness:.8,flatShading:true});
  K.freeze=()=>{M.sand.map=null;M.sand.color=L('#eef4f8');M.sand.needsUpdate=true;M.frond.color=L('#e4eee9');M.bark.color=L('#5a4a3e');
    const palm0=makePalm,build0=buildIsland;let port=false;
    buildIsland=function(I){port=!!I.port;return build0(I);};
    makePalm=function(parent,x,y0,z,h,lean,rot){if(port)return palm0(parent,x,y0,z,h,lean,rot);
      const p=new THREE.Group();p.position.set(x,y0,z);p.rotation.y=rot;parent.add(p);const H=h*1.15,geos=[];
      const tr=new THREE.CylinderGeometry(.14,.22,H*.35,7);tr.translate(0,H*.17,0);geos.push(tr);p.add(new THREE.Mesh(tr,M.bark));
      for(let k=0;k<4;k++){const t=k/4,rr=(1.6-t*1.15)*(h/4.2),hh=H*.36,y=H*.25+t*H*.6;
        const c=new THREE.ConeGeometry(rr,hh,8);c.translate(0,y+hh/2,0);geos.push(c);p.add(new THREE.Mesh(c,K.pineM));
        const sn=new THREE.ConeGeometry(rr*.92,hh*.55,8);sn.translate(0,y+hh*.72,0);geos.push(sn);p.add(new THREE.Mesh(sn,K.pineSnow));}
      return geos;};};
  // switch the whole look on around a point (x, z)
  K.apply=(cx,cz,night)=>{
    for(const k in K.sea){waterMat.uniforms[k].value.copy(K.sea[k]);if(typeof WATER0!=='undefined')WATER0[k].copy(K.sea[k]);}
    if(typeof xmasIslands==='function'){xmasIslands(true);K.freeze();for(const I of islands)if(I.g){dropIsland(I);buildIsland(I);}}
    const add=o=>{scene.add(o);K.objs.push(o);return o;};
    // ice floes scattered across the sea, kept clear of the ship lane in the middle
    for(let i=0;i<70;i++){const a=r(0,TAU),d=r(14,140),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;let ok=true;islands.forEach(I=>{if(Math.hypot(I.x-x,I.z-z)<I.r*1.8+4)ok=false;});if(!ok)continue;
      const f=K.floe(r(1.2,4.2));f.position.set(x,0,z);f.rotation.y=r(0,TAU);add(f);}
    [[60,-70,9],[-90,-40,13],[30,110,7],[-40,-150,16]].forEach(([x,z,h])=>{const b=K.berg(h);b.position.set(cx+x,0,cz+z);b.rotation.y=r(0,TAU);add(b);});
    // gentle snowfall around the camera
    const N=1400,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=r(-40,40);pos[i*3+1]=r(0,24);pos[i*3+2]=r(-40,40);}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    K.snow=add(new THREE.Points(sg,new THREE.PointsMaterial({map:softTex,color:0xffffff,size:.55,transparent:true,opacity:.95,depthWrite:false})));K.snow.frustumCulled=false;
    if(night){K.sky=add(K.aurora());}
    K.on=true;};
  // keep the snow and the lights moving with the camera
  K.tick=(dt,cam)=>{if(!K.on)return;K.auroraM.uniforms.t.value+=dt;if(K.snow){K.snow.position.set(cam.position.x,0,cam.position.z);const p=K.snow.geometry.attributes.position.array;
      for(let i=0;i<p.length;i+=3){p[i+1]-=dt*(1.0+(i%7)*.15);if(p[i+1]<0)p[i+1]+=24;}K.snow.geometry.attributes.position.needsUpdate=true;}
    if(K.sky)K.sky.position.set(cam.position.x,0,cam.position.z);};
  window.__WK=K;return K;}
