/* --- Generala (Wing VI): a café table of pale wood, a felt-lined tray for the five dice, a leather cup, and the
 * score card (la planilla) beside it, a column for each player and a row for each box. The dice are Liar's Dice's
 * (ddDie, build-dudo.js). */
const GN_TRAY = { x: -0.13, z: 0.02, w: 0.42, d: 0.3 };
const GN_CARD = { x: 0.3, z: -0.01, w: 0.345, d: 0.46 };
// The card's grid, in canvas pixels (600 by 800): where seat s's cell for box row r lies.
function gnGrid(n, rowsN) { const top = 70, rh = (800 - top - 16) / (rowsN + 2), left = 210, cw = (600 - left - 16) / n; return { top, rh, left, cw }; }
function gnCell(n, rowsN, s, r) {
  const { top, rh, left, cw } = gnGrid(n, rowsN), k = GN_CARD.w / 600, kz = GN_CARD.d / 800;
  return { x: GN_CARD.x - GN_CARD.w / 2 + (left + cw * (s + 0.5)) * k, z: GN_CARD.z - GN_CARD.d / 2 + (top + rh * (r + 1) + rh / 2) * kz, w: cw * k, d: rh * kz };
}
// The score card: rows of boxes, a column a player, the totals at the foot; the box just filled is ringed.
function gnCardDraw(g, w, h, G) {
  g.fillStyle = '#f3ecd9'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 500, ['#e4dcc4', '#faf4e4', '#d8cfb4'], 1.2);
  const boxes = G ? G.boxes() : ['1', '2', '3', '4', '5', '6', 'escalera', 'full', 'poker', 'generala'];
  const n = G ? G.n : 2, { top, rh, left, cw } = gnGrid(n, boxes.length);
  g.fillStyle = '#2a1d12'; g.textBaseline = 'middle';
  g.font = '700 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('Generala', w / 2, 36);
  g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 2;
  const names = G ? G.seatList().map(s => G.who(s)) : ['You', 'North'];
  g.font = '700 26px Georgia, serif';
  names.forEach((nm, s) => { g.fillText(nm.length > 7 ? nm.slice(0, 6) + '.' : nm, left + cw * (s + 0.5), top + rh / 2); });
  boxes.forEach((b, r) => {
    const y = top + rh * (r + 1);
    g.beginPath(); g.moveTo(16, y); g.lineTo(w - 16, y); g.stroke();
    g.textAlign = 'left'; g.font = '600 27px Georgia, serif'; g.fillStyle = '#2a1d12';
    g.fillText(G ? G.boxName(b) : { 1: 'Ones', 2: 'Twos', 3: 'Threes', 4: 'Fours', 5: 'Fives', 6: 'Sixes', escalera: 'Escalera', full: 'Full', poker: 'Poker', generala: 'Generala' }[b], 24, y + rh / 2);
    g.textAlign = 'center';
    for (let s = 0; s < n; s++) {
      const v = G ? G.card[s][b] : [[3, 8, null, 12, 15, 24, 20, null, null, null], [2, null, 9, 16, null, 18, null, 30, 0, null]][s][r];
      const x = left + cw * (s + 0.5), cy = y + rh / 2;
      if ((v === null || v === undefined) && G && !G.over && G.rolls && s === G.toMove) {
        // What this throw would score in the open box, in faint pencil.
        const pts = G.fits(s, b) ? G.points(G.faces, b, G.rolls === 1) : 0;
        g.fillStyle = 'rgba(60,70,95,.78)'; g.font = 'italic 600 28px Georgia, serif'; g.fillText(pts ? String(pts) : '–', x, cy);
        continue;
      }
      if (v === null || v === undefined) continue;
      g.fillStyle = v ? '#1d2a5a' : '#8a1f1a'; g.font = '700 31px "Comic Sans MS", "Segoe Print", cursive, Georgia';
      g.fillText(v ? String(v) : '✕', x, cy);
      if (G && G.last && G.last.seat === s && G.last.box === b) { g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, cy, cw * 0.32, rh * 0.42, 0, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 2; }
    }
  });
  const yT = top + rh * (boxes.length + 1);
  g.lineWidth = 3; g.beginPath(); g.moveTo(16, yT); g.lineTo(w - 16, yT); g.stroke(); g.lineWidth = 2;
  g.fillStyle = '#2a1d12'; g.textAlign = 'left'; g.font = '700 28px Georgia, serif'; g.fillText('Total', 24, yT + rh / 2);
  g.textAlign = 'center';
  for (let s = 0; s < n; s++) g.fillText(String(G ? G.total(s) : [82, 75][s]), left + cw * (s + 0.5), yT + rh / 2);
  for (let s = 0; s <= n; s++) { const x = left + cw * s; g.beginPath(); g.moveTo(x, top); g.lineTo(x, h - 16); g.stroke(); }
}
function gnCard() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 800;
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(GN_CARD.w, GN_CARD.d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  m.rotation.x = -Math.PI / 2;
  m.userData.write = G => { gnCardDraw(c.getContext('2d'), c.width, c.height, G); t.needsUpdate = true; };
  m.userData.write(null);
  return m;
}
// The tray: a low wooden frame round green felt.
function gnTray(group, y) {
  const { x, z, w, d } = GN_TRAY, wood = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.6 }), r = 0.014, hgt = 0.022;
  for (const [px, pz, sx, sz] of [[0, -d / 2, w + r * 2, r], [0, d / 2, w + r * 2, r], [-w / 2, 0, r, d], [w / 2, 0, r, d]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, hgt, sz), wood); b.position.set(x + px, y + hgt / 2, z + pz); group.add(b);
  }
  const felt = topPlane(group, w, d, y + 0.0008, tex(256, 192, (g, W, H) => { g.fillStyle = '#1f5a3a'; g.fillRect(0, 0, W, H); speckle(g, W, H, 1500, ['#174a2f', '#25684a', '#1b5234'], 1.2); }), { roughness: 0.95 });
  felt.position.x = x; felt.position.z = z;
}
function buildGenerala(group) {
  const W = 1.16, D = 0.86;
  const table = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.55 }));
  table.position.y = TOP + 0.015; group.add(table);
  topPlane(group, W - 0.04, D - 0.04, TOP + 0.0305, tex(512, 384, (g, w, h) => { woodGrain(g, w, h, '#a07850', 'rgba(60,35,15,.3)'); }), { roughness: 0.7 });
  const y = TOP + 0.031, shown = [];
  gnTray(group, y);
  const card = gnCard(); card.position.set(GN_CARD.x, y + 0.001, GN_CARD.z); group.add(card); shown.push(card);
  // On display: a full house in the tray, three fives kept at the front, the cup beside it.
  [[5, -0.08, 0.1], [5, -0.045, 0.1], [5, -0.01, 0.1], [2, 0.05, -0.05], [2, 0.09, -0.02]].forEach(([f, a, b], i) => {
    const d = ddDie(); d.position.set(GN_TRAY.x + a, y + DD_SIZE / 2, GN_TRAY.z + b); ddShow(d, f, (i - 2) * 0.2); group.add(d); shown.push(d);
  });
  const cup = ddCup(); cup.position.set(GN_TRAY.x - 0.28, y, GN_TRAY.z + 0.16); group.add(cup); shown.push(cup);
  group.userData.display = shown;
  return y;
}
