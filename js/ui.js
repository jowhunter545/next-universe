/* NEXT UNIVERSE – screens and HUD */
let team=['Kael','Veyra','Dargan','Nyx'];const VIEWS={};
let infoN='Kael';
const rc=r=>r==='SSR'?'var(--gold)':r==='SR'?'var(--sr)':'var(--r)';
function drawSelect(){
  team=team.filter(n=>SAVE.owned.includes(n));
  $('grid').innerHTML=[...NAMES].sort((a,b)=>SAVE.owned.includes(b)-SAVE.owned.includes(a)).map(n=>{const c=C[n],i=team.indexOf(n),own=SAVE.owned.includes(n);return `<button class="card ${i>=0?'on':''} ${own?'':'no'}" data-n="${n}"><img src="${bustSrc(n)}" alt="${n}" style="object-position:50% 12%"><span class="rar" style="color:${rc(c.r)}">${c.r} · Lv${lvOf(n)}</span>${i>=0?`<span class="pick">${i+1}</span>`:''}<div class="meta"><b>${n}</b><small>${c.cls} · ${c.role}</small></div></button>`}).join('');
  document.querySelectorAll('.slot').forEach((s,i)=>s.style.backgroundImage=team[i]?`url(${bustSrc(team[i])})`:'none');
  $('go').disabled=!team.length||MI<0;$('go').classList.toggle('hide',MI<0);
  const m=CH&&MI>=0?CH.missions[MI]:null;$('selT').innerHTML=m?`${m.id} <span>${m.name}</span>`:'ตัวละคร';$('selS').textContent=m?`เลือกทีม 1–4 ตัวจาก ${SAVE.owned.length} ตัวที่มี · ศัตรู: `+[...new Set(m.waves.flat())].map(n=>EN[n].th+' ('+WEAK[EN[n].weak][0]+')').join(', '):'ดูสกิลและหมุนดูโมเดล';
  const c=C[infoN],k=['Basic','Active','Passive','Ultimate'];
  const vs=(VIEWS[infoN]||[]).filter(Boolean),h=vs.length?{views:vs}:null;
  $('info').innerHTML=`<div class="inf"><div>${h?`<div class="spin"><img id="spinImg" src="${h.views[0]}" alt="${infoN}"><div class="spinb"><button data-d="-1" aria-label="หมุนซ้าย">◀</button><span>หมุนดู 360°</span><button data-d="1" aria-label="หมุนขวา">▶</button></div></div>`:''}</div><div><h2>${infoN} <span style="color:${rc(c.r)};font-size:16px">${c.r} · ${c.cls}</span></h2><ul class="ic4">${c.sk.map((s,i)=>`<li><img src="${iconSrc(infoN,i)}" alt=""><div><b>${s.n}</b> (${k[i]}) — ${s.d}</div></li>`).join('')}</ul><p class="note">อาวุธ: ${c.weapon} · Lv${lvOf(infoN)} · HP ${Math.round(c.st.hp*RAR[c.r]*lvMul(infoN)).toLocaleString()} · ATK ${Math.round(c.st.atk*RAR[c.r]*lvMul(infoN)).toLocaleString()} · DEF ${Math.round(c.st.def*RAR[c.r]*lvMul(infoN))} · SPD ${c.st.spd}</p>${SAVE.owned.includes(infoN)?`<div class="lvup"><span class="note" style="margin:0">EXP ${(SAVE.lv[infoN]||{exp:0}).exp}/${expNeed(lvOf(infoN))} · บันทึกการต่อสู้ ×${SAVE.mats['บันทึกการต่อสู้']||0}${SAVE.mats['Fragment:'+infoN]?` · Fragment ×${SAVE.mats['Fragment:'+infoN]}`:''}</span><button id="useBook" ${SAVE.mats['บันทึกการต่อสู้']?'':'disabled'}>ใช้บันทึก +300 EXP</button></div>`:'<p class="note">ยังไม่มีตัวนี้ · หาได้จากการสุ่มตัวละคร</p>'}</div></div>`;
  spinI=0;
}
let spinI=0;setInterval(()=>{const im=document.getElementById('spinImg');if(im&&!im.dataset.hold){const v=(VIEWS[infoN]||[]).filter(Boolean);if(v.length){spinI=(spinI+1)%v.length;im.src=v[spinI]}}},900);
$('info').addEventListener('click',e=>{if(e.target.id==='useBook'){SAVE.mats['บันทึกการต่อสู้']--;if(!SAVE.mats['บันทึกการต่อสู้'])delete SAVE.mats['บันทึกการต่อสู้'];giveExp(infoN,300);writeSave();drawSelect();return}const b=e.target.closest('[data-d]');if(!b)return;const im=$('spinImg');const v=(VIEWS[infoN]||[]).filter(Boolean);spinI=(spinI+(+b.dataset.d)+v.length)%v.length;im.src=v[spinI];im.dataset.hold=1});
$('grid').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;const n=b.dataset.n;infoN=n;if(SAVE.owned.includes(n)){const i=team.indexOf(n);if(i>=0){if(team.length>1)team.splice(i,1)}else if(team.length<4)team.push(n)}drawSelect()});


