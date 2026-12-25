/* --- Boards and pencils (0.95.0): Asalto (Wing IV), Four in a Row (Wing V), Agon (Wing V), the Tōkaidō sugoroku
 * (Wing VI) and Bulls and Cows (Wing VII). Each build function lays the table as it stands on display; the
 * presenters are in table-boards.js. */
const GAMES_R = window.LibrariumRules; // the engines, before the hall's own list of games is made

// ---- Asalto: a printed siege board. The lines a soldier may not use are in red, as the old sheets print them.
const AST_S = 0.122;
const astAt = i => ({ x: (i % 7 - 3) * AST_S, z: (((i / 7) | 0) - 3) * AST_S });
function astBoard(g, W) {
  const c = W / 2, u = W / 0.98 * AST_S, P = i => [c + (i % 7 - 3) * u, c + (((i / 7) | 0) - 3) * u], arm = 1.5 * u, len = 3.5 * u;
  g.fillStyle = '#a99a66'; g.fillRect(0, 0, W, W); speckle(g, W, W, 3200, ['#9a8b58', '#b8a974'], 1.5);
  // The ground: fields round about, and a cross of pale earth.
  g.save(); g.globalAlpha = 0.6; for (let i = 0; i < 150; i++) { const x = rand(0, W), y = rand(0, W); if (Math.abs(x - c) < arm + 20 || Math.abs(y - c) < arm + 20) continue; g.fillStyle = ['#5f7040', '#6c7a44', '#7f8450'][i % 3]; g.beginPath(); g.ellipse(x, y, rand(14, 34), rand(6, 13), 0, 0, TAU); g.fill(); } g.restore();
  g.fillStyle = '#d8c596'; g.fillRect(c - arm, c - len, 2 * arm, 2 * len); g.fillRect(c - len, c - arm, 2 * len, 2 * arm);
  g.strokeStyle = '#5a4326'; g.lineWidth = 4; g.beginPath(); for (const [x, y] of [[-arm, -len], [arm, -len], [arm, -arm], [len, -arm], [len, arm], [arm, arm], [arm, len], [-arm, len], [-arm, arm], [-len, arm], [-len, -arm], [-arm, -arm]]) g.lineTo(c + x, c + y); g.closePath(); g.stroke();
  // The fortress: a star of ramparts round the far arm, with its ditch.
  const fy = c - 2 * u, R = 1.62 * u; g.save(); g.beginPath(); g.rect(c - 2.05 * u, 0, 4.1 * u, c - 0.5 * u); g.clip();
  for (const [k, col] of [[1.12, '#4f6470'], [1, '#8a5a38'], [0.88, '#c79a58']]) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + Math.PI / 16, r = R * k * (i % 2 ? 0.98 : 1.24); g.lineTo(c + Math.cos(a) * r, fy + Math.sin(a) * r); } g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#5a4326'; g.lineWidth = 3; g.stroke(); } g.restore();
  g.lineCap = 'round';
  const line = (a, b, no) => { g.strokeStyle = no ? '#a3200f' : '#22170d'; g.lineWidth = no ? 5 : 6; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); };
  const { STEPS, inFort } = GAMES_R.asalto;
  for (let i = 0; i < 49; i++) for (const j of STEPS[i]) if (j > i) { const flat = ((i / 7) | 0) === ((j / 7) | 0), top = ((i / 7) | 0) === 2 && (i % 7 < 2 || i % 7 > 3); line(i, j, flat && !top); }
  for (let i = 0; i < 49; i++) if (STEPS[i].length) { const [x, y] = P(i); g.fillStyle = '#33261a'; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill(); g.fillStyle = inFort(i) ? '#f0c860' : '#e6d6ac'; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); }
  g.strokeStyle = '#5a4326'; g.lineWidth = 6; g.strokeRect(16, 16, W - 32, W - 32); g.lineWidth = 2; g.strokeRect(27, 27, W - 54, W - 54);
}
function astMan(officer) { // a turned tin soldier: a coat, a face and a shako
  const o = new THREE.Group(), coat = new THREE.MeshStandardMaterial({ color: officer ? 0x0f2350 : 0x7d140c, roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: 0x1c1a1c, roughness: 0.5 }), skin = new THREE.MeshStandardMaterial({ color: 0xe0b48c, roughness: 0.6 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9a63c, roughness: 0.3, metalness: 0.7 }), k = officer ? 1.3 : 1;
  const turn = (pts, mat) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 22), mat); o.add(m); return m; };
  turn([[0, 0], [0.021, 0], [0.021, 0.005], [0.012, 0.008], [0.011, 0.02], [0.0155, 0.034], [0.012, 0.042], [0, 0.044]], coat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 14, 10), skin); head.position.y = 0.05; o.add(head);
  turn([[0, 0.055], [0.0095, 0.055], [0.0085, 0.062], [0.0105, 0.074], [0, 0.075]], dark);
  if (officer) { turn([[0.0125, 0.0335], [0.0166, 0.0345], [0.0125, 0.037]], gold); const plume = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.8 })); plume.scale.y = 1.7; plume.position.y = 0.081; o.add(plume); }
  o.scale.setScalar(k); o.userData.mats = [coat]; return o;
}
function buildAsalto(group) {
  const W = 0.98, slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.05, 0.024, W + 0.05), new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => woodGrain(g, w, h, '#4a2f1a', 'rgba(20,8,2,.4)')), roughness: 0.55 })); slab.position.y = TOP + 0.012; group.add(slab);
  const y = TOP + 0.0248; topPlane(group, W, W, y, tex(1200, 1200, g => astBoard(g, 1200)), { roughness: 0.8 });
  const shown = [];
  for (const [i, off] of [[9, 1], [18, 1], [16, 0], [17, 0], [23, 0], [24, 0], [25, 0], [15, 0], [22, 0], [29, 0], [30, 0], [31, 0], [32, 0], [33, 0], [27, 0], [20, 0], [37, 0], [38, 0], [39, 0], [45, 0]]) { const m = astMan(off), p = astAt(i); m.position.set(p.x, y, p.z); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return y;
}

