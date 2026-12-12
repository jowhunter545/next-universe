/* NEXT UNIVERSE – items, account level, stars, stamina, and the new character / bag screens */

/* ================= item catalogue ================= */
const ITEM_IDX={cons0:0,cons1:1,cons2:2,cons3:3,cons4:4,upg0:5,upg1:6,upg2:7,upg3:8,upg4:9,craft0:10,craft1:11,craft2:12,craft3:13,craft4:14,craft5:15,chr0:16,chr1:17,chr2:18,chr3:19,chr4:20,wpn0:21,wpn1:22,wpn2:23,wpn3:24,wpn4:25,job0:26,job1:27,job2:28,job3:29,skill0:30,skill1:31,skill2:32,chest0:33,chest1:34,chest2:35,chest3:36,chest4:37,cur0:38,cur1:39,cur2:40,cur3:41,tkt0:42,tkt1:43,tkt2:44,key0:45,key1:46,key2:47,key3:48,oth0:49,oth1:50,oth2:51,oth3:52,oth4:53};
const CATS=[['all','ทั้งหมด'],['cons','ใช้งาน'],['mat','วัตถุดิบ'],['chr','ตัวละคร'],['wpn','อาวุธ'],['skill','สกิล/อาชีพ'],['key','ดันเจี้ยน'],['oth','อื่น ๆ']];
const ITEMS={
  cons0:['ยาฟื้น HP','cons','N','ฟื้น HP 30% ให้ฮีโร่ 1 ตัวระหว่างต่อสู้'],
  cons1:['ยาฟื้น Energy','cons','R','เพิ่ม Energy 30 ให้ฮีโร่ 1 ตัวระหว่างต่อสู้'],
  cons2:['ยาฟื้นสภาพ','cons','R','ล้างสถานะผิดปกติ 1 อย่าง'],
  cons3:['ชุดปฐมพยาบาล','cons','SR','ฟื้น HP 20% ให้ทั้งทีม'],
  cons4:['อาหารบัฟ','cons','SR','ATK +10% ทั้งทีม 3 เทิร์น'],
  upg0:['เศษคริสตัล','mat','N','วัตถุดิบอัปเกรดขั้นพื้นฐาน'],
  upg1:['คริสตัลสกัด','mat','R','วัตถุดิบอัปเกรด เกรด R'],
  upg2:['คริสตัลบริสุทธิ์','mat','SR','วัตถุดิบอัปเกรด เกรด SR'],
  upg3:['คริสตัลชั้นสูง','mat','SSR','วัตถุดิบอัปเกรด เกรด SSR'],
  upg4:['คริสตัลจิตภพ','mat','UR','วัตถุดิบอัปเกรดหายากที่สุด'],
  craft0:['โลหะเกรดต่ำ','mat','N','วัสดุคราฟต์อุปกรณ์'],
  craft1:['โลหะเกรดสูง','mat','R','วัสดุคราฟต์อุปกรณ์ชั้นดี'],
  craft2:['ชิปควบคุม','mat','R','วัสดุคราฟต์อุปกรณ์อิเล็กทรอนิกส์'],
  craft3:['เส้นใยนาโน','mat','SR','วัสดุคราฟต์เกราะ'],
  craft4:['แกนพลังงาน','mat','SR','วัสดุคราฟต์อาวุธพลังงาน'],
  craft5:['กลไกชั้นสูง','mat','SSR','วัสดุคราฟต์ชิ้นส่วนกลไกขั้นสูง'],
  chr0:['ชิป EXP','chr','R','ให้ EXP ตัวละคร 300 ต่อชิ้น · ใช้ในหน้าตัวละคร แท็บเลเวล'],
  chr1:['แกนปลดขีดจำกัด','chr','SR','ใช้ปลดขีดจำกัดเลเวลตัวละคร (เพิ่มเลเวลสูงสุด +10)'],
  chr2:['ชิ้นส่วนตัวละคร','chr','SR','ได้จากการสุ่มได้ตัวซ้ำ ใช้เพิ่มดาวตัวละคร (เก็บแยกตามตัวละคร)'],
  chr3:['แกนความทรงจำ','chr','SSR','ใช้อัปสกิลเลเวล 6 ขึ้นไป'],
  chr4:['ข้อมูลประสบการณ์','chr','R','เพิ่มความสนิทกับตัวละคร 100 ต่อชิ้น'],
  wpn0:['หินเสริมพลัง','wpn','R','ใช้ตีบวกอุปกรณ์'],
  wpn1:['หินตีบวก','wpn','SR','ตีบวกอุปกรณ์ขั้นสูง'],
  wpn2:['หินเสริมค่า (Option)','wpn','SR','สุ่มค่าเสริมของอุปกรณ์'],
  wpn3:['ตัวล็อกค่า','wpn','SSR','ล็อกค่าเสริมไม่ให้เปลี่ยนตอนสุ่มใหม่'],
  wpn4:['ตัวรีเซ็ตค่า','wpn','SR','รีเซ็ตค่าเสริมของอุปกรณ์'],
  job0:['ตราเปลี่ยนอาชีพ','skill','SSR','เปลี่ยนสายอาชีพ (Free Job)'],
  job1:['จดจำทักษะ','skill','SR','ปลดล็อกสกิลอาชีพ'],
  job2:['แกนศักยภาพ','skill','SSR','เพิ่มระดับอาชีพ'],
  job3:['คู่มืออาชีพ','skill','SR','ปลดล็อกอาชีพใหม่'],
  skill0:['ชิ้นส่วนสกิล','skill','R','ใช้อัปเกรดสกิลตัวละคร'],
  skill1:['โมดูลสกิลขั้นสูง','skill','SR','ปลดล็อกเลเวลสกิลขั้นสูง'],
  skill2:['แกนปลุกพลัง','skill','SSR','เสริมเอฟเฟกต์สกิล'],
  chest0:['กล่องรางวัล N','oth','N','เปิดได้วัตถุดิบพื้นฐาน'],
  chest1:['กล่องรางวัล R','oth','R','เปิดได้วัตถุดิบและชิป EXP'],
  chest2:['กล่องรางวัล SR','oth','SR','เปิดได้วัตถุดิบหายากและชิ้นส่วนสกิล'],
  chest3:['กล่องรางวัล SSR','oth','SSR','เปิดได้แกนปลดขีดจำกัดและคริสตัล'],
  chest4:['กล่องรางวัล UR','oth','UR','เปิดได้ของหายากที่สุด รวมตั๋วอัญเชิญ'],
  cur0:['เครดิต','cur','N','สกุลเงินใช้ทั่วไป'],
  cur1:['คริสตัล','cur','SR','สกุลเงินพรีเมียม ใช้แลกตั๋วอัญเชิญ'],
  cur2:['แต้มกิจกรรม','cur','R','ใช้แลกของในกิจกรรม'],
  cur3:['เหรียญกิลด์','cur','R','ใช้ในร้านกิลด์'],
  tkt0:['ตั๋วอัญเชิญตัวละคร','cur','SR','ใช้สุ่มตัวละครที่ตู้กาชา'],
  tkt1:['ตั๋วอัญเชิญอาวุธ','key','SR','ใช้สุ่มอาวุธ (ตู้อาวุธเปิดเร็ว ๆ นี้)'],
  tkt2:['ตั๋วพิเศษ','key','SSR','ตั๋วจำกัดเวลา'],
  key0:['กุญแจดันเจี้ยน','key','R','เข้าดันเจี้ยนทั่วไป'],
  key1:['กุญแจดันเจี้ยนขั้นสูง','key','SR','เข้าดันเจี้ยนขั้นสูง'],
  key2:['กุญแจดันเจี้ยนพิเศษ','key','SSR','เข้าดันเจี้ยนพิเศษ / รายสัปดาห์'],
  key3:['เรซิน','key','SR','ฟื้นพลังงาน ⚡ 60 แต้ม'],
  oth0:['กล่องสุ่มไอเท็ม','oth','R','สุ่มไอเท็มใช้งานและวัตถุดิบ'],
  oth1:['กล่องของขวัญ','oth','SR','ของขวัญ สุ่มของดี'],
  oth2:['ประกาศ','oth','R','ส่งประกาศในกิลด์ (เมื่อกิลด์เปิด)'],
  oth3:['บัตรเปลี่ยนชื่อ','oth','SR','เปลี่ยนชื่อผู้เล่น'],
  oth4:['คูปองสกิน','oth','SSR','แลกชุดแฟชั่น (เร็ว ๆ นี้)'],
};
const RCOL={N:'#b9b9c9',R:'#49b8ff',SR:'#b77bff',SSR:'#ffc94d',UR:'#ff5fd0'};
function itIcon(id,cls=''){const i=ITEM_IDX[id]??0;return `<i class="itic ${cls}" style="--c:${i%10};--r:${Math.floor(i/10)}" aria-hidden="true"></i>`}
const invN=id=>{if(id==='cur0')return SAVE.gold||0;if(id==='cur1')return SAVE.gem||0;if(id==='tkt0')return SAVE.ticket||0;return(SAVE.inv&&SAVE.inv[id])||0};
function invAdd(id,n){if(id==='cur0'){SAVE.gold=(SAVE.gold||0)+n;return}if(id==='cur1'){SAVE.gem=(SAVE.gem||0)+n;return}if(id==='tkt0'){SAVE.ticket=(SAVE.ticket||0)+n;return}
  SAVE.inv[id]=Math.max(0,(SAVE.inv[id]||0)+n);if(!SAVE.inv[id])delete SAVE.inv[id]}
