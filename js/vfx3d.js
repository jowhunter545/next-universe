/* NEXT UNIVERSE – 3D skill effects (used by kits.js while the 3D battle view is on).
   Building blocks: roulette circle, portals, weapon models, motion trails, slash arcs, impacts, explosions,
   lightning, tracers and a cinematic camera. Skills call these and deal damage at the moments they resolve.
   No battle rules live here. */
import * as THREE from 'three';
import {makeKaelUlt} from './kael_ult3d.js';
import {createVFX} from './nu_vfx.js';
import {makeVeyraUlt} from './veyra_ult3d.js';

export function makeVFX(ctx){
const {S,camera,VIEWS,X3,Z3,glowM,heroMat,outline,softT,HIGH}=ctx;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const PUR=0xa64dff,PUR2=0xd59bff,GOLD=0xffc94d,GOLD2=0xfff0b8,WHITE=0xffffff;
const ease={out:k=>1-(1-k)*(1-k),in:k=>k*k,back:k=>{const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)},inOut:k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2};
const lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp;

/* ---------- clock: effects run on battle time (battle speed and slow motion), with a real-time safety net ---------- */
let T=0,DT=0,TSC=1,NU=null;const live=[];/* TSC: effect time scale (hit-stop / slow motion during cinematics) */
function add(fn){live.push(fn)}/* fn(dt,T) → false when finished */
function update(dt){dt*=TSC;T+=dt;DT=dt;if(NU)try{NU.update(dt)}catch(e){console.error('nu vfx off',e);NU=null}for(let i=live.length-1;i>=0;i--){let keep=false;try{keep=live[i](dt,T)}catch(e){console.error(e)}if(keep===false)live.splice(i,1)}}
function wait(s){const end=T+s;return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};add(()=>{if(T>=end){fin();return false}});
  setTimeout(fin,(s*1000+400)/Math.max(.2,ctx.speed())+1500)})}
function tween(dur,fn,e=k=>k){const t0=T;return new Promise(res=>{let done=false;add(()=>{const k=clamp((T-t0)/dur,0,1);fn(e(k),k);if(k>=1){if(!done){done=true;res()}return false}});
  setTimeout(()=>{if(!done){done=true;fn(1,1);res()}},(dur*1000+600)/Math.max(.2,ctx.speed())+1500)})}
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

/* ---------- living energy: noise-driven shaders (flames, auras, splashes, vortices, flowing slashes) ---------- */
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}`;
const VS=`varying vec2 vUv;varying vec3 vP,vN,vV;void main(){vUv=uv;vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
function shMat(frag,u){const U={uT:{value:0},uK:{value:1},uC:{value:new THREE.Color(PUR)},uC2:{value:new THREE.Color(GOLD2)},uSeed:{value:Math.random()*50},...u};
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:'uniform float uT,uK,uSeed;uniform vec3 uC,uC2;varying vec2 vUv;varying vec3 vP,vN,vV;\n'+NOISE+'\n'+frag,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});m.toneMapped=false;return m}
const col=(c)=>new THREE.Color(c);
/* flame tongues rising around a body (open cylinder, uv.y = height) */
const F_AURA=`void main(){float h=vUv.y;vec2 q=vec2(vUv.x*9.+uSeed,h*2.6-uT*1.9);
  float n=fbm(q)*.8+fbm(q*2.1+vec2(3.,-uT*1.3))*.45;float fl=smoothstep(.3,.85,n-h*1.1+.3);
  float edge=pow(1.-abs(dot(vN,vV)),1.2);float a=fl*smoothstep(0.,.1,h)*(.45+.55*(1.-edge))*uK;
  vec3 c=mix(uC,uC2,smoothstep(.45,1.,fl+.15*(1.-h)));gl_FragColor=vec4(c*a*1.5,a);}`;
/* a splash of energy that bursts outward and breaks up (billboard plane) */
const F_BURST=`void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);
  float rays=fbm(vec2(an*2.6+uSeed,r*2.2-uT*2.5))*.55+fbm(vec2(an*7.+uSeed*2.,r*4.-uT*4.))*.3;
  float fr=.15+uT*.95;float body=smoothstep(fr,fr-.3,r-rays*.45);float hole=smoothstep(fr*.25,fr*.85,r-rays*.25);
  float a=body*mix(1.,hole,smoothstep(.15,.7,uT))*(1.-smoothstep(.55,1.,uT))*uK;
  vec3 c=mix(uC2,uC,smoothstep(.1,.75,r/fr));gl_FragColor=vec4(c*a*1.1,a);}`;
/* swirling vortex with no hard rim (disc) */
const F_VORTEX=`void main(){vec2 p=vUv*2.-1.;float r=length(p),an=atan(p.y,p.x);
  float sw=an+r*4.5-uT*3.;float n=fbm(vec2(cos(sw),sin(sw))*1.6+vec2(r*3.-uT*.8,uSeed));float arms=smoothstep(.35,.85,n+.25*sin(sw*3.));
  float a=(arms*.9+smoothstep(.45,0.,r)*.9)*smoothstep(1.,.25,r)*uK;
  vec3 c=mix(uC,uC2,smoothstep(.55,0.,r)+arms*.25);gl_FragColor=vec4(c*a*1.4,a);}`;
