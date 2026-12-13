/* NEXT UNIVERSE – 3D skill effects (used by kits.js while the 3D battle view is on).
   Building blocks: roulette circle, portals, weapon models, motion trails, slash arcs, impacts, explosions,
   lightning, tracers and a cinematic camera. Skills call these and deal damage at the moments they resolve.
   No battle rules live here. */
import * as THREE from 'three';

export function makeVFX(ctx){
const {S,camera,VIEWS,X3,Z3,glowM,heroMat,outline,softT,HIGH}=ctx;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const PUR=0xa64dff,PUR2=0xd59bff,GOLD=0xffc94d,GOLD2=0xfff0b8,WHITE=0xffffff;
const ease={out:k=>1-(1-k)*(1-k),in:k=>k*k,back:k=>{const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)},inOut:k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2};
const lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp;

/* ---------- clock: effects run on battle time (battle speed and slow motion), with a real-time safety net ---------- */
let T=0;const live=[];
function add(fn){live.push(fn)}/* fn(dt,T) → false when finished */
function update(dt){T+=dt;for(let i=live.length-1;i>=0;i--){let keep=false;try{keep=live[i](dt,T)}catch(e){console.error(e)}if(keep===false)live.splice(i,1)}}
function wait(s){const end=T+s;return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};add(()=>{if(T>=end){fin();return false}});
  setTimeout(fin,(s*1000+400)/Math.max(.2,ctx.speed()))})}
function tween(dur,fn,e=k=>k){const t0=T;return new Promise(res=>{let done=false;add(()=>{const k=clamp((T-t0)/dur,0,1);fn(e(k),k);if(k>=1){if(!done){done=true;res()}return false}});
  setTimeout(()=>{if(!done){done=true;fn(1,1);res()}},(dur*1000+600)/Math.max(.2,ctx.speed()))})}
function kill(o){if(!o)return;o.parent&&o.parent.remove(o);o.traverse&&o.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material&&c.material.dispose)c.material.dispose()})}

/* ---------- textures ---------- */
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const TX={};
TX.roulette=ctex(512,512,(g,w)=>{const c=w/2;g.translate(c,c);g.lineCap='round';
  const R=(r,col,lw,a0=0,a1=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.arc(0,0,r,a0,a1);g.stroke()};
  R(244,'#ffd66b',6);R(232,'#b46bff',3);R(150,'#ffd66b',4);R(98,'#c98cff',3);R(60,'#ffe9a8',5);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.save();g.rotate(a);g.fillStyle=i%2?'rgba(170,80,255,.55)':'rgba(255,200,80,.45)';g.beginPath();g.arc(0,0,226,-.22,.22);g.arc(0,0,158,.22,-.22,true);g.closePath();g.fill();
    g.strokeStyle='#fff3c8';g.lineWidth=3;g.beginPath();g.moveTo(166,0);g.lineTo(220,0);g.stroke();
    /* dice pips */g.fillStyle='#fff6d8';const n=i%6+1;for(let k=0;k<n;k++){g.beginPath();g.arc(192+((k%3)-1)*11,(Math.floor(k/3)-.5)*12,3.5,0,7);g.fill()}g.restore()}
  for(let i=0;i<72;i++){const a=i/72*Math.PI*2,l=i%6?8:18;g.strokeStyle='#ffe39a';g.lineWidth=2;g.beginPath();g.moveTo(Math.cos(a)*(232-l),Math.sin(a)*(232-l));g.lineTo(Math.cos(a)*232,Math.sin(a)*232);g.stroke()}
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2;g.strokeStyle='#e7b8ff';g.lineWidth=4;g.beginPath();g.moveTo(Math.cos(a)*60,Math.sin(a)*60);g.lineTo(Math.cos(a+2.09)*150,Math.sin(a+2.09)*150);g.stroke()}});
TX.swirl=ctex(256,256,(g,w)=>{const c=w/2;const r=g.createRadialGradient(c,c,0,c,c,c);r.addColorStop(0,'#fff');r.addColorStop(.18,'#ffe7a3');r.addColorStop(.45,'#9b45ff');r.addColorStop(.85,'#3a1270');r.addColorStop(1,'rgba(30,8,60,0)');
  g.fillStyle=r;g.beginPath();g.arc(c,c,c,0,7);g.fill();g.translate(c,c);for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.strokeStyle='rgba(255,236,170,.75)';g.lineWidth=5;g.beginPath();for(let k=0;k<40;k++){const a=k*.12,rr=12+k*2.6;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.stroke()}});