const itTxt=(id,n)=>`${ITEMS[id][0]} ×${n.toLocaleString()}`;

/* ================= save fields: inventory, account level, stars, stamina ================= */
const accNeed=lv=>200+120*lv;
const STAM_MAX=240,STAM_MIN=6;/* one point every 6 minutes */
const _ensure0=ensureSave;
ensureSave=function(){_ensure0();
  SAVE.inv=SAVE.inv||{};SAVE.star=SAVE.star||{};SAVE.dupe=SAVE.dupe||{};SAVE.brk=SAVE.brk||{};SAVE.aff=SAVE.aff||{};
  if(!SAVE.acc){/* older saves: account EXP from the stages already cleared */let ex=0;Object.keys(SAVE.cleared||{}).forEach((k,i)=>ex+=300+60*i);SAVE.acc={lv:1,exp:0};giveAcc(ex,true)}
  if(!SAVE.stam)SAVE.stam={v:STAM_MAX,t:Date.now()};
  if(!SAVE.v3){SAVE.v3=1;/* move old materials into the new items, then the starter pack */
    const m=SAVE.mats||{};const mv=(k,id)=>{if(m[k]){invAdd(id,m[k]);delete m[k]}};mv('บันทึกการต่อสู้','chr0');mv('บันทึกสกิล','skill0');
    for(const k of Object.keys(m))if(k.startsWith('Fragment:')){const n=k.slice(9);SAVE.dupe[n]=(SAVE.dupe[n]||0)+Math.max(1,Math.round(m[k]/(QD&&QD.gacha&&QD.gacha.dup_frag||10)));delete m[k]}
    for(const n in SAVE.lv){const l=SAVE.lv[n].lv||1;if(l>20)SAVE.brk[n]=Math.ceil((l-20)/10)}
    for(const [id,k] of [['chr0',20],['skill0',10],['chr1',3],['chr4',5],['cons0',5],['cons1',3],['upg0',10],['craft0',8],['chest1',1],['key3',2],['oth1',1]])invAdd(id,k)}};
