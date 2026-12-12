/* NEXT UNIVERSE – 3D main city "นครซากออร์บิทัล": walk Kael around, talk to NPCs, open shop / quests / adventure.
   Classic-script globals from the 2D game (SAVE, team, openPg, show, toast…) are reachable from this module. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js';

const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a);
/* phones get the light setting unless the player chose otherwise: a full-quality city can run a phone's GPU out of memory (black screen) */
const MOBILE=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
let Q=MOBILE?'low':'high';try{Q=localStorage.getItem('nu3d_q')||Q}catch(e){}
const HIGH=Q==='high';
/* if 3D cannot run here, fall back to the 2D lobby so the game never sits on a black screen */
let FELL=false;
function fallback2D(why){if(FELL)return;FELL=true;try{$('cityC').style.display='none';$('cityLoad').style.display='none';$('cHud').style.display='none';$('cTags').style.display='none';$('legacyHub').hidden=false;
  const msg='เปิดเมือง 3D ไม่ได้บนเครื่องนี้ ('+why+') ใช้ล็อบบี้แบบ 2D แทน';
  if(!$('hub').classList.contains('hide')){try{drawHub()}catch(e){}toast(msg)}
  else{const iv=setInterval(()=>{if(!$('hub').classList.contains('hide')){clearInterval(iv);toast(msg)}},500)}}catch(e){console.error(e)}}
window.cityFallback2D=fallback2D;
$('cityLoad2D')&&($('cityLoad2D').onclick=()=>fallback2D('เลือกเอง'));

/* ---------- renderer ---------- */
const cv=$('cityC');
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:HIGH?'high-performance':'default'})}catch(e){fallback2D('WebGL ใช้ไม่ได้');throw e}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback2D('หน่วยความจำการ์ดจอไม่พอ')});
R.setPixelRatio(Math.min(HIGH?1.75:1,devicePixelRatio));R.outputColorSpace=THREE.SRGBColorSpace;
R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=HIGH;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene();S.fog=new THREE.Fog(0x1c1638,30,95);
const cam=new THREE.PerspectiveCamera(50,1,.1,400);
const HDR=R.extensions.has('EXT_color_buffer_half_float')||R.extensions.has('EXT_color_buffer_float');
const composer=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:HDR?THREE.HalfFloatType:THREE.UnsignedByteType,samples:HIGH&&HDR?4:0}));
composer.addPass(new RenderPass(S,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),HIGH?.5:.4,.5,1);composer.addPass(bloom);
composer.addPass(new OutputPass());if(!HIGH)composer.addPass(new FXAAPass());
const OUTU={uRes:{value:new THREE.Vector2(1280,720)}};
let BASEFOV=50;
function fit(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;R.setSize(w,h,false);composer.setPixelRatio(R.getPixelRatio());composer.setSize(w,h);
  cam.aspect=w/h;BASEFOV=cam.aspect<1.2?64:50;cam.fov=BASEFOV;cam.updateProjectionMatrix();R.getDrawingBufferSize(OUTU.uRes.value)}
addEventListener('resize',fit);
const MAXANI=Math.min(8,R.capabilities.getMaxAnisotropy());

/* ---------- anime materials (same look as the battle scene) ---------- */
const grad=(()=>{const d=new Uint8Array([100,96,124,255,180,174,204,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const gradHero=(()=>{const n=64,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=i/(n-1),k=THREE.MathUtils.smoothstep(x,.4,.5);d.set([Math.round((.64+.36*k)*235),Math.round((.6+.4*k)*235),Math.round((.8+.2*k)*235),255],i*4)}
  const t=new THREE.DataTexture(d,n,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const toon=o=>new THREE.MeshToonMaterial({gradientMap:grad,...o});
function heroMat(o,rim=0x9fe8ff,rimK=.5){const m=new THREE.MeshToonMaterial({gradientMap:gradHero,...o});const U={uRim:{value:new THREE.Color(rim)},uRimK:{value:rimK}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader='uniform vec3 uRim;uniform float uRimK;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    '{float fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));float r=smoothstep(.58,.82,fr);outgoingLight+=uRim*r*uRimK*(.35+.65*diffuseColor.rgb);}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'heroRim';return m}
function outlineMat(px,col=0x140c22){const m=new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide});const U={uPx:{value:px}};
  m.onBeforeCompile=s=>{s.uniforms.uRes=OUTU.uRes;Object.assign(s.uniforms,U);s.vertexShader='uniform vec2 uRes;uniform float uPx;\n'+s.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n{\n#ifdef USE_SKINNING\nvec3 on_=objectNormal;\n#else\nvec3 on_=normal;\n#endif\nvec4 cn=projectionMatrix*vec4(normalize(normalMatrix*on_),0.);vec2 d=normalize(cn.xy+vec2(1e-5));float k=clamp(4./gl_Position.w,.25,1.);gl_Position.xy+=d/uRes*2.*uPx*k*gl_Position.w;}')};
  m.customProgramCacheKey=()=>'inkPx';return m}
function outline(mesh,px,col){const mat=outlineMat(px*(R.getPixelRatio()/1.5+.33),col);const o=mesh.isSkinnedMesh?new THREE.SkinnedMesh(mesh.geometry,mat):new THREE.Mesh(mesh.geometry,mat);
  if(mesh.isSkinnedMesh)o.bind(mesh.skeleton,mesh.bindMatrix);o.position.copy(mesh.position);o.quaternion.copy(mesh.quaternion);o.scale.copy(mesh.scale);o.frustumCulled=false;mesh.parent.add(o);return o}
const glowM=(c,k=2.2,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXANI;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const TL=new THREE.TextureLoader();
const imgTex=src=>{const t=TL.load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXANI;return t};
const softT=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffffaa');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)});
function glowSprite(col,s,k=1.6){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softT,color:new THREE.Color(col).multiplyScalar(k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(s);return sp}
const add=(o,p,parent=S)=>{if(p)o.position.set(...p);parent.add(o);return o};
const box=(w,h,d,m,p,parent,ol=1.4)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);add(b,p,parent);b.castShadow=b.receiveShadow=HIGH;if(ol)outline(b,ol);return b};

/* ---------- lights & sky ---------- */
S.add(new THREE.HemisphereLight(0x8c82e8,0x241838,.95));
const moon=new THREE.DirectionalLight(0xe8e0ff,1.9);moon.position.set(-8,22,14);S.add(moon,moon.target);
moon.castShadow=HIGH;Object.assign(moon.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:70});moon.shadow.mapSize.set(MOBILE?1024:2048,MOBILE?1024:2048);moon.shadow.bias=-.0005;moon.shadow.normalBias=.03;
const rimL=new THREE.DirectionalLight(0xc06bff,1.1);rimL.position.set(6,10,-30);S.add(rimL);
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;float h2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 n=normalize(p);float h=n.y;vec3 a=vec3(.05,.05,.16),b=vec3(.22,.16,.48),c=vec3(.42,.26,.62);vec3 col=mix(b,a,smoothstep(.05,.6,h));col=mix(c,col,smoothstep(-.05,.25,h));vec2 g=floor(vec2(atan(n.z,n.x)*220.,h*220.));col+=vec3(step(.995,h2(g))*smoothstep(.1,.5,h)*1.3);gl_FragColor=vec4(col,1.);}'}));
S.add(sky);
/* the sky from the concept art: planet, orbital ring and the light beam, far behind the monument */
const skyArt=new THREE.Mesh(new THREE.PlaneGeometry(230,84),new THREE.MeshBasicMaterial({map:imgTex('img/city_sky.webp'),transparent:true,depthWrite:false,fog:false,color:0xd8d0ff}));
add(skyArt,[6,62,-190]);skyArt.renderOrder=-1;
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,2.4,140,24,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(0xc58bff).multiplyScalar(1.6),transparent:true,opacity:.26,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
add(beam,[0,72,-31]);

/* ---------- plaza floor ---------- */
const floorT=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#3a3452';g.fillRect(0,0,w,h);const n=8,s=w/n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const l=24+Math.random()*10;g.fillStyle=`hsl(${245+Math.random()*12},${10+Math.random()*8}%,${l}%)`;g.fillRect(x*s+3,y*s+3,s-6,s-6);
    if(Math.random()<.35){g.fillStyle='#ffffff10';g.fillRect(x*s+8,y*s+8,s*.5,4)}if(Math.random()<.25){g.strokeStyle='#0003';g.lineWidth=2;g.beginPath();g.moveTo(x*s+rnd(5,s),y*s+5);g.lineTo(x*s+rnd(5,s),y*s+s-5);g.stroke()}}
  /* wet sheen: faint violet reflections */
  for(let i=0;i<40;i++){const r=g.createRadialGradient(rnd(0,w),rnd(0,h),0,rnd(0,w),rnd(0,h),rnd(30,90));r.addColorStop(0,'#9b7bff10');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,w,h)}},[10,10]);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),toon({map:floorT,color:0xa49cc0}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
/* yellow hazard lines and the ANTI-GM star painted on the plaza */
const lineM=new THREE.MeshBasicMaterial({color:new THREE.Color(0xe8b23a).multiplyScalar(.85),transparent:true,opacity:.8,depthWrite:false});
for(const [x,z,w,d] of [[-6,-4,.18,26],[6,-4,.18,26],[0,9,20,.18],[0,-17,20,.18],[11,2,.16,14],[-11,2,.16,14]]){const l=new THREE.Mesh(new THREE.PlaneGeometry(w,d),lineM);l.rotation.x=-Math.PI/2;add(l,[x,.012,z])}
const emblemT=canvasTex(512,512,(g,w)=>{g.translate(w/2,w/2);g.strokeStyle='#ffffffdd';g.lineWidth=10;g.lineJoin='miter';
  g.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2;g.moveTo(0,0);g.lineTo(Math.cos(a)*230,Math.sin(a)*230*.55)}g.stroke();
  g.beginPath();g.moveTo(-230,0);g.lineTo(0,-60);g.lineTo(230,0);g.lineTo(0,60);g.closePath();g.stroke();
  g.lineWidth=6;g.beginPath();g.moveTo(-120,0);g.lineTo(0,-110);g.lineTo(120,0);g.lineTo(0,110);g.closePath();g.stroke()});
