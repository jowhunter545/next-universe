/* NEXT UNIVERSE – Kael's Ultimate "Fortune's Arsenal" (3D cinematic).
   A dimensional rift tears open, a treasure chest bursts out, weapons fly from it, three are chosen,
   Kael attacks with each (blade sweep, rifle beam, pistol + coin ricochet), then fuses them into a rainbow
   orb that crashes onto the field. Built on the vfx3d.js toolkit (K). Battle rules stay in kits.js:
   it passes foes() and hit(enemy, mult). */
import * as THREE from 'three';

export function makeKaelUlt(K){
const {S,camera,ctx,add,wait,tween,kill,sprite,shMat,flameSlash,burst,vortex,eruption,glint,sparks,flashAt,shock,light,impact,explosion,
  feet,chest,hand,vw,pose,camShot,aura,TX,softT,heroMat,glowM,outline,HIGH,ease,weapon,trail,F_SLASH}=K;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp;
const PUR=0xa64dff,PUR2=0xd59bff,GOLD=0xffc94d,GOLD2=0xfff0b8,WHITE=0xffffff,ICE=0x8fd0ff;
const RAIN=[0xff5a8c,0xffb347,0xfff07a,0x7dffb0,0x6ad7ff,0x8f7bff,0xe07bff];
const UP=V(0,1,0);
const rnd=(a,b)=>a+Math.random()*(b-a);
/* remove from the scene without disposing (for clones that share geometry) */
const drop=o=>{if(o&&o.parent)o.parent.remove(o)};

/* =====================================================================
   2D overlay: anime screen effects drawn over the 3D view
   ===================================================================== */
let OV=null,og=null;const OVFX=[];let ovOn=false;
if(typeof CanvasRenderingContext2D!=='undefined'&&!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
function ovInit(){if(OV)return;const host=(ctx.overlayHost&&ctx.overlayHost())||document.getElementById('stage')||document.body;
  OV=document.createElement('canvas');OV.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:'+(ctx.overlayZ||1);
  /* in the game: above the 3D view, below the 2D effects canvas (damage numbers) and the HUD */
  const cv=document.getElementById('cv');if(cv&&cv.parentNode===host)host.insertBefore(OV,cv);else host.appendChild(OV);og=OV.getContext('2d')}
function ovAdd(fn){ovInit();OVFX.push({fn,t:0});if(!ovOn){ovOn=true;add(dt=>{ovUpdate(dt);if(!OVFX.length){og.clearRect(0,0,OV.width,OV.height);ovOn=false;return false}})}}
function ovUpdate(dt){const r=OV.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.max(2,Math.round(r.width*dpr)),H=Math.max(2,Math.round(r.height*dpr));
  if(OV.width!==W||OV.height!==H){OV.width=W;OV.height=H}og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,W,H);
  for(let i=0;i<OVFX.length;i++){const f=OVFX[i];f.t+=dt;let keep;try{og.save();keep=f.fn(og,W,H,f.t);og.restore()}catch(e){console.error(e);keep=false}if(keep===false){OVFX.splice(i,1);i--}}}
const px=(W)=>W/600;
function bars(dur){ovAdd((g,W,H,t)=>{if(t>=dur)return false;const e=Math.min(1,t/.25)*Math.min(1,(dur-t)/.3);const h=H*.075*e;g.fillStyle='#05020c';g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)})}
function flash(dur,c='255,255,255',peak=1,hold=0){ovAdd((g,W,H,t)=>{if(t>=dur)return false;const a=t<hold?peak:peak*(1-(t-hold)/Math.max(.001,dur-hold));g.fillStyle=`rgba(${c},${Math.max(0,a)})`;g.fillRect(0,0,W,H)})}
function dim(dur,a=.4,c='10,3,28'){ovAdd((g,W,H,t)=>{if(t>=dur)return false;const e=Math.min(1,t/.12)*Math.min(1,(dur-t)/.15);g.fillStyle=`rgba(${c},${a*e})`;g.fillRect(0,0,W,H)})}
/* anime focus lines rushing to a point */
function speedLines(dur,o={}){const {cx=.5,cy=.45,c='255,255,255',n=HIGH?90:60,inner=.32,a=.8}=o;
  ovAdd((g,W,H,t)=>{if(t>=dur)return false;const e=Math.min(1,t/.08)*Math.min(1,(dur-t)/.15);const R=Math.hypot(W,H),m=Math.min(W,H),X=cx*W,Y=cy*H;
    g.fillStyle=`rgba(${c},${a*e})`;for(let i=0;i<n;i++){const an=Math.random()*6.2832,w=(.0015+Math.random()*.007)*R,r1=m*inner*(.75+Math.random()*.8),ca=Math.cos(an),sa=Math.sin(an);
      g.beginPath();g.moveTo(X+ca*R-sa*w,Y+sa*R+ca*w);g.lineTo(X+ca*R+sa*w,Y+sa*R-ca*w);g.lineTo(X+ca*r1,Y+sa*r1);g.fill()}})}
/* Honkai-style criss-cross of light lines over the whole screen */
function crossLines(dur,n=10,cols=['255,255,255','205,160,255','150,195,255']){const L=[];for(let i=0;i<n;i++)L.push({x:rnd(.15,.85),y:rnd(.2,.8),an:Math.random()*Math.PI,d:Math.random(),c:cols[i%cols.length],w:rnd(.6,2.2)});
  ovAdd((g,W,H,t)=>{const k=t/dur;if(k>=1)return false;const R=Math.hypot(W,H);g.globalCompositeOperation='lighter';
    for(const l of L){const kk=clamp((k-l.d*.35)/.65,0,1);if(kk<=0)continue;const grow=ease.out(Math.min(1,kk*4)),fade=1-kk;const X=l.x*W,Y=l.y*H,ca=Math.cos(l.an),sa=Math.sin(l.an),len=R*grow;
      g.strokeStyle=`rgba(${l.c},${fade*.35})`;g.lineWidth=l.w*px(W)*7*(1-kk*.6);g.beginPath();g.moveTo(X-ca*len,Y-sa*len);g.lineTo(X+ca*len,Y+sa*len);g.stroke();
      g.strokeStyle=`rgba(${l.c},${fade})`;g.lineWidth=l.w*px(W)*(1+2.5*(1-grow));g.stroke()}})}
/* the screen breaks into glass shards that fly apart */
function shatter(dur,cx=.5,cy=.48){const sh=[],N=HIGH?56:34;for(let i=0;i<N;i++){const an=Math.random()*6.2832,r=Math.sqrt(Math.random())*.75,s=rnd(.03,.13),pts=[];const nv=3+(Math.random()<.5?1:0);
    for(let k=0;k<nv;k++){const a=k/nv*6.2832+rnd(-.5,.5);pts.push([Math.cos(a)*s*rnd(.5,1.2),Math.sin(a)*s*rnd(.5,1.2)])}
    sh.push({x:cx+Math.cos(an)*r*.55,y:cy+Math.sin(an)*r*.75,vx:Math.cos(an)*rnd(.2,1.1),vy:Math.sin(an)*rnd(.2,1.1)-.15,rot:Math.random()*6,vr:rnd(-7,7),pts,c:['255,255,255','215,175,255','165,205,255','255,225,170'][i%4]})}
  ovAdd((g,W,H,t)=>{const k=t/dur;if(k>=1)return false;const m=Math.min(W,H);
    for(const s of sh){const x=(s.x+s.vx*t)*W,y=(s.y+s.vy*t+.45*t*t)*H;g.setTransform(1,0,0,1,x,y);g.rotate(s.rot+s.vr*t);g.beginPath();s.pts.forEach(([a,b],i)=>i?g.lineTo(a*m,b*m):g.moveTo(a*m,b*m));g.closePath();
      g.fillStyle=`rgba(${s.c},${.5*(1-k)})`;g.fill();g.lineWidth=1.6*px(W);g.strokeStyle=`rgba(255,255,255,${.95*(1-k)})`;g.stroke()}g.setTransform(1,0,0,1,0,0)})}
/* character cut-in band (art + title) */
const ART=new Image();ART.src=ctx.art||'img/art_kael.webp';
function cutIn(dur,title,sub){ovAdd((g,W,H,t)=>{if(t>=dur)return false;const inK=ease.out(Math.min(1,t/.2)),outK=t>dur-.2?ease.in((t-(dur-.2))/.2):0;
    const bh=Math.min(H*.25,W*.5),yc=H*.47,off=(1-inK)*W*1.3-outK*W*1.3,P=px(W);
    g.translate(0,yc);g.transform(1,-.13,0,1,0,0);
    const gr=g.createLinearGradient(0,-bh/2,0,bh/2);gr.addColorStop(0,'rgba(28,8,60,.95)');gr.addColorStop(.5,'rgba(96,34,182,.95)');gr.addColorStop(1,'rgba(28,8,60,.95)');
    g.fillStyle=gr;g.fillRect(off-W*.2,-bh/2,W*1.4,bh);g.fillStyle='#ffd77a';g.fillRect(off-W*.2,-bh/2-4*P,W*1.4,3*P);g.fillRect(off-W*.2,bh/2+1*P,W*1.4,3*P);
    g.save();g.beginPath();g.rect(off-W*.2,-bh/2,W*1.4,bh);g.clip();g.globalCompositeOperation='lighter';
    for(let i=0;i<16;i++){const y=((i*.618)%1-.5)*bh,l=W*rnd(.15,.5),x=off+((t*2.6+i*.37)%1)*W*1.6-l;g.fillStyle=`rgba(210,170,255,${rnd(.1,.3)})`;g.fillRect(x,y,l,1.6*P)}
    g.globalCompositeOperation='source-over';
    if(ART.complete&&ART.naturalWidth){const ah=bh*2.3,aw=ah*ART.naturalWidth/ART.naturalHeight;g.drawImage(ART,off+W*.66-aw/2+t*W*.05,-ah*.24,aw,ah)}g.restore();
    g.shadowColor='#b06bff';g.shadowBlur=14*P;g.fillStyle='#ffffff';g.font=`italic 900 ${Math.round(bh*.2)}px system-ui,'Segoe UI',sans-serif`;g.textAlign='left';
    g.fillText(title,off+W*.04,0);g.shadowBlur=6*P;g.fillStyle='#ffd98a';g.font=`700 ${Math.round(bh*.1)}px system-ui,'Segoe UI',sans-serif`;g.fillText(sub,off+W*.05,bh*.2)})}
/* weapon name tag */
function tag(dur,text,c='#e9d2ff'){ovAdd((g,W,H,t)=>{if(t>=dur)return false;const e=Math.min(1,t/.12)*Math.min(1,(dur-t)/.2),P=px(W);g.globalAlpha=e;
    const y=H*.8,x=W*.06+(1-ease.out(Math.min(1,t/.2)))*-W*.2;g.fillStyle='rgba(20,6,44,.75)';g.beginPath();g.moveTo(x,y-18*P);g.lineTo(x+W*.62,y-18*P);g.lineTo(x+W*.58,y+14*P);g.lineTo(x-W*.04,y+14*P);g.fill();
    g.fillStyle='#ffd77a';g.fillRect(x,y+14*P,W*.5,2*P);g.fillStyle=c;g.font=`italic 800 ${Math.round(20*P)}px system-ui,'Segoe UI',sans-serif`;g.textAlign='left';g.fillText(text,x+10*P,y+6*P)})}