/* a flowing crescent of energy that sweeps along its arc (ring sector; vP is the local position) */
const F_SLASH=`uniform float uA0,uA1;void main(){float an=atan(vP.y,vP.x),r=length(vP.xy);float k=clamp((an-uA0)/(uA1-uA0),0.,1.),w=clamp((r-.7)/.3,0.,1.);
  float rev=smoothstep(uT*1.6+.05,uT*1.6-.2,k);float tail=smoothstep(uT*1.6-1.05,uT*1.6-.35,k);
  float n=fbm(vec2(k*9.-uT*7.+uSeed,w*3.));float body=smoothstep(.0,.55,1.-abs(w*2.-1.)-n*.55+.2)*smoothstep(0.,.08,k)*smoothstep(1.,.85,k);
  float a=body*rev*tail*uK;float core=smoothstep(.55,1.,1.-abs(w-.62)*2.6-n*.3);
  vec3 c=mix(uC,uC2,core);gl_FragColor=vec4(c*a*1.7,a);}`;
/* streaming ribbon (trails): uv.x = age 0 new..1 old, uv.y = across */
const F_TRAIL=`void main(){float age=vUv.x,w=vUv.y;float n=fbm(vec2(age*6.-uT*5.+uSeed,w*2.5));
  float a=pow(1.-age,1.6)*smoothstep(0.,.25,w)*smoothstep(1.,.7,w)*(.55+.6*n)*uK;vec3 c=mix(uC,uC2,smoothstep(.4,1.,w)*(1.-age));gl_FragColor=vec4(c*a*1.5,a);}`;

function auraMesh(c1,c2,r=.42,h=2.3,layers=2){const g=new THREE.Group();const mats=[];
  for(let i=0;i<(HIGH?layers:1);i++){const m=shMat(F_AURA,{uC:{value:col(c1)},uC2:{value:col(c2)}});const me=new THREE.Mesh(new THREE.CylinderGeometry(r*(1.25-i*.2),r*(.85-i*.15),h*(1-i*.12),36,1,true),m);
    me.position.y=h*(1-i*.12)/2;me.renderOrder=5;g.add(me);mats.push(m)}g.userData.mats=mats;return g}
function burst(p,c1=PUR,c2=GOLD2,size=2,life=.55,ground=false){const m=shMat(F_BURST,{uC:{value:col(c1)},uC2:{value:col(c2)}});
  const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.position.copy(p);me.scale.setScalar(size);if(ground){me.rotation.x=-Math.PI/2;me.position.y=Math.max(.04,p.y);me.scale.set(size*1.4,size*1.4,1)}else me.lookAt(camera.position);
  me.rotation.z+=Math.random()*6.28;S.add(me);let t=0;add(dt=>{t+=dt;m.uniforms.uT.value=Math.min(1,t/life);if(t>=life){kill(me);return false}})}
function vortex(size,c1=PUR,c2=GOLD2){const m=shMat(F_VORTEX,{uC:{value:col(c1)},uC2:{value:col(c2)}});const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.scale.setScalar(size);
  add(dt=>{if(!me.parent&&me.userData.dead)return false;m.uniforms.uT.value+=dt});return me}
function flameSlash(p,c1=PUR,c2=GOLD2,size=1.6,ang=-.5,life=.38){const A0=.25,A1=2.75;
  const m=shMat(F_SLASH,{uC:{value:col(c1)},uC2:{value:col(c2)},uA0:{value:A0},uA1:{value:A1}});
  const g=new THREE.Group();g.position.copy(p);g.lookAt(camera.position);S.add(g);const me=new THREE.Mesh(new THREE.RingGeometry(.7,1,72,6,A0,A1-A0),m);me.rotation.z=ang;g.add(me);
  let t=0;add(dt=>{t+=dt;const k=Math.min(1,t/life);m.uniforms.uT.value=k;me.scale.setScalar(size*(.85+.3*ease.out(k)));if(k>=1){kill(g);return false}})}
/* energy erupting from the ground: a short-lived, widening aura column */
function eruption(p,c1=PUR,c2=GOLD2,size=1,life=.8){const a=auraMesh(c1,c2,.5*size,3.6*size,2);a.position.copy(p);a.position.y=0;S.add(a);let t=0;
  add(dt=>{t+=dt;const k=t/life;a.scale.set(1+k*.9,.4+ease.out(Math.min(1,k*2.2))*.8,1+k*.9);a.userData.mats.forEach(m=>{m.uniforms.uT.value+=dt*1.8;m.uniforms.uK.value=.9*Math.sin(Math.min(1,k)*Math.PI)});if(k>=1){kill(a);return false}})}
/* rainbow glint like a lens sparkle on weapons and hits */
TX.glint=ctex(256,64,(g,w,h)=>{const r=g.createLinearGradient(0,0,w,0);['#ff5ac8','#ffd45a','#7dffb0','#6ad7ff','#c98cff'].forEach((c,i)=>r.addColorStop(.1+i*.2,c));
  g.fillStyle=r;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const v=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);v.addColorStop(0,'#fff');v.addColorStop(.25,'rgba(255,255,255,.7)');v.addColorStop(1,'rgba(255,255,255,0)');g.setTransform(1,0,0,.12,0,h*.44);g.fillStyle=v;g.fillRect(0,0,w,w)});
function glint(p,size=1.6,life=.35){const s=sprite(TX.glint,WHITE,1,1.2);s.position.copy(p);S.add(s);s.material.rotation=-.35+Math.random()*.3;const s2=sprite(TX.star,WHITE,size*.35,1.2);s2.position.copy(p);S.add(s2);let t=0;
  add(dt=>{t+=dt;const k=t/life;s.scale.set(size*2.2*(.4+.6*ease.out(Math.min(1,k*3))),size*.55,1);s.material.opacity=1-k;s2.scale.setScalar(size*.5*(1-k*.6));s2.material.opacity=1-k;if(k>=1){kill(s);kill(s2);return false}})}
