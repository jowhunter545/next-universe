/* NEXT UNIVERSE – 3D battle view.
   The battle rules stay in core.js / kits.js (turns, skills, damage). This module draws every unit in 3D
   and gives fx.js a 2D→screen mapping so skill effects land on the 3D bodies. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js';
import {makeVFX} from './vfx3d.js';
import {makeGear,GEAR} from './gear.js';
import {addFingers,smoothNormals} from './hands.js';

const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const MOBILE=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
let Q=MOBILE?'low':'high';try{Q=localStorage.getItem('nu3d_q')||Q}catch(e){}
const HIGH=Q==='high';
const B3D={on:false,ready:false,affine:null,act:()=>{},failed:false};window.B3D=B3D;

/* ---------- 2D battle space → 3D ground ---------- */
const PXM=62;/* 2D px per metre across */
/* x runs across the screen; y runs into it: our row (y≈470) near the camera, enemies (y≈300) further away */
const X3=x=>(x-500)/PXM,Z3=y=>(y-385)/30;
const HERO_H2=205,HERO_H3=1.72;/* hero height: 2D px ↔ metres */
const EN_H3=s=>1.05*s;

/* ---------- renderer (made on first use) ---------- */
let R,S,camera,composer,cv3,MAXANI=4;const OUTU={uRes:{value:new THREE.Vector2(1280,720)}};
function setup(){
  cv3=$('cv3');
  try{R=new THREE.WebGLRenderer({canvas:cv3,antialias:false,alpha:false,powerPreference:HIGH?'high-performance':'default'})}catch(e){B3D.failed=true;return false}
  cv3.addEventListener('webglcontextlost',e=>{e.preventDefault();B3D.on=false;B3D.failed=true;cv3.style.display='none'});
  R.setPixelRatio(Math.min(HIGH?1.75:1.5,devicePixelRatio));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;
  R.shadowMap.enabled=HIGH;R.shadowMap.type=THREE.PCFShadowMap;MAXANI=Math.min(8,R.capabilities.getMaxAnisotropy());
  S=new THREE.Scene();S.fog=new THREE.Fog(0x1a1240,16,44);camera=new THREE.PerspectiveCamera(40,16/9,.05,200);
  const HDR=R.extensions.has('EXT_color_buffer_half_float')||R.extensions.has('EXT_color_buffer_float');
  composer=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:HDR?THREE.HalfFloatType:THREE.UnsignedByteType,samples:HIGH&&HDR?4:0}));
  composer.addPass(new RenderPass(S,camera));composer.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),HIGH?.5:.4,.45,1));composer.addPass(new OutputPass());if(!HIGH)composer.addPass(new FXAAPass());
  buildWorld();
  try{B3D.fx=makeVFX({S,camera,VIEWS,X3,Z3,glowM,heroMat,outline,softT,HIGH,
    speed:()=>(typeof SPEED!=='undefined'?SPEED:1)*(typeof slowF!=='undefined'?slowF:1),
    shake:a=>{if(typeof shake==='function')shake(a)},
    say:(u,s,i)=>{if(typeof txt==='function')txt(u.x+(u.ox||0),u.y-255,s,i===2?'#ffd34d':'#e2c2ff',i===2?20:18,650)},
    dt:()=>B3D.fx?B3D.fx.dt():0,
    cine:v=>{B3D.cine=v},
    /* a blackout over the 3D view (Umbrix's Violence Killer): k 0..1, eased by CSS */
    dim:B3D.dim=k=>{let f=B3D._dim;if(!f){f=B3D._dim=document.createElement('div');f.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(40,10,70,.5),rgba(2,0,6,.96) 70%);opacity:0;transition:opacity .22s';cv3.after(f)}f.style.opacity=k},
    flash:(c,k)=>{let f=B3D._flash;if(!f){f=B3D._flash=document.createElement('div');f.style.cssText='position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:0';cv3.after(f)}f.style.background=c;f.style.opacity=k},
    color:u=>(typeof C!=='undefined'&&C[u.name]?C[u.name].c:'#9fd8ff'),
    pickE:()=>{const e=typeof live==='function'?live('E'):[];return e.length?e[Math.floor(Math.random()*e.length)]:null}})}catch(e){console.error('vfx off',e);B3D.fx=null;window.nuErr&&nuErr('vfx: '+e.message)}
  return true}
function fit(){const st=$('stage'),w=st.clientWidth,h=st.clientHeight;if(!w||!h)return;R.setSize(w,h,false);composer.setPixelRatio(R.getPixelRatio());composer.setSize(w,h);
  camera.aspect=w/h;camera.fov=camera.aspect<1.2?54:38;camera.updateProjectionMatrix();if(B3D.fx&&B3D.fx.nu)B3D.fx.nu.setPx(h*R.getPixelRatio()/(2*Math.tan(camera.fov*Math.PI/360)));R.getDrawingBufferSize(OUTU.uRes.value)}

/* ---------- materials ---------- */
let grad,gradHero;
function mkGrads(){grad=(()=>{const d=new Uint8Array([96,92,120,255,178,172,200,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
  gradHero=(()=>{const n=64,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=i/(n-1),k=THREE.MathUtils.smoothstep(x,.4,.5);d.set([Math.round((.64+.36*k)*235),Math.round((.6+.4*k)*235),Math.round((.8+.2*k)*235),255],i*4)}
    const t=new THREE.DataTexture(d,n,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})()}
const toon=o=>new THREE.MeshToonMaterial({gradientMap:grad,...o});
function heroMat(o,rim=0x9fe8ff,rimK=.5){const m=new THREE.MeshToonMaterial({gradientMap:gradHero,...o});const U={uRim:{value:new THREE.Color(rim)},uRimK:{value:rimK}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader='uniform vec3 uRim;uniform float uRimK;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    '{float fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));float r=smoothstep(.58,.82,fr);outgoingLight+=uRim*r*uRimK*(.35+.65*diffuseColor.rgb);}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'heroRim';return m}
function outlineMat(px,col=0x140c22){const m=new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide});const U={uPx:{value:px}};
  m.onBeforeCompile=s=>{s.uniforms.uRes=OUTU.uRes;Object.assign(s.uniforms,U);s.vertexShader='uniform vec2 uRes;uniform float uPx;\n'+s.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n{\n#ifdef USE_SKINNING\nvec3 on_=objectNormal;\n#else\nvec3 on_=normal;\n#endif\nvec4 cn=projectionMatrix*vec4(normalize(normalMatrix*on_),0.);vec2 d=normalize(cn.xy+vec2(1e-5));float k=clamp(4./gl_Position.w,.3,1.);gl_Position.xy+=d/uRes*2.*uPx*k*gl_Position.w;}')};
  m.customProgramCacheKey=()=>'inkPx';return m}
function outline(mesh,px,col){const mat=outlineMat(px*((R?R.getPixelRatio():1.5)/1.5+.33),col);const o=mesh.isSkinnedMesh?new THREE.SkinnedMesh(mesh.geometry,mat):new THREE.Mesh(mesh.geometry,mat);
  if(mesh.isSkinnedMesh)o.bind(mesh.skeleton,mesh.bindMatrix);o.position.copy(mesh.position);o.quaternion.copy(mesh.quaternion);o.scale.copy(mesh.scale);o.frustumCulled=false;mesh.parent.add(o);return o}
const glowM=(c,k=2.2,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),...o});
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXANI;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
let softT;
function glowSprite(col,s,k=1.5){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softT,color:new THREE.Color(col).multiplyScalar(k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(s);return sp}

/* ---------- arena: a sunlit stone court by day (default), or the Silent City at night (?arena=night) ---------- */
let ringCur,ringUlt,dust;
const ARENA=/arena=night/.test(location.search)?'night':'day';
function buildWorld(){
  softT=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffffaa');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)});
  if(ARENA==='night')nightArena();else dayArena();
  dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:702},()=>(Math.random()-.5)*30),3)),new THREE.PointsMaterial({color:ARENA==='night'?0xb9e8ff:0xfff0c8,map:softT,size:.09,transparent:true,opacity:ARENA==='night'?.7:.35,depthWrite:false,blending:THREE.AdditiveBlending}));dust.position.y=5;S.add(dust);
  ringCur=new THREE.Mesh(new THREE.RingGeometry(.5,.62,48),new THREE.MeshBasicMaterial({color:new THREE.Color(0x49e0ff).multiplyScalar(1.8),transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));ringCur.rotation.x=-Math.PI/2;S.add(ringCur);
  ringUlt=glowSprite(0xffcc4d,2.2,.6);ringUlt.visible=false}