/* =====================================================================
   materials and shaders
   ===================================================================== */
let MT=null;
function mats(){if(MT)return MT;
  const veins=K.ctex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineCap='round';
    for(let i=0;i<18;i++){let x=Math.random()*w,y=Math.random()*h;g.lineWidth=rnd(1,2.6);g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=rnd(-34,34);y+=rnd(-34,34);g.lineTo(x,y)}g.stroke()}});
  veins.wrapS=veins.wrapT=THREE.RepeatWrapping;veins.repeat.set(1.6,1.6);
  MT={WH:heroMat({color:0xece6fa},0xffffff,.55),GD:heroMat({color:0xffe2a0},0xfffaf0,.9),DK:heroMat({color:0x1d1430},0xa66bff,.45),
    PANEL:heroMat({color:0x2b1a3c,emissive:0x8a3cff,emissiveMap:veins,emissiveIntensity:1.6},0xc79bff,.45),
    GL:glowM(0xb35cff,2.6),GEM:glowM(0xa04bff,2.3),GEM2:glowM(0xf0d8ff,2.6),
    GHOST:new THREE.MeshBasicMaterial({color:new THREE.Color(0xf4ecff).multiplyScalar(1.6),transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})};
  MT.GHOST.toneMapped=false;return MT}
const NOISE=K.NOISE,VS=K.VS;
/* jagged tear in space with a galaxy inside, white-hot rim and cracks */
function riftMat(){const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uOpen:{value:0},uK:{value:1},uSeed:{value:Math.random()*40}},vertexShader:VS,transparent:true,depthWrite:false,side:THREE.DoubleSide,
  fragmentShader:'uniform float uT,uOpen,uK,uSeed;varying vec2 vUv;varying vec3 vP,vN,vV;\n'+NOISE+`
  void main(){vec2 p=vUv*2.-1.;float o=max(uOpen,.012);vec2 q=vec2(p.x/o,p.y);float an=atan(q.y,q.x),rr=length(q);
    float jag=fbm(vec2(an*2.3+uSeed,1.3))*.42+fbm(vec2(an*10.+uSeed,4.1))*.2;float R=.38+jag*.55;float d=rr-R;
    float inside=smoothstep(.025,-.025,d);
    vec2 gq=p*vec2(2.6,1.8);float gr=length(gq),sw=atan(gq.y,gq.x)+gr*2.4-uT*1.1;vec2 gp=vec2(cos(sw),sin(sw))*gr;
    float n=fbm(gp*1.35+uSeed);float st=step(.982,h21(floor(p*vec2(70.,90.)+uSeed)))*(.55+.45*sin(uT*7.+p.x*50.));
    vec3 gal=mix(vec3(.015,.0,.05),vec3(.32,.07,.72),smoothstep(.3,.85,n))+vec3(1.,.75,1.)*pow(smoothstep(.62,1.,n),3.)*1.3+vec3(st*1.6);
    gal*=.55+.9*smoothstep(R,.0,rr);
    float rim=exp(-abs(d)*22.)*(.65+.7*fbm(vec2(an*7.,uT*3.5)));float halo=exp(-max(d,0.)*4.)*.5;
    float cr=0.;for(int i=0;i<6;i++){float fi=float(i);float ai=h21(vec2(fi,uSeed))*6.2832;float len=.25+.55*h21(vec2(uSeed,fi+3.));
      float wig=.09*sin(rr*16.+fi*2.)+.05*sin(rr*41.+fi);float dd=abs(sin(an-ai+wig))*rr;cr+=smoothstep(.011,.0,dd)*step(R,rr)*smoothstep(R+len,R+len*.4,rr);}
    cr*=smoothstep(.45,.9,uOpen);
    vec3 c=gal*inside+(vec3(1.,.96,1.)*(rim*1.45+cr*1.3)+vec3(.62,.25,1.)*halo*1.1)*(1.-inside*.7);
    float a=clamp(inside+rim+cr+halo*.7,0.,1.)*uK;gl_FragColor=vec4(c,a);}`});m.toneMapped=false;return m}
/* rainbow energy orb */
function orbMat(){return shMat(`void main(){float f=1.-abs(dot(vN,vV));float n=fbm(vec2(atan(vP.z,vP.x)*2.+uT*1.5,vP.y*3.-uT*2.)+uSeed);
  vec3 r=.55+.45*cos(6.2832*(vec3(0.,.33,.67)+n*1.3+uT*.4+vP.y*.6));float core=pow(1.-f,2.2);
  vec3 c=mix(r*1.4,vec3(1.),core*.7);float a=(.25+f*.85+core*.35)*uK;gl_FragColor=vec4(c*a*1.05,a);}`)}
/* flowing energy along a blade or beam (uses local x) */
function flowMat(c1,c2,dir=1){return shMat(`uniform float uDir;void main(){float x=vP.x*2.6-uT*3.*uDir;float n=fbm(vec2(x,vP.y*9.+uSeed))*.75+fbm(vec2(x*2.3,vP.y*15.))*.35;
  float a=(.45+.75*smoothstep(.35,.85,n))*uK;vec3 c=mix(uC,uC2,smoothstep(.55,.95,n));gl_FragColor=vec4(c*a*1.6,a);}`,{uC:{value:new THREE.Color(c1)},uC2:{value:new THREE.Color(c2)},uDir:{value:dir}})}
/* beam: open cylinder, uv.y along, bright core */
function beamMat(c1,c2){return shMat(`void main(){float f=abs(dot(vN,vV));float n=fbm(vec2(vUv.x*4.,vUv.y*6.-uT*9.)+uSeed);
  float a=(pow(f,1.5)*1.2+.25*n)*uK;vec3 c=mix(uC,uC2,pow(f,3.)+n*.3);gl_FragColor=vec4(c*a*1.8,a);}`,{uC:{value:new THREE.Color(c1)},uC2:{value:new THREE.Color(c2)}})}
function tick(m,obj){add(dt=>{if(!obj.parent)return false;m.uniforms.uT.value+=dt})}

/* =====================================================================
   models: weapons traced from the concept art (white armour, gold trim, star gem, purple glow)
   ===================================================================== */
function offsetPx(pts,d){const n=pts.length;let A=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const sg=A>0?1:-1;
  const nz=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};
  return pts.map((p,i)=>{const p0=pts[(i-1+n)%n],p2=pts[(i+1)%n];const e1=nz([p[0]-p0[0],p[1]-p0[1]]),e2=nz([p2[0]-p[0],p2[1]-p[1]]);
    const n1=[e1[1]*sg,-e1[0]*sg],n2=[e2[1]*sg,-e2[0]*sg];let b=[n1[0]+n2[0],n1[1]+n2[1]];const bl=Math.hypot(b[0],b[1]);b=bl>1e-6?[b[0]/bl,b[1]/bl]:n1;
    const c=Math.max(.35,b[0]*n1[0]+b[1]*n1[1]);return[p[0]+b[0]*d/c,p[1]+b[1]*d/c]})}
function W_(s,cx,cy){
  const g=new THREE.Group(),inner=new THREE.Group();inner.rotation.y=-Math.PI/2;g.add(inner);
  const cv=(x,y)=>[(x-cx)*s,(cy-y)*s];
  const shape=pts=>{const sh=new THREE.Shape();pts.forEach(([x,y],i)=>{const [X,Y]=cv(x,y);i?sh.lineTo(X,Y):sh.moveTo(X,Y)});sh.closePath();return sh};
  const prism=(pts,t,mat,ol=true)=>{const geo=new THREE.ExtrudeGeometry(shape(pts),{depth:t,bevelEnabled:true,bevelThickness:Math.min(.008,t*.15),bevelSize:.004,bevelSegments:1,curveSegments:4});
    geo.translate(0,0,-t/2);const m=new THREE.Mesh(geo,mat);inner.add(m);if(ol&&mat.isMeshToonMaterial)outline(m,1.15,0x150c25);return m};
  const M=mats();
  const api={g,inner,cv,s,
    plate(pts,t,mat=M.WH,rim=10){prism(pts,t,mat);if(rim)prism(offsetPx(pts,rim),t*.76,M.GD,true)},
    prism,
    star(x,y,R,t,rx){const [X,Y]=cv(x,y);const st=(Ro,Rx,ri,d,mat)=>{const sh=new THREE.Shape();for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/4,r=i%2?ri:(i%4===0?Ro:Rx);const P=[X+Math.cos(a)*r,Y+Math.sin(a)*r];i?sh.lineTo(...P):sh.moveTo(...P)}sh.closePath();
        const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.006,bevelSize:.004,bevelSegments:1});geo.translate(0,0,-d/2);const m=new THREE.Mesh(geo,mat);inner.add(m);if(mat.isMeshToonMaterial)outline(m,1.1,0x150c25)};
      rx=rx||R;st(R,rx,R*.38,t+.03,M.GD);st(R*.76,rx*.76,R*.3,t+.042,M.WH);
      const gm=new THREE.Mesh(new THREE.OctahedronGeometry(R*.42,0),M.GEM);gm.position.set(X,Y,0);gm.scale.set(.9,1.18,(t/2+.05)/(R*.42));inner.add(gm);
      const hl=new THREE.Mesh(new THREE.OctahedronGeometry(R*.16,0),M.GEM2);hl.position.set(X,Y+R*.12,0);hl.scale.set(1,1.2,(t/2+.06)/(R*.16));inner.add(hl)},
    cyl(x0,x1,y,r,mat,ol=true){const [X0,Y]=cv(x0,y),[X1]=cv(x1,y);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,Math.abs(X1-X0),20),mat);m.rotation.z=Math.PI/2;m.position.set((X0+X1)/2,Y,0);inner.add(m);if(ol&&mat.isMeshToonMaterial)outline(m,1.1,0x150c25);return m},
    ring(x,y,R,r,mat){const [X,Y]=cv(x,y);const m=new THREE.Mesh(new THREE.TorusGeometry(R,r,8,24),mat);m.rotation.y=Math.PI/2;m.position.set(X,Y,0);inner.add(m);return m},
    flow(pts,t,c1,c2){const sh=shape(pts);const geo=new THREE.ShapeGeometry(sh);const m=flowMat(c1,c2);for(const z of [t/2+.004,-t/2-.004]){const me=new THREE.Mesh(geo,m);me.position.z=z;inner.add(me)}tick(m,g);return m},
    pt(x,y){const [X,Y]=cv(x,y);return V(0,Y,X)}};
  return api}
