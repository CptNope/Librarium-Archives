  /* -------------------------------------------------------------------- Nim
   * Charles L. Bouton's game of 1901: heaps of counters, a move takes any number from one heap. heaps[k] is the
   * number left in heap k. In the normal game whoever takes the last counter wins; in the misère game (the form
   * Bouton found more widely known) whoever takes it loses. The Scribe's theory is Bouton's: the nim-sum, the
   * heaps added in binary without carrying, is 0 in a safe position for the player who has just moved. */
  const NIM_START = { bouton: [3, 4, 5], marienbad: [1, 3, 5, 7], big: [5, 7, 9, 11] };
  const nimSum = h => h.reduce((a, b) => a ^ b, 0);
  const NIM = {
    id: 'nim', name: 'Nim', dice: false, first: 0,
    variants: [{ id: 'bouton', label: 'Three heaps: 3, 4, 5' }, { id: 'marienbad', label: 'Marienbad: 1, 3, 5, 7' }, { id: 'big', label: 'Four heaps: 5, 7, 9, 11' }], variant: 'bouton', variantLabel: 'Heaps',
    setVariant(id) { this.variant = NIM_START[id] ? id : 'bouton'; },
    toggles: [{ id: 'misere', label: 'Last counter loses', help: 'The misère game: whoever takes the last counter loses. Bouton thought it the better known.' }],
    misere: false,
    setToggle(id, on) { if (id === 'misere') this.misere = !!on; },
    rules: [
      'Counters lie in heaps. Take turns: take as many counters as you like from one heap, at least one and as many as the whole heap.',
      'Whoever takes the last counter wins. With "Last counter loses" on, the misère game, whoever takes it loses.',
      'Click a counter to take it and every counter to its right in that heap.',
      'Bouton\'s secret: write each heap in binary and add the columns without carrying. If every column comes to an even number, the position is safe for the player who has just moved, and from it the other can never reach safety.'
    ],
    source: 'Charles L. Bouton, "Nim, a game with a complete mathematical theory", Annals of Mathematics, 1901: three heaps, a move takes any number from one heap, and the player who takes the last counter wins; he gives the misère game, where the last counter loses, as the more widely known. The 1, 3, 5, 7 rows are those of the film Last Year at Marienbad (1961). The heaps of 3, 4, 5 and 5, 7, 9, 11 are the hall\'s.',
    get followPrompt() { return this.prompt0(); },
    init() { this.heaps = (NIM_START[this.variant] || NIM_START.bouton).slice(); this.last = -1; this.over = null; this.taken = 0; },
    get total() { return this.heaps.reduce((a, b) => a + b, 0); },
    prompt0() { return `${this.total} counter${this.total === 1 ? '' : 's'} left in ${this.heaps.filter(Boolean).length} heap${this.heaps.filter(Boolean).length === 1 ? '' : 's'}. Click a counter to take it and those to its right.`; },
    legal(pl) {
      if (!this.total) return [];
      const out = [];
      this.heaps.forEach((n, heap) => { for (let take = 1; take <= n; take++) out.push({ pl, heap, take }); });
      return out;
    },
    apply(m) {
      this.heaps[m.heap] -= m.take; this.last = m.pl;
      const who = m.pl === 0 ? 'You take' : 'The Scribe takes';
      return { note: `${who} ${m.take} from the ${['first', 'second', 'third', 'fourth'][m.heap]} heap, leaving ${this.heaps[m.heap]}.` };
    },
    result() {
      if (this.total) return null;
      const w = this.misere ? 1 - this.last : this.last;
      return { winner: w, text: `${this.last === 0 ? 'You took' : 'The Scribe took'} the last counter${this.misere ? ', and in the misère game the last counter loses' : ''}.` };
    },
    snapshot() { return [this.heaps.slice(), this.last]; },
    restore(s) { this.heaps = s[0].slice(); this.last = s[1]; },
    /* Bouton's move: in the normal game, make the nim-sum 0. In the misère game the same until only one heap is
     * bigger than one; then leave an odd number of heaps of one. With no safe move, take one counter from the
     * biggest heap and hope. Sharp always plays it, Fair most of the time, Gentle now and then. */
    best(pl) {
      const h = this.heaps, big = h.filter(x => x > 1).length;
      if (this.misere && big <= 1) { // the misère end: leave an odd number of heaps of one
        const ones = h.filter(x => x === 1).length;
        if (big === 1) { const k = h.findIndex(x => x > 1); return { pl, heap: k, take: ones % 2 ? h[k] : h[k] - 1 }; }
        return { pl, heap: h.findIndex(x => x === 1), take: 1 }; // only ones left: nothing to choose
      }
      const s = nimSum(h);
      for (let k = 0; k < h.length; k++) { const target = h[k] ^ s; if (target < h[k]) return { pl, heap: k, take: h[k] - target }; }
      const k = h.indexOf(Math.max(...h)); // no safe move: take one from the biggest heap and hope
      return { pl, heap: k, take: 1 };
    },
    aiPlan(pl) {
      if (!this.total) return [];
      const p = { gentle: 0.35, fair: 0.75, sharp: 1 }[LEVEL.name] ?? 0.75;
      if (Math.random() < p) return [this.best(pl)];
      const ms = this.legal(pl);
      return [ms[(Math.random() * ms.length) | 0]];
    },
  };
