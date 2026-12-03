// Nain Jaune: the board in the middle, the hands round it, the talon face down in the far corner. Each card
// played is laid face up in a row in front of its player; each player's counters sit beside them.
const NAINJAUNE_P = {
  camW: 1.15,
  intro() { const G = GAMES.nainjaune; return `${G.n !== 4 ? `${G.n} players, ${G.hands[0].length} cards each, and a talon of ${G.talon.length}. ` : ''}${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}; everyone stakes on the board. ` + this.prompt(); },
  prompt() { return GAMES.nainjaune.prompt0(ME()); },
  choosePrompt() { return GAMES.nainjaune.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.chips = chipsAgain(ex.group, this.chips, 400); this.redeal(); }, // up to eight purses
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = [];
    for (const k of ['chips', 'boardChips']) { if (this[k]) ex.group.remove(this[k]); this[k] = null; }
  },
  y: () => GAMES.nainjaune.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  talonSpot: k => V3(-0.47, GAMES.nainjaune.surface + 0.001 + k * 0.0016, GAMES.nainjaune.n === 4 ? -0.36 : -0.4),
  seatAt: seat => rtSeat(seat, GAMES.nainjaune.n),
  yaw: seat => rtYaw(seat, GAMES.nainjaune.n),
  // Played cards: an overlapping row in front of each player, between the hand and the board (two rows when long).
  playedSpot(seat, k) {
    const p = this.seatAt(seat), many = p.n > 4, row = k >= 9 ? 1 : 0, i = k % 9;
    const t = (many ? -0.07 : -0.1) + i * (many ? 0.016 : 0.022);
    return rtAt(p, 0.205 + row * 0.04, 0.205 + row * 0.04, t, this.y() + 0.001 + k * 0.0004);
  },
  purseSpot(seat) {
    const p = this.seatAt(seat), G = GAMES.nainjaune;
    if (p.n === 4) return rtAt(p, 0.3, 0.3, -0.36, 0);
    const half = ((G.hands[seat].length || 1) - 1) * rtGap(p, G.hands[seat].length) / 2;
    return p.rel === 0 ? rtAt(p, 0, 0.36, -half - 0.08, 0) : rtAt(p, 0.3, 0.26, -0.13, 0);
  },
  counters() {
    const G = GAMES.nainjaune, y = G.surface + 0.001, by = this.ex.group.userData.boardY;
    // A purse of 120 shows as up to five stacks of ten: one counter on the cloth for every three in the purse.
    const purses = G.seatList().flatMap(s => { const p = this.purseSpot(s); return chipStacks(p.x - 0.03, p.z - 0.012, Math.ceil(G.purse[s] / 3), s === ME() ? 0 : 1, 0.03).map(st => Object.assign(st, { y })); });
    const wells = G.BOX.map((b, k) => { const p = njWell(k, 0); return { x: p.x, z: p.z, n: Math.min(G.board[b], 16), col: k % 3 + 2 }; });
    this.chips.userData.lay(purses, y);
    if (!this.boardChips) this.boardChips = chipSet(this.ex.group, 100);
    this.boardChips.userData.lay(wells, by);
  },
  redeal() {
    const G = GAMES.nainjaune;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    if (this.boardChips) { this.ex.group.remove(this.boardChips); this.boardChips = null; }
    this.cards = []; this.mesh = new Map(); this.nPlayed = G.purse.map(() => 0);
    (G.talon || []).forEach((c, k) => { const m = this.card(c); m.position.copy(this.talonSpot(k)); m.rotation.set(0, 0.1, Math.PI); });
    for (const s of G.seatList()) this.layHand(s, true);
    (G.playedBy || []).forEach(p => { const m = this.card(p.card); m.position.copy(this.playedSpot(p.seat, this.nPlayed[p.seat]++)); m.rotation.set(0, this.yaw(p.seat), 0); });
    this.counters();
  },
  layHand(seat, instant) {
    const G = GAMES.nainjaune, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = rtHand(seat, G.n, i, h.length, this.y());
      m.rotation.set(0, this.yaw(seat), seat === ME() || G.need === 'next' ? 0 : Math.PI); // the hands left are shown to be counted
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.18, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'lead' || m.kind === 'follow') && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.nainjaune, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0;
        sfx.card();
        if (flip) tween(0.25, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.playedSpot(e.seat, this.nPlayed[e.seat]++), 0.26, 0.04);
        mc.rotation.set(0, this.yaw(e.seat), 0);
        this.layHand(e.seat);
        await wait(120); if (tok !== play.token) return res;
      }
      if (e.type === 'out') for (const s of G.seatList()) this.layHand(s);
      if (e.type === 'win' || e.type === 'out' || e.type === 'bete') { this.counters(); await wait(350); if (tok !== play.token) return res; }
      if (e.type === 'stop' || e.type === 'pass') await wait(200);
    }
    return res;
  },
  score() {
    const G = GAMES.nainjaune, n = seatLabels(G, G.SEATS.slice(0, G.purse.length));
    return G.purse.map((x, s) => [n[s], x]).concat([`deal ${G.dealNo} of ${G.limit} · Dwarf ${G.board.dwarf}, King ${G.board.king}, Queen ${G.board.queen}, Jack ${G.board.jack}, Ten ${G.board.ten}`]);
  },
};