function nightArena(){
  S.add(new THREE.HemisphereLight(0x8f86e8,0x22143a,1.05));
  const sun=new THREE.DirectionalLight(0xfff4ec,2.2);sun.position.set(-3.5,8,7);S.add(sun,sun.target);sun.castShadow=HIGH;Object.assign(sun.shadow.camera,{left:-8,right:8,top:6,bottom:-6,near:1,far:30});sun.shadow.mapSize.set(MOBILE?1024:2048,MOBILE?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  const back=new THREE.DirectionalLight(0xff5fae,1.2);back.position.set(7,4,-7);S.add(back);const fill=new THREE.DirectionalLight(0x5fd8ff,.5);fill.position.set(-8,3,-2);S.add(fill);
  S.add(new THREE.Mesh(new THREE.SphereGeometry(90,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;float h2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 n=normalize(p);float h=n.y;vec3 a=vec3(.03,.02,.08),b=vec3(.24,.11,.4),c=vec3(1.,.38,.58);vec3 col=mix(b,a,smoothstep(.0,.5,h));col=mix(c,col,smoothstep(-.05,.2,h));vec2 g=floor(vec2(atan(n.z,n.x)*180.,h*180.));col+=vec3(step(.996,h2(g))*smoothstep(.15,.5,h)*1.4);gl_FragColor=vec4(col,1.);}'})));
  const floorT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3b3552';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const o=(y%2)*32;g.fillStyle=`hsl(${250+Math.random()*12},${12+Math.random()*8}%,${22+Math.random()*9}%)`;g.fillRect(x*64+o+2,y*64+2,60,60)}},[10,10]);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),toon({map:floorT}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
  for(const [r,c,o] of [[5.6,0x49e0ff,.5],[6,0xc06bff,.32]]){const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.08,128),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.5),transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.012;S.add(m)}
  const winT=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#1d1838';g.fillRect(0,0,w,h);for(let y=20;y<h-20;y+=34)for(let x=16;x<w-16;x+=30){const on=Math.random()<.45;g.fillStyle=on?(Math.random()<.5?'#ffd98a':'#8fe9ff'):'#2b2550';g.fillRect(x,y,18,22)}});
  const winE=canvasTex(256,512,(g,w,h)=>{g.drawImage(winT.image,0,0);const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4)if(d.data[i]+d.data[i+1]+d.data[i+2]<400)d.data[i]=d.data[i+1]=d.data[i+2]=0;g.putImageData(d,0,0)});
  const bM=[0xb0a8ff,0xff9ec8,0x9fd8ff].map(c=>toon({map:winT,color:c,emissive:0xffffff,emissiveMap:winE,emissiveIntensity:.75}));
  for(let i=0;i<60;i++){const a=i/34*Math.PI*2+Math.random()*.1,r=13+Math.random()*9,h=5+Math.random()*12,w=2.5+Math.random()*3;if(Math.sin(a)*r-4>-6)continue;
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),bM[i%3]);b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r-4);b.rotation.y=-a;S.add(b);outline(b,1.4);
    if(Math.random()<.35){const s=new THREE.Mesh(new THREE.BoxGeometry(w*.8,.25,.05),glowM([0xff3a8c,0x49e0ff,0xc9a0ff][i%3],2.2));s.position.copy(b.position);s.position.y=h*.7;s.lookAt(0,s.position.y,0);s.translateZ(w/2+.05);S.add(s)}}
}


/* daylight court: blue sky with drifting clouds, a hard sun that throws long clean shadows, sandy flagstones,
   a ring of stone walls with towers, red banners and the open gate behind the enemies */
function dayArena(){S.fog=new THREE.Fog(0xcfe3f4,26,78);
  S.add(new THREE.HemisphereLight(0xd6ecff,0x9b8466,1.35));
  const sun=new THREE.DirectionalLight(0xfff0d8,3.1);sun.position.set(-6.5,10,6);S.add(sun,sun.target);sun.castShadow=HIGH;Object.assign(sun.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:1,far:40});sun.shadow.mapSize.set(MOBILE?1024:2048,MOBILE?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  const rim=new THREE.DirectionalLight(0xffe2b8,.9);rim.position.set(6,5,-8);S.add(rim);const fill=new THREE.DirectionalLight(0xa8d4ff,.45);fill.position.set(8,3,4);S.add(fill);
  S.add(new THREE.Mesh(new THREE.SphereGeometry(95,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT:{value:0}},
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;float h2(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}'+
      'float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(q);q*=2.03;a*=.5;}return s;}void main(){vec3 n=normalize(p);float h=n.y;vec3 col=mix(vec3(.80,.90,.98),vec3(.22,.52,.90),smoothstep(.0,.55,h));'+
      'vec2 q=n.xz/(h+.25)*2.2;float c=smoothstep(.52,.78,fb(q+vec2(3.,1.)))*smoothstep(.02,.25,h);col=mix(col,vec3(1.),c*.9);col=mix(col,vec3(.93,.95,.98),smoothstep(.08,-.02,h));gl_FragColor=vec4(col,1.);}'})));
  const floorT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#8c7f6c';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=-1;x<9;x++){const o=(y%2)*32,l=58+Math.random()*12,hue=32+Math.random()*10;
      g.fillStyle=`hsl(${hue},${14+Math.random()*10}%,${l}%)`;g.fillRect(x*64+o+3,y*64+3,58,58);g.fillStyle=`hsla(${hue},20%,${l-12}%,.35)`;g.fillRect(x*64+o+3,y*64+50,58,11);
      if(Math.random()<.25){g.strokeStyle='#5f5446aa';g.lineWidth=1.5;g.beginPath();let cx=x*64+o+10+Math.random()*40,cy=y*64+8;g.moveTo(cx,cy);for(let k=0;k<4;k++){cx+=Math.random()*14-7;cy+=10+Math.random()*6;g.lineTo(cx,cy)}g.stroke()}}},[12,12]);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),toon({map:floorT}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
  for(const [r,c,o] of [[5.6,0xffffff,.28],[6,0xffd27a,.22]]){const m=new THREE.Mesh(new THREE.RingGeometry(r,r+.07,128),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.012;S.add(m)}
  const brick=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7d6f5e';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=-1;x<5;x++){const o=(y%2)*32,l=60+Math.random()*14;
      g.fillStyle=`hsl(${30+Math.random()*12},${12+Math.random()*10}%,${l}%)`;g.fillRect(x*64+o+2,y*32+2,60,28);g.fillStyle=`hsla(30,15%,${l-15}%,.4)`;g.fillRect(x*64+o+2,y*32+24,60,6)}},[3,1]);
  const stone=toon({map:brick}),dark=toon({color:0x3a3d52}),red=toon({color:0xc8283c}),gold=toon({color:0xe7b44c});
  const C0=V(0,0,-1),Rw=19,H=4.6;
  const add=(geo,mat,x,y,z,ry=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=HIGH;m.receiveShadow=true;S.add(m);outline(m,1.3);return m};
  const N=30;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;if(Math.abs(Math.sin(a)+1)<.04)continue;/* a gap for the gate behind the enemies */
    const x=C0.x+Math.cos(a)*Rw,z=C0.z+Math.sin(a)*Rw,len=2*Math.PI*Rw/N+.05;const w=add(new THREE.BoxGeometry(len,H,1.3),stone,x,H/2,z,-a-Math.PI/2);
    for(const k of [-.33,.33]){const c=new THREE.Mesh(new THREE.BoxGeometry(len*.22,.7,1.3),stone);c.position.set(k*len,H/2+.35,0);w.add(c)}
    if(i%3===1){const bn=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.7),red);bn.position.set(0,H*.18,.67);w.add(bn);const st=new THREE.Mesh(new THREE.PlaneGeometry(.18,2.5),gold);st.position.set(0,H*.18,.68);w.add(st);
      const rod=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.4,6),dark);rod.rotation.z=Math.PI/2;rod.position.set(0,H*.18+1.38,.7);w.add(rod)}}
  /* the gate: two heavy posts and a dark arch behind the enemies */
  const gz=C0.z-Rw;for(const sd of [-1,1])add(new THREE.BoxGeometry(1.8,H+1.4,1.9),stone,sd*3.1,(H+1.4)/2,gz,0);add(new THREE.BoxGeometry(8,1.3,1.9),stone,0,H+.75,gz,0);
  add(new THREE.BoxGeometry(4.6,H,.4),toon({color:0x4a3a2e}),0,H/2,gz-.7,0);
  for(const a of [-2.3,-.85,.85,2.3,Math.PI/2]){const x=C0.x+Math.cos(a)*(Rw+.4),z=C0.z+Math.sin(a)*(Rw+.4),th=H+4.5;
    add(new THREE.CylinderGeometry(1.7,1.9,th,18),stone,x,th/2,z);add(new THREE.ConeGeometry(2.15,2.8,18),dark,x,th+1.4,z);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1,.6),red);f.position.set(x+.55,th+3.2,z);S.add(f);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.4,5),dark);pole.position.set(x,th+2.9,z);S.add(pole)}
  /* braziers on the edge of the field */
  for(const [x,z] of [[-8.5,-7],[8.5,-7],[-9.5,3.5],[9.5,3.5]]){add(new THREE.CylinderGeometry(.35,.22,1.1,10),dark,x,.55,z);const f=glowSprite(0xffa44a,1.4,1.6);f.position.set(x,1.35,z);S.add(f)}}