function mkSword(){const M=mats();const A=W_(.00085,330,300),t=.045;
  const blade=[[760,214],[1960,232],[2150,305],[1960,378],[760,392]];
  A.prism(blade,t*.8,M.WH);A.prism(offsetPx(blade,9),t*.62,M.GD);
  A.flow([[800,262],[1920,276],[2085,305],[1920,334],[800,348]],t*.8,0x7a2cff,0xf2d6ff);
  for(const x of [1120,1380,1640,1880]){const k=(x-760)/1390,w=60*(1-k*.45);A.prism([[x-70*(1-k*.4),303],[x,303-w],[x+70*(1-k*.4),303],[x,303+w]],t*.8+.01,M.GD)}
  const up=[[575,35],[660,95],[740,150],[770,185],[700,192],[640,165],[600,120]],hook=[[760,158],[840,186],[910,212],[800,232],[762,214]],sp=[[495,195],[555,118],[565,205]];
  const mir=p=>p.map(([x,y])=>[x,600-y]).reverse();
  for(const s of [up,hook]){A.plate(s,t*.85);A.plate(mir(s),t*.85)}A.prism(sp,t*.8,M.GD);A.prism(mir(sp),t*.8,M.GD);
  A.star(600,300,200*A.s,t,170*A.s);
  A.cyl(200,470,300,34*A.s,M.DK);for(const x of [205,218,438,452])A.ring(x,300,37*A.s,.009,M.GD);
  A.star(130,300,112*A.s,t);
  A.g.userData={tip:A.pt(2150,305),base:A.pt(820,305),len:1.8,grip:A.pt(330,300)};return A.g}
function mkRifle(){const M=mats();const A=W_(.0007,650,380),t=.075;
  A.plate([[40,190],[330,198],[520,250],[500,300],[170,330],[100,520],[40,540]],t);A.prism([[190,245],[340,250],[320,295],[180,300]],t+.012,M.GL,false);
  A.prism([[22,175],[112,182],[112,555],[22,550]],t*1.15,M.GD);
  A.plate([[480,150],[1290,150],[1310,175],[1760,165],[1830,175],[1830,255],[1700,250],[1690,290],[1230,300],[700,305],[480,255]],t);
  A.prism([[520,240],[1260,245],[1300,305],[960,332],[620,315]],t*.9,M.DK);
  A.prism([[600,315],[705,318],[650,560],[560,560]],t*.85,M.DK);A.prism([[615,360],[660,362],[615,520],[585,520]],t*.85+.012,M.GL,false);A.prism([[470,520],[680,520],[670,612],[520,600]],t,M.GD);
  A.prism([[960,330],[1100,330],[1185,600],[1040,630]],t*.85,M.DK);A.prism([[1000,360],[1060,360],[1120,560],[1070,580]],t*.85+.012,M.GL,false);A.prism([[1010,600],[1210,590],[1200,655],[1030,660]],t,M.GD);
  for(let i=0;i<4;i++){const x=1030+i*28;A.prism([[x,262],[x+12,232],[x+24,232],[x+12,262]],t+.012,M.GL,false)}
  A.prism([[1300,265],[1650,262],[1640,282],[1300,286]],t+.012,M.GL,false);
  A.plate([[1790,168],[2040,92],[1960,182]],t*.7);A.plate([[1700,252],[1890,210],[1845,265]],t*.7);A.plate([[480,152],[560,140],[700,150],[540,170]],t*.6);
  A.cyl(1830,2040,215,35*A.s,M.DK);A.ring(2043,215,30*A.s,.01,M.GL);
  A.cyl(820,1390,48,38*A.s,M.DK);for(const x of [850,940,1120,1230,1360])A.ring(x,48,40*A.s,.009,M.GD);A.ring(1393,48,27*A.s,.012,M.GL);
  A.prism([[1000,82],[1140,82],[1150,152],[990,152]],t*.6,M.DK);
  A.star(790,225,190*A.s,t,150*A.s);
  A.g.userData={tip:A.pt(2045,215),base:A.pt(500,215),len:1.45,muzzle:A.pt(2060,215)};return A.g}
function mkPistol(){const M=mats();const A=W_(.00045,620,420),t=.065;
  A.plate([[560,135],[780,128],[1230,118],[1450,132],[1462,290],[1110,298],[1070,330],[800,335],[640,330],[560,300]],t,M.WH,9);
  A.prism([[700,300],[1480,292],[1500,388],[1090,392],[720,380]],t*.9,M.DK);
  A.plate([[400,330],[650,335],[700,400],[640,520],[610,600],[605,830],[255,842],[238,790],[330,560],[370,430]],t,M.WH,9);
  A.prism([[395,560],[560,500],[575,790],[385,790]],t+.012,M.DK);
  for(const p of [[[830,116],[1000,114],[1000,138],[830,140]],[[820,298],[990,296],[990,322],[820,324]],[[1070,278],[1250,274],[1250,296],[1070,300]],[[400,600],[330,610],[300,760],[370,700]]])A.prism(p,t+.01,M.GL,false);
  A.plate([[560,175],[180,288],[470,262],[560,240]],t*.7,M.GL,9);
  for(const p of [[[540,150],[265,160],[500,198]],[[480,128],[360,72],[600,122]],[[650,122],[650,46],[790,118]],[[1240,122],[1545,45],[1420,128]]])A.plate(p,t*.7,M.WH,9);
  A.prism([[1100,392],[1475,332],[1450,405],[1110,412]],t*.8,M.GD);A.prism([[232,800],[245,865],[630,865],[612,800]],t*1.1,M.GD);
  A.cyl(1500,1550,262,118*A.s,M.DK);A.ring(1553,262,90*A.s,.012,M.GL);
  const guard=new THREE.Mesh(new THREE.TorusGeometry(.075,.011,6,20,Math.PI*1.2),M.GD);const [gx,gy]=A.cv(850,450);guard.position.set(gx,gy,0);guard.rotation.z=Math.PI*.95;A.inner.add(guard);
  A.star(620,255,150*A.s,t);
  A.g.userData={tip:A.pt(1550,262),base:A.pt(600,262),len:.62,muzzle:A.pt(1565,262)};return A.g}
/* make any weapon glow and float: soft light behind + two orbiting crescents of energy */
function crescentLoop(parent,R,c1,c2,speed=1.2,tilt=0){const A0=.25,A1=2.75;const m=shMat(F_SLASH,{uC:{value:new THREE.Color(c1)},uC2:{value:new THREE.Color(c2)},uA0:{value:A0},uA1:{value:A1}});
  const me=new THREE.Mesh(new THREE.RingGeometry(.7,1,64,4,A0,A1-A0),m);me.scale.setScalar(R);me.rotation.set(Math.PI/2+tilt,0,Math.random()*6);parent.add(me);
  let t=Math.random();add(dt=>{if(!me.parent)return false;t+=dt*speed;m.uniforms.uT.value=(t%1.25)/1.25*1.05;me.rotation.z+=dt*2.2});return me}
function dress(w,col1=PUR,col2=0xf2dcff,R=1){const glow=sprite(softT,col1,1.6*R,.35);w.add(glow);
  const orb=new THREE.Group();w.add(orb);crescentLoop(orb,.75*R,col1,col2,1.1,.3);crescentLoop(orb,.9*R,0x6aa8ff,0xe8f4ff,.9,-.5);w._orb=orb;return w}

/* treasure chest: dark stone panels with glowing veins, gold frame, star gem; lid opens */
function mkChest(){const M=mats(),g=new THREE.Group();const add_=(m,o=true)=>{g.add(m);if(o&&m.material.isMeshToonMaterial)outline(m,1.3,0x150c25);return m};
  const W=1.2,H=.62,D=.8,rr=.07;
  const rshape=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s};
  const rbox=(w,h,d,mat)=>{const geo=new THREE.ExtrudeGeometry(rshape(w,h,rr),{depth:d-.06,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2,curveSegments:5});geo.translate(0,0,-(d-.06)/2);return new THREE.Mesh(geo,mat)};
  const body=rbox(W,H,D,M.PANEL);body.position.y=H/2;add_(body);
  const bar=(sx,sy,sz,x,y,z,par=g)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),M.GD);m.position.set(x,y,z);par.add(m);outline(m,1.2,0x150c25);return m};
  const T=.065;for(const sx of [-1,1])for(const sz of [-1,1])bar(T,H+.02,T,sx*(W/2+.005),H/2,sz*(D/2+.005));
  for(const y of [0.02,H-.02])for(const sz of [-1,1])bar(W+.03,T,T,0,y,sz*(D/2+.005));for(const y of [0.02,H-.02])for(const sx of [-1,1])bar(T,T,D+.03,sx*(W/2+.005),y,0);
  for(const sx of [-1,1])for(const sz of [-1,1])for(const y of [.02,H-.02]){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.07,0),M.GD);c.position.set(sx*(W/2+.01),y,sz*(D/2+.01));g.add(c)}
  /* front star gem (faces +z of the chest) */
  const st=new THREE.Group();st.position.set(0,H*.52,D/2+.03);g.add(st);
  {const sh=new THREE.Shape();for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/4,r=i%2?.075:(i%4===0?.25:.2);const P=[Math.cos(a)*r,Math.sin(a)*r];i?sh.lineTo(...P):sh.moveTo(...P)}sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.01,bevelSize:.006,bevelSegments:1});const m=new THREE.Mesh(geo,M.GD);st.add(m);outline(m,1.2,0x150c25);
    const gm=new THREE.Mesh(new THREE.OctahedronGeometry(.1,0),M.GEM);gm.position.z=.06;gm.scale.set(.9,1.25,.55);st.add(gm)}
  /* glow inside */
  const glowIn=new THREE.Mesh(new THREE.PlaneGeometry(W*.92,D*.85),new THREE.MeshBasicMaterial({color:new THREE.Color(0xfff2d6).multiplyScalar(1.7),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  glowIn.material.toneMapped=false;glowIn.rotation.x=-Math.PI/2;glowIn.position.y=H+.005;g.add(glowIn);
  /* lid: pivots on the back top edge */
  const hinge=new THREE.Group();hinge.position.set(0,H,-D/2);g.add(hinge);
  const lid=rbox(W+.02,.2,D+.02,M.PANEL);lid.position.set(0,.1,D/2);hinge.add(lid);outline(lid,1.3,0x150c25);
  for(const sx of [-1,1])bar(T,.22,D+.04,sx*(W/2+.015),.1,D/2,hinge);for(const sz of [0,1])bar(W+.05,.22,T,0,.1,sz*D+(sz?.01:-.01),hinge);
  const lg=new THREE.Mesh(new THREE.OctahedronGeometry(.08,0),M.GEM);lg.position.set(0,.22,D/2);lg.scale.set(1,.5,1);hinge.add(lg);
  g.userData={hinge,glowIn,H};return g}
function mkCoin(){const M=mats();const g=new THREE.Group();const m=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.026,24),M.GD);m.rotation.x=Math.PI/2;g.add(m);outline(m,1,0x3a2205);
  const st=new THREE.Mesh(new THREE.OctahedronGeometry(.05,0),glowM(GOLD2,1.6));st.scale.set(1,1,.35);g.add(st);return g}

/* =====================================================================
   helpers
   ===================================================================== */
