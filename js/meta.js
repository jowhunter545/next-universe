/* NEXT UNIVERSE – quests, currencies and gacha (progress lives in SAVE, written by ui.js writeSave) */
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function dailyRoll(){if(SAVE.daily.day!==today())SAVE.daily={day:today(),prog:{},claimed:{}}}
let toastT=0;
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('hide'),2600)}
function giveExp(n,x){const r=SAVE.lv[n]||(SAVE.lv[n]={lv:1,exp:0});const cap=C[n].r==='SSR'?70:60;r.exp+=x;const l0=r.lv;
  while(r.lv<cap&&r.exp>=expNeed(r.lv)){r.exp-=expNeed(r.lv);r.lv++}
  SAVE.stats.maxlv=Math.max(SAVE.stats.maxlv||1,r.lv);return r.lv>l0?`${n} Lv${l0}→${r.lv}`:''}
function recordStats(win){if(!B||B.recorded)return;B.recorded=1;dailyRoll();
  const add={...B.stat};if(win)add.win=1;
  for(const k in add){SAVE.stats[k]=(SAVE.stats[k]||0)+add[k];SAVE.daily.prog[k]=(SAVE.daily.prog[k]||0)+add[k]}
  writeSave();drawQuestDot()}

/* ---------- quests ---------- */
function qProg(q,type){
  if(type==='main')return SAVE.cleared[q.clear]?1:0;
  if(type==='daily'){if(q.k==='all')return QD.daily.filter(d=>d.k!=='all'&&SAVE.daily.claimed[d.id]).length;return SAVE.daily.prog[q.k]||0}
  if(q.k==='own')return SAVE.owned.length;if(q.k==='maxlv')return Math.max(1,...Object.values(SAVE.lv).map(r=>r.lv));
  return SAVE.stats[q.k]||0}
const qNeed=(q,type)=>type==='main'?1:q.n;
const qClaimed=(q,type)=>type==='daily'?!!SAVE.daily.claimed[q.id]:!!SAVE.claimed[q.id];
function claimable(){dailyRoll();let n=0;for(const [type,L] of [['main',QD.main],['daily',QD.daily],['achieve',QD.achieve]])for(const q of L)if(!qClaimed(q,type)&&qProg(q,type)>=qNeed(q,type))n++;return n}
function drawQuestDot(){const d=$('qDot');if(d)d.classList.toggle('hide',!claimable())}
const rwTxt=rw=>Object.entries(rw).map(([k,v])=>({ticket:`ตั๋ว ×${v}`,gem:`เพชร ${v}`,gold:`Gold ${v.toLocaleString()}`,book:`บันทึก ×${v}`})[k]).join(' · ');
function giveRw(rw){for(const [k,v] of Object.entries(rw)){if(k==='book')SAVE.mats['บันทึกการต่อสู้']=(SAVE.mats['บันทึกการต่อสู้']||0)+v;else SAVE[k]=(SAVE[k]||0)+v}}
function drawQuests(){dailyRoll();
  const sec=(title,sub,type,L)=>`<div class="qsec"><h3>${title}<small>${sub}</small></h3>${L.map(q=>{const p=qProg(q,type),n=qNeed(q,type),c=qClaimed(q,type),ok=p>=n;
    return `<div class="q ${c?'done':''}"><div><div>${q.t}</div>${type==='main'?'':`<div class="bar"><i style="width:${Math.min(100,100*p/n)}%"></i></div><small class="note">${Math.min(p,n)}/${n}</small>`}</div><span class="rw">${rwTxt(q.rw)}</span><button data-q="${q.id}" data-t="${type}" ${ok&&!c?'':'disabled'}>${c?'รับแล้ว':ok?'รับรางวัล':'ยังไม่ครบ'}</button></div>`}).join('')}</div>`;
  $('pQuest').innerHTML=sec('ภารกิจหลัก','ตามเนื้อเรื่อง ให้ตั๋วกาชา','main',QD.main)+sec('ภารกิจประจำวัน','รีเซ็ตทุกวัน','daily',QD.daily)+sec('ความสำเร็จ','ทำได้ครั้งเดียว','achieve',QD.achieve);
  drawQuestDot()}
$('pQuest').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||b.disabled)return;const type=b.dataset.t,q=(type==='main'?QD.main:type==='daily'?QD.daily:QD.achieve).find(x=>x.id===b.dataset.q);
  if(!q||qClaimed(q,type)||qProg(q,type)<qNeed(q,type))return;giveRw(q.rw);if(type==='daily')SAVE.daily.claimed[q.id]=1;else SAVE.claimed[q.id]=1;writeSave();sfx('chest');toast('ได้รับ '+rwTxt(q.rw));drawHub()});