function giveAcc(x,quiet){const a=SAVE.acc;a.exp+=x;let up=0;while(a.lv<60&&a.exp>=accNeed(a.lv)){a.exp-=accNeed(a.lv);a.lv++;up++}if(up&&!quiet)setTimeout(()=>toast(`เลเวลบัญชีเพิ่มเป็น Lv ${a.lv}`),400);return up}
function stamNow(){if(!SAVE.stam)SAVE.stam={v:STAM_MAX,t:Date.now()};const s=SAVE.stam;if(s.v>=STAM_MAX){s.t=Date.now();return s.v}const k=Math.floor((Date.now()-s.t)/(STAM_MIN*60000));if(k>0){s.v=Math.min(STAM_MAX,s.v+k);s.t+=k*STAM_MIN*60000}return s.v}

/* ---------- level caps: limit break raises the cap by 10 ---------- */
const lvMax=n=>C[n].r==='SSR'?70:60;
const lvCap=n=>Math.min(lvMax(n),20+10*(SAVE.brk[n]||0));
giveExp=function(n,x){const r=SAVE.lv[n]||(SAVE.lv[n]={lv:1,exp:0});const cap=lvCap(n);const l0=r.lv;r.exp+=x;
  while(r.lv<cap&&r.exp>=expNeed(r.lv)){r.exp-=expNeed(r.lv);r.lv++}if(r.lv>=cap)r.exp=Math.min(r.exp,expNeed(r.lv)-1);return r.lv>l0?`${n} Lv${r.lv}`:null};

/* ---------- stars (from duplicates) and affinity make heroes stronger in battle ---------- */
const starOf=n=>SAVE.star&&SAVE.star[n]||1;
const affOf=n=>(SAVE.aff&&SAVE.aff[n])||{lv:1,exp:0};
const _mkUnit0=mkUnit;
mkUnit=function(n,side,i){const u=_mkUnit0(n,side,i);if(side==='P'&&SAVE&&SAVE.star){const k=1+.08*(starOf(n)-1),ka=1+.01*(affOf(n).lv-1);
  u.hp=u.maxhp=Math.round(u.maxhp*k*ka);u.atk=Math.round(u.atk*k);u.df=Math.round(u.df*k)}return u};

/* ---------- gacha: a duplicate hero becomes a star piece for that hero ---------- */
const _pullOne0=pullOne;
pullOne=function(){const r=_pullOne0();if(r&&r.dup&&r.n){/* the old code turned it into Fragment mats; move them to this hero's star pieces */
  const k='Fragment:'+r.n;if(SAVE.mats[k]){delete SAVE.mats[k]}SAVE.dupe[r.n]=(SAVE.dupe[r.n]||0)+1}return r};

/* ---------- stamina for stages; drops and account EXP when a stage is won ---------- */
const STAGE_COST=10;
const _startBattle0=startBattle;
startBattle=async function(){ensureSave();if(stamNow()<STAGE_COST){toast(`พลังงานไม่พอ (ต้องใช้ ⚡${STAGE_COST}) ใช้เรซินในกระเป๋าเพื่อฟื้นพลังงาน`);show('hub');drawHub();return}
  SAVE.stam.v-=STAGE_COST;writeSave();return _startBattle0.apply(this,arguments)};
