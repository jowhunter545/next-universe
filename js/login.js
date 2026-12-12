/* NEXT UNIVERSE – login screen and opening cinematic */
let SAVE_KEY='nu-save';
const LG={mode:'in',busy:false};
const lgStore={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- background: deep space, drifting asteroids, crackling lightning ---------- */
const LGFX={lo:lgStore.get('nu-lgfx','high')==='low'};
(()=>{const bg=$('lgBg'),fx=$('lgFx'),rc=$('lgRock'),g=bg.getContext('2d'),f=fx.getContext('2d'),rk=rc.getContext('2d');
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W=0,H=0,D=1,neb=null,last=0,nextBolt=600,flashA=0,mx=0,my=0,tmx=0,tmy=0;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  /* stars in three depths */
  const STARS=Array.from({length:260},(_,i)=>({x:Math.random(),y:Math.random(),z:[.25,.55,1][i%3],tw:Math.random()*6.3,c:['#ffffff','#cfc2ff','#9fe6ff','#ffd2f0'][i%4]}));
  /* asteroid sprites: lumpy rock, lit from the top left, craters, violet rim light */
  function rock(r){const s=Math.ceil(r*2.8),c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),o=s/2,n=16+Math.floor(Math.random()*8),pts=[];
    const sq=.78+Math.random()*.2;
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=r*(.78+Math.random()*.26);pts.push([o+Math.cos(a)*rr,o+Math.sin(a)*rr*sq])}
    const path=()=>{x.beginPath();pts.forEach((p,i)=>{const q=pts[(i+1)%n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;i?x.quadraticCurveTo(p[0],p[1],mx,my):x.moveTo(mx,my)});x.closePath()};
    /* violet glow behind the rim */
    x.save();x.shadowColor='#a066ff';x.shadowBlur=r*.35;x.shadowOffsetX=r*.06;x.shadowOffsetY=r*.06;path();x.fillStyle='#2a2040';x.fill();x.restore();
    x.save();path();x.clip();
    const gr=x.createRadialGradient(o-r*.5,o-r*.55,r*.05,o-r*.1,o-r*.1,r*1.35);gr.addColorStop(0,'#a596c2');gr.addColorStop(.35,'#665885');gr.addColorStop(.75,'#2b2140');gr.addColorStop(1,'#120c1f');x.fillStyle=gr;x.fillRect(0,0,s,s);
    /* grain */
    for(let i=0;i<r*14;i++){const px=o+rnd(-r,r),py=o+rnd(-r,r),l=Math.random()<.5;x.fillStyle=l?'rgba(220,210,255,.07)':'rgba(10,6,20,.14)';x.fillRect(px,py,rnd(.6,2.2),rnd(.6,2.2))}
    /* craters: dark bowl, lit far wall */
    for(let i=0;i<3+r/10;i++){const cx=o+rnd(-r*.55,r*.55),cy=o+rnd(-r*.45,r*.45),cr=rnd(r*.07,r*.2),e=.75;
      x.fillStyle='rgba(12,8,24,.32)';x.beginPath();x.ellipse(cx,cy,cr,cr*e,0,0,7);x.fill();
      x.strokeStyle='rgba(230,220,255,.16)';x.lineWidth=Math.max(1,cr*.18);x.beginPath();x.ellipse(cx,cy,cr*.92,cr*e*.92,0,.1,1.9);x.stroke()}
    /* night side */
    const sh=x.createRadialGradient(o+r*.9,o+r*.9,r*.2,o+r*.6,o+r*.6,r*1.5);sh.addColorStop(0,'rgba(6,3,14,.75)');sh.addColorStop(1,'rgba(6,3,14,0)');x.fillStyle=sh;x.fillRect(0,0,s,s);
    /* neon rim on the night side */
    x.globalCompositeOperation='lighter';x.lineWidth=r*.12;x.strokeStyle='rgba(176,110,255,.55)';x.shadowColor='#b77bff';x.shadowBlur=r*.2;x.translate(-r*.03,-r*.03);path();x.stroke();
    x.restore();return c}
  let ROCKS=[];
  function makeRocks(){const n=LGFX.lo?10:18;ROCKS=Array.from({length:n},(_,i)=>{const z=.3+(i/n)*.9+Math.random()*.1;return{z,img:rock((12+Math.random()*30)*z*D+5*D),x:Math.random(),y:Math.random(),vx:rnd(-.012,.012)*z+.004,vy:rnd(-.008,.006)*z,a:Math.random()*6.3,va:rnd(-.25,.25)}}).sort((a,b)=>a.z-b.z)}
  /* nebula clouds drawn once per resize */
  function makeNeb(){neb=document.createElement('canvas');neb.width=Math.ceil(W/2);neb.height=Math.ceil(H/2);const x=neb.getContext('2d'),w=neb.width,h=neb.height;
    x.fillStyle='#05040d';x.fillRect(0,0,w,h);
    const blob=(px,py,r,c)=>{const gr=x.createRadialGradient(px*w,py*h,0,px*w,py*h,r*Math.max(w,h));gr.addColorStop(0,c);gr.addColorStop(1,'#0000');x.fillStyle=gr;x.fillRect(0,0,w,h)};
    x.globalCompositeOperation='lighter';
    blob(.5,.28,.55,'#3a1a7a88');blob(.22,.6,.45,'#5a1f8a66');blob(.8,.55,.45,'#24307a66');blob(.5,.8,.4,'#6b1f6a44');blob(.62,.15,.3,'#2a6bff33');blob(.35,.2,.25,'#b04dff22');
    for(let i=0;i<40;i++)blob(Math.random(),Math.random(),rnd(.04,.12),['#8b5cff14','#49e0ff10','#ff4d9a10'][i%3])}
  function resize(){D=Math.min(LGFX.lo?1:1.5,devicePixelRatio||1);W=bg.width=fx.width=rc.width=Math.round(bg.clientWidth*D);H=bg.height=fx.height=rc.height=Math.round(bg.clientHeight*D);makeNeb();makeRocks()}
  /* lightning: jagged midpoint-displaced path with side branches */
  const BOLTS=[];
  function zig(ax,ay,bx,by,dev,depth,out){if(depth===0){out.push([bx,by]);return}const mx_=(ax+bx)/2+rnd(-dev,dev),my_=(ay+by)/2+rnd(-dev,dev);zig(ax,ay,mx_,my_,dev/2,depth-1,out);zig(mx_,my_,bx,by,dev/2,depth-1,out)}
  function bolt(ax,ay,bx,by,big,front){const len=Math.hypot(bx-ax,by-ay),main=[[ax,ay]];zig(ax,ay,bx,by,len*.22,7,main);const br=[];
    for(let k=0;k<(big?5:2);k++){const s=main[Math.floor(rnd(.15,.8)*main.length)],ang=Math.atan2(by-ay,bx-ax)+rnd(-1.1,1.1),l=len*rnd(.15,.38),p=[[s[0],s[1]]];zig(s[0],s[1],s[0]+Math.cos(ang)*l,s[1]+Math.sin(ang)*l,l*.25,5,p);br.push(p)}
    BOLTS.push({main,br,t:0,life:big?.42:.26,w:(big?3.6:2.3)*D,front,col:Math.random()<.75?'#c08bff':'#8fe9ff'});if(big)flashA=.22}
  function spawnBolt(){const big=Math.random()<.28;
    const zone=Math.random();
    if(zone<.4){const x=rnd(.25,.75)*W;bolt(x,rnd(-.05,.12)*H,x+rnd(-.2,.2)*W,rnd(.3,.55)*H,big,false)}          /* from the sky, behind the logo */
    else if(zone<.7){const L=Math.random()<.5,x0=L?rnd(.02,.3)*W:rnd(.7,.98)*W;bolt(x0,rnd(.05,.5)*H,x0+rnd(-.12,.12)*W,rnd(.55,1.02)*H,big,true)} /* crackling over the heroes */
    else{const L=Math.random()<.5,y=rnd(.25,.85)*H;bolt(L?-10:W+10,y,L?rnd(.18,.36)*W:rnd(.64,.82)*W,y+rnd(-.2,.2)*H,false,true)}  /* arcs from the screen edge */
    nextBolt=big?rnd(1400,2600):rnd(450,1500)}
  /* rising violet sparks in front */
  const SP=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),v:rnd(.02,.08),s:rnd(.6,2),ph:Math.random()*6}));
  function drawBolt(c,b,k){const a=(1-k)*(Math.random()<.25?.35:1);c.save();c.globalCompositeOperation='lighter';c.lineCap=c.lineJoin='round';
    const stroke=(p,w,col,blur)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.shadowBlur=blur;c.shadowColor=b.col;c.stroke()};
    c.globalAlpha=a*.7;stroke(b.main,b.w*3.4,b.col,30*D);b.br.forEach(p=>stroke(p,b.w*1.4,b.col,16*D));
    c.globalAlpha=a;stroke(b.main,b.w,'#fff',8*D);b.br.forEach(p=>stroke(p,b.w*.55,'#f1e6ff',4*D));c.restore()}
  function tick(t){requestAnimationFrame(tick);
    if($('login').classList.contains('hide'))return;
    if(Math.round(bg.clientWidth*D)!==W||Math.round(bg.clientHeight*D)!==H||!neb)resize();
    const dt=Math.min(.05,(t-last)/1000||0);last=t;
    mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;
    /* back layer */
    g.drawImage(neb,mx*-12*D,my*-8*D,W+24*D,H+16*D);
    for(const s of STARS){const tw=.55+.45*Math.sin(t/700*s.z+s.tw);g.globalAlpha=tw*(.35+.65*s.z);g.fillStyle=s.c;const px=((s.x*W-mx*30*s.z*D)%W+W)%W,py=s.y*H-my*20*s.z*D,r=(s.z*1.6+.3)*D;g.fillRect(px,py,r,r)}
    g.globalAlpha=1;
    const drawRock=(c,r)=>{if(!RM){r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.va*dt}const m=r.img.width/W;if(r.x>1+m)r.x=-m;if(r.x<-m)r.x=1+m;if(r.y>1+m)r.y=-m;if(r.y<-m)r.y=1+m;
      c.save();c.globalAlpha=Math.min(1,.5+.5*r.z);c.translate(r.x*W-mx*40*r.z*D,r.y*H-my*28*r.z*D);c.rotate(r.a);c.drawImage(r.img,-r.img.width/2,-r.img.height/2);c.restore()};
    rk.clearRect(0,0,W,H);for(const r of ROCKS)drawRock(rk,r);
    /* lightning */
    f.clearRect(0,0,W,H);
    if(!RM){nextBolt-=dt*1000;if(nextBolt<=0)spawnBolt()}
    for(let i=BOLTS.length-1;i>=0;i--){const b=BOLTS[i];b.t+=dt;const k=b.t/b.life;if(k>=1){BOLTS.splice(i,1);continue}drawBolt(b.front?f:g,b,k)}
    if(flashA>.003){f.fillStyle=`rgba(170,120,255,${flashA})`;f.fillRect(0,0,W,H);flashA*=Math.pow(.004,dt)}
    /* sparks */
    f.save();f.globalCompositeOperation='lighter';
    for(const p of SP){if(!RM)p.y-=p.v*dt;if(p.y<-.02){p.y=1.02;p.x=Math.random()}const a=.4+.4*Math.sin(t/300+p.ph);f.fillStyle=`rgba(190,150,255,${a})`;f.beginPath();f.arc((p.x+Math.sin(t/1500+p.ph)*.01)*W,p.y*H,p.s*D,0,7);f.fill()}
    f.restore()}
  addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5},{passive:true});
  LGFX.reset=()=>{neb=null};LGFX.bolt=spawnBolt;
  requestAnimationFrame(tick)})();

