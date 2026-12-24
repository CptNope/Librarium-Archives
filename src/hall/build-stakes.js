/* --- Dice and stakes: Craps and Crown and Anchor (Wing IV), Sic Bo (Wing VI), Pig (Wing V) and Baccarat (Wing IV).
 * The three cloths share one table: a felt tray for the dice at the left, the cloth at the right. The counters, the
 * die turns and the presenters' helpers are Roulette's and Shut the Box's (build-classics.js); presenters: table-stakes.js. */
const STK_TRAY = { x: -0.53, z: 0, r: 0.17 };
const STK_TABLE = { w: 1.62, d: 0.78 };
// Each cloth: its middle, size, and where every spot lies ({ x, z, w, d }, from the cloth's middle).
const STK_CLOTH = {
  crown: { x: 0.2, w: 0.74, d: 0.5, bg: ['#1d3a6b', '#19335f', '#234577'], ring: 0.8,
    at(s) { const k = ['spade', 'anchor', 'club', 'heart', 'crown', 'diamond'].indexOf(s); return { x: (k % 3 - 1) * 0.225, z: k < 3 ? -0.115 : 0.115, w: 0.215, d: 0.22 }; } },
  sicbo: { x: 0.23, w: 0.98, d: 0.5, bg: ['#7a1a16', '#6c1512', '#86221c'], ring: 0.4,
    at(s) {
      const u = 0.0665, X = c => -7 * u + c * u, n = +s.slice(1), cell = (c, w, z, d) => ({ x: X(c + w / 2), z, w: w * u, d });
      if (s === 'small') return cell(0, 3, -0.16, 0.13); if (s === 'big') return cell(11, 3, -0.16, 0.13); if (s === 'any') return cell(0, 2, -0.045, 0.1);
      if (s[0] === 'd') return cell(3 + (n - 1) * 8 / 6, 8 / 6, -0.16, 0.13); if (s[0] === 't') return cell(2 + (n - 1) * 2, 2, -0.045, 0.1);
      return s[0] === 'n' ? cell(n - 4, 1, 0.06, 0.11) : cell((n - 1) * 14 / 6, 14 / 6, 0.17, 0.11);
    } },
  craps: { x: 0.2, w: 0.78, d: 0.54, bg: ['#14523a', '#0f442f', '#1a5f45'], ring: 0.6,
    at(s) { return { seven: { x: -0.185, z: -0.085, w: 0.36, d: 0.09 }, craps: { x: 0.185, z: -0.085, w: 0.36, d: 0.09 }, field: { x: 0, z: 0.015, w: 0.73, d: 0.1 }, dont: { x: 0, z: 0.11, w: 0.73, d: 0.08 }, pass: { x: 0, z: 0.205, w: 0.73, d: 0.1 } }[s]; },
    point: n => ({ x: ([4, 5, 6, 8, 9, 10].indexOf(n) - 2.5) * 0.1217, z: -0.19 }) },
};
const stkSpot = (id, s) => { const C = STK_CLOTH[id], b = C.at(s); return { x: C.x + b.x, z: b.z, w: b.w, d: b.d }; };
// A crown, an anchor or a suit, drawn in a square of side s about (x, y).
function stkSign(g, sign, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = col; g.strokeStyle = col; g.lineJoin = g.lineCap = 'round';
  if (sign === 'crown') {
    g.beginPath(); g.moveTo(-38, 22); g.lineTo(-42, -20); g.lineTo(-20, 2); g.lineTo(0, -34); g.lineTo(20, 2); g.lineTo(42, -20); g.lineTo(38, 22); g.closePath(); g.fill(); g.fillRect(-38, 27, 76, 10);
    for (const [a, b] of [[-42, -25], [0, -39], [42, -25]]) { g.beginPath(); g.arc(a, b, 6, 0, TAU); g.fill(); }
  } else if (sign === 'anchor') {
    g.lineWidth = 9; g.beginPath(); g.arc(0, -34, 8, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 38); g.moveTo(-20, -12); g.lineTo(20, -12); g.stroke();
    g.beginPath(); g.arc(0, 4, 35, Math.PI * 0.06, Math.PI * 0.94); g.stroke();
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 46, 12); g.lineTo(k * 34, -8); g.lineTo(k * 22, 12); g.closePath(); g.fill(); }
  } else if (sign === 'heart') { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-62, -6, -34, -48, 0, -18); g.bezierCurveTo(34, -48, 62, -6, 0, 38); g.fill(); }
  else if (sign === 'diamond') { g.beginPath(); g.moveTo(0, -42); g.lineTo(32, 0); g.lineTo(0, 42); g.lineTo(-32, 0); g.closePath(); g.fill(); }
  else if (sign === 'spade') { g.beginPath(); g.moveTo(0, -42); g.bezierCurveTo(60, 2, 32, 38, 3, 16); g.lineTo(14, 40); g.lineTo(-14, 40); g.lineTo(-3, 16); g.bezierCurveTo(-32, 38, -60, 2, 0, -42); g.fill(); }
  else { for (const [a, b] of [[0, -20], [-20, 8], [20, 8]]) { g.beginPath(); g.arc(a, b, 18, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(-3, 0); g.lineTo(-13, 40); g.lineTo(13, 40); g.lineTo(3, 0); g.closePath(); g.fill(); }
  g.restore();
}
const STK_RED = sign => sign === 'heart' || sign === 'diamond';
function stkPips(g, n, x, y, s) { // a die's face, printed on the cloth
  g.fillStyle = '#f6efdc'; g.beginPath(); g.moveTo(x - s / 2, y - s / 2); g.lineTo(x + s / 2, y - s / 2); g.lineTo(x + s / 2, y + s / 2); g.lineTo(x - s / 2, y + s / 2); g.closePath(); g.fill(); g.fillStyle = n === 1 || n === 4 ? '#a3221c' : '#1c1612';
  const q = s * 0.27, P = { 1: [[0, 0]], 2: [[-q, -q], [q, q]], 3: [[-q, -q], [0, 0], [q, q]], 4: [[-q, -q], [q, -q], [-q, q], [q, q]], 5: [[-q, -q], [q, -q], [0, 0], [-q, q], [q, q]], 6: [[-q, -q], [q, -q], [-q, 0], [q, 0], [-q, q], [q, q]] }[n];
  for (const [a, b] of P) { g.beginPath(); g.arc(x + a, y + b, s * (n === 1 ? 0.13 : 0.09), 0, TAU); g.fill(); }
}
function stkCloth(id, g, W, H) {
  const C = STK_CLOTH[id], G = R[id], k = W / C.w, gold = '#ead9a8';
  g.fillStyle = C.bg[0]; g.fillRect(0, 0, W, H); speckle(g, W, H, 5000, C.bg.slice(0), 1.4); g.strokeStyle = gold; g.lineWidth = 4; g.strokeRect(10, 10, W - 20, H - 20); g.textAlign = 'center'; g.textBaseline = 'middle';
  const say = (t, x, y, px, col = '#f3ead0', w = 700) => { g.fillStyle = col; g.font = `${w} ${Math.round(px)}px Georgia, serif`; g.fillText(t, x, y); };
  for (const s of Object.keys(G.SPOTS)) {
    const b = C.at(s), x = b.x * k + W / 2, y = b.z * k + H / 2, w = b.w * k, d = b.d * k, n = +s.slice(1); g.strokeStyle = gold; g.lineWidth = 3;
    if (id === 'crown') { g.fillStyle = '#f1e6c8'; g.fillRect(x - w / 2 + 5, y - d / 2 + 5, w - 10, d - 10); g.strokeRect(x - w / 2, y - d / 2, w, d); stkSign(g, s, x, y, d * 0.74, STK_RED(s) ? '#a3221c' : s === 'crown' ? '#b07a12' : s === 'anchor' ? '#1d3a6b' : '#1c1612'); continue; }
    g.strokeRect(x - w / 2, y - d / 2, w, d);
    if (id === 'craps') {
      const T = { pass: ['PASS LINE', '1 to 1'], dont: ['DON\'T PASS', '1 to 1 · bar 12'], field: ['FIELD  ·  2  3  4  9  10  11  12', '1 to 1 · 2 and 12 pay 2 to 1'], seven: ['ANY SEVEN', '4 to 1'], craps: ['ANY CRAPS', '7 to 1'] }[s];
      say(T[0], x, y - d * 0.16, k * (s === 'pass' ? 0.036 : 0.026)); say(T[1], x, y + d * 0.26, k * 0.018, gold, 400); continue;
    }
    if (s === 'small' || s === 'big') { say(s === 'small' ? 'SMALL' : 'BIG', x, y - d * 0.2, k * 0.034); say(s === 'small' ? '4 to 10' : '11 to 17', x, y + d * 0.1, k * 0.022, gold); say('1 to 1', x, y + d * 0.34, k * 0.017, gold, 400); }
    else if (s === 'any') { say('ANY', x, y - d * 0.27, k * 0.021); say('TRIPLE', x, y, k * 0.021); say('30 to 1', x, y + d * 0.31, k * 0.016, gold, 400); }
    else if (s[0] === 'd') { for (const q of [-1, 1]) stkPips(g, n, x + q * k * 0.018, y - d * 0.1, k * 0.032); say('10 to 1', x, y + d * 0.33, k * 0.016, gold, 400); }
    else if (s[0] === 't') { for (const q of [-1, 0, 1]) stkPips(g, n, x + q * k * 0.036, y - d * 0.12, k * 0.032); say('180 to 1', x, y + d * 0.32, k * 0.016, gold, 400); }
    else if (s[0] === 'n') { say(String(n), x, y - d * 0.16, k * 0.034); say(`${G.TOTAL[n]} to 1`, x, y + d * 0.3, k * 0.0155, gold, 400); }
    else { stkPips(g, n, x - k * 0.035, y, k * 0.058); say('1, 2 or 3', x + k * 0.034, y - d * 0.14, k * 0.0165, gold, 400); say('to 1', x + k * 0.034, y + d * 0.16, k * 0.0165, gold, 400); }
  }
  if (id === 'craps') for (const n of [4, 5, 6, 8, 9, 10]) { const p = C.point(n), x = p.x * k + W / 2, y = p.z * k + H / 2, w = 0.1217 * k, d = 0.1 * k; g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(x - w / 2, y - d / 2, w, d); say(n === 6 ? 'SIX' : n === 9 ? 'NINE' : String(n), x, y + d * 0.08, k * 0.034, '#e9c25a'); }
}
// A die with signs for pips (Crown and Anchor's), its faces placed as cubeDie's are.
function stkSignDie(size) {
  return new THREE.Mesh(new THREE.BoxGeometry(size, size, size), [1, 6, 2, 5, 3, 4].map(n => new THREE.MeshStandardMaterial({ map: tex(128, 128, (g, w) => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, w); const s = R.crown.SIGN[n]; stkSign(g, s, 64, 64, 92, STK_RED(s) ? '#a3221c' : s === 'crown' ? '#9a6608' : '#1b2a4a'); }), roughness: 0.75 })));
}
const stkDie = id => (id === 'crown' ? stkSignDie(0.05) : id === 'craps' ? cubeDie(0.046, '#b3261c', '#fbf3e4') : cubeDie(0.046, '#f4eddc', '#1c1612'));
const stkDieAt = (k, n) => V3(STK_TRAY.x + (n === 2 ? (k - 0.5) * 0.1 : [-0.055, 0.055, 0][k]), 0.026, STK_TRAY.z + (n === 2 ? 0 : [0.035, 0.03, -0.06][k]));
function buildStakes(group, id) {
  const { w, d } = STK_TABLE, C = STK_CLOTH[id], G = R[id], wood = new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, W, H) => woodGrain(g, W, H, id === 'sicbo' ? '#3a1a12' : id === 'crown' ? '#6b4a2a' : '#5a3018', 'rgba(25,10,0,.45)')), roughness: 0.5 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), wood); slab.position.y = TOP + 0.015; group.add(slab);
  const y = TOP + 0.031, cloth = topPlane(group, C.w, C.d, y, tex(1400, Math.round(1400 * C.d / C.w), (g, W, H) => stkCloth(id, g, W, H)), { roughness: 0.95 }); cloth.position.x = C.x;
  const felt = new THREE.Mesh(new THREE.CircleGeometry(STK_TRAY.r, 48), new THREE.MeshStandardMaterial({ color: id === 'sicbo' ? 0x190302 : id === 'crown' ? 0x040b1c : 0x03170d, roughness: 0.98 })); felt.rotation.x = -Math.PI / 2; felt.position.set(STK_TRAY.x, y + 0.0006, STK_TRAY.z); group.add(felt);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(STK_TRAY.r, 0.011, 12, 60), new THREE.MeshStandardMaterial({ color: 0x1a0903, roughness: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.set(STK_TRAY.x, y + 0.006, STK_TRAY.z); group.add(rim);
  const shown = [], put = (s, pl, n) => { const b = stkSpot(id, s); for (let k = 0; k < n; k++) { const c = rltCounter(pl); c.position.set(b.x + (pl ? 0.016 : -0.016), y + 0.0035 + k * 0.0058, b.z + 0.012); group.add(c); shown.push(c); } };
  ({ crown: [['anchor', 0, 3], ['heart', 1, 2]], sicbo: [['big', 0, 3], ['n9', 1, 1]], craps: [['pass', 0, 3], ['dont', 1, 2]] })[id].forEach(a => put(...a));
  G.REST.forEach((f, k) => { const m = stkDie(id), p = stkDieAt(k, G.NDICE); dieFaceUp(m, f, 0.3 - k * 0.5); m.position.set(p.x, y + p.y, p.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}
function buildCrown(group) { return buildStakes(group, 'crown'); }
function buildSicbo(group) { return buildStakes(group, 'sicbo'); }
function buildCraps(group) { return buildStakes(group, 'craps'); }

// ---- Pig: a painted board of a hundred pens in ten rows, to and fro, two wooden pigs and one die.
const PIGB = { u: 0.068, x: -0.12 };
function pigAt(s, pl) { // the pen of score s (0: the gate), each pig keeping to its own half
  const q = (pl ? 1 : -1) * 0.013; if (s <= 0) return V3(PIGB.x - 5.65 * PIGB.u, 0, 4.5 * PIGB.u + q * 2);
  const k = Math.min(100, s) - 1, r = (k / 10) | 0, c = r % 2 ? 9 - k % 10 : k % 10; return V3(PIGB.x + (c - 4.5) * PIGB.u + q, 0, (4.5 - r) * PIGB.u + q);
}
function pigBoard(g, W, H, T) {
  g.fillStyle = '#3f5c22'; g.fillRect(0, 0, W, H); speckle(g, W, H, 5000, ['#36511c', '#4a6a2a', '#304a18'], 1.8);
  const u = W / 10.4, o = 0.2 * u;
  for (let n = 1; n <= 100; n++) {
    const k = n - 1, r = (k / 10) | 0, c = r % 2 ? 9 - k % 10 : k % 10, x = o + c * u, y = o + (9 - r) * u, off = n > T;
    g.fillStyle = off ? 'rgba(40,58,22,.6)' : n === T ? '#d08a10' : n % 10 === 0 ? '#a8713a' : (r + c) % 2 ? '#8a5c30' : '#96683a'; g.fillRect(x + 3, y + 3, u - 6, u - 6);
    if (off) continue; g.fillStyle = '#f3e2bd'; g.font = `700 ${n === T ? 40 : 30}px Georgia, serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(String(n), x + 9, y + 8);
  }
  g.strokeStyle = '#e9d6ae'; g.lineWidth = 7; g.lineCap = 'round'; // the fence between the rows, open where the path turns up
  const rows = T / 10; for (let r = 0; r < rows; r++) { const y = o + (9 - r) * u; g.beginPath(); const a = r % 2 ? o + u : o, b = r % 2 ? o + 10 * u : o + 9 * u; if (r < rows - 1) { g.moveTo(a, y); g.lineTo(b, y); g.stroke(); } }
  g.strokeRect(o, o + (10 - rows) * u, 10 * u, rows * u);
}
function pigMesh(pl, ghost) {
  const col = pl ? 0x0d0a09 : 0xb8443c, mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, transparent: !!ghost, opacity: ghost ? 0.38 : 1, depthWrite: !ghost }), dark = new THREE.MeshStandardMaterial({ color: pl ? 0x4a2a20 : 0x5e120e, roughness: 0.6, transparent: !!ghost, opacity: ghost ? 0.38 : 1, depthWrite: !ghost });
  const g = new THREE.Group(), add = (geo, x, y, z, m = mat) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.SphereGeometry(0.0165, 20, 14), 0, 0.02, 0).scale.set(1.35, 1, 1); add(new THREE.SphereGeometry(0.011, 18, 12), 0.021, 0.026, 0);
  add(new THREE.CylinderGeometry(0.005, 0.0055, 0.007, 14), 0.032, 0.025, 0, dark).rotation.z = Math.PI / 2;
  for (const z of [-1, 1]) { const e = add(new THREE.ConeGeometry(0.0045, 0.009, 8), 0.019, 0.038, z * 0.0065, dark); e.rotation.x = z * 0.35; for (const x of [-0.012, 0.011]) add(new THREE.CylinderGeometry(0.0038, 0.0034, 0.012, 10), x, 0.006, z * 0.0085); }
  const tail = add(new THREE.TorusGeometry(0.0045, 0.0013, 8, 16, 5), -0.024, 0.026, 0, dark); tail.rotation.y = 0.5; g.scale.setScalar(1.4); return g;
}
function buildPig(group) {
  const W = 1.12, D = 0.8, slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.026, D), new THREE.MeshStandardMaterial({ map: tex(512, 256, (g, w, h) => woodGrain(g, w, h, '#5e3b1e', 'rgba(30,14,4,.4)')), roughness: 0.6 })); slab.position.y = TOP + 0.013; group.add(slab);
  const y = TOP + 0.027, S = PIGB.u * 10.4, boards = [100, 50].map(T => { const m = topPlane(group, S, S, y, tex(1100, 1100, (g, w, h) => pigBoard(g, w, h, T)), { roughness: 0.85 }); m.position.x = PIGB.x; m.visible = T === 100; return m; });
  const felt = new THREE.Mesh(new THREE.CircleGeometry(0.11, 40), new THREE.MeshStandardMaterial({ color: 0x0f0502, roughness: 0.98 })); felt.rotation.x = -Math.PI / 2; felt.position.set(0.4, y + 0.0006, 0); group.add(felt);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.009, 12, 48), new THREE.MeshStandardMaterial({ color: 0x1f0e05, roughness: 0.5 })); rim.rotation.x = Math.PI / 2; rim.position.set(0.4, y + 0.005, 0); group.add(rim);
  const shown = [[34, 0], [58, 1]].map(([s, pl]) => { const m = pigMesh(pl), p = pigAt(s, pl); m.position.set(p.x, y, p.z); group.add(m); return m; });
  const die = cubeDie(0.052, '#f4eddc', '#1c1612'); dieFaceUp(die, 5, 0.4); die.position.set(0.4, y + 0.026, 0); group.add(die); shown.push(die);
  group.userData.display = shown; group.userData.pigBoards = boards;
  return y;
}

// ---- Baccarat: a green table, a hand of seven and a natural nine laid down, and the counters between.
function buildBaccarat(group) {
  const y = cardTable(group, ['#1d5a44', '#18503b', '#24664e', '#144433']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.scale.set(1.3, 1, 1.3); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); };
  put(3, -0.05, 0.25, 0); put(13 + 4, 0.05, 0.25, 0); put(26 + 11, -0.05, -0.25, Math.PI); put(39 + 8, 0.05, -0.25, Math.PI);
  for (let k = 0; k < 14; k++) put(0, -0.44, 0, Math.PI / 2, true);
  for (let k = 0; k < 10; k++) { const c = rltCounter(k < 5 ? 0 : 1); c.position.set(k < 5 ? -0.02 : 0.02, y + 0.0035 + (k % 5) * 0.0058, 0); group.add(c); shown.push(c); }
  group.userData.display = shown;
  return y;
}
