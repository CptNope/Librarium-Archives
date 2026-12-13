// Liubo at the table: pieces wait off the board on their owner's side, run the ring of sixteen stations, and stand
// on end as owls; an owl that fishes sends a fish leaping to it and back, and a counting rod is laid down.
const LIUBO_P = {
  camW: 0.74, camD: 0.82, camElev: 68,
  intro() { return 'This table plays a reconstruction of our own: Liubo\'s rules are lost. Throw the six sticks to bring a piece onto your T.'; },
  prompt() { return 'Throw the sticks.'; },
  choosePrompt: moves => (moves.length > 1 ? 'Pick a glowing piece, then its ring.' : 'Pick the glowing piece to move it.'),
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!ex.pieces) {
      const mats = LB_MATS();
      ex.pieces = {
        pc: [0, 1].map(pl => Array.from({ length: 6 }, () => { const o = lbPiece(pl, mats); ex.group.add(o); return o; })),
        fish: [0, 1].map(() => { const f = lbFish(); ex.group.add(f); return f; }),
        rods: [0, 1].map(() => Array.from({ length: 6 }, () => { const r = new THREE.Mesh(lbRodGeo, lbRodMat); r.rotation.x = Math.PI / 2; ex.group.add(r); return r; })),
      };
    }
    [...ex.pieces.pc.flat(), ...ex.pieces.fish].forEach(o => { o.visible = true; });
    ex.pieces.fish[0].position.set(-0.03, LB_Y + 0.006, 0.02); ex.pieces.fish[0].rotation.y = 0.4;
    ex.pieces.fish[1].position.set(0.035, LB_Y + 0.006, -0.025); ex.pieces.fish[1].rotation.y = 2.6;
    this.layout(true);
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) [...ex.pieces.pc.flat(), ...ex.pieces.fish, ...ex.pieces.rods.flat()].forEach(o => { o.visible = false; }); },
  // Where piece k of pl lies, and how it stands.
  place(pl, k) {
    const G = GAMES.liubo, p = G.pc[pl][k];
    if (p.at < 0) { const n = G.pc[pl].slice(0, k).filter(q => q.at < 0).length; return { at: V3((n - 2.5) * 0.05, TOP + 0.012, pl ? -0.37 : 0.37), owl: false }; }
    return { at: lbSpot(p.at).setY(LB_Y + (p.owl ? 0.017 : 0.012)), owl: p.owl };
  },
  stand(o, owl) { o.rotation.set(0, 0, owl ? Math.PI / 2 : 0); },
  rodAt: (pl, k) => V3((pl ? -1 : 1) * (0.37 + (k % 3) * 0.018), TOP + 0.004, (pl ? -1 : 1) * (0.18 + ((k / 3) | 0) * 0.13)),
  layout(instant) {
    const G = GAMES.liubo, jobs = [];
    G.pc.forEach((list, pl) => list.forEach((_, k) => {
      const o = this.ex.pieces.pc[pl][k], { at, owl } = this.place(pl, k);
      this.stand(o, owl);
      if (instant || o.position.distanceTo(at) < 1e-4) o.position.copy(at); else jobs.push(hop(o, at, 0.3, 0.05));
    }));
    this.ex.pieces.rods.forEach((rods, pl) => rods.forEach((r, k) => { r.visible = k < Math.min(6, G.tokens[pl]); r.position.copy(this.rodAt(pl, k)); }));
    return Promise.all(jobs);
  },
  meshesFor(m) { return [this.ex.pieces.pc[m.pl][m.k]]; },
  ringFor(m) { return lbSpot(m.to); },
  fromFor(m) { return this.meshesFor(m)[0].position.clone(); },
  ringTone: m => (m.kill >= 0 ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.liubo, tok = play.token, o = this.meshesFor(m)[0], steps = G.steps(m), owl = G.pc[m.pl][m.k].owl;
    const res = G.apply(m);
    for (const s of steps.slice(0, -1)) {
      if (tok !== play.token) return res;
      await hop(o, lbSpot(s).setY(LB_Y + (owl ? 0.017 : 0.012)), 0.13, 0.03);
    }
    if (tok !== play.token) return res;
    await hop(o, lbSpot(m.to).setY(LB_Y + (owl ? 0.017 : 0.012)), 0.16, 0.035);
    if (res.owl) { await tween(0.3, t => { o.rotation.z = t * Math.PI / 2; o.position.y = LB_Y + 0.012 + t * 0.005; }); }
    if (res.fish) { // a fish leaps from the water to the owl, and back
      const f = this.ex.pieces.fish[G.tokens[m.pl] % 2], home = f.position.clone();
      await hop(f, lbSpot(m.to).setY(LB_Y + 0.04), 0.3, 0.06);
      if (tok !== play.token) return res;
      await hop(f, home, 0.3, 0.06);
    }
    await this.layout(false);
    return res;
  },
  score: () => { const G = GAMES.liubo; return [['You', G.tokens[0]], ['Scribe', G.tokens[1]], `fish of ${G.target}`]; },
};
