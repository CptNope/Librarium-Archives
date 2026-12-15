// Liar's Dice round a tavern table, the seats evenly spaced (rtSeat, build-whist.js). Each player's dice lie in a
// little cluster before them under a leather cup; your own cup is lifted and set down at your right, so you see
// your dice. The slate in the middle carries the bid. At "Dudo!" every cup is lifted, and the dice that count
// for the bid slide forward to be counted.
const DUDO_P = {
  camW: 0.96, camD: 0.76, camElev: 60,
  intro() {
    const G = GAMES.dudo, names = G.seatList().slice(1).map(s => G.who(s));
    return `${['', '', '', 'Three', 'Four', 'Five', 'Six'][G.n]} players with five dice each: you, ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}. ` + this.prompt();
  },
  prompt() { const G = GAMES.dudo; return G.toMove === ME() || G.stage === 'next' ? G.prompt0() : `${G.bid ? `${G.who(G.bid.by)} ${G.v(G.bid.by, 'bid', 'bids')} ${G.bidName(G.bid.q, G.bid.f)}. ` : ''}${G.who(G.toMove)} ${G.v(G.toMove, 'are', 'is')} to bid.`; },
  choosePrompt() { return GAMES.dudo.prompt0(); },
  setup(ex) {
    const G = GAMES.dudo;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.slate || this.slate.parent !== ex.group) { this.slate = ddSlate(); ex.group.add(this.slate); }
    this.slate.position.set(0, this.y() + 0.001, 0.0); this.slate.visible = true;
    if (!this.cups || this.cups[0].parent !== ex.group) {
      this.cups = Array.from({ length: 6 }, () => { const c = ddCup(); ex.group.add(c); return c; });
      this.dice = Array.from({ length: 6 }, () => Array.from({ length: 5 }, () => { const d = ddDie(); ex.group.add(d); return d; }));
    }
    for (let s = G.n; s < 6; s++) { this.cups[s].visible = false; this.dice[s].forEach(d => { d.visible = false; }); }
    this.layout(true);
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    for (const c of this.cups || []) ex.group.remove(c);
    for (const h of this.dice || []) for (const d of h) ex.group.remove(d);
    if (this.slate) ex.group.remove(this.slate);
    this.cups = null; this.dice = null; this.slate = null;
  },
  y: () => GAMES.dudo.surface,
  seatAt: seat => rtSeat(seat, GAMES.dudo.n),
  // The middle of a seat's cluster of dice, and die i in it (pushed toward the middle of the table when it counts).
  spot(seat, a = 0, b = 0) { const p = this.seatAt(seat), r = p.n > 4 ? 0.02 : 0; return rtAt(p, 0.34 - r + b, 0.25 - r + b, a, this.y()); },
  dieAt(seat, i, counts) { const [a, b] = DD_CLUSTER[i]; return this.spot(seat, a * 0.03, b * 0.03 - (counts ? 0.06 : 0)).setY(this.y() + DD_SIZE / 2); },
  cupDown(seat) { return this.spot(seat); },
  cupUp(seat) { return this.spot(seat, 0.12, 0.01); },
  open(seat) { const G = GAMES.dudo; return G.shown || (seat === ME() && (G.cups[seat] || []).every(v => v >= 0)); },
  counts(id) { const G = GAMES.dudo; if (!G.shown || !G.last || id < 0) return false; const f = G.face(id), b = G.last.bid.f; return f === b || (G.wild && b !== 1 && f === 1); },
  // Every cup and die where the state says, at once or by a short glide.
  layout(instant) {
    const G = GAMES.dudo, jobs = [];
    const go = (m, to, h = 0.02) => { if (instant || m.position.distanceTo(to) < 1e-4) m.position.copy(to); else jobs.push(hop(m, to, 0.32, h)); };
    for (const s of G.seatList()) {
      const h = G.cups[s] || [], open = this.open(s), cup = this.cups[s], p = this.seatAt(s);
      cup.visible = h.length > 0;
      cup.rotation.set(0, p.yaw, 0);
      if (h.length) go(cup, open ? this.cupUp(s) : this.cupDown(s), 0.06);
      this.dice[s].forEach((d, i) => {
        const id = h[i];
        d.visible = id !== undefined && open;
        if (!d.visible) { d.position.copy(this.dieAt(s, Math.min(i, 4))); return; }
        ddShow(d, G.face(id), p.yaw + ((i * 7) % 5 - 2) * 0.1);
        go(d, this.dieAt(s, i, this.counts(id)), 0.01);
      });
    }
    this.writeSlate();
    return Promise.all(jobs);
  },
  writeSlate() {
    const G = GAMES.dudo, b = G.stage === 'next' && G.last ? G.last.bid : G.bid;
    if (!b) { this.slate.userData.write(0); return; }
    const by = G.stage === 'next' && G.last ? `${G.last.have === 0 ? 'none' : G.last.have} counted` : b.by === ME() && !G.people ? 'your bid' : `bid by ${G.who(b.by)}`;
    this.slate.userData.write(b.q, b.f, by);
  },
  meshesFor: () => [],
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.dudo, tok = play.token, res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'throw') {
        // Every cup comes down over its dice and is shaken; then your own is lifted.
        for (const s of G.seatList()) { this.dice[s].forEach(d => { d.visible = false; }); const c = this.cups[s]; c.visible = (G.cups[s] || []).length > 0; if (c.visible) c.position.copy(this.cupDown(s)); }
        this.writeSlate(); sfx.roll(G);
        const base = G.seatList().map(s => this.cups[s].position.clone());
        await tween(0.6, t => G.seatList().forEach((s, k) => { const c = this.cups[s]; c.position.set(base[k].x + Math.sin(t * 38 + k) * 0.006 * (1 - t), base[k].y + Math.abs(Math.sin(t * 19 + k)) * 0.02 * (1 - t), base[k].z + Math.cos(t * 31 + k) * 0.006 * (1 - t)); }));
        if (tok !== play.token) return res;
        if (!play.online) await this.layout();
        continue;
      }
      if (e.type === 'bid') { this.writeSlate(); continue; }
      if (e.type === 'reveal') {
        sfx.notify && sfx.notify();
        const keep = G.last; G.last = null; // lift the cups first, then count
        await this.layout();
        if (tok !== play.token) return res;
        G.last = keep; await wait(450);
        if (tok !== play.token) return res;
        await this.layout();
      }
    }
    return res;
  },
  score() {
    const G = GAMES.dudo, n = seatLabels(G, G.SEATS.slice(0, G.n));
    return G.count.map((x, s) => [n[s], x]).concat([`dice · round ${G.roundNo}`]);
  },
};
