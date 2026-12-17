/* battle layout: enemy row centre moved from (765,~330) to (500,~260) for the behind-the-team view */
const EXo=-265,EYo=-70;
/* NEXT UNIVERSE – skills of the 15 heroes: rules call core.js, looks call fx.js. Numbers: data/characters.json (u.p) */
const K={};
const H_=o=>({x:o.x+(o.ox||0),y:o.side==='P'?o.y+(o.oy||0)+(o.jy||0)-95:o.y+(o.oy||0)-55*(o.sz||1)});
/* where a hero's shots start: chest height (heroes face up the field now, so no sideways offset) */
const P_=u=>({x:u.x+(u.ox||0),y:u.y+(u.oy||0)+(u.jy||0)-112});
const PP=o=>{if(!FAST)parts.push(o)};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const randE=()=>{const e=live('E');return e.length?pick(e):null};
function healFx(p,amt){if(FAST)return;sfx('heal');ring(p.x,p.y-60,'#4dff9a',70,600,6);for(let i=0;i<10;i++)PP({plus:1,x:p.x+rnd(-40,40),y:p.y-rnd(0,120),vx:0,vy:-1.2,l:800,m:800,s:6,c:'#4dff9a'});txt(p.x,p.y-180,'+'+Math.round(amt).toLocaleString(),'#4dff9a',22)}
function icon(u,k,big=60,snd){popImg(ICON[u.name][k],u.x+(u.ox||0),u.y-240,big,900,0,snd||'heal')}
function pillar(x,col,w=40,life=500){beam(x,-60,x,560,col,w,life)}
function chain(a,b,col){if(FAST)return;beam(a.x,a.y,b.x,b.y,col,5,500,.15);const n=8;for(let i=1;i<n;i++){const k=i/n;PP({ring:1,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,r0:4,r1:9,l:500,m:500,c:col,w:3})}}
function allies(){return live("P")}
/* 3D helpers (do nothing in 2D or fast mode): a Studio effect from vfx/<name>.json, and waiting for the hero's swing to land */
const on3=()=>!FAST&&window.B3D&&B3D.on&&B3D.fx&&B3D.fx.nu;
function nu3(name,u,tt,all){if(!on3())return null;return B3D.fx.nu.play(name,u,tt,{targets:all?live(tt?tt.side:'E'):undefined}).catch(e=>console.error('nu',name,e))}
function swing(u,kind,i){return on3()&&B3D.waitHit?B3D.waitHit(u,kind,i):null}
function cue3(u,name,t){if(!FAST&&window.B3D&&B3D.cue)B3D.cue(u,name,t)}
async function aoeHits(u,mult,bal,o,col,each){for(const e of live('E')){await hit(u,e,mult,bal,o,col);if(each)each(e)}}
async function kaelLuck(u){if(Math.random()<u.p.luck){popImg(ICON.Kael[2],u.x,u.y-235,58,1100);const r=Math.floor(Math.random()*3);cue3(u,['atk','heal','gauge'][r]);if(r===0){u.st['atkup:kael']=[.15,2];txt(u.x,u.y-280,'Lucky! ATK+15%','#ffd34d',20)}else if(r===1){u.hp=Math.min(u.maxhp,u.hp+.08*u.maxhp);txt(u.x,u.y-280,'Lucky! ฟื้น HP','#4dff9a',20)}else{u.en=Math.min(100,u.en+15);txt(u.x,u.y-280,'Lucky! เกจ +15','#ffcc4d',20)}}}
/* Randomizer Burst arsenal. Numbers are per hit, as a share of ATK. RB_FIN: extra on the last weapon. */
const RB_W=['sword','pistol','axe','hammer','spear'],RB_FIN=1.5,LILK='#fff3c4';
const RB_2D={sword:'sword',pistol:'pistol',axe:'fireball',hammer:'hammer',spear:'lightning'};
const RB_DMG={
  sword:(u,t,m,b)=>hit(u,t,1.1*m,15,{b},LILK),
  pistol:(u,t,m,b)=>hit(u,t,.45*m,5,{b},LILK),/* twice */
  axe:async(u,t,m,b)=>{const ns=neighbors(t);await hit(u,t,.8*m,10,{b},LILK);for(const n of ns)await hit(u,n,.4*m,5,{b},LILK)},
  hammer:(u,t,m,b)=>hit(u,t,1.1*m,20,{b},LILK),
  spear:(u,t,m,b)=>hit(u,t,.35*m,4,{b},LILK)/* three bolts on random enemies */};
