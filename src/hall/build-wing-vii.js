/* --- Wing VII, Games of Reason: the tables (rules in src/rules/nim.js, kayles.js, sim.js, hanoi.js, fifteen.js)
 *   Nim: a walnut tray with rows of ivory counters, and a dish at your side for the counters taken.
 *   Kayles: a strip of green baize with thirteen turned skittles in a row.
 *   Sim: a sheet of paper with six dots at the corners of a hexagon, the fifteen lines pencilled in faintly.
 *   The Tower of Hanoi: a board with three pegs and up to eight discs, maple and walnut by turns, as in a turned set.
 *   The Fifteen Puzzle: a shallow wooden tray of sixteen squares and fifteen boxwood blocks with black numerals.
 * Each build returns the height of its playing surface. Positions are in the exhibit's own frame: +z toward the
 * visitor, the plinth's top at TOP. */
const NM_S = 0.048, NM_ROW = 0.075; // between counters in a row; between rows
const nmAt = (heap, k, rows) => V3((k - 4.5) * NM_S, TOP + 0.03, (heap - (rows - 1) / 2) * NM_ROW - 0.02);
const nmDish = k => { const a = k * 2.4, r = 0.012 * Math.sqrt(k); return V3(0.36 + Math.cos(a) * r, TOP + 0.03 + (k % 3) * 0.004, 0.2 + Math.sin(a) * r); };
const nmGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.008, 24), nmMat = new THREE.MeshStandardMaterial({ color: 0xeee3c8, roughness: 0.35 });
function nmCounter() { const m = new THREE.Mesh(nmGeo, nmMat); m.userData.mats = [nmMat]; return m; }
function buildNim(group) {
  const walnut = new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.5 });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 0.36), walnut); tray.position.set(-0.02, TOP + 0.0125, -0.02); group.add(tray);
  const face = topPlane(group, 0.58, 0.32, TOP + 0.0255, tex(512, 288, (g, w, h) => woodGrain(g, w, h, '#7a4c2c', '#5a361c')), { roughness: 0.5 });
  face.position.x = -0.02; face.position.z = -0.02;
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.022, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide }));
  dish.position.set(0.36, TOP + 0.011, 0.2); group.add(dish);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.07, 32), dish.material); base.rotation.x = -Math.PI / 2; base.position.set(0.36, TOP + 0.002, 0.2); group.add(base);
  const shown = []; [3, 4, 5].forEach((n, heap) => { for (let k = 0; k < n; k++) { const m = nmCounter(); m.position.copy(nmAt(heap, k, 3)); group.add(m); shown.push(m); } });
  group.userData.display = shown;
  return TOP + 0.026;
}

const KY_S = 0.064; // between pins
const kyAt = (i, n) => V3((i - (n - 1) / 2) * KY_S, TOP + 0.012, 0);
const kyGeo = (() => { const pts = [[0, 0], [0.012, 0], [0.016, 0.02], [0.015, 0.045], [0.009, 0.062], [0.011, 0.072], [0.008, 0.082], [0, 0.085]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(pts, 18); })();
const kyMat = new THREE.MeshStandardMaterial({ color: 0xe0c08a, roughness: 0.45 }), kyBand = new THREE.MeshStandardMaterial({ color: 0x8c2a1c, roughness: 0.5 });
function kyPin() {
  const g = new THREE.Group(), body = new THREE.Mesh(kyGeo, kyMat), band = new THREE.Mesh(new THREE.CylinderGeometry(0.0152, 0.0152, 0.006, 18), kyBand);
  band.position.y = 0.05; g.add(body, band); g.userData.mats = [kyMat]; return g;
}
const KY_TILT = i => (i % 2 ? 0.9 : -0.9);
const kyDown = (g, i) => { g.rotation.set(-Math.PI / 2, 0, KY_TILT(i)); }; // lying on its side, its head toward the far rail
const kyDownAt = (i, n) => { const p = kyAt(i, n); p.y += 0.015; p.z -= 0.004; return p; };
function buildKayles(group) {
  const baize = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.012, 0.2), new THREE.MeshStandardMaterial({ color: 0x2f5a34, roughness: 0.95 })); baize.position.y = TOP + 0.006; group.add(baize);
  for (const z of [-0.105, 0.105]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.03, 0.012), MAT.woodDark); rail.position.set(0, TOP + 0.015, z); group.add(rail); }
  const shown = [];
  for (let i = 0; i < 13; i++) { const p = kyPin(); p.position.copy(kyAt(i, 13)); if (i === 1) { kyDown(p, i); p.position.copy(kyDownAt(i, 13)); } group.add(p); shown.push(p); }
  group.userData.display = shown;
  return TOP + 0.012;
}