const emb=new THREE.Mesh(new THREE.PlaneGeometry(11,11),new THREE.MeshBasicMaterial({map:emblemT,transparent:true,opacity:.55,depthWrite:false}));emb.rotation.x=-Math.PI/2;add(emb,[0,.015,-3]);

/* ---------- ruined towers around the plaza ---------- */
const concT=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#8a8aa6';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${Math.random()<.5?'30,26,50':'200,200,230'},${rnd(.04,.12)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(2,14),rnd(2,14))}
  for(let y=24;y<h-20;y+=64)for(let x=20;x<w-20;x+=58){const broken=Math.random()<.3;g.fillStyle=broken?'#1a1430':'#2a2448';g.fillRect(x,y,36,40);if(Math.random()<.22){g.fillStyle='#ffc66d';g.fillRect(x+4,y+4,28,32)}else if(Math.random()<.15){g.fillStyle='#8fe9ff';g.fillRect(x+4,y+4,28,32)}}});
const concE=canvasTex(256,512,(g,w,h)=>{g.drawImage(concT.image,0,0);const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const r=d.data[i],gg=d.data[i+1],b=d.data[i+2];if(!((r>230&&gg>180)||(b>230&&gg>220&&r<160))){d.data[i]=d.data[i+1]=d.data[i+2]=0}}g.putImageData(d,0,0)});
const concM=toon({map:concT,color:0xb8b0dc,emissive:0xffffff,emissiveMap:concE,emissiveIntensity:.9});
const beamM=toon({color:0x5a5478});
const bannerT=imgTex('img/city_banner.webp'),banner2T=imgTex('img/city_banner2.webp');
function tower(x,z,w,d,h,rot=0,bn=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;S.add(g);
  const core=box(w,h,d,concM,[0,h/2,0],g,1.2);core.material=concM;
  for(let y=3.2;y<h;y+=3.2){box(w+.8,.25,d+.8,beamM,[0,y,0],g,0)}
  for(const sx of [-1,1])for(const sz of [-1,1])box(.35,h+rnd(.5,3),.35,beamM,[sx*(w/2+.3),(h+1.5)/2,sz*(d/2+.3)],g,0);
  /* broken crown: a few uneven columns */
  for(let i=0;i<4;i++)box(rnd(.4,1),rnd(1,3.5),rnd(.4,1),concM,[rnd(-w/2,w/2),h+1,rnd(-d/2,d/2)],g,0);
  if(bn){const b=new THREE.Mesh(new THREE.PlaneGeometry(2.4,6.6),toon({map:bn===1?bannerT:banner2T,side:THREE.DoubleSide,transparent:true,alphaTest:.1}));b.position.set(0,h*.62,d/2+.45);g.add(b)}
  return g}
[[-26,-10,7,7,22,0,1],[-28,4,6,8,15,0],[-24,-30,8,6,26,.2,2],[-12,-44,10,7,30,0,1],[12,-44,9,7,28,0,2],[26,-28,7,8,24,-.2,1],[28,-6,6,6,18,0],[24,14,7,6,12,0],[-25,18,6,6,10,0],[34,-44,8,8,34,0],[-36,-44,8,8,30,0]].forEach(a=>tower(...a));
/* scaffolding and girders crossing the sky */
for(const [x,z,l,ry,y] of [[-18,-24,18,.4,14],[16,-24,20,-.35,17],[0,-48,40,0,22],[-20,-16,10,1.2,9]]){const b=box(l,.35,.35,beamM,[x,y,z],S,0);b.rotation.y=ry}

/* ---------- monument: stairs, platform, crystal cluster ---------- */
const stairM=toon({color:0x6c6890});
for(let i=0;i<12;i++){const y=(i+1)*.25,z=-20-i*.5;box(10,.25,.5,stairM,[0,y-.125,z-.25],S,0).position.y=y-.125;}
box(10.6,.25,6,stairM,[0,0,-23],S,0).visible=false;
box(18,3,10,stairM,[0,1.5,-31],S,1.2);
for(const sx of [-1,1]){box(.6,3.6,6,toon({color:0x4a4466}),[sx*5.3,1.4,-23],S,1);
  for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,2.2,12),glowM(0xb77bff,1.8));add(t,[sx*5.3,4.3+0*i,-20.6-i*2.4]);add(glowSprite(0xb77bff,1.4,.8),[sx*5.3,4.3,-20.6-i*2.4])}}
const crystalM=heroMat({color:0x8d6be0,emissive:0x4a1fc2,emissiveIntensity:.35},0xe6d4ff,.55);
const mono=new THREE.Group();mono.position.set(0,3,-31);S.add(mono);
for(let i=0;i<13;i++){const a=i/13*Math.PI*2,r=i===0?0:rnd(.8,2.4),h=i===0?8:rnd(2.5,5.5);const c=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),crystalM);c.scale.set(rnd(.45,.8),h/2,rnd(.45,.8));c.position.set(Math.cos(a)*r,h/2-.2,Math.sin(a)*r);c.rotation.set(rnd(-.25,.25)*(i?1:0),rnd(0,3),rnd(-.3,.3)*(i?1:0));mono.add(c);outline(c,1.4,0x1a0838)}
const core=glowSprite(0xd6a8ff,2.6,.7);core.position.y=3.2;mono.add(core);
const monoL=new THREE.PointLight(0xb47bff,10,20,1.8);monoL.position.set(0,9,-28);S.add(monoL);

