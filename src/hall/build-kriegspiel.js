/* --- Kriegspiel (Wing V): a chessboard on a club table, a folding screen of three leaves standing across its far
 * edge, and beyond it the umpire's own board. On display, your army on your board and nothing of the enemy's;
 * the umpire's board, behind the screen, holds both. The pieces are chess's (CHESS_SHAPES). */
const KG_S = 0.085;
function kgBoard(group, cx, cz, S, y) {
  const W = 8 * S + 0.07;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x2a170b, roughness: 0.5 }));
  frame.position.set(cx, y + 0.02, cz); group.add(frame);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * S * sc;
  const top = topPlane(group, W, W, y + 0.0405, tex(px, px, g => {
    g.fillStyle = '#2a170b'; g.fillRect(0, 0, px, px);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#6b3f24' : '#e3cfa2'; g.fillRect(c0 + c * S * sc, c0 + r * S * sc, S * sc, S * sc); }
    g.fillStyle = '#e3cfa2'; g.font = `600 ${Math.round(S * sc * 0.26)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let c = 0; c < 8; c++) g.fillText('abcdefgh'[c], c0 + (c + 0.5) * S * sc, c0 + 8 * S * sc + (px - c0 - 8 * S * sc) / 2);
    for (let r = 0; r < 8; r++) g.fillText(String(8 - r), c0 / 2, c0 + (r + 0.5) * S * sc);
  }), { roughness: 0.5 });
  top.position.x = cx; top.position.z = cz;
  return y + 0.041;
}
// The screen: three leaves of dark wood with green baize panels, set across the table behind your board.
function kgScreen(group, z, y) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.5 }), baize = new THREE.MeshStandardMaterial({ color: 0x1d4a2c, roughness: 0.9 });
  const H = 0.34, Wl = 0.3;
  [-1, 0, 1].forEach(k => {
    const leaf = new THREE.Group();
    const f = new THREE.Mesh(new THREE.BoxGeometry(Wl, H, 0.012), wood); f.position.y = H / 2; leaf.add(f);
    const p = new THREE.Mesh(new THREE.BoxGeometry(Wl - 0.04, H - 0.05, 0.014), baize); p.position.y = H / 2; leaf.add(p);
    leaf.position.set(k * (Wl - 0.012), y, z + (k ? 0.04 : 0)); leaf.rotation.y = k * 0.28; group.add(leaf);
  });
}
function buildKriegspiel(group) {
  const W = 1.24, D = 1.36;
  const table = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x2e1a0e, roughness: 0.55 }));
  table.position.set(0, TOP + 0.015, -0.2); group.add(table);
  const y = kgBoard(group, 0, 0, KG_S, TOP + 0.03);
  kgScreen(group, -0.46, TOP + 0.03);
  const yU = kgBoard(group, 0, -0.66, 0.045, TOP + 0.03);
  const shown = [];
  const mats = [new THREE.MeshStandardMaterial({ color: 0xeee0c0, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: 0x241810, roughness: 0.35 })];
  const back = 'rnbqkbnr';
  for (let c = 0; c < 8; c++) {
    for (const [r, t] of [[0, back[c]], [1, 'p']]) { const o = CHESS_SHAPES[t](mats[0]); o.position.set((c - 3.5) * KG_S, y, (3.5 - r) * KG_S); o.rotation.y = Math.PI / 2; group.add(o); shown.push(o); }
  }
  // The umpire's board, small, with both armies.
  for (let c = 0; c < 8; c++) for (const [r, t, s] of [[0, back[c], 0], [1, 'p', 0], [6, 'p', 1], [7, back[c], 1]]) {
    const o = CHESS_SHAPES[t](mats[s]); o.scale.setScalar(0.53); o.position.set((c - 3.5) * 0.045, yU, -0.66 + (3.5 - r) * 0.045); o.rotation.y = s ? -Math.PI / 2 : Math.PI / 2; group.add(o); shown.push(o); // (put away in play: the umpire's board is not yours to see)
  }
  group.userData.display = shown;
  return y;
}