/* wind streaks behind a dashing body */
function dashFx(u,dur=.5,c1=PUR){let t=0;add(dt=>{t+=dt;const v=vw(u);if(!v||t>dur)return false;if(v.spd<1.5)return;for(let i=0;i<(HIGH?2:1);i++){const s=sprite(softT,i?c1:GOLD2,1,.9);const p=v.root.position.clone().add(V((Math.random()-.5)*.8,.3+Math.random()*1.4,.3));s.position.copy(p);s.scale.set(.07,1.1,1);S.add(s);let ts=0;
    add(d=>{ts+=d;s.material.opacity=1-ts/.3;s.position.z+=d*3;s.scale.y=1.1+ts*3;if(ts>.3){kill(s);return false}})}})}

/* ---------- flame tongues (canvas textures from noise, a few shapes) ---------- */
const FLAME=(()=>{const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},vn2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
    return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v},fb=(x,y)=>vn2(x,y)*.55+vn2(x*2.1,y*2.1)*.3+vn2(x*4.3,y*4.3)*.15;
  const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
  return [0,1,2,3].map(k=>ctex(64,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let py=0;py<h;py++)for(let px=0;px<w;px++){const x=(px/(w-1))*2-1,y=1-py/(h-1);
    const n=fb(x*2.2+k*7.3,y*3.2+k*3.1);const wid=Math.pow(1-y,.65)*Math.min(1,y*7)*(.62+.25*Math.sin(y*5+k))+(n-.5)*.55;const xx=x+Math.sin(y*4.2+k*2)*.18*y;
    const a=sm(0,.28,wid-Math.abs(xx))*(1-sm(.75,1,y));const core=sm(.2,.55,wid-Math.abs(xx)*1.4);const i=(py*w+px)*4;
    d.data[i]=255;d.data[i+1]=255;d.data[i+2]=255;d.data[i+3]=Math.round(255*Math.min(1,a*(.55+.45*core)))}g.putImageData(d,0,0)}))})();

/* ---------- hero auras: flame tongues and a soft glow, always on in battle, stronger on the acting hero and during skills ---------- */
const AURA=new Map();
function tongue(a,v,big){const s=sprite(FLAME[Math.floor(Math.random()*4)],Math.random()<.35?a.c2:a.c1,1,big?1.15:1);const r=.08+Math.random()*.24*(a.small?.6:1),an=Math.random()*6.28;
  const H=a.H||(a.small?1.1:2);const o=V(Math.cos(an)*r,Math.pow(Math.random(),1.3)*H*.6,Math.sin(an)*r);s.position.copy(v.root.position).add(o);S.add(s);
  const life=.5+Math.random()*.45,up=(.7+Math.random()*.8)*(big?1.3:1),w=(.38+Math.random()*.3)*(big?1.25:1)*(a.small?.7:1),hh=w*(2.2+Math.random()*1.2);let t=0;const sw=Math.random()*6.28;
  add(dt=>{t+=dt;const k=t/life;o.y+=up*dt;o.x+=Math.sin(t*6+sw)*dt*.25;s.position.copy(v.root.position).add(o);const e=Math.sin(Math.min(1,k)*Math.PI);
    s.scale.set(w*(.6+.4*e),hh*(.5+.7*k),1);s.material.opacity=e*Math.min(.85,a.k*1.1);if(k>=1){kill(s);return false}})}
/* status look: buffs light an aura in the buff's colour; debuffs show what they do (bleeding, dizzy, slowed, weakened) */
const BUFFC={atkup:[0xff5a2a,0xffc36b],defup:[0xffb52e,0xfff0b8],dmgred:[0xffb52e,0xfff0b8],spdup:[0x3ad7ff,0xd8fbff],hot:[0x3dff8a,0xd8ffe6],crup:[0xff4fd8,0xffd0f4],taunt:[0xff2a3a,0xffa0a0],shield:[0x7fe8ff,0xffffff]};
const BORDER=['atkup','spdup','crup','defup','dmgred','shield','hot','taunt'];
const DOWN=/^(atkdown|defdown|resdown|vuln|blind)/;
function statusOf(u){const keys=Object.keys(u.st||{}).filter(k=>u.st[k]&&u.st[k][1]>0).map(k=>k.split(':')[0]);const has=k=>keys.includes(k);
  const buffs=BORDER.filter(k=>k==='shield'?u.shield>0:has(k));
  return{buffs,dot:has('dot'),stun:has('bind')||has('bound')||(u.v&&u.v.skip>0),slow:has('slow'),down:keys.some(k=>DOWN.test(k))}}
function blob(col,size,opa=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:softT,color:new THREE.Color(col),transparent:true,depthWrite:false,opacity:opa}));s.scale.setScalar(size);return s}
function bleed(u,v){const c=chest(u);const n=HIGH?8:5;const dir=Math.random()<.5?-1:1;
  for(let i=0;i<n;i++){const s=blob(i%3?0x9a0012:0xd81b2a,.07+Math.random()*.07);s.position.copy(c).add(V((Math.random()-.5)*.2,(Math.random()-.3)*.3,(Math.random()-.5)*.2));S.add(s);
    const vel=V(dir*(1+Math.random()*2),1.2+Math.random()*2,(Math.random()-.5)*1.2);let t=0;
    add(dt=>{t+=dt;vel.y-=9.8*dt;s.position.addScaledVector(vel,dt);if(s.position.y<.03){s.position.y=.03;vel.set(0,0,0);s.scale.set(s.scale.x*1.6,s.scale.y*.6,1)}s.material.opacity=Math.max(0,1-t/1.1);if(t>1.1){kill(s);return false}})}
  const sp=blob(0xc0101e,.35,.85);sp.position.copy(c);S.add(sp);let t=0;add(dt=>{t+=dt;sp.scale.setScalar(.35+t*1.2);sp.material.opacity=Math.max(0,.85-t*4);if(t>.25){kill(sp);return false}})}
