// Adugo at the table: the dogs start on the half of the square nearest you, the jaguar in its middle, the den at the
// far side. A jump chain is played hop by hop, each dog taken laid beside the board as the jaguar passes over it.
const ADUGO_P = {
  camW: 0.52, camD: 0.66, camElev: 64, ringScale: 0.8,
  intro() { const G = GAMES.adugo; return G.puma ? (G.jagPl ? 'You lead the twelve pale dogs; the puma moves first. Hem it in so it cannot move. It wins if it takes five.' : 'You play the puma and move first. Take five dogs by jumping them; don\'t let them hem you in.') : G.jagPl === 1 ? 'You lead the fourteen pale dogs; the jaguar moves first. Hem it in so it cannot move. It wins if it takes five.' : 'You play the jaguar and move first. Take five dogs by jumping them; don\'t let them hem you in.'; },
  prompt() { const G = GAMES.adugo; return G.jagPl === 0 ? `Pick the ${G.cat}, then a ring. Jump a dog to take it; a ring further on takes more in one go.` : 'Pick a dog, then a ring.'; },
  setup(ex) {
    const G = GAMES.adugo;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) { ex.pieces = { jag: adPiece(true), dogs: Array.from({ length: 14 }, () => adPiece(false)) }; ex.group.add(ex.pieces.jag); ex.pieces.dogs.forEach(d => ex.group.add(d)); }
    this.cell = Array(31).fill(null); this.lost = 0;
    const dogs = ex.pieces.dogs.slice();
    ex.pieces.jag.visible = true; dogs.forEach(d => { d.visible = true; });
    for (let i = 0; i < 31; i++) {
      if (G.b[i] === 2) { ex.pieces.jag.position.copy(this.pos(i)); this.cell[i] = ex.pieces.jag; }
      else if (G.b[i] === 1) { const d = dogs.shift(); d.position.copy(this.pos(i)); this.cell[i] = d; }
    }
    dogs.forEach((d, k) => { if (k < G.taken) d.position.copy(this.lostSpot(this.lost++)); else d.visible = false; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) [ex.pieces.jag, ...ex.pieces.dogs].forEach(m => { m.visible = false; }); },
  pos(i) { const c = adPoint(i); return V3(c.x, GAMES.adugo.surface, c.z); },
  lostSpot: k => V3(0.3, TOP, -0.2 + (k % 7) * 0.06 + ((k / 7) | 0) * 0.03),
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.adugo, tok = play.token, mesh = this.cell[m.from];
    const victims = (m.caps || []).map(c => { const v = this.cell[c]; this.cell[c] = null; return v; });
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    if (!m.path) { await hop(mesh, this.pos(m.to), 0.26, 0.03); return res; }
    for (let k = 0; k < m.path.length; k++) {
      await hop(mesh, this.pos(m.path[k]), 0.32, 0.09);
      if (tok !== play.token) return res;
      if (victims[k]) hop(victims[k], this.lostSpot(this.lost++), 0.4, 0.12);
    }
    return res;
  },
  score: () => { const G = GAMES.adugo; return [['Dogs taken', `${G.taken} of 5`], ['Dogs left', G.dogs()], G.jagPl === 0 ? `you are the ${G.cat}` : 'you lead the dogs']; },
};
