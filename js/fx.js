/* NEXT UNIVERSE – rendering, effects, camera, sound (no game rules here) */
const $=id=>document.getElementById(id);
let FAST=false;
/* shows the first script error on screen so a player can screenshot it */
window.nuErr=m=>{try{if(window.__nuErrShown)return;window.__nuErrShown=1;const d=document.createElement('div');d.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99999;max-width:80vw;background:#200a;color:#ffb3c0;font:12px/1.4 monospace;padding:6px 10px;border-radius:6px;pointer-events:auto';d.textContent='⚠ '+String(m).slice(0,240);d.onclick=()=>d.remove();document.body.appendChild(d)}catch(e){}};
addEventListener('error',e=>nuErr((e.message||'error')+' @'+((e.filename||'').split('/').pop())+':'+(e.lineno||'')));
addEventListener('unhandledrejection',e=>nuErr('promise: '+((e.reason&&e.reason.message)||e.reason)));
/* ================= CANVAS / FX ================= */
const cv=$('cv'),cx=cv.getContext('2d');
const W=1000,H=560;let scale=1,dpr=1;
let VX=0,VY=0,TK=1,VC0=500,VC1=280;
const cam={x:500,y:280,z:1,r:0,tx:500,ty:280,tz:1,tr:0,sp:.12};
function camTo(x,y,z=1,r=0,sp=.12){if(FAST)return;cam.tx=x;cam.ty=y;cam.tz=z;cam.tr=r;cam.sp=sp}
function camReset(sp=.08){camTo(VC0,VC1,1,0,sp)}
let slowF=1,freeze=0;
const TS=()=>SPEED*slowF;
function resize(){const st=$('stage'),w=st.clientWidth,vh0=window.innerHeight||800;const narrow=w<700;
  const h=Math.round(narrow?Math.max(560,vh0):Math.min(w*.5625,vh0));st.style.height=h+'px';
  dpr=Math.min(2,window.devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;
  const vw=narrow?760:W,vh=narrow?380:H,c0=500,c1=385;scale=Math.min(w/vw,h/vh);VC0=c0;VC1=c1;VX=w/2-c0*scale;VY=(narrow?h*.36:h/2)-c1*scale;TK=Math.min(2.2,Math.max(1,.62/scale));}
addEventListener('resize',resize);
const ro=new ResizeObserver(resize);ro.observe($('stage'));
let SPEED=1,parts=[],texts=[],shakeA=0,flashC=null,flashA=0,dark=0,beams=[];
const sleep=ms=>FAST?Promise.resolve():new Promise(r=>setTimeout(r,ms/TS()));
const rnd=(a,b)=>a+Math.random()*(b-a);
function burst(x,y,col,n=18,sp=4,size=3,life=500){if(FAST)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rnd(sp*.3,sp);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:life,m:life,s:rnd(size*.5,size*1.4),c:col,g:.04})}}
function ring(x,y,col,r=60,life=450,w=6){if(FAST)return;if(r>=110)sfx('boom',Math.min(1,r/200));parts.push({ring:1,x,y,r0:6,r1:r,l:life,m:life,c:col,w})}
function slash(x,y,col,ang=-.6,len=110,life=320,w=14){if(FAST)return;sfx('slash');parts.push({slash:1,x,y,a:ang,len,l:life,m:life,c:col,w})}
function beam(x1,y1,x2,y2,col,w=10,life=380,jag=0){if(FAST)return;sfx(w>=14?'beam':'shot');beams.push({x1,y1,x2,y2,c:col,w,l:life,m:life,jag})}
function txt(x,y,s,col,size=26,life=900,o){if(FAST)return;texts.push({x,y,s,c:col,size,l:life,m:life,crit:o&&o.crit})}
/* rainbow four-point star glints, for crits and Ultimate hits */
function stars(x,y,n=6,size=16,life=520){if(FAST)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rnd(.6,3.2);parts.push({star:1,x:x+rnd(-18,18),y:y+rnd(-18,18),vx:Math.cos(a)*v,vy:Math.sin(a)*v-.6,s:rnd(size*.5,size*1.3),h:Math.random()*360,l:life*rnd(.7,1.1),m:life,rot:Math.random()})}}
/* skill caption while an Active or Ultimate plays: k = skill index (1 Active, 3 Ultimate) */
function skillCap(u,k){if(FAST)return;let el=$('skCap');if(!el){el=document.createElement('div');el.id='skCap';$('stage').appendChild(el)}const sk=C[u.name].sk[k];if(!sk)return;
  el.style.setProperty('--c',C[u.name].c);el.innerHTML=`<img alt="" src="${iconSrc(u.name,k)}"><div><b>“${sk.n}”</b><span>${(sk.d||'').split(/[:.]/)[0]}</span></div>`;el.classList.remove('in');el.offsetWidth;el.classList.add('in');el.style.opacity=1;clearTimeout(el._t)}
function skillCapHide(ms=500){const el=$('skCap');if(el){clearTimeout(el._t);el._t=setTimeout(()=>el.style.opacity=0,ms/TS())}}
/* running TOTAL for a skill, shown in the corner like a damage counter */
function totalShow(v){if(FAST)return;let el=$('dmgTotal');if(!el){el=document.createElement('div');el.id='dmgTotal';$('stage').appendChild(el)}
  el.innerHTML='<i>TOTAL</i><b>'+Math.round(v).toLocaleString()+'</b>';el.style.opacity=1;el.style.transform='scale(1.16) rotate(-2deg)';clearTimeout(el._t);el._t=setTimeout(()=>el.style.transform='scale(1)',90)}
