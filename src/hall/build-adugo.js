/* --- Adugo (Wing VI): the jaguar game of the Bororo, its board scratched into packed earth: the alquerque square and,
 * beyond it, the jaguar's triangular den. A dark spotted stone for the jaguar, pale pebbles for the dogs. Points
 * 0-24 the square (r * 5 + c, row 0 nearest the visitor), 25-27 the den's middle row, 28-30 its base. */
const AD_S = 0.085;
function adPoint(i) {
  if (i < 25) { const r = (i / 5) | 0, c = i % 5; return { x: (c - 2) * AD_S, z: (3 - r) * AD_S }; }
  const den = [[5, 1], [5, 2], [5, 3], [6, 0], [6, 2], [6, 4]][i - 25];
  return { x: (den[1] - 2) * AD_S, z: (3 - den[0]) * AD_S };
}
let adMats = null;
function adMat() {
  if (!adMats) adMats = {
    jag: new THREE.MeshStandardMaterial({ roughness: 0.4, map: tex(256, 128, (g, w, h) => {
      g.fillStyle = '#c98a2e'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 34; k++) { // rosettes: a ring of dark spots round a darker centre
        const x = (k * 53) % w, y = ((k * 37) % h); g.fillStyle = '#7a4a14'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
        g.fillStyle = '#1c120a'; for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(x + Math.cos(a * 1.26) * 9, y + Math.sin(a * 1.26) * 9, 3.4, 0, TAU); g.fill(); }
      }
    }) }),
    dog: new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.55 }),
  };
  return adMats;
}
const adJagGeo = new THREE.SphereGeometry(0.03, 22, 16), adDogGeo = new THREE.SphereGeometry(0.018, 16, 12);
function adPiece(jag) {
  const g = new THREE.Group(), M = adMat();
  const m = new THREE.Mesh(jag ? adJagGeo : adDogGeo, jag ? M.jag : M.dog);
  if (jag) { m.scale.set(1, 0.85, 1.1); m.position.y = 0.024; } else { m.scale.set(1, 0.6, 1.1); m.rotation.y = Math.random() * TAU; m.position.y = 0.01; }
  g.add(m); g.userData.mats = [m.material]; return g;
}
function buildAdugo(group) {
  const W = 4 * AD_S + 0.16, D = 6 * AD_S + 0.16;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x5c3a22, roughness: 0.9 }));
  slab.position.y = TOP + 0.015; group.add(slab);
  const px = 768, sc = px / W, ph = Math.round(D * sc);
  topPlane(group, W - 0.02, D - 0.02, TOP + 0.0305, tex(px, ph, (g, w, h) => {
    g.fillStyle = '#6a4428'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 7000, ['#54341e', '#86583a', '#4a2e1a', '#94664a'], 1.8);
    // The lines, scratched in: a dark groove with a pale edge of disturbed earth.
    const P = i => { const q = adPoint(i); return [w / 2 + q.x * sc, h / 2 + q.z * sc]; };
    for (const [col, lw] of [['rgba(232,200,150,.55)', 11], ['#3a2210', 6]]) {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
      for (const l of window.LibrariumRules.adugo.LINES) { g.beginPath(); g.moveTo(...P(l[0])); for (const i of l.slice(1)) g.lineTo(...P(i)); g.stroke(); }
    }
    g.fillStyle = '#3a2210';
    for (let i = 0; i < 31; i++) { const [x, y] = P(i); g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  }), { roughness: 0.95 });
  const y = TOP + 0.031, shown = [];
  const jag = adPiece(true), j = adPoint(17); jag.position.set(j.x, y, j.z); group.add(jag); shown.push(jag);
  for (const i of [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 13, 16, 21]) { const d = adPiece(false), q = adPoint(i); d.position.set(q.x, y, q.z); group.add(d); shown.push(d); }
  group.userData.display = shown;
  return y;
}
