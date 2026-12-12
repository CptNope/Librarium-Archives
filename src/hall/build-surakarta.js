/* --- Surakarta (Wing VI): the Javanese game of loops. A board of 6 by 6 points; the inner circuit's lines and
 * small corner loops inlaid in red, the outer circuit's and its large loops in green; twelve pale shells a side
 * against twelve dark pebbles, as the game was played with shells and stones on lines drawn in the sand. Drawn for
 * the hall after the board as it was published in 1970, not copied from any one set. */
const SK_S = 0.074; // the step between points
const SK_COLOURS = [0x8e1c16, 0x16583a]; // the inner circuit, the outer
const SK_Y = TOP + 0.042; // the board's face
// Point i (row 0 nearest the visitor, column 0 at the left), on the board's face.
function skPt(i) { const r = (i / 6) | 0, c = i % 6; return V3((c - 2.5) * SK_S, SK_Y, (2.5 - r) * SK_S); }
// The way round the corner loop from point a to point b (both on the loop's circle): the long way, outside the
// grid, as points every few degrees.
function skLoop(a, b) {
  const A = skPt(a), B = skPt(b);
  let C = null;
  for (const corner of [0, 5, 30, 35]) { const K = skPt(corner); if (K.distanceTo(A) < 2.5 * SK_S && Math.abs(K.distanceTo(A) - K.distanceTo(B)) < 1e-6) { C = K; break; } }
  const R = C.distanceTo(A), a0 = Math.atan2(A.z - C.z, A.x - C.x);
  let d = Math.atan2(B.z - C.z, B.x - C.x) - a0;
  while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
  d -= Math.sign(d) * TAU; // three quarters of a turn, round the outside
  const out = [];
  for (let k = 1; k < 28; k++) { const t = a0 + d * k / 28; out.push(V3(C.x + Math.cos(t) * R, SK_Y, C.z + Math.sin(t) * R)); }
  return out;
}
function skTube(group, pts, colour, r = 0.0055) {
  const curve = pts.length === 2 ? new THREE.LineCurve3(pts[0], pts[1]) : new THREE.CatmullRomCurve3(pts);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length === 2 ? 1 : 64, r, 6, false), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.45 }));
  m.scale.y = 0.5; m.position.y = SK_Y * 0.5 + 0.0012; group.add(m); // flattened into the board's face
  return m;
}
const SK_SHELL = 0xeee4cf, SK_PEBBLE = 0x2e2a28;
function skPiece(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: pl ? SK_PEBBLE : SK_SHELL, roughness: pl ? 0.6 : 0.35 });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 18, 12), mat); m.scale.set(1, pl ? 0.55 : 0.62, pl ? 0.9 : 1.15); m.userData.mats = [mat];
  m.rotation.y = Math.random() * TAU;
  return m;
}
function buildSurakarta(group) {
  const W = 5 * SK_S + 4 * SK_S + 0.1; // the grid, the large loops on each side, and a margin
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x8a6238, roughness: 0.6 }));
  board.position.y = TOP + 0.02; group.add(board);
  const px = 1024, sc = px / W;
  topPlane(group, W, W, SK_Y + 0.0005, tex(px, px, g => {
    woodGrain(g, px, px, '#bf9660', '#86592c');
    g.strokeStyle = 'rgba(30,16,6,.9)'; g.lineWidth = 4; g.lineCap = 'round';
    const P = i => { const p = skPt(i); return [px / 2 + p.x * sc, px / 2 + p.z * sc]; };
    for (let k = 0; k < 6; k++) for (const [a, b] of [[k * 6, k * 6 + 5], [k, 30 + k]]) { g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); }
    g.fillStyle = 'rgba(40,24,10,.8)';
    for (let i = 0; i < 36; i++) { g.beginPath(); g.arc(...P(i), 5, 0, TAU); g.fill(); }
  }), { roughness: 0.7 });
  // The two circuits, inlaid: each line of the circuit end to end, and the loop that carries it on to the next.
  SK_CIRCUITS_DRAW.forEach((lines, c) => {
    for (const [a, b] of lines) skTube(group, [skPt(a), skPt(b)], SK_COLOURS[c]);
    for (let k = 0; k < 4; k++) { const from = lines[k][1], to = lines[(k + 1) % 4][0]; skTube(group, [skPt(from), ...skLoop(from, to), skPt(to)], SK_COLOURS[c]); }
  });
  // Shown at rest: the pieces where a game begins.
  const shown = [];
  for (let i = 0; i < 36; i++) { if (i >= 12 && i < 24) continue; const m = skPiece(i < 12 ? 0 : 1); m.position.copy(skPt(i)).setY(SK_Y + 0.012); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return SK_Y;
}
// Each circuit's four lines, end to end in the order the circuit runs (as the rules list them).
const SK_CIRCUITS_DRAW = [1, 2].map(a => { const z = 5 - a; return [[a * 6, a * 6 + 5], [z, 30 + z], [z * 6 + 5, z * 6], [30 + a, a]]; });