/* ---------- screen states ---------- */
function lgMsg(t,bad){const m=$('lgMsg');m.textContent=t||'';m.classList.toggle('bad',!!bad)}
function lgForm(){$('lgForm').classList.remove('hide');$('lgReady').classList.add('hide');lgTab(LG.mode);
  const on=NUAuth.ready();
  $('lgOff').classList.toggle('hide',on)}
function lgTab(m){LG.mode=m;const up=m==='up';$('lgHead').hidden=!up;
  $('lgNameRow').classList.toggle('hide',!up);$('lgSubmit').firstChild.textContent=up?'สมัครบัญชี':'เข้าสู่เกม';
  $('lgSwitch').firstChild.textContent=up?'มีบัญชีแล้ว · เข้าสู่ระบบ':'สมัครบัญชีใหม่';
  $('lgPw').autocomplete=up?'new-password':'current-password';$('lgForgot').style.visibility=up?'hidden':'';lgMsg('')}
function lgReady(){$('lgForm').classList.add('hide');$('lgReady').classList.remove('hide');
  const u=NUAuth.user;$('lgWho').textContent=u?NUAuth.name():'ผู้เยี่ยมชม';$('lgWhoSub').textContent=u?'บัญชีออนไลน์ · เซฟเก็บบนเซิร์ฟเวอร์':'เล่นแบบผู้เยี่ยมชม · เซฟเก็บในเครื่องนี้'}