function dizzy(st,u,v){if(!st.stars){st.stars=[0,1,2,3].map(i=>{const s=sprite(TX.star,i%2?0xfff07a:0xffc93a,.24,1.05);S.add(s);return s})}
  const top=feet(u).add(V(0,(v.hero?(v.small?1.15:1.72):(v.h+(v.fly||0))*.95)+.08,0));st.st=(st.st||0)+DT*5;
  st.stars.forEach((s,i)=>{const a=st.st+i*Math.PI/2;s.position.set(top.x+Math.cos(a)*.38,top.y+Math.sin(a*2)*.04,top.z+Math.sin(a)*.32);s.material.rotation+=DT*4;s.scale.setScalar(.24+.06*Math.sin(st.st*2+i))})}
function undizzy(st){if(st.stars){st.stars.forEach(kill);st.stars=null}}
function heavy(u,v,col=0x7cc8ff){const s=sprite(softT,col,.2+Math.random()*.12,1.1);s.position.copy(feet(u)).add(V((Math.random()-.5)*.6,(v.hero?1.6:v.h)*Math.random()+.3,(Math.random()-.5)*.6));S.add(s);let t=0;
  add(dt=>{t+=dt;s.position.y-=dt*.9;s.material.opacity=Math.max(0,.8-t);if(t>.8){kill(s);return false}})}
function weaken(u,v){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:FLAME[Math.floor(Math.random()*4)],color:0x9a4dff,transparent:true,depthWrite:false,opacity:.7,blending:THREE.AdditiveBlending}));
  const r=.15+Math.random()*.25,an=Math.random()*6.28,H=v.hero?1.6:v.h;const o=V(Math.cos(an)*r,H*(.6+Math.random()*.4),Math.sin(an)*r);s.position.copy(feet(u)).add(o);s.scale.set(.34,-.8,1);S.add(s);let t=0;
  add(dt=>{t+=dt;o.y-=dt*1.1;s.position.copy(feet(u)).add(o);const e=Math.sin(Math.min(1,t/.8)*Math.PI);s.material.opacity=.7*e;if(t>.8){kill(s);return false}})}
function auras(units,cur){for(const [u,a] of AURA)if(!units.includes(u)||!vw(u)){undizzy(a);AURA.delete(u)}
  for(const u of units){const v=vw(u);if(!v)continue;let a=AURA.get(u);
    if(!a){a={k:0,boost:0,bt:0,c:ctx.color(u),acc:0,small:u.name==='Bombo',c1:0xffffff,c2:0xffffff,tb:0,ts:0,tw:0};AURA.set(u,a)}
    const sx=u.alive?statusOf(u):{buffs:[]};const boosted=a.bt>T;const hasB=sx.buffs.length>0;
    /* aura: only while buffed (or during a skill's surge) */
    const want=!u.alive?0:(boosted?a.boost:(hasB?.85:0));a.k=lerp(a.k,want,.1);
    if(boosted&&a.tint){a.c1=a.tint[0];a.c2=a.tint[1]}else if(hasB){const b=BUFFC[sx.buffs[Math.floor(T*.7)%sx.buffs.length]];a.c1=b[0];a.c2=b[1]}
    a.H=v.hero?(a.small?1.1:2):(v.h+(v.fly||0))*1.1;
    if(a.k>.03){a.acc+=DT*a.k*(HIGH?34:18);while(a.acc>1){a.acc-=1;tongue(a,v,a.k>1.2)}}else a.acc=0;
    if(!u.alive){undizzy(a);continue}
    if(sx.dot&&T>a.tb){a.tb=T+.45+Math.random()*.25;bleed(u,v)}
    if(sx.stun)dizzy(a,u,v);else undizzy(a);
    if(sx.slow&&Math.random()<DT*22)heavy(u,v);
    if(sx.down&&T>a.tw){a.tw=T+.09;weaken(u,v)}}}
function aura(u,k=1.6,dur=1,tint=null){/* boost */const a=AURA.get(u);if(!a)return;a.boost=k;a.bt=T+dur;a.tint=tint}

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

