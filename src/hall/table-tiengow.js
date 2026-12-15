// Tien Gow round Ma Diao's lacquered table. Each player's eight tiles lie in a row before them, their length
// toward the player; yours face up, the others' face down. A play goes to the middle in front of its player, face
// up or (thrown away) face down; a trick goes to its winner's pile at their right. Click a tile to lead it or to
// play it (a single that can win is played face up, any other face down); a set is led, or beats, by its button.
// Online the table is laid out from your seat; others' tiles come as backs.
const TIENGOW_P = {
  camW: 0.86, camD: 0.7, camElev: 60,
  intro() { const G = GAMES.tiengow; return `Hand ${G.handNo} of ${G.hands4()}. ` + this.prompt(); },
  prompt() { return GAMES.tiengow.prompt0(ME()); },
  choosePrompt() { return GAMES.tiengow.prompt0(ME()); },
  y: () => GAMES.tiengow.surface,
  // A place toward a seat: across (lx) and out from the middle (lz), turned to that seat's side of the table.
  at(seat, lx, lz, h = 0) { const r = wsRel(seat), a = -r * Math.PI / 2; return V3(lx * Math.cos(a) + lz * Math.sin(a), this.y() + TG_H / 2 + h, -lx * Math.sin(a) + lz * Math.cos(a)); },
  yaw: seat => -wsRel(seat) * Math.PI / 2,
  edge: seat => (wsRel(seat) % 2 ? 0.42 : 0.33),
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.token || this.token.parent !== ex.group) { this.token = mdBankerToken(); ex.group.add(this.token); }
    this.redeal();
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    for (const m of this.all || []) ex.group.remove(m);
    if (this.token) ex.group.remove(this.token);
    this.all = []; this.mesh = new Map(); this.token = null;
  },
  tile(t) { let m = this.mesh.get(t); if (!m) { m = tgTile(t); this.ex.group.add(m); this.all.push(m); this.mesh.set(t, m); } m.visible = true; return m; },
  handAt(seat, i, n) { return this.at(seat, (i - (n - 1) / 2) * (seat === ME() ? 0.031 : 0.027), this.edge(seat)); },
  pileAt(seat, k) { return this.at(seat, 0.22, this.edge(seat) - 0.06, k * TG_H); },
  // A play in the trick: its tiles side by side before its player; one thrown away lies further out, face down.
  playAt(seat, j, n, up) { return this.at(seat, (j - (n - 1) / 2) * 0.027 + (up ? 0 : 0.09), up ? 0.13 : 0.17, up ? 0 : 0.0005); },
  lie(m, seat, up) { m.rotation.set(0, this.yaw(seat), up ? 0 : Math.PI); },
  redeal() {
    const G = GAMES.tiengow;
    for (const m of this.all || []) this.ex.group.remove(m);
    this.all = []; this.mesh = new Map(); this.piles = [0, 0, 0, 0];
    for (let s = 0; s < 4; s++) this.layHand(s, true);
    for (const p of G.trick) p.tiles.forEach((t, j) => { const m = this.tile(t); m.position.copy(this.playAt(p.seat, j, p.up ? p.tiles.length : G.k, p.up)); this.lie(m, p.seat, p.up); });
    // Tricks already taken, as piles of backs (a game picked up part way).
    for (let s = 0; s < 4; s++) for (let k = 0; k < G.tricks[s]; k++) { const m = this.tile(-1000 - s * 40 - k); m.position.copy(this.pileAt(s, k)); this.lie(m, s, false); }
    this.token.position.copy(this.at(G.banker, -0.22, this.edge(G.banker) - 0.06, 0)); this.token.position.y = this.y() + 0.004;
  },
  layHand(seat, instant) {
    const G = GAMES.tiengow, h = G.hands[seat], jobs = [];
    h.forEach((t, i) => {
      const m = this.tile(t), to = this.handAt(seat, i, h.length);
      this.lie(m, seat, seat === ME() && t >= 0); // (with friends here, ME() is the seat holding the device)
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.18, 0.006));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) {
    if (m.seat !== ME()) return [];
    if (m.kind === 'down') return [this.mesh.get(m.tile)];
    if ((m.kind === 'lead' || m.kind === 'beat') && m.tiles.length === 1) return [this.mesh.get(m.tiles[0])];
    return [];
  },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.tiengow, tok = play.token, res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'play') {
        const p = G.trick.find(x => x.seat === e.seat) || (G.lastTrick && G.lastTrick.plays.find(x => x.seat === e.seat));
        const n = e.up ? e.tiles.length : G.k || e.tiles.length, base = e.up ? 0 : (p ? p.tiles.length - e.tiles.length : 0);
        sfx.card();
        await Promise.all(e.tiles.map((t, j) => { const mt = this.tile(t); this.lie(mt, e.seat, e.up); return hop(mt, this.playAt(e.seat, base + j, n, e.up), 0.28, 0.04); }));
        if (tok !== play.token) return res;
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(900); if (tok !== play.token) return res;
        const s = e.winner, jobs = [];
        e.tiles.forEach(t => { const mt = this.tile(t), k = this.piles[s]++; jobs.push(hop(mt, this.pileAt(s, k), 0.3, 0.03).then(() => this.lie(mt, s, false))); });
        await Promise.all(jobs);
        if (tok !== play.token) return res;
        this.token.position.copy(this.at(G.banker, -0.22, this.edge(G.banker) - 0.06, 0)); this.token.position.y = this.y() + 0.004;
      }
    }
    return res;
  },
  score() {
    const G = GAMES.tiengow, n = seatLabels(G, ['You', 'West', 'North', 'East']);
    return [[n[0], G.score[0]], [n[3], G.score[3]], [n[2], G.score[2]], [n[1], G.score[1]], `hand ${G.handNo} of ${G.hands4()} · banker ${G.banker === ME() ? 'you' : G.who(G.banker)} · tricks ${[0, 3, 2, 1].map(s => G.tricks[s]).join('–')}`];
  },
};
