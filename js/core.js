/* NEXT UNIVERSE – game rules. Numbers come from data/*.json; this file never draws. */
const RAR={SSR:1,SR:.92,R:.85};
let C={},EN={},WEAK={},CH=null,QD=null,GD=null,EV=null,STAGE=[],NAMES=[];const IMG={},ICON={};
const spriteSrc=n=>`ch/${n}/v1.webp`,bustSrc=n=>`ch/${n}/b.webp`,iconSrc=(n,k)=>`ch/${n}/i${k+1}.webp`,viewSrc=(n,k)=>`ch/${n}/v${k+1}.webp`;
async function loadData(){
  const [c,e,ch,q,gr,ev]=await Promise.all(['data/characters.json','data/enemies.json','data/chapter1.json','data/quests.json','data/gear.json','data/events.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u);return r.json()})));
  C=c;EN=e.enemies;WEAK=e.weak;CH=ch;QD=q;GD=gr;EV=ev;STAGE=ch.missions[0].waves;NAMES=Object.keys(C);
  NAMES.forEach(n=>{const i=new Image();i.src=spriteSrc(n);IMG[n]=i;ICON[n]=[0,1,2,3].map(k=>{const im=new Image();im.src=iconSrc(n,k);return im})});
}
let B=null,BID=0;
let SAVE={cleared:{},gold:0,mats:{},lv:{}};
const bump=(k,n=1)=>{if(B&&B.stat)B.stat[k]=(B.stat[k]||0)+n};
const lvOf=n=>(SAVE.lv[n]&&SAVE.lv[n].lv)||1;
const lvMul=n=>1+.02*(lvOf(n)-1);
const expNeed=lv=>60+40*lv;
function mkUnit(n,side,i){
  if(side==='P'){const c=C[n],m=RAR[c.r]*lvMul(n),s=c.st,g=typeof gearStats==='function'?gearStats(n):{};return{name:n,side,i,p:c.p||{},hp:Math.round(s.hp*m+(g.hp||0)),maxhp:Math.round(s.hp*m+(g.hp||0)),atk:Math.round(s.atk*m+(g.atk||0)),df:Math.round(s.def*m+(g.def||0)),spd:s.spd+(g.spd||0),cr:s.cr+(g.cr||0),cd:s.cd+(g.cd||0),eva:s.eva,aggro:s.aggro,prio:c.prio,en:30,shield:0,st:{},v:{},dmg:0,heal:0,shd:0,acts:0,alive:true,ox:0,oy:0,hf:0,res:0}}
  const e=EN[n];return{name:n,side,i,hp:e.hp,maxhp:e.hp,atk:e.atk,df:e.def,spd:e.spd,cr:.05,cd:.5,eva:0,res:e.res,acts:e.acts,pat:e.pat,sz:e.sz,col:e.col,look:e.look,boss:!!e.boss,weak:e.weak,armor:e.armor||0,lmax:e.layers||0,phases:(e.phases||[]).slice(),shield:0,balmax:e.bal,balv:e.bal,broken:false,bindImm:0,st:{},v:{layers:e.layers||0,armorT:0},dmg:0,alive:true,ox:0,oy:0,hf:0,bob:Math.random()*6}
}
const stat=(u,k)=>{let s=0;for(const key in u.st)if(key.split(':')[0]===k)s+=u.st[key][0];return s};
const live=s=>(s==='P'?B.P:B.E).filter(u=>u.alive);
/* behind-the-team view: our row at the bottom (near the camera), enemies in a row further up */
const PPOS=[[459,470],[541,470],[377,470],[623,470]];
function placeE(){const n=B.E.length,gap=n>3?95:115;B.E.forEach((e,i)=>{e.x=500+(i-(n-1)/2)*gap;e.y=325-(e.boss?14:0)})}
function placeP(){B.P.forEach((p,i)=>{p.x=PPOS[i][0];p.y=PPOS[i][1]})}
function neighbors(t){const e=B.E.filter(u=>u.alive||u===t),i=e.indexOf(t);return[e[i-1],e[i+1]].filter(x=>x&&x!==t&&x.alive)}
function rightOf(t){const e=B.E.filter(u=>u.alive||u===t),i=e.indexOf(t);return e.slice(i+1).filter(x=>x.alive)}
function lowestE(){const e=live('E');return e.length?e.reduce((a,b)=>a.hp<b.hp?a:b):null}
function tgt(){return B.target&&B.target.alive?B.target:(B.target=lowestE())}
function lowestP(){const L=live('P');return L.length?L.reduce((a,x)=>a.hp/a.maxhp<x.hp/x.maxhp?a:x):null}
function logf(s){if(!FAST)$('log').textContent=s}
const R_=()=>{if(!FAST&&typeof render==='function')render()};
const GP=()=>B.gp||{dr:0,def:0,dmg:0};

/* ---------- statuses ---------- */
function debuff(t,key,val,turns,chance){
  if(!t||!t.alive)return false;
  if(chance!=null){if(key.startsWith('bind')&&t.bindImm>0)return false;const res=Math.max(0,t.res-stat(t,'resdown'));if(Math.random()>chance*(1-res))return false}
  t.st[key]=[val,turns];if(key.startsWith('bind'))t.v.skip=Math.max(t.v.skip||0,1);return true
}
function buff(p,key,val,turns){if(p&&p.alive)p.st[key]=[val,turns]}
function pRes(p){return Math.min(.9,stat(p,'res'))}
function pdebuff(p,key,val,turns){if(!p.alive)return false;if(Math.random()<pRes(p))return false;p.st[key]=[val,turns];return true}
function cleanse(p,n=99){let c=0;for(const k of Object.keys(p.st)){if(c>=n)break;if(/^(atkdown|dot)/.test(k)){delete p.st[k];c++}}return c}
function heal(src,p,amt){if(!p||!p.alive)return 0;const real=Math.min(p.maxhp-p.hp,amt);p.hp+=real;src.heal+=real;
  if(typeof healFx==='function')healFx(p,amt);return real}
function giveShield(src,p,amt){if(!p||!p.alive)return;if(amt>p.shield){src.shd+=amt-p.shield;p.shield=amt}if(!FAST)ring(p.x,p.y-80,'#8fe9ff',80,500,5)}
function delay(t){const q=B.queue&&B.queue.E;if(q&&q.includes(t)){q.splice(q.indexOf(t),1);q.push(t)}if(!FAST)txt(t.x,t.y-150,'DELAY','#9ab',16)}

/* ---------- damage ---------- */
function calc(a,t,mult,bal,o={}){
  if(!t.alive)return null;
  if(a.side==='E'){
    if(stat(a,'blind')&&Math.random()<.4)return{miss:1};
    if(Math.random()<Math.min(.4,t.eva))return{dodge:1};
  }
  let am=1+stat(a,'atkup')-Math.min(.4,stat(a,'atkdown'));
  /* Berserker Blood: ATK +rage below 50% HP, rising to +2×rage as HP runs out */
  if(a.name==='Dargan'&&a.hp<a.maxhp*.5)am+=a.p.rage*(1+(.5-a.hp/a.maxhp)*2);
  const atk=a.atk*Math.max(.5,am);
  let dm=1+stat(t,'defup');if(t.side==='P')dm+=B.field*GP().def;
  const dfe=t.df*dm*(1-Math.min(.6,stat(t,'defdown')))*(1-Math.min(.9,o.ign||0));
  const defmul=1-dfe/(dfe+800);
  let bonus=1+(o.b||0)+stat(a,'dmgup')+Math.min(.3,stat(t,'vuln'));
  if(a.side==='P'&&B.actKind&&typeof skLv==='function')bonus+=EV.skill.bonus*(skLv(a.name,B.actKind)-1);
  let mech=1,balx=1;const ev=[];
  /* Fighting Instinct: a full Combo makes this whole action hit harder and break Balance faster */
  if(a.name==='Kairo'&&a.v.boost){bonus+=a.p.inst;balx*=a.p.instb}
  if(a.side==='P'&&t.side==='E'){
    if(t.v.cw){bonus+=.5;balx*=2;bump('cw')}
    if(t.weak==='bal')balx*=1.6;
    if(t.armor&&t.v.armorT<=0){if(mult>=2||stat(t,'defdown')){t.v.armorT=2;ev.push('armor')}else mech*=1-t.armor}
    if(t.v.layers>0){mech*=.25;t.v.layers--;ev.push(t.v.layers?'layer':'phase')}
    if(t.v.charge&&B.actKind&&B.actKind!=='basic'){ev.push('int');t.v.charge=null;t.balv-=t.balmax*.4}
  }
  if(a.side==='P')bonus+=B.field*GP().dmg;
  let red=t.side==='P'?Math.min(.5,stat(t,'dmgred')+B.field*GP().dr):0;
  /* Monster Resilience: the first hit after Bombo's change of form is softened, and his armour cracks */
  if(t.side==='P'&&t.name==='Bombo'&&t.v.dr){t.v.dr=0;red=Math.min(.7,red+t.p.dr);if(!FAST&&window.B3D&&B3D.cue)B3D.cue(t,'armor_break')}
  /* Master of Deception: a shadow copy may take the hit for Elys and soak most of it */
  if(t.side==='P'&&t.name==='Elys'&&a.side==='E'&&Math.random()<t.p.dec){red=Math.min(.85,red+t.p.decr);if(!FAST){txt(t.x+(t.ox||0),t.y-230,'Master of Deception','#d9a8ff',18,800);window.B3D&&B3D.cue&&B3D.cue(t,'deception')}}
  const crit=Math.random()<Math.min(1,a.cr+(o.cb||0));
  let dmg=mech*atk*mult*defmul*bonus*(1-red)*(crit?1+a.cd+(o.cd||0):1)*(t.broken?1.25:1)*rnd(.95,1.05);
  if(t.shield){const ab=Math.min(t.shield,dmg);t.shield-=ab;dmg-=ab}
  dmg=Math.max(1,dmg);t.hp-=dmg;a.dmg+=dmg;
  let brk=0;
  if(t.side==='E'&&!t.broken&&(bal||ev.includes('int'))){const bv=(bal||0)*(o.balm||1)*(B.field>=3?1.2:1)*balx;t.balv-=bv;if(t.balv<=0){t.broken=true;if(a.side==='P')bump('brk');t.v.charge=null;t.v.skip=(t.v.skip||0)+(t.weak==='bal'?2:1);brk=1}}
  if(t.hp<=0){t.hp=0;t.alive=false;if(a.side==='P')a.en=Math.min(100,a.en+10);if(t.side==='E'){lootE(t);bump('kill')}}
  if(t.side==='E'&&t.alive)phaseCheck(t);
  for(const k of ev)if(k==='int'||k==='armor'||k==='phase')bump(k);
  return{dmg,crit,brk,kill:!t.alive,ev}
}
/* Berserker Blood cue: only when Dargan's HP drops into a new tier (below 50%, below 25%) */
function berserk(u){const tier=u.hp<u.maxhp*.25?2:u.hp<u.maxhp*.5?1:0;if(tier>(u.v.bt||0)&&u.alive&&!FAST){txt(u.x,u.y-230,tier>1?'Berserker Blood MAX':'Berserker Blood','#ff3b4a',18);window.B3D&&B3D.cue&&B3D.cue(u,tier>1?'berserk2':'berserk')}u.v.bt=tier}
async function hit(a,t,mult,bal,o={},col){
  if(!t||!t.alive)return 0;
  const r=calc(a,t,mult,bal,o);if(!r)return 0;
  const hx=t.x+(t.ox||0),hy=t.side==='P'?t.y-95:t.y-55*(t.sz||1);
  if(r.miss){txt(hx,hy-20,'MISS','#aab',20);return 0}
  if(r.dodge){txt(hx,hy-20,'หลบ!','#9ff',22);if(t.name==='Rinael'&&t.alive)rinReflex(t);return 0}
  // on-hit passives
  if(a.side==='P'){if(a.name==='Kairo'&&!a.v.boost){const c0=a.v.combo||0;a.v.combo=Math.min(10,c0+1);if(c0<10&&a.v.combo===10&&!FAST){txt(a.x+(a.ox||0),a.y-265,'Fighting Instinct MAX','#ff8a3a',18,1000);window.B3D&&B3D.cue&&B3D.cue(a,'combo')}}}
  if(t.side==='P'&&t.alive){t.v.hit=1;
    if(t.name==='Dargan')berserk(t);
  }
  if(B.tot&&a.side==='P'){B.tot.v+=r.dmg;totalShow(B.tot.v)}
  if(!FAST){
    t.hf=1;t.kb=(t.side==='E'?1:-1)*Math.min(34,8+mult*7)*(r.crit?1.4:1);burst(hx+rnd(-15,15),hy+rnd(-15,15),col||'#fff',r.crit?16:9,r.crit?6:4,3,420);
    sfx(r.crit?'crit':'hit',Math.min(1,.5+mult*.25));if(r.brk)sfx('break');
    txt(hx+rnd(-25,25),hy-10,Math.round(r.dmg).toLocaleString(),r.crit?'#ffd24d':(t.side==='P'?'#ff6b7f':'#fff'),r.crit?36:24,r.crit?1050:900,{crit:r.crit});
    if(r.crit){shake(6);flash('#fff',.22);stars(hx,hy-20,8,18)}else if(a.side==='P'&&B.actKind==='ult')stars(hx,hy-20,4,13);
    if(r.ev.includes('armor'))txt(hx,hy-100,'ARMOR BREAK!','#ffd24d',26,1100);
    if(r.ev.includes('phase'))txt(hx,hy-100,'PHASE BREAK!','#d9a6ff',26,1100);else if(r.ev.includes('layer'))txt(hx+30,hy-60,'ชั้นเฟส -1','#d9a6ff',15);
    if(r.ev.includes('int')){txt(hx,hy-125,'INTERRUPT!','#49e0ff',30,1200);ring(hx,hy,'#fff',110,500,6);flash('#49e0ff',.2)}
    if(r.brk){txt(hx,hy-75,'BREAK!','#49e0ff',34,1200);ring(hx,hy,'#49e0ff',120,600,8);shake(10);flash('#49e0ff',.25)}
    if(r.kill)burst(t.x,t.y-30,t.side==='E'?t.col:'#888',40,7,4,800);
    if(r.kill&&t.side==='E'&&!live('E').length){camTo(t.x,t.y-60,1.45,0,.25);slowF=.3;flash('#fff',.5);sfx('boom');await sleep(260);slowF=1;await sleep(500);camReset()}
    else if(r.crit||mult>=1.5||r.brk){freeze=r.brk?150:mult>=3?130:85;await new Promise(z=>setTimeout(z,freeze));freeze=0}
  }
  return r.dmg
}

/* ---------- turns ---------- */
function tick(u){for(const k in u.st){if(u.st[k][1]>=99)continue;u.st[k][1]--;if(u.st[k][1]<=0)delete u.st[k]}if(u.bindImm)u.bindImm--}
async function startOfTurn(u){
  if(u.side==='E')u.v.cw=0;
  if(u.side==='E'&&u.v.rr!==B.round){u.v.rr=B.round;if(u.v.armorT>0&&--u.v.armorT===0&&u.armor&&!FAST)txt(u.x,u.y-110*u.sz,'เกราะฟื้นคืน','#9fb4c8',16);if(u.lmax&&u.v.layers<u.lmax){u.v.layers=Math.min(u.lmax,u.v.layers+2);if(!FAST)txt(u.x,u.y-110*u.sz,'ชั้นเฟสฟื้นคืน','#d9a6ff',16)}}
  for(const k in u.st){
    const [v]=u.st[k];const typ=k.split(':')[0];
    if(typ==='dot'){const d=u.side==='P'?u.maxhp*v:v;u.hp-=d;if(u.side==='E'&&u.v.dotSrc)u.v.dotSrc.dmg+=d;txt(u.x,u.y-(u.side==='P'?150:130),'-'+Math.round(d).toLocaleString(),'#c46bff',20);if(u.hp<=0){u.hp=0;u.alive=false}}
    if(typ==='hot'&&u.side==='P'){const s=B.P.find(p=>p.name==='Nyx')||u;heal(s,u,v)}
  }
}
const OWNCAM=new Set(['Kael','Veyra']);
/* Fighting Instinct: a full Combo is spent on the next action */
/* Chain Vision (Nyx): every team action adds a Chain Link; a full chain gives the next action bonus damage, then empties */
const nyxOn=()=>B.P.find(p=>p.name==='Nyx'&&p.alive);
function linkUse(){const n=nyxOn();if(!n||B.chain<n.p.link)return 0;B.chain=0;if(!FAST){txt(n.x+(n.ox||0),n.y-270,'Chain Vision!','#ffd76a',20,900);window.B3D&&B3D.cue&&B3D.cue(n,'link_fire')}return n.p.lb}
function linkAdd(){const n=nyxOn();if(!n||B.chain>=n.p.link)return;B.chain++;if(!FAST&&window.B3D&&B3D.cue)B3D.cue(n,B.chain>=n.p.link?'link_full':'link');if(B.chain>=n.p.link&&!FAST)txt(n.x+(n.ox||0),n.y-250,'Chain Link MAX','#ffd76a',18,900)}
function preAct(u){if(u.name==='Kairo'&&(u.v.combo||0)>=10){u.v.combo=0;u.v.boost=1;if(!FAST)txt(u.x+(u.ox||0),u.y-285,'Combo Burst!','#ff8a3a',20,900)}}
async function doUlt(u){
  const t=tgt();if(!t)return;B.busy=true;B.ultU=u;B.actKind='ult';R_();let b=linkUse()
  logf(`${u.name} ใช้ ${C[u.name].sk[3].n}`);preAct(u);await cutIn(u,C[u.name].sk[3].n);skillCap(u,3);if(!B.tot)B.tot={v:0};if(!FAST&&window.B3D&&B3D.skillVfx)B3D.skillVfx(u,'ult',t);
  /* 3D Ultimate: wind-up shot in front of the hero, then the camera pulls out behind them (Kael and Veyra keep their own cinematic camera after the wind-up) */
  if(!FAST&&window.B3D&&B3D.on&&B3D.intro)await B3D.intro(u,t,'ult',{back:!OWNCAM.has(u.name)});
  window.B3D&&B3D.act(u,'ult');
  camTo(u.x+80,u.y-110,1.35,-.03,.25);await sleep(260);camTo(500,330,1.08,.02,.06);
  try{await K[u.name](u,t,'ult',b)}finally{skillCapHide();if(B.tot){B.tot=null;totalHide()}}if(!b)linkAdd();B.actKind=null;u.v.boost=0;camReset(.06);u.en=5;u.ults=(u.ults||0)+1;bump('ult');dark=0;B.ultU=null;await sleep(250);B.busy=false;R_()
}
const AI={
  Graviss:u=>B.sp>=1&&(B.field<3||B.fieldT<=1)&&B.sp>=1?'active':'basic',
};
const ULTOK={};
function autoKind(u){if(AI[u.name])return AI[u.name](u);return B.sp>=1&&(B.sp>=2||u.prio)?'active':'basic'}
async function ultCheck(){
  while(live('E').length&&live('P').length){
    let p=B.ultQ.shift();
    if(!p&&B.auto)p=live('P').find(x=>x.en>=100&&!(x.v.skip>0)&&(!ULTOK[x.name]||ULTOK[x.name](x)));
    if(!p)break;
    if(p.alive&&p.en>=100&&!(p.v.skip>0))await doUlt(p);
  }
}
async function playerAct(u,kind){
  const t=tgt();if(!t)return;B.busy=true;B.actKind=kind;R_();
  let b=linkUse();
  logf(`${u.name} ใช้ ${C[u.name].sk[kind==='basic'?0:1].n}`);preAct(u);
  if(kind==='active'){skillCap(u,1);if(!B.tot)B.tot={v:0}}
  if(!FAST&&window.B3D&&B3D.skillVfx)B3D.skillVfx(u,kind,t);
  /* 3D Active: the camera shows the hero's pose from the front, then swings behind them for the attack */
  if(kind==='active'&&!FAST&&window.B3D&&B3D.on&&B3D.intro)await B3D.intro(u,t,'active');
  window.B3D&&B3D.act(u,kind);
  camTo((u.x+t.x)/2,(u.y+t.y)/2-80,1.12,0,.08);
  try{await K[u.name](u,t,kind,b)}finally{if(kind==='active'){skillCapHide();if(B.tot){B.tot=null;totalHide()}}}if(!b)linkAdd();B.actKind=null;u.v.boost=0;camReset();
  if(kind==='basic'){B.sp=Math.min(5,B.sp+1);u.en=Math.min(100,u.en+20)}else{B.sp--;u.en=Math.min(100,u.en+30)}
  u.acts++;await sleep(220);B.busy=false;R_()
}
function phaseCheck(e){
  while(e.phases.length&&e.hp<=e.maxhp*e.phases[0].at){const ph=e.phases.shift();
    for(const k of ['acts','pat','weak','armor'])if(ph[k]!=null)e[k]=ph[k];
    if(ph.layers!=null){e.lmax=ph.layers;e.v.layers=ph.layers}
    if(ph.atkup)e.st['atkup:phase']=[(stat(e,'atkup:phase')||0)+ph.atkup,99];
    e.v.pi=0;e.v.charge=null;e.v.armorT=0;e.v.phase=(e.v.phase||1)+1;
    if(!FAST){txt(e.x,e.y-150*e.sz,ph.name,'#ff4d8a',30,1600);txt(e.x,e.y-115*e.sz,'จุดอ่อนใหม่: '+WEAK[e.weak][0],'#ffd24d',18,1600);flash('#ff3a8c',.3);shake(12);sfx('break')}}
}
function lootE(e){if(!B.loot)return;const d=EN[e.name];B.loot.exp+=d.exp||0;B.loot.gold+=d.gold||0;if(d.drop&&(e.boss||Math.random()<.5))B.loot.mats[d.drop]=(B.loot.mats[d.drop]||0)+1}
async function enemyAct(e){
  let A;if(e.v.charge){A=e.v.charge;e.v.charge=null}else{A=e.pat[(e.v.pi||0)%e.pat.length];e.v.pi=(e.v.pi||0)+1}
  const P=live('P');if(!P.length)return;
  logf(`${EN[e.name].th} ใช้ ${A.n}`);window.B3D&&B3D.act(e,'enemy');
  if(!FAST)txt(e.x,e.y-125*e.sz,A.n,'#ffb3c0',18,900);
  if(A.k==='charge'){e.v.charge=A.rel;if(!FAST){txt(e.x,e.y-150*e.sz,'กำลังชาร์จ! ใช้ Active/Ultimate ขัดจังหวะ','#49e0ff',17,1600);ring(e.x,e.y-50*e.sz,'#49e0ff',100*e.sz,700,6);sfx('charge');await sleep(500)}R_();return}
  if(A.k==='shield'){const L=A.who==='all'?live('E'):[e];for(const x of L){x.shield=Math.max(x.shield,x.maxhp*A.v);if(!FAST){ring(x.x,x.y-50*x.sz,'#8fe9ff',80*x.sz,500,6);txt(x.x,x.y-95*x.sz,'โล่','#8fe9ff',18)}}if(!FAST)await sleep(450);R_();return}
  let t=P.find(p=>p.st.taunt);
  if(!t){const tot=P.reduce((s,p)=>s+p.aggro,0);let r=Math.random()*tot;t=P[0];for(const p of P){r-=p.aggro;if(r<=0){t=p;break}}}
  const tg=A.k==='aoe'?P:A.k==='blast'?[t,...P.filter(p=>p!==t).slice(0,2)]:[t];
  let m=A.m;const rage=EN[e.name].rage;if(rage&&e.hp<e.maxhp*.5)m*=1+rage;
  if(!FAST){
    if(A.k==='aoe')camTo(500,300,.94,0,.08);else camTo((e.x+t.x)/2,(e.y+t.y)/2-80,1.16,0,.1);
    if(A.k==='aoe'){ring(e.x,e.y-40,e.col,160,500,14);await sleep(300);for(const p of P)ring(p.x,p.y-60,e.col,90,450,10);shake(14);flash(e.col,.3)}
    else{sfx('dash');await tween(e,{ox:(t.x-e.x)*.35,oy:(t.y-e.y)*.45},150);slash(t.x,t.y-95,e.col,-.7,120,280,14);if(A.k==='blast')tg.slice(1).forEach(p=>ring(p.x,p.y-60,e.col,70,400,8))}
  }
  const dk=A.deb&&A.deb[0];
  for(let i=0;i<tg.length;i++){const p=tg[i];const d=await hit(e,p,m*(A.k==='blast'&&i?.5:1),0,{},e.col);p.en=Math.min(100,p.en+10);
    if(d&&dk&&p.alive&&pdebuff(p,dk+':'+e.name,A.deb[1],A.deb[2]))txt(p.x,p.y-170,dk==='dot'?'กัดกร่อน':'ATK↓','#c46bff',16)}
  if(A.cw){e.v.cw=1;if(!FAST)txt(e.x,e.y-150*e.sz,'เปิดช่อง! (Counter Window)','#ffd24d',20,1300)}
  if(!FAST){await tween(e,{ox:0,oy:0},150);camReset()}R_()
}
let waitRes=null;
function waitInput(){return new Promise(r=>waitRes=r)}
async function takeTurn(u){
  await startOfTurn(u);
  if(!u.alive){tick(u);return}
  if(u.v.skip>0){u.v.skip--;if(u.st.bind)u.bindImm=2;if(u.broken){u.broken=false;u.balv=u.balmax}
    txt(u.x,u.y-90*(u.sz||1),u.side==='E'?'ข้ามเทิร์น':'ขยับไม่ได้','#9ab',20);await sleep(450);tick(u);return}
  B.cur=u;R_();
  if(u.side==='P'){
    if(B.auto){await sleep(250);await playerAct(u,autoKind(u))}
    else{
      for(;;){const r=await waitInput();
        if(r.ult){await doUlt(r.ult);if(!live('E').length)break;continue}
        if(r.kind==='active'&&B.sp<1)continue;
        if(B.auto||r.kind==='auto'){await playerAct(u,autoKind(u));break}
        await playerAct(u,r.kind);break}
    }
  }else{await sleep(350);await enemyAct(u)}
  tick(u);B.cur=null
}
function effSpd(u){return u.spd+stat(u,'spdup')-stat(u,'slow')-stat(u,'bound')}
async function runWave(names,id){
  B.E=names.map((n,i)=>mkUnit(n,'E',i));placeE();B.waveN=names;B.field=0;B.fieldT=0;B.target=null;B.round=0;
  B.P.forEach(p=>{p.v.combo=0;p.v.boost=0;p.v.bt=0;p.v.fs=0;p.v.ft=null;p.v.gd=0;p.v.gready=0;p.v.dr=0;p.v.ep=0;p.v.et=null;p.v.se=0});B.chain=0;
  if(!FAST){txt(500,200,`เวฟ ${B.wave+1}/${B.waves.length}`,'#fff',54,1300);const bo=B.E.find(x=>x.boss);if(bo){txt(500,260,EN[bo.name].th+' ปรากฏตัว!','#ff3355',30,1500);flash('#ff3355',.3)}else if(B.tip&&B.wave===0)txt(500,262,'ดูจุดอ่อนใต้ชื่อศัตรู','#ffd24d',20,1500);await sleep(1100)}
  for(;;){
    B.round++;R_();
    if(B.round>60)return false;
    const ord=side=>{const L=live(side).sort((a,b)=>(b.v.first||0)-(a.v.first||0)||effSpd(b)-effSpd(a));L.forEach(u=>u.v.first=0);const out=[];L.forEach(u=>{for(let i=0;i<(side==='E'?u.acts:1);i++)out.push(u)});return out};
    B.queue={P:ord('P'),E:ord('E')};
    const fP=Math.max(0,...B.queue.P.map(effSpd)),fE=Math.max(0,...B.queue.E.map(effSpd));
    let side=fP>=fE?'P':'E';
    while(B.queue.P.length||B.queue.E.length){
      if(!B.queue[side].length)side=side==='P'?'E':'P';
      const u=B.queue[side].shift();R_();
      if(u.alive)await takeTurn(u);
      await ultCheck();
      if(!live('E').length)return true;
      if(!live('P').length)return false;
      side=side==='P'?'E':'P';
      if(B.quit||id!==BID)return null;
    }
  }
}
function newBattle(team,auto,waves){
  B={waves:waves||STAGE,loot:{exp:0,gold:0,mats:{}},stat:{},P:team.map((n,i)=>mkUnit(n,'P',i)),E:[],sp:3,chain:0,field:0,fieldT:0,wave:0,round:0,ultQ:[],auto,busy:false,rounds:0,gp:team.includes('Graviss')?C.Graviss.p:null};
  placeP();return B
}
async function runStage(id){
  let ok=true;
  for(B.wave=0;B.wave<B.waves.length;B.wave++){const r=await runWave(B.waves[B.wave],id);B.rounds+=B.round;if(r===null)return null;if(!r){ok=false;break}await sleep(600)}
  return ok
}
/* fast headless simulation: same rules and kits, no drawing */
async function simulate(team,n=200,waves){
  const keep=B;FAST=true;const out={win:0,rounds:[],dmg:{},heal:{},shd:{},deaths:0};team.forEach(t=>{out.dmg[t]=0;out.heal[t]=0;out.shd[t]=0});
  try{for(let i=0;i<n;i++){newBattle(team,true,waves);const ok=await runStage(BID);if(ok)out.win++;out.rounds.push(B.rounds);B.P.forEach(p=>{out.dmg[p.name]+=p.dmg;out.heal[p.name]+=p.heal;out.shd[p.name]+=p.shd;if(!p.alive)out.deaths++})}}
  finally{FAST=false;B=keep}
  out.win/=n;out.avgRounds=out.rounds.reduce((a,b)=>a+b,0)/n;out.deaths/=n;for(const k in out.dmg){out.dmg[k]/=n;out.heal[k]/=n;out.shd[k]/=n}delete out.rounds;return out
}
