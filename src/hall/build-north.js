/* --- Three games of 0.98.0: Hare and Hounds (Wing IV), a small folding travelling board as the French officers might have
 * carried it; Dablot prejjesne (Wing VI), scratched on a fir plank, with carved and ringed men; and Sáhkku (Wing VI), a long
 * driftwood board of three rows, with standing men and women, a king, and three stick dice. */
const nzMat = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const nzTurn = (pts, m, n = 20) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n), m);
const nzPlank = (g, w, h, base, streak) => woodGrain(g, w, h, base, streak);
// Hare and Hounds. Points in columns from the hounds' end (nearest you) to the far end.
const HREB = { S: 0.135, y: TOP + 0.026 };
const harePt = i => { const c = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4][i], r = i === 0 || i === 10 ? 0 : ((i - 1) % 3) - 1; return { x: r * HREB.S, z: (2 - c) * HREB.S }; };
function harePiece(hare) {
  const g = new THREE.Group(), m = nzMat(hare ? 0x24160e : 0xb39a6c, 0.5), patch = hare ? m : nzMat(0x4a2610, 0.5), ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, mt = m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mt); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; };
  g.add(nzTurn([[0, 0], [0.026, 0], [0.026, 0.005], [0.021, 0.008], [0, 0.008]], m, 26));
  if (hare) { ball(0.015, 0, 0.021, 0, 0.9, 1, 1.25); ball(0.0095, 0, 0.037, 0.015); for (const s of [-1, 1]) { const e = ball(0.0042, s * 0.0055, 0.054, 0.009, 0.8, 3.1, 0.8); e.rotation.x = -0.25; } ball(0.0055, 0, 0.022, -0.019); }
  else { ball(0.013, 0, 0.024, 0.002, 0.9, 1, 1.5); ball(0.0095, 0, 0.041, -0.016, 1, 1, 1.1); ball(0.0052, 0, 0.038, -0.028, 0.9, 0.9, 1.5); for (const s of [-1, 1]) ball(0.0045, s * 0.0085, 0.04, -0.012, 0.7, 2, 1.2, patch); ball(0.0032, 0, 0.034, 0.021, 0.8, 2.4, 0.8, patch); ball(0.0105, 0, 0.0285, 0.007, 0.92, 0.92, 1.1, patch); }
  g.scale.setScalar(1.18); g.userData.mats = [m]; return g;
}
function buildHares(group) {
  const W = 0.42, D = 0.69, wood = nzMat(0x2c140a, 0.45), rim = nzMat(0xb08a3c, 0.35, 0.7), base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.025, D), wood); base.position.y = TOP + 0.0128; group.add(base);
  topPlane(group, W - 0.02, D - 0.02, HREB.y, tex(680, 1160, (g, w, h) => {
    nzPlank(g, w, h, '#8f5f30', 'rgba(60,30,10,.5)'); const k = w / (W - 0.02), P = i => { const p = harePt(i); return [w / 2 + p.x * k, h / 2 + p.z * k]; };
    g.strokeStyle = '#2a1408'; g.lineWidth = 7; g.lineCap = 'round'; for (const l of window.LibrariumRules.hares.LINES) { g.beginPath(); g.moveTo(...P(l[0])); for (const i of l.slice(1)) g.lineTo(...P(i)); g.stroke(); }
    for (let i = 0; i < 11; i++) { const [x, y] = P(i); g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fillStyle = i === 0 || i === 10 ? '#6e1a10' : '#b99a62'; g.fill(); g.lineWidth = 6; g.stroke(); }
    g.strokeStyle = '#7a4a1c'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
  }), { roughness: 0.5 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.014, 0.05), rim); b.position.set(s * 0.211, TOP + 0.016, 0); group.add(b); } // the hinges it folds on
  group.userData.display = [[0, 0], [0, 1], [0, 3], [1, 8]].map(([hare, i]) => { const m = harePiece(!!hare), p = harePt(i); m.position.set(p.x, HREB.y, p.z); if (!hare) m.rotation.y = 0; group.add(m); return m; });
  return HREB.y;
}
// Dablot: the plank, ranks nought to twelve from you; the odd ranks are the crossings of the diagonals.
const DBLB = { S: 0.046, y: TOP + 0.024 };
const dabPt = i => { const [r, x] = window.LibrariumRules.dablot.AT[i]; return { x: (x - 5) * DBLB.S, z: (6 - r) * DBLB.S }; };
function dabPiece(v) { // 1 a soldier, 2 the prince (two rings), 3 the king (three); below nought the farmers
  const k = Math.abs(v), g = new THREE.Group(), farmer = v < 0, body = nzMat(farmer ? (k > 1 ? 0x2e190c : 0x74140c) : k > 1 ? 0xb99a68 : 0xa8740c, 0.62), ring = nzMat(farmer ? 0xb5301e : 0x3a2412, 0.6), h = [0, 0.036, 0.05, 0.066][k], r = [0, 0.0125, 0.0145, 0.0165][k];
  g.add(nzTurn([[0, 0], [r, 0], [r * 0.92, h * 0.2], [r * 0.66, h * 0.62], [r * 0.5, h * 0.76], [0, h]], body, 16));
  for (let n = 0; n < (k > 1 ? k : 0); n++) { const y = h * (0.22 + n * 0.17), t = new THREE.Mesh(new THREE.TorusGeometry(r * (0.93 - n * 0.09), 0.0018, 6, 20), ring); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
  if (farmer && k > 1) { const c = nzTurn([[0, 0], [r * 0.52, 0], [0, h * 0.25]], ring, 14); c.position.y = h * 0.76; g.add(c); } g.scale.setScalar(1.14); g.userData.mats = [body]; return g;
}
function buildDablot(group) {
  const W = 10 * DBLB.S + 0.07, D = 12 * DBLB.S + 0.16, slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.023, D), nzMat(0x5f4224, 0.85)); slab.position.y = TOP + 0.0118; group.add(slab);
  topPlane(group, W, D, DBLB.y, tex(900, Math.round(900 * D / W), (g, w, h) => {
    nzPlank(g, w, h, '#937045', 'rgba(70,44,18,.5)'); const k = w / W, R = window.LibrariumRules.dablot, P = i => { const p = dabPt(i); return [w / 2 + p.x * k, h / 2 + p.z * k]; };
    for (const [col, lw] of [['rgba(190,155,100,.55)', 7.5], ['#221006', 4.4]]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; R.ADJ.forEach((a, i) => a.forEach(j => { if (j > i) { g.beginPath(); g.moveTo(...P(i)); g.lineTo(...P(j)); g.stroke(); } })); }
    g.fillStyle = '#5a3a1c'; for (const [x, y] of [[w * 0.2, 46], [w * 0.83, h - 40]]) { g.beginPath(); g.ellipse(x, y, 20, 12, 0.3, 0, TAU); g.fill(); } // knots
  }), { roughness: 0.85 });
  const G = window.LibrariumRules.dablot, shown = []; G.AT.forEach(([r, x], i) => { const v = r === 5 && x === 9 ? 2 : r === 6 && x === 10 ? 3 : r === 7 && x === 1 ? -2 : r === 6 && x === 0 ? -3 : r < 5 ? 1 : r > 7 ? -1 : 0; if (!v) return; const m = dabPiece(v), p = dabPt(i); m.position.set(p.x, DBLB.y, p.z); group.add(m); shown.push(m); });
  group.userData.display = shown; return DBLB.y;
}
// Sáhkku: three rows of fifteen short lines on a long board with raised, boat-shaped ends.
const SHKB = { dx: 0.066, dz: 0.108, y: TOP + 0.026 };
const sahPt = c => ({ x: (c % 15 - 7) * SHKB.dx, z: (1 - ((c / 15) | 0)) * SHKB.dz });
function sahPiece(k) { // 0 your men, 1 the Scribe's women, 2 the king
  const g = new THREE.Group(), m = nzMat([0xb39763, 0x3c1a0b, 0x9c6a14][k], k === 2 ? 0.4 : 0.6, k === 2 ? 0.35 : 0);
  if (k === 0) g.add(nzTurn([[0, 0], [0.0145, 0], [0.0145, 0.006], [0.008, 0.012], [0.0105, 0.036], [0.0062, 0.041], [0.0082, 0.049], [0, 0.057]], m, 18));
  else if (k === 1) g.add(nzTurn([[0, 0], [0.017, 0], [0.0155, 0.008], [0.0078, 0.031], [0.0095, 0.036], [0.0085, 0.045], [0, 0.05]], m, 18));
  else { g.add(nzTurn([[0, 0], [0.021, 0], [0.021, 0.008], [0.0115, 0.016], [0.0135, 0.052], [0.0085, 0.059], [0.0125, 0.068], [0.0125, 0.076], [0, 0.079]], m, 24)); for (let a = 0; a < 5; a++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.0032, 0.013, 8), m); s.position.set(Math.cos(a * 1.257) * 0.0105, 0.082, Math.sin(a * 1.257) * 0.0105); g.add(s); } }
  g.userData.mats = [m]; return g;
}
function sahDie() { // a stick die: a long square bar with pointed ends, a mark on each side. Side 0 (blank) is up at rotation 0
  const g = new THREE.Group(), side = f => new THREE.MeshStandardMaterial({ roughness: 0.55, map: tex(192, 48, (c, w, h) => { c.fillStyle = '#b89d68'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a1408'; c.lineWidth = 7; const L = (a, b, d, e) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }; if (f === 1) { L(76, 8, 116, 40); L(116, 8, 76, 40); } else for (let i = 0; i < f; i++) { const x = 96 + (i - (f - 1) / 2) * 20; L(x, 7, x, 41); } }) }), end = nzMat(0x9c8250, 0.6);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.014, 0.014), [end, end, side(0), side(2), side(1), side(3)]); g.add(bar); // +y 0, -y II, +z X, -z III
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.0099, 0.011, 4), end); t.rotation.set(Math.PI / 4, 0, -s * Math.PI / 2); t.position.x = s * 0.0335; g.add(t); } return g;
}
const SAH_TURN = [0, -Math.PI / 2, Math.PI, Math.PI / 2]; // about its length, so that the thrown side is up
const sahDieAt = k => V3(0.13 + k * 0.095, TOP + 0.0075, 1.72 * SHKB.dz + 0.03);
function buildSahkku(group) {
  const L = 15 * SHKB.dx + 0.03, W = 3 * SHKB.dz + 0.01, tip = 0.07, sh = new THREE.Shape(); sh.moveTo(-L / 2, -W / 2); sh.lineTo(L / 2, -W / 2); sh.quadraticCurveTo(L / 2 + tip, -W * 0.18, L / 2 + tip, 0); sh.quadraticCurveTo(L / 2 + tip, W * 0.18, L / 2, W / 2); sh.lineTo(-L / 2, W / 2); sh.quadraticCurveTo(-L / 2 - tip, W * 0.18, -L / 2 - tip, 0); sh.quadraticCurveTo(-L / 2 - tip, -W * 0.18, -L / 2, -W / 2);
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.024, bevelEnabled: false }), nzMat(0x33281a, 0.9)); slab.rotation.x = -Math.PI / 2; slab.position.y = TOP + 0.0008; group.add(slab);
  topPlane(group, L, W, SHKB.y - 0.0006, tex(1600, Math.round(1600 * W / L), (g, w, h) => {
    nzPlank(g, w, h, '#7c6847', 'rgba(48,36,20,.5)'); const k = w / L; g.strokeStyle = '#1c0f06'; g.lineCap = 'round';
    for (let c = 0; c < 45; c++) { const p = sahPt(c), x = w / 2 + p.x * k, y = h / 2 + p.z * k, col = c % 15; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 0.038 * k); g.lineTo(x, y + 0.038 * k); g.stroke(); if (((c / 15) | 0) === 1 && (col === 2 || col === 12)) { g.lineWidth = 4; g.beginPath(); g.moveTo(x - 22, y - 22); g.lineTo(x + 22, y + 22); g.moveTo(x + 22, y - 22); g.lineTo(x - 22, y + 22); g.stroke(); } }
    g.save(); g.translate(w / 2, h / 2); g.fillStyle = '#a8331f'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.lineWidth = 5; g.strokeStyle = '#a8331f'; for (let a = 0; a < 8; a++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, 31); g.lineTo(0, 45); g.stroke(); } g.restore(); // the castle, under a sun
    g.strokeStyle = 'rgba(60,38,20,.55)'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(30, h / 2 + s * SHKB.dz / 2 * k); g.lineTo(w - 30, h / 2 + s * SHKB.dz / 2 * k); g.stroke(); }
  }), { roughness: 0.85 });
  const shown = [], put = (k, c) => { const m = sahPiece(k), p = sahPt(c); m.position.set(p.x, SHKB.y, p.z); group.add(m); shown.push(m); }; for (let c = 0; c < 15; c++) { put(0, c); put(1, 30 + c); } put(2, 22);
  group.userData.dice = [1, 3, 2].map((f, k) => { const d = sahDie(); d.position.copy(sahDieAt(k)); d.rotation.x = SAH_TURN[f]; group.add(d); return d; });
  group.userData.display = shown; return SHKB.y;
}
