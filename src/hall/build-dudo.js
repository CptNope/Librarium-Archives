/* --- Liar's Dice (Wing VI): Dudo at a tavern table of dark wood. Each player has five bone dice and a leather cup;
 * on display, three cups turned down over their dice, one lifted to show its five, and a slate in the middle with
 * the last bid chalked on it. The dice share their six materials (one per face), made once. */
const DD_SIZE = 0.026;
let ddMats = null;
function ddDieMats() { if (!ddMats) ddMats = [1, 6, 2, 5, 3, 4].map(n => new THREE.MeshStandardMaterial({ map: pipFace(n, '#efe6d2', n === 1 ? '#8a1f1a' : '#1b1712'), roughness: 0.6 })); return ddMats; }
let ddGeo = null;
function ddDie() { if (!ddGeo) ddGeo = new THREE.BoxGeometry(DD_SIZE, DD_SIZE, DD_SIZE); return new THREE.Mesh(ddGeo, ddDieMats()); }
// Turn a die so face f (1 to 6) is up, with a little yaw of its own (cubeDie's faces: +x 1, -x 6, +y 2, -y 5, +z 3, -z 4).
function ddShow(m, f, yaw = 0) {
  const r = { 1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] }[f];
  m.rotation.set(0, 0, 0); m.rotateY(yaw); m.rotateX(r[0]); m.rotateZ(r[2]);
}
// A leather dice cup, turned mouth down: a lathe from the mouth (at y 0) up to the closed base, with a rim.
let ddCupParts = null;
function ddCup() {
  if (!ddCupParts) {
    const pts = [[0.05, 0], [0.051, 0.004], [0.047, 0.008], [0.043, 0.07], [0.045, 0.074], [0.04, 0.078], [0, 0.078]].map(([x, y]) => new THREE.Vector2(x, y));
    ddCupParts = {
      geo: new THREE.LatheGeometry(pts, 36),
      mat: new THREE.MeshStandardMaterial({ color: 0x5a2e18, roughness: 0.7, side: THREE.DoubleSide, map: tex(128, 128, (g, w, h) => { g.fillStyle = '#6a3a20'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#3a1a0c', '#7a4a2a', '#2a120a'], 1.4); g.fillStyle = 'rgba(30,12,4,.5)'; for (const y of [10, 116]) g.fillRect(0, y, w, 4); }) }),
    };
  }
  return new THREE.Mesh(ddCupParts.geo, ddCupParts.mat);
}
// Where die i of k sits in a little cluster (three and two), as (across, out) from the cluster's middle.
const DD_CLUSTER = [[-1.1, -0.6], [0, -0.6], [1.1, -0.6], [-0.55, 0.5], [0.55, 0.5]];
// The slate with the bid on it: a canvas redrawn for each bid. q 0 is a clean slate.
function ddSlateDraw(g, w, h, q, f, by) {
  g.fillStyle = '#2b3030'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 700, ['#3a4040', '#202424', '#4a5050'], 1.4);
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  if (!q) return;
  g.fillStyle = 'rgba(240,236,224,.92)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 64px Georgia, serif'; g.fillText(`${q} ×`, w * 0.38, h * 0.44);
  // the face, drawn as a little die in chalk
  const s = 54, x0 = w * 0.62, y0 = h * 0.44 - s / 2;
  g.strokeStyle = 'rgba(240,236,224,.92)'; g.lineWidth = 4; g.strokeRect(x0, y0, s, s);
  const P = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]] }[f];
  for (const [a, b] of P) { g.beginPath(); g.arc(x0 + a * s, y0 + b * s, 5.5, 0, TAU); g.fill(); }
  if (by) { g.font = "400 30px Georgia, serif"; g.fillText(by, w / 2, h * 0.83); }
}
function ddSlate() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180;
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.146), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2;
  m.userData.write = (q, f, by) => { ddSlateDraw(c.getContext('2d'), c.width, c.height, q, f, by); t.needsUpdate = true; };
  m.userData.write(0);
  return m;
}
function buildDudo(group) {
  // A heavy table of dark wood, without a cloth: dice are thrown on bare boards.
  const W = 1.16, D = 0.86;
  const table = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x3a2214, roughness: 0.55 }));
  table.position.y = TOP + 0.015; group.add(table);
  topPlane(group, W - 0.04, D - 0.04, TOP + 0.0305, tex(512, 384, (g, w, h) => {
    woodGrain(g, w, h, '#4a2c18', 'rgba(20,10,4,.35)');
    g.strokeStyle = 'rgba(10,5,2,.45)'; g.lineWidth = 2; for (let x = 0; x < w; x += 102) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }), { roughness: 0.7 });
  const y = TOP + 0.031, shown = [];
  const seats = [[0, 0.27, 0], [-0.36, 0, Math.PI / 2], [0, -0.27, Math.PI], [0.36, 0, -Math.PI / 2]];
  const faces = [[1, 4, 4, 6, 2], [], [], []];
  seats.forEach(([x, z, yaw], s) => {
    const cup = ddCup();
    if (s === 0) { // lifted and set down beside its dice, which are shown
      cup.position.set(x + 0.13, y, z + 0.02); group.add(cup); shown.push(cup);
      faces[0].forEach((f, i) => { const d = ddDie(), [a, b] = DD_CLUSTER[i]; d.position.set(x + a * 0.03, y + DD_SIZE / 2, z + b * 0.03); ddShow(d, f, (i - 2) * 0.12); group.add(d); shown.push(d); });
    } else { cup.position.set(x, y, z); cup.rotation.y = yaw; group.add(cup); shown.push(cup); }
  });
  const slate = ddSlate(); slate.position.set(0, y + 0.001, 0); slate.userData.write(4, 6, 'bid by North'); group.add(slate); shown.push(slate);
  group.userData.display = shown;
  return y;
}
