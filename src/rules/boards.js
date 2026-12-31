  /* ------------------------------------------------------------ Boards and pencils (0.95.0)
   * Asalto, Agon, Four in a Row, Bulls and Cows and the Tōkaidō sugoroku. */

  /* ----------------------------------------------------------------- Asalto
   * The siege game of 19th-century Europe, on the cross of Fox and Geese (FG_ON, FG_DIRS: point r*7 + c). The far
   * arm, rows 0-2 and columns 2-4, is the fortress. b holds 0 empty, 1 a soldier (player 0, the visitor), 2 an
   * officer (player 1). Soldiers step towards the fortress only, straight or slanting along the lines, and sideways
   * only on the top line of the two side arms, inwards. Officers go any way and take by jumping. */
  const AST_FORT = FG_POINTS.filter(i => ((i / 7) | 0) < 3 && i % 7 > 1 && i % 7 < 5), AST_NEED = 9;
  const astInFort = i => ((i / 7) | 0) < 3 && i % 7 > 1 && i % 7 < 5;
  const astLine = (r, c, dr, dc) => !(dr && dc) || (r + c) % 2 === 0;
  // Every step along a line, and every jump over a neighbour, from each point.
  const AST_STEPS = Array.from({ length: 49 }, () => []), AST_JUMPS = Array.from({ length: 49 }, () => []), AST_UP = Array.from({ length: 49 }, () => []);
  for (const i of FG_POINTS) for (const [dr, dc] of FG_DIRS) {
    const r = (i / 7) | 0, c = i % 7; if (!astLine(r, c, dr, dc) || !FG_ON(r + dr, c + dc)) continue;
    const j = (r + dr) * 7 + c + dc; AST_STEPS[i].push(j);
    if (dr < 0 || (dr === 0 && r === 2 && ((c < 2 && dc > 0) || (c > 4 && dc < 0)))) AST_UP[i].push(j);
    if (FG_ON(r + 2 * dr, c + 2 * dc)) AST_JUMPS[i].push([j, (r + 2 * dr) * 7 + c + 2 * dc]);
  }
  const ASALTO = {
    id: 'asalto', name: 'Asalto', dice: false, first: 0, FORT: AST_FORT, STEPS: AST_STEPS, inFort: astInFort,
    variants: [{ id: 'must', label: 'Officers must take' }, { id: 'huff', label: 'Officers may be huffed' }], variant: 'must', variantLabel: 'Missed captures',
    setVariant(id) { this.variant = id === 'huff' ? 'huff' : 'must'; },
    get rules() {
      return [
        'You lead the twenty-four soldiers and move first. The Scribe has two officers, who hold the fortress: the nine points of the far arm.',
        'Each turn, move one piece along a line to the next empty point. A soldier may only move towards the fortress, straight ahead or slantwise. On the top line of the two side arms, where there is nothing ahead, it may move sideways, inwards.',
        'An officer may move any way along the lines. It takes a soldier by jumping it, in a straight line, to the empty point just beyond, and may go on jumping in the same turn, turning as it likes between jumps. Soldiers cannot take.',
        this.variant === 'huff'
          ? 'An officer that could take and does not is huffed: it is removed from the board. (If both could, both go.)'
          : 'If an officer can take, one of them must. In the old rule, an officer that missed a capture was huffed, taken off the board: choose that under Options.',
        'The soldiers win by filling all nine points of the fortress, by shutting the officers in so that neither can move, or by getting rid of both. The officers win when fewer than nine soldiers are left, or when no soldier can move.'
      ];
    },
    source: 'The German form with the restricted lines, as the 19th-century boards print them, after H. J. R. Murray (1951), Wikipedia and Dave Porges. The rebels move first in some accounts and the officers in others. Players put the officers anywhere in the fortress; the hall always sets them on the same two points.',
    init() { this.b = Array(49).fill(0); for (const i of FG_POINTS) if (!astInFort(i)) this.b[i] = 1; this.b[1 * 7 + 2] = this.b[1 * 7 + 4] = 2; this.ply = 0; this.last = null; },
    count(v) { let n = 0; for (const x of this.b) if (x === v) n++; return n; },
    get soldiers() { return this.count(1); }, get officers() { return this.count(2); },
    held() { return AST_FORT.reduce((n, i) => n + (this.b[i] === 1 ? 1 : 0), 0); },
    soldierMoves() { const out = []; for (const i of FG_POINTS) if (this.b[i] === 1) for (const j of AST_UP[i]) if (!this.b[j]) out.push({ pl: 0, from: i, to: j, path: [j], caps: [] }); return out; },
    canTake(i) { return AST_JUMPS[i].some(([o, t]) => this.b[o] === 1 && !this.b[t]); },
    officerMoves() {
      const steps = [], best = new Map(), b = this.b;
      for (const f of FG_POINTS) {
        if (b[f] !== 2) continue;
        for (const j of AST_STEPS[f]) if (!b[j]) steps.push({ pl: 1, from: f, to: j, path: [j], caps: [] });
        const jump = (at, path, caps) => { for (const [o, t] of AST_JUMPS[at]) {
          if (b[o] !== 1 || caps.includes(o) || (b[t] && t !== f)) continue;
          const m = { pl: 1, from: f, to: t, path: path.concat([t]), caps: caps.concat([o]) }, k = f * 49 + t, was = best.get(k);
          if (!was || m.caps.length > was.caps.length) best.set(k, m); // two ways to one point: the one that takes more
          jump(t, m.path, m.caps);
        } };
        jump(f, [], []);
      }
      const takes = [...best.values()];
      return takes.length && this.variant === 'must' ? takes : takes.concat(steps);
    },
    legal(pl) { return pl === 0 ? this.soldierMoves() : this.officerMoves(); },
    apply(m) {
      const v = this.b[m.from], huffed = [];
      if (m.pl === 1 && !m.caps.length && this.variant === 'huff') for (const i of FG_POINTS) if (this.b[i] === 2 && this.canTake(i)) huffed.push(i === m.from ? m.to : i);
      this.b[m.from] = 0; for (const c of m.caps) this.b[c] = 0; this.b[m.to] = v;
      for (const i of huffed) this.b[i] = 0;
      this.ply++; this.last = [m.from, m.to];
      const n = m.caps.length;
      return { caps: m.caps.slice(), huffed, note: n ? `An officer takes ${n > 1 ? `${n} soldiers` : 'a soldier'}. ${this.soldiers} are left.` : huffed.length ? `${huffed.length > 1 ? 'Both officers' : 'An officer'} missed a capture and ${huffed.length > 1 ? 'are' : 'is'} huffed.` : '' };
    },
    result(pl) {
      if (!this.officers) return { winner: 0, text: 'Both officers are gone, and the fortress is open.' };
      if (this.held() === 9) return { winner: 0, text: 'Your soldiers hold all nine points of the fortress.' };
      if (this.soldiers < AST_NEED) return { winner: 1, text: `Only ${this.soldiers} soldiers are left, too few to fill the fortress.` };
      if (pl === 1 && !this.officerMoves().length) return { winner: 0, text: 'Your soldiers have shut the officers in.' };
      if (pl === 0 && !this.soldierMoves().length) return { winner: 1, text: 'No soldier can move, and the fortress still stands.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.last]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; this.last = s[2]; },
    turns(pl) { const key = m => m.caps.length * 10 + (m.pl === 0 && astInFort(m.to) ? 2 : 0); return this.legal(pl).sort((a, b) => key(b) - key(a)).map(m => [m]); },
    noisy(pl) { return pl === 1 ? this.officerMoves().filter(m => m.caps.length).map(m => [m]) : []; }, noisyDepth: 2,
    terminal(pl, depth) { const r = this.result(pl); return r ? (r.winner === pl ? 1000 + depth : -1000 - depth) : null; },
    /* For the soldiers: numbers, ground gained, men in the fortress, points guarded from behind and officers short
     * of room. For the officers: soldiers taken, and soldiers standing where they can be jumped. */
    evaluate(pl) {
      const b = this.b; let s = 0, room = 0, off = 0, loose = 0;
      for (const i of FG_POINTS) {
        if (b[i] === 1) { s += 12 + (6 - ((i / 7) | 0)) * 0.55 + (astInFort(i) ? 1.4 + (i < 7 ? 1 : 0) : 0); if (!AST_UP[i].some(j => !b[j]) && !astInFort(i)) s -= 0.3; }
        else if (b[i] === 2) { off++; for (const j of AST_STEPS[i]) if (!b[j]) room++; for (const [o, t] of AST_JUMPS[i]) if (b[o] === 1 && !b[t]) loose++; if (!astInFort(i)) s += 1.5; }
      }
      const spare = this.soldiers - AST_NEED;
      s += (2 - off) * 40 - room * 0.5 - loose * (pl === 0 ? 1.5 : 6) - (spare < 5 ? (5 - spare) * 4 : 0) - 200;
      return pl === 0 ? s : -s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, pick(2, 4, 10)); },
  };

  /* ------------------------------------------------------------------- Agon
   * The Queen's Guards, London 1842: the first modern game on a board of hexagons, 91 of them in five rings round a
   * throne. Cells are numbered as AGN_CELLS lists them, by axial coordinates [q, r]; [0, 5] is the corner nearest the
   * visitor. b holds 0 empty, 1 and 2 a guard and the queen of player 0, 3 and 4 of player 1. out[pl] lists that
   * player's captured pieces (their cells), which it must put back, one a turn, before anything else. */
  const AGN_CELLS = []; for (let r = -5; r <= 5; r++) for (let q = -5; q <= 5; q++) if (Math.abs(q + r) <= 5) AGN_CELLS.push([q, r]);
  const AGN_ID = new Map(AGN_CELLS.map(([q, r], i) => [q * 100 + r, i])), agnAt = (q, r) => { const i = AGN_ID.get(q * 100 + r); return i === undefined ? -1 : i; };
  const AGN_RING = AGN_CELLS.map(([q, r]) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))), AGN_THRONE = agnAt(0, 0);
  const AGN_DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // the opposite of direction d is d + 3
  const AGN_NB = AGN_CELLS.map(([q, r]) => AGN_DIRS.map(([a, b]) => agnAt(q + a, r + b)));
  const AGN_GO = AGN_NB.map((nb, i) => nb.filter(j => j >= 0 && AGN_RING[j] <= AGN_RING[i]));
  const AGN_OUTER = (() => { // the outer ring, clockwise from the corner nearest the visitor
    const out = [], at = [0, 5]; for (const [a, b] of [[-1, 0], [0, -1], [1, -1], [1, 0], [0, 1], [-1, 1]]) for (let k = 0; k < 5; k++) { out.push(agnAt(at[0], at[1])); at[0] += a; at[1] += b; } return out;
  })();
  const AGN_INNER = AGN_NB[AGN_THRONE], AGN_FREE = new Int16Array(8);
  const AGN_D = new Uint8Array(91 * 91); AGN_CELLS.forEach(([a, b], i) => AGN_CELLS.forEach(([c, d], j) => { AGN_D[i * 91 + j] = Math.max(Math.abs(a - c), Math.abs(b - d), Math.abs(a + b - c - d)); }));
  const AGN_START = [[0, 4, 9, 13, 17, 21, 26], [15, 19, 24, 28, 2, 6, 11]]; // places round the outer ring, the queen first
  const agnSide = v => (v ? (v > 2 ? 1 : 0) : -1), agnQueen = v => v === 2 || v === 4;
  const AGON = {
    id: 'agon', name: 'Agon', dice: false, first: 0, CELLS: AGN_CELLS, RING: AGN_RING, THRONE: AGN_THRONE, OUTER: AGN_OUTER, INNER: AGN_INNER, QUIET: 80, MOST: 240,
    variants: [{ id: 'set', label: 'Set out at the edge' }, { id: 'place', label: 'Place the guards' }], variant: 'set', variantLabel: 'Opening',
    setVariant(id) { this.variant = id === 'place' ? 'place' : 'set'; },
    rules: [
      'You have a white queen and six guards; the Scribe has the red. The aim is to stand your queen on the throne, in the middle, with all six of your guards round her.',
      'Each turn, move one piece one step to an empty hexagon, inwards or sideways round its ring, never outwards. Only a queen may step onto the throne.',
      'A piece is captured when two enemy pieces stand on opposite sides of it, all three in a straight line. You may not move a piece of your own into such a place.',
      'A captured piece is not lost, but its owner must spend a turn putting it back: a guard on any empty hexagon of the outer ring, a queen on any empty hexagon at all. If several are captured they come back one a turn, the queen first.',
      'If your six guards surround the throne and your queen is not on it, you lose at once, for then nobody could ever finish.',
      'Under Options you can start with the queens alone and place the guards by turns, anywhere but the throne, as the first rules also allowed. House rule: the game is drawn after forty turns each with nobody moving inwards and nobody captured, or after a hundred and twenty turns each. A side with no move passes.'
    ],
    source: 'Agon, or the Queen\'s Guards, first printed by Thomas Sherwin in London in 1842, as described by Wikipedia and Tabletop Gaming magazine (2021). The starting places are as the Ludii project records them. That a piece put back can itself make a capture, and the draw, are the hall\'s readings.',
    init() {
      this.b = new Uint8Array(91); this.out = [[], []]; this.win = null; this.ply = 0; this.quiet = 0; this.last = null; this.hand = [0, 0];
      AGN_START.forEach((s, pl) => s.forEach((k, n) => { if (!n || this.variant === 'set') this.b[AGN_OUTER[k]] = pl * 2 + (n ? 1 : 2); }));
      if (this.variant === 'place') this.hand = [6, 6];
    },
    // Would a piece of pl's on cell i stand between two enemies in a line?
    caught(i, pl) { const nb = AGN_NB[i], foe = 1 - pl; for (let d = 0; d < 3; d++) { const a = nb[d], b = nb[d + 3]; if (a >= 0 && b >= 0 && agnSide(this.b[a]) === foe && agnSide(this.b[b]) === foe) return true; } return false; },
    legal(pl) {
      if (this.win) return []; const out = [], b = this.b;
      if (this.hand[pl]) { for (let i = 0; i < 91; i++) if (!b[i] && i !== AGN_THRONE && !this.caught(i, pl)) out.push({ pl, kind: 'place', to: i }); return this.orPass(out, pl); }
      if (this.out[pl].length) {
        const q = this.out[pl].find(i => agnQueen(b[i]));
        for (const f of q !== undefined ? [q] : this.out[pl]) {
          const v = b[f]; b[f] = 0; // it leaves its place before it is set down, so it cannot go back there
          for (const i of q !== undefined ? b.keys() : AGN_OUTER) if (!b[i] && i !== f && !this.caught(i, pl)) out.push({ pl, kind: 'back', from: f, to: i });
          b[f] = v;
        }
        return this.orPass(out, pl);
      }
      for (let f = 0; f < 91; f++) {
        const v = b[f]; if (agnSide(v) !== pl) continue; b[f] = 0;
        for (const t of AGN_GO[f]) if (!b[t] && (t !== AGN_THRONE || agnQueen(v)) && !this.caught(t, pl)) out.push({ pl, from: f, to: t });
        b[f] = v;
      }
      return this.orPass(out, pl);
    },
    orPass: (moves, pl) => (moves.length ? moves : [{ pl, kind: 'pass', pass: true, label: 'Pass' }]), // a side shut in altogether lets its turn go
    apply(m) {
      if (m.pass) { this.quiet++; this.ply++; this.last = null; return { note: m.pl === 0 ? 'You have no move, and pass.' : 'The Scribe has no move, and passes.', caps: [] }; }
      const b = this.b, pl = m.pl, foe = 1 - pl, me = pl === 0, notes = [], caps = [];
      if (m.kind === 'place') { b[m.to] = pl * 2 + 1; this.hand[pl]--; }
      else { b[m.to] = b[m.from]; b[m.from] = 0; if (m.kind === 'back') { this.out[pl] = this.out[pl].filter(i => i !== m.from); notes.push(`${me ? 'You put your' : 'The Scribe puts its'} ${agnQueen(b[m.to]) ? 'queen' : 'guard'} back.`); } }
      if (m.kind !== 'place') { // no captures while the guards are being placed
        const nb = AGN_NB[m.to];
        for (let d = 0; d < 6; d++) { const j = nb[d]; if (j < 0 || agnSide(b[j]) !== foe) continue; const k = AGN_NB[j][d]; if (k >= 0 && agnSide(b[k]) === pl && !this.out[foe].includes(j)) { this.out[foe].push(j); caps.push(j); } }
        if (caps.length) { const q = caps.some(j => agnQueen(b[j])), n = caps.length; notes.push(`${me ? 'You capture' : 'The Scribe captures'} ${q ? `${me ? 'its' : 'your'} queen${n > 1 ? ` and ${n > 2 ? n - 1 + ' guards' : 'a guard'}` : ''}` : n > 1 ? `${n} guards` : 'a guard'}.`); }
      }
      this.quiet = caps.length || m.kind || AGN_RING[m.to] < AGN_RING[m.from] ? 0 : this.quiet + 1; this.ply++; this.last = [m.from === undefined ? -1 : m.from, m.to];
      if (AGN_INNER.every(i => b[i] === pl * 2 + 1)) {
        const queen = b[AGN_THRONE] === pl * 2 + 2;
        this.win = queen ? { winner: pl, text: me ? 'Your queen is on the throne with her six guards round her.' : 'The Scribe\'s queen is on the throne with her six guards round her.' }
          : { winner: foe, text: `${me ? 'Your' : 'The Scribe\'s'} guards closed round the throne without ${me ? 'your' : 'its'} queen on it.` };
      }
      return { note: notes.join(' '), caps };
    },
    result() { return this.win || (this.quiet >= this.QUIET ? { winner: -1, text: 'Forty turns each with nothing gained: a draw.' } : this.ply >= this.MOST ? { winner: -1, text: 'A hundred and twenty turns each, and neither queen is home: a draw.' } : null); },
    snapshot() { return [this.b.slice(), this.out.map(o => o.slice()), this.win, this.ply, this.quiet, this.last, this.hand.slice()]; },
    restore(s) { this.b = s[0].slice(); this.out = s[1].map(o => o.slice()); [, , this.win, this.ply, this.quiet, this.last] = s; this.hand = s[6].slice(); },
    /* Turns still needed, more or less. The queen's steps to the throne, and for every empty place round it the
     * steps of the nearest guard left to fill it. A place an enemy holds must be cleared first: with the queen on the
     * throne, by a guard standing just behind it. */
    distance(pl) {
      const b = this.b, G = pl * 2 + 1, Q = G + 1, held = this.out[pl], free = AGN_FREE; let s = 0, n = 0, inner = 0;
      for (let i = 0; i < 91; i++) if (b[i] === G) { if (AGN_RING[i] > 1 || held.includes(i)) free[n++] = held.includes(i) ? -1 : i; else inner++; } else if (b[i] === Q) s += held.includes(i) ? (b[AGN_THRONE] ? 2.4 : 1.1) : AGN_RING[i] * 1.15;
      const home = b[AGN_THRONE] === Q; let left = n;
      for (let d = 0; d < 6 && left; d++) {
        const at = AGN_INNER[d], v = b[at]; if (v === G) continue;
        const block = v !== 0, goal = block ? AGN_NB[at][d] : at; let bi = 0, bd = 99;
        for (let k = 0; k < left; k++) { const f = free[k], x = f < 0 ? 5.4 - (block ? 1 : 0) : AGN_D[f * 91 + goal] + (AGN_RING[f] < AGN_RING[goal] ? 2 : 0); if (x < bd) { bd = x; bi = k; } }
        s += bd + (block ? 1.6 + (home ? 0 : 0.6) : 0) + 0.25; free[bi] = free[--left];
      }
      if (home) s -= 0.6; else if (inner === 5) s += 0.8; // five guards home and the queen still out leaves one door
      if (b[AGN_THRONE] === (1 - pl) * 2 + 2) s += 1.5;
      return s + this.hand[pl] * 3;
    },
    turns(pl) {
      let ms = this.legal(pl); const b = this.b;
      if (ms[0].pass) return [ms]; // shut in: nothing to weigh
      if (this.hand[pl]) { const near = ms.filter(m => AGN_RING[m.to] < 3); if (near.length) ms = near; } // while placing, only the middle is worth a thought
      else if (this.out[pl].length && agnQueen(b[ms.length ? ms[0].from : 0])) { const near = ms.filter(m => AGN_RING[m.to] < 3); if (near.length) ms = near; }
      const key = m => { const nb = AGN_NB[m.to]; let k = m.from === undefined ? 0 : (AGN_RING[m.from] - AGN_RING[m.to]) * 2; for (let d = 0; d < 6; d++) { const j = nb[d]; if (j >= 0 && agnSide(b[j]) === 1 - pl) { const e = AGN_NB[j][d]; if (e >= 0 && e !== m.from && agnSide(b[e]) === pl) k += 8; } } return k; };
      return ms.map(m => [key(m), m]).sort((x, y) => y[0] - x[0]).map(x => [x[1]]);
    },
    terminal(pl, depth) { if (this.win) return this.win.winner === pl ? 1000 + depth : -1000 - depth; return this.quiet >= this.QUIET || this.ply >= this.MOST ? 0 : null; },
    evaluate(pl) { return (this.distance(1 - pl) - this.distance(pl)) * 5 + 2; },
    aiPlan(pl, depth) {
      if (LEVEL.name === 'gentle' && Math.random() < 0.25) { const ms = this.turns(pl); return ms[(Math.random() * Math.min(8, ms.length)) | 0]; }
      return bestPlan(this, pl, depth, pick(2, 3, 8));
    },
  };

  /* ----------------------------------------------------------- Four in a Row
   * Balls dropped into seven chutes, six deep: cell = col * 6 + row, row 0 at the bottom. b holds 0 empty, 1 the
   * visitor's dark balls, 2 the Scribe's light ones; h[col] is how many balls are in a chute. */
  const FIR_LINES = [], FIR_OF = Array.from({ length: 42 }, () => []);
  for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const ec = c + 3 * dc, er = r + 3 * dr; if (ec > 6 || er > 5 || er < 0) continue;
    const l = [0, 1, 2, 3].map(k => (c + k * dc) * 6 + r + k * dr); l.forEach(q => FIR_OF[q].push(FIR_LINES.length)); FIR_LINES.push(l);
  }
  const FIR_COLS = [3, 2, 4, 1, 5, 0, 6];
  const FIR_KEYS = (() => { let x = 20261225; const nx = () => { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; return x >>> 5; }; return Array.from({ length: 84 }, () => [nx(), nx()]); })();
  const FOURROW = {
    id: 'fourrow', name: 'Four in a Row', dice: false, first: 0, LINES: FIR_LINES,
    rules: [
      'You have the dark balls and go first; the Scribe has the light ones. There are twenty-one each.',
      'Take turns to drop a ball down one of the seven chutes. It falls to the lowest empty place.',
      'The first to have four of their own in an unbroken line, across, upright or slanting, wins. If all forty-two places fill without one, it is a draw.',
      'Whoever goes first can always win, if they begin in the middle and never slip. At Sharp the Scribe will find it hard to forgive a slip.'
    ],
    source: 'The usual rules of the dropping form of four in a row, on seven chutes of six. That the first player wins was shown separately by James D. Allen and Victor Allis in 1988.',
    init() { this.b = new Uint8Array(42); this.h = Array(7).fill(0); this.ply = 0; this.win = -1; this.line = null; this.last = -1; },
    legal(pl) { if (this.win >= 0) return []; const out = []; for (let c = 0; c < 7; c++) if (this.h[c] < 6) out.push({ pl, col: c }); return out; },
    apply(m) {
      const q = m.col * 6 + this.h[m.col], v = m.pl + 1; this.b[q] = v; this.h[m.col]++; this.ply++; this.last = q;
      const won = FIR_OF[q].filter(l => FIR_LINES[l].every(x => this.b[x] === v));
      if (won.length) { this.win = m.pl; this.line = [...new Set(won.flatMap(l => FIR_LINES[l]))]; }
      return { note: '', cell: q };
    },
    result() { return this.win >= 0 ? { winner: this.win, text: this.win === 0 ? 'Four dark balls in a row.' : 'Four light balls in a row.' } : this.ply >= 42 ? { winner: -1, text: 'All forty-two places are full, with no four in a row.' } : null; },
    snapshot() { return [this.b.slice(), this.h.slice(), this.ply, this.win, this.line, this.last]; },
    restore(s) { this.b = s[0].slice(); this.h = s[1].slice(); [, , this.ply, this.win, this.line, this.last] = s; },
    /* A search of its own, fast enough to see to the end from about the middle of the game: moves are made on the
     * board and taken back, positions already met are remembered, and a threat to win at once is answered at once.
     * Short of the end a position is worth its open lines, and most of all threes whose empty place lies on an odd
     * row (for the first player) or an even one (for the second), since that player will be the one to fill it. */
    think(pl, maxDepth, ms) {
      const b = this.b, h = this.h, t0 = Date.now(), seen = new Map(); let ply = this.ply, n = 0, k1 = 0, k2 = 0, late = false;
      for (let q = 0; q < 42; q++) if (b[q]) { const k = FIR_KEYS[(b[q] - 1) * 42 + q]; k1 ^= k[0]; k2 ^= k[1]; }
      const wins = (q, v) => { for (const l of FIR_OF[q]) { const L = FIR_LINES[l]; let ok = true; for (let i = 0; i < 4; i++) if (L[i] !== q && b[L[i]] !== v) { ok = false; break; } if (ok) return true; } return false; };
      const put = (c, v) => { const q = c * 6 + h[c]++; b[q] = v; ply++; const k = FIR_KEYS[(v - 1) * 42 + q]; k1 ^= k[0]; k2 ^= k[1]; };
      const lift = (c, v) => { const q = c * 6 + --h[c]; b[q] = 0; ply--; const k = FIR_KEYS[(v - 1) * 42 + q]; k1 ^= k[0]; k2 ^= k[1]; };
      const value = v => { // for the player whose balls are v
        let s = 0; for (const L of FIR_LINES) { let x = 0, y = 0, e = 0; for (let i = 0; i < 4; i++) { const w = b[L[i]]; if (w === 1) x++; else if (w === 2) y++; else e = L[i]; }
          if (x && y) continue; if (x === 3) s += (e % 6) % 2 === 0 ? 28 : 10; else if (y === 3) s -= (e % 6) % 2 === 1 ? 22 : 8; else s += x === 2 ? 4 : x === 1 ? 1 : y === 2 ? -4 : y === 1 ? -1 : 0; }
        return v === 1 ? s : -s;
      };
      const go = (v, depth, alpha, beta) => {
        if ((++n & 1023) === 0 && Date.now() - t0 > ms) { late = true; return 0; }
        if (ply >= 42) return 0;
        let must = -1; for (let c = 0; c < 7; c++) if (h[c] < 6) { const q = c * 6 + h[c]; if (wins(q, v)) return 10000 - ply; if (must < 0 && wins(q, 3 - v)) must = c; }
        if (depth <= 0) return value(v);
        const key = k1 * 67108864 + k2, was = seen.get(key); let first = -1;
        if (was) { first = was[3]; if (was[0] >= depth) { if (was[1] === 0) return was[2]; if (was[1] === 1 && was[2] >= beta) return was[2]; if (was[1] === 2 && was[2] <= alpha) return was[2]; } }
        let best = -1e9, bc = -1; const a0 = alpha;
        for (let i = -1; i < 7; i++) {
          const c = must >= 0 ? must : i < 0 ? first : FIR_COLS[i]; if (c < 0 || h[c] > 5 || (i >= 0 && c === first && must < 0)) continue;
          put(c, v); const s = -go(3 - v, must >= 0 ? depth : depth - 1, -beta, -alpha); lift(c, v); if (late) return 0;
          if (s > best) { best = s; bc = c; } if (best > alpha) alpha = best; if (alpha >= beta || must >= 0) break;
        }
        if (seen.size < 600000) seen.set(key, [depth, best >= beta ? 1 : best <= a0 ? 2 : 0, best, bc]);
        return best;
      };
      const v = pl + 1; let order = FIR_COLS.filter(c => h[c] < 6), out = order.map(c => ({ c, s: 0 }));
      for (let d = 1; d <= maxDepth; d++) {
        const now = [];
        for (const c of order) {
          const q = c * 6 + h[c]; let s; if (wins(q, v)) s = 10000 - ply; else { put(c, v); s = -go(3 - v, d - 1, -1e9, 1e9); lift(c, v); }
          if (late) break; now.push({ c, s });
        }
        if (late) break; out = now.sort((x, y) => y.s - x.s); order = out.map(x => x.c);
        if (Math.abs(out[0].s) > 9000 || out.every(x => Math.abs(x.s) > 9000) || d > 42 - ply) break;
      }
      return out;
    },
    aiPlan(pl, depth) {
      const lvl = LEVEL.name, free = this.legal(pl); if (!free.length) return [];
      if (lvl === 'gentle' && Math.random() < 0.3) return [free[(Math.random() * free.length) | 0]];
      const got = this.think(pl, depth || pick(1, 4, 42), BUDGET_MS[lvl]), top = got[0].s, near = got.filter(x => x.s >= top - pick(6, 2, 0));
      return [{ pl, col: near[(Math.random() * near.length) | 0].c }];
    },
  };

  /* --------------------------------------------------------- Bulls and Cows
   * Each side writes a secret number of four (or three) different digits, and they take turns to guess. secret[pl]
   * holds the digits as cards, pl * 10 + digit, so that online the other side is sent only backs; guess is the number
   * being written now, and tries[pl] every guess that player has made, with its answer. */
  const bulAnswer = (a, b) => { let bulls = 0, cows = 0; for (let i = 0; i < a.length; i++) { const j = b.indexOf(a[i]); if (j === i) bulls++; else if (j >= 0) cows++; } return [bulls, cows]; };
  const BUL_ALL = n => { const out = [], go = p => { if (p.length === n) { out.push(p); return; } for (let d = 0; d < 10; d++) if (!p.includes(d)) go(p.concat(d)); }; go([]); return out; };
  const bulSay = (b, c) => (b + c ? [b ? `${b} bull${b > 1 ? 's' : ''}` : '', c ? `${c} cow${c > 1 ? 's' : ''}` : ''].filter(Boolean).join(' and ') : 'nothing');
  const BULLS = {
    id: 'bulls', name: 'Bulls and Cows', dice: false, first: 0, n: 4, answer: bulAnswer, handWord: 'number',
    variants: [{ id: '4', label: 'Four digits' }, { id: '3', label: 'Three digits' }], variant: '4', variantLabel: 'Numbers',
    setVariant(id) { this.variant = id === '3' ? '3' : '4'; this.n = +this.variant; },
    cardName: id => (id >= 0 ? `the digit ${id % 10}` : 'a digit'),
    get rules() {
      const n = this.n === 3 ? 'three' : 'four';
      return [
        `Each side writes down a secret number of ${n} digits, all different. It may begin with 0. Choose yours, or press Pick one for me.`,
        `Then take turns to guess the other's number. You guess first. A guess is also ${n} different digits.`,
        'The answer is given in bulls and cows. A bull is a right digit in the right place; a cow is a right digit in the wrong place. If the number is 4271 and the guess 1234, the answer is one bull (the 2) and two cows (the 4 and the 1).',
        'Whoever finds the number in fewer guesses wins. If you find it first, the Scribe still has its last guess of the round, and if that is right too, the game is drawn.'
      ];
    },
    source: 'The pencil-and-paper game as usually played. That the round is finished is one common custom; in others the first right guess wins.',
    init() { this.secret = [[], []]; this.ready = [false, false]; this.guess = []; this.tries = [[], []]; this.stage = 'hide'; this.toMove = 0; this.found = [false, false]; this.over = null; },
    digits(pl) { return this.secret[pl].map(c => (c >= 0 ? c % 10 : -1)); },
    get followPrompt() { return this.prompt0(); },
    prompt0(pl = this.toMove) {
      if (this.stage === 'hide') return this.secret[pl].length < this.n ? `Write your secret number: ${this.n === 3 ? 'three' : 'four'} different digits.${this.secret[pl].length ? '' : ' The Scribe has to guess it.'}` : 'That is your number. Press Ready, or rub it out.';
      return this.guess.length < this.n ? `Guess the Scribe's number: ${this.guess.length ? `${this.guess.join(' ')}, and ${this.n - this.guess.length} more` : `choose ${this.n === 3 ? 'three' : 'four'} digits`}.` : `Guess ${this.guess.join('')}?`;
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return []; const out = [];
      if (this.stage === 'hide') {
        const mine = this.secret[pl]; if (mine.length < this.n) for (let d = 0; d < 10; d++) if (!mine.includes(pl * 10 + d)) out.push({ pl, kind: 'hide', card: pl * 10 + d });
        if (mine.length === this.n) out.push({ pl, kind: 'ready', label: 'Ready' });
        if (mine.length) out.push({ pl, kind: 'rub', label: 'Rub out' }); if (!mine.length) out.push({ pl, kind: 'auto', label: 'Pick one for me' });
        return out;
      }
      if (this.guess.length < this.n) for (let d = 0; d < 10; d++) if (!this.guess.includes(d)) out.push({ pl, kind: 'digit', d });
      if (this.guess.length === this.n) out.push({ pl, kind: 'ask', label: `Guess ${this.guess.join('')}` });
      if (this.guess.length) out.push({ pl, kind: 'rub', label: 'Rub out' });
      return out;
    },
    apply(m) {
      const pl = m.pl, foe = 1 - pl, me = pl === 0, mine = this.secret[pl];
      if (m.kind === 'hide') { mine.push(m.card); return { note: '' }; }
      if (m.kind === 'digit') { this.guess.push(m.d); return { note: '' }; }
      if (m.kind === 'rub') { (this.stage === 'hide' ? mine : this.guess).pop(); return { note: '' }; }
      if (m.kind === 'auto') { // drawn here (online, by the referee, and sent with the move to its own seat)
        let c = Array.isArray(m.cards) && m.cards.length === this.n ? m.cards.slice() : null;
        if (!c) { const all = Array.from({ length: 10 }, (_, d) => d); c = []; while (c.length < this.n) c.push(pl * 10 + all.splice((Math.random() * all.length) | 0, 1)[0]); }
        this.secret[pl] = c; return { note: '', moveFacts: { cards: c.slice() } };
      }
      if (m.kind === 'ready') {
        this.ready[pl] = true; if (this.ready[foe]) { this.stage = 'guess'; this.toMove = 0; return { note: `${me ? 'You have' : 'The Scribe has'} a number. You guess first.`, events: [{ type: 'begin' }] }; }
        this.toMove = foe; return { note: `${me ? 'You have' : 'The Scribe has'} a number.` };
      }
      const g = this.guess.slice(), [bulls, cows] = m.said || bulAnswer(g, this.digits(foe)); this.tries[pl].push({ d: g, bulls, cows }); this.guess = [];
      const right = bulls === this.n; if (right) this.found[pl] = true;
      let note = `${me ? 'You guess' : 'The Scribe guesses'} ${g.join('')}: ${right ? 'right!' : bulSay(bulls, cows) + '.'}`;
      if (pl === 1 && (this.found[0] || this.found[1])) {
        const k = this.tries[1].length, w = this.found[0] && this.found[1] ? -1 : this.found[0] ? 0 : 1;
        this.over = { winner: w, text: w < 0 ? `Both numbers were found on guess ${k}: a draw.` : w === 0 ? `You found the Scribe's number in ${k} ${k > 1 ? 'guesses' : 'guess'}.` : `The Scribe found your number in ${k} ${k > 1 ? 'guesses' : 'guess'}.` };
      } else if (right) note += ' The Scribe has one more guess to draw level.';
      this.toMove = foe; return { note, moveFacts: { said: [bulls, cows] }, events: [{ type: 'answer', pl, bulls, cows }] };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    result() { return this.over; }, ended() { return !!this.over; }, final() { return this.over; },
    /* The Scribe knows only its own guesses and their answers. Every level keeps the numbers that agree with them:
     * Gentle with its last two only, Fair with all. Sharp then asks the question whose answers would split what is
     * left into the most parts, even if that number cannot itself be right. */
    choose(pl) {
      const all = BUL_ALL(this.n), T = this.tries[pl], use = LEVEL.name === 'gentle' ? T.slice(-2) : T, asked = new Set(T.map(t => t.d.join('')));
      const fits = all.filter(x => !asked.has(x.join('')) && use.every(t => { const [b, c] = bulAnswer(t.d, x); return b === t.bulls && c === t.cows; }));
      const any = a => a[(Math.random() * a.length) | 0]; if (!fits.length) return any(all);
      if (LEVEL.name !== 'sharp' || fits.length < 3 || !T.length) return any(fits);
      const some = (a, k) => { if (a.length <= k) return a; const o = []; for (let i = 0; i < k; i++) o.push(any(a)); return o; };
      const probe = some(fits, 400); let best = null, bv = -1;
      const score = (g, fit) => { const n = new Map(); for (const x of probe) { const [b, c] = bulAnswer(g, x), k = b * 5 + c; n.set(k, (n.get(k) || 0) + 1); } let s = n.size + (fit ? 0.6 : 0), sq = 0; for (const v of n.values()) sq += v * v; return s - sq / (probe.length * probe.length) * 4; };
      for (const g of some(fits, 120)) { const s = score(g, true); if (s > bv) { bv = s; best = g; } }
      for (const g of some(all, 160)) { const s = score(g, false); if (s > bv) { bv = s; best = g; } }
      return best;
    },
    aiPlan(pl) {
      if (this.stage === 'hide') return this.secret[pl].length < this.n ? [this.secret[pl].length ? this.legal(pl)[0] : { pl, kind: 'auto' }] : [{ pl, kind: 'ready' }];
      if (this.guess.length === this.n) return [{ pl, kind: 'ask' }];
      return this.choose(pl).filter(d => !this.guess.includes(d)).slice(0, this.n - this.guess.length).map(d => ({ pl, kind: 'digit', d })).concat([{ pl, kind: 'ask' }]);
    },
  };

  /* -------------------------------------------------------------- Sugoroku
   * E-sugoroku, the picture race of Edo-period Japan: from Nihonbashi in Edo (0) along the fifty-three stations of the
   * Tōkaidō to Kyoto (54), with one die. */
  const SGK_NAMES = ['Nihonbashi', 'Shinagawa', 'Kawasaki', 'Kanagawa', 'Hodogaya', 'Totsuka', 'Fujisawa', 'Hiratsuka', 'Ōiso', 'Odawara', 'Hakone', 'Mishima', 'Numazu', 'Hara', 'Yoshiwara', 'Kanbara', 'Yui', 'Okitsu', 'Ejiri', 'Fuchū', 'Mariko', 'Okabe', 'Fujieda', 'Shimada', 'Kanaya', 'Nissaka', 'Kakegawa', 'Fukuroi', 'Mitsuke', 'Hamamatsu', 'Maisaka', 'Arai', 'Shirasuka', 'Futagawa', 'Yoshida', 'Goyu', 'Akasaka', 'Fujikawa', 'Okazaki', 'Chiryū', 'Narumi', 'Miya', 'Kuwana', 'Yokkaichi', 'Ishiyakushi', 'Shōno', 'Kameyama', 'Seki', 'Sakashita', 'Tsuchiyama', 'Minakuchi', 'Ishibe', 'Kusatsu', 'Ōtsu', 'Kyoto'];
  const SGK_SPECIAL = {
    2: { to: 3, note: 'The Rokugō ferry is waiting: on to Kanagawa.' }, 10: { skip: 1, note: 'The Hakone barrier: papers to be checked.' }, 20: { again: true, note: 'Yam soup at Mariko, and off again: another throw.' },
    23: { skip: 1, note: 'No bridge over the Ōi, and the river is high.' }, 31: { to: 30, note: 'Turned back at the Arai barrier, to Maisaka.' }, 41: { to: 42, note: 'By sea from Miya, seven ri to Kuwana.' },
    47: { skip: 1, note: 'A side trip from Seki to the shrines at Ise.' }, 52: { to: 50, note: 'The wrong road at the Kusatsu crossroads: back to Minakuchi.' },
  };
  const SUGOROKU = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'sugoroku', name: 'Sugoroku', dice: true, pipDice: true, oneDie: true, autoMove: true, first: 0, N: 1, HOME: 54, NAMES: SGK_NAMES, SPECIAL: SGK_SPECIAL,
    rules: [
      'Travel from the bridge at Nihonbashi, in Edo, to Kyoto, along the fifty-three stations of the Tōkaidō road. Throw the die and move your piece that many stations.',
      'Some stations help or hinder. The ferries at Kawasaki (2) and Miya (41) carry you on to the next station. At Mariko (20) you stop for yam soup and throw again.',
      'You miss a turn at the Hakone barrier (10), at the Ōi river (23), which had no bridge, and at Seki (47), where you go aside to the shrines at Ise. The Arai barrier (31) turns you back one station, and at the Kusatsu crossroads (52) you take the wrong road, back to 50.',
      'The first to reach Kyoto by an exact throw wins. That is agari, the finish. Throw too many and you go back by what is left over.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'The road and its stations are those of the Edo-period boards. Every printed sheet had its own penalties, or none; the barriers, ferries and river here are real places on the road, but which stations help and hinder, and how, is the hall\'s choice.',
    init() { this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n); this.pos = this.seatList().map(() => [0]); this.skip = this.seatList().map(() => 0); },
    roll() { const a = 1 + ((Math.random() * 6) | 0); return { faces: [a], value: a }; },
    skipTurn(pl) { if (!this.skip[pl]) return ''; this.skip[pl]--; return `${this.who(pl)} ${this.v(pl, 'wait', 'waits')} at ${SGK_NAMES[this.pos[pl][0]]} this turn.`; },
    plan(pl, roll) {
      const from = this.pos[pl][0], notes = [], path = []; let at = from, dir = 1, skip = 0, again = false;
      for (let k = 0; k < roll.value; k++) { if (at === 54) dir = -1; at += dir; path.push(at); }
      if (dir < 0) notes.push(`${this.who(pl)} ${this.v(pl, 'throw')} too many for Kyoto and ${this.v(pl, 'go', 'goes')} back.`);
      const s = SGK_SPECIAL[at]; if (s) { notes.push(s.note); if (s.to) { at = s.to; path.push(at); } skip = s.skip || 0; again = !!s.again; if (skip) notes.push(`${this.who(pl)} ${this.v(pl, 'miss', 'misses')} a turn.`); }
      if (at === 54) notes.push(`${this.who(pl)} ${this.v(pl, 'reach', 'reaches')} Kyoto: agari!`); else if (!s) notes.push(`${this.who(pl)} ${this.v(pl, 'come', 'comes')} to ${SGK_NAMES[at]}.`);
      return { pl, i: 0, from, to: at, path, skip, again, notes };
    },
    legal(pl, value, roll) { return [this.plan(pl, roll || { faces: [value], value })]; },
    steps(m) { return m.path; },
    apply(m) { this.pos[m.pl][0] = m.to; this.skip[m.pl] = m.skip; return { moved: [], note: m.notes.join(' ') }; },
    extra(m) { return !!(m && m.again); },
    extraNote: 'Throw again.',
    done(pl) { return this.pos[pl][0] === 54; }, home(pl) { return this.pos[pl][0] === 54 ? 1 : 0; },
    ai(moves) { return moves[0]; }, aiPlan(pl, moves) { return [moves[0]]; },
  };

