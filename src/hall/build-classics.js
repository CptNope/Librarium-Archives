/* --- Four games everybody knows: Lotto and Roulette (Wing IV), Shut the Box (Wing V), Noughts and Crosses (Wing VII).
 * Each build function lays the table as it stands on display; the presenters are in table-classics.js. */

// ---- Noughts and Crosses: a school slate in a wooden frame, a stub of chalk beside it.
const NX_CELL = 0.135, NX_NAMES = ['top left', 'top middle', 'top right', 'middle left', 'centre', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];
const nxAt = i => V3((i % 3 - 1) * NX_CELL, 0, (((i / 3) | 0) - 1) * NX_CELL);
const NX_CHALK = [0xf4efe2, 0xf0c46a];
function nxMark(pl) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: NX_CHALK[pl], roughness: 0.95 });
  if (pl) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0048, 8, 36), mat); r.rotation.x = -Math.PI / 2; r.scale.z = 0.5; g.add(r); }
  else for (const a of [1, -1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.004, 0.0095), mat); b.rotation.y = a * Math.PI / 4; g.add(b); }
  return g;
}
function nxSlate(g, w, h) { // the grid in chalk, with the faint lines and points of three men's morris under it
  g.fillStyle = '#2b3034'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 2600, ['#32383c', '#272c30', '#3a4145'], 1.6);
  g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = rand(0, w), y = rand(0, h); g.strokeStyle = 'rgba(225,225,215,.018)'; g.lineWidth = rand(30, 70); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 90, y - 30, x + rand(140, 260), y + rand(-40, 40)); g.stroke(); } // where the sleeve has wiped it
  const c = w / 2, u = w * NX_CELL / 0.5;
  g.strokeStyle = 'rgba(240,236,222,.92)'; g.lineWidth = w * 0.011; g.lineCap = 'round';
  for (const k of [-0.5, 0.5]) { g.beginPath(); g.moveTo(c + k * u + rand(-2, 2), c - 1.52 * u); g.lineTo(c + k * u + rand(-2, 2), c + 1.52 * u); g.stroke(); g.beginPath(); g.moveTo(c - 1.52 * u, c + k * u + rand(-2, 2)); g.lineTo(c + 1.52 * u, c + k * u + rand(-2, 2)); g.stroke(); }
  g.fillStyle = 'rgba(43,48,52,.35)'; for (let i = 0; i < 900; i++) g.fillRect(rand(0, w), rand(0, h), 1.6, 1.6); // the chalk's grain
}
function buildNoughts(group) {
  const S = 0.56, wood = new THREE.MeshStandardMaterial({ map: tex(256, 64, (g, w, h) => woodGrain(g, w, h, '#a9814f', 'rgba(70,40,15,.35)')), roughness: 0.6 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(S, 0.014, S), wood); back.position.y = TOP + 0.007; group.add(back);
  for (const [x, z, w, d] of [[0, -S / 2 + 0.015, S, 0.03], [0, S / 2 - 0.015, S, 0.03], [-S / 2 + 0.015, 0, 0.03, S - 0.06], [S / 2 - 0.015, 0, 0.03, S - 0.06]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, d), wood); b.position.set(x, TOP + 0.011, z); group.add(b); }
  const y = TOP + 0.0145; topPlane(group, 0.5, 0.5, y, tex(768, 768, nxSlate), { roughness: 0.95 });
  const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0065, 0.06, 14), new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.95 }));
  chalk.rotation.set(Math.PI / 2, 0, 1.1); chalk.position.set(0.36, TOP + 0.0068, 0.12); group.add(chalk);
  const shown = [[4, 0], [0, 1], [2, 0], [6, 1], [3, 0], [5, 1]].map(([i, pl]) => { const m = nxMark(pl); m.position.copy(nxAt(i)); m.position.y = y + 0.002; group.add(m); return m; });
  group.userData.display = shown;
  return y;
}

