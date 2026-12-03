/* --- L'Attaque (Wing V): Hermance Edan's battle game of 1909. A board of 9 x 10 squares with three lakes across
 * the middle, and two armies of 36 cardboard pieces standing upright in tin stands, each showing its rank to its
 * owner only. The pieces here are our own: a rank and a plain emblem on the face, the army's colour on the back. */
const AT_S = 0.07; // one square
// Where square q stands, seen from the seat at this screen (view): that seat's own rows are always the near ones.
function atCell(q, view = 0) { const r = (q / 9) | 0, c = q % 9, k = view ? -1 : 1; return { x: k * (c - 4) * AT_S, z: k * (r - 4.5) * AT_S }; }
const AT_ARMY_COL = ['#a8281e', '#24508e'];
const AT_SHORT = ['Flag', 'Spy', 'Scout', 'Sapper', 'Sergeant', 'Lieutenant', 'Captain', 'Commandant', 'Colonel', 'General', 'Commander', 'Mine'];
const atTexCache = {};
function atEmblem(g, rank, cx, cy, ink) {
  g.save(); g.translate(cx, cy); g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 4; g.lineJoin = 'round';
  if (rank === 0) { // a flag on its staff
    g.fillRect(-22, -30, 4, 62);
    g.beginPath(); g.moveTo(-18, -30); g.quadraticCurveTo(4, -40, 26, -28); g.lineTo(26, 0); g.quadraticCurveTo(4, -10, -18, -2); g.closePath(); g.fill();
  } else if (rank === 11) { // a mine: a ball with its fuse and horns
    g.beginPath(); g.arc(0, 4, 22, 0, TAU); g.fill();
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.fillRect(Math.cos(a) * 24 - 3, 4 + Math.sin(a) * 24 - 3, 6, 6); }
    g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(10, -32, 20, -30); g.stroke();
  } else if (rank === 1) { // the spy's eye
    g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(0, -24, 28, 0); g.quadraticCurveTo(0, 24, -28, 0); g.closePath(); g.stroke();
    g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill();
  } else { // the rank, large
    g.font = `700 ${rank === 10 ? 50 : 58}px "Almendra SC",Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(rank), 0, 4);
  }
  g.restore();
}
function atFace(owner, rank) {
  const key = owner * 20 + rank;
  if (!atTexCache[key]) atTexCache[key] = tex(128, 148, (g, w, h) => {
    g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, w, h);
    g.strokeStyle = AT_ARMY_COL[owner]; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    atEmblem(g, rank, w / 2, 64, rank === 11 ? '#2a2420' : AT_ARMY_COL[owner]);
    g.fillStyle = '#2a2420'; g.font = `700 ${AT_SHORT[rank].length > 8 ? 15 : 18}px "Montserrat",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(AT_SHORT[rank].toUpperCase(), w / 2, h - 26);
  });
  return atTexCache[key];
}
function atBack(owner) {
  const key = 'b' + owner;
  if (!atTexCache[key]) atTexCache[key] = tex(128, 148, (g, w, h) => {
    g.fillStyle = AT_ARMY_COL[owner]; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,240,210,.22)'; g.lineWidth = 3;
    for (let k = -h; k < w + h; k += 18) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
    g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = AT_ARMY_COL[owner]; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 4; g.stroke();
    g.fillStyle = 'rgba(255,240,210,.9)'; g.font = '700 24px "Almendra SC",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('L\'A', w / 2, h / 2 + 1);
  });
  return atTexCache[key];
}
const AT_TILE_W = 0.05, AT_TILE_H = 0.058, AT_TILE_D = 0.006;
const atTileGeo = new THREE.BoxGeometry(AT_TILE_W, AT_TILE_H, AT_TILE_D), atStandGeo = new THREE.BoxGeometry(0.054, 0.007, 0.02);
const atEdge = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.8 }), atTin = new THREE.MeshStandardMaterial({ color: 0x8a8c90, metalness: 0.6, roughness: 0.4 });
/* One piece: a card in a tin stand. Its front (+z) faces its owner. owner is the army; rank is -1 when this screen
 * may not know it (online, the other army's pieces come as backs). */