TX.star=ctex(128,128,(g,w)=>{const c=w/2;const r=g.createRadialGradient(c,c,0,c,c,c);r.addColorStop(0,'#fff');r.addColorStop(.2,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w);
  g.fillStyle='#fff';for(const [a,l] of [[0,62],[Math.PI/2,62],[Math.PI/4,30],[-Math.PI/4,30]]){g.save();g.translate(c,c);g.rotate(a);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-3,l,0);g.quadraticCurveTo(0,3,-l,0);g.fill();g.restore()}});
TX.ring=ctex(256,256,(g,w)=>{const c=w/2;const r=g.createRadialGradient(c,c,c*.55,c,c,c);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.6,'rgba(255,255,255,.9)');r.addColorStop(.75,'#fff');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});

const add_=(o,parent=S)=>{parent.add(o);return o};
function sprite(tex,col,s,k=1){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:new THREE.Color(col).multiplyScalar(k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(s);return sp}
const addMat=(col,k=1,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,...o});

/* ---------- where things are ---------- */
function vw(u){return VIEWS.get(u)}
function feet(u){const v=vw(u);if(v)return v.root.position.clone();return V(X3(u.x+(u.ox||0)),0,Z3(u.y+(u.oy||0)*.3))}
function chest(u){const v=vw(u),p=feet(u);if(!v)return p.add(V(0,1,0));return p.add(V(0,(v.fly||0)+(v.hero?1.25:v.h*.55),0))}
function hand(u){const v=vw(u);if(v&&v.bones&&v.bones.RightHand){v.root.updateMatrixWorld(true);return v.bones.RightHand.getWorldPosition(V())}return chest(u).add(V(.35,.15,0))}