// ---- Agon: ninety-one hexagons, the rings in turn dark and light, the throne gilt.
const AGN_S = 0.0545, agnXZ = i => { const [q, r] = GAMES_R.agon.CELLS[i]; return { x: 1.5 * AGN_S * q, z: Math.sqrt(3) * AGN_S * (r + q / 2) }; };
function agnBoard(g, W) {
  const c = W / 2, sc = W / 1.08, hex = (x, y, R) => { g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * Math.PI / 3) * R, y + Math.sin(k * Math.PI / 3) * R); g.closePath(); };
  g.clearRect(0, 0, W, W); g.save(); g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(c + Math.cos(Math.PI / 6 + k * Math.PI / 3) * W * 0.499, c + Math.sin(Math.PI / 6 + k * Math.PI / 3) * W * 0.499); g.closePath(); g.clip();
  woodGrain(g, W, W, '#4c2a18', 'rgba(20,6,2,.45)');
  const G = GAMES_R.agon, R = AGN_S * sc, col = ['#cf9a2a', '#d9c69a', '#5e2616', '#d9c69a', '#5e2616', '#d9c69a'];
  for (let i = 0; i < 91; i++) { const p = agnXZ(i), x = c + p.x * sc, y = c + p.z * sc, ring = G.RING[i]; hex(x, y, R * 0.965); g.fillStyle = col[ring]; g.fill(); g.strokeStyle = 'rgba(50,20,8,.8)'; g.lineWidth = 3; g.stroke(); hex(x, y, R * 0.84); g.strokeStyle = ring % 2 ? 'rgba(124,63,42,.35)' : 'rgba(240,220,180,.35)'; g.lineWidth = 2; g.stroke(); }
  g.save(); g.translate(c, c); g.fillStyle = '#7a2418'; g.beginPath(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r = R * (k % 2 ? 0.26 : 0.6); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore();
  g.restore();
}
function agnPiece(pl, queen) {
  const o = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: pl ? 0x7d100a : 0xe4dac0, roughness: 0.35 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9a63c, roughness: 0.3, metalness: 0.7 });
  const pts = queen ? [[0, 0], [0.031, 0], [0.031, 0.006], [0.022, 0.013], [0.0135, 0.026], [0.0115, 0.055], [0.018, 0.066], [0.0135, 0.071], [0.02, 0.088], [0.014, 0.088], [0, 0.082]] : [[0, 0], [0.026, 0], [0.026, 0.006], [0.018, 0.012], [0.011, 0.022], [0.0095, 0.036], [0.0145, 0.041], [0.0095, 0.045], [0.0125, 0.052], [0.0095, 0.061], [0, 0.064]];
  o.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28), mat));
  if (queen) { for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 8, 6), gold); b.position.set(Math.cos(k * Math.PI / 4) * 0.0185, 0.0905, Math.sin(k * Math.PI / 4) * 0.0185); o.add(b); } const top = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 12, 10), gold); top.position.y = 0.09; o.add(top); }
  o.userData.mats = [mat]; return o;
}
function buildAgon(group) {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.55, 0.03, 6), new THREE.MeshStandardMaterial({ color: 0x341c10, roughness: 0.5 })); base.position.y = TOP + 0.015; group.add(base); // its corners point at the players, like the rings'
  const y = TOP + 0.0305; topPlane(group, 1.08, 1.08, y, tex(1400, 1400, g => agnBoard(g, 1400)), { roughness: 0.55, transparent: true });
  const G = GAMES_R.agon, I = G.INNER, shown = [], put = (pl, q, i) => { const m = agnPiece(pl, q), p = agnXZ(i); m.position.set(p.x, y, p.z); group.add(m); shown.push(m); };
  put(0, 1, G.THRONE); I.slice(0, 5).forEach(i => put(0, 0, i)); // white one step from home; red's guards scattered
  const ring = n => G.CELLS.map((_, i) => i).filter(i => G.RING[i] === n), r2 = ring(2), r3 = ring(3), r5 = G.OUTER;
  put(0, 0, r3[14]); put(1, 1, r2[3]); [r2[1], r2[8], r3[2], r3[9], r5[7], r5[22]].forEach(i => put(1, 0, i));
  group.userData.display = shown;
  return y;
}

