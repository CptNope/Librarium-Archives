  /* -------------------------------------------------------------------- Liubo
     "Six sticks", the great board game of Han China. Its rules are lost, so
     this table plays a reconstruction of our own, built on what the sources
     keep: six pieces a side moved by throws of six sticks (the Mawangdui set);
     a piece that reaches a certain place stood on end as an "owl"; two "fish"
     in the "water" at the centre of the board, caught for tokens, and six
     tokens to win (the Book of Ancient Bo, as quoted in the Jin dynasty); and
     pieces killing one another (Lien-sheng Yang's reconstruction).
     The route is ours: sixteen stations, the board's twelve T, L and V marks
     and the four circles between, visited in a ring. Station 0 is the T at
     the visitor's side of the water, and the ring runs clockwise (seen from
     above): T, L, V, circle, and on to the next T. You enter at station 0, the
     Scribe at station 8, its opposite T. */
  const LB_P = { 1: 6 / 64, 2: 15 / 64, 3: 20 / 64, 4: 15 / 64, 5: 6 / 64, 6: 2 / 64 }; // chances of each throw
  const LB_N = 16, LB_START = [0, 8];
  const lbIsT = s => s % 4 === 0;
  const LIUBO = {
    id: 'liubo', name: 'Liubo', dice: true, sticks: 6, first: 0, N: LB_N, START: LB_START, isT: lbIsT, extraNote: '',
    variants: [{ id: '6', label: 'Six fish to win' }, { id: '3', label: 'Three fish (a short game)' }], variant: '6', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '3' ? '3' : '6'; },
    get target() { return +this.variant; },
    rules: [
      'The rules of Liubo are lost. This table plays a reconstruction of our own, built on the few things the sources say; it is a guess, like every Liubo played today.',
      'Pieces travel a ring of sixteen stations: the board\'s T, L and V marks and the four circles between them, taken in turn round the board. You have six pale pieces and enter at the T on your side of the water; the Scribe has six black ones and enters at the T across from you. Both go the same way round.',
      'Throw six sticks and count the marked sides: 1 to 6 count as many, and none counts 6 too. Each throw moves one of your pieces that many stations: bring a piece onto the board (your T is the first station) or move one already on it.',
      'Two pieces never share a station: a piece may pass over others but not land on one.',
      'A piece that comes all the way round to your T again is stood on end there, as an "owl" (a throw that would take it further ends there). Owls go on round the ring.',
      'An owl may land on one of the Scribe\'s pieces and kill it: the piece goes back off the board to start again, owl or not. Nothing is killed on a T, at the edge of the water, and an ordinary piece kills nothing.',
      'An owl that ends its move on any of the four T marks, at the edge of the water, catches a fish: take a token. The fish goes back into the water at once.',
      'You must move if you can. The first to take six tokens wins (or three, for a short game, under Options).'
    ],
    source: 'A reconstruction of our own. The six pieces and six sticks follow the Mawangdui set; the owl, the fish in the water and the six tokens follow the Book of Ancient Bo, as quoted by Zhang Zhan; killing follows Lien-sheng Yang (1947). The route, the throws, entering, which pieces kill and where owls fish are our choices. More than a thousand bamboo slips of rules from the Haihun tomb, reported in 2019, may one day say how it was really played.',
    init() {
      this.pc = [0, 1].map(() => Array.from({ length: 6 }, () => ({ at: -1, steps: 0, owl: false })));
      this.tokens = [0, 0]; this.kills = [0, 0]; this.throws = 0; this.over = null;
    },
    roll() { const f = Array.from({ length: 6 }, () => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n || 6 }; },
    rollName(r) { return r.faces.some(f => f) ? String(r.value) : 'no marked side: 6'; },
    // Who stands on station s: { pl, k } or null.
    who(s) { for (const pl of [0, 1]) { const k = this.pc[pl].findIndex(p => p.at === s); if (k >= 0) return { pl, k }; } return null; },
    // Where piece p of pl would end after v stations, and whether it is then stood up as an owl.
    dest(pl, p, v) {
      if (p.at < 0) return { to: (LB_START[pl] + v - 1) % LB_N, steps: v, owl: false };
      if (p.owl) return { to: (p.at + v) % LB_N, steps: p.steps + v, owl: true };
      if (p.steps + v > LB_N) return { to: LB_START[pl], steps: LB_N + 1, owl: true, rise: true }; // round to its own T: stood on end
      return { to: (p.at + v) % LB_N, steps: p.steps + v, owl: false };
    },
    legal(pl, value) {
      if (this.over) return [];
      const out = [], waiting = this.pc[pl].findIndex(p => p.at < 0);
      this.pc[pl].forEach((p, k) => {
        if (p.at < 0 && k !== waiting) return; // the pieces off the board are all alike
        const d = this.dest(pl, p, value), o = this.who(d.to);
        if (o && (o.pl === pl || lbIsT(d.to) || !p.owl)) return; // only an owl kills, and never on a T, at the water's edge
        out.push({ pl, k, kind: p.at < 0 ? 'enter' : d.rise ? 'rise' : p.owl ? 'owl' : 'move', from: p.at, to: d.to, steps: d.steps, kill: o ? o.k : -1, fish: p.owl && lbIsT(d.to) });
      });
      return out;
    },
    // The stations a piece passes, for the table to hop it along.
    steps(m) {
      const out = [], start = m.from < 0 ? (LB_START[m.pl] + LB_N - 1) % LB_N : m.from;
      for (let s = start; s !== m.to;) { s = (s + 1) % LB_N; out.push(s); }
      return out;
    },
    apply(m) {
      const me = m.pl === 0, res = { note: '' }, opp = 1 - m.pl, p = this.pc[m.pl][m.k], notes = [];
      this.throws++;
      p.at = m.to; p.steps = m.steps; if (m.kind === 'rise') p.owl = true;
      if (m.kill >= 0) {
        const q = this.pc[opp][m.kill], wasOwl = q.owl;
        q.at = -1; q.steps = 0; q.owl = false; this.kills[m.pl]++; res.caps = [m.to];
        notes.push(me ? `You kill one of the Scribe's ${wasOwl ? 'owls' : 'pieces'}.` : `The Scribe kills one of your ${wasOwl ? 'owls' : 'pieces'}.`);
      }
      if (m.kind === 'rise') { notes.push(me ? 'Your piece comes round to your T and is stood on end: an owl.' : 'A Scribe\'s piece comes round and is stood on end: an owl.'); res.owl = true; }
      if (m.fish) {
        this.tokens[m.pl]++; res.fish = true;
        notes.push(me ? `Your owl catches a fish (${this.tokens[0]} of ${this.target}).` : `The Scribe's owl catches a fish (${this.tokens[1]} of ${this.target}).`);
        if (this.tokens[m.pl] >= this.target) this.over = { winner: m.pl, text: me ? `You took ${this.target} fish, against ${this.tokens[1]} for the Scribe.` : `The Scribe took ${this.target} fish, against your ${this.tokens[0]}.` };
      }
      if (!this.over && this.throws >= 600) {
        const [a, b] = this.tokens;
        this.over = { winner: a > b ? 0 : b > a ? 1 : -1, text: `After 300 throws each, you have ${a} fish and the Scribe ${b}.` };
      }
      res.note = notes.join(' ');
      return res;
    },
    extra() { return false; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    // The chance that side pl, throwing next, can land a piece on station s (to kill what stands there).
    reach(pl, s) {
      let p = 0;
      if (lbIsT(s)) return 0;
      for (const v of [1, 2, 3, 4, 5, 6]) if (this.pc[pl].some(q => q.owl && this.dest(pl, q, v).to === s)) p += LB_P[v];
      return p;
    },
    // The chance that side pl, throwing next, can catch a fish.
    fishing(pl) {
      let p = 0;
      for (const v of [1, 2, 3, 4, 5, 6]) if (this.pc[pl].some(q => { const s = (q.at + v) % LB_N, o = this.who(s); return q.owl && lbIsT(s) && !o; })) p += LB_P[v];
      return p;
    },
    // What the position is worth to pl, with mover to throw next.
    worth(pl, mover) {
      let v = 0;
      for (const side of [pl, 1 - pl]) {
        const sign = side === pl ? 1 : -1;
        let w = this.tokens[side] * 40;
        for (const q of this.pc[side]) {
          if (q.at < 0) continue;
          const val = q.owl ? 24 : 3 + q.steps * 0.9;
          w += val - (side === mover ? 0 : this.reach(1 - side, q.at) * val);
        }
        if (side === mover) w += this.fishing(side) * 40;
        v += sign * w;
      }
      return v;
    },
    ahead(pl, mover, depth) {
      let v = 0;
      for (const t of [1, 2, 3, 4, 5, 6]) {
        const ms = this.legal(mover, t);
        let best = mover === pl ? -Infinity : Infinity;
        if (!ms.length) best = depth > 1 ? this.ahead(pl, 1 - mover, depth - 1) : this.worth(pl, 1 - mover);
        for (const m of ms) {
          const was = this.snapshot(); this.apply(m);
          const w = this.over ? (this.over.winner === pl ? 1000 : this.over.winner < 0 ? 0 : -1000) : depth > 1 ? this.ahead(pl, 1 - mover, depth - 1) : this.worth(pl, 1 - mover);
          this.restore(was);
          if (mover === pl ? w > best : w < best) best = w;
        }
        v += LB_P[t] * best;
      }
      return v;
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      const lvl = LEVEL.name;
      if (lvl === 'gentle' && Math.random() < 0.4) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        const was = this.snapshot();
        this.apply(m);
        let v = this.over ? (this.over.winner === pl ? 1000 : this.over.winner < 0 ? 0 : -1000) : 0;
        if (lvl === 'gentle') v += (m.fish ? 20 : 0) + (m.kill >= 0 ? 8 : 0) + (m.kind === 'rise' ? 6 : 0);
        else if (lvl === 'sharp' && !this.over) v += this.ahead(pl, 1 - pl, 2);
        else v += this.worth(pl, 1 - pl);
        this.restore(was);
        v += Math.random() * pick(3, 0.6, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
    snapshot() { return [this.pc.map(a => a.map(p => Object.assign({}, p))), this.tokens.slice(), this.kills.slice(), this.throws, this.over]; },
    restore(s) { this.pc = s[0].map(a => a.map(p => Object.assign({}, p))); this.tokens = s[1].slice(); this.kills = s[2].slice(); this.throws = s[3]; this.over = s[4]; },
  };