// ---- Shut the Box: a shallow wooden box lined with green baize, a row of numbered tiles hinged along the back.
const SHB = { w: 0.86, d: 0.52, rod: -0.15, tileH: 0.138 };
const shbX = (t, n) => (t - (n + 1) / 2) * (0.78 / n);
const SHB_UP = -0.42, SHB_SHUT = Math.PI / 2; // a tile leans back a little when open, and falls flat on its face when shut
function shbTile(t, n) {
  const w = 0.78 / n - 0.012, g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x7a4c1e, roughness: 0.6 });
  const face = new THREE.MeshStandardMaterial({ map: tex(128, 192, (c, W, H) => { woodGrain(c, W, H, '#dcb679', 'rgba(110,70,30,.25)'); c.fillStyle = '#4a1f14'; c.font = `700 ${t > 9 ? 84 : 110}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(t), W / 2, H * 0.44); }), roughness: 0.55 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, SHB.tileH, 0.012), [wood, wood, wood, wood, face, wood]); m.position.y = SHB.tileH / 2 + 0.004; g.add(m);
  g.position.x = shbX(t, n); g.rotation.x = SHB_UP; return g;
}
function shbLayTile(g, y, open) { g.position.y = y + 0.008; g.position.z = SHB.rod; g.rotation.x = open ? SHB_UP : SHB_SHUT; }
function buildShutBox(group) {
  const { w, d } = SHB, wood = new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, W, H) => woodGrain(g, W, H, '#7a4a28', 'rgba(40,18,5,.4)')), roughness: 0.5 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.016, d + 0.04), wood); base.position.y = TOP + 0.008; group.add(base);
  for (const [x, z, a, b, h] of [[0, -d / 2 - 0.01, w + 0.04, 0.02, 0.075], [0, d / 2 + 0.01, w + 0.04, 0.02, 0.045], [-w / 2 - 0.01, 0, 0.02, d, 0.06], [w / 2 + 0.01, 0, 0.02, d, 0.06]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(a, h, b), wood); m.position.set(x, TOP + h / 2, z); group.add(m); }
  const y = TOP + 0.0165; topPlane(group, w, d, y, tex(512, 320, (g, W, H) => { g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, W, H); speckle(g, W, H, 3200, ['#174a2f', '#25684a', '#1b5234'], 1.3); }), { roughness: 0.95 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, w, 10), new THREE.MeshStandardMaterial({ color: 0xb8964e, roughness: 0.35, metalness: 0.8 })); rod.rotation.z = Math.PI / 2; rod.position.set(0, y + 0.008, SHB.rod); group.add(rod);
  const shown = [];
  for (let t = 1; t <= 9; t++) { const m = shbTile(t, 9); shbLayTile(m, y, ![4, 9].includes(t)); group.add(m); shown.push(m); }
  [[-0.05, 0.12, 4, 0.3], [0.07, 0.09, 1, -0.5]].forEach(([x, z, f, a]) => { const m = cubeDie(0.042, '#efe6d2', '#2a1a10'); dieFaceUp(m, f, a); m.position.set(x, y + 0.021, z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}
// Turn a die (cubeDie) so that face f lies on top, and then by yaw on the spot.
function dieFaceUp(d, f, yaw) { d.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...HZ_UP[f]))); }

// ---- Roulette: the wheel in its bowl at the left, the cloth at the right.
const RLT_W = { x: -0.53, z: 0, r: 0.22 }; // the wheel's middle, and the radius of the turning part
const RLT_C = { x: 0.26, z: 0.02, cw: 0.056, ch: 0.082 }; // the cloth: the middle of the numbers, and one cell
const RLT_INK = { red: '#a3221c', black: '#17181b', green: '#1d6b43' };
// Where a bet lies on the cloth: middle and size, on the table.
function rltSpot(s, two) {
  const { x, z, cw, ch } = RLT_C, col = c => x + (c - 5.5) * cw, row = r => z + (r - 1) * ch - 0.055;
  if (s === 'n0' || s === 'n37') { const h = two ? 1.5 : 3; return { x: x - 6.5 * cw, z: row(1) + (two ? (s === 'n0' ? 0.75 : -0.75) * ch : 0), w: cw, d: h * ch }; }
  if (s[0] === 'n') { const n = +s.slice(1) - 1; return { x: col((n / 3) | 0), z: row(2 - n % 3), w: cw, d: ch }; }
  if (s[0] === 'c') return { x: x + 6.5 * cw, z: row(3 - +s[1]), w: cw, d: ch };
  if (/^d[123]$/.test(s)) return { x: x + (+s[1] - 2) * 4 * cw, z: row(3) - ch * 0.1, w: 4 * cw, d: ch * 0.8 };
  const k = ['low', 'even', 'red', 'black', 'odd', 'high'].indexOf(s); return { x: x + (k - 2.5) * 2 * cw, z: row(4) - ch * 0.3, w: 2 * cw, d: ch * 0.8 };
}
const RLT_CLOTH = { w: 0.86, d: 0.6 };
function rltCloth(g, W, H, two) {
  g.fillStyle = '#14523a'; g.fillRect(0, 0, W, H); speckle(g, W, H, 5000, ['#0f442f', '#1a5f45', '#124a34'], 1.4);
  const k = W / RLT_CLOTH.w, px = v => (v - RLT_C.x) * k + W / 2, pz = v => (v - RLT_C.z) * k + H / 2, G = R.roulette;
  g.lineWidth = 3; g.strokeStyle = '#ead9a8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = { red: '', black: '', odd: 'ODD', even: 'EVEN', low: '1–18', high: '19–36', d1: '1st 12', d2: '2nd 12', d3: '3rd 12', c1: '2–1', c2: '2–1', c3: '2–1' };
  for (const s of G.spotsOf(two)) {
    const b = rltSpot(s, two), x = px(b.x), z = pz(b.z), w = b.w * k, d = b.d * k, n = s[0] === 'n' ? +s.slice(1) : -1;
    if (n > 0 && n < 37) { g.fillStyle = RLT_INK[G.colour(n)]; g.beginPath(); g.ellipse(x, z, w * 0.4, d * 0.4, 0, 0, TAU); g.fill(); }
    g.strokeRect(x - w / 2, z - d / 2, w, d); g.fillStyle = '#f3ead0';
    if (n >= 0) { g.font = `700 ${Math.round(w * 0.44)}px Georgia, serif`; g.fillText(G.label(n), x, z + 1); continue; }
    if (s === 'red' || s === 'black') { g.fillStyle = RLT_INK[s]; g.beginPath(); g.moveTo(x, z - d * 0.38); g.lineTo(x + w * 0.4, z); g.lineTo(x, z + d * 0.38); g.lineTo(x - w * 0.4, z); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 3; continue; }
    g.font = `600 ${Math.round(k * 0.024)}px Georgia, serif`; g.fillText(words[s], x, z + 1);
  }
}
function rltWheel(two) { // the turning part: numbers round the edge, frets between the pockets, a brass turret
  const G = R.roulette, wheel = G.wheelOf(two), n = wheel.length, g = new THREE.Group(), r = RLT_W.r;
  const map = tex(1024, 1024, (c, W) => {
    const m = W / 2; c.translate(m, m); c.fillStyle = '#5a3418'; c.beginPath(); c.arc(0, 0, m, 0, TAU); c.fill();
    wheel.forEach((p, i) => { // pocket i lies at angle i/n, counted from +x towards +z
      const a = i / n * TAU, h = Math.PI / n;
      for (const [r0, r1, shade] of [[0.78, 0.985, 0], [0.56, 0.78, 0.25]]) { c.fillStyle = RLT_INK[G.colour(p)]; c.beginPath(); c.arc(0, 0, m * r1, a - h, a + h); c.arc(0, 0, m * r0, a + h, a - h, true); c.closePath(); c.fill(); if (shade) { c.fillStyle = `rgba(0,0,0,${shade})`; c.fill(); } }
      c.strokeStyle = '#d8bd7a'; c.lineWidth = 3; c.beginPath(); c.moveTo(Math.cos(a + h) * m * 0.56, Math.sin(a + h) * m * 0.56); c.lineTo(Math.cos(a + h) * m * 0.985, Math.sin(a + h) * m * 0.985); c.stroke();
      c.save(); c.rotate(a); c.translate(m * 0.885, 0); c.rotate(Math.PI / 2); c.fillStyle = '#f6eeda'; c.font = '700 52px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(G.label(p), 0, 2); c.restore();
    });
    c.lineWidth = 6; c.strokeStyle = '#d8bd7a'; for (const q of [0.56, 0.78]) { c.beginPath(); c.arc(0, 0, m * q, 0, TAU); c.stroke(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 72), new THREE.MeshStandardMaterial({ map, roughness: 0.45 })); disc.rotation.x = -Math.PI / 2; g.add(disc);
  const brass = new THREE.MeshStandardMaterial({ color: 0xa8781f, roughness: 0.35, metalness: 0.8 }), wood = new THREE.MeshStandardMaterial({ color: 0x331708, roughness: 0.4 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.54, 0.03, 48), wood); cone.position.y = 0.015; g.add(cone);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.06, 20), brass); post.position.y = 0.05; g.add(post);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 14), brass); knob.position.y = 0.084; g.add(knob);
  for (let k = 0; k < 4; k++) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 10), brass); arm.rotation.z = Math.PI / 2; const h = new THREE.Group(); h.rotation.y = k * Math.PI / 2; arm.position.x = 0.035; h.add(arm); const b = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), brass); b.position.x = 0.072; h.add(b); h.position.y = 0.058; g.add(h); }
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, f = new THREE.Mesh(new THREE.BoxGeometry(r * 0.2, 0.008, 0.0016), brass); f.position.set(Math.cos(a) * r * 0.67, 0.004, Math.sin(a) * r * 0.67); f.rotation.y = -a; g.add(f); }
  g.userData.order = wheel; return g;
}
const rltBall = () => new THREE.Mesh(new THREE.SphereGeometry(0.0085, 18, 14), new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.25 }));
const rltCounter = pl => new THREE.Mesh(RLT_COUNTER_GEO, new THREE.MeshStandardMaterial({ color: pl ? 0x123a7a : 0xb5760a, roughness: 0.55 }));
const RLT_COUNTER_GEO = new THREE.CylinderGeometry(0.0135, 0.0135, 0.0055, 24);
function buildRoulette(group) {
  const W = 1.7, D = 0.76, wood = new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => woodGrain(g, w, h, '#5a3018', 'rgba(25,10,0,.45)')), roughness: 0.45 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), wood); slab.position.y = TOP + 0.015; group.add(slab);
  const y = TOP + 0.031, cloths = [false, true].map(two => { const m = topPlane(group, RLT_CLOTH.w, RLT_CLOTH.d, y, tex(1290, 900, (g, w, h) => rltCloth(g, w, h, two)), { roughness: 0.95 }); m.position.x = RLT_C.x; m.position.z = RLT_C.z; m.visible = !two; return m; });
  // The bowl: a turned wooden rim with a sloping track, the wheel sunk inside it.
  const pts = [[0.224, 0.004], [0.244, 0.03], [0.268, 0.044], [0.28, 0.044], [0.288, 0.03], [0.288, 0]].map(([a, b]) => new THREE.Vector2(a, b));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), new THREE.MeshStandardMaterial({ color: 0x3a1c0a, roughness: 0.35, side: THREE.DoubleSide })); bowl.position.set(RLT_W.x, y, RLT_W.z); group.add(bowl);
  const wheels = [false, true].map(two => { const w = rltWheel(two); w.position.set(RLT_W.x, y + 0.008, RLT_W.z); w.visible = !two; group.add(w); return w; });
  const ball = rltBall(); ball.position.set(RLT_W.x + RLT_W.r * 0.67, y + 0.0165, RLT_W.z); group.add(ball);
  const shown = [['n17', 0, 3], ['red', 1, 2], ['d2', 0, 1]].flatMap(([s, pl, n]) => Array.from({ length: n }, (_, k) => { const c = rltCounter(pl), b = rltSpot(s, false); c.position.set(b.x + (pl ? 0.012 : -0.012), y + 0.0035 + k * 0.0058, b.z); group.add(c); return c; }));
  group.userData.display = shown; group.userData.roulette = { cloths, wheels, ball };
  return y;
}

// ---- Lotto: two printed tickets, a linen bag, and the wooden barrels drawn from it.
const LTC = { w: 0.66, d: 0.22, z: [0.19, -0.19], x: -0.12 }; // a ticket: its size, and where each player's lies
const ltoCell = (pl, r, c) => V3(LTC.x + (c - 4) * LTC.w / 9.3, 0, LTC.z[pl] + (r - 1) * LTC.d / 3.3);
function ltoDraw(g, w, h, ticket, pl) {
  const cw = w / 9.3, rh = h / 3.3, x0 = (w - cw * 9) / 2, y0 = (h - rh * 3) / 2;
  g.fillStyle = '#f3e8cc'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#e8d9b4', '#fbf3dc', '#dccba2'], 1.4);
  g.strokeStyle = pl ? '#24457a' : '#8a241c'; g.lineWidth = 9; g.strokeRect(6, 6, w - 12, h - 12);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    const n = ticket[r][c], x = x0 + c * cw, y = y0 + r * rh;
    if (!n) { g.fillStyle = pl ? 'rgba(48,84,140,.42)' : 'rgba(158,52,40,.42)'; g.fillRect(x, y, cw, rh); }
    g.strokeStyle = 'rgba(60,35,15,.7)'; g.lineWidth = 2.5; g.strokeRect(x, y, cw, rh);
    if (n) { g.fillStyle = '#22160c'; g.font = `700 ${Math.round(rh * 0.58)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x + cw / 2, y + rh / 2 + 2); }
  }
}
function ltoCard(pl) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 360;
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(LTC.w, LTC.d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 })); m.rotation.x = -Math.PI / 2; m.position.set(LTC.x, 0, LTC.z[pl]);
  m.userData.write = ticket => { ltoDraw(c.getContext('2d'), c.width, c.height, ticket, pl); t.needsUpdate = true; };
  return m;
}
const ltoFaces = new Map();
function ltoBarrel(n) { // a little turned barrel, its number inked on the end
  if (!ltoFaces.has(n)) ltoFaces.set(n, new THREE.MeshStandardMaterial({ map: tex(128, 128, (g, w) => { g.fillStyle = '#e3c48d'; g.fillRect(0, 0, w, w); g.strokeStyle = '#8a241c'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, TAU); g.stroke(); g.fillStyle = '#2a160a'; g.font = '700 70px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 68); if (n === 6 || n === 9 || n === 66 || n === 86 || n === 68 || n === 89) g.fillRect(38, 100, 52, 5); }), roughness: 0.6 }));
  const b = new THREE.Mesh(LTO_BARREL_GEO, [LTO_SIDE, ltoFaces.get(n), LTO_SIDE]); b.rotation.y = Math.PI / 2; return b;
}
const LTO_SIDE = new THREE.MeshStandardMaterial({ color: 0x9a6a2c, roughness: 0.6 }), LTO_BARREL_GEO = new THREE.CylinderGeometry(0.019, 0.019, 0.024, 28);
const ltoCounter = pl => { const m = new THREE.Mesh(LTO_COUNTER_GEO, new THREE.MeshStandardMaterial({ color: pl ? 0x0c3c8c : 0x9c0f08, roughness: 0.4, transparent: true, opacity: 0.62 })); return m; };
const LTO_COUNTER_GEO = new THREE.CylinderGeometry(0.0225, 0.0225, 0.004, 28);
const LTO_BAG = { x: 0.4, z: -0.06 };
function buildLotto(group) {
  const W = 1.16, D = 0.74, slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.024, D), new THREE.MeshStandardMaterial({ color: 0x2e1809, roughness: 0.6 })); slab.position.y = TOP + 0.012; group.add(slab);
  const y = TOP + 0.025; topPlane(group, W - 0.03, D - 0.03, y - 0.0006, tex(512, 330, (g, w, h) => { g.fillStyle = '#3d4a35'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2400, ['#36422f', '#45543c', '#313c2a'], 1.3); }), { roughness: 0.95 });
  const pts = [[0.0, 0.002], [0.082, 0.004], [0.1, 0.03], [0.094, 0.075], [0.058, 0.108], [0.044, 0.122], [0.062, 0.142], [0.07, 0.15]].map(([a, b]) => new THREE.Vector2(a, b));
  const bag = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ color: 0x7d6a48, roughness: 0.98, side: THREE.DoubleSide })); bag.position.set(LTO_BAG.x, y, LTO_BAG.z); group.add(bag);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0045, 8, 32), new THREE.MeshStandardMaterial({ color: 0x5a0e08, roughness: 0.8 })); cord.rotation.x = Math.PI / 2; cord.position.set(LTO_BAG.x, y + 0.122, LTO_BAG.z); group.add(cord);
  const shown = [], T = [[[0, 11, 0, 32, 0, 54, 0, 71, 83], [4, 0, 23, 0, 45, 0, 62, 0, 86], [7, 18, 0, 37, 0, 58, 0, 79, 0]], [[2, 0, 25, 0, 41, 0, 66, 0, 80], [0, 14, 0, 33, 0, 52, 0, 75, 88], [9, 0, 28, 39, 0, 57, 0, 77, 0]]];
  [0, 1].forEach(pl => { const c = ltoCard(pl); c.userData.write(T[pl]); c.position.y = y + 0.001; group.add(c); shown.push(c); });
  [[0, 1, 2], [0, 2, 7], [1, 0, 5]].forEach(([pl, r, c]) => { const m = ltoCounter(pl); m.position.copy(ltoCell(pl, r, c)); m.position.y = y + 0.004; group.add(m); shown.push(m); });
  [23, 79, 54, 6].forEach((n, k) => { const b = ltoBarrel(n); b.position.set(0.3 + k * 0.05, y + 0.012, 0.16 + (k % 2) * 0.02); group.add(b); shown.push(b); });
  group.userData.display = shown;
  return y;
}
