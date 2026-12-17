/* NEXT UNIVERSE – skill practice room (ห้องฝึกสกิล)
   Opened from the character screen ("ลองสกิลทั้งหมดในห้องฝึก", or "▶ ลอง" beside a skill). Works for every hero, owned or not,
   and costs nothing: no stamina, no rewards, no stats. The chosen hero stands in slot 1 with three teammates at 60% HP (so heals,
   shields and team buffs show) against three sturdy training targets that never fight back. After every move SP is refilled,
   the Ultimate is ready again and the targets are healed, so any skill can be used again and again. AUTO plays
   Basic → Active → Ultimate in a loop. The battle screen, 3D scene, kits and skill effects are the real ones from the game. */
const PRAC_E=['GlitchHound','MutantBrute','IronCrawler'],PRAC_HP=40,PRAC_HINT='ห้องฝึกสกิล · กดสกิลซ้ำได้ไม่จำกัด · AUTO เล่นวนทุกสกิล · ✕ กลับหน้าตัวละคร';
let PRAC=null;
function pracSkills(n){const c=C[n],L=['Basic','Active','Passive','Ultimate'];
  return `<b>ห้องฝึก · ${n}</b>${c.cls} · ${c.role}`+[0,1,3,2].map(i=>`<span class="pk"><em>${L[i]}</em>${c.sk[i].n} — ${c.sk[i].d}</span>`).join('')}
async function startPractice(n,first){
  if(!C[n])return;ensureSave();audioInit();if(typeof stop3d==='function')stop3d();
  const mates=[...team,...(SAVE.owned||[]),...NAMES].filter((x,i,a)=>x!==n&&C[x]&&a.indexOf(x)===i).slice(0,3);
  const id=++BID;waitRes=null;PRAC={n,tab:HV.tab,id};
  show('battle');$('result').classList.add('hide');
  newBattle([n,...mates],false,[PRAC_E]);B.practice=true;B.loot=null;B.stat=null;B.recorded=1;B.wave=0;B.round=1;
  B.E=PRAC_E.filter(k=>EN[k]).map((k,i)=>mkUnit(k,'E',i));placeE();B.waveN=B.E.map(e=>e.name);
  B.E.forEach(e=>{e.hp=e.maxhp=e.maxhp*PRAC_HP;e.acts=0});
  B.P.forEach((p,i)=>{if(i){p.hp=Math.round(p.maxhp*.6);p.en=0}});
  const u=B.P[0];B.target=B.E[Math.floor(B.E.length/2)]||null;
  parts=[];texts=[];beams=[];cam.x=cam.tx=VC0;cam.y=cam.ty=VC1;cam.z=cam.tz=1;cam.r=cam.tr=0;slowF=1;freeze=0;
  $('auto').classList.remove('on');document.querySelector('#battle .hint').textContent=PRAC_HINT;
  $('tip').innerHTML=pracSkills(n);$('tip').classList.remove('hide');clearTimeout(tipT);tipT=setTimeout(()=>$('tip').classList.add('hide'),9000);
  const refill=()=>{B.sp=5;u.en=100;u.hp=u.maxhp;u.v.skip=0;if(u.name==='Veyra')u.v.hit=0;
    for(const p of B.P)if(p!==u){p.v.skip=0;if(!p.alive||p.hp>p.maxhp*.97){p.alive=true;p.hp=Math.round(p.maxhp*.6)}/* topped-up teammates drop back so the next heal shows */if(p.en>=100)p.en=0}
    for(const e of B.E){if(!e.alive){e.alive=true;e.hf=0}e.hp=e.maxhp;if(e.broken){e.broken=false;e.balv=e.balmax}e.v.skip=0}};
  const AUTO=['basic','active','ult'];let ai=0;
  await sleep(500);
  while(id===BID&&!B.quit){
    refill();B.cur=u;R_();
    let r=null;
    if(first){r=first==='ult'?{ult:u}:{kind:first};first=null}
    else if(B.ultQ.length){B.ultQ.length=0;r={ult:u}}
    else if(B.auto){await sleep(500);const k=AUTO[ai++%3];r=k==='ult'?{ult:u}:{kind:k}}
    else r=await waitInput();
    if(id!==BID||B.quit)return;
    if(!r)continue;
    if(r.kind==='auto'){B.auto=true;continue}
    if(r.ult)await doUlt(u);else await playerAct(u,r.kind==='active'?'active':'basic');
    if(id!==BID||B.quit)return;
    /* statuses count down as if a round passed, so buffs, debuffs and damage over time can be seen working */
    B.round++;for(const e of B.E)if(e.alive)await startOfTurn(e);B.P.forEach(tick);B.E.forEach(tick);
    await sleep(350)}
}
function endPractice(){const P=PRAC;PRAC=null;if(B){B.quit=true;B.auto=false}BID++;const w=waitRes;waitRes=null;if(w)w(null);/* lets the practice loop finish */$('tip').classList.add('hide');
  document.querySelector('#battle .hint').textContent=HINT0;show('hub');if(typeof drawHub==='function')drawHub();if(P)openHeroPg(P.n,P.tab)}
const HINT0=document.querySelector('#battle .hint').textContent;
/* the battle screen shows "ห้องฝึกสกิล" in place of the wave counter, and ✕ goes back to the character screen */
{const render0=render;render=function(){render0();if(B&&B.practice)$('wave').innerHTML=`ห้องฝึกสกิล<small>${B.P[0].name}</small>`}}
{const quit0=$('quit').onclick;$('quit').onclick=e=>{if(B&&B.practice){endPractice();return}quit0&&quit0(e)}}
document.addEventListener('click',e=>{const el=e.target.closest('#pgHero [data-try]');if(!el)return;const k=el.dataset.try;startPractice(HV.n,k==='all'?null:k)});
window.__nu&&(window.__nu.practice=startPractice);
