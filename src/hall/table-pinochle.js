// At three or four (auction pinochle) the hands sit round the table (tableSide, from this seat), the widow lies
// in the middle until the auction is won, each player's tricks go in a pile before them, and the three the
// bidder buries lie face down beside the bidder's pile.
const PINOCHLE_MANY = {
  side(pl) { return tableSide(GAMES.pinochle.n, pl); },
  yaw(pl) { return { near: 0, far: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  mHandSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0004, k = i - (n - 1) / 2;
    if (side === 'near') return V3(k * Math.min(0.058, 0.82 / Math.max(1, n - 1)), y, 0.33);
    if (side === 'far') return V3(-k * 0.034, y, -0.33);
    return side === 'left' ? V3(-0.5, y, k * 0.032) : V3(0.5, y, -k * 0.032);
  },
  mTrickSpot(pl, j) { const at = { near: [0, 0.09], far: [0, -0.09], left: [-0.11, 0], right: [0.11, 0] }[this.side(pl)]; return V3(at[0], this.y() + 0.003 + j * 0.0006, at[1]); },
  mPileSpot(pl, k) { const at = { near: [0.22, 0.19], far: [-0.22, -0.19], left: [-0.32, -0.16], right: [0.32, 0.16] }[this.side(pl)]; return V3(at[0], this.y() + k * 0.0012, at[1]); },
  mBuriedSpot(pl, k) { const p = this.mPileSpot(pl, 0); return V3(p.x + (p.x < 0 ? 0.075 : -0.075), this.y() + k * 0.0012, p.z); },
  widowSpot(k) { return V3((k - 1) * 0.07, this.y() + k * 0.0004, -0.02); },
  mRedeal() {
    const G = GAMES.pinochle;
    this.piled = G.hands.map(() => 0);
    G.widow.forEach((b, k) => { const m = this.card(b); m.rotation.set(0, 0, Math.PI); m.position.copy(this.widowSpot(k)); });
    G.seatList().forEach(pl => G.won[pl].forEach(b => { const m = this.card(b); this.down(m); m.position.copy(this.mPileSpot(pl, this.piled[pl]++)); }));
    G.buried.forEach((b, k) => { const m = this.card(b); this.down(m); m.position.copy(this.mBuriedSpot(G.bidder, k)); });
    G.trick.forEach((t, j) => { const m = this.card(t.c); m.rotation.set(0, this.yaw(t.pl), 0); m.position.copy(this.mTrickSpot(t.pl, j)); });
    return this.mLayAll(true);
  },
  mLayAll(instant) { return Promise.all(GAMES.pinochle.seatList().map(pl => this.mLayHand(pl, instant))); },
  mLayHand(pl, instant) {
    const G = GAMES.pinochle, h = G.hands[pl];
    return Promise.all(h.map((b, i) => {
      const m = this.card(b), to = this.mHandSpot(pl, i, h.length);
      m.rotation.set(0, this.yaw(pl), pl === ME() ? 0 : Math.PI);
      if (instant) { m.position.copy(to); return null; }
      return hop(m, to, 0.22, 0.008);
    }));
  },
  async mPlay(m) {
    const G = GAMES.pinochle, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'widow') { // turned up for everyone, then taken into the bidder's hand
        sfx.card();
        await Promise.all(e.cards.map(b => { const mc = this.card(b); return tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); }));
        await wait(1400); if (tok !== play.token) return res;
        await this.mLayHand(e.pl); continue;
      }
      if (e.type === 'bury') { const mc = this.card(e.c); sfx.card(); this.down(mc); await hop(mc, this.mBuriedSpot(e.pl, G.buried.indexOf(e.c)), 0.25, 0.03); await this.mLayHand(e.pl); continue; }
      if (e.type === 'trump') { await this.mLayAll(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.mTrickSpot(e.pl, before), 0.3, 0.05);
        mc.rotation.set(0, this.yaw(e.pl) + (Math.random() - 0.5) * 0.2, 0);
        await this.mLayHand(e.pl); continue;
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        await Promise.all(G.lastTrick.cards.map(b => { const mc = this.card(b); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, this.mPileSpot(e.winner, this.piled[e.winner]++), 0.3, 0.03); }));
        G.lastTrick.cards.forEach(b => this.down(this.card(b)));
      }
    }
    return res;
  },
  // Three play each for themselves; four by partnerships. The bar shows the game so far, and the bid once made.
  scores() {
    const G = GAMES.pinochle; if (!G.many) return null;
    const S = G.sides, label = t => (G.n === 4 ? `${seatTag(t)} & ${seatTag(t + 2)}` : seatTag(t));
    const bid = G.bidder >= 0 ? ` · bid ${G.bid} by ${G.whom(G.bidder)}` : G.highBy >= 0 ? ` · bidding: ${G.high}` : '';
    const tr = G.trump >= 0 ? ` · trumps ${asPack(['spades', 'hearts', 'diamonds', 'clubs'][G.trump])}` : '';
    return Array.from({ length: S }, (_, t) => [label(t), G.total[t]]).concat([`${G.variant === 'deal' ? 'one deal' : 'to 1,000'}${bid}${tr}`]);
  },
};
// Pinochle: laid out as Bézique, its parent. Each hand of twelve, the melds laid face up in front of it, the stock with the
// trump card turned across it at the side, the trick in the middle and each player's tricks in a pile on the right.
const PINOCHLE_P = {
  ...PINOCHLE_MANY,
  camW: 1.25, camElev: 62,
  intro() {
    const G = GAMES.pinochle;
    if (G.many) return (G.n === 4 ? 'Partners across the table: you and North against West and East. ' : 'Three players, each for themselves, and a widow of three. ') + `${G.who(G.dealer)} ${G.v(G.dealer, 'deal')}. ` + this.prompt();
    return (G.toMove === 0 ? 'The Scribe deals. You lead. ' : 'You deal. ') + (G.dixNote ? G.dixNote + ' ' : '') + this.prompt(); },
  prompt() { return GAMES.pinochle.prompt0(ME()); },
  choosePrompt() { return GAMES.pinochle.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.pinochle.surface + 0.001,
  // A back (online, a card this seat may not see) stays a back: its number is not a card's.
  card(b) { let m = this.mesh.get(b); if (!m) { m = crCard(b < 0 ? b : GAMES.pinochle.face(b), b); this.ex.group.add(m); this.cards.push(m); this.mesh.set(b, m); } return m; },
  // Online, the table is laid out from the local seat (ME()): its hand and melds are the near ones.
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.04 : 0.058), this.y() + i * 0.0004, far ? -0.31 : 0.31); },
  meldSpot(pl, i, n) { return V3((i - (n - 1) / 2) * Math.min(0.058, 0.62 / Math.max(1, n)) + 0.02, this.y() + i * 0.0004, pl !== ME() ? -0.17 : 0.17); },
  stockSpot: k => V3(-0.52, GAMES.pinochle.surface + 0.001 + k * 0.0012, -0.02),
  turnSpot() { return V3(-0.47, this.y() - 0.0005, 0.02); },
  pileSpot(pl, k) { return V3(0.5, this.y() + k * 0.0012, pl !== ME() ? -0.08 : 0.08); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.pinochle;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piled = [0, 0];
    if (G.many) return this.mRedeal();
    G.stock.forEach((b, k) => { const m = this.card(b); this.down(m); m.position.copy(this.stockSpot(k)); });
    this.layTurnUp();
    for (const pl of [0, 1]) G.won[pl].forEach(b => { const m = this.card(b); this.down(m); m.position.copy(this.pileSpot(pl, this.piled[pl]++)); });
    G.trick.forEach((t, j) => { const m = this.card(t.c); m.rotation.set(0, 0, 0); m.position.copy(this.trickSpot(t.pl, j)); });
    this.layAll(true);
  },
  layTurnUp() {
    const G = GAMES.pinochle; if (G.turnUp === null) return;
    const m = this.card(G.turnUp); m.rotation.set(0, Math.PI / 2, 0); m.position.copy(this.turnSpot());
  },
  trickSpot(pl, j) { return V3(j ? 0.04 : -0.04, this.y() + 0.003 + j * 0.0006, pl !== ME() ? -0.04 : 0.06); },
  layAll(instant) { return Promise.all([this.layHand(0, instant), this.layHand(1, instant), this.layMelds(0, instant), this.layMelds(1, instant)]); },
  layHand(pl, instant) {
    const G = GAMES.pinochle, h = G.hands[pl];
    return Promise.all(h.map((b, i) => { const m = this.card(b), to = this.handSpot(pl, i, h.length), far = pl !== ME(); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.22, 0.008); }));
  },
  layMelds(pl, instant) {
    const G = GAMES.pinochle, h = G.melds[pl];
    return Promise.all(h.map((b, i) => { const m = this.card(b), to = this.meldSpot(pl, i, h.length); m.rotation.set(0, pl !== ME() ? Math.PI : 0, 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.02); }));
  },
  meshesFor(m) { return (m.kind === 'play' || m.kind === 'bury') && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    if (GAMES.pinochle.many) return this.mPlay(m);
    const G = GAMES.pinochle, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME() && !e.fromMeld) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.trickSpot(e.pl, before), 0.3, 0.05);
        mc.rotation.set(0, (Math.random() - 0.5) * 0.2, 0);
        await (e.fromMeld ? this.layMelds(e.pl) : this.layHand(e.pl));
        continue;
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        await Promise.all(G.lastTrick.cards.map(b => { const mc = this.card(b); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, this.pileSpot(e.winner, this.piled[e.winner]++), 0.3, 0.03); }));
        G.lastTrick.cards.forEach(b => this.down(this.card(b)));
        continue;
      }
      if (e.type === 'meld') { sfx.card(); await this.layMelds(e.pl); await this.layHand(e.pl); continue; }
      if (e.type === 'swap') { // the dix (the nine of trumps) goes under the stock; the old turn-up comes into the hand
        const nine = this.card(e.gave); nine.rotation.set(0, Math.PI / 2, 0); await hop(nine, this.turnSpot(), 0.3, 0.03);
        await this.layHand(e.pl); continue;
      }
      if (e.type === 'draw') {
        sfx.card();
        for (const [pl] of e.cards) await this.layHand(pl);
        G.stock.forEach((b, k) => this.card(b).position.copy(this.stockSpot(k)));
        continue;
      }
      if (e.type === 'close') { await this.layAll(); }
    }
    return res;
  },
  score() {
    const G = GAMES.pinochle, live = G.stage === 'next' || G.over ? 0 : 1;
    const trumps = asPack(['spades', 'hearts', 'diamonds', 'clubs'][G.trump]);
    return [['You', G.total[0] + live * G.score[0]], ['Scribe', G.total[1] + live * G.score[1]], `${G.variant === 'deal' ? 'one deal' : 'to 1,000'} · trumps ${trumps} · stock ${G.stock.length + (G.turnUp === null ? 0 : 1)}`];
  },
};