function face(o,p){o.lookAt(p)}
/* afterimage: a flat white copy of an object that fades */
function ghost(o,life=.28,k=.75){const M=mats();if(o._orb)o._orb.visible=false;const ud=o.userData;o.userData={};const c=o.clone(true);o.userData=ud;if(o._orb)o._orb.visible=true;c.traverse(x=>{if(x.isMesh){if(x.material&&x.material.side===THREE.BackSide){x.visible=false;return}x.material=M.GHOST.clone();x.material.opacity=k}if(x.isSprite)x.visible=false});
  o.updateMatrixWorld(true);c.position.setFromMatrixPosition(o.matrixWorld);c.quaternion.setFromRotationMatrix(new THREE.Matrix4().extractRotation(o.matrixWorld));c.scale.setFromMatrixScale(o.matrixWorld);S.add(c);let t=0;
  add(dt=>{t+=dt;const q=1-t/life;c.traverse(x=>{if(x.isMesh&&x.visible)x.material.opacity=Math.max(0,k*q)});if(q<=0){c.traverse(x=>{if(x.isMesh&&x.material)x.material.dispose()});drop(c);return false}})}
/* fly an object along a curve */
function flyTo(o,to,dur,arc=1,e=ease.inOut,spin=0){const from=o.position.clone(),mid=from.clone().lerp(to,.5).add(V(0,arc,0));
  return tween(dur,k=>{const a=from.clone().lerp(mid,k),b=mid.clone().lerp(to,k);o.position.copy(a.lerp(b,k));if(spin)o.rotation.z+=spin*.016},e)}
function popIn(o,s1,dur=.3){o.scale.setScalar(.01);return tween(dur,k=>o.scale.setScalar(Math.max(.01,s1*k)),ease.back)}
function popOut(o,dur=.25,col=PUR){const s0=o.scale.x,p=o.getWorldPosition(V());sparks(p,col,14,3.2,.5,.12,0);burst(p,col,GOLD2,1.2,.35);return tween(dur,k=>o.scale.setScalar(Math.max(.001,s0*(1-k))),ease.in).then(()=>{o.visible=false})}
/* a stream of sparkles sucked into a point */
function suck(center,n,dur,col=PUR2,rad=3){for(let i=0;i<n;i++){const s=sprite(i%3?softT:TX.star,i%2?col:GOLD2,rnd(.06,.16),1.4);const a=V(rnd(-1,1),rnd(-.6,1),rnd(-1,1)).normalize().multiplyScalar(rad*rnd(.6,1.2));
  s.position.copy(center).add(a);S.add(s);const d0=rnd(0,dur*.6),life=rnd(.35,.6);let t=0;s.visible=false;
  add(dt=>{t+=dt;if(t<d0)return;s.visible=true;const k=Math.min(1,(t-d0)/life);s.position.copy(center).addScaledVector(a,1-ease.in(k));s.material.opacity=Math.sin(k*Math.PI);if(k>=1){kill(s);return false}})}}
/* light rays fanning from a point (prism) */
function rays(p,n=14,len=4.5,life=1.6,dirUp=V(0,1,0)){const g=new THREE.Group();g.position.copy(p);S.add(g);
  const tex=K.ctex(16,128,(c,w,h)=>{const r=c.createLinearGradient(0,0,0,h);r.addColorStop(0,'#fff');r.addColorStop(.45,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,w,h)});
  for(let i=0;i<n;i++){const m=new THREE.MeshBasicMaterial({color:new THREE.Color(i%3?RAIN[i%7]:WHITE).multiplyScalar(1.8),map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});m.toneMapped=false;
    m.opacity=.45;const L=len*rnd(.6,1.25),me=new THREE.Mesh(new THREE.ConeGeometry(rnd(.08,.2),L,8,1,true),m);me.geometry.translate(0,-L/2,0);me.geometry.rotateX(Math.PI);
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(rnd(-1,1),rnd(.25,1.2),rnd(-.7,.7)).normalize().lerp(dirUp,.25).normalize());me.quaternion.copy(q);g.add(me)}
  g.scale.setScalar(.01);let t=0;add(dt=>{t+=dt;const k=t/life;g.rotation.y+=dt*.35;g.scale.setScalar(Math.max(.01,ease.out(Math.min(1,t/.25))*(1-Math.max(0,k-.7)/.3*.4)));
    g.children.forEach(c=>c.material.opacity=.45*(k<.7?1:Math.max(0,1-(k-.7)/.3)));if(k>=1){kill(g);return false}});return g}
/* beam from a to b */
function beam(a,b,w,c1,c2,life){const d=b.clone().sub(a),L=d.length();const m=beamMat(c1,c2);const me=new THREE.Mesh(new THREE.CylinderGeometry(w,w*.7,L,20,1,true),m);
  me.position.copy(a).addScaledVector(d,.5);me.quaternion.setFromUnitVectors(UP,d.clone().normalize());S.add(me);
  const core=new THREE.Mesh(new THREE.CylinderGeometry(w*.35,w*.25,L,12,1,true),glowM(WHITE,3,{transparent:true,depthWrite:false}));core.material.toneMapped=false;me.add(core);let t=0;
  add(dt=>{t+=dt;m.uniforms.uT.value+=dt;const k=t/life;const s=k<.15?ease.out(k/.15)*1.3:1.3-(k-.15)/.85*1.3;me.scale.set(Math.max(.01,s),1,Math.max(.01,s));core.material.opacity=Math.max(0,1-k);if(k>=1){kill(me);return false}});return me}
function tracer(a,b,col,w=.03,life=.14){const d=b.clone().sub(a),L=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(w,w*.4,L,6,1,true),glowM(col,3,{transparent:true,depthWrite:false}));m.material.toneMapped=false;
  m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize());S.add(m);let t=0;add(dt=>{t+=dt;const k=t/life;m.material.opacity=1-k;m.scale.x=m.scale.z=Math.max(.01,1-k*.7);if(k>=1){kill(m);return false}})}
function starHit(p,col=PUR,s=1){glint(p,1.5*s,.3);flashAt(p,WHITE,1.3*s,.18,TX.star,1.6);burst(p,col,GOLD2,1.6*s,.35);sparks(p,col,10,4*s,.45,.11);light(p,col,4,.25)}

/* =====================================================================
   spectacle: impact frames, time control, domain of stars, slot machine, coin rain, blade rain, wings
   ===================================================================== */
const cvEl=()=>document.getElementById('cv3');
/* anime impact frame: the 3D view flips to high-contrast / negative for a few frames */
const IMF=['grayscale(1) contrast(2.6) brightness(1.3)','invert(1) grayscale(1) contrast(2.2)','invert(1) hue-rotate(180deg) saturate(1.8) contrast(1.3)'];
function impactFrame(mode=0,dur=.09){const c=cvEl();if(!c)return;c.style.filter=IMF[mode];setTimeout(()=>{c.style.filter=''},dur*1000)}
/* zoom punch on the whole 3D view */
function punch(s=1.06,d=.3){const c=cvEl();if(!c)return;c.style.transition='none';c.style.transform=`scale(${s})`;void c.offsetWidth;
  c.style.transition=`transform ${d}s cubic-bezier(.15,.9,.25,1)`;c.style.transform='scale(1)';setTimeout(()=>{c.style.transition=''},d*1000+60)}
let SKIP=false;const setTS=v=>K.setTS(SKIP?6:v);
function hitstop(d=.07){setTS(.04);setTimeout(()=>setTS(1),d*1000)}
function slowmo(d=.6,s=.35){setTS(s);setTimeout(()=>setTS(1),d*1000)}
function resetView(fov0){SKIP=false;K.setTS(1);const c=cvEl();if(c){c.style.filter='';c.style.transform='';c.style.transition=''}if(fov0&&camera.fov!==fov0){camera.fov=fov0;camera.updateProjectionMatrix()}}

/* domain of stars: an opaque sky-sphere of nebulae and stars that swallows the battlefield */
function domeMat(){const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uSeed:{value:Math.random()*20}},vertexShader:VS,side:THREE.BackSide,fog:false,
  fragmentShader:'uniform float uT,uSeed;varying vec2 vUv;varying vec3 vP,vN,vV;\n'+NOISE+`
  void main(){vec3 d=normalize(vP);float lon=atan(d.z,d.x),lat=asin(clamp(d.y,-1.,1.));vec2 q=vec2(lon*1.6,lat*2.2);float sw=uT*.04;
    float n=fbm(q*1.3+vec2(sw,-sw)+uSeed),n2=fbm(q*3.1-vec2(sw*2.,0.)+uSeed*2.);
    vec3 c=vec3(.012,.004,.035);
    c+=vec3(.42,.08,.78)*pow(smoothstep(.32,.95,n),2.)*1.35;
    c+=vec3(1.,.32,.78)*pow(smoothstep(.5,1.,n2*n*1.7),2.)*1.1;
    c+=vec3(.22,.45,1.)*pow(smoothstep(.58,1.,n2),3.)*.9;
    float band=exp(-pow((d.y-.18-.22*sin(lon*1.3+uSeed))*3.6,2.));c+=vec3(.95,.8,1.)*band*pow(fbm(q*5.+uSeed),1.5)*1.2;
    vec2 sg=q*40.;vec2 id=floor(sg);float h=h21(id+uSeed);vec2 fp=fract(sg)-.5;c+=vec3(smoothstep(.1,.0,length(fp))*step(.92,h)*(.55+.45*sin(uT*3.+h*40.))*2.4);
    vec2 bg=q*8.;float hb=h21(floor(bg)+3.1);vec2 bp=fract(bg)-.5;float big=smoothstep(.07,.0,length(bp))+smoothstep(.012,.0,abs(bp.x))*smoothstep(.25,.0,abs(bp.y))+smoothstep(.012,.0,abs(bp.y))*smoothstep(.25,.0,abs(bp.x));
    c+=vec3(1.,.86,.55)*big*step(.975,hb)*2.6;
    gl_FragColor=vec4(c,1.);}`});m.toneMapped=false;return m}
function shellMat(){return shMat(`void main(){float f=1.-abs(dot(vN,vV));float n=fbm(vec2(atan(vP.z,vP.x)*3.,vP.y*3.)+uT*2.);float a=(pow(f,2.5)*1.4+.1*n)*uK;vec3 c=mix(uC,uC2,pow(f,4.));gl_FragColor=vec4(c*a*1.6,a);}`,
  {uC:{value:new THREE.Color(PUR)},uC2:{value:new THREE.Color(0xfff0ff)}})}
function domain(center,R=12){const g=new THREE.Group();g.position.copy(center);
  /* hide the far city (buildings, signs) while inside the domain; shown again when it breaks */
  const hid=[];for(const o of S.children){if(!o.visible||o.isLight||o.isCamera)continue;const p=o.position;if(Math.hypot(p.x-center.x,p.z-center.z)>R-2.5&&(o.isMesh||o.isGroup)){o.visible=false;hid.push(o)}}g.userData.hid=hid;
  S.add(g);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1,56,36),domeMat());dome.renderOrder=-1;g.add(dome);
  const shell=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),shellMat());g.add(shell);
  let t=0;add(dt=>{if(!g.parent)return false;t+=dt;dome.material.uniforms.uT.value=t;shell.material.uniforms.uT.value=t});
  g.scale.setScalar(.2);tween(.65,k=>{const s=.2+R*ease.out(k);g.scale.setScalar(s);shell.material.uniforms.uK.value=1-k*.85}).then(()=>{shell.visible=false});
  return g}