/* ---------- models ---------- */
const loader=new GLTFLoader();
async function loadModel(name){const J=await (await fetch('models/'+name+'.gltf')).json();
  const b64=J.buffers[0].uri.split(',')[1],bs=atob(b64),bin=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)bin[i]=bs.charCodeAt(i);
  delete J.buffers[0].uri;J.buffers[0].byteLength=bin.length;const js=new TextEncoder().encode(JSON.stringify(J));const jl=Math.ceil(js.length/4)*4,bl=Math.ceil(bin.length/4)*4;
  const out=new Uint8Array(12+8+jl+8+bl),dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);
  dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);out.fill(32,20,20+jl);out.set(js,20);dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);out.set(bin,28+jl);
  return new Promise((ok,fail)=>loader.parse(out.buffer,'models/',ok,fail)).then(g=>{addFingers(THREE,g.scene);smoothNormals(THREE,g.scene);return g})}
/* three.js reads a clip's userData as a JSON string: a clip file that stores it as an object would fail to load, so drop it */
const clipJSON=n=>fetch('data/anims/'+n+'.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&typeof j.userData!=='string')delete j.userData;return j}).catch(()=>null);
const noPos=c=>{c=c.clone();c.tracks=c.tracks.filter(t=>!t.name.endsWith('.position'));return c};
/* heroes with their own 3D model; everyone else uses a stand-in body in their colours until their model is made */
/* weapons in the heroes' hands (js/gear.js): toon metal with the same ink line as the bodies */
const GEARK=makeGear(THREE,{metal:()=>toon({color:0xc9cede}),dark:()=>toon({color:0x2b2634}),gold:()=>toon({color:0xe8b64e}),glow:(c,k,o)=>glowM(c,k,o),ink:m=>{if(m.material.isMeshToonMaterial)outline(m,1.2)}});
const OWN={Kael:'kael'};
/* heroes with their own rigged model (models/<file>.gltf). idle: a shared idle clip (data/anims) or one of the model's clips.
   moves: clip, speed, and optionally a start/end in seconds to use only part of a long clip */
const HEROES={
  Veyra:{file:'veyra2',json:['veyra_idle','veyra_v_fire','veyra_v_gunplay'],moves:{basic:['v_fire',1.1],active:['v_fire',.8],ult:['Forward_Roll_and_Fire',1.35]}},
  Biozen:{file:'biozen',json:['kael_idle'],moves:{basic:['mage_soell_cast',1.4],active:['mage_soell_cast_7',1.3],ult:['_360_Power_Spin_Jump',1.25]}},
  Elys:{file:'elys',json:['veyra_idle','elys_lash'],moves:{basic:['e_lash',1.2],active:['mage_soell_cast_7',1.15],ult:['mage_soell_cast_5',1.1,3.0,6.0],pose:{active:['mage_soell_cast_4',.9],ult:['mage_soell_cast_7',.8]}}},
  /* Mira casts star magic: spell clips made for Kael's body (data/anims/mira_*), retargeted onto her model like the idle */
  Mira:{file:'mira',json:['kael_idle','mira_spark','mira_quasar','mira_nova'],moves:{basic:['m_spark',1.35],active:['m_quasar',1.1],ult:['m_nova',1.0],pose:{active:['Phantom_Dance',1.3],ult:['Phantom_Dance',1.0]}}},
  Nyx:{file:'nyx',json:['veyra_idle','nyx_order'],moves:{basic:['mage_soell_cast_4',1.4],active:['mage_soell_cast_6',1.1],ult:['n_order',1.0],pose:{active:['mage_soell_cast_4',.9],ult:['mage_soell_cast_6',.8]}}},
  Riven:{file:'riven',json:['kael_idle','riven_saw'],moves:{basic:['r_saw',1.25],active:['Weapon_Combo_2',1.6],ult:['Axe_Spin_Attack',1.0],pose:{active:['Axe_Spin_Attack',.8],ult:['Heavy_Hammer_Swing',.7]}}},
  Toran:{file:'toran',idle:'Combat_Stance',moves:{basic:['Double_Combo_Attack',1.4],active:['Double_Combo_Attack',.95],ult:['Triple_Combo_Attack',1.25],pose:{active:['Chest_Pound_Taunt',1.4],ult:['Chest_Pound_Taunt',1.1]}}}};
/* keep the hips' height but pin them in place, so a clip never walks the hero off their spot */
function inPlace(c,rest){c=c.clone();c.tracks=c.tracks.filter(t=>!t.name.endsWith('.position')||/Hips\.position$/.test(t.name));
  for(const t of c.tracks)if(t.name.endsWith('.position')){const v=t.values,x0=rest?rest.x:v[0],z0=rest?rest.z:v[2];for(let i=0;i<v.length;i+=3){v[i]=x0;v[i+2]=z0}}return c}
const LOADING={};
function needHero(n){const H=HEROES[n];if(!H||BASE[n]||LOADING[n])return;LOADING[n]=(async()=>{
  const g=await loadModel(H.file);const L=await Promise.all((H.json||[]).map(clipJSON));
  while(!BASE.kael||!BASE.veyra)await new Promise(r=>setTimeout(r,100));
  /* shared clips were made for Kael's or Veyra's body: retarget them as changes from that body's rest pose onto this one's */
  const restOf=sc=>{const m={};sc.traverse(o=>{if(o.isBone)m[o.name]=o.quaternion.clone()});return m};const tgt=restOf(g.scene);
  const clips=L.filter(Boolean).map((j,i)=>{if(j.body===H.file){const c=noPos(THREE.AnimationClip.parse(j));c.userData={hip:j.hipY};return c}const src=restOf(BASE[(H.json[i]||'').startsWith('veyra')?'veyra':'kael'].scene);const c=noPos(THREE.AnimationClip.parse(j));
    const qs=new THREE.Quaternion(),qa=new THREE.Quaternion();
    for(const t of c.tracks){const bone=t.name.split('.')[0],sb=src[bone],tb=tgt[bone];if(!sb||!tb||/Shoulder|Arm|Hand/.test(bone))continue;/* arms copy as they are; body and legs retarget */const inv=sb.clone().invert(),v=t.values;
      for(let k=0;k<v.length;k+=4){qs.fromArray(v,k);qa.copy(tb).multiply(inv).multiply(qs);qa.toArray(v,k)}}
    c.userData={hip:j.hipY};return c});
  let hip0=null;g.scene.traverse(o=>{if(o.isBone&&/Hips$/.test(o.name)&&!hip0)hip0=o.position.clone()});
  for(const a of g.animations){if(a.name==='Running'){clips.push(noPos(a));continue}let c=inPlace(a,hip0);
    const mv=Object.values(H.moves).find(m=>m[0]===a.name);if(mv&&mv[3]){c=THREE.AnimationUtils.subclip(c,a.name,Math.round((mv[2]||0)*30),Math.round(mv[3]*30),30)}
    if(H.idle===a.name){c=c.clone();c.name='idle'}clips.push(c)}
  let tex=null;g.scene.traverse(o=>{if(o.isMesh&&!tex)tex=o.material.map});
  g.scene.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(g.scene,true),h=bb.max.y-bb.min.y;
  BASE[n]={scene:g.scene,clips,tex,scale:h>.3?HERO_H3/h:1};MOVES[n]=H.moves})().catch(e=>{console.error('model '+n,e);LOADING[n]='failed'})}
B3D.need=names=>names.forEach(n=>{needHero(n);needX(n)});
function addX(n,mixer,A){if(Array.isArray(XC[n]))for(const c of XC[n])if(!A[c.name])A[c.name]=mixer.clipAction(c);return Array.isArray(XC[n])}
const FEMALE=new Set(['Veyra','Elys','Azhara','Graviss','Nyx','Rinael']);
const BASE={};let gunBase=null;
function hueOf(hex){const c=new THREE.Color(hex),h={};c.getHSL(h);return h.h*360}
function recolor(img,{hue,sat=1,light=1,white=1}){const W=HIGH?1024:512,c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');g.drawImage(img,0,0,W,W);const d=g.getImageData(0,0,W,W),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i]/255,gg=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=(mx+mn)/2,dl=mx-mn;let h=0,s=0;
    if(dl>1e-4){s=dl/(1-Math.abs(2*l-1)+1e-6);h=mx===r?((gg-b)/dl)%6:mx===gg?(b-r)/dl+2:(r-gg)/dl+4;h*=60;if(h<0)h+=360}
    let nh=h,ns=s,nl=l;if(h>235&&h<320&&s>.12){nh=hue;ns=Math.min(1,s*sat);nl=l*light}else if(s<.14&&l>.55){nl=l*white}else continue;
    const C2=(1-Math.abs(2*nl-1))*ns,X=C2*(1-Math.abs((nh/60)%2-1)),m=nl-C2/2,k=Math.floor(nh/60)%6,T=[[C2,X,0],[X,C2,0],[0,C2,X],[0,X,C2],[X,0,C2],[C2,0,X]][k];
    p[i]=(T[0]+m)*255;p[i+1]=(T[1]+m)*255;p[i+2]=(T[2]+m)*255}
  g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=MAXANI;return t}
