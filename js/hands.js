/* Finger bones for bodies that have none (kael, riven, toran, the first veyra).
   Their hands are one low-poly mitten skinned only to the Hand bone, so the fingers stay flat and splayed in every pose.
   addFingers() finds each hand's palm, knuckle line and thumb in the bind pose, adds a 3-joint finger chain and a 2-joint
   thumb under the Hand bone, and moves the finger and thumb skin onto them with soft blends at each joint.
   The four fingers bend together (the mesh does not separate them), which is enough to close a fist, hold a grip or relax a hand.
   The chains are described on hand.userData.mit so battle3d.js fingerRig() can curl them about the right axes. */
export function addFingers(THREE, root) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  let done = 0;
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o) });
  if (!meshes.length) return 0;
  const hips = root.getObjectByName('mixamorigHips');
  if (!hips) return 0;
  const hx = hips.getWorldPosition(V());
  for (const side of ['Right', 'Left']) {
    const h = root.getObjectByName('mixamorig' + side + 'Hand');
    if (!h || h.userData.mit || h.children.some(c => c.isBone && !/_?end$/i.test(c.name))) continue;
    const fa = h.parent;
    const H = h.getWorldPosition(V()), F = fa.getWorldPosition(V());
    const a = H.clone().sub(F).normalize();
    /* skin of this hand, in world space at the rest pose */
    const pts = [];
    for (const m of meshes) {
      const bi = m.skeleton.bones.indexOf(h);
      if (bi < 0) continue;
      const P = m.geometry.attributes.position, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight;
      for (let i = 0; i < P.count; i++) {
        let w = 0;
        for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === bi) w += SW.getComponent(i, k);
        if (w < .3) continue;
        const p = V().fromBufferAttribute(P, i);
        m.applyBoneTransform(i, p);
        p.applyMatrix4(m.matrixWorld);
        pts.push({ m, i, w, p });
      }
    }
    if (pts.length < 20) continue;
    const rel = pts.map(q => q.p.clone().sub(H));
    const ts = rel.map(r => r.dot(a));
    const L = Math.max(...ts);
    if (!(L > .03)) continue;
    /* palm width axis: the widest spread across the hand (power iteration on the 2D covariance) */
    const perp = rel.map((r, i) => r.clone().addScaledVector(a, -ts[i]));
    const mean = perp.reduce((s, p) => s.add(p), V()).multiplyScalar(1 / perp.length);
    let s = V(0, 0, 1).addScaledVector(a, -a.z);
    if (s.lengthSq() < 1e-4) s = V(0, 1, 0).addScaledVector(a, -a.y);
    s.normalize();
    for (let it = 0; it < 30; it++) {
      const n = V();
      for (const p of perp) { const d = p.clone().sub(mean); n.addScaledVector(d, d.dot(s)) }
      n.addScaledVector(a, -n.dot(a));
      if (n.lengthSq() < 1e-12) break;
      s = n.normalize();
    }
    /* the thumb is on the model's front (+Z); the palm faces the body's middle and down */
    if (s.z < 0) s.negate();
    let n = V().crossVectors(a, s).normalize();
    const want = V(hx.x - H.x, 0, 0).normalize().add(V(0, -1, 0));
    if (n.dot(want) < 0) n.negate();
    const cs = rel.map(r => r.dot(s));
    const cmax = Math.max(...cs);
    const tk = L * .56;                       /* knuckle line */
    const isThumb = cs.map((c, i) => c > cmax * .5 && ts[i] > L * .12 && ts[i] < L * .8);
    const isFing = ts.map((t, i) => !isThumb[i] && t > tk - L * .08);
    /* joint positions (world) along the hand axis, centred across the fingers */
    const fc = rel.filter((_, i) => isFing[i] && ts[i] > tk).reduce((acc, r) => acc.add(r), V());
    const nf = rel.filter((_, i) => isFing[i] && ts[i] > tk).length || 1;
    fc.multiplyScalar(1 / nf);
    const off = fc.clone().addScaledVector(a, -fc.dot(a));   /* across and through the hand */
    const J = [tk, tk + (L - tk) * .42, tk + (L - tk) * .74].map(t => H.clone().addScaledVector(a, t).add(off));
    /* thumb: from its root near the wrist toward its tip */
    const thI = rel.map((_, i) => i).filter(i => isThumb[i]);
    let tip = null, root0 = null;
    if (thI.length >= 4) {
      tip = thI.reduce((b, i) => (cs[i] + ts[i] * .5) > (cs[b] + ts[b] * .5) ? i : b, thI[0]);
      const c0 = thI.reduce((acc, i) => acc.add(rel[i]), V()).multiplyScalar(1 / thI.length);
      root0 = H.clone().addScaledVector(a, L * .14).addScaledVector(s, cmax * .3).add(V().copy(n).multiplyScalar(c0.dot(n)));
    }
    /* bones: each new bone keeps the Hand's orientation, so its rest rotation is identity */
    const mk = (name, parent, wp) => {
      const b = new THREE.Bone(); b.name = name;
      parent.add(b); parent.updateMatrixWorld(true);
      b.position.copy(parent.worldToLocal(wp.clone()));
      b.updateMatrixWorld(true);
      return b;
    };
    const pre = 'mixamorig' + side + 'Hand';
    const f1 = mk(pre + 'Fing1', h, J[0]), f2 = mk(pre + 'Fing2', f1, J[1]), f3 = mk(pre + 'Fing3', f2, J[2]);
    const fing = [f1, f2, f3];
    let th = [];
    if (tip !== null) {
      const tw = pts[tip].p.clone();
      const t1 = mk(pre + 'Thumb1', h, root0), t2 = mk(pre + 'Thumb2', t1, root0.clone().lerp(tw, .5));
      th = [t1, t2];
    }
    /* curl axes, in each bone's own frame (= the hand's frame) */
    const hq = h.getWorldQuaternion(new THREE.Quaternion()).invert();
    const fax = V().crossVectors(a, n).normalize().applyQuaternion(hq);
    let tax = null;
    if (th.length) {
      const td = pts[tip].p.clone().sub(root0).normalize();
      tax = V().crossVectors(td, n.clone().addScaledVector(s, -.6).normalize()).normalize().applyQuaternion(hq);
    }
    h.userData.mit = {
      f: fing.map(b => b.name), t: th.map(b => b.name),
      fax: fax.toArray(), tax: tax ? tax.toArray() : null
    };
    /* skin: blend a vertex between the joints it sits between */
    const band = L * .05;
    const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
    const segW = t => {   /* weights for [hand, f1, f2, f3] */
      const g = J.map(j => smooth((t - j.clone().sub(H).dot(a) + band) / (2 * band)));
      return [1 - g[0], g[0] - g[1], g[1] - g[2], g[2]];
    };
    const byMesh = new Map();
    pts.forEach((q, i) => {
      let w4;
      let bones;
      if (isThumb[i] && th.length) {
        const td = pts[tip].p.clone().sub(root0), u = q.p.clone().sub(root0).dot(td) / td.lengthSq();
        const g1 = smooth((u + .25) / .35), g2 = smooth((u - .35) / .3);
        w4 = [1 - g1, g1 - g2, g2]; bones = [h, th[0], th[1]];
      } else if (isFing[i]) { w4 = segW(ts[i]); bones = [h, ...fing] }
      else return;
      if (!byMesh.has(q.m)) byMesh.set(q.m, []);
      byMesh.get(q.m).push({ i: q.i, w: q.w, w4, bones });
    });
    for (const m of meshes) {
      const sk = m.skeleton, hi = sk.bones.indexOf(h);
      if (hi < 0) continue;
      const hInv = sk.boneInverses[hi];
      const newB = [...fing, ...th];
      const bones = sk.bones.slice(), inv = sk.boneInverses.map(x => x.clone());
      for (const b of newB) {
        /* bind of the new bone = hand bind × its local offset */
        const loc = new THREE.Matrix4();
        let o = b; const chain = [];
        while (o !== h) { chain.unshift(o); o = o.parent }
        for (const c of chain) loc.multiply(c.matrix);
        bones.push(b); inv.push(loc.clone().invert().multiply(hInv));
      }
      m.bind(new THREE.Skeleton(bones, inv), m.bindMatrix);
      m.updateMatrixWorld(true);   /* attached meshes rebuild bindMatrixInverse here; the next hand reads skin positions through it */
      const SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight;
      for (const r of byMesh.get(m) || []) {
        /* keep the vertex's share that was not the hand's, give the hand's share to the hand and its new joints */
        const keep = [];
        for (let k = 0; k < 4; k++) { const b = SI.getComponent(r.i, k), w = SW.getComponent(r.i, k); if (b !== hi && w > 0) keep.push([b, w]) }
        const out = r.bones.map((b, k) => [bones.indexOf(b), r.w * r.w4[k]]).filter(x => x[1] > 1e-3).concat(keep);
        out.sort((x, y) => y[1] - x[1]);
        const top = out.slice(0, 4), sum = top.reduce((s, x) => s + x[1], 0) || 1;
        for (let k = 0; k < 4; k++) {
          SI.setComponent(r.i, k, top[k] ? top[k][0] : 0);
          SW.setComponent(r.i, k, top[k] ? top[k][1] / sum : 0);
        }
      }
      SI.needsUpdate = SW.needsUpdate = true;
    }
    done++;
  }
  return done;
}

