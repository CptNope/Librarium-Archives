// Ganjifa, for three round a cloth: you at the near side, East on your right and West on your left; play goes
// to the right. Online, the table turns so that the seat at this screen (ME()) sits at the near side. Your hand
// lies face up in two rows; the others' face down along their sides; each player's tricks are stacked beside them.
const gjAt = s => (s - ME() + 3) % 3;
const GANJIFA_P = {
  camW: 1.0, camD: 0.74,
  intro() { const G = GAMES.ganjifa; return `You sit South; East is on your right and West on your left, and play goes to the right. It is played by ${G.variant}: the mir of ${G.SUITS[G.leadSuit]} opens. ` + this.prompt(); },
  prompt() { return GAMES.ganjifa.prompt0(ME()); },
  choosePrompt() { return GAMES.ganjifa.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.ganjifa.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = gjCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  // Where a seat's cards lie, by its place at this screen (0 near, 1 right, 2 left).
  handSpot(at, i, n) {
    const y = this.y() + i * 0.0003;
    if (at === 0) { const rows = n > 16 ? 2 : 1, per = Math.ceil(n / rows), row = (i / per) | 0, k = i % per; return V3((k - (per - 1) / 2) * 0.05, y + row * 0.002, 0.4 - (rows - 1 - row) * 0.08); }
    const t = (i - (n - 1) / 2) * 0.017, x = at === 1 ? 0.55 : -0.55;
    return V3(x, y, at === 1 ? -t : t);
  },
  trickSpot(at, j) { const o = [[0, 0.1], [0.17, -0.04], [-0.17, -0.04]][at]; return V3(o[0] + j * 0.034, this.y() + 0.003 + j * 0.0004, o[1] - j * 0.012); },
  pileSpot(at, k) { const o = [[0.44, 0.2], [0.36, -0.36], [-0.36, -0.36]][at]; return V3(o[0], this.y() + k * 0.0005, o[1]); },
  down(m) { m.rotation.set(Math.PI, 0, 0); },
  up(m) { m.rotation.set(0, (Math.random() - 0.5) * 0.4, 0); },
  redeal() {
    const G = GAMES.ganjifa;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0, 0]; this.cardsIn = [0, 0, 0];
    for (let s = 0; s < 3; s++) this.layHand(s, true);
    // A resumed game: the cards played go to the piles of those who won tricks (in order: their exact tricks are not kept).
    const done = G.played.slice(0, G.played.length - G.trick.length), left = G.tricks.slice();
    let k = 0;
    for (let t = 0; k < done.length; t++) {
      let w = left.findIndex(n => n > 0); if (w < 0) w = 0; left[w]--;
      const size = t === 0 ? 6 : 3, to = this.pileSpot(gjAt(w), this.piles[w]++);
      done.slice(k, k + size).forEach((c, j) => { const m = this.card(c); this.down(m); m.position.set(to.x, to.y + j * 0.0004, to.z); });
      k += size;
    }
    G.trick.forEach((t, j) => { const m = this.card(t.card); this.up(m); m.position.copy(this.trickSpot(gjAt(t.seat), j)); });
  },
  layHand(seat, instant) {
    const G = GAMES.ganjifa, h = G.hands[seat], at = gjAt(seat), jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = this.handSpot(at, i, h.length);
      if (seat === ME() && c >= 0) m.rotation.set(0, 0, 0); else this.down(m);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return ['play', 'open', 'throw'].includes(m.kind) && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.ganjifa, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    let j = before;
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), at = this.trickSpot(gjAt(e.seat), j++);
        sfx.card();
        const turn = mc.rotation.x !== 0;
        if (turn) tween(0.3, k => { mc.rotation.x = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        this.up(mc);
        if (G.need !== 'throw' || e.seat !== m.seat) await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(m.kind === 'throw' ? 900 : 700); if (tok !== play.token) return res;
        const to = this.pileSpot(gjAt(e.winner), this.piles[e.winner]++);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, i) => { tween(0.3, t => { mc.rotation.x = Math.PI * t; }); return hop(mc, V3(to.x, to.y + i * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
        await this.layHand(e.winner);
      }
    }
    return res;
  },
  score() {
    const G = GAMES.ganjifa, n = seatLabels(G, ['You', 'East', 'West']);
    return [[n[0], G.bank[0]], [n[1], G.bank[1]], [n[2], G.bank[2]], `deal ${Math.min(G.deals + 1, G.limit)} of ${G.limit} · tricks ${G.tricks.join('–')}`];
  },
};
