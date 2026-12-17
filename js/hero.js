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
  {const m=SAVE.mats||{};for(const [k,id] of [['บันทึกการต่อสู้','chr0'],['บันทึกสกิล','skill0']])if(SAVE.v3&&m[k]){SAVE.inv[id]=(SAVE.inv[id]||0)+m[k];delete m[k]}}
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
const LORE={
  Kael:'ชายหนุ่มปริศนาที่เข้าร่วมฝ่ายต่อต้าน GM ผู้เชี่ยวชาญในการใช้ “อาวุธหลากรูปแบบ” พร้อมปรับตัวได้ในทุกสถานการณ์',
  Veyra:'มือซุ่มยิงประจำหน่วยต่อต้าน นิ่ง เงียบ และแม่นยำ เล็งจุดอ่อนของศัตรูได้จากระยะไกลเกินสายตา',
  Biozen:'วิศวกรพันธุกรรม อดีตทีมวิจัยของ GM ใช้การ์ดพันธุกรรมสร้างมอนสเตอร์ลูกผสมออกมาสู้แทน',
  Rinael:'นักรบหอกผู้เปี่ยมพลังฮีโร่ ทุกการโจมตีต่อเนื่องเป็นคอมโบ ยิ่งสู้นานยิ่งแรง',
  Dargan:'นักรบคลั่งแห่งที่ราบสูง ยิ่งบาดเจ็บยิ่งดุดัน ฟาดศัตรูด้วยดาบใหญ่สุดแรงจนเกราะแตก',
  Kairo:'นักสู้มือเปล่า ต่อยเป็นชุดจนเป้าเสียหลัก ยิ่งคอมโบยาว หมัดถัดไปยิ่งหนัก',
  Azhara:'ผู้ถือกุญแจ ใช้พลัง Key ล็อกศัตรูและเรียก Justice Ray ควบคุมสนามรบ',
  Bombo:'มอนสเตอร์ตัวน้อยที่แบกปืนใหญ่ เปลี่ยนร่างได้ ระเบิดทุกอย่างที่ขวางหน้า',
  Graviss:'ผู้ควบคุมสนามพลังแห่งศตวรรษ ยิงตลับสร้างสนามแรงโน้มถ่วงซ้อนกันจนยุบตัวเป็นจุดเดียว',
  Umbrix:'นักก่อกวนในความมืด ใช้ไฟฉายดับแสงทั้งสนามแล้วโผล่ข้างหลังศัตรูเพื่อทำลายอาวุธ',
  Riven:'นักทำลายเกราะผู้ถือเลื่อยยนต์สามใบมีด ยิ่งฟันเป้าเดิมเครื่องยิ่งร้อนจนเกราะแตก',
  Elys:'จอมลวงตาผู้ถือแส้ สร้างร่างเงานับสิบล้อมศัตรูแล้วฟาดพร้อมกันจากทุกทิศ',
  Mira:'นักเวทดวงดาวผู้ถือ Star Bridge สะสมพลังดาวแล้วเรียกฝนดาวตกและซูเปอร์โนวา',
  Toran:'นักสู้มีดสั้นผู้ปรับแรงตามศัตรู เบาเพื่อความเร็ว หนักเพื่อทำลายเกราะ ปิดท้ายด้วยรอย X',
  Nyx:'ผู้ควบคุมสิ่งมีชีวิต เชื่อมพลังทั้งทีมผ่านอินเทอร์เฟซ สั่งคู่หูโจมตีส่งต่อและฟื้นฟูเพื่อน'};