/* ---------- gacha ---------- */
const POOL=()=>NAMES.filter(n=>n!=='Kael');
function drawGacha(){const G=QD.gacha,feat=['Nyx','Elys','Dargan'];
  $('pGacha').innerHTML=`<div class="ban"><div class="imgs">${feat.map(n=>`<img src="${viewSrc(n,0)}" alt="${n}">`).join('')}</div>
  <h2>วาร์ปมาตรฐาน · <span style="color:var(--gold)">Universe Gate</span></h2>
  <p>สุ่มได้ตัวละครทั้ง 14 ตัว (ยกเว้น Kael ที่เป็นตัวเอก) · ทุก 10 ครั้งได้ SR ขึ้นไปแน่นอน · ไม่เกิน ${G.hard} ครั้งได้ SSR แน่นอน</p>
  <p>ได้ตัวซ้ำจะเปลี่ยนเป็น Fragment ${G.dup_frag} ชิ้น เก็บไว้ใช้วิวัฒนาการภายหลัง ไม่ต้องสุ่มซ้ำเพื่ออัประดับ</p>
  <div class="acts"><button id="g1" ${SAVE.ticket>=1?'':'disabled'}>สุ่ม 1 ครั้ง · ตั๋ว 1</button><button id="g10" ${SAVE.ticket>=10?'':'disabled'}>สุ่ม 10 ครั้ง · ตั๋ว 10</button><button class="alt" id="gBuy" ${(SAVE.gem||0)>=G.cost_gem?'':'disabled'}>แลกตั๋ว 1 ใบ · เพชร ${G.cost_gem}</button></div>
  <div class="rates">อัตรา: SSR ${(G.ssr*100).toFixed(0)}% (เพิ่มขึ้นหลังครั้งที่ ${G.soft}) · SR ${(G.sr*100).toFixed(0)}% · ที่เหลือเป็น Gold หรือบันทึกการต่อสู้ · นับถึง SSR: ${SAVE.pity.ssr}/${G.hard} · มีตั๋ว ${SAVE.ticket} ใบ</div></div>`}
function pullOne(){const G=QD.gacha,P=SAVE.pity;P.ssr++;P.sr++;
  let ssr=G.ssr+(P.ssr>G.soft?(P.ssr-G.soft)*G.soft_add:0);const r=Math.random();let tier;
  if(P.ssr>=G.hard||r<ssr)tier='SSR';else if(P.sr>=G.sr_every||r<ssr+G.sr)tier='SR';else tier='item';
  if(tier==='SSR'){P.ssr=0;P.sr=0}else if(tier==='SR')P.sr=0;
  SAVE.stats.pull=(SAVE.stats.pull||0)+1;
  if(tier==='item'){const it=G.items[Math.random()<G.items[0][1]?0:1];if(it[0]==='Gold'){SAVE.gold+=it[2];return{it:`Gold ${it[2].toLocaleString()}`}}SAVE.mats[it[0]]=(SAVE.mats[it[0]]||0)+it[2];return{it:`${it[0]} ×${it[2]}`}}
  const L=POOL().filter(n=>C[n].r===tier);const n=L[Math.floor(Math.random()*L.length)];
  if(SAVE.owned.includes(n)){const k='Fragment:'+n;SAVE.mats[k]=(SAVE.mats[k]||0)+G.dup_frag;return{n,r:tier,dup:1}}
  SAVE.owned.push(n);return{n,r:tier,nw:1}}
let pullT=[];
function doPull(k){if(SAVE.ticket<k)return;SAVE.ticket-=k;const res=[];for(let i=0;i<k;i++)res.push(pullOne());writeSave();
  $('pCards').className='cards'+(k===1?' one':'');
  $('pCards').innerHTML=res.map(x=>x.it?`<div class="gc it"><span>${x.it}</span></div>`:`<div class="gc ${x.r}"><img src="${bustSrc(x.n)}" alt="${x.n}"><span class="tg" style="color:${x.r==='SSR'?'var(--gold)':'var(--sr)'}">${x.r}${x.nw?' · ใหม่!':''}</span><div class="lb">${x.n}<small>${x.dup?`ตัวซ้ำ → Fragment ×${QD.gacha.dup_frag}`:C[x.n].cls}</small></div></div>`).join('');
  $('pull').classList.remove('hide');pullT.forEach(clearTimeout);pullT=[];
  const cards=[...$('pCards').children],best=res.some(x=>x.r==='SSR')?'SSR':res.some(x=>x.r==='SR')?'SR':'';
  if(best==='SSR'){flashPull('#ffcc4d')}
  cards.forEach((c,i)=>pullT.push(setTimeout(()=>{c.classList.add('in');const x=res[i];sfx(x.r==='SSR'?'ult':x.r==='SR'?'chest':'dice')},(best==='SSR'?500:200)+i*220)));
  drawHub()}
function flashPull(col){const p=$('pull');p.style.boxShadow=`inset 0 0 160px ${col}`;setTimeout(()=>p.style.boxShadow='',900)}
$('pGacha').addEventListener('click',e=>{audioInit();const id=e.target.id;if(id==='g1')doPull(1);else if(id==='g10')doPull(10);else if(id==='gBuy'&&SAVE.gem>=QD.gacha.cost_gem){SAVE.gem-=QD.gacha.cost_gem;SAVE.ticket++;writeSave();drawHub()}});
$('pSkip').onclick=()=>{pullT.forEach(clearTimeout);[...$('pCards').children].forEach(c=>c.classList.add('in'))};
$('pOk').onclick=()=>{pullT.forEach(clearTimeout);$('pull').classList.add('hide');drawHub()};

/* ---------- hub tabs ---------- */
$('hnav').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;document.querySelectorAll('#hnav [data-p]').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.pnl').forEach(p=>p.classList.toggle('hide',p.id!==b.dataset.p))});