function rollDrops(mi,boss){const D={};const add=(id,n)=>{if(n>0)D[id]=(D[id]||0)+n};const r=Math.random;
  add('chr0',1+Math.floor(r()*3));add('upg0',2+Math.floor(r()*4));add(r()<.5?'craft0':'craft1',1+Math.floor(r()*3));
  if(r()<.45)add('skill0',1);if(r()<.25)add('chr4',1);if(r()<.2)add('chest0',1);if(r()<.12)add('upg1',1);if(r()<.08)add('key3',1);
  if(boss){add('chr1',1);add('chest2',1);add('skill0',2);if(r()<.4)add('upg2',1)}if(mi>=2&&r()<.3)add('craft2',1);return D}
const _showResult0=showResult;
showResult=function(ok){_showResult0(ok);if(!ok)return;ensureSave();
  const m=CH.missions[MI],boss=m.waves.flat().some(n=>EN[n].boss),D=rollDrops(MI,boss);for(const id in D)invAdd(id,D[id]);
  const ax=120+40*MI+(boss?120:0),up=giveAcc(ax);writeSave();
  $('rLoot').innerHTML+=`<div class="rDrops">${Object.entries(D).map(([id,n])=>`<span title="${ITEMS[id][0]}">${itIcon(id)}<b>×${n}</b></span>`).join('')}</div><div>EXP บัญชี +${ax}${up?` · เลเวลบัญชี Lv ${SAVE.acc.lv}!`:''}</div>`};

/* ================= bag ================= */
const BAG={cat:'all',sel:null};
function bagList(){const L=Object.keys(ITEMS).filter(id=>invN(id)>0&&ITEMS[id][1]!=='cur'||['cur2','cur3'].includes(id)&&invN(id)>0);
  for(const id of ['tkt0'])if(invN(id)>0&&!L.includes(id))L.unshift(id);
  return L.filter(id=>{const c=ITEMS[id][1];return BAG.cat==='all'||(BAG.cat==='oth'?['oth','cur'].includes(c):c===BAG.cat)})}
function openBag(){ensureSave();BAG.sel=null;drawBag();openPg('pgBag')}
function drawBag(){const L=bagList();if(BAG.sel&&!L.includes(BAG.sel))BAG.sel=L[0]||null;if(!BAG.sel)BAG.sel=L[0]||null;
  const mats=Object.entries(SAVE.mats||{});
  $('bagBody').innerHTML=`<nav class="bTabs">${CATS.map(([k,t])=>`<button data-cat="${k}" class="${BAG.cat===k?'on':''}">${t}</button>`).join('')}</nav>
  <div class="bMain"><div class="bGrid">${L.map(id=>`<button class="bIt r${ITEMS[id][2]} ${BAG.sel===id?'on':''}" data-it="${id}" style="--rc:${RCOL[ITEMS[id][2]]}">${itIcon(id)}<b>${invN(id).toLocaleString()}</b></button>`).join('')||'<p class="note">ยังไม่มีไอเท็มในหมวดนี้</p>'}
    ${BAG.cat==='all'||BAG.cat==='mat'?mats.map(([k,v])=>`<div class="bIt rN legacy" title="วัสดุจากศัตรู">${itIcon('craft0')}<small>${k}</small><b>${v}</b></div>`).join(''):''}</div>
  <aside class="bDet">${BAG.sel?bagDetail(BAG.sel):''}</aside></div>`}
function bagDetail(id){const [n,c,r,d]=ITEMS[id];const act=itemAction(id);
  return `<div class="bDIc" style="--rc:${RCOL[r]}">${itIcon(id,'big')}</div><h3>${n}</h3><span class="rb" style="background:${RCOL[r]}">${r}</span><p>${d}</p><p class="note">มีอยู่ ${invN(id).toLocaleString()} ชิ้น</p>${act?`<button class="bUse" data-use="${id}">${act}</button>`:''}`}
function itemAction(id){if(id.startsWith('chest')||id==='oth0'||id==='oth1')return'เปิด';if(id==='key3')return'ใช้ฟื้นพลังงาน';if(id==='tkt0')return'ไปตู้สุ่ม';if(id==='chr0'||id==='chr4')return'ไปหน้าตัวละคร';return''}
const CHEST={chest0:[['upg0',3,6],['craft0',2,4],['cons0',1,2]],chest1:[['chr0',2,4],['upg1',1,2],['craft1',1,3],['cons1',1,2]],chest2:[['skill0',2,4],['upg2',1,2],['craft3',1,2],['chr4',1,2]],
  chest3:[['chr1',1,2],['upg3',1,1],['skill1',1,1],['chr3',1,1]],chest4:[['tkt0',1,2],['upg4',1,1],['chr3',1,2],['skill2',1,1]],oth0:[['cons0',1,3],['cons1',1,2],['upg0',2,5],['craft2',1,2]],oth1:[['cur1',100,300],['chr0',3,5],['chr4',1,3]]};
