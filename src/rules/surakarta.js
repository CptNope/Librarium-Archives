  /* -------------------------------------------------------------- Surakarta
     The Javanese game of loops, named after the city in Central Java: a 6 x 6
     grid of points, index r*6+c, row 0 nearest the visitor. The two circuits
     are the inner (rows and columns 1 and 4) and the outer (2 and 3); each
     runs along its four lines and round the four corner loops that join them.
     A circuit is listed as the 24 points it passes in order (the points where
     its lines cross come twice), each marked when the way to it from the one
     before goes round a loop. */
  const SK_N = 6;
  const skCircuit = (a, z) => { // the lines a (rows and columns a) and z = 5 - a, joined by loops at the corners
    const out = [], at = (r, c) => r * SK_N + c;
    const lines = [[k => at(a, k)], [k => at(k, z)], [k => at(z, SK_N - 1 - k)], [k => at(SK_N - 1 - k, a)]];
    for (const [pt] of lines) for (let k = 0; k < SK_N; k++) out.push({ p: pt(k), loop: k === 0 });
    return out;
  };
  const SK_CIRCUITS = [skCircuit(1, 4), skCircuit(2, 3)];
  const SK_QUIET = 80; // half-moves without a capture before the game is called
  const SURAKARTA = {
    id: 'surakarta', name: 'Surakarta', dice: false, first: 0, N: SK_N,
    rules: [
      'The board is a grid of 6 by 6 points. You have twelve pale pieces on the two rows nearest you; the Scribe has twelve dark ones on the far two. You move first.',
      'A move is one step in any of the eight directions, along a line or diagonally, to an empty neighbouring point.',
      'Captures travel the circuits. Each circuit runs along two rows and two columns and round the loops at the corners: the small loops join the inner lines, the large loops the outer ones. A capturing piece sets off along a circuit through its own point, either way, and runs along it over empty points (even its own, and even the same point twice) until it meets a piece. If that piece is the Scribe\'s and the run went round at least one loop, the piece is taken and yours stands in its place.',
      'A run may not jump over any piece, and a capture is never forced.',
      'Take all twelve of the Scribe\'s pieces to win. If 40 moves each pass with no capture, the game is called: whoever has more pieces left wins, and the same number is a draw.'
    ],
    source: 'The rules as first published in France in 1970 and given by R. C. Bell and others since. A game that stalls is called by agreement, the side with more pieces winning; the 40 moves each without a capture that call it here are our choice.',
    init() { this.b = Array.from({ length: SK_N * SK_N }, (_, i) => (i < 12 ? 1 : i >= 24 ? 2 : 0)); this.quiet = 0; this.over = null; },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    // Every capture a piece on from can make: one route to each piece it can take (the shortest found).
    runs(pl, from) {
      const me = pl + 1, out = new Map();
      for (const C of SK_CIRCUITS) {
        const L = C.length;
        for (let i = 0; i < L; i++) {
          if (C[i].p !== from) continue;
          for (const d of [1, -1]) {
            let j = i, loops = 0; const route = [];
            for (let step = 0; step < L; step++) {
              const nj = (j + d + L) % L;
              if (d > 0 ? C[nj].loop : C[j].loop) { loops++; route.push(-1); } // -1 marks going round a loop
              j = nj; const q = C[j].p; route.push(q);
              if (q === from || !this.b[q]) continue;
              if (this.b[q] !== me && loops && (!out.has(q) || out.get(q).length > route.length)) out.set(q, route.slice());
              break;
            }
          }
        }
      }
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      const me = pl + 1, caps = [], steps = [];
      for (let i = 0; i < SK_N * SK_N; i++) {
        if (this.b[i] !== me) continue;
        for (const [to, route] of this.runs(pl, i)) caps.push({ pl, from: i, to, caps: [to], route });
        const r = (i / SK_N) | 0, c = i % SK_N;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr, cc = c + dc;
          if ((dr || dc) && rr >= 0 && rr < SK_N && cc >= 0 && cc < SK_N && !this.b[rr * SK_N + cc]) steps.push({ pl, from: i, to: rr * SK_N + cc });
        }
      }
      return caps.concat(steps);
    },
    apply(m) {
      const res = { note: '' };
      this.b[m.to] = this.b[m.from]; this.b[m.from] = 0;
      if (m.caps) {
        this.quiet = 0; res.caps = [m.to];
        const loops = m.route.filter(q => q < 0).length;
        if (loops > 1) res.note = m.pl === 0 ? `Round ${loops} loops, and you take it.` : `The Scribe's piece runs round ${loops} loops to take yours.`;
      } else this.quiet++;
      const left = this.count(1 - m.pl);
      if (!left) this.over = { winner: m.pl, text: m.pl === 0 ? 'You have taken all twelve of the Scribe\'s pieces.' : 'The Scribe has taken all twelve of your pieces.' };
      else if (this.quiet >= SK_QUIET) {
        const a = this.count(0), z = this.count(1);
        this.over = { winner: a > z ? 0 : z > a ? 1 : -1, text: `Forty moves each without a capture: the game is called with ${a} of your pieces against ${z} of the Scribe's.` };
      }
      return res;
    },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move left.' : 'The Scribe has no move left.' };
      return null;
    },
    ended() { return !!this.over; },
    final() { return this.over; },
    snapshot() { return [this.b.slice(), this.quiet, this.over]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.over = s[2]; },
    // Search: captures first, so the cut-offs come sooner; captures are the noisy moves played out at the end.
    turns(pl) { return this.legal(pl).map(m => [m]); },
    noisy(pl) { const me = pl + 1, out = []; for (let i = 0; i < SK_N * SK_N; i++) if (this.b[i] === me) for (const [to, route] of this.runs(pl, i)) out.push([{ pl, from: i, to, caps: [to], route }]); return out; },
    noisyDepth: 4,
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : this.over.winner < 0 ? 0 : -1000 - depth;
      if (!this.count(pl)) return -1000 - depth;
      return null;
    },
    // Pieces count most; then the captures each side has ready (the side to move can make its own at once), and
    // pieces on the circuits, where they can capture and be captured, over the four corners, where they can do neither.
    evaluate(pl) {
      let v = (this.count(pl) - this.count(1 - pl)) * 100;
      let mine = 0, theirs = 0;
      for (let i = 0; i < SK_N * SK_N; i++) {
        if (!this.b[i]) continue;
        const n = this.runs(this.b[i] - 1, i).size;
        if (this.b[i] === pl + 1) mine += n; else theirs += n;
      }
      return v + mine * 6 - theirs * 9;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 6); },
  };