// ---- Four in a Row: a wooden stand with seven chutes, and balls of dark and pale wood dropped into them.
const FIR = { u: 0.082, r: 0.0365, y: 0.05, z: -0.05 };
const firAt = (col, row) => V3((col - 3) * FIR.u, TOP + FIR.y + FIR.r + row * (FIR.r * 2 + 0.0005), FIR.z);
function firBall(pl) { return new THREE.Mesh(new THREE.SphereGeometry(FIR.r, 26, 18), firMats()[pl]); }
let firMat = null; const firMats = () => firMat || (firMat = [['#4a1e10', 'rgba(20,5,0,.5)', 0.35], ['#d8bd84', 'rgba(140,95,45,.4)', 0.4]].map(([a, b, roughness]) => new THREE.MeshStandardMaterial({ map: tex(256, 128, (g, w, h) => woodGrain(g, w, h, a, b)), roughness })));
function firTray(pl, k) { const row = k % 11, line = (k / 11) | 0; return V3((pl ? -1 : 1) * (0.45 + line * 0.078), TOP + FIR.r, -0.36 + row * 0.0735); }
function buildFourRow(group) {
  const wood = new THREE.MeshStandardMaterial({ map: tex(512, 256, (g, w, h) => woodGrain(g, w, h, '#9a5a2c', 'rgba(60,25,8,.45)')), roughness: 0.45 }), slat = new THREE.MeshStandardMaterial({ map: tex(128, 512, (g, w, h) => woodGrain(g, w, h, '#b87a42', 'rgba(80,40,12,.4)')), roughness: 0.5 }), brass = new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: 0.3, metalness: 0.8 });
  const box = (w, h, d, x, y, z, m = wood) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, TOP + y, z); group.add(o); return o; };
  const H = 6 * (FIR.r * 2 + 0.0005) + 0.022, W = 7 * FIR.u;
  box(W + 0.12, 0.022, 0.3, 0, 0.011, FIR.z + 0.05); box(W + 0.04, FIR.y - 0.022, 0.1, 0, 0.022 + (FIR.y - 0.022) / 2, FIR.z);
  for (let k = 0; k <= 7; k++) box(0.0068, H, 0.05, (k - 3.5) * FIR.u, FIR.y + H / 2, FIR.z, slat);
  for (const s of [-1, 1]) { box(0.022, H + 0.045, 0.09, s * (W / 2 + 0.0145), FIR.y + H / 2 - 0.005, FIR.z); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), brass); knob.position.set(s * (W / 2 + 0.0145), TOP + FIR.y + H + 0.03, FIR.z); group.add(knob); }
  for (const z of [-1, 1]) for (const h of [0.35, 0.72]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, W, 8), brass); rod.rotation.z = Math.PI / 2; rod.position.set(0, TOP + FIR.y + H * h, FIR.z + z * 0.029); group.add(rod); } // wires that keep the balls in
  const shown = [], n = [0, 0], put = (pl, p) => { const b = firBall(pl); b.position.copy(p); b.rotation.set(rand(0, 6), rand(0, 6), 0); group.add(b); shown.push(b); };
  [[3, 0], [2, 1], [3, 1, 1], [3, 0], [2, 0], [4, 1], [4, 0], [1, 1], [5, 1], [2, 1], [1, 0], [5, 0]].reduce((h, [c, pl]) => { put(pl, firAt(c, h[c] = (h[c] || 0) + 1, 0).setY(firAt(c, h[c] - 1).y)); n[pl]++; return h; }, {});
  for (const pl of [0, 1]) for (let k = 0; k < 21 - n[pl]; k++) put(pl, firTray(pl, k));
  group.userData.display = shown;
  return TOP + 0.022;
}

