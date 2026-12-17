/* NEXT UNIVERSE – NU VFX runtime (v1)
   Plays an effect "recipe" (JSON made in NU VFX Studio) inside any Three.js scene.

   Use in the game:
     import {createVFX} from './nu_vfx.js';
     const fx = createVFX(scene, camera, {onFlash:(color,k)=>{...}, onHit:(i)=>{...}});
     // every frame:  fx.update(dt);  camera.position.add(fx.shake);   (add after your own camera move)
     const recipe = await (await fetch('vfx/storm.json')).json();
     await fx.play(recipe, {caster: feetPos, target: enemyFeetPos});   // resolves when the effect ends

   A recipe: {v:1, name, duration, hits:[seconds...], cues:[{t, n}], layers:[{type, at, start, life, size, speed,
     intensity, c1, c2, y, count, angle, spin, arc, ground, stagger}]}.  See LAYER_TYPES below.
   Several targets: play(recipe, {caster, target, targets:[...]}) – layers at "each" run once per target
   (one after another by "stagger" seconds); lock and tracers use every target.
   Per play: mods.onHit(i, recipe) at each hit time, mods.onCue(name, recipe) at each cue (sound, camera...). */
import * as THREE from 'three';

export const LAYER_TYPES = {
  charge:   {label:'รวมพลัง (อนุภาคพุ่งเข้าหา)', at:'caster', y:1.2, life:.9, size:1, count:70},
  aura:     {label:'ออร่าเปลวพลัง', at:'caster', y:0, life:1.2, size:1},
  ribbons:  {label:'สายพลังพันเกลียว', at:'caster', y:0, life:1.4, size:1, count:5},
  wave:     {label:'คลื่นพลังพุ่งไปหาศัตรู', at:'path', y:.1, life:.7, size:1.6},
  orb:      {label:'ลูกพลังพุ่ง', at:'path', y:1.2, life:.6, size:.8, arc:1.2},
  beam:     {label:'ลำแสง', at:'path', y:1.2, life:.9, size:1},
  slash:    {label:'รอยฟันพลัง', at:'target', y:1.1, life:.38, size:1.8, angle:-.5},
  burst:    {label:'ระเบิดพลังกระจาย', at:'target', y:1.1, life:.6, size:2.6},
  rays:     {label:'แสงแฉก', at:'target', y:1.1, life:.7, size:4},
  vortex:   {label:'วังวนพลัง', at:'target', y:.05, life:1.2, size:3, ground:true, spin:1},
  pillar:   {label:'เสาพลังปะทุจากพื้น', at:'target', y:0, life:.9, size:1.2},
  sparks:   {label:'ประกายไฟแตกกระจาย', at:'target', y:1.1, life:.9, size:1, count:120},
  embers:   {label:'ละอองพลังลอยขึ้น', at:'target', y:0, life:1.6, size:1, count:60},
  lightning:{label:'สายฟ้า', at:'target', y:0, life:.6, size:1, count:3},
  blood:    {label:'เลือดพุ่ง (ดีบัฟเสียเลือด)', at:'target', y:1.2, life:1.1, size:1, count:14},
  dizzy:    {label:'ดาวหมุนหัว (มึนงง)', at:'target', y:1.85, life:2, size:1},
  reticle:  {label:'เป้าเล็งกริด HUD (แดง/เงิน)', at:'each', y:1.1, life:2, size:1.5, stagger:.12},
  lock:     {label:'เพชรล็อกเป้า + เส้นเชื่อม (ทุกเป้า)', at:'target', y:1.1, life:2, size:.6, stagger:.2},
  tracers:  {label:'กระสุนชุด (ยิงไล่ทุกเป้า)', at:'path', y:1.25, life:.9, size:1, count:12},
  lance:    {label:'กระสุนหอกพลังเจาะทะลุ', at:'path', y:1.2, life:1, size:1},
  crack:    {label:'รอยแตกเกราะแผ่รอบจุดกระทบ', at:'target', y:1.1, life:1.2, size:2.4},
  flash:    {label:'จอแฟลช', at:'target', y:0, life:.35, size:1},
  shake:    {label:'กล้องสั่น', at:'target', y:0, life:.45, size:1}
};
export const ANCHORS = {caster:'ตัวผู้ใช้สกิล', target:'ศัตรู', between:'กึ่งกลาง', path:'วิ่งจากผู้ใช้ไปศัตรู', each:'ทุกเป้าที่ล็อก (ทีละตัว)'};