function useItem(id){if(invN(id)<=0)return;
  if(CHEST[id]){invAdd(id,-1);const got=[];for(const [it,a,b] of CHEST[id]){const k=a+Math.floor(Math.random()*(b-a+1));invAdd(it,k);got.push(itTxt(it,k))}writeSave();try{sfx('chest')}catch(e){}toast('ได้รับ '+got.join(' · '));drawBag();drawHub();return}
  if(id==='key3'){if(stamNow()>=STAM_MAX){toast('พลังงานเต็มแล้ว');return}invAdd(id,-1);SAVE.stam.v=Math.min(STAM_MAX+60,SAVE.stam.v+60);writeSave();toast('ฟื้นพลังงาน ⚡60');drawBag();drawHub();return}
  if(id==='tkt0'){openPg(null);$('goGacha').click();return}
  if(id==='chr0'||id==='chr4'){openHeroPg(team[0]||'Kael',id==='chr0'?'lv':'info');return}}

/* ================= character screen ================= */
const HV={n:'Kael',tab:'info',mode:'2d',slot:null};
const TABS=[['info','ข้อมูล','◈'],['lv','เลเวล','⇮'],['sk','สกิล','✦'],['gear','อุปกรณ์','⚙']];
function heroStats(n){const u=mkUnit(n,'P',0);return u}
function openHeroPg(n,tab){ensureSave();HV.n=n||HV.n;HV.tab=tab||'info';HV.slot=null;HV.mode='2d';drawHeroPg();openPg('pgHero')}
window.openHeroPg=openHeroPg;window.openBag=openBag;
const owned=n=>SAVE.owned.includes(n);
function heroCur(){return `<span class="hc">⚡ ${stamNow()}/${STAM_MAX}</span><span class="hc">${itIcon('cur1','sm')} ${(SAVE.gem||0).toLocaleString()}</span><span class="hc">${itIcon('cur0','sm')} ${(SAVE.gold||0).toLocaleString()}</span>`}
function drawHeroPg(){const n=HV.n,c=C[n],own=owned(n),r=SAVE.lv[n]||{lv:1,exp:0},st=starOf(n),af=affOf(n);
  const order=[...NAMES].sort((a,b)=>(owned(b)-owned(a))||((SAVE.lv[b]?.lv||0)-(SAVE.lv[a]?.lv||0)));
  $('heroBody').innerHTML=`
  <header class="hHead"><button class="hBack" data-hback>◀ กลับ</button><b class="hT">ตัวละคร <small>CHARACTER</small></b><div class="hCur">${heroCur()}</div></header>
  <div class="hWrap">
    <nav class="hList" aria-label="รายชื่อตัวละคร">${order.map(k=>`<button data-h="${k}" class="${k===n?'on':''} ${owned(k)?'':'lock'}" style="--hc:${C[k].c}"><img src="${bustSrc(k)}" alt="${k}" loading="lazy"><span>${owned(k)?'Lv.'+(SAVE.lv[k]?.lv||1):'ยังไม่มี'}</span></button>`).join('')}</nav>
    <div class="hArt ${own?'':'lock'}" style="--hc:${c.c}"><img class="hBig" src="${viewSrc(n,0)}" alt="${n}"><canvas id="hero3d" class="hide"></canvas>
      <div class="hMode"><button data-mode="2d" class="${HV.mode==='2d'?'on':''}">2D</button><button data-mode="3d" class="${HV.mode==='3d'?'on':''}">3D</button></div>
      ${own?'':'<div class="hLock">ยังไม่มีตัวละครนี้ · สุ่มได้จากตู้อัญเชิญ</div>'}</div>
    <section class="hInfo">
      <div class="hName"><div><h2>${n}<span class="rb r${c.r}">${c.r}</span></h2><p>${c.cls} · ${c.role}</p><div class="hStars" aria-label="${st} ดาว">${[1,2,3,4,5,6].map(i=>`<i class="${i<=st?'on':''}">★</i>`).join('')}</div></div>
        <div class="hAff"><span>♥ ความสนิท <b>Lv.${af.lv}</b></span><div class="bar"><i style="width:${Math.min(100,100*af.exp/600)}%"></i></div><small>${af.exp} / 600</small><button data-gift ${own&&invN('chr4')?'':'disabled'} title="ใช้ข้อมูลประสบการณ์">${itIcon('chr4','sm')}</button></div></div>
      <nav class="hTabs">${TABS.map(([k,t,i])=>`<button data-tab="${k}" class="${HV.tab===k?'on':''}"><span>${i}</span>${t}</button>`).join('')}</nav>
      <div class="hTab">${own?heroTab(n):'<p class="note">สุ่มได้ตัวนี้แล้วจะดูเลเวล สกิล และใส่อุปกรณ์ได้</p>'+heroTabInfo(n,true)}</div>
    </section>
  </div>`;
  if(HV.mode==='3d')show3d()}
