/* NEXT UNIVERSE – lobby, adventure map, login events, character window (level / skills / gear) */
const RI=['N','R','SR','SSR'];
const HM={sel:0,chr:'Kael',tab:'info',slot:null,ev:'l7'};

/* ---------- save fields ---------- */
function ensureSave(){
  SAVE.gear=SAVE.gear||{inv:[],eq:{}};SAVE.gear.inv=SAVE.gear.inv||[];SAVE.gear.eq=SAVE.gear.eq||{};
  SAVE.skl=SAVE.skl||{};SAVE.login=SAVE.login||{count:0,last:'',claimed:{}};SAVE.login.claimed=SAVE.login.claimed||{}}
const _loadSave=loadSave;loadSave=function(){_loadSave();ensureSave()};
function loginTick(){const d=today();if(SAVE.login.last!==d){SAVE.login.last=d;SAVE.login.count++;writeSave();return true}return false}

/* ---------- gear ---------- */
const slotOf=k=>GD.slots.find(s=>s[0]===k);
const gVal=g=>{const st=slotOf(g.slot)[2];return GD.base[st][g.r]*(1+GD.grow*g.lv)};
const gFmt=(st,v)=>st==='cr'||st==='cd'?`+${(v*100).toFixed(1)}%`:`+${Math.round(v).toLocaleString()}`;
const gName=g=>GD.names[g.slot][g.r];
function mkGear(slot,r){return{id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),slot,r,lv:0}}
function addGear(slot,r){const g=mkGear(slot,r);SAVE.gear.inv.push(g);return g}
function gearStats(n){const out={};const eq=(SAVE.gear&&SAVE.gear.eq[n])||{};
  for(const k in eq){const g=SAVE.gear.inv.find(x=>x.id===eq[k]);if(!g)continue;const st=slotOf(g.slot)[2];out[st]=(out[st]||0)+gVal(g)}return out}
const owner=id=>{for(const n in SAVE.gear.eq)for(const k in SAVE.gear.eq[n])if(SAVE.gear.eq[n][k]===id)return n;return null};
function rollGear(boss){if(Math.random()>GD.drop.chance)return null;const w=boss?GD.drop.boss:GD.drop.normal;let r=Math.random(),ri=0;
  for(;ri<3;ri++){if(r<w[ri])break;r-=w[ri]}const slot=GD.slots[Math.floor(Math.random()*6)][0];return addGear(slot,ri)}
/* ---------- skill levels ---------- */
const SKK=['basic','active','passive','ult'];
function skLv(n,kind){return(SAVE.skl&&SAVE.skl[n]&&SAVE.skl[n][kind])||1}

/* ---------- rewards (overrides meta.js) ---------- */
rwTxt=rw=>Object.entries(rw).map(([k,v])=>({ticket:`ตั๋ว ×${v}`,gem:`เพชร ${v}`,gold:`Gold ${Number(v).toLocaleString()}`,book:`บันทึกการต่อสู้ ×${v}`,skill:`บันทึกสกิล ×${v}`,gear:Array.isArray(v)?`อุปกรณ์ ${RI[v[1]]} (${slotOf(v[0])[1]})`:''})[k]).join(' · ');
giveRw=function(rw){for(const [k,v] of Object.entries(rw)){
  if(k==='book')SAVE.mats['บันทึกการต่อสู้']=(SAVE.mats['บันทึกการต่อสู้']||0)+v;
  else if(k==='skill')SAVE.mats['บันทึกสกิล']=(SAVE.mats['บันทึกสกิล']||0)+v;
  else if(k==='gear')addGear(v[0],v[1]);else SAVE[k]=(SAVE[k]||0)+v}};