/* ---------- weapon models (built from shapes; replace with real models later) ---------- */
const MET=()=>heroMat({color:0x4b4660},0xd9c2ff,.5),GLD=()=>heroMat({color:0xe0b04a},0xfff2c0,.5),DRK=()=>heroMat({color:0x231d33},0xa66bff,.4);
function part(geo,mat,p,r,s,g){const m=new THREE.Mesh(geo,mat);if(p)m.position.set(...p);if(r)m.rotation.set(...r);if(s)m.scale.set(...s);g.add(m);if(mat.isMeshToonMaterial)outline(m,1.3,0x150c25);return m}
function bladeGeo(len,w,th=.04,tip=.22){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2*.85,len-tip);s.lineTo(0,len);s.lineTo(-w/2*.85,len-tip);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.012,bevelSize:.02,bevelSegments:1});g.translate(0,0,-th/2);return g}
const WEAP={
  sword(){const g=new THREE.Group();const L=1.15;
    part(bladeGeo(L,.16),MET(),[0,.22,0],null,null,g);
    part(new THREE.BoxGeometry(.03,L*.82,.05),glowM(PUR,2.6),[0,.22+L*.42,0],null,null,g);/* runic core line */
    part(new THREE.BoxGeometry(.46,.07,.1),GLD(),[0,.2,0],null,null,g);part(new THREE.OctahedronGeometry(.07),glowM(PUR,2.4),[0,.2,.06],null,null,g);
    part(new THREE.CylinderGeometry(.035,.04,.26,10),DRK(),[0,.04,0],null,null,g);part(new THREE.SphereGeometry(.055,12,8),GLD(),[0,-.1,0],null,null,g);
    g.userData={tip:V(0,.22+L,0),base:V(0,.3,0),len:L+.3};return g},
  pistol(){const g=new THREE.Group();
    part(new THREE.BoxGeometry(.5,.13,.1),MET(),[.1,.12,0],null,null,g);part(new THREE.CylinderGeometry(.04,.04,.36,12),DRK(),[.42,.12,0],[0,0,Math.PI/2],null,g);
    part(new THREE.BoxGeometry(.14,.3,.09),DRK(),[-.08,-.06,0],[0,0,-.3],null,g);part(new THREE.BoxGeometry(.44,.025,.11),glowM(GOLD,2.4),[.12,.19,0],null,null,g);
    part(new THREE.TorusGeometry(.06,.015,6,16),GLD(),[.02,0,0],[0,0,0],null,g);part(new THREE.CylinderGeometry(.05,.05,.04,12),glowM(PUR,3),[.6,.12,0],[0,0,Math.PI/2],null,g);
    g.userData={tip:V(.62,.12,0),base:V(-.1,.12,0),len:.7,muzzle:V(.62,.12,0)};return g},
  axe(){const g=new THREE.Group();
    part(new THREE.CylinderGeometry(.035,.04,1.0,10),DRK(),[0,.1,0],null,null,g);
    const s=new THREE.Shape();s.moveTo(0,-.18);s.quadraticCurveTo(.42,-.28,.46,.02);s.quadraticCurveTo(.42,.32,0,.2);s.closePath();
    const bg=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.012,bevelSize:.02,bevelSegments:1});bg.translate(0,0,-.025);
    part(bg,MET(),[.03,.48,0],null,null,g);part(bg,MET(),[-.03,.48,0],[0,Math.PI,0],[.6,.7,1],g);
    part(new THREE.TorusGeometry(.42,.025,6,24,1.2),glowM(GOLD,2.6),[.03,.5,0],[0,0,-.6],null,g);part(new THREE.SphereGeometry(.06,10,8),glowM(0xff8a3a,2.8),[0,.48,.04],null,null,g);
    g.userData={tip:V(.48,.5,0),base:V(0,.5,0),len:1.1};return g},
  hammer(){const g=new THREE.Group();
    part(new THREE.CylinderGeometry(.045,.05,1.05,10),DRK(),[0,.1,0],null,null,g);
    part(new THREE.CylinderGeometry(.2,.2,.62,8),MET(),[0,.7,0],[0,0,Math.PI/2],null,g);
    for(const s of [-1,1])part(new THREE.CylinderGeometry(.23,.23,.06,8),GLD(),[s*.31,.7,0],[0,0,Math.PI/2],null,g);
    part(new THREE.TorusGeometry(.205,.02,6,24),glowM(PUR,2.8),[0,.7,0],[0,Math.PI/2,0],null,g);part(new THREE.SphereGeometry(.07,10,8),GLD(),[0,-.42,0],null,null,g);
    g.userData={tip:V(.34,.7,0),base:V(-.34,.7,0),len:1.2};return g},
  spear(){const g=new THREE.Group();
    part(new THREE.CylinderGeometry(.03,.03,1.5,8),DRK(),[0,.25,0],null,null,g);
    part(new THREE.ConeGeometry(.09,.42,6),MET(),[0,1.2,0],null,null,g);part(new THREE.OctahedronGeometry(.08),glowM(GOLD2,2.8),[0,.98,0],null,[1,1.5,1],g);
    for(const s of [-1,1])part(new THREE.BoxGeometry(.03,.26,.03),GLD(),[s*.09,1.0,0],[0,0,s*.6],null,g);
    part(new THREE.CylinderGeometry(.035,.035,1.1,6),glowM(0xb98cff,2.2,{transparent:true,opacity:.5}),[0,.3,0],null,[1.4,1,1.4],g);
    g.userData={tip:V(0,1.42,0),base:V(0,-.4,0),len:1.8};return g}};
function weapon(kind,scale=1){const g=WEAP[kind]();g.scale.setScalar(scale);const glow=sprite(softT,PUR,1.2*scale,.3);glow.position.y=.5;g.add(glow);g.userData.glow=glow;return g}
function wpt(g,key){g.updateMatrixWorld(true);return g.localToWorld(g.userData[key].clone())}

/* ---------- motion trail: a ribbon between two points of a weapon ---------- */
function trail(g,col=GOLD,len=16,width=1){const N=len,pos=new Float32Array(N*2*3),colA=new Float32Array(N*2*3),idx=[];
  for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(colA,3));geo.setIndex(idx);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.frustumCulled=false;S.add(m);
  const hist=[],c0=new THREE.Color(col).multiplyScalar(1.1),c1=new THREE.Color(GOLD2).multiplyScalar(1.05);let off=false,fade=1;
  const tr={stop(){off=true}};
  add((dt)=>{if(!off&&g.parent){const a=wpt(g,'base'),b=wpt(g,'tip');if(width!==1){const mid=a.clone().add(b).multiplyScalar(.5);a.lerp(mid,1-width);b.lerp(mid,1-width)}hist.unshift([a,b])}
    else{fade-=dt*4;hist.pop()}
    while(hist.length>N)hist.pop();
    for(let i=0;i<N;i++){const h=hist[Math.min(i,hist.length-1)];if(!h)break;const k=(1-i/(N-1))*Math.max(0,fade);
      pos.set([h[0].x,h[0].y,h[0].z],i*6);pos.set([h[1].x,h[1].y,h[1].z],i*6+3);
      const ca=c0.clone().multiplyScalar(k*.35),cb=c0.clone().lerp(c1,k).multiplyScalar(k);colA.set([ca.r,ca.g,ca.b],i*6);colA.set([cb.r,cb.g,cb.b],i*6+3)}
    geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
    if(off&&(fade<=0||!hist.length)){kill(m);return false}});
  return tr}