function heroTab(n){if(HV.tab==='lv')return heroTabLv(n);if(HV.tab==='sk')return heroTabSk(n);if(HV.tab==='gear')return heroTabGear(n);return heroTabInfo(n)}
function heroTabInfo(n,locked){const c=C[n],u=heroStats(n),g=Object.keys((SAVE.gear.eq||{})[n]||{}).length,st=starOf(n),dp=SAVE.dupe[n]||0,brk=SAVE.brk[n]||0;
  const S_=[['♥','HP',u.maxhp.toLocaleString()],['⚔','ATK',u.atk.toLocaleString()],['⛨','DEF',u.df.toLocaleString()],['»','SPD',u.spd],['⌖','อัตราคริ',(u.cr*100).toFixed(1)+'%'],['✸','ดาเมจคริ',Math.round(u.cd*100)+'%']];
  return `<div class="hBox"><h4>ค่าสถานะพื้นฐาน</h4><div class="hStat">${S_.map(([i,k,v])=>`<div><span>${i} ${k}</span><b>${v}</b></div>`).join('')}</div></div>
  <div class="hRow"><div class="hBox hCard"><h4>อาวุธ</h4><div><span class="hIco">⚔</span><b>${c.weapon}</b><small>อุปกรณ์ที่ใส่ ${g}/6</small></div></div><div class="hBox hCard"><h4>บทบาท</h4><div><span class="hIco">✦</span><b>${c.role}</b><small>${c.cls}</small></div></div></div>
  <div class="hBox hPas"><img src="${iconSrc(n,2)}" alt=""><div><b>Passive : ${c.sk[2].n}</b><p>${c.sk[2].d}</p></div></div>
  ${locked?'':`<div class="hBtns"><button data-star ${dp>0&&st<6?'':''}><span>⇈</span>พัฒนา<small>${st<6?`ชิ้นส่วน ${dp}/1`:'ดาวเต็ม'}</small>${dp>0&&st<6?'<i class="dot">!</i>':''}</button>
    <button data-brk><span>✧</span>ปลดขีดจำกัด<small>ขั้น ${brk} · Lv สูงสุด ${lvCap(n)}</small></button><button data-fashion><span>👗</span>แฟชั่น<small>เร็ว ๆ นี้</small></button><button data-tab="sk"><span>☰</span>รายละเอียด<small>สกิลทั้งหมด</small></button></div>`}`}
function heroTabLv(n){const r=SAVE.lv[n]||{lv:1,exp:0},cap=lvCap(n),need=expNeed(r.lv),chip=invN('chr0'),brk=SAVE.brk[n]||0,core=invN('chr1'),bCost=brk+1,bGold=8000*(brk+1),canB=r.lv>=cap&&cap<lvMax(n);
  return `<div class="hBox"><h4>เลเวลตัวละคร</h4><div class="hLv"><b>Lv ${r.lv}</b><span>/ ${cap}</span></div><div class="bar lv"><i style="width:${r.lv>=cap?100:Math.min(100,100*r.exp/need)}%"></i></div><small class="note">EXP ${r.lv>=cap?'เต็ม (ต้องปลดขีดจำกัด)':`${r.exp}/${need}`} · ค่าพลังเพิ่ม 2% ทุกเลเวล</small>
    <div class="hUse">${itIcon('chr0')}<div><b>ชิป EXP</b><small>มี ${chip} ชิ้น · ชิ้นละ 300 EXP</small></div><button data-exp="1" ${chip&&r.lv<cap?'':'disabled'}>ใช้ 1</button><button data-exp="10" ${chip&&r.lv<cap?'':'disabled'}>ใช้ 10</button><button data-exp="next" ${chip&&r.lv<cap?'':'disabled'}>ถึงเลเวลถัดไป</button></div></div>
  <div class="hBox"><h4>ปลดขีดจำกัด (ขั้น ${brk})</h4><p class="note">เลเวลสูงสุดตอนนี้ ${cap}${cap<lvMax(n)?` · ปลดแล้วเป็น ${Math.min(lvMax(n),cap+10)}`:' (สูงสุดแล้ว)'}</p>
    ${cap<lvMax(n)?`<div class="hUse">${itIcon('chr1')}<div><b>แกนปลดขีดจำกัด ×${bCost}</b><small>มี ${core} · เครดิต ${bGold.toLocaleString()} · ต้องถึง Lv ${cap}</small></div><button data-brk ${canB&&core>=bCost&&SAVE.gold>=bGold?'':'disabled'}>ปลดขีดจำกัด</button></div>`:''}</div>`}
