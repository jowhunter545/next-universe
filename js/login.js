/* NEXT UNIVERSE – login screen and opening cinematic */
let SAVE_KEY='nu-save';
const LG={mode:'in',busy:false};

/* ---------- background ---------- */
(()=>{const cv=$('lgBg'),g=cv.getContext('2d');let W=0,H=0;const P=[];
  const rs=()=>{W=cv.width=cv.clientWidth*devicePixelRatio;H=cv.height=cv.clientHeight*devicePixelRatio};
  for(let i=0;i<90;i++)P.push({x:Math.random(),y:Math.random(),z:.3+Math.random()*.7,c:['#49e0ff','#c9a0ff','#ff4d8a','#ffffff'][i%4]});
  function tick(t){if($('login').classList.contains('hide')){requestAnimationFrame(tick);return}
    if(cv.clientWidth*devicePixelRatio!==W)rs();
    g.fillStyle='#07060f';g.fillRect(0,0,W,H);
    const gr=g.createRadialGradient(W*.62,H*.45,10,W*.62,H*.45,Math.max(W,H)*.7);gr.addColorStop(0,'#2a1a5a88');gr.addColorStop(.5,'#0d0b2455');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.save();g.translate(W*.62,H*.45);g.rotate(t/9000);g.strokeStyle='#49e0ff33';g.lineWidth=2*devicePixelRatio;
    for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,(180+k*90)*devicePixelRatio,(60+k*30)*devicePixelRatio,k*.6,0,7);g.stroke()}g.restore();
    for(const p of P){p.y-=.0004*p.z;if(p.y<0){p.y=1;p.x=Math.random()}g.globalAlpha=.3+.6*p.z*(.6+.4*Math.sin(t/400+p.x*20));g.fillStyle=p.c;g.fillRect(p.x*W,p.y*H,2*p.z*devicePixelRatio,2*p.z*devicePixelRatio)}
    g.globalAlpha=1;if(Math.random()<.04){g.fillStyle='#49e0ff22';g.fillRect(0,Math.random()*H,W,3*devicePixelRatio)}
    requestAnimationFrame(tick)}
  requestAnimationFrame(tick)})();

/* ---------- screen states ---------- */
function lgMsg(t,bad){const m=$('lgMsg');m.textContent=t||'';m.classList.toggle('bad',!!bad)}
function lgForm(){$('lgForm').classList.remove('hide');$('lgReady').classList.add('hide');lgTab(LG.mode);
  const on=NUAuth.ready();['lgEmail','lgPw','lgName','lgSubmit','lgGoogle'].forEach(id=>$(id).disabled=!on);
  $('lgOff').classList.toggle('hide',on)}
function lgTab(m){LG.mode=m;document.querySelectorAll('#lgTabs button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  $('lgNameRow').classList.toggle('hide',m!=='up');$('lgSubmit').textContent=m==='up'?'สมัครบัญชีใหม่':'เข้าสู่ระบบ';$('lgPw').autocomplete=m==='up'?'new-password':'current-password';lgMsg('')}
function lgReady(){$('lgForm').classList.add('hide');$('lgReady').classList.remove('hide');
  const u=NUAuth.user;$('lgWho').textContent=u?NUAuth.name():'ผู้เยี่ยมชม';$('lgWhoSub').textContent=u?'บัญชีออนไลน์ · เซฟเก็บบนเซิร์ฟเวอร์':'เล่นแบบผู้เยี่ยมชม · เซฟเก็บในเครื่องนี้'}
$('lgTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)lgTab(b.dataset.m)});
$('lgForm').addEventListener('submit',async e=>{e.preventDefault();if(LG.busy)return;
  const em=$('lgEmail').value.trim(),pw=$('lgPw').value,nm=$('lgName').value.trim();
  if(!/^\S+@\S+\.\S+$/.test(em))return lgMsg('กรอกอีเมลให้ถูกต้อง',1);
  if(pw.length<6)return lgMsg('รหัสผ่านต้องยาวอย่างน้อย 6 ตัว',1);
  if(LG.mode==='up'&&(nm.length<2||nm.length>16))return lgMsg('ชื่อในเกมยาว 2–16 ตัวอักษร',1);
  LG.busy=true;lgMsg('กำลังเชื่อมต่อ…');
  try{if(LG.mode==='up'){const r=await NUAuth.signUp(em,pw,nm);if(r.needConfirm){lgMsg('สมัครแล้ว เปิดลิงก์ยืนยันในอีเมล แล้วกลับมาเข้าสู่ระบบ');lgTab('in');LG.busy=false;return}}
    else await NUAuth.signIn(em,pw);
    SAVE_KEY='nu-save:'+NUAuth.user.id;lgReady()}
  catch(x){lgMsg(x.message,1)}LG.busy=false});
$('lgGoogle').onclick=async()=>{try{lgMsg('กำลังไปหน้า Google…');await NUAuth.google()}catch(x){lgMsg(x.message,1)}};
$('lgGuest').onclick=()=>{SAVE_KEY='nu-save';lgReady()};
$('lgOut').onclick=async()=>{await NUAuth.signOut();SAVE_KEY='nu-save';lgForm()};
$('lgStart').onclick=()=>enterGame();
$('logout').onclick=async()=>{if(NUAuth.user)await NUAuth.signOut();SAVE_KEY='nu-save';showLogin();lgForm()};

function showLogin(){['hub','select','battle'].forEach(x=>$(x).classList.add('hide'));$('login').classList.remove('hide')}
async function bootLogin(){showLogin();NUAuth.init();
  const u=await NUAuth.session();if(u){SAVE_KEY='nu-save:'+u.id;lgReady()}else lgForm()}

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