/* ---------- lobby ---------- */
function openPg(id){document.querySelectorAll('#hub .pg').forEach(p=>p.classList.toggle('hide',p.id!==id))}
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{openPg(null);drawHub()});
const evClaimable=()=>EV.login.reduce((n,t)=>n+t.days.filter((d,i)=>i<SAVE.login.count&&!(SAVE.login.claimed[t.id]||{})[i+1]).length,0);
drawHub=function(){ensureSave();
  const lead=team[0]||SAVE.owned[0]||'Kael';
  $('lobbyArt').src=viewSrc(lead,0);$('lobbyArt').alt=lead;$('pAva').src=bustSrc(lead);
  $('hubWho').textContent=NUAuth.user?NUAuth.name():'ผู้เยี่ยมชม';
  $('pSub').textContent=`ตัวละคร ${SAVE.owned.length}/${NAMES.length} · ผ่าน ${Object.keys(SAVE.cleared).length}/${CH.missions.length} ด่าน`;
  $('wallet').innerHTML=`<span class="pill" style="color:var(--gold)">${SAVE.ticket}<small>ตั๋ว</small></span><span class="pill" style="color:#8fe9ff">${(SAVE.gem||0).toLocaleString()}<small>เพชร</small></span><span class="pill">${SAVE.gold.toLocaleString()}<small>Gold</small></span>`;
  const nx=CH.missions.findIndex((m,i)=>unlocked(i)&&!SAVE.cleared[m.id]);
  $('advNext').textContent=nx>=0?`ด่านต่อไป ${CH.missions[nx].id} ${CH.missions[nx].name}`:'จบบทที่ 1 แล้ว · เล่นซ้ำเพื่อเก็บของ';
  $('gSub').textContent=`มีตั๋ว ${SAVE.ticket} ใบ`;
  const ec=evClaimable();$('eDot').classList.toggle('hide',!ec);
  $('lban').innerHTML=`<b>กิจกรรมล็อกอิน · เข้าเกมสะสม ${SAVE.login.count} วัน</b><span>${ec?`มีรางวัลรอรับ ${ec} รายการ แตะเพื่อรับ`:'รับรางวัลครบแล้ว กลับมาพรุ่งนี้'}</span>`;
  drawQuests();drawGacha();drawMap();drawEvent();if(!$('pgChr').classList.contains('hide'))drawChr()};
$('goAdv').onclick=()=>{audioInit();const nx=CH.missions.findIndex((m,i)=>unlocked(i)&&!SAVE.cleared[m.id]);HM.sel=nx>=0?nx:0;drawMap();openPg('pgStory')};
$('goQuest').onclick=()=>{drawQuests();openPg('pgQuest')};
$('goGacha').onclick=()=>{drawGacha();openPg('pgGacha')};
$('goEvent').onclick=$('lban').onclick=()=>{drawEvent();openPg('pgEvent')};
$('goTeam').onclick=()=>{MI=-1;show('select');drawSelect()};
$('roster').onclick=()=>{HM.chr=team[0]||SAVE.owned[0];drawChr();openPg('pgChr')};
$('rotOk').onclick=()=>document.body.classList.add('portraitOk');

/* ---------- adventure map ---------- */
const NODE=[[10,70],[29,40],[48,66],[67,34],[87,58]];
function drawMap(){const ms=CH.missions;$('chapT').textContent=CH.title;
  const pts=ms.map((m,i)=>NODE[i%NODE.length]);
  const path=pts.map((p,i)=>`${i?'L':'M'}${p[0]*10} ${p[1]*4}`).join(' ');
  $('map').innerHTML=`<svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 300 L60 260 L120 280 L200 220 L260 250 L340 190 L420 240 L500 200 L580 250 L660 180 L740 230 L820 170 L900 220 L1000 180 V400 H0Z" fill="#0f0c24"/><path d="M0 340 L80 320 L160 340 L260 310 L380 335 L480 300 L600 330 L720 305 L840 330 L1000 300 V400 H0Z" fill="#090718"/><path d="${path}" fill="none" stroke="#49e0ff" stroke-width="4" stroke-dasharray="10 12" opacity=".7"/></svg>`+
    ms.map((m,i)=>{const ok=unlocked(i),done=SAVE.cleared[m.id],boss=m.waves.flat().some(n=>EN[n].boss),[x,y]=pts[i];
      return `<button class="node ${boss?'boss':''} ${done?'done':''} ${HM.sel===i?'sel':''}" data-n="${i}" style="left:${x}%;top:${y}%" ${ok?'':'disabled'}>${m.id}<span class="nl">${m.name}</span></button>`}).join('');
  const m=ms[HM.sel],en=[...new Set(m.waves.flat())],done=SAVE.cleared[m.id];
  $('minfo').innerHTML=`<div><h3>${m.id} ${m.name}</h3><p>สอน: ${m.teach} · ${m.waves.length} เวฟ · ศัตรู: ${en.map(n=>`${EN[n].th} (จุดอ่อน: ${WEAK[EN[n].weak][0]})`).join(', ')}</p><p>${done?`ผ่านแล้ว ใน ${done.r} รอบ · เล่นซ้ำได้ Gold, EXP, วัสดุ และอุปกรณ์`:`ผ่านครั้งแรก: Gold ×2 + รางวัลภารกิจหลัก`}</p></div><button class="mis" data-i="${HM.sel}" ${unlocked(HM.sel)?'':'disabled'}>ออกรบ</button>`;
  const M=Object.entries(SAVE.mats).filter(([k])=>!k.startsWith('Fragment:'));$('mats').innerHTML='<h3>วัสดุและไอเทม</h3>'+(M.length?M.map(([k,v])=>`${k} ×${v}`).join(' · '):'ยังไม่มี')}
