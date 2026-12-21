  /* ----------------------------------------------------------------- Kayles
   * Henry Dudeney's game in The Canterbury Puzzles (1907), puzzle 73: a row of thirteen kayle-pins with the second
   * already down. A move knocks down one pin, or two side by side; whoever knocks down the last pin wins. up[i] is
   * true while pin i (0 at the left) stands. The Scribe's theory is Sprague and Grundy's: each run of pins standing
   * together is worth a Grundy value, and a position is lost for the player to move when they add (without
   * carrying) to 0. */
  const KY_N = 13;
  const KY_START = { dudeney: i => i !== 1, full: () => true, ten: i => i < 10 };
  const kyG = [0]; // Grundy values of a run of n pins, worked out as needed
  function kyGrundy(n) {
    for (let m = kyG.length; m <= n; m++) {
      const seen = new Set();
      for (let i = 0; i < m; i++) { seen.add(kyG[i] ^ kyG[m - 1 - i]); if (i + 1 < m) seen.add(kyG[i] ^ kyG[m - 2 - i]); }
      let g = 0; while (seen.has(g)) g++; kyG.push(g);
    }
    return kyG[n];
  }
  const kyRuns = up => { const out = []; let n = 0; for (const u of up.concat(false)) { if (u) n++; else if (n) { out.push(n); n = 0; } } return out; };
  const kyValue = up => kyRuns(up).reduce((a, n) => a ^ kyGrundy(n), 0);
  const KAYLES = {
    id: 'kayles', name: 'Kayles', dice: false, first: 0,
    variants: [{ id: 'dudeney', label: 'Dudeney\'s: 13, the second down' }, { id: 'full', label: 'A full row of 13' }, { id: 'ten', label: 'A row of 10' }], variant: 'dudeney', variantLabel: 'Row',
    setVariant(id) { this.variant = KY_START[id] ? id : 'dudeney'; },
    rules: [
      'A row of kayle-pins. Take turns knocking pins down: one pin, or two that stand side by side. Pins with a gap between them cannot be taken together.',
      'Whoever knocks down the last pin wins.',
      'Click a pin, then the ring on it to knock it down alone, or a ring between it and a neighbour to knock down both.',
      'Dudeney\'s row has thirteen pins with the second already down. Whoever moves first can always win it, and so can the first player at a full row; at Sharp the Scribe always finds the winning knock when there is one.'
    ],
    source: 'Henry Ernest Dudeney, The Canterbury Puzzles (1907), puzzle 73, "The Game of Kayles": thirteen in a row with the second removed; one pin or two adjoining pins a turn; whoever knocks down the last wins. Sam Loyd\'s "daisy game" of 1896, plucking one petal or two neighbours from a daisy of thirteen, is the same game round a circle (Knuth\'s index of the Dudeney and Loyd columns). The full row and the row of ten are the hall\'s.',
    get followPrompt() { return this.prompt0(); },
    init() { const f = KY_START[this.variant] || KY_START.dudeney; this.n = this.variant === 'ten' ? 10 : KY_N; this.up = Array.from({ length: this.n }, (_, i) => f(i)); this.last = -1; },
    get standing() { return this.up.filter(Boolean).length; },
    prompt0() { return `${this.standing} pin${this.standing === 1 ? '' : 's'} standing. Click a pin, then a ring: one pin, or two side by side.`; },
    legal(pl) {
      const out = [];
      for (let i = 0; i < this.n; i++) {
        if (!this.up[i]) continue;
        out.push({ pl, at: i, two: false });
        if (i + 1 < this.n && this.up[i + 1]) out.push({ pl, at: i, two: true });
      }
      return out;
    },
    apply(m) {
      this.up[m.at] = false; if (m.two) this.up[m.at + 1] = false; this.last = m.pl;
      const who = m.pl === 0 ? 'You knock down' : 'The Scribe knocks down';
      return { note: `${who} ${m.two ? `pins ${m.at + 1} and ${m.at + 2}` : `pin ${m.at + 1}`}.` };
    },
    result() {
      if (this.standing) return null;
      return { winner: this.last, text: `${this.last === 0 ? 'You knocked' : 'The Scribe knocked'} down the last pin.` };
    },
    snapshot() { return [this.up.slice(), this.last]; },
    restore(s) { this.up = s[0].slice(); this.last = s[1]; },
    // A move that leaves the runs adding to 0, if there is one; else one at random. Sharp always looks; Fair mostly.
    best(pl) {
      const ms = this.legal(pl);
      for (const m of ms) { const u = this.up.slice(); u[m.at] = false; if (m.two) u[m.at + 1] = false; if (!kyValue(u)) return m; }
      return ms[(Math.random() * ms.length) | 0];
    },
    aiPlan(pl) {
      if (!this.standing) return [];
      const p = { gentle: 0.35, fair: 0.75, sharp: 1 }[LEVEL.name] ?? 0.75;
      if (Math.random() < p) return [this.best(pl)];
      const ms = this.legal(pl); return [ms[(Math.random() * ms.length) | 0]];
    },
    grundy: kyGrundy, value() { return kyValue(this.up); },
  };