/* ---------- motion trail: a flowing energy ribbon between two points of a weapon ---------- */
function trail(g,c1=GOLD,len=16,width=1,c2=GOLD2){const N=len,pos=new Float32Array(N*2*3),uvA=new Float32Array(N*2*2),idx=[];
  for(let i=0;i<N;i++){uvA.set([i/(N-1),0,i/(N-1),1],i*4)}for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.BufferAttribute(uvA,2));geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*6).fill(0).map((x,i)=>i%3===2?1:0),3));geo.setIndex(idx);
  const m=shMat(F_TRAIL,{uC:{value:col(c1)},uC2:{value:col(c2)}});const me=new THREE.Mesh(geo,m);me.frustumCulled=false;S.add(me);
  const hist=[];let off=false,fade=1;
  add((dt)=>{m.uniforms.uT.value+=dt;if(!off&&g.parent&&g.visible){const a=wpt(g,'base'),b=wpt(g,'tip');if(width!==1){const mid=a.clone().add(b).multiplyScalar(.5);a.lerp(mid,1-width);b.lerp(mid,1-width)}hist.unshift([a,b])}
    else{fade-=dt*4;hist.pop()}
    while(hist.length>N)hist.pop();m.uniforms.uK.value=Math.max(0,fade);
    for(let i=0;i<N;i++){const h=hist[Math.min(i,hist.length-1)];if(!h)break;pos.set([h[0].x,h[0].y,h[0].z],i*6);pos.set([h[1].x,h[1].y,h[1].z],i*6+3)}
    geo.attributes.position.needsUpdate=true;
    if(off&&(fade<=0||!hist.length)){kill(me);return false}});
  return{stop(){off=true}}}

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
function impact(p,c=PUR,big=1){glint(p,1.3*big,.3);burst(p,c,GOLD2,1.9*big,.4);sparks(p,c,10*big,4.5*big,.5,.12);light(p,c,4*big,.3)}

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

/* large energy release: energy erupts from the ground, splashes outward and settles as sparks; fades fast so characters stay visible */
function explosion(p,c=PUR,size=1){const s=size,g=p.clone();g.y=0;
  eruption(g,c,GOLD2,s,.75);burst(g,GOLD,GOLD2,3*s,.55,true);burst(g,c,PUR2,2.2*s,.45,true);glint(p,1.7*s,.3);
  sparks(p,GOLD,24*s,7*s,.85,.15,-5);sparks(p,c,16*s,5*s,.75,.13,-3);light(p,GOLD,5*s,.5,12)}

/* ---------- cinematic camera (battle3d.js asks for this each frame) ---------- */
let camOv=null;
function camShot(fn,dur,cut=false){const t0=T;camOv={fn,t0,end:T+dur,cut};ctx.cine(true);return wait(dur)}
function camGet(){if(!camOv)return null;if(T>=camOv.end){camOv=null;ctx.cine(false);return null}const r=camOv.fn((T-camOv.t0)/(camOv.end-camOv.t0));r.cut=camOv.cut;camOv.cut=false;return r}

/* ---------- Kael pose ---------- */
function pose(u,clip,ts=1){const v=vw(u);if(v&&v.A&&v.A[clip])v.pend={clip,ts,t:performance.now()-200}}

/* ============ Randomizer Burst ============ */
const NAME={sword:'Phantom Blade',pistol:'Twin Fang',axe:'Ember Axe',hammer:'Meteor Hammer',spear:'Storm Spear'};
const ST=new Map();
/* over-the-shoulder shot: the caster large in front, the enemy in the distance */
function shoulder(u,tt,dur=1.2){const k0=feet(u),t0=chest(tt);return camShot(k=>{const e=ease.inOut(k);const tall=camera.aspect<1,back=tall?V(-.55,0,3.3):V(.45,0,2.5);
  const pos=k0.clone().add(back).add(V(e*.25,(tall?3.4:2.25)-e*.25,-e*.3)),look=t0.clone().lerp(chest(u),.25).add(V(0,.35,0));return{pos,look}},dur,true)}
async function summon(u,kinds,tt){const st={kinds,portals:[],weaps:[]};ST.set(u,st);const f=feet(u);
  pose(u,'cast',1.15);shoulder(u,tt,1.25);aura(u,1.5,1.3,[PUR,GOLD2]);
  /* energy vortex at the feet: the dice of chance spinning up */
  const vx=vortex(3,PUR,GOLD);vx.rotation.x=-Math.PI/2;vx.position.copy(f).add(V(0,.05,0));S.add(vx);st.vx=vx;let tv=0;
  add(dt=>{if(vx.userData.dead)return false;tv+=dt;vx.position.copy(feet(u)).add(V(0,.05,0));vx.scale.setScalar(3.2*ease.out(Math.min(1,tv/.4)));
    if(HIGH&&Math.random()<dt*26){const s2=sprite(softT,Math.random()<.5?GOLD:PUR,.1,1.3);const a=Math.random()*6.28,r=.3+Math.random()*1.2;s2.position.copy(feet(u)).add(V(Math.cos(a)*r,.05,Math.sin(a)*r));S.add(s2);let ts=0;add(d=>{ts+=d;s2.position.y+=d*(1.2+r);s2.material.opacity=1-ts/.8;if(ts>.8){kill(s2);return false}})}});
  eruption(f,PUR,GOLD2,.6,.65);glint(hand(u),1.5,.35);light(chest(u),PUR,4,.6);
  await wait(.35);
  /* three swirling rifts open behind Kael, each giving up a weapon */
  const OFF=[V(-1.05,2.05,.25),V(0,2.75,.35),V(1.05,2.05,.25)];
  for(let i=0;i<3;i++){const P=new THREE.Group();P.position.copy(f).add(OFF[i]);S.add(P);P.lookAt(P.position.clone().add(V(0,-.15,1)));
    const d=vortex(1.25,PUR,GOLD2);P.add(d);const d2=vortex(.8,0x6a2bd6,WHITE);d2.position.z=.01;d2.rotation.z=1;P.add(d2);P.userData.v=[d,d2];
    P.scale.setScalar(.01);st.portals.push(P);tween(.35,k=>P.scale.setScalar(Math.max(.01,k)),ease.back);
    const w=weapon(kinds[i],.85);w.position.copy(P.position).add(V(0,-.45,0));w.lookAt(w.position.clone().add(V(0,0,1)));w.scale.setScalar(.01);S.add(w);st.weaps.push(w);
    const base=w.position.clone();let tw=0;add(dt=>{if(!w.parent||w.userData.busy)return w.parent?undefined:false;tw+=dt;w.position.y=base.y+Math.sin(tw*3+i)*.05;w.rotation.z=Math.sin(tw*2+i)*.08});
    tween(.4,k=>w.scale.setScalar(Math.max(.01,.85*k)),ease.back);glint(P.position,1.2,.3);
    await wait(.16)}
  await wait(.45)}
