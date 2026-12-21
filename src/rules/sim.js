  /* -------------------------------------------------------------------- Sim
   * Gustavus J. Simmons's game of 1969: six dots, the corners of a hexagon, and the fifteen lines that join them.
   * Each player draws lines in their own colour; whoever completes a triangle of their own colour loses. Lines are
   * numbered 0-14 in the order of SIM_EDGES (pairs of dots, dot 0 nearest the visitor, round to the left). by[e] is
   * -1 for a line not drawn, else the player who drew it. Six dots are the fewest for which a triangle cannot be
   * avoided (Ramsey's R(3, 3) = 6), so the game is never drawn; with perfect play the second player wins. */
  const SIM_EDGES = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) SIM_EDGES.push([a, b]);
  const simId = (a, b) => SIM_EDGES.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));
  const SIM_TRI = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) SIM_TRI.push([simId(a, b), simId(a, c), simId(b, c)]);
  const SIM_TRI_MASK = SIM_TRI.map(t => t.reduce((m, e) => m | (1 << e), 0));
  const SIM_TRI_OF = SIM_EDGES.map((_, e) => SIM_TRI_MASK.filter(t => t & (1 << e)));
  const simMemo = new Map(); // the whole game fits: about 110,000 positions, solved in a blink and kept
  // Does the player to move, holding the lines in me, win against them? A line that closes a triangle of one's own loses.
  function simWins(me, them) {
    const key = me * 32768 + them, h = simMemo.get(key); if (h !== undefined) return h;
    let res = false;
    for (let e = 0; e < 15 && !res; e++) {
      if ((me | them) & (1 << e)) continue;
      const m2 = me | (1 << e);
      if (SIM_TRI_OF[e].some(t => (m2 & t) === t)) continue;
      if (!simWins(them, m2)) res = true;
    }
    simMemo.set(key, res); return res;
  }
  const SIM = {
    id: 'sim', name: 'Sim', dice: false, first: 0, EDGES: SIM_EDGES, TRI: SIM_TRI,
    rules: [
      'Six dots stand at the corners of a hexagon, and fifteen lines could join them. You draw in red and go first; the Scribe draws in blue.',
      'Take turns drawing one line that has not been drawn, in your own colour.',
      'Whoever completes a triangle of their own colour, three of their lines joining three of the dots, loses. Triangles of mixed colours, and crossings in the middle, do not count.',
      'The game can never end in a draw: with six dots a one-coloured triangle cannot be avoided. With perfect play the second player always wins, so the Scribe at Sharp cannot be beaten.'
    ],
    source: 'Gustavus J. Simmons, "The game of SIM", Journal of Recreational Mathematics 2 (1969); Martin Gardner, Mathematical Games, Scientific American, February 1973. That the second player wins was found by computer search in 1974. The colours are the hall\'s.',
    followPrompt: '',
    init() { this.by = Array(15).fill(-1); this.lost = -1; this.tri = null; this.last = -1; },
    mask(pl) { return this.by.reduce((m, p, e) => (p === pl ? m | (1 << e) : m), 0); },
    legal(pl) { if (this.lost >= 0) return []; const out = []; for (let e = 0; e < 15; e++) if (this.by[e] < 0) out.push({ pl, e }); return out; },
    // Would drawing e close a triangle of pl's own?
    closes(pl, e) { const m = this.mask(pl) | (1 << e); return SIM_TRI_MASK.find(t => (t & (1 << e)) && (m & t) === t); },
    apply(m) {
      const t = this.closes(m.pl, m.e);
      this.by[m.e] = m.pl; this.last = m.e;
      if (t !== undefined) { this.lost = m.pl; this.tri = SIM_TRI[SIM_TRI_MASK.indexOf(t)]; }
      const [a, b] = SIM_EDGES[m.e];
      return { note: `${m.pl === 0 ? 'You draw' : 'The Scribe draws'} the line from dot ${a + 1} to dot ${b + 1}${t !== undefined ? `, closing a triangle of ${m.pl === 0 ? 'your' : 'its'} own` : ''}.` };
    },
    result() {
      if (this.lost < 0) return null;
      return { winner: 1 - this.lost, text: this.lost === 0 ? 'You completed a red triangle.' : 'The Scribe completed a blue triangle.' };
    },
    snapshot() { return [this.by.slice(), this.lost, this.tri, this.last]; },
    restore(s) { this.by = s[0].slice(); [, this.lost, this.tri, this.last] = s; },
    /* Sharp plays the solved game: a line after which the other player cannot win, when there is one. Fair and Gentle
     * avoid closing their own triangle, and prefer lines that make few pairs of their own lines meeting at a dot
     * (each such pair is a triangle waiting to be closed); Fair solves the last eight lines exactly. */
    aiPlan(pl) {
      const me = this.mask(pl), them = this.mask(1 - pl), free = this.legal(pl), lvl = LEVEL.name;
      if (!free.length) return [];
      const safe = free.filter(m => this.closes(pl, m.e) === undefined);
      if (!safe.length) return [free[0]];
      if (lvl === 'sharp' || (lvl === 'fair' && free.length <= 8)) {
        const win = safe.filter(m => !simWins(them, me | (1 << m.e)));
        if (win.length) return [win[(Math.random() * win.length) | 0]];
      }
      if (lvl === 'gentle' && Math.random() < 0.5) return [safe[(Math.random() * safe.length) | 0]];
      const risk = m => { const m2 = me | (1 << m.e); return SIM_TRI_OF[m.e].filter(t => ((m2 & t) !== t) && !(t & them) && (m2 & t) !== (1 << m.e)).length; };
      const lowest = Math.min(...safe.map(risk)), pick = safe.filter(m => risk(m) === lowest);
      return [pick[(Math.random() * pick.length) | 0]];
    },
    wins: simWins,
  };