/* ---------- shop stall (Celine) ---------- */
const metalM=toon({color:0x55506e}),crateM=toon({color:0x8a7a5a}),darkM=toon({color:0x2e2a42});
const shop=new THREE.Group();shop.position.set(-14,0,0);shop.rotation.y=.55;S.add(shop);
box(6,1.1,1.6,metalM,[0,.55,1.2],shop);box(6,.12,1.8,darkM,[0,1.16,1.2],shop,0);
box(6.4,3.4,.3,darkM,[0,1.7,-1.3],shop);
for(let i=0;i<3;i++)box(5.6,.08,.5,metalM,[0,1.2+i*.8,-1],shop,0);
for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,rnd(.25,.4),8),glowM([0x49e0ff,0xff5fa8,0xb77bff,0x7dff9a][i%4],1.4));add(b,[-2.6+i*.4,1.4+Math.floor(i/5)*.8,-1],shop)}
for(const sx of [-3,3])box(.14,3.6,.14,metalM,[sx,1.8,2.2],shop,0);
const awn=new THREE.Mesh(new THREE.PlaneGeometry(6.8,3.2),toon({color:0x6b3dd6,side:THREE.DoubleSide}));awn.rotation.x=-1.1;add(awn,[0,3.55,.7],shop);
const shopSign=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.7),new THREE.MeshBasicMaterial({map:imgTex('img/city_sign_shop.webp'),color:0xdcd2ff}));add(shopSign,[.4,3.05,2.32],shop);
for(let i=0;i<2;i++){const sc=new THREE.Mesh(new THREE.PlaneGeometry(.8,.55),glowM(0x49c8ff,1.3));sc.rotation.x=-.5;add(sc,[-1.8+i*1.4,1.45,1.25],shop)}
for(const [x,z] of [[-3.8,1.6],[3.6,2.4],[4.4,1.4]])box(1,.9,1,crateM,[x,.45,z],shop);
const shopL=new THREE.PointLight(0xffa64d,22,12,1.8);shopL.position.set(-12.6,3,2.2);S.add(shopL);
for(let i=0;i<5;i++)add(glowSprite(0xffb35a,.7,1.2),[-2.8+i*1.4,3.25,2.3],shop);

/* ---------- quest board (Garn) ---------- */
const qb=new THREE.Group();qb.position.set(-6.5,0,-9);qb.rotation.y=.3;S.add(qb);
box(4.6,3.2,.3,darkM,[0,2.1,0],qb);
const board=new THREE.Mesh(new THREE.PlaneGeometry(4.1,2.5),new THREE.MeshBasicMaterial({map:imgTex('img/city_board.webp'),color:0xc8c0e0}));add(board,[0,2,.17],qb);
const qSign=new THREE.Mesh(new THREE.PlaneGeometry(4,1),new THREE.MeshBasicMaterial({map:imgTex('img/city_sign_quest.webp'),color:0xe8e0ff}));add(qSign,[0,4.15,.2],qb);
for(const sx of [-2.4,2.4])box(.22,4.6,.22,metalM,[sx,2.3,0],qb,0);
for(const sx of [-1.6,1.6])add(glowSprite(0xffb35a,.9,1.3),[sx,3.55,.4],qb);
box(1,.8,1,crateM,[3.2,.4,.6],qb);box(.8,.6,.8,crateM,[3.1,1.1,.5],qb);
const qbL=new THREE.PointLight(0xffa64d,14,9,1.8);qbL.position.set(-6,3.4,-7.6);S.add(qbL);

/* ---------- dungeon gate (Aren) ---------- */
const gate=new THREE.Group();gate.position.set(14,0,-13);gate.rotation.y=-.75;S.add(gate);
const vortexM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t;varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p);float a=atan(p.y,p.x);float s=sin(a*5.+r*14.-t*3.)*.5+.5;float s2=sin(a*3.-r*9.+t*2.)*.5+.5;vec3 c=mix(vec3(.35,.12,.9),vec3(.75,.45,1.),s)*(1.-r*.5)+vec3(.3,.6,1.)*s2*.4*(1.-r);c+=vec3(1.,.9,1.)*smoothstep(.25,0.,r)*1.2;float al=smoothstep(1.,.92,r);gl_FragColor=vec4(c*1.8,al);}'});
const vort=new THREE.Mesh(new THREE.CircleGeometry(2.9,64),vortexM);add(vort,[0,3.3,0],gate);
const ringO=new THREE.Mesh(new THREE.TorusGeometry(3.2,.45,16,64),toon({color:0x45405e}));add(ringO,[0,3.3,0],gate);outline(ringO,1.4);ringO.castShadow=HIGH;
const ringN=new THREE.Mesh(new THREE.TorusGeometry(3.0,.09,8,96),glowM(0xb98bff,2));add(ringN,[0,3.3,.25],gate);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const seg=new THREE.Mesh(new THREE.BoxGeometry(.55,.35,.9),metalM);seg.position.set(Math.cos(a)*3.55,3.3+Math.sin(a)*3.55,0);seg.rotation.z=a;gate.add(seg)}
box(9,1.2,3,metalM,[0,.6,0],gate);for(const sx of [-1,1])box(1.6,7.4,2.2,darkM,[sx*4.2,3.7,0],gate);
const dSign=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.9),new THREE.MeshBasicMaterial({map:imgTex('img/city_sign_dungeon.webp'),color:0xe8e0ff}));add(dSign,[0,7.6,.2],gate);
for(const sx of [-6.2,-5.2,5.2,6.2]){const tb=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,2.4,16),new THREE.MeshBasicMaterial({color:new THREE.Color(0x9b6bff).multiplyScalar(1.5),transparent:true,opacity:.75}));add(tb,[sx,1.6,.8],gate);box(.9,.4,.9,metalM,[sx,.2,.8],gate,0)}
const gateL=new THREE.PointLight(0x9b6bff,30,16,1.6);gateL.position.set(12.5,3.3,-11.5);S.add(gateL);

/* ---------- props: crates, rubble, lamps ---------- */
for(const [x,z,s] of [[-19,10,1.1],[-17.5,11,.8],[18,9,1],[19,7.8,.8],[-9,13,.9],[20,-2,1.2],[-20,-6,1]])box(s,s*.9,s,crateM,[x,s*.45,z]).rotation.y=rnd(0,1);
const rubM=toon({color:0x6e6a86});
for(let i=0;i<16;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.3,.9),0),rubM);const side=i%2?1:-1;add(r,[side*rnd(8,20),rnd(.1,.3),rnd(10,15)]);r.scale.y=.6;r.rotation.set(rnd(0,3),rnd(0,3),0);r.castShadow=HIGH;outline(r,1.2)}
for(const [x,z] of [[-9,6],[9,6],[-9,-12],[9,-14],[-18,-14],[18,4]]){box(.18,3.6,.18,metalM,[x,1.8,z],S,0);add(glowSprite(0xffb35a,1.1,1.2),[x,3.7,z]);const lb=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.5),glowM(0xffc66d,2));add(lb,[x,3.6,z])}
/* floating debris in the sky */
const debris=[];for(let i=0;i<26;i++){const d=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.6,2.2),0),toon({color:0x4a4466}));add(d,[rnd(-70,70),rnd(30,70),rnd(-150,-60)]);d.userData.v=rnd(.05,.2);debris.push(d)}

