/* --- Puluc (Wing VI): the Maya running fight, as the Kekchi and Mopan played it on the ground or on a mat. A palm
 * mat (petate); ten short sticks laid across it make the road of nine spaces, with a house at each end; five pale
 * stones a side against five dark; and the four maize kernels, each blackened on one side. Drawn for the hall
 * after the accounts of Sapper, Culin and Bell, not copied from any one board. */
const PL_S = 0.09; // one space
// The middle of space p (1-9), or of a house (0, the visitor's, at the left; 10, the Scribe's).
function plSpace(p) { return p <= 0 ? -5.6 * PL_S : p >= 10 ? 5.6 * PL_S : (p - 5) * PL_S; }
const PL_STONE = [0xe6dccb, 0x2c2a28];
const plStoneGeo = new THREE.CylinderGeometry(0.026, 0.028, 0.012, 9);
function plStone(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: PL_STONE[pl], roughness: pl ? 0.55 : 0.8 });
  const m = new THREE.Mesh(plStoneGeo, mat); m.rotation.y = Math.random() * TAU; m.userData.mats = [mat];
  return m;
}
// A maize kernel: a flattened tooth shape, yellow, blackened on one side. Up: the black side.
const plKernelGeo = (() => { const g = new THREE.SphereGeometry(0.009, 12, 8); g.scale(1, 0.45, 1.35); return g; })();
function plKernel(black) {
  const g = new THREE.Group(), yel = new THREE.MeshStandardMaterial({ color: 0xe8b830, roughness: 0.45 });
  const k = new THREE.Mesh(plKernelGeo, yel); g.add(k);
  if (black) { const top = new THREE.Mesh(new THREE.CircleGeometry(0.0085, 12), new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.7 })); top.rotation.x = -Math.PI / 2; top.scale.set(1, 1.3, 1); top.position.y = 0.0042; g.add(top); }
  return g;
}
// Where a piece sits in a house: two rows, in front of the house's end of the road.
function plHouseSpot(pl, k) { return V3(plSpace(pl ? 10 : 0) + ((k % 3) - 1) * 0.06 * (pl ? -1 : 1), 0, (k < 3 ? -0.035 : 0.035)); }
function buildPuluc(group) {
  const W = 1.34, D = 0.5;
  // The petate: palm strips woven over two, under two.
  topPlane(group, W, D, TOP + 0.003, tex(1024, 382, (g, w, h) => {
    g.fillStyle = '#c9a868'; g.fillRect(0, 0, w, h);
    const s = 16;
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
      const across = (((x / s) | 0) + ((y / s) | 0)) % 4 < 2;
      g.fillStyle = across ? '#d4b474' : '#bd9a58'; g.fillRect(x + 1, y + 1, s - 2, s - 2);
      g.strokeStyle = 'rgba(90,60,20,.25)'; g.beginPath();
      if (across) { g.moveTo(x + 2, y + s / 2); g.lineTo(x + s - 2, y + s / 2); } else { g.moveTo(x + s / 2, y + 2); g.lineTo(x + s / 2, y + s - 2); }
      g.stroke();
    }
    g.strokeStyle = '#7a5a2a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  }), { roughness: 0.9 });
  const y = TOP + 0.004;
  // The road: ten sticks across the mat, and the two houses at its ends, ringed with small stones.
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x6a4a28, roughness: 0.8 }), stickGeo = new THREE.CylinderGeometry(0.004, 0.0045, 0.16, 6);
  for (let k = 0; k <= 9; k++) { const s = new THREE.Mesh(stickGeo, stickMat); s.rotation.x = Math.PI / 2; s.rotation.z = (k % 3 - 1) * 0.04; s.position.set((k - 4.5) * PL_S, y + 0.004, 0); group.add(s); }
  const pebble = new THREE.MeshStandardMaterial({ color: 0x8a7e6c, roughness: 0.9 }), pebbleGeo = new THREE.SphereGeometry(0.008, 7, 5);
  for (const side of [-1, 1]) for (let a = 0; a < 18; a++) {
    const t = a / 18 * TAU, p = new THREE.Mesh(pebbleGeo, pebble);
    p.position.set(side * 5.6 * PL_S + Math.cos(t) * 0.11, y + 0.004, Math.sin(t) * 0.085); p.scale.y = 0.6; group.add(p);
  }
  // Shown at rest: the stones in their houses, and the kernels beside the road.
  const shown = [];
  for (const pl of [0, 1]) for (let k = 0; k < 5; k++) { const m = plStone(pl), at = plHouseSpot(pl, k); m.position.set(at.x, y + 0.006, at.z); group.add(m); shown.push(m); }
  [1, 0, 1, 0].forEach((b, k) => { const m = plKernel(b); m.position.set(-0.06 + k * 0.035, y + 0.004, 0.17 + (k % 2) * 0.012); m.rotation.y = k * 0.9; group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}