$('map').addEventListener('click',e=>{const b=e.target.closest('.node');if(!b||b.disabled)return;HM.sel=+b.dataset.n;drawMap()});

/* ---------- login events ---------- */
function drawEvent(){const T=EV.login.find(t=>t.id===HM.ev)||EV.login[0],cl=SAVE.login.claimed[T.id]||{};
  $('pEvent').innerHTML=`<div class="evtabs">${EV.login.map(t=>{const n=t.days.filter((d,i)=>i<SAVE.login.count&&!(SAVE.login.claimed[t.id]||{})[i+1]).length;return `<button data-ev="${t.id}" class="${t.id===T.id?'on':''}">${t.name}${n?'<i class="dot"></i>':''}</button>`}).join('')}</div>
  <p class="note" style="margin:0 0 10px">${T.sub} · เข้าเกมสะสมแล้ว ${SAVE.login.count} วัน (นับวันละครั้ง) · แตะช่องที่เรืองแสงเพื่อรับ</p>
  <div class="days">${T.days.map((d,i)=>{const day=i+1,got=cl[day],ok=!got&&day<=SAVE.login.count,last=day===T.days.length;
    return `<button class="day ${got?'got':''} ${ok?'ok':''} ${last?'big':''}" data-day="${day}" ${ok?'':'disabled'}><b>วันที่ ${day}</b><span class="rw">${rwTxt(d.rw)}</span></button>`}).join('')}</div>`}
$('pEvent').addEventListener('click',e=>{const t=e.target.closest('[data-ev]');if(t){HM.ev=t.dataset.ev;drawEvent();return}
  const b=e.target.closest('.day');if(!b||b.disabled)return;const T=EV.login.find(x=>x.id===HM.ev),day=+b.dataset.day,cl=SAVE.login.claimed[T.id]||(SAVE.login.claimed[T.id]={});
  if(cl[day]||day>SAVE.login.count)return;cl[day]=1;giveRw(T.days[day-1].rw);writeSave();sfx('chest');toast('ได้รับ '+rwTxt(T.days[day-1].rw));drawHub();drawEvent()});