/* golden 777 slot machine that rolls to JACKPOT */
function slot(dur,labels){const SYM=['★','♦','7','♠','♥','✦','♣','7'];const stops=[.42,.58,.74].map(x=>x*dur);
  ovAdd((g,W,H,t)=>{if(t>=dur)return false;const P=px(W),inK=ease.back(Math.min(1,t/.22)),out=t>dur-.25?ease.in((t-(dur-.25))/.25):0;
    const w=W*.82,h=Math.min(H*.12,w*.32),x0=(W-w)/2,y0=H*.15;g.translate(W/2,y0+h/2);g.scale(inK*(1-out*.3),inK*(1-out*.3));g.translate(-W/2,-(y0+h/2));g.globalAlpha=1-out;
    const gr=g.createLinearGradient(0,y0-10*P,0,y0+h+10*P);gr.addColorStop(0,'#fff1b0');gr.addColorStop(.5,'#d99a1e');gr.addColorStop(1,'#7a4a08');
    g.fillStyle=gr;g.beginPath();g.roundRect(x0-10*P,y0-10*P,w+20*P,h+20*P,14*P);g.fill();g.fillStyle='#1a0838';g.beginPath();g.roundRect(x0,y0,w,h,9*P);g.fill();
    const rw=w/3;for(let i=0;i<3;i++){const rx=x0+i*rw+6*P,rwi=rw-12*P;g.save();g.beginPath();g.rect(rx,y0+5*P,rwi,h-10*P);g.clip();
      const wg=g.createLinearGradient(0,y0,0,y0+h);wg.addColorStop(0,'#2a0e55');wg.addColorStop(.5,'#fdf6ff');wg.addColorStop(1,'#2a0e55');g.fillStyle=wg;g.fillRect(rx,y0,rwi,h);
      const stopped=t>=stops[i];const off=stopped?Math.max(0,1-(t-stops[i])/.18)*Math.sin((t-stops[i])*30)*.25:((t*14+i*3.7)%1);
      g.font=`900 ${Math.round(h*.62)}px system-ui,'Segoe UI',sans-serif`;g.textAlign='center';g.textBaseline='middle';
      for(let k=-1;k<=1;k++){const sy=y0+h/2+(k+off)*h*.72;const s=stopped&&k===0?'7':SYM[(Math.floor(t*14)+i*3+k+8)%SYM.length];
        g.fillStyle=s==='7'?'#e01b4c':'#5a2bb0';if(!stopped){g.globalAlpha=(1-out)*.7}g.fillText(s,rx+rwi/2,sy);g.globalAlpha=1-out}
      g.restore();if(stopped&&labels){g.fillStyle='#ffe9a8';g.font=`800 ${Math.round(9.5*P)}px system-ui,sans-serif`;g.textAlign='center';g.fillText(labels[i],rx+rwi/2,y0+h+22*P)}}
    if(t>stops[2]+.05){const k=Math.min(1,(t-stops[2]-.05)/.2);const s=1.8-ease.back(k)*.8;g.save();g.translate(W/2,y0+h+52*P);g.rotate(-.05);g.scale(s,s);
      g.font=`italic 900 ${Math.round(34*P)}px system-ui,'Segoe UI',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=7*P;g.strokeStyle='#3a0d6e';g.strokeText('JACKPOT!',0,0);
      const tg=g.createLinearGradient(0,-18*P,0,18*P);tg.addColorStop(0,'#fff9d6');tg.addColorStop(.5,'#ffd34d');tg.addColorStop(1,'#ff9a1f');g.fillStyle=tg;g.shadowColor='#ffcc4d';g.shadowBlur=18*P;g.fillText('JACKPOT!',0,0);g.restore()}})}
/* gold coins raining over the screen */
function coinRain(dur,n=HIGH?46:28){const C=[];for(let i=0;i<n;i++)C.push({x:Math.random(),y:-rnd(.05,.6),v:rnd(.6,1.25),r:rnd(.018,.034),s:rnd(5,12),p:Math.random()*6,vx:rnd(-.08,.08)});
  ovAdd((g,W,H,t)=>{if(t>=dur)return false;const m=Math.min(W,H),fade=Math.min(1,(dur-t)/.35);
    for(const c of C){const x=(c.x+c.vx*t)*W,y=(c.y+c.v*t+.35*t*t)*H;if(y>H+40)continue;const sx=Math.abs(Math.cos(c.p+t*c.s)),R=c.r*m;g.globalAlpha=fade;
      const cg=g.createLinearGradient(x-R,y-R,x+R,y+R);cg.addColorStop(0,'#fff6c8');cg.addColorStop(.5,'#ffc93a');cg.addColorStop(1,'#a8650a');g.fillStyle=cg;
      g.beginPath();g.ellipse(x,y,Math.max(1,R*sx),R,0,0,6.283);g.fill();g.strokeStyle='#7a4505';g.lineWidth=1.2;g.stroke();
      if(sx>.6){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(x-R*.3*sx,y-R*.3,R*.25*sx,R*.12,-.6,0,6.283);g.fill()}}})}
/* huge slammed title */
function slam(text,sub,dur=1.1,c1='#fff9d6',c2='#ffcc4d',c3='#ff7ad9'){ovAdd((g,W,H,t)=>{if(t>=dur)return false;const P=px(W),k=Math.min(1,t/.16),s=2.6-ease.out(k)*1.6,fade=Math.min(1,(dur-t)/.25);
  const jx=t<.3?(Math.random()-.5)*8*P:0,jy=t<.3?(Math.random()-.5)*8*P:0;g.globalAlpha=fade*Math.min(1,t/.06);g.translate(W/2+jx,H*.36+jy);g.rotate(-.08);g.scale(s,s);g.transform(1,0,-.18,1,0,0);
  g.font=`italic 900 ${Math.round(40*P)}px system-ui,'Segoe UI',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=9*P;g.strokeStyle='#22073f';g.strokeText(text,0,0);
  const tg=g.createLinearGradient(0,-22*P,0,22*P);tg.addColorStop(0,c1);tg.addColorStop(.55,c2);tg.addColorStop(1,c3);g.fillStyle=tg;g.shadowColor=c2;g.shadowBlur=22*P;g.fillText(text,0,0);
  if(sub){g.shadowBlur=8*P;g.font=`800 ${Math.round(13*P)}px system-ui,sans-serif`;g.fillStyle='#ffffff';g.fillText(sub,0,30*P)}})}
/* phantom blades falling from the sky and stabbing the ground */
let PBG=null;
function phantomBlade(ground,col,delay=0){if(!PBG){const s=new THREE.Shape();s.moveTo(-.07,0);s.lineTo(.07,0);s.lineTo(.05,1.15);s.lineTo(0,1.5);s.lineTo(-.05,1.15);s.closePath();PBG=new THREE.ShapeGeometry(s);PBG.translate(0,-1.5,0)}
  const m=new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(2.4),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});m.toneMapped=false;
  const g=new THREE.Group();const a=new THREE.Mesh(PBG,m),b=new THREE.Mesh(PBG,m);b.rotation.y=Math.PI/2;g.add(a,b);
  const gd=new THREE.Mesh(new THREE.BoxGeometry(.42,.06,.06),m);gd.position.y=.02;g.add(gd);const gl=sprite(softT,col,.9,.9);g.add(gl);
  const top=ground.clone().add(V(rnd(-.4,.4),rnd(8,11),rnd(-.4,.4)));g.position.copy(top);g.rotation.set(rnd(-.15,.15),Math.random()*6,rnd(-.15,.15));g.visible=false;S.add(g);
  let t=-delay,landed=false;const fall=.22;
  add(dt=>{t+=dt;if(t<0)return;g.visible=true;
    if(!landed){const k=Math.min(1,t/fall);g.position.lerpVectors(top,ground.clone().add(V(0,1.45,0)),ease.in(k));if(Math.random()<.6)ghost(g,.12,.35);
      if(k>=1){landed=true;t=0;burst(ground.clone().add(V(0,.05,0)),col,WHITE,1.3,.3,true);sparks(ground.clone().add(V(0,.2,0)),col,8,3.5,.45,.1,-6);flashAt(ground.clone().add(V(0,.4,0)),WHITE,1,.15,TX.star,1.4)}}
    else{m.opacity=Math.max(0,1-t/.7);if(t>.7){kill(g);return false}}})}
/* wings of flowing crescents behind Kael */
function wings(u,f,dur){const g=new THREE.Group();S.add(g);const A0=.25,A1=2.75;const ms=[];
  for(const side of [-1,1])for(let i=0;i<3;i++){const c1=[PUR,0xff7ad9,0x6aa8ff][i];const m=shMat(F_SLASH,{uC:{value:new THREE.Color(c1)},uC2:{value:new THREE.Color(0xffffff)},uA0:{value:A0},uA1:{value:A1}});
    const me=new THREE.Mesh(new THREE.RingGeometry(.7,1,64,4,A0,A1-A0),m);me.scale.set(side*(.8+i*.22),.8+i*.22,1);me.rotation.z=side>0?-.35-i*.18:.35+i*.18;me.position.set(side*.2,.1+i*.05,-.02*i);g.add(me);ms.push([m,i])}
  let t=0;add(dt=>{if(!g.parent)return false;t+=dt;g.position.copy(feet(u)).add(V(0,1.45,0)).addScaledVector(f,-.35);g.lookAt(g.position.clone().sub(f));
    const k=Math.min(1,t/.35),o=t>dur-.3?Math.max(0,(dur-t)/.3):1;g.scale.setScalar(Math.max(.01,ease.back(k)*o));ms.forEach(([m,i])=>{m.uniforms.uT.value=.55+.08*Math.sin(t*5+i);m.uniforms.uK.value=o*.7});if(t>=dur){kill(g);return false}});return g}
/* golden coins circling Kael */
function coinHalo(u){const g=new THREE.Group();S.add(g);const n=HIGH?10:7;for(let i=0;i<n;i++){const c=mkCoin();c.scale.setScalar(.55);c.userData.a=i/n*6.283;g.add(c)}
  let on=true,t=0;add(dt=>{if(!on||!g.parent)return false;t+=dt;g.position.copy(feet(u)).add(V(0,1.05,0));g.children.forEach((c,i)=>{const a=c.userData.a+t*1.6;c.position.set(Math.cos(a)*.85,Math.sin(a*2+i)*.18,Math.sin(a)*.85);c.rotation.y+=dt*6})});
  return{stop(){on=false;g.children.forEach(c=>sparks(c.getWorldPosition(V()),GOLD,3,1.5,.4,.09,1));kill(g)}}}
