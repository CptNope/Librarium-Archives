// Vingt-et-un round a green table, laid out as Poker's (rtSeat, build-whist.js): each hand in front of its player,
// face down but your own until it is shown; each player's chips at their right, and the stake on this deal just
// inside their hand. The bank's marker lies before the banker.
const VINGTUN_P = {
  camW: 1.15,
  intro() {
    const G = GAMES.vingtun, names = G.seatList().slice(1).map(s => G.who(s));
    return `${['', '', '', 'Three', 'Four', 'Five', 'Six'][G.n]} players with 50 chips each: you, ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}. ` + this.prompt();
  },
  prompt() { const G = GAMES.vingtun; return G.toMove === ME() || G.stage === 'next' ? G.prompt0() : `${G.who(G.bank)} ${G.v(G.bank, 'hold', 'holds')} the bank.`; },
  choosePrompt() { return GAMES.vingtun.prompt0(); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.chips = chipsAgain(ex.group, this.chips, 420); this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; if (this.chips) ex.group.remove(this.chips); this.chips = null; if (this.marker) { ex.group.remove(this.marker); this.marker = null; } },
  y: () => GAMES.vingtun.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  seatAt: seat => rtSeat(seat, GAMES.vingtun.n),
  yaw: seat => rtYaw(seat, GAMES.vingtun.n),
  purseSpot(seat) { const p = this.seatAt(seat); return p.rel === 0 ? rtAt(p, 0, 0.33, 0.24, 0) : rtAt(p, p.n > 4 ? 0.36 : 0.42, 0.32, -0.15, 0); },
  stakeSpot(seat) { const p = this.seatAt(seat); return rtAt(p, p.n > 4 ? 0.2 : 0.24, 0.17, 0.05, 0); },
  counters() {
    const G = GAMES.vingtun, y = this.y(), stacks = [];
    for (const s of G.seatList()) {
      const p = this.purseSpot(s), q = this.stakeSpot(s), col = s === ME() ? 2 : [1, 3, 4, 6, 0, 5][s % 6];
      const at = G.stage !== 'next' && !G.settled[s] ? Math.min(G.stake[s], G.purse[s]) : 0; // a stake still riding on the deal
      stacks.push(...chipStacks(p.x - 0.03, p.z - 0.01, G.purse[s] - at, col, 0.031));
      if (at) stacks.push({ x: q.x, z: q.z, n: at, col });
    }
    this.chips.userData.lay(stacks, y);
    if (!this.marker) { this.marker = vtBankMarker(); this.ex.group.add(this.marker); }
    this.marker.position.copy(rtAt(this.seatAt(G.bank), 0.3, 0.25, 0.14, y + 0.003));
  },
  layHand(seat, instant) {
    const G = GAMES.vingtun, h = G.hands[seat], jobs = [], up = seat === ME() || G.shown.includes(seat);
    h.forEach((c, i) => {
      const m = this.card(c), to = rtHand(seat, G.n, i, h.length, this.y());
      m.rotation.set(0, this.yaw(seat), up && c >= 0 ? 0 : Math.PI);
      if (instant || m.position.distanceTo(to) < 1e-4) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.012));
    });
    return Promise.all(jobs);
  },
  redeal() {
    const G = GAMES.vingtun;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    for (const s of G.seatList()) this.layHand(s, true);
    this.counters();
  },
  // A new card comes from the pack in the middle of the table.
  fromPack(seat) { const G = GAMES.vingtun; for (const c of G.hands[seat]) { if (!this.mesh.has(c)) { const m = this.card(c); m.position.copy(V3(0, this.y() + 0.02, 0)); m.rotation.set(0, 0, Math.PI); } } },
  meshesFor: () => [],
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.vingtun, tok = play.token, res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'stake') { sfx.card(); this.counters(); continue; }
      if (e.type === 'cards') { sfx.card(); for (const s of G.seatList()) this.fromPack(s); await Promise.all(G.seatList().map(s => this.layHand(s))); continue; }
      if (e.type === 'card') { sfx.card(); this.fromPack(e.seat); await this.layHand(e.seat); this.counters(); continue; }
      if (e.type === 'bank') { await this.layHand(G.bank); continue; }
      if (e.type === 'settle') { await Promise.all(G.seatList().map(s => this.layHand(s))); await wait(600); if (tok !== play.token) return res; this.counters(); }
    }
    await Promise.all(G.seatList().map(s => this.layHand(s)));
    this.counters();
    return res;
  },
  score() {
    const G = GAMES.vingtun, n = seatLabels(G, G.SEATS.slice(0, G.purse.length));
    return G.purse.map((x, s) => [n[s] + (s === G.bank ? ' (bank)' : ''), x]).concat([`chips · deal ${G.dealNo} of ${G.limit}`]);
  },
};