const SM_R = 0.2; // the hexagon's radius
const smDot = i => { const a = Math.PI / 2 + i * (TAU / 6); return V3(Math.cos(a) * SM_R, 0, Math.sin(a) * SM_R); }; // dot 0 nearest the visitor, then round to the left
const SM_COL = [0xb0261c, 0x24467a];
function smPaper() {
  return tex(640, 640, (g, w) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, w);
    const px = p => [w / 2 + p.x / 0.56 * w, w / 2 + p.z / 0.56 * w];
    g.strokeStyle = 'rgba(80,70,60,.28)'; g.lineWidth = 2; g.setLineDash([6, 6]);
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { g.beginPath(); g.moveTo(...px(smDot(a))); g.lineTo(...px(smDot(b))); g.stroke(); }
    g.setLineDash([]); g.fillStyle = '#1e1812'; g.font = '22px "Amethysta", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) { const [x, y] = px(smDot(i)); g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); const [lx, ly] = px(smDot(i).multiplyScalar(1.17)); g.fillText(String(i + 1), lx, ly); }
    g.font = 'italic 26px "Amethysta", serif'; g.fillStyle = '#5a4a3a'; g.fillText('SIM', w / 2, w - 30);
  });
}
function buildSim(group) {
  const slope = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.62), MAT.woodDark); slope.position.y = TOP + 0.01; group.add(slope);
  topPlane(group, 0.56, 0.56, TOP + 0.0205, smPaper(), { roughness: 0.9 });
  // A red pencil and a blue one, at the near edge.
  SM_COL.forEach((c, k) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })); p.rotation.z = Math.PI / 2; p.rotation.y = 0.15 - k * 0.3; p.position.set(-0.12 + k * 0.24, TOP + 0.025, 0.27); group.add(p); });
  group.userData.display = [];
  return TOP + 0.021;
}

const HN_PEG = [-0.22, 0, 0.22], HN_T = 0.016; // the pegs' x; a disc's thickness
const hnAt = (peg, level) => V3(HN_PEG[peg], TOP + 0.024 + level * HN_T + HN_T / 2, 0);
const hnMats = [new THREE.MeshStandardMaterial({ color: 0xd9b27a, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.45 })];
function hnDisc(d) { // d 1 (smallest) to 8
  const r = 0.022 + d * 0.0105, pts = [[0.009, -HN_T / 2], [r - 0.003, -HN_T / 2], [r, -HN_T / 2 + 0.003], [r, HN_T / 2 - 0.003], [r - 0.003, HN_T / 2], [0.009, HN_T / 2]].map(([x, y]) => new THREE.Vector2(x, y));
  const mat = hnMats[d % 2], m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat); m.userData.mats = [mat]; m.userData.d = d; return m;
}
function buildHanoi(group) {
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.024, 0.2), new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.5 })); base.position.y = TOP + 0.012; group.add(base);
  for (const x of HN_PEG) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.17, 12), new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.4 })); p.position.set(x, TOP + 0.024 + 0.085, 0); group.add(p); }
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshStandardMaterial({ map: plaqueTex('La Tour d\'Hanoï', 'N. Claus (de Siam)'), metalness: 0.6, roughness: 0.4 })); plate.position.set(0, TOP + 0.012, 0.1005); group.add(plate);
  const shown = []; for (let d = 8; d >= 1; d--) { const m = hnDisc(d); m.position.copy(hnAt(0, 8 - d)); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return TOP + 0.024;
}

