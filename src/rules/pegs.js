  /* ---------------------------------------------------------- Peg Solitaire
   * The French court's puzzle of the 1690s, for one player. Holes are on a 7 x 7 grid, index r*7+c, row 0 the far
   * side; the English board is the cross of 33 holes, the French adds the four holes at the inner corners (37).
   * b[i] is -1 off the board, 0 an empty hole, 1 a peg. A move jumps a peg over a neighbour, along a row or a
   * column, into an empty hole beyond, and the peg jumped over is taken off. */
  const PG_N = 7;
  const pgOn = (variant, r, c) => r >= 0 && c >= 0 && r < PG_N && c < PG_N && ((r >= 2 && r <= 4) || (c >= 2 && c <= 4) || (variant === 'french' && (r === 1 || r === 5) && (c === 1 || c === 5)));
  const PG_START = { english: 24, french: 10 }; // the hole left empty at the start: the centre (English); (1, 3) (French)
  const PG_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  let pgDead = null; // positions the search knows lead nowhere, for this game's board (kept off the engine, so undo and saves never copy it)
  const PG_POW = Array.from({ length: PG_N * PG_N }, (_, i) => 2 ** i);
  // A solution for each board from its starting hole, worked out once by the search below (Hint follows it while the
  // board is still on its way; off it, Hint searches afresh). English ends in the centre; French at (5, 3).
  const PG_BOOK = {
    english: [[10, 24], [15, 17], [2, 16], [4, 2], [17, 15], [14, 16], [18, 4], [20, 18], [23, 9], [2, 16], [21, 23], [23, 9], [25, 11], [4, 18], [27, 25], [25, 11], [37, 23], [28, 30], [30, 16], [9, 23], [23, 25], [32, 18], [11, 25], [34, 32], [31, 33], [46, 32], [25, 39], [44, 46], [46, 32], [33, 31], [38, 24]],
    french: [[8, 10], [11, 9], [22, 8], [8, 10], [17, 15], [3, 17], [14, 16], [17, 15], [19, 17], [24, 10], [28, 14], [14, 16], [23, 9], [2, 16], [33, 19], [12, 26], [31, 33], [29, 31], [33, 19], [20, 18], [25, 11], [4, 18], [44, 30], [46, 32], [31, 33], [34, 32], [45, 31], [31, 33], [40, 26], [27, 25], [25, 11], [11, 9], [9, 23], [23, 37], [36, 38]],
  };
  const PEGS = {
    id: 'pegs', name: 'Peg Solitaire', dice: false, solo: true, first: 0,
    variants: [{ id: 'english', label: 'English board, 33 holes' }, { id: 'french', label: 'French board, 37 holes' }], variant: 'english', variantLabel: 'Board',
    setVariant(id) { this.variant = id === 'french' ? 'french' : 'english'; },
    get followPrompt() { return this.prompt0(); },
    get start() { return PG_START[this.variant]; },
    rules: [
      'A puzzle for one. Every hole has a peg but one: on the English board of 33 holes the centre is empty; on the French board of 37, the hole in the middle of the second row.',
      'A move jumps one peg over a peg next to it, along a row or a column (never diagonally), into an empty hole just beyond. The peg jumped over is taken off the board. Pick a peg, then the hole it lands in; a peg with one jump goes at once.',
      'Go on until no peg can jump. Leave a single peg and you have solved it; on the English board, a single peg in the centre is the classic finish. Hint shows a move that can still lead to one peg, when one can.',
      'The French board cannot be solved to one peg from an empty centre, which is why it starts with another hole empty.'
    ],
    source: 'The rules as the Mercure galant gave them in August 1697, the first known description in print, on the boards still sold today. Choosing the French board\'s starting hole, Undo and Hint are the hall\'s.',
    init() {
      this.b = Array.from({ length: PG_N * PG_N }, (_, i) => (pgOn(this.variant, (i / PG_N) | 0, i % PG_N) ? 1 : -1));
      this.b[this.start] = 0; this.moves = 0; this.toMove = 0; this.over = null; pgDead = null;
    },
    get left() { return this.b.filter(v => v === 1).length; },
    prompt0() { return `${this.left} pegs left. Pick a peg to jump.`; },
    jumps(b, out) {
      for (let i = 0; i < b.length; i++) {
        if (b[i] !== 1) continue;
        const r = (i / PG_N) | 0, c = i % PG_N;
        for (const [dr, dc] of PG_DIRS) {
          const r2 = r + 2 * dr, c2 = c + 2 * dc;
          if (r2 < 0 || c2 < 0 || r2 >= PG_N || c2 >= PG_N) continue;
          const over = (r + dr) * PG_N + c + dc, to = r2 * PG_N + c2;
          if (b[over] === 1 && b[to] === 0) out.push({ from: i, over, to });
        }
      }
      return out;
    },
    legal(pl) {
      if (this.over || pl !== 0) return [];
      const out = this.jumps(this.b, []).map(m => Object.assign({ pl, kind: 'jump', caps: [m.over] }, m));
      if (out.length) out.push({ pl, kind: 'giveup', label: 'Give up' });
      return out;
    },
    apply(m) {
      if (m.kind === 'giveup') { this.finish(true); return { note: '' }; }
      this.b[m.from] = 0; this.b[m.over] = 0; this.b[m.to] = 1; this.moves++;
      if (!this.jumps(this.b, []).length) this.finish(false);
      return { note: '', caps: [m.over] };
    },
    finish(gaveUp) {
      const n = this.left, centre = n === 1 && this.b[24] === 1;
      if (n === 1) this.over = { winner: 0, title: centre ? 'Solved, in the centre' : 'Solved', text: `One peg left${centre ? ', in the centre hole: the classic finish' : ''}, after ${this.moves} jumps.` };
      else this.over = { winner: 1, title: gaveUp ? 'Put away for now' : 'No jump left', text: `${n} pegs left${gaveUp ? '' : ', and none can jump'}. ${n <= 3 ? 'Close: two or three left is good going.' : 'Undo a few jumps and try another way, or start again.'}` };
    },
    passTurn() { return 0; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    /* Hint: a jump that can still lead to a single peg (in the centre on the English board, if that can still be
     * done), found by searching ahead and remembering positions already known to fail. A search that runs too
     * long gives up and falls back to a jump toward the middle. */
    solve(b, wantCentre, budget) {
      // Positions are kept as numbers, a bit for each hole with a peg (49 bits fit a double exactly), updated as
      // pegs jump, so a position is looked up without building a string.
      const dead = pgDead || (pgDead = [new Set(), new Set()]), seen = dead[wantCentre ? 1 : 0], P2 = PG_POW;
      let key = 0, nodes = 0;
      for (let i = 0; i < b.length; i++) if (b[i] === 1) key += P2[i];
      const go = left => {
        if (left === 1) return !wantCentre || b[24] === 1 ? [] : null;
        if (seen.has(key)) return null;
        if (++nodes > budget) throw new Error('budget');
        for (const m of this.jumps(b, [])) {
          b[m.from] = 0; b[m.over] = 0; b[m.to] = 1; key += P2[m.to] - P2[m.from] - P2[m.over];
          const rest = go(left - 1);
          b[m.from] = 1; b[m.over] = 1; b[m.to] = 0; key -= P2[m.to] - P2[m.from] - P2[m.over];
          if (rest) return [m].concat(rest);
        }
        seen.add(key);
        return null;
      };
      try { return go(b.filter(v => v === 1).length); } catch (e) { return undefined; }
    },
    aiPlan(pl = 0) {
      const ms = this.legal(0).filter(m => m.kind === 'jump');
      if (!ms.length) return this.legal(0);
      // Still on the book's way? Then its next jump.
      const at = this.b.join(''), book = PG_BOOK[this.variant], w = Array.from({ length: PG_N * PG_N }, (_, i) => (pgOn(this.variant, (i / PG_N) | 0, i % PG_N) ? 1 : -1));
      w[this.start] = 0;
      for (const [from, to] of book) {
        if (w.join('') === at) { const m = ms.find(x => x.from === from && x.to === to); if (m) return [m]; }
        w[from] = 0; w[(from + to) / 2] = 0; w[to] = 1;
      }
      const b = this.b.slice(), budget = 150000;
      let path = this.variant === 'english' ? this.solve(b, true, budget) : null;
      if (!path) path = this.solve(b, false, budget);
      if (path && path.length) return [ms.find(m => m.from === path[0].from && m.to === path[0].to)];
      // No way to one peg (or too long to find): the jump that leaves the most jumps open, toward the middle.
      const d = i => Math.abs(((i / PG_N) | 0) - 3) + Math.abs((i % PG_N) - 3);
      const score = m => { b[m.from] = 0; b[m.over] = 0; b[m.to] = 1; const n = this.jumps(b, []).length; b[m.from] = 1; b[m.over] = 1; b[m.to] = 0; return n * 4 - d(m.to); };
      return [ms.reduce((a, m) => (score(m) > score(a) ? m : a))];
    },
  };
