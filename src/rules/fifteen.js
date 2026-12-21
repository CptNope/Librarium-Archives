  /* ------------------------------------------------------- The Fifteen Puzzle
   * The craze of 1880: fifteen numbered blocks in a tray of sixteen squares, the sixteenth empty. Slide a block
   * next to the gap into it; bring the blocks into order, 1 to 15 in rows with the gap at the bottom right. t[i] is
   * the block in square i (row r = i >> 2, 0 the far row, column i & 3), 0 the gap. Half of all scrambles cannot be
   * solved; the table deals only those that can (an even permutation with the gap's row counted, as Johnson and
   * Story proved in 1879). */
  const FF_GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
  const ffMd = (t) => { let d = 0; for (let i = 0; i < 16; i++) { const v = t[i]; if (v) d += Math.abs((i >> 2) - ((v - 1) >> 2)) + Math.abs((i & 3) - ((v - 1) & 3)); } return d; };
  const ffNb = i => [i - 4, i + 4, (i & 3) ? i - 1 : -1, (i & 3) < 3 ? i + 1 : -1].filter(j => j >= 0 && j < 16);
  // Can the blocks in t be brought to order? Inversions plus the gap's row from the bottom: an odd total solves.
  function ffSolvable(t) {
    let inv = 0; const a = t.filter(Boolean);
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) inv++;
    const rowFromBottom = 4 - (t.indexOf(0) >> 2);
    return (inv + rowFromBottom) % 2 === 1;
  }
  /* A way home: weighted A* on the Manhattan distance (fast, not always the shortest). Returns the squares the gap
   * moves to, in order, or null when the budget runs out. */
  function ffSolve(t0, budget = 150000, w = 2.4) {
    const key = t => t.join(','), start = t0.slice(), open = [[w * ffMd(start), 0, start, start.indexOf(0), null]], seen = new Map([[key(start), null]]);
    let n = 0;
    const push = x => { open.push(x); let i = open.length - 1; while (i) { const p = (i - 1) >> 1; if (open[p][0] <= open[i][0]) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
    const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < open.length && open[l][0] < open[m][0]) m = l; if (r < open.length && open[r][0] < open[m][0]) m = r; if (m === i) break; [open[m], open[i]] = [open[i], open[m]]; i = m; } } return top; };
    while (open.length && n++ < budget) {
      const [, g, t, z, back] = pop();
      if (!ffMd(t)) { const path = []; let b = back, cur = t; while (b) { path.unshift(cur.indexOf(0)); cur = b.t; b = b.back; } return path; }
      for (const j of ffNb(z)) {
        const u = t.slice(); u[z] = u[j]; u[j] = 0; const k = key(u);
        if (seen.has(k)) continue; seen.set(k, true);
        push([g + 1 + w * ffMd(u), g + 1, u, j, { t, back }]);
      }
    }
    return null;
  }
  const FIFTEEN = {
    id: 'fifteen', name: 'The Fifteen Puzzle', dice: false, solo: true, first: 0,
    variants: [{ id: 'craze', label: 'A full scramble' }, { id: 'easy', label: 'A light scramble' }], variant: 'craze', variantLabel: 'Deal',
    setVariant(id) { this.variant = id === 'easy' ? 'easy' : 'craze'; },
    rules: [
      'Fifteen numbered blocks lie in a tray of sixteen squares, with one square empty. Slide a block next to the gap into it.',
      'Bring the blocks into order: 1 to 4 along the far row, then 5 to 8, 9 to 12, and 13, 14, 15 with the gap at the bottom right.',
      'Click a block beside the gap to slide it.',
      'Half of all the ways to put the blocks in the tray cannot be solved: swap any two blocks of a solved tray and no sliding will ever undo it. That was the craze\'s cruel joke. This table only deals trays that can be solved.'
    ],
    source: 'The puzzle as Matthias Rice of Boston sold it from December 1879, the Gem Puzzle: "Place the blocks in the box irregularly, then move until in regular order"; invented by Noyes Palmer Chapman, the postmaster of Canastota, New York (Slocum and Sonneveld, The 15 Puzzle, 2006). Which trays can be solved was proved by Johnson and Story in the American Journal of Mathematics in 1879. Dealing only solvable trays, the light scramble, Undo and Hint are the hall\'s.',
    get followPrompt() { return this.prompt0(); },
    init() {
      let t;
      if (this.variant === 'easy') { // a short random walk back from home: about twenty slides away
        t = FF_GOAL.slice(); let z = 15, prev = -1;
        for (let k = 0; k < 24; k++) { const ns = ffNb(z).filter(j => j !== prev); const j = ns[(Math.random() * ns.length) | 0]; t[z] = t[j]; t[j] = 0; prev = z; z = j; }
        if (!ffMd(t)) { t[15] = t[14]; t[14] = 0; }
      } else {
        do { t = FF_GOAL.slice(); for (let i = 15; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [t[i], t[j]] = [t[j], t[i]]; } } while (!ffSolvable(t) || !ffMd(t));
      }
      this.t = t; this.moves = 0; this.over = null; this.path = null;
    },
    get gap() { return this.t.indexOf(0); },
    get placed() { return this.t.filter((v, i) => v && v === FF_GOAL[i]).length; },
    prompt0() { return `${this.placed} of 15 blocks in place, after ${this.moves} slide${this.moves === 1 ? '' : 's'}. Click a block beside the gap.`; },
    legal(pl) {
      if (this.over || pl !== 0) return [];
      const out = ffNb(this.gap).map(from => ({ pl, from, to: this.gap, block: this.t[from] }));
      out.push({ pl, kind: 'giveup', label: 'Give up' });
      return out;
    },
    apply(m) {
      if (m.kind === 'giveup') { this.over = { winner: 1, title: 'Put away for now', text: `${this.placed} of 15 blocks in place after ${this.moves} slides.` }; return { note: '' }; }
      this.t[m.to] = this.t[m.from]; this.t[m.from] = 0; this.moves++;
      if (this.path && this.path[0] === m.from) this.path.shift(); else this.path = null; // still on the way Hint found?
      if (!ffMd(this.t)) this.over = { winner: 0, title: 'In regular order', text: `All fifteen blocks in order after ${this.moves} slides.` };
      return { note: '' };
    },
    passTurn() { return 0; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    snapshot() { return [this.t.slice(), this.moves, this.over]; },
    restore(s) { this.t = s[0].slice(); this.moves = s[1]; this.over = s[2]; this.path = null; },
    solvable: ffSolvable, solve: ffSolve, GOAL: FF_GOAL,
    // Hint: the next slide on a way home, found once and followed while the tray stays on it.
    aiPlan(pl = 0) {
      const ms = this.legal(0);
      if (!this.path || !this.path.length) this.path = ffSolve(this.t) || ffSolve(this.t, 150000, 5); // a greedier search when the first runs out
      const go = this.path && this.path[0];
      const m = ms.find(x => x.from === go);
      if (m) return [m];
      // No way found in time: the slide that brings the blocks nearest home.
      const near = x => { const u = this.t.slice(); u[x.to] = u[x.from]; u[x.from] = 0; return ffMd(u); };
      return [ms.filter(x => x.kind !== 'giveup').reduce((a, b) => (near(b) < near(a) ? b : a))];
    },
  };
