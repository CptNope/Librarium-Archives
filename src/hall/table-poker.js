// Poker round a green table: the seats evenly spaced (rtSeat, build-whist.js), each hand in front of its player,
// face down but your own; each player's chips at their right, and what they have put in this deal just inside
// their hand; the pot in the middle. Folded hands and thrown cards go face down to the muck beside the pot.
// At the showdown the hands still in are turned up.
const PK_MUCK = () => V3(-0.16, GAMES.poker.surface + 0.001, -0.02);
const POKER_P = {
  camW: 1.15,
  intro() {
    const G = GAMES.poker, names = G.seatList().slice(1).map(s => G.who(s));
    return `${['', '', '', 'Three', 'Four', 'Five', 'Six'][G.n]} players with 50 chips each: you, ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}, and everyone antes 1. ` + this.prompt();
  },
  prompt() { return GAMES.poker.prompt0(ME()); },
  choosePrompt() { return GAMES.poker.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.chips = chipsAgain(ex.group, this.chips, 420); this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; if (this.chips) ex.group.remove(this.chips); this.chips = null; if (this.button) { ex.group.remove(this.button); this.button = null; } },
  y: () => GAMES.poker.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  seatAt: seat => rtSeat(seat, GAMES.poker.n),
  yaw: seat => rtYaw(seat, GAMES.poker.n),
  // Chips: a player's own pile at their right, what they have put in this deal toward the pot.
  purseSpot(seat) { const p = this.seatAt(seat); return p.rel === 0 ? rtAt(p, 0, 0.33, 0.24, 0) : rtAt(p, p.n > 4 ? 0.36 : 0.42, 0.32, -0.15, 0); },
  putSpot(seat) { const p = this.seatAt(seat); return rtAt(p, p.n > 4 ? 0.2 : 0.24, 0.17, 0.05, 0); },
  counters() {
    const G = GAMES.poker, y = this.y(), stacks = [];
    for (const s of G.seatList()) {
      const p = this.purseSpot(s), q = this.putSpot(s), col = s === ME() ? 2 : [1, 3, 4, 6, 0, 5][s % 6];
      stacks.push(...chipStacks(p.x - 0.03, p.z - 0.01, G.purse[s], col, 0.031));
      if (G.put[s]) stacks.push({ x: q.x, z: q.z, n: Math.min(G.put[s], 30), col });
    }
    // Between deals, the pot just won sits before its winner a moment; otherwise nothing is in the middle.
    this.chips.userData.lay(stacks, y);
    // The dealer's button.
    if (!this.button) { this.button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.004, 24), new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.4, map: tex(64, 64, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a10'; g.font = '700 40px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', w / 2, h / 2 + 2); }) })); this.ex.group.add(this.button); }
    const b = rtAt(this.seatAt(G.dealer), 0.3, 0.25, 0.14, y + 0.002); this.button.position.copy(b);
  },
  // Where each card lies now: in a hand (the near one spread, a marked card lifted toward the draw), or in the muck.
  layHand(seat, instant) {
    const G = GAMES.poker, h = G.hands[seat], jobs = [], up = seat === ME() || G.shown.includes(seat) || (G.over && !G.folded[seat]);
    h.forEach((c, i) => {
      const m = this.card(c);
      let to = rtHand(seat, G.n, i, h.length, this.y());
      if (G.folded[seat] && !G.out[seat]) to = PK_MUCK().add(V3((i - 2) * 0.004, 0.0003 * i, (seat % 3) * 0.01));
      else if (seat === ME() && G.stage === 'draw' && G.toMove === ME() && G.marked.includes(c)) { to.z -= 0.035; to.y += 0.006; }
      m.rotation.set(0, this.yaw(seat), up && !G.folded[seat] && c >= 0 ? 0 : Math.PI);
      if (instant || m.position.distanceTo(to) < 1e-4) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.012));
    });
    return Promise.all(jobs);
  },
  layDiscards(instant) {
    const G = GAMES.poker, jobs = [];
    G.discards.forEach((d, s) => d.forEach((c, i) => {
      const m = this.card(c), to = PK_MUCK().add(V3(0.06 + (i % 3) * 0.006, 0.002 + i * 0.0003, (s % 3) * 0.012 - 0.012));
      m.rotation.set(0, 0.4 + s * 0.3, Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.25, 0.02));
    }));
    return Promise.all(jobs);
  },
  redeal() {
    const G = GAMES.poker;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    for (const s of G.seatList()) this.layHand(s, true);
    this.layDiscards(true);
    this.counters();
  },
  meshesFor(m) { return m.kind === 'mark' && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.poker, tok = play.token, res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'mark') { await this.layHand(ME()); continue; }
      if (e.type === 'draw') {
        sfx.card();
        // The cards thrown go to the muck, the new ones from the pack to the hand (online the cards may be backs).
        for (const c of e.in || []) { const mc = this.card(c); mc.position.copy(V3(0, this.y() + 0.02, 0)); }
        await Promise.all([this.layDiscards(), this.layHand(e.seat)]);
        continue;
      }
      if (e.type === 'bet') { if (e.kind !== 'check') sfx.card(); this.counters(); await this.layHand(e.seat); continue; }
      if (e.type === 'win') {
        await Promise.all(G.seatList().map(s => this.layHand(s)));
        await wait(G.shown.length ? 900 : 300); if (tok !== play.token) return res;
        this.counters();
      }
    }
    return res;
  },
  score() {
    const G = GAMES.poker, n = seatLabels(G, G.SEATS.slice(0, G.purse.length));
    return G.purse.map((x, s) => [n[s], x]).concat([`chips · deal ${G.dealNo} of ${G.limit} · pot ${G.pot}`]);
  },
};