function heroTabSk(n){const c=C[n],acc=SAVE.acc.lv,gate=acc>=10,sb=invN('skill0'),mc=invN('chr3');
  return `<div class="hBox"><h4>สกิล</h4><p class="note">${gate?`ชิ้นส่วนสกิล ×${sb} · เครดิต ${(SAVE.gold||0).toLocaleString()} · ดาเมจสกิล +${EV.skill.bonus*100}% ต่อเลเวล`:`🔒 อัปสกิลได้เมื่อเลเวลบัญชีถึง 10 (ตอนนี้ Lv ${acc}) · ผ่านด่านเพื่อเพิ่มเลเวลบัญชี`}</p>
  ${[0,1,2,3].map(i=>{const kind=SKK[i],lv=i===2?null:skLv(n,kind),max=EV.skill.max,g=EV.skill.gold[lv]||0,bk=EV.skill.books[lv]||0,needM=lv>=5?1:0,can=gate&&lv<max&&SAVE.gold>=g&&sb>=bk&&mc>=needM;
    return `<div class="hSk"><img src="${iconSrc(n,i)}" alt=""><div><span class="lvb">${['Basic','Active','Passive','Ultimate'][i]}${lv?` · Lv ${lv}/${max}`:''}</span><b>${c.sk[i].n}</b><p>${c.sk[i].d}</p>
      ${lv&&lv<max?`<button data-sk="${kind}" ${can?'':'disabled'}>${gate?`อัปสกิล · ${itIcon('skill0','sm')}${bk}${needM?` + ${itIcon('chr3','sm')}1`:''} · เครดิต ${g.toLocaleString()}`:'🔒 บัญชี Lv 10'}</button>`:lv?'<small class="note">เลเวลสูงสุดแล้ว</small>':''}</div></div>`}).join('')}</div>`}
function heroTabGear(n){const eq=SAVE.gear.eq[n]||{};
  let h=`<div class="hBox"><h4>อุปกรณ์ 6 ช่อง</h4><div class="gslots">${GD.slots.map(([k,t,st])=>{const g=SAVE.gear.inv.find(x=>x.id===eq[k]);
    return `<button class="gs ${g?'r'+g.r:''} ${HV.slot===k?'on':''}" data-slot="${k}"><small>${t}</small>${g?`<b class="rt${g.r}">${gName(g)} +${g.lv}</b><small>${GD.stat_th[st]} ${gFmt(st,gVal(g))}</small>`:'<b style="color:var(--mute)">ว่าง</b><small>แตะเพื่อใส่</small>'}</button>`}).join('')}</div></div>`;
  if(HV.slot){const k=HV.slot,st=slotOf(k)[2],cur=SAVE.gear.inv.find(x=>x.id===eq[k]),L=SAVE.gear.inv.filter(g=>g.slot===k&&g.id!==eq[k]).sort((a,b)=>b.r-a.r||b.lv-a.lv);
    h+=`<div class="hBox"><h4>${slotOf(k)[1]}</h4>`;
    if(cur){const cost=GD.enh_gold[cur.r]*(cur.lv+1);h+=`<div class="gi r${cur.r}"><div><b class="rt${cur.r}">${RI[cur.r]} ${gName(cur)} +${cur.lv}</b><br><small>${GD.stat_th[st]} ${gFmt(st,gVal(cur))} · ใส่อยู่</small></div><div>${cur.lv<GD.maxlv?`<button data-enh="${cur.id}" ${SAVE.gold>=cost?'':'disabled'}>ตีบวก · ${cost.toLocaleString()}</button>`:''}<button data-off="${k}">ถอด</button></div></div>`}
    h+=L.length?L.map(g=>{const o=owner(g.id);return `<div class="gi r${g.r}"><div><b class="rt${g.r}">${RI[g.r]} ${gName(g)} +${g.lv}</b><br><small>${GD.stat_th[st]} ${gFmt(st,gVal(g))}${o?` · ใส่อยู่กับ ${o}`:''}</small></div><button data-eq="${g.id}">ใส่</button></div>`}).join(''):'<p class="note">ไม่มีอุปกรณ์ช่องนี้ · ได้จากการผ่านด่าน</p>';h+='</div>'}
  return h}
function show3d(){const cvs=$('hero3d');cvs.classList.remove('hide');document.querySelector('.hBig').classList.add('hide');
  if(window.B3D&&B3D.viewer)B3D.viewer(cvs,HV.n);else{cvs.classList.add('hide');document.querySelector('.hBig').classList.remove('hide');toast('มุมมอง 3D ใช้ไม่ได้บนเครื่องนี้')}}