function closePortal(P){if(!P||!P.parent)return;tween(.3,k=>P.scale.setScalar(Math.max(.01,1-k)),ease.in).then(()=>{(P.userData.v||[]).forEach(v=>v.userData.dead=true);kill(P)})}
async function ready(u,i){const st=ST.get(u);if(!st)return null;const w=st.weaps[i];w.userData.busy=true;ctx.say(u,NAME[st.kinds[i]],i);
  if(i>0){const old=st.weaps[i-1];if(old&&old.parent){const p=old.getWorldPosition(V());sparks(p,PUR,14,3,.5,.11,0);burst(p,PUR,PUR2,1.2,.35);const s0=old.scale.x;tween(.18,k=>old.scale.setScalar(Math.max(.01,(1-k)*s0))).then(()=>kill(old))}}
  closePortal(st.portals[i]);
  const hp=hand(u);glint(hp,1.4,.3);burst(hp,GOLD,GOLD2,1,.3);aura(u,1.4,.6,[PUR,GOLD2]);
  return w}
async function strike(u,i,kind,tt,fin,dmg){const st=ST.get(u),w=st&&st.weaps[i];if(!w)return;const S2=fin?1.35:1;
  const tp=()=>chest(tt);
  if(kind==='sword'){pose(u,'punch',1.3);let tr=null;
    const start=w.position.clone(),abv=tp().add(V(-.3,1.1,.75));
    await tween(.26,k=>{w.position.lerpVectors(start,abv,k);w.position.y+=Math.sin(k*Math.PI)*.6;w.scale.setScalar(.85*S2)},ease.inOut);
    const piv=tp().add(V(-.3,-.1,.55)),R=.18;tr=trail(w,PUR,12,.8);
    await tween(.17,k=>{const a=lerp(2.2,-.9,k);w.position.set(piv.x+Math.cos(a)*R,piv.y+Math.sin(a)*R,piv.z);w.lookAt(camera.position);w.rotateZ(a-Math.PI/2)},ease.in);
    flameSlash(tp(),PUR,GOLD2,1.7*S2,-.6);flameSlash(tp(),GOLD,WHITE,1.25*S2,-.35,.3);impact(tp(),PUR,S2);ctx.shake(fin?10:6);
    await dmg(tt,0);tr.stop()}
  else if(kind==='pistol'){pose(u,'magic',1.3);const tr=trail(w,GOLD,10,.6);
    const spot=()=>chest(u).add(V(.5,.3,-.55));const start=w.position.clone();
    await tween(.24,k=>{w.position.lerpVectors(start,spot(),k);w.scale.setScalar(.85*S2)},ease.inOut);
    for(let s=0;s<2;s++){w.lookAt(tp());w.rotateY(-Math.PI/2);const mz=wpt(w,'muzzle');
      glint(mz,1*S2,.2);burst(mz,GOLD,WHITE,.8*S2,.25);tracer(mz,tp(),GOLD,.03*S2);tracer(mz,tp(),PUR,.06*S2,.1);impact(tp(),GOLD,.75*S2);
      const back=w.position.clone();tween(.12,k=>w.position.copy(back).add(V(-.18*Math.sin(k*Math.PI),.05*Math.sin(k*Math.PI),0)));ctx.shake(4);
      await dmg(tt,s);await wait(.1)}
    tr.stop()}
  else if(kind==='axe'){pose(u,'punch',1.2);const tr=trail(w,0xff7a2f,18,1,0xffe08a);
    const a=w.position.clone(),b=tp();
    await tween(.42,k=>{w.position.lerpVectors(a,b,k);w.position.y+=Math.sin(k*Math.PI)*1.3;w.rotation.set(0,0,-k*Math.PI*5);w.scale.setScalar(.9*S2)},ease.in);
    tr.stop();w.visible=false;eruption(feet(tt),0xff6a1f,0xffe08a,.75*S2,.7);burst(tp(),0xff7a2f,0xffe08a,2.6*S2,.5);impact(tp(),GOLD,S2);ctx.shake(fin?11:8);
    await dmg(tt,0)}
  else if(kind==='hammer'){pose(u,'cast',1.4);const top=tp().add(V(0,3.6,0)),gr=feet(tt).add(V(0,.05,0));const start=w.position.clone();
    await tween(.25,k=>{w.position.lerpVectors(start,top,k);w.rotation.set(0,0,k*Math.PI*.4);w.scale.setScalar(lerp(.85,1.5,k)*S2)},ease.out);
    const tr=trail(w,PUR,14);await wait(.08);
    await tween(.14,k=>{w.position.lerpVectors(top,gr.clone().add(V(0,.9*S2,0)),k);w.rotation.z=lerp(Math.PI*.4,Math.PI,k)},ease.in);
    tr.stop();burst(gr,GOLD,GOLD2,2.6*S2,.55,true);eruption(gr,PUR,GOLD2,.7*S2,.6);impact(tp(),PUR,1.2*S2);sparks(gr,GOLD,18,6,.7,.15,-9);ctx.shake(fin?14:11);
    await dmg(tt,0);tween(.2,k=>w.scale.setScalar(Math.max(.01,(1-k)*1.5*S2)))}
  else if(kind==='spear'){pose(u,'magic',1.25);const tr=trail(w,0xc9a0ff,16,.5,WHITE);
    const a=w.position.clone(),b=tp();const dir=b.clone().sub(a).normalize();
    await tween(.14,k=>{w.quaternion.setFromUnitVectors(V(0,1,0),dir);w.position.copy(a).addScaledVector(dir,-.4*k);w.scale.setScalar(.95*S2)});
    await tween(.2,k=>{w.position.lerpVectors(a,b,k)},ease.in);tr.stop();impact(tp(),0xc9a0ff,S2);bolt(tp().add(V(0,6,0)),tp(),0xc9a0ff,.05*S2);ctx.shake(7);
    w.visible=false;
    for(let s=0;s<3;s++){const r=ctx.pickE();if(!r)break;const p=chest(r);bolt(p.clone().add(V((Math.random()-.5)*.8,7,0)),p,0xc9a0ff,.045*S2);glint(p,1.2,.25);light(p,0xc9a0ff,6,.2);
      burst(feet(r).add(V(0,.05,0)),0xb98cff,WHITE,1.6,.35,true);ctx.shake(5);await dmg(r,s);await wait(.08)}}
  await wait(.08)}