/* ---------- particles ---------- */
function sparks(p,col,n=16,speed=4,life=.55,size=.16,grav=-6){if(!HIGH)n=Math.ceil(n*.6);
  for(let i=0;i<n;i++){const s=sprite(i%3?softT:TX.star,i%2?col:GOLD2,size*(.6+Math.random()*.8),1.3);s.position.copy(p);S.add(s);
    const d=V(Math.random()-.5,Math.random()*.9-.2,Math.random()-.5).normalize().multiplyScalar(speed*(.4+Math.random()*.8));let t=0;
    add(dt=>{t+=dt;d.y+=grav*dt;d.multiplyScalar(1-dt*2.5);s.position.addScaledVector(d,dt);const k=1-t/life;s.material.opacity=Math.max(0,k);s.scale.multiplyScalar(1-dt*.8);if(k<=0){kill(s);return false}})}}
function flashAt(p,col,size=1.6,life=.28,tex=softT,k=1.1){const s=sprite(tex,col,size*.4,k);s.position.copy(p);S.add(s);let t=0;s.material.rotation=Math.random()*3;
  add(dt=>{t+=dt;const k=t/life;s.scale.setScalar(size*(.4+.6*ease.out(Math.min(1,k*2))));s.material.opacity=Math.max(0,1-k);if(k>=1){kill(s);return false}})}
function shock(p,col,r=1.6,life=.5,vertical=false,thick=.16,k=.9){const m=new THREE.Mesh(new THREE.RingGeometry(.9-thick,1,64),addMat(col,k,{map:TX.ring}));m.position.copy(p);
  if(vertical)m.lookAt(camera.position);else{m.rotation.x=-Math.PI/2;m.position.y=Math.max(.03,p.y)}S.add(m);let t=0;
  add(dt=>{t+=dt;const q=t/life;m.scale.setScalar(.1+r*ease.out(Math.min(1,q)));m.material.opacity=Math.max(0,1-q*q);if(q>=1){kill(m);return false}})}
function light(p,col,I=6,life=.35,dist=7){const l=new THREE.PointLight(col,I,dist,1.6);l.position.copy(p);S.add(l);let t=0;add(dt=>{t+=dt;l.intensity=I*Math.max(0,1-t/life);if(t>=life){S.remove(l);l.dispose();return false}})}
function impact(p,col=PUR,big=1){flashAt(p,WHITE,1.3*big,.2,TX.star,1);flashAt(p,col,1.5*big,.3,softT,.7);sparks(p,col,12*big,4.5*big,.5,.13);shock(p,col,1.1*big,.35,true,.1,.8);light(p,col,4*big,.3)}

/* slash arc: a glowing crescent across the target */
function slashArc(p,col=PUR,size=1.6,ang=-.5,life=.32){const g=new THREE.Group();g.position.copy(p);g.lookAt(camera.position);S.add(g);
  const geo=new THREE.RingGeometry(.78,1,48,1,.3,2.5),n=geo.attributes.position.count,ca=new Float32Array(n*3),c0=new THREE.Color(col),c1=new THREE.Color(GOLD2);
  for(let i=0;i<n;i++){const x=geo.attributes.position.getX(i),y=geo.attributes.position.getY(i),a=Math.atan2(y,x),k=clamp((a-.3)/2.5,0,1),r=Math.hypot(x,y),e=Math.sin(k*Math.PI);const c=c0.clone().lerp(c1,k).multiplyScalar(e*(r>.9?2.2:1.2));ca.set([c.r,c.g,c.b],i*3)}
  geo.setAttribute('color',new THREE.BufferAttribute(ca,3));const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  m.rotation.z=ang;g.add(m);let t=0;add(dt=>{t+=dt;const k=t/life;m.scale.setScalar(size*(.75+.35*ease.out(k)));m.rotation.z=ang+k*.5;m.material.opacity=Math.max(0,1-k*k);if(k>=1){kill(g);return false}})}