async function loadAssets(){
  const [kg,vg,rg]=await Promise.all([loadModel('kael'),loadModel('veyra'),loadModel('veyra_rifle').catch(()=>null)]);
  const names={kael:['idle','punch','magic','cast'],veyra:['idle','v_fire','v_gunplay']};
  for(const [key,g] of [['kael',kg],['veyra',vg]]){const L=await Promise.all(names[key].map(n=>clipJSON(key+'_'+n)));const clips=L.filter(Boolean).map(j=>{const c=THREE.AnimationClip.parse(j);c.userData={hip:j.hipY};return c});
    const run=g.animations.find(a=>a.name==='Running');if(run)clips.push(noPos(run));
    let tex=null;g.scene.traverse(o=>{if(o.isMesh&&!tex)tex=o.material.map});BASE[key]={scene:g.scene,clips,tex}}
  if(rg){gunBase=rg.scene;gunBase.traverse(o=>{if(o.isMesh){o.geometry.computeVertexNormals();o.material=heroMat({vertexColors:true,side:THREE.DoubleSide},0xf4ffb0,.3)}})}}

/* ---------- unit views ---------- */
const VIEWS=new Map();
function prep(root,map,rim,ink=0x120c26){const mats=[];root.traverse(o=>{if(o.isMesh){const m=heroMat({map:map||o.material.map,side:THREE.DoubleSide},rim,.45);if(m.map)m.map.anisotropy=MAXANI;o.material=m;mats.push(m);o.castShadow=HIGH;o.frustumCulled=false}});
  const L=[];root.traverse(o=>{if(o.isSkinnedMesh)L.push(o)});L.forEach(o=>outline(o,1.7,ink));return mats}
const TEXCACHE={};
/* ---------- fingers: a hand pose built from each hand's own finger bones (models that have them), for clips that leave the fingers straight ----------
   each finger joint bends toward the palm about its own axis, found once in the bind pose; the thumb bends less */
const GRIP={Toran:'grip',Veyra:'grip',Elys:'grip',Kairo:'fist',Kael:'fist',Riven:'grip',Dargan:'grip',Rinael:'grip',Azhara:'grip',Umbrix:'grip',Mira:'soft',Nyx:'soft',Biozen:'soft',Graviss:'soft'};
const GRIPA={fist:[[1.45,1.6,1.1],[.55,.65,.5]],grip:[[1.2,1.4,1.0],[.45,.55,.4]],soft:[[.3,.45,.35],[.12,.18,.12]],claw:[[.55,.75,.5],[.3,.35,.25]],open:[[.18,.25,.2],[.1,.12,.1]]};
function fingerRig(root,mode){const out=[];root.updateMatrixWorld(true);const P=o=>o.getWorldPosition(V()),hips=root.getObjectByName('mixamorigHips');if(!hips)return null;const hx=P(hips);
  for(const side of ['Right','Left']){const h=root.getObjectByName('mixamorig'+side+'Hand');if(!h)continue;const hp=P(h);
    /* bodies without finger bones: the chains js/hands.js added (fingers bend as one, thumb on its own) */
    const mt=h.userData.mit;if(mt){const get=nm=>root.getObjectByName(nm);
      mt.f.forEach((nm,k)=>{const b=get(nm);if(b)out.push({b,bind:b.quaternion.clone(),ax:V().fromArray(mt.fax),k,thumb:false,q:new THREE.Quaternion(),tq:new THREE.Quaternion()})});
      if(mt.tax)mt.t.forEach((nm,k)=>{const b=get(nm);if(b)out.push({b,bind:b.quaternion.clone(),ax:V().fromArray(mt.tax),k,thumb:true,q:new THREE.Quaternion(),tq:new THREE.Quaternion()})});
      out.push({b:h,bind:h.quaternion.clone(),ax:V().fromArray(mt.fax),k:0,wr:true,q:new THREE.Quaternion(),tq:new THREE.Quaternion()});continue}
    const ch=h.children.filter(c=>c.isBone).map(c=>{const L=[c];while(L.length<4){const n=L[L.length-1].children.find(x=>x.isBone);if(!n)break;L.push(n)}return L}).filter(L=>L.length>=2);if(ch.length<4)continue;
    const base=ch.map(L=>P(L[0])),th=base.reduce((b,p,i)=>p.distanceTo(hp)<base[b].distanceTo(hp)?i:b,0),oth=ch.map((_,i)=>i).filter(i=>i!==th);
    const f=oth.reduce((a,i)=>a.add(base[i]),V()).multiplyScalar(1/oth.length).sub(hp);
    const far=oth.reduce((b,i)=>base[i].distanceTo(base[th])>base[b].distanceTo(base[th])?i:b,oth[0]),near=oth.reduce((b,i)=>base[i].distanceTo(base[th])<base[b].distanceTo(base[th])?i:b,oth[0]);
    const n=V().crossVectors(f,V().subVectors(base[near],base[far])).normalize();if(n.dot(V(hx.x,hp.y,hp.z).sub(hp))<0)n.negate();
    ch.forEach((L,i)=>{for(let k=0;k<Math.min(3,L.length);k++){const b=L[k],d=k+1<L.length?P(L[k+1]).sub(P(b)):P(b).sub(P(L[k-1]));
      const wq=b.getWorldQuaternion(new THREE.Quaternion()).invert(),ax=V().crossVectors(d,n).normalize().applyQuaternion(wq);
      out.push({b,bind:b.quaternion.clone(),ax,k,thumb:i===th,q:new THREE.Quaternion(),tq:new THREE.Quaternion()})}});
    /* the wrist bends about the same line the knuckles do: + toward the palm, - back */
    out.push({b:h,bind:h.quaternion.clone(),ax:V().crossVectors(f,n).normalize().applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()).invert()),k:0,wr:true,q:new THREE.Quaternion(),tq:new THREE.Quaternion()})}
  if(!out.length)return null;out.mode=null;out.base=GRIPA[mode]?mode:'soft';handShape(out,out.base,1);return out}
/* a hand shape: finger curl [fingers k0..k2],[thumb k0..k2] and the wrist bend.
   claw: fingers half-closed and the wrist bent back, palms up, for spells and summons */
const WRIST={fist:0,grip:0,soft:0,claw:-.55,open:-.25};
const CLIPHAND={cast:'claw',magic:'claw',m_spark:'claw',m_quasar:'claw',m_nova:'claw',g_field:'claw',g_raise:'claw',g_collapse:'claw',a_call:'claw',a_dominion:'claw'};
const _hq=new THREE.Quaternion();
function handShape(F,mode,k){const A=GRIPA[mode]||GRIPA.soft;for(const f of F){_hq.setFromAxisAngle(f.ax,f.wr?WRIST[mode]||0:A[f.thumb?1:0][f.k]);if(k>=1)f.q.copy(_hq);else f.q.slerp(_hq,k)}}
/* how much of the pose now playing comes from clips that move the fingers themselves */
const FTR=new WeakMap();
/* per clip: [moves the fingers, moves the wrists] */
function fingW(v){let w=0,ww=0;for(const a of v.mixer._actions){if(!a.isRunning())continue;const c=a.getClip();let h=FTR.get(c);
    if(h===undefined){const fn=new Set(v.fing.filter(f=>!f.wr).map(f=>f.b.name)),hn=new Set(v.fing.filter(f=>f.wr).map(f=>f.b.name)),tn=c.tracks.map(t=>t.name.split('.')[0]);h=[tn.some(n=>fn.has(n)),tn.some(n=>hn.has(n))];FTR.set(c,h)}
    const e=a.getEffectiveWeight();if(h[0])w+=e;if(h[1])ww+=e}return [Math.min(1,w),Math.min(1,ww)]}
