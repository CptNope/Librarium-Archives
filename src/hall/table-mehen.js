// Mehen at the table: marbles run the serpent's coils from the tail, at the front of the board, to the head at its
// centre. Waiting marbles sit beside the tail; marbles home ring the head; the lions sleep in the head until woken.
const MEHEN_P = {
  camW: 1.2, camD: 0.92, camElev: 66,
  intro() { return 'This table plays a reconstruction of our own: Mehen\'s rules are lost. Your pale marbles wait by the serpent\'s tail; throw the sticks to bring one on.'; },
  prompt() { return 'Throw the sticks.'; },
  choosePrompt: moves => (moves.some(m => m.kind === 'lion') && moves.length > 1 ? 'Pick a glowing marble, or your lion to pounce.' : moves.length > 1 ? 'Pick a glowing marble, then its ring.' : 'Pick the glowing piece to move it.'),
  setup(ex) {
    const G = GAMES.mehen;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!ex.pieces || ex.pieces.m[0].length !== G.N) {
      if (ex.pieces) [...ex.pieces.m.flat(), ...ex.pieces.L].forEach(o => ex.group.remove(o));
      ex.pieces = { m: [0, 1].map(pl => Array.from({ length: G.N }, () => { const o = mnMarble(pl); ex.group.add(o); return o; })), L: [0, 1].map(pl => { const o = mnLion(pl); o.scale.setScalar(1.15); ex.group.add(o); return o; }) };
    }
    ex.pieces.m.flat().forEach(o => { o.visible = true; });
    this.layout(true);
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) [...ex.pieces.m.flat(), ...ex.pieces.L].forEach(o => { o.visible = false; }); },
  // Where marble k of pl lies, by where the rules have it.
  marbleAt(pl, k) {
    const G = GAMES.mehen, p = G.pos[pl][k], before = G.pos[pl].slice(0, k);
    if (p === 0) return mnWaitSpot(pl, before.filter(x => x === 0).length).setY(TOP + 0.021);
    if (p === G.HEAD) return mnHomeSpot(pl, before.filter(x => x === G.HEAD).length);
    if (p < 0) return mnEatenSpot(1 - pl, before.filter(x => x < 0).length).setY(TOP + 0.021);
    return this.space(p).setY(MN_Y + 0.021);
  },
  space(s) { return s >= GAMES.mehen.HEAD ? V3(0, MN_Y + 0.004, 0) : V3(MN_SPOTS[s].x, MN_Y, MN_SPOTS[s].z); },
  lionAt(pl, at) { return at >= GAMES.mehen.HEAD ? V3((pl ? 1 : -1) * 0.028, MN_Y + 0.004, 0) : this.space(at); },
  // A lion faces the way it is going: toward the head (+1) along the body, or back toward the tail.
  face(L, at, dir) { if (at < GAMES.mehen.HEAD) L.rotation.y = MN_SPOTS[at].ang + (dir < 0 ? Math.PI : 0); },
  layout(instant) {
    const G = GAMES.mehen, jobs = [];
    const put = (o, to) => { if (instant || o.position.distanceTo(to) < 1e-4) o.position.copy(to); else jobs.push(hop(o, to, 0.32, 0.04)); };
    G.pos.forEach((list, pl) => list.forEach((_, k) => put(this.ex.pieces.m[pl][k], this.marbleAt(pl, k))));
    G.lion.forEach((L, pl) => {
      const o = this.ex.pieces.L[pl]; o.visible = !!L;
      if (L) { put(o, this.lionAt(pl, L.at)); this.face(o, L.at, L.dir); if (L.at >= G.HEAD) o.rotation.y = pl ? Math.PI : 0; }
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return [m.kind === 'lion' ? this.ex.pieces.L[m.pl] : this.ex.pieces.m[m.pl][m.k]]; },
  ringFor(m) {
    const G = GAMES.mehen;
    if (m.kind === 'lion') return this.lionAt(m.pl, m.to);
    if (m.kind === 'home') return mnHomeSpot(m.pl, G.home(m.pl));
    return this.space(m.to);
  },
  fromFor(m) { return this.meshesFor(m)[0].position.clone(); },
  ringTone: m => (m.kind === 'lion' ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.mehen, tok = play.token, o = this.meshesFor(m)[0];
    const steps = G.steps(m), L = m.kind === 'lion' ? G.lion[m.pl] : null, dir0 = L ? L.dir : 1;
    const res = G.apply(m);
    // The piece is carried along the coils a space a hop (a lion turning at an end walks back); then everything
    // settles where the rules put it: an eaten marble goes to the eater's side, and a lion woken in the head appears.
    let dir = dir0;
    for (const s of steps.slice(0, -1)) {
      if (tok !== play.token) return res;
      if (L) { this.face(o, s, dir); if (s <= 1 || s >= G.HEAD) dir = -dir; }
      await hop(o, (L ? this.lionAt(m.pl, s) : this.space(s).setY(MN_Y + 0.021)), 0.14, 0.03);
    }
    if (tok !== play.token) return res;
    if (res.lion) { const W = this.ex.pieces.L[m.pl]; W.position.copy(this.lionAt(m.pl, G.HEAD)); W.rotation.y = m.pl ? Math.PI : 0; W.visible = true; W.scale.setScalar(0.01); tween(0.4, t => W.scale.setScalar(0.01 + 1.14 * t)); }
    await this.layout(false);
    return res;
  },
  score: () => { const G = GAMES.mehen; return [['You', G.home(0)], ['Scribe', G.home(1)], `home of ${G.N}`]; },
};