/* ---------- character window ---------- */
function drawChr(){const n=HM.chr,c=C[n],own=SAVE.owned.includes(n);
  const list=[...NAMES].sort((a,b)=>SAVE.owned.includes(b)-SAVE.owned.includes(a)||lvOf(b)-lvOf(a));
  $('chr').innerHTML=`<div class="clist">${list.map(k=>`<button data-c="${k}" class="${k===n?'on':''} ${SAVE.owned.includes(k)?'':'no'}"><img src="${bustSrc(k)}" alt="${k}"><span>${SAVE.owned.includes(k)?'Lv'+lvOf(k):'ยังไม่มี'}</span></button>`).join('')}</div>
  <div class="cart" style="--cc:${c.c}"><img src="${viewSrc(n,0)}" alt="${n}"><div class="nm"><b>${n}</b><span>${c.r} · ${c.cls} · ${c.role}</span></div></div>
  <div class="cpan"><div class="ctabs">${[['info','ข้อมูล'],['lv','เลเวล'],['sk','สกิล'],['gear','อุปกรณ์']].map(([k,t])=>`<button data-t="${k}" class="${HM.tab===k?'on':''}">${t}</button>`).join('')}</div><div class="cbody" id="cbody"></div></div>`;
  const B_=$('cbody');if(!own&&HM.tab!=='info'){B_.innerHTML='<p class="note">ยังไม่มีตัวละครนี้ · หาได้จากการสุ่มตัวละคร</p>';return}
  if(HM.tab==='info'){const u=mkUnit(n,'P',0),g=gearStats(n);
    const S=[['HP',u.maxhp,g.hp],['ATK',u.atk,g.atk],['DEF',u.df,g.def],['SPD',u.spd,g.spd],['อัตราคริ',(u.cr*100).toFixed(1)+'%',g.cr&&(g.cr*100).toFixed(1)+'%'],['ดาเมจคริ',(u.cd*100).toFixed(0)+'%',g.cd&&(g.cd*100).toFixed(1)+'%']];
    B_.innerHTML=`<div class="st6">${S.map(([k,v,gv])=>`<div><small>${k}</small><b>${typeof v==='number'?v.toLocaleString():v}</b>${gv?`<i>อุปกรณ์ +${typeof gv==='number'?Math.round(gv).toLocaleString():gv}</i>`:''}</div>`).join('')}</div>
    <p class="note">อาวุธ: ${c.weapon} · Lv${lvOf(n)}</p><div class="skr" style="border:0"><img src="${iconSrc(n,2)}" alt=""><div><b>Passive: ${c.sk[2].n}</b><p>${c.sk[2].d}</p></div></div>`}
  else if(HM.tab==='lv'){const r=SAVE.lv[n]||{lv:1,exp:0},cap=c.r==='SSR'?70:60,bk=SAVE.mats['บันทึกการต่อสู้']||0,need=expNeed(r.lv);
    B_.innerHTML=`<div style="font:700 34px 'Chakra Petch'">Lv ${r.lv}<small style="font-size:15px;color:var(--mute)"> / ${cap}</small></div><div class="ebar"><i style="width:${Math.min(100,100*r.exp/need)}%"></i></div><p class="note" style="margin:0">EXP ${r.exp}/${need} · ค่าพลังเพิ่ม 2% ทุกเลเวล</p>
    <p style="margin:14px 0 4px">บันทึกการต่อสู้ ×${bk} <span class="note">(+300 EXP ต่อเล่ม)</span></p><div class="act"><button data-use="1" ${bk?'':'disabled'}>ใช้ 1 เล่ม</button><button data-use="5" ${bk>=1?'':'disabled'} class="alt">ใช้ 5 เล่ม</button><button data-use="next" ${bk?'':'disabled'} class="alt">ใช้จนขึ้นเลเวลถัดไป</button></div>
    <p class="note">ได้บันทึกการต่อสู้จากภารกิจประจำวัน กิจกรรมล็อกอิน และการสุ่ม · EXP จากการผ่านด่านได้ทุกตัวในทีม</p>`}
  else if(HM.tab==='sk'){const sb=SAVE.mats['บันทึกสกิล']||0;
    B_.innerHTML=`<p class="note" style="margin:0 0 4px">บันทึกสกิล ×${sb} · Gold ${SAVE.gold.toLocaleString()} · ดาเมจของสกิล +${EV.skill.bonus*100}% ต่อเลเวล</p>`+
    [0,1,3].map(i=>{const kind=SKK[i],lv=skLv(n,kind),max=EV.skill.max,g=EV.skill.gold[lv]||0,bkn=EV.skill.books[lv]||0,can=lv<max&&SAVE.gold>=g&&sb>=bkn;
      return `<div class="skr"><img src="${iconSrc(n,i)}" alt=""><div><span class="lvb">${['Basic','Active','','Ultimate'][i]} · Lv ${lv}/${max}</span><br><b>${c.sk[i].n}</b><p>${c.sk[i].d}</p>
      ${lv<max?`<div class="act"><button data-sk="${kind}" ${can?'':'disabled'}>อัปสกิล · Gold ${g.toLocaleString()} + บันทึก ${bkn}</button></div>`:'<p class="note">เลเวลสูงสุดแล้ว</p>'}</div></div>`}).join('')}
  else{const eq=SAVE.gear.eq[n]||{};
    B_.innerHTML=`<div class="gslots">${GD.slots.map(([k,t,st])=>{const g=SAVE.gear.inv.find(x=>x.id===eq[k]);
      return `<button class="gs ${g?'r'+g.r:''} ${HM.slot===k?'on':''}" data-slot="${k}"><small>${t}</small>${g?`<b class="rt${g.r}">${gName(g)} +${g.lv}</b><small>${GD.stat_th[st]} ${gFmt(st,gVal(g))}</small>`:'<b style="color:var(--mute)">ว่าง</b><small>แตะเพื่อใส่</small>'}</button>`}).join('')}</div><div id="gList"></div>`;
    if(HM.slot)drawGList(n)}}