$('lgSwitch').onclick=()=>lgTab(LG.mode==='up'?'in':'up');
$('lgEye').onclick=()=>{const p=$('lgPw'),show=p.type==='password';p.type=show?'text':'password';$('lgEye').classList.toggle('on',show);$('lgEye').setAttribute('aria-label',show?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน')};
$('lgRem').checked=lgStore.get('nu-remember','1')==='1';$('lgRem').onchange=()=>lgStore.set('nu-remember',$('lgRem').checked?'1':'0');
$('lgForm').addEventListener('submit',async e=>{e.preventDefault();if(LG.busy)return;
  if(!NUAuth.ready())return lgMsg('ระบบบัญชียังไม่เปิดในลิงก์นี้ กด "เล่นแบบผู้เยี่ยมชม" ได้เลย',1);
  const em=$('lgEmail').value.trim(),pw=$('lgPw').value,nm=$('lgName').value.trim();
  if(!/^\S+@\S+\.\S+$/.test(em))return lgMsg('กรอกอีเมลให้ถูกต้อง',1);
  if(pw.length<6)return lgMsg('รหัสผ่านต้องยาวอย่างน้อย 6 ตัว',1);
  if(LG.mode==='up'&&(nm.length<2||nm.length>16))return lgMsg('ชื่อในเกมยาว 2–16 ตัวอักษร',1);
  LG.busy=true;lgMsg('กำลังเชื่อมต่อ…');
  try{if(LG.mode==='up'){const r=await NUAuth.signUp(em,pw,nm);if(r.needConfirm){lgMsg('สมัครแล้ว เปิดลิงก์ยืนยันในอีเมล แล้วกลับมาเข้าสู่ระบบ');lgTab('in');LG.busy=false;return}}
    else await NUAuth.signIn(em,pw);
    lgSessFlag();SAVE_KEY='nu-save:'+NUAuth.user.id;lgReady()}
  catch(x){lgMsg(x.message,1)}LG.busy=false});
$('lgForgot').onclick=async()=>{const em=$('lgEmail').value.trim();
  if(!NUAuth.ready())return lgMsg('ระบบบัญชียังไม่เปิดในลิงก์นี้',1);
  if(!/^\S+@\S+\.\S+$/.test(em))return lgMsg('กรอกอีเมลก่อน แล้วกด "ลืมรหัสผ่าน?" อีกครั้ง',1);
  try{await NUAuth.resetPw(em);lgMsg('ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมลแล้ว')}catch(x){lgMsg(x.message,1)}};
/* 'remember me' off: the session survives only this browser tab session */
function lgSessFlag(){try{sessionStorage.setItem('nu-sess','1')}catch(e){}}
const lgSessOn=()=>{try{return sessionStorage.getItem('nu-sess')==='1'}catch(e){return true}};
const LG_PROV={google:'Google',apple:'Apple',facebook:'Facebook',line:'LINE'};
document.querySelector('.lgSoc').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const p=b.dataset.p;
  if(!NUAuth.ready())return lgMsg('ระบบบัญชียังไม่เปิดในลิงก์นี้ กด "เล่นแบบผู้เยี่ยมชม" ได้เลย',1);
  if(p==='line')return lgMsg('เข้าสู่ระบบด้วย LINE จะเปิดเร็ว ๆ นี้',1);
  try{lgSessFlag();lgMsg('กำลังไปหน้า '+LG_PROV[p]+'…');await NUAuth.oauth(p)}catch(x){lgMsg(x.message,1)}});
