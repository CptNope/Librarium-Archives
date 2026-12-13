/* --- Liubo (Wing II): a lacquered board after the Mawangdui set, black with red T, L and V marks, a circle
 * between each corner of the central square and the V beyond it, and the square itself the "water", where two
 * ivory fish swim. Six ivory pieces a side (pale and black), six split-bamboo throwing sticks, and bamboo
 * counting rods for the fish caught. The sixteen stations of the hall's route sit on the marks. */
const LB_W = 0.62, LB_Y = TOP + 0.0605;
// Station k's place on the board, in texture pixels from the centre (512 across), y toward the visitor: the ring
// runs T, L, V, circle round from the visitor's side, clockwise seen from above (south, west, north, east).
const LB_PX = (() => {
  const out = [];
  for (let side = 0; side < 4; side++) {
    // side 0 is the visitor's (south, +y); each next side is a quarter turn clockwise seen from above
    const rot = ([x, y]) => { let [a, b] = [x, y]; for (let k = 0; k < side; k++) [a, b] = [-b, a]; return [a, b]; };
    for (const p of [[0, 124], [0, 196], [-174, 174], [-128, 128]]) out.push(rot(p));
  }
  return out;
})();
const lbSpot = k => V3(LB_PX[k][0] / 512 * LB_W, LB_Y, LB_PX[k][1] / 512 * LB_W);
const LB_MATS = () => [new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: 0x141010, roughness: 0.35 })];
const lbPieceGeo = new THREE.BoxGeometry(0.034, 0.024, 0.026);
function lbPiece(pl, mats) { const m = new THREE.Mesh(lbPieceGeo, mats[pl]); m.userData.mats = [mats[pl]]; return m; }
// A small ivory fish, facing +x.
function lbFish() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.35 }), f = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), mat); body.scale.set(1.7, 0.6, 0.8); f.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.018, 3), mat); tail.rotation.z = Math.PI / 2; tail.position.x = -0.029; tail.scale.set(1, 1, 0.35); f.add(tail);
  return f;
}
const lbRodGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.11, 6);
const lbRodMat = new THREE.MeshStandardMaterial({ color: 0xb08a4a, roughness: 0.6 });
function buildLiubo(group) {
  const board = new THREE.Mesh(new THREE.BoxGeometry(LB_W, 0.06, LB_W), new THREE.MeshStandardMaterial({ color: 0x1c100c, roughness: 0.35 }));
  board.position.y = TOP + 0.03; group.add(board);
  topPlane(group, LB_W, LB_W, LB_Y, tex(512, 512, (g, w) => {
    g.fillStyle = '#1c100c'; g.fillRect(0, 0, w, w);
    const c = w / 2, m = 40, inner = 150;
    g.fillStyle = '#1f2a30'; g.fillRect(inner, inner, w - 2 * inner, w - 2 * inner); // the water
    g.strokeStyle = '#b8402a'; g.lineWidth = 7; g.lineCap = 'square';
    g.strokeRect(m, m, w - 2 * m, w - 2 * m);
    g.strokeRect(inner, inner, w - 2 * inner, w - 2 * inner);
    // T marks on the central square, L marks on the edges, V marks at the corners.
    for (let k = 0; k < 4; k++) {
      g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2);
      g.beginPath(); g.moveTo(0, -(c - inner)); g.lineTo(0, -(c - inner) - 34); g.moveTo(-24, -(c - inner) - 34); g.lineTo(24, -(c - inner) - 34); g.stroke();
      g.beginPath(); g.moveTo(-26, -(c - m)); g.lineTo(-26, -(c - m) + 34); g.lineTo(8, -(c - m) + 34); g.stroke();
      g.beginPath(); g.moveTo(-(c - m) + 30, -(c - m) + 74); g.lineTo(-(c - m) + 30, -(c - m) + 30); g.lineTo(-(c - m) + 74, -(c - m) + 30); g.stroke();
      g.restore();
    }
    // The circles, each between a corner of the central square and the V beyond it.
    g.lineWidth = 5;
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(c + x * 128, c + y * 128, 11, 0, TAU); g.stroke(); }
  }), { roughness: 0.3 });
  const mats = LB_MATS(), shown = [];
  // At rest: a few pieces out on the ring, one stood on end as an owl, the two fish in the water.
  for (const [pl, k] of [[0, 1], [0, 6], [1, 9], [1, 14], [1, 3]]) { const m = lbPiece(pl, mats); m.position.copy(lbSpot(k)).setY(LB_Y + 0.012); group.add(m); shown.push(m); }
  const owl = lbPiece(0, mats); owl.rotation.z = Math.PI / 2; owl.position.copy(lbSpot(12)).setY(LB_Y + 0.017); group.add(owl); shown.push(owl);
  for (const [x, z, r] of [[-0.03, 0.02, 0.4], [0.035, -0.025, 2.6]]) { const f = lbFish(); f.position.set(x, LB_Y + 0.006, z); f.rotation.y = r; group.add(f); shown.push(f); }
  // Six throwing sticks laid side by side, flat face down.
  const stick = new THREE.CylinderGeometry(0.008, 0.008, 0.16, 10, 1, false, 0, Math.PI);
  const sm = new THREE.MeshStandardMaterial({ color: 0x8a6030, roughness: 0.6, side: THREE.DoubleSide });
  for (let k = 0; k < 6; k++) { const st = new THREE.Mesh(stick, sm); st.rotation.set(-Math.PI / 2, 0, 0); st.position.set(LB_W / 2 + 0.06 + k * 0.022, TOP, 0); group.add(st); shown.push(st); }
  group.userData.display = shown;
  return LB_Y;
}