/* lightning: a jagged glowing tube from a to b */
function bolt(a,b,col=0xc9a0ff,w=.045,life=.3){const g=new THREE.Group();S.add(g);let t=0,next=0;
  const build=()=>{g.children.slice().forEach(c=>kill(c));const pts=[a.clone()],n=10;for(let i=1;i<n;i++){const k=i/n,p=a.clone().lerp(b,k);p.x+=(Math.random()-.5)*.5;p.z+=(Math.random()-.5)*.4;p.y+=(Math.random()-.5)*.2;pts.push(p)}pts.push(b.clone());
    const path=new THREE.CurvePath();for(let i=0;i<pts.length-1;i++)path.add(new THREE.LineCurve3(pts[i],pts[i+1]));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(path,40,w,5,false),glowM(WHITE,2.8,{transparent:true})));g.add(new THREE.Mesh(new THREE.TubeGeometry(path,40,w*2.6,5,false),addMat(col,1.2,{opacity:.5})));
    const j=3+Math.floor(Math.random()*4),q=pts[j].clone(),e=q.clone().add(V((Math.random()-.5)*1.2,-.6-Math.random()*.6,(Math.random()-.5)*.8));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(q,e),4,w*.6,4,false),glowM(col,2.4,{transparent:true})))};
  add(dt=>{t+=dt;if(t>=next){build();next=t+.07}const k=t/life;g.children.forEach(c=>{c.material.opacity=Math.max(0,1-k)});if(k>=1){kill(g);return false}})}
function tracer(a,b,col=GOLD,w=.03,life=.14){const d=b.clone().sub(a),L=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(w,w*.5,L,6,1,true),glowM(col,3,{transparent:true}));
  m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());S.add(m);let t=0;add(dt=>{t+=dt;const k=t/life;m.material.opacity=1-k;m.scale.x=m.scale.z=1-k*.7;if(k>=1){kill(m);return false}})}

/* large energy explosion: glow, rings and sparks that fade fast so the characters stay visible */
TX.pillar=ctex(64,256,(g,w,h)=>{const v=g.createLinearGradient(0,h,0,0);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.35,'rgba(255,255,255,.45)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,w,h);
  const x=g.createLinearGradient(0,0,w,0);x.addColorStop(0,'rgba(0,0,0,1)');x.addColorStop(.5,'rgba(0,0,0,0)');x.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=x;g.fillRect(0,0,w,h)});
function explosion(p,col=PUR,size=1){const s=size;
  const core=sprite(softT,GOLD2,.5,1.2);core.position.copy(p);S.add(core);const halo=sprite(TX.ring,col,.5,1.1);halo.position.copy(p);S.add(halo);
  let t=0;add(dt=>{t+=dt;const q=t/.45;core.scale.setScalar(s*(.6+1.8*ease.out(Math.min(1,q*2))));core.material.opacity=Math.max(0,1-q*1.6);
    halo.scale.setScalar(s*(.5+2.6*ease.out(Math.min(1,q))));halo.material.opacity=Math.max(0,.9-q*1.2);if(q>=1){kill(core);kill(halo);return false}});
  const ground=p.clone();ground.y=.04;shock(ground,GOLD,2.3*s,.55,false,.1,.85);shock(ground,col,1.7*s,.45,false,.22,.65);
  if(s>=1){const pil=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,4.5,32,1,true),addMat(col,.9,{map:TX.pillar,opacity:.8}));pil.position.copy(ground).add(V(0,2.25,0));S.add(pil);let tp=0;
    add(dt=>{tp+=dt;const q=tp/.6;pil.scale.set(s*(1-q*.6),.6+q*.6,s*(1-q*.6));pil.position.y=2.25*(.6+q*.6);pil.material.opacity=Math.max(0,.8*(1-q));if(q>=1){kill(pil);return false}})}
  flashAt(p,WHITE,2.4*s,.25,TX.star,1);sparks(p,GOLD,26*s,8*s,.8,.17,-5);sparks(p,col,18*s,6*s,.7,.15,-4);light(p,GOLD,10*s,.5,12);
  for(let i=0;i<(HIGH?8:4);i++){const d=new THREE.Mesh(new THREE.TetrahedronGeometry(.035+Math.random()*.035),glowM(i%2?GOLD:PUR,2,{transparent:true}));d.position.copy(p);S.add(d);
    const v=V(Math.random()-.5,Math.random()*.8+.3,Math.random()-.5).normalize().multiplyScalar(4+Math.random()*4);let td=0;
    add(dt=>{td+=dt;v.y-=12*dt;d.position.addScaledVector(v,dt);d.rotation.x+=dt*9;d.rotation.y+=dt*7;if(d.position.y<.05){d.position.y=.05;v.y*=-.35;v.x*=.6;v.z*=.6}d.material.opacity=Math.max(0,1-td/1.1);if(td>1.1){kill(d);return false}})}}