const ICO={hp:'<path d="M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.6 12 21 12 21z"/>',def:'<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/>',
  cr:'<path d="M11 2h2v4h-2zM11 18h2v4h-2zM2 11h4v2H2zM18 11h4v2h-4z"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.6"/>',
  atk:'<path d="m20 2-9 9-2-2-2 2 2 2-5 5 2 2 5-5 2 2 2-2-2-2 9-9z"/>',spd:'<path d="M3 5l7 7-7 7 2 0 7-7-7-7zm8 0 7 7-7 7h2l7-7-7-7z"/>',cd:'<path d="m12 1 2.2 6.8L21 6l-4.4 5.6L23 15l-7 .4L15 22l-3-6-3 6-1-6.6-7-.4 6.4-3.4L3 6l6.8 1.8z"/>',
  info:'<path d="M12 2 2 12l10 10 10-10zm0 4 6 6-6 6-6-6z"/>',lv:'<path d="m12 3 7 7h-4v4H9v-4H5zM5 18h14v3H5z"/>',sk:'<path d="m12 2 2.6 6.9L22 10l-5.5 4.8L18 22l-6-3.8L6 22l1.5-7.2L2 10l7.4-1.1z"/>',gear:'<path d="M19.4 13a7 7 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7 7 0 0 0 1.7-1l2.4 1 2-3.4zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/>',
  up:'<path d="M12 3 3 12h5v3h8v-3h5zM8 17h8v2H8zm0 3h8v2H8z"/>',brk:'<path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9zM5 15l.7 1.6L7 17l-1.3.6L5 19l-.7-1.4L3 17l1.3-.4z"/>',
  fash:'<path d="M12 3a2.5 2.5 0 0 0-2.5 2.5h2A.5.5 0 1 1 12 6c-.6 0-1 .4-1 1v1.6L2.6 15A1.5 1.5 0 0 0 3.5 18h17a1.5 1.5 0 0 0 .9-3L13 8.6V8a2.5 2.5 0 0 0-1-5zm0 7.5 7.4 5.5H4.6z"/>',
  det:'<path d="M6 2h9l5 5v15H6zm8 1.5V8h4.5zM9 12h8v1.6H9zm0 3.4h8V17H9zm0 3.4h5v1.6H9z"/>',gift:'<path d="M20 7h-2.2A3 3 0 0 0 12 4.3 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h18V8a1 1 0 0 0-1-1zM9 5.5a1.5 1.5 0 0 1 1.5 1.5H9a.75.75 0 0 1 0-1.5zm6 0a.75.75 0 0 1 0 1.5h-1.5A1.5 1.5 0 0 1 15 5.5zM4 12v8a1 1 0 0 0 1 1h6v-9zm9 0v9h6a1 1 0 0 0 1-1v-8z"/>',
  heart:'<path d="M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.6 12 21 12 21zm0-3.4c2.6-1.8 6-4.6 7.2-7A3.5 3.5 0 0 0 12 9.2a3.5 3.5 0 0 0-7.2 1.4c1.2 2.4 4.6 5.2 7.2 7z"/>',
  chart:'<path d="M4 20h16v2H4zM6 10h3v8H6zm5-5h3v13h-3zm5 8h3v5h-3z"/>',home:'<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>',full:'<path d="M3 3h7v2H6.4l4.3 4.3-1.4 1.4L5 6.4V10H3zm11 0h7v7h-2V6.4l-4.3 4.3-1.4-1.4L17.6 5H14zM3 14h2v3.6l4.3-4.3 1.4 1.4L6.4 19H10v2H3zm16 3.6V14h2v7h-7v-2h3.6l-4.3-4.3 1.4-1.4z"/>',
  role:'<path d="M12 6.5 7 3 3 3v4l3.5 5L3 17l2 2 5-3.5L13.5 19l2-2-3.5-5 3.5-5zM21 3h-4l-3 2.2 2.8 2L21 7zm-4.2 10.8-2 2.8L21 21v-4z"/>'};
