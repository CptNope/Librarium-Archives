  /* ------------------------------------------------------- Tangram
   * The seven-piece puzzle of China, in print by 1813 and a craze in Europe and America from 1817: two large
   * triangles, a medium one, two small ones, a square and a parallelogram, cut from one square. Lay all seven, without
   * overlapping, to fill a figure. Coordinates are in small-triangle legs (the square of all seven is 2√2 a side); a
   * piece lies at one of eight turns of 45° (k), the parallelogram also turned over (f). Each figure keeps one
   * solution, laid out by the hall's solver; any other way of filling it counts as well. */
  const TAN_BASE = { B: [[0, 0], [2, 0], [0, 2]], M: [[0, 0], [2, 0], [1, 1]], S: [[0, 0], [1, 0], [0, 1]], Q: [[0, 0], [1, 0], [1, 1], [0, 1]], P: [[0, 0], [1, 0], [2, 1], [1, 1]] };
  const TAN_PIECES = ['B', 'B', 'M', 'S', 'S', 'Q', 'P'];
  const TAN_NAME = { B: 'a large triangle', M: 'the medium triangle', S: 'a small triangle', Q: 'the square', P: 'the parallelogram' };
  const TAN_FIGS = [
    { id: 'square', label: 'The square', tilt: 45, sol: [["B",[[2,2],[0,2],[2,0]]],["B",[[2,2],[2,4],[0,2]]],["S",[[2,1],[2,0],[3,1]]],["Q",[[2,1],[3,1],[3,2],[2,2]]],["P",[[3,2],[3,3],[2,4],[2,3]]],["S",[[2,2],[3,2],[2,3]]],["M",[[3,3],[3,1],[4,2]]]] },
    { id: 'triangle', label: 'The triangle', tilt: -135, sol: [["B",[[2,0],[2,2],[0,0]]],["S",[[0,1],[0,0],[1,1]]],["Q",[[0,1],[1,1],[1,2],[0,2]]],["P",[[1,2],[1,3],[0,4],[0,3]]],["S",[[0,2],[1,2],[0,3]]],["M",[[1,3],[1,1],[2,2]]],["B",[[2,0],[4,0],[2,2]]]] },
    { id: 'rectangle', label: 'The rectangle', tilt: 0, sol: [["B",[[0,0],[2,0],[0,2]]],["B",[[2,2],[0,2],[2,0]]],["M",[[2,0],[4,0],[3,1]]],["S",[[2,1],[2,0],[3,1]]],["Q",[[2,1],[3,1],[3,2],[2,2]]],["P",[[4,0],[4,1],[3,2],[3,1]]],["S",[[4,2],[3,2],[4,1]]]] },
    { id: 'parallelogram', label: 'The parallelogram', tilt: 0, sol: [["B",[[2,0],[2,2],[0,0]]],["B",[[2,0],[4,0],[2,2]]],["S",[[3,2],[2,2],[3,1]]],["M",[[5,1],[3,1],[4,0]]],["Q",[[3,1],[4,1],[4,2],[3,2]]],["P",[[4,1],[5,1],[6,2],[5,2]]],["S",[[4,2],[4,1],[5,2]]]] },
    { id: 'trapezoid', label: 'The trapezoid', tilt: 0, sol: [["B",[[2,0],[2,2],[0,0]]],["M",[[2,0],[4,0],[3,1]]],["S",[[2,1],[2,0],[3,1]]],["Q",[[2,1],[3,1],[3,2],[2,2]]],["P",[[4,0],[4,1],[3,2],[3,1]]],["S",[[4,2],[3,2],[4,1]]],["B",[[4,0],[6,0],[4,2]]]] },
    { id: 'house', label: 'A house', tilt: 0, sol: [["B",[[1,2],[1,4],[-1,2]]],["B",[[2,0],[2,2],[0,0]]],["S",[[0,1],[0,0],[1,1]]],["Q",[[0,1],[1,1],[1,2],[0,2]]],["M",[[1,3],[1,1],[2,2]]],["P",[[2,2],[2,3],[1,4],[1,3]]],["S",[[2,2],[3,2],[2,3]]]] },
    { id: 'boat', label: 'A boat', tilt: 0, sol: [["B",[[1,1],[1,3],[-1,1]]],["M",[[2,1],[0,1],[1,0]]],["S",[[2,0],[2,1],[1,0]]],["B",[[1,1],[3,1],[1,3]]],["Q",[[2,0],[3,0],[3,1],[2,1]]],["P",[[3,0],[4,0],[5,1],[4,1]]],["S",[[3,1],[3,0],[4,1]]]] },
    { id: 'tower', label: 'A tower', tilt: 0, sol: [["B",[[1,0],[1,2],[-1,0]]],["B",[[0,3],[0,1],[2,3]]],["M",[[0,3],[2,3],[1,4]]],["Q",[[1,0],[2,0],[2,1],[1,1]]],["S",[[2,1],[2,2],[1,1]]],["P",[[2,3],[2,2],[1,1],[1,2]]],["S",[[2,0],[3,0],[2,1]]]] },
  ];
  const TAN_EPS = 1e-6;
  const tanR = n => Math.round(n * 1e6) / 1e6;
  const tanPoly = (t, k, f, x = 0, y = 0) => { const c = Math.cos(k * Math.PI / 4), s = Math.sin(k * Math.PI / 4); return TAN_BASE[t].map(([a, b]) => { if (f) a = -a; return [tanR(a * c - b * s + x), tanR(a * s + b * c + y)]; }); };
  const tanArea = p => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
  // The area two convex polygons share: clip one by the other (Sutherland-Hodgman), both counter-clockwise or not.
  const tanCCW = p => (p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) < 0 ? p.slice().reverse() : p);
  const tanCommon = (a, b) => {
    let out = tanCCW(a); const c = tanCCW(b);
    for (let i = 0; i < c.length && out.length; i++) {
      const [px, py] = c[i], [qx, qy] = c[(i + 1) % c.length], side = ([x, y]) => (qx - px) * (y - py) - (qy - py) * (x - px);
      const inp = out; out = [];
      for (let j = 0; j < inp.length; j++) {
        const A = inp[j], B = inp[(j + 1) % inp.length], sa = side(A), sb = side(B);
        if (sa >= -TAN_EPS) out.push(A);
        if ((sa > TAN_EPS && sb < -TAN_EPS) || (sa < -TAN_EPS && sb > TAN_EPS)) { const t = sa / (sa - sb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
      }
    }
    return out.length > 2 ? tanArea(out) : 0;
  };
  const tanSame = (a, b) => a.length === b.length && a.every(([x, y]) => b.some(([u, v]) => Math.abs(x - u) < 1e-4 && Math.abs(y - v) < 1e-4));
  const TANGRAM = {
    id: 'tangram', name: 'Tangram', dice: false, solo: true, first: 0,
    FIGS: TAN_FIGS, PIECES: TAN_PIECES, poly: tanPoly,
    variants: TAN_FIGS.map(f => ({ id: f.id, label: f.label })), variant: 'square', variantLabel: 'Figure',
    setVariant(id) { this.variant = TAN_FIGS.some(f => f.id === id) ? id : 'square'; },
    rules: [
      'Seven pieces cut from one square: two large triangles, a medium one, two small ones, a square and a parallelogram. Lay all seven to fill the dark figure on the board, with no piece over another and none outside it.',
      'Click a piece in the box to pick it up. Turn it with "Turn" (an eighth of a turn each time; the parallelogram can also be turned over), then click a ring to lay it where it fits. Rings show every place the piece fits as it is turned now.',
      'Click a piece on the figure to pick it up again. The figure is filled when all seven are down: any way of filling it counts.',
      'The square, the triangle, the rectangle, the parallelogram and the trapezoid are five of the thirteen convex figures that the seven pieces can make. The house, the boat and the tower are the hall\'s own.'
    ],
    source: 'The seven pieces as in the Chinese books of figures from 1813 and the European books of 1817 and after (Jerry Slocum, The Tangram Book, 2003, as summarised by the British Library and Wikipedia). The thirteen convex figures were found by Wang Fu Traing and Hsiung Chuan-Chih (1942). The figures here, picking up and turning, the rings and Hint are the hall\'s.',
    get fig() { return TAN_FIGS.find(f => f.id === this.variant) || TAN_FIGS[0]; },
    get followPrompt() { return this.prompt0(); },
    get down() { return this.placed.filter(Boolean).length; },
    init() { this.placed = Array(7).fill(null); this.or = TAN_PIECES.map(() => ({ k: 0, f: 0 })); this.hold = -1; this.moves = 0; this.over = null; },
    prompt0() {
      if (this.hold < 0) return `${this.down} of 7 pieces down. Click a piece to pick it up.`;
      return `Holding ${TAN_NAME[TAN_PIECES[this.hold]]}. Click a ring to lay it there, or turn it first.`;
    },
    held() { const i = this.hold, o = this.or[i]; return tanPoly(TAN_PIECES[i], o.k, o.f); },
    at(i) { const p = this.placed[i]; return p && tanPoly(TAN_PIECES[i], p.k, p.f, p.x, p.y); },
    // Does this polygon lie wholly in the figure, clear of every piece already down?
    fits(poly, skip = -1) {
      const a = tanArea(poly);
      let inside = 0; for (const [t, q] of this.fig.sol) inside += tanCommon(poly, q);
      if (Math.abs(inside - a) > 1e-5) return false;
      for (let j = 0; j < 7; j++) if (j !== skip && this.placed[j] && tanCommon(poly, this.at(j)) > 1e-5) return false;
      return true;
    },
    // Where a piece, turned as it is, fits: a corner of it on a corner of the figure's pieces or of a piece already down.
    places(i, k, f) {
      const t = TAN_PIECES[i], base = tanPoly(t, k, f), anchors = [];
      for (const [, q] of this.fig.sol) anchors.push(...q);
      this.placed.forEach((p, j) => { if (p) anchors.push(...this.at(j)); });
      const seen = new Set(), out = [];
      for (const [ax, ay] of anchors) for (const [vx, vy] of base) {
        const x = tanR(ax - vx), y = tanR(ay - vy), key = x + ',' + y;
        if (seen.has(key)) continue; seen.add(key);
        if (this.fits(base.map(([u, v]) => [u + x, v + y]))) out.push({ x, y });
      }
      return out;
    },
    legal(pl) {
      if (this.over || pl !== 0) return [];
      const out = [];
      for (let i = 0; i < 7; i++) if (i !== this.hold) out.push(this.placed[i] ? { pl, kind: 'lift', piece: i } : { pl, kind: 'hold', piece: i });
      if (this.hold >= 0) {
        const i = this.hold, o = this.or[i];
        for (const { x, y } of this.places(i, o.k, o.f)) out.push({ pl, kind: 'place', piece: i, x, y });
        out.push({ pl, kind: 'turn', label: 'Turn' });
        if (TAN_PIECES[i] === 'P') out.push({ pl, kind: 'flip', label: 'Turn over' });
      }
      out.push({ pl, kind: 'giveup', label: 'Give up' });
      return out;
    },
    apply(m) {
      if (m.kind === 'giveup') { this.over = { winner: 1, title: 'Put away for now', text: `${this.down} of 7 pieces down.` }; return { note: '' }; }
      if (m.kind === 'hold' || m.kind === 'lift') { this.placed[m.piece] = null; this.hold = m.piece; return { note: '' }; }
      if (m.kind === 'turn') { const o = this.or[this.hold]; o.k = (o.k + 1) % 8; return { note: '' }; }
      if (m.kind === 'flip') { const o = this.or[this.hold]; o.f = 1 - o.f; return { note: '' }; }
      const o = this.or[m.piece]; this.placed[m.piece] = { k: o.k, f: o.f, x: m.x, y: m.y }; this.hold = -1; this.moves++;
      if (this.down === 7) this.over = { winner: 0, title: `${this.fig.label}, filled`, text: `All seven pieces are down, in ${this.moves} placing${this.moves === 1 ? '' : 's'}.` };
      return { note: '' };
    },
    passTurn() { return 0; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    snapshot() { return JSON.stringify([this.placed, this.or, this.hold, this.moves, this.over]); },
    restore(s) { [this.placed, this.or, this.hold, this.moves, this.over] = JSON.parse(s); },
    /* Hint: a way to finish from here. Each piece already down must match a piece of a solution: the figure's own,
     * or one found by a short search from the pieces down. Then pick up a piece that has a place to go, turn it until
     * it matches, and lay it. If no solution keeps the pieces down, pick up one that is in the way. */
    solution() {
      const own = this.fig.sol.map(([t, q]) => ({ t, q }));
      const match = sol => { const used = new Set(); for (let i = 0; i < 7; i++) { if (!this.placed[i]) continue; const p = this.at(i), j = sol.findIndex((s, n) => !used.has(n) && s.t === TAN_PIECES[i] && tanSame(s.q, p)); if (j < 0) return null; used.add(j); } return used; };
      if (match(own)) return own;
      // A short search: lay the missing pieces, largest first, from the pieces down.
      const keep = this.placed.slice(), hold = this.hold, left = [0, 1, 2, 5, 6, 3, 4].filter(i => !this.placed[i]);
      let budget = 4000, found = null;
      const go = n => {
        if (found || budget-- <= 0) return;
        if (n === left.length) { found = this.placed.map((p, i) => ({ t: TAN_PIECES[i], q: this.at(i) })); return; }
        const i = left[n], t = TAN_PIECES[i], turns = t === 'Q' ? 2 : 8, flips = t === 'P' ? 2 : 1;
        for (let f = 0; f < flips; f++) for (let k = 0; k < turns; k++) for (const { x, y } of this.places(i, k, f)) {
          this.placed[i] = { k, f, x, y }; go(n + 1); this.placed[i] = null; if (found) return;
        }
      };
      go(0); this.placed = keep; this.hold = hold;
      return found;
    },
    aiPlan(pl = 0) {
      const ms = this.legal(0), find = f => ms.find(f);
      const sol = this.solution();
      if (!sol) { // something down is in the way: pick it up
        const i = this.placed.findIndex(p => p && !this.fig.sol.some(([t, q], n) => t === TAN_PIECES[this.placed.indexOf(p)] && tanSame(q, this.at(this.placed.indexOf(p)))));
        return [find(m => m.kind === 'lift' && m.piece === (i >= 0 ? i : this.placed.findIndex(Boolean))) || ms[ms.length - 1]];
      }
      const taken = new Set(); this.placed.forEach((p, i) => { if (p) taken.add(sol.findIndex((s, n) => !taken.has(n) && s.t === TAN_PIECES[i] && tanSame(s.q, this.at(i)))); });
      const free = sol.map((s, n) => n).filter(n => !taken.has(n));
      const slotFor = i => free.find(n => sol[n].t === TAN_PIECES[i]);
      if (this.hold < 0) { const i = [0, 1, 2, 6, 5, 3, 4].find(i => !this.placed[i] && slotFor(i) !== undefined); return [find(m => m.kind === 'hold' && m.piece === i)]; }
      const i = this.hold, n = slotFor(i), want = sol[n].q, cur = this.held();
      const off = want.map(([x, y]) => [x - cur[0][0], y - cur[0][1]]).find(([dx, dy]) => tanSame(cur.map(([u, v]) => [u + dx, v + dy]), want));
      if (off) { const x = tanR(off[0]), y = tanR(off[1]); return [find(m => m.kind === 'place' && Math.abs(m.x - x) < 1e-4 && Math.abs(m.y - y) < 1e-4) || find(m => m.kind === 'turn')]; }
      // Not turned right yet: turn over if a turn alone will never do, otherwise turn.
      if (TAN_PIECES[i] === 'P') { const o = this.or[i]; const ok = [0, 1, 2, 3, 4, 5, 6, 7].some(k => { const p = tanPoly('P', k, o.f); return want.some(([x, y]) => tanSame(p.map(([u, v]) => [u + x - p[0][0], v + y - p[0][1]]), want)); }); if (!ok) return [find(m => m.kind === 'flip')]; }
      return [find(m => m.kind === 'turn')];
    },
  };