/* ---------- cinematic camera (battle3d.js asks for this each frame) ---------- */
let camOv=null;
function camShot(fn,dur){const t0=T;camOv={fn,t0,end:T+dur};return wait(dur)}
function camGet(){if(!camOv)return null;if(T>=camOv.end){camOv=null;return null}return camOv.fn((T-camOv.t0)/(camOv.end-camOv.t0))}

/* ---------- Kael pose ---------- */
function pose(u,clip,ts=1){const v=vw(u);if(v&&v.A&&v.A[clip])v.pend={clip,ts,t:performance.now()-200}}

/* ============ Randomizer Burst ============ */
const NAME={sword:'Phantom Blade',pistol:'Twin Fang',axe:'Ember Axe',hammer:'Meteor Hammer',spear:'Storm Spear'};
const ST=new Map();/* per-Kael skill state */
async function summon(u,kinds){const st={kinds,portals:[],weaps:[],tr:[]};ST.set(u,st);const f=feet(u);
  pose(u,'cast',1.15);
  /* roulette circle */
  const rou=new THREE.Mesh(new THREE.PlaneGeometry(1,1),addMat(WHITE,1.05,{map:TX.roulette}));rou.rotation.x=-Math.PI/2;rou.position.copy(f).add(V(0,.04,0));S.add(rou);st.rou=rou;
  const rouGlow=sprite(softT,PUR,2.2,.3);rouGlow.position.copy(f).add(V(0,.3,0));S.add(rouGlow);st.rouGlow=rouGlow;
  let spin=9;st.spin=v=>spin=v;let tr=0;
  add(dt=>{if(!rou.parent)return false;tr+=dt;rou.rotation.z+=spin*dt;spin=lerp(spin,1.2,1-Math.exp(-1.2*dt));const s=2.6*ease.back(Math.min(1,tr/.35));rou.scale.setScalar(s);
    rou.position.copy(feet(u)).add(V(0,.04,0));rouGlow.position.copy(feet(u)).add(V(0,.4,0));
    if(Math.random()<dt*30&&HIGH){const s2=sprite(softT,Math.random()<.5?GOLD:PUR,.12,1.6);const a=Math.random()*6.28,r=.4+Math.random()*1.1;s2.position.copy(feet(u)).add(V(Math.cos(a)*r,.05,Math.sin(a)*r));S.add(s2);let ts=0;add(d=>{ts+=d;s2.position.y+=d*(1.4+r);s2.material.opacity=1-ts/.8;if(ts>.8){kill(s2);return false}})}});
  flashAt(chest(u),GOLD,1.4,.35,softT,.8);shock(f.clone().add(V(0,.05,0)),GOLD,1.8,.45,false,.12,.7);light(chest(u),PUR,4,.6);
  await wait(.35);
  /* three portals in an arc behind Kael */
  const OFF=[V(-1.15,1.45,-.35),V(-.7,2.35,-.45),V(.1,2.8,-.4)];
  for(let i=0;i<3;i++){const P=new THREE.Group();P.position.copy(f).add(OFF[i]);S.add(P);P.lookAt(P.position.clone().add(V(.7,0,1)));
    const disc=new THREE.Mesh(new THREE.CircleGeometry(.5,40),addMat(WHITE,.75,{map:TX.swirl,opacity:.95}));P.add(disc);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.52,.03,8,48),glowM(GOLD,1.8));P.add(rim);const rim2=new THREE.Mesh(new THREE.TorusGeometry(.6,.012,6,48),glowM(PUR,2.6));P.add(rim2);
    const gl=sprite(softT,PUR,1.5,.3);P.add(gl);P.scale.setScalar(.01);st.portals.push(P);
    add(dt=>{if(!P.parent)return false;disc.rotation.z-=dt*4;rim2.rotation.z+=dt*1.5});
    tween(.35,k=>P.scale.setScalar(Math.max(.01,k)),ease.back);
    const w=weapon(kinds[i],.85);w.position.copy(P.position).add(V(0,-.45,0));w.lookAt(w.position.clone().add(V(.7,0,1)));w.scale.setScalar(.01);S.add(w);st.weaps.push(w);
    const base=w.position.clone();let tw=0;add(dt=>{if(!w.parent||w.userData.busy)return w.parent?undefined:false;tw+=dt;w.position.y=base.y+Math.sin(tw*3+i)*.05;w.rotation.z=Math.sin(tw*2+i)*.08});
    tween(.4,k=>w.scale.setScalar(Math.max(.01,.85*k)),ease.back);flashAt(P.position,GOLD2,1.1,.3,TX.star,.9);
    await wait(.16)}
  st.spin(14);await wait(.5)}