/* ---------- save / chapter map / story ---------- */
let MI=-1;
function newSave(){const st=QD.start;return{v:2,cleared:{},gold:st.gold,gem:st.gem,ticket:st.ticket,mats:{},lv:{},owned:st.owned.slice(),stats:{},daily:{},claimed:{},pity:{ssr:0,sr:0}}}
function loadSave(){let v=null;try{v=JSON.parse(localStorage.getItem(SAVE_KEY))}catch(e){}
  SAVE=newSave();if(v&&v.cleared){Object.assign(SAVE,v);if(!v.v){/* older save: rebuild what the player has */SAVE.v=2;const own=new Set(QD.start.owned);CH.missions.forEach(m=>{if(v.cleared[m.id])(m.join||[]).forEach(n=>own.add(n))});Object.keys(v.lv||{}).forEach(n=>own.add(n));SAVE.owned=[...own].filter(n=>C[n]);SAVE.gem=SAVE.gem||0;SAVE.ticket=SAVE.ticket??QD.start.ticket}}
  ['stats','daily','claimed','mats','lv','cleared'].forEach(k=>SAVE[k]=SAVE[k]||{});SAVE.pity=SAVE.pity||{ssr:0,sr:0};SAVE.owned=SAVE.owned.filter(n=>C[n]);if(!SAVE.owned.length)SAVE.owned=['Kael'];
  team=team.filter(n=>SAVE.owned.includes(n));if(!team.length)team=SAVE.owned.slice(0,4);dailyRoll()}
function writeSave(){SAVE.ts=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE))}catch(e){}if(window.NUAuth)NUAuth.queuePush(SAVE)}
const unlocked=i=>i===0||!!SAVE.cleared[CH.missions[i-1].id];
function show(id){$('login').classList.add('hide');['hub','select','battle'].forEach(x=>$(x).classList.toggle('hide',x!==id));if(id==='battle')resize();window.scrollTo(0,0)}
function drawHub(){
  const mc=Object.values(SAVE.mats).reduce((a,b)=>a+b,0);
  $('wallet').innerHTML=`<span class="pill" style="color:var(--gold)">${SAVE.ticket}<small>ตั๋วกาชา</small></span><span class="pill" style="color:#8fe9ff">${(SAVE.gem||0).toLocaleString()}<small>เพชร</small></span><span class="pill">${SAVE.gold.toLocaleString()}<small>Gold</small></span><span class="pill">${SAVE.owned.length}/${NAMES.length}<small>ตัวละคร</small></span>`;
  drawQuests();drawGacha();
  $('chapT').innerHTML=`${CH.title}<small>Silent City · ผู้เล่นจัดทีม 4 ตัว ทุกด่านสอนกลไกใหม่หนึ่งอย่าง</small>`;
  $('path').innerHTML=CH.missions.map((m,i)=>{const ok=unlocked(i),done=SAVE.cleared[m.id],boss=m.waves.flat().some(n=>EN[n].boss);
    return `<button class="mis ${done?'done':''} ${boss?'boss':''}" data-i="${i}" ${ok?'':'disabled'}><span class="no">${m.id}</span><span><b>${m.name}</b><span class="d">สอน: ${m.teach} · ${m.waves.length} เวฟ · ${[...new Set(m.waves.flat())].map(n=>EN[n].th).join(', ')}</span></span><span class="st">${done?'ผ่านแล้ว ✓'+(done.r?` · ${done.r} รอบ`:''):ok?'เล่นได้':'ล็อก'}</span></button>`}).join('');
  const M=Object.entries(SAVE.mats);$('mats').innerHTML='<h3>วัสดุที่เก็บได้</h3>'+(M.length?M.map(([k,v])=>`${k} ×${v}`).join(' · '):'ยังไม่มี ผ่านด่านเพื่อรับวัสดุจากศัตรู')+'<div class="note" style="margin-top:4px">วัสดุจะใช้กับระบบวิวัฒนาการและอุปกรณ์ในขั้นถัดไป</div>';
}
$('minfo').addEventListener('click',e=>{const b=e.target.closest('.mis');if(!b||b.disabled)return;audioInit();MI=+b.dataset.i;const m=CH.missions[MI];playStory(m.before,`${m.id} ${m.name}`,()=>{const nw=(m.join||[]).filter(n=>!SAVE.owned.includes(n));nw.forEach(n=>{SAVE.owned.push(n);if(team.length<4)team.push(n)});if(nw.length){writeSave();toast(nw.join(', ')+' เข้าร่วมทีม!')}show('select');drawSelect()})});
$('roster').onclick=()=>{MI=-1;show('select');drawSelect()};
$('back').onclick=()=>{show('hub');drawHub()};
$('reset').onclick=()=>{if(!confirmReset){confirmReset=1;$('reset').textContent='กดอีกครั้งเพื่อยืนยันลบเซฟ';setTimeout(()=>{confirmReset=0;$('reset').textContent='ลบเซฟเริ่มใหม่'},3000);return}SAVE=newSave();team=['Kael'];writeSave();confirmReset=0;$('reset').textContent='ลบเซฟเริ่มใหม่';drawHub()};
let confirmReset=0;
let ST=null;
function playStory(lines,title,done){if(!lines||!lines.length){done();return}ST={lines,i:0,done};$('stM').textContent=title||'';$('story').classList.remove('hide');stepStory()}
function stepStory(){if(!ST)return;if(ST.i>=ST.lines.length){const d=ST.done;ST=null;$('story').classList.add('hide');d();return}
  const [who,t]=ST.lines[ST.i++];const sys=!C[who];$('stName').textContent=sys?'— '+who+' —':who;$('stText').textContent=t;$('stBox').classList.toggle('sys',sys);
  const im=$('stImg');if(sys)im.classList.add('hide');else{im.classList.remove('hide');im.src=bustSrc(who)}if(!sys&&C[who])$('stBox').style.borderColor=C[who].c+'99';else $('stBox').style.borderColor=''}