const hitK=(...a)=>hit(...a);
K.Kael=async(u,t,kind,b)=>{
  const PUR=C.Kael.c,LIL='#fffbe0';
  const w8=async(w,tt,m=1)=>{if(!tt||!tt.alive)return;const H=H_(tt),Pp=P_(u);const hit=(a,t,k,bal,o,c)=>hitK(a,t,k*m,bal,o,c);
    if(w==='sword'){await flyW(Pp,H,'sword',220);crescent(H.x,H.y,PUR,1.1);await hit(u,tt,1.1,15,{b},LIL)}
    else if(w==='gun'){PP({weap:1,kind:'gun',x:Pp.x+20,y:Pp.y,rot:Math.atan2(H.y-Pp.y,H.x-Pp.x),l:500,m:500,c:LIL,s:1});beam(Pp.x,Pp.y,H.x,H.y,PUR,5,180);await hit(u,tt,.9,10,{cb:.2,b},LIL)}
    else if(w==='magic'){await proj(Pp,H,PUR,11,260);ring(H.x,H.y,PUR,60);await hit(u,tt,1,10,{b},LIL);u.en=Math.min(100,u.en+5)}
    else if(w==='pistol'){PP({weap:1,kind:'gun',x:Pp.x+20,y:Pp.y,rot:Math.atan2(H.y-Pp.y,H.x-Pp.x),l:600,m:600,c:LIL,s:1});for(let i=0;i<2;i++){beam(Pp.x+60,Pp.y,H.x,H.y,PUR,4,120);await hit(u,tt,.45,5,{b},LIL);await sleep(90)}}
    else if(w==='fireball'){const ns=neighbors(tt);await flyW(Pp,H,'axe',260);ring(H.x,H.y,PUR,110,500,10);burst(H.x,H.y,LIL,30,6);await hit(u,tt,.8,10,{b},LIL);for(const n of ns)await hit(u,n,.4,5,{b},LIL)}
    else if(w==='hammer'){await flyW({x:H.x-40,y:-40},{x:H.x,y:H.y-10},'hammer',240);crescent(H.x,H.y,'#fff',.8);shake(9);await hit(u,tt,1.1,20,{b},LIL)}
    else if(w==='lightning'){for(let i=0;i<3;i++){const e=live('E');if(!e.length)break;const r=e[Math.floor(Math.random()*e.length)];beam(H_(r).x,-20,H_(r).x,H_(r).y,PUR,7,260,1);await hit(u,r,.35,4,{b},LIL);await sleep(80)}}
    await sleep(110)};
  if(kind==='basic'){const w=['sword','gun','magic'][Math.floor(Math.random()*3)];
    /* 3D Lucky Strike: a small rift by the shoulder gives up one weapon for one blow (magic: an orb) */
    const V3=on3()&&B3D.fx.kael&&B3D.fx.kael.lucky?B3D.fx.kael:null;
    if(V3){let ok=false;try{txt(u.x,u.y-285,'Lucky Strike · '+{sword:'ดาบ',gun:'ปืน',magic:'เวท'}[w],'#ffd34d',19,900);
      if(w==='magic'){const pr=nu3('kael_lucky_orb',u,t);if(B3D.fx.pose)B3D.fx.pose(u,'magic',1.5);await sleep(800);await hit(u,t,1,10,{b},LIL);u.en=Math.min(100,u.en+5);await pr}
      else await V3.lucky(u,w==='gun'?'pistol':'sword',t,(tt,s)=>s?null:w==='gun'?hit(u,tt,.9,10,{cb:.2,b},LIL):hit(u,tt,1.1,15,{b},LIL));ok=true}
      catch(e){console.error(e);window.nuErr&&nuErr('skill: '+e.message);ok=true}if(ok)return}
    if(w==='sword'){await lunge(u,t,.55);crescent(H_(t).x,H_(t).y,PUR,1.3);await hit(u,t,1.1,15,{b},LIL);await back(u)}else await w8(w,t)}
  else if(kind==='active'){
    /* Randomizer Burst: 3 different weapons from the arsenal, each with its own hits; the last one hits harder */
    const pick3=RB_W.slice().sort(()=>Math.random()-.5).slice(0,3);
    const V3=!FAST&&window.B3D&&B3D.on&&B3D.fx?B3D.fx.kael:null;
    let done3=false;if(V3)try{txt(u.x,u.y-290,'Randomizer Burst!','#ffd34d',22,1100);B.tot={v:0};
      await V3.summon(u,pick3,tgt());let moved=false;
      for(let i=0;i<3;i++){const tt=tgt();if(!tt)break;const fin=i===2,m=fin?RB_FIN:1;
        if(fin){V3.dash(u,.6);await tween(u,{ox:(tt.x-u.x)*.8,oy:(tt.y-u.y)*.62+45},300);moved=true}
        await V3.ready(u,i);if(fin){txt(H_(tt).x,H_(tt).y-150,'FINAL STRIKE!','#ffd34d',26,1000);V3.finale(u,tt)}
        await V3.strike(u,i,pick3[i],tt,fin,(t,k)=>RB_DMG[pick3[i]](u,t,m,b,k,tt));
        if(fin){V3.boom(tt);await sleep(350)}}
      B.tot=null;totalHide();V3.end(u);if(moved){V3.dash(u,.45);await tween(u,{ox:0,oy:0},340)}await sleep(150);done3=true}catch(e){console.error(e);B.tot=null;u.ox=0;u.oy=0;window.nuErr&&nuErr('skill: '+e.message);done3=true}
    if(!done3){popImg(ICON.Kael[1],u.x+u.ox,u.y-230,64,800,.25,'dice');txt(u.x,u.y-275,'Randomizer!',PUR,20);await sleep(380);
      for(let i=0;i<3;i++){const tt=tgt();if(!tt)break;await w8(RB_2D[pick3[i]],tt,i===2?RB_FIN:1)}}
    await kaelLuck(u)}
  else{
    /* 3D: cinematic Fortune's Arsenal (kael_ult3d.js). Per enemy: blade .5 + rifle .5 + pistol shots .25 each + coin .2 + finale 1.0 (× ATK) */
    const U3=!FAST&&window.B3D&&B3D.on&&B3D.fx&&B3D.fx.kael&&B3D.fx.kael.ult?B3D.fx.kael.ult:null;
    if(U3){let ok=false;try{B.tot={v:0};await U3(u,{foes:()=>live('E'),hit:(e,m)=>e&&e.alive?hit(u,e,m,8,{b},'#ffd34d'):null});ok=true}
      catch(e){console.error(e);window.nuErr&&nuErr('ult: '+e.message)}B.tot=null;totalHide();if(ok){await kaelLuck(u);return}}
    const cX=500,cY=250;dark=.8;camTo(cX,cY,1.55,0,.18);popImg(ICON.Kael[3],cX,cY,120,2600,0,'chest');await sleep(300);flash('#ffcc4d',.35);
    for(let i=0;i<24;i++){const a=i*.2618;beam(cX,cY,cX+Math.cos(a)*600,cY+Math.sin(a)*600,i%2?'#ffcc4d':PUR,6,700)}burst(cX,cY,'#ffcc4d',50,9,4,900);ring(cX,cY,'#ffcc4d',260,800,12);shake(8);await sleep(250);
    camTo(500,300,.92,.03,.1);for(let i=0;i<10;i++){const a=-2.9+i*.3;PP({weap:1,kind:WK[i%6],x:cX,y:cY,rot:a,vx:Math.cos(a)*4.5,vy:Math.sin(a)*4.5,l:650,m:650,c:i%2?'#ffd34d':LIL,s:1.4})}await sleep(550);
    for(let i=0;i<6;i++){const tt=tgt();if(!tt)break;camTo(H_(tt).x-40,H_(tt).y,1.18+i*.03,i%2?.02:-.02,.12);if(Math.random()<.5){await flyW({x:cX,y:cY-60},H_(tt),WK[i%6],200,'#ffd34d');crescent(H_(tt).x,H_(tt).y,i%2?'#ffd34d':PUR,1);await hit(u,tt,.9,8,{b},'#ffd34d')}
      else{for(const e of live('E'))for(let j=0;j<2;j++)PP({weap:1,kind:WK[(i+j)%6],x:H_(e).x+rnd(-30,30),y:H_(e).y-260,rot:1.57,vx:0,vy:16,l:300,m:300,c:'#ffd34d',s:1.2});await sleep(300);for(const e of live('E'))burst(H_(e).x,H_(e).y,'#ffd34d',14,6);shake(6);for(const e of live('E'))await hit(u,e,.5,4,{b},'#ffd34d')}await sleep(90)}
    dark=0;await kaelLuck(u)}
};
K.Veyra=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c;let cb=0,cd=0;
  /* Eagle Eye: shots on the same target build Focus (up to 3); each shot gets the bonus of the Focus built before it, and a full Focus is spent */
  const fs=u.v.ft===t?(u.v.fs||0):0,fk=fs/3;cb=P.fcr*fk;cd=P.fcd*fk;
  if(fs>=3){u.v.fs=0;u.v.ft=null;if(!FAST){icon(u,2,48);txt(u.x,u.y-285,'Eagle Eye!',c,18);cue3(u,'eagle',t)}}
  else{u.v.fs=fs+1;u.v.ft=t;if(!FAST){txt(u.x,u.y-285,'Focus '+u.v.fs+'/3',c,16,700);cue3(u,'focus',t)}}
  const o={b,cb,cd};
  if(kind==='basic'){if(on3()){await swing(u,'basic');nu3('veyra_shot',u,t);await sleep(220)}else{await sleep(120);beam(P_(u).x,P_(u).y,H_(t).x,H_(t).y,c,5,180)}burst(H_(t).x,H_(t).y,'#fff',16,6);await hit(u,t,P.b,10,o,c)}
  else if(kind==='active'){const r=rightOf(t);if(on3()){await swing(u,'active');nu3('veyra_pierce',u,t);await sleep(520)}else{burst(P_(u).x,P_(u).y,c,20,3,3,500);await sleep(260)}if(!on3()){/* pierce: straight through the target and out the far side */const a=P_(u),h=H_(t),ex=a.x+(h.x-a.x)*2.6,ey=a.y+(h.y-a.y)*2.6;beam(a.x,a.y,ex,ey,c,20,480);beam(a.x,a.y,ex,ey,'#fff',6,480)}shake(7);
    await hit(u,t,P.a,20,o,c);if(debuff(t,'defdown:veyra',P.def,2))txt(H_(t).x,H_(t).y-90,'DEF↓',c,16);for(const x of r){if(on3())nu3('kairo_fist',u,x);await hit(u,x,P.a2,10,o,c)}}
  else{/* Final Lockdown: back-step, lock every foe, 4 burst volleys (P.u×.25 in all), then a piercing round (P.u×.75); Bind chance on the last */
    const vol=P.u*.25/4,fin=P.u*.75,RED='#ff2a3c';
    const bindAll=()=>{let any=false;for(const e of live('E'))if(debuff(e,'bind',1,1,P.bind)){any=true;txt(H_(e).x,H_(e).y-110,'หยุดนิ่ง',c,20)}if(any)sfx('bind')};
    const volley=()=>Promise.all(live('E').map(e=>hit(u,e,vol,4,o,c))),final=()=>Promise.all(live('E').map(e=>hit(u,e,fin,20,o,c))).then(bindAll);
    /* 3D: Studio effect vfx/veyra_final_lockdown.json with her motion and camera (veyra_ult3d.js); hits 0–3 volleys, 4 the final round */
    const U3=!FAST&&window.B3D&&B3D.on&&B3D.fx&&B3D.fx.veyra?B3D.fx.veyra.ult:null;
    if(U3){let dealt=false,ok=false;try{B.tot={v:0};
      await U3(u,{foes:()=>live('E'),main:t,move:(to,ms)=>tween(u,to,ms),cue:n=>sfx(VEYRA_SFX[n]||n),hit:i=>{dealt=true;return i<4?volley():final()}});ok=true}
      catch(e){console.error(e);window.nuErr&&nuErr('ult: '+e.message)}B.tot=null;totalHide();if(ok||dealt){await back(u);return}}
    /* 2D */
    await tween(u,{oy:45},300);sfx('charge');const L=live('E').slice().sort((a,b)=>a.x-b.x);
    for(const e of L){ring(H_(e).x,H_(e).y,RED,52,1500,3);sfx('lock');await sleep(170)}
    for(let i=1;i<L.length;i++)beam(H_(L[i-1]).x,H_(L[i-1]).y,H_(L[i]).x,H_(L[i]).y,RED,2,1100);
    for(let v=0;v<4;v++){for(const e of live('E'))beam(P_(u).x,P_(u).y,H_(e).x+rnd(-12,12),H_(e).y+rnd(-12,12),'#fff3e8',3,120);sfx('shot');await volley();await sleep(140)}
    sfx('charge');burst(P_(u).x,P_(u).y,RED,24,3,3,700);await sleep(650);sfx('snipe');flash('#fff',.45);
    for(const e of live('E')){const a=P_(u),h=H_(e),ex=a.x+(h.x-a.x)*1.5,ey=a.y+(h.y-a.y)*1.5;beam(a.x,a.y,ex,ey,'#ff1e3c',22,520);beam(a.x,a.y,ex,ey,'#fff',7,520);burst(h.x,h.y,RED,30,8,4,700)}shake(16);
    await final();await sleep(300);await back(u)}
};
const VEYRA_SFX={windup:'charge',lock:'lock',shot:'shot',charge:'charge',fire:'snipe',impact:'boom'};
/* Genetic Adaptation: every beast hit adds Genetic Data; at full the next summon comes out stronger */
function bioData(u,n=1){if(u.v.gready)return;u.v.gd=Math.min(u.p.g,(u.v.gd||0)+n);if(u.v.gd>=u.p.g){u.v.gready=1;cue3(u,'gene_full');if(!FAST)txt(u.x,u.y-270,'Genetic Data พร้อม','#e6ff7a',18,1000)}else cue3(u,'gene')}
function bioBoost(u){if(!u.v.gready)return 0;u.v.gready=0;u.v.gd=0;if(!FAST)txt(u.x,u.y-285,'Genetic Adaptation!','#e6ff7a',20,1000);return u.p.gb}
K.Biozen=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Gene Shot: flick one bio round from the card */
    await swing(u,'basic');if(D3){nu3('biozen_shot',u,t);await sleep(420)}else{await proj(P_(u),H_(t),c,9,240);burst(H_(t).x,H_(t).y,c,18,6)}await hit(u,t,P.b,10,{b},c)}
  else if(kind==='active'){/* Hybrid Beast: a hybrid rises from the ground, claws twice and bites */
    const gb=bioBoost(u),bb=b+gb;await swing(u,'active');
    if(D3){nu3('biozen_beast',u,t);await sleep(600)}else{for(let i=0;i<3;i++)ring(H_(t).x,H_(t).y+40,c,60+i*25,800,4);await sleep(300)}
    const parts=[.25,.25,.5],gap=[150,170,0];
    for(let i=0;i<3;i++){if(!t.alive)break;if(!D3)slash(H_(t).x,H_(t).y,i===2?'#e6ff7a':c,i%2?.7:-.7,180,300,i===2?22:14);await hit(u,t,P.a*parts[i],i===2?16:6,{b:bb},c);bioData(u);if(gap[i])await sleep(gap[i])}
    await sleep(D3?300:0)}
  else{/* Ultimate Chimera: the cards fuse into a chimera that strikes every foe, then slams */
    const gb=bioBoost(u),bb=b+gb;if(D3){if(B3D.fx.pose)B3D.fx.pose(u,'ult',1);nu3('biozen_chimera',u,t,true);await sleep(900)}
    else{for(let i=0;i<60;i++){const k=i/60;PP({x:620+k*260+Math.sin(k*18)*20,y:420-k*280,vx:0,vy:0,l:900,m:900,s:5,c:i%2?c:'#d7ff5a',g:0})}popImg(ICON.Biozen[3],765+EXo,220+EYo,110,1300,0,'chest');await sleep(500)}
    const gaps=[300,250,550];
    for(let k=0;k<3;k++){for(const e of live('E')){if(!D3)burst(H_(e).x,H_(e).y,c,14,5);await hit(u,e,P.u*.2,6,{b:bb},c)}bioData(u);await sleep(D3?gaps[k]:80)}
    if(!D3){flash(c,.4);for(const e of live('E'))ring(H_(e).x,H_(e).y,c,160,700,14)}shake(16);
    await aoeHits(u,P.u*.4,18,{b:bb},c);await sleep(D3?600:0)}
};
/* Rabbit Reflex: a dodge gives Rinael a burst of speed for the next action */
function rinReflex(u){buff(u,'spdup:reflex',u.p.rspd,1);cue3(u,'reflex');if(!FAST){PP({after:1,n:u.name,x:u.x+(u.ox||0)-30,y:u.y,l:260,m:260});txt(u.x,u.y-250,'Rabbit Reflex SPD↑','#ff8fe0',18,900)}}
K.Rinael=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Hero Spear: crouch, drive one straight thrust, pull back */
    await lunge(u,t,.6);await swing(u,'basic');if(D3){nu3('rinael_thrust',u,t);await sleep(200)}else crescent(H_(t).x,H_(t).y,c,1);await hit(u,t,P.b,12,{b},c);await sleep(D3?200:0);await back(u)}
  else if(kind==='active'){/* Spiral Wave: spin the spear, three wind crescents, then a piercing burst through the line */
    await lunge(u,t,.55);
    for(let i=0;i<3;i++){if(!t.alive)break;await swing(u,'active',i);if(D3)nu3('rinael_crescent',u,t);else crescent(H_(t).x,H_(t).y,i%2?'#fff':c,1.1);await hit(u,t,P.a*.2,8,{b},c)}
    if(t.alive){if(D3){nu3('rinael_spiral',u,t,true);await sleep(400)}else{crescent(H_(t).x,H_(t).y,'#fff',1.5);crescent(H_(t).x,H_(t).y,c,1.3)}shake(9);
      const ns=neighbors(t);await hit(u,t,P.a*.4,18,{b},c);for(const n of ns)await hit(u,n,P.a*.2,6,{b},c)}
    await sleep(D3?300:0);await back(u)}
  else{/* Seven Color Cascade: leap, hang, dive down; seven rings of colour roll across the field */
    const rb=['#ff3b6b','#ff9a3b','#ffe14a','#5bff8a','#4fc3ff','#5b6bff','#c55bff'];
    if(D3){if(B3D.fx.pose)B3D.fx.pose(u,'ult',1.05);nu3('rinael_cascade',u,t,true);await sleep(600)}
    else{await tween(u,{jy:-110},220);popImg(ICON.Rinael[3],765+EXo,210+EYo,170,1600,0,'chest');await sleep(450);await tween(u,{jy:0},160)}
    for(let w=0;w<7;w++){if(!D3)for(const e of live('E'))pillar(H_(e).x,rb[w],30,260);shake(w===6?14:4);for(const e of live('E'))await hit(u,e,P.u,w===6?12:4,{b},rb[w]);await sleep(D3?110:70)}
    await sleep(D3?600:0)}
};
K.Dargan=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Heavy Slash: two hands, overhead, straight down */
    await lunge(u,t);await swing(u,'basic');if(D3)nu3('dargan_heavy',u,t);else{crescent(H_(t).x,H_(t).y,c,1.2)}shake(7);await hit(u,t,P.b,15,{b},c);await sleep(D3?260:0);await back(u)}
  else if(kind==='active'){/* Breaker Edge: a full horizontal swing that breaks armour (DEF down) and Balance */
    if(!D3){ring(u.x,u.y-90,c,130,700,12);burst(u.x,u.y-90,c,40,6,4,900);popImg(ICON.Dargan[1],u.x,u.y-240,70,800);await sleep(350)}
    await lunge(u,t);await swing(u,'active');if(D3){nu3('dargan_breaker',u,t);await sleep(170)}else slash(H_(t).x,H_(t).y,c,0,230,380,24);shake(10);
    await hit(u,t,P.a,P.abal,{b},c);if(t.alive&&debuff(t,'defdown:dargan',P.adef,2))txt(H_(t).x,H_(t).y-90,'เกราะแตก DEF↓',c,17);await sleep(D3?320:0);await back(u)}
  else{/* Highlander Execution: step in, raise the blade, charge, one finishing blow on one target */
    if(!D3){dark=.7;for(let i=0;i<5;i++)chain({x:rnd(500,1000),y:-40},H_(t),c);popImg(ICON.Dargan[3],H_(t).x,H_(t).y-150,110,1400,0,'chest');await sleep(500)}
    await lunge(u,t,.7);await swing(u,'ult');
    if(D3){nu3('dargan_exec',u,t);await sleep(80)}else{flash('#fff',.6);slash(H_(t).x,H_(t).y-20,'#fff',1.45,330,520,42);slash(H_(t).x,H_(t).y-20,c,1.45,310,520,26)}shake(22);
    await hit(u,t,P.u,50,{b},c);if(debuff(t,'bind',1,1,P.bind))txt(H_(t).x,H_(t).y-120,'อัมพาต',c,22);await sleep(D3?650:0);await back(u)}
};
K.Kairo=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  const punch=async(m,bal,tt=t)=>{if(D3)nu3('kairo_fist',u,tt);else burst(H_(tt).x+rnd(-20,20),H_(tt).y+rnd(-20,20),c,10,5);await hit(u,tt,m,bal,{b},c);await sleep(45)};
  await lunge(u,t,.65);
  if(kind==='basic'){/* Iron Fist: one straight punch from guard */await swing(u,'basic');if(!D3)beam(H_(t).x-70,H_(t).y,H_(t).x+20,H_(t).y,c,10,160);await punch(P.b,12)}
  else if(kind==='active'){/* Meteor Combo: body, head, body, then a jumping overhead hammer fist (P.a in all) */
    for(let i=0;i<3;i++){if(!t.alive)break;await swing(u,'active',i);if(D3&&B3D.fx.dashFx&&i===1)B3D.fx.dashFx(u,.35,c);await punch(P.a*.15,4)}
    if(t.alive){await swing(u,'active',3);if(D3)nu3('kairo_meteor',u,t);await tween(u,{jy:-70},120);if(!D3){crescent(H_(t).x,H_(t).y-20,c,1.3);crescent(H_(t).x,H_(t).y-20,'#fff',.9)}
      await tween(u,{jy:0},110);shake(10);await hit(u,t,P.a*.55,28,{b},c);await sleep(D3?280:0)}}
  else{/* Dragon Fist Overdrive: a long chain of punches, then the dragon fist bursts over every foe */
    for(let i=0;i<12;i++){if(!t.alive)break;if(i%3===0)PP({after:1,n:u.name,x:u.x+u.ox+rnd(-30,30),y:u.y+u.oy,l:300,m:300});if(D3&&i%4===0&&B3D.fx.dashFx)B3D.fx.dashFx(u,.3,c);await punch(P.u,4)}
    if(D3){if(B3D.fx.pose)B3D.fx.pose(u,'punch',1.1);nu3('kairo_dragon',u,t,true);await sleep(1000)}
    else{flash(c,.4);for(const e of live('E')){ring(H_(e).x,H_(e).y,c,170,600,14);burst(H_(e).x,H_(e).y,'#bfe6ff',26,8)}}
    shake(18);for(const e of live('E'))await hit(u,e,P.u2,10,{b},c);await sleep(D3?500:0)}
  await back(u)
};
/* Master Strategist: whenever Azhara's control or weakening sticks, she gains Ultimate gauge (once per action) */
function azStrat(u,ok){if(!ok||u.v.azs)return;u.v.azs=1;u.en=Math.min(100,u.en+u.p.gain);cue3(u,'strategist');if(!FAST)txt(u.x,u.y-275,'Master Strategist +'+u.p.gain,'#ffcc4d',17,900)}
K.Azhara=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();u.v.azs=0;
  if(kind==='basic'){/* Key Shot: a key builds in the air and flicks at the target */
    await swing(u,'basic');if(D3){nu3('azhara_key',u,t);await sleep(360)}else{await proj(P_(u),H_(t),c,9,240);ring(H_(t).x,H_(t).y,c,50,500,4)}await hit(u,t,P.b,10,{b},c)}
  else if(kind==='active'){/* Justice Ray: a weapon called from a portal fires one beam through the line */
    const ns=neighbors(t);if(!D3){for(let i=0;i<3;i++)ring(P_(u).x,P_(u).y,c,40+i*20,700,4);await sleep(300)}
    await swing(u,'active');if(D3){nu3('azhara_ray',u,t,true);await sleep(550)}else{beam(P_(u).x,P_(u).y,H_(t).x+260,H_(t).y,'#fff',10,500);beam(P_(u).x,P_(u).y,H_(t).x+260,H_(t).y,c,22,500)}shake(8);
    await hit(u,t,P.a,20,{b},c);if(t.alive){const a1=debuff(t,'slow:az',P.aspd,2),a2=debuff(t,'defdown:az',P.adef,2);if(a1||a2)txt(H_(t).x,H_(t).y-110,'SPD↓ DEF↓',c,16);azStrat(u,a1||a2)}
    for(const n of ns)await hit(u,n,P.a*.5,8,{b},c);await sleep(D3?300:0)}
  else{/* Key of Dominion: keys ring the field, chains lock every foe, a great door opens and fires */
    if(D3){if(B3D.fx.pose)B3D.fx.pose(u,'ult',1);nu3('azhara_dominion',u,t,true);await sleep(1150)}
    else{for(let i=0;i<4;i++)ring(765+EXo,330+EYo,i%2?'#ffcc4d':c,180+i*50,1200,6);for(const e of live('E'))popImg(ICON.Azhara[3],H_(e).x,H_(e).y-120,70,1200,0,'chest');await sleep(600);flash('#fff',.5);for(const e of live('E'))pillar(H_(e).x,c,60,600)}
    shake(14);let any=0;
    await aoeHits(u,P.u,20,{b},c,e=>{if(debuff(e,'vuln:az',P.vuln,2))any=1;if(debuff(e,'bind',1,1,P.bind)){any=1;txt(H_(e).x,H_(e).y-120,'ถูกล็อก','#ffcc4d',20)}});azStrat(u,any);await sleep(D3?500:0)}
};
/* Monster Resilience: Bombo turns into battle form after an Active or Ultimate: a shield, and the next hit is softened */
function bomboArmor(u){giveShield(u,u,u.maxhp*u.p.sh);u.v.dr=1;cue3(u,'armor');if(!FAST)txt(u.x,u.y-265,'Monster Resilience','#ffa060',18,900)}
K.Bombo=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  const boom=(x,y,r=100)=>{ring(x,y,c,r,450,10);ring(x,y,'#ffd34d',r*.6,350,6);burst(x,y,c,26,7);burst(x,y,'#ffd34d',14,5)};
  if(kind==='basic'){/* Cannon Pop: one round, the blast catches the foes beside it */
    const ns=neighbors(t);if(D3){nu3('bombo_pop',u,t);await sleep(440)}else{await proj(P_(u),H_(t),'#1a1a1a',13,340,90);boom(H_(t).x,H_(t).y)}shake(6);await hit(u,t,P.b,12,{b},c);for(const n of ns)await hit(u,n,P.b/2,6,{b},c)}
  else if(kind==='active'){/* Bombing Parade: hop up and rain bombs in waves, the last one biggest */
    if(D3){nu3('bombo_parade',u,t,true);await tween(u,{jy:-60},260);await sleep(200);await tween(u,{jy:0},220)}
    const parts=[.3,.3,.4],gap=D3?[0,380,520]:[0,200,200];
    for(let k=0;k<3;k++){if(gap[k])await sleep(gap[k]);if(!D3){for(const e of live('E'))proj(P_(u),H_(e),'#1a1a1a',11,300,150);await sleep(FAST?0:300);for(const e of live('E'))boom(H_(e).x,H_(e).y,k===2?140:100)}shake(k===2?12:6);
      await aoeHits(u,P.a*parts[k],k===2?9:4,{b},c,k===2?e=>debuff(e,'defdown:bomb',P.adef,2):null)}
    bomboArmor(u);await sleep(D3?300:0)}
  else{/* Total Annihilation: full monster form, weapon pods fire a barrage, then one huge bomb */
    if(D3){nu3('bombo_total',u,t,true);await sleep(950)}else{await sleep(200);popImg(ICON.Bombo[3],765+EXo,240+EYo,150,1300,0,'chest');await sleep(400)}
    for(let k=0;k<2;k++){if(!D3)for(const e of live('E'))boom(H_(e).x+rnd(-30,30),H_(e).y+rnd(-20,20),90);shake(6);await aoeHits(u,P.u*.15,6,{b},c);await sleep(D3?(k?700:420):150)}
    if(!D3){flash('#fff',.7);for(let i=0;i<10;i++)boom(rnd(600+EXo,950+EXo),rnd(220+EYo,440+EYo),rnd(90,180));ring(765+EXo,330+EYo,'#fff',360,800,20)}shake(24);
    await aoeHits(u,P.u*.7,24,{b},c);bomboArmor(u);await sleep(D3?700:0)}
};
/* ---------- batch 3: the last seven heroes, from the VFX bible ---------- */
/* Field Resonance: every change in the number of field layers lights the field nodes (no effect when nothing changes) */
function gravLayers(u,n){const n0=B.field;B.field=Math.max(0,Math.min(3,n));B.fieldT=3;if(B.field!==n0){cue3(u,'resonance');if(!FAST)txt(765+EXo,170+EYo,`Field Resonance ×${B.field}`,C.Graviss.c,22,1000)}}
K.Graviss=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Force Shot: raise the cassette, click, fire one hex capsule that bursts on contact */
    await swing(u,'basic');if(D3){nu3('graviss_shot',u,t);await sleep(430)}else{PP({card:1,x:P_(u).x,y:P_(u).y,vx:(H_(t).x-P_(u).x)/14,vy:(H_(t).y-P_(u).y)/14,l:230,m:230,c});await sleep(220);burst(H_(t).x,H_(t).y,c,20,6)}
    await hit(u,t,P.b,10,{b},c)}
  else if(kind==='active'){/* Gravity Field: targeting grid, cassette into the ground, palm pushes down; everything is pulled in, then pressed */
    if(D3){nu3('graviss_field',u,t,true);await swing(u,'active');await sleep(380)}
    else{for(let i=0;i<=B.field;i++)ring(765+EXo,360+EYo,c,230-i*30,900,6);await sleep(200)}
    gravLayers(u,B.field+1);shake(6);
    await aoeHits(u,P.a,12,{b},c,e=>debuff(e,'slow:field',P.slow*B.field,2));await sleep(D3?350:0)}
  else{/* Century Collapse: cassette into the sky, a dome of fields, gravity lines into one point, then the shock sphere */
    if(D3){nu3('graviss_collapse',u,t,true);await sleep(700)}
    else{for(let k=0;k<4;k++)for(let i=0;i<3;i++)PP({ring:1,x:765+EXo,y:400+EYo-k*60,r0:200,r1:230,l:1100,m:1100,c,w:5});popImg(ICON.Graviss[3],765+EXo,200+EYo,120,1300,0,'chest');await sleep(400)}
    gravLayers(u,3);for(const e of live('E'))debuff(e,'slow:field',P.slow*3,2);
    await sleep(D3?900:150);shake(8);await aoeHits(u,P.u*P.up,8,{b},c);
    await sleep(D3?1350:200);if(!D3){flash(c,.5);for(const e of live('E'))ring(H_(e).x,H_(e).y,'#fff',170,600,14)}shake(18);
    await aoeHits(u,P.u*(1-P.up),25,{b},c,e=>{if(debuff(e,'bind',1,1,P.bind))txt(H_(e).x,H_(e).y-120,'ล็อก',c,20)});await sleep(D3?900:0)}
  if(kind!=='active'&&kind!=='ult'&&B.fieldT>0){B.fieldT--;if(B.fieldT===0)B.field=0}
};
/* Weapon Saboteur: a chance to cut the target's weapon (ATK down, more Balance damage); the cue shows only when it lands */
function umbSab(u,x){if(x&&x.alive&&Math.random()<u.p.sab){debuff(x,'atkdown:sab',u.p.satk,2);cue3(u,'sabotage',x);if(!FAST)txt(H_(x).x,H_(x).y-100,'Weapon Saboteur ATK↓',C.Umbrix.c,16);return 1+u.p.sbal}return 1}
K.Umbrix=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Chopstick Strike: short step, one precise stab, step back */
    await lunge(u,t,.6);await swing(u,'basic');if(D3)nu3('umbrix_stab',u,t);else{slash(H_(t).x,H_(t).y,'#fff',-.3,90,240,6);slash(H_(t).x,H_(t).y,c,.4,90,240,6)}
    await hit(u,t,P.b,10,{b,balm:umbSab(u,t)},c);await sleep(D3?150:0);await back(u)}
  else if(kind==='active'){/* Weapon Breaker: the torch finds the weak point, a dash knocks the weapon aside and cracks it */
    if(D3){nu3('umbrix_light',u,t);await sleep(450)}else beam(P_(u).x,P_(u).y,H_(t).x,H_(t).y,'#fffbe0',26,420);
    await lunge(u,t,.65);await swing(u,'active');if(D3)nu3('umbrix_break',u,t);else{for(let i=0;i<14;i++)PP({shard:1,x:H_(t).x,y:H_(t).y,vx:rnd(-6,6),vy:rnd(-6,2),l:600,m:600,s:rnd(5,10),c:'#ddd',g:.25})}shake(8);
    await hit(u,t,P.a,25,{b,balm:umbSab(u,t)},c);if(t.alive&&debuff(t,'atkdown:umb',P.aatk,2))txt(H_(t).x,H_(t).y-90,'ทำลายอาวุธ',c,16);await sleep(D3?300:0);await back(u)}
  else{/* Violence Killer: torch flash, blackout, reappear behind each foe for a strike on the weak point, then the weapons break */
    if(D3){nu3('umbrix_blackout',u,t,true);await sleep(380);B3D.dim&&B3D.dim(.92)}else{flash('#fff',.8);await sleep(150)}
    dark=.95;await sleep(450);for(const e of live('E'))if(debuff(e,'blind',1,1,P.blind))txt(H_(e).x,H_(e).y-110,'BLIND',c,20);
    try{for(const e of live('E')){if(!e.alive)continue;
      await tween(u,{ox:(e.x-u.x),oy:(e.y-u.y)-50},90);if(D3)nu3('umbrix_strike',u,e);else{slash(H_(e).x,H_(e).y,'#fff',.8,200,300,12);slash(H_(e).x,H_(e).y,c,-.8,200,300,12)}
      shake(7);await hit(u,e,P.u,12,{b,balm:umbSab(u,e)},c);await sleep(D3?260:120)}
      const ft=t.alive?t:randE();if(ft){await tween(u,{ox:(ft.x-u.x),oy:(ft.y-u.y)-50},90);if(D3){B3D.dim&&B3D.dim(.35);nu3('umbrix_final',u,ft,true);await sleep(200)}else flash('#fff',.5);shake(14);
        await hit(u,ft,P.ufin,20,{b,balm:umbSab(u,ft)},c)}
      for(const e of live('E'))debuff(e,'atkdown:umbu',P.uatk,2)}
    finally{window.B3D&&B3D.dim&&B3D.dim(0)}
    await sleep(D3?500:0);await back(u)}
};
/* Engine Pressure: hits on the same target build RPM; at full the next hit is stronger and breaks more armour */
async function engHit(u,t,m,bal,o,c){if(!t||!t.alive)return 0;const P=u.p;if(u.v.et!==t){u.v.et=t;u.v.ep=0}
  const full=(u.v.ep||0)>=P.ep,oo=Object.assign({},o);if(full){oo.b=(oo.b||0)+P.eb;oo.balm=(oo.balm||1)*1.5;u.v.ep=0;cue3(u,'engine_burst',t);if(!FAST)txt(u.x+(u.ox||0),u.y-270,'Engine Pressure!','#ff9a3a',20,900)}
  const r=await hit(u,t,m,bal,oo,c);
  if(full){if(t.alive)debuff(t,'defdown:engine',P.edef,2)}else if(r){u.v.ep=Math.min(P.ep,(u.v.ep||0)+1);if(u.v.ep===P.ep){cue3(u,'engine_full');if(!FAST)txt(u.x+(u.ox||0),u.y-250,'RPM MAX','#ff9a3a',18,900)}}
  return r}