const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}`;
const VS=`varying vec2 vUv;varying vec3 vP,vN,vV;void main(){vUv=uv;vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const F={
/* flame tongues rising around a body (open cylinder, uv.y = height) */
aura:`void main(){float h=vUv.y;vec2 q=vec2(vUv.x*9.+uSeed,h*2.6-uT*1.9);
  float n=fbm(q)*.8+fbm(q*2.1+vec2(3.,-uT*1.3))*.45;float fl=smoothstep(.3,.85,n-h*1.1+.3);
  float edge=pow(1.-abs(dot(vN,vV)),1.2);float a=fl*smoothstep(0.,.1,h)*(.45+.55*(1.-edge))*uK;
  vec3 c=mix(uC,uC2,smoothstep(.45,1.,fl+.15*(1.-h)));gl_FragColor=vec4(c*a*1.5,a);}`,
/* splash of energy that bursts outward and breaks up */
burst:`void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);
  float rays=fbm(vec2(an*2.6+uSeed,r*2.2-uP*2.5))*.55+fbm(vec2(an*7.+uSeed*2.,r*4.-uP*4.))*.3;
  float fr=.15+uP*.95;float body=smoothstep(fr,fr-.3,r-rays*.45);float hole=smoothstep(fr*.25,fr*.85,r-rays*.25);
  float a=body*mix(1.,hole,smoothstep(.15,.7,uP))*(1.-smoothstep(.55,1.,uP))*uK;
  vec3 c=mix(uC2,uC,smoothstep(.1,.75,r/fr));gl_FragColor=vec4(c*a*1.1,a);}`,
/* swirling vortex, no hard rim */
vortex:`void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);
  float sw=an+r*4.5-uT*3.*uSpin;float n=fbm(vec2(cos(sw),sin(sw))*1.6+vec2(r*3.-uT*.8,uSeed));float arms=smoothstep(.35,.85,n+.25*sin(sw*3.));
  float a=(arms*.9+smoothstep(.45,0.,r)*.9)*smoothstep(1.,.25,r)*uK;
  vec3 c=mix(uC,uC2,smoothstep(.55,0.,r)+arms*.25);gl_FragColor=vec4(c*a*1.4,a);}`,
/* flowing crescent that sweeps along its arc (ring sector, vP local) */
slash:`void main(){float A0=.25,A1=2.75;float an=atan(vP.y,vP.x),r=length(vP.xy);float k=clamp((an-A0)/(A1-A0),0.,1.),w=clamp((r-.7)/.3,0.,1.);
  float rev=smoothstep(uP*1.6+.05,uP*1.6-.2,k);float tail=smoothstep(uP*1.6-1.05,uP*1.6-.35,k);
  float n=fbm(vec2(k*9.-uT*7.+uSeed,w*3.));float body=smoothstep(.0,.55,1.-abs(w*2.-1.)-n*.55+.2)*smoothstep(0.,.08,k)*smoothstep(1.,.85,k);
  float a=body*rev*tail*uK;float core=smoothstep(.55,1.,1.-abs(w-.62)*2.6-n*.3);
  vec3 c=mix(uC,uC2,core);gl_FragColor=vec4(c*a*1.7,a);}`,
/* streaming ribbon: uv.x = age 0 new..1 old, uv.y = across */
trail:`void main(){float age=vUv.x,w=vUv.y;float n=fbm(vec2(age*6.-uT*5.+uSeed,w*2.5));
  float a=pow(1.-age,1.4)*smoothstep(0.,.3,w)*smoothstep(1.,.7,w)*(.55+.7*n)*uK;vec3 c=mix(uC,uC2,smoothstep(.35,1.,1.-abs(w*2.-1.))*(1.-age*.6));gl_FragColor=vec4(c*a*1.6,a);}`,
/* travelling energy wave: a bent sheet, uv.x across the wave, uv.y from front (1) to back (0) */
wave:`void main(){float x=vUv.x,y=vUv.y;float side=1.-abs(x*2.-1.);
  float n=fbm(vec2(x*5.+uSeed,y*3.-uT*6.))*.7+fbm(vec2(x*11.-uT*2.,y*7.-uT*9.))*.4;
  float front=smoothstep(.0,.35,y)*smoothstep(1.,.86,y);float streak=smoothstep(.35,.9,n+y*.35);
  float a=front*streak*smoothstep(0.,.35,side)*uK*(1.-smoothstep(.75,1.,uP));
  vec3 c=mix(uC,uC2,smoothstep(.6,1.,y+n*.3));gl_FragColor=vec4(c*a*1.8,a);}`,
/* beam: open cylinder, uv.y along, uv.x around */
beam:`void main(){float s=vUv.y;float n=fbm(vec2(vUv.x*6.+uSeed,s*10.-uT*14.))*.8+fbm(vec2(vUv.x*13.,s*25.-uT*24.))*.4;
  float edge=pow(abs(dot(vN,vV)),.8);float a=(edge*.9+.2)*smoothstep(.2,.8,n+edge*.6)*uK*smoothstep(0.,.04,s)*smoothstep(1.,.92,s);
  vec3 c=mix(uC,uC2,edge*edge+n*.2);gl_FragColor=vec4(c*a*1.8,a);}`,
/* HUD target grid: red segmented rings, ticks and brackets; silver grid, scan line and centre diamond */
reticle:`void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);vec2 q=abs(p);
  float ring=smoothstep(.03,.0,abs(r-.9))*step(.18,fract(an/6.28318*4.+uT*.15));
  float ring2=smoothstep(.012,.0,abs(r-.7))*step(.45,fract(an/6.28318*40.-uT*.4));
  float ax=min(q.x,q.y);float tick=smoothstep(.016,.0,ax)*(step(.3,r)*step(r,.5)+step(.84,r)*step(r,.98));
  float bx=smoothstep(.014,.0,abs(q.x-.6))*step(.42,q.y)*step(q.y,.6);float by=smoothstep(.014,.0,abs(q.y-.6))*step(.42,q.x)*step(q.x,.6);float brk=max(bx,by);
  vec2 g=abs(fract(p*4.+.5)-.5);float grid=smoothstep(.035,.0,min(g.x,g.y))*smoothstep(.55,.25,r)*.45;
  float scan=smoothstep(.05,.0,abs(p.y-(fract(uT*.8)*2.-1.)))*smoothstep(.6,.35,r)*.7;
  float dia=smoothstep(.025,.0,abs(q.x+q.y-.13))+smoothstep(.07,.0,q.x+q.y)*.8;
  float red=ring+tick+brk,sil=grid+ring2+scan+dia;float a=clamp(red+sil,0.,1.)*uK;
  vec3 c=(uC*red+uC2*sil)/max(.001,red+sil);gl_FragColor=vec4(c*a*1.7,a);}`,
/* lock-on diamond: outline, inner outline, flash fill (uP) */
diamond:`void main(){vec2 p=vUv*2.-1.;float d=abs(p.x)+abs(p.y);float o=smoothstep(.07,.0,abs(d-.8));float i2=smoothstep(.04,.0,abs(d-.52))*.8;
  float fill=smoothstep(.52,.3,d)*uP;float a=clamp(o+i2+fill,0.,1.)*uK;vec3 c=mix(uC,uC2,clamp(fill+i2*.4,0.,1.));gl_FragColor=vec4(c*a*1.7,a);}`,
/* spear-shaped energy round: uv.x tail(0)..tip(1), uv.y across */
lance:`void main(){float x=vUv.x,y=abs(vUv.y*2.-1.);float tip=clamp((1.-x)/.16,0.,1.);float body=mix(.18,1.,smoothstep(0.,.75,x));float w=min(tip,1.)*body*.9;
  float n=fbm(vec2(x*7.+uT*22.+uSeed,vUv.y*3.));float shape=smoothstep(w,w*.45,y);float core=smoothstep(w*.35,0.,y)*smoothstep(0.,.5,x);
  float a=clamp(shape*(.55+.6*n)+core,0.,1.)*uK;vec3 c=mix(uC,uC2,clamp(core+x*.3,0.,1.));gl_FragColor=vec4(c*a*1.9,a);}`,
/* radial armour cracks spreading from the impact point (uP growth, uF fade) */
crack:`uniform float uF;void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);float lines=0.;
  for(int k=0;k<2;k++){float N=k==0?9.:17.;float s=an/6.28318*N+uSeed*(1.+float(k));float id=floor(s),f=fract(s);
    float jit=(vn(vec2(id*3.1+float(k)*11.,r*6.))-.5)*.7+(vn(vec2(id*7.7,r*17.))-.5)*.3;float reach=(k==0?.55:.3)+(k==0?.45:.35)*h21(vec2(id,uSeed+float(k)));
    float d=abs(f-.5-jit*.35)*r*6.28318/N;float w=(k==0?.022:.012)*(1.-r*.7)+.004;float on=step(r,reach*uP)*(k==0?1.:step(.22,r));
    lines=max(lines,smoothstep(w,0.,d)*on*(k==0?1.:.7));}
  float glow=smoothstep(.3,0.,r)*(1.-uF)*.9;float shock=smoothstep(.04,0.,abs(r-uP*.95))*(1.-uP)*.8;
  float a=clamp(lines+glow+shock,0.,1.)*uK;vec3 c=mix(uC2,uC,clamp(uF*1.3+r*.3,0.,1.));gl_FragColor=vec4(c*a*1.8,a);}`,
/* god rays fanning from a point */
rays:`void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);
  float s=fbm(vec2(an*6.+uSeed,uT*.6))*.7+fbm(vec2(an*17.-uSeed,uT*1.3))*.5;float beams=pow(smoothstep(.45,1.,s),2.);
  float a=(beams*smoothstep(1.,.05,r)+smoothstep(.25,0.,r))*uK*sin(min(1.,uP)*3.14159);
  vec3 c=mix(uC,uC2,smoothstep(.6,0.,r));gl_FragColor=vec4(c*a*1.5,a);}`
};
const PVS=`attribute float aSize,aAlpha;attribute vec3 aCol;uniform float uPx;varying float vA;varying vec3 vC;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uPx/max(.1,-mv.z);vA=aAlpha;vC=aCol;gl_Position=projectionMatrix*mv;}`;
const PFS=`uniform float uHard;varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);
  float a=smoothstep(1.,.1,r)*vA;float core=smoothstep(.45,0.,r);if(uHard>.5){a=smoothstep(1.,.75,r)*vA;core=0.;}
  gl_FragColor=vec4(mix(vC,vec3(1.),core*.7)*(uHard>.5?1.:a*1.6),a);}`;

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease={out:k=>1-(1-k)*(1-k),in:k=>k*k,inOut:k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2};
const num=(v,d)=>Number.isFinite(+v)?+v:d;

/* Clean up any recipe (from Claude, a file or the editor) so bad values never break the game. */
export function sanitize(r){
  const out={v:1,name:String(r&&r.name||'เอฟเฟกต์ใหม่').slice(0,60),layers:[],hits:[]};
  const L=Array.isArray(r&&r.layers)?r.layers:[];
  for(const l of L.slice(0,32)){if(!l||!LAYER_TYPES[l.type])continue;const d=LAYER_TYPES[l.type];
    const at=ANCHORS[l.at]?l.at:d.at;
    out.layers.push({type:l.type,at,on:l.on!==false,
      start:clamp(num(l.start,0),0,12),life:clamp(num(l.life,d.life),.05,8),
      size:clamp(num(l.size,d.size),.05,12),speed:clamp(num(l.speed,1),.1,5),intensity:clamp(num(l.intensity,1),0,4),
      c1:hex(l.c1,'#a64dff'),c2:hex(l.c2,'#fff0b8'),y:clamp(num(l.y,d.y),-2,8),
      count:Math.round(clamp(num(l.count,d.count||1),1,400)),angle:clamp(num(l.angle,d.angle||0),-7,7),
      spin:clamp(num(l.spin,d.spin||1),-6,6),arc:clamp(num(l.arc,d.arc||0),-4,6),ground:l.ground==null?!!d.ground:!!l.ground,
      stagger:clamp(num(l.stagger,d.stagger||0),0,1.5)})}
  out.hits=(Array.isArray(r&&r.hits)?r.hits:[]).map(Number).filter(Number.isFinite).map(t=>clamp(t,0,12)).slice(0,12);
  out.cues=(Array.isArray(r&&r.cues)?r.cues:[]).filter(q=>q&&Number.isFinite(+q.t)&&typeof q.n==='string').map(q=>({t:clamp(+q.t,0,12),n:q.n.replace(/[^a-z0-9_]/gi,'').slice(0,20)})).filter(q=>q.n).slice(0,24);
  out.duration=Math.max(.3,...out.layers.map(l=>l.start+l.life),...out.hits);
  return out}
function hex(v,d){return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():d}

let SOFT=null;
function softTex(){if(SOFT)return SOFT;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'#fff');r.addColorStop(.35,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);SOFT=new THREE.CanvasTexture(c);return SOFT}
let STAR=null;
function starTex(){if(STAR)return STAR;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);g.fillStyle='#fff';g.beginPath();
  for(let i=0;i<10;i++){const r=i%2?11:30,a=i/10*Math.PI*2-Math.PI/2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();STAR=new THREE.CanvasTexture(c);STAR.colorSpace=THREE.SRGBColorSpace;return STAR}

