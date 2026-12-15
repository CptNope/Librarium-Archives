/* --- Tien Gow (Wing VI): Chinese dominoes on a lacquered table, as Ma Diao's. The tiles are long and narrow, of
 * ebony, with white pips and red ones: every half of one or four is red, and Heaven (6-6) has half its pips red.
 * A tile lies with its length toward its player. Tile t is numbered as the rules number it (tiengow.js). */
const TG_L = 0.074, TG_W = 0.024, TG_H = 0.0108;
let tgGeo = null, tgSide = null, tgBackMat = null;
const TG_FACES = [];
function tgFaceMat(t) {
  if (TG_FACES[t]) return TG_FACES[t];
  const [a, b] = window.LibrariumRules.tiengow.PIPS[t];
  // Pip places in a half (x across, y along), for one to six.
  const P = { 1: [[0.5, 0.5]], 2: [[0.5, 0.22], [0.5, 0.78]], 3: [[0.2, 0.2], [0.5, 0.5], [0.8, 0.8]], 4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]], 5: [[0.25, 0.22], [0.75, 0.22], [0.5, 0.5], [0.25, 0.78], [0.75, 0.78]], 6: [[0.28, 0.18], [0.72, 0.18], [0.28, 0.5], [0.72, 0.5], [0.28, 0.82], [0.72, 0.82]] };
  const map = tex(128, 384, g => {
    g.fillStyle = '#16100c'; g.fillRect(0, 0, 128, 384);
    speckle(g, 128, 384, 400, ['#221810', '#0e0906', '#2a1d14'], 1.2);
    [[a, 0], [b, 192]].forEach(([n, oy]) => {
      P[n].forEach(([px, py], i) => {
        const red = n === 1 || n === 4 || (t < 2 && i % 2 === 0); // Heaven: half of each six red
        g.fillStyle = red ? '#d23a2a' : '#f1ece0';
        g.beginPath(); g.arc(16 + px * 96, oy + 22 + py * 148, n === 1 ? 17 : 11, 0, TAU); g.fill();
      });
    });
  });
  return (TG_FACES[t] = new THREE.MeshStandardMaterial({ map, roughness: 0.35 }));
}
// A tile, lying face up, its length along z. t < 0 is a tile not shown (online, another's): all back.
function tgTile(t) {
  if (!tgGeo) {
    tgGeo = new THREE.BoxGeometry(TG_W, TG_H, TG_L);
    tgSide = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.4 });
    tgBackMat = new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 0.45, map: tex(64, 192, g => { g.fillStyle = '#120c08'; g.fillRect(0, 0, 64, 192); speckle(g, 64, 192, 200, ['#1c140e', '#0a0604'], 1.1); [[0.3, '#f1ece0'], [0.5, '#d23a2a'], [0.7, '#f1ece0']].forEach(([f, c], i) => { g.fillStyle = c; g.beginPath(); g.arc(18 + i * 14, 192 * f, 5, 0, TAU); g.fill(); }); }) });
  }
  const face = t >= 0 ? tgFaceMat(t) : tgBackMat;
  const m = new THREE.Mesh(tgGeo, [tgSide, tgSide, face, tgBackMat, tgSide, tgSide]);
  m.userData.t = t; m.userData.mats = [tgSide];
  return m;
}
function buildTiengow(group) {
  const W = 1.08, top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, W * 0.92), new THREE.MeshStandardMaterial({ color: 0x1c0604, roughness: 0.3, metalness: 0.05 }));
  top.position.y = TOP + 0.015; group.add(top);
  const inlay = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, 0.002, W * 0.92 - 0.08), new THREE.MeshStandardMaterial({ color: 0x1e0907, roughness: 0.45 }));
  inlay.position.y = TOP + 0.0305; group.add(inlay);
  const y = TOP + 0.032, shown = [];
  // On display: a trick of pairs on the table (the pair of Heavens leading, a pair of nines face down), a
  // wall of tiles turned down, and the Supreme pair face up beside it.
  const put = (t, x, z, yaw = 0, down = false) => { const m = tgTile(t); m.position.set(x, y + TG_H / 2, z); m.rotation.set(0, yaw, down ? Math.PI : 0); group.add(m); shown.push(m); };
  put(0, -0.012, 0.08); put(1, 0.012, 0.08);
  put(22, -0.012, -0.08, 0, true); put(23, 0.012, -0.08, 0, true);
  put(14, -0.1, 0, Math.PI / 2); put(15, -0.1, 0.022, Math.PI / 2);
  for (let k = 0; k < 8; k++) { put(-1, 0.1 + (k % 4) * 0.021, -0.02 + ((k / 4) | 0) * 0.002, 0, true); }
  put(28, 0.25, 0.1, 0.2); put(31, 0.272, 0.104, 0.2);
  const token = mdBankerToken(); token.position.set(-0.24, y + 0.004, 0.26); group.add(token); shown.push(token);
  group.userData.display = shown;
  return y;
}