/* bring weapon i out: the last one dissolves into light, the new one flies to Kael with a transform flash */
async function ready(u,i){const st=ST.get(u);if(!st)return null;const w=st.weaps[i];w.userData.busy=true;
  if(i>0){const old=st.weaps[i-1];if(old&&old.parent){const p=old.getWorldPosition(V());sparks(p,PUR,16,3,.5,.12,0);flashAt(p,PUR2,1.4,.3);const s0=old.scale.x;tween(.18,k=>old.scale.setScalar(Math.max(.01,(1-k)*s0))).then(()=>kill(old))}}
  const P=st.portals[i];if(P){flashAt(P.position,GOLD,1.6,.25,TX.star);tween(.3,k=>P.scale.setScalar(Math.max(.01,1-k)),ease.in).then(()=>kill(P))}
  ctx.say(u,NAME[st.kinds[i]],i);
  /* transform flash at Kael's hand */const hp=hand(u);flashAt(hp,GOLD2,1.2,.25,TX.star);shock(hp,GOLD,.9,.3,true,.1);
  return w}

/* each weapon's attack. dmg(target, index) deals the hit and resolves when it is done; extra= other targets the rules chose */
async function strike(u,i,kind,tt,fin,dmg){const st=ST.get(u),w=st&&st.weaps[i];if(!w)return;const S2=fin?1.35:1;
  const tp=()=>chest(tt),side=V(0,0,1);
  if(kind==='sword'){pose(u,'punch',1.3);let tr=null;
    const start=w.position.clone(),q0=w.quaternion.clone(),abv=tp().add(V(-.7,1.1,.3));
    await tween(.26,k=>{w.position.lerpVectors(start,abv,k);w.position.y+=Math.sin(k*Math.PI)*.6;w.scale.setScalar(.85*S2)},ease.inOut);
    /* swing: rotate the blade across the target */
    const piv=tp().add(V(-.45,-.1,.35)),R=.18;tr=trail(w,PUR,12,.8);
    await tween(.17,k=>{const a=lerp(2.2,-.9,k);w.position.set(piv.x+Math.cos(a)*R,piv.y+Math.sin(a)*R,piv.z);w.lookAt(camera.position);w.rotateZ(a-Math.PI/2)},ease.in);
    slashArc(tp(),PUR,1.5*S2,-.6);slashArc(tp(),GOLD,1.1*S2,-.4,.26);impact(tp(),PUR,S2);ctx.shake(fin?10:6);
    await dmg(tt,0);tr.stop()}
  else if(kind==='pistol'){pose(u,'magic',1.3);const tr=trail(w,GOLD,10,.6);
    const spot=()=>chest(u).add(V(.65,.25,.35));const start=w.position.clone();
    await tween(.24,k=>{w.position.lerpVectors(start,spot(),k);w.scale.setScalar(.85*S2)},ease.inOut);
    for(let s=0;s<2;s++){w.lookAt(tp());w.rotateY(-Math.PI/2);const mz=wpt(w,'muzzle');
      flashAt(mz,GOLD2,1.1*S2,.16,TX.star);tracer(mz,tp(),GOLD,.03*S2);tracer(mz,tp(),PUR,.06*S2,.1);impact(tp(),GOLD,.7*S2);
      const back=w.position.clone();tween(.12,k=>w.position.copy(back).add(V(-.18*Math.sin(k*Math.PI),.05*Math.sin(k*Math.PI),0)));ctx.shake(4);
      await dmg(tt,s);await wait(.1)}
    tr.stop()}
  else if(kind==='axe'){pose(u,'punch',1.2);const tr=trail(w,0xff9a3a,18);
    const a=w.position.clone(),b=tp();
    await tween(.42,k=>{w.position.lerpVectors(a,b,k);w.position.y+=Math.sin(k*Math.PI)*1.3;w.rotation.set(0,0,-k*Math.PI*5);w.scale.setScalar(.9*S2)},ease.in);
    tr.stop();w.visible=false;explosion(tp(),0xff7a2f,.55*S2);impact(tp(),GOLD,S2);ctx.shake(fin?11:8);
    await dmg(tt,0)}
  else if(kind==='hammer'){pose(u,'cast',1.4);const top=tp().add(V(0,3.6,0)),gr=feet(tt).add(V(0,.05,0));const start=w.position.clone();
    await tween(.25,k=>{w.position.lerpVectors(start,top,k);w.rotation.set(0,0,k*Math.PI*.4);w.scale.setScalar(lerp(.85,1.5,k)*S2)},ease.out);
    const tr=trail(w,PUR,14);await wait(.08);
    await tween(.14,k=>{w.position.lerpVectors(top,gr.clone().add(V(0,.9*S2,0)),k);w.rotation.z=lerp(Math.PI*.4,Math.PI,k)},ease.in);
    tr.stop();shock(gr,GOLD,2.6*S2,.5,false,.25);shock(gr,PUR,1.9*S2,.45,false,.35);impact(tp(),PUR,1.2*S2);sparks(gr,GOLD,18,6,.7,.16,-9);ctx.shake(fin?14:11);
    await dmg(tt,0);tween(.2,k=>w.scale.setScalar(Math.max(.01,(1-k)*1.5*S2)))}
  else if(kind==='spear'){pose(u,'magic',1.25);const tr=trail(w,0xc9a0ff,16,.5);
    const a=w.position.clone(),b=tp();const dir=b.clone().sub(a).normalize();
    await tween(.14,k=>{w.quaternion.setFromUnitVectors(V(0,1,0),dir);w.position.copy(a).addScaledVector(dir,-.4*k);w.scale.setScalar(.95*S2)});
    await tween(.2,k=>{w.position.lerpVectors(a,b,k)},ease.in);tr.stop();impact(tp(),0xc9a0ff,S2);bolt(tp().add(V(0,6,0)),tp(),0xc9a0ff,.05*S2);ctx.shake(7);
    w.visible=false;
    for(let s=0;s<3;s++){const r=ctx.pickE();if(!r)break;const p=chest(r);bolt(p.clone().add(V((Math.random()-.5)*.8,7,0)),p,0xc9a0ff,.045*S2);flashAt(p,0xc9a0ff,1.8,.25);light(p,0xc9a0ff,6,.2);
      shock(feet(r).add(V(0,.05,0)),0xc9a0ff,1.3,.3,false,.15);ctx.shake(5);await dmg(r,s);await wait(.08)}}
  await wait(.08)}

