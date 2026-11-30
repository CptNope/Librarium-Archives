// Scopa is played at its own table, with a 40-card Italian pack: three cards in each hand, the open cards
// between, the stock at the side, and each player's takings in a pile on their right, any scope turned across it.
// Online, the table is laid out from the local player's seat (ME()): their hand is the near one, face up.
const SCOPA_P = {
  camW: 1.15,
  intro() {
    const G = GAMES.scopa;
    if (G.n > 2) return (G.n === 4 ? 'Scopone: you and North are partners, against West and East. Nine cards each, four on the table. ' : 'Three players, each for themselves. ') + this.prompt();
    return (G.toMove === 0 ? 'The Scribe deals. You play first. ' : 'You deal. ') + this.prompt();
  },
  // Where a seat sits, from this screen's: near, then round to the left (left, far, right at four; left and right at three).
  side(pl) { const n = GAMES.scopa.n || 2, rel = (pl - ME() + n) % n; return n === 2 ? ['near', 'far'][rel] : n === 3 ? ['near', 'left', 'right'][rel] : ['near', 'left', 'far', 'right'][rel]; },
  prompt() { return GAMES.scopa.prompt0(); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.scopa.surface + 0.001,
  // Scopa never has many cards out, so they are drawn a size larger than at the other tables.
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.3, 1, 1.3); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  handSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0004, k = i - (n - 1) / 2;
    if (side === 'left') return V3(-0.44, y, k * 0.045);
    if (side === 'right') return V3(0.44, y, -k * 0.045);
    const far = side === 'far', big = GAMES.scopa.n === 4 ? 0.08 : 0.11; // nine cards at scopone, laid closer
    return V3(k * (far ? 0.05 : big), y, far ? -0.28 : 0.27);
  },
  handYaw(pl) { return { near: 0, far: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  tableSpot(i, n) { // up to six in a row, then a second row
    const row = n > 6 ? (i < Math.ceil(n / 2) ? 0 : 1) : 0, per = n > 6 ? Math.ceil(n / 2) : n, k = row ? i - per : i, cnt = row ? n - per : per;
    return V3((k - (cnt - 1) / 2) * 0.1, this.y(), n > 6 ? (row ? 0.075 : -0.075) : 0);
  },
  stockSpot: k => V3(-0.5, GAMES.scopa.surface + 0.001 + k * 0.0016, 0),
  // Each player's takings in a pile on their right.
  pileSpot(pl, k) {
    const y = this.y() + k * 0.0016, side = this.side(pl);
    return side === 'near' ? V3(0.46, y, 0.16) : side === 'far' ? V3(GAMES.scopa.n > 2 ? -0.3 : 0.46, y, -0.16) : side === 'left' ? V3(-0.4, y, -0.33) : V3(0.47, y, 0.34);
  },
  faceDown(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.scopa;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piled = G.hands.map(() => 0);
    G.stock.forEach((c, k) => { const m = this.card(c); this.faceDown(m); m.position.copy(this.stockSpot(k)); });
    G.piles.forEach((p, pl) => p.forEach(c => this.toPile(pl, c, true)));
    this.layTable(true); G.hands.forEach((h, pl) => this.layHand(pl, true));
  },
  toPile(pl, c, instant) {
    const G = GAMES.scopa, m = this.card(c), to = this.pileSpot(pl, this.piled[pl]++);
    const sweep = G.sweeps.includes(c) && G.piles[pl].includes(c);
    if (sweep) { to.x += 0.03; to.y += 0.02; } // a scopa is kept face up, across the pile
    const rot = sweep ? [0, Math.PI / 2 + 0.1, 0] : [0, Math.PI / 2, Math.PI];
    if (instant) { m.position.copy(to); m.rotation.set(...rot); return null; }
    return hop(m, to, 0.3, 0.03).then(() => m.rotation.set(...rot));
  },
  layTable(instant) {
    const G = GAMES.scopa, n = G.table.length;
    return Promise.all(G.table.map((c, i) => { const m = this.card(c), to = this.tableSpot(i, n); m.rotation.set(0, 0, 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.01); }));
  },
  layHand(pl, instant) {
    const G = GAMES.scopa, h = G.hands[pl];
    const mine = pl === ME(), yaw = this.handYaw(pl);
    return Promise.all(h.map((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, yaw, mine ? 0 : Math.PI); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.01); }));
  },
  // A card with one way to play is played by clicking it; a card that could take in more than one way is
  // offered as buttons, one for each set it could take.
  meshesFor(m) { return m.kind === 'play' && m.pl === ME() && !m.label ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.scopa, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'take' || e.type === 'lay') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        if (e.type === 'lay') { await this.layTable(); await this.layHand(e.pl); continue; }
        const over = this.card(e.take[0]).position.clone(); over.y += 0.004;
        await hop(mc, over, 0.3, 0.04); mc.rotation.set(0, 0, 0);
        await wait(e.sweep ? 700 : 350); if (tok !== play.token) return res;
        await Promise.all([e.c, ...e.take].map(c => this.toPile(e.pl, c)));
        await this.layTable(); await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'deal3') {
        sfx.card();
        for (let k = 1; k <= G.hands.length; k++) await this.layHand((G.dealer + k) % G.hands.length);
        G.stock.forEach((c, k) => this.card(c).position.copy(this.stockSpot(k)));
        continue;
      }
      if (e.type === 'sweepUp') { await wait(400); await Promise.all(e.cards.map(c => this.toPile(e.pl, c))); }
    }
    return res;
  },
  score() {
    const G = GAMES.scopa;
    return [['You', G.total[0]], ['Scribe', G.total[1]], `to ${G.target} · hand ${G.hands0} · cards ${G.piles[0].length}–${G.piles[1].length} · scope ${G.scope[0]}–${G.scope[1]}`]; // online, the HUD names the seats (seatLabel)
  },
  // Three play each for themselves; at scopone the two sides, each by its partners.
  scores() {
    const G = GAMES.scopa; if (!G.names) return null;
    if (G.n === 4) return [[`${seatTag(0)} & ${seatTag(2)}`, G.total[0]], [`${seatTag(1)} & ${seatTag(3)}`, G.total[1]], `to ${G.target} · hand ${G.hands0}`];
    return multiScores(s => G.total[s], `to ${G.target} · hand ${G.hands0}`);
  },
};