function atPiece(owner) {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(atStandGeo, atTin); stand.position.y = 0.0035; g.add(stand);
  const tile = new THREE.Mesh(atTileGeo, [atEdge, atEdge, atEdge, atEdge, null, null]); g.add(tile);
  g.userData.tile = tile; g.userData.owner = owner; atLean(g, true);
  return g;
}
// A piece leans a little in its stand, toward the far side of the board as this screen sees it, so the side that
// faces the visitor (a face, or the other army's backs) tilts up to be read. near: its front faces the visitor.
function atLean(p, near) {
  const t = p.userData.tile, a = near ? -0.4 : 0.4;
  t.rotation.set(a, 0, 0); t.position.set(0, 0.006 + AT_TILE_H / 2 * Math.cos(a), AT_TILE_H / 2 * Math.sin(a) * 0.6);
}
// Paint a piece: its front shows the rank to its owner (when this screen knows it); its back shows the rank too
// once a fight has shown it, or else the army's colour.
function atPaint(p, rank, shown) {
  const t = p.userData.tile, o = p.userData.owner, face = rank >= 0 ? atFace(o, rank) : null;
  const key = `${rank}:${shown}`; if (p.userData.painted === key) return; p.userData.painted = key;
  t.material[4] = new THREE.MeshStandardMaterial({ map: face || atBack(o), roughness: 0.7 });
  t.material[5] = new THREE.MeshStandardMaterial({ map: shown && face ? face : atBack(o), roughness: 0.7 });
}
function buildLattaque(group) {
  const W = 9 * AT_S + 0.08, D = 10 * AT_S + 0.08;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), new THREE.MeshStandardMaterial({ color: 0x4a3a22, roughness: 0.6 }));
  board.position.y = TOP + 0.01; group.add(board);
  const pw = 900, ph = Math.round(pw * D / W), sc = pw / W, st = AT_S * sc, ox = pw / 2 - 4.5 * st, oy = ph / 2 - 5 * st;
  const R = window.LibrariumRules.lattaque;
  topPlane(group, W, D, TOP + 0.0205, tex(pw, ph, g => {
    g.fillStyle = '#4a3a22'; g.fillRect(0, 0, pw, ph);
    for (let q = 0; q < 90; q++) {
      const r = (q / 9) | 0, c = q % 9, x = ox + c * st, y = oy + r * st; // row 0 at the top of the canvas: the far side
      g.fillStyle = R.LAKE.has(q) ? '#4a86b4' : (r + c) % 2 ? '#c9c08e' : '#d3cb9a';
      g.fillRect(x, y, st, st);
      if (R.LAKE.has(q)) {
        g.strokeStyle = 'rgba(225,240,255,.55)'; g.lineWidth = 3;
        for (const f of [0.3, 0.55, 0.8]) { g.beginPath(); for (let k = 0; k <= 8; k++) { const xx = x + 6 + k * (st - 12) / 8, yy = y + f * st + Math.sin(k * 1.7 + r) * 4; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
      }
      g.strokeStyle = 'rgba(60,44,20,.45)'; g.lineWidth = 2; g.strokeRect(x, y, st, st);
    }
    // The no man's land of the two middle rows, between the lakes.
    g.strokeStyle = '#3a2c18'; g.lineWidth = 4; g.setLineDash([12, 8]);
    for (const r of [4, 6]) { g.beginPath(); g.moveTo(ox, oy + r * st); g.lineTo(ox + 9 * st, oy + r * st); g.stroke(); }
    g.setLineDash([]); g.lineWidth = 6; g.strokeRect(ox, oy, 9 * st, 10 * st);
  }), { roughness: 0.75 });
  const y = TOP + 0.021, shown = [];
  // On display: both armies set out, the near one's ranks to the visitor.
  R.init();
  R.board.forEach((id, q) => {
    if (id === null) return;
    const o = R.owner(id), p = atPiece(o), c = atCell(q);
    atPaint(p, R.rank(id), false); atLean(p, !o); p.position.set(c.x, y, c.z); p.rotation.y = o ? Math.PI : 0;
    group.add(p); shown.push(p);
  });
  group.userData.display = shown;
  return y;
}