/* finishing strike: cinematic camera and the big explosion */
async function finale(u,tt){const k0=feet(u),t0=chest(tt);
  return camShot(k=>{const e=ease.inOut(Math.min(1,k*1.3));const mid=k0.clone().lerp(t0,.5);
    const fromP=mid.clone().add(V(.4,3.4,5.6)),fromL=mid.clone().add(V(0,.8,0));
    const toP=t0.clone().add(V(-1.3,1.0,3.3)),toL=t0.clone().add(V(-.5,.05,0));return{pos:fromP.lerp(toP,e),look:fromL.lerp(toL,e)}},1.5)}
function boom(tt,big=1.3){const p=chest(tt);explosion(p,PUR,big);ctx.shake(16)}

function end(u){const st=ST.get(u);if(!st)return;ST.delete(u);
  st.weaps.forEach(w=>{if(w.parent){const p=w.getWorldPosition(V());sparks(p,PUR,10,2.5,.45,.12,0);const s0=w.scale.x;tween(.25,k=>w.scale.setScalar(Math.max(.01,s0*(1-k)))).then(()=>kill(w))}});
  st.portals.forEach(P=>{if(P.parent)tween(.25,k=>P.scale.setScalar(Math.max(.01,1-k))).then(()=>kill(P))});
  if(st.rou){const r=st.rou,g=st.rouGlow,s0=r.scale.x;tween(.4,k=>{r.scale.setScalar(s0*(1+k*.3));r.material.opacity=1-k;g.material.opacity=1-k}).then(()=>{kill(r);kill(g)})}}

return{update,camGet,wait,pose,impact,explosion,slashArc,bolt,tracer,shock,sparks,flashAt,trail,weapon,
  kael:{summon,ready,strike,finale,boom,end,NAME}}}
