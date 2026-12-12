/* --- Salvo (Wing V): the naval game played on paper, as the pads of the 1930s and 1940s printed it. Each player's
 * sheet has two seas of 10 × 10 squares, rows A to J and columns 1 to 10: their own fleet on the left, the enemy's
 * waters on the right, where their shots are marked. A pencil lies beside each sheet. Drawn for the hall in the
 * manner of those pads, not copied from any one. */
const SV_NEAR = 0.13, SV_FAR = -0.33; // where the two sheets lie
const SV_W = 0.78, SV_D = 0.42, SV_PX = 1040, SV_PY = 560; // the sheet, and its canvas
const SV_CELL = 40, SV_GX = [64, 576], SV_GY = 108; // each grid's left edge and top, in canvas pixels
// A square of a grid (0 your fleet, 1 the enemy's waters) as a point on the sheet, in the sheet's own plane.
function svPoint(grid, q) { const px = SV_GX[grid] + ((q % 10) + 0.5) * SV_CELL, py = SV_GY + (((q / 10) | 0) + 0.5) * SV_CELL; return { x: (px / SV_PX - 0.5) * SV_W, z: (py / SV_PY - 0.5) * SV_D }; }
const SV_INK = '#1d2a4a', SV_RULE = '#7f9cc4', SV_RED = '#b0281a', SV_LEAD = '#3a3a3e';
// The printed sheet: its title, the two grids with their letters and numbers. (Marks go on top: svMarks.)
function svPaper(g, w, h, title = true) {
  g.fillStyle = '#f1ead6'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 900, ['#d8ccb0', '#e6dcc4'], 1.4);
  if (title) {
    g.fillStyle = SV_RED; g.font = '700 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('S A L V O', w / 2, 40);
    g.font = 'italic 15px Georgia, serif'; g.fillStyle = SV_INK; g.fillText('An interesting game of naval strategy', w / 2, 70);
  }
  [['YOUR FLEET', 0], ['ENEMY WATERS', 1]].forEach(([name, k]) => {
    const x0 = SV_GX[k], y0 = SV_GY, n = 10 * SV_CELL;
    g.fillStyle = 'rgba(160,190,220,.16)'; g.fillRect(x0, y0, n, n);
    g.strokeStyle = SV_RULE; g.lineWidth = 1.2;
    for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(x0 + i * SV_CELL, y0); g.lineTo(x0 + i * SV_CELL, y0 + n); g.stroke(); g.beginPath(); g.moveTo(x0, y0 + i * SV_CELL); g.lineTo(x0 + n, y0 + i * SV_CELL); g.stroke(); }
    g.strokeStyle = SV_INK; g.lineWidth = 2.4; g.strokeRect(x0, y0, n, n);
    g.fillStyle = SV_INK; g.font = '600 17px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) { g.fillText(String(i + 1), x0 + (i + 0.5) * SV_CELL, y0 - 13); g.fillText('ABCDEFGHIJ'[i], x0 - 15, y0 + (i + 0.5) * SV_CELL); }
    g.font = '700 16px Georgia, serif'; g.fillText(name, x0 + n / 2, y0 + n + 22);
  });
}
// Pencil marks: a ship drawn round its squares; a miss a dot; a hit a cross.
function svShipMark(g, grid, cells, alpha = 1) {
  const qs = cells.slice().sort((a, b) => a - b), r0 = (qs[0] / 10) | 0, c0 = qs[0] % 10, r1 = (qs[qs.length - 1] / 10) | 0, c1 = qs[qs.length - 1] % 10;
  const x = SV_GX[grid] + c0 * SV_CELL + 5, y = SV_GY + r0 * SV_CELL + 5, w = (c1 - c0 + 1) * SV_CELL - 10, h = (r1 - r0 + 1) * SV_CELL - 10;
  g.globalAlpha = alpha; g.strokeStyle = SV_LEAD; g.lineWidth = 3; g.fillStyle = 'rgba(60,60,64,.14)';
  g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 14) : g.rect(x, y, w, h); g.fill(); g.stroke(); g.globalAlpha = 1;
}
function svShot(g, grid, q, hit) {
  const cx = SV_GX[grid] + (q % 10 + 0.5) * SV_CELL, cy = SV_GY + (((q / 10) | 0) + 0.5) * SV_CELL;
  if (!hit) { g.fillStyle = SV_LEAD; g.beginPath(); g.arc(cx, cy, 4.5, 0, TAU); g.fill(); return; }
  g.strokeStyle = SV_RED; g.lineWidth = 4; g.lineCap = 'round'; const d = 11;
  g.beginPath(); g.moveTo(cx - d, cy - d); g.lineTo(cx + d, cy + d); g.moveTo(cx + d, cy - d); g.lineTo(cx - d, cy + d); g.stroke();
}
// A pencil: a hexagonal yellow body, a cone of wood and its lead.
function svPencil() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 6), new THREE.MeshStandardMaterial({ color: 0xe0b030, roughness: 0.5 }));
  const wood = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.016, 6), new THREE.MeshStandardMaterial({ color: 0xd8b888, roughness: 0.7 }));
  wood.position.y = 0.083; const lead = new THREE.Mesh(new THREE.ConeGeometry(0.0015, 0.005, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4 })); lead.position.y = 0.0935;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0047, 0.0047, 0.012, 10), new THREE.MeshStandardMaterial({ color: 0xc87a8a, roughness: 0.8 })); cap.position.y = -0.081;
  g.add(body, wood, lead, cap); g.rotation.z = Math.PI / 2;
  return g;
}
function buildSalvo(group) {
  const y = TOP + 0.002;
  // A blotter under the sheets.
  topPlane(group, 1.0, 1.05, TOP + 0.001, tex(256, 268, (g, w, h) => { g.fillStyle = '#2c3a30'; g.fillRect(0, 0, w, h); speckle(g, w, h, 800, ['#263228', '#34443a'], 1.2); }), { roughness: 0.95 });
  // The display: a sheet part played, in front; the other player's face down across the table.
  const shown = [];
  const sheet = topPlane(group, SV_W, SV_D, y + 0.0015, tex(SV_PX, SV_PY, (g, w, h) => {
    svPaper(g, w, h);
    [[0, 1, 2, 3], [25, 35], [27, 28, 29], [61, 71], [8], [56, 57], [83, 84, 85], [99], [89, 79]].forEach(c => svShipMark(g, 0, c));
    [[14, 0], [45, 1], [46, 1], [47, 0], [72, 0], [5, 0]].forEach(([q, hit]) => svShot(g, 1, q, hit));
    [[33, 0], [2, 1], [70, 0]].forEach(([q, hit]) => svShot(g, 0, q, hit));
  }), { roughness: 0.85 });
  sheet.position.z = SV_NEAR; shown.push(sheet);
  const back = topPlane(group, SV_W, SV_D, y + 0.0015, tex(260, 140, (g, w, h) => { g.fillStyle = '#e8dfc8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, ['#d4c8ac'], 1.2); }), { roughness: 0.9 });
  back.position.z = SV_FAR; back.scale.set(0.8, 0.8, 1); shown.push(back);
  for (const z of [SV_NEAR, SV_FAR]) { const p = svPencil(); p.position.set(SV_W / 2 + 0.05, y + 0.005, z); p.rotation.y = z > 0 ? 0.3 : -2.8; group.add(p); }
  group.userData.display = shown;
  return y;
}