$('lgGuest').onclick=()=>{SAVE_KEY='nu-save';lgReady()};
$('lgOut').onclick=async()=>{await NUAuth.signOut();SAVE_KEY='nu-save';lgForm()};
$('lgStart').onclick=()=>enterGame();
$('logout').onclick=async()=>{if(NUAuth.user)await NUAuth.signOut();SAVE_KEY='nu-save';showLogin();lgForm()};
/* settings / help panel */
function lgPanel(title,html){$('lgPT').textContent=title;$('lgPB').innerHTML=html;$('lgPanel').classList.remove('hide');$('lgPClose').focus()}
$('lgPClose').onclick=()=>$('lgPanel').classList.add('hide');
$('lgPanel').addEventListener('click',e=>{if(e.target.id==='lgPanel')$('lgPanel').classList.add('hide')});
$('lgSet').onclick=()=>{lgPanel('ตั้งค่า',`<div class="lgOpt"><span>เอฟเฟกต์ฉากหลัง</span><span><button data-q="high" class="${LGFX.lo?'':'on'}">สูง</button> <button data-q="low" class="${LGFX.lo?'on':''}">ประหยัด</button></span></div><p>ถ้ามือถือร้อนหรือกระตุก เลือก "ประหยัด" จะลดจำนวนอุกกาบาตและความละเอียดฉากหลัง</p><p>เวอร์ชัน 1.0.0</p>`);
  $('lgPB').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{LGFX.lo=b.dataset.q==='low';lgStore.set('nu-lgfx',b.dataset.q);LGFX.reset();$('lgPB').querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x===b))})};