/* the hand shape follows the clip now playing (CLIPHAND), easing between shapes; clips that animate the fingers or wrists themselves win */
function fingers(v){const F=v.fing,[w,ww]=fingW(v);const nm=v.act&&v.act.getClip().name,mode=CLIPHAND[nm]||F.base;
  if(F.mode!==mode){F.mode=mode;F.blend=0}if(F.blend<1){F.blend=Math.min(1,F.blend+.12);handShape(F,mode,F.blend<1?.18:1)}
  for(const f of F){f.tq.copy(f.bind).multiply(f.q);const k=f.wr?ww:w;if(k>.001)f.b.quaternion.slerp(f.tq,1-k);else f.b.quaternion.copy(f.tq)}}
function heroView(u,sc=S){const n=u.name,col=C[n].c;
  if(n==='Bombo')return bomboView(u,sc);
  if(HEROES[n])needHero(n);const mine=HEROES[n]&&BASE[n];
  const own=mine?n:OWN[n],key=own||(FEMALE.has(n)?'veyra':'kael'),B_=BASE[key];
  const root=skClone(B_.scene);let map=null;
  if(!own){map=TEXCACHE[n]||(TEXCACHE[n]=recolor(B_.tex.image,{hue:hueOf(col),sat:1.1,light:1}))}
  const mats=prep(root,map,new THREE.Color(col).lerp(new THREE.Color(0xffffff),.45).getHex());sc.add(root);
  const mixer=new THREE.AnimationMixer(root),A={};for(const c of B_.clips)A[c.name]=mixer.clipAction(c);needX(n);addX(n,mixer,A);
  const v={u,root,mats,mixer,A,act:null,key,hero:true,h:HERO_H3,bones:{},pend:null,last:V(),spd:0,yaw:Math.PI,s0:B_.scale||1,standin:HEROES[n]&&!mine?n:null};root.scale.setScalar(v.s0);
  root.traverse(o=>{if(o.isBone)v.bones[o.name.replace('mixamorig','')]=o});v.fing=fingerRig(root,GRIP[n]||'soft');
  if(GEAR[n])v.gear=GEARK.attach(root,v.bones,GEAR[n],col,sc);
  if(n==='Veyra'&&gunBase){v.gun=gunBase.clone();v.gun.scale.setScalar(.95);sc.add(v.gun)}
  play(v,'idle',{fade:0});v.mixer.setTime(Math.random()*3);return v}
function play(v,n,{fade=.2,ts=1,once=false}={}){const a=v.A[n];if(!a)return false;if(v.act===a&&!once){a.timeScale=ts;return true}
  if(v.act&&v.act!==a)v.act.fadeOut(fade);a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);a.clampWhenFinished=once;a.timeScale=ts;a.setEffectiveWeight(1);a.fadeIn(v.act?fade:0).play();v.act=a;v.once=once;return true}
/* Bombo: a walking bomb with a lit fuse */
function bomboView(u,sc=S){const g=new THREE.Group();sc.add(g);const body=heroMat({color:0x2a2238},0xff8a3a,.6);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.42,24,18),body);b.position.y=.55;g.add(b);outline(b,1.8);
  const face=new THREE.Mesh(new THREE.CircleGeometry(.2,24),glowM(0xff8a2a,2));face.position.set(0,.6,.41);g.add(face);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.14,12),heroMat({color:0x6a6480}));cap.position.y=1.0;g.add(cap);
  const fuse=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,16,Math.PI),heroMat({color:0xc8b48a}));fuse.position.set(.1,1.1,0);g.add(fuse);
  const spark=glowSprite(0xffc66d,.35,2.5);spark.position.set(.22,1.12,0);g.add(spark);
  for(const s of [-1,1]){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.12,4,8),body);f.position.set(s*.2,.12,0);g.add(f)}
  return{u,root:g,mats:[body],hero:true,h:1.15,bones:{},yaw:Math.PI,last:V(),spd:0,spark,mixer:null,A:{}}}

/* enemies: six silhouettes, coloured by each enemy */
function enemyView(u){const g=new THREE.Group(),c=u.col||'#ff7a3d',look=u.look||'hound';
  const mat=heroMat({color:0x2c2546},c,.7),plate=heroMat({color:0x4a3f6e},c,.5),acc=glowM(c,2.4);const mats=[mat,plate];
  const add=(m,p,r,s)=>{if(p)m.position.set(...p);if(r)m.rotation.set(...r);if(s)m.scale.set(...s);g.add(m);m.castShadow=HIGH;if(m.material!==acc&&m.material.isMeshToonMaterial)outline(m,1.5,0x0d0818);return m};
  let fly=0;
  if(look==='hound'){add(new THREE.Mesh(new THREE.CapsuleGeometry(.27,.62,6,16),mat),[0,.76,0],[0,0,Math.PI/2]);
    const hd=new THREE.Group();hd.position.set(.62,.98,0);g.add(hd);const sk=new THREE.Mesh(new THREE.SphereGeometry(.24,18,12),mat);sk.scale.set(1.15,.92,.95);hd.add(sk);outline(sk,1.5,0x0d0818);
    for(const s of [1,-1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,4),acc);ear.position.set(-.04,.27,.11*s);hd.add(ear);const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),glowM(0xff2a4a,3));eye.position.set(.22,.05,.1*s);hd.add(eye)}
    for(const [x,z] of [[-.36,.17],[-.36,-.17],[.34,.17],[.34,-.17]])add(new THREE.Mesh(new THREE.CapsuleGeometry(.06,.42,4,8),mat),[x,.3,z]);
    for(let k=0;k<4;k++)add(new THREE.Mesh(new THREE.OctahedronGeometry(.1),acc),[-.34+k*.19,1.13,0],null,[1,1.6,1]);g.userData.head=hd}
  else if(look==='crawler'){add(new THREE.Mesh(new THREE.SphereGeometry(.55,24,14,0,Math.PI*2,0,Math.PI/2),plate),[0,.4,0],null,[1.2,.9,1]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(.66,.7,.16,24),mat),[0,.4,0]);add(new THREE.Mesh(new THREE.BoxGeometry(.1,.08,.7),acc),[.62,.56,0]);
    for(let i=0;i<6;i++){const s=i<3?1:-1,k=i%3,leg=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.55,4,8),mat);leg.position.set(-.35+k*.35,.25,s*.62);leg.rotation.set(s*.9,0,0);add(leg)}}
  else if(look==='wisp'){fly=.75;const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,2),glowM(c,1.6));core.position.y=fly+.35;g.add(core);
    const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(.8),wireframe:true,transparent:true,opacity:.6}));shell.position.y=fly+.35;g.add(shell);
    for(let k=0;k<2;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(.62+k*.14,.02,6,64),acc);r.position.y=fly+.35;r.rotation.set(1.2+k*.5,k,0);g.add(r);(g.userData.rings=g.userData.rings||[]).push(r)}
    {const sp=glowSprite(c,1.6,1.1);sp.position.set(0,fly+.35,0);g.add(sp)}}
  else if(look==='brute'){add(new THREE.Mesh(new THREE.CapsuleGeometry(.42,.5,6,16),mat),[0,1,0],[0,0,.25]);add(new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),plate),[.28,1.55,0]);
    for(const s of [1,-1]){add(new THREE.Mesh(new THREE.CapsuleGeometry(.17,.7,4,10),mat),[.15,.85,s*.55],[s*.25,0,.4]);add(new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),plate),[.42,.42,s*.6]);add(new THREE.Mesh(new THREE.CapsuleGeometry(.14,.4,4,8),mat),[-.1,.32,s*.22])}
    for(let k=0;k<5;k++)add(new THREE.Mesh(new THREE.BoxGeometry(.04,.3,.04),acc),[.32,.8+k*.13,(k%2-.5)*.4],[0,0,.6])}
  else if(look==='sentinel'){add(new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,1.1,8),plate),[0,.75,0]);add(new THREE.Mesh(new THREE.BoxGeometry(.4,.3,.36),mat),[0,1.48,0]);
    add(new THREE.Mesh(new THREE.BoxGeometry(.06,.07,.3),acc),[.2,1.5,0]);add(new THREE.Mesh(new THREE.BoxGeometry(.1,1.1,.8),mat),[.45,.85,.35],[0,.3,0]);
    for(const s of [1,-1])add(new THREE.Mesh(new THREE.BoxGeometry(.32,.3,.32),plate),[0,1.35,s*.48]);add(new THREE.Mesh(new THREE.TorusGeometry(.5,.03,6,40),acc),[0,.2,0],[Math.PI/2,0,0])}
  else{fly=.6;/* genesis */const core=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),heroMat({color:0x1a1030,emissive:new THREE.Color(c),emissiveIntensity:.6},0xffffff,.8));core.position.y=fly+.5;core.scale.y=1.5;g.add(core);outline(core,1.8);
    for(let k=0;k<8;k++){const sh=new THREE.Mesh(new THREE.TetrahedronGeometry(.16),acc);const a=k/8*Math.PI*2;sh.position.set(Math.cos(a)*.95,fly+.5+Math.sin(a*2)*.2,Math.sin(a)*.95);g.add(sh);(g.userData.sh=g.userData.sh||[]).push(sh)}
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.75,.035,6,64),acc);halo.position.y=fly+1.45;halo.rotation.x=Math.PI/2;g.add(halo);{const sp=glowSprite(c,2.4,1);sp.position.set(0,fly+.5,0);g.add(sp)}}
  const base=new THREE.Mesh(new THREE.CircleGeometry(.75,32),new THREE.MeshBasicMaterial({color:c,map:softT,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));base.rotation.x=-Math.PI/2;base.position.y=.02;g.add(base);
  const s=(u.sz||1)*.82;g.scale.setScalar(s);S.add(g);
  return{u,root:g,mats,hero:false,h:EN_H3(u.sz||1),fly:fly*s,look,yaw:-Math.PI/2,last:V(),spd:0,mixer:null,A:{}}}
