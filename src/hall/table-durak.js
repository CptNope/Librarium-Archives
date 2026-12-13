// Durak round a table, the seats evenly spaced (rtSeat, build-whist.js). Every card on the table has a place the
// state names: hands round the edge (yours face up), the attack in a row across the middle with each beating card
// laid over the card it beat, the talon across its turned-up trump at the left, and the discards face down at the
// right. sync() moves every card to its place; cards that leave the game go to the discard heap.
const dkSeat = seat => rtSeat(seat, GAMES.durak.n);
const DURAK_P = {
  camW: 1.12, camD: 0.92, camElev: 62,
  intro() {
    const G = GAMES.durak, names = G.seatList().slice(1).map(s => G.who(s));
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    return `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][G.n]} players, six cards each: you and ${list}. ${DK_SUITS[G.trump][0].toUpperCase() + DK_SUITS[G.trump].slice(1)} are trumps. Don't be the last left holding cards. ` + this.prompt();
  },
  prompt() { return GAMES.durak.prompt0(ME()); },
  choosePrompt() { return GAMES.durak.prompt0(ME()); },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; (this.meshes ? [...this.meshes.values()] : []).forEach(m => ex.group.remove(m)); (this.backs || []).forEach(m => ex.group.remove(m));
    this.meshes = new Map(); this.backs = []; this.heap = 0;
    this.sync(true);
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.meshes ? [...this.meshes.values()] : []).forEach(m => ex.group.remove(m)); (this.backs || []).forEach(m => ex.group.remove(m)); this.meshes = null; this.backs = []; },
  y: () => GAMES.durak.surface + 0.001,
  card(c) { let m = this.meshes.get(c); if (!m) { m = crCard(c); m.position.copy(this.talonSpot(0)); this.ex.group.add(m); this.meshes.set(c, m); } return m; },
  talonSpot(k) { return V3(DK_TALON.x, this.y() + 0.003 + k * 0.0006, DK_TALON.z); },
  slot(k, n, def) { const x = (k - (n - 1) / 2) * 0.075; return def ? V3(x + 0.012, this.y() + 0.003, 0.085) : V3(x, this.y() + 0.001, 0.06); },
  // A heap of plain backs stands for the talon (its cards unknown) and the discards (out of the game).
  backsFor(want) {
    while (this.backs.length < want.length) { const b = crCard(-1); this.ex.group.add(b); this.backs.push(b); }
    this.backs.forEach((b, k) => { const w = want[k]; b.visible = !!w; if (w) { b.position.copy(w.at); b.rotation.set(0, w.ry, Math.PI); } });
  },
  sync(instant) {
    const G = GAMES.durak, me = ME(), jobs = [], seen = new Set();
    const go = (c, to, ry, up) => {
      const m = this.card(c); seen.add(c);
      const flipNow = (m.rotation.z !== 0) !== !up;
      m.rotation.y = ry;
      if (instant || m.position.distanceTo(to) < 1e-4) { m.position.copy(to); m.rotation.z = up ? 0 : Math.PI; return; }
      if (flipNow) tween(0.3, k => { m.rotation.z = up ? Math.PI * (1 - k) : Math.PI * k; });
      jobs.push(hop(m, to, 0.3, 0.03));
    };
    G.hands.forEach((h, s) => h.forEach((c, i) => go(c, rtHand(s, G.n, i, h.length, this.y()), rtYaw(s, G.n), s === me && c >= 0)));
    G.table.forEach((t, k) => { go(t.a, this.slot(k, G.table.length, false), (k % 2 ? 0.06 : -0.05), true); if (t.d !== null) go(t.d, this.slot(k, G.table.length, true), (k % 2 ? -0.1 : 0.12), true); });
    if (G.turnUp !== null) go(G.turnUp, V3(DK_TALON.x + 0.03, this.y(), DK_TALON.z), 0, true);
    // Cards gone from view are discards: off to the heap, then hidden.
    for (const [c, m] of this.meshes) if (!seen.has(c) && m.visible) {
      const k = this.heap++, to = V3(DK_DISCARD.x, this.y() + k * 0.0004, DK_DISCARD.z);
      if (instant) m.visible = false; else jobs.push(hop(m, to, 0.32, 0.03).then(() => { m.visible = false; }));
    }
    const want = [];
    for (let k = 0; k < Math.min(G.talon.length, 24); k++) want.push({ at: this.talonSpot(k + 1), ry: Math.PI / 2 });
    for (let k = 0; k < Math.min(G.discard.length, 30); k++) want.push({ at: V3(DK_DISCARD.x, this.y() + k * 0.0004, DK_DISCARD.z), ry: 0.3 + k * 0.37 });
    this.backsFor(want);
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'throw' || m.kind === 'beat') && m.seat === ME() ? [this.meshes.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.durak, tok = play.token, res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'attack' || e.type === 'beat') sfx.card();
      if (e.type === 'pickup' || e.type === 'discard') await wait(600);
    }
    if (tok !== play.token) return res;
    await this.sync(false);
    return res;
  },
  score() {
    const G = GAMES.durak, n = seatLabels(G, G.SEATS.slice(0, G.n));
    return G.hands.map((h, s) => [n[s], h.length]).concat([`cards · talon ${G.talon.length + (G.turnUp !== null ? 1 : 0)} · ${DK_SUITS[G.trump]} trumps`]);
  },
};
const DK_SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
