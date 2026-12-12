// Puluc at the table: the road runs across the mat, your house at the left. A tower is drawn as its stones stacked,
// prisoners at the bottom; the dead lie in a row behind the house of the side that killed them.
const PL_H = 0.0125; // one stone's height in a tower
const PULUC_P = {
  camW: 1.15,
  intro() { return 'Your pale stones wait in your house at the left. Throw the kernels to bring one out onto the road.'; },
  prompt() { return 'Throw the kernels.'; },
  choosePrompt: moves => (moves.length > 1 ? 'Pick a glowing stone, then its ring.' : 'Pick the glowing stone to move it.'),
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!ex.pieces) ex.pieces = GAMES.puluc.pc.map(p => { const m = plStone(p.pl); ex.group.add(m); return m; });
    ex.pieces.forEach(m => { m.visible = true; });
    this.layout(true);
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => { m.visible = false; }); },
  y: () => GAMES.puluc.surface + 0.006,
  // Where every stone lies now.
  spots() {
    const G = GAMES.puluc, y = this.y(), out = new Map(), inHouse = [0, 0], dead = [0, 0];
    for (const s of G.st) s.pcs.forEach((k, i) => out.set(k, V3(plSpace(s.pos), y + i * PL_H, 0)));
    G.pc.forEach((p, k) => {
      if (p.at === 'house') out.set(k, plHouseSpot(p.pl, inHouse[p.pl]++).setY(y));
      else if (p.at === 'dead') { const killer = 1 - p.pl, n = dead[p.pl]++; out.set(k, V3(plSpace(killer ? 10 : 0) + (n - 2) * 0.034, y, 0.2)); }
    });
    return out;
  },
  layout(instant) {
    const jobs = [];
    for (const [k, to] of this.spots()) { const m = this.ex.pieces[k]; if (instant || m.position.distanceTo(to) < 1e-4) m.position.copy(to); else jobs.push(hop(m, to, 0.3, 0.04)); }
    return Promise.all(jobs);
  },
  at(p) { return V3(plSpace(p), this.y(), 0); },
  meshesFor(m) { return [this.ex.pieces[m.piece]]; },
  ringFor(m) { return this.at(m.to); },
  fromFor(m) { return m.kind === 'enter' ? this.ex.pieces[m.piece].position.clone() : this.at(m.from); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.puluc, tok = play.token;
    // The stones that move: a new one, a whole tower, or (freeing one of yours) the part of a tower from m.piece up.
    const t = m.kind === 'split' ? G.st.find(x => x.pcs.includes(m.piece)) : null, s = m.kind === 'enter' || t ? null : G.stackOf(m.piece);
    const pcs = t ? t.pcs.slice(t.pcs.indexOf(m.piece)) : s ? s.pcs.slice() : [m.piece];
    const meshes = pcs.map(k => this.ex.pieces[k]), base = meshes.map(x => x.position.y - this.y());
    const steps = G.steps(m), res = G.apply(m);
    // The stack is carried along the road, one space a hop; then everything settles where the rules put it.
    for (const p of steps.slice(0, -1)) {
      if (tok !== play.token) return res;
      await Promise.all(meshes.map((x, i) => hop(x, this.at(p).setY(this.y() + base[i] + PL_H * 2), 0.15, 0.03)));
    }
    if (tok !== play.token) return res;
    await this.layout(false);
    return res;
  },
  score: () => { const G = GAMES.puluc; return [['You', G.killed[0]], ['Scribe', G.killed[1]], 'stones killed']; },
};