/* target circle of runes on the ground */
let CIRT=null;
function targetCircle(p,R){if(!CIRT)CIRT=K.ctex(512,512,(g,w)=>{const c=w/2;g.translate(c,c);g.strokeStyle='#fff';g.lineCap='round';
    for(const [r,l] of [[246,6],[228,3],[170,4],[110,3],[60,5]]){g.lineWidth=l;g.beginPath();g.arc(0,0,r,0,6.283);g.stroke()}
    g.lineWidth=3;for(let i=0;i<5;i++){const a=i/5*6.283-1.57,b=(i+2)/5*6.283-1.57;g.beginPath();g.moveTo(Math.cos(a)*170,Math.sin(a)*170);g.lineTo(Math.cos(b)*170,Math.sin(b)*170);g.stroke()}
    g.font='bold 26px serif';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const R_='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<24;i++){const a=i/24*6.283;g.save();g.rotate(a);g.fillText(R_[i],0,-200);g.restore()}
    for(let i=0;i<48;i++){const a=i/48*6.283;g.lineWidth=2;g.beginPath();g.moveTo(Math.cos(a)*228,Math.sin(a)*228);g.lineTo(Math.cos(a)*(i%4?236:246),Math.sin(a)*(i%4?236:246));g.stroke()}});
  const m=new THREE.MeshBasicMaterial({map:CIRT,color:new THREE.Color(0xd59bff).multiplyScalar(2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});m.toneMapped=false;
  const me=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);me.rotation.x=-Math.PI/2;me.position.copy(p).setY(.05);me.scale.setScalar(R*2);S.add(me);
  const m2=m.clone();m2.color=new THREE.Color(GOLD).multiplyScalar(1.6);const me2=new THREE.Mesh(me.geometry,m2);me2.rotation.x=-Math.PI/2;me2.position.copy(me.position).setY(.06);me2.scale.setScalar(R*1.35);S.add(me2);
  let t=0,on=true;add(dt=>{if(!me.parent)return false;t+=dt;me.rotation.z+=dt*.6;me2.rotation.z-=dt*1.1;const a=on?Math.min(1,t/.3):Math.max(0,m.opacity-dt*3);m.opacity=a;m2.opacity=a*.8});
  return{off(){on=false;setTimeout(()=>{kill(me);kill(me2)},700)}}}

/* =====================================================================
   the ultimate
   ===================================================================== */
const HIDDEN=new Set();
function skipButton(){const host=(ctx.overlayHost&&ctx.overlayHost())||document.getElementById('stage');if(!host)return null;const b=document.createElement('button');b.type='button';b.textContent='ข้าม ▶▶';
  b.style.cssText='position:absolute;right:4%;top:9%;z-index:12;font:700 13px system-ui,sans-serif;color:#fff;background:#1a0838cc;border:1px solid #ffd77a;border-radius:999px;padding:7px 14px;cursor:pointer';
  b.onclick=e=>{e.stopPropagation();SKIP=true;K.setTS(6);b.remove()};b.onpointerdown=e=>e.stopPropagation();host.appendChild(b);return b}
