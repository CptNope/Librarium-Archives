// Sungka at the table: your seven holes are the near row, sown from right to left into your store at the left end;
// the shells travel one at a time along the rules' trace, relays and all. Burnt holes, in match play, are charred.
const SUNGKA_P = {
  camW: 1.08, camD: 0.42, camElev: 64, ringScale: 0.8,
  intro() { return 'Your seven holes are the near row, and your store is the big hole at the left end. Sow clockwise from any of your holes: a last shell in your store moves again, in a full hole sows on, in an empty hole of yours takes the hole opposite. ' + this.prompt(); },
  // (In the opening both scoop at once: the first to choose names a hole, and the other answers it.)
  prompt() {
    const G = GAMES.sungka;
    if (!G.opening) return 'Choose one of your glowing holes to sow.';
    return G.openPick ? 'The other side has chosen its hole, unseen. Choose yours, and you both sow at once; whoever finishes first moves next.' : 'You both start at once: choose the hole you will scoop. The other side chooses its own without seeing yours, then you both sow together, and whoever finishes first moves next.';
  },
  choosePrompt() { return this.prompt(); },
  setup(ex) {
    const G = GAMES.sungka;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.pitMeshes = ex.group.userData.pits;
    if (!ex.shells) ex.shells = Array.from({ length: 98 }, (_, k) => { const s = suShell(k); ex.group.add(s); return s; });
    if (!ex.burnt) ex.burnt = Array.from({ length: 16 }, () => { const b = suBurnt(); b.visible = false; ex.group.add(b); return b; });
    this.at = Array.from({ length: 16 }, () => []);
    let k = 0;
    for (let i = 0; i < 16; i++) for (let j = 0; j < Math.max(0, G.p[i]); j++) { const s = ex.shells[k++]; s.visible = true; this.at[i].push(s); s.position.copy(this.slot(i, j)); }
    for (; k < 98; k++) ex.shells[k].visible = false;
    this.marks();
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.shells || []).forEach(s => { s.visible = false; }); (ex.burnt || []).forEach(b => { b.visible = false; }); },
  marks() { const G = GAMES.sungka; for (let i = 0; i < 16; i++) { const b = this.ex.burnt[i], p = suHole(i); b.visible = G.p[i] < 0; b.position.set(p.x, G.surface + 0.001, p.z); } },
  // Where the k-th shell lies: a loose spiral in a hole, heaped in layers; an oval heap in a store.
  slot(i, k) {
    const p = suHole(i), y0 = GAMES.sungka.surface + 0.005;
    if (p.store) { const per = 14, layer = Math.floor(k / per), j = k % per, a = j * 2.39996 + layer, r = Math.min(0.046, 0.012 * Math.sqrt(j + 0.5)); return V3(p.x + Math.cos(a) * r, y0 + layer * 0.008, p.z + Math.sin(a) * r * 1.4); }
    const per = 8, layer = Math.floor(k / per), j = k % per, a = j * 2.39996 + layer * 1.1, r = Math.min(0.025, 0.009 * Math.sqrt(j + 0.4));
    return V3(p.x + Math.cos(a) * r, y0 + layer * 0.009, p.z + Math.sin(a) * r);
  },
  seedWord: ['shell', 'shells'],
  pits: () => GAMES.sungka.p.map((n, i) => { const h = suHole(i); return { x: h.x, z: h.z, n, r: h.store ? 0.07 : SU_DX / 2 }; }),
  meshesFor(m) { return m.pit >= 0 ? [this.pitMeshes[m.pit]] : []; },
  // (No ring or last-move mark for a hole chosen in the opening: it is chosen unseen.)
  ringFor(m) { if (m.open || !(m.pit >= 0)) return null; const p = suHole(m.pit); return V3(p.x, GAMES.sungka.surface, p.z); },
  async play(m) {
    const G = GAMES.sungka, tok = play.token, res = G.apply(m);
    // One hand, or in the opening two, sowing a shell each in turn (the trace says whose hand).
    const hands = [[], []];
    for (const [i, n, q] of res.trace) {
      if (tok !== play.token) return res;
      const hand = hands[q || 0];
      if (n <= 0) { hand.push(...this.at[i].splice(0)); continue; }
      // A refill can take shells out of a store (the count goes down): lift the extras into the hand.
      if (this.at[i].length > n) { hand.push(...this.at[i].splice(n)); continue; }
      while (this.at[i].length < n && hand.length) { const s = hand.shift(); this.at[i].push(s); await hop(s, this.slot(i, this.at[i].length - 1), hand.length > 12 || q !== undefined ? 0.05 : 0.09, 0.03); }
    }
    this.marks();
    return res;
  },
  score: () => { const G = GAMES.sungka; return [['You', G.p[7]], ['Scribe', G.p[15]], G.variant === 'match' ? `in store · round ${G.round}` : 'in store']; },
};
