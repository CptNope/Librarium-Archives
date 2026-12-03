// Zohn Ahl: each awl stands beside its stone (yours on the inside of the circle, the Scribe's on the outside, so
// both show on one stone); the staves fall on the ahl stone; each side's counting sticks lie at its own corner.
const ZOHNAHL_P = {
  camW: 1.2, camD: 0.72,
  intro() { return `You play red. Both awls start beside the creek nearest you: yours goes round to the left, the Scribe's to the right. Each side has ${GAMES.zohnahl.cnt[0]} counters. ` + this.prompt(); },
  prompt: () => 'Throw the staves when you are ready.',
  setup(ex) {
    const G = GAMES.zohnahl, y = G.surface;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.awls || this.awls[0].parent !== ex.group) {
      this.awls = [0, 1].map(pl => { const a = zaAwl(pl); ex.group.add(a); return a; });
      this.staves = [0, 1, 2, 3].map(k => { const s = zaStave(k === 3); ex.group.add(s); return s; });
      this.sticks = Array.from({ length: 16 }, () => { const s = new THREE.Mesh(zaStickGeo, zaStickMat); s.rotation.x = Math.PI / 2; ex.group.add(s); return s; });
    }
    [...this.awls, ...this.staves].forEach(m => { m.visible = true; });
    G.seatList().forEach(pl => this.awls[pl].position.copy(this.local(pl, G.pos[pl][0])));
    this.layStaves([0, 0, 0, 0], true);
    this.laySticks();
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    [...(this.awls || []), ...(this.staves || []), ...(this.sticks || [])].forEach(m => { m.visible = false; });
  },
  local(pl, k) { const at = zaAt(pl, k, ZA_R - 0.035 + pl * 0.07); at.y = GAMES.zohnahl.surface; return at; },
  staveSpot(k) { return V3(-0.04 + k * 0.026, this.ex.group.userData.ahlTop + 0.004, (k % 2) * 0.012 - 0.006); },
  layStaves(faces, instant) {
    this.staves.forEach((s, k) => { s.position.copy(this.staveSpot(k)); s.rotation.set(0, 0.25 - k * 0.09 + (instant ? 0 : (Math.random() - 0.5) * 0.3), faces[k] ? 0 : Math.PI); });
  },
  async throwStaves(faces) {
    const tok = play.token;
    await Promise.all(this.staves.map((s, k) => {
      const to = this.staveSpot(k), spin = (Math.random() - 0.5) * 4, from = V3(0.1 - k * 0.02, to.y + 0.15, 0.3);
      return tween(0.55 + k * 0.04, t => {
        s.position.lerpVectors(from, to, t); s.position.y = to.y + Math.sin(t * Math.PI) * 0.06 * (1 - t) + (1 - t) * 0.12;
        s.rotation.set(0, spin * (1 - t) + 0.25 - k * 0.09, (faces[k] ? 0 : Math.PI) + (1 - t) * 8);
      });
    }));
    if (tok === play.token) this.layStaves(faces);
  },
  laySticks() {
    const G = GAMES.zohnahl; let i = 0;
    for (const pl of [0, 1]) for (let k = 0; k < G.cnt[pl]; k++) { const s = this.sticks[i++], at = zaStickSpot(pl, k); s.visible = true; s.position.set(at.x, G.surface + at.y, at.z); }
    for (; i < this.sticks.length; i++) this.sticks[i].visible = false;
  },
  meshesFor(m) { return [this.awls[m.pl]]; },
  ringFor(m) { return this.local(m.pl, m.to); },
  fromFor(m) { return this.local(m.pl, m.from); },
  async play(m) {
    const G = GAMES.zohnahl, tok = play.token, awl = this.awls[m.pl];
    if (m.faces) await this.throwStaves(m.faces);
    for (const k of G.steps(m)) {
      if (tok !== play.token) return {};
      const back = k === 1 && m.lose;
      await hop(awl, this.local(m.pl, k), back ? 0.45 : 0.13, back ? 0.1 : 0.03);
    }
    const res = G.apply(m);
    for (const o of res.moved) { if (tok !== play.token) return res; await hop(this.awls[o.pl], this.local(o.pl, G.pos[o.pl][0]), 0.45, 0.1); }
    this.laySticks();
    return res;
  },
  score() { const G = GAMES.zohnahl; return [['You', G.cnt[0]], ['Scribe', G.cnt[1]], 'counters']; },
};