function drawGList(n){const k=HM.slot,st=slotOf(k)[2],eq=SAVE.gear.eq[n]||{},cur=SAVE.gear.inv.find(x=>x.id===eq[k]);
  const L=SAVE.gear.inv.filter(g=>g.slot===k&&g.id!==eq[k]).sort((a,b)=>b.r-a.r||b.lv-a.lv);
  let h=`<h4 style="margin:14px 0 4px">${slotOf(k)[1]}</h4>`;
  if(cur){const cost=GD.enh_gold[cur.r]*(cur.lv+1);h+=`<div class="gi r${cur.r}"><div><b class="rt${cur.r}">${RI[cur.r]} ${gName(cur)} +${cur.lv}</b><br><small>${GD.stat_th[st]} ${gFmt(st,gVal(cur))} · ใส่อยู่</small></div><div class="act" style="margin:0">${cur.lv<GD.maxlv?`<button data-enh="${cur.id}" ${SAVE.gold>=cost?'':'disabled'}>ตีบวก · ${cost.toLocaleString()} G</button>`:''}<button class="alt" data-off="${k}">ถอด</button></div></div>`}
  h+=L.length?L.map(g=>{const o=owner(g.id);return `<div class="gi r${g.r}"><div><b class="rt${g.r}">${RI[g.r]} ${gName(g)} +${g.lv}</b><br><small>${GD.stat_th[st]} ${gFmt(st,gVal(g))}${o?` · ใส่อยู่กับ ${o}`:''}</small></div><button data-eq="${g.id}">ใส่</button></div>`}).join(''):'<p class="note">ไม่มีอุปกรณ์ช่องนี้ในกระเป๋า · ได้จากการผ่านด่าน (บอสดรอปของดีกว่า) และกิจกรรมล็อกอิน</p>';
  $('gList').innerHTML=h}
$('chr').addEventListener('click',e=>{const n=HM.chr,el=e.target.closest('button');if(!el)return;
  if(el.dataset.c){HM.chr=el.dataset.c;HM.slot=null;drawChr();return}
  if(el.dataset.t){HM.tab=el.dataset.t;drawChr();return}
  if(el.dataset.use){let k=el.dataset.use,bk=SAVE.mats['บันทึกการต่อสู้']||0;const r=SAVE.lv[n]||{lv:1,exp:0};
    let use=k==='next'?Math.min(bk,Math.max(1,Math.ceil((expNeed(r.lv)-r.exp)/300))):Math.min(bk,+k);if(!use)return;
    SAVE.mats['บันทึกการต่อสู้']-=use;if(!SAVE.mats['บันทึกการต่อสู้'])delete SAVE.mats['บันทึกการต่อสู้'];const up=giveExp(n,300*use);writeSave();sfx('chest');toast(up||`+${300*use} EXP`);drawChr();return}
  if(el.dataset.sk){const kind=el.dataset.sk,lv=skLv(n,kind),g=EV.skill.gold[lv],bk=EV.skill.books[lv];
    if(lv>=EV.skill.max||SAVE.gold<g||(SAVE.mats['บันทึกสกิล']||0)<bk)return;
    SAVE.gold-=g;SAVE.mats['บันทึกสกิล']-=bk;if(!SAVE.mats['บันทึกสกิล'])delete SAVE.mats['บันทึกสกิล'];
    (SAVE.skl[n]||(SAVE.skl[n]={}))[kind]=lv+1;writeSave();sfx('chest');toast(`${C[n].sk[SKK.indexOf(kind)].n} Lv${lv+1}`);drawChr();return}
  if(el.dataset.slot){HM.slot=HM.slot===el.dataset.slot?null:el.dataset.slot;drawChr();return}
  if(el.dataset.eq){const id=el.dataset.eq,o=owner(id);if(o)delete SAVE.gear.eq[o][HM.slot];(SAVE.gear.eq[n]||(SAVE.gear.eq[n]={}))[HM.slot]=id;writeSave();sfx('dice');drawChr();return}
  if(el.dataset.off){delete(SAVE.gear.eq[n]||{})[el.dataset.off];writeSave();drawChr();return}
  if(el.dataset.enh){const g=SAVE.gear.inv.find(x=>x.id===el.dataset.enh),cost=GD.enh_gold[g.r]*(g.lv+1);if(SAVE.gold<cost||g.lv>=GD.maxlv)return;
    SAVE.gold-=cost;g.lv++;writeSave();sfx('chest');toast(`${gName(g)} +${g.lv}`);drawChr();return}});

/* ---------- hooks: battle drops, login tick ---------- */
const _showResult=showResult;showResult=function(ok){let g=null;
  if(ok){const boss=CH.missions[MI].waves.flat().some(n=>EN[n].boss);g=rollGear(boss);if(boss&&Math.random()<.6)SAVE.mats['บันทึกสกิล']=(SAVE.mats['บันทึกสกิล']||0)+1}
  _showResult(ok);if(g){writeSave();$('rLoot').innerHTML+=`<div>อุปกรณ์: <b class="rt${g.r}">${RI[g.r]} ${gName(g)}</b> (${slotOf(g.slot)[1]})</div>`}};
const _enterGame=enterGame;enterGame=async function(){await _enterGame();loginTick();drawHub();if(evClaimable()){drawEvent();openPg('pgEvent')}};