export function createVFX(scene,camera,opts={}){
  const live=[],active=new Set();let T=0,gen=0;const shake=new THREE.Vector3();let shakeK=0;
  let px=opts.pixelHeight||800;
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const add=fn=>live.push(fn);
  const kill=o=>{if(!o)return;o.parent&&o.parent.remove(o);o.traverse(c=>{c.geometry&&c.geometry.dispose();c.material&&c.material.dispose&&c.material.dispose()})};

  function shMat(frag,c1,c2,extra={}){const U={uT:{value:0},uP:{value:0},uK:{value:1},uSpin:{value:1},uSeed:{value:Math.random()*50},uC:{value:c1},uC2:{value:c2},...extra};
    const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:'uniform float uT,uP,uK,uSeed,uSpin;uniform vec3 uC,uC2;varying vec2 vUv;varying vec3 vP,vN,vV;\n'+NOISE+'\n'+frag,
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});m.toneMapped=false;return m}
  const face=o=>o.quaternion.copy(camera.quaternion);
  /* fade envelope: quick in, hold, out */
  const env=(k,a=.12,b=.3)=>clamp(k/a,0,1)*clamp((1-k)/b,0,1);

  /* --- a camera-facing ribbon through a list of points (newest first) --- */
  function ribbon(n,mat){const g=new THREE.BufferGeometry();const pos=new Float32Array(n*2*3),uv=new Float32Array(n*2*2);const idx=[];
    for(let i=0;i<n;i++){uv.set([i/(n-1),0,i/(n-1),1],i*4);if(i<n-1){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*2*3).fill(0),3));
    const me=new THREE.Mesh(g,mat);me.frustumCulled=false;me.renderOrder=6;
    const t=V(),s=V(),view=V();
    me.userData.set=(pts,w,taper=true)=>{const m=pts.length;for(let i=0;i<n;i++){const p=pts[Math.min(i,m-1)],q=pts[Math.min(i+1,m-1)],o=pts[Math.min(Math.max(0,i-1),m-1)];
        t.subVectors(o,q);if(t.lengthSq()<1e-8)t.set(0,1,0);view.subVectors(camera.position,p);s.crossVectors(t,view).normalize();
        const ww=w*(taper?Math.sin(clamp(i/(n-1),0,1)*Math.PI*.9+.15):1);
        pos[i*6]=p.x+s.x*ww;pos[i*6+1]=p.y+s.y*ww;pos[i*6+2]=p.z+s.z*ww;pos[i*6+3]=p.x-s.x*ww;pos[i*6+4]=p.y-s.y*ww;pos[i*6+5]=p.z-s.z*ww}
      g.attributes.position.needsUpdate=true};
    return me}

  /* --- point particles (one draw per layer) --- */
  function points(n,hard=false,blend=THREE.AdditiveBlending){const g=new THREE.BufferGeometry();
    const P=new Float32Array(n*3),S=new Float32Array(n),A=new Float32Array(n),C=new Float32Array(n*3);
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aSize',new THREE.BufferAttribute(S,1));g.setAttribute('aAlpha',new THREE.BufferAttribute(A,1));g.setAttribute('aCol',new THREE.BufferAttribute(C,3));
    const m=new THREE.ShaderMaterial({uniforms:{uPx:{value:px},uHard:{value:hard?1:0}},vertexShader:PVS,fragmentShader:PFS,transparent:true,depthWrite:false,blending:blend});m.toneMapped=false;
    const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=7;
    o.userData.flush=()=>{m.uniforms.uPx.value=px;for(const k of ['position','aSize','aAlpha','aCol'])g.attributes[k].needsUpdate=true};
    return {o,P,S,A,C}}

  const BUILD={
    aura(l,c){const g=new THREE.Group();const mats=[];const r=.45*l.size,h=2.4*l.size;
      for(let i=0;i<2;i++){const m=shMat(F.aura,c.c1,c.c2);const me=new THREE.Mesh(new THREE.CylinderGeometry(r*(1.25-i*.25),r*(.85-i*.15),h*(1-i*.15),40,1,true),m);me.position.y=h*(1-i*.15)/2;g.add(me);mats.push(m)}
      g.position.copy(c.at());scene.add(g);
      return [k=>{mats.forEach(m=>{m.uniforms.uT.value+=c.dt*1.6;m.uniforms.uK.value=env(k,.15,.35)*c.K});g.position.copy(c.at())}, ()=>kill(g)]},
    pillar(l,c){const g=new THREE.Group();const mats=[];const r=.55*l.size,h=4.5*l.size;
      for(let i=0;i<2;i++){const m=shMat(F.aura,c.c1,c.c2);const me=new THREE.Mesh(new THREE.CylinderGeometry(r*(1.3-i*.3),r*(.9-i*.2),h,40,1,true),m);me.position.y=h/2;g.add(me);mats.push(m)}
      g.position.copy(c.at());g.position.y=0;scene.add(g);
      return [k=>{g.scale.set(1+k*.9,.25+ease.out(clamp(k*2.4,0,1))*.95,1+k*.9);mats.forEach(m=>{m.uniforms.uT.value+=c.dt*2.2;m.uniforms.uK.value=Math.sin(k*Math.PI)*1.1*c.K})}, ()=>kill(g)]},
    burst(l,c){const m=shMat(F.burst,c.c1,c.c2);const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.position.copy(c.at());me.renderOrder=6;scene.add(me);const rz=Math.random()*6.28;
      if(l.ground){me.rotation.x=-Math.PI/2;me.position.y=Math.max(.04,me.position.y)}
      return [k=>{m.uniforms.uP.value=k;m.uniforms.uK.value=c.K;const s=l.size*(l.ground?1.4:1);me.scale.set(s,s,1);if(!l.ground){face(me);me.rotateZ(rz)}}, ()=>kill(me)]},
    rays(l,c){const m=shMat(F.rays,c.c1,c.c2);const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.position.copy(c.at());me.renderOrder=5;scene.add(me);
      return [k=>{m.uniforms.uP.value=k;m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=c.K;me.scale.setScalar(l.size*(.6+.5*ease.out(k)));face(me)}, ()=>kill(me)]},
    vortex(l,c){const m=shMat(F.vortex,c.c1,c.c2);m.uniforms.uSpin.value=l.spin;const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.position.copy(c.at());me.renderOrder=4;scene.add(me);
      if(l.ground){me.rotation.x=-Math.PI/2;me.position.y=Math.max(.04,me.position.y)}
      return [k=>{m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=env(k,.2,.35)*c.K;me.scale.setScalar(l.size*(.5+.5*ease.out(clamp(k*2.5,0,1))));if(!l.ground)face(me)}, ()=>kill(me)]},
    slash(l,c){const m=shMat(F.slash,c.c1,c.c2);const g=new THREE.Group();g.position.copy(c.at());const me=new THREE.Mesh(new THREE.RingGeometry(.7,1,80,6,.25,2.5),m);me.rotation.z=l.angle;g.add(me);scene.add(g);
      return [k=>{m.uniforms.uP.value=k;m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=c.K;me.scale.setScalar(l.size*(.85+.3*ease.out(k)));face(g)}, ()=>kill(g)]},
    wave(l,c){/* a crescent sheet of energy that surges from caster to target; uv.x across, uv.y back(0)..front(1) */
      const geo=new THREE.PlaneGeometry(1,1,48,16);const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x*2.4,.25+x*x*2.4+(y+.5)*.35,y*1.6-x*x*2.2)}geo.computeVertexNormals();
      const m=shMat(F.wave,c.c1,c.c2);const me=new THREE.Mesh(geo,m);me.renderOrder=6;const g=new THREE.Group();g.add(me);scene.add(g);
      const A=c.from(),B=c.to(),dir=B.clone().sub(A);dir.y=0;const yaw=Math.atan2(dir.x,dir.z);
      return [k=>{const e=ease.inOut(k);g.position.lerpVectors(A,B,e*1.08);g.rotation.set(0,yaw,0);
        const s=l.size*(.5+e*1.1);g.scale.set(s,s*(.7+e*.5),s*1.2);m.uniforms.uP.value=k;m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=c.K*clamp(k*8,0,1)}, ()=>kill(g)]},
    beam(l,c){const m=shMat(F.beam,c.c1,c.c2);const geo=new THREE.CylinderGeometry(1,1,1,32,1,true);geo.translate(0,.5,0);geo.rotateX(Math.PI/2);
      const me=new THREE.Mesh(geo,m);me.renderOrder=6;scene.add(me);const A=c.from(),B=c.to();const len=A.distanceTo(B);me.position.copy(A);me.lookAt(B);
      const core=new THREE.Mesh(geo.clone(),new THREE.MeshBasicMaterial({color:c.c2.clone().multiplyScalar(2.5),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));core.material.toneMapped=false;me.add(core);core.scale.set(.3,.3,1);
      return [k=>{const grow=ease.out(clamp(k*5,0,1)),w=.22*l.size*Math.sin(clamp(k,0,1)*Math.PI)**.5;me.scale.set(w,w,len*grow);m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=c.K;core.material.opacity=Math.sin(k*Math.PI)}, ()=>kill(me)]},
    orb(l,c){const A=c.from(),B=c.to();const N=40;const m=shMat(F.trail,c.c1,c.c2);const rib=ribbon(N,m);scene.add(rib);
      const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex(),color:c.c2.clone().multiplyScalar(3),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));glow.material.toneMapped=false;scene.add(glow);
      const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex(),color:c.c1.clone().multiplyScalar(2),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));halo.material.toneMapped=false;scene.add(halo);
      const hist=[];return [k=>{const e=ease.in(k);const p=V().lerpVectors(A,B,e);p.y+=Math.sin(e*Math.PI)*l.arc;p.x+=Math.sin(e*Math.PI*3)*.15*l.arc;
        hist.unshift(p);if(hist.length>N)hist.pop();rib.userData.set(hist,.28*l.size);m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=c.K;
        glow.position.copy(p);glow.scale.setScalar(.6*l.size);halo.position.copy(p);halo.scale.setScalar(1.6*l.size*(1+.15*Math.sin(T*30)))}, ()=>{kill(rib);kill(glow);kill(halo)}]},
    ribbons(l,c){const n=l.count,N=34;const rs=[];
      for(let i=0;i<n;i++){const m=shMat(F.trail,i%2?c.c2:c.c1,c.c2);const r=ribbon(N,m);scene.add(r);rs.push({r,m,h:[],ph:i/n*Math.PI*2,rad:(.55+Math.random()*.35)*l.size,up:(1.6+Math.random()*1.4)*l.size})}
      return [k=>{const base=c.at();for(const s of rs){const a=s.ph+k*Math.PI*4*l.spin;const rad=s.rad*(1-k*.45);
          const p=V(base.x+Math.cos(a)*rad,base.y+.1+ease.out(k)*s.up,base.z+Math.sin(a)*rad);s.h.unshift(p);if(s.h.length>N)s.h.pop();
          s.r.userData.set(s.h,.14*l.size);s.m.uniforms.uT.value+=c.dt;s.m.uniforms.uK.value=env(k,.1,.3)*c.K}}, ()=>rs.forEach(s=>kill(s.r))]},
    lightning(l,c){const n=l.count;const bolts=[];
      for(let i=0;i<n;i++){const m=new THREE.MeshBasicMaterial({color:(i%2?c.c2:c.c1).clone().multiplyScalar(3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});m.toneMapped=false;
        const r=ribbon(16,m);scene.add(r);bolts.push({r,m,t:0})}
      return [k=>{const tgt=c.at();for(const b of bolts){b.t-=c.dt;if(b.t<=0){b.t=.05+Math.random()*.06;const top=tgt.clone().add(V((Math.random()-.5)*2*l.size,5*l.size,(Math.random()-.5)*1.5));
          const pts=[];for(let i=0;i<16;i++){const f=i/15;const p=V().lerpVectors(tgt,top,f);if(i>0&&i<15)p.add(V((Math.random()-.5)*.5*l.size,(Math.random()-.5)*.2,(Math.random()-.5)*.5*l.size));pts.push(p)}
          b.r.userData.set(pts,.045*l.size,false)}b.m.opacity=(Math.random()<.85?1:.2)*env(k,.05,.3)*c.K}}, ()=>bolts.forEach(b=>kill(b.r))]},
    sparks(l,c){const n=l.count,P=points(n);scene.add(P.o);const vel=[],life=[],sz=[];const o=c.at();
      for(let i=0;i<n;i++){const d=V(Math.random()-.5,Math.random()-.3,Math.random()-.5).normalize().multiplyScalar((3+Math.random()*7)*l.size);vel.push(d);life.push(.4+Math.random()*.6);sz.push((.04+Math.random()*.09)*l.size);P.P.set([o.x,o.y,o.z],i*3);
        const col=(Math.random()<.5?c.c1:c.c2);P.C.set([col.r*2,col.g*2,col.b*2],i*3)}
      let t=0;return [k=>{t=k*c.life;for(let i=0;i<n;i++){const v=vel[i];v.multiplyScalar(Math.pow(.06,c.dt));v.y-=4*c.dt;P.P[i*3]+=v.x*c.dt;P.P[i*3+1]+=v.y*c.dt;P.P[i*3+2]+=v.z*c.dt;
          const f=clamp(t/(life[i]*c.life),0,1);P.A[i]=(1-f)*c.K;P.S[i]=sz[i]*(1.4-f)}P.o.userData.flush()}, ()=>kill(P.o)]},
    embers(l,c){const n=l.count,P=points(n);scene.add(P.o);const o=c.at();const d=[];
      for(let i=0;i<n;i++){d.push({a:Math.random()*6.28,r:Math.random()*1.2*l.size,v:(.6+Math.random()*1.6)*l.size,ph:Math.random(),s:(.04+Math.random()*.07)*l.size});const col=Math.random()<.5?c.c1:c.c2;P.C.set([col.r*1.8,col.g*1.8,col.b*1.8],i*3)}
      return [k=>{for(let i=0;i<n;i++){const q=d[i];const kk=(k+q.ph)%1;const a=q.a+kk*2*l.spin;P.P.set([o.x+Math.cos(a)*q.r*(1-kk*.3),o.y+kk*q.v*2.4,o.z+Math.sin(a)*q.r*(1-kk*.3)],i*3);
          P.A[i]=Math.sin(kk*Math.PI)*env(k,.1,.25)*c.K;P.S[i]=q.s}P.o.userData.flush()}, ()=>kill(P.o)]},
    charge(l,c){const n=l.count,P=points(n);scene.add(P.o);const d=[];
      for(let i=0;i<n;i++){d.push({dir:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),r:(1.5+Math.random()*2)*l.size,ph:Math.random()*.6,s:(.04+Math.random()*.08)*l.size});const col=Math.random()<.5?c.c1:c.c2;P.C.set([col.r*2,col.g*2,col.b*2],i*3)}
      const core=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex(),color:c.c2.clone().multiplyScalar(3),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));core.material.toneMapped=false;scene.add(core);
      return [k=>{const o=c.at();for(let i=0;i<n;i++){const q=d[i];const kk=clamp((k-q.ph)/(1-q.ph),0,1);const rr=q.r*(1-ease.in(kk));P.P.set([o.x+q.dir.x*rr,o.y+q.dir.y*rr,o.z+q.dir.z*rr],i*3);
          P.A[i]=(kk>0&&kk<1?Math.min(1,kk*4):0)*c.K;P.S[i]=q.s}P.o.userData.flush();core.position.copy(o);core.scale.setScalar((.2+ease.in(k)*1.3)*l.size*(1+.1*Math.sin(T*40)));core.material.opacity=c.K*Math.min(1,(1-k)*8)}, ()=>{kill(P.o);kill(core)}]},
    blood(l,c){const n=l.count,P=points(n,true,THREE.NormalBlending);scene.add(P.o);const o=c.at();const vel=[];const dir=Math.random()<.5?-1:1;
      for(let i=0;i<n;i++){vel.push(V(dir*(1+Math.random()*2),1.2+Math.random()*2.2,(Math.random()-.5)*1.2).multiplyScalar(l.size));P.P.set([o.x,o.y,o.z],i*3);const col=i%3?c.c1:c.c2;P.C.set([col.r,col.g,col.b],i*3);P.S[i]=(.06+Math.random()*.07)*l.size}
      const splat=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex(),color:c.c1,transparent:true,depthWrite:false}));splat.position.copy(o);scene.add(splat);
      return [k=>{for(let i=0;i<n;i++){const v=vel[i];v.y-=9.8*c.dt;P.P[i*3]+=v.x*c.dt;P.P[i*3+1]+=v.y*c.dt;P.P[i*3+2]+=v.z*c.dt;if(P.P[i*3+1]<.03){P.P[i*3+1]=.03;v.set(0,0,0)}P.A[i]=(1-k)*c.K}
        P.o.userData.flush();splat.scale.setScalar(.4*l.size+k*1.2);splat.material.opacity=Math.max(0,.85-k*4)*c.K}, ()=>{kill(P.o);kill(splat)}]},
    dizzy(l,c){const st=[0,1,2,3].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex(),color:(i%2?c.c2:c.c1).clone().multiplyScalar(1.6),transparent:true,depthWrite:false}));s.material.toneMapped=false;scene.add(s);return s});
      let a=0;return [k=>{const o=c.at();a+=c.dt*5*l.spin;st.forEach((s,i)=>{const q=a+i*Math.PI/2;s.position.set(o.x+Math.cos(q)*.38*l.size,o.y+Math.sin(q*2)*.05,o.z+Math.sin(q)*.32*l.size);s.material.rotation+=c.dt*4;s.scale.setScalar((.24+.06*Math.sin(a*2+i))*l.size);s.material.opacity=env(k,.1,.15)*c.K})}, ()=>st.forEach(kill)]},
    reticle(l,c){/* HUD target grid that boots up with a flicker, then holds on the target */
      const m=shMat(F.reticle,c.c1,c.c2);const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.renderOrder=7;scene.add(me);const ph=Math.random()*10;
      return [k=>{const boot=clamp(k*c.life/.22,0,1),e=ease.out(boot);me.position.copy(c.at());m.uniforms.uT.value+=c.dt;
        const flick=boot<1?(Math.sin((T+ph)*95)>0?1:.2):1;m.uniforms.uK.value=c.K*flick*Math.min(1,boot*1.6)*clamp((1-k)*c.life/.2,0,1);
        me.scale.setScalar(l.size*(1+(1-e)*.9));face(me);me.rotateZ((1-e)*.8)}, ()=>kill(me)]},
    lock(l,c){/* a diamond snaps onto each target in turn, linked to the one before by a red line */
      const pts=c.all(),n=pts.length,ds=[],ls=[];
      for(let i=0;i<n;i++){const m=shMat(F.diamond,c.c1,c.c2);const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.renderOrder=8;me.visible=false;scene.add(me);ds.push({me,m});
        if(i>0){const lm=new THREE.MeshBasicMaterial({color:c.c1.clone().multiplyScalar(2.4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});lm.toneMapped=false;
          const r=ribbon(12,lm);r.visible=false;scene.add(r);ls.push({r,lm})}}
      const gap=Math.max(.05,l.stagger||.2)/l.life,snap=Math.min(.3,.12/l.life);/* stagger = seconds between locks */
      return [k=>{const out=clamp((1-k)/.15,0,1);
        for(let i=0;i<n;i++){const ti=i*gap,kk=(k-ti)/snap,d=ds[i];d.me.visible=kk>0;if(kk<=0)continue;const e=ease.out(clamp(kk,0,1));
          d.me.position.copy(pts[i]);face(d.me);d.me.rotateZ((1-e)*Math.PI/2);d.me.scale.setScalar(l.size*(2.6-1.6*e)*(1+.06*Math.sin(T*9+i)));
          d.m.uniforms.uP.value=kk<1?e:.2+.8*Math.exp(-(kk-1)*1.5);d.m.uniforms.uK.value=c.K*out;
          if(i>0){const L=ls[i-1],g=clamp(kk*1.4,0,1),a=pts[i-1],b=V().lerpVectors(pts[i-1],pts[i],g),q=[];for(let j=0;j<12;j++)q.push(V().lerpVectors(b,a,j/11));
            L.r.visible=true;L.r.userData.set(q,.02*l.size+.006,false);L.lm.opacity=c.K*out*(.75+.25*Math.sin(T*20+i))}}}, ()=>{ds.forEach(d=>kill(d.me));ls.forEach(L=>kill(L.r))}]},
    tracers(l,c){/* a fast burst: thin streaks from the muzzle to every target in turn, each with a spark on arrival */
      const pts=c.all(),n=l.count,NP=10,pool=[];const A0=c.from();const d0=pts[0].clone().sub(A0);d0.y=0;if(d0.lengthSq()>1e-6)A0.addScaledVector(d0.normalize(),.55);
      const spr=(col,k)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex(),color:col.clone().multiplyScalar(k),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));sp.material.toneMapped=false;scene.add(sp);return sp};
      for(let i=0;i<NP;i++){const m=new THREE.MeshBasicMaterial({color:(i%2?c.c2:c.c1).clone().multiplyScalar(2.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});m.toneMapped=false;
        const r=ribbon(2,m);r.visible=false;scene.add(r);const sp=spr(c.c2,3);sp.visible=false;pool.push({r,m,sp,t0:-1,A:V(),B:V()})}
      const muz=spr(c.c1,3);muz.position.copy(A0);let fired=0,last=-9;const FLY=.06,HOLD=.07;
      return [k=>{const t=k*c.life,span=c.life*.85;
        while(fired<n&&t>=fired/n*span){const s=pool[fired%NP],tg=pts[fired%pts.length];s.A.copy(A0).add(V((Math.random()-.5)*.1,(Math.random()-.5)*.08,0));
          s.B.copy(tg).add(V((Math.random()-.5)*.4,(Math.random()-.5)*.4,(Math.random()-.5)*.2));s.t0=t;fired++;last=t}
        for(const s of pool){if(s.t0<0)continue;const a=(t-s.t0)/FLY,h=clamp((a-1)*FLY/HOLD,0,1);if(a>1&&h>=1){s.r.visible=false;s.sp.visible=false;continue}
          const head=V().lerpVectors(s.A,s.B,clamp(a,0,1)),tail=V().lerpVectors(s.A,s.B,clamp(a-.5,0,1));s.r.visible=true;s.r.userData.set([head,tail],.028*l.size,false);s.m.opacity=c.K*(1-h);
          s.sp.visible=a>=1;s.sp.position.copy(s.B);s.sp.scale.setScalar(.5*l.size*(1.4-h));s.sp.material.opacity=c.K*(1-h)}
        muz.scale.setScalar(l.size*.6*Math.max(0,1-(t-last)/.05)*(fired?1:0));muz.material.opacity=c.K}, ()=>{pool.forEach(s=>{kill(s.r);kill(s.sp)});kill(muz)}]},
    lance(l,c){/* a spear-shaped round that flies to the target and pierces on through, leaving a fading streak */
      const A=c.from(),B=c.to(),dir=B.clone().sub(A);const len=dir.length()||1;dir.normalize();const E=B.clone().addScaledVector(dir,Math.min(4,len*.55));
      const m=shMat(F.lance,c.c1,c.c2);const g=new THREE.Group();const geo=new THREE.PlaneGeometry(1,1);geo.translate(-.5,0,0);
      const p2=new THREE.Mesh(geo,m);p2.rotation.x=Math.PI/2;g.add(new THREE.Mesh(geo,m),p2);g.quaternion.setFromUnitVectors(V(1,0,0),dir);g.position.copy(A);scene.add(g);
      const spr=(col,k)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex(),color:col.clone().multiplyScalar(k),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));sp.material.toneMapped=false;scene.add(sp);return sp};
      const head=spr(c.c2,3),halo=spr(c.c1,2);const tm=shMat(F.trail,c.c1,c.c2);const rib=ribbon(24,tm);scene.add(rib);
      const Ln=2.8*l.size,W=.55*l.size,FLY=.3;
      return [k=>{const f=clamp(k/FLY,0,1),gone=clamp((k-FLY)/(1-FLY),0,1);const hp=V().lerpVectors(A,E,ease.in(f));
        g.position.copy(hp);g.scale.set(Ln*(.55+.45*f),W,W);m.uniforms.uT.value+=c.dt;m.uniforms.uK.value=c.K*(f<1?1:Math.max(0,1-gone*5));
        head.position.copy(hp);head.scale.setScalar(.8*l.size*(1+.2*Math.sin(T*50)));head.material.opacity=c.K*Math.max(0,1-gone*4);
        halo.position.copy(hp);halo.scale.setScalar(2.2*l.size);halo.material.opacity=c.K*.7*Math.max(0,1-gone*4);
        const q=[];for(let i=0;i<24;i++)q.push(V().lerpVectors(hp,A,i/23));rib.userData.set(q,.2*l.size*(1-gone*.5));tm.uniforms.uT.value+=c.dt;tm.uniforms.uK.value=c.K*(1-ease.in(gone))},
        ()=>{kill(g);kill(head);kill(halo);kill(rib)}]},
    crack(l,c){/* armour cracks race outward from the hit, glow white-hot, cool to the main colour; shards fly off */
      const m=shMat(F.crack,c.c1,c.c2,{uF:{value:0}});const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.renderOrder=7;scene.add(me);const o=c.at();me.position.copy(o);
      const n=30,P=points(n,true);scene.add(P.o);const vel=[];
      for(let i=0;i<n;i++){vel.push(V(Math.random()-.5,Math.random()*.9,Math.random()-.5).normalize().multiplyScalar((1.5+Math.random()*3.5)*l.size*.5));P.P.set([o.x,o.y,o.z],i*3);
        const col=i%3?c.c2:c.c1;P.C.set([col.r*1.6,col.g*1.6,col.b*1.6],i*3);P.S[i]=(.03+Math.random()*.05)*l.size*.5}
      return [k=>{m.uniforms.uP.value=ease.out(clamp(k*5,0,1));m.uniforms.uF.value=clamp((k-.3)/.7,0,1);m.uniforms.uK.value=c.K*clamp((1-k)/.4,0,1);m.uniforms.uT.value+=c.dt;
        me.position.copy(c.at());me.scale.setScalar(l.size*(.9+.1*ease.out(k)));face(me);
        for(let i=0;i<n;i++){const v=vel[i];v.y-=7*c.dt;P.P[i*3]+=v.x*c.dt;P.P[i*3+1]+=v.y*c.dt;P.P[i*3+2]+=v.z*c.dt;P.A[i]=c.K*(1-k)}P.o.userData.flush()}, ()=>{kill(me);kill(P.o)}]},
    flash(l,c){let sent=false;return [k=>{if(opts.onFlash)opts.onFlash('#'+c.c2.getHexString(),Math.sin(k*Math.PI)*.85*c.K*Math.min(1,l.size));sent=true}, ()=>{if(sent&&opts.onFlash)opts.onFlash('#000000',0)}]},
    shake(l,c){return [k=>{shakeK=Math.max(shakeK,.18*l.size*(1-k)*c.K)}, ()=>{}]}
  };

  /* play one recipe. anchors: {caster, target: Vector3 feet positions; targets: optional list of every target (target is the main one)}
     mods: {size, speed, hue (-1..1), intensity, onHit(i,recipe), onCue(name,recipe)} applied on top of the recipe. */
  function play(recipe,anchors={},mods={}){const r=sanitize(recipe);const sp=clamp(num(mods.speed,1),.1,5),SZ=clamp(num(mods.size,1),.1,5),HUE=num(mods.hue,0),INT=clamp(num(mods.intensity,1),0,4);
    const caster=(anchors.caster||V(0,0,0)).clone(),target=(anchors.target||V(0,0,-5)).clone();
    const tgs=(Array.isArray(anchors.targets)&&anchors.targets.length?anchors.targets.slice(0,12):[target]).map(v=>v.clone());
    const promises=[];const call=(f,...a)=>{if(f)try{f(...a)}catch(e){console.error(e)}};
    const g1=gen;r.hits.forEach((h,i)=>promises.push(wait(h/sp).then(()=>{if(g1===gen){call(opts.onHit,i,r);call(mods.onHit,i,r)}})));
    r.cues.forEach(q=>promises.push(wait(q.t/sp).then(()=>{if(g1===gen){call(opts.onCue,q.n,r);call(mods.onCue,q.n,r)}})));
    for(const l0 of r.layers){if(!l0.on)continue;const l={...l0,size:l0.size*SZ};
      const c1=new THREE.Color(l.c1),c2=new THREE.Color(l.c2);if(HUE){c1.offsetHSL(HUE,0,0);c2.offsetHSL(HUE,0,0)}
      const ly=l.y*Math.min(SZ,1.6);
      for(const [ti,tg] of (l.at==='each'?tgs:[target]).entries()){
      const pos=w=>w==='caster'?caster.clone().add(V(0,ly,0)):w==='target'||w==='each'?tg.clone().add(V(0,ly,0)):V().lerpVectors(caster,tg,.5).add(V(0,ly,0));
      const c={c1,c2,K:l.intensity*INT,dt:0,life:l.life/(sp*l.speed),at:()=>pos(l.at==='path'?'target':l.at),from:()=>caster.clone().add(V(0,ly,0)),to:()=>tg.clone().add(V(0,ly,0)),
        all:()=>tgs.map(v=>v.clone().add(V(0,ly,0))),idx:ti};
      const g0=gen;
      promises.push(wait((l.start+ti*l.stagger)/sp).then(()=>new Promise(res=>{if(g0!==gen)return res();let tick,end;try{[tick,end]=BUILD[l.type](l,c)}catch(e){console.error(e);res();return}
        const me={end,res,done:false};active.add(me);
        let t=0;add(dt=>{if(me.done)return false;t+=dt;c.dt=dt;const k=clamp(t/c.life,0,1);try{tick(k)}catch(e){console.error(e);t=c.life}if(t>=c.life){me.done=true;active.delete(me);end();res();return false}})})))}}
    return Promise.all(promises)}
  function wait(s){const end=T+s,g0=gen;return new Promise(res=>{if(s<=0)return res();add(()=>{if(T>=end||g0!==gen){res();return false}})})}
  function update(dt){dt=Math.min(dt,.1);T+=dt;for(let i=live.length-1;i>=0;i--){let keep;try{keep=live[i](dt)}catch(e){console.error(e);keep=false}if(keep===false)live.splice(i,1)}
    shakeK*=Math.pow(.02,dt);shake.set((Math.random()-.5)*2*shakeK,(Math.random()-.5)*2*shakeK,0)}
  function clear(){/* stop everything now */gen++;for(const a of active){a.done=true;try{a.end()}catch(e){}a.res()}active.clear();update(0);shakeK=0;shake.set(0,0,0);if(opts.onFlash)opts.onFlash('#000000',0)}
  return {play,update,clear,shake,setPixelHeight:h=>{px=h}}
}