const FF_S = 0.056; // a square
const ffAt = i => V3(((i & 3) - 1.5) * FF_S, TOP + 0.024, ((i >> 2) - 1.5) * FF_S);
const ffBlockGeo = new THREE.BoxGeometry(FF_S - 0.003, 0.016, FF_S - 0.003), ffSide = new THREE.MeshStandardMaterial({ color: 0xd8bf8e, roughness: 0.5 });
const ffFaces = {};
function ffBlock(v) {
  if (!ffFaces[v]) ffFaces[v] = tex(128, 128, (g, w) => { woodGrain(g, w, w, '#e8d3a4', '#cfb27a'); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, w - 6); g.fillStyle = '#1a120c'; g.font = 'bold 64px "Amethysta", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(v), w / 2, w / 2 + 4); });
  const top = new THREE.MeshStandardMaterial({ map: ffFaces[v], roughness: 0.5 }), m = new THREE.Mesh(ffBlockGeo, [ffSide, ffSide, top, ffSide, ffSide, ffSide]);
  m.userData.mats = [top]; m.userData.v = v; return m;
}
function buildFifteen(group) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3820, roughness: 0.5 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4 * FF_S + 0.03, 0.012, 4 * FF_S + 0.03), wood); floor.position.y = TOP + 0.006; group.add(floor);
  const W = 4 * FF_S + 0.03;
  for (const [x, z, w, d] of [[0, -W / 2, W, 0.015], [0, W / 2, W, 0.015], [-W / 2, 0, 0.015, W], [W / 2, 0, 0.015, W]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), wood); b.position.set(x, TOP + 0.015, z); group.add(b); }
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.06), new THREE.MeshStandardMaterial({ map: plaqueTex('The Gem Puzzle', 'Boston, 1880'), metalness: 0.5, roughness: 0.45 })); lid.position.set(0, TOP + 0.016, W / 2 + 0.0081); group.add(lid);
  const shown = []; for (let i = 0; i < 15; i++) { const m = ffBlock(i + 1); m.position.copy(ffAt(i)); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return TOP + 0.012;
}

/* --- Tangram: a black lacquered board with the figure inlaid in dark wood, and at your right a box holding the
 * seven pale pieces as the square they were cut from. TG_U metres to a small triangle's leg. A figure is drawn in
 * its own frame, turned by its tilt, and centred on the left of the board. */