async function ult(u,api){const fov0=camera.fov;const sb=skipButton();try{return await ult0(u,api,fov0)}finally{if(sb)sb.remove();resetView(fov0);S.children.forEach(o=>{if(o.userData&&o.userData.hid){o.userData.hid.forEach(h=>h.visible=true)}})}}
async function ult0(u,api,fov0){const foes=()=>api.foes().filter(e=>e&&e.alive);const PEND=[];const hit=(e,m)=>{const p=api.hit(e,m);if(p&&p.then)PEND.push(p.catch(er=>console.error(er)));return p};
  const M=mats();const KF=feet(u);const E0=foes();if(!E0.length)return;
  const ec=()=>{const L=foes();if(!L.length)return KF.clone().add(V(0,1,-5));const c=V();L.forEach(e=>c.add(chest(e)));return c.multiplyScalar(1/L.length)};
  const EC=ec();const f=EC.clone().sub(KF).setY(0).normalize(),r=V(-f.z,0,f.x);
  const at=(a,b,c)=>KF.clone().addScaledVector(r,a).addScaledVector(UP,b).addScaledVector(f,c);/* right, up, forward from Kael */
  const tall=camera.aspect<1;const all=[];const keep=o=>{all.push(o);return o};
  bars(15.5);aura(u,1.6,15,[PUR,GOLD2]);

  /* ---- 1. cut-in: close on Kael, focus lines, his art band ---- */
  pose(u,'cast',1.05);
  const t2=Math.tan(fov0*Math.PI/360);camShot(k=>{const e=ease.inOut(k);const fv=fov0*(1-.42*e);camera.fov=fv;camera.updateProjectionMatrix();const d=1.0*t2/Math.tan(fv*Math.PI/360);
    return{pos:at(.18,1.68,d),look:at(0,1.63,0)}},.95,true);
  speedLines(.95,{cx:.5,cy:.42,c:'235,215,255',inner:.3});dim(.95,.35);
  cutIn(1.05,'RANDOM ULTIMATE','Kael · Fortune\'s Arsenal · เปิดหีบโชคชะตา');
  glint(hand(u),1.6,.4);
  await wait(.78);flashAt(at(.05,1.66,.12),WHITE,.22,.22,TX.star,2.2);impactFrame(0,.08);punch(1.05,.25);await wait(.17);camera.fov=fov0;camera.updateProjectionMatrix();

  /* ---- 2. space tears open above, the chest bursts out ---- */
  const RP=at(0,3.55,-1.7),CP=at(0,2.55,-.55);const camF=at(.55,.55,4.3);
  camShot(k=>{const e=ease.inOut(k);const v=camF.clone().sub(CP).applyAxisAngle(UP,(e-.5)*.7);return{pos:CP.clone().add(v).add(V(0,-.1+e*.15,0)).addScaledVector(f,e*-.35),look:at(0,2.5-e*.2,-.6)}},1.7,true);
  const rift=keep(new THREE.Mesh(new THREE.PlaneGeometry(1,1),riftMat()));rift.position.copy(RP);rift.scale.set(3.3,4.4,1);rift.lookAt(camF);rift.renderOrder=2;S.add(rift);
  tick(rift.material,rift);
  ctx.shake(6);flash(.18,'230,210,255',.7);light(RP,PUR,9,.6,14);
  await tween(.12,k=>rift.material.uniforms.uOpen.value=.012+k*.03);
  tween(.4,k=>rift.material.uniforms.uOpen.value=.04+ease.back(k)*.96);
  /* glass bits of space fly out */
  for(let i=0;i<(HIGH?26:16);i++){const s=sprite(i%2?TX.star:softT,i%3?PUR2:WHITE,rnd(.08,.22),1.6);s.position.copy(RP).add(V(rnd(-.6,.6),rnd(-1.4,1.4),0));S.add(s);
    const v=s.position.clone().sub(RP).setZ(0).normalize().multiplyScalar(rnd(2,5)).addScaledVector(f,rnd(.5,2));let t=0;add(dt=>{t+=dt;v.y-=3*dt;s.position.addScaledVector(v,dt);s.material.rotation+=dt*6;s.material.opacity=1-t/.9;if(t>.9){kill(s);return false}})}
  /* energy streams being sucked into the rift while it is open */
  let riftOpen=true;add(dt=>{if(!riftOpen||!rift.parent)return false;if(Math.random()<dt*(HIGH?30:16)){const s=sprite(softT,Math.random()<.5?PUR2:GOLD2,.1,1.5);const a=rnd(0,6.283),R0=rnd(2.2,3.4);
      const o=V(Math.cos(a)*R0,Math.sin(a)*R0*1.2,0).applyQuaternion(rift.quaternion);s.position.copy(RP).add(o);s.scale.set(.06,.45,1);S.add(s);let t=0;
      add(d=>{t+=d;const k=Math.min(1,t/.6);const w=1-ease.in(k);const sp=o.clone().applyAxisAngle(f.clone().negate(),k*1.4).multiplyScalar(w);s.position.copy(RP).add(sp);
        const sc=s.position.clone().project(camera),sc2=RP.clone().project(camera);s.material.rotation=Math.atan2(sc2.y-sc.y,sc2.x-sc.x)-Math.PI/2;s.material.opacity=Math.sin(k*Math.PI);if(k>=1){kill(s);return false}})}});
  await wait(.35);
  const chestG=keep(mkChest());chestG.position.copy(RP);chestG.rotation.set(0,Math.atan2(f.x,f.z),0);S.add(chestG);chestG.scale.setScalar(.01);
  const cs=1.05;
  flashAt(RP,WHITE,2.4,.25,TX.star,1.5);glint(RP,2,.3);punch(1.05,.3);
  tween(.42,k=>{chestG.position.lerpVectors(RP,CP,ease.out(k));chestG.rotation.y=Math.atan2(f.x,f.z)+(1-ease.out(k))*Math.PI*4;
    const sq=k<.6?1+.35*Math.sin(k/.6*Math.PI):1-.12*Math.sin((k-.6)/.4*Math.PI);chestG.scale.set(cs*ease.out(k)*sq,cs*ease.out(k)/sq,cs*ease.out(k)*sq)});
  /* coins orbiting the chest */
  const coinRing=keep(new THREE.Group());coinRing.position.copy(CP).add(V(0,.35,0));S.add(coinRing);const coins=[];
  for(let i=0;i<(HIGH?16:10);i++){const c=mkCoin();const a=i/(HIGH?16:10)*6.283;c.userData={a,r:rnd(1.0,1.35),y:rnd(-.35,.45),s:rnd(3,7)};c.scale.setScalar(.01);coinRing.add(c);coins.push(c);
    popIn(c,rnd(.6,.85),.25)}
  let ringOn=true;add(dt=>{if(!ringOn)return false;coinRing.position.copy(chestG.position).add(V(0,.35,0));for(const c of coins){const d=c.userData;d.a+=dt*1.4;c.position.set(Math.cos(d.a)*d.r,d.y+Math.sin(d.a*2)*.08,Math.sin(d.a)*d.r*.55);c.rotation.y+=dt*d.s}});
  await wait(.45);
  /* chest bobs */
  let bob=true;const cBase=CP.clone();add(dt=>{if(!bob||!chestG.parent)return false;chestG.position.copy(cBase);chestG.position.y+=Math.sin(performance.now()*.003)*.05});
  await wait(.35);

  /* ---- 3. the chest shakes, bursts open; weapons fly out; three are chosen ---- */
  const camW=at(.4,2.45,tall?4.5:4.0);camShot(k=>{const e=ease.out(Math.min(1,k*1.9));return{pos:camW.clone().addScaledVector(f,-e*.35),look:at(0,2.85+e*.1,-.5)}},4,true);
  const hinge=chestG.userData.hinge;const baseRot=chestG.rotation.clone();
  await tween(.35,k=>{chestG.rotation.z=Math.sin(k*40)*.07*k;chestG.rotation.x=baseRot.x+Math.sin(k*33)*.04*k});chestG.rotation.z=0;
  tween(.18,k=>hinge.rotation.x=-ease.back(k)*2.05);
  const top=CP.clone().add(V(0,.75,0));ctx.shake(12);flash(.22,'255,245,225',.5,.03);light(top,GOLD,8,.8,12);impactFrame(1,.08);punch(1.08,.4);hitstop(.08);
  const dom=keep(domain(KF.clone().addScaledVector(f,1.5),12));
  burst(top,GOLD,WHITE,2.4,.45);burst(top,PUR,PUR2,2,.4);glint(top,2.2,.35);rays(top,HIGH?12:8,3.6,2.1);sparks(top,GOLD,26,6,.9,.14,-4);
  /* rune tiles circling behind the chest */
  const runeT=K.ctex(64,96,(g,w,h)=>{g.strokeStyle='#ffd6ff';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);g.lineWidth=3;g.beginPath();g.moveTo(w/2,18);g.lineTo(w/2,h-18);g.moveTo(16,h/2);g.lineTo(w-16,h/2-12);g.moveTo(18,30);g.lineTo(w-18,h-30);g.stroke()});
  const runes=keep(new THREE.Group());runes.position.copy(CP).add(V(0,.4,0)).addScaledVector(f,-.6);runes.lookAt(runes.position.clone().add(f));S.add(runes);
  for(let i=0;i<22;i++){const a=i/22*6.283;const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.38),new THREE.MeshBasicMaterial({map:runeT,color:new THREE.Color(0xff9ef0).multiplyScalar(1.8),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
    m.material.toneMapped=false;m.position.set(Math.cos(a)*2.2,Math.sin(a)*2.2,0);m.rotation.z=a-Math.PI/2;runes.add(m)}
  runes.scale.setScalar(.01);tween(.35,k=>runes.scale.setScalar(Math.max(.01,ease.back(k))));add(dt=>{if(!runes.parent)return false;runes.rotation.z+=dt*.25});
  /* weapons */
  const SW=keep(dress(mkSword(),PUR,0xf2dcff,1.3)),RF=keep(dress(mkRifle(),PUR,0xf2dcff,1.1)),PS=keep(dress(mkPistol(),PUR,0xf2dcff,.75));
  const extra=['spear','axe','hammer'].map(k=>keep(dress(weapon(k,1),0x6aa8ff,0xe8f4ff,.8)));
  const list=[SW,extra[0],RF,extra[1],PS,extra[2]];const SC=[1.6,1.3,1.55,1.3,1.9,1.3];
  const fan=[[-1.8,.55],[-1.3,1.6],[-.45,2.15],[.45,2.15],[1.3,1.6],[1.8,.55]];
  for(let i=0;i<list.length;i++){const w=list[i];const tgt=top.clone().addScaledVector(r,fan[i][0]).addScaledVector(UP,fan[i][1]-.4).addScaledVector(f,.45);
    w.position.copy(top);S.add(w);const out=tgt.clone().sub(top).normalize();
    if(w.userData.muzzle||w===SW){const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),out);w.quaternion.copy(q)}else{w.quaternion.setFromUnitVectors(V(0,1,0),out)}
    w.userData.home=tgt;w.scale.setScalar(.01);const tr=trail(w,i%2?0x6aa8ff:PUR,10,.7,0xffffff);
    tween(.38,k=>{w.position.lerpVectors(top,tgt,ease.out(k));w.scale.setScalar(Math.max(.01,SC[i]*ease.back(Math.min(1,k*1.4))))}).then(()=>{tr.stop();glint(w.position,1.1,.25)});
    await wait(.05)}
  let hov=true;const t0=performance.now();add(dt=>{if(!hov)return false;list.forEach((w,i)=>{if(w.userData.busy||!w.userData.home)return;w.position.y=w.userData.home.y+Math.sin((performance.now()-t0)*.003+i)*.06})});
  await wait(.55);
  /* roulette: a highlight jumps between weapons, then the three picks glow */
  const pickN=[0,2,4];let hi=0;
  slot(1.6,['STAR BLADE','ASTRAL RIFLE','LUCKY FANG']);
  for(let s=0;s<14;s++){const w=list[(hi++)%list.length];glint(w.position,1,.12);flashAt(w.position,WHITE,.8,.12,TX.star,1.4);await wait(.05+s*.004)}
  await wait(.12);coinRain(1.8);flash(.15,'255,236,170',.35);ctx.shake(6);punch(1.04,.25);
  for(const i of pickN){const w=list[i];starHit(w.position,GOLD,1.1);rays(w.position,6,1.4,.7)}
  for(let i=0;i<list.length;i++)if(!pickN.includes(i))popOut(list[i],.25,0x6aa8ff);
  await wait(.3);
  /* the three fly behind Kael (seen from the battle view, behind his back) */
  const camS=at(tall?.6:1.2,tall?3.3:2.8,tall?-4.6:-3.8);camShot(k=>({pos:camS.clone().addScaledVector(f,k*.4),look:at(0,2.1,.6)}),.9,true);
  const BH=[at(-.95,2.25,-.55),at(0,2.75,-.75),at(.95,2.25,-.55)];
  pickN.forEach((i,j)=>{const w=list[i];w.userData.busy=true;const tr=trail(w,PUR,10,.6);const from=w.position.clone(),to=BH[j];const q0=w.quaternion.clone();
    const up=to.clone().sub(at(0,1.3,-.2)).normalize();const q1=new THREE.Quaternion().setFromUnitVectors(w===SW||w.userData.muzzle?V(0,0,1):V(0,1,0),up);
    tween(.4,k=>{w.position.lerpVectors(from,to,ease.inOut(k));w.position.y+=Math.sin(k*Math.PI)*.4;w.quaternion.slerpQuaternions(q0,q1,ease.inOut(k))}).then(()=>{tr.stop();w.userData.home=to.clone();w.userData.busy=false})});
  /* the rift seals and the chest rises high above, out of the attack shots */
  const CP2=CP.clone().addScaledVector(UP,4.2).addScaledVector(r,-1.2);
  tween(.5,k=>{const e=ease.inOut(k);cBase.lerpVectors(CP,CP2,e);chestG.scale.setScalar(cs*(1-.35*e));runes.scale.setScalar(Math.max(.01,1-e))}).then(()=>{runes.visible=false});
  riftOpen=false;tween(.45,k=>rift.material.uniforms.uOpen.value=Math.max(0,1-ease.in(k))).then(()=>{rift.visible=false});
  await wait(.45);

  /* ---- 4. Star Blade: the blade blinks through every enemy, leaving white afterimages, then a cross-slash over all ---- */
  const enemies=foes();
  const camB=KF.clone().addScaledVector(f,tall?-3.4:-2.6).addScaledVector(r,tall?.9:1.6).add(V(0,tall?5.2:4.2,0));
  camShot(k=>({pos:camB.clone().addScaledVector(r,-k*.5),look:EC.clone().add(V(0,.5,0))}),2.4,true);
  const cHalo=coinHalo(u);RF.visible=false;PS.visible=false;pose(u,'punch',1.3);SW.userData.busy=true;tag(1,'Ⅰ  STAR BLADE · ฟันทะลุทั้งแถว');
  glint(SW.position,1.2,.2);
  const tr1=trail(SW,PUR,14,1,0xffffff);
  const order=enemies.slice().sort((a,b)=>chest(a).dot(r)-chest(b).dot(r));
  for(let i=0;i<order.length;i++){const e=order[i];const c=chest(e).add(V(0,.15,0));const side=i%2?1:-1;
    const a=c.clone().addScaledVector(r,-1.1).add(V(0,.75*side,0)).addScaledVector(f,-.3),b=c.clone().addScaledVector(r,1.1).add(V(0,-.6*side,0)).addScaledVector(f,.2);
    const from=SW.position.clone();
    await tween(.07,k=>{SW.position.lerpVectors(from,a,ease.out(k));SW.scale.setScalar(1.7)});
    const dir=b.clone().sub(a).normalize();
    await tween(.11,k=>{SW.position.lerpVectors(a,b,ease.in(k));SW.quaternion.setFromUnitVectors(V(0,0,1),dir.clone().lerp(UP,.25).normalize());ghost(SW,.3,.45)});
    flameSlash(c,PUR,GOLD2,1.9,side>0?-.7:.5);flameSlash(c,0x6aa8ff,WHITE,1.35,side>0?-.5:.3,.3);starHit(c,PUR,1.1);ctx.shake(5);hit(e,.5);hitstop(.045);
    await wait(.04)}
  tr1.stop();
  /* finishing cross over the whole line */
  const hiP=EC.clone().add(V(0,1.6,0)).addScaledVector(f,-.4);await tween(.12,k=>SW.position.lerp(hiP,.5));
  crossLines(.65,14);flash(.1,'255,255,255',.3);ctx.shake(10);impactFrame(0,.1);punch(1.07,.35);hitstop(.1);
  for(const e of foes()){const p=chest(e);flameSlash(p,WHITE,PUR2,2.2,Math.random()*3);flashAt(p,WHITE,1.4,.2,TX.star,1.6)}
  await wait(.12);popOut(SW,.25,PUR);await wait(.25);

  /* ---- 5. Astral Rifle: charge, then a sweeping piercing beam ---- */
  pose(u,'magic',1.2);RF.userData.busy=true;RF.visible=true;glint(RF.position,1.2,.25);tag(.9,'Ⅱ  ASTRAL RIFLE · ลำแสงเจาะทะลุ');
  const sx=enemies.map(e=>chest(e).clone().sub(EC).dot(r));const L0=Math.min(...sx,-1)-1.2,L1=Math.max(...sx,1)+1.2;
  const gunPos=at(.75,1.45,.55);
  const camR=at(tall?-.95:-1.15,tall?2.1:1.85,tall?-2.6:-2.1);
  camShot(k=>({pos:camR.clone().addScaledVector(r,k*.2),look:gunPos.clone().lerp(EC,.55).add(V(0,.2,0))}),2.2,true);
  const aimAt=x=>EC.clone().addScaledVector(r,x);
  await tween(.22,k=>{RF.position.lerpVectors(BH[1],gunPos,ease.inOut(k));RF.scale.setScalar(lerp(1.55,1.45,k));RF.lookAt(aimAt(L0*.7))});
  const mz=()=>{RF.updateMatrixWorld(true);return RF.localToWorld(RF.userData.muzzle.clone())};
  const vx=vortex(1.1,PUR,WHITE);vx.position.copy(mz());vx.lookAt(camera.position);S.add(vx);suck(mz(),HIGH?28:16,.45,PUR2,1.3);light(mz(),PUR,5,.5);
  add(()=>{if(vx.userData.dead)return false;vx.position.copy(mz());vx.lookAt(camera.position)});
  await wait(.45);vx.userData.dead=true;kill(vx);
  const hit2=new Set();let bc=0;flash(.1,'230,210,255',.5);ctx.shake(9);impactFrame(2,.08);punch(1.05,.3);hitstop(.07);
  await tween(.42,k=>{const x=lerp(L0*.75,L1*.75,ease.inOut(k));const tg=aimAt(x);RF.lookAt(tg);const a=mz(),b=a.clone().add(tg.clone().sub(a).normalize().multiplyScalar(22));
    if((bc++)%3===0)beam(a,b,.12,PUR,0xf6e8ff,.12);
    RF.position.copy(gunPos).addScaledVector(tg.clone().sub(gunPos).normalize(),-.12*Math.sin(k*40));
    for(const e of enemies){if(hit2.has(e)||!e.alive)continue;const ex=chest(e).clone().sub(EC).dot(r);if(x>=ex*.75){hit2.add(e);const p=chest(e);starHit(p,PUR,1.2);shock(p,PUR2,1.6,.4,true,.12,1.1);ctx.shake(6);hit(e,.5)}}});
  for(const e of enemies)if(!hit2.has(e)&&e.alive){hit(e,.5);starHit(chest(e),PUR,1)}
  sparks(mz(),GOLD,12,3,.6,.1,-8);await wait(.1);popOut(RF,.25,PUR);await wait(.25);

  /* ---- 6. Lucky Fang: pistol twirl, rapid shots, coin ricochet ---- */
  pose(u,'magic',1.4);PS.userData.busy=true;PS.visible=true;glint(PS.position,1.2,.25);tag(.9,'Ⅲ  LUCKY FANG · ยิงรัว + เหรียญนำโชค');
  const camP=at(tall?1.35:1.6,1.65,tall?-1.6:-1.3);
  camShot(k=>({pos:camP.clone().addScaledVector(r,-k*.25),look:at(0,1.45,.4).lerp(EC,.25+k*.35)}),2.6,true);
  const hp=()=>hand(u).add(V(0,.05,0)).addScaledVector(f,.18);
  await tween(.2,k=>{PS.position.lerpVectors(BH[2],hp(),ease.inOut(k));PS.scale.setScalar(lerp(1.9,1.25,k))});
  let follow=true,spin=0;add(dt=>{if(!follow)return false;PS.position.copy(hp())});
  await tween(.3,k=>{spin=k*Math.PI*4;PS.lookAt(PS.position.clone().add(f.clone().applyAxisAngle(r,spin)))});
  const pm=()=>{PS.updateMatrixWorld(true);return PS.localToWorld(PS.userData.muzzle.clone())};
  for(let s=0;s<6;s++){const L=foes();if(!L.length)break;const e=L[s%L.length];const p=chest(e).add(V(rnd(-.15,.15),rnd(-.1,.2),0));PS.lookAt(p);const m=pm();
    flashAt(m,GOLD2,.7,.1,TX.star,1.6);tracer(m,p,s%2?GOLD:PUR2,.035,.12);tracer(m,p,WHITE,.015,.08);starHit(p,s%2?GOLD:PUR,.75);ctx.shake(3);hit(e,.25);
    PS.rotateX(-.35);await wait(.09)}
  /* coin flip: the bullet hits the coin and splits into rainbow shots */
  const coin=mkCoin();const cp0=at(-.25,1.5,.8);coin.position.copy(cp0);coin.scale.setScalar(1.3);S.add(coin);const cTop=cp0.clone().add(V(0,1.1,0)).addScaledVector(f,.6);
  await tween(.32,k=>{coin.position.lerpVectors(cp0,cTop,ease.out(k));coin.rotation.x+=.5});
  PS.lookAt(cTop);const m2=pm();tracer(m2,cTop,WHITE,.04,.12);flashAt(cTop,WHITE,1.6,.2,TX.star,1.8);glint(cTop,2,.35);ctx.shake(6);impactFrame(1,.07);punch(1.05,.3);slowmo(.45,.35);
  const L2=foes();L2.forEach((e,i)=>{const p=chest(e);tracer(cTop,p,RAIN[(i*2)%7],.05,.22);tracer(cTop,p,WHITE,.02,.15);starHit(p,RAIN[(i*2)%7],.9);hit(e,.2)});
  kill(coin);follow=false;await wait(.25);popOut(PS,.22,GOLD);await wait(.15);

  /* ---- 7. Finale: the three weapons fuse into a rainbow orb that crashes down ---- */
  pose(u,'cast',1.1);tag(1.2,'FINALE · DIMENSION FORTUNE');wings(u,f,3.1);
  const OP=at(0,3.4,1.2);const gp=EC.clone();gp.y=.3;
  const camO=at(tall?2.2:3.2,.7,tall?-2.6:-1.6);
  camShot(k=>{const e=ease.inOut(k);const v=camO.clone().sub(OP).applyAxisAngle(UP,-e*.9);return{pos:OP.clone().add(v).add(V(0,e*.5,0)),look:OP.clone().lerp(at(0,1.4,0),.25)}},1.6,true);
  const sx2=foes().map(e=>chest(e).clone().sub(EC).dot(r));const tc=targetCircle(gp,Math.max(2.4,(Math.max(...sx2,1)-Math.min(...sx2,-1))/2+1.3));
  const tri=[SW,RF,PS];const TP=[at(-1.1,3.1,1.0),at(0,4.25,1.2),at(1.1,3.1,1.0)];
  tri.forEach((w,i)=>{w.visible=true;w.scale.setScalar(.01);w.position.copy(TP[i]);w.lookAt(OP);popIn(w,i===2?1.3:1.1,.3);glint(TP[i],1.2,.25)});
  await wait(.25);
  const orb=keep(new THREE.Mesh(new THREE.SphereGeometry(1,40,24),orbMat()));orb.position.copy(OP);orb.scale.setScalar(.05);S.add(orb);tick(orb.material,orb);
  const core=sprite(softT,WHITE,.5,2.2);orb.add(core);const halo=sprite(softT,PUR,1.7,.55);orb.add(halo);
  const orbOrb=new THREE.Group();orb.add(orbOrb);orb._orb=orbOrb;crescentLoop(orbOrb,1.25,PUR,0xffffff,1.3,.2);crescentLoop(orbOrb,1.45,0xff7ad9,0xffffff,1.1,-.6);crescentLoop(orbOrb,1.1,0x6aa8ff,0xffffff,1.6,1);
  add(dt=>{if(!orb.parent)return false;orbOrb.rotation.y+=dt*2;orbOrb.rotation.x+=dt*1.3});
  let beams=true;add(dt=>{if(!beams)return false;if(Math.random()<dt*24){const i=Math.floor(Math.random()*3);tracer(TP[i],OP,[PUR,0xff7ad9,0x6aa8ff][i],.05,.1)}});
  suck(OP,HIGH?44:26,1,PUR2,3.2);light(OP,PUR,8,1.2,14);
  /* phantom blades rain down on the enemies while the orb charges */
  foes().forEach((e,i)=>{for(let j=0;j<(HIGH?3:2);j++)phantomBlade(feet(e).add(V(rnd(-.7,.7),0,rnd(-.5,.5))),[PUR2,0xff9ef0,0x9fd0ff][j%3],.1+i*.08+j*.26)});
  for(let j=0;j<(HIGH?6:3);j++)phantomBlade(gp.clone().add(V(rnd(-3,3),-.3,rnd(-1.5,1.5))),j%2?GOLD2:PUR2,rnd(.1,.9));
  await tween(1.0,k=>{orb.scale.setScalar(.05+ease.out(k)*.62);tri.forEach((w,i)=>{w.position.lerp(OP,.012);w.rotateZ(.05)})});
  beams=false;tri.forEach(w=>{burst(w.position,PUR,WHITE,1.4,.3);w.visible=false});flash(.12,'255,255,255',.6);
  /* launch */
  const camX=EC.clone().addScaledVector(f,tall?-12:-9).addScaledVector(r,tall?-1.2:-2.8).add(V(0,tall?6:4.2,0));
  camShot(k=>({pos:camX.clone().addScaledVector(f,k*1.2),look:EC.clone().lerp(OP,.3*(1-k))}),1.6,true);
  await tween(.38,k=>{const a=OP.clone().lerp(gp,ease.in(k));a.y+=Math.sin(k*Math.PI)*1.2;orb.position.copy(a);if(Math.random()<.4)ghost(orb,.18,.25)},k=>k);
  /* impact */
  flash(.32,'255,255,255',.85,.05);impactFrame(1,.1);setTimeout(()=>impactFrame(2,.07),130);punch(1.1,.5);slowmo(.75,.3);
  shatter(1.1,.5,.5);speedLines(.6,{cx:.5,cy:.52,c:'255,255,255',inner:.22,a:.7});slam('DIMENSION FORTUNE!','JACKPOT × 3',1.25);
  /* the domain of stars breaks apart with the screen, revealing the city */
  if(dom.parent){const dp=gp.clone().add(V(0,2,0));for(let i=0;i<(HIGH?40:24);i++){const s=sprite(TX.star,i%2?PUR2:0x9fd0ff,rnd(.2,.5),1.6);const d=V(rnd(-1,1),rnd(-.2,1),rnd(-1,1)).normalize();s.position.copy(dp).addScaledVector(d,rnd(4,9));S.add(s);const v=d.multiplyScalar(rnd(4,9));let t=0;add(dt=>{t+=dt;v.y-=6*dt;s.position.addScaledVector(v,dt);s.material.rotation+=dt*5;s.material.opacity=1-t/1;if(t>1){kill(s);return false}})}(dom.userData.hid||[]).forEach(o=>o.visible=true);kill(dom)}tc.off();
  explosion(gp.clone().add(V(0,.6,0)),PUR,1.6);eruption(gp,0xff7ad9,WHITE,1.4,.9);
  for(let i=0;i<3;i++)setTimeout(()=>shock(gp,[PUR2,0xff9ef0,0x9fd0ff][i],5.5+i*1.5,.7+i*.12,false,.1,1.2),i*90);
  rays(gp.clone().add(V(0,.4,0)),HIGH?10:7,4.5,1.1);light(gp,WHITE,14,.8,22);ctx.shake(18);
  kill(orb);
  for(const e of foes()){starHit(chest(e),PUR,1.3);hit(e,1)}
  await wait(.9);

  /* ---- 8. coin flip, the chest dissolves into sparkles ---- */
  pose(u,'idle',1);cHalo.stop();
  const camE=at(.35,1.5,1.9);camShot(k=>({pos:camE.clone().addScaledVector(f,-k*.2),look:at(0,1.55,0)}),1.6,true);
  const c2=mkCoin();c2.scale.setScalar(.5);S.add(c2);const hp2=hand(u);c2.position.copy(hp2);
  tween(.7,k=>{c2.position.copy(hand(u)).add(V(0,Math.sin(k*Math.PI)*.75,0)).addScaledVector(f,.12);c2.rotation.x+=.55}).then(()=>{glint(c2.position,1,.25);kill(c2)});
  ringOn=false;hov=false;const CP3=at(-.7,2.6,-.3);tween(.35,k=>{cBase.lerpVectors(CP2,CP3,ease.out(k));chestG.scale.setScalar(cs*.65)});await wait(.35);bob=false;
  if(chestG.parent){const p=chestG.position.clone();sparks(p,GOLD,30,3,.9,.13,1);sparks(p,PUR,20,2.5,.8,.12,1);glint(p,1.6,.3);tween(.5,k=>chestG.scale.setScalar(Math.max(.01,cs*.65*(1-k))))}
  coins.forEach(c=>{const p=c.getWorldPosition(V());sparks(p,GOLD,3,1.5,.5,.1,1)});tween(.4,k=>coinRing.scale.setScalar(Math.max(.01,1-k)));
  tween(.4,k=>runes.scale.setScalar(Math.max(.01,1-k)));
  await wait(.9);
  all.forEach(o=>{if(o.parent)kill(o)});aura(u,0,.1);await Promise.all(PEND)}

return{ult,mkSword,mkRifle,mkPistol,mkChest}}