/* Kael dashes in for the finishing strike */
function dash(u,dur=.5){dashFx(u,dur,PUR);aura(u,2,dur+.3,[PUR,GOLD2])}
async function finale(u,tt){const k0=feet(u),t0=chest(tt);
  return camShot(k=>{const e=ease.inOut(Math.min(1,k*1.3));const mid=k0.clone().lerp(t0,.5);
    const tall=camera.aspect<1;const fromP=mid.clone().add(tall?V(.4,4.4,7.8):V(.4,3.4,5.6)),fromL=mid.clone().add(V(0,.8,0));
    const toP=t0.clone().add(tall?V(-.9,1.6,5):V(-1.3,1.0,3.3)),toL=t0.clone().add(V(-.5,.05,0));return{pos:fromP.lerp(toP,e),look:fromL.lerp(toL,e)}},1.5)}
function boom(tt,big=camera.aspect<1?.85:1.1){explosion(chest(tt),PUR,big);ctx.shake(16)}
function end(u){const st=ST.get(u);if(!st)return;ST.delete(u);
  st.weaps.forEach(w=>{if(w.parent){const p=w.getWorldPosition(V());sparks(p,PUR,10,2.5,.45,.11,0);const s0=w.scale.x;tween(.25,k=>w.scale.setScalar(Math.max(.01,s0*(1-k)))).then(()=>kill(w))}});
  st.portals.forEach(closePortal);
  if(st.vx){const v=st.vx,s0=v.scale.x;tween(.45,k=>{v.scale.setScalar(s0*(1+k*.4));v.material.uniforms.uK.value=1-k}).then(()=>{v.userData.dead=true;kill(v)})}}

/* ============ Lucky Strike (Kael's basic): one small rift by the shoulder, one weapon, one blow, then it breaks up ============ */
async function lucky(u,kind,tt,dmg){pose(u,'cast',1.35);const hp=hand(u);glint(hp,1.1,.3);sparks(hp,GOLD,10,2,.4,.08,0);
  const P=new THREE.Group();P.position.copy(chest(u)).add(V(.8,.65,.1));S.add(P);P.lookAt(P.position.clone().add(V(0,-.1,1)));
  const d=vortex(1.05,PUR,GOLD2);P.add(d);P.userData.v=[d];P.scale.setScalar(.01);tween(.25,k=>P.scale.setScalar(Math.max(.01,k)),ease.back);
  const w=weapon(kind,.8);w.position.copy(P.position).add(V(0,-.1,0));w.lookAt(w.position.clone().add(V(0,0,1)));w.scale.setScalar(.01);S.add(w);
  await tween(.28,k=>w.scale.setScalar(Math.max(.01,.8*k)),ease.back);glint(w.position,1.2,.25);
  const st={kinds:[kind],portals:[P],weaps:[w]};ST.set(u,st);closePortal(P);
  try{await strike(u,0,kind,tt,false,dmg)}finally{ST.delete(u);
    if(w.parent){const p=w.getWorldPosition(V());sparks(p,PUR,10,2.5,.45,.11,0);const s0=w.scale.x;tween(.22,k=>w.scale.setScalar(Math.max(.01,s0*(1-k)))).then(()=>kill(w))}}}

/* ============ skill camera, for every hero ============
   Active: a close shot in front of the hero while they show the move, then the camera swings behind them for the attack.
   Ultimate: a low hero shot that pushes in on the wind-up pose, then pulls out behind the hero while the skill plays. */
const tallK=()=>camera.aspect<1?1.4:1;
/* a in radians around the hero: 0 = straight in front of them (toward the enemies), + = to their left side on screen */
function frontShot(u,dur,o,cut=true){return camShot(k=>{const e=ease.inOut(k),f=feet(u),c=chest(u),a=lerp(o.a0,o.a1,e),R=lerp(o.r0,o.r1,e)*tallK();
  return{pos:f.clone().add(V(Math.sin(a)*R,lerp(o.h0,o.h1,e),-Math.cos(a)*R)),look:c.clone().add(V(0,lerp(o.l0||0,o.l1||.1,e),0)),roll:lerp(o.q0||0,o.q1||0,e)}},dur,cut)}
