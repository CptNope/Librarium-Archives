  /* ------------------------------------------------------- Sixteen Soldiers
   * Sholo guti ("sixteen pieces") of Bangladesh, the war game (hēwākam keliya) Henry Parker found in Ceylon, and
   * cows and leopards in India: an alquerque square of 5 x 5 points with a triangle on two opposite sides, 37 points.
   * Points 0-24 the square (r * 5 + c, row 0 nearest you); 25-30 your triangle (25-27 its row next to the square,
   * left to right, 28-30 its base); 31-36 the Scribe's (31-33 next to the square, 34-36 its base). The triangles'
   * sides and middle line run on from the square's lines, so pieces move and jump in and out of them. */
  const SX_N = 37, SX_CAP = 120;
  const SX_LINES = (() => {
    const L = [];
    for (let r = 0; r < 5; r++) L.push([0, 1, 2, 3, 4].map(c => r * 5 + c));
    for (let c = 0; c < 5; c++) L.push(c === 2 ? [29, 26, 2, 7, 12, 17, 22, 32, 35] : [0, 1, 2, 3, 4].map(r => r * 5 + c));
    L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
    L.push([28, 25, 2, 8, 14], [30, 27, 2, 6, 10], [10, 16, 22, 33, 36], [14, 18, 22, 31, 34]); // the triangles' sides, through the square
    L.push([25, 26, 27], [28, 29, 30], [31, 32, 33], [34, 35, 36]);
    return L;
  })();
  const SX_ADJ = Array.from({ length: SX_N }, () => []), SX_JUMP = Array.from({ length: SX_N }, () => []);
  for (const l of SX_LINES) for (let k = 0; k < l.length; k++) {
    if (k + 1 < l.length) { SX_ADJ[l[k]].push(l[k + 1]); SX_ADJ[l[k + 1]].push(l[k]); }
    if (k + 2 < l.length) { SX_JUMP[l[k]].push([l[k + 1], l[k + 2]]); SX_JUMP[l[k + 2]].push([l[k + 1], l[k]]); }
  }
  // How far each point lies toward the Scribe's side: triangle base -2 ... the Scribe's base 6.
  const SX_ROW = Array.from({ length: SX_N }, (_, i) => (i < 25 ? (i / 5) | 0 : i < 28 ? -1 : i < 31 ? -2 : i < 34 ? 5 : 6));
  const SHOLO = {
    id: 'sholo', name: 'Sixteen Soldiers', dice: false, first: 0, ADJ: SX_ADJ, LINES: SX_LINES,
    rules: [
      'The board is an alquerque square with a triangle on two opposite sides. You have sixteen soldiers, on the two rows of the square nearest you and your triangle; the Scribe has sixteen opposite. The middle row starts empty. You move first.',
      'On your turn, move one soldier along a line to the next empty point, in any direction, forward, sideways or back. Diagonals run only through some points, and the triangles\' lines join the square\'s.',
      'Or take: jump one of your soldiers over an enemy soldier next to it, along a line, to the empty point just beyond, and remove the soldier jumped. From there you may jump again, taking another, as long as you can, and stop whenever you like. Taking is never compulsory. A turn is a move or a take, not both.',
      'Take all sixteen of the Scribe\'s soldiers to win. A player left with no move loses; after sixty moves each without a take, the game is drawn.'
    ],
    source: 'Sixteen soldiers as Wikipedia gives it, after Henry Parker\'s Ancient Ceylon (1909) and the Bangla Academy: the board, sixteen pieces each, moves in any direction, jumps that may go on, taking never compulsory, all taken to win. The starting points (each side\'s two rows and triangle, the middle row empty) are as the game is usually set out. The loss for a player with no move and the draw after sixty moves each without a take are our house rules.',
    init() {
      this.b = new Int8Array(SX_N);
      for (let i = 0; i < 10; i++) this.b[i] = 1; for (let i = 25; i < 31; i++) this.b[i] = 1;
      for (let i = 15; i < 25; i++) this.b[i] = 2; for (let i = 31; i < 37; i++) this.b[i] = 2;
      this.quiet = 0; this.over = null;
    },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    // Every chain of jumps for the soldier at `from`: [path of points landed on, soldiers taken].
    chains(pl, from) {
      const out = [], b = this.b, foe = 2 - pl;
      const go = (at, path, caps) => {
        for (const [over, to] of SX_JUMP[at]) {
          if (b[over] !== foe || b[to]) continue;
          b[over] = 0; const p = path.concat([to]), c = caps.concat([over]);
          out.push([p, c]); go(to, p, c); b[over] = foe;
        }
      };
      b[from] = 0; go(from, [], []); b[from] = pl + 1;
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      const out = [], b = this.b, me = pl + 1;
      for (let i = 0; i < SX_N; i++) {
        if (b[i] !== me) continue;
        for (const j of SX_ADJ[i]) if (!b[j]) out.push({ pl, from: i, to: j });
        const best = new Map();
        for (const [path, caps] of this.chains(pl, i)) { const to = path[path.length - 1], o = best.get(to); if (!o || caps.length > o.caps.length) best.set(to, { pl, from: i, to, path, caps, cap: caps.length }); }
        for (const m of best.values()) out.push(m);
      }
      return out;
    },
    apply(m) {
      const b = this.b, me = m.pl === 0, res = { note: '' };
      b[m.to] = b[m.from]; b[m.from] = 0;
      if (m.caps && m.caps.length) {
        for (const c of m.caps) b[c] = 0;
        this.quiet = 0; res.caps = m.caps.slice();
        const n = m.caps.length, left = this.count(1 - m.pl);
        res.note = me ? `You take ${n === 1 ? 'a soldier' : `${n} soldiers`} (the Scribe has ${left} left).` : `The Scribe takes ${n === 1 ? 'one of your soldiers' : `${n} of your soldiers`} (you have ${left} left).`;
        if (!left) this.over = { winner: m.pl, text: me ? 'You have taken all sixteen of the Scribe\'s soldiers.' : 'The Scribe has taken all sixteen of your soldiers.' };
      } else this.quiet++;
      return res;
    },
    steps(m) { return m.path || [m.to]; },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move left.' : 'The Scribe has no move left.' };
      if (this.quiet >= SX_CAP) return { winner: -1, text: 'Sixty moves each without a take. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.over]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.over = s[2]; },
    turns(pl) { return this.legal(pl).sort((a, b) => (b.cap || 0) - (a.cap || 0)).map(m => [m]); },
    noisy(pl) { return this.legal(pl).filter(m => m.cap).sort((a, b) => b.cap - a.cap).map(m => [m]); },
    noisyDepth: 3,
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : -1000 - depth;
      if (this.quiet >= SX_CAP) return 0;
      return null;
    },
    // Soldiers most of all; then soldiers that could be taken next move (each counted once), and going forward.
    hanging(pl) {
      const b = this.b, me = pl + 1, foe = 2 - pl, hit = new Uint8Array(SX_N); let n = 0;
      for (let i = 0; i < SX_N; i++) if (b[i] === foe) for (const [over, to] of SX_JUMP[i]) if (b[over] === me && !b[to] && !hit[over]) { hit[over] = 1; n++; }
      return n;
    },
    evaluate(pl) {
      const b = this.b, opp = 1 - pl;
      let s = (this.count(pl) - this.count(opp)) * 30 - this.hanging(pl) * 4 + this.hanging(opp) * 3;
      for (let i = 0; i < SX_N; i++) { const v = b[i]; if (!v) continue; const fwd = v === 1 ? SX_ROW[i] : 4 - SX_ROW[i]; s += (v === pl + 1 ? 1 : -1) * fwd * 1.2; }
      return s;
    },
    aiPlan(pl, depth) {
      if (!depth && LEVEL.name === 'gentle' && Math.random() < 0.2) { const ms = this.legal(pl); return [ms[(Math.random() * ms.length) | 0]]; }
      return bestPlan(this, pl, depth, 6);
    },
  };