const TG_U = 0.05, TG_FIG = V3(-0.12, 0, 0.0), TG_BOX = V3(0.24, 0, -0.07), TGM_H = 0.007;
const tgFrame = fig => { // engine (x, y) to the board's (x, z), for this figure
  const a = (fig.tilt || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), pts = fig.sol.flatMap(([, q]) => q).map(([x, y]) => [x * c - y * s, x * s + y * c]);
  const mx = (Math.min(...pts.map(p => p[0])) + Math.max(...pts.map(p => p[0]))) / 2, my = (Math.min(...pts.map(p => p[1])) + Math.max(...pts.map(p => p[1]))) / 2;
  return ([x, y]) => [TG_FIG.x + (x * c - y * s - mx) * TG_U, TG_FIG.z - (x * s + y * c - my) * TG_U];
};
// The box: the pieces in the square, as the figure 'square' lays them out, a little smaller.
const tgBoxFrame = () => { const a = Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return ([x, y]) => [TG_BOX.x + ((x - 2) * c - (y - 2) * s) * TG_U * 0.92, TG_BOX.z - ((x - 2) * s + (y - 2) * c) * TG_U * 0.92]; };
const tgHome = () => { const sq = R.tangram.FIGS[0], used = new Set(); return R.tangram.PIECES.map(t => { const n = sq.sol.findIndex(([u], j) => u === t && !used.has(j)); used.add(n); return sq.sol[n][1]; }); };
// A flat prism over a polygon given in board (x, z): the mesh sits at its centroid.
function tgSlab(pts, h, mat) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x - cx, -(z - cz))));
  const g = h ? new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1 }) : new THREE.ShapeGeometry(sh);
  const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(cx, 0, cz); m.userData.c = V3(cx, 0, cz); return m;
}
const tgPieceMat = () => new THREE.MeshStandardMaterial({ color: 0xead6a8, roughness: 0.45 });
const tgInlay = new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: 0.75 }), TG_HAND = V3(0.24, 0, 0.12); // the held piece, between the figure and the box
function tgFigure(group, fig) { // the figure's dark inlay
  const f = tgFrame(fig), out = [];
  for (const [, q] of fig.sol) { const m = tgSlab(q.map(f), 0, tgInlay); m.position.y = TOP + 0.0204; group.add(m); out.push(m); }
  // a pale line round the figure's edge would give the answer away; the pieces of the inlay meet without seams
  return out;
}
function buildTangram(group) {
  const lac = new THREE.MeshStandardMaterial({ color: 0x0e0605, roughness: 0.3, metalness: 0.05 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.02, 0.42), lac); board.position.y = TOP + 0.01; group.add(board);
  const rim = new THREE.MeshStandardMaterial({ color: 0x4a100b, roughness: 0.35 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.16), rim); box.position.set(TG_BOX.x, TOP + 0.024, TG_BOX.z); group.add(box);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshStandardMaterial({ map: plaqueTex('七巧圖 · Tangram', 'Seven boards of skill'), metalness: 0.5, roughness: 0.45 }));
  plate.position.set(-0.12, TOP + 0.01, 0.2105); group.add(plate);
  const shown = tgFigure(group, R.tangram.FIGS[0]);
  const bf = tgBoxFrame(); tgHome().forEach(q => { const m = tgSlab(q.map(bf), TGM_H, tgPieceMat()); m.position.y = TOP + 0.028; group.add(m); shown.push(m); });
  group.userData.display = shown;
  return TOP + 0.028;
}

/* --- The Icosian Game: Jaques's flat board of 1859, a round of mahogany with the dodecahedron's thirty lines
 * inlaid in brass, twenty holes, and twenty ivory pegs numbered 1 to 20 in a rack. A red cord runs from peg to peg. */
const IC_R = 0.17;
const icAt = v => { const [x, y] = R.icosian.XY[v]; return V3(x * IC_R, TOP + 0.03, -y * IC_R); };
const icRack = n => V3(0.26 + ((n - 1) % 2) * 0.03, TOP + 0.03, -0.14 + ((n - 1) >> 1) * 0.03);
const icPegFaces = {};
function icPeg(n) {
  if (!icPegFaces[n]) icPegFaces[n] = tex(64, 64, (g, w) => { g.fillStyle = '#f2e8d0'; g.fillRect(0, 0, w, w); g.fillStyle = '#2a1a10'; g.font = 'bold 34px "Amethysta", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, w / 2 + 2); });
  const side = new THREE.MeshStandardMaterial({ color: 0xece0c4, roughness: 0.35 }), top = new THREE.MeshStandardMaterial({ map: icPegFaces[n], roughness: 0.35 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.009, 0.026, 18), [side, top, side]); m.userData.mats = [side, top]; m.userData.n = n; return m;
}
function icCord(a, b) { // a length of red cord from peg top to peg top
  const len = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, len, 6), new THREE.MeshStandardMaterial({ color: 0xa3201a, roughness: 0.6 }));
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); return m;
}
function buildIcosian(group) {
  const mah = new THREE.MeshStandardMaterial({ color: 0x5a2516, roughness: 0.4 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.21, 0.022, 64), mah); disc.position.y = TOP + 0.011; group.add(disc);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.3 });
  for (const [a, b] of R.icosian.EDGES) { const A = icAt(a), B = icAt(b); A.y = B.y = TOP + 0.0225; const l = A.distanceTo(B); const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.001, 0.003), brass); m.position.copy(A).add(B).multiplyScalar(0.5); m.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); group.add(m); }
  const hole = new THREE.MeshStandardMaterial({ color: 0x120804, roughness: 0.9 });
  for (let v = 0; v < 20; v++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.002, 16), hole); h.position.copy(icAt(v)); h.position.y = TOP + 0.0225; group.add(h); }
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.32), mah); rack.position.set(0.275, TOP + 0.008, 0.005); group.add(rack);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshStandardMaterial({ map: plaqueTex('The Icosian Game', 'Jaques & Son, 1859'), metalness: 0.5, roughness: 0.45 }));
  plate.position.set(-0.13, TOP + 0.001, 0.2); plate.rotation.x = -Math.PI / 2; group.add(plate);
  const shown = []; for (let n = 1; n <= 20; n++) { const p = icPeg(n); p.position.copy(icRack(n)); group.add(p); shown.push(p); }
  group.userData.display = shown;
  return TOP + 0.022;
}