function stop3d(){if(window.B3D&&B3D.viewerStop)B3D.viewerStop()}
document.addEventListener('click',e=>{const pg=e.target.closest('#pgHero');if(!pg)return;const el=e.target.closest('button');if(!el)return;const n=HV.n,d=el.dataset;
  if('hback' in d){stop3d();openPg(null);drawHub();return}
  if(d.h){stop3d();HV.n=d.h;HV.slot=null;HV.mode='2d';drawHeroPg();return}
  if(d.tab){HV.tab=d.tab;drawHeroPg();return}
  if(d.mode){HV.mode=d.mode;if(d.mode==='2d')stop3d();drawHeroPg();return}
  if(!owned(n))return;
  if('gift' in d){if(!invN('chr4'))return;invAdd('chr4',-1);const a=SAVE.aff[n]||(SAVE.aff[n]={lv:1,exp:0});a.exp+=100;while(a.exp>=600&&a.lv<10){a.exp-=600;a.lv++;toast(`ความสนิทกับ ${n} Lv.${a.lv} · HP +1%`)}writeSave();drawHeroPg();return}
  if('star' in d){const st=starOf(n),dp=SAVE.dupe[n]||0,cost=5000*st;if(st>=6){toast('ดาวเต็มแล้ว');return}if(dp<1){toast('ต้องมีชิ้นส่วนตัวละคร (สุ่มได้ตัวซ้ำ) 1 ชิ้น');return}if(SAVE.gold<cost){toast(`เครดิตไม่พอ (ต้องใช้ ${cost.toLocaleString()})`);return}
    SAVE.dupe[n]=dp-1;SAVE.gold-=cost;SAVE.star[n]=st+1;writeSave();try{sfx('ult')}catch(x){}toast(`${n} ★${st+1} · พลังทั้งหมด +8%`);drawHeroPg();return}
  if('brk' in d){const r=SAVE.lv[n]||{lv:1},cap=lvCap(n),brk=SAVE.brk[n]||0,need=brk+1,g=8000*(brk+1);
    if(HV.tab!=='lv'){HV.tab='lv';drawHeroPg();return}
    if(cap>=lvMax(n)||r.lv<cap||invN('chr1')<need||SAVE.gold<g)return;invAdd('chr1',-need);SAVE.gold-=g;SAVE.brk[n]=brk+1;writeSave();try{sfx('ult')}catch(x){}toast(`ปลดขีดจำกัด! เลเวลสูงสุด ${lvCap(n)}`);drawHeroPg();return}
  if('fashion' in d){toast('ระบบแฟชั่นจะเปิดพร้อมคูปองสกิน');return}
  if(d.exp){const r=SAVE.lv[n]||(SAVE.lv[n]={lv:1,exp:0});let have=invN('chr0');if(!have)return;
    let use=d.exp==='next'?Math.max(1,Math.ceil((expNeed(r.lv)-r.exp)/300)):+d.exp;use=Math.min(use,have);invAdd('chr0',-use);const up=giveExp(n,300*use);writeSave();try{sfx('chest')}catch(x){}toast(up||`+${300*use} EXP`);drawHeroPg();return}
  if(d.sk){if(SAVE.acc.lv<10){toast('อัปสกิลได้เมื่อเลเวลบัญชีถึง 10');return}const kind=d.sk,lv=skLv(n,kind),g=EV.skill.gold[lv],bk=EV.skill.books[lv],needM=lv>=5?1:0;
    if(lv>=EV.skill.max||SAVE.gold<g||invN('skill0')<bk||invN('chr3')<needM)return;SAVE.gold-=g;invAdd('skill0',-bk);if(needM)invAdd('chr3',-1);
    (SAVE.skl[n]||(SAVE.skl[n]={}))[kind]=lv+1;writeSave();try{sfx('chest')}catch(x){}toast(`${C[n].sk[SKK.indexOf(kind)].n} Lv${lv+1}`);drawHeroPg();return}
  if(d.slot){HV.slot=HV.slot===d.slot?null:d.slot;drawHeroPg();return}
  if(d.eq){const id=d.eq,o=owner(id);if(o)delete SAVE.gear.eq[o][HV.slot];(SAVE.gear.eq[n]||(SAVE.gear.eq[n]={}))[HV.slot]=id;writeSave();try{sfx('dice')}catch(x){}drawHeroPg();return}
  if(d.off){delete(SAVE.gear.eq[n]||{})[d.off];writeSave();drawHeroPg();return}
  if(d.enh){const g=SAVE.gear.inv.find(x=>x.id===d.enh),cost=GD.enh_gold[g.r]*(g.lv+1);if(SAVE.gold<cost||g.lv>=GD.maxlv)return;SAVE.gold-=cost;g.lv++;writeSave();try{sfx('chest')}catch(x){}drawHeroPg();return}});
document.addEventListener('click',e=>{const pg=e.target.closest('#pgBag');if(!pg)return;const el=e.target.closest('button');if(!el)return;const d=el.dataset;
  if('bback' in d){openPg(null);drawHub();return}if(d.cat){BAG.cat=d.cat;BAG.sel=null;drawBag();return}if(d.it){BAG.sel=d.it;drawBag();return}if(d.use){useItem(d.use);return}});

/* pages live inside the hub like the others */
(()=>{const hub=$('hub');const a=document.createElement('div');a.className='pg hide';a.id='pgHero';a.innerHTML='<div id="heroBody" class="heroPg"></div>';hub.appendChild(a);
  const b=document.createElement('div');b.className='pg hide';b.id='pgBag';b.innerHTML='<div class="pgh"><button class="back" data-bback>◀ กลับ</button><h2>กระเป๋า</h2></div><div class="pgb" id="bagBody"></div>';hub.appendChild(b)})();
/* the old character button opens the new screen */
$('roster').onclick=()=>openHeroPg(team[0]||SAVE.owned[0]);