/* ---------- walkable area & colliders ---------- */
const BOX=[];/* axis-aligned [x0,z0,x1,z1] */
const OBST=[];/* circles [x,z,r] */
function boxOf(g,w,d,pad=.3){const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),hx=(Math.abs(c)*w+Math.abs(s)*d)/2+pad,hz=(Math.abs(s)*w+Math.abs(c)*d)/2+pad;BOX.push([g.position.x-hx,g.position.z-hz,g.position.x+hx,g.position.z+hz])}
boxOf(shop,6.4,4.4,0);boxOf(qb,5,1.2);boxOf(gate,9.5,3,0);
OBST.push([0,-31,3.2]);
for(const [x,z] of [[-9,6],[9,6],[-9,-12],[9,-14],[-18,-14],[18,4]])OBST.push([x,z,.4]);
function groundY(x,z){if(z<-20&&z>-26&&Math.abs(x)<5)return(-20-z)/6*3;if(z<=-26&&Math.abs(x)<9)return 3;return 0}
function walkable(x,z){
  if(x>-21&&x<21&&z>-20&&z<15)return true;
  if(z<=-20&&z>-26)return Math.abs(x)<4.7;
  if(z<=-26&&z>-35.5)return Math.abs(x)<8.6;
  return false}
function blocked(x,z,r=.35){if(!walkable(x,z))return true;for(const b of BOX)if(x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r)return true;for(const o of OBST)if(Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  for(const n of NPCS)if(n.obj&&n.solid&&Math.hypot(x-n.obj.position.x,z-n.obj.position.z)<.55+r)return true;return false}

/* ---------- characters ---------- */
const loader=new GLTFLoader();
async function loadModel(name){const J=await (await fetch('models/'+name+'.gltf')).json();
  const b64=J.buffers[0].uri.split(',')[1],bs=atob(b64),bin=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)bin[i]=bs.charCodeAt(i);
  delete J.buffers[0].uri;J.buffers[0].byteLength=bin.length;const js=new TextEncoder().encode(JSON.stringify(J));const jl=Math.ceil(js.length/4)*4,bl=Math.ceil(bin.length/4)*4;
  const out=new Uint8Array(12+8+jl+8+bl),dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);
  dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);out.fill(32,20,20+jl);out.set(js,20);dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);out.set(bin,28+jl);
  return new Promise((ok,fail)=>loader.parse(out.buffer,'models/',ok,fail))}
const clipJSON=n=>fetch('data/anims/'+n+'.json').then(r=>r.ok?r.json():null).catch(()=>null);
/* recolour a hero texture for an NPC: only violet hues move, so skin and hair stay readable */
function recolor(img,{hue,sat=1,light=1,white=1}){const W=HIGH?1024:512,c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');g.drawImage(img,0,0,W,W);const d=g.getImageData(0,0,W,W),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i]/255,gg=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=(mx+mn)/2,dlt=mx-mn;let h=0,s=0;
    if(dlt>1e-4){s=dlt/(1-Math.abs(2*l-1)+1e-6);h=mx===r?((gg-b)/dlt)%6:mx===gg?(b-r)/dlt+2:(r-gg)/dlt+4;h*=60;if(h<0)h+=360}
    let nh=h,ns=s,nl=l;if(h>235&&h<320&&s>.12){nh=hue;ns=Math.min(1,s*sat);nl=l*light}else if(s<.14&&l>.55){nl=l*white}else continue;
    const C2=(1-Math.abs(2*nl-1))*ns,X=C2*(1-Math.abs((nh/60)%2-1)),m=nl-C2/2;let rr=0,g2=0,bb=0;const k=Math.floor(nh/60)%6;
    [[C2,X,0],[X,C2,0],[0,C2,X],[0,X,C2],[X,0,C2],[C2,0,X]][k].forEach((v,j)=>{if(j===0)rr=v;else if(j===1)g2=v;else bb=v});
    p[i]=(rr+m)*255;p[i+1]=(g2+m)*255;p[i+2]=(bb+m)*255}
  g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=MAXANI;return t}
function prepModel(root,{map=null,rim=0x9fe8ff,ink=0x120c26}={}){root.traverse(o=>{if(o.isMesh){const m=map||o.material.map;if(m)m.anisotropy=MAXANI;o.material=heroMat({map:m,side:THREE.DoubleSide},rim,.45);o.castShadow=HIGH;o.frustumCulled=false}});
  const L=[];root.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});L.forEach(o=>outline(o,1.7,ink));return root}
function mkActor(root,clips){const mixer=new THREE.AnimationMixer(root),A={};
  for(const c of clips){if(!c)continue;A[c.name]=mixer.clipAction(c)}return{root,mixer,A,act:null,
    play(n,{fade=.25,ts=1}={}){const a=this.A[n];if(!a)return;if(this.act===a){a.timeScale=ts;return}if(this.act)this.act.fadeOut(fade);a.reset().setEffectiveWeight(1).fadeIn(fade).play();a.timeScale=ts;this.act=a}}}
const noPos=c=>{c=c.clone();c.tracks=c.tracks.filter(t=>!t.name.endsWith('.position'));return c};

const P={pos:V(0,0,9),yaw:Math.PI,vel:V(),actor:null,run:false,speed:0};
const NPCS=[];
const camS={yaw:0,pitch:.2,dist:5.6,look:V(),pos:V(),tDist:5.6};

/* ---------- NPC definitions ---------- */
const nextMission=()=>{try{const i=CH.missions.findIndex((m,i)=>unlocked(i)&&!SAVE.cleared[m.id]);return i>=0?CH.missions[i]:null}catch(e){return null}};
const DEF={
  celine:{name:'เซลีน (Celine)',role:'เจ้าของร้านค้า',icon:'🛍',img:'img/npc_celine.webp',pos:[-11.4,0,2.6],yaw:2.2,base:'veyra',tint:{hue:345,sat:1.25,light:1.05},rim:0xff8fc8,
    talk:()=>({t:'ยินดีต้อนรับสู่ร้านของเซลีน! ของดีจากซากเมืองทั้งนั้น อยากได้อะไรบอกได้เลย',o:[['ซื้อตั๋วกาชา 1 ใบ (300 เพชร)',buyTicket],['ไปตู้สุ่มตัวละคร',()=>{endTalk();$('goGacha').click()}],['ไว้ก่อนนะ',endTalk]]})},
  garn:{name:'การ์น (Garn)',role:'ผู้รับภารกิจ',icon:'!',quest:true,img:'img/npc_garn.webp',pos:[-4.3,0,-6.9],yaw:2.6,base:'kael',scale:1.12,tint:{hue:22,sat:.9,light:.75,white:.42},rim:0xffb35a,
    talk:()=>{const n=claimable();return{t:n?`มีรางวัลภารกิจรอเจ้าอยู่ ${n} อย่าง ไปรับที่กระดานเควสได้เลย`:'งานในเมืองมีไม่ขาดมือ ภารกิจประจำวันรีเซ็ตทุกวัน ทำให้ครบแล้วกลับมารับรางวัล',o:[['เปิดกระดานเควส',()=>{endTalk();$('goQuest').click()}],['กิจกรรมล็อกอิน',()=>{endTalk();$('goEvent').click()}],['ลาก่อน',endTalk]]}}},
  aren:{name:'อาเรน (Aren)',role:'ผู้ดูแลด่านผจญภัย',icon:'⛫',img:'img/npc_aren.webp',pos:[9.6,0,-7.4],yaw:-2.4,base:'kael',tint:{hue:212,sat:.8,light:1.1},rim:0xbfe0ff,
    talk:()=>{const m=nextMission();return{t:m?`ประตูมิติพร้อมแล้ว ด่านต่อไปคือ ${m.id} ${m.name} จัดทีม 4 คนให้ดี แล้วเข้าไปได้เลย`:'เจ้าผ่านบทที่ 1 ครบแล้ว จะลงด่านซ้ำเพื่อเก็บวัสดุก็ได้',o:[['ไปผจญภัย (เลือกด่าน)',()=>{endTalk();goAdventure()}],['จัดทีม 4 คน',()=>{endTalk();$('goTeam').click()}],['ฉากต่อสู้ 3D (ทดลอง)',()=>{location.href='3d.html'}],['ไว้ทีหลัง',endTalk]]}}},
  veyra:{name:'Veyra',role:'ผู้เล่น · Ranger',icon:'',player:true,img:'ch/Veyra/b.webp',base:'veyra',walk:[[6,4],[6,-10],[-2,-14],[-3,2]],rim:0xf3ffb8,
    talk:()=>({t:'อ้าว Kael จะลงดันเจี้ยนอีกแล้วเหรอ? ถ้าต้องการพลซุ่มยิง เรียกฉันเข้าทีมได้นะ',o:[['ไปลุยด้วยกัน',()=>{endTalk();$('goTeam').click()}],['ไว้เจอกัน',endTalk]]})},
};
const GUARDS=[[11.5,-3.5,-2.1],[16.5,-6,-2.6],[-3.2,-19.4,3.1],[3.2,-19.4,3.1]];
/* interactive objects without a body */
const SPOTS=[{name:'กระดานเควส',at:[-6.2,-7.6],r:2.4,f:()=>$('goQuest').click()},{name:'ประตูมิติ',at:[12.6,-10.6],r:3.2,f:()=>talkTo(NPCS.find(n=>n.id==='aren'))},{name:'คริสตัลแห่งการต่อต้าน',at:[0,-27.5],r:3,f:()=>talkLore()}];