function totalHide(ms=700){const el=$('dmgTotal');if(el)setTimeout(()=>el.style.opacity=0,ms/TS())}
function shake(a){if(FAST)return;shakeA=Math.max(shakeA,a)}
function flash(c,a=.5){if(FAST)return;flashC=c;flashA=a}
async function proj(a,b,col,size=8,ms=240,arc=0){if(FAST)return;sfx('shot',.6);const p={proj:1,x:a.x,y:a.y,c:col,s:size,l:1,m:1};parts.push(p);const t0=performance.now(),dur=ms/TS();return new Promise(res=>{(function st(){const k=Math.min(1,(performance.now()-t0)/dur);p.x=a.x+(b.x-a.x)*k;p.y=a.y+(b.y-a.y)*k-Math.sin(k*Math.PI)*arc;parts.push({x:p.x,y:p.y,vx:0,vy:0,l:220,m:220,s:size*.7,c:col,g:0});if(k<1)requestAnimationFrame(st);else{p.l=0;res()}})()})}
/* 3D heroes run on their feet: a real run in, with speed that builds and eases off, the strike starting as they slow down; then they turn and run home */
const run3=u=>!!(window.B3D&&B3D.on&&B3D.isHero&&B3D.isHero(u));
function stride(k,a,d){const vm=1/(1-a/2-d/2);if(k<a)return vm*k*k/(2*a);if(k<1-d)return vm*(a/2+(k-a));const r=1-k;return 1-vm*r*r/(2*d)}
function runMove(u,dx,dy,mps,onK){const ox=u.ox||0,oy=u.oy||0,m=B3D.meters(dx-ox,dy-oy),dur=Math.min(680,Math.max(340,m/mps*1000))/TS(),t0=performance.now();
  return new Promise(res=>{(function st(){const k=Math.min(1,(performance.now()-t0)/dur),e=stride(k,.22,.28);u.ox=ox+(dx-ox)*e;u.oy=oy+(dy-oy)*e;if(onK)onK(k);if(k<1)requestAnimationFrame(st);else res()})()})}
async function runTo(u,dx,dy,t){u.ft=t;u.run=1;u.arr=0;camTo(u.x+dx*.8,u.y+dy-90,1.32,0,.2);sfx('dash');
  await runMove(u,dx,dy,4.3,k=>{if(k>=.78&&u.run){u.run=0;u.arr=1}});u.run=0}
async function runBack(u){u.ft=null;u.arr=0;u.run=1;await runMove(u,0,0,3.9);u.run=0;u.ox=0;u.oy=0}
async function lunge(u,t,dist=.45){if(FAST)return;const dx=(t.x-u.x)*.85,dy=(t.y-u.y)*Math.max(dist,.7)+(u.side==='P'?45:-45);
  if(run3(u))return runTo(u,dx,dy,t);
  await tween(u,{sq:-.1},70);sfx('dash');u.trail=1;camTo(u.x+dx*.8,u.y+dy-90,1.32,0,.2);
  await tween(u,{ox:dx,oy:dy,sq:.12},130);u.trail=0;await tween(u,{sq:0},60)}
async function back(u){if(FAST){u.ox=0;u.oy=0;return}const ox=u.ox,oy=u.oy;if(!ox&&!oy)return;if(run3(u))return runBack(u);u.trail=1;const t0=performance.now(),dur=280/TS();
  await new Promise(res=>{(function st(){const k=Math.min(1,(performance.now()-t0)/dur),e=1-(1-k)*(1-k);u.ox=ox*(1-e);u.oy=oy*(1-e);u.jy=-Math.sin(k*Math.PI)*60;u.sq=k<.9?-.04:0;if(k<1)requestAnimationFrame(st);else{u.jy=0;res()}})()});
  u.ox=0;u.oy=0;u.sq=.08;u.trail=0;await tween(u,{sq:0},90)}
function tween(o,to,ms){if(FAST){for(const k in to)o[k]=to[k];return Promise.resolve()}const fr={};for(const k in to)fr[k]=o[k]||0;const t0=performance.now(),dur=ms/TS();return new Promise(res=>{(function st(){const k=Math.min(1,(performance.now()-t0)/dur),e=1-(1-k)*(1-k);for(const p in to)o[p]=fr[p]+(to[p]-fr[p])*e;if(k<1)requestAnimationFrame(st);else res()})()})}
async function cutIn(u,name){if(FAST)return;sfx('ult');const el=$('cut');el.style.setProperty('--c',C[u.name].c);const ci=el.querySelector('img');ci.src=bustSrc(u.name);el.querySelector('h2').innerHTML=`<small>${u.name.toUpperCase()} · ULTIMATE</small>${name}`;
  el.classList.remove('hide');el.querySelectorAll('div,img,h2').forEach(x=>{x.style.animation='none';x.offsetWidth;x.style.animation=''});dark=.55;await sleep(1050);el.classList.add('hide');shake(6)}