/* --- Sprouts: a sheet of paper on a slope, with a pencil. The drawing is the engine's (spots and lines on a sheet from
 * -1 to 1), each line laid as a flat ribbon of SPRT_K points so that it can glide when the drawing makes room. */
const SPRT_U = 0.27, SPRT_K = 40, SPRT_INK = new THREE.MeshBasicMaterial({ color: 0x0c0a08, side: THREE.DoubleSide });
const sprtAt = (x, y, h = 0) => V3(x * SPRT_U, TOP + 0.0212 + h, -y * SPRT_U);
function sprtEven(pts) { // the line rounded off, as SPRT_K points evenly spaced along it
  let p = pts; for (let t = 0; t < 2; t++) { const q = [p[0]]; for (let k = 0; k + 1 < p.length; k++) { const [a, b] = [p[k], p[k + 1]]; if (k) q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (k + 2 < p.length) q.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p[p.length - 1]); p = q; }
  const at = [0]; for (let k = 1; k < p.length; k++) at.push(at[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const out = [], len = at[at.length - 1] || 1; let k = 0;
  for (let n = 0; n < SPRT_K; n++) { const d = len * n / (SPRT_K - 1); while (k + 2 < p.length && at[k + 1] < d) k++; const u = Math.min(1, (d - at[k]) / (at[k + 1] - at[k] || 1)); out.push([p[k][0] + (p[k + 1][0] - p[k][0]) * u, p[k][1] + (p[k + 1][1] - p[k][1]) * u]); }
  return out;
}
function sprtRibbon(mat, w = 0.0046) {
  const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPRT_K * 6), 3));
  for (let k = 0; k + 1 < SPRT_K; k++) idx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2);
  g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.userData.w = w; m.frustumCulled = false; return m;
}
function sprtLay(m, pts, h = 0) { // lay a ribbon along its points
  const a = m.geometry.attributes.position, w = m.userData.w / 2;
  for (let k = 0; k < SPRT_K; k++) {
    const A = pts[Math.max(0, k - 1)], B = pts[Math.min(SPRT_K - 1, k + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, p = sprtAt(pts[k][0], pts[k][1], h), nx = -dy / l * w, nz = -dx / l * w;
    a.setXYZ(2 * k, p.x + nx, p.y, p.z + nz); a.setXYZ(2 * k + 1, p.x - nx, p.y, p.z - nz);
  }
  a.needsUpdate = true; return m;
}
function sprtSpot() { const mat = new THREE.MeshStandardMaterial({ color: 0x0c0a08, roughness: 0.9 }), m = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.003, 24), mat); m.userData.mats = [mat]; return m; }
function buildSprouts(group) {
  const slope = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.02, 0.68), MAT.woodDark); slope.position.y = TOP + 0.01; group.add(slope);
  topPlane(group, 0.6, 0.6, TOP + 0.0205, tex(512, 512, (g, w) => {
    g.fillStyle = '#f4eedd'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(90,110,140,.16)'; g.lineWidth = 1;
    for (let k = 1; k < 20; k++) { const q = k * w / 20; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, w); g.moveTo(0, q); g.lineTo(w, q); g.stroke(); }
    g.font = 'italic 20px "Amethysta", serif'; g.fillStyle = '#5a4a3a'; g.textAlign = 'center'; g.fillText('SPROUTS', w / 2, w - 8);
  }), { roughness: 0.92 });
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.17, 6), new THREE.MeshStandardMaterial({ color: 0xc8922a, roughness: 0.5 })); pencil.rotation.z = Math.PI / 2; pencil.position.set(0.1, TOP + 0.0245, 0.32); group.add(pencil);
  // On show: a finished game from three spots, 7 lines long.
  const shown = [], lines = [[[-0.264,0.143],[-0.366,0.25],[-0.461,0.249],[-0.549,0.166],[-0.556,0.053],[-0.504,-0.035]],[[-0.504,-0.035],[-0.403,-0.035],[-0.358,-0.016],[-0.327,0.009],[-0.297,0.047],[-0.264,0.143]],[[-0.264,0.143],[-0.352,0.131],[-0.377,0.128],[-0.45,0.147]],[[-0.45,0.147],[-0.449,0.072],[-0.462,0.045],[-0.504,-0.035]],[[-0.047,-0.553],[-0.148,-0.552],[-0.194,-0.555],[-0.291,-0.583]],[[-0.291,-0.583],[-0.219,-0.654],[-0.175,-0.668],[-0.136,-0.664],[-0.096,-0.64],[-0.047,-0.553]],[[-0.201,-0.107],[-0.349,-0.174],[-0.453,-0.19],[-0.557,-0.174],[-0.638,-0.107],[-0.682,-0.018],[-0.698,0.082],[-0.683,0.183],[-0.634,0.278],[-0.552,0.352],[-0.449,0.397],[-0.285,0.422]],[[-0.285,0.422],[-0.201,0.299],[-0.15,0.238],[-0.12,0.158],[-0.133,0.073],[-0.172,-0.01],[-0.201,-0.107]],[[-0.201,-0.107],[-0.102,-0.093],[-0.062,-0.067],[-0.038,-0.038],[-0.011,0],[0.058,0.073]],[[0.058,0.073],[0.027,0.224],[-0.01,0.303],[-0.064,0.37],[-0.134,0.417],[-0.285,0.422]],[[-0.291,-0.583],[-0.276,-0.475],[-0.229,-0.377]],[[-0.229,-0.377],[-0.143,-0.431],[-0.095,-0.463],[-0.047,-0.553]],[[-0.229,-0.377],[-0.153,-0.31],[-0.11,-0.288],[-0.074,-0.274],[-0.031,-0.259],[0.052,-0.226]],[[0.052,-0.226],[0.086,-0.144],[0.1,-0.102],[0.106,-0.064],[0.102,-0.017],[0.058,0.073]]];
  const spots = [[-0.264,0.143],[-0.201,-0.107],[-0.047,-0.553],[-0.504,-0.035],[-0.45,0.147],[-0.291,-0.583],[-0.285,0.422],[0.058,0.073],[-0.229,-0.377],[0.052,-0.226]];
  lines.forEach(l => { const m = sprtLay(sprtRibbon(SPRT_INK), sprtEven(l)); group.add(m); shown.push(m); });
  spots.forEach(([x, y]) => { const m = sprtSpot(); m.position.copy(sprtAt(x, y)); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return TOP + 0.021;
}