/* ---------- loading ---------- */
let ready=false;
async function init(){fit();const bar=$('cityBar'),step=k=>bar&&(bar.style.width=k+'%');
  const [kg,vg]=await Promise.all([loadModel('kael'),loadModel('veyra')]);step(55);
  const [ki,vi]=await Promise.all([clipJSON('kael_idle'),clipJSON('veyra_idle')]);step(70);
  const kIdle=ki&&THREE.AnimationClip.parse(ki),vIdle=vi&&THREE.AnimationClip.parse(vi);
  const kRun=noPos(kg.animations.find(a=>a.name==='Running')),kWalk=noPos(kg.animations.find(a=>a.name==='Walking'));
  const vWalk=noPos(vg.animations.find(a=>a.name==='Walking')||kWalk);
  const kTex=(()=>{let t=null;kg.scene.traverse(o=>{if(o.isMesh&&!t)t=o.material.map});return t})(),vTex=(()=>{let t=null;vg.scene.traverse(o=>{if(o.isMesh&&!t)t=o.material.map});return t})();
  /* clones are made before the player's materials change */
  const kBase=kg.scene,vBase=vg.scene;
  const mkNPC=(id,d)=>{const src=d.base==='veyra'?vBase:kBase,tex=d.base==='veyra'?vTex:kTex;const root=skClone(src);
    prepModel(root,{map:d.tint&&tex?recolor(tex.image,d.tint):tex,rim:d.rim});root.scale.setScalar(d.scale||1);S.add(root);
    const idle=d.base==='veyra'?vIdle:kIdle,walk=d.base==='veyra'?vWalk:kWalk;const ac=mkActor(root,[idle,walk]);ac.mixer.setTime(Math.random()*3);
    const n={id,...d,obj:root,actor:ac,solid:!d.player,wp:0,tag:null};
    if(d.pos){root.position.set(...d.pos);root.rotation.y=d.yaw||0}else{root.position.set(d.walk[0][0],0,d.walk[0][1])}
    ac.play(idle?idle.name:'Walking',{fade:0});NPCS.push(n);return n};
  for(const [id,d] of Object.entries(DEF))mkNPC(id,d);
  GUARDS.forEach(([x,z,yw],i)=>{const n=mkNPC('guard'+i,{name:'ทหาร ANTI-GM',role:'ยามรักษาการณ์',icon:'',base:'kael',pos:[x,groundY(x,z),z],yaw:yw,tint:{hue:190,sat:.25,light:.7,white:.38},rim:0x7fb2ff,guard:true,
    talk:()=>({t:['ประตูมิติเปิดตลอด แต่ข้างในอันตราย จัดทีมให้ครบ 4 คนก่อนเข้าไป','เหล่า GM กำลังจับตาเมืองนี้อยู่ อย่าประมาท','คริสตัลบนแท่นคือหัวใจของฝ่ายต่อต้าน'][i%3],o:[['รับทราบ',endTalk]]})});n.solid=true});
  step(85);
  /* player: Kael */
  prepModel(kBase,{rim:0x8fe6ff});S.add(kBase);kBase.position.copy(P.pos);kBase.rotation.y=P.yaw;
  P.actor=mkActor(kBase,[kIdle,kWalk,kRun].filter(Boolean));P.actor.play(kIdle?'idle':'Walking',{fade:0});
  buildTags();step(100);
  camS.look.copy(P.pos).add(V(0,1.4,0));placeCam(1);
  ready=true;readyAt=clock.getElapsed();$('cityLoad').style.display='none';hud()}

/* ---------- name tags ---------- */
function buildTags(){const box_=$('cTags');box_.innerHTML='';
  for(const n of NPCS){if(n.guard)continue;const el=document.createElement('div');el.className='ctag'+(n.quest?' q':'')+(n.player?' pl':'');
    el.innerHTML=(n.icon?`<i>${n.icon}</i>`:'')+`<div><b>${n.name}</b><small>${n.role}</small></div>`;el.onclick=()=>{const d=n.obj.position.distanceTo(P.pos);if(d<9)talkTo(n);else toast('เดินเข้าไปใกล้ '+n.name+' ก่อน')};box_.appendChild(el);n.tag=el}}
const tv=V();
function placeTags(){const w=cv.clientWidth,h=cv.clientHeight;
  for(const n of NPCS){if(!n.tag)continue;tv.copy(n.obj.position);tv.y+=2.15*(n.scale||1);const d=tv.distanceTo(cam.position);tv.project(cam);
    const vis=tv.z<1&&d<34&&Math.abs(tv.x)<1.1&&Math.abs(tv.y)<1.1;n.tag.classList.toggle('far',!vis);if(!vis)continue;
    n.tag.style.left=(tv.x+1)/2*w+'px';n.tag.style.top=(1-tv.y)/2*h+'px';n.tag.style.transform=`translate(-50%,-100%) scale(${THREE.MathUtils.clamp(9/d,.65,1.05)})`}}

/* ---------- input: joystick, camera drag, keys ---------- */
const JOY={id:null,x:0,y:0,cx:0,cy:0,r:60};
const zone=$('cJoyZone'),base=$('cJoyBase'),knob=$('cJoyKnob');
zone.addEventListener('pointerdown',e=>{if(JOY.id!==null)return;JOY.id=e.pointerId;zone.setPointerCapture(e.pointerId);const zr=zone.getBoundingClientRect();
  JOY.cx=e.clientX;JOY.cy=e.clientY;JOY.r=base.offsetWidth*.42;base.style.left=(e.clientX-zr.left)+'px';base.style.bottom=(zr.bottom-e.clientY)+'px';zone.classList.add('on');joyMove(e)});