/* ---------- sound (synthesized, no files) ---------- */
let AC=null,MUTE=false;const lastS={};
function audioInit(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}}
function noiseBuf(){const b=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
let NB=null;
function sfx(type,vol=1){if(FAST||!AC||MUTE)return;const now=AC.currentTime;if(lastS[type]&&now-lastS[type]<.035)return;lastS[type]=now;
  try{if(!NB)NB=noiseBuf();const out=AC.createGain();out.gain.value=.35*vol;out.connect(AC.destination);
  const nz=(f0,f1,q,dur,g=1,typ='bandpass')=>{const s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter();f.type=typ;f.Q.value=q;f.frequency.setValueAtTime(f0,now);f.frequency.exponentialRampToValueAtTime(f1,now+dur);const gg=AC.createGain();gg.gain.setValueAtTime(g,now);gg.gain.exponentialRampToValueAtTime(.001,now+dur);s.connect(f);f.connect(gg);gg.connect(out);s.start(now);s.stop(now+dur)};
  const tone=(f0,f1,dur,g=.5,wt='sine',dl=0)=>{const o=AC.createOscillator();o.type=wt;o.frequency.setValueAtTime(f0,now+dl);o.frequency.exponentialRampToValueAtTime(f1,now+dl+dur);const gg=AC.createGain();gg.gain.setValueAtTime(.0001,now+dl);gg.gain.linearRampToValueAtTime(g,now+dl+.01);gg.gain.exponentialRampToValueAtTime(.001,now+dl+dur);o.connect(gg);gg.connect(out);o.start(now+dl);o.stop(now+dl+dur+.02)};
  if(type==='slash'){nz(2500,6000,1.2,.16,.9)}
  else if(type==='hit'){tone(160,50,.14,.7,'sine');nz(1800,400,.8,.08,.5)}
  else if(type==='crit'){tone(220,40,.22,.9,'triangle');nz(3000,500,.7,.14,.8)}
  else if(type==='boom'){tone(90,30,.45,.9,'sine');nz(900,80,.5,.5,1,'lowpass')}
  else if(type==='shot'){nz(5000,1200,1,.07,.8);tone(900,200,.06,.25,'square')}
  else if(type==='beam'){tone(300,1200,.35,.25,'sawtooth');nz(4000,2000,2,.35,.3)}
  else if(type==='dash'){nz(600,2400,1,.14,.5)}
  else if(type==='ult'){tone(220,220,.9,.25,'sawtooth');tone(330,330,.9,.2,'sawtooth');tone(440,880,.9,.2,'triangle');nz(400,4000,.6,.8,.4)}
  else if(type==='chest'){[523,659,784,1047].forEach((f,i)=>tone(f,f,.35,.3,'triangle',i*.07))}
  else if(type==='dice'){for(let i=0;i<4;i++)tone(1400+i*200,900,.03,.2,'square',i*.05)}
  else if(type==='heal'){tone(500,1000,.4,.25,'sine');tone(750,1500,.4,.15,'sine',.05)}
  else if(type==='charge'){tone(200,900,.6,.25,'sawtooth');tone(300,1300,.6,.15,'square',.1)}
  else if(type==='break'){tone(1200,300,.3,.4,'square');nz(5000,800,1,.3,.6)}
  else if(type==='lock'){tone(1500,1500,.05,.22,'square');tone(2000,2000,.06,.18,'square',.06)}
  else if(type==='snipe'){tone(140,40,.5,.9,'sawtooth');nz(6000,600,.6,.35,1);tone(1800,300,.12,.3,'square')}
  else if(type==='bind'){tone(900,450,.35,.3,'triangle');tone(1350,675,.35,.18,'sine',.05)}
  }catch(e){}}
const WK=['sword','hammer','gun','dagger','sword','axe'];
async function flyW(from,to,kind,ms=260,col='#c9a6ff'){if(FAST)return;const ang=Math.atan2(to.y-from.y,to.x-from.x);const p={weap:1,kind,x:from.x,y:from.y,rot:ang,l:1e6,m:1e6,c:col,s:1.1};parts.push(p);const t0=performance.now(),dur=ms/TS();
  return new Promise(res=>{(function st(){const k=Math.min(1,(performance.now()-t0)/dur);p.x=from.x+(to.x-from.x)*k;p.y=from.y+(to.y-from.y)*k;parts.push({x:p.x,y:p.y,vx:0,vy:0,l:200,m:200,s:4,c:col,g:0});if(k<1)requestAnimationFrame(st);else{p.l=0;res()}})()})}
function crescent(x,y,col,big=1){if(FAST)return;sfx('slash');parts.push({cres:1,x,y,l:380,m:380,c:col,s:big})}
function popImg(img,x,y,size=70,life=900,vr=0,snd='heal'){if(FAST)return;sfx(snd);parts.push({img,x,y,s:size,l:life,m:life,rot:0,vr})}
/* ---------- draw ---------- */
function drawEnemy(e,t){
  const s=e.sz,x=e.x+e.ox+(e.kb||0),fl=e.look==='wisp'||e.look==='genesis',y=e.y+Math.sin(t/500+e.bob)*(fl?7:2);
  const D3=window.B3D&&(B3D.on||!B3D.failed);
  cx.save();if(!D3){
  cx.fillStyle='#0008';cx.beginPath();cx.ellipse(e.x+e.ox,e.y+4,40*s,11*s,0,0,7);cx.fill();
  cx.strokeStyle=e.col;cx.globalAlpha=.75;cx.lineWidth=2.5;cx.shadowColor=e.col;cx.shadowBlur=10;cx.beginPath();cx.ellipse(e.x+e.ox,e.y+4,36*s,10*s,0,0,7);cx.stroke();cx.globalAlpha=1;
  cx.translate(x,y-55*s);cx.scale(s,s);
  const c=e.col,hf=e.hf>0,br=e.broken?.25:1;
  const g=cx.createRadialGradient(0,0,4,0,0,78);g.addColorStop(0,c+'44');g.addColorStop(1,'transparent');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,78,0,7);cx.fill();
  const body=(col)=>{const gg=cx.createLinearGradient(0,-50,0,50);gg.addColorStop(0,'#3a3550');gg.addColorStop(1,'#0e0b1c');return gg};
  cx.lineJoin='round';cx.shadowColor=c;cx.shadowBlur=12;cx.strokeStyle=c;cx.lineWidth=2.2;
  const glitch=()=>{if(Math.random()<.12){cx.fillStyle=c+'aa';for(let i=0;i<3;i++)cx.fillRect(rnd(-40,30),rnd(-40,30),rnd(8,26),3)}};
  if(e.look==='hound'){const st=Math.sin(t/(e.boss?140:180)*br)*4;
    cx.fillStyle=body();cx.beginPath();cx.moveTo(-44,-2);cx.lineTo(-20,-22);cx.lineTo(18,-20);cx.lineTo(34,-34);cx.lineTo(52,-24);cx.lineTo(46,-8);cx.lineTo(26,2);cx.lineTo(-30,10);cx.closePath();cx.fill();cx.stroke();
    cx.beginPath();[[-30,8,-38],[-16,6,-12],[14,2,10],[26,0,34]].forEach(([a,b,cc],i)=>{cx.moveTo(a,b);cx.lineTo(cc+(i%2?st:-st),40)});cx.stroke();
    cx.beginPath();cx.moveTo(-44,-2);cx.quadraticCurveTo(-62,-26+st,-70,-30);cx.stroke();
    cx.fillStyle=hf?'#fff':'#ff2a2a';cx.beginPath();cx.arc(42,-24,3.5,0,7);cx.fill();
    cx.strokeStyle='#ffffff99';cx.lineWidth=1;cx.beginPath();cx.moveTo(30,-30);cx.lineTo(40,-40);cx.moveTo(36,-30);cx.lineTo(46,-38);cx.stroke();glitch()}
  else if(e.look==='crawler'){const st=Math.sin(t/260*br)*3;
    cx.beginPath();for(let i=0;i<3;i++){const xx=-30+i*22;cx.moveTo(xx,10);cx.lineTo(xx-14,28+(i%2?st:-st));cx.lineTo(xx-20,42);cx.moveTo(xx+6,10);cx.lineTo(xx+22,28-(i%2?st:-st));cx.lineTo(xx+26,42)}cx.stroke();
    cx.fillStyle=body();cx.beginPath();cx.ellipse(0,0,50,30,0,Math.PI,0);cx.lineTo(50,10);cx.lineTo(-50,10);cx.closePath();cx.fill();cx.stroke();
    cx.strokeStyle=c+'aa';cx.lineWidth=1.5;cx.beginPath();for(let i=-2;i<=2;i++){cx.moveTo(i*18,-28+Math.abs(i)*4);cx.lineTo(i*20,8)}cx.stroke();
    cx.fillStyle=hf?'#fff':'#ffcc4d';cx.beginPath();cx.arc(0,-4,6,0,7);cx.fill();
    if(e.boss){cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();cx.moveTo(-50,-6);cx.lineTo(-72,-20);cx.lineTo(-66,-32);cx.moveTo(50,-6);cx.lineTo(72,-20);cx.lineTo(66,-32);cx.stroke()}}
  else if(e.look==='wisp'){const r=24;
    for(let k=0;k<3;k++){cx.save();cx.rotate(t/(700+k*300)*(k%2?-1:1)*br);cx.strokeStyle=c+(k?'77':'cc');cx.lineWidth=1.6;cx.beginPath();cx.ellipse(0,0,46-k*6,14+k*6,k,0,7);cx.stroke();cx.restore()}
    const cg=cx.createRadialGradient(-5,-5,2,0,0,r);cg.addColorStop(0,'#fff');cg.addColorStop(.35,hf?'#fff':c);cg.addColorStop(1,'#12061f');cx.fillStyle=cg;cx.beginPath();cx.arc(0,0,r,0,7);cx.fill();
    cx.fillStyle=c+'66';for(let i=0;i<5;i++){const a=t/400+i*1.26;cx.beginPath();cx.arc(Math.cos(a)*34,Math.sin(a)*34*.5+18,3,0,7);cx.fill()}}
  else if(e.look==='brute'){const st=Math.sin(t/300*br)*3;
    cx.fillStyle=body();cx.beginPath();cx.moveTo(-34,40);cx.lineTo(-40,-10);cx.lineTo(-22,-40);cx.lineTo(22,-42);cx.lineTo(40,-12);cx.lineTo(34,40);cx.closePath();cx.fill();cx.stroke();
    cx.beginPath();cx.moveTo(-40,-14);cx.lineTo(-62,10+st);cx.lineTo(-58,38);cx.moveTo(40,-16);cx.lineTo(64,8-st);cx.lineTo(60,38);cx.stroke();
    cx.fillStyle=c;cx.beginPath();cx.arc(-58,40,9,0,7);cx.arc(60,40,9,0,7);cx.fill();
    cx.fillStyle=c+'88';[[-12,-12,7],[14,4,9],[-4,20,6]].forEach(([a,b,r])=>{cx.beginPath();cx.arc(a,b,r+Math.sin(t/200+a)*1.5,0,7);cx.fill()});
    cx.fillStyle=hf?'#fff':'#ff3a3a';cx.fillRect(-14,-32,8,4);cx.fillRect(6,-32,8,4)}
  else if(e.look==='sentinel'){
    cx.fillStyle=body();cx.beginPath();cx.moveTo(-26,44);cx.lineTo(-30,-30);cx.lineTo(0,-50);cx.lineTo(30,-30);cx.lineTo(26,44);cx.closePath();cx.fill();cx.stroke();
    cx.strokeStyle=c+'aa';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(-20,0);cx.lineTo(20,0);cx.moveTo(-18,18);cx.lineTo(18,18);cx.stroke();
    const ey=-24,ch=e.v.charge;cx.fillStyle=hf?'#fff':(ch?'#ffffff':c);cx.shadowBlur=ch?30:12;cx.beginPath();cx.ellipse(0,ey,12,6,0,0,7);cx.fill();
    cx.save();cx.rotate(Math.sin(t/900)*.2);cx.strokeStyle=c;cx.lineWidth=2;cx.beginPath();cx.arc(0,0,58,-2.4,-.7);cx.stroke();cx.restore()}
  else if(e.look==='genesis'){const ph=e.v.phase||1;
    for(let i=0;i<6+ph*2;i++){cx.save();cx.rotate(t/(1400-ph*250)*(i%2?-1:1)*br+i*6.283/(6+ph*2));const L=58+ph*6;
      cx.fillStyle='#120818';cx.strokeStyle=c;cx.lineWidth=1.6;cx.beginPath();cx.moveTo(20,-6);cx.lineTo(L,-2+Math.sin(t/200+i)*4);cx.lineTo(L-8,8);cx.lineTo(22,8);cx.closePath();cx.fill();cx.stroke();cx.restore()}
    cx.strokeStyle=c;cx.lineWidth=2;cx.setLineDash([6,8]);cx.lineDashOffset=t/30;cx.beginPath();cx.arc(0,0,44,0,7);cx.stroke();cx.setLineDash([]);
    const cg=cx.createRadialGradient(-4,-4,2,0,0,28);cg.addColorStop(0,'#fff');cg.addColorStop(.3,hf?'#fff':c);cg.addColorStop(1,'#1a0a14');cx.fillStyle=cg;cx.shadowBlur=24;cx.beginPath();cx.arc(0,0,28,0,7);cx.fill();
    cx.fillStyle='#fff';cx.font='700 22px "Chakra Petch"';cx.textAlign='center';cx.fillText('Ω',0,8);glitch()}
  // mechanic overlays
  cx.shadowBlur=0;
  if(e.armor&&e.v.armorT<=0){cx.strokeStyle='#ffd24dcc';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<7;i++){const a=i*Math.PI/3-Math.PI/2;cx.lineTo(Math.cos(a)*64,Math.sin(a)*58)}cx.stroke()}
  if(e.v.layers>0){for(let k=0;k<e.v.layers;k++){cx.strokeStyle=`rgba(200,150,255,${.55-k*.1})`;cx.lineWidth=2;cx.beginPath();cx.ellipse(0,0,62+k*7,56+k*7,t/900+k,0,7);cx.stroke()}}
  if(e.v.charge){const k=.5+.5*Math.sin(t/90);cx.strokeStyle=`rgba(73,224,255,${.4+.5*k})`;cx.lineWidth=4;cx.beginPath();cx.arc(0,0,70+k*8,0,7);cx.stroke()}
  if(e.shield>0){cx.fillStyle='#8fe9ff22';cx.strokeStyle='#8fe9ffaa';cx.lineWidth=2;cx.beginPath();cx.arc(0,0,68,0,7);cx.fill();cx.stroke()}
  if(hf){cx.globalAlpha=e.hf*.6;cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,34,0,7);cx.fill();cx.globalAlpha=1}
  }cx.restore();
  // bars
  if(B.cine){if(B.target===e){}return}
  const bw=80*Math.min(s,1.6),by=y-55*s-72*s-14;
  cx.fillStyle='#0009';cx.fillRect(x-bw/2,by,bw,8);cx.fillStyle='#ff4d6a';cx.fillRect(x-bw/2,by,bw*e.hp/e.maxhp,8);
  if(e.shield>0){cx.fillStyle='#8fe9ff';cx.fillRect(x-bw/2,by,bw*Math.min(1,e.shield/e.maxhp),3)}
  cx.fillStyle='#0009';cx.fillRect(x-bw/2,by+10,bw,4);cx.fillStyle=e.broken?'#ff4d6a':'#49e0ff';cx.fillRect(x-bw/2,by+10,bw*(e.broken?1:Math.max(0,e.balv)/e.balmax),4);
  cx.font=`500 ${Math.round(14*TK)}px Kanit`;cx.textAlign='center';cx.fillStyle='#dde';cx.fillText(EN[e.name].th,x,by-6);
  const tags=[];if(e.broken)tags.push('BROKEN');if(e.v.cw)tags.push('COUNTER!');if(e.v.charge)tags.push('ชาร์จ');for(const k in e.st){const n=k.split(':')[0];const m={defdown:'DEF↓',atkdown:'ATK↓',slow:'SLOW',bind:'BIND',blind:'BLIND',vuln:'VULN',resdown:'RES↓',dot:'DOT',bound:'BOUND'}[n];if(m&&!tags.includes(m))tags.push(m)}
  cx.font=`700 ${Math.round(11*TK)}px "Chakra Petch"`;cx.fillStyle='#ffd24d';cx.fillText(tags.join(' '),x,e.y+22+12*TK);
  if(e.weak&&WEAK[e.weak]){cx.font=`500 ${Math.round(11*TK)}px Kanit`;cx.fillStyle='#ff9ec0';cx.fillText('จุดอ่อน: '+WEAK[e.weak][0]+(e.v.layers>0?` (${e.v.layers})`:''),x,e.y+22+26*TK)}
  if(B.target===e){cx.strokeStyle='#ff4d4d';cx.lineWidth=3;cx.shadowColor='#ff4d4d';cx.shadowBlur=10;cx.beginPath();cx.ellipse(e.x+e.ox,e.y+4,50*s,14*s,0,0,7);cx.stroke();for(let i=0;i<4;i++){const a=i*1.5708+t/600;cx.beginPath();cx.moveTo(e.x+e.ox+Math.cos(a)*58*s,e.y+4+Math.sin(a)*16*s);cx.lineTo(e.x+e.ox+Math.cos(a)*44*s,e.y+4+Math.sin(a)*12*s);cx.stroke()}cx.shadowBlur=0}
}
function drawHero(p,t){
  const img=IMG[p.name],x=p.x+p.ox+(p.kb||0),by=p.y+p.oy,bob=Math.sin(t/600+p.i)*2,sq=p.sq||0;
  const hh=p.name==='Bombo'?150:205,ww=img.naturalWidth?hh*img.naturalWidth/img.naturalHeight:120;
  cx.save();cx.globalAlpha=p.alive?1:.2;
  const D3=window.B3D&&(B3D.on||!B3D.failed);
  if(B.cur===p&&!D3){cx.strokeStyle='#49e0ff';cx.lineWidth=3;cx.shadowColor='#49e0ff';cx.shadowBlur=14;cx.beginPath();cx.ellipse(p.x,p.y+4,62,16,0,0,7);cx.stroke();cx.beginPath();cx.ellipse(p.x,p.y+4,44,11,0,0,7);cx.stroke();cx.shadowBlur=0;
    const lg=cx.createLinearGradient(0,p.y-200,0,p.y);lg.addColorStop(0,'#49e0ff00');lg.addColorStop(1,'#49e0ff33');cx.fillStyle=lg;cx.fillRect(p.x-55,p.y-200,110,204)}
  if(p.alive&&p.en>=100&&!D3){cx.fillStyle=`rgba(255,200,77,${.18+.1*Math.sin(t/150)})`;cx.beginPath();cx.ellipse(x,by-80,70,110,0,0,7);cx.fill()}
  if(p.st.moon){cx.fillStyle='#ff8fe033';cx.beginPath();cx.ellipse(x,by-90,76,118,0,0,7);cx.fill()}
  if(p.st.taunt){cx.strokeStyle='#ff9a2e';cx.lineWidth=3;cx.setLineDash([10,8]);cx.lineDashOffset=-t/30;cx.beginPath();cx.ellipse(p.x,p.y+4,70,18,0,0,7);cx.stroke();cx.setLineDash([])}
  if(p.hf>0&&Math.floor(t/60)%2)cx.globalAlpha*=.45;
  if(!D3&&img.complete&&img.naturalWidth){const w2=ww*(1+sq*.6),h2=hh*(1-sq);cx.drawImage(img,x-w2/2,by-h2+14+bob,w2,h2)}
  cx.globalAlpha=p.alive?1:.2;
  if(p.shield>0){cx.strokeStyle='#8fe9ff';cx.lineWidth=2;cx.beginPath();cx.ellipse(x,by-80,66,104,0,0,7);cx.stroke()}
  if(p.alive&&!B.cine){const bw=74,yy=by-hh+4;cx.fillStyle='#000b';cx.fillRect(x-bw/2-1,yy-1,bw+2,10);cx.fillStyle='#3cf08a';cx.fillRect(x-bw/2,yy,bw*p.hp/p.maxhp,5);cx.fillStyle='#ffc94d';cx.fillRect(x-bw/2,yy+6,bw*p.en/100,3);
    cx.fillStyle=rcHex(C[p.name].r);cx.beginPath();cx.arc(x-bw/2-9,yy+4,8,0,7);cx.fill();cx.fillStyle='#000';cx.font='700 8px "Chakra Petch"';cx.textAlign='center';cx.fillText(C[p.name].r,x-bw/2-9,yy+7);
    if(p.en>=100){cx.font=`700 ${Math.round(13*TK)}px "Chakra Petch"`;cx.fillStyle='#ffcc4d';cx.fillText('ULT พร้อม',x,yy-8)}}
  if(p.alive&&!B.cine){const tg=[];for(const k in p.st){const m={atkup:'ATK↑',defup:'DEF↑',dmgup:'DMG↑',spdup:'SPD↑',atkdown:'ATK↓',dot:'DOT',hot:'HOT',dmgred:'กันดาเมจ',taunt:'ยั่วยุ',moon:'MOON',res:'RES↑'}[k.split(':')[0]];if(m&&!tg.includes(m))tg.push(m)}
    const extra=p.name==='Kairo'&&p.v.combo?'Combo '+p.v.combo+'/10':p.name==='Veyra'&&p.v.fs?'Focus '+p.v.fs+'/3':p.name==='Mira'&&p.v.se?'Star '+p.v.se+'/'+p.p.se:p.name==='Riven'&&p.v.ep?'RPM '+p.v.ep+'/'+p.p.ep:p.name==='Nyx'&&B.chain?'Link '+B.chain+'/'+p.p.link:p.name==='Biozen'&&p.v.gd?'Gene '+p.v.gd+'/'+p.p.g:'';if(extra)tg.push(extra);
    if(tg.length){cx.fillStyle='#ffd24d';cx.font=`700 ${Math.round(10*TK)}px "Chakra Petch"`;cx.textAlign='center';cx.fillText(tg.join(' '),x,by+18+8*TK)}}
  cx.restore()
}
function drawWeap(k,c){cx.lineJoin='round';
  if(k==='sword'||k==='dagger'){const L=k==='sword'?74:46;const g=cx.createLinearGradient(0,0,L,0);g.addColorStop(0,'#fff');g.addColorStop(1,c);cx.fillStyle=g;cx.beginPath();cx.moveTo(0,-5);cx.lineTo(L-10,-4);cx.lineTo(L,0);cx.lineTo(L-10,4);cx.lineTo(0,5);cx.fill();cx.fillStyle='#d9b24a';cx.fillRect(-4,-13,6,26);cx.fillStyle='#3a2a50';cx.fillRect(-20,-3,16,6)}
  else if(k==='hammer'){cx.fillStyle='#6b5a3a';cx.fillRect(-10,-3,62,6);const g=cx.createLinearGradient(48,0,76,0);g.addColorStop(0,'#fff');g.addColorStop(1,c);cx.fillStyle=g;cx.fillRect(48,-17,26,34)}
  else if(k==='gun'){const g=cx.createLinearGradient(0,0,70,0);g.addColorStop(0,'#3a3150');g.addColorStop(1,c);cx.fillStyle=g;cx.fillRect(0,-8,46,16);cx.fillRect(46,-4,28,8);cx.fillStyle='#2a2238';cx.fillRect(8,6,10,16)}
  else{cx.fillStyle='#6b5a3a';cx.fillRect(-10,-3,60,6);cx.fillStyle=c;cx.beginPath();cx.moveTo(40,-4);cx.quadraticCurveTo(66,-26,72,-4);cx.lineTo(72,6);cx.quadraticCurveTo(60,18,40,6);cx.fill()}}
