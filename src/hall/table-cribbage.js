// Online, the table is laid out from the local player's seat (ME()): their hand, their cards in play and (when
// they deal) the crib are the near ones. A game picked up part way lays out the cards played, the starter and
// the pegs where they stand. At three or four the hands sit round the table (tableSide), the pack and the crib
// go to the right-hand corners, and each player (or partnership) pegs in a lane of the three-track board.
const CRIBBAGE_P = {
  camW: 1.2,
  intro() {
    const G = GAMES.cribbage;
    if (G.n > 2) return (G.n === 4 ? 'Partners across the table: you and North against West and East, pegging together. ' : 'Three players, each for themselves; one card from the pack joins the crib. ') + `${G.who(G.dealer)} deals. ` + this.prompt();
    return 'The Scribe deals first, so the crib is its. ' + this.prompt();
  },
  side(pl) { return tableSide(GAMES.cribbage.n || 2, pl); },
  many: () => (GAMES.cribbage.n || 2) > 2,
  prompt() {
    const G = GAMES.cribbage, t = G.need.type;
    const me = ME(), two = G.hands[me].length === 6, left = G.quota - G.laid[me].length;
    const whose = G.dealer === me ? 'your' : G.n > 2 || G.names ? G.whose(G.dealer, true) : 'the Scribe\'s';
    if (t === 'discard') return `Lay ${two ? 'two cards' : left > 1 || G.quota === 1 ? 'a card' : 'one more card'} aside for ${whose} crib: click ${two ? 'them' : 'it'}.`;
    if (t === 'next') return (G.lastShow ? G.lastShow.map(x => x.text).join(' ') + ' ' : '') + 'Press Next deal when you are ready.';
    if (G.legal(me).some(m => m.kind === 'go')) return `The count is ${G.count}, and no card of yours keeps it to 31: press Go.`;
    return `The count is ${G.count}. Click a card to play.`;
  },
  setup(ex) {
    const G = GAMES.cribbage;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.pegAt = [[0, 0], [0, 0], [0, 0]];
    ex.group.userData.pegs.forEach((pp, pl) => pp.forEach((pg, k) => { const h = crHole(pl, 0); pg.position.set(h.x + (k ? 0.006 : -0.006), ex.group.userData.pegY, h.z); }));
    this.redeal(true);
    // The pegs where the score stands (a game carried on, or picked up again online).
    for (const pl of G.score.keys()) { const s = G.score[pl]; if (!s) continue; this.pegAt[pl] = [0, s]; const h = crHole(pl, s >= G.target ? 61 : s), pg = ex.group.userData.pegs[pl][1]; pg.position.set(h.x, ex.group.userData.pegY, h.z); }
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = [];
    ex.group.userData.pegs.forEach((pp, pl) => pp.forEach((pg, k) => { const h = crHole(pl, 0); pg.position.set(h.x + (k ? 0.006 : -0.006), ex.group.userData.pegY, h.z); }));
  },
  y: () => GAMES.cribbage.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  handSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0003, k = i - (n - 1) / 2;
    if (side === 'left') return V3(-0.28, y, k * 0.068);
    if (side === 'right') return V3(0.44, y, -k * 0.068);
    return V3(0.06 + k * 0.07, y, side === 'far' ? -0.32 : 0.32);
  },
  handYaw(pl) { return { near: 0, far: 0, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  playSpot(pl, k) {
    const side = this.side(pl), y = this.y() + 0.002 + k * 0.0003;
    if (!this.many()) return V3(-0.17 + k * 0.05, y, side === 'far' ? -0.1 : 0.1);
    if (side === 'left') return V3(-0.17, y, -0.07 + k * 0.045);
    if (side === 'right') return V3(0.22, y, 0.07 - k * 0.045);
    return V3(-0.06 + k * 0.045, y, side === 'far' ? -0.12 : 0.12);
  },
  cribSpot(k) { const G = GAMES.cribbage; return this.many() ? V3(0.42 + k * 0.004, this.y() + 0.003 + k * 0.0016, 0.34) : V3(0.42 + k * 0.004, this.y() + 0.003 + k * 0.0016, G.dealer !== ME() ? -0.2 : 0.2); },
  shownSpot(k) { const G = GAMES.cribbage; return this.many() ? V3(0.26 + k * 0.05, this.y() + 0.002 + k * 0.0003, 0.36) : V3(0.3 + k * 0.05, this.y() + 0.002 + k * 0.0003, G.dealer !== ME() ? -0.2 : 0.2); }, // the crib spread out at the show
  deckSpot() { return this.many() ? V3(0.42, GAMES.cribbage.surface + 0.012, -0.34) : V3(0.42, GAMES.cribbage.surface + 0.012, 0); },
  redeal(instant) {
    const G = GAMES.cribbage;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.inPlay = G.hands.map(() => 0);
    this.deck = new THREE.Mesh(new THREE.BoxGeometry(CR_W, 0.02, CR_H), [tcEdgeMat, tcEdgeMat, crBackMat, crBackMat, tcEdgeMat, tcEdgeMat]);
    this.deck.position.copy(this.deckSpot()); this.ex.group.add(this.deck); this.cards.push(this.deck);
    for (const pl of G.hands.keys()) this.layHand(pl, true);
    G.laid.flat().concat(G.extra || []).forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, Math.PI); m.position.copy(this.cribSpot(k)); });
    G.crib.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, 0); m.position.copy(this.shownSpot(k)); }); // the show: the crib spread out
    // Cards already played this deal (face up while their count is live), and the starter on the deck.
    for (const pl of G.played.keys()) G.played[pl].forEach(c => { const m = this.card(c); m.position.copy(this.playSpot(pl, this.inPlay[pl]++)); m.rotation.set(0, 0, G.seq.includes(c) || G.need.type === 'next' ? 0 : Math.PI); });
    if (G.starter >= 0 || G.starter < -1) { const m = this.card(G.starter); m.rotation.set(0, 0, 0); m.position.copy(this.deckSpot()); m.position.y += 0.012; }
    return instant ? Promise.resolve() : wait(200);
  },
  layHand(pl, instant) {
    const G = GAMES.cribbage, h = G.hands[pl].slice().sort((a, b) => G.rank(a) - G.rank(b) || G.suit(a) - G.suit(b)), jobs = [];
    h.forEach((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, this.handYaw(pl), pl !== ME() ? Math.PI : 0); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.22, 0.01)); });
    return Promise.all(jobs);
  },
  movePegs() { // the back peg leapfrogs the front one to the new score
    const G = GAMES.cribbage, pegs = this.ex.group.userData.pegs, jobs = [];
    for (const pl of G.score.keys()) {
      const [a, b] = this.pegAt[pl], s = G.score[pl];
      if (s === Math.max(a, b)) continue;
      const k = a <= b ? 0 : 1; this.pegAt[pl][k] = s;
      const h = crHole(pl, s >= G.target ? 61 : s);
      jobs.push(hop(pegs[pl][k], V3(h.x, this.ex.group.userData.pegY, h.z), 0.5, 0.05));
    }
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.c !== undefined && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.cribbage, tok = play.token, res = G.apply(m);
    for (const e of res.events) {
      if (tok !== play.token) return res;
      if (e.type === 'crib') { const mc = this.card(e.c), z0 = mc.rotation.z; sfx.card(); mc.rotation.y = 0; tween(0.25, k => { mc.rotation.z = z0 + (Math.PI - z0) * k; }); await hop(mc, this.cribSpot(G.laid.flat().indexOf(e.c)), 0.3, 0.05); await this.layHand(e.pl); }
      else if (e.type === 'starter') { const mc = this.card(e.c); mc.rotation.set(0, 0, Math.PI); mc.position.copy(this.deckSpot()); mc.position.y += 0.012; await tween(0.35, k => { mc.rotation.z = Math.PI * (1 - k); mc.position.y = this.deckSpot().y + 0.012 + Math.sin(k * Math.PI) * 0.04; }); }
      else if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        mc.rotation.y = 0; if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        await hop(mc, this.playSpot(e.pl, this.inPlay[e.pl]++), 0.3, 0.05); await this.layHand(e.pl);
      }
      else if (e.type === 'reset') { await wait(500); const live = this.cards.filter(x => x.userData.c !== undefined && G.played.some(a => a.includes(x.userData.c)) && x.rotation.z === 0 && x.position.y < this.y() + 0.01 && Math.abs(x.position.z) < 0.15); live.forEach(x => tween(0.3, k => { x.rotation.z = Math.PI * k; })); }
      else if (e.type === 'show') {
        // Every played card turns face up again, and the crib is spread out.
        this.cards.forEach(x => { if (x.userData.c !== undefined && G.played.some(a => a.includes(x.userData.c))) x.rotation.z = 0; });
        G.crib.forEach((c, k) => { const mc = this.card(c); mc.rotation.z = 0; hop(mc, this.shownSpot(k), 0.4, 0.04); });
      }
      else if (e.type === 'deal') { await this.redeal(false); }
      await this.movePegs();
    }
    await this.movePegs();
    return res;
  },
  score: () => { const G = GAMES.cribbage; return [['You', G.score[0]], ['Scribe', G.score[1]], `of ${G.target}`]; },
  // Three play each for themselves; four by partnerships.
  scores() {
    const G = GAMES.cribbage; if (!G.names) return null;
    if (G.n === 4) return [[`${seatTag(0)} & ${seatTag(2)}`, G.score[0]], [`${seatTag(1)} & ${seatTag(3)}`, G.score[1]], `of ${G.target}`];
    return multiScores(s => G.score[s], `of ${G.target}`);
  },
};