zone.addEventListener('pointermove',e=>{if(e.pointerId===JOY.id)joyMove(e)});
const joyEnd=e=>{if(e.pointerId!==JOY.id)return;JOY.id=null;JOY.x=JOY.y=0;knob.style.transform='translate(-50%,-50%)';zone.classList.remove('on')};
zone.addEventListener('pointerup',joyEnd);zone.addEventListener('pointercancel',joyEnd);
function joyMove(e){let dx=e.clientX-JOY.cx,dy=e.clientY-JOY.cy;const l=Math.hypot(dx,dy);if(l>JOY.r){dx*=JOY.r/l;dy*=JOY.r/l}JOY.x=dx/JOY.r;JOY.y=dy/JOY.r;knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`}
const DRAG={id:null,x:0,y:0,moved:0};
cv.addEventListener('pointerdown',e=>{if(DRAG.id!==null)return;DRAG.id=e.pointerId;DRAG.x=e.clientX;DRAG.y=e.clientY;DRAG.moved=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==DRAG.id)return;const dx=e.clientX-DRAG.x,dy=e.clientY-DRAG.y;DRAG.x=e.clientX;DRAG.y=e.clientY;DRAG.moved+=Math.abs(dx)+Math.abs(dy);
  camS.yaw-=dx*.006;camS.pitch=THREE.MathUtils.clamp(camS.pitch+dy*.004,.05,1.05)});
const dragEnd=e=>{if(e.pointerId!==DRAG.id)return;DRAG.id=null;if(DRAG.moved<8)tapPick(e)};
cv.addEventListener('pointerup',dragEnd);cv.addEventListener('pointercancel',e=>{if(e.pointerId===DRAG.id)DRAG.id=null});
cv.addEventListener('wheel',e=>{e.preventDefault();camS.tDist=THREE.MathUtils.clamp(camS.tDist+e.deltaY*.006,3.2,11)},{passive:false});
const KEY={};
addEventListener('keydown',e=>{if(!active())return;if(e.target.closest&&e.target.closest('input,textarea'))return;KEY[e.code]=1;
  if(e.code==='ShiftLeft'||e.code==='ShiftRight')setRun(!P.run);if((e.code==='KeyE'||e.code==='KeyF'||e.code==='Space')&&near){e.preventDefault();near.f()}});
addEventListener('keyup',e=>{KEY[e.code]=0});
const ray=new THREE.Raycaster();
function tapPick(e){const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),cam);
  const hits=ray.intersectObjects(NPCS.map(n=>n.obj),true);if(!hits.length)return;let o=hits[0].object;const n=NPCS.find(n=>{let p=o;while(p){if(p===n.obj)return true;p=p.parent}return false});
  if(n){if(n.obj.position.distanceTo(P.pos)<9)talkTo(n);else toast('เดินเข้าไปใกล้ '+n.name+' ก่อน')}}
function setRun(v){P.run=v;$('cRun').setAttribute('aria-pressed',v?'true':'false')}
$('cRun').onclick=()=>setRun(!P.run);

/* ---------- talking ---------- */
let near=null,TALK=null;
function talkTo(n){if(!n)return;TALK=n;const r=n.talk();
  /* turn to face each other */
  const dx=P.pos.x-n.obj.position.x,dz=P.pos.z-n.obj.position.z;n.faceYaw=Math.atan2(dx,dz);P.yaw=Math.atan2(-dx,-dz);
  $('cDImg').src=n.img;$('cDImg').alt=n.name;$('cDName').textContent=n.name;$('cDRole').textContent=n.role;
  typeText(r.t);$('cDOpts').innerHTML='';r.o.forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;$('cDOpts').appendChild(b)});
  $('cDlg').classList.remove('hide');setTimeout(()=>{const b=$('cDOpts').querySelector('button');b&&b.focus()},50)}
let typeT=0;function typeText(t){clearInterval(typeT);const el=$('cDText');el.textContent='';let i=0;const ch=[...t];typeT=setInterval(()=>{el.textContent+=ch[i++]||'';if(i>=ch.length)clearInterval(typeT)},18)}
$('cDText').onclick=()=>{clearInterval(typeT);if(TALK)$('cDText').textContent=TALK.talk().t};
function endTalk(){$('cDlg').classList.add('hide');if(TALK)TALK.faceYaw=null;TALK=null;hud()}
function talkLore(){TALK={name:'คริสตัลแห่งการต่อต้าน',role:'อนุสรณ์',img:'img/lg_planet.webp',obj:mono,talk:()=>({t:'คริสตัลสีม่วงนี้เก็บพลังจากรอยแยกของระบบ ตราบใดที่มันยังส่องแสง ฝ่ายต่อต้าน GM จะไม่มีวันยอมแพ้',o:[['ออกไป',endTalk]]})};
  const r=TALK.talk();$('cDImg').src=TALK.img;$('cDName').textContent=TALK.name;$('cDRole').textContent=TALK.role;typeText(r.t);$('cDOpts').innerHTML='';const b=document.createElement('button');b.textContent='ออกไป';b.onclick=endTalk;$('cDOpts').appendChild(b);$('cDlg').classList.remove('hide')}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('cDlg').classList.contains('hide'))endTalk();if(!$('cSheet').classList.contains('hide'))$('cSheet').classList.add('hide')}});
$('cTalk').onclick=()=>near&&near.f();
function buyTicket(){if((SAVE.gem||0)<300){typeText('เพชรไม่พอนะ ต้องใช้ 300 เพชรต่อใบ ผ่านด่านหรือทำภารกิจเพื่อเก็บเพชรก่อน');return}
  SAVE.gem-=300;SAVE.ticket=(SAVE.ticket||0)+1;writeSave();try{sfx('chest')}catch(e){}typeText(`ขอบคุณที่อุดหนุน! ตอนนี้มีตั๋ว ${SAVE.ticket} ใบ เพชรเหลือ ${SAVE.gem.toLocaleString()}`);hud()}

/* ---------- menus ---------- */
function sheet(t,html){$('cSheetT').textContent=t;$('cSheetB').innerHTML=html;$('cSheet').classList.remove('hide')}
$('cSheetX').onclick=()=>$('cSheet').classList.add('hide');
$('cSheet').addEventListener('click',e=>{if(e.target.id==='cSheet')$('cSheet').classList.add('hide')});
const goChr=()=>{HM.chr=team[0]||SAVE.owned[0];drawChr();openPg('pgChr')};
function goAdventure(){$('goAdv').click()}
document.querySelector('.cMenu').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
  if(m==='chr'||m==='up')goChr();else if(m==='gear'){goChr();setTimeout(()=>{const g=document.querySelector('#chr .gs');g&&g.scrollIntoView({block:'center'})},60)}
  else if(m==='team')$('goTeam').click();else if(m==='adv')goAdventure();
  else if(m==='bag')bag();else if(m==='guild')toast('ระบบกิลด์จะเปิดพร้อมเซิร์ฟเวอร์ออนไลน์')});
function bag(){const M=Object.entries(SAVE.mats||{}),G=(SAVE.gear&&SAVE.gear.inv)||[];
  sheet('กระเป๋า',`<div class="cBag"><div><small>ตั๋วกาชา</small><b>${SAVE.ticket||0}</b></div><div><small>เพชร</small><b>${(SAVE.gem||0).toLocaleString()}</b></div><div><small>ทอง</small><b>${(SAVE.gold||0).toLocaleString()}</b></div><div><small>อุปกรณ์ในคลัง</small><b>${G.length}</b></div>${M.map(([k,v])=>`<div><small>${k}</small><b>×${v}</b></div>`).join('')}</div>${M.length?'':'<p style="color:#cdbbff;font-size:14px">ยังไม่มีวัสดุ ผ่านด่านผจญภัยเพื่อเก็บวัสดุจากศัตรู</p>'}`)}
$('cGrid').onclick=()=>{sheet('เมนู',`<div class="cGridM"><button data-g="gacha">สุ่มตัวละคร<small>ใช้ตั๋วกาชา</small></button><button data-g="quest">ภารกิจ<small>ประจำวัน · ความสำเร็จ</small></button><button data-g="event">กิจกรรมล็อกอิน<small>7 · 14 · 30 วัน</small></button><a href="3d.html">ฉากต่อสู้ 3D<small>ทดลอง Kael + Veyra</small></a><button data-g="q">คุณภาพภาพ: ${HIGH?'สูง':'ประหยัด'}<small>แตะเพื่อสลับ (โหลดใหม่)</small></button><button data-g="out">ออกจากระบบ<small>กลับหน้าล็อกอิน</small></button><button data-g="reset">ลบเซฟ<small>แตะ 2 ครั้งเพื่อยืนยัน</small></button></div>`);
  $('cSheetB').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
    if(g==='gacha'){$('cSheet').classList.add('hide');$('goGacha').click()}else if(g==='quest'){$('cSheet').classList.add('hide');$('goQuest').click()}else if(g==='event'){$('cSheet').classList.add('hide');$('goEvent').click()}
    else if(g==='q'){try{localStorage.setItem('nu3d_q',HIGH?'low':'high')}catch(x){}location.reload()}else if(g==='out'){$('cSheet').classList.add('hide');$('logout').click()}
    else if(g==='reset'){$('reset').click();b.querySelector('small').textContent=$('reset').textContent;hud()}}};
$('cMail').onclick=()=>$('goEvent').click();$('cBell').onclick=()=>$('goQuest').click();
$('cQMain').onclick=()=>{const a=NPCS.find(n=>n.id==='aren');toast('ไปคุยกับ อาเรน ที่ประตูมิติ (ขวาของลาน)')};
$('cQSide').onclick=()=>$('goQuest').click();
$('cAva').onclick=goChr;
$('cFriends').onclick=()=>toast('ระบบเพื่อนจะเปิดพร้อมเซิร์ฟเวอร์ออนไลน์');
$('cPhoto').onclick=()=>{$('cHud').classList.toggle('photo');$('cTags').style.display=$('cHud').classList.contains('photo')?'none':''};
$('cChat').onclick=()=>toast('แชทจะเปิดพร้อมเซิร์ฟเวอร์ออนไลน์');
document.querySelector('.cTopR').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(!b)return;
  if(b.dataset.buy==='ticket')talkTo(NPCS.find(n=>n.id==='celine'));else toast(b.dataset.buy==='gem'?'รับเพชรได้จากภารกิจและการผ่านด่าน':'รับทองได้จากการผ่านด่าน')});

/* ---------- HUD values from the save ---------- */
function hud(){if(typeof SAVE==='undefined'||!SAVE)return;
  const lead=(typeof team!=='undefined'&&team[0])||'Kael';
  $('cAvaImg').src=bustSrc('Kael');$('cName').textContent=(window.NUAuth&&NUAuth.user)?NUAuth.name():'Kael';
  const lvs=Object.values(SAVE.lv||{}).map(x=>typeof x==='object'?x.lv||1:x||1);const top=Math.max(1,...lvs,1);$('cLv').textContent=top;
  const ex=(SAVE.lv&&SAVE.lv.Kael&&SAVE.lv.Kael.exp)||0;$('cExp').style.width=Math.min(100,ex%100)+'%';
  let bp=0;try{for(const n of team){const st=C[n].st,l=(SAVE.lv[n]&&SAVE.lv[n].lv)||1;bp+=Math.round((st.hp/4+st.atk*3+st.def*2)*(1+(l-1)*.02))}}catch(e){}
  $('cBP').textContent=bp.toLocaleString();
  $('cTk').textContent=SAVE.ticket||0;$('cGem').textContent=(SAVE.gem||0).toLocaleString();$('cGold').textContent=(SAVE.gold||0).toLocaleString();
  const m=nextMission();$('cQMainT').textContent=m?`[หลัก] ${m.id} ${m.name}`:'[หลัก] จบบทที่ 1 แล้ว';$('cQMainS').textContent=m?'พูดคุยกับ อาเรน ผู้ดูแลด่านผจญภัย':'ลงด่านซ้ำเพื่อเก็บวัสดุ';
  let dn=0,dt=0;try{dailyRoll();for(const q of QD.daily){dt++;if(qProg(q,'daily')>=qNeed(q,'daily'))dn++}}catch(e){}
  const c=(()=>{try{return claimable()}catch(e){return 0}})();
  $('cQSideT').textContent='[รอง] ภารกิจประจำวัน';$('cQSideS').textContent=`ทำสำเร็จ ${dn}/${dt}`+(c?` · รับรางวัลได้ ${c}`:'');
  $('cBellDot').classList.toggle('hide',!c);
  let ec=0;try{ec=evClaimable()}catch(e){}$('cMailDot').classList.toggle('hide',!ec);
  const garn=NPCS.find(n=>n.id==='garn');if(garn&&garn.tag)garn.tag.querySelector('i').textContent=c?'!':'?'}
/* refresh whenever the 2D game redraws its hub */
const _dh=window.drawHub||drawHub;drawHub=function(){_dh.apply(this,arguments);hud()};

/* ---------- minimap ---------- */
const mini=$('cMini'),mg=mini.getContext('2d');
const POI=[{x:-14,z:0,c:'#ffcc4d',t:'🛍'},{x:-6.5,z:-9,c:'#ffcc4d',t:'!'},{x:14,z:-13,c:'#b98bff',t:'◎'},{x:0,z:-31,c:'#d6a8ff',t:'✦'}];
function drawMini(){const W=mini.width,s=W/60,cx=W/2,cy=W/2;mg.clearRect(0,0,W,W);mg.save();mg.beginPath();mg.arc(cx,cy,W/2-2,0,7);mg.clip();
  mg.fillStyle='#120c2ecc';mg.fillRect(0,0,W,W);const ox=P.pos.x,oz=P.pos.z;const X=x=>cx+(x-ox)*s,Z=z=>cy+(z-oz)*s;
  mg.fillStyle='#3b3266';mg.fillRect(X(-21),Z(-20),42*s,35*s);mg.fillRect(X(-5),Z(-26),10*s,6*s);mg.fillRect(X(-9),Z(-35.5),18*s,9.5*s);
  mg.strokeStyle='#8f7bdc';mg.lineWidth=3;mg.strokeRect(X(-21),Z(-20),42*s,35*s);
  mg.font=`bold ${W*.08}px Kanit`;mg.textAlign='center';mg.textBaseline='middle';
  for(const p of POI){mg.fillStyle=p.c;mg.beginPath();mg.arc(X(p.x),Z(p.z),W*.045,0,7);mg.fill();mg.fillStyle='#1a1030';mg.fillText(p.t,X(p.x),Z(p.z)+1)}
  for(const n of NPCS){if(n.guard)continue;mg.fillStyle=n.player?'#8fe9ff':'#ffe08a';mg.beginPath();mg.arc(X(n.obj.position.x),Z(n.obj.position.z),W*.018,0,7);mg.fill()}
  mg.save();mg.translate(cx,cy);mg.rotate(-camS.yaw+Math.PI);mg.fillStyle='#49e0ff33';mg.beginPath();mg.moveTo(0,0);mg.arc(0,0,W*.22,-Math.PI/2-.5,-Math.PI/2+.5);mg.fill();mg.restore();
  mg.save();mg.translate(cx,cy);mg.rotate(-P.yaw+Math.PI);mg.fillStyle='#49e0ff';mg.beginPath();mg.moveTo(0,-W*.06);mg.lineTo(W*.04,W*.04);mg.lineTo(0,W*.02);mg.lineTo(-W*.04,W*.04);mg.fill();mg.restore();
  mg.restore();mg.fillStyle='#fff';mg.font=`bold ${W*.07}px Kanit`;mg.fillText('N',cx,W*.08)}

/* ---------- camera ---------- */
const cDir=V();
function placeCam(snap){camS.dist+=(camS.tDist-camS.dist)*.15;const tgt=V(P.pos.x,P.pos.y+1.45,P.pos.z);
  camS.look.lerp(tgt,snap?1:.18);
  cDir.set(Math.sin(camS.yaw)*Math.cos(camS.pitch),Math.sin(camS.pitch),Math.cos(camS.yaw)*Math.cos(camS.pitch));
  const want=camS.look.clone().addScaledVector(cDir,camS.dist);want.y=Math.max(want.y,P.pos.y+.4);
  if(snap)camS.pos.copy(want);else camS.pos.lerp(want,.2);cam.position.copy(camS.pos);cam.lookAt(camS.look)}

/* ---------- loop ---------- */
const active=()=>!$('hub').classList.contains('hide')&&![...document.querySelectorAll('#hub .pg')].some(p=>!p.classList.contains('hide'))&&$('story').classList.contains('hide');
const clock=new THREE.Timer();let last=0,miniT=0;
function dampAngle(a,b,k,dt){const d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*(1-Math.exp(-k*dt))}
function frame(ts){if(FELL)return;requestAnimationFrame(frame);if(!ready||!active()){last=0;return}
  if(cv.width!==Math.round(cv.clientWidth*R.getPixelRatio()))fit();
  clock.update(ts);const dt=Math.min(.05,clock.getDelta()),t=clock.getElapsed();
  /* movement relative to the camera */
  let ix=JOY.x,iy=JOY.y;if(KEY.KeyW||KEY.ArrowUp)iy-=1;if(KEY.KeyS||KEY.ArrowDown)iy+=1;if(KEY.KeyA||KEY.ArrowLeft)ix-=1;if(KEY.KeyD||KEY.ArrowRight)ix+=1;
  const talking=!$('cDlg').classList.contains('hide')||!$('cSheet').classList.contains('hide');if(talking)ix=iy=0;
  let mag=Math.min(1,Math.hypot(ix,iy));
  if(mag>.08){const fx=-Math.sin(camS.yaw),fz=-Math.cos(camS.yaw),rx=-fz,rz=fx;
    const mx=(rx*ix-fx*iy),mz=(rz*ix-fz*iy),ml=Math.hypot(mx,mz)||1;const sp=(P.run?5.6:mag>.85?3.2:1.9)*Math.max(.45,mag);
    const nx=P.pos.x+mx/ml*sp*dt,nz=P.pos.z+mz/ml*sp*dt;
    if(!blocked(nx,nz)){P.pos.x=nx;P.pos.z=nz}else if(!blocked(nx,P.pos.z))P.pos.x=nx;else if(!blocked(P.pos.x,nz))P.pos.z=nz;
    P.yaw=Math.atan2(mx,mz);P.speed=sp}else{P.speed=0;mag=0}
  P.pos.y+=(groundY(P.pos.x,P.pos.z)-P.pos.y)*Math.min(1,dt*14);
  const K=P.actor.root;K.position.copy(P.pos);K.rotation.y=dampAngle(K.rotation.y,P.yaw,14,dt);
  if(P.speed>4)P.actor.play('Running',{fade:.2,ts:1});else if(P.speed>0)P.actor.play('Walking',{fade:.2,ts:P.speed/1.9*.9});else P.actor.play(P.actor.A.idle?'idle':'Walking',{fade:.3});
  P.actor.mixer.update(dt);
  /* NPCs */
  for(const n of NPCS){const o=n.obj;
    if(n.walk&&!TALK){const w=n.walk[n.wp],dx=w[0]-o.position.x,dz=w[1]-o.position.z,d=Math.hypot(dx,dz);
      if(n.pause>0){n.pause-=dt;n.actor.play('idle',{fade:.4})}
      else if(d<.3){n.wp=(n.wp+1)%n.walk.length;n.pause=rnd(1.5,4)}
      else{const sp=1.35,nx=o.position.x+dx/d*sp*dt,nz=o.position.z+dz/d*sp*dt;if(Math.hypot(nx-P.pos.x,nz-P.pos.z)>.9){o.position.x=nx;o.position.z=nz}o.rotation.y=dampAngle(o.rotation.y,Math.atan2(dx,dz),6,dt);n.actor.play('Walking',{fade:.3})}}
    else if(n.walk&&TALK===n)n.actor.play('idle',{fade:.3});
    if(n.faceYaw!=null)o.rotation.y=dampAngle(o.rotation.y,n.faceYaw,6,dt);else if(n.yaw!=null&&!n.walk)o.rotation.y=dampAngle(o.rotation.y,n.yaw,3,dt);
    n.actor.mixer.update(dt)}
  /* nearest thing to talk to */
  let best=null,bd=1e9;for(const n of NPCS){const d=Math.hypot(n.obj.position.x-P.pos.x,n.obj.position.z-P.pos.z);if(d<2.6&&d<bd){bd=d;best={name:n.name.split(' (')[0],f:()=>talkTo(n)}}}
  if(!best)for(const s of SPOTS){const d=Math.hypot(s.at[0]-P.pos.x,s.at[1]-P.pos.z);if(d<s.r&&d<bd){bd=d;best=s}}
  if((best&&best.name)!==(near&&near.name)){$('cTalk').classList.toggle('hide',!best);if(best)$('cTalkN').textContent=best.name}near=best;
  /* world motion */
  vortexM.uniforms.t.value=t;ringN.rotation.z=t*.3;mono.rotation.y=t*.08;core.material.opacity=.75+.25*Math.sin(t*2);beam.material.opacity=.2+.07*Math.sin(t*1.3);
  for(const d of debris){d.rotation.x+=d.userData.v*dt;d.rotation.y+=d.userData.v*dt*.7;d.position.y+=Math.sin(t*.3+d.position.x)*.004}
  moon.position.set(P.pos.x-8,22,P.pos.z+14);moon.target.position.set(P.pos.x,0,P.pos.z);
  placeCam();placeTags();miniT-=dt;if(miniT<=0){drawMini();miniT=.08}
  composer.render(dt);
  /* black-screen guard: a few frames after start, sample the picture; if every sample is pure black, the GPU is not drawing */
  if(blackChecks<4&&(t-readyAt)>1.2){blackChecks++;try{const gl=R.getContext(),px=new Uint8Array(4),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;let lit=0;
      for(const [fx,fy] of [[.5,.3],[.5,.6],[.25,.5],[.75,.5],[.5,.85]]){gl.readPixels(Math.floor(W*fx),Math.floor(H*fy),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(px[0]+px[1]+px[2]>8)lit++}
      if(lit)blackChecks=99;else if(blackChecks>=4)fallback2D('ภาพไม่แสดง')}catch(e){blackChecks=99}}}
let blackChecks=0,readyAt=1e9;
requestAnimationFrame(frame);
init().catch(e=>{console.error(e);fallback2D('โหลดเมืองไม่สำเร็จ')});
/* still loading after a long time once the player is in the hub: offer the way out */
setInterval(()=>{if(!ready&&!FELL&&!$('hub').classList.contains('hide')){const b=$('cityLoad2D');if(b)b.hidden=false}},12000);
window.__city={P,NPCS,camS,talkTo,setRun,get ready(){return ready},near:()=>near};