function viewOf(u){let v=VIEWS.get(u);if(!v){v=u.side==='P'?heroView(u):enemyView(u);VIEWS.set(u,v)}return v}
function dropView(u,v){GEARK.drop(v.gear);S.remove(v.root);if(v.gun)S.remove(v.gun);VIEWS.delete(u)}

/* actions from the battle rules: pick a 3D motion for the skill */
const MOVES={kael:{basic:['punch',1.3],active:['magic',1.4],ult:['cast',1.2]},veyra:{basic:['v_fire',1.1],active:['v_gunplay',1.2],ult:['v_fire',.55]},
  /* heroes on a stand-in body with their own extra clips (data/anims/<file>.json, made for Kael's body from the fighters' rigs) */
  Kairo:{basic:['k_upper',1.15],active:['k_combo',1.3],ult:['k_double',1.2],pose:{active:['k_taunt',1.25],ult:['k_stance',.9]}},
  Dargan:{basic:['d_smash',1.3],active:['d_spin',1.15],ult:['d_heavy',1.0],pose:{active:['cast',1.2],ult:['cast',.85]}},
  Rinael:{basic:['r_lunge',1.2],active:['r_spin',1.2],ult:['r_jump',1.05],pose:{active:['r_dance',1.2],ult:['r_spin',.8]}},
  Azhara:{basic:['a_flick',1.25],active:['a_ray',1.1],ult:['a_dominion',1.0],pose:{active:['a_call',1.2],ult:['a_call',.9]}},
  Graviss:{basic:['g_toss',1.35],active:['g_field',1.1],ult:['g_collapse',.95],pose:{active:['g_raise',1.1],ult:['g_raise',.8]}},
  Umbrix:{basic:['u_jab',1.25],active:['u_break',1.1],ult:['u_kill',1.15],pose:{active:['u_scan',1.2],ult:['u_scan',.9]}}};
/* the clip each hero holds while the camera shows them before an Active or Ultimate (falls back to the move's own clip) */
const POSE={kael:{active:['cast',1.2],ult:['cast',1.1]},Biozen:{active:['mage_soell_cast',1.1],ult:['mage_soell_cast_7',.95]},Veyra:{active:['v_gunplay',1.2],ult:['v_gunplay',1.05]},veyra:{active:['v_gunplay',1.2],ult:['v_gunplay',1.05]}};
/* when the blow lands, in seconds into each clip (from the hand speed of each clip), so hits wait for the swing */
const HITAT={punch:[.37],magic:[1.1],cast:[.63],k_upper:[.58],k_combo:[.36,.75,1.54,2.25],k_double:[.68,1.19],d_heavy:[1.52],d_smash:[1.22],d_spin:[.91],d_combo:[1.14,1.99,3.01],r_lunge:[.54],r_saw:[.34,1.19],e_lash:[.55],u_jab:[.25,1.04],v_fire:[.25],v_gunplay:[.9],
  r_thrust:[1.0],r_spin:[.83,1.17,1.53],r_jump:[1.2],a_flick:[.6],a_ray:[1.87],a_dominion:[.8,1.5],
  mage_soell_cast:[.6],mage_soell_cast_7:[.8,1.87],_360_Power_Spin_Jump:[.73,1.0,1.2,2.0],
  g_toss:[.5],g_field:[.8],g_collapse:[.4,1.0,1.9],u_stab:[.9],u_break:[.68,1.19],u_kill:[.36,.75,1.54,2.25],
  m_spark:[.6],m_quasar:[.8,1.87],m_nova:[.83,1.37,1.97],n_order:[.27,1.0,1.9],
  mage_soell_cast_4:[.5],mage_soell_cast_6:[.8,1.5],mage_soell_cast_5:[.4,1.0,1.9,2.77],
  Heavy_Hammer_Swing:[1.53],Weapon_Combo_2:[1.13,2.0,3.03],Axe_Spin_Attack:[.33,.93,1.03],
  Double_Combo_Attack:[.63,1.2],Triple_Combo_Attack:[.37,.77,1.53,2.27]};
const XCLIP={Kairo:['kairo_upper','kairo_combo','kairo_double','kairo_stance','kairo_taunt'],Dargan:['dargan_smash','dargan_heavy','dargan_spin','dargan_combo'],
  Rinael:['rinael_lunge','rinael_spin','rinael_dance','rinael_jump'],Azhara:['azhara_flick','azhara_ray','azhara_dominion','azhara_call'],
  Graviss:['graviss_toss','graviss_field','graviss_collapse','graviss_raise'],Umbrix:['umbrix_jab','umbrix_break','umbrix_scan','umbrix_kill']};const XC={};