/* Smooth shading for the hero bodies. The models come with split, creased normals, so a low-poly body reads as facets
   (Veyra's is nearly flat-shaded). Each corner's normal becomes the area-weighted average of the faces around the same
   point whose direction is within `deg` of its own face, so curved parts shade smoothly and real edges stay crisp. */
export function smoothNormals(THREE, root, deg = 60) {
  const cosT = Math.cos(deg * Math.PI / 180);
  const seen = new Set();
  root.traverse(o => {
    if (!o.isMesh || !o.geometry || seen.has(o.geometry)) return;
    const g = o.geometry; seen.add(g);
    const P = g.attributes.position; if (!P || !g.attributes.normal) return;
    const I = g.index ? g.index.array : null, nc = I ? I.length : P.count, T = nc / 3;
    if (T < 4 || T !== Math.floor(T)) return;
    const vi = k => I ? I[k] : k;
    /* weld corners by position */
    const map = new Map(), canon = new Int32Array(P.count); let n = 0;
    let bx = Infinity, by = Infinity, bz = Infinity, ex = -Infinity, ey = -Infinity, ez = -Infinity;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (x < bx) bx = x; if (y < by) by = y; if (z < bz) bz = z; if (x > ex) ex = x; if (y > ey) ey = y; if (z > ez) ez = z }
    const q = 1e5 / Math.max(ex - bx, ey - by, ez - bz, 1e-6);
    for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * q) + ',' + Math.round(P.getY(i) * q) + ',' + Math.round(P.getZ(i) * q); let c = map.get(k); if (c === undefined) { c = n++; map.set(k, c) } canon[i] = c }
    /* face normals (length = 2*area) */
    const fn = new Float32Array(T * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let t = 0; t < T; t++) {
      a.fromBufferAttribute(P, vi(t * 3)); b.fromBufferAttribute(P, vi(t * 3 + 1)); c.fromBufferAttribute(P, vi(t * 3 + 2));
      b.sub(a); c.sub(a); a.crossVectors(b, c); fn[t * 3] = a.x; fn[t * 3 + 1] = a.y; fn[t * 3 + 2] = a.z;
    }
    /* faces around each welded point */
    const cnt = new Int32Array(n + 1);
    for (let k = 0; k < nc; k++) cnt[canon[vi(k)] + 1]++;
    for (let i = 0; i < n; i++) cnt[i + 1] += cnt[i];
    const fill = cnt.slice(0, n), around = new Int32Array(nc);
    for (let k = 0; k < nc; k++) around[fill[canon[vi(k)]]++] = (k / 3) | 0;
    const out = new Float32Array(P.count * 3), hit = new Uint8Array(P.count);
    const len = t => Math.hypot(fn[t * 3], fn[t * 3 + 1], fn[t * 3 + 2]) || 1e-12;
    for (let k = 0; k < nc; k++) {
      const v = vi(k), t = (k / 3) | 0, p = canon[v], lt = len(t);
      let sx = 0, sy = 0, sz = 0;
      for (let j = cnt[p]; j < cnt[p + 1]; j++) {
        const u = around[j], d = (fn[t * 3] * fn[u * 3] + fn[t * 3 + 1] * fn[u * 3 + 1] + fn[t * 3 + 2] * fn[u * 3 + 2]) / (lt * len(u));
        if (d >= cosT) { sx += fn[u * 3]; sy += fn[u * 3 + 1]; sz += fn[u * 3 + 2] }
      }
      out[v * 3] += sx; out[v * 3 + 1] += sy; out[v * 3 + 2] += sz; hit[v] = 1;
    }
    const N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      if (!hit[i]) continue;
      const x = out[i * 3], y = out[i * 3 + 1], z = out[i * 3 + 2], l = Math.hypot(x, y, z);
      if (l > 1e-12) N.setXYZ(i, x / l, y / l, z / l);
    }
    N.needsUpdate = true;
  });
}