K.Riven=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Triple Saw: pull the trigger, the saw screams, one heavy diagonal cut */
    await lunge(u,t,.55);await swing(u,'basic');if(D3)nu3('riven_saw',u,t);else{crescent(H_(t).x,H_(t).y,c,1.2);crescent(H_(t).x,H_(t).y,'#ff9a3a',1)}
    await engHit(u,t,P.b,14,{b},c);await sleep(D3?200:0);await back(u)}
  else if(kind==='active'){/* Chainsaw Rampage: charge in, left, right, rising cut, then drive the saw in until the armour bursts */
    await lunge(u,t,.5);const parts=[.2,.2,.25];
    for(let i=0;i<3;i++){if(!t.alive)break;await swing(u,'active',i);if(D3)nu3('riven_saw',u,t);else slash(H_(t).x,H_(t).y,i%2?'#ff9a3a':c,[-.6,.6,1.4][i],130,240,11);await engHit(u,t,P.a*parts[i],8,{b},c)}
    if(t.alive){if(D3){nu3('riven_break',u,t);await sleep(120)}else{burst(H_(t).x,H_(t).y,'#ff9a3a',30,8);crescent(H_(t).x,H_(t).y,'#fff',1.4)}shake(10);
      await engHit(u,t,P.a*.35,22,{b},c);if(t.alive&&debuff(t,'defdown:rampage',P.adef,2))txt(H_(t).x,H_(t).y-110,'Armor Break',c,18)}
    await sleep(D3?300:0);await back(u)}
  else{/* Gravity Massacre: saw slammed down in front of the foe, a pressure field squeezes it three times, then the triple cut and the crater */
    if(D3){nu3('riven_massacre',u,t,true);await sleep(950)}else{popImg(ICON.Riven[3],765+EXo,230+EYo,110,1200,0,'chest');await sleep(400)}
    for(let k=0;k<3;k++){if(!t.alive)break;if(!D3)for(let i=0;i<3;i++)ring(H_(t).x,H_(t).y,k%2?'#ff9a3a':c,140-i*30,500,6);shake(5);await hit(u,t,P.u*.1,8,{b},c);await sleep(D3?420:150)}
    if(D3)await sleep(380);else{flash(c,.4);for(let i=0;i<3;i++)crescent(H_(t).x,H_(t).y,i===1?'#fff':c,1.6)}shake(20);
    const ns=neighbors(t);if(t.alive){await engHit(u,t,P.u*.5,40,{b},c);if(t.alive)debuff(t,'defdown:massacre',P.udef,2)}
    for(const n of ns)await hit(u,n,P.u*.25,15,{b},c);await sleep(D3?800:0)}
};
K.Elys=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Whip Lash: wrist turn, a side arc, snap back */
    await swing(u,'basic');if(D3)nu3('elys_lash',u,t);else{beam(P_(u).x,P_(u).y,H_(t).x,H_(t).y,c,5,200);crescent(H_(t).x,H_(t).y,c,.9)}await hit(u,t,P.b,10,{b},c)}
  else if(kind==='active'){/* Phantom Whip: a feint, then 4–6 see-through whips from afterimages hit around the target */
    if(D3){nu3('elys_phantom',u,t);await swing(u,'active');await sleep(60)}
    const parts=[.15,.15,.15,.15];for(let i=0;i<4;i++){if(!t.alive)break;if(!D3){PP({after:1,n:u.name,x:H_(t).x+[-90,90,-60,60][i],y:t.y,l:500,m:500});slash(H_(t).x,H_(t).y,i%2?'#ff8a3d':c,i*1.3,120,220,7)}await hit(u,t,P.a*parts[i],6,{b},c);await sleep(D3?230:80)}
    if(t.alive){if(D3)await sleep(110);else{slash(H_(t).x,H_(t).y,'#fff',.78,200,400,14);slash(H_(t).x,H_(t).y,'#fff',-.78,200,400,14)}shake(9);await hit(u,t,P.a*.4,16,{b},c)}await sleep(D3?250:0)}
  else{/* Raging Pain Parade: the whip cracks the ground, a ring of shadow copies lashes from every side, then all of them fold into one last cross-lash */
    if(D3){nu3('elys_parade',u,t,true);await sleep(950)}else{for(const e of live('E'))for(let k=0;k<4;k++)PP({after:1,n:u.name,x:H_(e).x+Math.cos(k*1.57)*110,y:e.y+Math.sin(k*1.57)*40,l:1600,m:1600});await sleep(300)}
    for(let w=0;w<4;w++){if(!D3)for(const e of live('E'))slash(H_(e).x,H_(e).y,w%2?'#ff8a3d':c,w*.8-1,150,220,9);shake(5);for(const e of live('E'))await hit(u,e,P.u,5,{b},c);await sleep(D3?380:80)}
    const ft=t.alive?t:randE();await sleep(D3?620:0);if(ft){if(!D3){flash(c,.4);slash(H_(ft).x,H_(ft).y,'#fff',.78,240,500,18);slash(H_(ft).x,H_(ft).y,'#fff',-.78,240,500,18)}shake(16);await hit(u,ft,P.ufin,30,{b},c)}
    await sleep(D3?800:0)}
};
/* Star Amplification: spells build Star Energy; a full meter makes the next spell hit harder, then empties */
function starAmp(u){if((u.v.se||0)<u.p.se)return 0;u.v.se=0;cue3(u,'star_fire');if(!FAST)txt(u.x+(u.ox||0),u.y-270,'Star Amplification!','#9fe0ff',20,900);return u.p.sb}
function starGain(u,n){const s0=u.v.se||0;if(s0>=u.p.se)return;u.v.se=Math.min(u.p.se,s0+n);cue3(u,u.v.se>=u.p.se?'star_full':'star')}
K.Mira=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();const amp=starAmp(u),bb=b+amp;
  if(kind==='basic'){/* Star Spark: a five-point star forms on the fingertip and flies */
    await swing(u,'basic');if(D3){nu3('mira_spark',u,t);await sleep(380)}else{await proj(P_(u),H_(t),c,10,240);burst(H_(t).x,H_(t).y,'#fff',18,6)}
    await hit(u,t,P.b,10,{b:bb},c);if(!amp)starGain(u,1)}
  else if(kind==='active'){/* Quazar: a poly-star between the hands, orbit rings, step and push: a piercing beam */
    if(D3)nu3('mira_orb',u,t);await swing(u,'active');if(D3){nu3('mira_quasar',u,t,true);await sleep(150)}else{beam(P_(u).x,P_(u).y,H_(t).x,H_(t).y,c,22,600);beam(P_(u).x,P_(u).y,H_(t).x,H_(t).y,'#fff',8,600)}shake(9);
    const ns=neighbors(t);await hit(u,t,P.a,18,{b:bb},c);for(const n of ns)await hit(u,n,P.a*P.apie,6,{b:bb},c);if(!amp)starGain(u,2);await sleep(D3?450:0)}
  else{/* Supernova Judgment: the mandala opens, the constellation lines up, meteors fall in waves, then one supernova */
    if(D3){nu3('mira_supernova',u,t,true);await sleep(1150)}else{for(let i=0;i<3;i++)ring(765+EXo,120+EYo,c,260-i*60,1500,6);popImg(ICON.Mira[3],765+EXo,140+EYo,120,1400,0,'chest');await sleep(450)}
    for(let w=0;w<4;w++){if(!D3)for(const e of live('E'))pillar(H_(e).x+rnd(-20,20),w%2?'#fff':c,34,300);shake(5);for(const e of live('E'))await hit(u,e,P.u*.15,5,{b:bb},c);await sleep(D3?430:90)}
    await sleep(D3?200:0);if(!D3){flash('#fff',.45);for(const e of live('E'))ring(H_(e).x,H_(e).y,c,170,600,14)}shake(18);
    await aoeHits(u,P.u*.4,22,{b:bb},c);await sleep(D3?800:0)}
};
/* Adaptive Force: light mode on a weakened foe (faster: SPD and energy), heavy mode on a fresh one (breaks armour and Balance) */
function adapt(u,t,force){const heavy=force||t.hp>=t.maxhp*.5;cue3(u,heavy?'adapt_heavy':'adapt_light');return heavy}
function adaptAfter(u,t,heavy){if(heavy){if(t.alive)debuff(t,'defdown:adapt',u.p.hdef,2)}else{buff(u,'spdup:adapt',u.p.lspd,1);u.en=Math.min(100,u.en+u.p.len)}}
K.Toran=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Spartan Cut: half crouch, reverse grip; a quick slash or a heavy cut, as Adaptive Force decides */
    const hv=adapt(u,t);await lunge(u,t,.6);await swing(u,'basic');if(D3)nu3(hv?'toran_cut_heavy':'toran_cut',u,t);else{slash(H_(t).x,H_(t).y,hv?'#fff':c,-.5,hv?180:110,hv?320:200,hv?14:6);if(hv)ring(H_(t).x,H_(t).y,c,80,400,5)}
    if(hv)shake(6);await hit(u,t,P.b,hv?18:8,{b,balm:hv?1+P.hbal:1},c);adaptAfter(u,t,hv);await sleep(D3?150:0);await back(u)}
  else if(kind==='active'){/* Full Force Slash: step back, knees bent, the knife pulled in, then one dashing diagonal cut */
    const hv=adapt(u,t,true);if(D3){nu3('toran_charge',u,t);await sleep(350)}
    await lunge(u,t,.75);await swing(u,'active',1);if(D3)nu3('toran_fullforce',u,t);else{crescent(H_(t).x,H_(t).y,c,1.6);crescent(H_(t).x,H_(t).y,'#fff',1.3);ring(H_(t).x,H_(t).y,'#fff',120,500,8)}shake(12);
    await hit(u,t,P.a,35,{b,balm:1+P.hbal},c);adaptAfter(u,t,hv);await sleep(D3?300:0);await back(u)}
  else{/* Spartan X: Limit Break: both knives out, dashes through the foe from many angles, turns and closes with one X */
    if(D3){nu3('toran_spartan',u,t,true);await sleep(880)}else{popImg(ICON.Toran[3],765+EXo,220+EYo,120,1300,0,'chest');await sleep(350)}
    const ang=[[-1,0],[1,-.4],[-.6,.5],[.8,.6],[0,-.8]];
    for(let i=0;i<5;i++){if(!t.alive)break;await tween(u,{ox:(t.x-u.x)+ang[i][0]*90,oy:(t.y-u.y)+ang[i][1]*60},70);if(!D3)slash(H_(t).x,H_(t).y,i%2?'#fff':c,i*1.2,150,220,9);shake(4);await hit(u,t,P.u*.12,6,{b},c);await sleep(D3?280:60)}
    await sleep(D3?520:120);const ft=t.alive?t:randE();
    if(ft){const hv=adapt(u,ft,true);if(!D3){flash(c,.4);slash(H_(ft).x,H_(ft).y,'#fff',.78,260,500,20);slash(H_(ft).x,H_(ft).y,'#fff',-.78,260,500,20)}shake(20);
      const ns=neighbors(ft);await hit(u,ft,P.u*.4,40,{b,balm:1+P.hbal},c);adaptAfter(u,ft,hv);for(const n of ns)await hit(u,n,P.u*.2,12,{b},c)}
    await sleep(D3?800:0);await back(u)}
};
K.Nyx=async(u,t,kind,b)=>{const P=u.p,c=C[u.name].c,D3=on3();
  if(kind==='basic'){/* Creature Pulse: a tap on the interface, the partner appears by the shoulder and fires one pulse */
    await swing(u,'basic');if(D3){nu3('nyx_pulse',u,t);await sleep(430)}else{beam(P_(u).x,P_(u).y,H_(t).x,H_(t).y,c,4,200);ring(H_(t).x,H_(t).y,c,50,400,4)}await hit(u,t,P.b,8,{b},c)}
  else if(kind==='active'){/* Chain Assault: link lines drawn on the interface, creatures come out of portals one by one and pass the attack on */
    if(D3){nu3('nyx_chain',u,t,true);await swing(u,'active');await sleep(80)}
    const E=live('E');const L=[t,...E.filter(e=>e!==t)];const parts=[.2,.2,.25,.35];
    for(let i=0;i<4;i++){const e=i===3?(t.alive?t:randE()):L[i%L.length];if(!e||!e.alive)continue;if(!D3){const from=i?H_(L[(i-1)%L.length]):P_(u);beam(from.x,from.y,H_(e).x,H_(e).y,c,5,260);ring(H_(e).x,H_(e).y,'#fff',60,350,4)}
      if(i===3)shake(8);await hit(u,e,P.a*parts[i],i===3?16:6,{b},c);await sleep(D3?330:110)}await sleep(D3?300:0)}
  else{/* Chain Vision: Grand Order: links to the whole team, the creatures heal first, then strike together */
    if(D3){nu3('nyx_grandorder',u,t,true);await sleep(500)}else{flash(c,.4);popImg(ICON.Nyx[3],400,200,130,1400,0,'chest');ring(400,430,'#ffd34d',320,1200,10);await sleep(300)}
    for(const p of allies()){heal(u,p,u.atk*P.ua+p.maxhp*P.uhp);cleanse(p)}
    await sleep(D3?1350:300);if(!D3){for(const e of live('E'))pillar(H_(e).x,c,44,420);flash('#fff',.4)}shake(16);
    await aoeHits(u,P.u,22,{b},c);await sleep(D3?800:0)}
};
