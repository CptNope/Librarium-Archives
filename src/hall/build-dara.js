/* --- Dara (Wing VI): the game of threes as it is played in Niger, in thirty hollows scooped in a tray of sand, with
 * doum-palm nuts for one side and short sticks for the other. Cell r * 6 + c, row 0 nearest the visitor. */
const DA_S = 0.085;
function daCell(i) { const r = (i / 6) | 0, c = i % 6; return { x: (c - 2.5) * DA_S, z: (2 - r) * DA_S }; }
let daMats = null;
function daMat() {
  if (!daMats) daMats = {
    nut: new THREE.MeshStandardMaterial({ roughness: 0.6, map: tex(128, 128, (g, w, h) => { g.fillStyle = '#6b3d1c'; g.fillRect(0, 0, w, h); speckle(g, w, h, 500, ['#3e2210', '#8a5428', '#a06a34'], 2.2); g.strokeStyle = 'rgba(40,20,8,.35)'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(0, k * 20); g.bezierCurveTo(40, k * 20 + 8, 90, k * 20 - 8, w, k * 20 + 4); g.stroke(); } }) }),
    stick: new THREE.MeshStandardMaterial({ roughness: 0.75, map: tex(64, 128, (g, w, h) => { g.fillStyle = '#d9b67a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,80,40,.4)'; g.lineWidth = 2; for (let k = 4; k < w; k += 9) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 2, h); g.stroke(); } }) }),
  };
  return daMats;
}
const daNutGeo = new THREE.SphereGeometry(0.019, 18, 14);
const daStickGeo = new THREE.CylinderGeometry(0.0065, 0.0075, 0.062, 10);
// A doum nut (the visitor's), or a short stick (the Scribe's) laid across the hollow.
function daPiece(pl) {
  const g = new THREE.Group(), M = daMat();
  if (pl === 0) { const n = new THREE.Mesh(daNutGeo, M.nut); n.scale.set(1, 0.8, 1.25); n.position.y = 0.015; n.rotation.y = Math.random() * TAU; g.add(n); g.userData.mats = [M.nut]; }
  else { const s = new THREE.Mesh(daStickGeo, M.stick); s.rotation.z = Math.PI / 2; s.rotation.y = (Math.random() - 0.5) * 1.4; s.position.y = 0.007; g.add(s); g.userData.mats = [M.stick]; }
  return g;
}
function buildDara(group) {
  const W = 6 * DA_S + 0.12, D = 5 * DA_S + 0.12;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.7 }));
  frame.position.y = TOP + 0.015; group.add(frame);
  const px = 1024, sc = px / W, ph = Math.round(D * sc);
  topPlane(group, W - 0.03, D - 0.03, TOP + 0.0305, tex(px, ph, (g, w, h) => {
    g.fillStyle = '#b98f55'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 9000, ['#9a7040', '#d4b07a', '#83602f', '#e0c48e'], 1.6);
    for (let i = 0; i < 30; i++) { // a hollow scooped in the sand: dark in the middle, a light rim where the sand was pushed up
      const c = daCell(i), x = w / 2 + c.x * sc, y = h / 2 + c.z * sc, r = DA_S * 0.36 * sc;
      const grd = g.createRadialGradient(x - r * 0.15, y - r * 0.2, r * 0.1, x, y, r * 1.25);
      grd.addColorStop(0, '#6e4a22'); grd.addColorStop(0.65, '#8e6634'); grd.addColorStop(0.82, '#dcc090'); grd.addColorStop(1, 'rgba(185,143,85,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r * 1.25, 0, TAU); g.fill();
    }
  }), { roughness: 0.95 });
  const y = TOP + 0.031, shown = [];
  // On display: a game in the middle, nuts and sticks each with a row of two waiting for a third.
  const nuts = [7, 8, 14, 19, 21, 26], sticks = [9, 15, 16, 22, 2, 25];
  for (const i of nuts) { const p = daPiece(0), c = daCell(i); p.position.set(c.x, y, c.z); group.add(p); shown.push(p); }
  for (const i of sticks) { const p = daPiece(1), c = daCell(i); p.position.set(c.x, y, c.z); group.add(p); shown.push(p); }
  group.userData.display = shown;
  return y;
}