function needX(n){if(!XCLIP[n]||XC[n])return;XC[n]=Promise.all(XCLIP[n].map(clipJSON)).then(L=>XC[n]=L.filter(Boolean).map(j=>{const c=THREE.AnimationClip.parse(j);c.userData={hip:j.hipY};return c})).catch(()=>XC[n]=[])}
const movesOf=v=>MOVES[v.u.name]||MOVES[v.key]||{};
/* skill → NU VFX Studio effect, from data/skill_vfx.json ("Name:kind": file in vfx/, kind = basic | active | ult); plays beside the skill, never holds it up */
let SVM=null;
B3D.skillVfx=async(u,kind,t)=>{if(!B3D.on||!B3D.fx||!B3D.fx.nu)return;try{if(!SVM)SVM=fetch('data/skill_vfx.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
  const fx=(await SVM)[u.name+':'+kind];if(fx)await B3D.fx.nu.play(fx,u,t,{targets:t&&typeof live==='function'?live(t.side):undefined})}catch(e){console.error('nu vfx',e)}};
B3D.isHero=u=>{const v=VIEWS.get(u);return !!(v&&v.hero&&v.mixer)};B3D.meters=(dx,dy)=>Math.hypot(dx/PXM,dy/30);
B3D.act=(u,kind)=>{const v=VIEWS.get(u);if(!v)return;if(v.hero&&v.key){const m=movesOf(v)[kind];if(m&&v.A[m[0]])v.pend={clip:m[0],ts:m[1],t:performance.now()};else{const f=MOVES[v.key]&&MOVES[v.key][kind];if(f)v.pend={clip:f[0],ts:f[1],t:performance.now()}}}else v.pop=1};
/* the skill's showing pose: played at once, while the camera is in front of the hero */
B3D.pose=(u,kind)=>{const v=VIEWS.get(u);if(!v||!v.hero||!v.mixer)return;const mv=movesOf(v),m=(mv.pose&&mv.pose[kind])||(POSE[u.name]||POSE[v.key]||{})[kind]||mv[kind];
  if(m&&v.A[m[0]]){v.pend=null;play(v,m[0],{once:true,ts:m[1],fade:.22})}};
/* seconds from the moment the attack clip starts until its blow lands (i: which blow); 0 off 3D */
B3D.hitAt=(u,kind,i=0)=>{const v=VIEWS.get(u);if(!B3D.on||!v||!v.hero)return 0;const m=movesOf(v)[kind];if(!m||!v.A[m[0]])return 0;const h=HITAT[m[0]];if(!h)return 0;return h[Math.min(i,h.length-1)]/(m[1]||1)};
/* waits until the attack clip has started and reached blow i (the hero may still be dashing in) */
B3D.waitHit=async(u,kind,i=0,max=2.2)=>{const v=VIEWS.get(u);const at=B3D.hitAt(u,kind,i);if(!at||!v)return;const t0=performance.now();
  for(;;){const m=movesOf(v)[kind],a=m&&v.A[m[0]];if(v.act===a&&!v.pend&&a.time*1>=at*(m[1]||1)-.02)return;if(performance.now()-t0>max*1000/(typeof TS==='function'?TS():1))return;await new Promise(r=>requestAnimationFrame(r))}};
/* a short passive cue (vfx/cue_<name>.json) on the hero, only when the passive actually fires */
B3D.cue=(u,name,t)=>{if(!B3D.on||!B3D.fx||!B3D.fx.nu)return;B3D.fx.nu.play('cue_'+name,u,t||u).catch(e=>console.error('cue',e))};
/* camera for the skill: Active = in front of the hero for the pose, then behind for the attack; Ultimate = wind-up push-in, then pull out behind */
B3D.intro=async(u,t,kind,opt)=>{if(!B3D.on||!B3D.fx||!B3D.fx.skillCam)return;B3D.pose(u,kind);try{await B3D.fx.skillCam(u,t,kind,opt||{})}catch(e){console.error('cam',e)}};

/* ---------- gun follows Veyra's hands ---------- */
const gm=new THREE.Matrix4(),gq=new THREE.Quaternion(),gx=V(),gy=V(),gz=V(),UP=V(0,1,0);
function placeGun(v,dt){const B_=v.bones;if(!B_.RightHand)return;v.root.updateMatrixWorld(true);
  const rh=B_.RightHand.getWorldPosition(V()),lh=B_.LeftHand.getWorldPosition(V()),rf=B_.RightForeArm.getWorldPosition(V());
  const clip=v.act?v.act.getClip().name:'',aim=clip==='v_fire'||(clip==='v_gunplay'&&rh.distanceTo(lh)<.65);
  const dir=(aim?lh.clone().sub(rh):rh.clone().sub(rf)).normalize();if(!aim&&clip!=='v_gunplay')dir.copy(V(0,-.45,.9).normalize().applyQuaternion(v.root.quaternion));
  gx.copy(dir).negate();const ref=Math.abs(dir.y)>.8?V(0,0,1).applyQuaternion(v.root.quaternion):UP;gz.crossVectors(gx,ref).normalize();gy.crossVectors(gz,gx).normalize();
  gq.setFromRotationMatrix(gm.makeBasis(gx,gy,gz));if(!v.gunInit){v.gun.quaternion.copy(gq);v.gunInit=1}else v.gun.quaternion.slerp(gq,1-Math.exp(-(aim?26:14)*dt));
  v.gun.position.copy(rh).sub(V(.12,-.06,0).multiplyScalar(.95).applyQuaternion(v.gun.quaternion))}

/* ---------- per-frame sync with the battle state ---------- */
function damp(a,b,k,dt){const d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*(1-Math.exp(-k*dt))}
const tmp=V();
function sync(dt,t){const units=[...B.P,...B.E];
  for(const [u,v] of VIEWS)if(!units.includes(u)||(v.standin&&BASE[v.standin]))dropView(u,v);
  for(const u of units){const v=viewOf(u);const r=v.root;
    const x=X3(u.x+(u.ox||0)),z=Z3(u.y+(u.oy||0)-(u.kb||0)*.8);tmp.set(x,0,z);
    v.spd=v.last.distanceTo(tmp)/Math.max(dt,1e-3);const dx=tmp.x-v.last.x,dz=tmp.z-v.last.z;v.last.copy(tmp);r.position.set(x,0,z);
    /* facing: toward where it moves, otherwise toward the other side */
    /* heroes face up the screen (away from the camera), enemies face down toward the camera */
    let want=v.hero?Math.PI:-Math.PI/2;const fv=v.hero&&u.ft&&VIEWS.get(u.ft);
    /* a hero who has run in keeps facing the foe through the strike */
    if(fv&&!u.run){const fp=fv.root.position;want=Math.atan2(fp.x-x,fp.z-z)}else if(v.spd>1.2)want=Math.atan2(dx,dz)+(v.hero?0:-Math.PI/2);v.yaw=damp(v.yaw,want,14,dt);r.rotation.y=v.yaw;
    const sq=u.sq||0;const baseS=v.hero?(v.s0||1):(u.sz||1)*.82;r.scale.set(baseS*(1+sq*.5),baseS*(1-sq),baseS*(1+sq*.5));
    if(!v.hero){/* idle motion */const ud=r.userData;if(v.fly)r.position.y=Math.sin(t*1.8+(u.bob||0))*.08;if(ud.rings)ud.rings.forEach((g,i)=>g.rotation.z+=dt*(1+i));if(ud.sh)ud.sh.forEach((g,i)=>{const a=t*.8+i/8*Math.PI*2;g.position.x=Math.cos(a)*.95;g.position.z=Math.sin(a)*.95;g.rotation.x+=dt*2});
      if(ud.head)ud.head.rotation.z=Math.sin(t*4+(u.bob||0))*.08;
      if(v.pop){v.pop=Math.max(0,v.pop-dt*3);r.position.y+=Math.sin(v.pop*Math.PI)*.25}
      if(!u.alive){v.dead=(v.dead||0)+dt;r.scale.multiplyScalar(Math.max(.01,1-v.dead*1.6));r.position.y-=v.dead*.6;r.visible=v.dead<.8}else{v.dead=0;r.visible=true}}
    else{if(!u.alive){r.rotation.z=Math.max(-1.4,(r.rotation.z||0)-dt*4)}else r.rotation.z=0;
      if(v.mixer){/* attack clip once the hero has stopped dashing */
        if(!v.xok&&XCLIP[u.name])v.xok=addX(u.name,v.mixer,v.A);
        /* the strike starts as the run slows down (u.arr), or once a hero who did not run has settled */
        if(v.pend&&!u.run&&(u.arr||(v.spd<.8&&performance.now()-v.pend.t>120))){play(v,v.pend.clip,{once:true,ts:v.pend.ts,fade:u.arr?.14:.18});v.pend=null;u.arr=0}
        if(u.run&&v.once){v.once=false}
        /* start blending back to idle a little before the attack clip ends, so the body never freezes on its last frame */
        if(v.once&&v.act){const d=v.act.getClip().duration,ts=Math.max(.2,v.act.timeScale||1);if(v.act.time>=d-.3*ts){v.once=false;play(v,'idle',{fade:.32})}}
        if(!v.once){v.run=u.run?true:v.run?v.spd>.9:v.spd>2.2;
          /* the run's steps keep pace with the ground it covers */
          if(v.run&&v.A.Running)play(v,'Running',{ts:Math.min(1.7,Math.max(.8,v.spd/3.7)),fade:u.run?.12:.18});else play(v,'idle',{fade:.3})}
        v.mixer.update(dt);if(v.fing)fingers(v);
        /* lean into a dash and settle back: a damped tilt of the spine on top of the clip */
        v.lean=(v.lean||0)+((v.run?Math.min(.22,v.spd*.03):0)-(v.lean||0))*(1-Math.exp(-8*dt));if(v.bones.Spine&&v.lean>.002)v.bones.Spine.rotation.x+=v.lean;const hip=v.act&&v.act.getClip().userData&&v.act.getClip().userData.hip;if(hip)r.position.y=Math.min(0,hip[Math.min(hip.length-1,Math.floor(v.act.time*30))]||0);
        if(u.hf>0&&v.bones.Spine)v.bones.Spine.rotation.x-=.35*u.hf
        if(v.gear)GEARK.tick(v.gear,dt)}
      if(u.jy)r.position.y+=-u.jy*HERO_H3/HERO_H2;
      if(v.spark)v.spark.material.opacity=.6+.4*Math.sin(t*20);
      if(v.gun){placeGun(v,dt)}}
    /* hit flash */
    const f=Math.min(1,(u.hf||0)*1.5);for(const m of v.mats){m.emissive.setRGB(f,f*.85,f);m.opacity=1}}
  if(B3D.fx)try{B3D.fx.auras(units,B.cur)}catch(e){fxOff(e)}
  const cu=B.cur&&VIEWS.get(B.cur);ringCur.visible=!!(cu&&cu.hero&&B.cur.alive);if(ringCur.visible){ringCur.position.set(cu.root.position.x,.03,cu.root.position.z);ringCur.scale.setScalar(1+Math.sin(t*5)*.06)}}

/* ---------- camera follows the 2D camera of fx.js ---------- */
const CAMS={look:V(-.6,1,0),pos:V(-1.2,2.5,9)};
function camUpdate(dt,t){const z=Math.max(.6,cam.z);/* fx.js camera: centre (cam.x,cam.y) in battle space, zoom cam.z */
  /* camera behind and above our row, looking up the field toward the enemies */
  const look=V(X3(cam.x)*.6,.9,THREE.MathUtils.clamp(Z3(cam.y)-(camera.aspect<1?2.6:.9),-4.5,2));const dist=(camera.aspect<.75?16.2:camera.aspect<1.2?14:10.5)/z;
  const pos=look.clone().add(V(0,.42,1).normalize().multiplyScalar(dist));
  let ov=null;try{ov=B3D.fx&&B3D.fx.camGet()}catch(e){fxOff(e)}if(ov){look.copy(ov.look);pos.copy(ov.pos)}
  const k=ov&&ov.cut?1:1-Math.exp(-(ov?7:6)*dt);CAMS.look.lerp(look,k);CAMS.pos.lerp(pos,k);camera.position.copy(CAMS.pos);camera.lookAt(CAMS.look);
  const sh=(typeof shakeA!=='undefined'?shakeA:0)*.012;if(sh>.001){const n=t*40;camera.translateX(Math.sin(n)*sh);camera.translateY(Math.sin(n*1.3+1)*sh)}
  const nsh=B3D.fx&&B3D.fx.nu&&B3D.fx.nu.shake;if(nsh)camera.position.add(nsh);
  /* a skill shot may tilt the frame (a dutch angle), eased in and out like the shot itself */
  CAMS.roll=(CAMS.roll||0)+(((ov&&ov.roll)||0)-(CAMS.roll||0))*(1-Math.exp(-6*dt));if(Math.abs(CAMS.roll)>.001)camera.rotateZ(CAMS.roll);
  camera.rotateZ(-(cam.r||0))}

/* ---------- 2D battle space → screen, fitted to the 3D view (fx.js draws effects with it) ---------- */
const pv=V();
function proj(x,y,z,w,h){pv.set(x,y,z).project(camera);return[(pv.x+1)/2*w,(1-pv.y)/2*h]}
B3D.affine=()=>{const st=$('stage'),w=st.clientWidth,h=st.clientHeight,P=[];
  for(const [u,v] of VIEWS){const ux=u.x+(u.ox||0),uy=u.y+(u.oy||0),X=X3(ux),Z=Z3(uy-(u.kb||0)*.8),top=v.hero?HERO_H2:127*(u.sz||1);
    P.push([ux,uy,...proj(X,0,Z,w,h)]);P.push([ux,uy-top,...proj(X,v.hero?HERO_H3:v.h+(v.fly||0),Z,w,h)])}
  if(P.length<3)return null;
  /* least squares for sx=a·x+b·y+c and sy=d·x+e·y+f */
  let M=[[0,0,0],[0,0,0],[0,0,0]],bx=[0,0,0],by=[0,0,0];
  for(const [x,y,sx,sy] of P){const r=[x,y,1];for(let i=0;i<3;i++){for(let j=0;j<3;j++)M[i][j]+=r[i]*r[j];bx[i]+=r[i]*sx;by[i]+=r[i]*sy}}
  const solve=(A,b)=>{const m=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<3;i++){let p=i;for(let k=i+1;k<3;k++)if(Math.abs(m[k][i])>Math.abs(m[p][i]))p=k;[m[i],m[p]]=[m[p],m[i]];const d=m[i][i]||1e-9;for(let k=i;k<4;k++)m[i][k]/=d;for(let r=0;r<3;r++)if(r!==i){const f=m[r][i];for(let k=i;k<4;k++)m[r][k]-=f*m[i][k]}}return m.map(r=>r[3])};
  const a=solve(M,bx),d=solve(M,by);return[a[0],a[1],a[2],d[0],d[1],d[2]]};