// ---- Bulls and Cows: a sheet of squared paper, a pencil, and ten wooden digits to choose from.
const BUL = { w: 0.86, d: 0.5, z: -0.075, px: 1184, py: 688, row: 0.265 };
const bulTileAt = d => V3((d - 4.5) * 0.078, TOP + 0.002, BUL.row);
let bulTiles = null;
function bulTile(d) {
  if (!bulTiles) bulTiles = Array.from({ length: 10 }, (_, n) => tex(128, 128, (g, w, h) => { woodGrain(g, w, h, '#dcbc84', 'rgba(120,80,35,.28)'); g.strokeStyle = 'rgba(90,55,20,.6)'; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#3a2010'; g.font = '700 88px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 5); }));
  const side = new THREE.MeshStandardMaterial({ color: 0xb58a4e, roughness: 0.6 }), face = new THREE.MeshStandardMaterial({ map: bulTiles[d], roughness: 0.55 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.014, 0.066), [side, side, face, side, side, side]); m.userData.mats = [face, side]; return m;
}
function bulHead(g, x, y, s, bull) { // a little head in pencil: horns for a bull, ears for a cow
  g.save(); g.translate(x, y); g.lineWidth = Math.max(2.4, s * 0.085); g.strokeStyle = bull ? '#8a1408' : '#123462'; g.fillStyle = bull ? 'rgba(170,40,24,.4)' : 'rgba(44,84,140,.22)'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-s * 0.3, -s * 0.24); g.quadraticCurveTo(-s * 0.26, s * 0.5, 0, s * 0.52); g.quadraticCurveTo(s * 0.26, s * 0.5, s * 0.3, -s * 0.24); g.closePath(); g.fill(); g.stroke();
  for (const k of [-1, 1]) { g.beginPath(); if (bull) { g.moveTo(k * s * 0.28, -s * 0.22); g.quadraticCurveTo(k * s * 0.62, -s * 0.2, k * s * 0.56, -s * 0.56); } else g.ellipse(k * s * 0.44, -s * 0.16, s * 0.16, s * 0.085, k * 0.4, 0, TAU); g.stroke(); g.beginPath(); g.arc(k * s * 0.12, 0, s * 0.04, 0, TAU); g.stroke(); }
  g.beginPath(); g.ellipse(0, s * 0.36, s * 0.13, s * 0.08, 0, 0, TAU); g.stroke(); g.restore();
}
/* The sheet as one player keeps it. mine: the digits of their own number (-1 for one not shown); left: their guesses;
 * right: the other side's; now: the guess being written. */
function bulPaper(g, w, h, s) {
  g.fillStyle = '#e2d8bd'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,120,170,.3)'; g.lineWidth = 1.2; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const ink = '#15151b', hand = 'Georgia, serif', N = s.n; g.textBaseline = 'middle'; g.strokeStyle = 'rgba(160,50,40,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(w / 2, 24); g.lineTo(w / 2, h - 24); g.stroke();
  const put = (t, x, y, px, col = ink, font = '') => { g.fillStyle = col; g.font = `${font} ${px}px ${hand}`; g.fillText(t, x, y); };
  const digits = (d, x, y, px) => { g.textAlign = 'center'; d.forEach((v, i) => put(v < 0 ? '?' : String(v), x + i * px * 0.92, y, px, ink, '700')); g.textAlign = 'left'; };
  [[36, s.leftTitle, s.left, s.top], [w / 2 + 36, s.rightTitle, s.right, s.mine]].forEach(([x, title, tries, head], side) => {
    g.textAlign = 'left'; put(title, x, 42, 34, ink, 'italic 600');
    for (let i = 0; i < N; i++) { g.strokeStyle = '#2c2c34'; g.lineWidth = 3.4; g.strokeRect(x + 2 + i * 72, 74, 64, 74); if (head[i] !== undefined) { g.textAlign = 'center'; put(head[i] < 0 ? '?' : String(head[i]), x + 34 + i * 72, 114, 60, side ? '#5a2c08' : ink, '700'); } }
    const from = Math.max(0, tries.length - 8); tries.slice(from).forEach((t, k) => { const y = 196 + k * 61; g.textAlign = 'left'; put(`${from + k + 1}`, x, y, 28, '#5c5c64'); digits(t.d, x + 66, y, 50); let hx = x + 66 + N * 46 + 26; for (let b = 0; b < t.bulls; b++, hx += 58) bulHead(g, hx, y, 44, true); for (let c = 0; c < t.cows; c++, hx += 58) bulHead(g, hx, y, 44, false); if (!(t.bulls + t.cows)) { g.textAlign = 'left'; put('none', hx - 14, y, 34, '#5c5c64', 'italic'); } });
  });
}
function buildBulls(group) {
  const y = TOP + 0.002; topPlane(group, 1.0, 0.8, TOP + 0.001, tex(256, 205, (g, w, h) => { g.fillStyle = '#3a2c3c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#33263a', '#443448'], 1.2); }), { roughness: 0.95 });
  const T = (d, a) => { const [bulls, cows] = GAMES_R.bulls.answer(d, a); return { d, bulls, cows }; }, shown = [];
  const sheet = topPlane(group, BUL.w, BUL.d, y + 0.0015, tex(BUL.px, BUL.py, (g, w, h) => bulPaper(g, w, h, { n: 4, leftTitle: 'My guesses', rightTitle: 'My number, and the guesses at it', top: [], mine: [4, 2, 7, 1], left: [[0, 1, 2, 3], [4, 5, 6, 7], [1, 4, 5, 8], [5, 1, 8, 6]].map(d => T(d, [5, 1, 8, 9])), right: [[9, 8, 7, 6], [1, 2, 3, 4], [2, 5, 7, 1]].map(d => T(d, [4, 2, 7, 1])) })), { roughness: 0.88 }); sheet.position.z = BUL.z; shown.push(sheet);
  for (let d = 0; d < 10; d++) { const m = bulTile(d), p = bulTileAt(d); m.position.set(p.x, TOP + 0.009, p.z); group.add(m); shown.push(m); }
  const pen = svPencil(); pen.position.set(BUL.w / 2 + 0.05, y + 0.005, BUL.z + 0.04); pen.rotation.y = 0.35; group.add(pen);
  group.userData.display = shown;
  return y;
}