$('story').addEventListener('click',e=>{if(e.target.id==='stSkip'){ST.i=ST.lines.length}stepStory()});
document.addEventListener('keydown',e=>{if(ST&&(e.key===' '||e.key==='Enter')){e.preventDefault();stepStory()}});

async function startBattle(){
  try{localStorage.setItem('nu-team',JSON.stringify(team))}catch(e){}
  const id=++BID;waitRes=null;
  show('battle');$('result').classList.add('hide');
  const auto=B?B.auto:false;const m=CH.missions[MI];newBattle(team,auto,m.waves);B.tip=m.tip;
  $('tip').innerHTML=`<b>${m.id} · ${m.teach}</b>${m.tip}`;$('tip').classList.remove('hide');clearTimeout(tipT);tipT=setTimeout(()=>$('tip').classList.add('hide'),14000);
  parts=[];texts=[];beams=[];cam.x=cam.tx=VC0;cam.y=cam.ty=VC1;cam.z=cam.tz=1;cam.r=cam.tr=0;slowF=1;freeze=0;
  const ok=await runStage(id);
  if(ok!==null&&id===BID)showResult(ok)
}
let tipT=0;$('tip').onclick=()=>$('tip').classList.add('hide');
function showResult(ok){
  $('tip').classList.add('hide');
  const m=CH.missions[MI];
  $('rTitle').textContent=ok?'ชนะ!':'แพ้';$('rTitle').style.color=ok?'var(--cyan)':'var(--red)';
  $('rSub').textContent=ok?`${m.id} ${m.name} · เคลียร์ ${B.waves.length} เวฟใน ${B.rounds} รอบ`:`ไปถึงเวฟ ${B.wave+1}/${B.waves.length} · ลองเปลี่ยนทีมให้ตรงจุดอ่อนศัตรู`;
  let loot='';
  if(ok){const L=B.loot,first=!SAVE.cleared[m.id];const gold=L.gold*(first?2:1);SAVE.gold+=gold;
    for(const k in L.mats)SAVE.mats[k]=(SAVE.mats[k]||0)+L.mats[k];
    const ups=[];team.forEach(n=>{const u=giveExp(n,L.exp);if(u)ups.push(u)});
    const prev=SAVE.cleared[m.id];SAVE.cleared[m.id]={r:prev&&prev.r?Math.min(prev.r,B.rounds):B.rounds};writeSave();
    loot=`<div>Gold +${gold.toLocaleString()}${first?' (โบนัสผ่านครั้งแรก ×2)':''}</div><div>EXP +${L.exp} ต่อตัว${ups.length?' · เลเวลอัป: '+ups.join(', '):''}</div><div>วัสดุ: ${Object.entries(L.mats).map(([k,v])=>k+' ×'+v).join(', ')||'—'}</div>`}
  recordStats(ok);
  $('rLoot').innerHTML=loot;$('rLoot').classList.toggle('hide',!ok);
  const tot=B.P.reduce((s,p)=>s+p.dmg,0)||1;
  $('rRows').innerHTML=B.P.map(p=>`<div><span>${p.name}</span><i style="width:${Math.max(2,100*p.dmg/tot)}%;background:${C[p.name].c}"></i><span class="num">${Math.round(100*p.dmg/tot)}%</span></div>`).join('')+'<p class="note">สัดส่วนดาเมจที่ทำได้ทั้งด่าน</p>';
  const last=MI===CH.missions.length-1;const qn=claimable();if(qn)$('rLoot').innerHTML+=`<div style="color:var(--gold)">มีรางวัลภารกิจรอรับ ${qn} รายการ (หน้าภารกิจ)</div>`,$('rLoot').classList.remove('hide');
  $('rBtns').innerHTML=ok?`<button id="rNext">${last?'ดูตอนจบบท':'ไปต่อ'}</button><button id="again">สู้อีกครั้ง</button>`:`<button id="again">ลองใหม่</button><button id="change">เปลี่ยนทีม</button><button id="toMap">แผนที่</button>`;
  const on=(id,f)=>{const el=$(id);if(el)el.onclick=f};
  on('rNext',()=>{$('result').classList.add('hide');playStory(m.after,`${m.id} ${m.name}`,()=>{show('hub');drawHub()})});
  on('again',startBattle);
  on('change',()=>{$('result').classList.add('hide');show('select');drawSelect()});
  on('toMap',()=>{$('result').classList.add('hide');show('hub');drawHub()});
  $('result').classList.remove('hide')
}

