  /* ------------------------------------------------------- The Tower of Hanoi
   * Édouard Lucas's puzzle of 1883, sold as by "Professor N. Claus (of Siam)", an anagram of Lucas d'Amiens: three
   * pegs and a tower of discs, the largest at the bottom. Move the whole tower to the right-hand peg, one disc at a
   * time, never a larger disc on a smaller. pegs[k] lists the discs on peg k from the bottom, 1 the smallest. The
   * fewest moves for n discs is 2^n - 1; the box of 1883 had eight (255). */
  const HANOI = {
    id: 'hanoi', name: 'The Tower of Hanoi', dice: false, solo: true, first: 0,
    variants: [3, 4, 5, 6, 7, 8].map(n => ({ id: String(n), label: `${n} discs${n === 8 ? ' (1883)' : ''}` })), variant: '5', variantLabel: 'Discs',
    setVariant(id) { const n = +id; this.variant = n >= 3 && n <= 8 ? String(n) : '5'; },
    rules: [
      'A tower of discs stands on the left-hand peg, the largest at the bottom. Move the whole tower to the right-hand peg.',
      'Move one disc at a time: the top disc of any peg, onto another peg. Never put a disc on a smaller one.',
      'Click the top disc of a peg, then the ring on the peg it goes to. The counter shows your moves against the fewest possible: for n discs, 2 to the power n, less one.',
      'Lucas\'s box held eight discs: 255 moves at the least. His legend gave the priests of Brahma sixty-four discs of gold, and the world would end when they finished.'
    ],
    source: 'The rules and the legend as Édouard Lucas published them in Paris in 1883, as the work of "Professor N. Claus (of Siam), Mandarin of the College of Li-Sou-Stian" (an anagram of Lucas d\'Amiens), with eight discs; the English translation of the instructions by Paul K. Stockmeyer. Fewer discs, the move counter, Undo and Hint are the hall\'s.',
    get n() { return +this.variant; },
    get least() { return 2 ** this.n - 1; },
    get followPrompt() { return this.prompt0(); },
    init() { this.pegs = [Array.from({ length: this.n }, (_, i) => this.n - i), [], []]; this.moves = 0; this.over = null; },
    top(k) { const p = this.pegs[k]; return p.length ? p[p.length - 1] : 0; },
    prompt0() { return `${this.moves} move${this.moves === 1 ? '' : 's'}; the fewest is ${this.least}. Click a top disc, then the peg it goes to.`; },
    legal(pl) {
      if (this.over || pl !== 0) return [];
      const out = [];
      for (let from = 0; from < 3; from++) { const d = this.top(from); if (!d) continue; for (let to = 0; to < 3; to++) if (to !== from && (!this.top(to) || this.top(to) > d)) out.push({ pl, from, to, disc: d }); }
      out.push({ pl, kind: 'giveup', label: 'Give up' });
      return out;
    },
    apply(m) {
      if (m.kind === 'giveup') { this.over = { winner: 1, title: 'Put away for now', text: `${this.pegs[2].length} of ${this.n} discs on the right-hand peg after ${this.moves} moves.` }; return { note: '' }; }
      this.pegs[m.to].push(this.pegs[m.from].pop()); this.moves++;
      if (this.pegs[2].length === this.n) {
        const best = this.moves === this.least;
        this.over = { winner: 0, title: best ? 'Solved in the fewest moves' : 'Solved', text: `The tower of ${this.n} stands on the right-hand peg after ${this.moves} moves${best ? ', the fewest possible' : `; the fewest is ${this.least}`}.` };
      }
      return { note: '' };
    },
    passTurn() { return 0; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    snapshot() { return [this.pegs.map(p => p.slice()), this.moves, this.over]; },
    restore(s) { this.pegs = s[0].map(p => p.slice()); this.moves = s[1]; this.over = s[2]; },
    /* Hint: the next move of the shortest way home from wherever the discs stand. Put disc k on peg t: if it is
     * there, put the discs above it, k - 1, on t too; if not, first move k - 1 and everything smaller onto the third
     * peg, then move k. The largest disc not yet on the right-hand peg decides the first move. */
    where() { const at = []; this.pegs.forEach((p, k) => p.forEach(d => { at[d] = k; })); return at; },
    next() {
      const at = this.where();
      const go = (d, t) => { // the first move to bring discs 1..d onto peg t
        if (!d) return null;
        if (at[d] === t) return go(d - 1, t);
        const spare = 3 - at[d] - t, pre = go(d - 1, spare);
        return pre || { from: at[d], to: t, disc: d };
      };
      return go(this.n, 2);
    },
    aiPlan(pl = 0) {
      const m = this.next(), ms = this.legal(0);
      return m ? [ms.find(x => x.from === m.from && x.to === m.to)] : [ms[ms.length - 1]];
    },
  };