const rcHex=r=>r==='SSR'?'#ffcc4d':r==='SR'?'#d47bff':'#6fe3b0';
const ARENA=document.createElement('canvas');
(function(){const a=ARENA,k=2;a.width=(W+600)*k;a.height=(H+400)*k;const g=a.getContext('2d');g.scale(k,k);g.translate(300,200);
  let gr=g.createLinearGradient(0,-200,0,280);gr.addColorStop(0,'#0c0a1c');gr.addColorStop(1,'#231d42');g.fillStyle=gr;g.fillRect(-300,-200,W+600,480);
  const sp=(cx0,cy0,r0,n,col)=>{g.strokeStyle=col;for(let i=0;i<n;i++){g.lineWidth=18-i*1.6;g.beginPath();for(let a2=0;a2<Math.PI*4.2;a2+=.05){const r=r0*(1-a2/(Math.PI*4.6));const px=cx0+Math.cos(a2+i*.6)*r,py=cy0+Math.sin(a2+i*.6)*r*.8;a2?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()}};
  g.globalAlpha=.55;sp(520,40,260,3,'#3a3260');sp(120,70,170,2,'#2e2850');sp(900,60,190,2,'#2e2850');g.globalAlpha=1;
  for(let i=0;i<9;i++){const x=-260+i*170;const pg=g.createLinearGradient(x,0,x+60,0);pg.addColorStop(0,'#1a1533');pg.addColorStop(.5,'#2c2550');pg.addColorStop(1,'#15112a');g.fillStyle=pg;g.fillRect(x,-200,60,480)}
  gr=g.createLinearGradient(0,250,0,H+200);gr.addColorStop(0,'#3a3358');gr.addColorStop(.25,'#2a2445');gr.addColorStop(1,'#0e0b1c');g.fillStyle=gr;g.fillRect(-300,250,W+600,H+150);
  g.strokeStyle='#00000055';g.lineWidth=2;for(let i=0;i<12;i++){const yy=250+i*i*2.4;g.beginPath();g.moveTo(-300,yy);g.lineTo(W+300,yy);g.stroke()}for(let i=-16;i<=16;i++){g.beginPath();g.moveTo(500+i*40,250);g.lineTo(500+i*170,H+200);g.stroke()}
  g.strokeStyle='#ffffff0d';g.lineWidth=1;for(let i=0;i<12;i++){const yy=252+i*i*2.4;g.beginPath();g.moveTo(-300,yy);g.lineTo(W+300,yy);g.stroke()}
  gr=g.createRadialGradient(500,330,40,500,330,700);gr.addColorStop(0,'#49e0ff10');gr.addColorStop(1,'#00000080');g.fillStyle=gr;g.fillRect(-300,-200,W+600,H+400);
})();
let lastT=performance.now();
function frame(t){
  const rdt=Math.min(50,t-lastT);lastT=t;const dt=freeze?0:rdt*TS();
  cam.x+=(cam.tx-cam.x)*Math.min(1,cam.sp*rdt/16);cam.y+=(cam.ty-cam.y)*Math.min(1,cam.sp*rdt/16);cam.z+=(cam.tz-cam.z)*Math.min(1,cam.sp*rdt/16);cam.r+=(cam.tr-cam.r)*Math.min(1,cam.sp*rdt/16);
  const w=cv.width,h=cv.height;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,w,h);
  if(B&&!$('battle').classList.contains('hide')){
    let kx=0,ky=0;if(shakeA>0){kx=rnd(-shakeA,shakeA);ky=rnd(-shakeA,shakeA);shakeA=Math.max(0,shakeA-rdt*.04)}
    const S=scale*cam.z,cxs=VX+VC0*scale,cys=VY+VC1*scale;
    /* 3D battle: units are drawn by battle3d.js; this canvas only carries effects and bars, mapped onto the 3D view */
    const D3=window.B3D&&B3D.on,AF=D3&&B3D.affine(),WAIT3=window.B3D&&!B3D.failed&&!B3D.on;
    if(AF)cx.setTransform(dpr*AF[0],dpr*AF[3],dpr*AF[1],dpr*AF[4],dpr*AF[2],dpr*AF[5]);
    else{cx.setTransform(dpr,0,0,dpr,0,0);cx.translate(cxs+kx*scale,cys+ky*scale);cx.rotate(cam.r);cx.scale(S,S);cx.translate(-cam.x,-cam.y);
    // arena (only when 3D cannot run on this device)
    if(!WAIT3)cx.drawImage(ARENA,-300,-200,W+600,H+400)}
    for(const u of [...B.E,...B.P]){if(u.kb){u.kb*=Math.pow(.86,dt/16);if(Math.abs(u.kb)<.3)u.kb=0}if(u.trail&&B.P.includes(u)&&Math.random()<.9)parts.push({after:1,n:u.name,x:u.x+u.ox,y:u.y+u.oy,l:240,m:240,c:C[u.name].c})}
    if(B.field>0){for(let i=0;i<B.field;i++){cx.strokeStyle=`rgba(192,139,255,${.45-i*.1})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(760,330,250-i*40+Math.sin(t/300+i)*6,70-i*10,0,0,7);cx.stroke()}}
    const all=[...B.E.filter(e=>e.alive),...B.P].sort((a,b)=>a.y-b.y);
    const CINE=D3&&B3D.cine,LOC=AF&&B3D.local?B3D.local():null;
    const useT=m=>cx.setTransform(dpr*m[0],0,0,dpr*m[3],dpr*m[4],dpr*m[5]);
    const near=(x,y)=>{let best=null,bd=1e9;if(LOC)for(const m of LOC.values()){const d=(m[6]-x)**2+(m[7]-y)**2*1.6;if(d<bd){bd=d;best=m}}return best};
    const at=(x,y)=>{const m=near(x,y);if(m)useT(m)};
    for(const u of all){u.hf=Math.max(0,u.hf-dt/250);if(CINE)continue;const m=LOC&&LOC.get(u);if(m)useT(m);if(u.side==='E')drawEnemy(u,t);else drawHero(u,t)}
    if(AF)cx.setTransform(dpr*AF[0],dpr*AF[3],dpr*AF[1],dpr*AF[4],dpr*AF[2],dpr*AF[5]);
    if(dark>0){cx.save();if(AF)cx.setTransform(1,0,0,1,0,0);cx.fillStyle=`rgba(0,0,0,${dark*(AF?.7:1)})`;AF?cx.fillRect(0,0,w,h):cx.fillRect(-600,-600,W+1200,H+1200);cx.restore();dark=Math.max(0,dark-dt/1800)}
    // beams
    cx.globalCompositeOperation='lighter';
    beams=beams.filter(b=>(b.l-=dt)>0);for(const b of beams){const k=b.l/b.m;cx.strokeStyle=b.c;cx.globalAlpha=k;cx.lineWidth=b.w*(.4+.6*k);cx.lineCap='round';cx.beginPath();if(b.jag){cx.moveTo(b.x1,b.y1);for(let i=1;i<=8;i++){const f=i/8;cx.lineTo(b.x1+(b.x2-b.x1)*f+(i<8?rnd(-14,14)*b.jag:0),b.y1+(b.y2-b.y1)*f+(i<8?rnd(-10,10)*b.jag:0))}}else{cx.moveTo(b.x1,b.y1);cx.lineTo(b.x2,b.y2)}cx.stroke();cx.lineWidth=b.w*.35*k;cx.strokeStyle='#fff';cx.stroke()}
    parts=parts.filter(p=>(p.l-=dt)>0);
    for(const p of parts){const k=p.l/p.m;cx.globalAlpha=Math.min(1,k*1.5);if(LOC)at(p.x,p.y);
      if(p.ring){const r=p.r0+(p.r1-p.r0)*(1-k*k);cx.strokeStyle=p.c;cx.lineWidth=p.w*k;cx.beginPath();cx.ellipse(p.x,p.y,r,r*.55,0,0,7);cx.stroke()}
      else if(p.slash){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);const L=p.len*(1.2-k*.4);cx.strokeStyle=p.c;cx.lineWidth=p.w*k;cx.lineCap='round';cx.beginPath();cx.arc(0,L*.9,L,-2.2,-0.95);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=p.w*k*.35;cx.stroke();cx.restore()}
      else if(p.proj){cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,p.s*.45,0,7);cx.fill()}
      else if(p.card){p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;cx.fillStyle=p.c;cx.fillRect(p.x-8,p.y-11,16,22)}
      else if(p.key){p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;cx.strokeStyle=p.c;cx.lineWidth=3;cx.beginPath();cx.arc(p.x,p.y,6,0,7);cx.moveTo(p.x+6,p.y);cx.lineTo(p.x+20,p.y);cx.lineTo(p.x+20,p.y+6);cx.stroke()}
      else if(p.cres){const k2=1-k,r=90*p.s*(0.7+k2*.5);cx.save();cx.translate(p.x,p.y);cx.rotate(-.5);cx.globalAlpha=k;const gg=cx.createLinearGradient(-r,0,r,0);gg.addColorStop(0,'transparent');gg.addColorStop(.5,p.c);gg.addColorStop(1,'#fff');cx.strokeStyle=gg;cx.lineCap='round';cx.lineWidth=26*p.s*k;cx.beginPath();cx.ellipse(0,0,r,r*.45,0,-2.6+k2*1.2,.4+k2*1.2);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=6*p.s*k;cx.stroke();cx.restore()}
      else if(p.img){p.rot+=(p.vr||0)*dt/16;const pop=Math.min(1,(1-k)*6),sz=p.s*(.6+.4*pop);cx.save();cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,k*3);cx.translate(p.x,p.y-(1-k)*14);cx.rotate(p.rot);cx.shadowColor='#c9a6ff';cx.shadowBlur=20;cx.beginPath();cx.roundRect(-sz/2,-sz/2,sz,sz,sz*.22);cx.clip();if(p.img.complete)cx.drawImage(p.img,-sz/2,-sz/2,sz,sz);cx.restore()}
      else if(p.weap){if(p.vx||p.vy){p.x+=p.vx*dt/16;p.y+=p.vy*dt/16}cx.save();cx.globalCompositeOperation='source-over';cx.translate(p.x,p.y);cx.rotate(p.rot);cx.scale(p.s,p.s);cx.shadowColor=p.c;cx.shadowBlur=14;drawWeap(p.kind,p.c);cx.restore()}
      else if(p.after){const im=IMG[p.n];if(im.complete&&im.naturalWidth){const hh=p.n==='Bombo'?150:205,ww=hh*im.naturalWidth/im.naturalHeight;cx.globalAlpha=.32*k;cx.drawImage(im,p.x-ww/2,p.y-hh+14,ww,hh)}}
      else if(p.ghost){const im=IMG[p.n];cx.globalAlpha=.45*Math.sin(k*Math.PI);if(im.complete)cx.drawImage(im,p.x-45,p.y-55,90,110)}
      else if(p.star){p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;p.vx*=.96;p.vy*=.96;const e=Math.sin(Math.min(1,(1-k)*1.4)*Math.PI),r=p.s*(.3+.7*e);cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,k*2);cx.translate(p.x,p.y);cx.rotate(p.rot);
        cx.fillStyle=`hsl(${p.h},100%,72%)`;cx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.16:r;cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}cx.closePath();cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,r*.16,0,7);cx.fill();cx.restore()}
      else if(p.plus){p.y+=p.vy*dt/16;cx.fillStyle=p.c;cx.fillRect(p.x-p.s,p.y-1.5,p.s*2,3);cx.fillRect(p.x-1.5,p.y-p.s,3,p.s*2)}
      else if(p.shard){p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;p.vy+=p.g*dt/16;cx.fillStyle=p.c;cx.beginPath();cx.moveTo(p.x,p.y-p.s);cx.lineTo(p.x+p.s*.4,p.y);cx.lineTo(p.x,p.y+p.s*.6);cx.fill()}
      else{p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;p.vy+=(p.g||0)*dt/16;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*k+.5,0,7);cx.fill()}}
    cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
    if(WAIT3){cx.save();cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#0b0820';cx.globalAlpha=.9;cx.fillRect(0,0,w,h);cx.globalAlpha=1;cx.fillStyle='#cdbbff';cx.font=`600 ${18*dpr}px Kanit`;cx.textAlign='center';cx.fillText('กำลังโหลดฉาก 3D…',w/2,h/2);cx.restore()}
    texts=texts.filter(s=>(s.l-=dt)>0);cx.textAlign='center';
    for(const s of texts){if(CINE)continue;if(LOC)at(s.x,s.y);const k=s.l/s.m,up=(1-k)*40;cx.globalAlpha=Math.min(1,k*2);
      if(s.crit){const age=(1-k)*s.m,pop=age<110?1.7-.7*age/110:1,fs=Math.round(s.size*Math.min(TK,1.6)*pop);cx.font=`italic 900 ${Math.round(fs*.42)}px "Chakra Petch",Kanit`;cx.lineWidth=4;cx.strokeStyle='#8a0010';cx.strokeText('CRITICAL',s.x-fs*.15,s.y-up-fs*.92);cx.fillStyle='#ffe066';cx.fillText('CRITICAL',s.x-fs*.15,s.y-up-fs*.92);
        cx.font=`italic 900 ${fs}px "Chakra Petch",Kanit`;cx.lineWidth=6;cx.strokeStyle='#3a0008';cx.strokeText(s.s,s.x,s.y-up);const gg=cx.createLinearGradient(0,s.y-up-fs*.8,0,s.y-up);gg.addColorStop(0,'#fff');gg.addColorStop(.45,'#ffe066');gg.addColorStop(1,'#ff7a1a');cx.fillStyle=gg;cx.fillText(s.s,s.x,s.y-up);continue}
      cx.font=`700 ${Math.round(s.size*Math.min(TK,1.6))}px "Chakra Petch",Kanit`;cx.lineWidth=4;cx.strokeStyle='#000a';cx.strokeText(s.s,s.x,s.y-up);cx.fillStyle=s.c;cx.fillText(s.s,s.x,s.y-up)}
    cx.globalAlpha=1;
    if(flashA>0){cx.save();if(AF)cx.setTransform(1,0,0,1,0,0);cx.fillStyle=flashC;cx.globalAlpha=Math.min(.35,flashA);AF?cx.fillRect(0,0,w,h):cx.fillRect(-600,-600,W+1200,H+1200);cx.restore();cx.globalAlpha=1;flashA=Math.max(0,flashA-dt/400)}
  }
  requestAnimationFrame(frame)
}

