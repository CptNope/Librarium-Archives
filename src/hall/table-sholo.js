// Sixteen Soldiers at the table: your shells on the near half and your triangle, the Scribe's seeds opposite. A chain
// of jumps is played hop by hop, each soldier taken set down beside the board on its owner's side.
const SHOLO_P = {
  camW: 0.4, camD: 0.64, camElev: 66, ringScale: 0.68,
  intro() { return 'Your sixteen pale shells face the Scribe\'s sixteen dark seeds across the empty middle row. Move one a step along a line, or jump an enemy soldier to take it, and jump again if you can. Take them all to win. ' + this.prompt(); },
  prompt: () => 'Pick a shell, then a ring. An ember ring takes; a further one takes more in one turn.',
  setup(ex) {
    const G = GAMES.sholo;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) { ex.pieces = [0, 1].map(pl => Array.from({ length: 16 }, () => { const m = slPiece(pl); ex.group.add(m); return m; })); }
    this.cell = Array(37).fill(null); this.lost = [0, 0];
    const free = [ex.pieces[0].slice(), ex.pieces[1].slice()];
    free.flat().forEach(m => { m.visible = true; });
    for (let i = 0; i < 37; i++) if (G.b[i]) { const m = free[G.b[i] - 1].shift(); m.position.copy(this.pos(i)); this.cell[i] = m; }
    for (const pl of [0, 1]) free[pl].forEach(m => m.position.copy(this.lostSpot(pl, this.lost[pl]++)));
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) ex.pieces.flat().forEach(m => { m.visible = false; }); },
  pos(i) { const c = slPoint(i); return V3(c.x, GAMES.sholo.surface, c.z); },
  lostSpot: (owner, k) => V3((owner === 0 ? -1 : 1) * (0.24 + ((k / 8) | 0) * 0.04), TOP, -0.2 + (k % 8) * 0.055),
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.sholo, tok = play.token, mesh = this.cell[m.from], owner = 1 - m.pl;
    const victims = (m.caps || []).map(c => { const v = this.cell[c]; this.cell[c] = null; return v; });
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    if (!m.path) { await hop(mesh, this.pos(m.to), 0.26, 0.03); return res; }
    for (let k = 0; k < m.path.length; k++) {
      await hop(mesh, this.pos(m.path[k]), 0.3, 0.08);
      if (tok !== play.token) return res;
      if (victims[k]) hop(victims[k], this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12);
    }
    return res;
  },
  score: () => { const G = GAMES.sholo; return [['You', G.count(0)], ['Scribe', G.count(1)], 'soldiers left']; },
};