function fxOff(e){console.error('vfx off',e);B3D.fx=null;B3D.cine=false;window.nuErr&&nuErr('vfx: '+(e&&e.message))}
/* per-unit mapping for the 2D overlay: near units draw bigger than far ones, like the 3D view */
let LOCF=-1,LOC=null;
B3D.local=()=>{if(!camera)return null;const f=R?R.info.render.frame:0;if(LOC&&LOCF===f)return LOC;const st=$('stage'),w=st.clientWidth,h=st.clientHeight;LOC=new Map();LOCF=f;
  camera.updateMatrixWorld();for(const [u,v] of VIEWS){const ux=u.x+(u.ox||0),uy=u.y+(u.oy||0),p=v.root.position,top=v.hero?HERO_H2:127*(u.sz||1);
    const a=proj(p.x,0,p.z,w,h),b=proj(p.x,(v.hero?HERO_H3:v.h+(v.fly||0)),p.z,w,h);const s=Math.max(.05,Math.hypot(a[0]-b[0],a[1]-b[1])/top);
    LOC.set(u,[s,0,0,s,a[0]-s*ux,a[1]-s*uy,ux,uy])}return LOC};
/* ---------- loop ---------- */
let last=0;
function frame(ts){requestAnimationFrame(frame);
  const inBattle=typeof B!=='undefined'&&B&&!$('battle').classList.contains('hide');
  /* the WebGL view is made the first time a battle opens, not while the city is running */
  if(inBattle&&!R&&B3D.assets&&!B3D.failed){if(setup()){fit();B3D.ready=true}else B3D.failed=true}
  if(!inBattle||!B3D.ready||B3D.failed){if(B3D.on&&!inBattle){B3D.on=false}last=ts;return}
  B3D.on=true;cv3.style.display='block';
  const st=$('stage');if(cv3.width!==Math.round(st.clientWidth*R.getPixelRatio())||cv3.height!==Math.round(st.clientHeight*R.getPixelRatio()))fit();
  const DTM=B3D.dtMax||.05,dt=Math.min(DTM,(ts-last)/1000||0)*(typeof SPEED!=='undefined'?Math.min(SPEED,3):1)*(typeof slowF!=='undefined'?slowF:1),t=ts/1000;last=ts;
  sync(dt,t);if(B3D.fx)try{B3D.fx.update(Math.min(Math.max(.1,DTM),(ts-(B3D._fxl||ts))/1000)*(typeof SPEED!=='undefined'?Math.min(SPEED,3):1)*(typeof slowF!=='undefined'?slowF:1));}catch(e){fxOff(e)}B3D._fxl=ts;camUpdate(dt,t);dust.rotation.y+=dt*.02;composer.render(dt)}

/* ---------- turntable for the character screen ---------- */
let VW=null;
B3D.viewerStop=()=>{if(!VW)return;VW.stop=true;try{VW.r.dispose();VW.r.forceContextLoss()}catch(e){}VW=null};
B3D.viewer=(canvas,name)=>{B3D.viewerStop();if(!B3D.assets){setTimeout(()=>{if(canvas.isConnected)B3D.viewer(canvas,name)},500);return}
  let r;try{r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){return}
  r.setPixelRatio(Math.min(1.5,devicePixelRatio));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.NeutralToneMapping;
  const sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(28,1,.05,50);
  sc.add(new THREE.HemisphereLight(0x9c90ff,0x2a1c46,1.3));const k=new THREE.DirectionalLight(0xfff4ec,2.2);k.position.set(-2,4,5);sc.add(k);const rl=new THREE.DirectionalLight(0xc06bff,1.4);rl.position.set(3,3,-4);sc.add(rl);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(.9,48),new THREE.MeshBasicMaterial({color:new THREE.Color(C[name].c).multiplyScalar(.9),transparent:true,opacity:.35,depthWrite:false}));disc.rotation.x=-Math.PI/2;sc.add(disc);
  const v=heroView({name,side:'P'},sc);v.root.rotation.y=.35;
  const st={yaw:.35,drag:null,stop:false,r};VW=st;
  canvas.onpointerdown=e=>{st.drag=e.clientX;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(st.drag!=null){st.yaw+=(e.clientX-st.drag)*.012;st.drag=e.clientX}};canvas.onpointerup=canvas.onpointercancel=()=>{st.drag=null};
  let lt=performance.now();
  (function loop(t){if(st.stop||!canvas.isConnected){if(VW===st)B3D.viewerStop();return}requestAnimationFrame(loop);
    const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h&&(canvas.width!==Math.round(w*r.getPixelRatio())||canvas.height!==Math.round(h*r.getPixelRatio()))){r.setSize(w,h,false);cm.aspect=w/h;cm.updateProjectionMatrix();r.getDrawingBufferSize(OUTU.uRes.value)}
    if(v.standin&&BASE[v.standin]){B3D.viewer(canvas,name);return}
    const dt=Math.min(.05,(t-lt)/1000);lt=t;if(st.drag==null)st.yaw+=dt*.3;v.root.rotation.y=st.yaw;
    if(v.mixer){v.mixer.update(dt);if(v.fing)fingers(v);const hip=v.act&&v.act.getClip().userData&&v.act.getClip().userData.hip;v.root.position.y=hip?Math.min(0,hip[Math.min(hip.length-1,Math.floor(v.act.time*30))]||0):0}if(v.gun)placeGun(v,dt);if(v.gear)GEARK.tick(v.gear,dt);
    const H=v.h||1.7;cm.position.set(0,H*.62,H*2.35);cm.lookAt(0,H*.5,0);r.render(sc,cm)})(lt)};

mkGrads();
loadAssets().then(()=>{B3D.assets=true}).catch(e=>{console.error(e);B3D.failed=true});
requestAnimationFrame(frame);
