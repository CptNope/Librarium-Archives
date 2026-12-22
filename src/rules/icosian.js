  /* ------------------------------------------------------- The Icosian Game
   * William Rowan Hamilton's game of 1856, shown at the British Association in Dublin in 1857 and sold by Jaques
   * and Son from 1859: the twenty corners of a dodecahedron, flattened onto a board, with holes for twenty
   * numbered pegs. Lay the pegs 1 to 20 along the board's lines through every hole once, and back to the first: a
   * voyage round the world. In the two-player game one player lays the first five pegs and the other must finish.
   * Here the Scribe lays the five (variant five), or the visitor starts anywhere (free). The board's holes are
   * numbered 0..19: an outer ring of five, two rings of five between, an inner ring of five. */
  const ICO_EDGES = (() => {
    const e = [];
    for (let i = 0; i < 5; i++) {
      e.push([i, (i + 1) % 5]);               // the outer pentagon
      e.push([i, 5 + i]);                     // outer to the first middle ring
      e.push([5 + i, 10 + i], [5 + i, 10 + (i + 4) % 5]); // the zigzag between the middle rings
      e.push([10 + i, 15 + i]);               // the second middle ring to the inner one
      e.push([15 + i, 15 + (i + 1) % 5]);     // the inner pentagon
    }
    return e;
  })();
  const ICO_N = ICO_EDGES.reduce((n, [a, b]) => { n[a].push(b); n[b].push(a); return n; }, Array.from({ length: 20 }, () => []));
  // Where the holes are on a board of radius 1: the rings at these radii, the middle two turned by half a step.
  const ICO_XY = Array.from({ length: 20 }, (_, v) => {
    const ring = v / 5 | 0, i = v % 5, r = [1, 0.7, 0.52, 0.28][ring], a = Math.PI / 2 + (i + (ring >= 2 ? 0.5 : 0)) * 2 * Math.PI / 5;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  // Every way to finish a path into a voyage through all twenty holes and back to the first: a count, and the first found.
  const icoFinish = (path, limit = Infinity) => {
    const seen = new Array(20).fill(false); path.forEach(v => { seen[v] = true; });
    let count = 0, first = null; const p = path.slice();
    const go = () => {
      if (count >= limit) return;
      const v = p[p.length - 1];
      if (p.length === 20) { if (ICO_N[v].includes(p[0])) { count++; if (!first) first = p.slice(); } return; }
      for (const w of ICO_N[v]) if (!seen[w]) { seen[w] = true; p.push(w); go(); p.pop(); seen[w] = false; }
    };
    if (!path.length) { p.push(0); seen[0] = true; } // from nowhere: any voyage passes through hole 0
    go();
    return { count, first };
  };
  const ICOSIAN = {
    id: 'icosian', name: 'The Icosian Game', dice: false, solo: true, first: 0,
    EDGES: ICO_EDGES, N: ICO_N, XY: ICO_XY,
    variants: [{ id: 'five', label: 'The Scribe lays five pegs' }, { id: 'free', label: 'Start anywhere' }], variant: 'five', variantLabel: 'Start',
    setVariant(id) { this.variant = id === 'free' ? 'free' : 'five'; },
    rules: [
      'The board is a dodecahedron pressed flat: twenty holes, each joined by lines to three others. Lay the numbered pegs 1 to 20 in order along the lines, through every hole once, so that peg 20 is joined to peg 1: a voyage round the world.',
      'In Hamilton\'s game for two, one player lays the first five pegs in a row and the other must finish the voyage. Here the Scribe lays the five; at Sharp it chooses five that leave the fewest ways to finish. Or start anywhere and lay all twenty yourself.',
      'Click a ring to lay the next peg there. If you are stuck, take back your last peg and try another way: the Scribe\'s five stay where they are.',
      'Hamilton worked such voyages out with his "icosian calculus", an algebra of the dodecahedron\'s turnings that he presented to the British Association in 1857.'
    ],
    source: 'Hamilton\'s own description to the British Association in Dublin (1857) and Jaques and Son\'s game of 1859, as given by Norman Biggs and the Wikipedia article on the game: twenty holes on a flattened dodecahedron, numbered pegs laid in order, and the game for two in which one player lays five pegs and the other finishes. The Scribe\'s choice of five, taking pegs back, and Hint are the hall\'s.',
    get followPrompt() { return this.prompt0(); },
    get laid() { return this.path.length; },
    init() {
      this.path = []; this.fixed = 0; this.over = null; this.lifts = 0;
      if (this.variant === 'five') { this.path = this.chooseFive(); this.fixed = 5; }
    },
    // The Scribe's five: every row of five that can be finished (all can), the fewest ways to finish at Sharp.
    chooseFive() {
      const rows = [];
      const grow = p => { if (p.length === 5) { rows.push(p); return; } for (const w of ICO_N[p[p.length - 1]]) if (!p.includes(w)) grow([...p, w]); };
      for (let v = 0; v < 20; v++) grow([v]);
      const scored = rows.map(p => ({ p, n: icoFinish(p).count })).filter(x => x.n > 0);
      const name = typeof LEVEL !== 'undefined' ? LEVEL.name : 'fair';
      if (name === 'sharp') { const low = Math.min(...scored.map(x => x.n)); const hard = scored.filter(x => x.n === low); return hard[(Math.random() * hard.length) | 0].p; }
      return scored[(Math.random() * scored.length) | 0].p;
    },
    prompt0() {
      if (!this.path.length) return 'Click any hole to lay peg 1.';
      return `${this.path.length} of 20 pegs laid. Click a ring to lay peg ${this.path.length + 1}${this.path.length === 19 ? ': the last, which must be joined to peg 1' : ''}.`;
    },
    stuck() { return this.path.length > 0 && this.path.length < 20 && !ICO_N[this.path[this.path.length - 1]].some(w => !this.path.includes(w)); },
    legal(pl) {
      if (this.over || pl !== 0) return [];
      const out = [], p = this.path, last = p[p.length - 1];
      if (!p.length) for (let v = 0; v < 20; v++) out.push({ pl, v });
      else if (p.length < 20) for (const w of ICO_N[last]) if (!p.includes(w) && (p.length < 19 || ICO_N[w].includes(p[0]))) out.push({ pl, v: w });
      if (p.length > this.fixed) out.push({ pl, kind: 'lift', label: 'Take back the last peg' });
      out.push({ pl, kind: 'giveup', label: 'Give up' });
      return out;
    },
    apply(m) {
      if (m.kind === 'giveup') { this.over = { winner: 1, title: 'Put away for now', text: `${this.path.length} of 20 pegs laid.` }; return { note: '' }; }
      if (m.kind === 'lift') { this.path.pop(); this.lifts++; return { note: 'Taken back.' }; }
      this.path.push(m.v);
      if (this.path.length === 20) this.over = { winner: 0, title: 'The voyage round the world', text: `All twenty pegs are laid, and peg 20 is joined to peg 1${this.lifts ? `, with ${this.lifts} peg${this.lifts === 1 ? '' : 's'} taken back on the way` : ', without taking one back'}.` };
      return { note: '' };
    },
    passTurn() { return 0; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    snapshot() { return [this.path.slice(), this.fixed, this.over, this.lifts]; },
    restore(s) { this.path = s[0].slice(); this.fixed = s[1]; this.over = s[2]; this.lifts = s[3]; },
    count() { return icoFinish(this.path).count; },
    // Hint: the next hole of a voyage that finishes from here; if none does, take back the last peg.
    aiPlan(pl = 0) {
      const ms = this.legal(0), f = icoFinish(this.path, 1).first;
      if (f) { const v = f[this.path.length]; return [ms.find(m => m.v === v)]; }
      return [ms.find(m => m.kind === 'lift') || ms[ms.length - 1]];
    },
  };
