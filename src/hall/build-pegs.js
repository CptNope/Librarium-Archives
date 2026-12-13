/* --- Peg Solitaire (Wing IV): a round board of turned walnut, as the French court's were, its holes on the cross
 * of the English board (and the four more of the French, filled with a small inlay when the English board is set
 * out), boxwood pegs, and a groove round the rim where the pegs taken off are laid. */
const PG_S = 0.052, PG_Y = TOP + 0.05; // between holes; the board's face
const pgHole = i => V3(((i % 7) - 3) * PG_S, PG_Y, (((i / 7) | 0) - 3) * PG_S);
const pgOnBoard = (french, i) => { const r = (i / 7) | 0, c = i % 7; return (r >= 2 && r <= 4) || (c >= 2 && c <= 4) || (french && (r === 1 || r === 5) && (c === 1 || c === 5)); };
const pgPegGeo = (() => { const pts = [[0, 0], [0.008, 0], [0.008, 0.016], [0.011, 0.02], [0.009, 0.027], [0.005, 0.031], [0, 0.032]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(pts, 16); })();
const pgPegMat = new THREE.MeshStandardMaterial({ color: 0xe2c48c, roughness: 0.45 });
function pgPeg() { const m = new THREE.Mesh(pgPegGeo, pgPegMat); m.userData.mats = [pgPegMat]; return m; }
// A peg taken off, laid in the groove round the rim: the k-th, going round from the visitor's side.
function pgGroove(k) { const a = Math.PI / 2 + k * (TAU / 40); return V3(Math.cos(a) * 0.235, PG_Y - 0.004, Math.sin(a) * 0.235); }
function buildPegs(group) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.5 });
  const board = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.268, 0.05, 64), wood); board.position.y = TOP + 0.025; group.add(board);
  // The face: the grain, the holes (dark wells), and the groove near the rim.
  topPlane(group, 0.52, 0.52, PG_Y + 0.0004, tex(512, 512, (g, w) => {
    g.clearRect(0, 0, w, w);
    g.save(); g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, TAU); g.clip();
    woodGrain(g, w, w, '#7a4c2c', '#5a361c');
    g.strokeStyle = 'rgba(30,16,6,.75)'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, w / 2, 0.235 / 0.52 * w, 0, TAU); g.stroke();
    for (let i = 0; i < 49; i++) {
      if (!pgOnBoard(true, i)) continue;
      const x = w / 2 + ((i % 7) - 3) * PG_S / 0.52 * w, y = w / 2 + (((i / 7) | 0) - 3) * PG_S / 0.52 * w;
      const grd = g.createRadialGradient(x, y, 1, x, y, 13); grd.addColorStop(0, '#120804'); grd.addColorStop(1, '#3a2210');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill();
    }
    g.restore();
  }), { roughness: 0.5, transparent: true });
  // The four French holes, stopped with a dark inlay while the English board is set out (shown at rest and at that board).
  const inlay = new THREE.MeshStandardMaterial({ color: 0x3a2010, roughness: 0.9 }), plugs = [];
  for (const i of [8, 12, 36, 40]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.003, 16), inlay); p.position.copy(pgHole(i)).setY(PG_Y + 0.0012); group.add(p); plugs.push(p); }
  group.userData.pgPlugs = plugs;
  // At rest: the English board set out, the centre empty.
  const shown = [];
  for (let i = 0; i < 49; i++) if (pgOnBoard(false, i) && i !== 24) { const m = pgPeg(); m.position.copy(pgHole(i)).setY(PG_Y - 0.006); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return PG_Y;
}
