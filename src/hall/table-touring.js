/* Touring at the table. Every card's place follows from the state (place()), and after each move the cards that
 * moved go there: the pack and the cards thrown away in the middle, with the road (City Limits or Country) beside
 * them; each car's trip as a row of mileage cards, its Go pile at the row's left end; the hands at the edges.
 * Online, the table is laid out from the local player's seat (ME()): their hand and their car are the near ones.
 * With three to six at the table (seats), the other hands lie face down at their places round the edge, on the
 * sides as well, and with three cars the two others share the far side, each on its own half (rowOf). Partners
 * across the table drive one car, so at four there are still two rows. A delay at three cars or more is played in
 * two steps: the card, then the ring on the Go pile of the car it is to stop. */
const TOURING_P = {
  camW: 1.15, oneClick: true, // (a card with one move plays at once; a delay with a choice of cars waits for its ring)
  intro() {
    const G = GAMES.touring;
    if (G.duel) return `${G.dealer ? 'The Scribe deals' : 'You deal'}; the trip is ${G.target} miles, and starts within city limits. ` + this.prompt();
    const mate = G.teams ? ` You and ${G.who((ME() + G.cars) % G.n)}, across the table, drive one car together.` : '';
    return `${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}; the trip is ${G.target} miles, and starts within city limits.${mate} ` + this.prompt();
  },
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
  // Where a car's cards lie: its Go pile, then its trip running right from x0 within width, on the row at z.
  // Two cars: yours near and the other far, as always. Three: yours near, the next to your left on the far left
  // half, the other on the far right half. With more than two seats every row is drawn in, clear of the side hands.
  rowOf(k) {
    const G = GAMES.touring, mine = G.carOf(ME()), r = ((k - mine) % (G.cars || 2) + (G.cars || 2)) % (G.cars || 2), wide = !G.n || G.n === 2;
    if (r === 0) return wide ? { battle: TR_BATTLE_X, x0: TR_TRIP_X0, width: 0.8, z: TR_ROW_Z } : { battle: -0.42, x0: -0.33, width: 0.72, z: TR_ROW_Z };
    if ((G.cars || 2) === 2) return wide ? { battle: TR_BATTLE_X, x0: TR_TRIP_X0, width: 0.8, z: -TR_ROW_Z } : { battle: -0.42, x0: -0.33, width: 0.72, z: -TR_ROW_Z };
    return r === 1 ? { battle: -0.42, x0: -0.34, width: 0.3, z: -TR_ROW_Z } : { battle: 0.08, x0: 0.16, width: 0.3, z: -TR_ROW_Z };
  },
  // Where a seat's hand lies: [x, z, turn, spread along z]. You near; at two the other far; with more, round the
  // table clockwise from you, as play passes to the left: the sides, then the far edge.
  handAt(p) {
    const G = GAMES.touring, n = G.n || 2, k = ((p - ME()) % n + n) % n;
    if (k === 0) return [0, TR_HAND_Z, 0, false];
    if (2 * k === n) return [0, -TR_HAND_Z, Math.PI, false];
    const left = 2 * k < n, side = left ? k : n - k, many = n === 6; // at six, two hands to a side: near and far
    const z = many ? (side === 1 ? 0.1 : -0.1) : 0;
    return [left ? -0.535 : 0.535, z, left ? -Math.PI / 2 : Math.PI / 2, true];
  },
  // Where every card lies now: [card, position, face up, turn].
  place() {
    const G = GAMES.touring, me = ME(), y = this.y(), out = [];
    G.stock.forEach((c, k) => out.push([c, V3(TR_STOCK_X, y + k * 0.0003, 0), false, 0]));
    G.pile.forEach((c, k) => out.push([c, V3(TR_PILE_X, y + k * 0.0004, 0), true, ((c % 7) - 3) * 0.03]));
    G.roadPile.forEach((c, k) => out.push([c, V3(TR_ROAD_X, y + k * 0.0004, 0), true, ((c % 5) - 2) * 0.02]));
    G.trip.forEach((trip, k) => {
      const row = this.rowOf(k), dx = Math.min(TR_TRIP_DX, row.width / Math.max(1, trip.length));
      trip.forEach((c, i) => out.push([c, V3(row.x0 + i * dx, y + i * 0.0004, row.z), true, 0]));
      // The Go pile: the top card says how the car stands; a delay on it lies a little askew.
      G.battle[k].forEach((c, i) => out.push([c, V3(row.battle, y + i * 0.0004, row.z), true, G.HOURS[G.kind(c)] ? 0.14 : 0]));
    });
    G.hands.forEach((h, p) => {
      const [hx, hz, ry, side] = this.handAt(p), open = p === me || !!G.over, w = p === me ? 0.074 : side ? 0.022 : 0.056;
      h.forEach((c, i) => {
        const d = (i - (h.length - 1) / 2) * w, at = side ? V3(hx, y + i * 0.0004, hz + d) : V3(hx + d, y + i * 0.0004, hz);
        if (p === me && c === G.drawn) at.z -= 0.025; // the card just drawn, a little forward
        out.push([c, at, open && c >= 0, ry]);
      });
    });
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
  // A delay with a choice of cars: a ring on the Go pile of the car it would stop.
  ringFor(m) { if (m.on === undefined) return null; const row = this.rowOf(m.on); return V3(row.battle, this.y() + 0.004, row.z); },
  ringTone: () => 'ember',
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
  // With more at the table, each car by its drivers.
  score() {
    const G = GAMES.touring, tail = `miles of ${G.target} · ${G.road === 'city' ? 'within city limits, 5 mph' : 'in the country, 10 mph'} · pack ${G.stock.length}`;
    if (G.duel) return [['You', G.total(0)], ['Scribe', G.total(1)], tail];
    return G.carList().map(k => [G.carName(k), G.total(k)]).concat([tail]);
  },
};
