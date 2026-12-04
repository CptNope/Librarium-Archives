/* Touring at the table. Every card's place follows from the state (place()), and after each move the cards that
 * moved go there: the pack and the cards thrown away in the middle, with the road (City Limits or Country) beside
 * them; each car's trip as a row of mileage cards, its Go pile at the row's left end; the hands at the edges.
 * Online, the table is laid out from the local player's seat (ME()): their hand and their car are the near ones. */
const TOURING_P = {
  camW: 1.15,
  intro() { const G = GAMES.touring; return `${G.dealer ? 'The Scribe deals' : 'You deal'}; the trip is ${G.target} miles, and starts within city limits. ` + this.prompt(); },
  prompt() { return GAMES.touring.prompt0(ME()); },
  choosePrompt() { return GAMES.touring.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; this.mesh = new Map(); },
  y: () => GAMES.touring.surface + 0.001,
  card(c, from) {
    let m = this.mesh.get(c);
    if (!m) { m = trCard(c); m.scale.set(1.1, 1, 1.1); if (from) m.position.copy(from); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); }
    return m;
  },
  // Where every card lies now: [card, position, face up, turn].
  place() {
    const G = GAMES.touring, me = ME(), y = this.y(), out = [], near = p => (p === me ? 1 : -1);
    G.stock.forEach((c, k) => out.push([c, V3(TR_STOCK_X, y + k * 0.0003, 0), false, 0]));
    G.pile.forEach((c, k) => out.push([c, V3(TR_PILE_X, y + k * 0.0004, 0), true, ((c % 7) - 3) * 0.03]));
    G.roadPile.forEach((c, k) => out.push([c, V3(TR_ROAD_X, y + k * 0.0004, 0), true, ((c % 5) - 2) * 0.02]));
    for (const p of [0, 1]) {
      const z = TR_ROW_Z * near(p), n = G.trip[p].length, dx = Math.min(TR_TRIP_DX, 0.8 / Math.max(1, n));
      G.trip[p].forEach((c, i) => out.push([c, V3(TR_TRIP_X0 + i * dx, y + i * 0.0004, z), true, 0]));
      // The Go pile: the top card says how the car stands; a delay on it lies a little askew.
      G.battle[p].forEach((c, i) => out.push([c, V3(TR_BATTLE_X, y + i * 0.0004, z), true, G.HOURS[G.kind(c)] ? 0.14 : 0]));
      const h = G.hands[p], open = p === me || !!G.over, w = p === me ? 0.074 : 0.056, hz = TR_HAND_Z * near(p);
      h.forEach((c, i) => {
        const at = V3((i - (h.length - 1) / 2) * w, y + i * 0.0004, hz);
        if (p === me && c === G.drawn) at.z -= 0.025; // the card just drawn, a little forward
        out.push([c, at, open && c >= 0, p === me ? 0 : Math.PI]);
      });
    }
    return out;
  },
  // Every card to its place: at once, or hopping there. Cards in hold stay where they are for now.
  layout(instant, hold) {
    const G = GAMES.touring, jobs = [], seen = new Set();
    for (const [c, to, up, ry] of this.place()) {
      seen.add(c);
      if (hold && hold.has(c)) continue;
      const m = this.card(c, V3(TR_STOCK_X, this.y(), 0));
      const flip = up ? 0 : Math.PI;
      if (instant || m.position.distanceTo(to) < 1e-4) { m.position.copy(to); m.rotation.set(0, ry, flip); continue; }
      if (Math.abs(m.rotation.z - flip) > 0.1) { const z0 = m.rotation.z; tween(0.3, k => { m.rotation.z = z0 + (flip - z0) * k; }); }
      m.rotation.y = ry;
      jobs.push(hop(m, to, 0.28, 0.03));
    }
    // A card no longer anywhere (online, a back whose card has been shown): taken off the table.
    for (const [c, m] of [...this.mesh]) if (!seen.has(c)) { this.ex.group.remove(m); this.mesh.delete(c); this.cards = this.cards.filter(x => x !== m); }
    return Promise.all(jobs);
  },
  redeal() {
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    this.layout(true);
  },
  meshesFor(m) {
    if (m.pl !== ME() || (m.kind !== 'play' && m.kind !== 'discard')) return [];
    const mesh = this.mesh.get(m.card); return mesh ? [mesh] : [];
  },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.touring, tok = play.token;
    const res = G.apply(m), evs = res.events || [];
    if (m.kind === 'discardmode' || m.kind === 'undiscard') return res;
    // The card played goes first; then the next player's draw.
    const drawn = new Set(evs.filter(e => e.type === 'draw').map(e => e.card));
    if (evs.some(e => e.type === 'reshuffle')) { sfx.card(); await this.layout(false, drawn); }
    sfx.card(); await this.layout(false, drawn);
    if (tok !== play.token) return res;
    if (drawn.size) { sfx.card(); await this.layout(false); }
    return res;
  },
  // Seat 0 is "You" and seat 1 "Scribe": the hall puts the names right for the seat at this screen (forSeat).
  score() {
    const G = GAMES.touring;
    return [['You', G.total(0)], ['Scribe', G.total(1)], `miles of ${G.target} · ${G.road === 'city' ? 'within city limits, 5 mph' : 'in the country, 10 mph'} · pack ${G.stock.length}`];
  },
};