/* ---------- UI ---------- */
function requestUlt(u){if(!B||!u||!u.alive||u.en<100)return;
  if(waitRes&&!B.busy&&B.cur&&B.cur.side==='P'){const r=waitRes;waitRes=null;r({ult:u})}else if(!B.ultQ.includes(u)){B.ultQ.push(u);txt(u.x,u.y-200,'Ultimate รอคิว','#ffcc4d',18)}}
function ultCand(){if(!B)return null;const c=B.cur&&B.cur.side==='P'?B.cur:null;if(c&&c.alive&&c.en>=100)return c;return live('P').find(p=>p.en>=100&&!B.ultQ.includes(p))||c||live('P')[0]}
$('bUlt').onclick=()=>requestUlt(ultCand());
function act(kind){if(waitRes&&!B.busy){const r=waitRes;waitRes=null;r({kind})}}
$('bBasic').onclick=()=>act('basic');$('bActive').onclick=()=>act('active');
$('auto').onclick=()=>{B.auto=!B.auto;$('auto').classList.toggle('on',B.auto);if(B.auto&&waitRes){const r=waitRes;waitRes=null;r({kind:'auto'})}};
$('snd').onclick=()=>{audioInit();MUTE=!MUTE;$('snd').textContent=MUTE?'ปิดเสียง':'เสียง';$('snd').classList.toggle('on',MUTE)};
$('fast').onclick=()=>{SPEED=SPEED===1?2:1;$('fast').textContent='×'+SPEED;$('fast').classList.toggle('on',SPEED===2)};
$('quit').onclick=()=>{if(B&&!B.quit)recordStats(false);if(B)B.quit=true;BID++;if(waitRes){waitRes=null}$('tip').classList.add('hide');show('select');drawSelect()};
$('go').onclick=()=>{audioInit();if(team.length&&MI>=0)startBattle()};
cv.addEventListener('click',e=>{if(!B)return;const r=cv.getBoundingClientRect();const S=scale*cam.z,cxs=VX+VC0*scale,cys=VY+VC1*scale;let px=e.clientX-r.left-cxs,py=e.clientY-r.top-cys;const cr=Math.cos(-cam.r),sr=Math.sin(-cam.r);const qx=px*cr-py*sr,qy=px*sr+py*cr;const x=qx/S+cam.x,y=qy/S+cam.y;let best=null,bd=1e9;for(const u of live('E')){const d=Math.hypot(u.x-x,(u.y-55*u.sz)-y);if(d<bd&&d<110*u.sz){bd=d;best=u}}if(best){B.target=best;render();return}for(const p of live('P')){if(Math.abs(p.x-x)<60&&y<p.y+10&&y>p.y-180&&p.en>=100){requestUlt(p);return}}});

