/* --- Sixteen Soldiers (Wing VI): sholo guti as it is played in Bangladesh, the board drawn on a beaten-earth floor
 * washed pale with clay, and played with what comes to hand: pale shells for the visitor, dark seeds for the
 * Scribe. Points 0-24 the square (r * 5 + c, row 0 nearest the visitor), 25-30 the near triangle (25-27 next to
 * the square, 28-30 its base), 31-36 the far one. */
const SO_S = 0.064;
const SO_DEN = [[-1, 1], [-1, 2], [-1, 3], [-2, 0], [-2, 2], [-2, 4], [5, 1], [5, 2], [5, 3], [6, 0], [6, 2], [6, 4]];
function slPoint(i) {
  const [r, c] = i < 25 ? [(i / 5) | 0, i % 5] : SO_DEN[i - 25];
  return { x: (c - 2) * SO_S, z: (2 - r) * SO_S };
}
let slMats = null;
function slMat() {
  if (!slMats) slMats = {
    shell: new THREE.MeshStandardMaterial({ color: 0xf1e8d6, roughness: 0.35 }),
    seed: new THREE.MeshStandardMaterial({ color: 0x4a2414, roughness: 0.4 }),
  };
  return slMats;
}
const slGeo = new THREE.SphereGeometry(0.0165, 16, 12);
// A soldier: a pale shell (the visitor's), or a dark tamarind seed (the Scribe's).
function slPiece(pl) {
  const g = new THREE.Group(), M = slMat(), m = new THREE.Mesh(slGeo, pl === 0 ? M.shell : M.seed);
  if (pl === 0) m.scale.set(0.85, 0.55, 1.2); else m.scale.set(1.05, 0.5, 0.8);
  m.position.y = 0.009; m.rotation.y = Math.random() * TAU; g.add(m); g.userData.mats = [m.material]; return g;
}
function buildSholo(group) {
  const W = 4 * SO_S + 0.15, D = 8 * SO_S + 0.15;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.95 }));
  slab.position.y = TOP + 0.015; group.add(slab);
  const px = 640, sc = px / W, ph = Math.round(D * sc);
  topPlane(group, W - 0.02, D - 0.02, TOP + 0.0305, tex(px, ph, (g, w, h) => {
    g.fillStyle = '#c9b08a'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 6000, ['#b89c74', '#d8c29e', '#a88c66', '#e2d0ae'], 1.6);
    const P = i => { const q = slPoint(i); return [w / 2 + q.x * sc, h / 2 + q.z * sc]; };
    // The lines, drawn with a stick in the clay: a dark groove with a lighter lip.
    for (const [col, lw] of [['rgba(240,226,200,.6)', 9], ['#5a4230', 4.5]]) {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
      for (const l of window.LibrariumRules.sholo.LINES) { g.beginPath(); g.moveTo(...P(l[0])); for (const i of l.slice(1)) g.lineTo(...P(i)); g.stroke(); }
    }
    g.fillStyle = '#5a4230';
    for (let i = 0; i < 37; i++) { const [x, y] = P(i); g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
  }), { roughness: 0.95 });
  const y = TOP + 0.031, shown = [];
  // On display: the soldiers set out, two of the Scribe's already taken and one of yours.
  for (let i = 0; i < 37; i++) {
    const pl = i < 10 || (i >= 25 && i < 31) ? 0 : i >= 15 ? 1 : -1;
    if (pl < 0 || i === 7 || i === 17 || i === 22) continue;
    const p = slPiece(pl), q = slPoint(i); p.position.set(q.x, y, q.z); group.add(p); shown.push(p);
  }
  for (const [i, pl] of [[12, 0], [11, 1]]) { const p = slPiece(pl), q = slPoint(i); p.position.set(q.x, y, q.z); group.add(p); shown.push(p); }
  group.userData.display = shown;
  return y;
}
