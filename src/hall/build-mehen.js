/* --- Mehen (Wing I): the coiled serpent, its head at the centre and its tail at the rim, carved in limestone; the
 * body cut into 31 spaces, each of three ribs; a lion and marbles for each player. Drawn for the hall after the
 * Early Dynastic and Old Kingdom boards, not copied from any one of them. */
const MN_R0 = 0.15, MN_R1 = 0.44, MN_PITCH = 0.1, MN_W = 0.078; // the coil's innermost and outermost radius, the step between coils, the body's width
const MN_Y = TOP + 0.071; // the top of the body, where pieces stand
// The middle of each space, 1 (the tail) to 31, with the way the body runs there toward the head: worked out once
// by measuring along the spiral, so the spaces are all of a length.
const MN_SPOTS = (() => {
  const b = MN_PITCH / TAU, th1 = (MN_R1 - MN_R0) / b, pts = [];
  let len = 0, prev = null;
  for (let th = 0; th <= th1 + 1e-9; th += 0.002) { // from the head outward
    const r = MN_R0 + b * th, p = [Math.cos(th) * r, Math.sin(th) * r];
    if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    pts.push({ th, len }); prev = p;
  }
  const s = len / 31, tail = 2.2 - th1; // turn the coil so the tail ends at the front, to the left
  const at = (d, dth = 0) => { // the point a distance d along from the head end
    let i = pts.findIndex(q => q.len >= d); if (i < 0) i = pts.length - 1;
    const th = pts[i].th + dth, r = MN_R0 + b * th;
    return { x: Math.cos(th + tail) * r, z: Math.sin(th + tail) * r, th };
  };
  const out = [null];
  for (let k = 1; k <= 31; k++) { // space k is counted from the tail
    const d = len - (k - 0.5) * s, p = at(d), q = at(d, -0.01); // q is a step toward the head
    out.push({ x: p.x, z: p.z, ang: Math.atan2(-(q.z - p.z), q.x - p.x), len: s, d, at });
  }
  return out;
})();
const MN_MARBLE = [0xf6f1e6, 0xb0301f];
const mnMarbleGeo = new THREE.SphereGeometry(0.021, 16, 12);
function mnMarble(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: MN_MARBLE[pl], roughness: 0.3 });
  const m = new THREE.Mesh(mnMarbleGeo, mat); m.userData.mats = [mat];
  return m;
}
// A lion couchant, facing along +x: yours gilded, the Scribe's grey.
function mnLion(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x5e6f80 : 0xc08a24, roughness: 0.45, metalness: pl ? 0 : 0.35 });
  const L = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 10), mat); body.scale.set(1.5, 0.75, 0.75); body.position.y = 0.018; L.add(body);
  const mane = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), mat); mane.position.set(0.034, 0.032, 0); L.add(mane);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), mat); snout.position.set(0.05, 0.029, 0); L.add(snout);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 5), mat); tail.rotation.z = 1.2; tail.position.set(-0.044, 0.016, 0); L.add(tail);
  L.userData.mats = [mat];
  return L;
}
// Where marbles wait, beside the tail: yours at the left of the board, the Scribe's at the right.
function mnWaitSpot(pl, k) { return V3((pl ? 1 : -1) * (0.57 + (k % 2) * 0.052), TOP, 0.14 + ((k / 2) | 0) * 0.055); }
// A marble home in the head: a ring round it, yours on the left half and the Scribe's on the right.
function mnHomeSpot(pl, k) { const a = Math.PI / 2 + (pl ? -1 : 1) * (0.3 + k * 0.48); return V3(Math.cos(a) * 0.092, MN_Y, Math.sin(a) * 0.092); }
// A marble a lion has eaten: in a row behind the eater's waiting marbles.
function mnEatenSpot(eater, n) { return V3((eater ? 1 : -1) * (0.57 + (n % 2) * 0.052), TOP, -0.12 - ((n / 2) | 0) * 0.055); }
function buildMehen(group) {
  const lime = new THREE.MeshStandardMaterial({ color: 0x9e8a66, roughness: 0.85 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.05, 64), lime); disc.position.y = TOP + 0.025; group.add(disc);
  // The body: each space three ribs, the spaces in two tones so they can be counted.
  const tone = [0x8c6a3e, 0x3a2614].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  for (let k = 1; k <= 31; k++) {
    const sp = MN_SPOTS[k];
    for (const f of [-1, 0, 1]) {
      const p = sp.at(sp.d - f * sp.len / 3), q = sp.at(sp.d - f * sp.len / 3, -0.01);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(sp.len / 3 - 0.006, 0.021, MN_W * (k < 4 ? 0.7 + k * 0.1 : 1)), tone[k % 2]);
      rib.position.set(p.x, MN_Y - 0.0105, p.z); rib.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x); group.add(rib);
    }
  }
  // The tail's tip, past space 1, and the head at the centre, looking out along the first coil.
  const t1 = MN_SPOTS[1], tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 8), tone[0]);
  tip.rotation.z = Math.PI / 2; const tipG = new THREE.Group(); tipG.add(tip); tip.position.x = -0.035;
  const tp = t1.at(t1.d - t1.len * 0.6); tipG.position.set(tp.x, MN_Y - 0.012, tp.z); tipG.rotation.y = t1.ang; tipG.scale.set(1, 0.5, 1); group.add(tipG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), tone[1]); head.scale.set(1.25, 0.42, 0.9); head.position.set(0, MN_Y - 0.012, 0);
  const lead = MN_SPOTS[31]; head.rotation.y = lead.ang; group.add(head);
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x111111 });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), eyeM);
    e.position.copy(V3(0.03, 0.016, s * 0.022).applyAxisAngle(V3(0, 1, 0), head.rotation.y)).add(head.position); group.add(e);
  }
  group.userData.mehenHead = head;
  // Shown at rest: each side's marbles waiting by the tail, and the two lions beside them.
  const shown = [];
  for (const pl of [0, 1]) {
    for (let k = 0; k < 4; k++) { const m = mnMarble(pl), at = mnWaitSpot(pl, k); m.position.set(at.x, TOP + 0.021, at.z); group.add(m); shown.push(m); }
    const L = mnLion(pl); L.position.set((pl ? 1 : -1) * 0.6, TOP, -0.1); L.rotation.y = pl ? Math.PI : 0; L.scale.setScalar(1.2); group.add(L); shown.push(L);
  }
  group.userData.display = shown;
  return TOP + 0.05;
}
