/* --- Card batch seven: Nain Jaune (Wing IV), beside Pope Joan. */

/* Nain Jaune: the board. French boards of the 1800s were square trays, often of painted tin or wood, with a
 * compartment in each corner for the four honours and a round one in the middle for the Yellow Dwarf himself,
 * the seven of diamonds. Ours is our own: a lacquered tray in yellow and black, each well marked with its card
 * in the French way (V for valet, D for dame, R for roi), and a little dwarf in a yellow coat in the middle. */
const NJ_BOARD = 0.28; // the side of the tray
// The wells in the engine's order (ten, jack, queen, king, dwarf): the corners clockwise from the far left, then
// the middle.
const NJ_WELLS = [[-0.083, -0.083], [0.083, -0.083], [0.083, 0.083], [-0.083, 0.083], [0, 0]];
function njWell(k, y) { const [x, z] = NJ_WELLS[k]; return V3(x, y, z); }
function njPaintDwarf(g, cx, cy, s) {
  // A small dwarf in a yellow coat and a red cap, with a stick: drawn, not copied from any board.
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = '#f0c419'; g.beginPath(); g.moveTo(-26, 40); g.lineTo(-18, -6); g.lineTo(18, -6); g.lineTo(26, 40); g.closePath(); g.fill(); // coat
  g.strokeStyle = '#3a2208'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#e8c9a0'; g.beginPath(); g.arc(0, -18, 13, 0, TAU); g.fill(); g.stroke(); // face
  g.fillStyle = '#c8321e'; g.beginPath(); g.moveTo(-14, -26); g.quadraticCurveTo(0, -60, 22, -44); g.lineTo(12, -28); g.closePath(); g.fill(); g.stroke(); // cap
  g.fillStyle = '#f4f0e6'; g.beginPath(); g.moveTo(-11, -12); g.quadraticCurveTo(0, 14, 11, -12); g.closePath(); g.fill(); // beard
  g.strokeStyle = '#5a3a18'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, -10); g.lineTo(36, 44); g.stroke(); // stick
  g.restore();
}
function buildNjBoard(group, y) {
  const S = NJ_BOARD, wood = new THREE.MeshStandardMaterial({ color: 0x1a1208, roughness: 0.25, metalness: 0.05 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(S, 0.014, S), wood); base.position.y = y + 0.007; group.add(base);
  const labels = [['10', '♦', '#b8231a'], ['V', '♣', '#1a1a1a'], ['D', '♠', '#1a1a1a'], ['R', '♥', '#b8231a']];
  const face = topPlane(group, S - 0.012, S - 0.012, y + 0.0142, tex(512, 512, (g, w, h) => {
    g.fillStyle = '#1a1208'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e3b02a'; g.fillRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#1a1208'; g.lineWidth = 5; g.strokeRect(26, 26, w - 52, h - 52);
    const px = v => w / 2 + (v / (S - 0.012)) * w; // a place on the tray, in metres from its centre, to pixels
    NJ_WELLS.slice(0, 4).forEach(([x, z], k) => {
      const cx = px(x), cy = px(z), r = 70;
      g.fillStyle = '#2a1a0a'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      g.strokeStyle = '#c8901e'; g.lineWidth = 6; g.stroke();
      const [t, su, col] = labels[k];
      g.fillStyle = '#f4ead2'; g.fillRect(cx - 26, cy - 36, 52, 72); g.strokeStyle = '#3a2208'; g.lineWidth = 2; g.strokeRect(cx - 26, cy - 36, 52, 72);
      g.fillStyle = col; g.font = '700 30px "Amethysta",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, cx, cy - 12); g.font = '30px "Amethysta",Georgia,serif'; g.fillText(su, cx, cy + 18);
    });
    const cx = w / 2, cy = h / 2;
    g.fillStyle = '#2a1a0a'; g.beginPath(); g.arc(cx, cy, 92, 0, TAU); g.fill(); g.strokeStyle = '#c8901e'; g.lineWidth = 7; g.stroke();
    njPaintDwarf(g, cx, cy + 4, 1.1);
    g.fillStyle = '#1a1208'; g.font = '600 30px "Almendra SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Le Nain Jaune', cx, 52); g.fillText('7 ♦', cx, h - 50);
  }), { roughness: 0.35 });
  return [base, face, y + 0.015];
}
function buildNainjaune(group) {
  const y = cardTable(group, ['#3a1e14', '#331a10', '#43241a', '#2c160c'], 1.1, 0.96), shown = [];
  const [, , by] = buildNjBoard(group, y); group.userData.boardY = by;
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // On display: four hands of twelve face down, a run being played (a four, a five, a six and the Dwarf), and
  // the talon of four in the far corner.
  for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) put(0, wsHandSpot(s, i, 12, y + 0.001), wsYaw(s), true);
  [0 * 13 + 3, 3 * 13 + 4, 1 * 13 + 5, 2 * 13 + 6].forEach((c, k) => put(c, V3(-0.12 + k * 0.024, y + 0.002, 0.15), 0, false));
  for (let k = 0; k < 4; k++) put(0, V3(-0.46, y + 0.001 + k * 0.0016, -0.36), 0.1, true);
  const chips = chipSet(group, 60);
  chips.userData.lay([1, 2, 3, 4, 5].map((n, k) => { const p = njWell(k, 0); return { x: p.x, z: p.z, n: n * 4, col: k % 3 + 2 }; }), by);
  shown.push(chips);
  group.userData.display = shown;
  return y;
}