function behindShot(u,tt,dur,o={},cut=true){const{r0=2.3,r1=3.2,h0=1.9,h1=2.4,side=.75,mid=.55,roll=.07}=o;
  return camShot(k=>{const e=ease.out(k),f=feet(u);const tp=tt&&vw(tt)?chest(tt):f.clone().add(V(0,1,-6));const dir=tp.clone().sub(f);dir.y=0;if(dir.lengthSq()<1e-4)dir.set(0,0,-1);dir.normalize();
    const R=lerp(r0,r1,e)*tallK(),right=V(-dir.z,0,dir.x);
    return{pos:f.clone().addScaledVector(dir,-R).addScaledVector(right,side*tallK()).add(V(0,lerp(h0,h1,e),0)),look:f.clone().lerp(tp,mid).add(V(0,1,0)),roll:roll*Math.sin(Math.min(1,k*1.6)*Math.PI*.5)*(1-k*.4)}},dur,cut)}
async function skillCam(u,tt,kind,opt={}){const col=ctx.color(u);
  if(kind==='active'){aura(u,1.8,1.2,[col,WHITE]);light(chest(u),col,3,.9);sparks(chest(u),col,12,1.6,.6,.09,1.5);
    await frontShot(u,opt.front||.85,{r0:3,r1:2.1,h0:1.05,h1:1.35,a0:-.6,a1:.25,q0:-.06,q1:.05});
    if(opt.back!==false)behindShot(u,tt,opt.backDur||1.9);return}
  /* Ultimate */
  aura(u,2.6,2.2,[col,GOLD2]);eruption(feet(u),col,WHITE,.6,1.3);light(chest(u),col,5,1.4);
  await frontShot(u,.65,{r0:5.4,r1:4,h0:.55,h1:.75,a0:.75,a1:.45,l0:.35,l1:.3,q0:.12,q1:.08});
  glint(chest(u),1.6,.5);sparks(feet(u).add(V(0,.2,0)),col,20,2.5,.8,.1,3);
  await frontShot(u,.85,{r0:4,r1:1.65,h0:.75,h1:1.45,a0:.45,a1:-.12,l0:.3,l1:.15,q0:.08,q1:-.05},false);
  flashAt(chest(u),WHITE,2.4,.3);burst(chest(u),col,WHITE,1.8,.4);ctx.shake(5);
  if(opt.back!==false)behindShot(u,tt,opt.backDur||2.8,{r0:1.5,r1:5.4,h0:1.5,h1:3.5,side:.6,mid:.5,roll:-.11})}

/* Kael's Ultimate (cinematic) lives in kael_ult3d.js and is built from the pieces above */
const KU=makeKaelUlt({S,camera,ctx,add,wait,tween,kill,sprite,shMat,flameSlash,burst,vortex,eruption,glint,sparks,flashAt,shock,light,impact,explosion,
  feet,chest,hand,vw,pose,camShot,aura,TX,softT,heroMat,glowM,outline,HIGH,ease,weapon,trail,F_SLASH,ctex,NOISE,VS,setTS:v=>{TSC=v}});
/* ---------- NU VFX Studio effects: recipes in vfx/<name>.json, made and tuned on the NU VFX Studio page ---------- */
try{NU=createVFX(S,camera,{onFlash:(c,k)=>{if(ctx.flash)ctx.flash(c,k)}})}catch(e){console.error('nu vfx off',e);NU=null}
const NUC=new Map();
function nuLoad(name){if(!NUC.has(name))NUC.set(name,fetch('vfx/'+encodeURIComponent(name)+'.json').then(r=>{if(!r.ok)throw new Error('vfx/'+name+'.json '+r.status);return r.json()}).catch(e=>{NUC.delete(name);throw e}));return NUC.get(name)}
/* play an effect from caster u toward target t (units); fx is a file name in vfx/ or a recipe object; resolves when it ends */
async function nuPlay(fx,u,t,mods={}){if(!NU)return;const rec=typeof fx==='string'?await nuLoad(fx):fx;if(!NU)return;
  const tg=Array.isArray(mods.targets)?mods.targets.filter(Boolean).map(feet):undefined;/* mods.targets: every unit for layers placed at "each" */
  return NU.play(rec,{caster:u?feet(u):undefined,target:t?feet(t):undefined,targets:tg},mods)}
const nu={play:nuPlay,load:nuLoad,clear:()=>{if(NU)NU.clear()},get shake(){return NU?NU.shake:null},setPx:h=>{if(NU)NU.setPixelHeight(h)}};
/* Veyra's Ultimate "Final Lockdown" (veyra_ult3d.js): Studio recipe + her motion, camera and timing */
const VU=makeVeyraUlt({camera,feet,chest,pose,camShot,wait,ease,dashFx,nu,setTS:v=>{TSC=v}});
return{update,dt:()=>DT,nu,veyra:{ult:VU.ult},camGet,wait,pose,impact,explosion,slashArc,flameSlash,burst,vortex,eruption,glint,aura,auras,dashFx,bolt,tracer,shock,sparks,flashAt,trail,weapon,
  kael:{summon,ready,strike,dash,finale,boom,end,lucky,NAME,ult:KU.ult,mk:KU},skillCam,cam:{frontShot,behindShot}}}
