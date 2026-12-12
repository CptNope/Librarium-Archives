// Surakarta at the table: a step is a short hop; a capture runs the circuit, along its lines and round its loops,
// to the piece it takes, which goes to the side of the board.
const SURAKARTA_P = {
  camW: 0.98, ringScale: 0.7,
  intro() { return 'Your pale shells are on the near two rows. Step one point any way, or capture by running a circuit round at least one of the corner loops.'; },
  prompt: () => 'Pick a piece, then a ring: a step, or a capture round a loop.',
  setup(ex) {
    const G = GAMES.surakarta;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 12 }, () => { const m = skPiece(pl); ex.group.add(m); return m; }));
    this.cell = Array(36).fill(null); this.lost = [0, 0];
    const k = [0, 0];
    for (let i = 0; i < 36; i++) { const v = G.b[i]; if (!v) continue; const m = ex.pieces[v - 1][k[v - 1]++]; m.visible = true; m.position.copy(this.pos(i)); this.cell[i] = m; }
    for (const pl of [0, 1]) ex.pieces[pl].slice(k[pl]).forEach(m => { m.visible = true; m.position.copy(this.lostSpot(pl, this.lost[pl]++)); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(m => { m.visible = false; }); },
  pos(i) { return skPt(i).setY(SK_Y + 0.012); },
  // Taken pieces stand in a row beside the board: yours on the left, the Scribe's on the right.
  lostSpot(owner, k) { return V3(owner ? 0.47 : -0.47, TOP + 0.012, -0.24 + k * 0.045); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.caps ? 'ember' : 'gold'),
  // The way a capture goes: point by point along the lines, and round each loop it passes.
  way(m) {
    const out = []; let prev = m.from;
    for (let k = 0; k < m.route.length; k++) {
      const q = m.route[k];
      if (q < 0) { const next = m.route[k + 1]; out.push(...skLoop(prev, next).map(v => v.setY(SK_Y + 0.016))); continue; }
      out.push(this.pos(q).setY(SK_Y + 0.016)); prev = q;
    }
    return out;
  },
  async play(m) {
    const G = GAMES.surakarta, tok = play.token, mesh = this.cell[m.from];
    const victim = m.caps ? this.cell[m.to] : null, way = m.caps ? this.way(m) : null;
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    if (!way) { await hop(mesh, this.pos(m.to), 0.25, 0.04); return res; }
    // Slide along the circuit at an even speed, lifted a little, then set down on the taken piece's point.
    const pts = [mesh.position.clone(), ...way], lens = [0];
    for (let k = 1; k < pts.length; k++) lens.push(lens[k - 1] + pts[k].distanceTo(pts[k - 1]));
    const total = lens[lens.length - 1];
    await tween(Math.min(2.2, 0.35 + total * 1.3), t => {
      const d = t * total; let k = 1; while (k < lens.length - 1 && lens[k] < d) k++;
      const f = (d - lens[k - 1]) / Math.max(1e-6, lens[k] - lens[k - 1]);
      mesh.position.lerpVectors(pts[k - 1], pts[k], Math.min(1, Math.max(0, f)));
    }, k => k);
    if (tok !== play.token) return res;
    const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.1);
    await hop(mesh, this.pos(m.to), 0.12, 0.01);
    return res;
  },
  score: () => { const G = GAMES.surakarta; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces left']; },
};
