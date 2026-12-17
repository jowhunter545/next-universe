/* NEXT UNIVERSE – Veyra's Ultimate "Final Lockdown" in 3D.
   Look: the NU VFX Studio file vfx/veyra_final_lockdown.json (red/silver HUD grid on every foe, diamond locks linked by
   lines, a short burst of tracers, a charged spear round that pierces, radial armour cracks). Open it in the Studio to restyle it.
   This file adds what a recipe cannot: her back-step into a braced stance, the camera (hero shot → tracking down the line of
   fire → close on the charge → wide impact with hit-stop → back to the battle camera) and the hand-off of damage and sound.
   Damage and sound follow the recipe: hits 0–3 are the burst volleys, hit 4 is the final shot; cues name the sounds. */
import * as THREE from 'three';

export function makeVeyraUlt(K){
const {camera,feet,chest,pose,camShot,wait,ease,dashFx,nu,setTS}=K;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);

/* o: {foes()→live enemies, main: chosen target, move(to,ms)→Promise (2D offset tween; 3D follows), hit(i)→Promise, cue(name)} */
async function ult(u,o){
  const rec=await nu.load('veyra_final_lockdown');
  const foes=o.foes().slice().sort((a,b)=>feet(a).x-feet(b).x);if(!foes.length)return;
  const main=foes.includes(o.main)?o.main:foes[Math.floor(foes.length/2)];
  const EC=V();foes.forEach(e=>EC.add(feet(e)));EC.multiplyScalar(1/foes.length);
  const F0=feet(u),f=EC.clone().sub(F0).setY(0).normalize(),r=V(-f.z,0,f.x),tall=camera.aspect<1,W=tall?1.35:1;
  const rel=(p,a,b,c)=>p.clone().addScaledVector(r,a).addScaledVector(UP,b).addScaledVector(f,c);/* right, up, forward */

  /* 1. hero shot: front three-quarter on Veyra as she springs back into a braced stance (anticipation) */
  pose(u,'v_gunplay',1.5);dashFx(u,.45,0xff2a3c);
  const s1=camShot(k=>{const p=feet(u),e=ease.out(k);return{pos:rel(p,1.15*W,1.45,2.3*W-e*.35),look:chest(u).addScaledVector(f,.25)}},1.0,true);
  await o.move({oy:45},380);pose(u,'v_fire',.6);
  const F=feet(u);const hits=[];
  const play=nu.play(rec,u,main,{targets:foes,onHit:i=>{const p=o.hit(i);if(p&&p.then)hits.push(p);if(i===4)hitstop()},onCue:n=>{if(o.cue)o.cue(n)}});
  await s1;

  /* 2. over the shoulder, tracking down the line of fire while the grid boots, the locks snap on and the burst goes out */
  camShot(k=>{const e=ease.inOut(k);return{pos:rel(F,.8*W,1.7+e*.1,-1.7*W+e*.9),look:EC.clone().add(V(0,.95,0)).addScaledVector(r,-e*.4)}},1.6,true);
  await wait(1.15);pose(u,'v_gunplay',1.7);await wait(.45);

  /* 3. close on Veyra charging the final round */
  pose(u,'v_fire',.55);
  camShot(k=>{const e=ease.in(k);return{pos:rel(feet(u),1.5*W-e*.3,1.35,.75+e*.25),look:chest(u).addScaledVector(f,.8)}},1.0,true);
  await wait(1.0);

  /* 4. wide impact: the whole line of foes, hit-stop as the round lands, then hold so the cracks read */
  const mid=F.clone().lerp(EC,.58);
  const s4=camShot(k=>{const e=ease.out(k);return{pos:rel(mid,6.4*W+e*.6,2.5+e*.3,-.4),look:mid.clone().lerp(EC,.35).add(V(0,1,0))}},1.0,true);

  /* 5. recovery: she steps back to her place while the cracks and embers settle, then the battle camera returns */
  await wait(.65);const back=o.move({ox:0,oy:0},340);await s4;await play;await back;await Promise.all(hits)}

function hitstop(){setTS(.06);setTimeout(()=>setTS(1),95)}
return {ult}}
