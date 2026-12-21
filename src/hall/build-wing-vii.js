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
