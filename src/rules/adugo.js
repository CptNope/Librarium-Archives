  /* ------------------------------------------------------------------- Adugo
   * The jaguar game of the Bororo of Brazil (jogo da onça): one jaguar against fourteen dogs on an alquerque board
   * of 5 x 5 points with a triangular den on one side. Points 0-24 are the square (r * 5 + c, row 0 the dogs' side,
   * far from the den); 25-27 are the den's middle row (left, centre, right) and 28-30 its base. The den's sides and
   * middle line run on from the square's lines, so the jaguar can jump into and out of it. */
  const AD_N = 31, AD_DOGS = 14, AD_WIN = 5, AD_CAP = 200;
  const AD_LINES = (() => {
    const L = [];
    for (let r = 0; r < 5; r++) L.push([0, 1, 2, 3, 4].map(c => r * 5 + c));
    for (let c = 0; c < 5; c++) L.push(c === 2 ? [2, 7, 12, 17, 22, 26, 29] : [0, 1, 2, 3, 4].map(r => r * 5 + c));
    L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20], [10, 6, 2], [2, 8, 14], [10, 16, 22, 27, 30], [14, 18, 22, 25, 28], [25, 26, 27], [28, 29, 30]);
    return L;
  })();
  const AD_ADJ = Array.from({ length: AD_N }, () => []);
  const AD_JUMP = Array.from({ length: AD_N }, () => []); // [over, to]
  for (const l of AD_LINES) for (let k = 0; k < l.length; k++) {
    if (k + 1 < l.length) { AD_ADJ[l[k]].push(l[k + 1]); AD_ADJ[l[k + 1]].push(l[k]); }
    if (k + 2 < l.length) { AD_JUMP[l[k]].push([l[k + 1], l[k + 2]]); AD_JUMP[l[k + 2]].push([l[k + 1], l[k]]); }
  }
  const AD_DOG = 1, AD_JAG = 2;
  const ADUGO = {
    id: 'adugo', name: 'Adugo', dice: false, ADJ: AD_ADJ, LINES: AD_LINES,
    variants: [{ id: 'dogs', label: 'You lead the dogs' }, { id: 'jaguar', label: 'You play the jaguar' }, { id: 'kdogs', label: 'Komikan: you lead the dogs' }, { id: 'kpuma', label: 'Komikan: you play the puma' }], variant: 'dogs', variantLabel: 'Side',
    setVariant(id) { this.variant = ['jaguar', 'kdogs', 'kpuma'].includes(id) ? id : 'dogs'; this.jagPl = this.variant === 'jaguar' || this.variant === 'kpuma' ? 0 : 1; },
    get puma() { return this.variant[0] === 'k'; }, get cat() { return this.puma ? 'puma' : 'jaguar'; }, // Komikan, of the Mapuche: twelve dogs and a puma
    jagPl: 1,
    get first() { return this.jagPl; },
    get rules() {
      const cat = this.cat, n = this.puma ? 'twelve' : 'fourteen';
      return [
        `${this.jagPl === 1 ? `You lead the ${n} dogs and the Scribe plays the ${cat}` : `You play the ${cat} and the Scribe leads the ${n} dogs`}. You can change sides, or games, above. ${this.puma ? 'Komikan is the Mapuche game on the same board: the puma starts beyond the middle of the square, and there are two dogs fewer' : 'The jaguar starts in the middle of the square, the dogs on the half of it away from the den'}. The ${cat} moves first.`,
        'Pieces move along a line to the next empty point, the den\'s lines included. Diagonals run only through some points.',
        `The ${cat} takes a dog by jumping over it along a line to the empty point just beyond, and may go on jumping, taking a dog with each jump, as long as it can. Taking is never compulsory, and the ${cat} may stop whenever it likes. Dogs never take.`,
        `The ${cat} wins by taking five dogs. The dogs win by hemming the ${cat} in, so that it has no move.`,
        'After a hundred moves each without a result, the game is drawn.'
      ];
    },
    source: 'Adugo as the Bororo and other peoples of Brazil play it, after Wikipedia, the Ludii game database and the Brazilian school rules of the jogo da onça: one jaguar and fourteen dogs, the jaguar first, jumps that may go on, five dogs to win. The draw after a hundred moves each is our house rule. Komikan is after Matus (1918–19) and the Ludii game database, with the dogs free to move any way, as it is played now; Matus has the puma take every dog; here five are enough, as at Adugo.',
    init() {
      this.b = new Int8Array(AD_N); for (let i = 0; i < 15; i++) if (i !== 12 && !(this.puma && (i === 11 || i === 13))) this.b[i] = AD_DOG;
      this.jag = this.puma ? 17 : 12; this.b[this.jag] = AD_JAG; this.taken = 0; this.plies = 0; this.over = null;
    },
    side(pl) { return pl === this.jagPl ? AD_JAG : AD_DOG; },
    dogs() { let n = 0; for (const v of this.b) if (v === AD_DOG) n++; return n; },
    // Every chain of jumps from the jaguar's point: [ path of points landed on, dogs taken ].
    chains() {
      const out = [], b = this.b;
      const go = (at, path, caps) => {
        for (const [over, to] of AD_JUMP[at]) {
          if (b[over] !== AD_DOG || b[to]) continue;
          b[over] = 0; const p = path.concat([to]), c = caps.concat([over]);
          out.push([p, c]);
          go(to, p, c);
          b[over] = AD_DOG;
        }
      };
      const j = this.jag; b[j] = 0; go(j, [], []); b[j] = AD_JAG;
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      const out = [], b = this.b;
      if (this.side(pl) === AD_JAG) {
        for (const j of AD_ADJ[this.jag]) if (!b[j]) out.push({ pl, from: this.jag, to: j });
        // A jump chain is chosen by where it ends; of two ending on the same point, the one taking more.
        const best = new Map();
        for (const [path, caps] of this.chains()) { const to = path[path.length - 1], o = best.get(to); if (!o || caps.length > o.caps.length) best.set(to, { pl, from: this.jag, to, path, caps, cap: caps.length }); }
        for (const m of best.values()) out.push(m);
        return out;
      }
      for (let i = 0; i < AD_N; i++) if (b[i] === AD_DOG) for (const j of AD_ADJ[i]) if (!b[j]) out.push({ pl, from: i, to: j });
      return out;
    },
    apply(m) {
      const b = this.b, me = m.pl === 0, res = { note: '' };
      this.plies++;
      b[m.to] = b[m.from]; b[m.from] = 0;
      if (b[m.to] === AD_JAG) this.jag = m.to;
      if (m.caps && m.caps.length) {
        for (const c of m.caps) b[c] = 0;
        this.taken += m.caps.length; res.caps = m.caps.slice();
        const n = m.caps.length, what = n === 1 ? 'a dog' : `${n} dogs`;
        res.note = me ? `Your ${this.cat} takes ${what} (${this.taken} of ${AD_WIN}).` : `The ${this.cat} takes ${n === 1 ? 'one of your dogs' : what} (${this.taken} of ${AD_WIN}).`;
        if (this.taken >= AD_WIN) this.over = { winner: this.jagPl, text: me ? `Your ${this.cat} has taken five dogs.` : `The ${this.cat} has taken five of your dogs.` };
      }
      return res;
    },
    steps(m) { return m.path || [m.to]; },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) {
        const jag = this.side(pl) === AD_JAG;
        return { winner: 1 - pl, text: jag ? (pl === 0 ? `The dogs have hemmed your ${this.cat} in.` : `Your dogs have hemmed the ${this.cat} in.`) : (pl === 0 ? 'Your dogs have no move left.' : 'The dogs have no move left.') };
      }
      if (this.plies >= AD_CAP) return { winner: -1, text: 'A hundred moves each with no result. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.jag, this.taken, this.plies, this.over]; },
    restore(s) { this.b = s[0].slice(); [, this.jag, this.taken, this.plies, this.over] = s; },
    turns(pl) { return this.legal(pl).sort((a, b) => (b.cap || 0) - (a.cap || 0)).map(m => [m]); },
    // The jaguar's jumps are played out at the end of the search, so it sees a chain the dogs have left open.
    noisy(pl) { return this.side(pl) === AD_JAG ? this.legal(pl).filter(m => m.cap).sort((a, b) => b.cap - a.cap).map(m => [m]) : []; },
    noisyDepth: 3,
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : -1000 - depth;
      if (this.side(pl) === AD_JAG && !this.legal(pl).length) return -1000 - depth;
      if (this.plies >= AD_CAP) return 0;
      return null;
    },
    // Scored for the jaguar. What wins for it: dogs taken; dogs it can jump now; forks, points one step away from
    // which it could jump two dogs (the dogs can guard only one); loose dogs, with an empty point behind them on a
    // line the jaguar can reach; and the open ground it can roam, counted by flooding out from it over empty points
    // (a jaguar with a big field cannot be hemmed in). What loses: few ways out, and being driven into the den.
    // The dogs play the same score turned round, so they learn to close the field and keep a dog behind each dog.
    jagScore() {
      const b = this.b, j = this.jag; let room = 0, hits = 0;
      for (const k of AD_ADJ[j]) if (!b[k]) room++;
      for (const [over, to] of AD_JUMP[j]) if (b[over] === AD_DOG && !b[to]) hits++;
      if (!room && !hits) return -600;
      const den = j >= 25 ? 3 : j >= 20 ? 1 : 0;
      // The field: empty points the jaguar can reach by steps alone, with how many steps each is away.
      const dist = new Int8Array(AD_N).fill(-1), q = [j]; dist[j] = 0; let field = 0;
      for (let h = 0; h < q.length; h++) { const a = q[h]; for (const k of AD_ADJ[a]) if (dist[k] < 0 && !b[k]) { dist[k] = dist[a] + 1; field++; q.push(k); } }
      // Forks next to it, and loose dogs anywhere in its field, the nearer the better: they draw the jaguar on.
      let fork = 0, loose = 0; const near = new Int8Array(AD_N).fill(99);
      for (let a = 0; a < AD_N; a++) {
        if (dist[a] < 0) continue;
        let n = 0;
        for (const [over, to] of AD_JUMP[a]) if (b[over] === AD_DOG && (!b[to] || to === j)) { n++; if (dist[a] < near[over]) near[over] = dist[a]; }
        if (dist[a] === 1 && n >= 2) fork = Math.max(fork, n);
      }
      for (let i = 0; i < AD_N; i++) if (near[i] < 99) loose += 6 / (1 + near[i]);
      let press = 0; for (const k of AD_ADJ[j]) if (b[k] === AD_DOG) press++;
      const free = room + hits;
      return this.taken * 70 + hits * 16 + fork * 9 + loose * 2 + Math.min(field, 14) * 3 + free * 4
        - den * 8 - (free === 1 ? 30 : free === 2 ? 10 : 0) - press;
    },
    evaluate(pl) { const t = this.jagScore(); return this.side(pl) === AD_JAG ? t : -t; },
    aiPlan(pl, depth) {
      // Gentle dogs leave a gap now and then (a dog stepped at random), so a jaguar has something to hunt.
      if (!depth && LEVEL.name === 'gentle' && this.side(pl) === AD_DOG && Math.random() < 0.25) { const ms = this.legal(pl); return [ms[(Math.random() * ms.length) | 0]]; }
      return bestPlan(this, pl, depth, 6);
    },
  };