function render(){
  if(!B)return;
  $('wave').innerHTML=`${CH.missions[MI]?CH.missions[MI].id+' · ':''}เวฟ ${Math.min(B.wave+1,B.waves.length)}/${B.waves.length}<small>รอบ ${B.round}</small>`;
  $('sp').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<B.sp?'f':''}"></i>`).join('');
  const u=B.cur&&B.cur.side==='P'?B.cur:null,show=B.ultU||u||B.lastP||B.P[0];
  if(show){const c=C[show.name];if($('bustImg').dataset.n!==show.name){$('bustImg').src=bustSrc(show.name);$('bustImg').dataset.n=show.name;$('bustImg').classList.add('hi');[['bBasic',0],['bActive',1]].forEach(([id,k])=>{const el=$(id).querySelector('.ic');el.style.background=`url(${iconSrc(show.name,k)}) center/cover`;el.querySelector('svg').style.display='none'})}
    $('aname').innerHTML=`<b>${show.name}<small>${c.cls}</small></b><div class="hpb"><i style="width:${100*show.hp/show.maxhp}%"></i></div><div class="hpb enb"><i style="width:${show.en}%"></i></div><span class="n">${Math.ceil(show.hp).toLocaleString()}/${show.maxhp.toLocaleString()}${show.shield>0?' · โล่':''} · Energy ${Math.floor(show.en)}</span>`;
    document.querySelectorAll('.sb').forEach(b=>b.style.setProperty('--c',c.c));
    $('bBasic').querySelector('span').textContent=c.sk[0].n;$('bBasic').title=`${c.sk[0].n} (Basic, +1 SP): ${c.sk[0].d}`;
    $('bActive').querySelector('span').textContent=c.sk[1].n;$('bActive').title=`${c.sk[1].n} (Active, 1 SP): ${c.sk[1].d}`}
  if(u)B.lastP=u;
  const dis=!u||B.busy||!waitRes||B.auto;$('bBasic').disabled=dis;$('bActive').disabled=dis||B.sp<1;
  const uc=ultCand();if(uc){$('bUlt').style.setProperty('--p',Math.floor(uc.en));$('ultImg').style.backgroundImage=`url(${bustSrc(uc.name)})`;$('ultImg').style.backgroundSize='cover';$('ultImg').style.backgroundPosition='50% 20%';$('bUlt').classList.toggle('ready',uc.alive&&uc.en>=100);$('bUlt').disabled=!(uc.alive&&uc.en>=100);$('bUlt').title=`${uc.name}: ${C[uc.name].sk[3].n} — ${C[uc.name].sk[3].d}`;$('bUlt').querySelector('b').textContent=uc.en>=100?'ULT':Math.floor(uc.en)+'%'}
  const q={P:[...(B.queue?.P||[])],E:[...(B.queue?.E||[])]};const seq=[];if(B.cur)seq.push(B.cur);let sd=B.cur?(B.cur.side==='P'?'E':'P'):'P';const st=$('stage'),maxN=st.clientWidth<700?8:Math.max(3,Math.min(8,Math.floor((st.clientHeight*.5-70)/51)+1));while((q.P.length||q.E.length)&&seq.length<maxN){if(!q[sd].length)sd=sd==='P'?'E':'P';seq.push(q[sd].shift());sd=sd==='P'?'E':'P'}
  $('order').innerHTML=seq.map(x=>x.side==='P'?`<div style="background-image:url(${bustSrc(x.name)});background-size:cover;background-position:50% 18%" title="${x.name}"></div>`:`<div class="e" title="${EN[x.name].th}">${EN[x.name].ab}</div>`).join('')
}
setInterval(()=>{if(B&&!FAST&&!$('battle').classList.contains('hide'))render()},250);
window.__nu={ult:u=>requestUlt(u),force:(i,k)=>{if(waitRes&&B.cur){const t=B.P[i];B.cur=t;const r=waitRes;waitRes=null;r({kind:k})}},get B(){return B},start:i=>{if(i!=null)MI=i;startBattle()},setTeam:t=>{team=t},get MI(){return MI},get SAVE(){return SAVE},CH:()=>CH,speed:v=>{SPEED=v},simulate,get C(){return C}};
loadData().then(()=>{
  try{const t=JSON.parse(localStorage.getItem('nu-team'));if(Array.isArray(t)&&t.length===4&&t.every(n=>C[n]))team=t}catch(e){}
  NAMES.forEach(n=>{VIEWS[n]=[];[0,1,2,3].forEach(k=>{const im=new Image();im.onload=()=>{VIEWS[n][k]=viewSrc(n,k)};im.src=viewSrc(n,k)})});
  requestAnimationFrame(frame);bootLogin();
}).catch(e=>{$('grid').textContent='โหลดข้อมูลตัวละครไม่ได้: '+e.message});
