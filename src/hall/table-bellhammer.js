// Bell and Hammer: the cards along the far side, each with a counter of its owner's colour on it once sold; the
// pot in the bowl; each player's counters in front of their seat; the eight dice in the middle.
const BELLHAMMER_P = {
  camW: 1.05,
  uiDice: true, // its throw is a move, not the hall's Throw button: shown in the bar all the same
  intro() { const G = GAMES.bellhammer; return G.stage === 'auction' ? `Everyone has put 4 counters into the pot. The five cards are auctioned one by one, ${G.CARD_NAME[G.order[0]]} first. ` + this.prompt() : this.prompt(); },
  prompt() { return GAMES.bellhammer.prompt0(); },
  choosePrompt() { return GAMES.bellhammer.prompt0(); },
  setup(ex) {
    const G = GAMES.bellhammer;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.dice || this.dice[0].parent !== ex.group) { this.dice = BH_MARKS.map(mk => { const d = bhDie(mk); ex.group.add(d); return d; }); }
    this.dice.forEach((d, k) => { d.visible = true; this.restDie(d, k, G.last ? G.last.faces[k] : 0); });
    renderDice(G, G.last && G.last.faces ? { faces: G.last.faces } : null, false);
    this.chips = chipsAgain(ex.group, this.chips, 480);
    this.owners = chipsAgain(ex.group, this.owners, 10);
    this.lay();
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.dice || []).forEach(d => { d.visible = false; });
    for (const k of ['chips', 'owners']) { if (this[k]) ex.group.remove(this[k]); this[k] = null; }
  },
  y: () => GAMES.bellhammer.surface,
  // Where die k comes to rest: two rows in the middle of the table; up shows its mark, otherwise a blank face.
  dieSpot(k) { return V3(-0.1 + (k % 4) * 0.055, this.y() + BH_DIE / 2, 0.08 + ((k / 4) | 0) * 0.06); },
  restDie(d, k, up) { d.position.copy(this.dieSpot(k)); d.rotation.set(up ? 0 : Math.PI / 2, k * 0.7, 0, 'YXZ'); }, // tipped first, then turned: flat either way
  // Each purse in front of its seat, clockwise from yours (on your left first); the far side is kept for the cards,
  // so a seat across the table keeps its purse in a far corner.
  PURSES: { 2: [[0, 0.33], [0.44, -0.33]], 3: [[0, 0.33], [-0.45, 0], [0.45, 0]], 4: [[0, 0.33], [-0.45, 0], [-0.44, -0.33], [0.45, 0]],
    5: [[0, 0.33], [-0.45, 0.12], [-0.44, -0.33], [0.44, -0.33], [0.45, 0.12]], 6: [[0, 0.33], [-0.45, 0.2], [-0.45, -0.08], [0.44, -0.33], [0.45, -0.08], [0.45, 0.2]] },
  purseSpot(seat) { const G = GAMES.bellhammer, rel = (seat - ME() + G.n) % G.n, [x, z] = this.PURSES[G.n][rel]; return V3(x, 0, z); },
  lay() {
    const G = GAMES.bellhammer, y = this.y(), stacks = [];
    // Each purse in stacks of ten; the pot in the bowl, a little higher.
    for (const s of G.seatList()) { const p = this.purseSpot(s); stacks.push(...chipStacks(p.x - 0.045, p.z - 0.015, G.purse[s], BH_CHIP[s], 0.03)); }
    this.chips.userData.lay(stacks, y);
    if (!this.potChips || this.potChips.parent !== this.ex.group) this.potChips = chipSet(this.ex.group, 260);
    const bowl = this.ex.group.userData.bowl, pot = [];
    for (let n = G.pot, k = 0; n > 0; k++) { const a = k * 2.4, r = k ? 0.028 + (k % 2) * 0.016 : 0; pot.push({ x: bowl.position.x + Math.cos(a) * r, z: bowl.position.z + Math.sin(a) * r, n: Math.min(10, n), col: 4 }); n -= 10; }
    this.potChips.userData.lay(pot, y + 0.008);
    // A counter of the owner's colour on each card sold.
    this.owners.userData.lay(G.CARDS.filter(c => G.owner[c] >= 0).map(c => { const at = bhCardSpot(c); return { x: at.x + BH_CARD_W / 2 - 0.018, z: at.z + BH_CARD_H / 2 - 0.018, n: 1, col: BH_CHIP[G.owner[c]] }; }), y + 0.002);
  },
  async gavel() {
    const g = this.ex.group.userData.gavel; if (!g) return;
    await tween(0.12, t => { g.rotation.z = -0.5 * t; }); sfx.card && sfx.card(); await tween(0.12, t => { g.rotation.z = -0.5 * (1 - t); });
  },
  // A throw is shown in the bar beside the message (23-learning-the-game.js); the eight dice on the table turn in
  // place to show it too: a marked die mark up, a blank one on a blank side.
  async throwDice(faces) {
    const G = GAMES.bellhammer;
    if (!(await shakeDice(G, () => ({ faces: BH_MARKS.map(() => (Math.random() < 1 / 6 ? 1 : 0)) })))) return;
    renderDice(G, { faces }, false);
    this.dice.forEach((d, k) => this.restDie(d, k, faces[k]));
  },
  meshesFor: () => [],
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.bellhammer, tok = play.token;
    if (m.kind === 'throw' && m.faces) await this.throwDice(m.faces);
    if (tok !== play.token) return { note: '' };
    const res = G.apply(m);
    for (const e of res.events || []) if (e.type === 'sold') { await this.gavel(); if (tok !== play.token) return res; }
    this.lay();
    return res;
  },
  score() { const G = GAMES.bellhammer; return [['You', G.purse[0]], ['Scribe', G.purse[1]], `counters · pot ${G.pot}${G.innOpen ? ' · the Inn is open' : ''}`]; },
  scores() { const G = GAMES.bellhammer; return multiScores(s => G.purse[s], `counters · pot ${G.pot}${G.innOpen ? ' · the Inn is open' : ''}`); },
};
