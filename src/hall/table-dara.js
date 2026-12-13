// Dara at the table: your nuts wait in a row before you, the Scribe's sticks across the tray; pieces taken are laid
// at the side. A move that makes three is followed by picking the piece to take (followUp, as at Morris).
const DARA_P = {
  camW: 0.78, camD: 0.7, camElev: 62, ringScale: 0.72,
  intro() { const G = GAMES.dara; return `You have the twelve doum nuts and the Scribe the twelve sticks. Place your pieces first, one at a time${G.noDrop ? ', never three in a row' : ''}; then move them to make rows of exactly three. ` + this.prompt(); },
  prompt() {
    const G = GAMES.dara;
    if (G.hand[0] > 0) return `Place a nut in an empty hollow. ${G.hand[0]} left to place.`;
    return 'Pick a nut, then a hollow next to it along a row or column. Make three in a row to take a stick.';
  },
  setup(ex) {
    const G = GAMES.dara;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 12 }, () => { const m = daPiece(pl); ex.group.add(m); return m; }));
    this.hand = [ex.pieces[0].slice(), ex.pieces[1].slice()];
    this.at = Array(30).fill(null); this.lost = [0, 0];
    for (const pl of [0, 1]) {
      ex.pieces[pl].forEach(m => { m.visible = true; });
      const placed = 12 - G.hand[pl], mine = this.hand[pl].splice(0, placed);
      for (let i = 0; i < 30; i++) if (G.b[i] === pl + 1) { const m = mine.shift(); this.at[i] = m; m.position.copy(this.pt(i)); }
      mine.forEach(m => m.position.copy(this.lostSpot(pl, this.lost[pl]++)));
      this.hand[pl].forEach((m, k) => m.position.copy(this.handSpot(pl, k + placed)));
    }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) ex.pieces.flat().forEach(m => { m.visible = false; }); },
  pt(i) { const c = daCell(i); return V3(c.x, GAMES.dara.surface, c.z); },
  handSpot: (pl, k) => V3(-0.3 + (k % 12) * 0.055, TOP, pl === 0 ? 0.34 : -0.34),
  lostSpot: (owner, k) => V3(owner === 0 ? -0.4 : 0.4, TOP, -0.2 + k * 0.05),
  meshesFor(m) { return m.type === 'place' ? [] : [this.at[m.type === 'move' ? m.from : m.at]]; },
  ringFor(m) { return this.pt(m.type === 'remove' ? m.at : m.to); },
  fromFor(m) { return m.type === 'move' ? this.pt(m.from) : null; },
  ringTone: m => (m.type === 'remove' ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.dara; let mesh, res;
    if (m.type === 'place') { mesh = this.hand[m.pl].shift(); res = G.apply(m); this.at[m.to] = mesh; await hop(mesh, this.pt(m.to), 0.36, 0.1); }
    else if (m.type === 'move') { mesh = this.at[m.from]; this.at[m.from] = null; this.at[m.to] = mesh; res = G.apply(m); await hop(mesh, this.pt(m.to), 0.28, 0.03); }
    else { mesh = this.at[m.at]; this.at[m.at] = null; res = G.apply(m); const owner = 1 - m.pl; await hop(mesh, this.lostSpot(owner, this.lost[owner]++), 0.42, 0.12); }
    return res;
  },
  score() { const G = GAMES.dara; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces left']; },
};