const svg=(k,c='')=>`<svg class="hi ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const heroArt=n=>n==='Kael'?`<img class="hArtImg" src="img/art_kael.webp" alt="Kael">`:`<img class="hFace" src="${bustSrc(n)}" alt=""><img class="hBody" src="${viewSrc(n,0)}" alt="${n}">`;
function drawHeroPg(){const n=HV.n,c=C[n],own=owned(n),st=starOf(n),af=affOf(n);
  const order=[...NAMES].sort((a,b)=>(owned(b)-owned(a))||((SAVE.lv[b]?.lv||0)-(SAVE.lv[a]?.lv||0)));
  $('heroBody').innerHTML=`
  <header class="hHead"><img class="hLogo" src="img/ui_logo.webp" alt="NEXT UNIVERSE"><i class="hSep"></i><b class="hT">ตัวละคร</b><span class="hSub">CHARACTER</span>
    <div class="hCur"><span class="hc"><b class="bolt">⚡</b>${stamNow()}/${STAM_MAX}<button data-buy="stam" aria-label="ฟื้นพลังงาน">+</button></span><span class="hc">${itIcon('cur1','sm')}${(SAVE.gem||0).toLocaleString()}<button data-buy="gem" aria-label="คริสตัล">+</button></span><span class="hc">${itIcon('cur0','sm')}${(SAVE.gold||0).toLocaleString()}<button data-buy="gold" aria-label="เครดิต">+</button></span></div>
    <button class="hHome" data-hback aria-label="กลับเมือง">${svg('home')}</button></header>
  <div class="hWrap">
    <div class="hLeft"><button class="hBack" data-hback>◀ กลับ</button>
      <nav class="hList" aria-label="รายชื่อตัวละคร">${order.map(k=>`<button data-h="${k}" class="${k===n?'on':''} ${owned(k)?'':'lock'}" style="--hc:${C[k].c}"><img src="${bustSrc(k)}" alt="${k}" loading="lazy">${owned(k)?`<span>Lv.${SAVE.lv[k]?.lv||1}</span>`:'<em>🔒</em><span>ยังไม่มี</span>'}</button>`).join('')}</nav></div>
    <div class="hArt ${own?'':'lock'}" style="--hc:${c.c}">${heroArt(n)}<i class="hGround"></i><canvas id="hero3d" class="hide"></canvas>
      <div class="hMode"><button data-mode="2d" class="${HV.mode==='2d'?'on':''}">2D</button><i>›</i><button data-mode="3d" class="${HV.mode==='3d'?'on':''}">3D</button></div><button class="hFull" data-full aria-label="ขยายภาพ">${svg('full')}</button>
      ${own?'':'<div class="hLock">ยังไม่มีตัวละครนี้<br><small>สุ่มได้จากตู้อัญเชิญ</small></div>'}</div>
    <section class="hInfo">
      <div class="hName"><img class="hEmb" src="img/ui_emblem.webp" alt=""><div class="hNm"><h2>${n}<i class="hSl"></i><span class="rb r${c.r}">${c.r}</span></h2><p>${svg('role','sm')}${c.cls} · ${c.role}</p></div>
        <div class="hAff">${svg('heart','ht')}<div><span>ความสนิท<b>Lv.${af.lv}</b></span><small>${af.exp} /<em>${af.exp} / 600</em></small><div class="bar"><i style="width:${Math.min(100,100*af.exp/600)}%"></i></div></div><button data-gift ${own&&invN('chr4')?'':'disabled'} aria-label="มอบข้อมูลประสบการณ์ (+ความสนิท)">${svg('gift')}</button></div></div>
      <nav class="hTabs">${TABS.map(([k,t])=>`<button data-tab="${k}" class="${HV.tab===k?'on':''}">${svg(k)}${t}</button>`).join('')}</nav>
      <div class="hPanel">${own?heroTab(n):heroTabInfo(n,true)}</div>
    </section>
  </div>`;
  if(HV.mode==='3d')show3d()}
function heroTab(n){if(HV.tab==='lv')return heroTabLv(n);if(HV.tab==='sk')return heroTabSk(n);if(HV.tab==='gear')return heroTabGear(n);return heroTabInfo(n)}
function heroTabInfo(n,locked){const c=C[n],u=heroStats(n),g=Object.keys((SAVE.gear.eq||{})[n]||{}).length,st=starOf(n),dp=SAVE.dupe[n]||0,brk=SAVE.brk[n]||0,canStar=dp>0&&st<6;
  const S_=[['hp','HP',u.maxhp.toLocaleString()],['atk','ATK',u.atk.toLocaleString()],['def','DEF',u.df.toLocaleString()],['spd','SPD',u.spd],['cr','อัตราคริ',(u.cr*100).toFixed(1)+'%'],['cd','ดาเมจคริ',Math.round(u.cd*100)+'%']];
  return `<div class="hBox"><div class="hBH"><h4>ค่าสถานะพื้นฐาน <i class="q" title="รวมเลเวล ดาว ความสนิท และอุปกรณ์แล้ว">?</i></h4><button class="hChart" data-tab="lv" aria-label="ดูการเติบโต">${svg('chart')}</button></div>
    <div class="hStat">${S_.map(([i,k,v])=>`<div>${svg(i)}<span>${k}</span><b>${v}</b></div>`).join('')}</div></div>
  <div class="hRow"><div class="hBox hCard"><h4>อาวุธ</h4><div><img src="${n==='Kael'?'img/ui_dice.webp':iconSrc(n,0)}" alt=""><b>${c.weapon}</b><small>Lv.${1+brk}${g?` · อุปกรณ์ ${g}/6`:''}</small></div></div>
    <div class="hBox hCard"><h4>บทบาท</h4><div><img src="img/ui_role.webp" alt=""><b>${c.role}</b></div></div></div>
  <div class="hBox hPas"><img src="${iconSrc(n,2)}" alt=""><div><b>Passive : ${c.sk[2].n}</b><p>${c.sk[2].d}</p></div></div>
  <button class="hTry" data-try="all">▶ ลองสกิลทั้งหมดในห้องฝึก<small>ใช้ได้ทุกตัวละคร ไม่ใช้พลังงาน ไม่ได้รางวัล</small></button>
  <div class="hBox hLore"><div class="hBH"><h4>${svg('det')} รายละเอียดตัวละคร</h4><button data-tab="sk" aria-label="ดูสกิลทั้งหมด">›</button></div><p>${LORE[n]||''}</p></div>
  ${locked?'':`<div class="hBtns"><button data-star>${canStar?'<i class="dot">!</i>':''}${svg('up')}<b>พัฒนา</b><small class="hSt">${[1,2,3,4,5,6].map(i=>`<i class="${i<=st?'on':''}">★</i>`).join('')}</small></button>
    <button data-brk>${svg('brk')}<b>ปลดขีดจำกัด</b><small>Lv สูงสุด ${lvCap(n)}</small></button><button data-fashion>${svg('fash')}<b>แฟชั่น</b><small>เร็ว ๆ นี้</small></button><button data-tab="sk">${svg('det')}<b>รายละเอียด</b><small>สกิลทั้งหมด</small></button></div>`}`}
function heroTabLv(n){const r=SAVE.lv[n]||{lv:1,exp:0},cap=lvCap(n),need=expNeed(r.lv),chip=invN('chr0'),brk=SAVE.brk[n]||0,core=invN('chr1'),bCost=brk+1,bGold=8000*(brk+1),canB=r.lv>=cap&&cap<lvMax(n);
  return `<div class="hBox"><h4>เลเวลตัวละคร</h4><div class="hLv"><b>Lv ${r.lv}</b><span>/ ${cap}</span></div><div class="bar lv"><i style="width:${r.lv>=cap?100:Math.min(100,100*r.exp/need)}%"></i></div><small class="note">EXP ${r.lv>=cap?'เต็ม (ต้องปลดขีดจำกัด)':`${r.exp}/${need}`} · ค่าพลังเพิ่ม 2% ทุกเลเวล</small>
    <div class="hUse">${itIcon('chr0')}<div><b>ชิป EXP</b><small>มี ${chip} ชิ้น · ชิ้นละ 300 EXP</small></div><button data-exp="1" ${chip&&r.lv<cap?'':'disabled'}>ใช้ 1</button><button data-exp="10" ${chip&&r.lv<cap?'':'disabled'}>ใช้ 10</button><button data-exp="next" ${chip&&r.lv<cap?'':'disabled'}>ถึงเลเวลถัดไป</button></div></div>
  <div class="hBox"><h4>ปลดขีดจำกัด (ขั้น ${brk})</h4><p class="note">เลเวลสูงสุดตอนนี้ ${cap}${cap<lvMax(n)?` · ปลดแล้วเป็น ${Math.min(lvMax(n),cap+10)}`:' (สูงสุดแล้ว)'}</p>
    ${cap<lvMax(n)?`<div class="hUse">${itIcon('chr1')}<div><b>แกนปลดขีดจำกัด ×${bCost}</b><small>มี ${core} · เครดิต ${bGold.toLocaleString()} · ต้องถึง Lv ${cap}</small></div><button data-brk ${canB&&core>=bCost&&SAVE.gold>=bGold?'':'disabled'}>ปลดขีดจำกัด</button></div>`:''}</div>`}
function heroTabSk(n){const c=C[n],acc=SAVE.acc.lv,gate=acc>=10,sb=invN('skill0'),mc=invN('chr3');
  return `<div class="hBox"><h4>สกิล</h4><p class="note">${gate?`ชิ้นส่วนสกิล ×${sb} · เครดิต ${(SAVE.gold||0).toLocaleString()} · ดาเมจสกิล +${EV.skill.bonus*100}% ต่อเลเวล`:`🔒 อัปสกิลได้เมื่อเลเวลบัญชีถึง 10 (ตอนนี้ Lv ${acc}) · ผ่านด่านเพื่อเพิ่มเลเวลบัญชี`}</p>
  ${[0,1,2,3].map(i=>{const kind=SKK[i],lv=i===2?null:skLv(n,kind),max=EV.skill.max,g=EV.skill.gold[lv]||0,bk=EV.skill.books[lv]||0,needM=lv>=5?1:0,can=gate&&lv<max&&SAVE.gold>=g&&sb>=bk&&mc>=needM;
    return `<div class="hSk"><img src="${iconSrc(n,i)}" alt=""><div><span class="lvb">${['Basic','Active','Passive','Ultimate'][i]}${lv?` · Lv ${lv}/${max}`:''}</span><b>${c.sk[i].n}</b><p>${c.sk[i].d}</p>
      ${i!==2?`<button class="tryB" data-try="${kind}">▶ ลอง</button>`:''}${lv&&lv<max?`<button data-sk="${kind}" ${can?'':'disabled'}>${gate?`อัปสกิล · ${itIcon('skill0','sm')}${bk}${needM?` + ${itIcon('chr3','sm')}1`:''} · เครดิต ${g.toLocaleString()}`:'🔒 บัญชี Lv 10'}</button>`:lv?'<small class="note">เลเวลสูงสุดแล้ว</small>':''}</div></div>`}).join('')}</div>`}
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
  if('full' in d){document.querySelector('#pgHero .hArt').classList.toggle('full');return}
  if(d.buy){if(d.buy==='stam'){stop3d();BAG.cat='key';openBag()}else toast(d.buy==='gem'?'รับคริสตัลได้จากภารกิจและกิจกรรม':'รับเครดิตได้จากการผ่านด่าน');return}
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

/* ---------- rewards shown with item pictures (login events, quests) ---------- */
const RW_IT={ticket:'tkt0',gold:'cur0',gem:'cur1',book:'chr0',skill:'skill0'};
function rwIcons(rw){return Object.entries(rw).map(([k,v])=>{if(k==='gear'){const r=v[1];return `<span class="rwI" title="อุปกรณ์ ${RI[r]} (${slotOf(v[0])[1]})">${itIcon(['chest0','chest1','chest2','chest3'][r]||'chest1')}<b>${RI[r]}</b><small>อุปกรณ์${slotOf(v[0])[1]}</small></span>`}
  const id=RW_IT[k]||ITEM_IDX[k]!==undefined&&k;if(!id)return'';return `<span class="rwI" title="${ITEMS[id][0]}">${itIcon(id)}<b>×${Number(v).toLocaleString()}</b><small>${ITEMS[id][0]}</small></span>`}).join('')}
giveRw=function(rw){for(const [k,v] of Object.entries(rw)){if(k==='gear')addGear(v[0],v[1]);else if(RW_IT[k])invAdd(RW_IT[k],v);else if(ITEM_IDX[k]!==undefined)invAdd(k,v);else SAVE[k]=(SAVE[k]||0)+v}};
drawEvent=function(){const T=EV.login.find(t=>t.id===HM.ev)||EV.login[0],cl=SAVE.login.claimed[T.id]||{};
  $('pEvent').innerHTML=`<div class="evtabs">${EV.login.map(t=>{const n=t.days.filter((d,i)=>i<SAVE.login.count&&!(SAVE.login.claimed[t.id]||{})[i+1]).length;return `<button data-ev="${t.id}" class="${t.id===T.id?'on':''}">${t.name}${n?'<i class="dot"></i>':''}</button>`}).join('')}</div>
  <p class="note" style="margin:0 0 10px">${T.sub} · เข้าเกมสะสมแล้ว ${SAVE.login.count} วัน (นับวันละครั้ง) · แตะช่องที่เรืองแสงเพื่อรับ</p>
  <div class="days">${T.days.map((d,i)=>{const day=i+1,got=cl[day],ok=!got&&day<=SAVE.login.count,last=day===T.days.length;
    return `<button class="day ${got?'got':''} ${ok?'ok':''} ${last?'big':''}" data-day="${day}" ${ok?'':'disabled'}><b>วันที่ ${day}</b><span class="rwIs">${rwIcons(d.rw)}</span>${got?'<em class="gotM">รับแล้ว ✓</em>':''}</button>`}).join('')}</div>`};
