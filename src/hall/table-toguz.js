// Toguz Korgool at the table: your nine holes are the row nearest you, numbered 1 to 9 from your left, and your
// kazan is the nearer of the two in the middle. Stones are sown one at a time (the trace from the rules); a
// tuzdyk is marked with a ring in its owner's colour.
const TOGUZ_P = {
  camW: 1.0, camD: 0.56, camElev: 66, ringScale: 0.9,
  intro() { return 'Your nine holes are the row nearest you, and your kazan the nearer trough in the middle. Sow from a hole; land last on the Scribe\'s side to make an even number and take it. More than 81 stones wins. ' + this.prompt(); },
  prompt: () => 'Choose one of your glowing holes to sow.',
  setup(ex) {
    const G = GAMES.toguz;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.pitMeshes = ex.group.userData.pits;
    if (!ex.stones) { ex.stones = Array.from({ length: 162 }, (_, k) => { const s = tgStone(k); ex.group.add(s); return s; }); }
    if (!ex.tuzMarks) { ex.tuzMarks = [tgTuzMark(0), tgTuzMark(1)]; ex.tuzMarks.forEach(m => ex.group.add(m)); }
    this.at = Array.from({ length: 20 }, () => []);
    let k = 0;
    const put = (i, n) => { for (let j = 0; j < n; j++) { const s = ex.stones[k++]; s.visible = true; this.at[i].push(s); s.position.copy(this.slot(i, j)); } };
    for (let i = 0; i < 18; i++) put(i, G.p[i]);
    put(18, G.kazan[0]); put(19, G.kazan[1]);
    for (; k < 162; k++) ex.stones[k].visible = false;
    this.marks();
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.stones || []).forEach(s => { s.visible = false; }); (ex.tuzMarks || []).forEach(m => { m.visible = false; }); },
  marks() { const G = GAMES.toguz; [0, 1].forEach(pl => { const m = this.ex.tuzMarks[pl], t = G.tuz[pl]; m.visible = t >= 0; if (t >= 0) { const p = tgHole(t); m.position.set(p.x, G.surface + 0.002, p.z); m.scale.set(1, 1.25, 1); } }); },
  // Where the k-th stone in a hole (a loose spiral, heaped in layers) or a kazan (rows along the trough) lies.
  slot(i, k) {
    const y0 = GAMES.toguz.surface + 0.005;
    if (i >= 18) {
      const b = tgKazan(i - 18), per = 40, layer = Math.floor(k / per), j = k % per;
      return V3(b.x + ((j % 20) - 9.5) * 0.037 + (layer % 2) * 0.012, y0 + layer * 0.009, b.z + (((j / 20) | 0) - 0.5) * 0.02);
    }
    const p = tgHole(i), per = 9, layer = Math.floor(k / per), j = k % per, a = j * 2.39996 + layer * 1.1, rr = Math.min(0.03, 0.0105 * Math.sqrt(j + 0.4));
    return V3(p.x + Math.cos(a) * rr, y0 + layer * 0.01, p.z + Math.sin(a) * rr * 1.2);
  },
  seedWord: ['stone', 'stones'],
  pits: () => { const G = GAMES.toguz; return [...G.p.map((n, i) => ({ ...tgHole(i), n, rx: TG_DX / 2, rz: 0.06 })), ...G.kazan.map((n, pl) => ({ ...tgKazan(pl), n, rx: 0.4, rz: 0.03 }))]; },
  meshesFor(m) { return [this.pitMeshes[m.hole]]; },
  ringFor(m) { const p = tgHole(m.hole); return V3(p.x, GAMES.toguz.surface, p.z); },
  async play(m) {
    const G = GAMES.toguz, tok = play.token, res = G.apply(m);
    let hand = [];
    for (const [i, n] of res.trace) {
      if (tok !== play.token) return res;
      if (n === 0) { hand = hand.concat(this.at[i].splice(0)); continue; }
      while (this.at[i].length < n && hand.length) { const s = hand.shift(); this.at[i].push(s); await hop(s, this.slot(i, this.at[i].length - 1), hand.length > 12 ? 0.06 : 0.11, 0.035); }
    }
    this.marks();
    return res;
  },
  score: () => { const G = GAMES.toguz; return [['You', G.kazan[0]], ['Scribe', G.kazan[1]], 'in the kazan · 82 wins']; },
};