$('lgHelp').onclick=()=>lgPanel('ช่วยเหลือ','<p>เล่นได้ทันทีด้วย "เล่นแบบผู้เยี่ยมชม" เซฟจะเก็บในเครื่องนี้</p><p>บัญชีออนไลน์ (อีเมล, Google, Apple, Facebook) จะใช้ได้เมื่อเกมเปิดบนเว็บของเราเอง และเซฟจะซิงก์ข้ามเครื่อง</p>');
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lgPanel').classList.contains('hide'))$('lgPanel').classList.add('hide')});

function showLogin(){['hub','select','battle'].forEach(x=>$(x).classList.add('hide'));$('login').classList.remove('hide')}
async function bootLogin(){showLogin();NUAuth.init();
  let u=await NUAuth.session();
  if(u&&lgStore.get('nu-remember','1')==='0'&&!lgSessOn()){await NUAuth.signOut();u=null}
  if(u){SAVE_KEY='nu-save:'+u.id;lgReady()}else lgForm()}

/* ---------- enter: load save (merge cloud), play opening, open hub ---------- */
async function enterGame(){audioInit();$('lgStart').disabled=true;
  loadSave();
  if(NUAuth.user){try{const c=await NUAuth.pull();
      if(c&&c.data&&(c.data.ts||0)>(SAVE.ts||0)){localStorage.setItem(SAVE_KEY,JSON.stringify(c.data));loadSave()}else writeSave()}
    catch(x){toast('โหลดเซฟออนไลน์ไม่ได้ ใช้เซฟในเครื่องก่อน')}}
  $('login').classList.add('hide');$('lgStart').disabled=false;
  await playIntro();
  $('hubWho').textContent=NUAuth.user?NUAuth.name():'ผู้เยี่ยมชม';
  drawHub();show('hub')}

/* ---------- opening cinematic: real skills from the battle engine ---------- */
let CINE=null;
const cineCap=(t,s,big)=>{const c=$('cineCap');c.className='cap'+(big?' big':'');c.innerHTML=`<b>${t}</b>${s?`<small>${s}</small>`:''}`;c.style.animation='none';c.offsetWidth;c.style.animation=''};
async function playIntro(){
  const cast=['Kael','Elys','Dargan','Rinael'];CINE={skip:false};
  show('battle');$('battle').classList.add('cine');$('cine').classList.remove('hide');$('result').classList.add('hide');
  newBattle(cast,false,[[]]);B.cine=1;B.E=['GlitchHound','IronCrawler','VoidWisp'].map((n,i)=>{const e=mkUnit(n,'E',i);e.hp=e.maxhp=e.maxhp*40;return e});placeE();B.target=B.E[1];
  dark=1;cineCap('UNIVERSE SYSTEM','สถานะ: ผิดปกติ · Silent City ขาดการติดต่อ');await sleep(1900);
  for(const n of cast){if(CINE.skip)break;const u=B.P.find(p=>p.name===n);u.en=100;
    cineCap(n,C[n].cls+' · '+C[n].sk[3].n);await sleep(500);if(CINE.skip)break;
    B.target=B.E[(cast.indexOf(n)+1)%3];await doUlt(u);await sleep(250)}
  FAST=false;dark=.6;
  cineCap('NEXT UNIVERSE','แตะเพื่อเริ่มการผจญภัย',true);
  if(!CINE.skip)await new Promise(r=>{let done=0;const go=()=>{if(done)return;done=1;$('cine').removeEventListener('click',go);CINE.go=null;r()};CINE.go=go;$('cine').addEventListener('click',go);setTimeout(go,6000)});
  dark=0;$('cine').classList.add('hide');$('battle').classList.remove('cine');B.quit=true;CINE=null}
$('cineSkip').onclick=e=>{e.stopPropagation();if(!CINE)return;if(CINE.go)CINE.go();else{CINE.skip=true;FAST=true}};