// ---- Sugoroku: a woodblock sheet of the Tōkaidō, from Nihonbashi at the lower right, round and in to Kyoto.
const SGK = { u: 0.122, nx: 9, ny: 7 };
const SGK_CELLS = (() => { // [column, row] of each station, row 0 at the far side
  const out = [], seen = new Set(), at = (c, r) => { out.push([c, r]); seen.add(c + ',' + r); }; let c = 8, r = 6, d = 0; const D = [[-1, 0], [0, -1], [1, 0], [0, 1]]; at(c, r);
  while (out.length < 48) { let a = c + D[d][0], b = r + D[d][1]; if (a < 0 || a > 8 || b < 0 || b > 6 || seen.has(a + ',' + b)) { d = (d + 1) % 4; a = c + D[d][0]; b = r + D[d][1]; } c = a; r = b; at(c, r); }
  for (const [a, b] of [[6, 4], [6, 3], [6, 2], [5, 2], [5, 3], [5, 4]]) at(a, b); // in by the last few stations
  out.push([3, 3]); return out; // Kyoto, three cells by three
})();
const sgkXZ = n => { const [c, r] = SGK_CELLS[n]; return { x: (c - 4) * SGK.u, z: (r - 3) * SGK.u }; };
function sgkScene(g, n, w, h) { // a small landscape for each station, in the flat colours of a print
  const R = seeded(700 + n * 13), sky = g.createLinearGradient(0, 0, 0, h * 0.6); sky.addColorStop(0, ['#2f6288', '#b8562c', '#3a7a7c', '#8f5a62'][n % 4]); sky.addColorStop(0.55, '#d9c290'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const sea = [1, 2, 3, 7, 8, 16, 17, 18, 30, 31, 32, 41, 42, 43].includes(n), pass = [10, 11, 25, 47, 48, 49].includes(n), fuji = [6, 12, 13, 14, 15, 18].includes(n), river = [23, 24, 28, 34, 52].includes(n);
  const hill = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - a, y); g.quadraticCurveTo(x - a * 0.35, y - b * 0.9, x, y - b); g.quadraticCurveTo(x + a * 0.35, y - b * 0.9, x + a, y); g.fill(); };
  if (fuji) { hill(w * 0.55, h * 0.62, w * 0.5, h * 0.42, '#2a4868'); g.fillStyle = '#f7f3e8'; g.beginPath(); g.moveTo(w * 0.43, h * 0.32); g.lineTo(w * 0.55, h * 0.2); g.lineTo(w * 0.67, h * 0.32); g.lineTo(w * 0.61, h * 0.29); g.lineTo(w * 0.56, h * 0.35); g.lineTo(w * 0.5, h * 0.29); g.fill(); }
  else for (let k = 0; k < 2; k++) hill(w * (0.25 + 0.5 * k + R() * 0.1), h * 0.62, w * (0.3 + R() * 0.15), h * ((pass ? 0.4 : 0.16) + R() * 0.12), ['#4f7355', '#3a5f58'][k]);
  g.fillStyle = sea ? '#1f4f78' : '#a39c56'; g.fillRect(0, h * 0.6, w, h * 0.4);
  if (sea) { g.strokeStyle = 'rgba(240,240,230,.7)'; g.lineWidth = 1.6; for (let k = 0; k < 5; k++) { const y = h * (0.66 + k * 0.05); g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.18 + k * 2) * 1.6); g.stroke(); } const bx = w * (0.3 + R() * 0.35), by = h * 0.7; g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(bx - 15, by); g.quadraticCurveTo(bx, by + 10, bx + 17, by - 2); g.fill(); g.fillStyle = '#f5efdc'; g.fillRect(bx - 4, by - 24, 14, 20); g.strokeStyle = '#5a3a22'; g.beginPath(); g.moveTo(bx + 3, by); g.lineTo(bx + 3, by - 26); g.stroke(); }
  if (river) { g.fillStyle = '#27648c'; g.beginPath(); g.moveTo(0, h * 0.7); g.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.72); g.lineTo(w, h * 0.86); g.quadraticCurveTo(w * 0.5, h * 0.76, 0, h * 0.84); g.fill(); }
  if (!sea && !river) for (let k = 0; k < 2; k++) { const x = w * (0.2 + 0.42 * k + R() * 0.12), y = h * 0.74; g.fillStyle = '#6a4a30'; g.fillRect(x - 11, y - 10, 22, 11); g.fillStyle = '#7d5f2c'; g.beginPath(); g.moveTo(x - 17, y - 9); g.lineTo(x, y - 22); g.lineTo(x + 17, y - 9); g.fill(); }
  const px = w * (n % 2 ? 0.86 : 0.12), py = h * 0.84; g.strokeStyle = '#4a3220'; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + 5, py - 20, px - 3, py - 40); g.stroke(); g.fillStyle = '#17402c'; for (const [a, b, s] of [[-6, -40, 13], [6, -31, 11], [-9, -25, 9]]) { g.beginPath(); g.ellipse(px + a, py + b, s, s * 0.45, 0, 0, TAU); g.fill(); }
}
function sgkSheet(g, W, H) {
  const sc = W / (SGK.nx * SGK.u + 0.1), u = SGK.u * sc, G = GAMES_R.sugoroku, ox = W / 2 - 4.5 * u, oy = H / 2 - 3.5 * u;
  g.fillStyle = '#cdb98a'; g.fillRect(0, 0, W, H); speckle(g, W, H, 2600, ['#bba673', '#dccaa0'], 1.4);
  const label = (n, x, y, w, big) => { const s = G.SPECIAL[n], px = big ? 56 : G.NAMES[n].length > 9 ? 23 : 28, bh = px * 1.45; g.fillStyle = s ? (s.again || (s.to && s.to > n) ? '#17573a' : '#8a1a0c') : '#e6d9b4'; g.fillRect(x + 5, y + u * (big ? 3 : 1) - bh - 5, w - 10, bh); g.fillStyle = s ? '#fbf4e0' : '#2a1c12'; g.font = `600 ${px}px "Libre Franklin", Georgia, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(G.NAMES[n], x + w / 2, y + u * (big ? 3 : 1) - bh / 2 - 4); };
  for (let n = 0; n < 54; n++) {
    const [c, r] = SGK_CELLS[n], x = ox + c * u, y = oy + r * u; g.save(); g.beginPath(); g.rect(x, y, u, u); g.clip(); g.translate(x, y); sgkScene(g, n, u, u); g.restore();
    if (n === 0) { g.strokeStyle = '#7a3a1c'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 14, y + u * 0.62); g.quadraticCurveTo(x + u / 2, y + u * 0.36, x + u - 14, y + u * 0.62); g.stroke(); g.lineWidth = 3; for (const k of [0.25, 0.42, 0.58, 0.75]) { g.beginPath(); g.moveTo(x + u * k, y + u * 0.5); g.lineTo(x + u * k, y + u * 0.72); g.stroke(); } }
    g.strokeStyle = '#2a1c12'; g.lineWidth = 3; g.strokeRect(x, y, u, u); label(n, x, y, u);
    g.fillStyle = '#fbf4e0'; g.beginPath(); g.arc(x + 19, y + 19, 14, 0, TAU); g.fill(); g.strokeStyle = '#2a1c12'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#2a1c12'; g.font = '700 16px "Libre Franklin", Georgia, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x + 19, y + 20);
  }
  // Kyoto: a pagoda and the hills behind it.
  const x = ox + 2 * u, y = oy + 2 * u, w = 3 * u; g.save(); g.beginPath(); g.rect(x, y, w, w); g.clip(); const sky = g.createLinearGradient(0, y, 0, y + w * 0.7); sky.addColorStop(0, '#9c2814'); sky.addColorStop(0.45, '#d9924a'); sky.addColorStop(1, '#e2cc94'); g.fillStyle = sky; g.fillRect(x, y, w, w);
  g.fillStyle = '#f7ecd0'; g.beginPath(); g.arc(x + w * 0.76, y + w * 0.22, w * 0.085, 0, TAU); g.fill(); for (const [a, b, s, t, col] of [[0.2, 0.68, 0.42, 0.3, '#3f5868'], [0.85, 0.7, 0.45, 0.24, '#4f6a55'], [0.5, 0.74, 0.6, 0.16, '#33563f']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x + w * (a - s), y + w * b); g.quadraticCurveTo(x + w * a, y + w * (b - 2 * t), x + w * (a + s), y + w * b); g.fill(); } g.fillStyle = '#8f8546'; g.fillRect(x, y + w * 0.7, w, w * 0.3);
  for (let k = 0; k < 5; k++) { const cy = y + w * (0.74 - k * 0.105), half = w * (0.16 - k * 0.018), cx = x + w * 0.4; g.fillStyle = '#5e160a'; g.fillRect(cx - half * 0.55, cy - w * 0.07, half * 1.1, w * 0.075); g.fillStyle = '#2c2a2e'; g.beginPath(); g.moveTo(cx - half * 1.25, cy - w * 0.052); g.quadraticCurveTo(cx - half * 0.6, cy - w * 0.075, cx - half * 0.4, cy - w * 0.108); g.lineTo(cx + half * 0.4, cy - w * 0.108); g.quadraticCurveTo(cx + half * 0.6, cy - w * 0.075, cx + half * 1.25, cy - w * 0.052); g.fill(); } g.strokeStyle = '#2c2a2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + w * 0.4, y + w * 0.22); g.lineTo(x + w * 0.4, y + w * 0.1); g.stroke(); g.restore();
  g.strokeStyle = '#2a1c12'; g.lineWidth = 6; g.strokeRect(x, y, w, w); label(54, x, y, w, true); g.lineWidth = 7; g.strokeRect(ox - 9, oy - 9, 9 * u + 18, 7 * u + 18);
}
function buildSugoroku(group) {
  const W = SGK.nx * SGK.u + 0.1, D = SGK.ny * SGK.u + 0.1, mat = new THREE.Mesh(new THREE.BoxGeometry(W + 0.05, 0.012, D + 0.05), new THREE.MeshStandardMaterial({ color: 0x12203a, roughness: 0.9 })); mat.position.y = TOP + 0.006; group.add(mat);
  const y = TOP + 0.0128, PW = 1920; topPlane(group, W, D, y, tex(PW, Math.round(PW * D / W), (g, w, h) => sgkSheet(g, w, h)), { roughness: 0.85 });
  return y;
}
