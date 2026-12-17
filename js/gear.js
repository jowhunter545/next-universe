/* NEXT UNIVERSE – weapons held in the heroes' hands.
   Each weapon is built from simple shapes and fixed to the hand bone. Where it sits is worked out once from the
   hand's own bones in the rest pose (which way the fingers point, which side is the thumb), so the grip is right on
   every body without hand tuning, and the weapon then follows every twist of the wrist in every clip.
   Weapon shapes: grip at the origin, the long axis along +Y, the flat of a blade in the X–Y plane. */
export function makeGear(THREE,{metal,dark,gold,glow,ink}){
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const part=(g,geo,mat,p,r,s)=>{const m=new THREE.Mesh(geo,mat);if(p)m.position.set(...p);if(r)m.rotation.set(...r);if(s)m.scale.set(...s);m.userData.gear=1;g.add(m);if(ink)ink(m);return m};
  function blade(len,w,th=.035,tip=.2){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2*.85,len-tip);s.lineTo(0,len);s.lineTo(-w/2*.85,len-tip);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.01,bevelSize:.012,bevelSegments:1});g.translate(0,0,-th/2);return g}
  const B={
    /* Dargan: a greatsword taller than the hilt hand, red core line */
    greatsword(c){const g=new THREE.Group();part(g,blade(1.3,.22,.045,.26),metal(),[0,.2,0]);part(g,new THREE.BoxGeometry(.035,1.05,.06),glow(c,2.6),[0,.22+.55,0]);
      part(g,new THREE.BoxGeometry(.5,.08,.12),gold(),[0,.18,0]);part(g,new THREE.CylinderGeometry(.035,.04,.36,10),dark(),[0,0,0]);part(g,new THREE.SphereGeometry(.055,10,8),gold(),[0,-.2,0]);
      g.userData.tip=V(0,1.5,0);return g},
    /* Rinael: a long spear, held a third of the way up the shaft */
    spear(c){const g=new THREE.Group();part(g,new THREE.CylinderGeometry(.026,.03,2.0,8),dark(),[0,.35,0]);part(g,new THREE.ConeGeometry(.075,.42,6),metal(),[0,1.56,0]);
      part(g,new THREE.OctahedronGeometry(.07),glow(c,2.8),[0,1.32,0],null,[1,1.5,1]);for(const s of [-1,1])part(g,new THREE.BoxGeometry(.025,.22,.025),gold(),[s*.08,1.34,0],[0,0,s*.6]);
      part(g,new THREE.CylinderGeometry(.04,.04,.12,8),gold(),[0,-.62,0]);g.userData.tip=V(0,1.77,0);return g},
    /* Toran: a short knife, held blade-down along the forearm */
    knife(c){const g=new THREE.Group();part(g,new THREE.CylinderGeometry(.022,.026,.13,8),dark(),[0,0,0]);part(g,new THREE.BoxGeometry(.12,.025,.05),gold(),[0,.07,0]);
      part(g,blade(.3,.06,.02,.1),metal(),[0,.08,0]);part(g,new THREE.BoxGeometry(.012,.24,.024),glow(c,2.6),[.018,.2,0]);g.userData.tip=V(0,.38,0);return g},
    /* Riven: the triple-blade chainsaw: a compact engine in the fist, three bars stacked side by side, glowing chains */
    chainsaw(c){const g=new THREE.Group();part(g,new THREE.BoxGeometry(.11,.15,.15),dark(),[0,-.01,0]);part(g,new THREE.CylinderGeometry(.022,.022,.16,8),metal(),[0,-.02,.1],[Math.PI/2,0,0]);
      part(g,new THREE.BoxGeometry(.08,.04,.07),glow(c,2.2),[0,.07,-.05]);
      for(const z of [-.034,0,.034]){const b=new THREE.Group();b.position.set(0,.07,z);b.rotation.x=z*1.4;g.add(b);
        part(b,new THREE.BoxGeometry(.085,.7,.014),metal(),[0,.37,0]);part(b,new THREE.BoxGeometry(.1,.72,.007),glow(c,2.4),[0,.37,0]);part(b,new THREE.CylinderGeometry(.05,.05,.016,14),metal(),[0,.72,0],[Math.PI/2,0,0])}
      g.userData.tip=V(0,.8,0);return g},
    /* Umbrix: a pair of steel chopsticks, held like claws past the knuckles */
    chopsticks(c){const g=new THREE.Group();for(const s of [-1,1]){part(g,new THREE.CylinderGeometry(.006,.014,.36,6),metal(),[s*.018,.12,0],[0,0,-s*.06]);part(g,new THREE.ConeGeometry(.009,.05,6),glow(c,3),[s*.03,.32,0],[0,0,-s*.06])}
      g.userData.tip=V(0,.33,0);return g},
    /* Umbrix: a flashlight with a cone of light */
    flashlight(c){const g=new THREE.Group();part(g,new THREE.CylinderGeometry(.03,.03,.2,10),dark(),[0,0,0]);part(g,new THREE.CylinderGeometry(.05,.034,.08,12),metal(),[0,.13,0]);
      part(g,new THREE.CircleGeometry(.044,14),glow(0xfff4c8,3),[0,.172,0],[-Math.PI/2,0,0]);
      const beam=part(g,new THREE.ConeGeometry(.2,.8,20,1,true),glow(0xfff0b0,.9,{transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),[0,.57,0],[Math.PI,0,0]);beam.userData.beam=1;
      g.userData.tip=V(0,.17,0);return g},
    /* Azhara: the great key */
    key(c){const g=new THREE.Group();part(g,new THREE.TorusGeometry(.08,.02,8,20),gold(),[0,-.12,0]);part(g,new THREE.CylinderGeometry(.022,.022,.7,8),gold(),[0,.3,0]);
      part(g,new THREE.BoxGeometry(.12,.05,.03),gold(),[.06,.58,0]);part(g,new THREE.BoxGeometry(.08,.04,.03),gold(),[.04,.5,0]);part(g,new THREE.OctahedronGeometry(.045),glow(c,3),[0,-.12,0]);
      part(g,new THREE.SphereGeometry(.03,8,6),glow(c,3),[0,.66,0]);g.userData.tip=V(0,.66,0);return g},
    /* Elys: the whip's handle; the lash itself is a rope that swings in the world (see tick) */
    whip(c){const g=new THREE.Group();part(g,new THREE.CylinderGeometry(.024,.03,.24,8),dark(),[0,.02,0]);part(g,new THREE.SphereGeometry(.035,8,6),gold(),[0,-.11,0]);part(g,new THREE.CylinderGeometry(.03,.03,.03,8),glow(c,2.6),[0,.14,0]);
      g.userData.tip=V(0,.16,0);g.userData.rope=1;return g}};
  /* the grip frame of a hand, in the rest pose: the long axis goes out the thumb side (rev: out the little-finger side; axis 'f': along the fingers) */
  function gripFrame(root,bones,side,o){root.updateMatrixWorld(true);const h=bones[side+'Hand'],fa=bones[side+'ForeArm'];if(!h||!fa)return null;
    /* a hand given finger bones by js/hands.js keeps the forearm line, which every grip here was set against */
    const hp=h.getWorldPosition(V()),ch=h.userData.mit?[]:h.children.filter(c=>c.isBone);let f;
    if(ch.length){const m=V();ch.forEach(c=>m.add(c.getWorldPosition(V())));f=m.multiplyScalar(1/ch.length).sub(hp)}else f=hp.clone().sub(fa.getWorldPosition(V()));
    const armLen=hp.distanceTo(fa.getWorldPosition(V()));f.normalize();
    let g=V(0,0,1);g.sub(f.clone().multiplyScalar(g.dot(f))).normalize();
    const hips=bones.Hips?bones.Hips.getWorldPosition(V()):V();let n=V().crossVectors(f,g);if(n.dot(V(hips.x-hp.x,0,hips.z-hp.z))<0)n.negate();
    let y=g,x=f;if(o.axis==='f'){y=f;x=g.clone().negate()}if(o.rev){y=y.clone().negate();x=x.clone().negate()}
    const z=V().crossVectors(x,y).normalize();const W=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
    const at=hp.clone().addScaledVector(f,armLen*.3).addScaledVector(n,armLen*.1);
    const hq=h.getWorldQuaternion(new THREE.Quaternion()).invert();return{h,q:hq.multiply(W),p:h.worldToLocal(at.clone()),ws:h.getWorldScale(V()).x||1}}
  /* fix each weapon of the set to its hand; returns what tick needs */
  function attach(root,bones,set,col,scene){const out=[];
    for(const o of set){const fr=gripFrame(root,bones,o.hand,o);if(!fr)continue;const w=B[o.kind](col);w.scale.setScalar((o.size||1)/fr.ws);w.quaternion.copy(fr.q);w.position.copy(fr.p);fr.h.add(w);
      const it={w,o};if(w.userData.rope&&scene)it.rope=rope(scene,col,o.len||1.7);out.push(it)}
    return out}
  /* a whip's lash: a chain of points that swings from the handle, pulled by gravity, kept to its length */
  function rope(scene,col,len){const N=14,seg=len/N,P=[],O=[],M=[];const mats=[dark(),glow(col,2.2)];
    const geo=new THREE.CylinderGeometry(1,1,1,6,1,true);geo.translate(0,.5,0);
    for(let i=0;i<N;i++){const m=new THREE.Mesh(geo,i>N-4?mats[1]:mats[0]);m.frustumCulled=false;m.userData.gear=1;scene.add(m);M.push(m)}
    const tipM=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),glow(col,3.2));tipM.userData.gear=1;scene.add(tipM);
    for(let i=0;i<=N;i++){P.push(V());O.push(V())}return{P,O,M,tipM,seg,N,init:false,scene}}
  const tmp=V(),up=V(0,1,0),qq=new THREE.Quaternion();
  function tickRope(R,w,dt,scale){const N=R.N,seg=R.seg*scale;w.updateWorldMatrix(true,false);const a=w.localToWorld(w.userData.tip.clone());
    if(!R.init){for(let i=0;i<=N;i++){R.P[i].set(a.x,Math.max(.02,a.y-i*seg),a.z+i*seg*.2);R.O[i].copy(R.P[i])}R.init=true}
    const steps=Math.max(1,Math.ceil(dt/.008)),h=dt/steps;
    for(let s=0;s<steps;s++){R.P[0].copy(a);R.O[0].copy(a);
      for(let i=1;i<=N;i++){const p=R.P[i];tmp.copy(p).sub(R.O[i]).multiplyScalar(.985);R.O[i].copy(p);p.add(tmp);p.y-=9.8*h*h;if(p.y<.015)p.y=.015}
      for(let k=0;k<8;k++){R.P[0].copy(a);for(let i=0;i<N;i++){const p=R.P[i],q=R.P[i+1];tmp.copy(q).sub(p);const d=tmp.length()||1e-6,e=(d-seg)/d;
        if(i===0)q.addScaledVector(tmp,-e);else{p.addScaledVector(tmp,e*.5);q.addScaledVector(tmp,-e*.5)}}}}
    for(let i=0;i<N;i++){const m=R.M[i],p=R.P[i],q=R.P[i+1];tmp.copy(q).sub(p);const L=tmp.length()||1e-6;const r=(.016-.011*i/N)*scale;
      m.position.copy(p);qq.setFromUnitVectors(up,tmp.multiplyScalar(1/L));m.quaternion.copy(qq);m.scale.set(r,L,r)}
    R.tipM.position.copy(R.P[N]);R.tipM.scale.setScalar(.024*scale)}
  function tick(items,dt,scale=1){if(!items)return;for(const it of items)if(it.rope)tickRope(it.rope,it.w,Math.min(dt,.05),scale)}
  function drop(items){if(!items)return;for(const it of items){if(it.w.parent)it.w.parent.remove(it.w);if(it.rope){for(const m of it.rope.M)it.rope.scene.remove(m);it.rope.scene.remove(it.rope.tipM)}}}
  return{attach,tick,drop,kinds:Object.keys(B)}}
/* who holds what */
export const GEAR={
  Dargan:[{hand:'Right',kind:'greatsword'}],
  Rinael:[{hand:'Right',kind:'spear',axis:'f'}],
  Toran:[{hand:'Right',kind:'knife',rev:1},{hand:'Left',kind:'knife',rev:1}],
  Riven:[{hand:'Right',kind:'chainsaw'}],
  Umbrix:[{hand:'Right',kind:'chopsticks',axis:'f'},{hand:'Left',kind:'flashlight'}],
  Elys:[{hand:'Right',kind:'whip',len:1.7}],
  Azhara:[{hand:'Right',kind:'key'}]};
