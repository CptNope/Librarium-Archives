// Peg Solitaire at the table: pick a peg, then the hole it jumps to; the peg jumped over is lifted off and laid in
// the groove round the rim.
const PEGS_P = {
  camW: 0.52, camD: 0.5, camElev: 70, ringScale: 0.55,
  intro() { return GAMES.pegs.prompt0(); },
  prompt: () => GAMES.pegs.prompt0(),
  choosePrompt: () => GAMES.pegs.prompt0(),
  setup(ex) {
    const G = GAMES.pegs, french = G.variant === 'french';
    ex.group.userData.display.forEach(m => { m.visible = false; });
    ex.group.userData.pgPlugs.forEach(p => { p.visible = !french; });
    if (!ex.pieces) ex.pieces = Array.from({ length: 37 }, () => { const m = pgPeg(); ex.group.add(m); return m; });
    this.ex = ex; this.cell = Array(49).fill(null); this.off = 0;
    let k = 0;
    for (let i = 0; i < 49; i++) if (G.b[i] === 1) { const m = ex.pieces[k++]; m.visible = true; m.rotation.set(0, 0, 0); m.position.copy(this.pos(i)); this.cell[i] = m; }
    for (; k < ex.pieces.length; k++) { const m = ex.pieces[k]; const taken = this.off < 49 - G.b.filter(v => v === -1).length - 1 - G.left; m.visible = taken; if (taken) { m.position.copy(this.groove(this.off)); m.rotation.set(0, -this.off++ * (TAU / 40), Math.PI / 2); } }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); ex.group.userData.pgPlugs.forEach(p => { p.visible = true; }); (ex.pieces || []).forEach(m => { m.visible = false; }); },
  pos: i => pgHole(i).setY(PG_Y - 0.006),
  groove(k) { const p = pgGroove(k); return p; },
  meshesFor(m) { return m.kind === 'jump' ? [this.cell[m.from]] : []; },
  ringFor(m) { return m.kind === 'jump' ? pgHole(m.to) : null; },
  fromFor(m) { return m.kind === 'jump' ? pgHole(m.from) : null; },
  async play(m) {
    const G = GAMES.pegs, tok = play.token;
    if (m.kind !== 'jump') return G.apply(m);
    const peg = this.cell[m.from], gone = this.cell[m.over];
    this.cell[m.from] = null; this.cell[m.over] = null; this.cell[m.to] = peg;
    const res = G.apply(m);
    await hop(peg, this.pos(m.to), 0.28, 0.06);
    if (tok !== play.token) return res;
    await hop(gone, this.groove(this.off++), 0.35, 0.08);
    gone.rotation.set(0, -(this.off - 1) * (TAU / 40), Math.PI / 2);
    return res;
  },
  score: () => { const G = GAMES.pegs; return [['Pegs left', G.left], ['Jumps', G.moves], G.variant === 'french' ? 'French board' : 'English board']; },
};
