/*
 * Librarium Archives: game rules.
 *
 * Pure rule engines with no rendering code, so they can be tested in Node
 * (npm test) and reused by any front end. Each game keeps its state in
 * `pos[player][piece]`; player 0 is the visitor, player 1 is the Scribe.
 *
 *   Royal Game of Ur: positions 0 (waiting) .. 14 (on board), 15 (borne off).
 *     Squares 5-12 are the shared middle row; rosettes at 4, 8 and 14.
 *   Senet: positions are houses 1..30, 31 means borne off.
 */
(function (root) {
  'use strict';

  /* How hard the Scribe plays: 'gentle', 'fair' (default) or 'sharp'.
   * Strategy games search deeper or shallower; race games add or remove luck. */
  const LEVEL = { name: 'fair' };
  const LEVELS = ['gentle', 'fair', 'sharp'];
  function setLevel(name) { if (LEVELS.includes(name)) LEVEL.name = name; return LEVEL.name; }
  const pick = (gentle, fair, sharp) => (LEVEL.name === 'gentle' ? gentle : LEVEL.name === 'sharp' ? sharp : fair);
  // Gentle play sometimes just picks any legal move.
  const wander = moves => (LEVEL.name === 'gentle' && Math.random() < 0.45 ? moves[(Math.random() * moves.length) | 0] : null);
  const DICE_P = [1, 4, 6, 4, 1].map(v => v / 16);
  /* Tables for three or four. Against the Scribe at one screen, a move's pl is 0 for you and 1 for every seat the
   * Scribe plays, and the rules name seat 0 "you". Online, the server tells the engine which seats people play
   * (g.people, one flag a seat) before the deal: then pl is the seat itself, and the rules name every seat by its
   * place at the table (South, West…), as several people read the same words. */
  const seatPlays = (g, s, pl) => (g.people ? s === pl : (s === 0) === (pl === 0));
  const isYou = (g, s) => !g.people && s === 0;
  const COMPASS = ['South', 'West', 'North', 'East'];
  /* A card table whose number of seats is chosen (seatCounts, beside seats): each seat named by its place round
   * the table, clockwise from the near one, South, as play passes to the left. */
  const ROUND = { 3: ['South', 'West', 'East'], 5: ['South', 'West', 'Northwest', 'Northeast', 'East'], 6: ['South', 'Southwest', 'Northwest', 'North', 'Northeast', 'Southeast'],
    7: ['South', 'Southwest', 'West', 'Northwest', 'Northeast', 'East', 'Southeast'], 8: ['South', 'Southwest', 'West', 'Northwest', 'North', 'Northeast', 'East', 'Southeast'] };
  const roundNames = n => ROUND[n] || COMPASS;
  /* Tables where the number of players is chosen (maxPlayers, and playerCounts when not every number between
   * fits the board). The hall sets g.players before init, 2 when nothing says otherwise (online, the tests, the
   * server); init keeps it as this.n, and pl is the seat itself, 0 to n - 1, at two as at four. With more than two
   * at the table the hall names every seat (this.names: You, a colour, or a colour's Scribe) and the rules speak of
   * each by that name; at two, seat 0 is you and seat 1 the Scribe, as at every other table. At a table for more
   * than two a result's winner is the winning seat (-1 for none). */
  const PLAYERS = {
    playerCount() { const c = this.playerCounts || [], n = this.players | 0 || this.playersDefault || 2; return c.length ? (c.includes(n) ? n : c[0]) : Math.max(2, Math.min(this.maxPlayers || 2, n)); },
    seatList() { return Array.from({ length: this.n || 2 }, (_, s) => s); },
    others(pl) { return this.seatList().filter(s => s !== pl); },
    who(pl) { return this.names ? this.names[pl] : pl === 0 ? 'You' : 'The Scribe'; },
    whom(pl) { const w = this.who(pl); return w === 'You' ? 'you' : w.replace(/^The /, 'the '); }, // within a sentence
    whose(pl, low) { const w = this.who(pl), s = w === 'You' ? 'Your' : w + '\'s'; return low ? s.replace(/^Your$/, 'your').replace(/^The /, 'the ') : s; },
    v(pl, base, third) { return this.who(pl) === 'You' ? base : third || base + 's'; }, // "You climb", "Blue climbs"
    // The next seat still in the game, clockwise.
    nextSeat(pl) { const n = this.n || 2; for (let k = 1; k <= n; k++) { const s = (pl + k) % n; if (!this.isOut || !this.isOut(s)) return s; } return pl; },
  };
  const UR = {
    id: 'ur', name: 'The Royal Game of Ur', N: 7, sides: ['shell', 'lapis'],
    rules: [
      'Throw the four dice and count the marked tips facing up, from 0 to 4.',
      'Enter a new piece or move one already on the board by that many squares. Your route runs along your own row, up the shared middle row, and back into your row.',
      'Land on an opponent in the middle row to send it back to the start.',
      'Landing on a rosette earns another throw. The middle rosette is a safe square.',
      'Bear a piece off with an exact throw. The first to bear off all seven wins.'
    ],
    source: 'Rules after Irving Finkel\'s translation of a Babylonian tablet from about 177 BCE.',
    init() { this.pos = [Array(7).fill(0), Array(7).fill(0)]; },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); return { faces: f, value: f.reduce((a, b) => a + b, 0) }; },
    rosette: p => p === 4 || p === 8 || p === 14,
    shared: p => p >= 5 && p <= 12,
    at(pl, p) { return this.pos[pl].indexOf(p); },
    legal(pl, r) {
      if (r === 0) return [];
      const moves = []; let entered = false;
      this.pos[pl].forEach((p, i) => {
        if (p === 15) return;
        if (p === 0) { if (entered) return; entered = true; }
        const t = p + r; if (t > 15) return;
        if (t < 15 && this.at(pl, t) >= 0) return;
        let cap = -1;
        if (this.shared(t)) { const o = this.at(1 - pl, t); if (o >= 0) { if (t === 8) return; cap = o; } }
        moves.push({ pl, i, from: p, to: t, cap });
      });
      return moves;
    },
    steps(m) { const s = []; for (let p = m.from + 1; p <= m.to; p++) s.push(p); return s; },
    apply(m) {
      this.pos[m.pl][m.i] = m.to;
      const moved = [];
      let note = '';
      if (m.cap >= 0) { this.pos[1 - m.pl][m.cap] = 0; moved.push({ pl: 1 - m.pl, i: m.cap }); note = m.pl === 0 ? 'Captured. The Scribe\'s piece goes back to the start.' : 'The Scribe captured your piece. It goes back to the start.'; }
      else if (m.to === 15) note = m.pl === 0 ? 'Borne off.' : 'The Scribe bears a piece off.';
      return { moved, note };
    },
    extra(m) { return this.rosette(m.to); },
    extraNote: 'Rosette. Throw again.',
    done(pl) { return this.pos[pl].every(p => p === 15); },
    home(pl) { return this.pos[pl].filter(p => p === 15).length; },
    threat(opp, sq) {
      if (!this.shared(sq) || sq === 8) return 0;
      let p = 0; const seen = new Set();
      this.pos[opp].forEach(q => { const d = sq - q; if (q >= 1 && d >= 1 && d <= 4 && !seen.has(d)) { seen.add(d); p += DICE_P[d]; } });
      return Math.min(1, p);
    },
    ai(moves) {
      const w = wander(moves); if (w) return w;
      let best = moves[0], bs = -1e9;
      for (const m of moves) {
        const opp = 1 - m.pl; let s = 0;
        if (m.to === 15) s += 55;
        if (m.cap >= 0) s += 45 + m.to * 1.5;
        if (this.rosette(m.to)) s += m.to === 8 ? 40 : 28;
        s -= this.threat(opp, m.to) * 42;
        s += this.threat(opp, m.from) * 30;
        if (m.from === 8) s -= 12;
        if (m.from === 0) s += 8;
        s += m.to * 0.6 + Math.random() * pick(8, 3, 0.5);
        if (s > bs) { bs = s; best = m; }
      }
      return best;
    },
  };

  const SENET = {
    id: 'senet', name: 'Senet', N: 5, sides: ['spools', 'cones'],
    rules: [
      'Throw four sticks and count the white sides. No white sides counts as 5.',
      'A throw of 1, 4 or 5 earns another throw. A 2 or 3 ends your turn.',
      'Land on a lone opponent to swap places with it. Two pieces side by side guard each other, and three in a row form a wall that cannot be passed.',
      'Every piece must stop exactly on house 26, the House of Happiness. From there a 1 drops it into the House of Water, which washes it back to house 15. A 2, 3 or 4 moves it to the last houses, and a 5 bears it off.',
      'Pieces on houses 28, 29 and 30 leave with an exact 3, 2 or 1.',
      'The first to bear off all five pieces wins.'
    ],
    source: 'A modern reconstruction after Timothy Kendall (1978, revised since). The ancient rules were never written down.',
    init() { this.pos = [[1, 3, 5, 7, 9], [2, 4, 6, 8, 10]]; },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const w = f.reduce((a, b) => a + b, 0); return { faces: f, value: w || 5 }; },
    occ(sq) { for (const pl of [0, 1]) { const i = this.pos[pl].indexOf(sq); if (i >= 0) return { pl, i }; } return null; },
    legal(pl, r) {
      const opp = 1 - pl, moves = [];
      const isOpp = s => { const o = this.occ(s); return !!o && o.pl === opp; };
      this.pos[pl].forEach((p, i) => {
        if (p === 31) return;
        if (p >= 28) { if (r === 31 - p) moves.push({ pl, i, from: p, to: 31 }); return; }
        let t;
        if (p === 26) t = r === 5 ? 31 : 26 + r;
        else {
          t = p + r; if (t > 26) return;
          for (let s = p + 1; s < t; s++) if (isOpp(s) && isOpp(s + 1) && isOpp(s + 2)) return;
        }
        if (t === 31) { moves.push({ pl, i, from: p, to: 31 }); return; }
        if (t === 27) { moves.push({ pl, i, from: p, to: 27, water: true }); return; }
        const o = this.occ(t);
        if (o) {
          if (o.pl === pl) return;
          if (t === 26 || t === 28 || t === 29) return;
          if (isOpp(t - 1) || isOpp(t + 1)) return;
          moves.push({ pl, i, from: p, to: t, swap: o.i }); return;
        }
        moves.push({ pl, i, from: p, to: t });
      });
      return moves;
    },
    steps(m) {
      if (m.from >= 26) return [m.to];
      const s = []; for (let p = m.from + 1; p <= m.to; p++) s.push(p); return s;
    },
    apply(m) {
      const moved = []; let note = '';
      if (m.swap != null) {
        this.pos[1 - m.pl][m.swap] = m.from; moved.push({ pl: 1 - m.pl, i: m.swap });
        note = m.pl === 0 ? 'You swap places with the Scribe\'s piece.' : 'The Scribe swaps places with your piece.';
      }
      if (m.water) {
        let d = 15; while (d >= 1 && this.occ(d)) d--;
        if (d < 1) { d = 16; while (this.occ(d)) d++; }
        this.pos[m.pl][m.i] = 27;
        m.washTo = d;
        this.pos[m.pl][m.i] = d; moved.push({ pl: m.pl, i: m.i });
        note = 'The House of Water. The piece is washed back to house ' + d + '.';
      } else {
        this.pos[m.pl][m.i] = m.to;
        if (m.to === 31) note = m.pl === 0 ? 'Borne off.' : 'The Scribe bears a piece off.';
        else if (m.to === 26 && !note) note = 'The House of Happiness.';
      }
      return { moved, note };
    },
    extra(m, roll) { return roll === 1 || roll === 4 || roll === 5; },
    extraNote: 'A throw of 1, 4 or 5. Throw again.',
    done(pl) { return this.pos[pl].every(p => p === 31); },
    home(pl) { return this.pos[pl].filter(p => p === 31).length; },
    ai(moves) {
      const w = wander(moves); if (w) return w;
      let best = moves[0], bs = -1e9;
      for (const m of moves) {
        const pl = m.pl; let s = 0;
        const mine = sq => { const o = this.occ(sq); return o && o.pl === pl && !(o.i === m.i); };
        if (m.to === 31) s += 60;
        if (m.water) s -= 70;
        if (m.to === 26) s += 30;
        if (m.swap != null) s += 20 + (m.to - m.from) * 3;
        if (!m.water && m.to <= 30 && (mine(m.to - 1) || mine(m.to + 1))) s += 10;
        if (m.from < 26 && (mine(m.from - 1) || mine(m.from + 1))) s -= 5;
        if (m.to >= 28 && m.to <= 30) s += 12;
        s += (m.to === 31 ? 30 : m.water ? 0 : m.to) * 0.5 + Math.random() * pick(8, 3, 0.5);
        if (s > bs) { bs = s; best = m; }
      }
      return best;
    },
  };

  // Race games roll dice and pick one move; mark them so the table shows a Throw button.
  UR.dice = SENET.dice = true;
  UR.first = SENET.first = 0;
  UR.aiPlan = function (pl, moves) { return [this.ai(moves)]; };
  SENET.aiPlan = UR.aiPlan;

  /* Shared negamax search for the strategy games. Each game supplies
   * snapshot/restore, turns(pl) (a list of move sequences), terminal(pl, depth)
   * and evaluate(pl). */
  let deadline = Infinity, nodes = 0;
  const OUT_OF_TIME = { outOfTime: true };
  function negamax(G, pl, depth, alpha, beta) {
    if ((++nodes & 127) === 0 && Date.now() > deadline) throw OUT_OF_TIME;
    const t = G.terminal(pl, depth);
    if (t !== null) return t;
    if (depth === 0) return G.noisy && quiet ? quiesce(G, pl, alpha, beta, G.noisyDepth || 4) : G.evaluate(pl);
    let best = -Infinity;
    for (const seq of G.turns(pl)) {
      const s = G.snapshot();
      for (const m of seq) G.apply(m);
      const v = -negamax(G, 1 - pl, depth - 1, -beta, -alpha);
      G.restore(s);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  }
  // At the end of the search, an engine that names its captures (noisy) plays them out, so the Scribe does not
  // stop counting in the middle of an exchange. Each side may also stand pat on the position as it is.
  let quiet = true;
  function quiesce(G, pl, alpha, beta, q) {
    if (Date.now() > deadline) throw OUT_OF_TIME; // these nodes are dear (every one lists moves), so the clock is read at each
    const t = G.terminal(pl, 0); if (t !== null) return t;
    const stand = G.evaluate(pl);
    if (q === 0 || stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    for (const seq of G.noisy(pl)) {
      const s = G.snapshot();
      for (const m of seq) G.apply(m);
      const v = -quiesce(G, 1 - pl, -beta, -alpha, q - 1);
      G.restore(s);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function searchAt(G, pl, depth, first) {
    let best = null, bv = -Infinity;
    const turns = G.turns(pl);
    if (first) { // try the previous depth's choice first; it is usually still best
      const key = JSON.stringify(first), i = turns.findIndex(t => JSON.stringify(t) === key);
      if (i > 0) turns.unshift(turns.splice(i, 1)[0]);
    }
    const noise = pick(6, 0.6, 0.05);
    for (const seq of turns) {
      const s = G.snapshot();
      for (const m of seq) G.apply(m);
      // Each move after the first only has to show it can beat the best so far (less the noise that varies the
      // Scribe's play), so the search may stop early on the many that cannot: the same answer, far sooner.
      const floor = best === null ? -Infinity : bv - noise;
      const v = -negamax(G, 1 - pl, depth - 1, -Infinity, -floor) + Math.random() * noise;
      G.restore(s);
      if (best === null || v > bv) { bv = v; best = seq; } // even when every move loses, pick one
    }
    return best;
  }
  /* With a fixed depth (tests), search exactly that deep. Otherwise deepen one
   * ply at a time until the level's thinking budget would run out, so the
   * Scribe plays as well as the visitor's device allows without stalling. */
  const BUDGET_MS = { gentle: 120, fair: 600, sharp: 1500 };
  function bestPlan(G, pl, depth, maxDepth) {
    if (depth) return searchAt(G, pl, depth);
    const t0 = Date.now(), budget = BUDGET_MS[LEVEL.name], cap = pick(2, maxDepth, maxDepth + 2);
    const root = G.snapshot();
    quiet = false; // the first, one-move look always finishes: it plays out no captures, so it cannot run long
    let best;
    try { best = searchAt(G, pl, 1); } finally { quiet = true; }
    deadline = t0 + budget;
    try {
      for (let d = 2; d <= cap; d++) {
        if ((Date.now() - t0) * 3 > budget) break; // the next ply usually costs several times more
        best = searchAt(G, pl, d, best);
      }
    } catch (e) {
      if (e !== OUT_OF_TIME) throw e;
      G.restore(root); // an interrupted search leaves moves applied; put the board back
    } finally { deadline = Infinity; }
    return best;
  }

  /* --------------------------------------------------------- Nine Men's Morris
   * 24 points on three nested squares. Each ring is numbered clockwise from its
   * top-left corner: 0 TL, 1 top, 2 TR, 3 right, 4 BR, 5 bottom, 6 BL, 7 left;
   * ring r adds 8*r (0 outer, 1 middle, 2 inner). */
  const MORRIS_ADJ = (() => {
    const adj = Array.from({ length: 24 }, () => []);
    const link = (a, b) => { adj[a].push(b); adj[b].push(a); };
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) link(r * 8 + k, r * 8 + (k + 1) % 8);
    for (const k of [1, 3, 5, 7]) { link(k, k + 8); link(k + 8, k + 16); }
    return adj;
  })();
  const MORRIS_MILLS = (() => {
    const m = [];
    for (let r = 0; r < 3; r++) for (const k of [0, 2, 4, 6]) m.push([r * 8 + k, r * 8 + k + 1, r * 8 + (k + 2) % 8]);
    for (const k of [1, 3, 5, 7]) m.push([k, k + 8, k + 16]);
    return m;
  })();
  const MORRIS = {
    id: 'morris', name: "Nine Men's Morris", dice: false, first: 0, N: 9,
    rules: [
      'Take turns placing your nine pieces on empty points.',
      'Three of your pieces in a row along a drawn line make a mill. Each new mill lets you remove one of the Scribe\'s pieces. Pieces in a mill are protected unless every piece is in one.',
      'Once every piece is placed, move one piece along a line to a neighboring empty point.',
      'When you are down to three pieces, you may fly to any empty point.',
      'You lose when you have two pieces left or cannot move. A long stretch with no captures is a draw.'
    ],
    source: 'Traditional rules, as played across Europe since the Middle Ages.',
    followPrompt: 'Pick one of the Scribe\'s pieces to remove.',
    ADJ: MORRIS_ADJ, MILLS: MORRIS_MILLS,
    init() { this.board = Array(24).fill(-1); this.hand = [this.N, this.N]; this.quiet = 0; },
    onBoard(pl) { let n = 0; for (const v of this.board) if (v === pl) n++; return n; },
    count(pl) { return this.hand[pl] + this.onBoard(pl); },
    inMill(p, pl) { return this.MILLS.some(m => m.includes(p) && m.every(q => this.board[q] === pl)); },
    legal(pl) {
      const b = this.board, out = [];
      if (this.hand[pl] > 0) { for (let p = 0; p < 24; p++) if (b[p] < 0) out.push({ type: 'place', pl, to: p }); return out; }
      const fly = this.onBoard(pl) === 3;
      for (let p = 0; p < 24; p++) {
        if (b[p] !== pl) continue;
        const targets = fly ? b.map((v, q) => (v < 0 ? q : -1)).filter(q => q >= 0) : this.ADJ[p].filter(q => b[q] < 0);
        for (const q of targets) out.push({ type: 'move', pl, from: p, to: q, fly });
      }
      return out;
    },
    removals(pl) {
      const opp = 1 - pl, pts = [];
      for (let p = 0; p < 24; p++) if (this.board[p] === opp) pts.push(p);
      const free = pts.filter(p => !this.inMill(p, opp));
      return (free.length ? free : pts).map(p => ({ type: 'remove', pl, at: p }));
    },
    apply(m) {
      const b = this.board;
      if (m.type === 'remove') {
        b[m.at] = -1; this.quiet = 0;
        return { note: m.pl === 0 ? 'You remove one of the Scribe\'s pieces.' : 'The Scribe removes one of your pieces.' };
      }
      if (m.type === 'place') { b[m.to] = m.pl; this.hand[m.pl]--; } else { b[m.from] = -1; b[m.to] = m.pl; }
      this.quiet++;
      if (this.inMill(m.to, m.pl)) {
        const f = this.removals(m.pl);
        if (f.length) return { note: m.pl === 0 ? 'A mill.' : 'The Scribe makes a mill.', followUp: f };
      }
      return { note: '' };
    },
    result(pl) {
      for (const p of [0, 1]) if (this.count(p) < 3) return { winner: 1 - p, text: p === 0 ? 'You are down to two pieces.' : 'The Scribe is down to two pieces.' };
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no legal move.' : 'The Scribe has no legal move.' };
      if (this.quiet >= 120) return { winner: -1, text: 'A long stretch with no captures. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.board.slice(), this.hand.slice(), this.quiet]; },
    restore(s) { this.board = s[0].slice(); this.hand = s[1].slice(); this.quiet = s[2]; },
    turns(pl) {
      const out = [];
      for (const m of this.legal(pl)) {
        const s = this.snapshot(); const r = this.apply(m); this.restore(s);
        if (r.followUp) for (const f of r.followUp) out.push([m, f]); else out.push([m]);
      }
      // Mills and blocks first, so alpha-beta prunes more.
      return out.sort((a, b) => b.length - a.length);
    },
    terminal(pl, depth) {
      const r = this.result(pl);
      if (!r) return null;
      return r.winner === -1 ? 0 : r.winner === pl ? 1000 + depth : -1000 - depth;
    },
    evaluate(pl) {
      const opp = 1 - pl;
      let s = (this.count(pl) - this.count(opp)) * 12;
      for (const mill of this.MILLS) {
        let a = 0, o = 0, e = 0;
        for (const q of mill) { const v = this.board[q]; if (v === pl) a++; else if (v === opp) o++; else e++; }
        if (a === 2 && e === 1) s += 3; if (o === 2 && e === 1) s -= 3;
        if (a === 3) s += 1; if (o === 3) s -= 1;
      }
      if (!this.hand[pl] && !this.hand[opp]) s += (this.legal(pl).length - this.legal(opp).length) * 0.4;
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* --------------------------------------------------------------- Oware
   * Pits 0-5 are the visitor's row (left to right as they sit), 6-11 the
   * Scribe's row; sowing runs 0 → 11 and wraps (counterclockwise). */
  const OWARE = {
    id: 'oware', name: 'Oware', dice: false, first: 0, N: 25,
    rules: [
      'Take every seed from one of your six pits (the row nearest you) and sow them one at a time into the following pits, counterclockwise.',
      'If a pit holds 12 or more seeds, skip the pit you emptied as you go around.',
      'If your last seed lands in one of the Scribe\'s pits and makes 2 or 3, capture them, along with any unbroken run of 2s and 3s just before it on the Scribe\'s side.',
      'A move that would capture every seed on the Scribe\'s side captures nothing.',
      'If the Scribe\'s side is empty you must sow into it if you can. If you cannot, the game ends and you keep the seeds on your side.',
      'The first to capture 25 seeds wins.'
    ],
    source: 'Abapa rules, the standard form of Oware played in competitions.',
    init() { this.pits = Array(12).fill(4); this.store = [0, 0]; this.quiet = 0; this.over = null; },
    side(pl) { let n = 0; for (let i = pl * 6; i < pl * 6 + 6; i++) n += this.pits[i]; return n; },
    own(pl, i) { return (i < 6) === (pl === 0); },
    feeds(pl, i) { return this.pits[i] >= (pl === 0 ? 6 - i : 12 - i); },
    legal(pl) {
      if (this.over) return [];
      const must = this.side(1 - pl) === 0, out = [];
      for (let i = pl * 6; i < pl * 6 + 6; i++) {
        if (!this.pits[i]) continue;
        if (must && !this.feeds(pl, i)) continue;
        out.push({ pl, pit: i });
      }
      return out;
    },
    apply(m) {
      const p = this.pits; let n = p[m.pit]; p[m.pit] = 0;
      const path = []; let q = m.pit;
      while (n > 0) { q = (q + 1) % 12; if (q === m.pit) continue; p[q]++; n--; path.push(q); }
      let caps = []; let k = q;
      while (!this.own(m.pl, k) && (p[k] === 2 || p[k] === 3)) { caps.push(k); k = (k + 11) % 12; }
      let note = '';
      if (caps.length) {
        const total = caps.reduce((a, c) => a + p[c], 0);
        if (total === this.side(1 - m.pl)) { caps = []; note = 'That would take every seed on the other side, so nothing is captured.'; }
        else {
          for (const c of caps) { this.store[m.pl] += p[c]; p[c] = 0; }
          note = (m.pl === 0 ? 'You capture ' : 'The Scribe captures ') + total + ' seeds.';
        }
      }
      this.quiet = caps.length ? 0 : this.quiet + 1;
      return { path, caps, note };
    },
    result(pl) {
      if (this.over) return this.over;
      let r = null;
      if (this.store[0] >= 25) r = { winner: 0, text: 'You captured ' + this.store[0] + ' seeds.' };
      else if (this.store[1] >= 25) r = { winner: 1, text: 'The Scribe captured ' + this.store[1] + ' seeds.' };
      else if (this.store[0] === 24 && this.store[1] === 24) r = { winner: -1, text: '24 seeds each. The game is drawn.' };
      else if (!this.legal(pl).length || this.quiet >= 100) {
        if (this.quiet >= 100) { this.store[0] += this.side(0); this.store[1] += this.side(1); }
        else if (this.side(pl) === 0) this.store[1 - pl] += this.side(1 - pl);
        else this.store[pl] += this.side(pl);
        this.pits.fill(0);
        const w = this.store[0] > this.store[1] ? 0 : this.store[1] > this.store[0] ? 1 : -1;
        r = { winner: w, text: `The board is cleared. Final count: you ${this.store[0]}, the Scribe ${this.store[1]}.`, sweep: true };
      }
      if (r) this.over = r;
      return r;
    },
    snapshot() { return [this.pits.slice(), this.store.slice(), this.quiet]; },
    restore(s) { this.pits = s[0].slice(); this.store = s[1].slice(); this.quiet = s[2]; this.over = null; },
    turns(pl) { return this.legal(pl).map(m => [m]); },
    terminal(pl, depth) {
      if (this.store[pl] >= 25) return 1000 + depth;
      if (this.store[1 - pl] >= 25) return -1000 - depth;
      if (!this.legal(pl).length) {
        let a = this.store[pl], b = this.store[1 - pl];
        if (this.side(pl) === 0) b += this.side(1 - pl); else a += this.side(pl);
        return a > b ? 900 : a < b ? -900 : 0;
      }
      return null;
    },
    evaluate(pl) { return this.store[pl] - this.store[1 - pl]; },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 10); },
  };

  /* ------------------------------------------------------------- Brandubh
   * 7x7 board, index r*7+c. 0 empty, 1 attacker, 2 defender, 3 king.
   * Player 0 (the visitor) commands the king's side, player 1 the attackers. */
  const BR_THRONE = 24, BR_CORNERS = [0, 6, 42, 48];
  const BR_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const BRANDUBH = {
    id: 'brandubh', name: 'Brandubh', dice: false, first: 1,
    rules: [
      'The Scribe commands the eight attackers and moves first. You command the king and his four defenders.',
      'Every piece moves like a chess rook: any distance in a straight line, without jumping.',
      'Only the king may stop on the central throne or the four corners. Other pieces may pass over the empty throne.',
      'Trap an enemy piece between two of yours to capture it. The corners and the empty throne count as an enemy to both sides, and the king can help capture.',
      'The king is caught by two attackers on opposite sides, by three when he stands beside the throne, and by four on the throne.',
      'You win when the king reaches a corner. The Scribe wins by capturing him.'
    ],
    source: 'A modern reconstruction. The ancient Irish rules did not survive.',
    THRONE: BR_THRONE, CORNERS: BR_CORNERS,
    init() {
      const b = Array(49).fill(0);
      [3, 10, 21, 22, 26, 27, 38, 45].forEach(i => { b[i] = 1; });
      [17, 23, 25, 31].forEach(i => { b[i] = 2; });
      b[BR_THRONE] = 3;
      this.b = b; this.win = null; this.ply = 0;
    },
    owns(pl, v) { return pl === 1 ? v === 1 : v === 2 || v === 3; },
    restricted(i) { return i === BR_THRONE || BR_CORNERS.includes(i); },
    count(pl) { let n = 0; for (const v of this.b) if (this.owns(pl, v)) n++; return n; },
    legal(pl) {
      if (this.win) return [];
      const b = this.b, out = [];
      for (let i = 0; i < 49; i++) {
        const v = b[i]; if (!this.owns(pl, v)) continue;
        const r0 = (i / 7) | 0, c0 = i % 7;
        for (const [dr, dc] of BR_DIRS) {
          let r = r0 + dr, c = c0 + dc;
          while (r >= 0 && r < 7 && c >= 0 && c < 7) {
            const j = r * 7 + c;
            if (b[j]) break;
            if (this.restricted(j) && v !== 3) { if (j === BR_THRONE) { r += dr; c += dc; continue; } break; }
            out.push({ pl, from: i, to: j });
            r += dr; c += dc;
          }
        }
      }
      return out;
    },
    anvil(j, pl) { const v = this.b[j]; return this.owns(pl, v) || (v === 0 && this.restricted(j)); },
    neighbors(k) {
      const r = (k / 7) | 0, c = k % 7;
      return BR_DIRS.map(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr < 0 || rr > 6 || cc < 0 || cc > 6 ? -1 : rr * 7 + cc; });
    },
    apply(m) {
      const b = this.b, v = b[m.from];
      b[m.from] = 0; b[m.to] = v; this.ply++;
      const caps = [];
      if (v === 3 && BR_CORNERS.includes(m.to)) { this.win = { winner: 0, text: 'The king reaches a corner and escapes.' }; return { caps, note: 'The king escapes.' }; }
      const r = (m.to / 7) | 0, c = m.to % 7;
      for (const [dr, dc] of BR_DIRS) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 6 || cc < 0 || cc > 6) continue;
        const n = rr * 7 + cc, t = b[n];
        if (!t || this.owns(m.pl, t)) continue;
        const fr = rr + dr, fc = cc + dc;
        const far = fr < 0 || fr > 6 || fc < 0 || fc > 6 ? -1 : fr * 7 + fc;
        if (t === 3) {
          const nb = this.neighbors(n);
          let caught;
          if (n === BR_THRONE) caught = nb.every(j => j >= 0 && b[j] === 1);
          else if (nb.includes(BR_THRONE)) caught = nb.every(j => j === BR_THRONE || (j >= 0 && b[j] === 1));
          else caught = far >= 0 && this.anvil(far, m.pl);
          if (caught) { b[n] = 0; caps.push(n); this.win = { winner: 1, text: 'The king is surrounded and captured.' }; }
          continue;
        }
        if (far >= 0 && this.anvil(far, m.pl)) { b[n] = 0; caps.push(n); }
      }
      let note = '';
      if (this.win) note = 'The king is captured.';
      else if (caps.length) note = m.pl === 0
        ? (caps.length > 1 ? `You capture ${caps.length} attackers.` : 'You capture an attacker.')
        : (caps.length > 1 ? `The Scribe captures ${caps.length} of your pieces.` : 'The Scribe captures one of your pieces.');
      return { caps, note };
    },
    result(pl) {
      if (this.win) return this.win;
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no legal move.' : 'The Scribe has no legal move.' };
      if (this.ply >= 200) return { winner: -1, text: 'Two hundred moves without a result. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.win, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.win = s[1]; this.ply = s[2]; },
    turns(pl) {
      const ms = this.legal(pl).map(m => [m]);
      const k = this.b.indexOf(3);
      // Look at king moves and moves near the king first.
      const near = m => { const a = m[0].to, kr = (k / 7) | 0, kc = k % 7; return Math.abs(((a / 7) | 0) - kr) + Math.abs((a % 7) - kc); };
      return k < 0 ? ms : ms.sort((a, b) => near(a) - near(b));
    },
    terminal(pl, depth) {
      if (this.win) return this.win.winner === pl ? 1000 + depth : -1000 - depth;
      if (this.ply >= 200) return 0;
      if (pl === 0 && this.kingRuns()) return 999 + depth; // the king is to move with a corner open: he is out next move
      return null;
    },
    kingRuns() {
      const k = this.b.indexOf(3); if (k < 0) return 0;
      let n = 0; const r = (k / 7) | 0, c = k % 7;
      for (const [dr, dc] of BR_DIRS) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 7 && cc >= 0 && cc < 7) {
          const j = rr * 7 + cc;
          if (this.b[j]) break;
          if (BR_CORNERS.includes(j)) { n++; break; }
          rr += dr; cc += dc;
        }
      }
      return n;
    },
    evaluate(pl) {
      const k = this.b.indexOf(3);
      let s;
      if (k < 0) s = -1000;
      else {
        let att = 0, def = 0; for (const v of this.b) { if (v === 1) att++; else if (v === 2) def++; }
        const adj = this.neighbors(k).filter(j => j >= 0 && this.b[j] === 1).length;
        const kr = (k / 7) | 0, kc = k % 7;
        const dist = Math.min(...BR_CORNERS.map(q => Math.abs(((q / 7) | 0) - kr) + Math.abs((q % 7) - kc)));
        // Attackers beside a corner shut it; on the square diagonally in from it they also bar row and column 1 or 5,
        // the king's road to the corners, and cannot be trapped against the corner there.
        const guards = [1, 7, 5, 13, 35, 43, 41, 47].filter(j => this.b[j] === 1).length + 2 * [8, 12, 36, 40].filter(j => this.b[j] === 1).length;
        let kingMoves = 0;
        for (const [dr, dc] of BR_DIRS) {
          let rr = kr + dr, cc = kc + dc;
          while (rr >= 0 && rr < 7 && cc >= 0 && cc < 7 && !this.b[rr * 7 + cc]) { kingMoves++; rr += dr; cc += dc; }
        }
        // A king with room to run is dangerous; with two corners open he cannot be stopped.
        const runs = this.kingRuns();
        s = def * 3 - att * 2.5 + runs * (runs > 1 ? 60 : 25) - adj * 6 - dist - guards * 3 + kingMoves * 0.8;
      }
      return pl === 0 ? s : -s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 5); },
  };

  /* ----------------------------------------------------- Tables (backgammon)
   * Each player counts points from their own side: 24 is where they start,
   * 1-6 is their home board, 25 is the bar and 0 is borne off. A player's
   * point p is the opponent's point 25 - p. A turn is a sequence of single
   * moves; legal() works out every full sequence, and apply() narrows them
   * as moves are made, returning the next choices as a follow-up. */
  const TABLES = {
    id: 'tables', name: 'Tables', dice: true, pipDice: true, first: 0, N: 15, sides: ['pale checkers', 'dark checkers'],
    rules: [
      'Throw two dice and move one checker by each die, or one checker by both. Doubles are played four times.',
      'Your checkers travel counterclockwise toward your home board in the near-right quarter.',
      'You may not land on a point held by two or more of the Scribe\'s checkers. Land on a single one to hit it and send it to the bar.',
      'A checker on the bar must come back in through the Scribe\'s home board before you move anything else.',
      'You must use both dice if you can. If only one can be used, use the larger if possible.',
      'When all fifteen are in your home board, start bearing them off. The first to bear off all fifteen wins.'
    ],
    source: 'Modern backgammon rules without the doubling cube. Roman tabula used three dice and probably different starting rules.',
    followPrompt: 'Move again with your remaining dice.',
    extraNote: '',
    init() {
      this.c = [Array(26).fill(0), Array(26).fill(0)];
      for (const pl of [0, 1]) { const c = this.c[pl]; c[24] = 2; c[13] = 5; c[8] = 3; c[6] = 5; }
      this.turn = null;
    },
    roll() { const a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0); return { faces: [a, b], value: a + b }; },
    pip(pl) { let s = 0; for (let i = 1; i <= 25; i++) s += this.c[pl][i] * i; return s; },
    canBearOff(pl) { const c = this.c[pl]; for (let i = 7; i <= 25; i++) if (c[i]) return false; return true; },
    single(pl, d) {
      const c = this.c[pl], o = this.c[1 - pl], out = [];
      const froms = [];
      if (c[25]) froms.push(25); else for (let i = 24; i >= 1; i--) if (c[i]) froms.push(i);
      for (const f of froms) {
        const t = f - d;
        if (t >= 1) { const oc = o[25 - t]; if (oc >= 2) continue; out.push({ pl, from: f, to: t, die: d, hit: oc === 1 }); }
        else {
          if (!this.canBearOff(pl)) continue;
          if (t < 0) { let higher = false; for (let i = f + 1; i <= 6; i++) if (c[i]) { higher = true; break; } if (higher) continue; }
          out.push({ pl, from: f, to: 0, die: d, hit: false });
        }
      }
      return out;
    },
    doMove(m) { const c = this.c[m.pl], o = this.c[1 - m.pl]; c[m.from]--; c[m.to]++; if (m.hit) { o[25 - m.to]--; o[25]++; } },
    undoMove(m) { const c = this.c[m.pl], o = this.c[1 - m.pl]; c[m.to]--; c[m.from]++; if (m.hit) { o[25]--; o[25 - m.to]++; } },
    sequences(pl, dice) {
      const dl = dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : [dice[0], dice[1]];
      let best = [], maxLen = 0;
      const seen = new Set();
      const rec = (remaining, seq) => {
        let any = false; const tried = new Set();
        for (let k = 0; k < remaining.length; k++) {
          const d = remaining[k]; if (tried.has(d)) continue; tried.add(d);
          for (const m of this.single(pl, d)) {
            any = true; this.doMove(m);
            rec(remaining.slice(0, k).concat(remaining.slice(k + 1)), seq.concat([m]));
            this.undoMove(m);
          }
        }
        if (!any && seq.length) {
          const key = this.c[0].join(',') + '|' + this.c[1].join(',') + '|' + seq.map(m => m.from + '>' + m.to + ':' + m.die).join(' ');
          if (seq.length > maxLen) { maxLen = seq.length; best = []; }
          if (seq.length === maxLen && !seen.has(key)) { seen.add(key); best.push(seq); }
        }
      };
      rec(dl, []);
      if (dice[0] !== dice[1] && maxLen === 1) {
        const hi = Math.max(dice[0], dice[1]);
        if (best.some(s => s[0].die === hi)) best = best.filter(s => s[0].die === hi);
      }
      return best;
    },
    firstMoves() {
      const byKey = new Map();
      for (const s of this.turn.seqs) {
        const m = s[0], k = m.from + '>' + m.to;
        const prev = byKey.get(k);
        if (!prev || m.die < prev.die) byKey.set(k, m);
      }
      return [...byKey.values()];
    },
    legal(pl, value, roll) {
      this.turn = { pl, seqs: this.sequences(pl, roll ? roll.faces : [value, value]) };
      return this.turn.seqs.length ? this.firstMoves() : [];
    },
    apply(m) {
      this.doMove(m);
      let note = '';
      if (m.hit) note = m.pl === 0 ? 'You hit one of the Scribe\'s checkers. It goes to the bar.' : 'The Scribe hits your checker. It goes to the bar.';
      else if (m.to === 0) note = m.pl === 0 ? 'Borne off.' : '';
      let followUp = null;
      if (this.turn && this.turn.pl === m.pl) {
        this.turn.seqs = this.turn.seqs.filter(s => s[0].from === m.from && s[0].to === m.to && s[0].die === m.die).map(s => s.slice(1)).filter(s => s.length);
        if (this.turn.seqs.length) followUp = this.firstMoves();
      }
      return { note, followUp, moved: [] };
    },
    extra() { return false; },
    done(pl) { return this.c[pl][0] === 15; },
    home(pl) { return this.c[pl][0]; },
    evaluate(pl) {
      const me = this.c[pl], op = this.c[1 - pl];
      let s = (this.pip(1 - pl) - this.pip(pl)) + me[0] * 3 + op[25] * 9;
      // Is there still contact? Find my rearmost checker and the opponent's rearmost (in my numbering).
      let myBack = 0; for (let i = 25; i >= 1; i--) if (me[i]) { myBack = i; break; }
      let opBack = 25; for (let i = 25; i >= 1; i--) if (op[i]) { opBack = 25 - i; break; }
      const contact = myBack > opBack;
      if (!contact) return s;
      let run = 0;
      for (let i = 1; i <= 24; i++) {
        if (me[i] >= 2) { s += i <= 7 ? 4 : 1.5; run++; if (run >= 3) s += run; } else run = 0;
        if (me[i] === 1) {
          // Opponent checkers that sit "below" this point in my numbering can hit it moving upward.
          let direct = 0, indirect = 0;
          for (let p = 0; p < i; p++) {
            const n = p === 0 ? op[25] : op[25 - p];
            if (!n) continue;
            const dist = i - p;
            if (dist <= 6) direct++; else if (dist <= 12) indirect++;
          }
          s -= (direct ? 6 : 0) + (indirect ? 2 : 0) + (i <= 6 ? 2 : 0) * (direct ? 1 : 0);
        }
      }
      return s;
    },
    aiPlan(pl) {
      const seqs = this.turn && this.turn.pl === pl ? this.turn.seqs : [];
      let best = seqs[0], bv = -Infinity;
      for (const seq of seqs) {
        for (const m of seq) this.doMove(m);
        const v = this.evaluate(pl) + Math.random() * pick(14, 0.3, 0);
        for (let k = seq.length - 1; k >= 0; k--) this.undoMove(seq[k]);
        if (v > bv) { bv = v; best = seq; }
      }
      return best ? best.slice() : [];
    },
  };

  /* ------------------------------------------------------------------ Nard
   * Long nard on a tables board. Like TABLES, c[pl][1..24] counts a player's
   * checkers by distance from home and c[pl][0] those borne off; there is no bar,
   * since nobody hits. Both sides run counterclockwise, so a player's point t is
   * the other's point ndOpp(t). Point 24 is the head, where all fifteen start. */
  const ndOpp = t => (t > 12 ? t - 12 : t + 12);
  const NARD = Object.assign({}, TABLES, {
    id: 'nard', name: 'Nard',
    rules: [
      'All fifteen of your checkers start on your head, the far right point. Both sides race the same way, counterclockwise, the Scribe from the near left corner.',
      'Throw two dice and move one checker by each die, or one checker by both. Doubles are played four times. Use both dice if you can, or the larger if only one can be played.',
      'Nobody hits. A single checker holds its point, and you may not land where the Scribe has any checker.',
      'Only one checker may leave the head each turn. On your first throw, a double 3, 4 or 6 lets two leave.',
      'You may not build six points in a row unless at least one of the Scribe\'s checkers is already past them.',
      'When all fifteen are home, in the near-right quarter, bear them off. The first to bear off all fifteen wins; a win before the loser has borne off any is a mars, worth double.'
    ],
    source: 'Long nard (long nardy) as played across Iran, the Caucasus and Russia, after the rules collected at bkgm.com and Wikipedia.',
    followPrompt: 'Move again with your remaining dice.',
    init() {
      this.c = [Array(26).fill(0), Array(26).fill(0)];
      this.c[0][24] = 15; this.c[1][24] = 15;
      this.turn = null; this.thrown = [0, 0]; this.headUsed = 0; this.headLimit = 1;
    },
    canBearOff(pl) { const c = this.c[pl]; for (let i = 7; i <= 24; i++) if (c[i]) return false; return true; },
    // Six of a player's points in a row are allowed only with an enemy checker already past them.
    primeOK(pl) {
      const c = this.c[pl], o = this.c[1 - pl];
      for (let start = 1; start <= 19; start++) {
        let run = true; for (let k = 0; k < 6; k++) if (!c[start + k]) { run = false; break; }
        if (!run) continue;
        const lowest = Math.min(...[0, 1, 2, 3, 4, 5].map(k => ndOpp(start + k))); // where the block begins in the enemy's count
        let past = false; for (let r = 0; r < lowest; r++) if (o[r]) { past = true; break; } // borne off counts as past
        if (!past) return false;
      }
      return true;
    },
    single(pl, d) {
      const c = this.c[pl], o = this.c[1 - pl], out = [];
      for (let f = 24; f >= 1; f--) {
        if (!c[f]) continue;
        if (f === 24 && this.headUsed >= this.headLimit) continue;
        const t = f - d;
        let m = null;
        if (t >= 1) { if (o[ndOpp(t)]) continue; m = { pl, from: f, to: t, die: d, hit: false }; }
        else {
          if (!this.canBearOff(pl)) continue;
          if (t < 0) { let higher = false; for (let i = f + 1; i <= 6; i++) if (c[i]) { higher = true; break; } if (higher) continue; }
          m = { pl, from: f, to: 0, die: d, hit: false };
        }
        this.doMove(m); const ok = this.primeOK(pl); this.undoMove(m);
        if (ok) out.push(m);
      }
      return out;
    },
    doMove(m) { const c = this.c[m.pl]; c[m.from]--; c[m.to]++; if (m.from === 24) this.headUsed++; },
    undoMove(m) { const c = this.c[m.pl]; c[m.to]--; c[m.from]++; if (m.from === 24) this.headUsed--; },
    legal(pl, value, roll) {
      const dice = roll ? roll.faces : [value, value];
      this.headUsed = 0;
      this.headLimit = !this.thrown[pl] && dice[0] === dice[1] && [3, 4, 6].includes(dice[0]) ? 2 : 1;
      this.thrown[pl]++;
      this.turn = { pl, seqs: this.sequences(pl, dice) };
      return this.turn.seqs.length ? this.firstMoves() : [];
    },
    apply(m) {
      const res = TABLES.apply.call(this, m);
      res.note = m.to === 0 && m.pl === 0 ? 'Borne off.' : '';
      return res;
    },
    final() {
      const w = this.c[0][0] === 15 ? 0 : 1, mars = this.c[1 - w][0] === 0;
      return { winner: w, title: w ? 'The Scribe wins' : 'You win', text: (w ? 'The Scribe bears off all fifteen first' : 'You bear off all fifteen first') + (mars ? ', before the other side has borne off one: a mars, a double win.' : '.') };
    },
    // Race, keep points ahead of the enemy's checkers, and do not leave the head crowded late.
    evaluate(pl) {
      const me = this.c[pl], op = this.c[1 - pl];
      let s = (this.pip(1 - pl) - this.pip(pl)) + me[0] * 4;
      let opBack = 0; for (let r = 24; r >= 1; r--) if (op[r]) { opBack = r; break; } // the enemy's rearmost checker
      let run = 0;
      for (let t = 1; t <= 24; t++) {
        if (!me[t]) { run = 0; continue; }
        run++;
        const ahead = ndOpp(t) < opBack; // the enemy still has to pass this point
        if (ahead) s += 1.2 + Math.min(run, 5) * 0.8;
      }
      s -= Math.max(0, me[24] - 10) * 0.5;
      return s;
    },
  });

  /* -------------------------------------------------- Ludus duodecim scriptorum
   * A modern reconstruction. p[pl][k] counts a player's pieces at route position
   * k: 0 waiting off the board, 1-6 the player's own half of the middle row,
   * 7-18 the far row and 19-30 the near row, shared by both, 31 borne off.
   * Three dice; every die must be used if it can be. */
  const XII_DONE = 31;
  const XII = {
    id: 'xii', name: 'Duodecim scripta', dice: true, pipDice: true, first: 0, N: 15,
    rules: [
      'This is a modern reconstruction: no Roman account of the rules survives. You have fifteen pieces and throw three dice.',
      'Each die brings a waiting piece onto your half of the middle row, on the space of its number, or moves a piece that many spaces on. You must use every die you can.',
      'From your half of the middle row the course runs along the far row, right to left, then along the near row to the finish. The Scribe starts on the other half and shares the same course.',
      'No piece may leave your home row until all fifteen are on the board. A piece taken must come back on before you move anything else.',
      'Two or more pieces together are safe and block the space. Land on a single enemy piece to send it back to wait off the board.',
      'When all fifteen are in the last six spaces, bear them off with exact throws: a piece on the last space needs a 1. The first to bear off all fifteen wins.'
    ],
    source: 'A modern reconstruction, after the basics worked out by Roland Austin and H. J. R. Murray in the early 20th century and adapted from tabula, in the version the J. Paul Getty Museum gives in Ancient Rome at Home.',
    followPrompt: 'Move again with your remaining dice.',
    extraNote: '',
    rollName: r => `${r.faces.join(', ')}`,
    init() { this.p = [Array(32).fill(0), Array(32).fill(0)]; this.p[0][0] = 15; this.p[1][0] = 15; this.turn = null; this.hitOnce = [false, false]; },
    roll() { const f = [0, 0, 0].map(() => 1 + ((Math.random() * 6) | 0)); return { faces: f, value: f[0] + f[1] + f[2] }; },
    waiting(pl) { return this.p[pl][0]; },
    home(pl) { return this.p[pl][XII_DONE]; },
    done(pl) { return this.p[pl][XII_DONE] === 15; },
    allIn(pl) { const q = this.p[pl]; for (let k = 0; k <= 24; k++) if (q[k]) return false; return true; },
    blocked(pl, k) { return k >= 7 && k <= 30 && this.p[1 - pl][k] >= 2; },
    single(pl, d) {
      const q = this.p[pl], o = this.p[1 - pl], out = [];
      const add = (from, to) => { if (this.blocked(pl, to)) return; out.push({ pl, from, to, die: d, hit: to >= 7 && to <= 30 && o[to] === 1 }); };
      if (q[0]) { add(0, d); if (this.reentry(pl)) return out; } // a taken piece comes back before anything else moves
      const filling = q[0] > 0;
      for (let k = 1; k <= 30; k++) {
        if (!q[k]) continue;
        const to = k + d;
        if (filling && to > 6) continue; // nothing leaves the home row until all fifteen are on
        if (to <= 30) add(k, to);
        else if (to === XII_DONE && this.allIn(pl)) out.push({ pl, from: k, to: XII_DONE, die: d, hit: false });
      }
      return out;
    },
    reentry(pl) { return this.hitOnce[pl] && this.p[pl][0] > 0; }, // a piece that was taken must come back before others move
    doMove(m) { const q = this.p[m.pl]; q[m.from]--; q[m.to]++; if (m.hit) { const o = this.p[1 - m.pl]; o[m.to]--; o[0]++; m.wasHit = this.hitOnce[1 - m.pl]; this.hitOnce[1 - m.pl] = true; } },
    undoMove(m) { const q = this.p[m.pl]; q[m.to]--; q[m.from]++; if (m.hit) { const o = this.p[1 - m.pl]; o[0]--; o[m.to]++; this.hitOnce[1 - m.pl] = m.wasHit; } },
    sequences(pl, dice) {
      let best = [], maxLen = 0; const seen = new Set();
      const rec = (rem, seq) => {
        let any = false; const tried = new Set();
        for (let k = 0; k < rem.length; k++) {
          const d = rem[k]; if (tried.has(d)) continue; tried.add(d);
          for (const m of this.single(pl, d)) { any = true; this.doMove(m); rec(rem.slice(0, k).concat(rem.slice(k + 1)), seq.concat([m])); this.undoMove(m); }
        }
        if (!any && seq.length) {
          const key = this.p[0].join(',') + '|' + this.p[1].join(',') + '|' + seq.map(m => m.from + '>' + m.to).join(' '); // every order stays open to the visitor
          if (seq.length > maxLen) { maxLen = seq.length; best = []; seen.clear(); }
          if (seq.length === maxLen && !seen.has(key)) { seen.add(key); best.push(seq.map(m => Object.assign({}, m))); }
        }
      };
      rec(dice.slice(), []);
      return best;
    },
    firstMoves() {
      const byKey = new Map();
      for (const s of this.turn.seqs) { const m = s[0], k = m.from + '>' + m.to; if (!byKey.has(k)) byKey.set(k, m); }
      return [...byKey.values()];
    },
    legal(pl, value, roll) {
      this.turn = { pl, seqs: this.sequences(pl, roll ? roll.faces : [value]) };
      return this.turn.seqs.length ? this.firstMoves() : [];
    },
    apply(m) {
      this.doMove(m);
      const you = m.pl === 0;
      const note = m.hit ? (you ? 'You take a Scribe\'s piece: it goes back to wait off the board.' : 'The Scribe takes one of your pieces: it goes back to wait off the board.') : '';
      let followUp = null;
      if (this.turn && this.turn.pl === m.pl) {
        this.turn.seqs = this.turn.seqs.filter(s => s[0].from === m.from && s[0].to === m.to && s[0].die === m.die).map(s => s.slice(1)).filter(s => s.length);
        if (this.turn.seqs.length) followUp = this.firstMoves();
      }
      return { note, followUp };
    },
    extra() { return false; },
    final() { const w = this.done(0) ? 0 : 1; return { winner: w, text: w ? `The Scribe bears off all fifteen first. You bore off ${this.home(0)}.` : `You bear off all fifteen first. The Scribe bore off ${this.home(1)}.` }; },
    progress(pl) { const q = this.p[pl]; let s = 0; for (let k = 1; k <= XII_DONE; k++) s += q[k] * k; return s; },
    evaluate(pl) {
      const me = this.p[pl], op = this.p[1 - pl];
      let s = this.progress(pl) - this.progress(1 - pl) + op[0] * 6 * (this.hitOnce[1 - pl] ? 1 : 0.2) + (me[XII_DONE] - op[XII_DONE]) * 14;
      // Bearing off needs exact throws, so pieces spread over the last six spaces use more of each throw;
      // a crowd on the last spaces waits for ones and twos.
      for (let k = 25; k <= 30; k++) s -= Math.max(0, me[k] - 2) * 3 + me[k] * Math.max(0, k - 27) * 1.5;
      for (let k = 7; k <= 30; k++) {
        if (me[k] >= 2) s += 1.5;
        if (me[k] === 1) { // a lone piece the enemy can reach with up to three dice: weigh what it would lose
          let near = 99; for (let b = Math.max(1, k - 18); b < k; b++) if (op[b]) near = Math.min(near, k - b);
          const risk = near <= 6 ? 0.55 : near <= 12 ? 0.3 : near <= 18 ? 0.12 : 0;
          s -= risk * (k + 6);
        }
      }
      return s;
    },
    aiPlan(pl) {
      const seqs = this.turn && this.turn.pl === pl ? this.turn.seqs : [];
      let best = seqs[0], bv = -Infinity;
      for (const seq of seqs) {
        const done = []; for (const m of seq) { const c = Object.assign({}, m); this.doMove(c); done.push(c); }
        const v = this.evaluate(pl) + Math.random() * pick(60, 3, 0);
        for (let k = done.length - 1; k >= 0; k--) this.undoMove(done[k]);
        if (v > bv) { bv = v; best = seq; }
      }
      return best ? best.map(m => Object.assign({}, m)) : [];
    },
  };

  /* --------------------------------------------------------------- Koi-koi
   * 48 hanafuda cards: card c is month c >> 2 (0 pine ... 11 paulownia), and
   * HF_KIND[c] its kind: b bright, a animal, r ribbon (red poem, blue or plain
   * red), k chaff. Player 0 is the visitor; the oya (dealer) plays first. */
  const HF_MONTH = ['pine', 'plum', 'cherry', 'wisteria', 'iris', 'peony', 'bush clover', 'pampas', 'chrysanthemum', 'maple', 'willow', 'paulownia'];
  const HF_CARDS = [ // [kind, name] for the four cards of each month
    [['b', 'crane'], ['rp', 'red poem ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'bush warbler'], ['rp', 'red poem ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['b', 'curtain'], ['rp', 'red poem ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'cuckoo'], ['rr', 'red ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'eight-plank bridge'], ['rr', 'red ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'butterflies'], ['rb', 'blue ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'boar'], ['rr', 'red ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['b', 'moon'], ['a', 'geese'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'sake cup'], ['rb', 'blue ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['a', 'deer'], ['rb', 'blue ribbon'], ['k', 'chaff'], ['k', 'chaff']],
    [['b', 'rain man'], ['a', 'swallow'], ['rr', 'red ribbon'], ['k', 'lightning']],
    [['b', 'phoenix'], ['k', 'chaff'], ['k', 'chaff'], ['k', 'chaff']]
  ];
  const hfKind = c => HF_CARDS[c >> 2][c & 3][0];
  const hfName = c => `${HF_MONTH[c >> 2]} ${HF_CARDS[c >> 2][c & 3][1]}`;
  const HF = { RAIN: 40, MOON: 28, CURTAIN: 8, SAKE: 32, BOAR: 24, DEER: 36, BUTTERFLIES: 20 };
  const hfValue = c => { const k = hfKind(c); return k === 'b' ? 20 : k === 'a' ? (c === HF.SAKE ? 16 : [HF.BOAR, HF.DEER, HF.BUTTERFLIES].includes(c) ? 12 : 10) : k === 'rp' || k === 'rb' ? 7 : k === 'rr' ? 5 : 1; };
  function hfYaku(pile) { // [{name, pts}] for a pile of captured cards
    const has = c => pile.includes(c), out = [];
    const brights = pile.filter(c => hfKind(c) === 'b'), rain = has(HF.RAIN);
    if (brights.length === 5) out.push(['gokō, five brights', 10]);
    else if (brights.length === 4) out.push(rain ? ['ame-shikō, four brights with the rain man', 7] : ['shikō, four brights', 8]);
    else if (brights.length === 3 && !rain) out.push(['sankō, three brights', 5]);
    if (has(HF.MOON) && has(HF.SAKE)) out.push(['tsukimi-zake, moon and sake', 5]);
    if (has(HF.CURTAIN) && has(HF.SAKE)) out.push(['hanami-zake, cherry blossom and sake', 5]);
    if (has(HF.BOAR) && has(HF.DEER) && has(HF.BUTTERFLIES)) out.push(['inoshikachō, boar, deer and butterflies', 5]);
    if (pile.filter(c => hfKind(c) === 'rp').length === 3) out.push(['akatan, the red poem ribbons', 5]);
    if (pile.filter(c => hfKind(c) === 'rb').length === 3) out.push(['aotan, the blue ribbons', 5]);
    const n = { a: 0, r: 0, k: 0 }; pile.forEach(c => { const k = hfKind(c)[0]; if (n[k] !== undefined) n[k]++; });
    if (n.a >= 5) out.push([`tane, ${n.a} animals`, n.a - 4]);
    if (n.r >= 5) out.push([`tan, ${n.r} ribbons`, n.r - 4]);
    if (n.k >= 10) out.push([`kasu, ${n.k} chaff`, n.k - 9]);
    return out;
  }
  const hfPoints = pile => hfYaku(pile).reduce((t, y) => t + y[1], 0);
  const KOIKOI = {
    id: 'koikoi', name: 'Koi-koi', dice: false, first: 0, cardName: hfName,
    MONTH: HF_MONTH, kind: hfKind, yaku: hfYaku, points: hfPoints,
    variants: [{ id: '3', label: '3 months' }, { id: '6', label: '6 months' }, { id: '12', label: '12 months' }], variant: '6', variantLabel: 'Game',
    setVariant(id) { this.variant = ['3', '6', '12'].includes(id) ? id : '6'; },
    rules: [
      'Forty-eight flower cards, four for each month. Each of you holds eight, eight lie face up between you, and the rest are the draw pile. The dealer (oya) plays first; you deal the first month.',
      'On your turn, play a card from your hand. If a card of the same month lies on the table, take both into your pile; if two do, choose one; if three do, take all four. If none does, your card stays on the table.',
      'Then turn up the top card of the pile and match it the same way.',
      'Collect combinations (yaku): five brights 10, four brights 8 (7 with the rain man), three brights 5 (not with the rain man); moon and sake 5; cherry blossom and sake 5; boar, deer and butterflies 5; the three red poem ribbons 5; the three blue ribbons 5; five animals, five ribbons or ten chaff 1, and 1 more for each card beyond.',
      'When you make a new yaku you may stop and score, or call koi-koi and play on for more. If you call koi-koi and the Scribe then stops first, it scores double and you score nothing. A score of 7 or more doubles.',
      'If the hands run out with no yaku, the dealer scores 1. The winner of a month deals the next. Highest total after the last month wins.'
    ],
    source: 'Koi-koi as commonly played in Japan, after the rules on Wikipedia. Four of a month or four pairs dealt to a player score 6 at once; the same on the table means a redeal.',
    get followPrompt() { return this.need === 'koi' ? 'You have a new yaku. Stop and score, or call koi-koi and play on?' : 'Two cards of that month are on the table: choose one to take.'; },
    init() {
      this.total = [0, 0]; this.month = 0; this.oya = 0; this.over = null;
      this.human = [true, false]; // seats a person plays, asked for the choices the Scribe makes by itself (online, both)
      this.deal();
    },
    deal() {
      for (let tries = 0; tries < 50; tries++) {
        const d = Array.from({ length: 48 }, (_, i) => i); for (let i = 47; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
        this.hands = [d.slice(0, 8), d.slice(8, 16)]; this.field = d.slice(16, 24); this.pile = d.slice(24);
        const four = cs => { const n = Array(12).fill(0); cs.forEach(c => n[c >> 2]++); return n.some(x => x === 4) || n.filter(x => x === 2).length === 4; };
        if (!four(this.field)) break; // four of a month, or four pairs, on the table: deal again
      }
      this.hands.forEach(h => h.sort((a, b) => a - b));
      this.won = [[], []]; this.koi = [false, false]; this.lastPts = [0, 0];
      this.toMove = this.oya; this.need = 'play'; this.pendingDraw = null; this.notes = []; this.month++;
      // Four of a month or four pairs in a hand (teshi, kuttsuki) score 6 at once.
      for (const pl of [this.oya, 1 - this.oya]) {
        const n = Array(12).fill(0); this.hands[pl].forEach(c => n[c >> 2]++);
        if (n.some(x => x === 4) || n.filter(x => x === 2).length === 4) { this.endMonth(pl, 6, [`${pl ? 'The Scribe was' : 'You were'} dealt ${n.some(x => x === 4) ? 'all four cards of a month (teshi)' : 'four pairs (kuttsuki)'}: 6 points.`]); break; }
      }
    },
    get rounds() { return +this.variant; },
    matches(c) { return this.field.filter(f => f >> 2 === c >> 2); },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.need === 'next') return [{ pl, kind: 'next', label: this.month >= this.rounds ? 'See the result' : 'Next month' }];
      if (this.need === 'koi') return [{ pl, kind: 'stop', label: `Stop and score ${this.scoreNow(pl)}` }, { pl, kind: 'koikoi', label: 'Koi-koi!' }];
      if (this.need === 'draw') return this.matches(this.pendingDraw).map(f => ({ pl, kind: 'draw', c: this.pendingDraw, take: f }));
      const out = [];
      for (const c of this.hands[pl]) {
        const m = this.matches(c);
        if (m.length === 2) for (const f of m) out.push({ pl, kind: 'play', c, take: f });
        else out.push({ pl, kind: 'play', c, take: m.length ? m[0] : null });
      }
      return out;
    },
    // The score a player would bank by stopping now.
    scoreNow(pl) { let p = hfPoints(this.won[pl]); if (p >= 7) p *= 2; if (this.koi[1 - pl]) p *= 2; return p; },
    capture(pl, c, take, events) {
      const same = this.matches(c);
      if (!same.length) { this.field.push(c); events.push({ type: 'toField', pl, c }); return; }
      const got = same.length === 3 ? same : [take];
      for (const f of got) this.field.splice(this.field.indexOf(f), 1);
      this.won[pl].push(c, ...got); events.push({ type: 'capture', pl, cards: [c, ...got] });
    },
    apply(m) {
      const pl = m.pl, events = [], notes = [];
      if (m.kind === 'next') {
        if (this.month >= this.rounds) { this.finishGame(); return { note: '', events }; }
        this.deal(); events.push({ type: 'deal' });
        return { note: this.need === 'next' ? this.notes.join(' ') : `${HF_MONTH[(this.month - 1) % 12][0].toUpperCase() + HF_MONTH[(this.month - 1) % 12].slice(1)} month. ${this.oya ? 'The Scribe deals and plays first.' : 'You deal and play first.'}`, events };
      }
      if (m.kind === 'stop') { this.endMonth(pl, this.scoreNow(pl), [`${pl ? 'The Scribe stops' : 'You stop'} and ${pl ? 'scores' : 'score'} ${this.scoreNow(pl)}.`]); return { note: this.notes.join(' '), events: [{ type: 'end' }] }; }
      if (m.kind === 'koikoi') { this.koi[pl] = true; this.passOn(pl); return { note: pl ? 'The Scribe calls koi-koi!' : 'Koi-koi! You play on.', events }; }
      if (m.kind === 'play') {
        this.hands[pl].splice(this.hands[pl].indexOf(m.c), 1);
        this.capture(pl, m.c, m.take, events);
        const d = this.pile.shift(); events.push({ type: 'drawn', pl, c: d });
        if (this.matches(d).length === 2 && this.human[pl]) { this.pendingDraw = d; this.need = 'draw'; return { note: `${pl ? 'The Scribe turns' : 'You turn'} up the ${hfName(d)}.`, events, followUp: this.legal(pl) }; }
        const two = this.matches(d); this.capture(pl, d, two.length === 2 ? two.reduce((x, y) => (hfValue(y) > hfValue(x) ? y : x)) : two[0], events);
      } else if (m.kind === 'draw') { this.capture(pl, m.c, m.take, events); this.pendingDraw = null; }
      return this.afterTurn(pl, events, notes);
    },
    afterTurn(pl, events, notes) {
      const pts = hfPoints(this.won[pl]);
      if (pts > this.lastPts[pl]) {
        this.lastPts[pl] = pts;
        const names = hfYaku(this.won[pl]).map(y => y[0]).join('; ');
        notes.push(`${pl ? 'The Scribe has' : 'You have'} ${names}.`);
        if (this.human[pl]) { this.need = 'koi'; return { note: notes.join(' '), events, followUp: this.legal(pl) }; }
        if (this.aiStop()) { const s = this.scoreNow(1); this.endMonth(1, s, notes.concat([`The Scribe stops and scores ${s}.`])); return { note: this.notes.join(' '), events: events.concat([{ type: 'end' }]) }; }
        this.koi[1] = true; notes.push('The Scribe calls koi-koi!');
      }
      this.passOn(pl);
      if (this.need === 'next') events.push({ type: 'end' });
      return { note: (notes.concat(this.need === 'next' ? this.notes : [])).join(' '), events };
    },
    passOn(pl) {
      this.need = 'play'; this.toMove = 1 - pl;
      if (!this.hands[0].length && !this.hands[1].length) this.endMonth(this.oya, 1, ['The hands are empty with no one stopping: the dealer scores 1.']);
    },
    endMonth(pl, pts, notes) {
      this.total[pl] += pts; this.oya = pl;
      this.notes = notes.concat([`After ${this.month} of ${this.rounds} months: you ${this.total[0]}, the Scribe ${this.total[1]}.`]);
      this.need = 'next'; this.toMove = 0;
    },
    finishGame() {
      const [a, b] = this.total;
      this.over = { winner: a > b ? 0 : b > a ? 1 : -1, title: a > b ? 'You win' : b > a ? 'The Scribe wins' : 'A draw', text: `${a} to ${b} after ${this.rounds} months.` };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    // The Scribe stops when it is ahead in the match or holds 7 or more; otherwise, with cards left, it may press on.
    aiStop() {
      const s = this.scoreNow(1), left = this.hands[1].length, behind = this.total[0] - this.total[1];
      if (LEVEL.name === 'gentle') return Math.random() < 0.6;
      if (s >= 7 || left <= 2) return true;
      if (LEVEL.name === 'sharp') { const oppNear = hfPoints(this.won[0]) > 0 || this.won[0].length >= 10; return oppNear || behind <= 0 ? true : left < 5; }
      return true;
    },
    // Sharp: what the field left after a play offers the opponent, weighed by the chance they hold a card of
    // each month there (counted from the cards it cannot see) and the yaku each card would build for them.
    threat(pl, seen, taken, added) {
      const opp = 1 - pl, h = this.hands[opp].length; if (!h) return 0;
      const field = this.field.filter(c => !taken.includes(c)).concat(added);
      const unseen = []; for (let c = 0; c < 48; c++) if (!seen.has(c) && !added.includes(c)) unseen.push(c);
      const U = unseen.length, base = hfPoints(this.won[opp]), months = new Map();
      for (const f of field) { const gain = hfValue(f) + 25 * (hfPoints(this.won[opp].concat([f])) - base); months.set(f >> 2, Math.max(months.get(f >> 2) || 0, gain)); }
      let t = 0;
      for (const [mo, gain] of months) {
        const k = unseen.filter(c => c >> 2 === mo).length; if (!k) continue;
        let none = 1; for (let i = 0; i < h; i++) none *= Math.max(0, (U - k - i) / (U - i)); // chance they hold none of the k
        t += (1 - none) * gain;
      }
      return t;
    },
    // Score a play: what it takes now, what it leaves for the opponent, and yaku in the making.
    aiPlan(pl) {
      const ms = this.legal(pl);
      if (LEVEL.name === 'gentle' && Math.random() < 0.4) return [ms[(Math.random() * ms.length) | 0]];
      const seen = new Set(this.won[0].concat(this.won[1], this.field, this.hands[pl]));
      const deadMonth = m => [0, 1, 2, 3].every(k => seen.has(m * 4 + k)); // every card of the month accounted for
      let best = ms[0], bv = -Infinity;
      for (const m of ms) {
        let v = 0;
        if (m.kind !== 'play' && m.kind !== 'draw') { v = 0; }
        else {
          const same = this.matches(m.c), got = !same.length ? [] : same.length === 3 ? [m.c, ...same] : [m.c, m.take];
          const before = hfPoints(this.won[pl]), after = hfPoints(this.won[pl].concat(got));
          v = got.reduce((t, c) => t + hfValue(c), 0) + (after - before) * 25;
          if (!got.length) v -= hfValue(m.c) * (deadMonth(m.c >> 2) ? 0.2 : 1.2); // a card left on the table may feed the opponent
          if (LEVEL.name === 'sharp' && m.kind === 'play') v -= 1.5 * this.threat(pl, seen, got.length ? got : [], got.length ? [] : [m.c]);
        }
        v += Math.random() * pick(6, 1, 0.2);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

  /* ------------------------------------------------- International draughts
   * 10 x 10, square i = r * 10 + c on the dark squares, (r + c) even. Player 0,
   * the visitor, plays white from rows 0-3 and moves first. Values as DRAUGHTS:
   * 1 man, 2 king for white; 3 man, 4 king for black. A move is a whole turn,
   * with every square it lands on and every piece it takes. */
  const ID_N = 10, ID_DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const IDRAUGHTS = {
    id: 'idraughts', name: 'International draughts', dice: false, first: 0, N: ID_N,
    rules: [
      'You play white and move first, on the dark squares of a board of ten by ten. Each side has twenty men.',
      'A man steps one square diagonally forward. It captures by jumping an enemy piece next to it into the empty square beyond, forwards or backwards, and keeps jumping while it can.',
      'Capturing is compulsory, and you must take the largest number of pieces you can. Pieces taken are lifted only when the move is over, and none may be jumped twice.',
      'A man that ends its move on the far row becomes a king. Kings fly: they move any distance diagonally, and capture an enemy piece at any distance along a diagonal, landing on any empty square beyond it.',
      'You win when the Scribe has no pieces or no legal move. Twenty-five moves each with only kings moving and nothing taken is a draw.'
    ],
    source: 'The rules of the World Draughts Federation (FMJD), with the draw rules simplified to one: twenty-five moves each of kings alone, with no capture.',
    init() {
      const b = Array(100).fill(0);
      for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) if ((r + c) % 2 === 0) { if (r <= 3) b[r * 10 + c] = 1; else if (r >= 6) b[r * 10 + c] = 3; }
      this.b = b; this.quiet = 0; this.ply = 0;
    },
    owner: v => (v >= 3 ? 1 : 0),
    king: v => v === 2 || v === 4,
    on: (r, c) => r >= 0 && r < ID_N && c >= 0 && c < ID_N,
    count(pl) { let n = 0; for (const v of this.b) if (v && this.owner(v) === pl) n++; return n; },
    captures(pl) {
      const b = this.b, out = [];
      for (let i = 0; i < 100; i++) {
        const v = b[i]; if (!v || this.owner(v) !== pl) continue;
        const king = this.king(v);
        const walk = (at, path, caps) => {
          const r = (at / 10) | 0, c = at % 10; let more = false;
          for (const [dr, dc] of ID_DIAG) {
            let rr = r + dr, cc = c + dc;
            if (king) while (this.on(rr, cc) && (!b[rr * 10 + cc] || rr * 10 + cc === i)) { rr += dr; cc += dc; } // a flying king looks down the diagonal
            if (!this.on(rr, cc)) continue;
            const mid = rr * 10 + cc, mv = b[mid];
            if (!mv || mid === i || this.owner(mv) === pl || caps.includes(mid)) continue;
            let lr = rr + dr, lc = cc + dc;
            while (this.on(lr, lc)) {
              const land = lr * 10 + lc;
              if (b[land] && land !== i) break;
              more = true; walk(land, path.concat([land]), caps.concat([mid]));
              if (!king) break;
              lr += dr; lc += dc;
            }
          }
          if (!more && caps.length) out.push({ pl, from: i, to: at, path, caps });
        };
        walk(i, [], []);
      }
      if (!out.length) return out;
      const most = Math.max(...out.map(m => m.caps.length));
      return out.filter(m => m.caps.length === most);
    },
    legal(pl) {
      const caps = this.captures(pl);
      const fin = m => { const v = this.b[m.from]; if (!this.king(v) && ((m.to / 10) | 0) === (pl ? 0 : 9)) m.crown = true; return m; };
      if (caps.length) return caps.map(fin);
      const b = this.b, out = [];
      for (let i = 0; i < 100; i++) {
        const v = b[i]; if (!v || this.owner(v) !== pl) continue;
        const r = (i / 10) | 0, c = i % 10, king = this.king(v);
        for (const [dr, dc] of ID_DIAG) {
          if (!king && dr !== (pl ? -1 : 1)) continue;
          let rr = r + dr, cc = c + dc;
          while (this.on(rr, cc) && !b[rr * 10 + cc]) { out.push(fin({ pl, from: i, to: rr * 10 + cc, path: [rr * 10 + cc], caps: [] })); if (!king) break; rr += dr; cc += dc; }
        }
      }
      return out;
    },
    apply(m) {
      const b = this.b, v = b[m.from], kingMove = this.king(v);
      b[m.from] = 0; for (const k of m.caps) b[k] = 0;
      b[m.to] = m.crown ? (m.pl ? 4 : 2) : v;
      this.ply++; this.quiet = m.caps.length || !kingMove ? 0 : this.quiet + 1;
      const you = m.pl === 0, n = m.caps.length;
      let note = n ? (you ? `You take ${n === 1 ? 'a piece' : n + ' pieces'}.` : `The Scribe takes ${n === 1 ? 'one of your pieces' : n + ' of your pieces'}.`) : '';
      if (m.crown) note += you ? ' Your man is crowned.' : ' The Scribe crowns a king.';
      return { note: note.trim(), caps: m.caps.slice() };
    },
    result(pl) {
      if (!this.count(pl) || !this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move left. The Scribe wins.' : 'The Scribe has no move left. You win.' };
      if (this.quiet >= 50) return { winner: -1, text: 'Twenty-five moves each of kings alone, with nothing taken: a draw.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; },
    turns(pl) { return this.legal(pl).sort((a, b) => b.caps.length - a.caps.length || (b.crown ? 1 : 0) - (a.crown ? 1 : 0)).map(m => [m]); },
    terminal(pl, depth) {
      if (!this.count(pl) || !this.legal(pl).length) return -1000 - depth;
      if (this.quiet >= 50) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 100; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = this.owner(v), r = (i / 10) | 0, c = i % 10;
        let x = this.king(v) ? 3.3 : 1 + 0.03 * (o === 0 ? r : 9 - r);
        if (!this.king(v) && c >= 3 && c <= 6) x += 0.04; // the centre
        if (!this.king(v) && (o === 0 ? r === 0 : r === 9)) x += 0.05; // the back row guards the crowning squares
        s += o === pl ? x : -x;
      }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 6); },
  };

  /* --------------------------------------------------- Copenhagen hnefatafl
   * 11 x 11, square i = r * 11 + c. 0 empty, 1 attacker, 2 defender, 3 king.
   * The visitor holds the king and his twelve defenders; the Scribe's 24
   * attackers move first. The throne is the centre, the corners the king's goals. */
  const HN_N = 11, HN_THRONE = 60, HN_CORNERS = [0, 10, 110, 120], HN_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const HNEFATAFL = {
    id: 'hnefatafl', name: 'Hnefatafl', dice: false, first: 1, THRONE: HN_THRONE, CORNERS: HN_CORNERS, N: HN_N,
    rules: [
      'The Scribe commands the twenty-four attackers and moves first. You command the king and his twelve defenders, in the centre.',
      'Every piece moves like a chess rook, any distance in a straight line without jumping. Only the king may stop on the throne in the centre or on the four corner squares; any piece may pass over the empty throne.',
      'Capture an enemy by trapping it between two of your pieces, in a row or a column, with the move you make. A corner can stand in for one of your pieces, and so can the throne: always against attackers, and against defenders when it is empty. The king may help capture.',
      'The king is taken only when attackers surround him on all four sides, or on three beside the throne. He cannot be taken on the edge of the board.',
      'You win when the king reaches a corner. The Scribe wins by taking the king, or by closing an unbroken ring around him and all his defenders. A side with no move loses.',
      'House rule: after 150 moves each the game is drawn. The shieldwall capture and the exit fort of the full Copenhagen rules are left out.'
    ],
    source: 'A modern reconstruction: the Copenhagen rules of the Fetlar and Copenhagen Hnefatafl clubs, after aagenielsen.dk, without the shieldwall and exit fort and with a move limit in place of the ban on repetition.',
    init() {
      const b = Array(121).fill(0), at = (r, c) => r * 11 + c;
      for (let k = 3; k <= 7; k++) { b[at(0, k)] = 1; b[at(10, k)] = 1; b[at(k, 0)] = 1; b[at(k, 10)] = 1; }
      b[at(1, 5)] = 1; b[at(9, 5)] = 1; b[at(5, 1)] = 1; b[at(5, 9)] = 1;
      for (const [r, c] of [[3, 5], [4, 4], [4, 5], [4, 6], [5, 3], [5, 4], [5, 6], [5, 7], [6, 4], [6, 5], [6, 6], [7, 5]]) b[at(r, c)] = 2;
      b[HN_THRONE] = 3;
      this.b = b; this.win = null; this.ply = 0;
    },
    owns(pl, v) { return pl === 1 ? v === 1 : v === 2 || v === 3; },
    count(pl) { let n = 0; for (const v of this.b) if (this.owns(pl, v)) n++; return n; },
    restricted(i) { return i === HN_THRONE || HN_CORNERS.includes(i); },
    edge(i) { const r = (i / 11) | 0, c = i % 11; return r === 0 || r === 10 || c === 0 || c === 10; },
    nb(k) { const r = (k / 11) | 0, c = k % 11; return HN_DIRS.map(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr < 0 || rr > 10 || cc < 0 || cc > 10 ? -1 : rr * 11 + cc; }); },
    legal(pl) {
      if (this.win) return [];
      const b = this.b, out = [];
      for (let i = 0; i < 121; i++) {
        const v = b[i]; if (!this.owns(pl, v)) continue;
        const r0 = (i / 11) | 0, c0 = i % 11;
        for (const [dr, dc] of HN_DIRS) {
          let r = r0 + dr, c = c0 + dc;
          while (r >= 0 && r < 11 && c >= 0 && c < 11) {
            const j = r * 11 + c;
            if (b[j]) break;
            if (HN_CORNERS.includes(j) && v !== 3) break;
            if (j !== HN_THRONE || v === 3) out.push({ pl, from: i, to: j });
            r += dr; c += dc;
          }
        }
      }
      return out;
    },
    // Can square j close a trap for the capturing side pl?
    anvil(j, pl) {
      const v = this.b[j];
      if (this.owns(pl, v)) return true;
      if (HN_CORNERS.includes(j)) return true;
      if (j === HN_THRONE) return pl === 0 || v === 0; // hostile to attackers always, to defenders when empty
      return false;
    },
    // The attackers' ring: no defender can reach the edge through empty squares.
    enclosed() {
      const b = this.b, seen = new Uint8Array(121), stack = [];
      for (let i = 0; i < 121; i++) if (b[i] === 2 || b[i] === 3) { seen[i] = 1; stack.push(i); }
      while (stack.length) {
        const k = stack.pop(); if (this.edge(k)) return false;
        for (const j of this.nb(k)) if (j >= 0 && !seen[j] && b[j] !== 1) { seen[j] = 1; stack.push(j); }
      }
      return true;
    },
    apply(m) {
      const b = this.b, v = b[m.from];
      b[m.from] = 0; b[m.to] = v; this.ply++;
      const caps = [];
      if (v === 3 && HN_CORNERS.includes(m.to)) { this.win = { winner: 0, text: 'The king reaches a corner and escapes.' }; return { caps, note: 'The king escapes.' }; }
      const r = (m.to / 11) | 0, c = m.to % 11;
      for (const [dr, dc] of HN_DIRS) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 10 || cc < 0 || cc > 10) continue;
        const n = rr * 11 + cc, t = b[n];
        if (!t || this.owns(m.pl, t)) continue;
        if (t === 3) { // the king: four attackers, or three and the throne; never on the edge
          if (this.edge(n)) continue;
          const caught = this.nb(n).every(j => j === HN_THRONE || (j >= 0 && b[j] === 1));
          if (caught && this.nb(n).filter(j => j === HN_THRONE).length <= 1) { b[n] = 0; caps.push(n); this.win = { winner: 1, text: 'The king is surrounded and taken.' }; }
          continue;
        }
        const fr = rr + dr, fc = cc + dc;
        if (fr < 0 || fr > 10 || fc < 0 || fc > 10) continue;
        if (this.anvil(fr * 11 + fc, m.pl)) { b[n] = 0; caps.push(n); }
      }
      if (!this.win && m.pl === 1 && this.enclosed()) this.win = { winner: 1, text: 'The attackers have closed an unbroken ring around the king and all his defenders.' };
      let note = '';
      if (this.win) note = this.win.text;
      else if (caps.length) note = m.pl === 0 ? (caps.length > 1 ? `You capture ${caps.length} attackers.` : 'You capture an attacker.') : (caps.length > 1 ? `The Scribe captures ${caps.length} of your defenders.` : 'The Scribe captures a defender.');
      return { caps, note };
    },
    result(pl) {
      if (this.win) return this.win;
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no legal move.' : 'The Scribe has no legal move.' };
      if (this.ply >= 300) return { winner: -1, text: 'A hundred and fifty moves each without a result. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.win, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.win = s[1]; this.ply = s[2]; },
    // How many corners the king could reach next move, and how far he is from the nearest.
    kingLines() {
      const k = this.b.indexOf(3); if (k < 0) return { open: 0, dist: 20 };
      const r = (k / 11) | 0, c = k % 11; let open = 0;
      for (const [dr, dc] of HN_DIRS) {
        let rr = r + dr, cc = c + dc, clear = true, last = -1;
        while (rr >= 0 && rr < 11 && cc >= 0 && cc < 11) { const j = rr * 11 + cc; if (this.b[j]) { clear = false; break; } last = j; rr += dr; cc += dc; }
        if (clear && HN_CORNERS.includes(last)) open++;
      }
      const dist = Math.min(...HN_CORNERS.map(q => Math.abs(((q / 11) | 0) - r) + Math.abs((q % 11) - c)));
      return { open, dist };
    },
    turns(pl) {
      const k = this.b.indexOf(3), kr = (k / 11) | 0, kc = k % 11;
      const score = m => { // near the king first, and moves onto the lines to the corners
        const r = (m.to / 11) | 0, c = m.to % 11;
        return Math.abs(r - kr) + Math.abs(c - kc) - (r === 1 || r === 9 || c === 1 || c === 9 ? 2 : 0) - (this.b[m.from] === 3 ? 6 : 0);
      };
      return this.legal(pl).sort((a, b) => score(a) - score(b)).slice(0, 36).map(m => [m]);
    },
    terminal(pl, depth) {
      if (this.win) return this.win.winner === pl ? 1000 + depth : -1000 - depth;
      if (this.ply >= 300) return 0;
      return null;
    },
    // Squares the king can reach in one move.
    kingReach(k) {
      const r0 = (k / 11) | 0, c0 = k % 11, out = [];
      for (const [dr, dc] of HN_DIRS) {
        let r = r0 + dr, c = c0 + dc;
        while (r >= 0 && r < 11 && c >= 0 && c < 11 && !this.b[r * 11 + c]) { out.push(r * 11 + c); r += dr; c += dc; }
      }
      return out;
    },
    evaluate(pl) {
      const k = this.b.indexOf(3); if (k < 0) return pl === 1 ? 900 : -900;
      const { open, dist } = this.kingLines(), reach = this.kingReach(k);
      // A square one king move away from which two corners are open is a threat the attackers must meet.
      let threat = 0;
      for (const q of reach) {
        if (HN_CORNERS.includes(q)) continue;
        this.b[k] = 0; this.b[q] = 3; const n = this.kingLines().open; this.b[q] = 0; this.b[k] = 3;
        if (n > threat) threat = n;
      }
      let around = 0; for (const j of this.nb(k)) if (j >= 0 && this.b[j] === 1) around++;
      let guard = 0; for (const q of [2, 12, 22, 8, 20, 32, 88, 100, 112, 98, 108, 118]) if (this.b[q] === 1) guard++; // the squares that seal each corner
      const sw = (this.count(0) - 1) * 1.4 - this.count(1) * 0.9 + open * (open > 1 ? 40 : 9) + threat * (threat > 1 ? 7 : 2)
        + reach.length * 0.12 - dist * 0.5 - around * 2.2 - guard * 1.1;
      return pl === 0 ? sw : -sw;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* --------------------------------------------------------------- Shatranj
   * 64 squares, index r*8+c with rank 0 on the visitor's side. A square holds
   * 0 or type + 8*player: 1 shah (king), 2 firzan, 3 alfil, 4 faras (knight),
   * 5 rukh (rook), 6 baidaq (pawn). The visitor (player 0) moves up the board. */
  const SH = { K: 1, F: 2, E: 3, N: 4, R: 5, P: 6 };
  const SH_VALUE = [0, 0, 1.6, 1.25, 3, 5, 1];
  const SH_KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const SH_KING = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const SH_DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const SH_ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const SHATRANJ = {
    id: 'shatranj', name: 'Shatranj', dice: false, first: 0, SH,
    rules: [
      'The shah (king) moves one square in any direction, and the rukh (rook) and faras (knight) move as in modern chess.',
      'The firzan, ancestor of the queen, moves only one square diagonally.',
      'The alfil, ancestor of the bishop, jumps exactly two squares diagonally, over anything in between.',
      'The baidaq (pawn) steps one square forward and captures one square diagonally forward. It never moves two at once, and on the far rank it becomes a firzan.',
      'You win by checkmate (shah mat), by stalemating the Scribe, or by capturing everything but its king, unless it can strip yours bare on the very next move.',
      'There is no castling. A long stretch with no capture or pawn move is a draw.'
    ],
    source: 'Rules as recorded by medieval Arabic writers such as al-Adli and as-Suli (9th–10th centuries).',
    init() {
      const b = Array(64).fill(0);
      const back = [SH.R, SH.N, SH.E, SH.F, SH.K, SH.E, SH.N, SH.R];
      for (let c = 0; c < 8; c++) { b[c] = back[c]; b[8 + c] = SH.P; b[48 + c] = SH.P + 8; b[56 + c] = back[c] + 8; }
      this.b = b; this.quiet = 0; this.ply = 0;
    },
    owner: v => (v > 8 ? 1 : 0),
    type: v => v & 7,
    on: (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8,
    material(pl) { let n = 0; for (const v of this.b) if (v && this.owner(v) === pl && this.type(v) !== SH.K) n++; return n; },
    score(pl) { let n = 0; for (const v of this.b) if (v && this.owner(v) === pl) n += SH_VALUE[this.type(v)]; return n; },
    attacked(sq, by) {
      const b = this.b, r = sq >> 3, c = sq & 7;
      const is = (rr, cc, t) => { if (!this.on(rr, cc)) return false; const v = b[rr * 8 + cc]; return v && this.owner(v) === by && this.type(v) === t; };
      for (const [dr, dc] of SH_KNIGHT) if (is(r + dr, c + dc, SH.N)) return true;
      for (const [dr, dc] of SH_KING) if (is(r + dr, c + dc, SH.K)) return true;
      for (const [dr, dc] of SH_DIAG) { if (is(r + dr, c + dc, SH.F)) return true; if (is(r + 2 * dr, c + 2 * dc, SH.E)) return true; }
      const pr = by === 0 ? r - 1 : r + 1;
      if (is(pr, c - 1, SH.P) || is(pr, c + 1, SH.P)) return true;
      for (const [dr, dc] of SH_ORTHO) {
        let rr = r + dr, cc = c + dc;
        while (this.on(rr, cc)) { const v = b[rr * 8 + cc]; if (v) { if (this.owner(v) === by && this.type(v) === SH.R) return true; break; } rr += dr; cc += dc; }
      }
      return false;
    },
    inCheck(pl) { const k = this.b.indexOf(SH.K + 8 * pl); return k >= 0 && this.attacked(k, 1 - pl); },
    pseudo(pl) {
      const b = this.b, out = [];
      const add = (from, r, c, captureOnly, quietOnly) => {
        if (!this.on(r, c)) return false;
        const to = r * 8 + c, v = b[to];
        if (v && this.owner(v) === pl) return false;
        if (v && quietOnly) return false;
        if (!v && captureOnly) return false;
        out.push({ pl, from, to, cap: v });
        return !v;
      };
      for (let i = 0; i < 64; i++) {
        const v = b[i]; if (!v || this.owner(v) !== pl) continue;
        const r = i >> 3, c = i & 7, t = this.type(v);
        if (t === SH.K) for (const [dr, dc] of SH_KING) add(i, r + dr, c + dc);
        else if (t === SH.F) for (const [dr, dc] of SH_DIAG) add(i, r + dr, c + dc);
        else if (t === SH.E) for (const [dr, dc] of SH_DIAG) add(i, r + 2 * dr, c + 2 * dc);
        else if (t === SH.N) for (const [dr, dc] of SH_KNIGHT) add(i, r + dr, c + dc);
        else if (t === SH.R) for (const [dr, dc] of SH_ORTHO) { let rr = r + dr, cc = c + dc; while (add(i, rr, cc)) { rr += dr; cc += dc; } }
        else if (t === SH.P) {
          const dr = pl === 0 ? 1 : -1;
          add(i, r + dr, c, false, true); add(i, r + dr, c - 1, true); add(i, r + dr, c + 1, true);
        }
      }
      for (const m of out) { const t = this.type(b[m.from]); if (t === SH.P && ((m.to >> 3) === (pl === 0 ? 7 : 0))) m.promo = true; }
      return out;
    },
    legal(pl) {
      const out = [];
      for (const m of this.pseudo(pl)) {
        const s = this.snapshot(); this.raw(m);
        if (!this.inCheck(pl)) out.push(m);
        this.restore(s);
      }
      return out;
    },
    raw(m) {
      const b = this.b, v = b[m.from];
      b[m.to] = m.promo ? SH.F + 8 * m.pl : v; b[m.from] = 0;
      this.quiet = m.cap || this.type(v) === SH.P ? 0 : this.quiet + 1; this.ply++;
    },
    apply(m) {
      this.raw(m);
      const opp = 1 - m.pl;
      const parts = [];
      if (m.cap) parts.push(m.pl === 0 ? 'You capture the Scribe\'s ' + this.pieceName(m.cap) + '.' : 'The Scribe captures your ' + this.pieceName(m.cap) + '.');
      if (m.promo) parts.push('The baidaq becomes a firzan.');
      if (this.inCheck(opp)) parts.push(opp === 1 ? 'Shah! The Scribe\'s king is in check.' : 'Shah! Your king is in check.');
      return { note: parts.join(' ') };
    },
    pieceName(v) { return ['', 'shah', 'firzan', 'alfil', 'faras', 'rukh', 'baidaq'][this.type(v)]; },
    result(pl) {
      const moves = this.legal(pl);
      if (!moves.length) {
        return this.inCheck(pl)
          ? { winner: 1 - pl, text: pl === 0 ? 'Shah mat. Your king is checkmated.' : 'Shah mat. The Scribe\'s king is checkmated.' }
          : { winner: 1 - pl, text: pl === 0 ? 'Your king is stalemated, and in shatranj that loses.' : 'You stalemated the Scribe, and in shatranj that wins.' };
      }
      const mine = this.material(pl), theirs = this.material(1 - pl);
      if (!mine && !theirs) return { winner: -1, text: 'Both kings stand bare. The game is drawn.' };
      if (!mine) {
        const strip = theirs === 1 && moves.some(m => m.cap && this.type(m.cap) !== SH.K);
        if (!strip) return { winner: 1 - pl, text: pl === 0 ? 'Your king is bare, and you cannot strip the Scribe\'s in reply.' : 'The Scribe\'s king is bare.' };
      }
      if (this.quiet >= 100) return { winner: -1, text: 'A long stretch with no capture or pawn move. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; },
    turns(pl) {
      return this.legal(pl).sort((a, b) => (b.cap ? SH_VALUE[this.type(b.cap)] * 10 : 0) - (a.cap ? SH_VALUE[this.type(a.cap)] * 10 : 0)).map(m => [m]);
    },
    terminal(pl, depth) {
      const mine = this.material(pl), theirs = this.material(1 - pl);
      if (!this.pseudo(pl).some(m => { const s = this.snapshot(); this.raw(m); const ok = !this.inCheck(pl); this.restore(s); return ok; })) return -1000 - depth;
      if (!mine && !theirs) return 0;
      if (!mine && theirs > 1) return -900 - depth;
      if (this.quiet >= 100) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = this.owner(v), t = this.type(v), r = i >> 3, c = i & 7;
        let val = SH_VALUE[t];
        if (t === SH.P) val += 0.06 * (o === 0 ? r : 7 - r);
        if (t === SH.N || t === SH.F) val += 0.08 * (3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)));
        s += o === pl ? val : -val;
      }
      if (!this.material(1 - pl)) s += 6;
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 5); },
  };

  /* ------------------------------------------------------------------ Chess
   * The modern game, played on at the New Queen. Same board layout as
   * shatranj: index r*8+c, rank 0 nearest the visitor, a square holds
   * type + 8*player: 1 king, 2 queen, 3 bishop, 4 knight, 5 rook, 6 pawn. */
  const CH = { K: 1, Q: 2, B: 3, N: 4, R: 5, P: 6 };
  const CH_VALUE = [0, 0, 9, 3.2, 3, 5, 1];
  const CHESS = {
    id: 'chess', name: 'Chess', dice: false, first: 0, CH,
    rules: [
      'You play white and move first. The queen moves any distance in any direction, the bishop any distance diagonally: the two changes of the 1470s that made chess fast.',
      'The rook moves any distance across or up and down, the knight jumps in an L, and the king steps one square in any direction.',
      'A pawn steps forward one square, or two from its first square, and captures one square diagonally forward. It may take a pawn that has just passed it with a double step (en passant). On the far rank it becomes a queen.',
      'Castling: if neither the king nor that rook has moved, nothing stands between them, and the king is not in check or passing through an attacked square, move the king two squares toward the rook. The rook jumps to the king\'s other side.',
      'Checkmate wins. Stalemate, bare kings, or fifty moves each with no capture or pawn move are draws.'
    ],
    source: 'Modern rules, with pawns always promoting to a queen and no draw by repetition.',
    init() {
      const b = Array(64).fill(0);
      const back = [CH.R, CH.N, CH.B, CH.Q, CH.K, CH.B, CH.N, CH.R];
      for (let c = 0; c < 8; c++) { b[c] = back[c]; b[8 + c] = CH.P; b[48 + c] = CH.P + 8; b[56 + c] = back[c] + 8; }
      this.b = b; this.quiet = 0; this.ply = 0; this.ep = -1;
      this.castle = [[true, true], [true, true]]; // [queen side, king side] for each player
    },
    owner: v => (v > 8 ? 1 : 0),
    type: v => v & 7,
    on: (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8,
    count(pl) { let n = 0; for (const v of this.b) if (v && this.owner(v) === pl) n++; return n; },
    attacked(sq, by) {
      const b = this.b, r = sq >> 3, c = sq & 7;
      const is = (rr, cc, ...ts) => { if (!this.on(rr, cc)) return false; const v = b[rr * 8 + cc]; return v && this.owner(v) === by && ts.includes(this.type(v)); };
      for (const [dr, dc] of SH_KNIGHT) if (is(r + dr, c + dc, CH.N)) return true;
      for (const [dr, dc] of SH_KING) if (is(r + dr, c + dc, CH.K)) return true;
      const pr = by === 0 ? r - 1 : r + 1;
      if (is(pr, c - 1, CH.P) || is(pr, c + 1, CH.P)) return true;
      const slide = (dirs, ts) => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (this.on(rr, cc)) { const v = b[rr * 8 + cc]; if (v) { if (this.owner(v) === by && ts.includes(this.type(v))) return true; break; } rr += dr; cc += dc; } } return false; };
      return slide(SH_ORTHO, [CH.R, CH.Q]) || slide(SH_DIAG, [CH.B, CH.Q]);
    },
    inCheck(pl) { const k = this.b.indexOf(CH.K + 8 * pl); return k >= 0 && this.attacked(k, 1 - pl); },
    pseudo(pl) {
      const b = this.b, out = [];
      const add = (from, r, c, captureOnly, quietOnly) => {
        if (!this.on(r, c)) return false;
        const to = r * 8 + c, v = b[to];
        if (v && this.owner(v) === pl) return false;
        if (v && quietOnly) return false;
        if (!v && captureOnly) return false;
        out.push({ pl, from, to, cap: v });
        return !v;
      };
      const slide = (i, dirs) => { const r = i >> 3, c = i & 7; for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (add(i, rr, cc)) { rr += dr; cc += dc; } } };
      for (let i = 0; i < 64; i++) {
        const v = b[i]; if (!v || this.owner(v) !== pl) continue;
        const r = i >> 3, c = i & 7, t = this.type(v);
        if (t === CH.K) {
          for (const [dr, dc] of SH_KING) add(i, r + dr, c + dc);
          const home = pl === 0 ? 0 : 56;
          if (i === home + 4 && !this.inCheck(pl)) {
            if (this.castle[pl][1] && b[home + 7] === CH.R + 8 * pl && !b[home + 5] && !b[home + 6] && !this.attacked(home + 5, 1 - pl)) out.push({ pl, from: i, to: home + 6, cap: 0, castle: [home + 7, home + 5] });
            if (this.castle[pl][0] && b[home] === CH.R + 8 * pl && !b[home + 1] && !b[home + 2] && !b[home + 3] && !this.attacked(home + 3, 1 - pl)) out.push({ pl, from: i, to: home + 2, cap: 0, castle: [home, home + 3] });
          }
        }
        else if (t === CH.Q) { slide(i, SH_ORTHO); slide(i, SH_DIAG); }
        else if (t === CH.B) slide(i, SH_DIAG);
        else if (t === CH.R) slide(i, SH_ORTHO);
        else if (t === CH.N) for (const [dr, dc] of SH_KNIGHT) add(i, r + dr, c + dc);
        else if (t === CH.P) {
          const dr = pl === 0 ? 1 : -1, start = pl === 0 ? 1 : 6;
          if (add(i, r + dr, c, false, true) && r === start) { const n = out.length; add(i, r + 2 * dr, c, false, true); if (out.length > n) out[out.length - 1].double = (r + dr) * 8 + c; }
          add(i, r + dr, c - 1, true); add(i, r + dr, c + 1, true);
          for (const dc of [-1, 1]) if (this.on(r + dr, c + dc) && (r + dr) * 8 + c + dc === this.ep) out.push({ pl, from: i, to: this.ep, cap: CH.P + 8 * (1 - pl), epTake: r * 8 + c + dc });
        }
      }
      for (const m of out) if (this.type(b[m.from]) === CH.P && ((m.to >> 3) === (pl === 0 ? 7 : 0))) m.promo = true;
      return out;
    },
    legal(pl) {
      const out = [];
      for (const m of this.pseudo(pl)) { const s = this.snapshot(); this.raw(m); if (!this.inCheck(pl)) out.push(m); this.restore(s); }
      return out;
    },
    raw(m) {
      const b = this.b, v = b[m.from], t = this.type(v);
      b[m.to] = m.promo ? CH.Q + 8 * m.pl : v; b[m.from] = 0;
      if (m.epTake !== undefined) b[m.epTake] = 0;
      if (m.castle) { b[m.castle[1]] = b[m.castle[0]]; b[m.castle[0]] = 0; }
      if (t === CH.K) this.castle[m.pl] = [false, false];
      for (const [sq, pl, side] of [[0, 0, 0], [7, 0, 1], [56, 1, 0], [63, 1, 1]]) if (m.from === sq || m.to === sq) this.castle[pl][side] = false;
      this.ep = m.double !== undefined ? m.double : -1;
      this.quiet = m.cap || t === CH.P ? 0 : this.quiet + 1; this.ply++;
    },
    pieceName(v) { return ['', 'king', 'queen', 'bishop', 'knight', 'rook', 'pawn'][this.type(v)]; },
    apply(m) {
      this.raw(m);
      const parts = [];
      if (m.castle) parts.push(m.pl === 0 ? 'You castle.' : 'The Scribe castles.');
      if (m.cap) parts.push(m.pl === 0 ? `You take the Scribe's ${this.pieceName(m.cap)}${m.epTake !== undefined ? ' en passant' : ''}.` : `The Scribe takes your ${this.pieceName(m.cap)}${m.epTake !== undefined ? ' en passant' : ''}.`);
      if (m.promo) parts.push('The pawn becomes a queen.');
      if (this.inCheck(1 - m.pl)) parts.push(m.pl === 0 ? 'Check.' : 'Check! Your king is attacked.');
      return { caps: m.cap ? [m.epTake !== undefined ? m.epTake : m.to] : [], note: parts.join(' ') };
    },
    bare() { // only kings, or a king and one minor piece against a bare king
      const rest = this.b.filter(v => v && this.type(v) !== CH.K);
      return !rest.length || (rest.length === 1 && [CH.B, CH.N].includes(this.type(rest[0])));
    },
    result(pl) {
      if (!this.legal(pl).length) return this.inCheck(pl)
        ? { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate! You win.' }
        : { winner: -1, text: pl === 0 ? 'You have no legal move but are not in check: stalemate, a draw.' : 'The Scribe has no legal move but is not in check: stalemate, a draw.' };
      if (this.bare()) return { winner: -1, text: 'Neither side has enough left to checkmate. The game is drawn.' };
      if (this.quiet >= 100) return { winner: -1, text: 'Fifty moves each with no capture or pawn move. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply, this.ep, this.castle.map(x => x.slice())]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; this.ep = s[3]; this.castle = s[4].map(x => x.slice()); },
    turns(pl) {
      const v = m => (m.cap ? CH_VALUE[this.type(m.cap)] * 10 - CH_VALUE[this.type(this.b[m.from])] : 0) + (m.promo ? 80 : 0);
      return this.legal(pl).sort((a, b) => v(b) - v(a)).map(m => [m]);
    },
    terminal(pl, depth) {
      // A side with no legal move: checkmate is a loss, stalemate a draw. Found by the move list itself.
      if (this.quiet >= 100 || this.bare()) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = this.owner(v), t = this.type(v), r = i >> 3, c = i & 7, adv = o === 0 ? r : 7 - r;
        let val = CH_VALUE[t];
        const centre = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5));
        if (t === CH.P) val += 0.05 * adv + (c >= 2 && c <= 5 ? 0.02 * adv : 0);
        if (t === CH.N || t === CH.B) val += 0.1 * centre - (adv === 0 ? 0.15 : 0);
        if (t === CH.K) val += this.count(1 - o) > 7 ? (adv === 0 && (c <= 2 || c >= 6) ? 0.3 : -0.1 * adv) : 0.05 * centre;
        s += o === pl ? val : -val;
      }
      return s + (this.inCheck(1 - pl) ? 0.2 : 0);
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 5); },
  };

  /* ------------------------------------------------------------------ Shogi
   * 9 x 9, index r*9+c, rank 0 nearest the visitor (sente, moving up). A
   * square holds 0 or type (1-8) + 16 if promoted + 32 if the Scribe's.
   * Types: 1 pawn, 2 lance, 3 knight, 4 silver, 5 gold, 6 bishop, 7 rook,
   * 8 king. hands[pl][type - 1] counts captured pieces ready to drop. */
  const SG = { P: 1, L: 2, N: 3, S: 4, G: 5, B: 6, R: 7, K: 8 };
  const SG_VAL = [0, 1, 3, 4, 5, 6, 8, 10, 0];
  const SG_PROMO_VAL = [0, 5, 6, 6, 6, 6, 10, 12, 0];
  const sgType = v => v & 15, sgPro = v => (v & 16) !== 0, sgOwner = v => (v & 32 ? 1 : 0);
  const SG_ALL8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // Step moves for a piece of this kind, with f = +1 for the visitor, -1 for the Scribe.
  function sgSteps(t, pro, f) {
    const gold = [[f, 0], [f, -1], [f, 1], [0, -1], [0, 1], [-f, 0]];
    if (pro && t <= 4) return gold;
    if (t === SG.G) return gold;
    if (t === SG.S) return [[f, 0], [f, -1], [f, 1], [-f, -1], [-f, 1]];
    if (t === SG.K) return SG_ALL8;
    if (t === SG.P) return [[f, 0]];
    if (t === SG.N) return [[2 * f, -1], [2 * f, 1]];
    if (t === SG.B && pro) return [[1, 0], [-1, 0], [0, 1], [0, -1]];
    if (t === SG.R && pro) return [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    return [];
  }
  function sgSlides(t, pro, f) {
    if (t === SG.L && !pro) return [[f, 0]];
    if (t === SG.B) return [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    if (t === SG.R) return [[1, 0], [-1, 0], [0, 1], [0, -1]];
    return [];
  }
  const SHOGI = {
    id: 'shogi', name: 'Shogi', dice: false, first: 0, SG,
    rules: [
      'You move first, with the pieces pointing away from you. Checkmate the Scribe\'s king to win.',
      'King: one step any way. Gold: one step any way but diagonally back. Silver: one step forward or diagonally. Knight: two forward and one across, jumping. Lance: any distance straight forward. Bishop and rook: as in chess. Pawn: one step forward, and it captures the same way.',
      'A piece that moves into, out of or within the far three ranks is promoted. Pawns, lances, knights and silvers then move like golds; bishops and rooks gain the king\'s step as well. Here a piece always promotes when it can.',
      'Drops: a piece you capture becomes yours. On a later turn, instead of moving, you can put it on any empty square: pick it from your hand at the right, then a ring. You may not drop a pawn on a file where you already have an unpromoted pawn, drop a piece where it could never move, or give checkmate by dropping a pawn.',
      'House rule: after 150 moves each the game is drawn.'
    ],
    source: 'Modern shogi, except that promotion is automatic and repetition (sennichite) is replaced by a move limit.',
    init() {
      const b = Array(81).fill(0), back = [SG.L, SG.N, SG.S, SG.G, SG.K, SG.G, SG.S, SG.N, SG.L];
      back.forEach((t, c) => { b[c] = t; b[72 + c] = t + 32; });
      b[9 + 1] = SG.B; b[9 + 7] = SG.R; b[63 + 1] = SG.R + 32; b[63 + 7] = SG.B + 32;
      for (let c = 0; c < 9; c++) { b[18 + c] = SG.P; b[54 + c] = SG.P + 32; }
      this.b = b; this.hands = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]]; this.ply = 0;
    },
    zone: (pl, r) => (pl === 0 ? r >= 6 : r <= 2),
    count(pl) { let n = 0; for (const v of this.b) if (v && sgOwner(v) === pl) n++; return n + this.hands[pl].reduce((a, b) => a + b, 0); },
    // Is square sq attacked by player `by`? Looks outward from sq for anything that could reach it.
    attacked(sq, by) {
      const b = this.b, r = (sq / 9) | 0, c = sq % 9, f = by === 0 ? 1 : -1;
      for (const [dr, dc] of SG_ALL8.concat([[2 * f, -1], [2 * f, 1]])) {
        const ar = r - dr, ac = c - dc; if (ar < 0 || ar > 8 || ac < 0 || ac > 8) continue;
        const v = b[ar * 9 + ac]; if (!v || sgOwner(v) !== by) continue;
        if (sgSteps(sgType(v), sgPro(v), f).some(([x, y]) => x === dr && y === dc)) return true;
      }
      for (const [dr, dc] of SG_ALL8) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 9 && cc >= 0 && cc < 9) {
          const v = b[rr * 9 + cc];
          if (v) {
            if (sgOwner(v) === by && sgSlides(sgType(v), sgPro(v), f).some(([x, y]) => x === -dr && y === -dc)) return true;
            break;
          }
          rr += dr; cc += dc;
        }
      }
      return false;
    },
    king(pl) { return this.b.indexOf(SG.K + (pl ? 32 : 0)); },
    inCheck(pl) { const k = this.king(pl); return k < 0 || this.attacked(k, 1 - pl); },
    pseudo(pl) {
      const b = this.b, f = pl === 0 ? 1 : -1, out = [];
      for (let i = 0; i < 81; i++) {
        const v = b[i]; if (!v || sgOwner(v) !== pl) continue;
        const t = sgType(v), pro = sgPro(v), r = (i / 9) | 0, c = i % 9;
        const add = (rr, cc) => {
          if (rr < 0 || rr > 8 || cc < 0 || cc > 8) return false;
          const to = rr * 9 + cc, w = b[to];
          if (w && sgOwner(w) === pl) return false;
          const promo = !pro && t !== SG.G && t !== SG.K && (this.zone(pl, r) || this.zone(pl, rr));
          out.push({ pl, from: i, to, cap: w, promo });
          return !w;
        };
        for (const [dr, dc] of sgSteps(t, pro, f)) add(r + dr, c + dc);
        for (const [dr, dc] of sgSlides(t, pro, f)) { let rr = r + dr, cc = c + dc; while (add(rr, cc)) { rr += dr; cc += dc; } }
      }
      const hand = this.hands[pl], last = pl === 0 ? 8 : 0, last2 = pl === 0 ? 7 : 1;
      for (let t = 1; t <= 7; t++) {
        if (!hand[t - 1]) continue;
        for (let i = 0; i < 81; i++) {
          if (b[i]) continue;
          const r = (i / 9) | 0, c = i % 9;
          if ((t === SG.P || t === SG.L) && r === last) continue;
          if (t === SG.N && (r === last || r === last2)) continue;
          if (t === SG.P) { let two = false; for (let rr = 0; rr < 9; rr++) if (b[rr * 9 + c] === SG.P + (pl ? 32 : 0)) { two = true; break; } if (two) continue; }
          out.push({ pl, drop: t, to: i, cap: 0 });
        }
      }
      return out;
    },
    raw(m) {
      const b = this.b, pl = m.pl;
      if (m.drop) { b[m.to] = m.drop + (pl ? 32 : 0); this.hands[pl][m.drop - 1]--; }
      else {
        const v = b[m.from];
        if (m.cap) this.hands[pl][sgType(m.cap) - 1]++;
        b[m.to] = m.promo ? v | 16 : v; b[m.from] = 0;
      }
      this.ply++;
    },
    legal(pl) {
      const out = [], check = this.inCheck(pl);
      for (const m of this.pseudo(pl)) {
        if (m.drop && !check && m.drop !== SG.P) { out.push(m); continue; }
        const s = this.snapshot(); this.raw(m);
        let ok = !this.inCheck(pl);
        // No checkmate by dropping a pawn.
        if (ok && m.drop === SG.P && this.inCheck(1 - pl) && !this.legal(1 - pl).length) ok = false;
        this.restore(s);
        if (ok) out.push(m);
      }
      return out;
    },
    pieceName(v) { const t = sgType(v), pro = sgPro(v); return pro ? ['', 'tokin', 'promoted lance', 'promoted knight', 'promoted silver', '', 'horse', 'dragon'][t] : ['', 'pawn', 'lance', 'knight', 'silver', 'gold', 'bishop', 'rook', 'king'][t]; },
    apply(m) {
      const name = m.cap ? this.pieceName(m.cap) : '';
      this.raw(m);
      const parts = [];
      if (m.cap) parts.push(m.pl === 0 ? `You take the Scribe's ${name}; it joins your hand.` : `The Scribe takes your ${name}.`);
      if (m.drop && m.pl === 1) parts.push(`The Scribe drops a ${this.pieceName(m.drop)}.`);
      if (m.promo) parts.push(m.pl === 0 ? 'Your piece is promoted.' : 'The Scribe\'s piece is promoted.');
      if (this.inCheck(1 - m.pl)) parts.push(m.pl === 0 ? 'Check.' : 'Check! Your king is attacked.');
      return { caps: m.cap ? [m.to] : [], note: parts.join(' ') };
    },
    result(pl) {
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate! You win.' };
      if (this.ply >= 300) return { winner: -1, text: 'A hundred and fifty moves each. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.hands.map(h => h.slice()), this.ply]; },
    restore(s) { this.b = s[0].slice(); this.hands = s[1].map(h => h.slice()); this.ply = s[2]; },
    value(v) { return sgPro(v) ? SG_PROMO_VAL[sgType(v)] : SG_VAL[sgType(v)]; },
    turns(pl) {
      const key = m => (m.cap ? this.value(m.cap) * 10 : 0) + (m.promo ? 3 : 0) - (m.drop ? 1 : 0);
      const ms = this.legal(pl).sort((a, b) => key(b) - key(a));
      // Keep the search to the likelier drops: those near the action.
      const kings = [this.king(0), this.king(1)];
      return ms.filter(m => !m.drop || ms.length < 60 || kings.some(k => k >= 0 && Math.abs(((k / 9) | 0) - ((m.to / 9) | 0)) <= 2 && Math.abs((k % 9) - (m.to % 9)) <= 2)).map(m => [m]);
    },
    terminal(pl) { return this.ply >= 300 ? 0 : null; },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 81; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = sgOwner(v), r = (i / 9) | 0, adv = o === 0 ? r : 8 - r;
        let val = this.value(v);
        if (sgType(v) !== SG.K) val += 0.03 * adv;
        s += o === pl ? val : -val;
      }
      for (const o of [0, 1]) this.hands[o].forEach((n, k) => { s += (o === pl ? 1 : -1) * n * SG_VAL[k + 1] * 1.1; });
      // A king with gold and silver guards beside it.
      for (const o of [0, 1]) { const k = this.king(o); if (k < 0) continue; let g = 0; const r = (k / 9) | 0, c = k % 9; for (const [dr, dc] of SG_ALL8) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 9 && cc >= 0 && cc < 9) { const v = this.b[rr * 9 + cc]; if (v && sgOwner(v) === o) g++; } } s += (o === pl ? 1 : -1) * 0.25 * Math.min(g, 4); }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* ---------------------------------------------------------------- Yut Nori
   * 29 stations. The outer square is 0-19, run anticlockwise from the start
   * corner 0 (near right): corners at 5 (far right), 10 (far left) and 15
   * (near left). The diagonal from 5 to 15 is 20, 21, centre 22, 23, 24; the
   * diagonal from 10 to 0 is 25, 26, 22, 27, 28. A piece off the board is -1,
   * a piece home is YT_HOME. A piece that STARTS its move on a corner or the
   * centre takes the shortcut. Four can play in two teams, taking turns
   * across the teams (seats 0 and 2 against 1 and 3): as in the Korean game,
   * a team's four pieces are shared, and whoever's turn it is moves any of
   * them. The pieces are kept by team, pos[team(s)]. */
  const YT_HOME = 29;
  const YT_NAMES = ['mo', 'do', 'gae', 'geol', 'yut'];
  function ytRoute(s) {
    const tail = a => a.concat([YT_HOME]);
    const outer = from => { const r = []; for (let k = from + 1; k <= 19; k++) r.push(k); return tail(r.concat([0])); };
    if (s === -1) return outer(0);
    if (s === 0) return [YT_HOME];
    if (s === 5) return [20, 21, 22, 23, 24].concat(outer(14).slice(0));
    if (s === 10) return tail([25, 26, 22, 27, 28, 0]);
    if (s === 22) return tail([27, 28, 0]);
    if (s === 20 || s === 21) return [20, 21, 22, 23, 24].slice(s - 19).concat(outer(14));
    if (s === 23 || s === 24) return [24].slice(s - 23).concat(outer(14));
    if (s === 25 || s === 26) return tail([26, 22, 27, 28, 0].slice(s - 25));
    if (s === 27 || s === 28) return tail([28, 0].slice(s - 27));
    return outer(s);
  }
  const YUT = {
    ...PLAYERS, maxPlayers: 4, playerCounts: [2, 4],
    id: 'yut', name: 'Yut Nori', dice: true, N: 4, first: 0, sides: ['red pieces', 'blue pieces'], HOME: YT_HOME, route: ytRoute,
    rules: [
      'Throw the four sticks and count the flat sides that land up: one is do (1 step), two gae (2), three geol (3), four yut (4), and none is mo (5).',
      'Enter a new piece or move one already on the board, anticlockwise from the start corner near you on the right.',
      'A piece that starts its move on a corner or on the centre takes the shortcut across the board instead.',
      'Land on your own piece and they stack, moving together from then on. Land on the Scribe\'s and they all go back off the board.',
      'Throwing yut or mo, or capturing, earns another throw. A piece goes home when it moves past the start corner. Bring all four home first to win.',
      'Four can play in two teams (choose in Options), red against blue, the turn going from one team to the other. As in Korea, each team shares its four pieces: whoever throws moves any of them.'
    ],
    source: 'Common modern rules for two sides. Each throw is moved at once rather than saved up, and there is no back-do.',
    init() {
      this.n = this.playerCount(); this.colours = this.n === 4 ? ['Red', 'Blue', 'Rose', 'Navy'] : ['Red', 'Blue'];
      this.pos = [[-1, -1, -1, -1], [-1, -1, -1, -1]]; this.winTeam = -1;
    },
    team(s) { return (this.n || 2) === 4 ? s % 2 : s; },
    sideName(t, cap) { const w = this.n === 4 ? `${this.whom(t)} and ${this.whom(t + 2)}` : this.whom(t); return cap ? w[0].toUpperCase() + w.slice(1) : w; },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n || 5 }; },
    rollName: r => `${YT_NAMES[r.value % 5]} (${r.value})`,
    legal(pl, v) {
      const moves = [], seen = new Set(), t = this.team(pl);
      this.pos[t].forEach((p, i) => {
        if (p === YT_HOME) return;
        const key = p === -1 ? 'off' : p; if (seen.has(key)) return; seen.add(key);
        const route = ytRoute(p), path = route.slice(0, v);
        const to = path[path.length - 1];
        const group = p === -1 ? [i] : this.pos[t].map((q, k) => (q === p ? k : -1)).filter(k => k >= 0);
        const cap = to === YT_HOME ? [] : this.pos[1 - t].map((q, k) => (q === to ? k : -1)).filter(k => k >= 0);
        moves.push({ pl, i, from: p, to, path, group, cap, value: v });
      });
      return moves;
    },
    steps(m) { return m.path; },
    // (A move's pl is its seat; the hall's table may hand it the team instead, with the seat as m.seat.)
    apply(m) {
      const moved = [], t = this.team(m.pl), s = m.seat ?? m.pl, named = !!this.names;
      for (const k of m.group) { this.pos[t][k] = m.to; if (k !== m.i) moved.push({ pl: t, i: k }); }
      for (const k of m.cap) { this.pos[1 - t][k] = -1; moved.push({ pl: 1 - t, i: k }); }
      // Pieces already waiting on the landing station join the stack where they are.
      let note = '';
      const who = named ? this.who(s) : '', V = (b, third) => this.v(s, b, third);
      if (m.cap.length) note = !named ? (t === 0 ? `Caught! ${m.cap.length > 1 ? 'The Scribe\'s stack goes' : 'The Scribe\'s piece goes'} back off the board.` : `The Scribe catches ${m.cap.length > 1 ? 'your stack' : 'your piece'}.`)
        : `${who} ${V('catch', 'catches')} ${m.cap.length > 1 ? `a ${['red', 'blue'][1 - t]} stack: they go` : `a ${['red', 'blue'][1 - t]} piece: it goes`} back off the board.`;
      else if (m.to === YT_HOME) note = !named ? (t === 0 ? (m.group.length > 1 ? `${m.group.length} pieces home.` : 'A piece home.') : 'The Scribe brings a piece home.') : `${who} ${V('bring')} ${m.group.length > 1 ? `${m.group.length} pieces` : 'a piece'} home.`;
      else if (m.from !== -1 && this.pos[t].filter(q => q === m.to).length > m.group.length) note = !named ? (t === 0 ? 'Stacked: they travel together now.' : 'The Scribe stacks its pieces.') : `${who} ${V('stack')} pieces: they travel together now.`;
      else if ([5, 10, 22].includes(m.to)) note = !named ? (t === 0 ? 'On a shortcut point: next move cuts across.' : '') : '';
      if (this.done(t)) this.winTeam = t;
      return { moved, note };
    },
    final() {
      const t = this.winTeam < 0 ? 0 : this.winTeam;
      if ((this.n || 2) !== 4) return { winner: t, text: this.winText ? this.winText(t) : '' };
      return { winner: t, seats: [t, t + 2], title: `${this.sideName(t, true)} win`, text: `${this.sideName(t, true)} brought all four pieces home first.` };
    },
    extra(m) { return m.cap.length > 0 || m.value >= 4; },
    extraNote: 'Throw again.',
    done(pl) { return this.pos[this.team(pl)].every(p => p === YT_HOME); },
    home(pl) { return this.pos[this.team(pl)].filter(p => p === YT_HOME).length; },
    // How far a piece still has to go: the length of its route home.
    left(p) { return p === YT_HOME ? 0 : ytRoute(p).length; },
    danger(t, sq) { // chance the other side can land on sq next throw (t: the team)
      if (sq === YT_HOME || sq === -1) return 0;
      const P = [0, 4 / 16, 6 / 16, 4 / 16, 1 / 16, 1 / 16];
      let d = 0;
      for (const q of new Set(this.pos[1 - t])) { if (q === YT_HOME) continue; const r = ytRoute(q); for (let v = 1; v <= 5; v++) if (r[v - 1] === sq) d += P[v]; }
      return Math.min(1, d);
    },
    ai(moves) {
      let best = moves[0], bs = -1e9;
      for (const m of moves) {
        let s = 0;
        const n = m.group.length, t = this.team(m.pl);
        if (m.to === YT_HOME) s += 40 * n;
        s += m.cap.length * (30 + 4 * m.cap.reduce((a, k) => a + (20 - this.left(this.pos[1 - t][k])), 0) / Math.max(1, m.cap.length));
        s += (this.left(m.from) - this.left(m.to)) * 2 * n;
        if ([5, 10, 22].includes(m.to)) s += 10;
        if (m.to !== YT_HOME && this.pos[t].some((q, k) => q === m.to && !m.group.includes(k))) s += 8;
        s -= this.danger(t, m.to) * 30 * n;
        s += this.danger(t, m.from) * 18 * n;
        s += Math.random() * pick(30, 6, 0.5);
        if (s > bs) { bs = s; best = m; }
      }
      return best;
    },
    aiPlan(pl, moves) { return [this.ai(moves)]; },
  };

  /* ----------------------------------------------------------------- Pachisi
   * A cross of four arms (0 near, 1 right, 2 far, 3 left: anticlockwise seen
   * from above), each 3 columns wide and 8 squares long, round the Charkoni.
   * A cell is arm*24 + k*3 + (j+1): k counts out from the centre (0-7), j is
   * -1, 0 or +1 across the arm, +1 being the side toward the next arm.
   * Each piece's route has 84 steps: 0 is the Charkoni before it sets out,
   * 1-83 the squares, 84 home again. Two players: the visitor plays the near
   * and far colours (partners), the Scribe the left and right. Four players:
   * each plays one colour, seat s from arm s (play goes anticlockwise round
   * the cross), partners across it: seats 0 and 2 against 1 and 3. The pieces
   * are kept by team, pos[team(s)], at two as at four. */
  const PC_HOME = 84;
  const pcCell = (a, k, j) => (((a % 4) + 4) % 4) * 24 + k * 3 + (j + 1);
  const PC_ROUTE = [0, 1, 2, 3].map(a => {
    const r = [null];
    for (let k = 0; k <= 7; k++) r.push(pcCell(a, k, 0));
    for (let k = 7; k >= 0; k--) r.push(pcCell(a, k, 1));
    for (let n = 1; n <= 3; n++) { const b = a + n; for (let k = 0; k <= 7; k++) r.push(pcCell(b, k, -1)); r.push(pcCell(b, 7, 0)); for (let k = 7; k >= 0; k--) r.push(pcCell(b, k, 1)); }
    for (let k = 0; k <= 7; k++) r.push(pcCell(a, k, -1));
    r.push(pcCell(a, 7, 0));
    for (let k = 6; k >= 0; k--) r.push(pcCell(a, k, 0));
    return r; // r[84] is undefined: home
  });
  const pcCastle = cell => { const k = ((cell % 24) / 3) | 0, j = (cell % 3) - 1; return (k === 7 && j === 0) || (k === 4 && j !== 0); };
  const PC_ARMS = [[0, 2], [1, 3]]; // the visitor's two colours, the Scribe's two
  const PC_VAL = [25, 10, 2, 3, 4, 5, 6]; // by the number of cowries landing mouth up
  const PACHISI = {
    ...PLAYERS, maxPlayers: 4, playerCounts: [2, 4],
    id: 'pachisi', name: 'Pachisi', dice: true, N: 4, first: 0, HOME: PC_HOME, ROUTE: PC_ROUTE, castle: pcCastle, ARMS: PC_ARMS,
    sides: ['yellow and blue pieces', 'green and cream pieces'],
    variants: [{ id: 'short', label: 'Short game' }, { id: 'full', label: 'Full game' }],
    variant: 'short', variantLabel: 'Pieces',
    per: 2, // pieces per colour: 2 in the short game, 4 in the full one
    setVariant(id) { this.variant = id === 'full' ? 'full' : 'short'; this.per = this.variant === 'full' ? 4 : 2; this.N = 2 * this.per; },
    rules: [
      'You play two colours as partners: yellow, from the near arm, and blue, from the far arm. The Scribe plays green and cream.',
      'Throw six cowries and count those landing mouth up: 2, 3, 4 or 5 move that many squares; one up is 10, none is 25 and all six is 6. A 6, 10 or 25 is a grace: it can bring a piece out of the Charkoni onto the first square, and it earns another throw.',
      'Each piece goes down the middle of its own arm, anticlockwise round the outside of the cross, and back up its own middle into the Charkoni, which needs an exact throw. No throw is 1, so a piece may not stop on the last square before home.',
      'Land on an enemy piece to send it back to the Charkoni, and throw again. Pieces on the twelve castle squares, marked with a cross, are safe, and you may not land on a castle held by the enemy.',
      'Bring all your pieces home first to win. The short game gives each colour two pieces, the full game four.',
      'Four can play in two teams (choose in Options), each with one colour: yellow and blue, from the near and far arms, against cream and green. Each throws and moves their own colour in turn, round the cross; a team wins when both its colours are home.'
    ],
    source: 'The common rules with six cowries (pachisi has no single standard). As in some versions, each colour\'s first piece may come out on any throw; later ones need a grace. Each throw is moved at once rather than collected first, and the short game uses two pieces per colour so it fits a visit to the Archives.',
    init() {
      this.n = this.playerCount(); this.colours = this.n === 4 ? ['Yellow', 'Cream', 'Blue', 'Green'] : ['Yellow', 'Cream'];
      this.pos = [Array(this.N).fill(0), Array(this.N).fill(0)]; this.winTeam = -1;
    },
    team(s) { return (this.n || 2) === 4 ? s % 2 : s; },
    // At four, a seat moves only its own colour: the team's pieces from its arm.
    mine(s, i) { return (this.n || 2) !== 4 || this.arm(s % 2, i) === s; },
    sideName(t, cap) { const w = this.n === 4 ? `${this.whom(t)} and ${this.whom(t + 2)}` : this.whom(t); return cap ? w[0].toUpperCase() + w.slice(1) : w; },
    arm(pl, i) { return PC_ARMS[pl][i < this.per ? 0 : 1]; },
    cellOf(pl, i, idx) { return idx <= 0 || idx >= PC_HOME ? -1 : PC_ROUTE[this.arm(pl, i)][idx]; },
    roll() {
      const f = [0, 0, 0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)), n = f.reduce((a, b) => a + b, 0);
      return { faces: f, value: PC_VAL[n] };
    },
    rollName: r => `${r.value}${[6, 10, 25].includes(r.value) ? ', a grace' : ''}`,
    grace: v => v === 6 || v === 10 || v === 25,
    enemiesAt(t, cell) { const out = []; this.pos[1 - t].forEach((q, k) => { if (this.cellOf(1 - t, k, q) === cell) out.push(k); }); return out; },
    legal(pl, v) {
      const moves = [], seen = new Set(), t = this.team(pl);
      this.pos[t].forEach((p, i) => {
        if (p === PC_HOME || !this.mine(pl, i)) return;
        const key = this.arm(t, i) + ':' + p; if (seen.has(key)) return; seen.add(key);
        let to;
        if (p === 0) {
          // A colour's first piece out may use any throw; after that, coming out needs a grace.
          const colourOut = this.pos[t].some((q, k) => k !== i && this.arm(t, k) === this.arm(t, i) && q !== 0);
          if (colourOut && !this.grace(v)) return;
          to = 1;
        } else to = p + v;
        if (to > PC_HOME || to === PC_HOME - 1) return; // no throw is 1, so the last square before home is a dead end
        const cell = this.cellOf(t, i, to), foes = cell < 0 ? [] : this.enemiesAt(t, cell);
        if (foes.length && pcCastle(cell)) return; // an enemy castle cannot be entered
        moves.push({ pl, i, from: p, to, cap: foes, value: v });
      });
      return moves;
    },
    steps(m) { const s = []; for (let k = Math.max(1, m.from + 1); k <= m.to; k++) s.push(k); return s.length ? s : [m.to]; },
    // (A move's pl is its seat; the hall's table may hand it the team instead, with the seat as m.seat.)
    apply(m) {
      const t = this.team(m.pl), s = m.seat ?? m.pl;
      this.pos[t][m.i] = m.to; const moved = [];
      for (const k of m.cap) { this.pos[1 - t][k] = 0; moved.push({ pl: 1 - t, i: k }); }
      let note = '';
      if (!this.names) {
        if (m.cap.length) note = t === 0 ? `Captured! ${m.cap.length > 1 ? 'Those pieces go' : 'The piece goes'} back to the Charkoni.` : 'The Scribe sends your piece back to the Charkoni.';
        else if (m.to === PC_HOME) note = t === 0 ? 'Home in the Charkoni.' : 'The Scribe brings a piece home.';
        else if (m.from === 0) note = t === 0 ? 'A piece comes out.' : 'The Scribe brings a piece out.';
      } else if (m.cap.length) note = `${this.who(s)} ${this.v(s, 'capture')}: ${m.cap.length > 1 ? 'those pieces go' : 'the piece goes'} back to the Charkoni.`;
      else if (m.to === PC_HOME) note = `${this.who(s)} ${this.v(s, 'bring')} a piece home.`;
      else if (m.from === 0) note = `${this.who(s)} ${this.v(s, 'bring')} a piece out.`;
      if (this.done(t)) this.winTeam = t;
      return { moved, note };
    },
    final() {
      const t = this.winTeam < 0 ? 0 : this.winTeam;
      if ((this.n || 2) !== 4) return { winner: t, text: this.winText ? this.winText(t) : '' };
      return { winner: t, seats: [t, t + 2], title: `${this.sideName(t, true)} win`, text: `${this.sideName(t, true)} brought both colours home first.` };
    },
    extra(m) { return this.grace(m.value) || m.cap.length > 0; },
    extraNote: 'Throw again.',
    done(pl) { return this.pos[this.team(pl)].every(p => p === PC_HOME); },
    home(pl) { return this.pos[this.team(pl)].filter(p => p === PC_HOME).length; },
    danger(t, i, idx) { // chance an enemy can land here next throw (t: the team)
      const cell = this.cellOf(t, i, idx); if (cell < 0 || pcCastle(cell)) return 0;
      const P = { 2: 0.234, 3: 0.312, 4: 0.234, 5: 0.094, 6: 0.016, 10: 0.094, 25: 0.016 };
      let d = 0;
      this.pos[1 - t].forEach((q, k) => { if (q <= 0 || q >= PC_HOME) return; for (const v in P) if (this.cellOf(1 - t, k, q + +v) === cell) d += P[v]; });
      return Math.min(1, d);
    },
    ai(moves) {
      let best = moves[0], bs = -1e9;
      for (const m of moves) {
        const t = this.team(m.pl);
        let s = (m.to - Math.max(0, m.from)) * 0.4;
        if (m.from === 0) s += 14;
        if (m.to === PC_HOME) s += 40;
        s += m.cap.reduce((a, k) => a + 20 + this.pos[1 - t][k] * 0.5, 0);
        const cell = this.cellOf(t, m.i, m.to);
        if (cell >= 0 && pcCastle(cell)) s += 8;
        s -= this.danger(t, m.i, m.to) * (12 + m.to * 0.35);
        if (m.from > 0) s += this.danger(t, m.i, m.from) * (10 + m.from * 0.3);
        s += Math.random() * pick(30, 5, 0.5);
        if (s > bs) { bs = s; best = m; }
      }
      return best;
    },
    aiPlan(pl, moves) { return [this.ai(moves)]; },
  };

  /* ----------------------------------------------------------------- Mahjong
   * 136 tiles, each an id 0-135 whose type is id >> 2: 0-8 dots 1-9, 9-17
   * bamboo, 18-26 characters, 27-30 winds (east, south, west, north), 31-33
   * dragons (red, green, white). Four seats: 0 is the visitor (East, the
   * dealer); 1, 2 and 3 are Scribes, and play passes 0, 1, 2, 3. In the
   * Archives' two-sided turns, "player 1" is the three Scribes together:
   * everything that happens between the visitor's decisions is one Scribe turn.
   *
   * Online (people set, one flag per seat), the seats are numbered as they are and each person decides for their
   * own: their discard, and their claims on others' discards. Each decision is a move, so every page plays the
   * hand itself, and a page never needs a hand it cannot see: whose decision comes next is worked out on the
   * server (decider). A discard's claims are asked in order of precedence, one seat at a time (slots): every seat
   * that could win on it, nearest first, then the seat that could pung or kong it, then the seat that could chow
   * it; the first to claim takes it. A person's draw is a move of its own, played for them (auto). */
  const MJ_SEATS = ['East', 'South', 'West', 'North'];
  const MJ_TERM = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  const mjCounts = ids => { const c = new Array(34).fill(0); for (const id of ids) c[id >> 2]++; return c; };
  function mjShantenStd(c, open) {
    let best = 8;
    const dfs = (i, m, t, p) => {
      while (i < 34 && !c[i]) i++;
      if (i >= 34) { const mm = m + open, tt = Math.min(t, 4 - mm); const v = 8 - 2 * mm - tt - p; if (v < best) best = v; return; }
      if (c[i] >= 3) { c[i] -= 3; dfs(i, m + 1, t, p); c[i] += 3; }
      if (i < 27 && i % 9 <= 6 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; dfs(i, m + 1, t, p); c[i]++; c[i + 1]++; c[i + 2]++; }
      if (!p && c[i] >= 2) { c[i] -= 2; dfs(i, m, t, 1); c[i] += 2; }
      if (c[i] >= 2) { c[i] -= 2; dfs(i, m, t + 1, p); c[i] += 2; }
      if (i < 27 && i % 9 <= 7 && c[i + 1]) { c[i]--; c[i + 1]--; dfs(i, m, t + 1, p); c[i]++; c[i + 1]++; }
      if (i < 27 && i % 9 <= 6 && c[i + 2]) { c[i]--; c[i + 2]--; dfs(i, m, t + 1, p); c[i]++; c[i + 2]++; }
      const keep = c[i]; c[i] = 0; dfs(i + 1, m, t, p); c[i] = keep;
    };
    dfs(0, 0, 0, 0);
    return best;
  }
  // How many tiles from ready (0) or complete (-1) a hand is, counting seven pairs and thirteen orphans too.
  function mjShanten(ids, open) {
    const c = mjCounts(ids);
    let s = mjShantenStd(c, open);
    if (!open) {
      let pairs = 0, kinds = 0; for (const n of c) { if (n) kinds++; if (n >= 2) pairs++; }
      s = Math.min(s, 6 - pairs + Math.max(0, 7 - kinds));
      let t = 0, tp = 0; for (const k of MJ_TERM) { if (c[k]) t++; if (c[k] >= 2) tp = 1; }
      s = Math.min(s, 13 - t - tp);
    }
    return s;
  }
  const mjName = t => (t < 27 ? `${(t % 9) + 1} ${['dots', 'bamboo', 'characters'][(t / 9) | 0]}` : ['east wind', 'south wind', 'west wind', 'north wind', 'red dragon', 'green dragon', 'white dragon'][t - 27]);
  const MAHJONG = {
    id: 'mahjong', name: 'Mahjong', dice: false, first: 0, seats: 4, SEATS: MJ_SEATS, shanten: mjShanten, tileName: mjName, cardName: id => mjName(id >> 2),
    followPrompt: 'Now discard a tile.',
    rules: [
      'You sit at East, nearest the table\'s front, against three Scribes. Each hand is thirteen tiles; on your turn you draw a fourteenth and discard one by clicking it.',
      'Go out with four sets and a pair: a set is a pung (three alike), a kong (four alike) or a chow (a run of three in one suit). Seven pairs, or one of each terminal and honour plus one more (thirteen orphans), also win.',
      'You can claim another player\'s discard to win, or to make a pung or kong; a chow only from the player on your left (North). The buttons show what you can claim. A win beats a pung or kong, which beats a chow.',
      'Declare a kong of four alike from your hand with its button; you then draw a replacement tile.',
      'The first to go out wins the hand. If the wall runs out first, the hand is drawn. Scoring varies so much between rule sets that the Archives leave it out.'
    ],
    source: 'Common modern rules for 136 tiles without flowers. Scoring is left out: whoever goes out first wins.',
    init() {
      const wall = Array.from({ length: 136 }, (_, i) => i);
      for (let i = wall.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [wall[i], wall[j]] = [wall[j], wall[i]]; }
      this.wall = wall; this.hands = [[], [], [], []]; this.melds = [[], [], [], []]; this.discards = [[], [], [], []];
      for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) this.hands[s].push(this.wall.shift());
      this.hands[0].push(this.wall.shift());
      this.hands.forEach(h => h.sort((a, b) => a - b));
      this.need = { type: 'discard', seat: 0 }; this.winner = null; this.how = '';
    },
    open(seat) { return this.melds[seat].length; },
    who(s) { return isYou(this, s) ? 'You' : MJ_SEATS[s]; },
    whose(s) { return isYou(this, s) ? 'your' : `${MJ_SEATS[s]}'s`; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    // Online: who may claim a discard, in order of precedence (a seat with claims at two levels in a row is asked once).
    slots(d) {
      const order = [1, 2, 3].map(k => (d.seat + k) % 4), out = [];
      for (const pri of [3, 2, 1]) for (const s of order) if (this.claimsFor(s, d).some(c => c.pri === pri)) {
        const last = out[out.length - 1];
        if (last && last.seat === s) last.pri.push(pri); else out.push({ seat: s, pri: [pri] });
      }
      return out;
    },
    // Online: whose decision it is (null when the hand is over). Once every claim is passed, the next seat draws.
    decider() {
      const n = this.need;
      if (this.winner !== null || n.type === 'over') return null;
      if (n.type === 'claim') { const sl = this.slots(n.d)[n.at || 0]; return sl ? sl.seat : (n.d.seat + 1) % 4; }
      return n.seat;
    },
    passTurn() { if (this.people) { const s = this.decider(); return s === null ? 0 : s; } return this.legal(0).length ? 0 : 1; },
    tilesOf(seat) { return this.hands[seat].map(id => id >> 2); },
    complete(seat, extra) { const ids = extra === undefined ? this.hands[seat] : this.hands[seat].concat([extra]); return mjShanten(ids, this.open(seat)) === -1; },
    // Kongs the seat may declare from its own hand: four alike, or the fourth tile of a pung it already shows.
    ownKongs(seat) {
      const c = mjCounts(this.hands[seat]), out = [];
      c.forEach((n, t) => { if (n === 4) out.push({ kind: 'ckong', seat, type: t }); });
      for (const m of this.melds[seat]) if (m.type === 'pung' && c[m.tiles[0] >> 2]) out.push({ kind: 'akong', seat, type: m.tiles[0] >> 2 });
      return out;
    },
    // What each seat could do with a discard.
    claimsFor(seat, d) {
      const t = d.tile >> 2, own = this.hands[seat].filter(id => id >> 2 === t), out = [];
      if (this.complete(seat, d.tile)) out.push({ kind: 'ron', seat, pri: 3 });
      if (own.length >= 3) out.push({ kind: 'kong', seat, pri: 2, use: own.slice(0, 3) });
      if (own.length >= 2) out.push({ kind: 'pung', seat, pri: 2, use: own.slice(0, 2) });
      if (seat === (d.seat + 1) % 4 && t < 27) {
        const n = t % 9, has = k => this.hands[seat].find(id => id >> 2 === k);
        for (const [a, b] of [[-2, -1], [-1, 1], [1, 2]]) {
          if (n + a < 0 || n + b > 8) continue;
          const x = has(t + a), y = has(t + b);
          if (x !== undefined && y !== undefined) out.push({ kind: 'chow', seat, pri: 1, use: [x, y], run: [t + a, t, t + b].sort((p, q) => p - q) });
        }
      }
      return out;
    },
    // The Scribes' choice of claim on a discard, if any (the strongest, nearest in turn order for a win).
    aiClaim(d) {
      let best = null;
      for (let k = 1; k <= 3; k++) {
        const seat = (d.seat + k) % 4; if (seat === 0) continue;
        for (const c of this.claimsFor(seat, d)) {
          if (!this.aiWants(seat, c, d)) continue;
          if (!best || c.pri > best.pri) best = Object.assign({}, c, { order: k });
        }
      }
      return best;
    },
    aiWants(seat, c, d) {
      if (c.kind === 'ron') return true;
      const lv = LEVEL.name;
      if (lv === 'gentle' && Math.random() < 0.5) return false;
      const before = mjShanten(this.hands[seat], this.open(seat));
      const rest = this.hands[seat].filter(id => !c.use.includes(id));
      // After the claim the seat discards; take the claim if that leaves it closer to winning.
      let after = 9; for (const id of rest) { const r = rest.filter(x => x !== id); after = Math.min(after, mjShanten(r, this.open(seat) + 1)); }
      if (c.kind === 'kong') return after <= before && lv !== 'gentle';
      return after < before || (lv === 'gentle' && after <= before);
    },
    // Set up the claim phase for a discard: decide the Scribes' claim, and what the visitor may claim over it.
    openClaims(d) {
      const ai = this.aiClaim(d);
      let mine = d.seat === 0 ? [] : this.claimsFor(0, d);
      if (ai) mine = mine.filter(c => c.pri > ai.pri || (c.kind === 'ron' && ai.kind === 'ron' && ((0 - d.seat + 4) % 4) < ai.order));
      this.need = { type: 'claim', d, ai, mine, passed: !mine.length };
    },
    label(m) {
      const t = m.type !== undefined ? m.type : this.need.d ? this.need.d.tile >> 2 : 0;
      return { tsumo: 'Mahjong! Declare the win', ron: 'Mahjong! Win on this tile', pung: 'Pung', kong: 'Kong', pass: 'Pass', ckong: `Kong (${mjName(t)})`, akong: `Add to kong (${mjName(t)})` }[m.kind] || (m.kind === 'chow' ? `Chow ${m.run.map(k => (k % 9) + 1).join('-')}` : '');
    },
    legal(pl) {
      if (this.people) return this.legalAt(pl);
      if (pl !== 0 || this.winner !== null || this.need.type === 'over') return [];
      const n = this.need;
      if (n.type === 'discard' && n.seat === 0) {
        const out = this.hands[0].map(id => ({ pl: 0, kind: 'discard', seat: 0, tile: id }));
        if (this.complete(0)) out.push({ pl: 0, kind: 'tsumo', seat: 0 });
        if (this.wall.length) for (const k of this.ownKongs(0)) out.push(Object.assign({ pl: 0 }, k));
        out.forEach(m => { if (m.kind !== 'discard') m.label = this.label(m); });
        return out;
      }
      if (n.type === 'claim' && !n.passed) return n.mine.map(c => Object.assign({ pl: 0 }, c, { label: this.label(c) })).concat([{ pl: 0, kind: 'pass', seat: 0, label: 'Pass' }]);
      return [];
    },
    // Online: the moves of the seat whose decision it is.
    legalAt(pl) {
      const n = this.need;
      if (this.decider() !== pl) return [];
      const sl = n.type === 'claim' ? this.slots(n.d)[n.at || 0] : null;
      if (n.type === 'draw' || (n.type === 'claim' && !sl)) return [{ pl, kind: 'draw', seat: pl, replacement: !!n.replacement, auto: true }];
      if (n.type === 'claim') return this.claimsFor(pl, n.d).filter(c => sl.pri.includes(c.pri)).map(c => Object.assign({ pl }, c, { label: this.label(c) })).concat([{ pl, kind: 'pass', seat: pl, label: 'Pass' }]);
      const out = this.hands[pl].map(id => ({ pl, kind: 'discard', seat: pl, tile: id }));
      if (this.complete(pl)) out.push({ pl, kind: 'tsumo', seat: pl, label: this.label({ kind: 'tsumo' }) });
      if (this.wall.length) for (const k of this.ownKongs(pl)) out.push(Object.assign({ pl }, k, { label: this.label(k) }));
      return out;
    },
    take(seat, ids) { this.hands[seat] = this.hands[seat].filter(id => !ids.includes(id)); },
    apply(m) {
      const S = MJ_SEATS, s = m.seat, who = this.who(s);
      const res = { note: '' };
      switch (m.kind) {
        case 'draw': {
          if (!this.wall.length) { this.need = { type: 'over' }; res.note = 'The wall is empty.'; break; }
          const id = m.replacement ? this.wall.pop() : this.wall.shift();
          this.hands[m.seat].push(id); res.tile = id;
          // A hand this page sees only as backs is kept in the backs' order, as the server sends it.
          if (this.hands[m.seat].some(x => x < 0)) this.hands[m.seat].sort((a, b) => a - b);
          this.need = { type: 'discard', seat: m.seat };
          break;
        }
        case 'discard': {
          this.take(m.seat, [m.tile]); this.discards[m.seat].push(m.tile);
          this.hands[m.seat].sort((a, b) => a - b);
          if (this.people) this.need = { type: 'claim', d: { seat: m.seat, tile: m.tile }, at: 0 };
          else this.openClaims({ seat: m.seat, tile: m.tile });
          break;
        }
        case 'tsumo': this.winner = m.seat; this.how = 'self'; this.need = { type: 'over' }; res.note = isYou(this, s) ? 'Mahjong! You go out on your own draw.' : `${who} declares mahjong on ${this.people ? 'a' : 'its'} own draw.`; break;
        case 'ron': {
          const d = this.need.d; this.discards[d.seat].pop(); this.hands[m.seat].push(d.tile);
          this.winner = m.seat; this.how = d.seat; this.need = { type: 'over' };
          res.note = isYou(this, s) ? `Mahjong! You win on ${S[d.seat]}'s ${mjName(d.tile >> 2)}.` : `${this.people ? 'Mahjong! ' : ''}${who} wins on ${this.whose(d.seat)} ${mjName(d.tile >> 2)}.`;
          break;
        }
        case 'pung': case 'kong': case 'chow': {
          const d = this.need.d; this.discards[d.seat].pop();
          this.take(m.seat, m.use);
          const tiles = m.kind === 'chow' ? m.use.concat([d.tile]).sort((a, b) => (a >> 2) - (b >> 2)) : m.use.concat([d.tile]);
          this.melds[m.seat].push({ type: m.kind, tiles, open: true });
          this.need = m.kind === 'kong' ? { type: 'draw', seat: m.seat, replacement: true } : { type: 'discard', seat: m.seat };
          res.note = `${who} ${this.v(s, m.kind, m.kind + 's')} ${this.whose(d.seat)} ${mjName(d.tile >> 2)}.`;
          if (!this.people && m.seat === 0 && m.kind !== 'kong') res.followUp = this.legal(0);
          break;
        }
        case 'ckong': {
          const ids = this.hands[m.seat].filter(id => id >> 2 === m.type); this.take(m.seat, ids);
          this.melds[m.seat].push({ type: 'kong', tiles: ids, open: false });
          this.need = { type: 'draw', seat: m.seat, replacement: true };
          res.note = isYou(this, s) ? 'You declare a kong.' : `${who} declares a kong.`;
          break;
        }
        case 'akong': {
          const id = this.hands[m.seat].find(x => x >> 2 === m.type); this.take(m.seat, [id]);
          const meld = this.melds[m.seat].find(x => x.type === 'pung' && x.tiles[0] >> 2 === m.type); meld.type = 'kong'; meld.tiles.push(id);
          this.need = { type: 'draw', seat: m.seat, replacement: true };
          res.note = isYou(this, s) ? 'You add the fourth tile to your pung.' : `${who} adds to ${this.people ? 'a' : 'its'} pung.`;
          break;
        }
        case 'pass': if (this.people) this.need.at = (this.need.at || 0) + 1; else this.need.passed = true; break;
        case 'resolve': { // nobody claims the discard (or the Scribes' claim is not taken up): play moves on
          this.need = { type: 'draw', seat: (m.from + 1) % 4 };
          break;
        }
      }
      return res;
    },
    // One step of the Scribes' play from the current position.
    aiStep() {
      const n = this.need;
      if (this.people) return this.aiStepAt(this.decider());
      if (n.type === 'draw') return { pl: 1, kind: 'draw', seat: n.seat, replacement: !!n.replacement };
      if (n.type === 'claim') {
        if (n.ai) return Object.assign({ pl: 1 }, n.ai);
        return { pl: 1, kind: 'resolve', seat: n.d.seat, from: n.d.seat };
      }
      // A Scribe to discard.
      const seat = n.seat, hand = this.hands[seat];
      if (this.complete(seat)) return { pl: 1, kind: 'tsumo', seat };
      if (this.wall.length && LEVEL.name !== 'gentle') { const k = this.ownKongs(seat)[0]; if (k) return Object.assign({ pl: 1 }, k); }
      return { pl: 1, kind: 'discard', seat, tile: this.chooseDiscard(seat) };
    },
    // Online: the Scribe's decision for one seat it plays.
    aiStepAt(seat) {
      const n = this.need, sl = n.type === 'claim' ? this.slots(n.d)[n.at || 0] : null;
      if (n.type === 'draw' || (n.type === 'claim' && !sl)) return { kind: 'draw', seat, replacement: !!n.replacement };
      if (n.type === 'claim') {
        const opts = this.claimsFor(seat, n.d).filter(c => sl.pri.includes(c.pri) && this.aiWants(seat, c, n.d)).sort((a, b) => b.pri - a.pri);
        return opts.length ? Object.assign({}, opts[0]) : { kind: 'pass', seat };
      }
      if (this.complete(seat)) return { kind: 'tsumo', seat };
      if (this.wall.length && LEVEL.name !== 'gentle') { const k = this.ownKongs(seat)[0]; if (k) return Object.assign({}, k); }
      return { kind: 'discard', seat, tile: this.chooseDiscard(seat) };
    },
    chooseDiscard(seat) {
      const hand = this.hands[seat], open = this.open(seat), lv = LEVEL.name;
      if (lv === 'gentle' && Math.random() < 0.4) return hand[(Math.random() * hand.length) | 0];
      // Tiles this seat can see: its own, every discard and every open meld.
      const seen = mjCounts(hand.concat(...this.discards, ...this.melds.map(ms => ms.flatMap(x => x.open ? x.tiles : [])).flat()));
      let best = null, bv = Infinity;
      const tried = new Set();
      for (const id of hand) {
        const t = id >> 2; if (tried.has(t)) continue; tried.add(t);
        const rest = hand.filter(x => x !== id), sh = mjShanten(rest, open);
        let v = sh * 1000;
        if (lv !== 'gentle') {
          // Prefer the discard that leaves the most tiles that would bring the hand closer.
          let wait = 0;
          for (let k = 0; k < 34; k++) { if (seen[k] >= 4) continue; if (mjShanten(rest.concat([k * 4]), open) < sh) wait += 4 - seen[k]; }
          v -= wait * (lv === 'sharp' ? 2 : 1);
          if (lv === 'sharp' && t >= 27 && seen[t] >= 3) v -= 3; // a safe, dead honour
        }
        v += Math.random() * 0.5;
        if (v < bv) { bv = v; best = id; }
      }
      return best;
    },
    result() {
      if (this.winner !== null) {
        const w = this.winner, S = MJ_SEATS;
        const how = this.how === 'self' ? 'on a self-drawn tile' : `on ${this.whose(this.how)} discard`;
        if (this.people) return { winner: w === 0 ? 0 : 1, seats: [w], title: `Mahjong for ${S[w]}`, text: `${S[w]} goes out first, ${how}.` };
        return { winner: w === 0 ? 0 : 1, text: w === 0 ? `You go out first, ${how}.` : `${S[w]} goes out first, ${how}.` };
      }
      if (this.need.type === 'over' || (this.need.type === 'draw' && !this.wall.length)) return { winner: -1, text: 'The wall ran out before anyone went out. The hand is drawn.' };
      return null;
    },
    snapshot() { return JSON.stringify({ w: this.wall, h: this.hands, m: this.melds, d: this.discards, n: this.need, x: this.winner, y: this.how }); },
    restore(s) { const o = JSON.parse(s); this.wall = o.w; this.hands = o.h; this.melds = o.m; this.discards = o.d; this.need = o.n; this.winner = o.x; this.how = o.y; },
    // Everything the Scribes do until the visitor has a decision to make, or the hand ends.
    aiPlan() {
      const root = this.snapshot(), plan = [];
      let guard = 0;
      if (this.people) { // online: the seats the Scribe plays, until a person is to decide
        for (let s = this.decider(); s !== null && !this.people[s] && guard++ < 400; s = this.decider()) { const step = this.aiStepAt(s); plan.push(step); this.apply(step); }
        this.restore(root);
        return plan;
      }
      while (this.winner === null && this.need.type !== 'over' && !this.legal(0).length && guard++ < 400) {
        if (this.need.type === 'draw' && !this.wall.length) { plan.push({ pl: 1, kind: 'draw', seat: this.need.seat }); this.need = { type: 'over' }; break; }
        const step = this.aiStep(); plan.push(step); this.apply(step);
        // The visitor's own draw is part of the Scribes' turn: it ends with the visitor holding 14 tiles.
      }
      this.restore(root);
      return plan;
    },
  };

  /* ------------------------------------------------------- Bao la Kujifunza
   * Each player owns a loop of 16 pits: 8 in the outer row and 8 in the inner
   * row facing the other player. A pit is identified as player*16 + L, where
   * L runs round the player's loop anticlockwise seen from above:
   *   visitor:  L 0-7 = outer row, columns 0-7 (left to right as seen by
   *             the visitor); L 8-15 = inner row, columns 7 down to 0.
   *   Scribe:   L 0-7 = outer row, columns 7 down to 0; L 8-15 = inner row,
   *             columns 0-7.
   * Direction +1 is anticlockwise, -1 clockwise. */
  const BAO_INNER = (pl, c) => pl * 16 + (pl === 0 ? 15 - c : 8 + c); // the inner-row pit in column c
  const baoCol = pit => { const pl = pit >> 4, L = pit & 15; return L < 8 ? (pl === 0 ? L : 7 - L) : (pl === 0 ? 15 - L : L - 8); };
  const baoInner = pit => (pit & 15) >= 8;
  const BAO = {
    id: 'bao', name: 'Bao la Kujifunza', dice: false, first: 0, INNER: BAO_INNER, col: baoCol,
    rules: [
      'You own the two rows nearest you: sixteen pits that you sow round as a loop, never into the Scribe\'s side. Every pit starts with two seeds.',
      'Pick up all the seeds of one of your pits holding two or more, and sow them one by one into the following pits, in either direction: pick a pit, then the ring on the side you want to sow toward.',
      'Capture: if your last seed lands in an occupied pit of your inner row, and the Scribe\'s pit opposite has seeds, take them. Sow them into your own pits starting from an end of your inner row (a kichwa): the nearer end if the capture was in one of the two pits at either end, otherwise the end that keeps your direction. If you can capture, you must.',
      'If your last seed lands in any other occupied pit, pick up everything there and keep sowing. The turn ends when a last seed falls into an empty pit. A turn that does not start with a capture captures nothing, and must start from your inner row if it can.',
      'You lose if your inner row is empty, or if you cannot move.'
    ],
    source: 'Bao la Kujifunza, the beginners\' Bao, as transcribed from Zanzibari masters: every seed starts on the board and the house (nyumba) has no special powers.',
    init() { this.p = new Array(32).fill(2); this.ply = 0; },
    count(pl) { let n = 0; for (let k = 0; k < 16; k++) n += this.p[pl * 16 + k]; return n; },
    innerCount(pl) { let n = 0; for (let k = 8; k < 16; k++) n += this.p[pl * 16 + k]; return n; },
    opposite(pit) { const pl = pit >> 4, c = baoCol(pit); return BAO_INNER(1 - pl, c); },
    next(pit, dir) { const pl = pit >> 4; return pl * 16 + (((pit & 15) + dir + 16) % 16); },
    // Where captured seeds start: the kichwa nearest a capture made at either end, else the one that keeps the direction.
    kichwa(pl, capPit, dir) {
      const c = baoCol(capPit);
      // Right kichwa (from the player's own seat) sows anticlockwise, left kichwa clockwise.
      const right = BAO_INNER(pl, pl === 0 ? 7 : 0), left = BAO_INNER(pl, pl === 0 ? 0 : 7);
      if (c <= 1 || c >= 6) { const near = BAO_INNER(pl, c <= 1 ? 0 : 7); return { pit: near, dir: near === right ? 1 : -1 }; }
      return dir === 1 ? { pit: right, dir: 1 } : { pit: left, dir: -1 };
    },
    // Play out a sowing from pit in dir. Returns the trace of pit changes; with apply false, the board is restored.
    sow(pl, pit, dir, capturing, trace) {
      let hand = this.p[pit]; this.p[pit] = 0; trace.push([pit, 0]);
      let at = pit, steps = 0, caps = 0, first = true, mtaji = capturing;
      for (;;) {
        while (hand > 0) { at = this.next(at, dir); this.p[at]++; hand--; trace.push([at, this.p[at]]); }
        if (++steps > 200) break; // a sowing that would never end
        if (this.p[at] === 1) break; // the last seed fell into an empty pit
        const opp = this.opposite(at);
        if (baoInner(at) && this.p[opp] > 0 && (mtaji === null ? first : mtaji)) {
          if (mtaji === null) mtaji = true;
          hand = this.p[opp]; caps += hand; this.p[opp] = 0; trace.push([opp, 0]);
          const k = this.kichwa(pl, at, dir); dir = k.dir;
          // The first captured seed goes into the kichwa itself.
          this.p[k.pit]++; hand--; at = k.pit; trace.push([at, this.p[at]]);
          first = false; continue;
        }
        if (mtaji === null) mtaji = false;
        hand = this.p[at]; this.p[at] = 0; trace.push([at, 0]); first = false;
      }
      return { mtaji: !!mtaji, caps };
    },
    capturesFirst(pl, pit, dir) { // does the opening sowing end in a capture?
      const n = this.p[pit], q = this.p.slice(); q[pit] = 0; let at = pit;
      for (let k = 0; k < n; k++) { at = this.next(at, dir); q[at]++; }
      return q[at] > 1 && baoInner(at) && q[this.opposite(at)] > 0;
    },
    legal(pl) {
      const starts = [];
      for (let L = 0; L < 16; L++) { const pit = pl * 16 + L; if (this.p[pit] >= 2) for (const dir of [1, -1]) starts.push({ pl, pit, dir }); }
      const cap = starts.filter(m => this.capturesFirst(pl, m.pit, m.dir));
      if (cap.length) return cap.map(m => Object.assign(m, { mtaji: true }));
      const inner = starts.filter(m => baoInner(m.pit));
      return (inner.length ? inner : starts).map(m => Object.assign(m, { mtaji: false }));
    },
    apply(m) {
      const trace = [], r = this.sow(m.pl, m.pit, m.dir, m.mtaji ? null : false, trace);
      this.ply++;
      return { trace, note: r.caps ? (m.pl === 0 ? `You capture ${r.caps} seeds.` : `The Scribe captures ${r.caps} of your seeds.`) : '' };
    },
    result(pl) {
      if (!this.innerCount(pl)) return { winner: 1 - pl, text: pl === 0 ? 'Your inner row is empty.' : 'The Scribe\'s inner row is empty.' };
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no pit with two seeds to sow.' : 'The Scribe has no pit with two seeds to sow.' };
      if (this.ply >= 200) { const a = this.count(0), b = this.count(1); return { winner: a > b ? 0 : b > a ? 1 : -1, text: `A hundred moves each. Seeds: you ${a}, the Scribe ${b}.` }; }
      return null;
    },
    snapshot() { return [this.p.slice(), this.ply]; },
    restore(s) { this.p = s[0].slice(); this.ply = s[1]; },
    turns(pl) { return this.legal(pl).map(m => [m]); },
    terminal(pl, depth) {
      if (!this.innerCount(pl) || !this.legal(pl).length) return -1000 - depth;
      if (this.ply >= 200) return 0;
      return null;
    },
    evaluate(pl) { // seeds, then the inner row, then the best capture on offer to the side to move
      let threat = 0;
      for (let L = 0; L < 16; L++) {
        const pit = pl * 16 + L, n = this.p[pit]; if (n < 2) continue;
        for (const dir of [1, -1]) if (this.capturesFirst(pl, pit, dir)) { let at = pit; for (let k = 0; k < n; k++) at = this.next(at, dir); threat = Math.max(threat, this.p[this.opposite(at)]); }
      }
      return this.count(pl) - this.count(1 - pl) + 0.3 * (this.innerCount(pl) - this.innerCount(1 - pl)) + 0.6 * threat;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, pick(4, 4, 10)); }, // Bao is cheap to search: Sharp looks twelve plies ahead
  };

  /* ------------------------------------------------- The Landlord's Game (1904)
   * Lizzie Magie's patent board, U.S. 748,626: forty spaces read from the drawing,
   * starting at Mother Earth and running clockwise as the patent draws it. */
  const LL_SEQ = ['earth', 1, 'bread', 2, 'trespass', 'rr', 3, 4, 'lux', 5,
    'coal', 6, 7, 'light', 8, 'rr', 9, 'shelter', 10, 11,
    'park', 12, 'lux', 13, 14, 'rr', 15, 'water', 16, 17,
    'blueblood', 18, 'clothing', 19, 20, 'rr', 21, 'legacy', 22, 'lux'];
  const LL_NAME = { earth: 'Mother Earth', bread: 'Bread', coal: 'Coal', shelter: 'Shelter', clothing: 'Clothing', trespass: 'No Trespassing', blueblood: 'No Trespassing', rr: 'the railroad', lux: 'Luxury', light: 'the light franchise', water: 'the water franchise', park: 'the Public Park', legacy: 'Legacy' };
  const LL = LL_SEQ.map((s, i) => typeof s === 'number' ? { i, t: 'lot', n: s, price: 10 * s, rent: s, name: `lot ${s}` }
    : { i, t: { bread: 'need', coal: 'need', shelter: 'need', clothing: 'need', blueblood: 'trespass', light: 'franchise', water: 'franchise' }[s] || s, key: s, name: LL_NAME[s] });
  const LL_JAIL = 10, LL_PARK = 20, LL_LOT = n => LL.findIndex(sp => sp.n === n);
  const LANDLORD = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['White', 'Black', 'Red', 'Blue'],
    id: 'landlord', name: 'The Landlord\'s Game', dice: true, pipDice: true, autoMove: true, first: 0, N: 1,
    SPACES: LL, JAIL: LL_JAIL, PARK: LL_PARK, lotAt: LL_LOT,
    get followPrompt() {
      const p = this.pend; if (!p) return 'Buy another of your ticket lots, or start.';
      const sp = LL[p.at];
      return p.kind === 'lot' ? `Lot ${sp.n} is for sale at $${sp.price}, or to rent at $${sp.rent}.` : 'Luxury: buy a ticket for $50, or decline and lose the move.';
    },
    extraNote: '',
    variants: [{ id: '3', label: 'Three rounds' }, { id: '5', label: 'Five rounds' }],
    variant: '3', variantLabel: 'Rounds', ROUNDS: 3, // the patent plays five times round; three is the default here
    setVariant(id) { this.variant = id === '5' ? '5' : '3'; this.ROUNDS = +this.variant; },
    rules: [
      'Throw two dice and move your checker that many spaces clockwise. Each time you pass Mother Earth you draw $100 in wages, for five times round the board (three in the short game).',
      'A green lot can be bought for its price or rented for its rent, both paid to the Public Treasury. On a lot someone owns, pay the rent to the owner; on your own, pay nothing. At the start you draw lot tickets and may buy those lots before your first throw.',
      'Bread, Coal, Shelter and Clothing are absolute necessities: $5 tax. A railroad costs $5 fare. Luxury costs $50 for a ticket worth $60 at the end, or decline and lose the move. The first to land on a franchise takes its charter free, and charges $5 to anyone else who lands there. Legacy pays $100. The Public Park is free.',
      'No Trespassing sends you to jail, in the Coal corner. To leave, pay a $50 fine or throw a double. A double that would carry you past a railroad lets you ride to the next one instead (and pay its fare).',
      'Short of cash, you borrow $100 notes from the Bank against your lots (worth $10 more than the loan) and pay $5 interest on each note at every wage; notes are repaid before you pass Mother Earth when you can. With nothing to borrow against, you go to the poorhouse.',
      'When every player has been round five times (or three) the game ends. Your worth is your cash, your lots at their price and $60 a luxury ticket, less any notes. The richest player wins. Once round and free of debt, you may move either way.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'U.S. Patent 748,626, granted to Lizzie J. Magie on January 5, 1904: the board is read from the patent drawing and the rules from its text, for two to four players. The patent\'s rule for two checkers sharing a lot is left out.',
    init() {
      const n = this.n = this.playerCount(), each = v => this.seatList().map(() => (Array.isArray(v) ? v.slice() : v));
      this.colours = this.COLOURS.slice(0, n);
      this.pos = each(0); this.cash = each(500); this.notes = each(0); this.laps = each(0); this.lux = each(0); this.legacies = each(0);
      this.human = this.seatList().map(s => s === 0); // seats a person plays (the hall sets the rest for a game with friends)
      this.jailed = each(false); this.owner = new Array(23).fill(-1); this.fran = { 13: -1, 27: -1 };
      const t = Array.from({ length: 22 }, (_, k) => k + 1);
      for (let k = t.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [t[k], t[j]] = [t[j], t[k]]; }
      const per = n === 4 ? 5 : 6; // six lot tickets each, five at a table of four (there are 22 lots)
      this.tickets = each([]); for (let k = 0; k < per * n; k++) this.tickets[k % n].push(t[k]);
      this.tickets.forEach(a => a.sort((x, y) => x - y));
      this.ticketsOpen = each(true); this.pend = null; this.turnsTaken = 0;
    },
    // The best worth among the others, for the Scribe's sums.
    rivalWorth(pl) { return Math.max(...this.others(pl).map(o => this.worth(o))); },
    roll() { const a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0); return { value: a + b, faces: [a, b] }; },
    lotValue(pl) { let v = 0; for (let n = 1; n <= 22; n++) if (this.owner[n] === pl) v += 10 * n; return v; },
    worth(pl) { return this.cash[pl] + this.lotValue(pl) + 60 * this.lux[pl] - 100 * this.notes[pl]; },
    canBorrow(pl) { return this.lotValue(pl) >= (this.notes[pl] + 1) * 110; },
    // Pay amt to another player (to, a seat) or to the Treasury or railroad (to = null), borrowing if need be.
    pay(pl, amt, to, notes) {
      let borrowed = 0;
      while (this.cash[pl] < amt && this.canBorrow(pl)) { this.notes[pl]++; this.cash[pl] += 100; borrowed++; }
      if (borrowed) notes.push(`${this.who(pl)} ${this.v(pl, 'borrow')} $${100 * borrowed} from the Bank.`);
      if (this.cash[pl] >= amt) { this.cash[pl] -= amt; if (to !== null) this.cash[to] += amt; return true; }
      const paid = this.cash[pl]; this.cash[pl] = 0; if (to !== null) this.cash[to] += paid;
      this.pos[pl] = LL_PARK; this.jailed[pl] = false;
      notes.push(this.who(pl) === 'You' ? 'You cannot pay, and have nothing to borrow against: off to the poorhouse.' : `${this.who(pl)} cannot pay and goes to the poorhouse.`);
      return false;
    },
    // Choices before throwing: lot tickets at the start, or the way out of jail.
    preThrow(pl) {
      if (this.pend) return null;
      if (this.ticketsOpen[pl]) {
        const ms = this.tickets[pl].filter(n => this.owner[n] < 0 && this.cash[pl] >= 10 * n).map(n => ({ pl, kind: 'ticket', n, pre: true, label: `Buy lot ${n}: $${10 * n}` }));
        return ms.concat([{ pl, kind: 'endTickets', pre: true, label: ms.length ? 'Done buying' : 'Start' }]);
      }
      if (this.jailed[pl]) return [{ pl, kind: 'fine', pre: true, label: 'Pay the $50 fine' }, { pl, kind: 'tryDouble', pre: true, label: 'Throw for a double' }];
      return null;
    },
    passesRR(from, steps) { for (let k = 1; k < steps; k++) if (LL[(from + k) % 40].t === 'rr') return (from + k) % 40; return -1; },
    nextRR(at) { for (let k = 1; k <= 40; k++) if (LL[(at + k) % 40].t === 'rr') return (at + k) % 40; return at; },
    legal(pl, value, roll) {
      if (this.pend) return this.pendMoves();
      const from = this.pos[pl];
      if (this.jailed[pl]) return roll && roll.faces[0] === roll.faces[1] ? [{ pl, kind: 'move', from, steps: value, dir: 1, to: (from + value) % 40, free: true }] : [{ pl, kind: 'stay', from, to: from }];
      const ms = [{ pl, kind: 'move', from, steps: value, dir: 1, to: (from + value) % 40 }];
      const rr = this.passesRR(from, value);
      if (roll && roll.faces[0] === roll.faces[1] && rr >= 0) { const to = this.nextRR(rr); ms.push({ pl, kind: 'move', from, steps: (to - from + 40) % 40, dir: 1, to, ride: rr }); }
      if (this.laps[pl] >= this.ROUNDS && !this.notes[pl]) ms.push({ pl, kind: 'move', from, steps: value, dir: -1, to: (from - value + 40) % 40 });
      return ms;
    },
    steps(m) { // the spaces the checker passes through, for the animation
      if (m.kind !== 'move') return [];
      if (m.ride !== undefined) { const a = []; for (let k = 1; k <= (m.ride - m.from + 40) % 40; k++) a.push((m.from + k) % 40); a.push(m.to); return a; }
      return Array.from({ length: m.steps }, (_, k) => (m.from + m.dir * (k + 1) + 40) % 40);
    },
    pendMoves() {
      const { pl, kind, at } = this.pend, sp = LL[at];
      if (kind === 'lot') return [{ pl, kind: 'buyLot', at, label: `Buy lot ${sp.n} for $${sp.price}` }, { pl, kind: 'rentLot', at, label: `Rent it for $${sp.rent}` }];
      return [{ pl, kind: 'buyLux', at, label: 'Buy a luxury ticket: $50' }, { pl, kind: 'declineLux', at, back: this.pend.back, label: 'Decline, and lose the move' }];
    },
    apply(m) {
      const pl = m.pl, notes = [], me = this.who(pl), Y = me === 'You', vb = (a, b) => (Y ? a : b);
      const out = () => ({ note: notes.join(' '), moved: [], caps: 0 });
      switch (m.kind) {
        case 'ticket': {
          this.cash[pl] -= 10 * m.n; this.owner[m.n] = pl;
          notes.push(`${me} ${vb('buy', 'buys')} lot ${m.n}.`);
          const r = out(); if (this.human[pl]) r.followUp = this.preThrow(pl); return r;
        }
        case 'endTickets': this.ticketsOpen[pl] = false; return Object.assign(out(), { thenThrow: true });
        case 'fine': this.pay(pl, 50, null, notes); this.jailed[pl] = false; notes.unshift(`${me} ${vb('pay', 'pays')} the $50 fine.`); return Object.assign(out(), { thenThrow: true });
        case 'tryDouble': return Object.assign(out(), { thenThrow: true });
        case 'stay': notes.push(`No double: ${this.whom(pl)} ${vb('stay', 'stays')} in jail.`); return out();
        case 'buyLot': { const sp = LL[m.at]; this.pend = null; this.cash[pl] -= sp.price; this.owner[sp.n] = pl; notes.push(`${me} ${vb('buy', 'buys')} lot ${sp.n} for $${sp.price}.`); return out(); }
        case 'rentLot': { const sp = LL[m.at]; this.pend = null; this.pay(pl, sp.rent, null, notes); notes.unshift(`${me} ${vb('rent', 'rents')} lot ${sp.n} for $${sp.rent}.`); return out(); }
        case 'buyLux': this.pend = null; this.cash[pl] -= 50; this.lux[pl]++; notes.push(`${me} ${vb('buy', 'buys')} a luxury ticket.`); return out();
        case 'declineLux': this.pend = null; this.pos[pl] = m.back; notes.push(`${me} ${vb('decline', 'declines')} the luxury and ${vb('go', 'goes')} back.`); return Object.assign(out(), { back: true });
      }
      // A move round the board.
      this.turnsTaken++;
      if (m.free) { this.jailed[pl] = false; notes.push(`A double: ${this.whom(pl)} ${vb('are', 'is')} out of jail.`); }
      this.pos[pl] = m.to;
      if (m.ride !== undefined) notes.push(`${me} ${vb('ride', 'rides')} the railroad.`);
      if (m.dir === 1 && m.from + m.steps >= 40) this.wages(pl, notes);
      if (this.pos[pl] === m.to) this.land(pl, m.to, m.from, notes);
      const r = out();
      if (this.pend) r.followUp = this.pendMoves();
      return r;
    },
    wages(pl, notes) {
      // Repay notes before passing, to save the interest.
      while (this.notes[pl] && this.cash[pl] >= 150) { this.notes[pl]--; this.cash[pl] -= 100; notes.push(`${this.who(pl)} ${this.v(pl, 'repay')} a $100 note.`); }
      this.laps[pl]++;
      if (this.laps[pl] <= this.ROUNDS) {
        this.cash[pl] += 100;
        notes.push(`${this.who(pl)} ${this.v(pl, 'pass', 'passes')} Mother Earth and ${this.v(pl, 'draw')} $100 wages (round ${this.laps[pl]} of ${this.ROUNDS}).`);
        if (this.notes[pl]) this.pay(pl, 5 * this.notes[pl], null, notes);
      }
    },
    land(pl, at, from, notes) {
      const sp = LL[at], me = this.who(pl), Y = me === 'You', vb = (a, b) => (Y ? a : b);
      switch (sp.t) {
        case 'lot': {
          const o = this.owner[sp.n];
          if (o === pl) { notes.push(`Lot ${sp.n} is ${Y ? 'yours' : `${this.whose(pl, true)} own`}.`); return; }
          if (o >= 0) { this.pay(pl, sp.rent, o, notes); notes.unshift(`${me} ${vb('pay', 'pays')} $${sp.rent} rent on lot ${sp.n}${this.names ? ` to ${this.whom(o)}` : ''}.`); return; }
          if (this.cash[pl] >= sp.price) { this.pend = { pl, kind: 'lot', at }; return; }
          this.pay(pl, sp.rent, null, notes); notes.unshift(`${me} ${vb('rent', 'rents')} lot ${sp.n} for $${sp.rent}.`); return;
        }
        case 'need': this.pay(pl, 5, null, notes); notes.unshift(`${sp.name}: $5 tax.`); return;
        case 'rr': this.pay(pl, 5, null, notes); notes.unshift('Railroad fare: $5.'); return;
        case 'lux':
          if (this.cash[pl] >= 50) { this.pend = { pl, kind: 'lux', at, back: from }; return; }
          this.pos[pl] = from; notes.push(`${me} cannot afford the luxury and ${vb('lose', 'loses')} the move.`); return;
        case 'franchise': {
          const h = this.fran[at];
          if (h < 0) { this.fran[at] = pl; notes.push(`${me} ${vb('take', 'takes')} the charter for ${sp.name}.`); }
          else if (h !== pl) { this.pay(pl, 5, h, notes); notes.unshift(`${me} ${vb('pay', 'pays')} $5 for ${sp.name}.`); }
          return;
        }
        case 'trespass': this.pos[pl] = LL_JAIL; this.jailed[pl] = true; notes.push(`No Trespassing! ${me} ${vb('go', 'goes')} to jail.`); return;
        case 'legacy': this.cash[pl] += 100; this.legacies[pl]++; notes.push(`A legacy: ${this.whom(pl)} ${vb('receive', 'receives')} $100.`); return;
        case 'park': notes.push('The Public Park is free.'); return;
        default: return;
      }
    },
    done() { return this.laps.every(l => l >= this.ROUNDS); },
    final() {
      const times = `${this.ROUNDS === 5 ? 'Five' : 'Three'} times round.`;
      if (this.n > 2) {
        const w = this.seatList().map(s => this.worth(s)), top = Math.max(...w), best = this.seatList().filter(s => w[s] === top);
        return { winner: best.length === 1 ? best[0] : -1, text: `${times} ${this.seatList().map(s => `${this.names ? this.names[s].replace(/^The /, '') : s}: $${w[s]}`).join('; ')}.` };
      }
      const a = this.worth(0), b = this.worth(1);
      return { winner: a > b ? 0 : b > a ? 1 : -1, text: `${times} You are worth $${a}, the Scribe $${b}.` };
    },
    home(pl) { return this.laps[pl]; },
    extra() { return false; },
    snapshot() { return JSON.stringify([this.pos, this.cash, this.notes, this.laps, this.lux, this.legacies, this.jailed, this.owner, this.fran, this.tickets, this.ticketsOpen, this.pend, this.turnsTaken]); },
    restore(s) { [this.pos, this.cash, this.notes, this.laps, this.lux, this.legacies, this.jailed, this.owner, this.fran, this.tickets, this.ticketsOpen, this.pend, this.turnsTaken] = JSON.parse(s); },
    // The Scribe's judgement: how much cash to keep in hand for rents and taxes still to come.
    reserve() { return LEVEL.name === 'sharp' ? 0 : 40; }, // land pays: Sharp buys whatever it can afford
    decide(m) { // for a pending choice or a pre-throw choice, which to take
      const pl = m[0].pl, G = LEVEL.name === 'gentle';
      const by = k => m.find(x => x.kind === k);
      if (by('buyLot')) { const sp = LL[by('buyLot').at]; return (G ? Math.random() < 0.5 : this.cash[pl] - sp.price >= this.reserve(pl)) ? by('buyLot') : by('rentLot'); }
      if (by('buyLux')) return (G ? Math.random() < 0.4 : this.cash[pl] - 50 >= this.reserve(pl) + (LEVEL.name === 'sharp' ? 0 : 40)) ? by('buyLux') : by('declineLux');
      if (by('fine')) {
        if (G) return Math.random() < 0.5 ? by('fine') : by('tryDouble');
        const unowned = this.owner.slice(1).filter(o => o < 0).length;
        if (LEVEL.name === 'sharp') { // jail is a safe harbour once the other side owns the streets
          const theirs = Math.max(...this.others(pl).map(x => this.owner.filter(o => o === x).length));
          return unowned >= 4 && this.cash[pl] >= 120 && theirs < 8 ? by('fine') : by('tryDouble');
        }
        return this.cash[pl] >= 150 ? by('fine') : by('tryDouble');
      }
      return m[0];
    },
    aiPre(pl) { // tickets or the way out of jail
      const plan = [];
      if (this.ticketsOpen[pl]) {
        const want = this.tickets[pl];
        let cash = this.cash[pl];
        for (const n of want) if (this.owner[n] < 0 && (LEVEL.name === 'gentle' ? Math.random() < 0.5 : cash - 10 * n >= (LEVEL.name === 'sharp' ? 0 : 200))) { plan.push({ pl, kind: 'ticket', n, pre: true }); cash -= 10 * n; }
        plan.push({ pl, kind: 'endTickets', pre: true });
        return plan;
      }
      const pre = this.preThrow(pl);
      return pre ? [this.decide(pre)] : [];
    },
    // Value of landing on a space, for choosing between a ride, a plain move or going backward.
    landValue(pl, m) {
      const snap = this.snapshot(), w0 = this.worth(pl) - this.rivalWorth(pl);
      const r = this.apply(m);
      if (r.followUp) this.apply(this.decide(r.followUp));
      const v = this.worth(pl) - this.rivalWorth(pl) - w0 + (this.pos[pl] === LL_PARK && m.to !== LL_PARK ? -30 : 0) + (this.jailed[pl] ? -15 : 0);
      this.restore(snap); return v;
    },
    aiPlan(pl, moves) {
      let m = moves[0];
      if (moves.length > 1) m = LEVEL.name === 'gentle' ? moves[(Math.random() * moves.length) | 0] : moves.reduce((a, b) => (this.landValue(pl, b) > this.landValue(pl, a) ? b : a));
      const snap = this.snapshot(), plan = [m], r = this.apply(m);
      if (r.followUp) plan.push(this.decide(r.followUp));
      this.restore(snap);
      return plan;
    },
  };

  /* --------------------------------------------------------- Chinese checkers
   * Stern-Halma's star of 121 holes, in cube coordinates (x + y + z = 0): the
   * union of two big triangles. The visitor starts in the point nearest them
   * (z > 4) and races for the far point (z < -4); the Scribe the other way. */
  const CC_CELLS = [], CC_AT = new Map();
  for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) {
    const z = -x - y; if (z < -8 || z > 8) continue;
    if ((x <= 4 && y <= 4 && z <= 4) || (x >= -4 && y >= -4 && z >= -4)) { CC_AT.set(x + ',' + y, CC_CELLS.length); CC_CELLS.push([x, y, z]); }
  }
  const CC_DIRS = [[1, -1, 0], [-1, 1, 0], [1, 0, -1], [-1, 0, 1], [0, 1, -1], [0, -1, 1]];
  const ccAt = (x, y) => { const k = CC_AT.get(x + ',' + y); return k === undefined ? -1 : k; };
  const CC_NB = CC_CELLS.map(([x, y]) => CC_DIRS.map(([dx, dy]) => ccAt(x + dx, y + dy)));
  const CC_JUMP = CC_CELLS.map(([x, y]) => CC_DIRS.map(([dx, dy]) => ccAt(x + 2 * dx, y + 2 * dy)));
  /* The six points of the star, as the hall's board tints them: 0 nearest the visitor (z > 4), 1 the far one
   * (z < -4), 2 far right (x > 4), 3 near left (x < -4), 4 far left (y > 4), 5 near right (y < -4). Each is
   * [axis, sign]: its holes have sign * cell[axis] > 4. Opposite points are 0-1, 2-3 and 4-5. Seats sit round
   * the star clockwise from the visitor: two face each other, three take every other point, four two facing pairs,
   * six every point; each races for the point opposite its own. */
  const CC_TIP = [[2, 1], [2, -1], [0, 1], [0, -1], [1, 1], [1, -1]];
  const CC_OPP = [1, 0, 3, 2, 5, 4];
  const CC_SEATS = { 2: [0, 1], 3: [0, 4, 2], 4: [0, 3, 1, 2], 6: [0, 3, 4, 1, 2, 5] };
  const CC_POINT = CC_TIP.map(([a, s]) => CC_CELLS.map((c, i) => (s * c[a] > 4 ? i : -1)).filter(i => i >= 0));
  const ccGoal = camp => { const a = new Uint8Array(CC_CELLS.length); camp.forEach(i => { a[i] = 1; }); return a; };
  const CC_CAMP = [CC_POINT[0], CC_POINT[1]]; // the game for two, as the tests and the printed board know it
  const CC_GOAL = [ccGoal(CC_POINT[1]), ccGoal(CC_POINT[0])];
  // Rows still to travel to the point a seat races for, plus a little for straying into a side point of the star.
  const ccDistTo = (tip, i) => {
    const c = CC_CELLS[i], [a, s] = CC_TIP[tip];
    return 8 - s * c[a] + 0.5 * Math.max(0, Math.max(...[0, 1, 2].filter(k => k !== a).map(k => Math.abs(c[k]))) - 4);
  };
  const CC_LIMIT = 300;
  const CHINESE = {
    ...PLAYERS, maxPlayers: 6, playerCounts: [2, 3, 4, 6], TIP_NAMES: ['Red', 'Blue', 'Green', 'Gold', 'Purple', 'White'], POINT: CC_POINT, TIP: CC_TIP,
    id: 'chinese', name: 'Chinese checkers', dice: false, first: 0, CELLS: CC_CELLS, CAMP: CC_CAMP, GOAL: CC_GOAL, N: CC_CELLS.length,
    rules: [
      'You play red, from the point of the star nearest you, and move first. Move all ten of your marbles into the far point before the Scribe fills yours.',
      'A marble steps to an empty hole next to it, in any of six directions.',
      'Or it hops: over one marble next to it, of either colour, into the empty hole just beyond. Nothing is captured, and it may keep hopping in the same turn, as far as the chain goes. A move is a step or a chain of hops, never both.',
      'You win when all your marbles are in the far point. If the far point is full and at least one marble in it is yours, you win too, so no one can block by staying home.',
      'House rule: after a hundred and fifty moves each, whoever has more marbles home wins, then whoever is closer overall.',
      'Two, three, four or six can play (choose in Options, and whether the Scribe or a friend takes each seat). Three take every other point, four two pairs of facing points, six every point; each player races for the point opposite their own.'
    ],
    source: 'Stern-Halma, the star Halma Ravensburger published in 1892, for two to six players with ten marbles each. The rule against blocking a point by staying home is a common modern addition.',
    init() {
      this.n = this.playerCount(); this.tip = CC_SEATS[this.n]; this.colours = this.tip.map(t => this.TIP_NAMES[t]);
      // Own properties for this game: each seat's point, and the point it races for.
      this.CAMP = this.tip.map(t => CC_POINT[t]); this.GOAL = this.tip.map(t => ccGoal(CC_POINT[CC_OPP[t]]));
      const b = new Uint8Array(CC_CELLS.length); this.CAMP.forEach((camp, s) => camp.forEach(i => { b[i] = s + 1; })); this.b = b; this.ply = 0;
    },
    goalCamp(pl) { return CC_POINT[CC_OPP[this.tip ? this.tip[pl] : pl]]; },
    dist(pl, i) { return ccDistTo(CC_OPP[this.tip ? this.tip[pl] : pl], i); },
    home(pl) { let n = 0; for (const i of this.goalCamp(pl)) if (this.b[i] === pl + 1) n++; return n; },
    men(pl) { const out = []; for (let i = 0; i < this.b.length; i++) if (this.b[i] === pl + 1) out.push(i); return out; },
    reach(i) {
      const b = this.b, pl = b[i] - 1, out = [];
      for (const j of CC_NB[i]) if (j >= 0 && !b[j]) out.push({ pl, from: i, to: j, path: [j] });
      b[i] = 0;
      const seen = new Set([i]), queue = [[i, []]];
      while (queue.length) {
        const [at, path] = queue.shift();
        for (let d = 0; d < 6; d++) {
          const mid = CC_NB[at][d], land = CC_JUMP[at][d];
          if (mid < 0 || land < 0 || !b[mid] || b[land] || seen.has(land)) continue;
          seen.add(land);
          const np = path.concat([land]);
          out.push({ pl, from: i, to: land, path: np, hop: true });
          queue.push([land, np]);
        }
      }
      b[i] = pl + 1;
      return out;
    },
    legal(pl) { if (this.winner() !== null) return []; const out = []; for (const i of this.men(pl)) out.push(...this.reach(i)); return out; },
    apply(m) {
      if (m.pass) { this.ply++; return { note: '' }; }
      const GOAL = this.GOAL[m.pl], was = GOAL[m.from], who = this.who(m.pl);
      this.b[m.from] = 0; this.b[m.to] = m.pl + 1; this.ply++;
      const parts = [];
      if (m.hop && m.path.length > 1) parts.push(`${who} ${this.v(m.pl, 'hop')} ${m.path.length} times.`);
      if (!was && GOAL[m.to]) { const n = this.home(m.pl); parts.push(`${n} of ${this.whose(m.pl, true)} marbles ${n === 1 ? 'is' : 'are'} home.`); }
      return { note: parts.join(' ') };
    },
    winner() {
      for (const pl of this.seatList()) { const n = this.home(pl); if (n === 10) return pl; if (n && this.goalCamp(pl).every(i => this.b[i])) return pl; }
      return null;
    },
    total(pl) { let d = 0; for (const i of this.men(pl)) d += this.dist(pl, i); return d; },
    skipTurn(pl) {
      if (this.winner() !== null || this.legal(pl).length || !this.others(pl).some(o => this.legal(o).length)) return '';
      if (this.names) return `${this.whose(pl)} marbles are boxed in, so ${this.whom(pl)} ${this.v(pl, 'pass', 'passes')}.`;
      return pl === 0 ? 'Your marbles are boxed in, so you pass.' : 'The Scribe\'s marbles are boxed in, and it passes.';
    },
    result() {
      const w = this.winner();
      if (this.n > 2) { // three, four or six round the star: the first home, or after a hundred and fifty moves each the most home, then the nearest
        if (w !== null) return { winner: w, text: `${this.who(w) === 'You' ? 'All your marbles are' : `${this.whose(w)} marbles are`} home in the point across the star.` };
        if (this.ply >= CC_LIMIT / 2 * this.n || this.seatList().every(s => !this.legal(s).length)) {
          const key = s => this.home(s) * 1000 - this.total(s), top = Math.max(...this.seatList().map(key)), best = this.seatList().filter(s => key(s) === top);
          return { winner: best.length === 1 ? best[0] : -1, text: `A hundred and fifty moves each. Marbles home: ${this.seatList().map(s => `${this.names ? this.names[s].replace(/^The /, 'the ') : s} ${this.home(s)}`).join(', ')}.` };
        }
        return null;
      }
      if (w !== null) return { winner: w, text: w === 0 ? (this.home(0) === 10 ? 'All your marbles reached the far point.' : 'The far point is full, and your marbles are in it.') : (this.home(1) === 10 ? 'All the Scribe\'s marbles reached your point.' : 'Your point is full, and the Scribe\'s marbles are in it.') };
      if (this.ply >= CC_LIMIT || (!this.legal(0).length && !this.legal(1).length)) {
        const a = this.home(0), b = this.home(1), da = this.total(0), db = this.total(1);
        const winner = a !== b ? (a > b ? 0 : 1) : Math.abs(da - db) > 1e-9 ? (da < db ? 0 : 1) : -1;
        return { winner, text: a !== b ? `A hundred and fifty moves each. Marbles home: you ${a}, the Scribe ${b}.` : winner < 0 ? 'A hundred and fifty moves each, dead level. The game is drawn.' : `A hundred and fifty moves each, ${a} home apiece; ${winner === 0 ? 'yours are' : 'the Scribe\'s are'} closer.` };
      }
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; },
    turns(pl) {
      const ms = this.legal(pl);
      if (!ms.length) return [[{ pl, pass: true }]];
      const G = this.GOAL[pl], gain = m => this.dist(pl, m.from) - this.dist(pl, m.to) + (G[m.to] && !G[m.from] ? 1.5 : 0) - (G[m.from] && !G[m.to] ? 3 : 0);
      ms.sort((x, y) => gain(y) - gain(x));
      return ms.slice(0, 30).map(m => [m]);
    },
    terminal(pl, depth) {
      const w = this.winner();
      if (w !== null) return w === pl ? 1000 + depth : -1000 - depth;
      if (this.ply >= CC_LIMIT) return (this.home(pl) - this.home(1 - pl)) * 50 + (this.total(1 - pl) - this.total(pl));
      return null;
    },
    score(pl) { const G = this.GOAL[pl]; let s = 0; for (let i = 0; i < this.b.length; i++) if (this.b[i] === pl + 1) { const d = this.dist(pl, i); s -= d + 0.06 * d * d; if (G[i]) s += 2; } return s; },
    evaluate(pl) { return this.score(pl) - this.score(1 - pl); },
    // Round a star of three or more, each Scribe takes the move that carries its own marbles furthest (the search
    // for two weighs one side against the other, which is not this game).
    aiPlan(pl, depth) {
      if ((this.n || 2) <= 2) return bestPlan(this, pl, depth, 3);
      const moves = this.turns(pl).map(t => t[0]);
      if (moves[0].pass) return [moves[0]];
      const s = this.snapshot(), slack = { gentle: 6, fair: 1.5, sharp: 0 }[LEVEL.name] ?? 1.5;
      const val = moves.map(m => { this.apply(m); const v = this.score(pl) + Math.random() * slack; this.restore(s); return v; });
      let k = 0; val.forEach((v, j) => { if (v > val[k]) k = j; });
      return [moves[k]];
    },
  };

  /* --------------------------------------------------------------------- Hex
   * An n x n rhombus of hexagons, index r*n + c, row 0 nearest the visitor.
   * Red (the visitor) joins the near and far rows; blue (the Scribe) joins
   * the left and right columns. b holds 0 empty, 1 red, 2 blue. */
  const HEX = {
    id: 'hex', name: 'Hex', dice: false, first: 0, n: 9,
    variants: [{ id: '7', label: '7 × 7' }, { id: '9', label: '9 × 9' }, { id: '11', label: '11 × 11' }],
    variant: '9', variantLabel: 'Board',
    setVariant(id) { this.variant = ['7', '9', '11'].includes(id) ? id : '9'; this.n = +this.variant; },
    // The swap rule is off unless the visitor turns it on, so the first move stays the visitor's.
    toggles: [{ id: 'swap', label: 'Swap rule', default: false }], swapRule: false,
    setToggle(id, on) { if (id === 'swap') this.swapRule = !!on; },
    get rules() {
      return [
        'You play red and always move first. Join the red edges, nearest and farthest from you, with an unbroken chain of red hexagons. The Scribe plays blue and joins the left and right edges.',
        'On your turn, place one stone on any empty hexagon. Stones never move and are never taken.',
        'Someone always wins: a full board always holds exactly one winning chain, so Hex cannot be drawn.',
        this.swapRule
          ? 'The swap rule is on: going first is a big advantage, so after your first stone the Scribe may take it for itself instead of playing. The stone is then reflected across the board into blue, and you move again.'
          : 'The swap rule is off, so the first move, and its advantage, stays yours. Turn the swap rule on above for an even game: the Scribe may then take your opening stone for itself.'
      ];
    },
    source: 'Hex as Piet Hein published it in 1942 and John Nash rediscovered it, with the swap rule from the modern game.',
    init() { const N = this.n * this.n; this.b = new Uint8Array(N); this.ply = 0; this.swapped = false; this.last = -1; this.win = -1; },
    nb(i) { const n = this.n, r = (i / n) | 0, c = i % n, out = []; for (const [dr, dc] of [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc); } return out; },
    joined(b, col) { // does col (1 red, 2 blue) join its edges?
      const n = this.n, seen = new Uint8Array(n * n), stack = [];
      for (let k = 0; k < n; k++) { const i = col === 1 ? k : k * n; if (b[i] === col) { seen[i] = 1; stack.push(i); } }
      while (stack.length) {
        const i = stack.pop(), r = (i / n) | 0, c = i % n;
        if (col === 1 ? r === n - 1 : c === n - 1) return true;
        for (const j of this.nb(i)) if (!seen[j] && b[j] === col) { seen[j] = 1; stack.push(j); }
      }
      return false;
    },
    legal(pl) {
      if (this.win >= 0) return [];
      const out = [];
      for (let i = 0; i < this.b.length; i++) if (!this.b[i]) out.push({ pl, at: i });
      if (pl === 1 && this.ply === 1 && !this.swapped && this.swapRule) out.push({ pl, swap: true, label: 'Swap' });
      return out;
    },
    apply(m) {
      const n = this.n;
      if (m.swap) {
        const i = this.b.findIndex(v => v === 1), r = (i / n) | 0, c = i % n, j = c * n + r;
        this.b[i] = 0; this.b[j] = 2; this.swapped = true; this.ply++; this.last = j;
        return { note: m.pl === 1 ? 'The Scribe swaps: it takes your opening stone, reflected into blue. Your move again.' : '', swap: { from: i, to: j } };
      }
      this.b[m.at] = m.pl + 1; this.ply++; this.last = m.at;
      if (this.joined(this.b, m.pl + 1)) this.win = m.pl;
      return { note: '' };
    },
    result() { return this.win < 0 ? null : { winner: this.win, text: this.win === 0 ? 'Your red chain joins your two edges.' : 'The Scribe\'s blue chain joins its two edges.' }; },
    snapshot() { return [this.b.slice(), this.ply, this.swapped, this.last, this.win]; },
    restore(s) { this.b = s[0].slice(); [, this.ply, this.swapped, this.last, this.win] = s; },
    // The Scribe takes the opening stone when it sits in the middle of the board.
    wantSwap() {
      if (LEVEL.name === 'gentle') return false;
      const n = this.n, i = this.b.findIndex(v => v === 1), r = (i / n) | 0, c = i % n, m = LEVEL.name === 'sharp' ? 1 : 2;
      return r >= m && r <= n - 1 - m && c >= m && c <= n - 1 - m;
    },
    aiPlan(pl, budget) {
      if (pl === 1 && this.ply === 1 && !this.swapped && this.swapRule && this.wantSwap()) return [{ pl, swap: true }];
      const at = hexSearch(this, pl, budget || BUDGET_MS[LEVEL.name]);
      return [{ pl, at }];
    },
  };
  // Monte Carlo search with RAVE: random fills of the board, where every stone a side ends up
  // with counts a little toward playing there now (in Hex, the order of moves barely matters).
  function hexSearch(G, pl, budget) {
    const n = G.n, N = n * n, t0 = Date.now(), K = 600;
    const empties0 = []; for (let i = 0; i < N; i++) if (!G.b[i]) empties0.push(i);
    const node = (toMove) => ({ toMove, n: 0, kids: new Map(), rN: new Float32Array(N), rW: new Float32Array(N) });
    const root = node(pl), b = new Uint8Array(N), buf = new Int32Array(N);
    let iters = 0;
    while (true) {
      if ((iters & 63) === 0 && Date.now() - t0 > budget) break;
      iters++;
      b.set(G.b);
      let nd = root; const path = [root];
      // Selection and expansion.
      for (;;) {
        let best = -1, bv = -1;
        const beta0 = Math.sqrt(K / (3 * nd.n + K));
        for (let i = 0; i < N; i++) {
          if (b[i]) continue;
          const ch = nd.kids.get(i), rn = nd.rN[i], amaf = rn ? nd.rW[i] / rn : 0.5;
          let v;
          if (ch && ch.n) { const beta = Math.sqrt(K / (3 * ch.n + K)); v = (1 - beta) * (ch.w / ch.n) + beta * amaf; } else v = amaf + 0.02 * beta0;
          v += Math.random() * 1e-6;
          if (v > bv) { bv = v; best = i; }
        }
        if (best < 0) break;
        b[best] = nd.toMove + 1;
        let ch = nd.kids.get(best);
        if (!ch) { ch = node(1 - nd.toMove); ch.move = best; ch.mover = nd.toMove; ch.w = 0; nd.kids.set(best, ch); path.push(ch); break; }
        path.push(ch); nd = ch;
        if (nd.n < 1) break;
      }
      // Playout: fill the rest at random.
      let m = 0; for (let i = 0; i < N; i++) if (!b[i]) buf[m++] = i;
      let side = path[path.length - 1].toMove;
      for (let k = m - 1; k >= 0; k--) { const j = (Math.random() * (k + 1)) | 0, t = buf[k]; buf[k] = buf[j]; buf[j] = t; b[buf[k]] = side + 1; side = 1 - side; }
      const redWins = G.joined(b, 1), winner = redWins ? 0 : 1;
      // Back up, with all-moves-as-first statistics for each node's side to move.
      for (const nd2 of path) {
        nd2.n++;
        if (nd2.mover !== undefined && nd2.mover === winner) nd2.w++;
        const col = nd2.toMove + 1, won = nd2.toMove === winner ? 1 : 0;
        for (const i of empties0) if (b[i] === col) { nd2.rN[i]++; nd2.rW[i] += won; }
      }
    }
    let best = -1, bn = -1;
    for (const [i, ch] of root.kids) {
      let v = ch.n + (LEVEL.name === 'gentle' ? Math.random() * ch.n * 0.8 : 0);
      if (v > bn) { bn = v; best = i; }
    }
    if (best < 0) best = empties0[(Math.random() * empties0.length) | 0];
    return best;
  }

  /* ------------------------------------------------------------------ Gomoku
   * Five in a row on a 15 x 15 board, index r*15 + c, row 0 nearest the visitor.
   * Freestyle: five or more in a line wins. b holds 0 empty, 1 black, 2 white. */
  const GM_N = 15, GM_DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const GOMOKU = {
    id: 'gomoku', name: 'Gomoku', dice: false, first: 0, n: GM_N,
    rules: [
      'You play black and move first. Place one stone on any empty point, where the lines cross.',
      'Make an unbroken line of five or more of your stones, across, up and down, or diagonally, and you win.',
      'Stones never move and are never taken. If the board fills with no line of five, the game is drawn.'
    ],
    source: 'Freestyle gomoku on a 15 × 15 board: five or more in a row wins, with none of the restrictions renju later placed on black.',
    init() { this.b = new Uint8Array(GM_N * GM_N); this.ply = 0; this.win = -1; this.line = null; this.last = -1; },
    run(b, i, col, dr, dc) { let k = 0, r = ((i / GM_N) | 0) + dr, c = (i % GM_N) + dc; while (r >= 0 && r < GM_N && c >= 0 && c < GM_N && b[r * GM_N + c] === col) { k++; r += dr; c += dc; } return k; },
    legal(pl) { if (this.win >= 0 || this.ply >= GM_N * GM_N) return []; const out = []; for (let i = 0; i < this.b.length; i++) if (!this.b[i]) out.push({ pl, at: i }); return out; },
    apply(m) {
      const col = m.pl + 1; this.b[m.at] = col; this.ply++; this.last = m.at;
      for (const [dr, dc] of GM_DIRS) {
        const f = this.run(this.b, m.at, col, dr, dc), bk = this.run(this.b, m.at, col, -dr, -dc);
        if (f + bk + 1 >= 5) {
          this.win = m.pl; const r = (m.at / GM_N) | 0, c = m.at % GM_N;
          this.line = Array.from({ length: f + bk + 1 }, (_, k) => (r + (k - bk) * dr) * GM_N + (c + (k - bk) * dc));
        }
      }
      return { note: '' };
    },
    result() {
      if (this.win >= 0) return { winner: this.win, text: this.win === 0 ? 'Five black stones in a row.' : 'Five white stones in a row.' };
      if (this.ply >= GM_N * GM_N) return { winner: -1, text: 'The board is full with no five in a row.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.win, this.line, this.last]; },
    restore(s) { this.b = s[0].slice(); [, this.ply, this.win, this.line, this.last] = s; },
    // How good point i is for col: each line through it scored by length and open ends.
    pointScore(i, col) {
      const b = this.b; let s = 0, threats = 0;
      for (const [dr, dc] of GM_DIRS) {
        const f = this.run(b, i, col, dr, dc), bk = this.run(b, i, col, -dr, -dc), len = f + bk + 1;
        if (len >= 5) return 1e7;
        const end = (k, sg) => { const r = ((i / GM_N) | 0) + sg * (k + 1) * dr, c = (i % GM_N) + sg * (k + 1) * dc; return r >= 0 && r < GM_N && c >= 0 && c < GM_N && !b[r * GM_N + c]; };
        // A gap then more of the same colour counts as a broken line.
        const gapF = end(f, 1) ? this.run(b, (((i / GM_N) | 0) + (f + 1) * dr) * GM_N + (i % GM_N) + (f + 1) * dc, col, dr, dc) : 0;
        const gapB = end(bk, -1) ? this.run(b, (((i / GM_N) | 0) - (bk + 1) * dr) * GM_N + (i % GM_N) - (bk + 1) * dc, col, -dr, -dc) : 0;
        const open = (end(f, 1) ? 1 : 0) + (end(bk, -1) ? 1 : 0);
        const broken = Math.max(gapF, gapB);
        const L = len + broken;
        if (len === 4) { s += open === 2 ? 1e6 : open === 1 ? 5e4 : 0; if (open) threats++; } // a four, open or not
        else if (broken && len + broken >= 4) { s += 4e4; threats++; } // a split four: filling the gap makes five
        else if (L === 3) { s += open === 2 ? 1e3 : open === 1 ? 100 : 0; if (open === 2) threats++; } // a three
        else if (L === 2) s += open === 2 ? 60 : open === 1 ? 10 : 0;
        else s += open;
      }
      // Two threats at once (four and three, or two open threes) can rarely both be stopped.
      if (threats >= 2) s += 3e5;
      return s;
    },
    candidates() {
      const out = [], b = this.b;
      if (!this.ply) return [((GM_N / 2) | 0) * GM_N + ((GM_N / 2) | 0)];
      for (let i = 0; i < b.length; i++) {
        if (b[i]) continue;
        const r = (i / GM_N) | 0, c = i % GM_N; let near = false;
        for (let dr = -2; dr <= 2 && !near; dr++) for (let dc = -2; dc <= 2; dc++) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < GM_N && cc >= 0 && cc < GM_N && b[rr * GM_N + cc]) { near = true; break; } }
        if (near) out.push(i);
      }
      return out;
    },
    rank(pl) { // candidate points, best first, with attack and defence weighed together
      const me = pl + 1, you = 2 - pl, dw = LEVEL.name === 'sharp' ? 0.7 : 0.85; // Sharp leans to attack
      return this.candidates().map(i => ({ i, a: this.pointScore(i, me), d: this.pointScore(i, you) })).map(x => Object.assign(x, { v: x.a + dw * x.d })).sort((x, y) => y.v - x.v);
    },
    windows(side) { // every run of five points holding only one colour, weighted by how full it is
      const W = [0, 1, 12, 150, 2500, 1e6], b = this.b; let me = 0, you = 0;
      for (const [dr, dc] of GM_DIRS) for (let r = 0; r < GM_N; r++) for (let c = 0; c < GM_N; c++) {
        const r4 = r + 4 * dr, c4 = c + 4 * dc; if (r4 < 0 || r4 >= GM_N || c4 < 0 || c4 >= GM_N) continue;
        let k1 = 0, k2 = 0;
        for (let k = 0; k < 5; k++) { const v = b[(r + k * dr) * GM_N + c + k * dc]; if (v === 1) k1++; else if (v === 2) k2++; }
        if (k1 && !k2) (side === 0 ? (me += W[k1]) : (you += W[k1])); else if (k2 && !k1) (side === 1 ? (me += W[k2]) : (you += W[k2]));
      }
      return me - 1.3 * you;
    },
    winPoints(col) { return this.candidates().filter(j => this.pointScore(j, col) >= 1e7); },
    // Victory by continuous fours: a chain of fours, each forcing a single block, ending in two ways to make five.
    vcf(pl, depth, top = true) {
      if (top) this.vcfNodes = 0;
      if (depth <= 0 || ++this.vcfNodes > 2500) return -1;
      const me = pl + 1, you = 2 - pl;
      for (const i of this.candidates()) {
        const sc = this.pointScore(i, me);
        if (sc >= 1e7) return i;
        if (sc < 4e4) continue; // only moves that make a four
        this.b[i] = me;
        const wins = this.winPoints(me);
        let ok = false;
        if (wins.length >= 2) ok = true;
        else if (wins.length === 1 && this.pointScore(wins[0], you) < 1e7 && !this.winPoints(you).length) {
          this.b[wins[0]] = you; ok = this.vcf(pl, depth - 1, false) >= 0; this.b[wins[0]] = 0;
        }
        this.b[i] = 0;
        if (ok) return i;
      }
      return -1;
    },
    aiPlan(pl) {
      const ranked = this.rank(pl), win = ranked.find(x => x.a >= 1e7), block = ranked.find(x => x.d >= 1e7);
      if (win) return [{ pl, at: win.i }];
      if (block && (LEVEL.name !== 'gentle' || Math.random() < 0.8)) return [{ pl, at: block.i }];
      if (LEVEL.name === 'gentle') { const k = Math.min(ranked.length, 6); return [{ pl, at: ranked[(Math.random() * k) | 0].i }]; }
      if (LEVEL.name === 'fair') return [{ pl, at: ranked[0].i }];
      // Sharp hunts for a win by continuous fours, and stops the visitor's.
      const mine = this.vcf(pl, 10);
      if (mine >= 0) return [{ pl, at: mine }];
      let pool = ranked.slice(0, 10);
      if (this.vcf(1 - pl, 8) >= 0) {
        const safe = ranked.slice(0, 8).filter(x => { this.b[x.i] = pl + 1; const ok = this.vcf(1 - pl, 8) < 0; this.b[x.i] = 0; return ok; });
        if (safe.length) pool = safe;
      }
      // Then a short search over the most promising points, scored by every five-point window on the board.
      const t0 = Date.now();
      const search = (side, depth, alpha, beta) => {
        if (depth === 0 || Date.now() - t0 > 900) return this.windows(side);
        const cands = this.rank(side).slice(0, 7);
        let bestV = -Infinity;
        for (const x of cands) {
          if (x.a >= 1e7) return 1e6 + depth;
          this.b[x.i] = side + 1;
          const v = -search(1 - side, depth - 1, -beta, -alpha);
          this.b[x.i] = 0;
          if (v > bestV) bestV = v;
          if (v > alpha) alpha = v;
          if (alpha >= beta) break;
        }
        return bestV === -Infinity ? this.windows(side) : bestV;
      };
      let best = pool[0].i, bv = -Infinity;
      for (const x of pool.slice(0, 8)) {
        this.b[x.i] = pl + 1;
        const v = -search(1 - pl, 2, -Infinity, -bv);
        this.b[x.i] = 0;
        if (v > bv) { bv = v; best = x.i; }
      }
      return [{ pl, at: best }];
    },
  };

  /* ---------------------------------------------------------------- Dominoes
   * The two-player Draw game with a double-six set. Tile t is the pair DM_T[t].
   * The line runs left to right; its open ends are ends[0] and ends[1]. The
   * boneyard is shuffled at the deal and drawn from the end. */
  const DM_T = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) DM_T.push([a, b]);
  const DOMINOES = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['South', 'West', 'North', 'East'],
    id: 'dominoes', name: 'Dominoes', dice: false, first: 0, TILES: DM_T, cardName: t => `${DM_T[t][0]}–${DM_T[t][1]}`,
    followPrompt: 'Play a glowing tile, or draw again.',
    rules: [
      'Each of you has seven tiles; the other fourteen lie face down in the boneyard. You lead first, with any tile.',
      'On your turn, play one tile that matches either open end of the line: click it, and if it fits both ends, then the ring at the end you want.',
      'If you cannot play, you must draw from the boneyard until you can. The last two tiles are never drawn: once only two remain, a player who cannot play passes.',
      'The hand ends when someone plays their last tile, or when neither of you can play. The player with fewer pips left in hand wins, and scores the difference (a player who goes out scores all the other\'s pips). Equal pips is a draw.',
      'Three or four can play, five tiles each, in turn to the left (choose in Options). Then the hand is blocked when no one can play; the player with fewest pips wins, and one who goes out scores everyone else\'s pips.'
    ],
    source: 'The Draw game, the oldest kind of European domino game, as pagat.com gives it for two to four players. One hand is played here rather than a game to 100.',
    init() {
      const n = this.n = this.playerCount(), per = n === 2 ? 7 : 5;
      this.colours = n === 2 ? ['South', 'North'] : n === 3 ? ['South', 'West', 'East'] : this.COLOURS.slice(); // seats by their places round the table
      const t = Array.from({ length: 28 }, (_, k) => k);
      for (let k = 27; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [t[k], t[j]] = [t[j], t[k]]; }
      this.hands = this.seatList().map(s => t.slice(s * per, s * per + per)); this.yard = t.slice(n * per);
      this.line = []; this.ends = null; this.passes = 0; this.out = -1; this.ply = 0;
      this.lead = 0; // where the first tile sits in the line: how many were played to its left
      this.lacks = this.seatList().map(() => new Set()); // numbers a player has shown they hold none of
      this.human = this.seatList().map(s => s === 0); // seats a person plays, told the tile they draw (the hall and the server set the rest)
    },
    pips(pl) { return this.hands[pl].reduce((a, t) => a + DM_T[t][0] + DM_T[t][1], 0); },
    fits(t, v) { return DM_T[t][0] === v || DM_T[t][1] === v; },
    legal(pl) {
      if (this.over()) return [];
      const h = this.hands[pl], out = [];
      if (!this.ends) return h.map(t => ({ pl, kind: 'play', t, side: 1 }));
      for (const t of h) for (const side of [0, 1]) {
        if (!this.fits(t, this.ends[side])) continue;
        if (side === 1 && this.ends[0] === this.ends[1] && this.fits(t, this.ends[0])) continue; // same either way
        out.push({ pl, kind: 'play', t, side });
      }
      if (out.length) return out;
      return this.yard.length > 2 ? [{ pl, kind: 'draw', label: 'Draw a tile' }] : [{ pl, kind: 'pass', label: 'Pass', pass: true }];
    },
    over() { return this.out >= 0 || this.passes >= (this.n || 2); },
    apply(m) {
      const pl = m.pl, who = this.who(pl);
      if (m.kind === 'draw') {
        const t = this.yard.pop(); this.hands[pl].push(t);
        if (this.ends) { this.lacks[pl].add(this.ends[0]); this.lacks[pl].add(this.ends[1]); }
        // Only the drawer is told the tile; online, the other player hears only that a tile was drawn.
        const mine = who === 'You' || !!(this.human && this.human[pl]); // a person is told the tile they drew
        const r = { note: mine ? `${who} ${this.v(pl, 'draw')} the ${DM_T[t][0]}–${DM_T[t][1]}.` : `${who} ${this.v(pl, 'draw')} a tile.`, publicNote: `${who} ${this.v(pl, 'draw')} a tile.`, drew: t };
        r.followUp = this.legal(pl); // the drawer goes on: play the tile, or draw again
        return r;
      }
      if (m.kind === 'pass') {
        this.passes++; if (this.ends) { this.lacks[pl].add(this.ends[0]); this.lacks[pl].add(this.ends[1]); }
        return { note: `${who} cannot play, and ${this.v(pl, 'pass', 'passes')}.` };
      }
      const [a, b] = DM_T[m.t]; this.hands[pl].splice(this.hands[pl].indexOf(m.t), 1); this.passes = 0; this.ply++;
      let placed;
      if (!this.ends) { placed = { t: m.t, l: a, r: b }; this.line.push(placed); this.ends = [a, b]; }
      else if (m.side === 0) { const v = this.ends[0], o = a === v ? b : a; placed = { t: m.t, l: o, r: v }; this.line.unshift(placed); this.ends[0] = o; this.lead++; }
      else { const v = this.ends[1], o = a === v ? b : a; placed = { t: m.t, l: v, r: o }; this.line.push(placed); this.ends[1] = o; }
      if (!this.hands[pl].length) this.out = pl;
      return { note: this.out === pl ? `${who} ${this.v(pl, 'play')} the last tile: domino!` : '', placed, side: m.side };
    },
    result() {
      if (!this.over()) return null;
      if (this.n > 2) { // three or four: who goes out scores everyone's pips; blocked, the fewest pips wins
        const pips = this.seatList().map(s => this.pips(s)), name = s => (this.names ? this.names[s].replace(/^The /, 'the ') : String(s));
        if (this.out >= 0) { const w = this.out, sum = pips.reduce((a, p) => a + p, 0); return { winner: w, text: `${this.who(w)} ${this.v(w, 'go', 'goes')} out and ${this.v(w, 'score')} ${sum} pips from the other hands.` }; }
        const low = Math.min(...pips), best = this.seatList().filter(s => pips[s] === low);
        return { winner: best.length === 1 ? best[0] : -1, text: `Blocked. Pips left: ${this.seatList().map(s => `${name(s)} ${pips[s]}`).join(', ')}.`.replace(': the', ': The') };
      }
      const a = this.pips(0), b = this.pips(1);
      if (this.out >= 0) { const w = this.out; return { winner: w, text: w === 0 ? `You go out. You score the Scribe's ${b} pips.` : `The Scribe goes out and scores your ${a} pips.` }; }
      if (a === b) return { winner: -1, text: `Blocked, with ${a} pips each. No one scores.` };
      return { winner: a < b ? 0 : 1, text: `Blocked. Pips left: you ${a}, the Scribe ${b}. ${a < b ? 'You score' : 'The Scribe scores'} ${Math.abs(a - b)}.` };
    },
    snapshot() { return JSON.stringify([this.hands, this.yard, this.line, this.ends, this.passes, this.out, this.ply, this.lacks.map(l => [...l])]); },
    restore(s) { const v = JSON.parse(s); [this.hands, this.yard, this.line, this.ends, this.passes, this.out, this.ply] = v; this.lacks = v[7].map(l => new Set(l)); },
    // The Scribe's choice of tile, using only what it can see: its hand, the line, and what you have shown you lack.
    choose(pl, ms) {
      if (ms.length === 1 || LEVEL.name === 'gentle') return ms[(Math.random() * ms.length) | 0];
      const h = this.hands[pl], foes = this.others(pl);
      const val = m => {
        const [a, b] = DM_T[m.t]; let v = a + b + (a === b ? 6 : 0);
        if (LEVEL.name === 'sharp') {
          const ends = this.ends ? this.ends.slice() : [a, b];
          if (this.ends) { const s = m.side, o = a === ends[s] ? b : a; ends[s] = o; }
          const rest = h.filter(t => t !== m.t);
          v += 2.5 * ends.reduce((acc, e) => acc + rest.filter(t => this.fits(t, e)).length, 0); // keep plays for later
          v += 5 * ends.filter(e => foes.some(f => this.lacks[f].has(e))).length / foes.length; // leave ends the others cannot match
          // Numbers already showing on the table are scarcer for the visitor too.
          const seen = e => this.line.reduce((acc, x) => acc + (x.l === e) + (x.r === e), 0) + rest.filter(t => this.fits(t, e)).length;
          v += 0.8 * ends.reduce((acc, e) => acc + seen(e), 0);
        }
        return v;
      };
      return ms.reduce((x, y) => (val(y) > val(x) ? y : x));
    },
    aiPlan(pl) {
      const snap = this.snapshot(), plan = [];
      for (let k = 0; k < 30; k++) {
        const ms = this.legal(pl); if (!ms.length) break;
        if (ms[0].kind === 'draw') { plan.push(ms[0]); this.apply(ms[0]); continue; }
        plan.push(ms[0].kind === 'pass' ? ms[0] : this.choose(pl, ms)); break;
      }
      this.restore(snap);
      return plan;
    },
  };

  /* ------------------------------------------------------------------ Tablut
   * Linnaeus's Lapland tafl, 9x9, index r*9+c. 0 empty, 1 Muscovite, 2 Swede, 3 king.
   * The visitor commands the Swedes and the king; the Scribe the Muscovites, who move first. */
  const TB_N = 9, TB_THRONE = 40, TB_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const TABLUT = {
    id: 'tablut', name: 'Tablut', dice: false, first: 1, THRONE: TB_THRONE, N: TB_N,
    rules: [
      'The Scribe commands the sixteen Muscovites and moves first. You command the king and his eight Swedes.',
      'Every piece moves like a chess rook: any distance in a straight line, without jumping. Only the king may stop on the throne in the centre; others may pass over it when it is empty.',
      'Trap an enemy piece between two of yours to capture it. The empty throne counts as an enemy to both sides, and the king helps the Swedes capture.',
      'The king is captured like any other piece, by two Muscovites on opposite sides, except on the throne, where it takes four, and beside it, where it takes three with the throne as the fourth.',
      'You win when the king reaches any square on the edge of the board. The Scribe wins by capturing him.',
      'House rule: after a hundred moves each with no result, the game is drawn.'
    ],
    source: 'Linnaeus\'s account of 1732, read as most modern players do: the king escapes to any edge square and is armed, and is captured by two except on or beside the throne.',
    init() {
      const b = Array(81).fill(0);
      [3, 4, 5, 13, 27, 36, 45, 37, 35, 44, 53, 43, 75, 76, 77, 67].forEach(i => { b[i] = 1; });
      [22, 31, 38, 39, 41, 42, 49, 58].forEach(i => { b[i] = 2; });
      b[TB_THRONE] = 3;
      this.b = b; this.win = null; this.ply = 0;
    },
    owns(pl, v) { return pl === 1 ? v === 1 : v === 2 || v === 3; },
    count(pl) { let n = 0; for (const v of this.b) if (this.owns(pl, v)) n++; return n; },
    edge(i) { const r = (i / 9) | 0, c = i % 9; return r === 0 || r === 8 || c === 0 || c === 8; },
    legal(pl) {
      if (this.win) return [];
      const b = this.b, out = [];
      for (let i = 0; i < 81; i++) {
        const v = b[i]; if (!this.owns(pl, v)) continue;
        const r0 = (i / 9) | 0, c0 = i % 9;
        for (const [dr, dc] of TB_DIRS) {
          let r = r0 + dr, c = c0 + dc;
          while (r >= 0 && r < 9 && c >= 0 && c < 9) {
            const j = r * 9 + c;
            if (b[j]) break;
            if (j !== TB_THRONE || v === 3) out.push({ pl, from: i, to: j });
            r += dr; c += dc;
          }
        }
      }
      return out;
    },
    anvil(j, pl) { const v = this.b[j]; return this.owns(pl, v) || (v === 0 && j === TB_THRONE); },
    nb(k) { const r = (k / 9) | 0, c = k % 9; return TB_DIRS.map(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr < 0 || rr > 8 || cc < 0 || cc > 8 ? -1 : rr * 9 + cc; }); },
    apply(m) {
      const b = this.b, v = b[m.from];
      b[m.from] = 0; b[m.to] = v; this.ply++;
      const caps = [];
      if (v === 3 && this.edge(m.to)) { this.win = { winner: 0, text: 'The king reaches the edge of the board and escapes.' }; return { caps, note: 'The king escapes.' }; }
      const r = (m.to / 9) | 0, c = m.to % 9;
      for (const [dr, dc] of TB_DIRS) {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 8 || cc < 0 || cc > 8) continue;
        const n = rr * 9 + cc, t = b[n];
        if (!t || this.owns(m.pl, t)) continue;
        const fr = rr + dr, fc = cc + dc, far = fr < 0 || fr > 8 || fc < 0 || fc > 8 ? -1 : fr * 9 + fc;
        if (t === 3) {
          const nb = this.nb(n); let caught;
          if (n === TB_THRONE) caught = nb.every(j => j >= 0 && b[j] === 1);
          else if (nb.includes(TB_THRONE)) caught = nb.every(j => j === TB_THRONE || (j >= 0 && b[j] === 1));
          else caught = far >= 0 && this.anvil(far, m.pl);
          if (caught) { b[n] = 0; caps.push(n); this.win = { winner: 1, text: 'The king is surrounded and captured.' }; }
          continue;
        }
        if (far >= 0 && this.anvil(far, m.pl)) { b[n] = 0; caps.push(n); }
      }
      let note = '';
      if (this.win) note = 'The king is captured.';
      else if (caps.length) note = m.pl === 0 ? (caps.length > 1 ? `You capture ${caps.length} Muscovites.` : 'You capture a Muscovite.') : (caps.length > 1 ? `The Scribe captures ${caps.length} of your Swedes.` : 'The Scribe captures one of your Swedes.');
      return { caps, note };
    },
    result(pl) {
      if (this.win) return this.win;
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no legal move.' : 'The Scribe has no legal move.' };
      if (this.ply >= 200) return { winner: -1, text: 'A hundred moves each without a result. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.win, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.win = s[1]; this.ply = s[2]; },
    // Open lines from the king to the edge: one is a threat, two cannot both be blocked.
    kingRuns() {
      const k = this.b.indexOf(3); if (k < 0) return 0;
      let n = 0; const r = (k / 9) | 0, c = k % 9;
      for (const [dr, dc] of TB_DIRS) {
        let rr = r + dr, cc = c + dc, open = true;
        while (rr >= 0 && rr < 9 && cc >= 0 && cc < 9) { if (this.b[rr * 9 + cc]) { open = false; break; } rr += dr; cc += dc; }
        if (open) n++;
      }
      return n;
    },
    turns(pl) {
      const k = this.b.indexOf(3), kr = (k / 9) | 0, kc = k % 9;
      const near = m => Math.abs(((m.to / 9) | 0) - kr) + Math.abs((m.to % 9) - kc);
      const ms = this.legal(pl);
      ms.sort((a, b) => near(a) - near(b));
      return ms.slice(0, 40).map(m => [m]);
    },
    terminal(pl, depth) {
      if (this.win) return this.win.winner === pl ? 1000 + depth : -1000 - depth;
      if (this.ply >= 200) return 0;
      return null;
    },
    evaluate(pl) {
      const k = this.b.indexOf(3); if (k < 0) return pl === 1 ? 900 : -900;
      const runs = this.kingRuns(), r = (k / 9) | 0, c = k % 9, toEdge = Math.min(r, c, 8 - r, 8 - c);
      let around = 0; for (const j of this.nb(k)) if (j >= 0 && this.b[j] === 1) around++;
      const sw = (this.count(0) - 1) * 1.6 - this.count(1) + runs * (runs > 1 ? 30 : 6) - toEdge * 0.8 - around * 2.5;
      return pl === 0 ? sw : -sw;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* ------------------------------------------------------------------ Makruk
   * Thai chess. Index r*8+c, row 0 nearest the visitor (white). Piece codes:
   * 1 khun (king), 2 met, 3 khon, 4 ma, 5 ruea, 6 bia (pawn), 7 promoted bia; +8 for the Scribe. */
  const MK_K = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], MK_D = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const MK_N = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]], MK_R = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const MK_VAL = [0, 0, 2, 3, 3.2, 5, 1, 2];
  const MAKRUK = {
    id: 'makruk', name: 'Makruk', dice: false, first: 0,
    rules: [
      'You play white and move first. Checkmate the Scribe\'s khun (king) to win.',
      'Khun: one square any way. Ruea (boat): like a rook. Ma (horse): like a knight. Khon (nobleman): one square diagonally, or one straight forward. Met (seed): one square diagonally.',
      'Bia (cowrie, the pawn): one square forward, capturing one square diagonally forward. No double first step. A bia reaching the sixth rank turns over and moves like a met.',
      'There is no castling. Stalemate is a draw.',
      'Counting: when no unpromoted bia is left, the side behind may count, and mate must come within 64 moves. When a side is down to its khun alone, the other must mate within a limit set by its pieces (8 moves with two rueas, 16 with one, and so on), counted from the number of pieces on the board. Otherwise the game is drawn.'
    ],
    source: 'Makruk as played in Thailand today, with the counting rules simplified: the count is kept for you.',
    init() {
      const b = new Array(64).fill(0), back = [5, 4, 3, 1, 2, 3, 4, 5], top = [5, 4, 3, 2, 1, 3, 4, 5];
      for (let c = 0; c < 8; c++) { b[c] = back[c]; b[16 + c] = 6; b[40 + c] = 14; b[56 + c] = top[c] + 8; }
      this.b = b; this.ply = 0; this.count = null; this.over = null;
    },
    side(v) { return v ? (v > 8 ? 1 : 0) : -1; },
    kingAt(pl) { const k = pl ? 9 : 1; return this.b.indexOf(k); },
    attacked(i, by) { // is square i attacked by player by?
      const b = this.b, r = i >> 3, c = i & 7, own = v => v && this.side(v) === by, t = v => v & 7;
      for (const [dr, dc] of MK_N) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const v = b[rr * 8 + cc]; if (own(v) && t(v) === 4) return true; } }
      for (const [dr, dc] of MK_R) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const v = b[rr * 8 + cc]; if (v) { if (own(v) && t(v) === 5) return true; break; } rr += dr; cc += dc; } }
      for (const [dr, dc] of MK_K) {
        const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const v = b[rr * 8 + cc]; if (!own(v)) continue;
        const tt = t(v), fwd = by === 0 ? 1 : -1, diag = dr !== 0 && dc !== 0;
        if (tt === 1) return true;
        if ((tt === 2 || tt === 7) && diag) return true;
        if (tt === 3 && (diag || (dc === 0 && dr === -fwd))) return true; // a khon attacks diagonally and straight forward
        if (tt === 6 && diag && dr === -fwd) return true;
      }
      return false;
    },
    pseudo(pl) {
      const b = this.b, out = [], fwd = pl === 0 ? 1 : -1;
      for (let i = 0; i < 64; i++) {
        const v = b[i]; if (!v || this.side(v) !== pl) continue;
        const t = v & 7, r = i >> 3, c = i & 7;
        const add = (rr, cc, capOnly, quietOnly) => {
          if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return false;
          const j = rr * 8 + cc, w = b[j];
          if (w && this.side(w) === pl) return false;
          if (w && quietOnly) return false;
          if (!w && capOnly) return true;
          out.push({ pl, from: i, to: j, cap: !!w }); return !w;
        };
        if (t === 1) MK_K.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === 2 || t === 7) MK_D.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === 3) { MK_D.forEach(([dr, dc]) => add(r + dr, c + dc)); add(r + fwd, c); }
        else if (t === 4) MK_N.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === 5) MK_R.forEach(([dr, dc]) => { let rr = r + dr, cc = c + dc; while (add(rr, cc)) { rr += dr; cc += dc; } });
        else if (t === 6) { add(r + fwd, c, false, true); add(r + fwd, c - 1, true); add(r + fwd, c + 1, true); }
      }
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      return this.pseudo(pl).filter(m => { const s = this.snapshot(); this.move(m); const ok = !this.attacked(this.kingAt(pl), 1 - pl); this.restore(s); return ok; });
    },
    move(m) {
      const b = this.b, v = b[m.from]; b[m.from] = 0; b[m.to] = v;
      const promoRow = m.pl === 0 ? 5 : 2;
      if ((v & 7) === 6 && (m.to >> 3) === promoRow) { b[m.to] = 7 + (m.pl ? 8 : 0); m.promo = true; }
      this.ply++;
    },
    material(pl) { let s = 0; for (const v of this.b) if (v && this.side(v) === pl) s += MK_VAL[v & 7]; return s; },
    pieces(pl) { let n = 0; for (const v of this.b) if (v && this.side(v) === pl) n++; return n; },
    apply(m) {
      const captured = this.b[m.to];
      this.move(m);
      // The counts: start them when their conditions first hold, and step them each move.
      const pawns = this.b.some(v => (v & 7) === 6);
      for (const lone of [0, 1]) {
        if (this.pieces(lone) === 1 && (!this.count || this.count.kind !== 'pieces')) {
          const strong = 1 - lone, has = t => this.b.filter(v => v && this.side(v) === strong && (v & 7) === t).length;
          const lim = has(5) >= 2 ? 8 : has(5) === 1 ? 16 : has(3) >= 2 ? 22 : has(4) >= 2 ? 32 : has(3) === 1 ? 44 : 64;
          this.count = { kind: 'pieces', lone, n: this.pieces(0) + this.pieces(1), lim };
        }
      }
      if (!pawns && !this.count) this.count = { kind: 'board', n: 0, lim: 64 };
      let note = '';
      if (this.count && m.pl === (this.count.kind === 'pieces' ? this.count.lone : this.behind())) { this.count.n++; }
      const opp = 1 - m.pl, check = this.attacked(this.kingAt(opp), m.pl);
      if (m.promo) note = m.pl === 0 ? 'Your bia turns over: it now moves like a met.' : 'The Scribe\'s bia turns over.';
      if (check) note = (note ? note + ' ' : '') + (m.pl === 0 ? 'Check.' : 'Check!');
      return { note, caps: captured ? [m.to] : [] };
    },
    behind() { return this.material(0) <= this.material(1) ? 0 : 1; },
    result(pl) {
      const ms = this.legal(pl);
      if (!ms.length) {
        if (this.attacked(this.kingAt(pl), 1 - pl)) return { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate.' };
        return { winner: -1, text: 'Stalemate. In makruk that is a draw.' };
      }
      if (this.count && this.count.n >= this.count.lim) return { winner: -1, text: this.count.kind === 'pieces' ? 'The count ran out before mate: a draw.' : 'Sixty-four moves counted without mate: a draw.' };
      if (this.pieces(0) === 1 && this.pieces(1) === 1) return { winner: -1, text: 'Only the two khuns are left: a draw.' };
      if (this.ply >= 400) return { winner: -1, text: 'Two hundred moves each: a draw.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.count ? Object.assign({}, this.count) : null]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; this.count = s[2] ? Object.assign({}, s[2]) : null; },
    turns(pl) {
      const ms = this.legal(pl);
      const val = m => (this.b[m.to] ? 10 * MK_VAL[this.b[m.to] & 7] - MK_VAL[this.b[m.from] & 7] : 0);
      ms.sort((a, b) => val(b) - val(a));
      return ms.map(m => [m]);
    },
    terminal(pl, depth) {
      if (!this.legal(pl).length) return this.attacked(this.kingAt(pl), 1 - pl) ? -1000 - depth : 0;
      if (this.count && this.count.n >= this.count.lim) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v) continue;
        const p = this.side(v), t = v & 7, r = i >> 3, c = i & 7;
        let x = MK_VAL[t] + (t !== 1 && t !== 5 ? 0.05 * (3.5 - Math.abs(c - 3.5)) : 0);
        if (t === 6) x += 0.08 * (p === 0 ? r - 2 : 5 - r);
        s += p === pl ? x : -x;
      }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 5); },
  };

  /* ------------------------------------------------------------------- Kalah
   * Pits 0-5 are the visitor's, left to right; 6 is the visitor's store (kalah, on
   * their right); 7-12 the Scribe's, running back the other way; 13 the Scribe's store. */
  const KALAH = {
    id: 'kalah', name: 'Kalah', dice: false, first: 0, seeds: 4, followPrompt: 'Choose another pit to sow.',
    variants: [{ id: '3', label: '3 seeds' }, { id: '4', label: '4 seeds' }, { id: '6', label: '6 seeds' }],
    variant: '4', variantLabel: 'Seeds',
    setVariant(id) { this.variant = ['3', '4', '6'].includes(id) ? id : '4'; this.seeds = +this.variant; },
    rules: [
      'Each of you owns the six pits on your side and the store (kalah) on your right. You move first.',
      'Take all the seeds from one of your pits and sow them one by one, anticlockwise, into the following pits and your own store, but never the Scribe\'s store.',
      'If your last seed falls in your store, you move again.',
      'If it falls in an empty pit on your side and the Scribe\'s pit opposite has seeds, you capture both: that seed and everything opposite go to your store.',
      'When one side\'s pits are all empty, the game ends and the other side puts its remaining seeds in its own store. The fuller store wins.'
    ],
    source: 'Kalah as William Julius Champion Jr. sold it from 1944, with the usual modern rules.',
    init() { const p = new Array(14).fill(this.seeds); p[6] = 0; p[13] = 0; this.p = p; this.over = false; this.ply = 0; },
    pit(pl, k) { return pl * 7 + k; }, store(pl) { return pl * 7 + 6; },
    side(pl) { let n = 0; for (let k = 0; k < 6; k++) n += this.p[pl * 7 + k]; return n; },
    legal(pl) { if (this.over) return []; const out = []; for (let k = 0; k < 6; k++) if (this.p[pl * 7 + k]) out.push({ pl, pit: pl * 7 + k }); return out; },
    apply(m) {
      const p = this.p, pl = m.pl, skip = this.store(1 - pl), trace = [];
      let n = p[m.pit], at = m.pit; p[m.pit] = 0; trace.push([m.pit, 0]);
      while (n) { at = (at + 1) % 14; if (at === skip) continue; p[at]++; n--; trace.push([at, p[at]]); }
      this.ply++;
      let again = at === this.store(pl), caps = 0, note = '';
      const mine = at >= pl * 7 && at < pl * 7 + 6;
      if (mine && p[at] === 1) {
        const opp = 12 - at;
        if (p[opp]) { caps = p[opp] + 1; p[this.store(pl)] += caps; trace.push([opp, 0], [at, 0], [this.store(pl), p[this.store(pl)]]); p[opp] = 0; p[at] = 0; note = pl === 0 ? `You capture ${caps} seeds.` : `The Scribe captures ${caps} seeds.`; }
      }
      // The end: the side with seeds left keeps them.
      if (!this.side(0) || !this.side(1)) {
        for (const q of [0, 1]) { let rest = 0; for (let k = 0; k < 6; k++) { const i = q * 7 + k; if (p[i]) { rest += p[i]; p[i] = 0; trace.push([i, 0]); } } if (rest) { p[this.store(q)] += rest; trace.push([this.store(q), p[this.store(q)]]); } }
        this.over = true; again = false;
      }
      if (again) note = (note ? note + ' ' : '') + (pl === 0 ? 'Your last seed lands in your store: move again.' : 'The Scribe\'s last seed lands in its store, and it moves again.');
      const r = { trace, note, again, caps: caps ? [1] : [] };
      if (again && pl === 0) r.followUp = this.legal(0);
      return r;
    },
    result() {
      if (!this.over) return null;
      const a = this.p[6], b = this.p[13];
      return { winner: a > b ? 0 : b > a ? 1 : -1, text: `Stores: you ${a}, the Scribe ${b}.` };
    },
    snapshot() { return [this.p.slice(), this.over, this.ply]; },
    restore(s) { this.p = s[0].slice(); this.over = s[1]; this.ply = s[2]; },
    // A turn is a whole chain of sowings while the last seed keeps landing in the store.
    turns(pl) {
      const out = [], rec = (prefix, depth) => {
        for (const m of this.legal(pl)) {
          const s = this.snapshot(), r = this.apply(m);
          if (r.again && depth < 8 && this.legal(pl).length) rec(prefix.concat([m]), depth + 1);
          else out.push(prefix.concat([m]));
          this.restore(s);
        }
      };
      rec([], 0);
      return out.length ? out : [[]];
    },
    terminal(pl, depth) {
      if (this.over) { const d = this.p[this.store(pl)] - this.p[this.store(1 - pl)]; return d > 0 ? 1000 + depth : d < 0 ? -1000 - depth : 0; }
      const half = this.seeds * 6;
      if (this.p[this.store(pl)] > half) return 1000 + depth;
      if (this.p[this.store(1 - pl)] > half) return -1000 - depth;
      return null;
    },
    evaluate(pl) { return this.p[this.store(pl)] - this.p[this.store(1 - pl)] + 0.25 * (this.side(pl) - this.side(1 - pl)); },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 8); },
  };

  /* ---------------------------------------------------------------- Cribbage
   * Two-player six-card cribbage. Card c: rank c % 13 (0 ace ... 12 king), suit
   * (c / 13) | 0 (spades, hearts, diamonds, clubs). The turn order is not simple
   * alternation, so need says who acts next and how: discard, play, or next (the
   * visitor reads the show and asks for the next deal). */
  const CR_RANK = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' '), CR_SUIT = ['♠', '♥', '♦', '♣'];
  const crRank = c => c % 13, crSuit = c => (c / 13) | 0, crVal = c => Math.min(10, (c % 13) + 1);
  const crName = c => CR_RANK[crRank(c)] + CR_SUIT[crSuit(c)];
  // Score a hand of four with the starter: fifteens, pairs, runs, flush and nobs, with the words for each.
  function crShow(hand, starter, crib) {
    const all = starter >= 0 ? hand.concat([starter]) : hand.slice(), n = all.length, parts = []; let total = 0;
    let fif = 0;
    for (let mask = 1; mask < 1 << n; mask++) { let sum = 0; for (let k = 0; k < n; k++) if (mask & (1 << k)) sum += crVal(all[k]); if (sum === 15) fif++; }
    if (fif) { total += 2 * fif; parts.push(`${fif === 1 ? 'fifteen' : fif + ' fifteens'} for ${2 * fif}`); }
    let pairs = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (crRank(all[i]) === crRank(all[j])) pairs++;
    if (pairs) { total += 2 * pairs; parts.push(`${pairs === 1 ? 'a pair' : pairs === 3 ? 'a pair royal' : pairs === 6 ? 'a double pair royal' : pairs + ' pairs'} for ${2 * pairs}`); }
    const cnt = new Array(13).fill(0); all.forEach(c => cnt[crRank(c)]++);
    let runPts = 0;
    for (let r = 0; r < 13;) {
      if (!cnt[r]) { r++; continue; }
      let e = r, mult = 1; while (e < 13 && cnt[e]) { mult *= cnt[e]; e++; }
      if (e - r >= 3) { runPts += (e - r) * mult; parts.push(`${mult > 1 ? mult + ' runs' : 'a run'} of ${e - r} for ${(e - r) * mult}`); }
      r = e;
    }
    total += runPts;
    const fs = crSuit(hand[0]);
    if (hand.every(c => crSuit(c) === fs)) {
      if (starter >= 0 && crSuit(starter) === fs) { total += 5; parts.push('a flush of five for 5'); }
      else if (!crib) { total += 4; parts.push('a flush for 4'); }
    }
    if (starter >= 0 && hand.some(c => crRank(c) === 10 && crSuit(c) === crSuit(starter))) { total += 1; parts.push('his nobs for 1'); }
    return { total, parts };
  }
  // Points for the card just played onto the run of play.
  function crPeg(seq, count) {
    let pts = 0; const why = [];
    if (count === 15) { pts += 2; why.push('fifteen for 2'); }
    if (count === 31) { pts += 2; why.push('thirty-one for 2'); }
    let k = 1; const last = crRank(seq[seq.length - 1]);
    while (k < seq.length && crRank(seq[seq.length - 1 - k]) === last) k++;
    if (k >= 2) { const p = [0, 0, 2, 6, 12][k]; pts += p; why.push(k === 2 ? 'a pair for 2' : k === 3 ? 'a pair royal for 6' : 'a double pair royal for 12'); }
    for (let n = seq.length; n >= 3; n--) {
      const ranks = seq.slice(-n).map(crRank), lo = Math.min(...ranks), hi = Math.max(...ranks);
      if (hi - lo === n - 1 && new Set(ranks).size === n) { pts += n; why.push(`a run of ${n} for ${n}`); break; }
    }
    return { pts, why };
  }
  const CRIBBAGE = {
    ...PLAYERS, maxPlayers: 4,
    id: 'cribbage', name: 'Cribbage', dice: false, first: 0, target: 61,
    variants: [{ id: '61', label: 'To 61' }, { id: '121', label: 'To 121' }],
    variant: '61', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '121' ? '121' : '61'; this.target = +this.variant; },
    show: crShow, peg: crPeg, name_: crName, cardName: crName, rank: crRank, suit: crSuit, val: crVal,
    get followPrompt() {
      const t = this.need.type;
      if (t === 'discard') return `Lay one more card aside for ${this.whose(this.dealer, true)} crib.`;
      if (t === 'next') return 'Press Next deal when you are ready.';
      return `The count is ${this.count}. Click a card to play.`;
    },
    rules: [
      'Each deal, you each get six cards and lay two aside, face down, for the crib, which scores for the dealer. The deal alternates; the Scribe deals first. Then a starter card is turned up, and if it is a jack the dealer pegs 2 for his heels.',
      'The play: starting with the player who did not deal, you take turns laying a card and calling the running total, which may not pass 31. Score 2 for making 15 or 31, 2 for a pair with the card before (6 for three of a kind, 12 for four) and 1 a card for a run of three or more in any order. A player who cannot play says go; the other plays on as far as they can, and the last to play pegs 1 for the go (or 2 for 31). Then the count starts again from nothing.',
      'The show: each hand of four, with the starter, counts 2 for every combination making 15, 2 for every pair, 1 a card for runs, 4 for a flush (5 if the starter matches; the crib needs all five) and 1 for his nobs, a jack of the starter\'s suit. The non-dealer counts first, then the dealer\'s hand, then the crib.',
      'Three can play, each with five cards, laying one each for the crib and one more from the pack; four play in partnerships, partners across the table (you and North against West and East), five cards each, one each for the crib, pegging together. The deal and the play pass to the left. Choose how many in Options.',
      'The first to peg out wins: 61 points here by default, or the full 121.'
    ],
    source: 'Cribbage as Sir John Suckling is said to have devised it in the 1630s from the older game of noddy, in its modern two-player six-card form, with the three- and four-handed games as pagat.com gives them.',
    /* Two to four players, in turn to the left; four play in partnerships, seats 0 and 2 against 1 and 3, and
     * the score is kept by side (one side per player below four): score[side], and over is the winning side. */
    init() {
      const n = this.n = this.playerCount();
      this.colours = n === 2 ? ['South', 'North'] : n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n;
      this.score = Array(this.sides).fill(0); this.dealer = n - 1; this.over = -1; this.deals = 0; this.lastShow = null;
      this.human = this.seatList().map(s => s === 0); // seats a person plays (online, every person's): each lays their own for the crib
      this.deal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    plural(t) { return this.n === 4 || this.who(t) === 'You'; }, // a side spoken of as "they" or "you"
    get per() { return (this.n || 2) === 2 ? 6 : 5; }, // cards dealt to each
    get quota() { return this.per - 4; }, // cards each lays for the crib
    deal() {
      const n = this.n || 2, per = this.per, d = Array.from({ length: 52 }, (_, k) => k);
      for (let k = 51; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [d[k], d[j]] = [d[j], d[k]]; }
      // The deck: the cards not dealt, from which the starter is cut. At three, one more card goes to the crib from
      // the pack (extra), face down. Each player's cards for the crib are kept apart (laid) until the show, when
      // they become the crib: so each player still sees their own, and the others' stay hidden from them.
      this.hands = Array.from({ length: n }, (_, s) => d.slice(s * per, (s + 1) * per));
      this.extra = n === 3 ? [d[n * per]] : [];
      this.deck = d.slice(n * per + this.extra.length);
      this.laid = this.hands.map(() => []); this.crib = []; this.starter = -1; this.deals++;
      this.seq = []; this.count = 0; this.played = this.hands.map(() => []); this.gone = this.hands.map(() => false); this.kept = null; this.lastShow = null; this.lastPlayer = -1; this.resets = 0;
      // The visitor lays for the crib first; then each other seat in turn (a Scribe's at once).
      this.need = { pl: 0, type: 'discard' };
    },
    add(pl, pts, notes, why) {
      if (!pts || this.over >= 0) return;
      const t = this.sideOf(pl);
      this.score[t] = Math.min(this.target, this.score[t] + pts);
      if (why) notes.push(why);
      if (this.score[t] >= this.target) { this.over = t; notes.push(this.outNote()); }
    },
    outNote() { const t = this.over; return (this.n || 2) === 2 && !this.names ? (t === 0 ? 'You peg out!' : 'The Scribe pegs out.') : `${this.sideName(t, true)} ${this.plural(t) ? 'peg' : 'pegs'} out!`; },
    canPlay(pl) { return this.hands[pl].some(c => this.count + crVal(c) <= 31); },
    says(pl) { return !!this.human[pl] && this.human.filter(Boolean).length > 1; }, // a person says their own go when more than one person plays
    legal(pl) {
      if (this.over >= 0 || this.need.pl !== pl) return [];
      if (this.need.type === 'discard') return this.hands[pl].map(c => ({ pl, kind: 'discard', c }));
      if (this.need.type === 'next') return [{ pl, kind: 'next', label: this.over >= 0 ? 'Done' : 'Next deal' }];
      const ms = this.hands[pl].filter(c => this.count + crVal(c) <= 31).map(c => ({ pl, kind: 'play', c }));
      return ms.length || !this.hands[pl].length ? ms : [{ pl, kind: 'go', label: 'Go' }]; // online, a player who cannot play says so
    },
    passTurn() { return this.need.pl; },
    apply(m) {
      const pl = m.pl, notes = [], res = { note: '', events: [] }, n = this.n || 2;
      if (m.kind === 'discard') {
        this.hands[pl].splice(this.hands[pl].indexOf(m.c), 1); this.laid[pl].push(m.c);
        res.events.push({ type: 'crib', c: m.c, pl });
        if (this.laid[pl].length >= this.quota) this.nextDiscard(pl, notes, res);
      } else if (m.kind === 'play') {
        this.hands[pl].splice(this.hands[pl].indexOf(m.c), 1); this.played[pl].push(m.c);
        this.seq.push(m.c); this.count += crVal(m.c); this.lastPlayer = pl;
        res.events.push({ type: 'play', c: m.c, pl, count: this.count });
        const pg = crPeg(this.seq, this.count);
        notes.push(`${this.count}.`);
        if (pg.pts) this.add(pl, pg.pts, notes, `${this.who(pl)}: ${pg.why.join(', ')}.`);
        if (this.count === 31) this.reset(res);
        this.need = { pl: (pl + 1) % n, type: 'play' };
        this.settle(notes, res);
      } else if (m.kind === 'go') {
        this.gone[pl] = true; notes.push(`${this.who(pl)} ${this.v(pl, 'say')} go.`);
        this.need = { pl: (pl + 1) % n, type: 'play' };
        this.settle(notes, res);
      } else if (m.kind === 'next') {
        if (this.over < 0) {
          this.dealer = (this.dealer + 1) % n; this.deal(); res.events.push({ type: 'deal' });
          const d = this.dealer, Y = this.who(d) === 'You';
          notes.push(n === 2 && !this.names ? (d === 0 ? 'Your deal: the crib is yours.' : 'The Scribe deals: the crib is its.') : `${this.who(d)} ${Y ? 'deal' : 'deals'}: the crib is ${Y ? 'yours' : n === 4 ? this.sideName(this.sideOf(d)) + '\'s' : 'theirs'}.`);
        }
      }
      res.note = notes.join(' ');
      if (this.human[pl] && this.need.pl === pl && this.over < 0) res.followUp = this.legal(pl); // the same player goes on (another card for the crib, or after a go)
      return res;
    },
    // After a player has laid their share for the crib: the next seat to lay theirs (a person is asked; the Scribe
    // lays at once), and when every share is in, the starter.
    nextDiscard(from, notes, res) {
      const n = this.n || 2;
      for (let k = 1; k <= n; k++) {
        const s = (from + k) % n;
        if (this.laid[s].length >= this.quota) continue;
        if (this.human[s]) { this.need = { pl: s, type: 'discard' }; return; }
        this.aiDiscard(s).forEach(c => { this.hands[s].splice(this.hands[s].indexOf(c), 1); this.laid[s].push(c); });
      }
      this.starter = this.deck[(Math.random() * this.deck.length) | 0];
      res.events.push({ type: 'starter', c: this.starter });
      notes.push(`The starter is the ${crName(this.starter)}.`);
      if (crRank(this.starter) === 10) this.add(this.dealer, 2, notes, `${this.who(this.dealer)} ${this.v(this.dealer, 'peg')} 2 for his heels.`);
      this.need = { pl: (this.dealer + 1) % n, type: 'play' };
      this.settle(notes, res);
    },
    reset(res) { this.seq = []; this.count = 0; this.resets++; this.gone = this.hands.map(() => false); res.events.push({ type: 'reset' }); },
    // After a card: pass the turn over anyone who cannot play, score the go, and run the show when the cards are out.
    // A player is out of the count once they have said go, or have no cards left; the others play on, in turn. For
    // the Scribe, and for a lone person against it, the go is said for whoever cannot play; online, each person
    // says it themselves (a "Go" move), because whether someone can play depends on a hand the other players'
    // pages cannot see, and every page must reach the same state as the server from what it knows.
    settle(notes, res) {
      if (this.over >= 0) return;
      const n = this.n || 2, out = k => !this.hands[k].length || this.gone[k];
      for (let guard = 0; guard < 40; guard++) {
        const q = this.need.pl;
        if (this.hands.every(h => !h.length)) {
          if (this.count && this.count < 31) this.add(this.lastPlayer, 1, notes, `${this.who(this.lastPlayer)}: 1 for the last card.`);
          if (this.over < 0) this.showAll(notes, res);
          return;
        }
        if (!out(q)) {
          if (this.says(q) || this.canPlay(q)) return;
          this.gone[q] = true; notes.push(`${this.who(q)} ${this.v(q, 'say')} go.`);
        }
        let nx = -1;
        for (let k = 1; k <= n && nx < 0; k++) if (!out((q + k) % n)) nx = (q + k) % n;
        if (nx >= 0) { this.need = { pl: nx, type: 'play' }; continue; }
        // No one can play: a go for the last to play, and a fresh count, led by the next player with cards.
        if (this.count && this.count < 31) this.add(this.lastPlayer, 1, notes, `${this.who(this.lastPlayer)}: 1 for the go.`);
        if (this.over >= 0) return;
        this.reset(res);
        let next = this.lastPlayer;
        for (let k = 1; k <= n; k++) if (this.hands[(this.lastPlayer + k) % n].length) { next = (this.lastPlayer + k) % n; break; }
        this.need = { pl: next, type: 'play' };
      }
    },
    showAll(notes, res) {
      // Each hand as it was kept for the show: by now, the four cards each player has played (not copied at the
      // start of the play, so no card is ever in two hidden places at once, which online play relies on).
      const n = this.n || 2, two = n === 2 && !this.names;
      this.kept = this.played.map(p => p.slice());
      this.crib = this.laid.flat().concat(this.extra || []); this.laid = this.hands.map(() => []); this.extra = [];
      const order = Array.from({ length: n }, (_, k) => (this.dealer + 1 + k) % n), out = [];
      const whose = (pl, crib) => (two ? (crib ? (pl === 0 ? 'Your crib' : 'The Scribe\'s crib') : (pl === 0 ? 'Your hand' : 'The Scribe\'s hand')) : `${this.whose(pl)} ${crib ? 'crib' : 'hand'}`);
      for (const [pl, cards, crib] of order.map(pl => [pl, this.kept[pl], false]).concat([[this.dealer, this.crib, true]])) {
        const sh = crShow(cards, this.starter, crib);
        out.push({ pl, crib, cards, total: sh.total, text: `${whose(pl, crib)}: ${sh.parts.length ? sh.parts.join(', ') : 'nineteen (nothing)'}${sh.total ? `, ${sh.total} in all` : ''}.` });
        this.add(pl, sh.total, []);
        if (this.over >= 0) break;
      }
      this.lastShow = out;
      res.events.push({ type: 'show', show: out });
      notes.push(out.map(x => x.text).join(' '));
      if (this.over >= 0) notes.push(this.outNote());
      this.need = { pl: 0, type: 'next' };
    },
    result() {
      if (this.over < 0) return null;
      const w = this.over, n = this.n || 2;
      if (n === 2 && !this.names) {
        const l = 1 - w, lurch = this.score[l] < (this.target === 121 ? 91 : 31);
        return { winner: w, text: `${w === 0 ? 'You' : 'The Scribe'} reached ${this.target}; ${w === 0 ? 'the Scribe' : 'you'} had ${this.score[l]}.${lurch ? ' A lurch: a double game.' : ''}` };
      }
      const rest = Array.from({ length: this.sides }, (_, t) => t).filter(t => t !== w);
      return {
        winner: w, seats: n === 4 ? [w, w + 2] : undefined,
        title: `${this.sideName(w, true)} ${this.plural(w) ? 'win' : 'wins'}`,
        text: `${this.sideName(w, true)} reached ${this.target}; ${rest.map(t => `${this.sideName(t)} had ${this.score[t]}`).join(', ')}.`,
      };
    },
    snapshot() { return JSON.stringify({ n: this.n, sides: this.sides, score: this.score, dealer: this.dealer, over: this.over, deals: this.deals, deck: this.deck, hands: this.hands, laid: this.laid, extra: this.extra, crib: this.crib, gone: this.gone, starter: this.starter, seq: this.seq, count: this.count, played: this.played, kept: this.kept, lastPlayer: this.lastPlayer, need: this.need, lastShow: this.lastShow, resets: this.resets }); },
    restore(s) {
      const o = JSON.parse(s);
      // A game saved before the two for the crib were kept apart: they were in the crib until the show.
      if (!o.laid) { o.laid = [[], []]; if (!(o.need && o.need.type === 'next')) { o.laid = [o.crib.slice(0, 2), o.crib.slice(2)]; o.crib = []; } }
      if (!o.gone) o.gone = [false, false];
      if (!o.extra) o.extra = [];
      if (!o.n) { o.n = 2; o.sides = 2; } // a game saved when Cribbage was for two
      Object.assign(this, o);
    },
    // The Scribe's cards for the crib: the four it keeps should score well with any starter.
    aiDiscard(pl) {
      const h = this.hands[pl], q = h.length - 4, mine = this.sideOf(this.dealer) === this.sideOf(pl);
      if (LEVEL.name === 'gentle') { const a = h.slice().sort(() => Math.random() - 0.5); return a.slice(0, q); }
      let best = null, bv = -Infinity;
      const others = Array.from({ length: 52 }, (_, k) => k).filter(c => !h.includes(c));
      const lays = [];
      for (let i = 0; i < h.length; i++) { if (q === 1) lays.push([i]); else for (let j = i + 1; j < h.length; j++) lays.push([i, j]); }
      for (const ix of lays) {
        const keep = h.filter((_, k) => !ix.includes(k)), lay = ix.map(k => h[k]);
        let v;
        if (LEVEL.name === 'fair') v = crShow(keep, -1, false).total; // no starter: score what is held
        else { v = 0; for (const st of others) v += crShow(keep, st, false).total; v /= others.length; }
        // What the cards laid aside are worth in the crib: a pair, a fifteen or fives help whoever owns it.
        let c = lay.filter(x => crRank(x) === 4).length * 1.5;
        if (lay.length === 2) {
          if (crRank(lay[0]) === crRank(lay[1])) c += 2; if (crVal(lay[0]) + crVal(lay[1]) === 15) c += 2;
          if (Math.abs(crRank(lay[0]) - crRank(lay[1])) === 1) c += 0.8;
        }
        v += mine ? c : -c;
        if (v > bv) { bv = v; best = lay; }
      }
      return best;
    },
    // The Scribe's card in the play: take points, and avoid leaving 5 or 21 or an easy pair or run.
    aiCard(pl, ms) {
      if (ms.length === 1 || LEVEL.name === 'gentle') return ms[(Math.random() * ms.length) | 0];
      let best = ms[0], bv = -Infinity;
      for (const m of ms) {
        const seq = this.seq.concat([m.c]), count = this.count + crVal(m.c);
        let v = crPeg(seq, count).pts * 10;
        if (LEVEL.name === 'sharp') {
          if (count === 5 || count === 21) v -= 6;
          if (count < 31 && 31 - count <= 10) v -= 1; // leaves the other a likely 31
          if (count < 15 && count + 10 >= 15 && count !== 5) v -= 1.5;
          if (this.seq.length === 0 && crVal(m.c) < 5) v += 2; // a low lead cannot be made fifteen
          if (this.hands[pl].some(x => x !== m.c && crRank(x) === crRank(m.c))) v += 0.8; // a pair in hand can answer a pair
          v += crVal(m.c) * 0.05;
        } else if (count === 5 || count === 21) v -= 3;
        if (v > bv) { bv = v; best = m; }
      }
      return best;
    },
    aiPlan(pl) {
      const plan = [], snap = this.snapshot();
      for (let k = 0; k < 20 && this.over < 0 && this.need.pl === pl; k++) {
        const ms = this.legal(pl); if (!ms.length) break;
        const lay = ms[0].kind === 'discard' ? this.aiDiscard(pl) : null;
        const m = ms[0].kind === 'play' ? this.aiCard(pl, ms) : lay ? ms.find(x => x.c === lay[0]) : ms[0];
        plan.push(m); this.apply(m);
        if (m.kind === 'next') break; // a new deal: what comes of it is not known until it is dealt
      }
      this.restore(snap);
      return plan;
    },
  };

  /* -------------------------------------------------------------- Morabaraba
   * The morris board with diagonals joining the corners of the three squares,
   * and twelve cows a side. The diagonals are lines of the board: they carry moves and make mills. */
  const MB_ADJ = MORRIS_ADJ.map(a => a.slice());
  for (const k of [0, 2, 4, 6]) { MB_ADJ[k].push(k + 8); MB_ADJ[k + 8].push(k, k + 16); MB_ADJ[k + 16].push(k + 8); }
  const MB_MILLS = MORRIS_MILLS.concat([0, 2, 4, 6].map(k => [k, k + 8, k + 16]));
  const MORABARABA = Object.assign({}, MORRIS, {
    id: 'morabaraba', name: 'Morabaraba', N: 12, ADJ: MB_ADJ, MILLS: MB_MILLS,
    rules: [
      'Take turns placing your twelve cows on empty points. You play the pale cows and go first.',
      'Three of your cows in a row along any line, the diagonals included, make a mill. Each new mill lets you shoot one of the Scribe\'s cows. Cows in a mill are safe unless every one of them is in a mill.',
      'Once every cow is placed, move one cow along a line to a neighbouring empty point.',
      'A player down to three cows may fly them to any empty point.',
      'You lose when you have two cows left or cannot move. If both sides are down to three and no cow is shot in ten moves each, the game is drawn.'
    ],
    source: 'Morabaraba as Mind Sports South Africa plays it, on the board with diagonals, without the rule that stops a broken mill being remade at once.',
    result(pl) {
      for (const p of [0, 1]) if (this.count(p) < 3) return { winner: 1 - p, text: p === 0 ? 'You are down to two cows.' : 'The Scribe is down to two cows.' };
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no legal move.' : 'The Scribe has no legal move.' };
      if (this.count(0) === 3 && this.count(1) === 3 && !this.hand[0] && !this.hand[1] && this.quiet >= 20) return { winner: -1, text: 'Three cows each and no shot in ten moves. The game is drawn.' };
      if (this.quiet >= 160) return { winner: -1, text: 'A long stretch with no shots. The game is drawn.' };
      return null;
    },
  });
  MORABARABA.apply = function (m) {
    const r = MORRIS.apply.call(this, m);
    if (m.type === 'remove') r.note = m.pl === 0 ? 'You shoot one of the Scribe\'s cows.' : 'The Scribe shoots one of your cows.';
    return r;
  };

  /* -------------------------------------------------------------------- Ludo
   * The cross of 52 squares on a 15 x 15 grid. Square k of the track lies at LD_TRACK[k] (x right,
   * y away from the visitor); each colour starts at its own square and runs 51 squares round,
   * then five up its home column and into the centre. Position: -1 in the yard, 0-50 on the track
   * (counted from that colour's start), 51-55 the home column, 56 home. */
  const LD_TRACK = (() => {
    const t = [], seg = (x0, y0, dx, dy, n) => { for (let k = 0; k < n; k++) t.push([x0 + dx * k, y0 + dy * k]); };
    seg(1, 6, 1, 0, 5); seg(6, 5, 0, -1, 6); t.push([7, 0]); seg(8, 0, 0, 1, 6); seg(9, 6, 1, 0, 6); t.push([14, 7]);
    seg(14, 8, -1, 0, 6); seg(8, 9, 0, 1, 6); t.push([7, 14]); seg(6, 14, 0, -1, 6); seg(5, 8, -1, 0, 6); t.push([0, 7]); t.push([0, 6]);
    return t;
  })();
  const LD_START = [0, 26];
  const LD_COLOURS = ['Red', 'Green', 'Yellow', 'Blue']; // the four corners, clockwise from yours
  const LUDO = {
    ...PLAYERS, maxPlayers: 4,
    id: 'ludo', name: 'Ludo', dice: true, oneDie: true, pipDice: true, autoMove: true, first: 0, N: 4, TRACK: LD_TRACK, START: LD_START,
    extraNote: 'A six: throw again.',
    rules: [
      'You play red. With two players the other plays yellow, from the opposite corner; with three or four, green, yellow and blue follow clockwise. Each player has four tokens in a yard. You throw first.',
      'Throw one die. A six brings a token out onto your starting square, or moves one six squares, and earns another throw.',
      'Tokens run once round the board, clockwise, then turn up your own coloured column to the centre. You need the exact throw to finish.',
      'Land on another player\'s token and it goes back to its yard. Your home column is safe from capture.',
      'The first to bring all four tokens home wins. If no token can move, the turn passes.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'Ludo as patented in England in 1896, with the common rules: a six to come out, a six to throw again, capture by landing, and an exact throw home.',
    init() {
      this.n = this.playerCount();
      this.quad = this.n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, this.n); // the corner each seat plays from
      this.colours = this.quad.map(q => LD_COLOURS[q]);
      this.pos = this.seatList().map(() => [-1, -1, -1, -1]); this.ply = 0;
    },
    start(pl) { return 13 * (this.quad ? this.quad[pl] : pl ? 2 : 0); },
    roll() { const v = 1 + ((Math.random() * 6) | 0); return { value: v, faces: [v] }; },
    abs(pl, rel) { return rel < 0 || rel > 50 ? -1 : (rel + this.start(pl)) % 52; },
    legal(pl, value) {
      const out = [];
      this.pos[pl].forEach((rel, k) => {
        if (rel === 56) return;
        if (rel < 0) { if (value === 6) out.push({ pl, k, from: -1, to: 0 }); return; }
        if (rel + value <= 56) out.push({ pl, k, from: rel, to: rel + value });
      });
      // Tokens of one colour on one square move the same way: offer one of them.
      const seen = new Set();
      return out.filter(m => { const key = m.from + ':' + m.to; if (seen.has(key)) return false; seen.add(key); return true; });
    },
    steps(m) { if (m.from < 0) return [0]; return Array.from({ length: m.to - m.from }, (_, i) => m.from + i + 1); },
    apply(m) {
      const pl = m.pl; this.pos[pl][m.k] = m.to; this.ply++;
      const caps = [], hit = [], a = this.abs(pl, m.to);
      if (a >= 0) for (const o of this.others(pl)) this.pos[o].forEach((rel, k) => { if (this.abs(o, rel) === a) { this.pos[o][k] = -1; caps.push(k); hit.push([o, k]); } });
      let note = '';
      if (m.from < 0) note = this.names ? `${this.whose(pl)} token comes out.`.replace(/^Your token/, 'A token') : pl === 0 ? 'A token comes out.' : 'A Scribe token comes out.';
      if (hit.length && this.names) {
        const o = hit[0][0], n = hit.filter(h => h[0] === o).length, more = hit.some(h => h[0] !== o);
        note = `${this.who(pl)} ${this.v(pl, 'send')} ${more ? `${hit.length} tokens` : n > 1 ? `${n} of ${this.whose(o, true)} tokens` : `one of ${this.whose(o, true)} tokens`} back to ${more ? 'their yards' : this.who(o) === 'You' ? 'your yard' : 'its yard'}.`;
      } else if (caps.length) note = pl === 0 ? `You send ${caps.length > 1 ? caps.length + ' Scribe tokens' : 'a Scribe token'} back to its yard.` : `The Scribe sends ${caps.length > 1 ? caps.length + ' of your tokens' : 'one of your tokens'} back to your yard.`;
      if (m.to === 56) note = this.names ? `${this.whose(pl)} token reaches home.`.replace(/^Your token/, 'A token') : pl === 0 ? 'A token reaches home.' : 'A Scribe token reaches home.';
      return { note, caps, hit };
    },
    extra(m, value) { return value === 6 && !this.done(m.pl); },
    done(pl) { return this.pos[pl].every(r => r === 56); },
    home(pl) { return this.pos[pl].filter(r => r === 56).length; },
    winText(pl) { return this.names ? (this.who(pl) === 'You' ? 'All four of your tokens are home.' : `All four of ${this.whose(pl, true)} tokens are home.`) : pl === 0 ? 'All four of your tokens are home.' : 'All four Scribe tokens are home.'; },
    snapshot() { return this.pos.map(a => a.slice()); },
    restore(s) { this.pos = s.map(a => a.slice()); },
    // How many enemy tokens could reach this square with one throw.
    danger(pl, rel) {
      if (rel < 1 || rel > 50) return 0;
      const a = this.abs(pl, rel); let d = 0;
      for (const o of this.others(pl)) for (const r of this.pos[o]) {
        if (r < 0 || r > 50) { if (r < 0 && a === this.start(o)) d += 0.3; continue; }
        const ea = this.abs(o, r), gap = (a - ea + 52) % 52;
        if (gap >= 1 && gap <= 6 && r + gap <= 50) d++;
      }
      return d;
    },
    aiPlan(pl, moves) {
      if (moves.length === 1 || LEVEL.name === 'gentle') return [moves[(Math.random() * moves.length) | 0]];
      const sharp = LEVEL.name === 'sharp';
      const val = m => {
        const s = this.snapshot(), r = this.apply(m); let v = 0;
        v += r.hit.length * (sharp ? 12 + 0.25 * r.hit.length : 10);
        if (m.from < 0) v += 8;
        if (m.to === 56) v += 9;
        if (m.to > 50 && m.from <= 50) v += 6;
        v += (m.to - Math.max(m.from, 0)) * 0.1;
        if (sharp) { v -= this.danger(pl, m.to) * 4 * (0.4 + m.to / 50); v += this.danger(pl, m.from) * 3 * (0.4 + m.from / 50); }
        this.restore(s); return v;
      };
      return [moves.reduce((a, b) => (val(b) > val(a) ? b : a))];
    },
  };

  /* ------------------------------------------------------------------ Janggi
   * Korean chess on 9 files x 10 rows, index r*9+c, row 0 nearest the visitor (Cho, blue).
   * Codes: 1 general, 2 guard, 3 elephant, 4 horse, 5 chariot, 6 cannon, 7 soldier; +8 for Han (the Scribe). */
  const JG_VAL = [0, 0, 3, 3, 5, 13, 7, 2];
  const jgPal = i => { const r = (i / 9) | 0, c = i % 9; return c >= 3 && c <= 5 && (r <= 2 || r >= 7); };
  // Palace diagonals: the corners join the centre.
  const JG_DIAG = (() => {
    const d = Array.from({ length: 90 }, () => []);
    for (const [r0, cr] of [[0, 1], [7, 8]]) {
      const ctr = cr * 9 + 4;
      for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const k = (cr + dr) * 9 + 4 + dc; d[ctr].push(k); d[k].push(ctr); }
    }
    return d;
  })();
  const JANGGI = {
    id: 'janggi', name: 'Janggi', dice: false, first: 0, VAL: JG_VAL,
    rules: [
      'You play Cho (blue) and move first. Checkmate Han\'s general to win. Pieces stand on the points, as in Chinese chess, but there is no river.',
      'General and guards: one step along the lines of their palace, diagonals included, never leaving it. Chariot: any distance in a straight line, and along the palace diagonals. Horse: one step straight then one diagonal, blocked by a piece on the first step. Elephant: one step straight then two diagonal, blocked by any piece on the way.',
      'Cannon: must jump over exactly one piece to move or to capture, landing anywhere beyond. It can neither jump over nor take another cannon. In a palace it may jump along a diagonal over the centre.',
      'Soldier: one step forward or sideways, and diagonally forward inside the enemy palace.',
      'You may pass instead of moving, unless you are in check. If the generals face each other on an open file and the next player does not block it, the game ends and is decided on points (chariot 13, cannon 7, horse 5, elephant 3, guard 3, soldier 2, and 1.5 to Han for moving second). Two passes in a row, or two hundred moves each, are decided the same way.'
    ],
    source: 'Janggi as played in Korea today, with the inner elephants setup for both sides and bikjang decided on points.',
    init() {
      const b = new Array(90).fill(0), back = [5, 4, 3, 2, 0, 2, 3, 4, 5];
      for (let c = 0; c < 9; c++) { b[c] = back[c]; if (back[c]) b[81 + c] = back[c] + 8; }
      b[13] = 1; b[76] = 9;
      for (const c of [1, 7]) { b[18 + c] = 6; b[63 + c] = 14; }
      for (const c of [0, 2, 4, 6, 8]) { b[27 + c] = 7; b[54 + c] = 15; }
      this.b = b; this.ply = 0; this.passes = 0; this.over = null;
    },
    side: v => (v ? (v > 8 ? 1 : 0) : -1),
    gen(pl) { return this.b.indexOf(pl ? 9 : 1); },
    facing() { const a = this.gen(0), b = this.gen(1); if (a < 0 || b < 0 || a % 9 !== b % 9) return false; for (let i = a + 9; i < b; i += 9) if (this.b[i]) return false; return true; },
    points(pl) { let s = pl ? 1.5 : 0; for (const v of this.b) if (v && this.side(v) === pl) s += JG_VAL[v & 7]; return s; },
    pseudo(pl) {
      const b = this.b, out = [];
      const own = j => b[j] && this.side(b[j]) === pl;
      const at = (r, c) => (r < 0 || r > 9 || c < 0 || c > 8 ? -1 : r * 9 + c);
      for (let i = 0; i < 90; i++) {
        const v = b[i]; if (!v || this.side(v) !== pl) continue;
        const t = v & 7, r = (i / 9) | 0, c = i % 9, add = j => { if (j >= 0 && !own(j)) out.push({ pl, from: i, to: j }); };
        if (t === 1 || t === 2) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(r + dr, c + dc); if (j >= 0 && jgPal(j) && (r <= 2) === (((j / 9) | 0) <= 2)) add(j); }
          for (const j of JG_DIAG[i]) add(j);
        } else if (t === 4 || t === 3) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const s1 = at(r + dr, c + dc); if (s1 < 0 || b[s1]) continue;
            for (const side of [-1, 1]) {
              const ddr = dr || side, ddc = dc || side;
              if (t === 4) add(at(r + dr + ddr, c + dc + ddc));
              else { const s2 = at(r + dr + ddr, c + dc + ddc); if (s2 < 0 || b[s2]) continue; add(at(r + dr + 2 * ddr, c + dc + 2 * ddc)); }
            }
          }
        } else if (t === 5) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let rr = r + dr, cc = c + dc; for (;;) { const j = at(rr, cc); if (j < 0) break; add(j); if (b[j]) break; rr += dr; cc += dc; } }
          for (const j of JG_DIAG[i]) { add(j); if (!b[j] && JG_DIAG[j].length === 4) { const far = 2 * j - i; add(far); } }
        } else if (t === 6) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            let rr = r + dr, cc = c + dc, screen = false;
            for (;;) {
              const j = at(rr, cc); if (j < 0) break;
              if (!screen) { if (b[j]) { if ((b[j] & 7) === 6) break; screen = true; } }
              else { if (b[j]) { if ((b[j] & 7) !== 6) add(j); break; } add(j); }
              rr += dr; cc += dc;
            }
          }
          for (const j of JG_DIAG[i]) { if (JG_DIAG[j].length !== 4 || !b[j] || (b[j] & 7) === 6) continue; const far = 2 * j - i; if (!b[far] || ((b[far] & 7) !== 6 && !own(far))) add(far); }
        } else if (t === 7) {
          const f = pl === 0 ? 1 : -1;
          add(at(r + f, c)); add(at(r, c - 1)); add(at(r, c + 1));
          for (const j of JG_DIAG[i]) if (((j / 9) | 0) - r === f && jgPal(i)) add(j);
        }
      }
      return out;
    },
    attacked(pl) { // is pl's general attacked?
      const g = this.gen(pl); if (g < 0) return true;
      return this.pseudo(1 - pl).some(m => m.to === g);
    },
    legal(pl) {
      if (this.over) return [];
      const out = this.pseudo(pl).filter(m => { const s = this.snapshot(); this.move(m); const ok = !this.attacked(pl); this.restore(s); return ok; });
      if (!this.attacked(pl)) out.push({ pl, pass: true, label: 'Pass' });
      return out;
    },
    move(m) { if (!m.pass) { this.b[m.to] = this.b[m.from]; this.b[m.from] = 0; } this.ply++; },
    apply(m) {
      const before = this.facing(), cap = m.pass ? 0 : this.b[m.to];
      this.move(m);
      this.passes = m.pass ? this.passes + 1 : 0;
      let note = m.pass ? (m.pl === 0 ? 'You pass.' : 'The Scribe passes.') : '';
      const byPoints = why => { const a = this.points(0), b = this.points(1); this.over = { winner: a > b ? 0 : 1, text: `${why} On points: you ${a}, the Scribe ${b}.` }; };
      if (before && this.facing()) byPoints('The generals face each other and no one blocked them (bikjang).');
      else if (this.passes >= 2) byPoints('Both sides passed.');
      else if (this.ply >= 400) byPoints('Two hundred moves each.');
      else if (this.facing()) note = (note ? note + ' ' : '') + (m.pl === 0 ? 'Bikjang: the generals face each other. The Scribe must block, or the game goes to points.' : 'Bikjang: the generals face each other. Block the file, or the game goes to points.');
      else if (this.attacked(1 - m.pl)) note = (note ? note + ' ' : '') + (m.pl === 0 ? 'Janggun! Check.' : 'Janggun! Your general is in check.');
      return { note, caps: cap ? [m.to] : [] };
    },
    result(pl) {
      if (this.over) return this.over;
      const ms = this.legal(pl);
      if (ms.length === 1 && ms[0].pass && this.attacked(pl)) return { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate.' };
      if (!ms.length) return { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.passes, this.over]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; this.passes = s[2]; this.over = s[3]; },
    turns(pl) {
      const all = this.legal(pl), moves = all.filter(m => !m.pass || this.passes === 0), ms = moves.length ? moves : all; // a pass after a pass only when nothing else is legal
      const val = m => (m.pass ? -5 : this.b[m.to] ? 10 * JG_VAL[this.b[m.to] & 7] - JG_VAL[this.b[m.from] & 7] : 0);
      ms.sort((a, b) => val(b) - val(a));
      return ms.map(m => [m]);
    },
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : -1000 - depth;
      const ms = this.legal(pl);
      if (!ms.length || (ms.length === 1 && ms[0].pass && this.attacked(pl))) return -1000 - depth;
      return null;
    },
    evaluate(pl) {
      let s = this.points(pl) - this.points(1 - pl);
      for (let i = 0; i < 90; i++) { const v = this.b[i]; if ((v & 7) === 7) { const p = this.side(v), r = (i / 9) | 0, adv = p === 0 ? r - 3 : 6 - r; s += (p === pl ? 1 : -1) * 0.15 * adv; } }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* ----------------------------------------------------------- Fox and Geese
   * The 33-point cross board: point (r, c) exists when r or c is 2, 3 or 4.
   * Lines run along rows and columns, and diagonally through the points whose
   * r + c is even. Index r*7+c (unused indexes are simply never occupied).
   * Player 0, the visitor, is the fox; player 1, the Scribe, has 15 geese that
   * start on the far side (rows 0-2) and may never move back toward it. */
  const FG_ON = (r, c) => r >= 0 && r < 7 && c >= 0 && c < 7 && ((r >= 2 && r <= 4) || (c >= 2 && c <= 4));
  const FG_POINTS = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (FG_ON(r, c)) FG_POINTS.push(r * 7 + c);
  const FG_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // Rule choices, kept as data so they can be tuned and tested: whether the board
  // has diagonal lines, whether geese may step sideways, and where they start.
  const FOXGEESE = {
    id: 'foxgeese', name: 'Fox and Geese', dice: false, first: 1, FOX_WINS_AT: 6,
    STALL: 40, // plies without a goose advancing or a capture before the fox escapes
    variant: { diagonals: false, sideways: true, start: [2, 3, 4, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20] },
    line(r, c, dr, dc) { return !(dr && dc) || (this.variant.diagonals && (r + c) % 2 === 0); },
    get GEESE() { return this.variant.start.length; },
    rules: [
      'You are the fox. The Scribe has thirteen geese and moves first.',
      'Each turn, move one piece along a line, across or up and down the board, to the next empty point. The fox may go any way; geese may go forward or sideways, never back.',
      'The fox captures by jumping a goose to the empty point just beyond it, and may keep jumping in one turn. Geese cannot capture.',
      'The geese win by penning the fox in so it cannot move.',
      'The fox wins by thinning the flock to six geese or fewer, or by leaving the geese with no move.',
      'House rule: if the geese go twenty moves without moving forward or losing a goose, the fox slips away and wins.'
    ],
    source: 'A common English form of the game, on the plain cross board. Medieval versions varied in the number of geese, in the lines on the board and in whether geese could move backwards. The twenty-move rule is ours, so games end.',
    init() {
      this.b = Array(49).fill(0);
      this.variant.start.forEach(i => { this.b[i] = 2; });
      this.b[24] = 1; // the fox starts in the centre
      this.ply = 0; this.stall = 0;
    },
    fox() { return this.b.indexOf(1); },
    geese() { let n = 0; for (const v of this.b) if (v === 2) n++; return n; },
    foxMoves() {
      const f = this.fox(); if (f < 0) return [];
      const out = [], r0 = (f / 7) | 0, c0 = f % 7;
      for (const [dr, dc] of FG_DIRS) {
        if (!this.line(r0, c0, dr, dc)) continue;
        const r = r0 + dr, c = c0 + dc;
        if (FG_ON(r, c) && !this.b[r * 7 + c]) out.push({ pl: 0, from: f, to: r * 7 + c, path: [r * 7 + c], caps: [] });
      }
      // Jump chains. Every stopping point along a chain is a legal move of its own.
      const seen = new Set();
      const jump = (at, path, caps) => {
        const r1 = (at / 7) | 0, c1 = at % 7;
        for (const [dr, dc] of FG_DIRS) {
          if (!this.line(r1, c1, dr, dc)) continue;
          const mr = r1 + dr, mc = c1 + dc, lr = r1 + 2 * dr, lc = c1 + 2 * dc;
          if (!FG_ON(mr, mc) || !FG_ON(lr, lc)) continue;
          const mid = mr * 7 + mc, land = lr * 7 + lc;
          if (this.b[mid] !== 2 || caps.includes(mid)) continue;
          if (this.b[land] && land !== f) continue;
          const np = path.concat([land]), nc = caps.concat([mid]);
          const key = land + ':' + nc.slice().sort((a, b) => a - b).join(',');
          if (seen.has(key)) continue; seen.add(key);
          out.push({ pl: 0, from: f, to: land, path: np, caps: nc });
          jump(land, np, nc);
        }
      };
      jump(f, [], []);
      // Where two chains end on the same point, offer the one that takes more geese.
      const best = new Map();
      for (const m of out) { const k = m.to, b = best.get(k); if (!b || m.caps.length > b.caps.length) best.set(k, m); }
      return [...best.values()];
    },
    geeseMoves() {
      const out = [];
      for (const i of FG_POINTS) {
        if (this.b[i] !== 2) continue;
        const r0 = (i / 7) | 0, c0 = i % 7;
        for (const [dr, dc] of FG_DIRS) {
          if (dr < 0 || (!dr && !this.variant.sideways) || !this.line(r0, c0, dr, dc)) continue; // never back toward the far side
          const r = r0 + dr, c = c0 + dc;
          if (FG_ON(r, c) && !this.b[r * 7 + c]) out.push({ pl: 1, from: i, to: r * 7 + c, path: [r * 7 + c], caps: [] });
        }
      }
      return out;
    },
    legal(pl) { return pl === 0 ? this.foxMoves() : this.geeseMoves(); },
    apply(m) {
      const v = this.b[m.from]; this.b[m.from] = 0;
      for (const c of m.caps) this.b[c] = 0;
      this.b[m.to] = v; this.ply++;
      const n = m.caps.length;
      const advanced = m.pl === 1 && ((m.to / 7) | 0) > ((m.from / 7) | 0);
      this.stall = n || advanced ? 0 : this.stall + 1;
      return { caps: m.caps.slice(), note: n ? (n > 1 ? `The fox takes ${n} geese.` : 'The fox takes a goose.') : '' };
    },
    result(pl) {
      if (this.geese() <= this.FOX_WINS_AT) return { winner: 0, text: `Only ${this.geese()} geese are left, too few to pen the fox.` };
      if (pl === 0 && !this.foxMoves().length) return { winner: 1, text: 'The geese have penned the fox in.' };
      if (pl === 1 && !this.geeseMoves().length) return { winner: 0, text: 'The geese have no move left.' };
      if (this.stall >= this.STALL) return { winner: 0, text: 'The geese stopped advancing, and the fox slipped away.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.stall]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; this.stall = s[2]; },
    turns(pl) {
      // Captures first for the fox; forward steps first for the geese, so alpha-beta prunes more.
      const key = m => m.caps.length * 10 + (m.pl === 1 ? ((m.to / 7) | 0) - ((m.from / 7) | 0) : 0);
      return this.legal(pl).sort((a, b) => key(b) - key(a)).map(m => [m]);
    },
    terminal(pl, depth) {
      const r = this.result(pl);
      if (!r) return null;
      return r.winner === pl ? 1000 + depth : -1000 - depth;
    },
    // How many empty points the fox could walk to without jumping: the space the geese must close.
    room() {
      const f = this.fox(); if (f < 0) return 0;
      const seen = new Set([f]), q = [f];
      while (q.length) {
        const at = q.pop(), r0 = (at / 7) | 0, c0 = at % 7;
        for (const [dr, dc] of FG_DIRS) {
          if (!this.line(r0, c0, dr, dc)) continue;
          const r = r0 + dr, c = c0 + dc, j = r * 7 + c;
          if (FG_ON(r, c) && !this.b[j] && !seen.has(j)) { seen.add(j); q.push(j); }
        }
      }
      return seen.size - 1;
    },
    evaluate(pl) {
      const moves = this.foxMoves(), jumps = moves.filter(m => m.caps.length).length;
      let geeseAdvance = 0; for (const i of FG_POINTS) if (this.b[i] === 2) geeseAdvance += (i / 7) | 0;
      // Good for the fox: geese taken, room to roam, moves and jumps on offer.
      // Good for the geese: a flock that has advanced and boxed the fox in.
      const s = (this.GEESE - this.geese()) * 14 + this.room() * 0.9 + moves.length * 1.2 + jumps * 5 - geeseAdvance * 1.0;
      return pl === 0 ? s : -s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 6); },
  };

  /* --------------------------------------------------------------- Draughts
   * English draughts (checkers) on the 32 dark squares of an 8x8 board, index
   * r*8+c with (r + c) odd. Player 0, the visitor, starts on rows 0-2 and moves
   * up; player 1 starts on rows 5-7 and moves down. Values: 1 man, 2 king for
   * player 0; 3 man, 4 king for player 1. */
  const DR_DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const DRAUGHTS = {
    id: 'draughts', name: 'Draughts', dice: false, first: 0,
    rules: [
      'You play the dark pieces and move first. Pieces move one square diagonally forward, on the dark squares only.',
      'Capture by jumping an enemy piece diagonally into the empty square beyond. If you can capture, you must, and you keep jumping while you can.',
      'A piece that reaches the far row is crowned a king. Kings move and capture diagonally backwards as well as forwards.',
      'You win when the Scribe has no pieces left or no legal move. A long stretch with no capture or uncrowned move is a draw.'
    ],
    source: 'English draughts (checkers). Forced capture is first recorded in France around 1535.',
    init() {
      const b = Array(64).fill(0);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r <= 2) b[r * 8 + c] = 1; else if (r >= 5) b[r * 8 + c] = 3; }
      this.b = b; this.quiet = 0; this.ply = 0;
    },
    owner: v => (v >= 3 ? 1 : 0),
    king: v => v === 2 || v === 4,
    count(pl) { let n = 0; for (const v of this.b) if (v && this.owner(v) === pl) n++; return n; },
    dirs(v) { if (this.king(v)) return DR_DIAG; return this.owner(v) === 0 ? DR_DIAG.slice(0, 2) : DR_DIAG.slice(2); },
    lastRow(pl) { return pl === 0 ? 7 : 0; },
    captures(pl) {
      const out = [];
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v || this.owner(v) !== pl) continue;
        const walk = (at, path, caps) => {
          const r = at >> 3, c = at & 7; let extended = false;
          for (const [dr, dc] of this.dirs(v)) {
            const mr = r + dr, mc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc;
            if (lr < 0 || lr > 7 || lc < 0 || lc > 7) continue;
            const mid = mr * 8 + mc, land = lr * 8 + lc, mv = this.b[mid];
            if (!mv || this.owner(mv) === pl || caps.includes(mid)) continue;
            if (this.b[land] && land !== i) continue;
            extended = true;
            const np = path.concat([land]), nc = caps.concat([mid]);
            // A man crowned by a capture stops there.
            if (!this.king(v) && lr === this.lastRow(pl)) out.push({ pl, from: i, to: land, path: np, caps: nc, crown: true });
            else walk(land, np, nc);
          }
          if (!extended && caps.length) out.push({ pl, from: i, to: at, path, caps, crown: false });
        };
        walk(i, [], []);
      }
      return out;
    },
    legal(pl) {
      const caps = this.captures(pl);
      if (caps.length) return caps;
      const out = [];
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v || this.owner(v) !== pl) continue;
        const r = i >> 3, c = i & 7;
        for (const [dr, dc] of this.dirs(v)) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7 || this.b[nr * 8 + nc]) continue;
          out.push({ pl, from: i, to: nr * 8 + nc, path: [nr * 8 + nc], caps: [], crown: !this.king(v) && nr === this.lastRow(pl) });
        }
      }
      return out;
    },
    apply(m) {
      const v = this.b[m.from]; this.b[m.from] = 0;
      for (const c of m.caps) this.b[c] = 0;
      this.b[m.to] = m.crown ? (m.pl === 0 ? 2 : 4) : v;
      this.quiet = m.caps.length || !this.king(v) ? 0 : this.quiet + 1; this.ply++;
      const parts = [];
      if (m.caps.length) parts.push(m.pl === 0 ? `You take ${m.caps.length > 1 ? m.caps.length + ' pieces' : 'a piece'}.` : `The Scribe takes ${m.caps.length > 1 ? m.caps.length + ' of your pieces' : 'one of your pieces'}.`);
      if (m.crown) parts.push(m.pl === 0 ? 'Your piece is crowned.' : 'The Scribe crowns a piece.');
      return { caps: m.caps.slice(), note: parts.join(' ') };
    },
    result(pl) {
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? (this.count(0) ? 'You have no legal move.' : 'All your pieces are gone.') : (this.count(1) ? 'The Scribe has no legal move.' : 'You have taken every one of the Scribe\'s pieces.') };
      if (this.quiet >= 80) return { winner: -1, text: 'Forty moves each with no capture or uncrowned move. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; },
    turns(pl) { return this.legal(pl).sort((a, b) => b.caps.length - a.caps.length).map(m => [m]); },
    terminal(pl, depth) {
      if (!this.legal(pl).length) return -1000 - depth;
      if (this.quiet >= 80) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = this.owner(v), r = i >> 3, c = i & 7;
        let val = this.king(v) ? 1.6 : 1 + 0.04 * (o === 0 ? r : 7 - r);
        if (c >= 2 && c <= 5 && r >= 2 && r <= 5) val += 0.05;
        if (!this.king(v) && r === (o === 0 ? 0 : 7)) val += 0.06; // guarding the back row
        s += o === pl ? val : -val;
      }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 8); },
  };

  /* ------------------------------------------------------- Game of the Goose
   * A race along a spiral of 63 squares with two dice. Each player has one
   * piece; pos[pl][0] is its square (0 = not yet on the board). */
  const GOOSE_SQ = new Set([5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59]);
  const GOOSE = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Gold', 'Silver', 'Red', 'Green'],
    id: 'goose', name: 'The Game of the Goose', dice: true, pipDice: true, autoMove: true, first: 0, N: 1,
    sides: ['gold piece', 'silver piece'],
    rules: [
      'Throw two dice and move your piece that many squares along the spiral. The first to land exactly on 63 wins; overshoot and you bounce back.',
      'Land on a goose and you fly on again by the same throw.',
      'Throwing 9 from the start would ride the geese all the way home, so 6 and 3 takes you to 26 and 5 and 4 to 53 instead.',
      'The Bridge (6) carries you to 12. The Maze (42) sends you back to 39. Death (58) sends you back to the start.',
      'The Inn (19) costs one turn, the Well (31) two and the Prison (52) three.',
      'Land on another player\'s square and you swap places with them.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'The traditional squares. In the old game the Well and the Prison held a player until someone else landed there; here they cost a set number of turns instead.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.pos = this.seatList().map(() => [0]); this.skip = this.seatList().map(() => 0); this.fresh = this.seatList().map(() => true);
    },
    roll() { const a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0); return { faces: [a, b], value: a + b }; },
    skipTurn(pl) {
      if (!this.skip[pl]) return '';
      this.skip[pl]--;
      const where = this.pos[pl][0] === 19 ? 'the Inn' : this.pos[pl][0] === 31 ? 'the Well' : 'the Prison';
      return `${this.who(pl)} ${this.v(pl, 'are', 'is')} still in ${where} and ${this.v(pl, 'miss this turn', 'misses a turn')}.`;
    },
    plan(pl, roll) {
      const from = this.pos[pl][0], v = roll.value, notes = [], path = [];
      const you = this.whom(pl), miss = n => (this.who(pl) === 'You' ? `miss ${n}` : `${you} misses ${n}`);
      let at = from, dir = 1;
      const walk = n => {
        for (let k = 0; k < n; k++) {
          if (at === 63) dir = -1;
          at += dir; path.push(at);
        }
      };
      let skip = 0;
      // With a goose every nine squares, a 9 from the start would fly all the way home,
      // so the old rules send it to 26 or 53 instead, whenever the piece is at the start.
      if (from === 0 && roll.faces.includes(6) && roll.faces.includes(3)) { at = 26; path.push(26); notes.push('6 and 3 from the start: straight to 26.'); }
      else if (from === 0 && roll.faces.includes(5) && roll.faces.includes(4)) { at = 53; path.push(53); notes.push('5 and 4 from the start: straight to 53.'); }
      else {
        walk(v);
        for (let guard = 0; GOOSE_SQ.has(at) && guard < 10; guard++) { notes.push('A goose! On again by ' + v + '.'); walk(v); }
      }
      if (at === 6) { at = 12; path.push(12); notes.push(`The Bridge carries ${you} to 12.`); }
      else if (at === 42) { at = 39; path.push(39); notes.push('Lost in the Maze: back to 39.'); }
      else if (at === 58) { at = 0; path.push(0); notes.push('Death! Back to the start.'); }
      else if (at === 19) { skip = 1; notes.push(`A night at the Inn: ${miss('a turn')}.`); }
      else if (at === 31) { skip = 2; notes.push(`Down the Well: ${miss('two turns')}.`); }
      else if (at === 52) { skip = 3; notes.push(`Into the Prison: ${miss('three turns')}.`); }
      else if (at === 63) notes.push(this.who(pl) === 'You' ? 'Home to the garden at 63!' : `${this.who(pl)} reaches 63.`);
      const opp = at > 0 && at < 63 ? this.others(pl).find(o => this.pos[o][0] === at) : undefined, swap = opp !== undefined;
      if (swap) notes.push(`${this.who(pl)} ${this.v(pl, 'land')} on ${this.whom(opp)} and ${this.who(pl) === 'You' || this.who(opp) === 'You' ? 'you swap' : 'they swap'} places.`);
      return { pl, i: 0, from, to: at, path, skip, swap, opp, notes };
    },
    legal(pl, value, roll) { return [this.plan(pl, roll || { faces: [value, 0], value })]; },
    steps(m) { return m.path; },
    apply(m) {
      const opp = m.opp !== undefined ? m.opp : 1 - m.pl;
      this.pos[m.pl][0] = m.to; this.fresh[m.pl] = false; this.skip[m.pl] = m.skip;
      const moved = [];
      if (m.swap) { this.pos[opp][0] = m.from; moved.push({ pl: opp, i: 0 }); }
      return { moved, note: m.notes.join(' ') };
    },
    extra() { return false; },
    extraNote: '',
    done(pl) { return this.pos[pl][0] === 63; },
    home(pl) { return this.pos[pl][0] === 63 ? 1 : 0; },
    ai(moves) { return moves[0]; },
    aiPlan(pl, moves) { return [moves[0]]; },
  };

  /* ----------------------------------------------------------------- Reversi
   * 8x8, index r*8+c with row 0 nearest the visitor. 0 empty, 1 the visitor's
   * dark discs, 2 the Scribe's light discs. Dark moves first. */
  const RV_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const RV_W = [
    100, -20, 10, 5, 5, 10, -20, 100,
    -20, -50, -2, -2, -2, -2, -50, -20,
    10, -2, 1, 1, 1, 1, -2, 10,
    5, -2, 1, 0, 0, 1, -2, 5,
    5, -2, 1, 0, 0, 1, -2, 5,
    10, -2, 1, 1, 1, 1, -2, 10,
    -20, -50, -2, -2, -2, -2, -50, -20,
    100, -20, 10, 5, 5, 10, -20, 100,
  ];
  const REVERSI = {
    id: 'reversi', name: 'Reversi', dice: false, first: 0,
    rules: [
      'You play the dark discs and move first.',
      'Place a disc so that it traps a straight line of the Scribe\'s discs, across, up or down, or diagonally, between your new disc and one of yours. Every trapped disc flips to your colour.',
      'A move must flip at least one disc. If you cannot move, you pass.',
      'The game ends when neither player can move. Whoever has more discs showing wins.'
    ],
    source: 'The standard rules, starting from the four centre discs as Othello (1971) made standard. Early reversi began with an empty board.',
    init() {
      const b = Array(64).fill(0);
      b[3 * 8 + 3] = 2; b[4 * 8 + 4] = 2; b[3 * 8 + 4] = 1; b[4 * 8 + 3] = 1;
      this.b = b;
    },
    count(pl) { const v = pl + 1; let n = 0; for (const x of this.b) if (x === v) n++; return n; },
    flips(pl, i) {
      if (this.b[i]) return [];
      const me = pl + 1, them = 2 - pl, r0 = i >> 3, c0 = i & 7, out = [];
      for (const [dr, dc] of RV_DIRS) {
        const line = []; let r = r0 + dr, c = c0 + dc;
        while (r >= 0 && r < 8 && c >= 0 && c < 8 && this.b[r * 8 + c] === them) { line.push(r * 8 + c); r += dr; c += dc; }
        if (line.length && r >= 0 && r < 8 && c >= 0 && c < 8 && this.b[r * 8 + c] === me) out.push(...line);
      }
      return out;
    },
    legal(pl) {
      const out = [];
      for (let i = 0; i < 64; i++) { const f = this.flips(pl, i); if (f.length) out.push({ pl, at: i, flips: f }); }
      return out;
    },
    apply(m) {
      if (m.pass) return { note: '' };
      this.b[m.at] = m.pl + 1;
      for (const f of m.flips) this.b[f] = m.pl + 1;
      const n = m.flips.length;
      return { note: m.pl === 0 ? `You flip ${n} disc${n === 1 ? '' : 's'}.` : (n === 1 ? 'The Scribe flips one of your discs.' : `The Scribe flips ${n} of your discs.`) };
    },
    skipTurn(pl) {
      if (this.legal(pl).length || !this.legal(1 - pl).length) return '';
      return pl === 0 ? 'You have no move that flips a disc, so you pass.' : 'The Scribe has no move that flips a disc, and passes.';
    },
    result() {
      if (this.legal(0).length || this.legal(1).length) return null;
      const a = this.count(0), b = this.count(1);
      return { winner: a > b ? 0 : b > a ? 1 : -1, text: a === b ? `${a} discs each. The game is drawn.` : `Final count: you ${a}, the Scribe ${b}.` };
    },
    snapshot() { return this.b.slice(); },
    restore(s) { this.b = s.slice(); },
    turns(pl) {
      const ms = this.legal(pl);
      if (!ms.length) return [[{ pl, pass: true }]];
      return ms.sort((x, y) => RV_W[y.at] - RV_W[x.at]).map(m => [m]);
    },
    terminal(pl, depth) {
      if (this.legal(0).length || this.legal(1).length) return null;
      const d = this.count(pl) - this.count(1 - pl);
      return d > 0 ? 1000 + d : d < 0 ? -1000 + d : 0;
    },
    evaluate(pl) {
      const me = pl + 1, them = 2 - pl;
      let empty = 0, pos = 0, discs = 0;
      for (let i = 0; i < 64; i++) {
        const v = this.b[i];
        if (!v) { empty++; continue; }
        // Squares next to a corner stop being dangerous once the corner is taken.
        let w = RV_W[i];
        if (w < 0) { const r = i >> 3, c = i & 7, cr = r < 4 ? 0 : 7, cc = c < 4 ? 0 : 7; if (this.b[cr * 8 + cc]) w = 4; }
        pos += v === me ? w : -w; discs += v === me ? 1 : -1;
      }
      if (empty <= 10) return discs * 10 + pos * 0.2;
      return pos + (this.legal(pl).length - this.legal(1 - pl).length) * 4;
    },
    aiPlan(pl, depth) {
      // Gentle is a beginner opponent: choose any legal move instead of searching.
      // Explicit depths still use the search, so tactical tests keep working.
      if (LEVEL.name === 'gentle' && !depth) {
        const moves = this.legal(pl);
        if (moves.length) return [moves[(Math.random() * moves.length) | 0]];
      }
      return bestPlan(this, pl, depth, 6);
    },
  };

  /* --------------------------------------------------------------- Alquerque
   * Points of a 5 x 5 grid, index r*5+c, row 0 nearest the visitor. Lines run
   * across and up and down everywhere, and diagonally through the points where
   * r + c is even. b: 0 empty, 1 visitor, 2 Scribe. */
  const AQ_ADJ = Array.from({ length: 25 }, (_, i) => {
    const r = (i / 5) | 0, c = i % 5, out = [];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    if ((r + c) % 2 === 0) dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    for (const [dr, dc] of dirs) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 5 && cc >= 0 && cc < 5) out.push([dr, dc]); }
    return out;
  });
  const ALQUERQUE = {
    id: 'alquerque', name: 'Alquerque', dice: false, first: 0, ADJ: AQ_ADJ,
    rules: [
      'You play the dark pieces and move first. A piece moves along a line to the next point, if it is empty.',
      'Pieces never move backwards. A piece that reaches the far row may only move again to capture.',
      'Capture by jumping along a line over an enemy piece to the empty point beyond, in any direction. Keep jumping while you can. If you can capture, you must.',
      'You win when the Scribe has no pieces left, or none that can move.'
    ],
    source: 'The rules in Alfonso X\'s Libro de los juegos (1283) are incomplete; these follow R. C. Bell\'s widely used reconstruction, with compulsory capture instead of huffing.',
    init() {
      const b = Array(25).fill(0);
      for (let i = 0; i < 10; i++) { b[i] = 1; b[24 - i] = 2; }
      b[13] = 1; b[14] = 1; b[10] = 2; b[11] = 2;
      this.b = b; this.quiet = 0; this.ply = 0;
    },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    fwd: pl => (pl === 0 ? 1 : -1),
    captures(pl) {
      const out = [], me = pl + 1, them = 2 - pl;
      for (let i = 0; i < 25; i++) {
        if (this.b[i] !== me) continue;
        const walk = (at, path, caps) => {
          let extended = false; const r = (at / 5) | 0, c = at % 5;
          for (const [dr, dc] of AQ_ADJ[at]) {
            const lr = r + 2 * dr, lc = c + 2 * dc;
            if (lr < 0 || lr > 4 || lc < 0 || lc > 4) continue;
            const mid = (r + dr) * 5 + c + dc, land = lr * 5 + lc;
            if (this.b[mid] !== them || caps.includes(mid) || (this.b[land] && land !== i)) continue;
            extended = true;
            walk(land, path.concat([land]), caps.concat([mid]));
          }
          if (!extended && caps.length) out.push({ pl, from: i, to: at, path, caps });
        };
        walk(i, [], []);
      }
      return out;
    },
    legal(pl) {
      const caps = this.captures(pl);
      if (caps.length) return caps;
      const out = [], me = pl + 1, f = this.fwd(pl), back = pl === 0 ? 4 : 0;
      for (let i = 0; i < 25; i++) {
        if (this.b[i] !== me) continue;
        const r = (i / 5) | 0, c = i % 5;
        if (r === back) continue; // on the far row: captures only
        for (const [dr, dc] of AQ_ADJ[i]) {
          if (dr === -f) continue;
          const j = (r + dr) * 5 + c + dc;
          if (!this.b[j]) out.push({ pl, from: i, to: j, path: [j], caps: [] });
        }
      }
      return out;
    },
    apply(m) {
      const v = this.b[m.from]; this.b[m.from] = 0;
      for (const c of m.caps) this.b[c] = 0;
      this.b[m.to] = v; this.ply++;
      this.quiet = m.caps.length ? 0 : this.quiet + 1;
      const n = m.caps.length;
      return { caps: m.caps.slice(), note: !n ? '' : m.pl === 0 ? `You take ${n > 1 ? n + ' pieces' : 'a piece'}.` : `The Scribe takes ${n > 1 ? n + ' of your pieces' : 'one of your pieces'}.` };
    },
    result(pl) {
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? (this.count(0) ? 'None of your pieces can move.' : 'All your pieces are gone.') : (this.count(1) ? 'None of the Scribe\'s pieces can move.' : 'You have taken every one of the Scribe\'s pieces.') };
      if (this.quiet >= 60) return { winner: -1, text: 'Thirty moves each with no capture. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; },
    turns(pl) { return this.legal(pl).sort((a, b) => b.caps.length - a.caps.length).map(m => [m]); },
    terminal(pl, depth) {
      if (!this.legal(pl).length) return -1000 - depth;
      if (this.quiet >= 60) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 25; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = v - 1, r = (i / 5) | 0;
        // Pieces are worth most while they can still move; a piece pinned on the far row is nearly spent.
        let val = 1 + 0.03 * (o === 0 ? r : 4 - r);
        if (r === (o === 0 ? 4 : 0)) val -= 0.25;
        if (r === (o === 0 ? 0 : 4)) val += 0.05; // a back row guard
        s += o === pl ? val : -val;
      }
      return s * 10 + (this.legal(pl).length - this.legal(1 - pl).length) * 0.3;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 8); },
  };

  /* ------------------------------------------------------- Snakes and Ladders
   * The Indian game of knowledge (gyan chaupar, or moksha patam): a 100-square
   * track where virtues are ladders and vices are snakes. */
  const SL_LADDERS = { 12: [31, 'Faith'], 51: [68, 'Reliability'], 57: [83, 'Generosity'], 76: [91, 'Knowledge'], 78: [97, 'Asceticism'] };
  const SL_SNAKES = { 41: [20, 'Disobedience'], 52: [30, 'Theft'], 69: [47, 'Debt'], 73: [7, 'Murder'], 88: [46, 'Anger'], 99: [61, 'Lust'] };
  const SNAKES = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'snakes', name: 'Snakes and Ladders', dice: true, pipDice: true, oneDie: true, autoMove: true, first: 0, N: 1,
    LADDERS: SL_LADDERS, SNAKES: SL_SNAKES,
    rules: [
      'Throw the die and move your piece that many squares, along each row and up to the next.',
      'Land at the foot of a ladder, a virtue, and you climb it. Land on a snake\'s head, a vice, and you slide down to its tail.',
      'There are more snakes than ladders: the old boards taught that the way down is easier than the way up.',
      'The first to land exactly on 100, liberation, wins. A throw that would go past 100 is lost.'
    ],
    source: 'The squares of Faith (12), Disobedience (41), Reliability (51), Theft (52), Generosity (57), Debt (69), Murder (73), Knowledge (76), Asceticism (78) and Lust (99) follow an old Indian board. The snake of Anger at 88, and where each ladder and snake ends, are our own.',
    init() { this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n); this.pos = this.seatList().map(() => [0]); },
    roll() { const a = 1 + ((Math.random() * 6) | 0); return { faces: [a], value: a }; },
    plan(pl, roll) {
      const from = this.pos[pl][0], v = roll.value, notes = [], path = [];
      const you = this.who(pl);
      if (from + v > 100) {
        notes.push(`${you} ${this.v(pl, 'need', 'needs')} exactly ${100 - from}${this.who(pl) === 'You' ? ' to reach 100' : ''}.`);
        return { pl, i: 0, from, to: from, path, notes };
      }
      for (let k = from + 1; k <= from + v; k++) path.push(k);
      let at = from + v;
      if (SL_LADDERS[at]) { const [top, name] = SL_LADDERS[at]; notes.push(`${you} ${this.v(pl, 'climb')} the ladder of ${name} to ${top}.`); at = top; path.push(at); }
      else if (SL_SNAKES[at]) { const [tail, name] = SL_SNAKES[at]; notes.push(`The snake of ${name}! ${you} ${this.v(pl, 'slide')} down to ${tail}.`); at = tail; path.push(at); }
      if (at === 100) notes.push(`${you} ${this.v(pl, 'reach', 'reaches')} 100${this.who(pl) === 'You' ? ': liberation' : ''}.`);
      return { pl, i: 0, from, to: at, path, notes };
    },
    legal(pl, value, roll) { return [this.plan(pl, roll || { faces: [value], value })]; },
    steps(m) { return m.path; },
    apply(m) { this.pos[m.pl][0] = m.to; return { moved: [], note: m.notes.join(' ') }; },
    extra() { return false; },
    extraNote: '',
    done(pl) { return this.pos[pl][0] === 100; },
    home(pl) { return this.pos[pl][0] === 100 ? 1 : 0; },
    ai(moves) { return moves[0]; },
    aiPlan(pl, moves) { return [moves[0]]; },
  };

  /* ------------------------------------------------------------------ Xiangqi
   * 9 files x 10 ranks of points, index r*9+c, rank 0 nearest the visitor.
   * A piece is its type, plus 8 for the Scribe's black pieces. The visitor plays red. */
  const XQ = { K: 1, A: 2, E: 3, H: 4, R: 5, C: 6, P: 7 };
  const XQ_VAL = [0, 0, 2, 2, 4, 9, 4.5, 1];
  const XQ_ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const XQ_DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const XQ_HORSE = [[2, 1, 1, 0], [2, -1, 1, 0], [-2, 1, -1, 0], [-2, -1, -1, 0], [1, 2, 0, 1], [-1, 2, 0, 1], [1, -2, 0, -1], [-1, -2, 0, -1]];
  const xqOwner = v => (v >= 8 ? 1 : 0), xqType = v => v & 7;
  const xqPalace = (pl, r, c) => c >= 3 && c <= 5 && (pl === 0 ? r <= 2 : r >= 7);
  const xqOwnSide = (pl, r) => (pl === 0 ? r <= 4 : r >= 5);
  const XIANGQI = {
    id: 'xiangqi', name: 'Xiangqi', dice: false, first: 0, T: XQ,
    rules: [
      'You play red and move first. Checkmate the Scribe\'s general to win. A player with no legal move also loses.',
      'The general and his two advisors stay inside the palace, the square marked with a cross. The general steps one point along a line, an advisor one point diagonally. The two generals may never face each other on an open file.',
      'Elephants move exactly two points diagonally, never across the river, and are stopped by a piece in between. Horses move one point straight and one diagonally outward, and are stopped by a piece next to them in the straight direction.',
      'Chariots move any distance in a straight line. Cannons move the same way, but capture only by jumping exactly one piece, of either colour, on the way.',
      'Soldiers step one point forward; once across the river they may also step sideways. They never retreat.',
      'House rule: sixty moves each with no capture is a draw.'
    ],
    source: 'The modern rules, which have been settled since the Song dynasty. The rules against perpetual check are replaced here by the sixty-move rule.',
    init() {
      const b = Array(90).fill(0), back = [XQ.R, XQ.H, XQ.E, XQ.A, XQ.K, XQ.A, XQ.E, XQ.H, XQ.R];
      back.forEach((t, c) => { b[c] = t; b[81 + c] = t + 8; });
      for (const c of [1, 7]) { b[2 * 9 + c] = XQ.C; b[7 * 9 + c] = XQ.C + 8; }
      for (const c of [0, 2, 4, 6, 8]) { b[3 * 9 + c] = XQ.P; b[6 * 9 + c] = XQ.P + 8; }
      this.b = b; this.quiet = 0; this.ply = 0;
    },
    count(pl) { let n = 0; for (const v of this.b) if (v && xqOwner(v) === pl) n++; return n; },
    general(pl) { const g = XQ.K + (pl ? 8 : 0); return this.b.indexOf(g); },
    // Is pl's general attacked, or facing the other general?
    inCheck(pl) {
      const b = this.b, k = this.general(pl); if (k < 0) return true;
      const r = (k / 9) | 0, c = k % 9, foe = pl ? 0 : 8;
      for (const [dr, dc] of XQ_ORTH) {
        let rr = r + dr, cc = c + dc, screens = 0;
        while (rr >= 0 && rr < 10 && cc >= 0 && cc < 9) {
          const v = b[rr * 9 + cc];
          if (v) {
            if (screens === 0) {
              if (v === XQ.R + foe || (v === XQ.K + foe && dc === 0)) return true;
              if (v === XQ.P + foe && rr === r + (pl ? -1 : 1) && cc === c) return true;
              if (v === XQ.P + foe && rr === r && Math.abs(cc - c) === 1) return true;
              screens = 1;
            } else { if (v === XQ.C + foe) return true; break; }
          }
          rr += dr; cc += dc;
        }
      }
      for (const [dr, dc, lr, lc] of XQ_HORSE) {
        // A horse at k - (dr, dc) reaches k unless its leg, one step from the horse, is blocked.
        const hr = r - dr, hc = c - dc;
        if (hr < 0 || hr > 9 || hc < 0 || hc > 8 || b[hr * 9 + hc] !== XQ.H + foe) continue;
        if (!b[(hr + lr) * 9 + hc + lc]) return true;
      }
      return false;
    },
    pseudo(pl) {
      const b = this.b, out = [];
      const add = (from, r, c) => {
        if (r < 0 || r > 9 || c < 0 || c > 8) return false;
        const to = r * 9 + c, v = b[to];
        if (v && xqOwner(v) === pl) return false;
        out.push({ pl, from, to, cap: v }); return !v;
      };
      for (let i = 0; i < 90; i++) {
        const v = b[i]; if (!v || xqOwner(v) !== pl) continue;
        const t = xqType(v), r = (i / 9) | 0, c = i % 9;
        if (t === XQ.K) { for (const [dr, dc] of XQ_ORTH) if (xqPalace(pl, r + dr, c + dc)) add(i, r + dr, c + dc); }
        else if (t === XQ.A) { for (const [dr, dc] of XQ_DIAG) if (xqPalace(pl, r + dr, c + dc)) add(i, r + dr, c + dc); }
        else if (t === XQ.E) {
          for (const [dr, dc] of XQ_DIAG) {
            const rr = r + 2 * dr, cc = c + 2 * dc;
            if (rr < 0 || rr > 9 || cc < 0 || cc > 8 || !xqOwnSide(pl, rr) || b[(r + dr) * 9 + c + dc]) continue;
            add(i, rr, cc);
          }
        } else if (t === XQ.H) {
          for (const [dr, dc, lr, lc] of XQ_HORSE) {
            const rr = r + dr, cc = c + dc;
            if (rr < 0 || rr > 9 || cc < 0 || cc > 8 || b[(r + lr) * 9 + c + lc]) continue;
            add(i, rr, cc);
          }
        } else if (t === XQ.R) {
          for (const [dr, dc] of XQ_ORTH) { let rr = r + dr, cc = c + dc; while (add(i, rr, cc)) { rr += dr; cc += dc; } }
        } else if (t === XQ.C) {
          for (const [dr, dc] of XQ_ORTH) {
            let rr = r + dr, cc = c + dc;
            while (rr >= 0 && rr < 10 && cc >= 0 && cc < 9 && !b[rr * 9 + cc]) { out.push({ pl, from: i, to: rr * 9 + cc, cap: 0 }); rr += dr; cc += dc; }
            rr += dr; cc += dc; // jump the screen
            while (rr >= 0 && rr < 10 && cc >= 0 && cc < 9) {
              const w = b[rr * 9 + cc];
              if (w) { if (xqOwner(w) !== pl) out.push({ pl, from: i, to: rr * 9 + cc, cap: w }); break; }
              rr += dr; cc += dc;
            }
          }
        } else if (t === XQ.P) {
          const f = pl ? -1 : 1;
          add(i, r + f, c);
          if (!xqOwnSide(pl, r)) { add(i, r, c - 1); add(i, r, c + 1); }
        }
      }
      return out;
    },
    legal(pl) {
      const out = [];
      for (const m of this.pseudo(pl)) {
        const v = this.b[m.from]; this.b[m.to] = v; this.b[m.from] = 0;
        if (!this.inCheck(pl)) out.push(m);
        this.b[m.from] = v; this.b[m.to] = m.cap;
      }
      return out;
    },
    apply(m) {
      const v = this.b[m.from]; this.b[m.from] = 0; this.b[m.to] = v;
      this.ply++; this.quiet = m.cap ? 0 : this.quiet + 1;
      const names = ['', 'general', 'advisor', 'elephant', 'horse', 'chariot', 'cannon', 'soldier'];
      const parts = [];
      if (m.cap) parts.push(m.pl === 0 ? `You take the Scribe's ${names[xqType(m.cap)]}.` : `The Scribe takes your ${names[xqType(m.cap)]}.`);
      if (this.inCheck(1 - m.pl)) parts.push(m.pl === 0 ? 'Check.' : 'Check! Your general is attacked.');
      return { caps: m.cap ? [m.to] : [], note: parts.join(' ') };
    },
    result(pl) {
      if (!this.legal(pl).length) {
        const mate = this.inCheck(pl);
        return { winner: 1 - pl, text: pl === 0 ? (mate ? 'Checkmate. Your general is taken.' : 'You have no legal move, and in xiangqi that loses.') : (mate ? 'Checkmate! The Scribe\'s general cannot escape.' : 'The Scribe has no legal move, and in xiangqi that loses.') };
      }
      if (this.quiet >= 120) return { winner: -1, text: 'Sixty moves each with no capture. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; },
    turns(pl) { return this.legal(pl).sort((a, b) => (b.cap ? XQ_VAL[xqType(b.cap)] * 10 - XQ_VAL[xqType(this.b[b.from])] : 0) - (a.cap ? XQ_VAL[xqType(a.cap)] * 10 - XQ_VAL[xqType(this.b[a.from])] : 0)).map(m => [m]); },
    terminal(pl, depth) {
      // A side with no move is found by the search itself (no turns: the worst score).
      return this.quiet >= 120 ? 0 : null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 90; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = xqOwner(v), t = xqType(v), r = (i / 9) | 0, c = i % 9;
        let val = XQ_VAL[t];
        if (t === XQ.P && !xqOwnSide(o, r)) val = c >= 2 && c <= 6 ? 2.2 : 1.8;
        if (t === XQ.H || t === XQ.C) val += 0.1 * (4 - Math.abs(c - 4)) / 4;
        if (t === XQ.R && !xqOwnSide(o, r)) val += 0.3;
        s += o === pl ? val : -val;
      }
      if (this.inCheck(1 - pl)) s += 0.3;
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* --------------------------------------------------------------- Mū tōrere
   * Eight kewai (the arms of a star, 0-7 round the circle) and the pūtahi in
   * the centre (8). Four men each; with nine points and eight men there is
   * always exactly one empty point, and every move goes into it. */
  const MT_CENTRE = 8;
  const MUTORERE = {
    id: 'mutorere', name: 'Mū tōrere', dice: false, first: 0, CENTRE: MT_CENTRE,
    rules: [
      'You play the light stones and move first. There is always exactly one empty point, and every move fills it.',
      'A man on an arm may move to a neighbouring arm, or into the centre. A man in the centre may move out to the empty arm.',
      'A man may move into the centre only if it stands next to one of the Scribe\'s men.',
      'Block the Scribe so it has no move, and you win.',
      'House rule: after thirty moves each the game is drawn. With perfect play mū tōrere is a draw.'
    ],
    source: 'Accounts of the rules differ. The rule for entering the centre used here is the one most often given today; without it the first player can win at once.',
    init() { this.b = [2, 2, 2, 2, 1, 1, 1, 1, 0]; this.ply = 0; },
    empty() { return this.b.indexOf(0); },
    legal(pl) {
      const me = pl + 1, e = this.empty(), out = [];
      if (e === MT_CENTRE) {
        for (let i = 0; i < 8; i++) if (this.b[i] === me && (this.b[(i + 7) % 8] === 3 - me || this.b[(i + 1) % 8] === 3 - me)) out.push({ pl, from: i, to: e });
      } else {
        for (const i of [(e + 7) % 8, (e + 1) % 8, MT_CENTRE]) if (this.b[i] === me) out.push({ pl, from: i, to: e });
      }
      return out;
    },
    apply(m) { this.b[m.to] = this.b[m.from]; this.b[m.from] = 0; this.ply++; return { note: '' }; },
    result(pl) {
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'Your men are blocked: you have no move.' : 'The Scribe is blocked and cannot move.' };
      if (this.ply >= 60) return { winner: -1, text: 'Thirty moves each and no one blocked. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; },
    turns(pl) { return this.legal(pl).map(m => [m]); },
    terminal(pl, depth) { if (!this.legal(pl).length) return -1000 - depth; if (this.ply >= 60) return 0; return null; },
    evaluate(pl) {
      // Room to move, and a man in the centre is worth having.
      const opp = 1 - pl; let s = 0;
      s += this.b[MT_CENTRE] === pl + 1 ? 1.5 : this.b[MT_CENTRE] === opp + 1 ? -1.5 : 0;
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 16); },
  };

  /* ------------------------------------------------------------------ Kōnane
   * An 8 x 8 board filled with black and white stones, index r*8+c, row 0
   * nearest the visitor; black (the visitor) where r + c is even. */
  const KN_N = 8;
  const KONANE = {
    id: 'konane', name: 'Kōnane', dice: false, first: 0, N: KN_N,
    rules: [
      'The board starts full. You play black (lava) and begin by lifting one of your stones from the centre or a corner; the Scribe then lifts one of its white (coral) stones next to the gap.',
      'After that every move is a capture: jump one of your stones over a neighbouring white stone, along a row or column, into the empty point beyond. The jumped stone is removed. No diagonal moves.',
      'You may keep jumping in the same direction while there is a stone to jump and an empty point beyond, and stop whenever you like.',
      'The first player who cannot capture loses. There are no draws.'
    ],
    source: 'The common modern rules on an 8 × 8 board; old Hawaiian boards came in many sizes.',
    init() {
      this.b = Array.from({ length: KN_N * KN_N }, (_, i) => ((((i / KN_N) | 0) + (i % KN_N)) % 2 === 0 ? 1 : 2));
      this.ply = 0; this.gap = -1;
    },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    legal(pl) {
      const me = pl + 1, N = KN_N, out = [];
      if (this.ply === 0) { // black lifts a centre or corner stone
        for (const i of [0, N * N - 1, (N / 2 - 1) * N + N / 2 - 1, (N / 2) * N + N / 2]) if (this.b[i] === me) out.push({ pl, remove: i });
        return out;
      }
      if (this.ply === 1) { // white lifts a stone next to the gap
        const r = (this.gap / N) | 0, c = this.gap % N;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < N && cc >= 0 && cc < N && this.b[rr * N + cc] === me) out.push({ pl, remove: rr * N + cc }); }
        return out;
      }
      for (let i = 0; i < N * N; i++) {
        if (this.b[i] !== me) continue;
        const r = (i / N) | 0, c = i % N;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          let rr = r, cc = c; const caps = [], path = [];
          for (;;) {
            const mr = rr + dr, mc = cc + dc, lr = rr + 2 * dr, lc = cc + 2 * dc;
            if (lr < 0 || lr >= N || lc < 0 || lc >= N) break;
            if (this.b[mr * N + mc] !== 3 - me || this.b[lr * N + lc]) break;
            caps.push(mr * N + mc); path.push(lr * N + lc); rr = lr; cc = lc;
            out.push({ pl, from: i, to: lr * N + lc, caps: caps.slice(), path: path.slice() });
          }
        }
      }
      return out;
    },
    apply(m) {
      this.ply++;
      if (m.remove !== undefined) { this.b[m.remove] = 0; if (this.ply === 1) this.gap = m.remove; return { caps: [m.remove], note: '' }; }
      const v = this.b[m.from]; this.b[m.from] = 0; m.caps.forEach(c => { this.b[c] = 0; }); this.b[m.to] = v;
      const n = m.caps.length;
      return { caps: m.caps.slice(), note: n > 1 ? (m.pl === 0 ? `You take ${n} stones in one run.` : `The Scribe takes ${n} of your stones in one run.`) : '' };
    },
    result(pl) {
      if (this.ply >= 2 && !this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no capture left to make.' : 'The Scribe has no capture left to make.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.gap]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; this.gap = s[2]; },
    turns(pl) { return this.legal(pl).map(m => [m]); },
    terminal(pl, depth) { if (this.ply >= 2 && !this.legal(pl).length) return -1000 - depth; return null; },
    evaluate(pl) { return this.legal(pl).length - this.legal(1 - pl).length * 1.5; },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 10); },
  };

  /* ---------------------------------------------------------------- Fanorona
   * 5 rows x 9 columns of points, index r*9+c, row 0 nearest the visitor.
   * Every point joins its neighbours across and up and down; the "strong"
   * points, where r + c is even, also join diagonally. A turn is played one
   * step at a time: after a capture the same stone may capture again. */
  const FN_R = 5, FN_C = 9;
  const FN_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const fnDirs = i => { const r = (i / FN_C) | 0, c = i % FN_C; return (r + c) % 2 === 0 ? FN_DIRS : FN_DIRS.slice(0, 4); };
  const fnAt = (r, c) => (r >= 0 && r < FN_R && c >= 0 && c < FN_C ? r * FN_C + c : -1);
  const FANORONA = {
    id: 'fanorona', name: 'Fanorona', dice: false, first: 0, R: FN_R, C: FN_C, stopLabel: 'Stop',
    followPrompt: 'You may capture again with the same stone, or choose Stop.',
    rules: [
      'You play white and move first. A stone moves one step along a line to an empty point.',
      'Capture by approach: step up to an enemy stone in the direction you are moving. Or by withdrawal: step directly away from an enemy stone next to you. Either way, the whole unbroken line of enemy stones beyond is taken.',
      'Pick a stone, then pick the enemy stone you want to capture: the rings show your choices. When one step could approach or withdraw, you choose which line to take.',
      'Capturing is compulsory. After a capture, the same stone may capture again, but never back onto a point it visited this turn, and never twice in the same direction. Or choose Stop.',
      'Take every enemy stone to win. House rule: twenty moves each with no capture is a draw.'
    ],
    source: 'Fanoron-tsivy, the full 5 × 9 game, with the rules as they are usually given today.',
    init() {
      const b = Array(FN_R * FN_C).fill(0);
      for (let i = 0; i < 18; i++) { b[i] = 1; b[44 - i] = 2; }
      [2, 1, 2, 1, 0, 2, 1, 2, 1].forEach((v, c) => { b[2 * FN_C + c] = v; });
      this.b = b; this.chain = null; this.quiet = 0; this.ply = 0;
    },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    // The line of enemy stones starting at (r, c) and running in (dr, dc).
    line(r, c, dr, dc, them) { const out = []; for (let i = fnAt(r, c); i >= 0 && this.b[i] === them; r += dr, c += dc, i = fnAt(r, c)) out.push(i); return out; },
    stepsFrom(i, captureOnly, visited, lastDir) {
      const me = this.b[i], them = 3 - me, r = (i / FN_C) | 0, c = i % FN_C, out = [];
      for (const [dr, dc] of fnDirs(i)) {
        const to = fnAt(r + dr, c + dc);
        if (to < 0 || this.b[to]) continue;
        if (visited && visited.includes(to)) continue;
        if (lastDir && lastDir[0] === dr && lastDir[1] === dc) continue;
        const pl = me - 1;
        const appr = this.line(r + 2 * dr, c + 2 * dc, dr, dc, them), wd = this.line(r - dr, c - dc, -dr, -dc, them);
        if (appr.length) out.push({ pl, from: i, to, dir: [dr, dc], caps: appr, kind: 'approach' });
        if (wd.length) out.push({ pl, from: i, to, dir: [dr, dc], caps: wd, kind: 'withdrawal' });
        if (!captureOnly && !appr.length && !wd.length) out.push({ pl, from: i, to, dir: [dr, dc], caps: [], kind: 'paika' });
      }
      return out;
    },
    legal(pl) {
      if (this.chain) {
        const more = this.stepsFrom(this.chain.at, true, this.chain.visited, this.chain.dir);
        return more.concat([{ pl, pass: true }]);
      }
      const me = pl + 1; let caps = [], quiet = [];
      for (let i = 0; i < FN_R * FN_C; i++) if (this.b[i] === me) for (const m of this.stepsFrom(i, false)) (m.caps.length ? caps : quiet).push(m);
      return caps.length ? caps : quiet;
    },
    apply(m) {
      if (m.pass) { this.chain = null; this.ply++; return { caps: [], note: '' }; }
      const v = this.b[m.from]; this.b[m.from] = 0; this.b[m.to] = v;
      m.caps.forEach(c => { this.b[c] = 0; });
      const n = m.caps.length, res = { caps: m.caps.slice(), note: '' };
      if (n) {
        res.note = m.pl === 0 ? `You take ${n} by ${m.kind}.` : `The Scribe takes ${n} by ${m.kind}.`;
        const visited = this.chain ? this.chain.visited.concat([m.to]) : [m.from, m.to];
        this.chain = { at: m.to, visited, dir: m.dir };
        if (this.count(1 - m.pl) && this.stepsFrom(m.to, true, visited, m.dir).length) { res.followUp = this.legal(m.pl); }
        else this.chain = null;
        this.quiet = 0;
      } else { this.chain = null; this.quiet++; }
      if (!this.chain) this.ply++;
      return res;
    },
    result(pl) {
      if (!this.count(pl)) return { winner: 1 - pl, text: pl === 0 ? 'The Scribe has taken all your stones.' : 'You have taken every one of the Scribe\'s stones.' };
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move.' : 'The Scribe has no move.' };
      if (this.quiet >= 40) return { winner: -1, text: 'Twenty moves each with no capture. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.chain && JSON.stringify(this.chain), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.chain = s[1] ? JSON.parse(s[1]) : null; this.quiet = s[2]; this.ply = s[3]; },
    // Whole turns for the search: every capture sequence, stopping wherever the rules allow.
    turns(pl) {
      const out = [], snap = this.snapshot();
      const walk = (seq) => {
        const ms = this.legal(pl);
        for (const m of ms) {
          if (m.pass) { out.push(seq.concat([m])); continue; }
          const s = this.snapshot();
          const res = this.apply(m);
          if (res.followUp && out.length < 400) walk(seq.concat([m])); else out.push(seq.concat([m]));
          this.restore(s);
        }
      };
      walk([]);
      this.restore(snap);
      return out.sort((a, b) => b.reduce((n, m) => n + (m.caps ? m.caps.length : 0), 0) - a.reduce((n, m) => n + (m.caps ? m.caps.length : 0), 0));
    },
    terminal(pl, depth) {
      if (!this.count(pl)) return -1000 - depth;
      if (!this.count(1 - pl)) return 1000 + depth;
      if (this.quiet >= 40) return 0;
      return null;
    },
    evaluate(pl) { return (this.count(pl) - this.count(1 - pl)) * 10 + (this.b[22] === pl + 1 ? 0.5 : this.b[22] ? -0.5 : 0); },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* ---------------------------------------------------------------- Tarocchi
   * A 78-card tarot pack: cards 0-55 are the four suits (suit*14 + rank-1;
   * ranks 1-10, then Jack 11, Knight 12, Queen 13, King 14), 56-76 are the
   * trumps I-XXI, and 77 is the Fool. Two players, thirteen cards each. */
  const TC_FOOL = 77, TC_N = 13;
  const tcSuit = c => (c < 56 ? (c / 14) | 0 : c < 77 ? 4 : 5); // 4 trumps, 5 the Fool
  const tcRank = c => (c < 56 ? (c % 14) + 1 : c < 77 ? c - 55 : 0);
  // Card points: kings 5, queens 4, knights 3, jacks 2, and 5 for the three great trumps (I, XXI and the Fool).
  const tcPts = c => (c === 56 || c === 76 || c === TC_FOOL ? 5 : c < 56 && (c % 14) + 1 > 10 ? (c % 14) + 1 - 9 : 0);
  const TC_NAMES = ['coins', 'cups', 'swords', 'batons'], TC_RANKS = ['', 'ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'knight', 'queen', 'king'];
  const tcName = c => (c === TC_FOOL ? 'the Fool' : c >= 56 ? `trump ${c - 55}` : `${TC_RANKS[tcRank(c)]} of ${TC_NAMES[tcSuit(c)]}`);
  const TAROCCHI = {
    id: 'tarocchi', name: 'Tarocchi', dice: false, first: 0, FOOL: TC_FOOL, suit: tcSuit, rank: tcRank, points: tcPts, cardName: tcName,
    followPrompt: 'You won the trick, so you lead the next card.',
    rules: [
      'Each player holds thirteen cards. You lead the first trick; whoever wins a trick leads the next.',
      'Follow the suit that was led if you can. If you cannot, you must play a trump if you have one. Otherwise play anything.',
      'The highest trump wins the trick; with no trump in it, the highest card of the suit led wins. In the suits, the king is highest, then the queen, knight and jack, then 10 down to 1.',
      'The Fool can be played at any time instead of following. It never wins a trick, but you keep it for its points. If you lead the Fool, the other player\'s card wins.',
      'At the end, count your cards: kings 5, queens 4, knights 3, jacks 2, and trumps I and XXI and the Fool 5 each. Each trick you won adds 1. The higher total wins.'
    ],
    source: 'The rules of the first tarocchi games, played in Milan and Ferrara in the 1440s, were never written down. This is a simplified two-player game built on what every tarot game still shares: following suit, the duty to trump, and the Fool as an excuse. In old Italian packs the pip cards of cups and coins ranked in reverse; here every suit ranks the same way.',
    init(deal) {
      const deck = deal ? deal.slice() : Array.from({ length: 78 }, (_, i) => i);
      if (!deal) for (let i = deck.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
      this.hands = [deck.slice(0, TC_N).sort((a, b) => a - b), deck.slice(TC_N, 2 * TC_N).sort((a, b) => a - b)];
      this.trick = []; this.leader = 0; this.toMove = 0;
      this.won = [[], []]; this.tricks = [0, 0]; this.played = [];
      this.void = [[false, false, false, false, false], [false, false, false, false, false]]; // what each player has shown they lack
    },
    // Which suit must be followed: the first card that is not the Fool.
    ledSuit() { const c = this.trick.find(t => t.card !== TC_FOOL); return c ? tcSuit(c.card) : -1; },
    legalCards(hand) {
      const led = this.ledSuit();
      if (led < 0) return hand.slice();
      const follow = hand.filter(c => tcSuit(c) === led);
      let ok = follow.length ? follow : hand.filter(c => tcSuit(c) === 4);
      if (!ok.length) ok = hand.slice();
      if (hand.includes(TC_FOOL) && !ok.includes(TC_FOOL)) ok = ok.concat([TC_FOOL]);
      return ok;
    },
    legal(pl) { if (pl !== this.toMove) return []; return this.legalCards(this.hands[pl]).map(card => ({ pl, card })); },
    beats(a, b, led) { // does card a beat card b, with suit led?
      if (a === TC_FOOL) return false; if (b === TC_FOOL) return true;
      const sa = tcSuit(a), sb = tcSuit(b);
      if (sa === 4 || sb === 4) return sa === 4 && (sb !== 4 || tcRank(a) > tcRank(b));
      if (sa !== sb) return sa === led;
      return tcRank(a) > tcRank(b);
    },
    trickWinner() {
      const led = this.ledSuit(); let best = this.trick[0];
      for (const t of this.trick.slice(1)) if (this.beats(t.card, best.card, led)) best = t;
      if (best.card === TC_FOOL) best = this.trick.find(t => t.card !== TC_FOOL) || best;
      return best.pl;
    },
    apply(m) {
      const hand = this.hands[m.pl], led = this.ledSuit();
      hand.splice(hand.indexOf(m.card), 1);
      if (led >= 0 && m.card !== TC_FOOL && tcSuit(m.card) !== led) { this.void[m.pl][led] = true; if (tcSuit(m.card) !== 4) this.void[m.pl][4] = true; }
      this.trick.push({ pl: m.pl, card: m.card }); this.played.push(m.card);
      if (this.trick.length < 2) { this.toMove = 1 - m.pl; return { note: '' }; }
      const w = this.trickWinner(), cards = this.trick.map(t => t.card);
      for (const t of this.trick) { if (t.card === TC_FOOL) this.won[t.pl].push(TC_FOOL); else this.won[w].push(t.card); }
      this.tricks[w]++; this.trick = []; this.leader = w; this.toMove = w;
      const pts = cards.reduce((n, c) => n + (c === TC_FOOL ? 0 : tcPts(c)), 0) + 1;
      const note = w === 0 ? `You take the trick (${pts} point${pts === 1 ? '' : 's'}).` : `The Scribe takes the trick (${pts} point${pts === 1 ? '' : 's'}).`;
      const out = { note, trick: cards, winner: w };
      if (w === m.pl && this.hands[m.pl].length) out.followUp = this.legal(m.pl);
      return out;
    },
    score(pl) { return this.won[pl].reduce((n, c) => n + tcPts(c), 0) + this.tricks[pl]; },
    result() {
      if (this.hands[0].length || this.hands[1].length || this.trick.length) return null;
      const a = this.score(0), b = this.score(1);
      return { winner: a > b ? 0 : b > a ? 1 : -1, text: a === b ? `${a} points each. The game is drawn.` : `You ${a} points, the Scribe ${b}.` };
    },
    snapshot() { return JSON.stringify({ h: this.hands, t: this.trick, l: this.leader, m: this.toMove, w: this.won, k: this.tricks, p: this.played, v: this.void }); },
    restore(s) { const o = JSON.parse(s); this.hands = o.h; this.trick = o.t; this.leader = o.l; this.toMove = o.m; this.won = o.w; this.tricks = o.k; this.played = o.p; this.void = o.v; },
    // A sensible card for pl to play now: win a trick worth taking as cheaply as possible, otherwise throw the least useful card.
    heuristic(pl) {
      const ms = this.legalCards(this.hands[pl]);
      const val = c => (c === TC_FOOL ? 0 : tcPts(c) * 3 + (tcSuit(c) === 4 ? 2 + tcRank(c) / 10 : tcRank(c) / 14));
      if (!this.trick.length) {
        // Leading: a plain low card from a suit, keeping honours and trumps back.
        const plain = ms.filter(c => c !== TC_FOOL && tcSuit(c) < 4 && tcPts(c) === 0);
        const pool = plain.length ? plain : ms.filter(c => c !== TC_FOOL).length ? ms.filter(c => c !== TC_FOOL) : ms;
        return pool.reduce((a, b) => (val(b) < val(a) ? b : a));
      }
      const first = this.trick[0].card, led = this.ledSuit(), onTable = tcPts(first);
      const winners = ms.filter(c => first === TC_FOOL ? c !== TC_FOOL : this.beats(c, first, led));
      if (winners.length && (onTable > 0 || winners.some(c => tcSuit(c) !== 4 || tcRank(c) < 12))) {
        // Take it with the cheapest winning card; a point card is worth spending only to win points.
        return winners.reduce((a, b) => (val(b) < val(a) ? b : a));
      }
      if (ms.includes(TC_FOOL) && onTable >= 3 && !winners.length) return TC_FOOL; // save points with the excuse
      const losers = ms.filter(c => c !== TC_FOOL);
      return (losers.length ? losers : ms).reduce((a, b) => (val(b) < val(a) ? b : a));
    },
    // Sharp: deal the unseen cards out at random many times, consistent with what the visitor has shown,
    // play each deal to the end with the heuristic, and pick the card that scores best on average.
    sample(pl) {
      const opp = 1 - pl, mine = new Set(this.hands[pl]), seen = new Set(this.played);
      const unseen = []; for (let c = 0; c < 78; c++) if (!mine.has(c) && !seen.has(c)) unseen.push(c);
      for (let tries = 0; tries < 20; tries++) {
        for (let i = unseen.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [unseen[i], unseen[j]] = [unseen[j], unseen[i]]; }
        const hand = [], rest = [];
        for (const c of unseen) { if (hand.length < this.hands[opp].length && !(c !== TC_FOOL && this.void[opp][tcSuit(c)])) hand.push(c); else rest.push(c); }
        if (hand.length === this.hands[opp].length) return hand;
      }
      return unseen.slice(0, this.hands[opp].length);
    },
    aiPlan(pl, budget) {
      const plan = [];
      const pickOne = () => {
        const ms = this.legalCards(this.hands[pl]);
        if (ms.length === 1) return ms[0];
        if (LEVEL.name === 'gentle') return Math.random() < 0.5 ? ms[(Math.random() * ms.length) | 0] : this.heuristic(pl);
        if (LEVEL.name === 'fair') return this.heuristic(pl);
        const t0 = Date.now(), limit = budget || BUDGET_MS.sharp, root = this.snapshot(), real = this.hands[1 - pl];
        const total = new Map(ms.map(c => [c, 0])); let deals = 0;
        while (Date.now() - t0 < limit && deals < 400) {
          this.restore(root); // sample from the real position, not the last playout's end
          const guess = this.sample(pl);
          for (const c of ms) {
            this.restore(root); this.hands[1 - pl] = guess.slice();
            this.apply({ pl, card: c });
            while (!this.result()) { const who = this.toMove; this.apply({ pl: who, card: this.heuristic(who) }); }
            total.set(c, total.get(c) + this.score(pl) - this.score(1 - pl));
          }
          deals++;
        }
        this.restore(root); this.hands[1 - pl] = real;
        return [...total].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
      };
      // The Scribe keeps playing while it is still its turn: answering a trick and, if it wins, leading the next.
      const root = this.snapshot();
      do { const card = pickOne(); plan.push({ pl, card }); this.apply({ pl, card }); } while (this.toMove === pl && this.hands[pl].length && !this.result());
      this.restore(root);
      return plan;
    },
  };

  /* ----------------------------------------------------------------------- Go
   * A 9 x 9 board, index r*9+c, row 0 nearest the visitor. b holds 0 empty,
   * 1 black (the visitor, who plays first) and 2 white (the Scribe). Chinese
   * area scoring with a komi of 7 for white. The Scribe searches with Monte
   * Carlo tree search: thousands of random games from the position, steered
   * by RAVE (moves that won when played anywhere later count a little too). */
  const GO_N = 9, GO_KOMI = 7, GO_LIMIT = 300;
  const GO_NB = [], GO_DG = [];
  for (let p = 0; p < 81; p++) {
    const r = (p / 9) | 0, c = p % 9, nb = [], dg = [];
    if (r > 0) nb.push(p - 9); if (r < 8) nb.push(p + 9); if (c > 0) nb.push(p - 1); if (c < 8) nb.push(p + 1);
    for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 9 && cc >= 0 && cc < 9) dg.push(rr * 9 + cc); }
    GO_NB.push(nb); GO_DG.push(dg);
  }
  const goMark = new Int32Array(81), goLibMark = new Int32Array(81), goStack = new Int32Array(81), goEmpty = new Int32Array(81);
  let goStamp = 0, goLibAt = -1;
  // Liberties of the group on p, counted up to max. The last one found is left in goLibAt.
  function goLibs(b, p, max) {
    if (goStamp > 2e9) { goStamp = 0; goMark.fill(0); goLibMark.fill(0); } // the marks are 32-bit
    const col = b[p], s = ++goStamp; let sp = 0, libs = 0;
    goStack[sp++] = p; goMark[p] = s;
    while (sp) {
      const nb = GO_NB[goStack[--sp]];
      for (let k = 0; k < nb.length; k++) {
        const n = nb[k], v = b[n];
        if (v === 0) { if (goLibMark[n] !== s) { goLibMark[n] = s; goLibAt = n; if (++libs >= max) return libs; } }
        else if (v === col && goMark[n] !== s) { goMark[n] = s; goStack[sp++] = n; }
      }
    }
    return libs;
  }
  function goRemove(b, p, out) {
    const col = b[p]; let sp = 0, n = 1;
    goStack[sp++] = p; b[p] = 0; if (out) out.push(p);
    while (sp) {
      const nb = GO_NB[goStack[--sp]];
      for (let k = 0; k < nb.length; k++) { const q = nb[k]; if (b[q] === col) { b[q] = 0; n++; if (out) out.push(q); goStack[sp++] = q; } }
    }
    return n;
  }
  // Is it legal for col to play p? Not occupied, not the ko point, and not suicide.
  function goLegal(b, col, p, ko) {
    if (b[p] || p === ko) return false;
    const nb = GO_NB[p];
    for (let k = 0; k < nb.length; k++) {
      const v = b[nb[k]];
      if (!v) return true;
      if (v === col ? goLibs(b, nb[k], 2) >= 2 : goLibs(b, nb[k], 2) === 1) return true;
    }
    return false;
  }
  // Plays a legal move. Returns the new ko point, or -1.
  function goPlay(b, col, p, caps) {
    const opp = 3 - col, nb = GO_NB[p];
    b[p] = col;
    let taken = 0, at = -1;
    for (let k = 0; k < nb.length; k++) { const n = nb[k]; if (b[n] === opp && goLibs(b, n, 1) === 0) { taken += goRemove(b, n, caps); at = n; } }
    if (taken === 1 && goLibs(b, p, 2) === 1) { for (let k = 0; k < nb.length; k++) if (b[nb[k]] === col) return -1; return at; }
    return -1;
  }
  // A point col should never fill: surrounded by its own stones, and not a false eye.
  function goEye(b, p, col) {
    const nb = GO_NB[p];
    for (let k = 0; k < nb.length; k++) if (b[nb[k]] !== col) return false;
    const dg = GO_DG[p]; let bad = 0;
    for (let k = 0; k < dg.length; k++) if (b[dg[k]] === 3 - col) bad++;
    return dg.length < 4 ? bad === 0 : bad < 2;
  }
  // Area score for black minus white, before komi, of a finished random game.
  function goArea(b) {
    let s = 0;
    for (let p = 0; p < 81; p++) {
      const v = b[p];
      if (v) { s += v === 1 ? 1 : -1; continue; }
      let bl = 0, wh = 0; const nb = GO_NB[p];
      for (let k = 0; k < nb.length; k++) { if (b[nb[k]] === 1) bl++; else if (b[nb[k]] === 2) wh++; }
      if (bl && !wh) s++; else if (wh && !bl) s--;
    }
    return s;
  }
  // Plays random moves to the end. Captures a group left in atari by the last move when it can.
  function goPlayout(b, col, ko, passes, last, firstT, firstC, t) {
    while (passes < 2 && t < GO_LIMIT) {
      let p = -1;
      if (last >= 0 && b[last] === 3 - col && goLibs(b, last, 2) === 1) {
        const lib = goLibAt; // goLegal overwrites goLibAt, so keep the liberty first
        if (goLegal(b, col, lib, ko) && Math.random() < 0.9) p = lib;
      }
      if (p < 0) {
        let ne = 0;
        for (let q = 0; q < 81; q++) if (!b[q]) goEmpty[ne++] = q;
        while (ne) {
          const k = (Math.random() * ne) | 0, q = goEmpty[k]; goEmpty[k] = goEmpty[--ne];
          if (!goEye(b, q, col) && goLegal(b, col, q, ko)) { p = q; break; }
        }
      }
      if (p < 0) { passes++; ko = -1; last = -1; }
      else {
        ko = goPlay(b, col, p, null); passes = 0; last = p;
        if (firstT && firstT[p] < 0) { firstT[p] = t; firstC[p] = col; }
      }
      col = 3 - col; t++;
    }
    return goArea(b) - GO_KOMI;
  }
  function goSearch(st, col, budget) {
    const root = { p: -2, col: 3 - col, n: 0, w: 0, rn: 0, rw: 0, kids: null };
    const b = new Int8Array(81), firstT = new Int16Array(81), firstC = new Int8Array(81);
    const t0 = Date.now(); let sims = 0;
    const select = node => {
      let best = null, bv = -Infinity; const ln = Math.log(node.n + 1);
      for (const c of node.kids) {
        let v;
        if (!c.n) v = (c.rn ? c.rw / c.rn : 0.5) + 0.1;
        else {
          const beta = c.rn / (c.rn + c.n + c.rn * c.n * 0.0005);
          v = (1 - beta) * (c.w / c.n) + beta * (c.rn ? c.rw / c.rn : 0) + 0.08 * Math.sqrt(ln / c.n);
        }
        if (c.p === -1) v -= 0.05; // pass only when nothing else is worth playing
        if (v > bv) { bv = v; best = c; }
      }
      return best;
    };
    const expand = (node, toMove, ko) => {
      node.kids = [];
      for (let p = 0; p < 81; p++) if (!goEye(b, p, toMove) && goLegal(b, toMove, p, ko)) node.kids.push({ p, col: toMove, n: 0, w: 0, rn: 0, rw: 0, kids: null });
      node.kids.push({ p: -1, col: toMove, n: 0, w: 0, rn: 0, rw: 0, kids: null });
    };
    do {
      b.set(st.b); firstT.fill(-1);
      let ko = st.ko, passes = st.passes, toMove = col, last = st.last, node = root, depth = 0;
      const path = [root];
      for (;;) {
        if (passes >= 2) break;
        if (!node.kids) { if (node !== root && node.n < 2) break; expand(node, toMove, ko); }
        node = select(node);
        if (node.p >= 0) {
          ko = goPlay(b, toMove, node.p, null); passes = 0; last = node.p;
          if (firstT[node.p] < 0) { firstT[node.p] = depth; firstC[node.p] = toMove; }
        } else { passes++; ko = -1; last = -1; }
        toMove = 3 - toMove; depth++; path.push(node);
      }
      const score = passes >= 2 ? goArea(b) - GO_KOMI : goPlayout(b, toMove, ko, passes, last, firstT, firstC, depth + st.ply);
      const winner = score > 0 ? 1 : 2;
      for (let i = path.length - 1; i >= 0; i--) {
        const nd = path[i];
        nd.n++; if (nd.col === winner) nd.w++;
        if (nd.kids) for (const c of nd.kids) if (c.p >= 0 && firstC[c.p] === c.col && firstT[c.p] >= i) { c.rn++; if (c.col === winner) c.rw++; }
      }
      sims++;
    } while ((sims & 7) || Date.now() - t0 < budget);
    return { root, sims };
  }
  const GO = {
    id: 'go', name: 'Go', dice: false, first: 0, canPass: true, N: GO_N, KOMI: GO_KOMI,
    rules: [
      'You play black and move first. Take turns placing a stone on an empty point where the lines cross. Stones never move.',
      'A stone or a chain of stones joined along the lines is captured when the other side fills every empty point next to it.',
      'You may not play a stone that would have no empty point next to it, unless it captures. Ko: you may not take back a single stone straight away if that would repeat the board.',
      'Use Pass when there is nothing useful left to play. When both players pass in a row, the game ends.',
      'Each side scores its stones plus the empty points it alone surrounds. Stones that could not escape capture are counted as captured. White adds 7 points (komi) for moving second; the higher total wins.'
    ],
    source: 'Modern rules: Chinese area scoring on the 9 × 9 board used for quick games, with a komi of 7.',
    init() { this.b = new Int8Array(81); this.ko = -1; this.passes = 0; this.ply = 0; this.last = -1; this.caps = [0, 0]; this.final = null; },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    over() { return this.passes >= 2 || this.ply >= GO_LIMIT; },
    legal(pl) {
      if (this.over()) return [];
      const out = [];
      for (let p = 0; p < 81; p++) if (goLegal(this.b, pl + 1, p, this.ko)) out.push({ pl, p });
      return out;
    },
    apply(m) {
      this.ply++; this.final = null;
      if (m.pass) {
        this.passes++; this.ko = -1; this.last = -1;
        const end = this.passes >= 2;
        return { caps: [], note: m.pl === 0 ? (end ? 'You pass too, so the game ends.' : 'You pass.') : (end ? 'The Scribe passes too, so the game ends.' : 'The Scribe passes. Pass as well to end the game and count the board.') };
      }
      const caps = [];
      this.ko = goPlay(this.b, m.pl + 1, m.p, caps); this.passes = 0; this.last = m.p;
      this.caps[m.pl] += caps.length;
      const n = caps.length;
      return { caps, note: !n ? '' : m.pl === 0 ? `You capture ${n === 1 ? 'a stone' : n + ' stones'}.` : `The Scribe captures ${n === 1 ? 'one of your stones' : n + ' of your stones'}.` };
    },
    // Who owns each point at the end: plays the position out many times and keeps the clear majorities.
    // Returns +1 (black), -1 (white) or 0 per point.
    ownership(runs = 300) {
      const tally = new Int16Array(81), b = new Int8Array(81);
      for (let k = 0; k < runs; k++) {
        b.set(this.b);
        goPlayout(b, this.ply % 2 ? 2 : 1, this.ko, 0, this.last, null, null, 0);
        for (let p = 0; p < 81; p++) {
          let v = b[p];
          if (!v) { let bl = 0, wh = 0; for (const n of GO_NB[p]) { if (b[n] === 1) bl++; else if (b[n] === 2) wh++; } v = bl && !wh ? 1 : wh && !bl ? 2 : 0; }
          if (v === 1) tally[p]++; else if (v === 2) tally[p]--;
        }
      }
      return Array.from(tally, t => (t > runs * 0.3 ? 1 : t < -runs * 0.3 ? -1 : 0));
    },
    tally() {
      const own = this.ownership();
      let black = 0, white = 0;
      own.forEach(o => { if (o > 0) black++; else if (o < 0) white++; });
      return { black, white, dead: this.b.reduce((n, v, p) => n + (v && own[p] && (own[p] > 0 ? 1 : 2) !== v ? 1 : 0), 0) };
    },
    result() {
      if (!this.over()) return null;
      if (!this.final) {
        const { black, white, dead } = this.tally(), w = white + GO_KOMI, d = black - w;
        const why = this.passes >= 2 ? '' : 'Three hundred moves played. ';
        const deadNote = dead ? ` ${dead} stone${dead === 1 ? '' : 's'} that could not escape count${dead === 1 ? 's' : ''} as captured.` : '';
        this.final = { winner: d > 0 ? 0 : 1, text: `${why}You ${black}, the Scribe ${white} + 7 komi = ${w}. ${d > 0 ? `You win by ${d}.` : `The Scribe wins by ${-d}.`}${deadNote}` };
      }
      return this.final;
    },
    snapshot() { return [this.b.slice(), this.ko, this.passes, this.ply, this.last, this.caps.slice()]; },
    restore(s) { this.b = s[0].slice(); this.ko = s[1]; this.passes = s[2]; this.ply = s[3]; this.last = s[4]; this.caps = s[5].slice(); this.final = null; },
    aiPlan(pl, budget) {
      const col = pl + 1, pass = [{ pl, pass: true }];
      // After the visitor passes, pass too if the count already favours the Scribe.
      if (this.passes === 1) { const { black, white } = this.tally(); if ((col === 2 ? white + GO_KOMI - black : black - white - GO_KOMI) > 0) return pass; }
      const { root } = goSearch(this, col, budget || BUDGET_MS[LEVEL.name]);
      const kids = root.kids.filter(c => c.n).sort((a, b) => b.n - a.n);
      if (!kids.length) return pass;
      let pick0 = kids[0];
      // Gentle chooses loosely among its better candidates.
      if (LEVEL.name === 'gentle' && kids.length > 1 && Math.random() < 0.35) pick0 = kids[1 + ((Math.random() * Math.min(3, kids.length - 1)) | 0)];
      if (pick0.p < 0) return pass;
      return [{ pl, p: pick0.p }];
    },
  };

  /* -------------------------------------------------------------------- Halma
   * A 16 x 16 board, index r*16+c, row 0 nearest the visitor. Each camp is the
   * 19 squares of a corner (rows of 5, 5, 4, 3 and 2): the visitor's at (0, 0),
   * the Scribe's at (15, 15). b holds 0 empty, 1 visitor, 2 Scribe. */
  const HM_N = 16, HM_MEN = 19;
  const HM_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  /* Four players play from all four corners (0 near left, 1 far left, 2 far right, 3 near right: clockwise, so play
   * passes to the left),
   * with camps of 13 (rows of 4, 4, 3 and 2); two play from corners 0 and 2, with camps of 19. Each races to
   * the corner opposite its own. */
  const HM_CORNER = [[0, 0], [15, 0], [15, 15], [0, 15]];
  const hmCamp = (k, size) => {
    const out = [], [r0, c0] = HM_CORNER[k], w = size === 19 ? 5 : 4, sum = size === 19 ? 5 : 4;
    for (let dr = 0; dr < w; dr++) for (let dc = 0; dc < w; dc++) if (dr + dc <= sum) out.push((r0 ? 15 - dr : dr) * HM_N + (c0 ? 15 - dc : dc));
    return out;
  };
  const HM_CAMP = [hmCamp(0, 19), hmCamp(2, 19)]; // the two camps of the game for two (the board marks every camp)
  const hmGoal = camp => { const a = new Uint8Array(256); camp.forEach(i => { a[i] = 1; }); return a; };
  const HM_GOAL = [hmGoal(HM_CAMP[1]), hmGoal(HM_CAMP[0])];
  const HM_LIMIT = 400; // plies: two hundred moves each
  const HALMA = {
    ...PLAYERS, maxPlayers: 4, playerCounts: [2, 4], COLOURS: ['Red', 'Gold', 'Blue', 'Green'], CORNER: HM_CORNER, campOf: hmCamp,
    id: 'halma', name: 'Halma', dice: false, first: 0, N: HM_N, CAMP: HM_CAMP, GOAL: HM_GOAL,
    rules: [
      'You play red and move first. Move all 19 of your men into the Scribe\'s camp in the far corner before the Scribe fills yours.',
      'A man steps to any empty square next to it, across, up or down, or diagonally.',
      'Or it leaps: over one piece next to it, of either colour, onto the empty square just beyond. Nothing is captured, and a man may keep leaping in the same turn, as far as the chain goes.',
      'A man that reaches the far camp may move inside it but may not leave it again.',
      'You win when all your men are in the far camp. If the far camp is full and at least one man in it is yours, you win too, so no one can block a camp by staying home.',
      'House rule: after two hundred moves each, whoever has more men home wins, then whoever is closer overall.',
      'Four can play, one from each corner with 13 men, each racing to the corner opposite (choose in Options, and whether the Scribe or a friend takes each seat).'
    ],
    source: 'Halma as published by George Howard Monks in 1884, for two or four, with the modern rule against blocking a camp.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.filter((_, k) => this.n === 4 || k % 2 === 0);
      this.corner = this.n === 4 ? [0, 1, 2, 3] : [0, 2];
      const size = this.n === 4 ? 13 : 19;
      this.men0 = size;
      // Own properties for this game: each seat's camp, and the camp it races to (the corner across the board).
      this.CAMP = this.corner.map(k => hmCamp(k, size));
      this.GOAL = this.corner.map(k => hmGoal(hmCamp((k + 2) % 4, size)));
      this.target = this.corner.map(k => HM_CORNER[(k + 2) % 4]);
      const b = new Uint8Array(256);
      this.CAMP.forEach((camp, s) => camp.forEach(i => { b[i] = s + 1; }));
      this.b = b; this.ply = 0;
    },
    goalCamp(pl) { const k = (this.corner[pl] + 2) % 4; return hmCamp(k, this.men0); },
    // How far square i is from pl's far corner, counted in diagonal rows.
    dist(pl, i) { const [tr, tc] = this.target[pl]; return Math.abs((i >> 4) - tr) + Math.abs((i & 15) - tc); },
    home(pl) { let n = 0; for (const i of this.goalCamp(pl)) if (this.b[i] === pl + 1) n++; return n; },
    men(pl) { const out = []; for (let i = 0; i < 256; i++) if (this.b[i] === pl + 1) out.push(i); return out; },
    // Every square the man on i can end on, with the path that gets there.
    reach(i) {
      const b = this.b, pl = b[i] - 1, GOAL = this.GOAL[pl], locked = GOAL[i], out = [];
      const r0 = i >> 4, c0 = i & 15;
      for (const [dr, dc] of HM_DIRS) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r > 15 || c < 0 || c > 15) continue;
        const j = r * 16 + c;
        if (!b[j] && (!locked || GOAL[j])) out.push({ pl, from: i, to: j, path: [j] });
      }
      // Leaps: a search over landing squares, with the man lifted off its square.
      b[i] = 0;
      const seen = new Set([i]), queue = [[i, []]];
      while (queue.length) {
        const [at, path] = queue.shift(), r1 = at >> 4, c1 = at & 15;
        for (const [dr, dc] of HM_DIRS) {
          const mr = r1 + dr, mc = c1 + dc, lr = r1 + 2 * dr, lc = c1 + 2 * dc;
          if (lr < 0 || lr > 15 || lc < 0 || lc > 15) continue;
          const land = lr * 16 + lc;
          if (!b[mr * 16 + mc] || b[land] || seen.has(land)) continue;
          seen.add(land);
          const np = path.concat([land]);
          if (!locked || GOAL[land]) out.push({ pl, from: i, to: land, path: np });
          queue.push([land, np]);
        }
      }
      b[i] = pl + 1;
      return out;
    },
    legal(pl) {
      if (this.winner() !== null) return [];
      const out = [];
      for (const i of this.men(pl)) out.push(...this.reach(i));
      return out;
    },
    apply(m) {
      if (m.pass) { this.ply++; return { note: '' }; }
      const GOAL = this.GOAL[m.pl], wasHome = GOAL[m.from], who = this.who(m.pl);
      this.b[m.from] = 0; this.b[m.to] = m.pl + 1; this.ply++;
      const leaps = Math.max(Math.abs((m.path[0] >> 4) - (m.from >> 4)), Math.abs((m.path[0] & 15) - (m.from & 15))) === 2 ? m.path.length : 0;
      const parts = [];
      if (leaps > 1) parts.push(`${who} ${this.v(m.pl, 'leap')} ${leaps} times.`);
      if (!wasHome && GOAL[m.to]) {
        const n = this.home(m.pl);
        parts.push(who === 'You' ? `${n} of your men ${n === 1 ? 'is' : 'are'} home.` : `${n} of ${this.whose(m.pl, true)} men ${n === 1 ? 'is' : 'are'} home.`);
      }
      return { note: parts.join(' ') };
    },
    winner() {
      for (const pl of this.seatList()) {
        const n = this.home(pl);
        if (n === this.men0) return pl;
        if (n && this.goalCamp(pl).every(i => this.b[i])) return pl;
      }
      return null;
    },
    total(pl) { let d = 0; for (const i of this.men(pl)) d += this.dist(pl, i); return d; },
    skipTurn(pl) {
      if (this.winner() !== null || this.legal(pl).length || !this.others(pl).some(o => this.legal(o).length)) return '';
      if (this.names) return `${this.whose(pl)} men are boxed in, so ${this.whom(pl)} ${this.v(pl, 'pass', 'passes')}.`;
      return pl === 0 ? 'Your men are boxed in, so you pass.' : 'The Scribe\'s men are boxed in, and it passes.';
    },
    result() {
      const w = this.winner();
      if (this.n > 2) { // four from the corners: the first home, or after two hundred moves each the most men home, then the nearest
        if (w !== null) return { winner: w, text: `${this.who(w) === 'You' ? 'All your men are' : `${this.whose(w)} men are`} home in the far corner.` };
        if (this.ply >= HM_LIMIT / 2 * this.n || this.seatList().every(s => !this.legal(s).length)) {
          const key = s => this.home(s) * 1000 - this.total(s), top = Math.max(...this.seatList().map(key)), best = this.seatList().filter(s => key(s) === top);
          return { winner: best.length === 1 ? best[0] : -1, text: `Two hundred moves each. Men home: ${this.seatList().map(s => `${this.names ? this.names[s].replace(/^The /, 'the ') : s} ${this.home(s)}`).join(', ')}.` };
        }
        return null;
      }
      if (w !== null) return { winner: w, text: w === 0 ? (this.home(0) === HM_MEN ? 'All your men reached the Scribe\'s camp.' : 'The Scribe\'s camp is full, and your men are in it.') : (this.home(1) === HM_MEN ? 'All the Scribe\'s men reached your camp.' : 'Your camp is full, and the Scribe\'s men are in it.') };
      if (this.ply >= HM_LIMIT || (!this.legal(0).length && !this.legal(1).length)) {
        const a = this.home(0), b = this.home(1), da = this.total(0), db = this.total(1);
        const winner = a !== b ? (a > b ? 0 : 1) : da !== db ? (da < db ? 0 : 1) : -1;
        const text = a !== b ? `Two hundred moves each. Men home: you ${a}, the Scribe ${b}.` : winner < 0 ? 'Two hundred moves each, dead level. The game is drawn.' : `Two hundred moves each, ${a} men home apiece; ${winner === 0 ? 'yours are' : 'the Scribe\'s are'} closer to home.`;
        return { winner, text };
      }
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply]; },
    restore(s) { this.b = s[0].slice(); this.ply = s[1]; },
    turns(pl) {
      const ms = this.legal(pl);
      if (!ms.length) return [[{ pl, pass: true }]];
      const G = this.GOAL[pl], gain = m => this.dist(pl, m.from) - this.dist(pl, m.to) + (G[m.to] && !G[m.from] ? 2 : 0);
      ms.sort((x, y) => gain(y) - gain(x));
      return ms.slice(0, 36).map(m => [m]);
    },
    terminal(pl, depth) {
      const w = this.winner();
      if (w !== null) return w === pl ? 1000 + depth : -1000 - depth;
      if (this.ply >= HM_LIMIT) { const d = this.home(pl) - this.home(1 - pl); return d * 50 + (this.total(1 - pl) - this.total(pl)); }
      return null;
    },
    // Distance still to travel, squared a little so no man is left behind.
    score(pl) {
      let s = 0;
      const G = this.GOAL[pl];
      for (let i = 0; i < 256; i++) if (this.b[i] === pl + 1) { const d = this.dist(pl, i); s -= d + 0.05 * d * d; if (G[i]) s += 3; }
      return s;
    },
    evaluate(pl) { return this.score(pl) - this.score(1 - pl); },
    // At a table for four the search for two does not fit: each Scribe takes the move that carries its own men
    // furthest, a little less carefully at the gentler levels.
    aiPlan(pl, depth) {
      if (this.n <= 2) return bestPlan(this, pl, depth, 3);
      const moves = this.turns(pl).map(t => t[0]);
      if (moves[0].pass) return [moves[0]];
      const s = this.snapshot(), slack = { gentle: 6, fair: 1.5, sharp: 0 }[LEVEL.name] ?? 1.5;
      const val = moves.map(m => { this.apply(m); const v = this.score(pl) + Math.random() * slack; this.restore(s); return v; });
      let k = 0; val.forEach((v, j) => { if (v > val[k]) k = j; });
      return [moves[k]];
    },
  };

  /* ------------------------------------------------------------ Dots and Boxes
   * A 4 x 4 grid of boxes between 5 x 5 dots. Edges 0-19 are horizontal (row r
   * of dots 0-4, column c 0-3, index r*4+c); 20-39 are vertical (box row r 0-3,
   * dot column c 0-4, index 20 + r*5+c). Box (r, c) is index r*4+c. */
  // The grid size can change (4 x 4 or 5 x 5 boxes), so these tables are rebuilt by dbBuild().
  let DB_N, DB_EDGES, DB_BOX_EDGES, DB_EDGE_BOXES;
  function dbBuild(n) {
    DB_N = n;
    const dbH = (r, c) => r * n + c, dbV = (r, c) => n * (n + 1) + r * (n + 1) + c;
    DB_EDGES = 2 * n * (n + 1);
    DB_BOX_EDGES = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) DB_BOX_EDGES.push([dbH(r, c), dbH(r + 1, c), dbV(r, c), dbV(r, c + 1)]);
    DB_EDGE_BOXES = Array.from({ length: DB_EDGES }, () => []);
    DB_BOX_EDGES.forEach((es, b) => es.forEach(e => DB_EDGE_BOXES[e].push(b)));
  }
  dbBuild(4);
  const DOTSBOXES = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Gold', 'Blue', 'Red', 'Green'],
    id: 'dotsboxes', name: 'Dots and Boxes', dice: false, first: 0, N: DB_N, EDGES: DB_EDGES,
    BOX_EDGES: DB_BOX_EDGES, EDGE_BOXES: DB_EDGE_BOXES,
    variants: [{ id: '4', label: '4 × 4' }, { id: '5', label: '5 × 5' }],
    variant: '4',
    setVariant(id) {
      const n = id === '5' ? 5 : 4;
      dbBuild(n); this.variant = String(n);
      this.N = DB_N; this.EDGES = DB_EDGES; this.BOX_EDGES = DB_BOX_EDGES; this.EDGE_BOXES = DB_EDGE_BOXES;
    },
    rules: [
      'Take turns drawing a line between two neighbouring dots, across or up and down.',
      'Close the fourth side of a box and it is yours: you score it and draw again.',
      'When every line is drawn, the player with the most boxes wins.',
      'Two, three or four can play, in turn round the table: choose how many in Options, and whether the Scribe or a friend takes each seat.',
      'A tip: try not to draw the third side of a box, unless you have to.'
    ],
    source: 'The rules Édouard Lucas published as "la pipopipette", here on a grid of sixteen boxes.',
    followPrompt: 'You closed a box, so draw another line.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.drawn = Array(DB_EDGES).fill(false); this.by = Array(DB_EDGES).fill(-1); this.owner = Array(DB_N * DB_N).fill(-1); this.score = this.seatList().map(() => 0);
    },
    sides(b) { let n = 0; for (const e of DB_BOX_EDGES[b]) if (this.drawn[e]) n++; return n; },
    gain(e) { let n = 0; for (const b of DB_EDGE_BOXES[e]) if (this.sides(b) === 3) n++; return n; },
    gift(e) { let n = 0; for (const b of DB_EDGE_BOXES[e]) if (this.sides(b) === 2) n++; return n; },
    left() { let n = 0; for (const d of this.drawn) if (!d) n++; return n; },
    legal(pl) { const out = []; for (let e = 0; e < DB_EDGES; e++) if (!this.drawn[e]) out.push({ pl, e }); return out; },
    apply(m) {
      this.drawn[m.e] = true; if (this.by) this.by[m.e] = m.pl; // who drew it, so a resumed table can colour it
      const boxes = [];
      for (const b of DB_EDGE_BOXES[m.e]) if (this.sides(b) === 4 && this.owner[b] < 0) { this.owner[b] = m.pl; this.score[m.pl]++; boxes.push(b); }
      let note = '';
      if (boxes.length && this.names) note = this.who(m.pl) === 'You' ? (boxes.length > 1 ? 'Two boxes for you.' : 'A box for you.') : `${this.who(m.pl)} closes ${boxes.length > 1 ? 'two boxes' : 'a box'}.`;
      else if (boxes.length) note = m.pl === 0 ? (boxes.length > 1 ? 'Two boxes for you.' : 'A box for you.') : (boxes.length > 1 ? 'The Scribe closes two boxes.' : 'The Scribe closes a box.');
      const followUp = boxes.length && this.left() ? this.legal(m.pl) : null;
      return { boxes, note, followUp };
    },
    result() {
      if (this.left()) return null;
      if (this.n > 2) { // at a table for more than two, the most boxes; a tie at the top is a draw
        const top = Math.max(...this.score), best = this.seatList().filter(s => this.score[s] === top);
        return { winner: best.length === 1 ? best[0] : -1, text: `Final count: ${this.seatList().map(s => `${this.names ? this.names[s].replace(/^The /, 'the ') : s} ${this.score[s]}`).join(', ')}.`.replace(': the', ': The') };
      }
      const [a, b] = this.score;
      return { winner: a > b ? 0 : b > a ? 1 : -1, text: a === b ? `${a} boxes each. The game is drawn.` : `Final count: you ${a} boxes, the Scribe ${b}.` };
    },
    snapshot() { return [this.drawn.slice(), this.owner.slice(), this.score.slice()]; }, // (by, who drew each line, is only for the table)
    restore(s) { this.drawn = s[0].slice(); this.owner = s[1].slice(); this.score = s[2].slice(); },
    // Exact endgame: the best final margin for the player to move, over the remaining edges.
    solve(budgetMs) {
      const edges = []; for (let e = 0; e < DB_EDGES; e++) if (!this.drawn[e]) edges.push(e);
      const k = edges.length, memo = new Map(), stop = Date.now() + budgetMs;
      const sides = this.drawn.slice();
      const gainOf = (e) => { let n = 0; for (const b of DB_EDGE_BOXES[e]) { let s = 0; for (const x of DB_BOX_EDGES[b]) if (sides[x]) s++; if (s === 3) n++; } return n; };
      let nodes = 0;
      const f = (mask) => {
        if (mask === (1 << k) - 1) return 0;
        const hit = memo.get(mask); if (hit !== undefined) return hit;
        if ((++nodes & 1023) === 0 && Date.now() > stop) throw OUT_OF_TIME;
        let best = -Infinity;
        for (let j = 0; j < k; j++) {
          if (mask & (1 << j)) continue;
          const e = edges[j], g = gainOf(e);
          sides[e] = true;
          const v = g ? g + f(mask | (1 << j)) : -f(mask | (1 << j));
          sides[e] = false;
          if (v > best) best = v;
        }
        memo.set(mask, best); return best;
      };
      // Pick the edge with the best value, preferring captures on ties.
      let pickE = -1, pickV = -Infinity;
      for (let j = 0; j < k; j++) {
        const e = edges[j], g = gainOf(e);
        sides[e] = true;
        const v = g ? g + f(1 << j) : -f(1 << j);
        sides[e] = false;
        if (v > pickV || (v === pickV && g)) { pickV = v; pickE = e; }
      }
      return pickE;
    },
    // One move for the player to move, by level.
    pickEdge(budget = BUDGET_MS[LEVEL.name]) {
      const free = []; for (let e = 0; e < DB_EDGES; e++) if (!this.drawn[e]) free.push(e);
      const rnd = a => a[(Math.random() * a.length) | 0];
      const takes = free.filter(e => this.gain(e) > 0), safe = free.filter(e => !this.gain(e) && !this.gift(e));
      if (LEVEL.name === 'gentle') {
        if (takes.length && Math.random() < 0.75) return rnd(takes);
        if (safe.length && Math.random() < 0.7) return rnd(safe);
        return rnd(free);
      }
      const limit = LEVEL.name === 'sharp' ? 22 : 15;
      // The exact endgame weighs one side against the other: at a table for more than two it is not the game.
      if ((this.n || 2) === 2 && free.length <= limit && !safe.length && budget > 40) {
        try { return this.solve(budget); } catch (e) { if (e !== OUT_OF_TIME) throw e; }
      }
      if (takes.length) return takes[0];
      if (safe.length) return rnd(safe);
      // Every line gives boxes away: give away as few as possible.
      let best = free[0], bestLoss = Infinity;
      for (const e of free) {
        const s = this.snapshot(); this.drawn[e] = true;
        let loss = 0, again = true;
        while (again) { again = false; for (let x = 0; x < DB_EDGES; x++) if (!this.drawn[x] && this.gain(x)) { loss += this.gain(x); this.drawn[x] = true; again = true; } }
        this.restore(s);
        if (loss < bestLoss) { bestLoss = loss; best = e; }
      }
      return best;
    },
    aiPlan(pl) {
      const s = this.snapshot(), plan = [], t0 = Date.now(), budget = BUDGET_MS[LEVEL.name];
      for (;;) {
        if (!this.left()) break;
        // Every line in a turn shares the level's thinking budget.
        const m = { pl, e: this.pickEdge(budget - (Date.now() - t0)) };
        plan.push(m);
        const r = this.apply(m);
        if (!r.followUp) break;
      }
      this.restore(s);
      return plan;
    },
  };

  /* -------------------------------------------------------------- Chaturaji
     Four-handed chaturanga with dice, as al-Biruni described it about 1030 and
     Murray read him: each for himself, kings can be taken, captures score.
     Board cells are y * 8 + x, x the file from the visitor's left, y the rank
     away from the visitor. A cell holds 0 or (seat << 3 | type). */
  const CJ_KING = 1, CJ_ELEPHANT = 2, CJ_HORSE = 3, CJ_BOAT = 4, CJ_PAWN = 5;
  const CJ_VAL = [0, 5, 4, 3, 2, 1];
  const CJ_NAME = ['', 'king', 'elephant', 'horse', 'boat', 'pawn'];
  const CJ_SEAT = ['Yellow', 'Black', 'Red', 'Green']; // the visitor, then clockwise
  // [king, elephant, horse, boat] squares, the pawn row, and the pawns' step
  const CJ_SETUP = [
    { back: [[3, 0], [2, 0], [1, 0], [0, 0]], pawns: [[0, 1], [1, 1], [2, 1], [3, 1]], dir: [0, 1] },
    { back: [[0, 4], [0, 5], [0, 6], [0, 7]], pawns: [[1, 4], [1, 5], [1, 6], [1, 7]], dir: [1, 0] },
    { back: [[4, 7], [5, 7], [6, 7], [7, 7]], pawns: [[4, 6], [5, 6], [6, 6], [7, 6]], dir: [0, -1] },
    { back: [[7, 3], [7, 2], [7, 1], [7, 0]], pawns: [[6, 0], [6, 1], [6, 2], [6, 3]], dir: [-1, 0] },
  ];
  // Which pieces each face of a die moves: 1 and 5 king or pawn, 2 boat, 3 horse, 4 and 6 elephant.
  const CJ_FACE = [null, [CJ_KING, CJ_PAWN], [CJ_BOAT], [CJ_HORSE], [CJ_ELEPHANT], [CJ_KING, CJ_PAWN], [CJ_ELEPHANT]];
  const CJ_FACES_FOR = [null, [1, 5], [4, 6], [3], [2], [1, 5]]; // by piece type
  // A pawn on the far line becomes the piece whose line it reached: boat, horse, elephant, king, king, elephant, horse, boat.
  const CJ_PROMO = [CJ_BOAT, CJ_HORSE, CJ_ELEPHANT, CJ_KING, CJ_KING, CJ_ELEPHANT, CJ_HORSE, CJ_BOAT];
  const CJ_KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const CJ_K8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const CJ_ROUNDS = 30;
  const cjIn = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
  const cjHit = k => 1 - Math.pow((6 - k) / 6, 2); // chance two dice show at least one of k faces

  const CHATURAJI = {
    SEATS: CJ_SEAT,
    id: 'chaturaji', name: 'Chaturaji', dice: true, pipDice: true, first: 0, seats: 4, extraNote: '', ROUNDS: CJ_ROUNDS, SEATS: CJ_SEAT, NAME: CJ_NAME, VAL: CJ_VAL,
    stopLabel: 'Skip',
    rules: [
      'Four armies, each for itself. You play yellow, nearest you; Black, Red and Green are three Scribes, and play passes clockwise, to your left.',
      'Throw two dice. Each die lets one piece of its kind move once: 1 or 5 the king or a pawn, 2 the boat, 3 the horse, 4 or 6 the elephant. Use the dice in either order, use one, or skip with the Skip button.',
      'The king moves one square any way, the elephant like a rook, the horse like a knight, and the boat jumps exactly two squares diagonally. Pawns step one square forward, away from your side, and take one square diagonally forward. There is no check: kings are taken like any other piece.',
      'A pawn that reaches the far edge becomes the piece that began on that line (boat, horse, elephant), but only if you have lost one of those. Otherwise it stays a pawn.',
      'If a boat\'s move makes a square of four boats, it takes the other three.',
      'Every capture scores: king 5, elephant 4, horse 3, boat 2, pawn 1. A player who loses the king is out, and the rest of that army stays on the board to be taken.',
      'Take all three kings and you win: that is chaturaji. Lose yours and you lose. After 30 rounds, the highest score among the kings still standing wins.'
    ],
    source: 'After al-Biruni\'s account of about 1030, as read by H. J. R. Murray (A History of Chess, 1913), with cubic dice. The throne rule (sinhasana) and the ransoming of kings are left out, and the 30-round limit is ours.',
    init() {
      this.b = new Int8Array(64);
      CJ_SETUP.forEach((s, seat) => {
        s.back.forEach(([x, y], k) => { this.b[y * 8 + x] = (seat << 3) | (k + 1); });
        s.pawns.forEach(([x, y]) => { this.b[y * 8 + x] = (seat << 3) | CJ_PAWN; });
      });
      this.alive = [true, true, true, true]; this.score = [0, 0, 0, 0]; this.kings = [[], [], [], []]; // whose kings each seat took
      this.seat = 0; this.round = 1; this.left = []; this.over = null; this.outNoted = [false, false, false, false];
    },
    seatOf(v) { return v >> 3; }, typeOf(v) { return v & 7; },
    count(seat, type) { let n = 0; for (let i = 0; i < 64; i++) { const v = this.b[i]; if (v && (v >> 3) === seat && (v & 7) === type) n++; } return n; },
    roll() { const a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0); return { faces: [a, b], value: a + b }; },
    rollName(r) {
      const say = f => `${f} (${CJ_FACE[f].map(t => CJ_NAME[t]).join(' or ')})`;
      return r.faces[0] === r.faces[1] ? `double ${say(r.faces[0])}` : `${say(r.faces[0])} and ${say(r.faces[1])}`;
    },
    // Every move one piece of the given types can make; the die is noted on each.
    pieceMoves(seat, i, die, face, out) {
      const v = this.b[i], t = v & 7, x = i & 7, y = i >> 3, own = j => this.b[j] && (this.b[j] >> 3) === seat;
      const add = (nx, ny) => { const j = ny * 8 + nx; if (!own(j)) out.push({ seat, from: i, to: j, die, face, cap: this.b[j] || 0 }); };
      if (t === CJ_KING) { for (const [dx, dy] of CJ_K8) if (cjIn(x + dx, y + dy)) add(x + dx, y + dy); }
      else if (t === CJ_HORSE) { for (const [dx, dy] of CJ_KN) if (cjIn(x + dx, y + dy)) add(x + dx, y + dy); }
      else if (t === CJ_BOAT) { for (const dx of [-2, 2]) for (const dy of [-2, 2]) if (cjIn(x + dx, y + dy)) add(x + dx, y + dy); }
      else if (t === CJ_ELEPHANT) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          let nx = x + dx, ny = y + dy;
          while (cjIn(nx, ny)) { const j = ny * 8 + nx; if (own(j)) break; add(nx, ny); if (this.b[j]) break; nx += dx; ny += dy; }
        }
      } else if (t === CJ_PAWN) {
        const [dx, dy] = CJ_SETUP[seat].dir, fx = x + dx, fy = y + dy;
        if (cjIn(fx, fy) && !this.b[fy * 8 + fx]) add(fx, fy);
        const side = dx ? [[dx, 1], [dx, -1]] : [[1, dy], [-1, dy]];
        for (const [sx, sy] of side) { const nx = x + sx, ny = y + sy; if (cjIn(nx, ny)) { const w = this.b[ny * 8 + nx]; if (w && (w >> 3) !== seat) add(nx, ny); } }
      }
    },
    movesFor(seat, faces, pl) {
      const out = [], seen = new Set();
      faces.forEach((f, die) => {
        if (faces.indexOf(f) !== die) return; // a double: the second die offers the same moves
        const types = CJ_FACE[f], got = [];
        for (let i = 0; i < 64; i++) { const v = this.b[i]; if (v && (v >> 3) === seat && types.includes(v & 7)) this.pieceMoves(seat, i, die, f, got); }
        for (const m of got) { const k = m.from * 64 + m.to; if (!seen.has(k)) { seen.add(k); m.pl = pl; out.push(m); } }
      });
      return out;
    },
    // At the start of a turn: the moves the throw allows, plus a skip for the visitor.
    legal(pl, value, r) {
      if (this.over) return [];
      if (r) this.left = r.faces.slice();
      const seat = this.people ? pl : pl === 0 ? 0 : this.seat;
      if (this.people && seat !== this.seat) return [];
      const out = this.movesFor(seat, this.left, pl);
      if (out.length && (this.people ? this.people[seat] : pl === 0)) out.push({ pl, seat, pass: true }); // a person may let the throw go
      return out;
    },
    get followPrompt() {
      const f = this.left[0];
      return f ? `Now move with your other die, ${f} (${CJ_FACE[f].map(t => 'the ' + CJ_NAME[t]).join(' or ')}), or press Skip.` : '';
    },
    who(seat) { return isYou(this, seat) ? 'You' : CJ_SEAT[seat]; },
    pieceName(v) { return isYou(this, v >> 3) ? 'your ' + CJ_NAME[v & 7] : `${CJ_SEAT[v >> 3]}'s ${CJ_NAME[v & 7]}`; },
    take(seat, j, words) {
      const v = this.b[j]; if (!v) return;
      this.b[j] = 0; this.score[seat] += CJ_VAL[v & 7];
      words.push(this.pieceName(v));
      if ((v & 7) === CJ_KING && this.alive[v >> 3] && !this.count(v >> 3, CJ_KING)) { this.alive[v >> 3] = false; this.kings[seat].push(v >> 3); }
    },
    apply(m) {
      const seat = m.seat, me = isYou(this, seat); // online, every army by its colour
      if (m.pass) {
        const first = this.left.length === 2; this.left = [];
        return { note: me ? (first ? 'You let the throw go.' : '') : `${CJ_SEAT[seat]} lets the throw go.`, moved: [] };
      }
      const k = this.left.indexOf(m.face); if (k >= 0) this.left.splice(k, 1);
      const v = this.b[m.from], words = [], captured = [], gained = this.score[seat];
      if (this.b[m.to]) captured.push(m.to);
      this.take(seat, m.to, words);
      this.b[m.to] = v; this.b[m.from] = 0;
      let triumph = false, promo = 0;
      if ((v & 7) === CJ_BOAT) { // the boat's triumph: four boats in a square
        const x = m.to & 7, y = m.to >> 3;
        for (const [ox, oy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
          const sq = [[x + ox, y + oy], [x + ox + 1, y + oy], [x + ox, y + oy + 1], [x + ox + 1, y + oy + 1]];
          if (!sq.every(([a, c]) => cjIn(a, c))) continue;
          const cells = sq.map(([a, c]) => c * 8 + a), others = cells.filter(j => j !== m.to);
          if (others.every(j => this.b[j] && (this.b[j] & 7) === CJ_BOAT && (this.b[j] >> 3) !== seat)) {
            for (const j of others) { captured.push(j); this.take(seat, j, words); }
            triumph = true; break;
          }
        }
      }
      if ((v & 7) === CJ_PAWN) {
        const [dx, dy] = CJ_SETUP[seat].dir, x = m.to & 7, y = m.to >> 3;
        const far = dx ? (dx > 0 ? x === 7 : x === 0) : (dy > 0 ? y === 7 : y === 0);
        if (far) {
          const t = CJ_PROMO[dx ? y : x];
          if (t !== CJ_KING && !this.count(seat, t)) { this.b[m.to] = (seat << 3) | t; promo = t; }
        }
      }
      const name = me ? 'You' : CJ_SEAT[seat];
      let note = '';
      if (triumph) note = `${me ? 'Your' : name + '\'s'} boat completes a square of four and takes ${words.join(', ')}. `;
      else if (words.length) note = `${name} ${me ? 'take' : 'takes'} ${words[0]} (${this.score[seat] - gained}). `;
      if (promo) note += `${me ? 'Your' : name + '\'s'} pawn becomes ${promo === CJ_ELEPHANT ? 'an' : 'a'} ${CJ_NAME[promo]}. `;
      for (const s of [1, 2, 3, 0]) if (!this.alive[s] && !this.outNoted[s]) { this.outNoted[s] = true; if (s || this.people) note += `${CJ_SEAT[s]} is out of the game. `; }
      this.check(seat);
      const res = { note: note.trim(), captured, caps: captured, promo, triumph, moved: [m.to] };
      const person = this.people ? this.people[seat] : me, pl = this.people ? seat : 0;
      if (!this.over && person && this.left.length) {
        const f = this.movesFor(seat, this.left, pl);
        if (f.length) { f.push({ pl, seat, pass: true }); res.followUp = f; }
        else { this.left = []; res.note = (res.note + (this.people ? ` ${CJ_SEAT[seat]}'s other die has no move.` : ' Your other die has no move.')).trim(); }
      }
      return res;
    },
    check(seat) {
      if (this.over) return;
      if (this.people) { // online: the last king standing wins; with no person left in the game, the points decide
        const live = [0, 1, 2, 3].filter(s => this.alive[s]);
        if (live.length === 1) { const w = live[0], all = this.kings[w].length === 3; this.over = { winner: w === 0 ? 0 : 1, seats: [w], title: all ? `Chaturaji for ${CJ_SEAT[w]}` : `${CJ_SEAT[w]} wins`, text: `${all ? `${CJ_SEAT[w]} took all three kings: chaturaji, the full victory.` : `${CJ_SEAT[w]}'s is the last king standing.`} Scores: ${this.scoreLine()}.` }; }
        else if (!live.some(s => this.people[s])) this.limit();
        return;
      }
      if (!this.alive[0]) {
        const by = [1, 2, 3].find(s => this.kings[s].includes(0));
        this.over = { winner: 1, title: 'Your king is taken', text: `${CJ_SEAT[by]} took your king, and with it you are out. Scores: ${this.scoreLine()}.` };
      } else if (!this.alive[1] && !this.alive[2] && !this.alive[3]) {
        const all = this.kings[0].length === 3;
        this.over = { winner: 0, title: all ? 'Chaturaji' : 'You win', text: all ? `You took all three kings yourself: chaturaji, the full victory. Scores: ${this.scoreLine()}.` : `Yours is the last king standing. Scores: ${this.scoreLine()}.` };
      }
    },
    scoreLine() { return CJ_SEAT.map((n, s) => `${isYou(this, s) ? 'you' : n} ${this.score[s]}`).join(', '); },
    // The turn passes clockwise to the next player with a king; returns 0 for the visitor, 1 for a Scribe.
    passTurn() {
      if (this.over) return 0;
      let s = this.seat;
      let crossed = false;
      do { s = (s + 1) % 4; if (s === 0) { this.round++; crossed = true; } } while (!this.alive[s]);
      this.seat = s; this.left = [];
      if ((this.people ? crossed : s === 0) && this.round > CJ_ROUNDS) this.limit(); // online, the yellow army may be out
      return this.people ? s : s === 0 ? 0 : 1;
    },
    limit() {
      const live = [0, 1, 2, 3].filter(s => this.alive[s]), top = Math.max(...live.map(s => this.score[s]));
      const best = live.filter(s => this.score[s] === top);
      const line = `After ${this.round > CJ_ROUNDS ? CJ_ROUNDS + ' rounds' : 'the last person\'s king fell'} the scores are ${this.scoreLine()}.`;
      if (this.people) { this.over = { winner: best.includes(0) ? (best.length > 1 ? -1 : 0) : 1, seats: best, title: `${best.map(s => CJ_SEAT[s]).join(' and ')} ${best.length > 1 ? 'win' : 'wins'} on points`, text: line }; return; }
      if (best.length === 1 && best[0] === 0) this.over = { winner: 0, title: 'You win on points', text: line };
      else if (best.includes(0)) this.over = { winner: -1, title: 'A tie on points', text: line + ' You share the top score.' };
      else this.over = { winner: 1, title: `${best.map(s => CJ_SEAT[s]).join(' and ')} ${best.length > 1 ? 'win' : 'wins'} on points`, text: line };
    },
    ended() { return !!this.over; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    extra() { return false; },
    home() { return 0; },
    get scribeName() { return CJ_SEAT[this.seat]; },
    snapshot() { return { b: this.b.slice(), alive: this.alive.slice(), score: this.score.slice(), kings: this.kings.map(k => k.slice()), left: this.left.slice(), over: this.over, outNoted: this.outNoted.slice() }; },
    restore(s) { this.b = s.b.slice(); this.alive = s.alive.slice(); this.score = s.score.slice(); this.kings = s.kings.map(k => k.slice()); this.left = s.left.slice(); this.over = s.over; this.outNoted = s.outNoted.slice(); },
    // How well placed a seat is: its captures, minus what it stands to lose before its next turn, plus its threats.
    evaluate(seat, skipKing) {
      if (!this.alive[seat]) return -1000;
      const sharp = LEVEL.name === 'sharp';
      let e = this.score[seat] * 1.0 + (3 - [1, 2, 3, 0].filter(s => s !== seat && this.alive[s]).length) * 12;
      if (this.over) return e;
      // Who attacks each square, by seat, and with which types.
      const att = Array.from({ length: 4 }, () => new Map());
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v) continue;
        const s = v >> 3; if (!this.alive[s]) continue;
        const ms = []; this.pieceMoves(s, i, 0, 0, ms);
        for (const m of ms) {
          if ((v & 7) === CJ_PAWN && (m.to & 7) === (i & 7) && CJ_SETUP[s].dir[0] === 0) continue; // a pawn's forward step does not attack
          if ((v & 7) === CJ_PAWN && (m.to >> 3) === (i >> 3) && CJ_SETUP[s].dir[1] === 0) continue;
          const set = att[s].get(m.to) || new Set(); set.add(v & 7); att[s].set(m.to, set);
        }
      }
      const facesHit = types => { const f = new Set(); types.forEach(t => CJ_FACES_FOR[t].forEach(x => f.add(x))); return cjHit(f.size); };
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v) continue;
        const s = v >> 3, t = v & 7;
        if (s === seat) {
          let safe = 1;
          for (let o = 0; o < 4; o++) if (o !== seat && this.alive[o] && att[o].has(i)) safe *= 1 - facesHit(att[o].get(i));
          if (t === CJ_KING && skipKing) continue;
          const worth = t === CJ_KING ? (sharp ? 40 : 25) : CJ_VAL[t];
          e -= (1 - safe) * worth * (sharp ? 1 : 0.8);
          if (t === CJ_PAWN) { const [dx, dy] = CJ_SETUP[seat].dir, x = i & 7, y = i >> 3; e += 0.06 * (dx ? (dx > 0 ? x : 7 - x) : (dy > 0 ? y : 7 - y)); }
        } else if (sharp && att[seat].has(i)) {
          e += 0.18 * facesHit(att[seat].get(i)) * (t === CJ_KING && this.alive[s] ? 12 : CJ_VAL[t]);
        }
      }
      return e;
    },
    // The chance that some rival can take this seat's king with one throw, using both dice, before its next turn.
    kingRisk(seat) {
      let k = -1; for (let i = 0; i < 64; i++) if (this.b[i] && (this.b[i] >> 3) === seat && (this.b[i] & 7) === CJ_KING) { k = i; break; }
      if (k < 0) return 1;
      const saveB = this.b.slice(), hits = m => m.to === k;
      let safe = 1;
      for (let o = 0; o < 4; o++) {
        if (o === seat || !this.alive[o]) continue;
        let p = 0;
        for (let a = 1; a <= 6; a++) for (let c = a; c <= 6; c++) {
          let can = false;
          const first = this.movesFor(o, [a, c], 1);
          if (first.some(hits)) can = true;
          else for (const m1 of first) {
            const v = this.b[m1.from]; this.b[m1.to] = v; this.b[m1.from] = 0;
            const rest = m1.die === 0 ? [c] : [a];
            if (this.movesFor(o, rest, 1).some(hits)) can = true;
            this.b.set(saveB);
            if (can) break;
          }
          if (can) p += a === c ? 1 / 36 : 2 / 36;
        }
        safe *= 1 - p;
      }
      return 1 - safe;
    },
    // The Scribe whose turn it is tries every way to use its two dice, and keeps the best.
    // Sharp then looks again at its best few, counting two-move attacks on its king.
    aiPlan(pl, moves) {
      const seat = this.seat, root = this.snapshot(), faces = this.left.slice();
      const noise = pick(4, 0.5, 0.05), sharp = LEVEL.name === 'sharp', all = [];
      let best = [{ pl: 1, seat, pass: true }], bestV = this.evaluate(seat) + Math.random() * noise;
      const consider = (plan) => { const v = this.evaluate(seat) + Math.random() * noise; if (sharp) all.push({ plan: plan.slice(), v }); if (v > bestV) { bestV = v; best = plan.slice(); } };
      if (sharp) all.push({ plan: best, v: bestV });
      for (const m1 of this.movesFor(seat, faces, 1)) {
        this.apply(m1); const mid = this.snapshot();
        consider([m1]);
        if (!this.over && this.left.length) {
          for (const m2 of this.movesFor(seat, this.left, 1)) { this.apply(m2); consider([m1, m2]); this.restore(mid); }
        }
        this.restore(root);
      }
      this.restore(root);
      if (sharp) {
        all.sort((x, y) => y.v - x.v);
        let topV = -Infinity;
        for (const c of all.slice(0, 12)) {
          for (const m of c.plan) this.apply(m);
          const v = this.over ? c.v : this.evaluate(seat, true) - 45 * this.kingRisk(seat);
          this.restore(root);
          if (v > topV) { topV = v; best = c.plan; }
        }
      }
      if (LEVEL.name === 'gentle' && Math.random() < 0.35) { // the Gentle Scribe often just moves something
        const ms = this.movesFor(seat, faces, 1); if (ms.length) return [ms[(Math.random() * ms.length) | 0]];
      }
      return best;
    },
  };

  /* ------------------------------------------------------------------ Seega
     Lane's "khamsawee seega": a 5 x 5 board, twelve pieces each, placed two at
     a time; cells are y * 5 + x, x from the visitor's left, y away from them. */
  const SG_N = 5, SG_C = 12, SG_PIECES = 12, SG_QUIET = 40;
  const SG_D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const SEEGA = {
    id: 'seega', name: 'Seega', dice: false, first: 0,
    rules: [
      'You have twelve dark stones and the Scribe twelve pieces of red clay. Take turns placing two at a time on any empty square except the centre, you first.',
      'When all are placed, you move first, and your first move must go into the empty centre. After that, move one piece one square up, down or sideways onto an empty square.',
      'Trap an enemy piece between the piece you move and another of yours, along a row or column, and it is taken. One move can take up to three. You may move between two enemy pieces safely.',
      'After a capture, keep moving as long as you can capture again.',
      'If your move leaves the Scribe with no move, you must lift one of your own pieces to open a way, and the same holds for the Scribe.',
      'Take every enemy piece to win. If 20 moves each go by with no capture, whoever has more pieces wins.'
    ],
    source: 'Edward William Lane, Manners and Customs of the Modern Egyptians (1836), on the five-square seega. Lane gives no ending for a game that stalls; the 20-move rule is ours.',
    init() {
      this.b = new Int8Array(25); this.placed = [0, 0]; this.pairLeft = 0; this.started = false;
      this.chain = false; this.quiet = 0; this.over = null; this.moves = 0;
    },
    placing() { return this.placed[0] + this.placed[1] < 2 * SG_PIECES; },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    caps(pl, from, to) { // the enemy pieces a move from -> to would trap
      const me = pl + 1, foe = 2 - pl, x = to % 5, y = (to / 5) | 0, out = [];
      for (const [dx, dy] of SG_D4) {
        const ax = x + dx, ay = y + dy, bx = x + 2 * dx, by = y + 2 * dy;
        if (bx < 0 || bx >= 5 || by < 0 || by >= 5) continue;
        const a = ay * 5 + ax, c = by * 5 + bx;
        if (this.b[a] === foe && (this.b[c] === me && c !== from)) out.push(a);
      }
      return out;
    },
    steps(pl) {
      const out = [], me = pl + 1;
      for (let i = 0; i < 25; i++) {
        if (this.b[i] !== me) continue;
        const x = i % 5, y = (i / 5) | 0;
        for (const [dx, dy] of SG_D4) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5) continue;
          const j = ny * 5 + nx; if (this.b[j]) continue;
          out.push({ pl, from: i, to: j, cap: this.caps(pl, i, j).length });
        }
      }
      return out;
    },
    // Own pieces whose lifting would give the blocked side a move.
    openings(pl) {
      const out = [];
      for (let i = 0; i < 25; i++) {
        if (this.b[i] !== pl + 1) continue;
        this.b[i] = 0; const ok = this.steps(1 - pl).length > 0; this.b[i] = pl + 1;
        if (ok) out.push({ pl, lift: i });
      }
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.placing()) { const out = []; for (let i = 0; i < 25; i++) if (!this.b[i] && i !== SG_C) out.push({ pl, place: i }); return out; }
      let s = this.steps(pl);
      if (!this.started) s = s.filter(m => m.to === SG_C);
      if (this.chain) s = s.filter(m => m.cap);
      return s;
    },
    get followPrompt() {
      if (this.placing()) return 'Place your second stone.';
      if (this.lifting) return 'The Scribe is boxed in: pick one of your pieces to lift and open a way.';
      return 'Capture again: move a glowing piece.';
    },
    apply(m) {
      const pl = m.pl, me = pl === 0, who = me ? 'You' : 'The Scribe';
      if (m.place !== undefined) {
        this.b[m.place] = pl + 1; this.placed[pl]++;
        if (this.pairLeft === 0) this.pairLeft = 1; else this.pairLeft = 0;
        if (this.pairLeft === 1 && this.placed[pl] < SG_PIECES) { this.lifting = false; return { note: '', followUp: this.legal(pl) }; }
        this.pairLeft = 0;
        return { note: this.placing() ? '' : 'Every piece is placed. The centre square is the only empty one.' };
      }
      if (m.lift !== undefined) {
        this.b[m.lift] = 0; this.lifting = false;
        return { note: me ? 'You lift a piece to open a way for the Scribe.' : 'The Scribe lifts one of its pieces to open a way for you.', lifted: m.lift };
      }
      this.started = true; this.moves++;
      const taken = this.caps(pl, m.from, m.to);
      this.b[m.to] = this.b[m.from]; this.b[m.from] = 0;
      for (const j of taken) this.b[j] = 0;
      this.quiet = taken.length ? 0 : this.quiet + 1;
      const res = { note: '', taken, caps: taken };
      if (taken.length) res.note = `${who} ${me ? 'take' : 'takes'} ${taken.length === 1 ? 'a piece' : taken.length + ' pieces'}.`;
      if (!this.count(1 - pl)) { this.over = { winner: pl, text: me ? 'You have taken every one of the Scribe\'s pieces.' : 'The Scribe has taken every one of your pieces.' }; this.chain = false; return res; }
      if (taken.length) {
        this.chain = true;
        const more = this.steps(pl).filter(x => x.cap);
        if (more.length) { res.followUp = more; return res; }
      }
      this.chain = false;
      if (!this.steps(1 - pl).length) { // the other side is boxed in: open a way
        const o = this.openings(pl);
        if (o.length) { this.lifting = true; res.followUp = o; res.note = (res.note + (me ? ' The Scribe cannot move.' : ' You cannot move.')).trim(); return res; }
      }
      if (this.quiet >= SG_QUIET) {
        const a = this.count(0), c = this.count(1);
        this.over = { winner: a > c ? 0 : c > a ? 1 : -1, text: `Twenty moves each without a capture. You have ${a} pieces, the Scribe ${c}.` };
      }
      return res;
    },
    result(pl) {
      if (this.over) return this.over;
      if (!this.placing() && !this.legal(pl).length) { // boxed in by one's own pieces: the turn passes, and if neither can move it is over
        if (!this.steps(1 - pl).length) { const a = this.count(0), c = this.count(1); return { winner: a > c ? 0 : c > a ? 1 : -1, text: `Neither side can move. You have ${a} pieces, the Scribe ${c}.` }; }
      }
      return null;
    },
    skipTurn(pl) { return !this.over && !this.placing() && !this.legal(pl).length && this.steps(1 - pl).length ? (pl === 0 ? 'You cannot move, so the turn passes.' : 'The Scribe cannot move, so the turn passes.') : ''; },
    snapshot() { return [this.b.slice(), this.placed.slice(), this.pairLeft, this.started, this.chain, this.quiet, this.over, this.lifting, this.moves]; },
    restore(s) { this.b = s[0].slice(); this.placed = s[1].slice(); [, , this.pairLeft, this.started, this.chain, this.quiet, this.over, this.lifting, this.moves] = s; },
    turns(pl) {
      const out = [], walk = (seq) => {
        const ms = seq.length ? null : this.legal(pl);
        for (const m of ms || []) {
          const s = this.snapshot(); const r = this.apply(m);
          if (r.followUp && !this.over) this.extend([m], r.followUp, out); else out.push([m]);
          this.restore(s);
        }
      };
      walk([]);
      return out.sort((a, b) => b.reduce((n, m) => n + (m.cap || 0), 0) - a.reduce((n, m) => n + (m.cap || 0), 0));
    },
    extend(seq, follow, out) {
      for (const f of follow) {
        const s = this.snapshot(); const r = this.apply(f);
        if (r.followUp && !this.over && seq.length < 8) this.extend(seq.concat(f), r.followUp, out); else out.push(seq.concat(f));
        this.restore(s);
      }
    },
    terminal(pl, depth) { const r = this.over; if (!r) return null; return r.winner === -1 ? 0 : r.winner === pl ? 1000 + depth : -1000 - depth; },
    // Material first; then threats, room to move, and pieces that cannot be trapped (a friend or the edge on one side of each line).
    evaluate(pl) {
      const opp = 1 - pl, sp = this.steps(pl), so = this.steps(opp);
      let e = (this.count(pl) - this.count(opp)) * 10;
      e += (sp.filter(m => m.cap).length - so.filter(m => m.cap).length) * 2 + (sp.length - so.length) * 0.25;
      for (let i = 0; i < 25; i++) {
        const v = this.b[i]; if (!v) continue;
        const x = i % 5, y = (i / 5) | 0, side = v === pl + 1 ? 1 : -1;
        const firm = (ax, ay, bx, by) => { const a = ax < 0 || ax > 4 || ay < 0 || ay > 4 ? v : this.b[ay * 5 + ax], c = bx < 0 || bx > 4 || by < 0 || by > 4 ? v : this.b[by * 5 + bx]; return a === v || c === v; };
        if (firm(x - 1, y, x + 1, y) && firm(x, y - 1, x, y + 1)) e += 0.8 * side;
      }
      return e;
    },
    // Placing: build solid blocks, which cannot be trapped, and keep away from the centre's neighbours.
    placeScore(pl, i) {
      const x = i % 5, y = (i / 5) | 0; let s = 0;
      for (const [dx, dy] of SG_D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5) { s += 0.6; continue; } const v = this.b[ny * 5 + nx]; if (v === pl + 1) s += 1; else if (v) s -= 0.4; }
      if (Math.abs(x - 2) + Math.abs(y - 2) === 1) s -= 0.8;
      return s;
    },
    aiPlan(pl, depth) {
      if (this.placing()) {
        const noise = pick(4, 0.8, 0.2), plan = [], s = this.snapshot();
        for (let k = 0; k < 2 && this.placing(); k++) {
          let best = null, bv = -Infinity;
          for (const m of this.legal(pl)) { const v = this.placeScore(pl, m.place) + Math.random() * noise; if (v > bv) { bv = v; best = m; } }
          plan.push(best); const r = this.apply(best); if (!r.followUp) break;
        }
        this.restore(s);
        return plan;
      }
      return bestPlan(this, pl, depth, 6);
    },
  };

  /* -------------------------------------------------------------------- Tâb
     Lane's Egyptian race-and-capture game: four rows of W squares, a row of
     pieces each, four palm-stick dice. Cells are r * W + c, row 0 the
     visitor's home, row 3 the Scribe's, c from the visitor's left. Each row
     runs one way for both players: rows 0 and 2 to the right, 1 and 3 left. */
  const TB_DIR = [1, -1, 1, -1];
  const TB_P = { 1: 4 / 16, 2: 6 / 16, 3: 4 / 16, 4: 1 / 16, 6: 1 / 16 }; // chances of each throw
  const TAB = {
    id: 'tab', name: 'Tâb', dice: true, first: 0, W: 9, extraNote: 'A tâb, a 4 or a 6: throw again.',
    rules: [
      'You have a row of nine dark stones nearest you; the Scribe has nine pieces of red tile at the far side. Pieces travel through the rows as the arrows show: along your own row, back along the next, out along the third, and then round the two middle rows.',
      'Throw four palm sticks and count the white sides: one white is a tâb (1), two count 2, three count 3, four count 4, and none counts 6. A tâb, a 4 or a 6 earns another throw. Each throw moves one piece.',
      'A piece that has never moved needs a tâb to start, and then moves one square.',
      'Land on an enemy piece to take it. You may not land on your own.',
      'Once in its life a piece may go on into the enemy\'s home row instead of round the middle; it then comes back to the middle rows. A piece in the enemy\'s row cannot move while you still have pieces in your own home row.',
      'Take all the Scribe\'s pieces to win.'
    ],
    source: 'After Edward William Lane, Manners and Customs of the Modern Egyptians (1836). Lane\'s stacking of pieces (\'eggeh) is left out, each throw is moved as it is made, and after 150 throws each the side with more pieces wins: those are our choices.',
    init() {
      const W = this.W; this.pc = [];
      for (let c = 0; c < W; c++) this.pc.push({ pl: 0, cell: c, conv: false, entered: false, back: false, alive: true });
      for (let c = 0; c < W; c++) this.pc.push({ pl: 1, cell: 3 * W + c, conv: false, entered: false, back: false, alive: true });
      this.at = new Int16Array(4 * W).fill(-1); this.pc.forEach((p, k) => { this.at[p.cell] = k; });
      this.throws = 0; this.over = null;
    },
    home(pl) { return pl === 0 ? 0 : 3; },
    count(pl) { return this.pc.filter(p => p.alive && p.pl === pl).length; },
    atHome(pl) { const h = this.home(pl), W = this.W; return this.pc.some(p => p.alive && p.pl === pl && ((p.cell / W) | 0) === h); },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n || 6 }; },
    rollName(r) { return r.value === 1 ? 'a tâb (1)' : String(r.value); },
    // Every square a piece could reach in exactly v steps, with the path, and whether it ends having entered the enemy row.
    walk(p, v) {
      const W = this.W, pl = p.pl, h = this.home(pl), a = pl ? 2 : 1, b = pl ? 1 : 2, e = pl ? 0 : 3, out = [];
      const go = (cell, left, entered, path) => {
        if (!left) { out.push({ cell, entered, path }); return; }
        const r = (cell / W) | 0, c = cell % W, nc = c + TB_DIR[r];
        if (nc >= 0 && nc < W) return go(r * W + nc, left - 1, entered, path.concat(r * W + nc));
        const next = r === h ? [a] : r === a ? [b] : r === e ? [b] : entered ? [a] : [e, a];
        for (const nr of next) go(nr * W + c, left - 1, entered || nr === e, path.concat(nr * W + c));
      };
      go(p.cell, v, p.entered, []);
      return out;
    },
    legal(pl, value) {
      if (this.over) return [];
      const W = this.W, out = [], homeLeft = this.atHome(pl);
      this.pc.forEach((p, k) => {
        if (!p.alive || p.pl !== pl) return;
        if (!p.conv && value !== 1) return;
        const r = (p.cell / W) | 0;
        if (r === (pl ? 0 : 3) && homeLeft) return; // stuck in the enemy row while pieces remain at home
        for (const d of this.walk(p, value)) {
          const o = this.at[d.cell];
          if (o >= 0 && this.pc[o].pl === pl) continue;
          out.push({ pl, piece: k, from: p.cell, to: d.cell, path: d.path, entered: d.entered, cap: o >= 0 ? 1 : 0, start: !p.conv });
        }
      });
      return out;
    },
    steps(m) { return m.path; },
    apply(m) {
      const p = this.pc[m.piece], W = this.W, me = m.pl === 0, res = { note: '' };
      this.throws++;
      const o = this.at[m.to];
      if (o >= 0) { this.pc[o].alive = false; res.taken = o; res.caps = [m.to]; res.note = me ? 'You take a Scribe\'s piece.' : 'The Scribe takes one of your pieces.'; }
      this.at[m.from] = -1; this.at[m.to] = m.piece; p.cell = m.to; p.entered = m.entered;
      if (!p.conv) { p.conv = true; if (!res.note) res.note = me ? 'A tâb: your piece sets out.' : ''; }
      const r = (m.to / W) | 0;
      if (r === (m.pl ? 0 : 3) && !res.note) res.note = me ? 'You enter the Scribe\'s home row.' : 'The Scribe enters your home row.';
      if (!this.count(1 - m.pl)) this.over = { winner: m.pl, text: me ? 'You have taken every one of the Scribe\'s pieces.' : 'The Scribe has taken every one of your pieces.' };
      else if (this.throws >= 300) { const a = this.count(0), c = this.count(1); this.over = { winner: a > c ? 0 : c > a ? 1 : -1, text: `After 150 throws each you have ${a} pieces and the Scribe ${c}.` }; }
      return res;
    },
    extra(m, value) { return !this.over && (value === 1 || value === 4 || value === 6); },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    // The chance an enemy piece can land on a square with its next throw.
    danger(pl, cell) {
      let p = 0; const opp = 1 - pl, homeLeft = this.atHome(opp), W = this.W;
      for (const v of [1, 2, 3, 4, 6]) {
        let hit = false;
        for (const q of this.pc) {
          if (!q.alive || q.pl !== opp || (!q.conv && v !== 1)) continue;
          if (((q.cell / W) | 0) === (opp ? 0 : 3) && homeLeft) continue;
          if (this.walk(q, v).some(d => d.cell === cell)) { hit = true; break; }
        }
        if (hit) p += TB_P[v];
      }
      return p;
    },
    // Sharp looks at the whole board after a move: what each side can hit with its next throw.
    exposure(pl) {
      let lose = 0, gain = 0;
      for (const q of this.pc) {
        if (!q.alive) continue;
        const d = this.danger(q.pl, q.cell), w = 1 + (q.conv ? 0 : 0.3); // a piece that has not set out cannot run
        if (q.pl === pl) lose += d * w; else gain += d * w;
      }
      return gain * 4 - lose * 9;
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      const lvl = LEVEL.name, W = this.W;
      if (lvl === 'gentle' && Math.random() < 0.4) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        const p = this.pc[m.piece];
        let v = m.cap ? 10 + (this.pc[this.at[m.to]].conv ? 0 : 2) : 0;
        if (m.start) v += 3;
        if (m.entered && !p.entered) v += 2.5; // a raid on the enemy's home row
        const r = (m.to / W) | 0; if (r === (pl ? 0 : 3)) v += 1;
        if (lvl !== 'gentle') {
          const save = this.at[m.to]; this.at[m.from] = -1; this.at[m.to] = m.piece; const was = p.cell, conv = p.conv, ent = p.entered;
          if (save >= 0) this.pc[save].alive = false;
          p.cell = m.to; p.conv = true; p.entered = m.entered;
          if (lvl === 'sharp') v += this.exposure(pl);
          else { v -= this.danger(pl, m.to) * 6; p.cell = was; v += this.danger(pl, was) * 3; } // moving out of danger
          if (save >= 0) this.pc[save].alive = true;
          p.cell = was; p.conv = conv; p.entered = ent; this.at[m.to] = save; this.at[m.from] = m.piece;
        }
        v += Math.random() * pick(3, 0.5, 0.1);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
    snapshot() { return [this.pc.map(p => Object.assign({}, p)), this.at.slice(), this.throws, this.over]; },
    restore(s) { this.pc = s[0].map(p => Object.assign({}, p)); this.at = s[1].slice(); this.throws = s[2]; this.over = s[3]; },
  };

  /* -------------------------------------------------------------- Bagh-chal
     Nepal's tiger game on the 5 x 5 alquerque board (cells r * 5 + c): four
     tigers against twenty goats. The visitor picks a side. */
  const BC_GOAT = 1, BC_TIGER = 2, BC_GOATS = 20, BC_WIN = 5, BC_CAP = 200;
  const BAGHCHAL = {
    id: 'baghchal', name: 'Bagh-chal', dice: false, ADJ: AQ_ADJ,
    variants: [{ id: 'goats', label: 'You lead the goats' }, { id: 'tigers', label: 'You lead the tigers' }], variant: 'goats', variantLabel: 'Side',
    setVariant(id) { this.variant = id; this.goatPl = id === 'goats' ? 0 : 1; },
    goatPl: 0,
    get first() { return this.goatPl; },
    get rules() {
      return [
        `${this.goatPl === 0 ? 'You lead the twenty goats and the Scribe the four tigers' : 'You lead the four tigers and the Scribe the twenty goats'}. You can swap sides above. The tigers start on the four corners; the goats start off the board, and move first.`,
        'Pieces move along a line to the next empty point. Diagonal lines run only through some points.',
        'While goats remain off the board, each goat turn places one on any empty point; goats may not move until all twenty are down. Tigers move from the start.',
        'A tiger captures by jumping along a line over a goat next to it, to the empty point beyond. Capturing is never compulsory, and only one goat is taken a turn. Goats never capture.',
        'The tigers win by taking five goats. The goats win by leaving no tiger a move.',
        'Once all goats are placed, no move may bring back a position seen before. A side with no move loses; after 100 moves each with no result, the game is drawn.'
      ];
    },
    source: 'Traditional rules of Nepal, as commonly played today. The 100-move draw is our house rule.',
    init() {
      this.b = new Int8Array(25); for (const i of [0, 4, 20, 24]) this.b[i] = BC_TIGER;
      this.inHand = BC_GOATS; this.taken = 0; this.plies = 0; this.hist = []; this.seen = new Set(); this.over = null;
    },
    side(pl) { return pl === this.goatPl ? BC_GOAT : BC_TIGER; },
    key() { return this.b.join(''); },
    jumps(i) { // a tiger's captures from i
      const out = [], r = (i / 5) | 0, c = i % 5;
      for (const [dr, dc] of AQ_ADJ[i]) {
        const m = (r + dr) * 5 + c + dc;
        if (this.b[m] !== BC_GOAT || !AQ_ADJ[m].some(([a, b]) => a === dr && b === dc)) continue;
        const t = (r + 2 * dr) * 5 + c + 2 * dc;
        if (!this.b[t]) out.push({ over: m, to: t });
      }
      return out;
    },
    pseudo(pl) {
      const s = this.side(pl), out = [];
      if (s === BC_GOAT && this.inHand) { for (let i = 0; i < 25; i++) if (!this.b[i]) out.push({ pl, place: i }); return out; }
      for (let i = 0; i < 25; i++) {
        if (this.b[i] !== s) continue;
        const r = (i / 5) | 0, c = i % 5;
        for (const [dr, dc] of AQ_ADJ[i]) { const j = (r + dr) * 5 + c + dc; if (!this.b[j]) out.push({ pl, from: i, to: j }); }
        if (s === BC_TIGER) for (const j of this.jumps(i)) out.push({ pl, from: i, to: j.to, over: j.over, cap: 1 });
      }
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      const ms = this.pseudo(pl);
      if (this.inHand) return ms;
      return ms.filter(m => { // no position may come back once all goats are down
        const v = this.b[m.from]; this.b[m.from] = 0; this.b[m.to] = v; if (m.over !== undefined) this.b[m.over] = 0;
        const ok = !this.seen.has(this.key());
        this.b[m.to] = 0; this.b[m.from] = v; if (m.over !== undefined) this.b[m.over] = BC_GOAT;
        return ok;
      });
    },
    apply(m) {
      const me = m.pl === 0, tigers = this.side(m.pl) === BC_TIGER, res = { note: '' };
      this.plies++;
      if (m.place !== undefined) { this.b[m.place] = BC_GOAT; this.inHand--; }
      else {
        this.b[m.to] = this.b[m.from]; this.b[m.from] = 0;
        if (m.over !== undefined) {
          this.b[m.over] = 0; this.taken++; res.caps = [m.over];
          res.note = me ? `Your tiger takes a goat (${this.taken} of ${BC_WIN}).` : `A tiger takes one of your goats (${this.taken} of ${BC_WIN}).`;
        }
      }
      if (!this.inHand) { const k = this.key(); this.hist.push(k); this.seen.add(k); }
      if (m.place !== undefined && !this.inHand) res.note = 'All twenty goats are on the board. From now on goats move too.';
      if (this.taken >= BC_WIN) this.over = { winner: tigers ? m.pl : 1 - m.pl, text: tigers ? (me ? 'Your tigers have taken five goats.' : 'The tigers have taken five of your goats.') : '' };
      return res;
    },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) {
        const tig = this.side(pl) === BC_TIGER;
        return { winner: 1 - pl, text: tig ? (pl === 0 ? 'The goats have hemmed in all your tigers.' : 'Your goats have hemmed in every tiger.') : (pl === 0 ? 'Your goats have no move left.' : 'The goats have no move left.') };
      }
      if (this.plies >= BC_CAP + BC_GOATS) return { winner: -1, text: 'A hundred moves each with no result. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.inHand, this.taken, this.plies, this.hist.length, this.over]; },
    restore(s) {
      this.b = s[0].slice(); [, this.inHand, this.taken, this.plies] = s; this.over = s[5];
      while (this.hist.length > s[4]) this.seen.delete(this.hist.pop());
    },
    turns(pl) { return this.legal(pl).sort((a, b) => (b.cap || 0) - (a.cap || 0)).map(m => [m]); },
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : -1000 - depth;
      if (this.plies >= BC_CAP + BC_GOATS) return 0;
      return null;
    },
    // Scored for the tigers: goats taken, goats open to capture, and room to move.
    tigerScore() {
      let open = 0, mob = 0, stuck = 0;
      for (let i = 0; i < 25; i++) {
        if (this.b[i] !== BC_TIGER) continue;
        const r = (i / 5) | 0, c = i % 5; let n = 0;
        for (const [dr, dc] of AQ_ADJ[i]) if (!this.b[(r + dr) * 5 + c + dc]) n++;
        const j = this.jumps(i).length; open += j; n += j;
        mob += n; if (!n) stuck++;
      }
      const all = stuck === 4 ? -500 : 0;
      return this.taken * 40 + open * 9 + mob * 1.2 - stuck * 14 + all;
    },
    evaluate(pl) { const t = this.tigerScore(); return this.side(pl) === BC_TIGER ? t : -t; },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 6); },
  };

  /* ------------------------------------------------------ Four Seasons chess
     Alfonso X's acedrex de los quatro tiempos (1283): four armies in the four
     corners of an 8 x 8 board. Cells are y * 8 + x, x the file from the
     visitor's left (a), y the rank away from the visitor (1). A cell holds 0 or
     owner << 5 | pawn direction << 3 | type. The visitor is Red, in a1. */
  const FS_K = 1, FS_R = 2, FS_N = 3, FS_B = 4, FS_P = 5, FS_G = 6;
  const FS_VAL = [0, 0, 5, 3, 1.5, 1, 2];
  const FS_NAME = ['', 'king', 'rook', 'knight', 'alfil', 'pawn', 'general'];
  const FS_SEAT = ['Red', 'Black', 'White', 'Green'];
  const FS_SEASON = ['summer', 'autumn', 'winter', 'spring'];
  const FS_DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // up, right, down, left
  // [x, y, type, pawn direction] for each army: Red a1, Black h1, White h8, Green a8
  const FS_SETUP = [
    [[0, 0, FS_K], [1, 0, FS_R], [0, 1, FS_N], [1, 1, FS_B], [0, 2, FS_P, 0], [1, 2, FS_P, 0], [2, 0, FS_P, 1], [2, 1, FS_P, 1]],
    [[7, 0, FS_K], [6, 0, FS_R], [7, 1, FS_N], [6, 1, FS_B], [6, 2, FS_P, 0], [7, 2, FS_P, 0], [5, 0, FS_P, 3], [5, 1, FS_P, 3]],
    [[7, 7, FS_K], [6, 7, FS_R], [7, 6, FS_N], [6, 6, FS_B], [7, 5, FS_P, 2], [6, 5, FS_P, 2], [5, 7, FS_P, 3], [5, 6, FS_P, 3]],
    [[0, 7, FS_K], [1, 7, FS_R], [0, 6, FS_N], [1, 6, FS_B], [0, 5, FS_P, 2], [1, 5, FS_P, 2], [2, 7, FS_P, 1], [2, 6, FS_P, 1]],
  ];
  const FS_ROUNDS = 60;
  const fsIn = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
  const FS_KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const FS_K8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const FS_DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const FS_ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  const FOURSEASONS = {
    id: 'fourseasons', name: 'Four Seasons Chess', dice: false, SEATS: FS_SEAT, ROUNDS: FS_ROUNDS, NAME: FS_NAME, seats: 4,
    get first() { return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    rules: [
      'Four armies, one in each corner, each for itself. You are Red, summer, in the corner nearest your left hand. Green (spring) moves first, then play goes round: you, Black (autumn), White (winter).',
      'The king, rook and knight move as in chess. The alfil jumps exactly two squares diagonally, over anything between. Pawns step one square straight ahead, never two, and take one square diagonally ahead; two of your pawns march up the board and two across it.',
      'A pawn that reaches the edge of the board becomes a general, which moves one square diagonally.',
      'You may not leave your king in check from any army.',
      'A player who is checkmated is out: the king is removed and the whole army passes to the player who gave the mate. A player left with no move but not in check is stalemated: the whole army is removed. Taking a king counts as a mate.',
      'The last player left wins. If you are mated or stalemated you lose. After 60 rounds, the strongest army still in play wins (rook 5, knight 3, general 2, alfil 1½, pawn 1).'
    ],
    source: 'After the Libro de los juegos of Alfonso X (1283), as described by H. J. R. Murray and Hans Bodlaender. The game is played without dice, the diagonals in the centre of the board are decoration, and the 60-round limit is ours.',
    init() {
      this.b = new Int16Array(64);
      FS_SETUP.forEach((army, s) => army.forEach(([x, y, t, d]) => { this.b[y * 8 + x] = (s << 5) | ((d || 0) << 3) | t; }));
      this.alive = [true, true, true, true]; this.seat = 3; this.round = 1; this.over = null; this.news = '';
    },
    own(v) { return v >> 5; }, type(v) { return v & 7; }, dir(v) { return (v >> 3) & 3; },
    kingOf(s) { for (let i = 0; i < 64; i++) { const v = this.b[i]; if (v && (v >> 5) === s && (v & 7) === FS_K) return i; } return -1; },
    // Squares a piece attacks or moves to. Pawns: 'cap' squares only when capture is true.
    pmoves(i, out, attacksOnly) {
      const v = this.b[i], s = v >> 5, t = v & 7, x = i & 7, y = i >> 3;
      const add = (nx, ny, mode) => { // mode: 0 move or take, 1 move only, 2 take only
        if (!fsIn(nx, ny)) return; const j = ny * 8 + nx, w = this.b[j];
        if (attacksOnly) { if (mode !== 1) out.push(j); return; }
        if (w && (w >> 5) === s) return;
        if (mode === 1 && w) return; if (mode === 2 && !w) return;
        out.push(j);
      };
      if (t === FS_K) for (const [dx, dy] of FS_K8) add(x + dx, y + dy, 0);
      else if (t === FS_N) for (const [dx, dy] of FS_KN) add(x + dx, y + dy, 0);
      else if (t === FS_B) for (const [dx, dy] of FS_DIAG) add(x + 2 * dx, y + 2 * dy, 0);
      else if (t === FS_G) for (const [dx, dy] of FS_DIAG) add(x + dx, y + dy, 0);
      else if (t === FS_R) for (const [dx, dy] of FS_ORTH) {
        let nx = x + dx, ny = y + dy;
        while (fsIn(nx, ny)) { const w = this.b[ny * 8 + nx]; add(nx, ny, 0); if (w) break; nx += dx; ny += dy; }
      } else if (t === FS_P) {
        const [dx, dy] = FS_DIR[(v >> 3) & 3];
        add(x + dx, y + dy, 1);
        if (dx) { add(x + dx, y + 1, 2); add(x + dx, y - 1, 2); } else { add(x + 1, y + dy, 2); add(x - 1, y + dy, 2); }
      }
    },
    attackedBy(i, s) { // seats (other than s, still in play) attacking square i
      const who = new Set(), sq = [];
      for (let j = 0; j < 64; j++) {
        const v = this.b[j]; if (!v) continue; const o = v >> 5;
        if (o === s || !this.alive[o] || who.has(o)) continue;
        sq.length = 0; this.pmoves(j, sq, true);
        if (sq.includes(i)) who.add(o);
      }
      return who;
    },
    inCheck(s) { const k = this.kingOf(s); return k >= 0 && this.attackedBy(k, s).size > 0; },
    raw(s) {
      const out = [];
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v || (v >> 5) !== s) continue;
        const t = []; this.pmoves(i, t, false);
        for (const j of t) out.push({ seat: s, from: i, to: j, cap: this.b[j] || 0 });
      }
      return out;
    },
    movesOf(s) {
      return this.raw(s).filter(m => {
        const v = this.b[m.from], w = this.b[m.to];
        this.b[m.to] = v; this.b[m.from] = 0;
        const ok = !this.inCheck(s);
        this.b[m.from] = v; this.b[m.to] = w;
        return ok;
      });
    },
    legal(pl) { if (this.over) return []; const s = this.people ? pl : pl === 0 ? 0 : this.seat; if (this.people && s !== this.seat) return []; return this.movesOf(s).map(m => Object.assign(m, { pl })); },
    who(s) { return isYou(this, s) ? 'You' : FS_SEAT[s]; },
    whose(s) { return isYou(this, s) ? 'your' : FS_SEAT[s] + '\'s'; },
    // Hand an army to the player who beat it (its king gone), or clear it from the board.
    fall(s, to, words) {
      this.alive[s] = false;
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v || (v >> 5) !== s) continue;
        if (to < 0 || (v & 7) === FS_K) this.b[i] = 0; else this.b[i] = (to << 5) | (v & 31);
      }
      return words;
    },
    settle(mover, notes, events) {
      for (let pass = 0; pass < 4; pass++) {
        let changed = false;
        for (const s of [1, 2, 3, 0].map(k => (mover + k) % 4)) {
          if (!this.alive[s] || s === mover) continue;
          if (this.kingOf(s) < 0) continue;
          if (this.movesOf(s).length) continue;
          const att = this.attackedBy(this.kingOf(s), s);
          if (att.size) {
            const by = att.has(mover) ? mover : [...att][0];
            this.fall(s, by); events.push({ seat: s, to: by });
            notes.push(isYou(this, s) ? `${FS_SEAT[by]} checkmates you.` : `${isYou(this, by) ? 'You checkmate' : FS_SEAT[by] + ' checkmates'} ${FS_SEAT[s]}, and ${isYou(this, by) ? 'take' : 'takes'} over ${FS_SEAT[s] === 'White' ? 'the white' : 'the ' + FS_SEAT[s].toLowerCase()} army.`);
          } else {
            this.fall(s, -1); events.push({ seat: s, to: -1 });
            notes.push(isYou(this, s) ? 'You are stalemated, and your army leaves the board.' : `${FS_SEAT[s]} is stalemated, and that army leaves the board.`);
          }
          changed = true;
        }
        if (!changed) break;
      }
    },
    apply(m) {
      const s = m.seat, me = isYou(this, s), notes = [], events = [];
      if (this.news) { notes.push(this.news); this.news = ''; }
      const v = this.b[m.from], w = this.b[m.to];
      this.b[m.to] = v; this.b[m.from] = 0;
      let promo = false;
      if ((v & 7) === FS_P) {
        const [dx, dy] = FS_DIR[(v >> 3) & 3], x = m.to & 7, y = m.to >> 3;
        if (!fsIn(x + dx, y + dy)) { this.b[m.to] = (v & ~7) | FS_G; promo = true; }
      }
      if (w) {
        const o = w >> 5, t = w & 7;
        if (t === FS_K && this.alive[o]) {
          this.fall(o, s); events.push({ seat: o, to: s });
          notes.push(isYou(this, o) ? `${FS_SEAT[s]} takes your king.` : `${this.who(s)} ${me ? 'take' : 'takes'} ${FS_SEAT[o]}'s king and the ${FS_SEAT[o].toLowerCase()} army with it.`);
        } else notes.push(`${this.who(s)} ${me ? 'take' : 'takes'} ${this.whose(o)} ${FS_NAME[t]}.`);
      }
      if (promo) notes.push(`${me ? 'Your' : FS_SEAT[s] + '\'s'} pawn becomes a general.`);
      this.settle(s, notes, events);
      const checks = [0, 1, 2, 3].filter(o => o !== s && this.alive[o] && this.kingOf(o) >= 0 && this.attackedBy(this.kingOf(o), o).has(s));
      if (checks.length) notes.push(checks.includes(0) && !this.people ? `${FS_SEAT[s]} gives you check.` : `Check to ${checks.map(o => FS_SEAT[o]).join(' and ')}.`);
      this.check();
      return { note: notes.join(' '), caps: w ? [m.to] : [], captured: w ? m.to : -1, promo, events };
    },
    check() {
      if (this.over) return;
      const live = [0, 1, 2, 3].filter(s => this.alive[s]);
      if (this.people) { // online: the last army standing wins; with no person left in the game, strength decides
        if (live.length === 1) this.over = { winner: live[0] === 0 ? 0 : 1, seats: live, title: `${FS_SEAT[live[0]]} wins`, text: `The ${FS_SEAT[live[0]].toLowerCase()} army is the last standing: all four seasons are ${FS_SEAT[live[0]]}'s.` };
        else if (!live.some(s => this.people[s])) this.limit();
        return;
      }
      if (!this.alive[0]) this.over = { winner: 1, title: 'Your army is lost', text: 'You are out of the game.' };
      else if (live.length === 1) this.over = { winner: 0, title: 'You win', text: 'Yours is the last army standing: all four seasons are yours.' };
    },
    material(s) { let n = 0; for (let i = 0; i < 64; i++) { const v = this.b[i]; if (v && (v >> 5) === s) n += FS_VAL[v & 7]; } return n; },
    passTurn() {
      if (this.over) return 0;
      let s = this.seat;
      do { s = (s + 1) % 4; if (s === 3) this.round++; } while (!this.alive[s]);
      this.seat = s;
      if (this.round > FS_ROUNDS) this.limit();
      return this.people ? s : s === 0 ? 0 : 1;
    },
    limit() {
      const live = [0, 1, 2, 3].filter(s => this.alive[s]), m = live.map(s => this.material(s)), top = Math.max(...m);
      const best = live.filter((s, k) => m[k] === top), line = `${this.round > FS_ROUNDS ? `After ${FS_ROUNDS} rounds` : 'With no person left in the game'}: ${live.map((s, k) => `${isYou(this, s) ? 'you' : FS_SEAT[s]} ${m[k]}`).join(', ')}.`;
      if (this.people) { this.over = { winner: best.includes(0) ? (best.length > 1 ? -1 : 0) : 1, seats: best, title: `${best.map(s => FS_SEAT[s]).join(' and ')} ${best.length > 1 ? 'win' : 'wins'} on strength`, text: line }; return; }
      if (best.length === 1 && best[0] === 0) this.over = { winner: 0, title: 'You win on strength', text: line };
      else if (best.includes(0)) this.over = { winner: -1, title: 'A tie on strength', text: line };
      else this.over = { winner: 1, title: `${best.map(s => FS_SEAT[s]).join(' and ')} ${best.length > 1 ? 'win' : 'wins'} on strength`, text: line };
    },
    ended() { return !!this.over; },
    final() { return this.over; },
    result(pl) {
      if (this.over) return this.over;
      if (!this.people && pl === 0 && !this.movesOf(0).length) { this.fall(0, -1); this.check(); return this.over; }
      return null;
    },
    // Online: a seat left with no move at the start of its turn is stalemated, and its army leaves the board.
    skipTurn(pl) {
      if (!this.people || this.over || !this.alive[pl] || this.movesOf(pl).length) return '';
      this.fall(pl, -1); this.check();
      return `${FS_SEAT[pl]} has no move: stalemated, and that army leaves the board.`;
    },
    get scribeName() { return FS_SEAT[this.seat]; },
    snapshot() { return [this.b.slice(), this.alive.slice(), this.over, this.news]; },
    restore(s) { this.b = s[0].slice(); this.alive = s[1].slice(); this.over = s[2]; this.news = s[3]; },
    // How a seat stands: its own strength, rivals' strength, pieces left hanging, and the safety of its king.
    evaluate(s) {
      if (!this.alive[s]) return -1000;
      let e = this.material(s) * 1.0 + [0, 1, 2, 3].filter(o => o !== s && !this.alive[o]).length * 6;
      for (let o = 0; o < 4; o++) if (o !== s && this.alive[o]) e -= this.material(o) * 0.2;
      const sharp = LEVEL.name === 'sharp';
      // Which squares each seat attacks
      const att = [new Set(), new Set(), new Set(), new Set()], low = new Map();
      for (let j = 0; j < 64; j++) {
        const v = this.b[j]; if (!v) continue; const o = v >> 5; if (!this.alive[o]) continue;
        const sq = []; this.pmoves(j, sq, true);
        for (const q of sq) { att[o].add(q); if (o !== s) { const cur = low.get(q); if (cur === undefined || FS_VAL[v & 7] < cur) low.set(q, FS_VAL[v & 7]); } }
      }
      for (let i = 0; i < 64; i++) {
        const v = this.b[i]; if (!v || (v >> 5) !== s) continue; const t = v & 7;
        let hit = false; for (let o = 0; o < 4; o++) if (o !== s && this.alive[o] && att[o].has(i)) hit = true;
        if (t === FS_K) { if (hit) e -= 1.5; const x = i & 7, y = i >> 3; for (const [dx, dy] of FS_K8) if (fsIn(x + dx, y + dy)) { for (let o = 0; o < 4; o++) if (o !== s && att[o].has((y + dy) * 8 + x + dx)) e -= 0.15; } continue; }
        if (hit) {
          const defended = att[s].has(i);
          const loss = defended ? Math.max(0, FS_VAL[t] - (low.get(i) || 0)) : FS_VAL[t];
          e -= loss * (sharp ? 0.9 : 0.7);
        }
        if (t === FS_P) { const x = i & 7, y = i >> 3, d = (v >> 3) & 3; e += 0.05 * [y, x, 7 - y, 7 - x][d]; }
      }
      return e;
    },
    aiPlan() {
      const s = this.seat, root = this.snapshot(), lvl = LEVEL.name, noise = pick(2.5, 0.35, 0.05);
      const moves = this.movesOf(s).map(m => Object.assign(m, { pl: 1 }));
      if (!moves.length) return [];
      if (lvl === 'gentle' && Math.random() < 0.3) return [moves[(Math.random() * moves.length) | 0]];
      const scored = moves.map(m => { this.apply(m); const v = this.over && this.over.winner === 1 && !this.alive[0] ? 500 : this.evaluate(s); this.restore(root); return { m, v: v + Math.random() * noise }; });
      scored.sort((a, b) => b.v - a.v);
      if (lvl !== 'sharp') return [scored[0].m];
      // Sharp: for its best few, let the next player answer with its own best move, and judge again.
      let best = scored[0].m, bv = -Infinity;
      for (const c of scored.slice(0, 8)) {
        this.apply(c.m); const mid = this.snapshot();
        let nxt = s; do { nxt = (nxt + 1) % 4; } while (!this.alive[nxt] && nxt !== s);
        let worst = this.evaluate(s);
        if (!this.over && nxt !== s) {
          let rv = -Infinity, reply = null;
          for (const r of this.movesOf(nxt)) { this.apply(r); const v = this.evaluate(nxt); this.restore(mid); if (v > rv) { rv = v; reply = r; } }
          if (reply) { this.apply(reply); worst = this.evaluate(s); this.restore(mid); }
        }
        this.restore(root);
        if (worst + c.v * 0.15 > bv) { bv = worst + c.v * 0.15; best = c.m; }
      }
      return [best];
    },
  };

  /* ------------------------------------------------------ Hounds and Jackals
     Howard Carter's reconstruction (1912) on the 58-hole board: each side
     races five pins up its own track of 29 holes to the goal. Positions are
     0 (not yet on the board) to 29 (the goal). */
  const HJ_GOAL = 29, HJ_BACK = { 20: 6, 10: 8 }, HJ_AGAIN = [15, 25];
  const HOUNDS = {
    id: 'hounds', name: 'Hounds and Jackals', dice: true, first: 0, N: 5, sides: ['hounds', 'jackals'], extraNote: '',
    rules: [
      'This is a modern reconstruction. No ancient rules survive; the table follows the route Howard Carter proposed in 1912, when he found the set.',
      'You have five hounds on the left track, the Scribe five jackals on the right. Each side races up its own 29 holes to the goal at the top.',
      'Throw four sticks and count the white sides; no white side counts 5. Move one pin that many holes, entering at the bottom. Only one pin fits a hole, except the goal, and you must reach the goal exactly.',
      'Lines join hole 6 with 20 and 8 with 10. Land on 20 and you slide back to 6; land on 10 and you slide back to 8.',
      'Holes 15 and 25 are marked "good": landing there earns another throw.',
      'Bring all five pins to the goal first to win.'
    ],
    source: 'A modern reconstruction after Howard Carter (Carnarvon and Carter, Five Years\' Explorations at Thebes, 1912), as described in "Hounds and Jackals in Modern Times" (ISAW Papers 22.4). The stick dice are our choice; Carter thought of dice or knucklebones.',
    init() { this.pos = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; this.over = null; },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n || 5 }; },
    home(pl) { return this.pos[pl].filter(p => p === HJ_GOAL).length; },
    land(pl, to) { const b = HJ_BACK[to]; return b !== undefined && !this.pos[pl].includes(b) ? b : to; },
    legal(pl, value) {
      if (this.over) return [];
      const out = [], seen = new Set();
      this.pos[pl].forEach((p, k) => {
        if (p === HJ_GOAL || seen.has(p)) return; // pins waiting off the board are all alike
        const to = p + value;
        if (to > HJ_GOAL || (to < HJ_GOAL && this.pos[pl].includes(to))) return;
        seen.add(p);
        out.push({ pl, k, from: p, to, end: to === HJ_GOAL ? to : this.land(pl, to) });
      });
      return out;
    },
    steps(m) { const s = []; for (let h = m.from + 1; h <= m.to; h++) s.push(h); if (m.end !== m.to) s.push(m.end); return s; },
    apply(m) {
      const me = m.pl === 0, res = { note: '' };
      this.pos[m.pl][m.k] = m.end;
      if (m.end !== m.to) res.note = `${me ? 'Your' : 'The Scribe\'s'} pin lands on ${m.to} and slides back down the line to ${m.end}.`;
      else if (HJ_AGAIN.includes(m.end)) res.note = `${me ? 'You land' : 'The Scribe lands'} on a "good" hole and ${me ? 'throw' : 'throws'} again.`;
      else if (m.end === HJ_GOAL) res.note = `${me ? 'Your pin reaches' : 'A jackal reaches'} the goal (${this.home(m.pl)} of 5 home).`;
      if (this.home(m.pl) === this.N) this.over = { winner: m.pl, text: me ? 'All five of your hounds are home.' : 'All five jackals reached the goal first.' };
      return res;
    },
    extra(m) { return !!m && !this.over && m.end === m.to && HJ_AGAIN.includes(m.end); },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      if (LEVEL.name === 'gentle' && Math.random() < 0.5) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        let v = m.end - m.from;
        if (m.end === HJ_GOAL) v += 6;
        if (HJ_AGAIN.includes(m.end) && m.end === m.to) v += 5;
        if (LEVEL.name === 'sharp') { // look one throw ahead: how much the best move after this one is worth, on average
          const save = this.pos[pl][m.k]; this.pos[pl][m.k] = m.end;
          let ev = 0;
          for (const [t, p] of [[1, 4 / 16], [2, 6 / 16], [3, 4 / 16], [4, 1 / 16], [5, 1 / 16]]) {
            let b2 = 0;
            for (const n of this.legal(pl, t)) b2 = Math.max(b2, n.end - n.from + (n.end === HJ_GOAL ? 6 : 0) + (HJ_AGAIN.includes(n.end) && n.end === n.to ? 5 : 0));
            ev += p * b2;
          }
          this.pos[pl][m.k] = save;
          v += 0.8 * ev;
        }
        v += Math.random() * pick(2, 0.3, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

  /* -------------------------------------------------------- Ludus latrunculorum
     Locus Ludi's "Piso" reconstruction: an 8 x 8 board, twenty counters each,
     placed one at a time, then moved one step. Cells are y * 8 + x. */
  const LT_N = 8, LT_PIECES = 20, LT_QUIET = 60;
  const LT_D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const LT_CORNER = { 0: [1, 8], 7: [6, 15], 56: [48, 57], 63: [55, 62] };
  const LATRUNCULI = {
    id: 'latrunculi', name: 'Ludus Latrunculorum', dice: false, first: 0,
    rules: [
      'This is a modern reconstruction. Roman writers describe the board and the trapping of counters, but not the full rules; the table follows the "Piso" rules of the Locus Ludi project at the University of Fribourg.',
      'You have twenty blue glass counters and the Scribe twenty white. Take turns placing them one at a time on any empty square, you first. Nothing is captured while placing.',
      'Then move one counter one square up, down or sideways onto an empty square. A counter may not step straight back to the square it just left.',
      'Trap an enemy counter between the counter you move and another of yours, along a row or column, and it is taken. A counter in a corner is trapped by counters on the two squares beside it. One move can take several. You may move between two enemy counters safely.',
      'The game ends when a player is down to one counter or cannot move. Whoever has taken more counters wins. If 30 moves each go by with no capture, the game ends there.'
    ],
    source: 'A modern reconstruction: the "Piso" rules of Locus Ludi (University of Fribourg), drawn from Varro, Ovid, Martial and the Laus Pisonis, and from boards found across the Roman world. The 30-move limit is ours.',
    init() { this.b = new Int8Array(64); this.placed = [0, 0]; this.last = [null, null]; this.quiet = 0; this.taken = [0, 0]; this.over = null; },
    placing() { return this.placed[0] + this.placed[1] < 2 * LT_PIECES; },
    count(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    caps(pl, from, to) {
      const me = pl + 1, foe = 2 - pl, x = to & 7, y = to >> 3, out = [];
      const mine = j => j !== from && (j === to || this.b[j] === me);
      for (const [dx, dy] of LT_D4) {
        const ax = x + dx, ay = y + dy; if (ax < 0 || ax > 7 || ay < 0 || ay > 7) continue;
        const a = ay * 8 + ax; if (this.b[a] !== foe) continue;
        const corner = LT_CORNER[a];
        if (corner) { if (corner.every(mine)) out.push(a); continue; }
        const bx = x + 2 * dx, by = y + 2 * dy; if (bx < 0 || bx > 7 || by < 0 || by > 7) continue;
        if (mine(by * 8 + bx)) out.push(a);
      }
      return out;
    },
    steps(pl) {
      const out = [], me = pl + 1, back = this.last[pl];
      for (let i = 0; i < 64; i++) {
        if (this.b[i] !== me) continue;
        const x = i & 7, y = i >> 3;
        for (const [dx, dy] of LT_D4) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || nx > 7 || ny < 0 || ny > 7) continue;
          const j = ny * 8 + nx; if (this.b[j]) continue;
          if (back && back[0] === j && back[1] === i) continue; // no stepping straight back
          out.push({ pl, from: i, to: j, cap: this.caps(pl, i, j).length });
        }
      }
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.placing()) { const out = []; for (let i = 0; i < 64; i++) if (!this.b[i]) out.push({ pl, place: i }); return out; }
      return this.steps(pl);
    },
    apply(m) {
      const pl = m.pl, me = pl === 0, res = { note: '', taken: [] };
      if (m.place !== undefined) {
        this.b[m.place] = pl + 1; this.placed[pl]++;
        if (!this.placing()) res.note = 'Every counter is placed. Now the counters move.';
        return res;
      }
      const t = this.caps(pl, m.from, m.to);
      this.b[m.to] = this.b[m.from]; this.b[m.from] = 0; this.last[pl] = [m.from, m.to];
      for (const j of t) this.b[j] = 0;
      this.taken[pl] += t.length; this.quiet = t.length ? 0 : this.quiet + 1;
      res.taken = t; res.caps = t;
      if (t.length) res.note = `${me ? 'You trap' : 'The Scribe traps'} ${t.length === 1 ? 'a counter' : t.length + ' counters'}.`;
      this.endCheck(1 - pl);
      return res;
    },
    endCheck(next) {
      const a = this.count(0), c = this.count(1), why = a <= 1 || c <= 1 ? 'down' : this.quiet >= LT_QUIET ? 'quiet' : !this.steps(next).length ? 'stuck' : '';
      if (!why) return;
      const t0 = this.taken[0], t1 = this.taken[1];
      const lead = why === 'down' ? (a <= 1 ? 'You are down to one counter.' : 'The Scribe is down to one counter.') : why === 'quiet' ? 'Thirty moves each without a capture.' : next === 0 ? 'You have no move left.' : 'The Scribe has no move left.';
      this.over = { winner: t0 > t1 ? 0 : t1 > t0 ? 1 : -1, text: `${lead} You took ${t0} counters, the Scribe ${t1}.` };
    },
    result() { return this.over; },
    snapshot() { return [this.b.slice(), this.placed.slice(), this.last.map(x => x && x.slice()), this.quiet, this.taken.slice(), this.over]; },
    restore(s) { this.b = s[0].slice(); this.placed = s[1].slice(); this.last = s[2].map(x => x && x.slice()); this.quiet = s[3]; this.taken = s[4].slice(); this.over = s[5]; },
    turns(pl) { return this.legal(pl).sort((a, b) => (b.cap || 0) - (a.cap || 0)).map(m => [m]); },
    noisy(pl) { return this.placing() ? [] : this.steps(pl).filter(m => m.cap).sort((a, b) => b.cap - a.cap).map(m => [m]); }, // captures, for the end of the search
    terminal(pl, depth) { const r = this.over; if (!r) return null; return r.winner === -1 ? 0 : r.winner === pl ? 1000 + depth : -1000 - depth; },
    evaluate(pl) {
      const opp = 1 - pl, sp = this.steps(pl), so = this.steps(opp);
      let e = (this.taken[pl] - this.taken[opp]) * 10;
      e += (sp.filter(m => m.cap).length - so.filter(m => m.cap).length) * 2 + (sp.length - so.length) * 0.15;
      return e;
    },
    // Placing: keep counters in touch with friends, but in contact with the enemy and near the middle, where the fighting is.
    placeScore(pl, i) {
      const x = i & 7, y = i >> 3; let s = -0.12 * (Math.abs(x - 3.5) + Math.abs(y - 3.5));
      for (const [dx, dy] of LT_D4) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || nx > 7 || ny < 0 || ny > 7) continue;
        const v = this.b[ny * 8 + nx];
        if (v === pl + 1) s += 0.6;
        else if (v) { s += 0.5; const bx = x + 2 * dx, by = y + 2 * dy; if (bx >= 0 && bx < 8 && by >= 0 && by < 8 && !this.b[by * 8 + bx]) s += 0.4; } // an enemy that could be trapped from beyond
      }
      if (LT_CORNER[i]) s -= 1.5;
      return s;
    },
    aiPlan(pl, depth) {
      if (this.placing()) {
        let best = null, bv = -Infinity; const noise = pick(4, 0.8, 0.2);
        for (const m of this.legal(pl)) { const v = this.placeScore(pl, m.place) + Math.random() * noise; if (v > bv) { bv = v; best = m; } }
        return [best];
      }
      return bestPlan(this, pl, depth, 4);
    },
  };

  /* ---------------------------------------------------------------- Patolli
     A common modern reconstruction from Diego Durán's account: 52 houses in
     an X, six markers a side, five beans, and treasures staked. Houses are
     numbered round the circuit from the visitor's start; the Scribe starts
     opposite, at 26. Every 13th house (0, 13, 26, 39) is one of the four
     centre houses; within each arm, houses 6 and 7 are the tips and 4 and 9
     the dark houses. */
  const PT_N = 52, PT_MARKERS = 6, PT_TREASURE = 6, PT_LIMIT = 300;
  const PT_KIND = h => { const a = h % 13; return a === 0 ? 'centre' : a === 6 || a === 7 ? 'tip' : a === 4 || a === 9 ? 'dark' : ''; };
  const PATOLLI = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'patolli', name: 'Patolli', dice: true, first: 0, START: [0, 26], KIND: PT_KIND, extraNote: '',
    rules: [
      'This is a modern reconstruction. Spanish writers such as Diego Durán describe the mat, the beans, the six markers and the stakes, but not every rule; the table follows the reconstruction most often given today.',
      'You have six red markers and six treasures; the Scribe has six blue markers and six treasures. Throw five beans and count the marked sides: 1 to 4 move that many houses, all five move 10, and none means you pay a treasure as an offering to the god Macuilxochitl.',
      'A throw of 1 may put a new marker on your starting house, in the centre. Markers run clockwise round all 52 houses and leave the mat on reaching the last house by an exact throw.',
      'A marker may not land on an occupied house, except in the four centre houses: land on an enemy marker there and it goes back to its owner, who pays you a treasure.',
      'Landing on one of the dark houses costs you a treasure, paid to the other player. Landing on a red tip at the end of an arm earns another throw. Each marker that completes the circuit earns a treasure from the other player.',
      'When one player has brought all six markers round, that player also takes the offerings and a last treasure, and whoever holds more treasures wins. A player who cannot pay loses at once.',
      'Three or four can play, each from a centre house of their own (choose how many in Options). Then a dark house pays into the offerings, a completed circuit earns a treasure from every other player, and a player who cannot pay is out: the rest play on.'
    ],
    source: 'A modern reconstruction, following the rules most often given today from Diego Durán\'s 16th-century account and the Aztec codices. Treasure paid for a completed circuit, the 150-throw limit and deciding the game on treasure after one round are our choices.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.START = this.n === 2 ? [0, 26] : [0, 13, 26, 39].slice(0, this.n); // each seat enters at a centre house of its own
      this.pos = this.seatList().map(() => Array(PT_MARKERS).fill(-1)); this.treasure = this.seatList().map(() => PT_TREASURE);
      this.out = this.seatList().map(() => false); this.pot = 0; this.throws = 0; this.over = null;
    },
    isOut(pl) { return !!(this.out && this.out[pl]); }, // could not pay, at a table for more than two
    rivals(pl) { return this.others(pl).filter(s => !this.isOut(s)); },
    roll() { const f = [0, 0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n === 5 ? 10 : n }; },
    rollName(r) { const n = r.faces.reduce((a, b) => a + b, 0); return n === 0 ? 'no marked beans' : n === 5 ? 'all five marked: 10' : `${n}`; },
    house(pl, rel) { return (this.START[pl] + rel) % PT_N; },
    at(h) { for (const pl of this.seatList()) for (let k = 0; k < PT_MARKERS; k++) { const r = this.pos[pl][k]; if (r >= 0 && r < PT_N - 1 && this.house(pl, r) === h) return [pl, k]; } return null; },
    home(pl) { return this.pos[pl].filter(r => r >= PT_N - 1).length; },
    legal(pl, value) {
      if (this.over) return [];
      if (value === 0) return [{ pl, offering: true, label: 'Pay the offering' }];
      const out = []; let entered = false;
      this.pos[pl].forEach((r, k) => {
        let to;
        if (r < 0) { if (value !== 1 || entered) return; to = 0; }
        else if (r >= PT_N - 1) return;
        else { to = r + value; if (to > PT_N - 1) return; }
        const h = this.house(pl, to), o = to === PT_N - 1 ? null : this.at(h);
        if (o && (o[0] === pl || PT_KIND(h) !== 'centre')) return;
        if (r < 0) entered = true;
        out.push({ pl, k, from: r, to, house: h, cap: o ? 1 : 0, enter: r < 0, off: to === PT_N - 1 });
      });
      return out;
    },
    steps(m) { const s = []; for (let r = Math.max(0, m.from + 1); r <= m.to; r++) s.push(this.house(m.pl, r)); if (m.enter) s.splice(0, s.length, this.house(m.pl, 0)); return s; },
    pay(from, to, words) {
      if (this.treasure[from] <= 0) {
        if (this.n > 2) { // out of the game: its markers leave the mat, and the rest play on
          this.out[from] = true; this.pos[from].fill(-1); this.broke = (this.broke || []).concat(from);
          const left = this.seatList().filter(s => !this.isOut(s));
          if (left.length === 1) this.over = { winner: left[0], text: `${this.who(from)} ${this.v(from, 'have', 'has')} no treasure left to pay with. ${this.who(left[0])} ${this.v(left[0], 'are', 'is')} the last player left.` };
          return false;
        }
        this.over = { winner: 1 - from, text: from === 0 ? 'You have no treasure left to pay with, and lose the game.' : 'The Scribe has no treasure left to pay with: you win.' }; return false;
      }
      this.treasure[from]--; if (to === 'pot') this.pot++; else this.treasure[to]++;
      return true;
    },
    apply(m) {
      const pl = m.pl, me = pl === 0, opp = 1 - pl, notes = [], res = { note: '' }, many = !!this.names, who = this.who(pl);
      this.throws++;
      this.again = false; this.broke = [];
      const broke = r => { // at a table for more than two, the players who could not pay are named, and leave
        for (const s of this.broke) notes.push(`${this.who(s)} cannot pay, and ${this.v(s, 'are', 'is')} out of the game.`);
        r.broke = this.broke.slice(); r.note = notes.filter(Boolean).join(' '); return this.finishCheck(r);
      };
      if (m.offering) {
        notes.push(many ? `${who} ${this.v(pl, 'throw')} no marked beans and ${this.v(pl, 'pay')} an offering.` : me ? 'No marked beans: you pay a treasure as an offering.' : 'The Scribe threw no marked beans and pays an offering.');
        this.pay(pl, 'pot');
        return broke(res);
      }
      if (m.cap) {
        const o = this.at(m.house); this.pos[o[0]][o[1]] = -1;
        notes.push(many ? `${who} ${this.v(pl, 'send')} ${this.whose(o[0], true)} marker back from the centre.` : me ? 'You land on the Scribe\'s marker in the centre and send it back.' : 'The Scribe sends your marker back from the centre.');
        res.sent = o;
        if (!this.pay(o[0], pl) && !many) return this.finishCheck(Object.assign(res, { note: notes.join(' ') }));
      }
      this.pos[pl][m.k] = m.to;
      const kind = m.off ? '' : PT_KIND(m.house);
      if (m.off) {
        if (many) { notes.push(`${this.whose(pl)} marker completes the circuit and leaves the mat; every other player pays ${this.whom(pl)} a treasure.`); for (const o of this.rivals(pl)) this.pay(o, pl); }
        else { notes.push(me ? 'Your marker completes the circuit and leaves the mat; the Scribe pays you a treasure.' : 'A Scribe marker completes the circuit; you pay a treasure.'); this.pay(opp, pl); }
      } else if (kind === 'dark') {
        if (many) { notes.push(`A dark house: ${this.whom(pl)} ${this.v(pl, 'pay')} a treasure into the offerings.`); this.pay(pl, 'pot'); }
        else { notes.push(me ? 'A dark house: you pay the Scribe a treasure.' : 'The Scribe lands on a dark house and pays you a treasure.'); this.pay(pl, opp); }
      } else if (kind === 'tip') notes.push(many ? `${who} ${this.v(pl, 'reach', 'reaches')} the tip of an arm and ${this.v(pl, 'throw')} again.` : me ? 'The tip of an arm: throw again.' : 'The Scribe reaches the tip of an arm and throws again.');
      else if (m.enter) notes.push(me ? 'A marker enters the mat.' : '');
      this.again = kind === 'tip' && !this.isOut(pl);
      return broke(res);
    },
    finishCheck(res) {
      if (!this.over && this.n > 2) return this.finishMany(res);
      if (!this.over) {
        const done = [0, 1].find(p => this.home(p) === PT_MARKERS);
        if (done !== undefined || this.throws >= PT_LIMIT) {
          if (done !== undefined) { this.treasure[done] += this.pot; this.pot = 0; if (this.treasure[1 - done] > 0) { this.treasure[1 - done]--; this.treasure[done]++; } }
          const [a, c] = this.treasure, line = `You hold ${a} treasures, the Scribe ${c}.`;
          const lead = done === 0 ? 'All six of your markers are home, and the offerings are yours.' : done === 1 ? 'The Scribe has brought all six markers home and takes the offerings.' : 'After 150 throws each the game stops.';
          const w = a > c ? 0 : c > a ? 1 : done !== undefined ? done : -1;
          this.over = { winner: w, text: `${lead} ${line}` };
        }
      }
      return res;
    },
    // At a table for more than two: the first to bring all six round takes the offerings and a last treasure from
    // every player still in, and the most treasure among those left wins.
    finishMany(res) {
      const left = this.seatList().filter(s => !this.isOut(s)), done = left.find(p => this.home(p) === PT_MARKERS);
      if (done === undefined && this.throws < PT_LIMIT / 2 * this.n) return res;
      if (done !== undefined) { this.treasure[done] += this.pot; this.pot = 0; for (const o of left) if (o !== done && this.treasure[o] > 0) { this.treasure[o]--; this.treasure[done]++; } }
      const top = Math.max(...left.map(s => this.treasure[s])), best = left.filter(s => this.treasure[s] === top);
      const w = best.length === 1 ? best[0] : best.includes(done) ? done : -1;
      const lead = done !== undefined ? `${this.who(done)} ${this.v(done, 'bring')} all six markers home and ${this.v(done, 'take')} the offerings.` : `After ${PT_LIMIT / 2} throws each the game stops.`;
      this.over = { winner: w, text: `${lead} Treasures: ${left.map(s => `${this.names ? this.names[s].replace(/^The /, '') : s ? 'Scribe' : 'you'} ${this.treasure[s]}`).join(', ')}.` };
      return res;
    },
    extra(m) { return !!m && !m.offering && !this.over && !!this.again; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    // Chance the other side can land on a centre house h with its next throw (only there can markers be hit).
    danger(pl, h) {
      const P = { 1: 5 / 32, 2: 10 / 32, 3: 10 / 32, 4: 5 / 32, 10: 1 / 32 };
      let p = 0;
      for (const opp of this.rivals(pl)) for (const v of [1, 2, 3, 4, 10]) if (this.pos[opp].some((r, k) => (r < 0 ? v === 1 && this.house(opp, 0) === h : r < PT_N - 1 && r + v < PT_N - 1 && this.house(opp, r + v) === h))) p += P[v];
      return Math.min(1, p);
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      if (moves[0].offering) return [moves[0]];
      if (LEVEL.name === 'gentle' && Math.random() < 0.45) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        const kind = m.off ? '' : PT_KIND(m.house);
        let v = (m.to - Math.max(0, m.from)) * 0.15;
        if (m.off) v += 8; if (m.cap) v += 7; if (m.enter) v += 4;
        if (kind === 'tip') v += 3; if (kind === 'dark') v -= 4;
        if (LEVEL.name === 'sharp') {
          if (kind === 'centre' && !m.off) v -= this.danger(pl, m.house) * 9;
          const was = m.from >= 0 ? this.house(pl, m.from) : -1;
          if (was >= 0 && PT_KIND(was) === 'centre') v += this.danger(pl, was) * 6;
        }
        v += Math.random() * pick(2, 0.3, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

  /* -------------------------------------------------- The Mansion of Happiness
     W. & S. B. Ives, Salem, 1843: 67 squares on a spiral, read from a scan of
     the board, played by the rules printed with the game. */
  const MH_SQ = {
    1: ['Justice', 'plain'], 2: ['Piety', 'virtue'], 4: ['Honesty', 'virtue'], 6: ['The Water', 'water'], 7: ['Audacity', 'vice'],
    9: ['The Inn', 'inn'], 11: ['Poverty', 'place'], 13: ['Temperance', 'virtue'], 14: ['Passion', 'crime'], 15: ['Gratitude', 'virtue'],
    17: ['Idleness', 'crime'], 18: ['Prudence', 'virtue'], 20: ['Cruelty', 'vice'], 22: ['Whipping Post', 'place'], 23: ['Truth', 'virtue'],
    25: ['Immodesty', 'vice'], 26: ['Road to Folly', 'crime'], 28: ['Sabbath Breaker', 'crime'], 30: ['House of Correction', 'jail'],
    31: ['Chastity', 'virtue'], 33: ['Sincerity', 'virtue'], 34: ['A Cheat', 'crime'], 36: ['The Pillory', 'place'], 38: ['Humility', 'virtue'],
    40: ['The Stocks', 'place'], 42: ['Industry', 'virtue'], 43: ['A Perjurer', 'crime'], 45: ['Charity', 'virtue'], 47: ['A Drunkard', 'crime'],
    50: ['Prison', 'place'], 52: ['Humanity', 'virtue'], 54: ['Generosity', 'virtue'], 55: ['Ruin', 'place'], 57: ['A Robber', 'crime'],
    60: ['Seat of Expectation', 'plain'], 61: ['Ingratitude', 'vice'], 63: ['Summit of Dissipation', 'crime'], 67: ['The Mansion of Happiness', 'goal'],
  };
  const MH_BLANK = [11, 22, 36, 40, 50, 55]; // places one is sent to, never counted when moving
  // Where each crime sends you, how many turns you stay, and whether you then begin again.
  const MH_CRIME = { 14: [6, 0], 17: [11, 0], 26: [18, 0], 28: [22, 0], 34: [30, 1, true], 43: [36, 0], 47: [40, 0], 57: [50, 2, true], 63: [55, 0] };
  const MH_SAY = {
    14: 'off to the Water for a ducking', 17: 'off to Poverty', 26: 'back to Prudence', 28: 'off to the Whipping Post',
    34: 'a month in the House of Correction, then back to the beginning', 43: 'into the Pillory', 47: 'into the Stocks',
    57: 'two months in Prison, then back to the beginning', 63: 'down to Ruin',
  };
  const MANSION = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'mansion', name: 'The Mansion of Happiness', dice: true, pipDice: true, oneDie: true, autoMove: true, first: 0, N: 1, extraNote: 'Spin again.',
    SQ: MH_SQ, BLANK: MH_BLANK,
    rules: [
      'Spin the teetotum and move your counter that many squares along the spiral toward the Mansion of Happiness at its centre. Poverty, the Whipping Post, the Pillory, the Stocks, Prison and Ruin are not counted: you only go there when found guilty.',
      'Land on a virtue (Piety, Honesty, Temperance, Gratitude, Prudence, Truth, Chastity, Sincerity, Humility, Industry, Charity, Humanity, Generosity) and advance six more squares.',
      'Land on Audacity, Cruelty, Immodesty or Ingratitude and go back to where you were.',
      'The Water (6) carries you on to 10, and the Inn (9) on to 12.',
      'The guilty are punished: Passion to the Water, Idleness to Poverty, the Road to Folly back to Prudence, a Sabbath Breaker to the Whipping Post, a Perjurer to the Pillory, a Drunkard to the Stocks, the Summit of Dissipation to Ruin. A Cheat spends a month (a turn) in the House of Correction and a Robber two in Prison; both then begin again, unless another player guilty of the same crime sets them free sooner.',
      'Land where another counter stands and it goes back to the square you came from.',
      'Reach 67 by an exact count to win. Overshoot and you go back to the Seat of Expectation (60); overshoot again and you begin again.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'The rules printed with the game (as reprinted for the 1894 edition), with every square read from the 1843 Ives board. Two clauses about crimes committed on an occupied square are left out, and the six squares a virtue gives you do not set off the square they reach.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      const each = v => this.seatList().map(() => v);
      this.pos = each(0); this.jail = each(0); this.over = each(false); this.won = null;
    },
    roll() { const a = 1 + ((Math.random() * 6) | 0); return { faces: [a], value: a }; },
    count(from, n) { // n counted squares forward, skipping the places one is only sent to; returns [square, path] or null past 67
      let at = from; const path = [];
      while (n > 0) { at++; if (at > 67) return null; if (MH_BLANK.includes(at)) continue; path.push(at); n--; }
      return [at, path];
    },
    plan(pl, roll) {
      const from = this.pos[pl], v = roll.value, notes = [], me = this.who(pl) === 'You', who = this.who(pl), whom = this.whom(pl);
      const m = { pl, from, path: [], to: from, jail: 0, again: false, bump: null, restart: false };
      const c = this.count(from, v);
      if (!c) {
        if (this.over[pl]) { m.to = 0; m.restart = true; m.overshoot = 2; notes.push(`${who} ${me ? 'overshoot' : 'overshoots'} the Mansion again and ${me ? 'begin' : 'begins'} again.`); }
        else { m.to = 60; m.overshoot = 1; notes.push(`${who} ${me ? 'overshoot' : 'overshoots'} the Mansion, and ${me ? 'go' : 'goes'} back to the Seat of Expectation.`); }
        m.path = [m.to]; m.notes = notes; return m;
      }
      let [at, path] = c; m.path = path;
      const sq = MH_SQ[at], kind = sq ? sq[1] : '';
      if (kind === 'virtue') { const d = this.count(at, 6); notes.push(`${sq[0]}! ${who} ${me ? 'advance' : 'advances'} six.`); if (d) { at = d[0]; m.path = path.concat(d[1]); } }
      else if (kind === 'vice') { notes.push(`${sq[0]}: ${whom} ${me ? 'go' : 'goes'} back to where ${me ? 'you were' : this.names ? 'they were' : 'it was'}.`); at = from; m.path = path.concat(from || []); }
      else if (kind === 'water') { notes.push(`The Water carries ${whom} on to 10.`); at = 10; m.path = path.concat(10); }
      else if (kind === 'inn') { notes.push(`${who} ${me ? 'rest' : 'rests'} at the Inn and ${me ? 'go' : 'goes'} on to 12.`); at = 12; m.path = path.concat(12); }
      else if (kind === 'crime') { const [to, turns, again] = MH_CRIME[at]; notes.push(`${sq[0]}! ${who} ${me ? 'go' : 'goes'} ${MH_SAY[at]}.`); at = to; m.path = path.concat(to); m.jail = turns; m.restart = !!again; }
      else if (at === 67) notes.push(me ? 'You reach the Mansion of Happiness!' : `${who} reaches the Mansion of Happiness.`);
      m.to = at;
      const o = at !== 0 && at !== 67 ? this.others(pl).find(x => this.pos[x] === at) : undefined;
      if (o !== undefined) {
        m.o = o;
        if (this.jail[o] && m.jail) { m.free = true; notes.push(`${this.who(o)} ${this.v(o, 'are', 'is')} set free, to begin again.`); }
        else if (this.jail[o]) { notes.push(`${who} cannot free the prisoner there, so ${me ? 'you go back and spin' : this.names ? 'goes back and spins' : 'it goes back and spins'} again.`); m.to = from; m.path = m.path.concat(from || []); m.again = true; }
        else { m.bump = from; notes.push(`${this.who(o)} ${this.v(o, 'are', 'is')} sent back to ${from || 'the start'}.`); }
      }
      m.notes = notes; return m;
    },
    legal(pl, value, roll) { return this.won ? [] : [this.plan(pl, roll || { faces: [value], value })]; },
    steps(m) { return m.path; },
    apply(m) {
      const pl = m.pl, o = m.o !== undefined ? m.o : 1 - pl;
      this.pos[pl] = m.to; this.jail[pl] = m.jail;
      if (m.overshoot === 1) this.over[pl] = true; if (m.overshoot === 2) this.over[pl] = false;
      if (m.bump !== null && m.bump !== undefined) this.pos[o] = m.bump;
      if (m.free) { this.jail[o] = 0; this.pos[o] = 0; }
      if (m.to === 67) this.won = { winner: pl, text: this.who(pl) === 'You' ? 'You have reached the Mansion of Happiness.' : `${this.who(pl)} reached the Mansion of Happiness first.` };
      return { moved: [], note: m.notes.join(' '), bumped: m.bump !== null && m.bump !== undefined ? o : null, freed: m.free ? o : null };
    },
    // A player serving a sentence misses turns; when it is served, the counter goes back to the start.
    skipTurn(pl) {
      if (!this.jail[pl]) return '';
      const where = this.pos[pl] === 30 ? 'the House of Correction' : 'Prison';
      this.jail[pl]--;
      if (this.jail[pl]) return `${this.who(pl)} ${this.v(pl, 'serve')} a month in ${where}.`;
      this.pos[pl] = 0; this.over[pl] = false;
      return this.who(pl) === 'You' ? `You serve your time in ${where}, and begin the game again.` : `${this.who(pl)} ${this.names ? 'serves out the time' : 'serves its time'} in ${where}, and begins again.`;
    },
    extra(m) { return !!m && m.again && !this.won; },
    done() { return !!this.won; },
    final() { return this.won; },
    result() { return this.won; },
    home(pl) { return this.pos[pl] === 67 ? 1 : 0; },
    aiPlan(pl, moves) { return [moves[0]]; },
  };

  /* ------------------------------------------------- The Checkered Game of Life
     Milton Bradley, 1860, as on the Milton Bradley Co. board of about 1911.
     Cells are r * 8 + c, row 0 the far side (Happy Old Age) and row 7 the near
     side (Infancy). Only the squares with (r + c) odd are played on. */
  const CL_SQ = {
    1: ['Wealth', 10], 3: ['Matrimony', 0], 5: ['Gambling', 0, 39], 7: ['Happy Old Age', 50],
    8: ['Perseverance', 0, 23], 10: ['Truth', 0], 12: ['Politics', 0, 24], 14: ['Intemperance', 0, 40],
    17: ['Crime', 0, 62], 19: ['Happiness', 5], 21: ['Idleness', 0, 58], 23: ['Success', 5],
    24: ['Congress', 5], 26: ['Honor', 5], 28: ['Cupid', 0, 3], 30: ['Speculation', 0],
    33: ['Honesty', 0, 19], 35: ['Industry', 0, 1], 37: ['Bravery', 0, 26], 39: ['Ruin', 0],
    40: ['Poverty', 0], 42: ['Ambition', 0, 53], 44: ['College', 5], 46: ['Suicide', 0],
    49: ['School', 0, 44], 51: ['Influence', 0, 55], 53: ['Fame', 0], 55: ['Fat Office', 5],
    56: ['Infancy', 0], 58: ['Disgrace', 0], 60: ['Jail', 0], 62: ['Prison', 0],
  };
  const CL_INFANCY = 56, CL_JAIL = 60, CL_PRISON = 62, CL_SUICIDE = 46, CL_SPEC = 30, CL_WEALTH = 1, CL_RUIN = 39, CL_WIN = 100;
  // What each number of the teetotum allows, as [rows, columns] steps on the board; one "square" is one playing square.
  const CL_MOVES = {
    1: [[-2, 0], [2, 0]], 2: [[0, -2], [0, 2]], 3: [[-1, -1], [-1, 1], [1, -1], [1, 1]],
    4: [[-2, 0], [2, 0], [-4, 0], [4, 0]], 5: [[0, -2], [0, 2], [0, -4], [0, 4]],
    6: [[-1, -1], [-1, 1], [1, -1], [1, 1], [-2, -2], [-2, 2], [2, -2], [2, 2]],
  };
  const CL_SAY = { 1: 'one square up or down', 2: 'one square left or right', 3: 'one square diagonally', 4: 'one or two squares up or down', 5: 'one or two squares left or right', 6: 'one or two squares diagonally' };
  const LIFEGAME = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'lifegame', name: 'The Checkered Game of Life', dice: true, pipDice: true, oneDie: true, first: 0, N: 1, extraNote: '',
    SQ: CL_SQ, SAY: CL_SAY,
    rules: [
      'Every player starts at Infancy, bottom left. Only the pale squares are played on; the patterned squares between them are not counted.',
      'Spin the teetotum. 1: move one square up or down. 2: one square left or right. 3: one square diagonally. 4: one or two squares up or down. 5: one or two squares left or right. 6: one or two squares diagonally. When there is a choice, you choose.',
      'You can never stop on a square with a pointing hand: it carries you on at once (School to College, Industry to Wealth, Gambling to Ruin, Crime to Prison, and so on).',
      'A square with a number scores it each time you land there: Happy Old Age 50, Wealth 10, and 5 for Happiness, Success, Congress, Honor, College and Fat Office.',
      'Land on another player\'s square and that counter is sent back to Jail. Prison costs you your next move. From Speculation, your next spin decides: a 3 or a 6 takes you to Wealth, anything else to Ruin.',
      'The square marked Suicide puts a player out of the game. The first to 100 points wins, or the last player left in.',
      'Two, three or four can play: choose how many in Options, and whether the Scribe or a friend takes each seat.'
    ],
    source: 'Milton Bradley\'s rules as described in his patent of 1866 (U.S. 53,561), on the board of about 1911 shown here. The patent does not list what each number allows; that table, and the Speculation rule, follow a modern reproduction of the original (Baldwin Games, 2024).',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      const each = v => this.seatList().map(() => v);
      this.pos = each(CL_INFANCY); this.score = each(0); this.miss = each(0); this.out = each(false); this.over = null;
    },
    isOut(pl) { return !!(this.out && this.out[pl]); }, // put out by the square marked Suicide, at a table for more than two
    roll() { const a = 1 + ((Math.random() * 6) | 0); return { faces: [a], value: a }; },
    rollName(r) { return `${r.value} (${CL_SAY[r.value]})`; },
    dests(pl, v) {
      const from = this.pos[pl];
      if (from === CL_SPEC) return [{ pl, from, to: v === 3 || v === 6 ? CL_WEALTH : CL_RUIN, spec: true }];
      const r = from >> 3, c = from & 7, out = [], seen = new Set();
      for (const [dr, dc] of CL_MOVES[v]) {
        const nr = r + dr, nc = c + dc; if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
        const via = nr * 8 + nc, sq = CL_SQ[via], to = sq && sq[2] !== undefined ? sq[2] : via;
        if (seen.has(via)) continue; seen.add(via);
        out.push({ pl, from, via, to, hand: to !== via });
      }
      return out;
    },
    legal(pl, value) { return this.over ? [] : this.dests(pl, value); },
    steps(m) { return m.hand ? [m.via, m.to] : [m.to]; },
    apply(m) {
      const pl = m.pl, me = this.who(pl) === 'You', who = this.who(pl), notes = [], res = { note: '', bumped: null };
      const name = s => CL_SQ[s][0];
      if (m.spec) notes.push(m.to === CL_WEALTH ? `${this.whose(pl)} speculation pays: on to Wealth.` : `${this.whose(pl)} speculation fails: down to Ruin.`);
      else if (m.hand) notes.push(`${name(m.via)} leads ${this.whom(pl)} to ${name(m.to)}.`);
      this.pos[pl] = m.to;
      const o = m.to !== CL_INFANCY ? this.others(pl).find(x => !this.isOut(x) && this.pos[x] === m.to) : undefined;
      if (o !== undefined) { this.pos[o] = CL_JAIL; res.bumped = o; notes.push(`${this.who(o)} ${this.v(o, 'are', 'is')} sent back to Jail.`); }
      const pts = CL_SQ[m.to][1];
      if (pts) { this.score[pl] += pts; notes.push(`${name(m.to)}: ${this.whom(pl)} ${me ? 'score' : 'scores'} ${pts} (${this.score[pl]} in all).`); }
      if (m.to === CL_PRISON) { this.miss[pl] = 1; notes.push(`${who} ${me ? 'lose' : 'loses'} the next move in Prison.`); }
      if (m.to === CL_SPEC && !m.spec) notes.push(`Speculation: ${this.whose(pl, true)} next spin decides between Wealth and Ruin.`);
      if (m.to === CL_SUICIDE) {
        notes.push(`${who} ${me ? 'are' : 'is'} out of the game.`);
        this.out[pl] = true; res.out = pl;
        const left = this.seatList().filter(x => !this.isOut(x));
        if (left.length === 1) this.over = { winner: left[0], text: `${this.whose(pl)} counter landed on the square marked Suicide, which puts a player out of the game.${this.n > 2 ? ` ${this.who(left[0])} ${this.v(left[0], 'are', 'is')} the last player left in.` : ''}` };
      } else if (this.score[pl] >= CL_WIN) this.over = { winner: pl, text: me ? `You reach ${this.score[pl]} points.` : `${who} reaches ${this.score[pl]} points first.` };
      res.note = notes.join(' ');
      return res;
    },
    skipTurn(pl) {
      if (!this.miss[pl]) return '';
      this.miss[pl] = 0;
      return `${this.who(pl)} ${this.v(pl, 'lose')} this move in Prison.`;
    },
    extra() { return false; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    home(pl) { return this.score[pl] >= CL_WIN ? 1 : 0; },
    // How good a square is to stand on: its points, the rows above it, and the dangers next to it.
    worth(pl, s) {
      if (s === CL_SUICIDE) return -1000;
      let v = CL_SQ[s][1] * 1.2 + (7 - (s >> 3)) * 0.8;
      if (s === CL_PRISON) v -= 6; if (s === CL_RUIN || s === 40) v -= 2; if (s === CL_JAIL) v -= 2;
      if (s === CL_SPEC) v += 0.5 * 10 * 1.2 / 3 - 1; // a third of spins reach Wealth
      return v;
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      const lvl = LEVEL.name, foes = this.others(pl).filter(x => !this.isOut(x));
      if (lvl === 'gentle' && Math.random() < 0.4) { const safe = moves.filter(m => m.to !== CL_SUICIDE); const pool = safe.length ? safe : moves; return [pool[(Math.random() * pool.length) | 0]]; }
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        let v = this.worth(pl, m.to) + (foes.some(o => this.pos[o] === m.to) && m.to !== CL_INFANCY ? 3 : 0);
        if (this.score[pl] + CL_SQ[m.to][1] >= CL_WIN) v += 500;
        if (lvl === 'sharp') { // and what the next spin could bring from there
          const save = this.pos[pl]; this.pos[pl] = m.to; let ev = 0;
          for (let s = 1; s <= 6; s++) { const ds = this.dests(pl, s); ev += Math.max(...ds.map(d => CL_SQ[d.to][1] * 1.2 - (d.to === CL_SUICIDE ? 30 : 0) + (7 - (d.to >> 3)) * 0.3)) / 6; }
          this.pos[pl] = save; v += 0.7 * ev;
        }
        v += Math.random() * pick(2, 0.3, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

  /* ------------------------------------------------------------- Chaturanga
   * A modern reconstruction: shatranj's rules under the Sanskrit names, as
   * H. J. R. Murray reconstructed the game. */
  const CR_NAMES = ['', 'raja', 'mantri', 'gaja', 'ashva', 'ratha', 'padati'];
  const CHATURANGA = Object.assign({}, SHATRANJ, {
    id: 'chaturanga', name: 'Chaturanga',
    rules: [
      'This is a modern reconstruction. No rules survive from chaturanga\'s own time, so we play it as H. J. R. Murray did: with the rules of its Persian successor, shatranj.',
      'The raja (king) moves one square in any direction. The ratha (chariot) moves like a rook and the ashva (horse) like a knight.',
      'The mantri (counsellor) steps one square diagonally. The gaja (elephant) jumps exactly two squares diagonally, over anything in between. Its true move is unknown; this is the shatranj alfil\'s.',
      'The padati (foot soldier) steps one square forward and takes one square diagonally forward, never two at once. On the far rank it becomes a mantri.',
      'You win by checkmate, by stalemating the Scribe, or by capturing everything but its raja, unless it can strip yours bare on the very next move. There is no castling, and a long stretch with no capture or padati move is a draw.'
    ],
    source: 'A modern reconstruction after H. J. R. Murray, A History of Chess (1913), which takes chaturanga\'s moves from shatranj. Other reconstructions move the gaja differently.',
    pieceName(v) { return CR_NAMES[this.type(v)]; },
    apply(m) {
      const res = SHATRANJ.apply.call(this, m);
      res.note = res.note.replace('The baidaq becomes a firzan.', 'The padati becomes a mantri.').replace('Shah! ', 'Check! ').replace(/king/g, 'raja');
      return res;
    },
    result(pl) {
      const res = SHATRANJ.result.call(this, pl);
      if (res) res.text = res.text.replace('Shah mat. ', 'Checkmate. ').replace('in shatranj', 'by these rules').replace(/kings/g, 'rajas').replace(/king/g, 'raja');
      return res;
    },
  });

  /* ---------------------------------------------------------- Medieval chess
   * Chess as Europe played it around 1200, for the Lewis chessmen: shatranj's
   * moves under European names, with only checkmate winning. */
  const LW_NAMES = ['', 'king', 'queen', 'bishop', 'knight', 'rook', 'pawn'];
  const LEWISCHESS = Object.assign({}, SHATRANJ, {
    id: 'lewischess', name: 'Medieval chess',
    rules: [
      'This is a modern reconstruction of chess as Europe played it around 1200, when the Lewis chessmen were carved. The moves are those Europe took over from shatranj, after H. J. R. Murray.',
      'The king moves one square in any direction. The rook moves like a modern rook and the knight like a modern knight.',
      'The queen, still the old fers or counsellor, steps only one square diagonally. The bishop, the alfin, jumps exactly two squares diagonally, over anything in between.',
      'The pawn steps one square forward and takes one square diagonally forward, never two at once. On the far rank it becomes a queen.',
      'Only checkmate wins. A stalemate, a long stretch with no capture or pawn move, or two bare kings is a draw. There is no castling: the king\'s and queen\'s first-move leaps of the later Middle Ages are left out.'
    ],
    source: 'A modern reconstruction after H. J. R. Murray, A History of Chess (1913). Medieval rules for stalemate and the bare king varied from place to place; this table treats both as in modern chess.',
    pieceName(v) { return LW_NAMES[this.type(v)]; },
    apply(m) {
      const res = SHATRANJ.apply.call(this, m);
      res.note = res.note.replace('The baidaq becomes a firzan.', 'The pawn becomes a queen.').replace('Shah! ', 'Check! ');
      return res;
    },
    result(pl) {
      const moves = this.legal(pl);
      if (!moves.length) return this.inCheck(pl)
        ? { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate. The Scribe\'s king is taken in the net.' }
        : { winner: -1, text: pl === 0 ? 'You are stalemated: a draw.' : 'The Scribe is stalemated: a draw.' };
      if (!this.material(0) && !this.material(1)) return { winner: -1, text: 'Both kings stand bare. The game is drawn.' };
      if (this.quiet >= 100) return { winner: -1, text: 'A long stretch with no capture or pawn move. The game is drawn.' };
      return null;
    },
    terminal(pl, depth) {
      if (!this.pseudo(pl).some(m => { const s = this.snapshot(); this.raw(m); const ok = !this.inCheck(pl); this.restore(s); return ok; })) return this.inCheck(pl) ? -1000 - depth : 0;
      if (this.quiet >= 100 || (!this.material(0) && !this.material(1))) return 0;
      return null;
    },
  });

  /* ---------------------------------------------------------- Courier chess
   * A 12 x 8 board: square i = r * 12 + c, row 0 the visitor's back rank.
   * A piece is pl * 16 + type. The old opening leaps (the rook pawns, the
   * queen's pawn and the queen, two squares each) are already made. */
  const CO = { K: 1, F: 2, E: 3, C: 4, S: 5, M: 6, N: 7, R: 8, P: 9 };
  const CO_NAME = ['', 'king', 'queen', 'bishop', 'courier', 'schleich', 'sage', 'knight', 'rook', 'pawn'];
  const CO_VAL = [0, 0, 1.6, 1.3, 4.2, 1.7, 3, 3, 5, 1];
  const CO_KING8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const CO_DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CO_ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const CO_KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const COURIER = {
    id: 'courier', name: 'Courier chess', dice: false, first: 0, CO, NAME: CO_NAME,
    rules: [
      'You play white and move first, on a board of twelve files. The old opening leaps are already made: your rook pawns and queen\'s pawn have jumped two squares, and so has your queen.',
      'The king moves one square any way, the rook and knight as in modern chess. The courier, the piece the game is named for, runs any distance diagonally like a modern bishop.',
      'The queen (fers) steps one square diagonally, and the bishop (alfil) jumps exactly two squares diagonally. The sage (Mann) moves like a king but is not royal. The schleich (fool) steps one square straight.',
      'Pawns step one square forward and take one square diagonally forward, never two at once. On the far rank a pawn becomes a queen.',
      'Checkmate wins. There is no castling. A stalemate, two bare kings, or a long stretch with no capture or pawn move is a draw.'
    ],
    source: 'Courier chess as Gustavus Selenus described it in 1616, as played at Ströbeck. Stalemate is not recorded, so it is a draw here, and a pawn becomes a queen at once rather than by the slower old procedures.',
    init() {
      const b = Array(96).fill(0);
      const back = [CO.R, CO.N, CO.E, CO.C, CO.M, CO.K, CO.F, CO.S, CO.C, CO.E, CO.N, CO.R];
      for (let c = 0; c < 12; c++) { b[c] = back[c]; b[12 + c] = CO.P; b[84 + c] = back[c] + 16; b[72 + c] = CO.P + 16; }
      for (const c of [0, 6, 11]) { b[12 + c] = 0; b[36 + c] = CO.P; b[72 + c] = 0; b[48 + c] = CO.P + 16; } // the opening leaps
      b[6] = 0; b[24 + 6] = CO.F; b[84 + 6] = 0; b[60 + 6] = CO.F + 16;
      this.b = b; this.quiet = 0; this.ply = 0;
    },
    owner: v => v >> 4,
    type: v => v & 15,
    on: (r, c) => r >= 0 && r < 8 && c >= 0 && c < 12,
    kingAt(pl) { return this.b.indexOf(CO.K + pl * 16); },
    attacked(sq, by) {
      const b = this.b, r = (sq / 12) | 0, c = sq % 12;
      const is = (rr, cc, ...ts) => { if (!this.on(rr, cc)) return false; const v = b[rr * 12 + cc]; return v && (v >> 4) === by && ts.includes(v & 15); };
      for (const [dr, dc] of CO_KNIGHT) if (is(r + dr, c + dc, CO.N)) return true;
      for (const [dr, dc] of CO_KING8) if (is(r + dr, c + dc, CO.K, CO.M)) return true;
      for (const [dr, dc] of CO_DIAG) if (is(r + dr, c + dc, CO.F) || is(r + 2 * dr, c + 2 * dc, CO.E)) return true;
      for (const [dr, dc] of CO_ORTH) if (is(r + dr, c + dc, CO.S)) return true;
      const pr = by === 0 ? r - 1 : r + 1;
      if (is(pr, c - 1, CO.P) || is(pr, c + 1, CO.P)) return true;
      for (const [dirs, t] of [[CO_DIAG, CO.C], [CO_ORTH, CO.R]]) for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (this.on(rr, cc)) { const v = b[rr * 12 + cc]; if (v) { if ((v >> 4) === by && (v & 15) === t) return true; break; } rr += dr; cc += dc; }
      }
      return false;
    },
    inCheck(pl) { const k = this.kingAt(pl); return k >= 0 && this.attacked(k, 1 - pl); },
    pseudo(pl) {
      const b = this.b, out = [];
      for (let i = 0; i < 96; i++) {
        const v = b[i]; if (!v || (v >> 4) !== pl) continue;
        const t = v & 15, r = (i / 12) | 0, c = i % 12;
        const add = (rr, cc, capOnly, quietOnly) => {
          if (!this.on(rr, cc)) return false;
          const j = rr * 12 + cc, w = b[j];
          if (w && (w >> 4) === pl) return false;
          if (w && quietOnly) return false;
          if (!w && capOnly) return true;
          const m = { pl, from: i, to: j, cap: w };
          if (t === CO.P && rr === (pl ? 0 : 7)) m.promo = true;
          out.push(m); return !w;
        };
        const slide = dirs => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (add(rr, cc)) { rr += dr; cc += dc; } } };
        if (t === CO.K || t === CO.M) CO_KING8.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === CO.F) CO_DIAG.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === CO.E) CO_DIAG.forEach(([dr, dc]) => add(r + 2 * dr, c + 2 * dc));
        else if (t === CO.S) CO_ORTH.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === CO.N) CO_KNIGHT.forEach(([dr, dc]) => add(r + dr, c + dc));
        else if (t === CO.C) slide(CO_DIAG);
        else if (t === CO.R) slide(CO_ORTH);
        else if (t === CO.P) { const f = pl ? -1 : 1; add(r + f, c, false, true); add(r + f, c - 1, true); add(r + f, c + 1, true); }
      }
      return out;
    },
    raw(m) {
      const b = this.b, v = b[m.from];
      b[m.to] = m.promo ? CO.F + 16 * m.pl : v; b[m.from] = 0;
      this.quiet = m.cap || (v & 15) === CO.P ? 0 : this.quiet + 1; this.ply++;
    },
    legal(pl) { return this.pseudo(pl).filter(m => { const s = this.snapshot(); this.raw(m); const ok = !this.inCheck(pl); this.restore(s); return ok; }); },
    material(pl) { let n = 0; for (const v of this.b) if (v && (v >> 4) === pl && (v & 15) !== CO.K) n++; return n; },
    apply(m) {
      this.raw(m);
      const parts = [], you = m.pl === 0;
      if (m.cap) parts.push(you ? `You take the Scribe's ${CO_NAME[m.cap & 15]}.` : `The Scribe takes your ${CO_NAME[m.cap & 15]}.`);
      if (m.promo) parts.push(you ? 'Your pawn becomes a queen.' : 'The Scribe\'s pawn becomes a queen.');
      if (this.inCheck(1 - m.pl)) parts.push(you ? 'Check.' : 'Check!');
      return { note: parts.join(' '), caps: m.cap ? [m.to] : [] };
    },
    result(pl) {
      if (!this.legal(pl).length) return this.inCheck(pl)
        ? { winner: 1 - pl, text: pl === 0 ? 'Checkmate. The Scribe wins.' : 'Checkmate.' }
        : { winner: -1, text: pl === 0 ? 'You are stalemated: a draw.' : 'The Scribe is stalemated: a draw.' };
      if (!this.material(0) && !this.material(1)) return { winner: -1, text: 'Both kings stand bare. The game is drawn.' };
      if (this.quiet >= 100) return { winner: -1, text: 'Fifty moves each with no capture or pawn move. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.ply]; },
    restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.ply = s[2]; },
    turns(pl) {
      const val = m => (m.cap ? 10 * CO_VAL[m.cap & 15] - CO_VAL[this.b[m.from] & 15] : 0) + (m.promo ? 5 : 0);
      return this.legal(pl).sort((a, b) => val(b) - val(a)).map(m => [m]);
    },
    terminal(pl, depth) {
      if (!this.pseudo(pl).some(m => { const s = this.snapshot(); this.raw(m); const ok = !this.inCheck(pl); this.restore(s); return ok; })) return this.inCheck(pl) ? -1000 - depth : 0;
      if (this.quiet >= 100) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 96; i++) {
        const v = this.b[i]; if (!v) continue;
        const o = v >> 4, t = v & 15, r = (i / 12) | 0, c = i % 12;
        let x = CO_VAL[t];
        if (t === CO.P) x += 0.05 * (o === 0 ? r - 1 : 6 - r);
        else if (t !== CO.K && t !== CO.R) x += 0.06 * (3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 5.5) / 1.5));
        s += o === pl ? x : -x;
      }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 4); },
  };

  /* ---------------------------------------------------------------- Hazard
   * Two players, each with a purse of shillings. The caster stakes, calls a main
   * from 5 to 9, and throws two dice; the other player sets (covers) the stake.
   * The caster keeps the dice until losing three times running. */
  const HZ_START = 10, HZ_ROUNDS = 24, HZ_STAKES = [1, 2, 5];
  const HAZARD = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'hazard', name: 'Hazard', dice: true, pipDice: true, first: 0, autoMove: true,
    N: 0, STAKES: HZ_STAKES, ROUNDS: HZ_ROUNDS,
    rules: [
      'You each begin with ten shillings. Whoever casts stakes 1, 2 or 5 shillings, which the other covers, then calls a main: any number from 5 to 9.',
      'On the first throw of two dice, the main wins (a nick). So does 11 with a main of 7, and 12 with a main of 6 or 8. A 2 or 3 always loses (throwing out), and so does any other 11 or 12.',
      'Any other total becomes your chance. Keep throwing: the chance wins, the main loses, and anything else is thrown again.',
      'The caster keeps the dice until losing three times in a row; then they pass. The game ends when a purse is empty, or after 24 mains, when the fuller purse wins.',
      'Three or four can play (choose how many in Options): then every other player sets the caster\'s stake, and the dice pass clockwise. A player whose purse is empty leaves the table, and the game ends when one purse is left, or after 24 mains.'
    ],
    source: 'English hazard as Hoyle\'s Games set it down by 1790. The bank\'s side bets and odds on the chance are left out: every cast is an even-money stake.',
    get followPrompt() { return 'Now call your main.'; },
    get extraNote() { return this.pending ? `Throw again: you need ${this.chance} before ${this.main}.` : ''; },
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.purse = this.seatList().map(() => HZ_START); this.caster = 0; this.losses = 0; this.rounds = 0;
      this.stage = 'stake'; this.stake = 0; this.main = 0; this.chance = 0; this.pending = false; this.over = null; this.last = null;
      this.human = this.seatList().map(s => s === 0); // seats a person plays (the hall sets the rest for a game with friends)
    },
    isOut(pl) { return this.n > 2 && !this.purse[pl]; }, // an empty purse leaves the table
    setters() { return this.others(this.caster).filter(s => !this.isOut(s)); }, // who covers the caster's stake
    roll() { const a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0); return { faces: [a, b], value: a + b }; },
    // The most the caster can stake: covered by every setter, and paid to each of them.
    maxStake() { const set = this.setters(); return Math.min(Math.floor(this.purse[this.caster] / set.length), ...set.map(s => this.purse[s])); },
    preThrow(pl) {
      if (this.over || pl !== this.caster) return null;
      if (this.stage === 'stake') return HZ_STAKES.filter(n => n <= this.maxStake()).concat(this.maxStake() < 5 && !HZ_STAKES.includes(this.maxStake()) ? [this.maxStake()] : [])
        .map(n => ({ pl, pre: true, kind: 'stake', n, label: `Stake ${n} shilling${n > 1 ? 's' : ''}` }));
      if (this.stage === 'main') return [5, 6, 7, 8, 9].map(n => ({ pl, pre: true, kind: 'main', n, label: `Main ${n}` }));
      return null;
    },
    legal(pl, value, roll) { return this.stage === 'throw' && pl === this.caster ? [{ pl, kind: 'throw', value, faces: roll ? roll.faces : null }] : []; },
    nick(main, v) { return v === main || (v === 11 && main === 7) || (v === 12 && (main === 6 || main === 8)); },
    out(main, v) { return v === 2 || v === 3 || ((v === 11 || v === 12) && !this.nick(main, v)); },
    apply(m) {
      const pl = m.pl, Y = this.who(pl) === 'You';
      if (m.kind === 'stake') { this.stake = m.n; this.stage = 'main'; return { note: Y ? `You stake ${m.n}.` : `${this.who(pl)} stakes ${m.n} shilling${m.n > 1 ? 's' : ''}.`, followUp: this.human[pl] ? this.preThrow(pl) : null }; }
      if (m.kind === 'main') { this.main = m.n; this.stage = 'throw'; this.pending = false; return { note: Y ? `Your main is ${m.n}.` : `${this.who(pl)} calls a main of ${m.n}.`, thenThrow: true }; }
      const v = m.value;
      if (!this.pending) {
        if (this.nick(this.main, v)) return this.settle(true, `${v}: a nick!`);
        if (this.out(this.main, v)) return this.settle(false, `${v}: thrown out.`);
        this.chance = v; this.pending = true;
        return { note: `${v}: ${this.whose(pl, true)} chance is ${v}, against a main of ${this.main}.` };
      }
      if (v === this.chance) return this.settle(true, `${v}: the chance comes up.`);
      if (v === this.main) return this.settle(false, `${v}: the main comes up first.`);
      return { note: `${v}.` };
    },
    settle(won, what) {
      if (this.n > 2) return this.settleMany(won, what);
      const c = this.caster, s = this.stake, Y = c === 0;
      this.purse[c] += won ? s : -s; this.purse[1 - c] -= won ? s : -s;
      this.pending = false; this.stage = 'stake'; this.rounds++; this.last = { won, caster: c };
      let note = `${what} ${Y ? (won ? `You win ${s}.` : `You lose ${s}.`) : (won ? `The Scribe wins ${s}.` : `The Scribe loses ${s}.`)}`;
      this.losses = won ? 0 : this.losses + 1;
      if (this.losses === 3) { this.caster = 1 - c; this.losses = 0; note += Y ? ' Three losses running: the dice pass to the Scribe.' : ' Three losses running: the dice pass to you.'; }
      if (!this.purse[0]) this.over = { winner: 1, text: 'Your purse is empty. The Scribe sweeps up the shillings.' };
      else if (!this.purse[1]) this.over = { winner: 0, text: 'The Scribe\'s purse is empty. You win every shilling.' };
      else if (this.rounds >= HZ_ROUNDS) {
        const [a, b] = this.purse;
        this.over = { winner: a > b ? 0 : b > a ? 1 : -1, title: a > b ? 'You win' : b > a ? 'The Scribe wins' : 'Even purses', text: `After ${HZ_ROUNDS} mains you have ${a} shillings and the Scribe ${b}.` };
      }
      return { note, settled: true };
    },
    // At a table for more than two: the caster wins or loses the stake with every setter, and the dice pass clockwise.
    settleMany(won, what) {
      const c = this.caster, s = this.stake, set = this.setters(), who = this.who(c);
      for (const o of set) { this.purse[o] -= won ? s : -s; this.purse[c] += won ? s : -s; }
      this.pending = false; this.stage = 'stake'; this.rounds++; this.last = { won, caster: c };
      const each = set.length > 1 ? ` from each of ${set.length} setters` : '';
      let note = `${what} ${who} ${won ? this.v(c, 'win') : this.v(c, 'lose')} ${s}${won ? each : each.replace(' from ', ' to ')}.`;
      for (const o of this.seatList()) if (!this.purse[o] && (o === c || set.includes(o))) note += ` ${this.who(o)} ${this.v(o, 'have', 'has')} an empty purse and ${this.v(o, 'leave')} the table.`;
      this.losses = won ? 0 : this.losses + 1;
      if (this.losses === 3 || this.isOut(c)) {
        const next = this.nextSeat(c);
        if (next !== c) { this.caster = next; this.losses = 0; if (!this.isOut(c)) note += ` Three losses running: the dice pass to ${this.whom(next)}.`; else note += ` The dice pass to ${this.whom(next)}.`; }
      }
      const left = this.seatList().filter(o => !this.isOut(o));
      if (left.length === 1) this.over = { winner: left[0], text: `${this.who(left[0])} ${this.v(left[0], 'hold')} the last purse, and every shilling on the table.` };
      else if (this.rounds >= HZ_ROUNDS) {
        const top = Math.max(...left.map(o => this.purse[o])), best = left.filter(o => this.purse[o] === top);
        this.over = { winner: best.length === 1 ? best[0] : -1, title: best.length === 1 ? undefined : 'Even purses at the top', text: `After ${HZ_ROUNDS} mains: ${left.map(o => `${this.names ? this.names[o].replace(/^The /, '') : o}, ${this.purse[o]}`).join('; ')}.` };
      }
      return { note, settled: true };
    },
    extra() { return this.pending && !this.over; },
    done() { return !!this.over; },
    ended() { return !!this.over; },
    final() { return this.over; },
    home() { return 0; },
    passTurn() { return this.caster; },
    // The Scribe calls 7, the main with the smallest disadvantage; Gentle calls any main.
    // Staking: the caster always has the worse of the bet, so Sharp stakes little unless it must catch up.
    aiPre(pl) {
      const max = this.maxStake(), opts = HZ_STAKES.filter(n => n <= max);
      if (!opts.length) opts.push(max);
      const left = HZ_ROUNDS - this.rounds, behind = Math.max(...this.others(pl).map(o => this.purse[o])) - this.purse[pl];
      const stake = LEVEL.name === 'gentle' ? opts[(Math.random() * opts.length) | 0]
        : LEVEL.name === 'sharp' ? (behind > 0 && left < 6 ? opts[opts.length - 1] : opts[0])
          : opts[Math.min(1, opts.length - 1)];
      const main = LEVEL.name === 'gentle' ? 5 + ((Math.random() * 5) | 0) : 7;
      return [{ pl, pre: true, kind: 'stake', n: stake }, { pl, pre: true, kind: 'main', n: main }];
    },
    aiPlan(pl, moves) { return [moves[0]]; },
  };

  /* ---------------------------------------------------------------- Piquet
   * 32 cards with the cribbage numbering (suit * 13 + rank, rank 0 the ace);
   * pqPow ranks 7 low to ace high. Player 0 is the visitor. Elder hand is the
   * non-dealer. A partie is six deals, or two in the short game. */
  const PQ_DECK = []; for (let su = 0; su < 4; su++) for (const rk of [0, 6, 7, 8, 9, 10, 11, 12]) PQ_DECK.push(su * 13 + rk);
  const pqSuit = c => (c / 13) | 0, pqRank = c => c % 13;
  const pqPow = c => (pqRank(c) === 0 ? 7 : pqRank(c) - 6); // 7 is 0 ... ace is 7
  const pqVal = c => (pqRank(c) === 0 ? 11 : pqRank(c) >= 9 ? 10 : pqRank(c) + 1);
  const PQ_RANK = ['seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'];
  const PQ_RANKS = ['sevens', 'eights', 'nines', 'tens', 'jacks', 'queens', 'kings', 'aces'];
  const PQ_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PQ_SEQ = ['', '', '', 'tierce', 'quart', 'quint', 'sixième', 'septième', 'huitième'];
  const pqSeqScore = n => (n < 3 ? 0 : n <= 4 ? n : n + 10);
  const pqName = c => `${PQ_RANK[pqPow(c)]} of ${PQ_SUIT[pqSuit(c)]}`;
  function pqDeclare(hand) { // the best of each kind a hand holds, and what all its sequences and sets are worth
    const bySuit = [0, 1, 2, 3].map(su => hand.filter(c => pqSuit(c) === su).map(pqPow).sort((a, b) => a - b));
    let point = { len: 0, val: 0, suit: -1 };
    bySuit.forEach((p, su) => { const val = hand.filter(c => pqSuit(c) === su).reduce((n, c) => n + pqVal(c), 0); if (p.length > point.len || (p.length === point.len && val > point.val)) point = { len: p.length, val, suit: su }; });
    const seqs = [];
    bySuit.forEach((p, su) => { let run = 1; for (let k = 1; k <= p.length; k++) { if (k < p.length && p[k] === p[k - 1] + 1) run++; else { if (run >= 3) seqs.push({ len: run, top: p[k - 1], suit: su }); run = 1; } } });
    seqs.sort((a, b) => b.len - a.len || b.top - a.top);
    const sets = [];
    for (let pw = 3; pw <= 7; pw++) { const n = hand.filter(c => pqPow(c) === pw).length; if (n >= 3) sets.push({ n, pw }); }
    sets.sort((a, b) => b.n - a.n || b.pw - a.pw);
    const blanche = !hand.some(c => pqRank(c) >= 10 && pqRank(c) <= 12);
    return { point, seqs, sets, blanche };
  }
  const PIQUET = {
    id: 'piquet', name: 'Piquet', dice: false, first: 0, cardName: pqName,
    variants: [{ id: '6', label: 'Partie of six' }, { id: '2', label: 'Two deals' }], variant: '6', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '2' ? '2' : '6'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'A 32-card pack, sevens up to aces. Each of you is dealt twelve cards; the other eight are the talon. The player who does not deal is elder hand. The deal alternates.',
      'Exchange: elder hand discards one to five cards and draws as many from the talon; younger hand may then discard up to as many as are left. Click cards to mark them, then exchange.',
      'Declarations are scored for you. Point: the longest suit scores a point a card (ties go to the higher card values). Sequence: three or more in a row in one suit; tierce 3, quart 4, quint 15, sixième 16 and so on. The best sequence scores all its holder\'s sequences. Sets: four aces, kings, queens, jacks or tens score 14, three of them 3; the best set scores all its holder\'s sets. A hand with no court card is carte blanche, 10. Equal declarations score nothing.',
      'Then twelve tricks with no trumps: follow suit if you can. You score 1 for each card you lead, 1 for winning a trick the other led, 1 more for the last trick, and 10 for winning more tricks, or 40 for winning them all (capot).',
      'Reaching 30 from declarations alone before the other scores anything is a repique, worth 60 more. Elder hand reaching 30 in declarations and play before younger scores anything makes a pique, worth 30 more. After six deals the higher total wins.'
    ],
    source: 'Piquet as Cavendish set out its rules in 1882, after pagat.com. Combinations are declared for you, in full, and a tie after the last deal is a draw.',
    init() { this.total = [0, 0]; this.deals = 0; this.dealer = 1; this.over = null; this.deal(); },
    deal() {
      const d = PQ_DECK.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = [this.sortHand(d.slice(0, 12)), this.sortHand(d.slice(12, 24))]; this.talon = d.slice(24);
      this.elder = 1 - this.dealer; this.deals++;
      this.stage = 'exchange'; this.toMove = this.elder; this.taken = 0; this.marked = []; this.discards = [[], []];
      this.score = [0, 0]; this.declScore = [0, 0]; this.trick = []; this.tricks = [0, 0]; this.played = []; this.notes = []; this.declNote = '';
      this.void = [[false, false, false, false], [false, false, false, false]]; this.piqueOpen = true; this.lastTrick = null;
    },
    sortHand(h) { return h.sort((a, b) => pqSuit(a) - pqSuit(b) || pqPow(a) - pqPow(b)); }, // by suit, then rank
    get limit() { return +this.variant; },
    declareHand: pqDeclare,
    who(pl) { return pl === 0 ? 'You' : 'The Scribe'; },
    prompt0() {
      if (this.stage === 'exchange') {
        const max = this.toMove === this.elder ? 5 : this.talon.length;
        return `You are ${this.toMove === this.elder ? 'elder' : 'younger'} hand. Click up to ${max} cards to discard, then exchange.`;
      }
      if (this.stage === 'next') return this.notes.join(' ') + ' Press Next deal when you are ready.';
      return this.trick.length ? 'Follow suit if you can.' : 'Lead a card.';
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'next') return [{ pl, kind: 'next', label: this.deals >= this.limit ? 'See the result' : 'Next deal' }];
      if (this.stage === 'exchange') {
        const max = pl === this.elder ? Math.min(5, this.talon.length) : this.talon.length, n = this.marked.length, out = this.hands[pl].map(c => ({ pl, kind: 'mark', c }));
        if (n >= 1 && n <= max) out.push({ pl, kind: 'exchange', cards: this.marked.slice(), label: `Exchange ${n} card${n > 1 ? 's' : ''}` });
        return out;
      }
      return this.legalCards(pl).map(c => ({ pl, kind: 'play', c }));
    },
    legalCards(pl) { const h = this.hands[pl]; if (!this.trick.length) return h.slice(); const su = pqSuit(this.trick[0].c), f = h.filter(c => pqSuit(c) === su); return f.length ? f : h.slice(); },
    add(pl, n, play) { // score, watching for pique: elder reaches 30 before younger scores anything
      if (!n) return '';
      this.score[pl] += n;
      if (play === 'trick' && pl !== this.elder) this.piqueOpen = false;
      if (play === 'trick' && pl === this.elder && this.piqueOpen && this.score[pl] >= 30 && !this.score[1 - pl]) { this.piqueOpen = false; this.score[pl] += 30; return pl === 0 ? ' Pique: 30 more to you!' : ' Pique: 30 more to the Scribe.'; }
      return '';
    },
    apply(m) {
      const pl = m.pl, Y = pl === 0;
      if (m.kind === 'next') {
        this.total[0] += this.score[0]; this.total[1] += this.score[1];
        if (this.deals >= this.limit) { this.finishPartie(); return { note: '' }; }
        this.dealer = 1 - this.dealer; this.deal();
        return { note: this.elder === 0 ? 'The Scribe deals. You are elder hand.' : 'You deal. The Scribe is elder hand.', events: [{ type: 'deal' }] };
      }
      if (m.kind === 'mark') {
        const i = this.marked.indexOf(m.c); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.c);
        return { note: '', events: [{ type: 'mark', c: m.c, on: i < 0 }], followUp: this.legal(pl) };
      }
      if (m.kind === 'exchange') {
        const n = m.cards.length, h = this.hands[pl];
        for (const c of m.cards) { h.splice(h.indexOf(c), 1); this.discards[pl].push(c); }
        const drawn = this.talon.splice(0, n); h.push(...drawn); this.sortHand(h);
        this.marked = [];
        const events = [{ type: 'exchange', pl, out: m.cards, drawn }];
        let note = `${this.who(pl)} ${Y ? 'exchange' : 'exchanges'} ${n} card${n > 1 ? 's' : ''}.`; // the cards are named to nobody: they are face down
        if (pl === this.elder) { this.toMove = 1 - pl; return { note, events }; }
        note += ' ' + this.declare(); this.stage = 'play'; this.toMove = this.elder;
        return { note, events };
      }
      // A card played to a trick.
      const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1); this.played.push(m.c);
      const events = [{ type: 'play', pl, c: m.c }]; let note = '';
      if (!this.trick.length) { this.trick.push({ pl, c: m.c }); note = this.add(pl, 1, 'trick'); this.toMove = 1 - pl; return { note: note.trim(), events }; }
      const lead = this.trick[0]; if (pqSuit(m.c) !== pqSuit(lead.c)) this.void[pl][pqSuit(lead.c)] = true;
      this.trick.push({ pl, c: m.c });
      const w = pqSuit(m.c) === pqSuit(lead.c) && pqPow(m.c) > pqPow(lead.c) ? pl : lead.pl;
      this.tricks[w]++; this.lastTrick = { cards: this.trick.map(t => t.c), winner: w }; this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      if (w !== lead.pl) note += this.add(w, 1, 'trick');
      const notes = [`${this.who(w)} ${w ? 'takes' : 'take'} the trick.${note}`];
      if (!this.hands[0].length && !this.hands[1].length) this.endDeal(w, notes);
      return { note: notes.join(' '), events };
    },
    declare() { // compare both hands category by category, in the order they are counted
      const d = [this.hands[0], this.hands[1]].map(pqDeclare), parts = [], got = [0, 0];
      let repique = -1;
      const score = (pl, n) => { if (!n) return; got[pl] += n; this.add(pl, n); if (repique < 0 && got[pl] >= 30 && !got[1 - pl]) repique = pl; };
      const name = pl => (pl === 0 ? 'You' : 'The Scribe'), verb = pl => (pl === 0 ? 'score' : 'scores');
      for (const pl of [this.elder, 1 - this.elder]) if (d[pl].blanche) { score(pl, 10); parts.push(`${name(pl)} ${pl ? 'has' : 'have'} carte blanche: 10.`); }
      const pt = d.map(x => x.point), pw = pt[0].len - pt[1].len || pt[0].val - pt[1].val;
      if (pw) { const p = pw > 0 ? 0 : 1; score(p, pt[p].len); parts.push(`${name(p)} ${verb(p)} the point, ${pt[p].len} in ${PQ_SUIT[pt[p].suit]}: ${pt[p].len}.`); } else parts.push('The points are equal.');
      const s0 = d[0].seqs[0], s1 = d[1].seqs[0];
      const sw = !s0 && !s1 ? 0 : !s1 ? 1 : !s0 ? -1 : s0.len - s1.len || s0.top - s1.top;
      if (sw) { const p = sw > 0 ? 0 : 1, all = d[p].seqs, n = all.reduce((t, q) => t + pqSeqScore(q.len), 0); score(p, n); parts.push(`${name(p)} ${verb(p)} for sequences (${all.map(q => PQ_SEQ[Math.min(q.len, 8)] + ' to the ' + PQ_RANK[q.top]).join(', ')}): ${n}.`); } else if (s0) parts.push('The sequences are equal.');
      const t0 = d[0].sets[0], t1 = d[1].sets[0];
      const tw = !t0 && !t1 ? 0 : !t1 ? 1 : !t0 ? -1 : t0.n - t1.n || t0.pw - t1.pw;
      if (tw) { const p = tw > 0 ? 0 : 1, all = d[p].sets, n = all.reduce((t, q) => t + (q.n === 4 ? 14 : 3), 0); score(p, n); parts.push(`${name(p)} ${verb(p)} for sets (${all.map(q => (q.n === 4 ? 'four ' : 'three ') + PQ_RANKS[q.pw]).join(', ')}): ${n}.`); }
      if (repique >= 0) { this.add(repique, 60); parts.push(repique === 0 ? 'Repique: 60 more to you!' : 'Repique: 60 more to the Scribe.'); this.piqueOpen = false; }
      else if (got[1 - this.elder]) this.piqueOpen = false; // younger hand has scored, so elder cannot make a pique
      this.declScore = got; this.declNote = parts.join(' ');
      return this.declNote;
    },
    endDeal(last, notes) {
      this.score[last] += 1; notes.push(`${last ? 'The Scribe scores' : 'You score'} 1 for the last trick.`);
      const [a, b] = this.tricks;
      if (a === 12 || b === 12) { const p = a === 12 ? 0 : 1; this.score[p] += 40; notes.push(`Capot! ${p ? 'The Scribe takes' : 'You take'} every trick: 40.`); }
      else if (a !== b) { const p = a > b ? 0 : 1; this.score[p] += 10; notes.push(`${p ? 'The Scribe wins' : 'You win'} the cards, ${Math.max(a, b)} tricks to ${Math.min(a, b)}: 10.`); }
      else notes.push('Six tricks each: nobody scores for the cards.');
      notes.push(`This deal: you ${this.score[0]}, the Scribe ${this.score[1]}.`);
      this.notes = notes.slice(1); this.stage = 'next'; this.toMove = 0;
    },
    finishPartie() {
      const [a, b] = this.total;
      if (a === b) { this.over = { winner: -1, title: 'A drawn partie', text: `${a} points each after ${this.deals} deals.` }; return; }
      const w = a > b ? 0 : 1, lo = Math.min(a, b), hi = Math.max(a, b), owed = lo >= 100 ? hi - lo + 100 : hi + lo + 100;
      const rub = this.limit === 6 ? ` ${w ? 'You' : 'The Scribe'} ${lo >= 100 ? 'crossed' : 'did not cross'} the Rubicon of 100, so the loser owes ${owed}.` : '';
      this.over = { winner: w, title: w ? 'The Scribe wins the partie' : 'You win the partie', text: `${hi} points to ${lo} after ${this.deals} deals.${rub}` };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    // What a card is worth keeping: high cards, sets in the making, and long suits.
    keepValue(h, c) {
      const su = pqSuit(c), pw = pqPow(c), len = h.filter(x => pqSuit(x) === su).length;
      const same = h.filter(x => pqPow(x) === pw).length;
      const nb = h.filter(x => pqSuit(x) === su && Math.abs(pqPow(x) - pw) === 1).length;
      return pw * 1.2 + (pw === 7 ? 4 : 0) + len * 1.5 + (pw >= 3 && same >= 2 ? same * 2 : 0) + nb * 1.3;
    },
    // Sharp tries every way to throw out its weakest cards, draws the talon at random many times for each,
    // and keeps the discard that leaves the strongest hand on average.
    strength(h) {
      const d = pqDeclare(h);
      return d.point.len * 1.4 + d.seqs.reduce((t, q) => t + pqSeqScore(q.len), 0) + d.sets.reduce((t, q) => t + (q.n === 4 ? 14 : 3), 0) * 0.8
        + h.filter(c => pqPow(c) === 7).length * 2.5 + h.filter(c => pqPow(c) === 6).length;
    },
    sharpExchange(pl, n) {
      const h = this.hands[pl], unseen = PQ_DECK.filter(c => !h.includes(c)), drawFrom = this.talon.length;
      const pool = h.map(c => [c, this.keepValue(h, c)]).sort((a, b) => a[1] - b[1]).slice(0, Math.min(h.length, n + 3)).map(x => x[0]);
      const combos = []; const pickc = (start, cur) => { if (cur.length === n) { combos.push(cur.slice()); return; } for (let i = start; i < pool.length; i++) { cur.push(pool[i]); pickc(i + 1, cur); cur.pop(); } };
      pickc(0, []);
      let best = combos[0], bv = -Infinity;
      for (const out of combos) {
        const keep = h.filter(c => !out.includes(c)); let tot = 0;
        for (let k = 0; k < 24; k++) {
          const u = unseen.slice(); for (let i = u.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [u[i], u[j]] = [u[j], u[i]]; }
          tot += this.strength(keep.concat(u.slice(0, Math.min(n, drawFrom))));
        }
        if (tot > bv) { bv = tot; best = out; }
      }
      return best;
    },
    aiExchange(pl) {
      const h = this.hands[pl], max = pl === this.elder ? Math.min(5, this.talon.length) : this.talon.length;
      if (LEVEL.name === 'sharp') return this.sharpExchange(pl, max);
      const n = LEVEL.name === 'gentle' ? Math.max(1, max - ((Math.random() * 3) | 0)) : max;
      const noise = pick(4, 1, 0);
      return h.map(c => [c, this.keepValue(h, c) + Math.random() * noise]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
    },
    aiCard(pl) {
      const ms = this.legalCards(pl), h = this.hands[pl], opp = 1 - pl;
      if (ms.length === 1) return ms[0];
      if (LEVEL.name === 'gentle' && Math.random() < 0.35) return ms[(Math.random() * ms.length) | 0];
      const seen = new Set(this.played.concat(h, this.discards[pl]));
      const master = c => { for (let p = pqPow(c) + 1; p < 8; p++) { const x = PQ_DECK.find(y => pqSuit(y) === pqSuit(c) && pqPow(y) === p); if (!seen.has(x)) return false; } return true; };
      const low = a => a.reduce((x, y) => (pqPow(y) < pqPow(x) ? y : x)), high = a => a.reduce((x, y) => (pqPow(y) > pqPow(x) ? y : x));
      if (!this.trick.length) {
        const cash = ms.filter(master); if (cash.length) return high(cash);
        const len = su => h.filter(c => pqSuit(c) === su).length;
        const suits = [0, 1, 2, 3].filter(su => len(su)).sort((a, b) => len(b) - len(a));
        const su = suits.find(s2 => !this.void[opp][s2]) ?? suits[0];
        return low(h.filter(c => pqSuit(c) === su)); // lead low from the longest suit, to set it up
      }
      const lead = this.trick[0].c, su = pqSuit(lead);
      const win = ms.filter(c => pqSuit(c) === su && pqPow(c) > pqPow(lead));
      if (win.length) return low(win);
      if (pqSuit(ms[0]) === su) return low(ms);
      const spare = ms.filter(c => !master(c)); // throw a card that will not take a trick later
      const pool = spare.length ? spare : ms;
      const shortest = pool.reduce((x, y) => (h.filter(c => pqSuit(c) === pqSuit(y)).length < h.filter(c => pqSuit(c) === pqSuit(x)).length ? y : x));
      return low(pool.filter(c => pqSuit(c) === pqSuit(shortest)));
    },
    aiPlan(pl) {
      if (this.stage === 'exchange') { const cards = this.aiExchange(pl); return [{ pl, kind: 'exchange', cards }]; }
      return [{ pl, kind: 'play', c: this.aiCard(pl) }];
    },
  };

  /* --------------------------------------------------------------- Bézique
   * Two piquet packs, 64 cards, each with its own id 0-63: id & 31 is the card (suit * 8 + power), id >> 5 the
   * pack it came from. Power runs seven, eight, nine, jack, queen, king, ten, ace (0-7). Suits are spades,
   * hearts, diamonds, clubs. bzFace turns an id into the number the other card tables use (suit * 13 + rank,
   * rank 0 the ace), so the same faces are drawn. Player 0 is the visitor; the non-dealer leads first. */
  const BZ_POW = ['seven', 'eight', 'nine', 'jack', 'queen', 'king', 'ten', 'ace'];
  const BZ_POWS = ['sevens', 'eights', 'nines', 'jacks', 'queens', 'kings', 'tens', 'aces'];
  const BZ_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const BZ_FACE_RANK = [6, 7, 8, 10, 11, 12, 9, 0];
  const bzSuit = b => (b & 31) >> 3, bzPow = b => b & 7;
  const bzFace = b => bzSuit(b) * 13 + BZ_FACE_RANK[bzPow(b)];
  const bzName = b => `${BZ_POW[bzPow(b)]} of ${BZ_SUIT[bzSuit(b)]}`;
  const BZ_J = 3, BZ_Q = 4, BZ_K = 5, BZ_T = 6, BZ_A = 7, BZ_7 = 0;
  const bzBrisque = b => bzPow(b) >= BZ_T;
  const isBzQS = b => bzSuit(b) === 0 && bzPow(b) === BZ_Q, isBzJD = b => bzSuit(b) === 2 && bzPow(b) === BZ_J;
  const BZ_FOUR = { [BZ_A]: 100, [BZ_K]: 80, [BZ_Q]: 60, [BZ_J]: 40 };
  const BEZIQUE = {
    id: 'bezique', name: 'Bézique', dice: false, first: 1, online: false, cardName: bzName, face: bzFace,
    variants: [{ id: '1000', label: 'To 1,000' }, { id: 'deal', label: 'One deal' }], variant: '1000', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'deal' ? 'deal' : '1000'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Two 32-card packs shuffled together, 64 cards. Cards rank ace, ten, king, queen, jack, nine, eight, seven. Each of you gets eight; the next card is turned up for trumps and the rest are the stock. If the turn-up is a seven, the dealer scores 10.',
      'While the stock lasts you need not follow suit. The higher card of the suit led wins, a trump beats any other suit, and of two identical cards the first played wins. The winner may then meld once, and draws first; the loser draws next.',
      'Melds are laid face up and can still be played to tricks. Bézique (queen of spades and jack of diamonds) 40, double bézique 500. Marriage (king and queen of a suit) 20, in trumps 40. Sequence (ace, ten, king, queen, jack of trumps) 250. Four aces 100, four kings 80, four queens 60, four jacks 40. A card may be used again in another kind of meld but not the same kind, and every meld needs at least one card from your hand. The seven of trumps can be swapped for the turn-up, or shown, for 10.',
      'When the stock is gone (the loser of that trick takes the turn-up), melds return to the hand and the last eight tricks are played strictly: follow suit and win the trick if you can; if you cannot follow, trump if you can.',
      'At the end of the deal each ace and ten you took in tricks (a brisque) scores 10, and the last trick 10. The first to 1,000 at the end of a deal wins.'
    ],
    source: 'Two-handed Bézique as played in England from the 1860s, after pagat.com. One meld after each trick won; melds are chosen from a list rather than laid out by hand.',
    init() { this.total = [0, 0]; this.deals = 0; this.dealer = 0; this.over = null; this.decided = null; this.deal(); },
    deal() {
      const d = Array.from({ length: 64 }, (_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      const leader = 1 - this.dealer;
      this.hands = [[], []]; this.hands[leader] = d.slice(0, 8); this.hands[this.dealer] = d.slice(8, 16);
      this.turnUp = d[16]; this.trump = bzSuit(this.turnUp); this.stock = d.slice(17);
      this.melds = [[], []]; this.used = {}; this.won = [[], []]; this.score = [0, 0]; this.trick = []; this.lastTrick = null;
      this.closed = false; this.stage = 'play'; this.toMove = leader; this.played = []; this.notes = []; this.deals++; this.log = [];
      if (bzPow(this.turnUp) === BZ_7) { this.score[this.dealer] += 10; this.dixNote = `The turn-up is the seven of ${BZ_SUIT[this.trump]}: 10 to ${this.dealer ? 'the Scribe' : 'you'}.`; }
      else this.dixNote = '';
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), which are kept in number order, as the server sends them.
    sortHand(pl) { const t = this.trump; this.hands[pl].sort((a, b) => (a < 0 || b < 0 ? a - b : ((bzSuit(a) === t) - (bzSuit(b) === t)) || bzSuit(a) - bzSuit(b) || bzPow(a) - bzPow(b) || a - b)); },
    who(pl) { return pl === 0 ? 'You' : 'The Scribe'; },
    get limit() { return this.variant === 'deal' ? 0 : 1000; },
    prompt0() {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'meld') return 'You won the trick. Choose a meld to score, or none.';
      const t = BZ_SUIT[this.trump];
      if (this.closed) return this.trick.length ? `Follow suit and beat the card if you can; if you have none of its suit, trump (${t}) if you can.` : `The stock is gone: lead a card. Trumps are ${t}.`;
      return this.trick.length ? `Play any card: the higher of its suit wins, or a trump. Trumps are ${t}.` : `Lead a card. Trumps are ${t}.`;
    },
    // Every card a player can play from: the hand and, while the stock lasts, the melds on the table.
    holding(pl) { return this.hands[pl].concat(this.melds[pl]); },
    legalCards(pl) {
      const all = this.holding(pl);
      if (!this.closed || !this.trick.length) return all;
      const lead = this.trick[0].c, su = bzSuit(lead), follow = all.filter(b => bzSuit(b) === su);
      if (follow.length) { const beat = follow.filter(b => bzPow(b) > bzPow(lead)); return beat.length ? beat : follow; }
      const trumps = all.filter(b => bzSuit(b) === this.trump);
      return trumps.length ? trumps : all;
    },
    usedIn(b, kind) { return (this.used[b] || []).includes(kind); },
    // The melds a player could make now, each with the cards it uses: one of every kind and suit that is open.
    meldOptions(pl) {
      if (this.closed) return [];
      const hand = this.hands[pl], table = this.melds[pl], all = hand.concat(table), out = [], t = this.trump;
      // Pick one card for each need, preferring cards already on the table, so long as one comes from the hand.
      const choose = (needs, kind, extra) => {
        const opts = needs.map(f => all.filter(b => f(b) && !this.usedIn(b, kind) && (!extra || extra(b))));
        if (opts.some(o => !o.length)) return null;
        const pickT = opts.map(o => o.find(b => table.includes(b)) ?? o[0]);
        if (new Set(pickT).size < pickT.length) { // two needs met by one card: only the doubles (four of a kind, double bézique) can do that
          const seen = new Set(), res = [];
          for (const o of opts) { const b = o.find(x => !seen.has(x)); if (b === undefined) return null; seen.add(b); res.push(b); }
          return res.some(b => hand.includes(b)) ? res : null;
        }
        if (pickT.some(b => hand.includes(b))) return pickT;
        for (let i = 0; i < opts.length; i++) { const h = opts[i].find(b => hand.includes(b) && !pickT.includes(b)); if (h !== undefined) { const r = pickT.slice(); r[i] = h; return r; } }
        return null;
      };
      const is = (su, pw) => b => bzSuit(b) === su && bzPow(b) === pw;
      const seq = choose([BZ_A, BZ_T, BZ_K, BZ_Q, BZ_J].map(pw => is(t, pw)), 'sequence');
      if (seq) out.push({ kind: 'meld', type: 'sequence', cards: seq, pts: 250, label: `Sequence in ${BZ_SUIT[t]} (250)` });
      for (let su = 0; su < 4; su++) {
        const mar = choose([is(su, BZ_K), is(su, BZ_Q)], 'marriage', b => !this.usedIn(b, 'sequence'));
        if (mar) out.push({ kind: 'meld', type: 'marriage', cards: mar, pts: su === t ? 40 : 20, label: `${su === t ? 'Royal marriage' : 'Marriage'} in ${BZ_SUIT[su]} (${su === t ? 40 : 20})` });
      }
      for (const pw of [BZ_A, BZ_K, BZ_Q, BZ_J]) {
        const pool = all.filter(b => bzPow(b) === pw && !this.usedIn(b, 'four'));
        if (pool.length < 4) continue;
        const pickF = pool.filter(b => table.includes(b)).concat(pool.filter(b => hand.includes(b))).slice(0, 4);
        const four = pickF.some(b => hand.includes(b)) ? pickF : pickF.slice(0, 3).concat(pool.find(b => hand.includes(b)) ?? []);
        if (four.length === 4 && four.some(b => hand.includes(b))) out.push({ kind: 'meld', type: 'four', cards: four, pts: BZ_FOUR[pw], label: `Four ${BZ_POWS[pw]} (${BZ_FOUR[pw]})` });
      }
      const qs = all.filter(b => isBzQS(b)), jd = all.filter(b => isBzJD(b));
      if (qs.length === 2 && jd.length === 2 && ![...qs, ...jd].some(b => this.usedIn(b, 'double')) && [...qs, ...jd].some(b => hand.includes(b))) out.push({ kind: 'meld', type: 'double', cards: [...qs, ...jd], pts: 500, label: 'Double bézique (500)' });
      const bez = choose([isBzQS, isBzJD], 'bezique');
      if (bez) out.push({ kind: 'meld', type: 'bezique', cards: bez, pts: 40, label: 'Bézique (40)' });
      const dix = hand.find(b => bzSuit(b) === t && bzPow(b) === BZ_7 && !this.usedIn(b, 'dix'));
      if (dix !== undefined) {
        const swap = this.stock.length && this.turnUp !== null && bzPow(this.turnUp) !== BZ_7;
        out.push({ kind: 'meld', type: 'dix', cards: [dix], pts: 10, swap: !!swap, label: swap ? `Swap the seven of trumps for the ${bzName(this.turnUp)} (10)` : 'Show the seven of trumps (10)' });
      }
      return out.sort((a, b) => b.pts - a.pts);
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }];
      if (this.stage === 'meld') { const opts = this.meldOptions(pl); return opts.map(m => Object.assign({ pl }, m)).concat([Object.assign({ pl, kind: 'meld', type: 'none', cards: [], pts: 0, label: 'No meld' }, opts.length ? {} : { auto: true })]); }
      return this.legalCards(pl).map(c => ({ pl, kind: 'play', c }));
    },
    // Drawing after a trick: the winner first. The last card of the stock goes to the winner and the turn-up to the loser.
    draw(w, events) {
      if (this.closed || !this.stock.length) return '';
      const a = this.stock.shift(); let b;
      if (this.stock.length) b = this.stock.shift(); else { b = this.turnUp; this.turnUp = null; }
      this.hands[w].push(a); this.hands[1 - w].push(b);
      events.push({ type: 'draw', cards: [[w, a], [1 - w, b]] });
      if (!this.stock.length && this.turnUp === null) { // the close: melds go back to the hand, and play turns strict
        this.closed = true;
        for (const pl of [0, 1]) { this.hands[pl].push(...this.melds[pl]); this.melds[pl] = []; }
        events.push({ type: 'close' });
        this.sortHand(0); this.sortHand(1);
        return ' The stock is gone: melds go back to the hand, and now you must follow suit and win if you can.';
      }
      this.sortHand(0); this.sortHand(1);
      return '';
    },
    apply(m) {
      const pl = m.pl, Y = pl === 0;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = 1 - this.dealer; this.deal(); this.sortHand(0); this.sortHand(1);
        return { note: (this.toMove === 0 ? 'The Scribe deals. You lead.' : 'You deal. The Scribe leads.') + (this.dixNote ? ' ' + this.dixNote : ''), events: [{ type: 'deal' }] };
      }
      if (m.kind === 'meld') {
        const events = []; let note = '';
        if (m.type !== 'none') {
          for (const b of m.cards) {
            (this.used[b] = this.used[b] || []).push(m.type);
            if (m.type !== 'dix' && this.hands[pl].includes(b)) { this.hands[pl].splice(this.hands[pl].indexOf(b), 1); this.melds[pl].push(b); }
          }
          if (m.type === 'dix' && m.swap) { const h = this.hands[pl], i = h.indexOf(m.cards[0]); h[i] = this.turnUp; this.turnUp = m.cards[0]; events.push({ type: 'swap', pl, got: h[i], gave: m.cards[0] }); }
          this.score[pl] += m.pts;
          events.push({ type: 'meld', pl, cards: m.cards.slice(), meld: m.type });
          const what = { sequence: `a sequence in ${BZ_SUIT[this.trump]}`, double: 'double bézique', bezique: 'bézique', four: m.label.replace(/ \(\d+\)$/, '').toLowerCase(), marriage: 'a ' + m.label.replace(/ \(\d+\)$/, '').toLowerCase() }[m.type];
          note = m.type === 'dix' ? `${this.who(pl)} ${m.swap ? (Y ? 'swap' : 'swaps') + ' the seven of trumps for the turn-up' : (Y ? 'show' : 'shows') + ' the seven of trumps'}: 10.` : `${this.who(pl)} ${Y ? 'meld' : 'melds'} ${what}: ${m.pts}.`;
          this.log.push([pl, m.label]);
        }
        this.sortHand(pl);
        note += this.draw(pl, events);
        this.stage = 'play'; this.toMove = pl;
        return { note: note.trim(), events };
      }
      // A card played to a trick, from the hand or from the melds on the table.
      const fromMeld = this.melds[pl].includes(m.c), src = fromMeld ? this.melds[pl] : this.hands[pl];
      src.splice(src.indexOf(m.c), 1); this.played.push(m.c);
      const events = [{ type: 'play', pl, c: m.c, fromMeld }];
      if (!this.trick.length) { this.trick.push({ pl, c: m.c }); this.toMove = 1 - pl; return { note: '', events }; }
      const lead = this.trick[0]; this.trick.push({ pl, c: m.c });
      const beats = (bzSuit(m.c) === bzSuit(lead.c) && bzPow(m.c) > bzPow(lead.c)) || (bzSuit(m.c) === this.trump && bzSuit(lead.c) !== this.trump);
      const w = beats ? pl : lead.pl;
      const cards = this.trick.map(t => t.c);
      this.won[w].push(...cards); this.lastTrick = { cards, winner: w }; this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const br = cards.filter(bzBrisque).length;
      let note = `${this.who(w)} ${w ? 'takes' : 'take'} the trick${br ? ` (${br === 1 ? 'a brisque' : 'two brisques'})` : ''}.`;
      if (!this.holding(0).length && !this.holding(1).length) { note += ' ' + this.endDeal(w); return { note, events }; }
      // Online the winner always comes to the meld (played for them when they have none): a page cannot tell from a hand it sees as backs.
      if (!this.closed && (this.online || this.meldOptions(w).length)) { this.stage = 'meld'; return { note, events }; }
      note += this.draw(w, events);
      return { note, events };
    },
    endDeal(last) {
      const notes = [];
      this.score[last] += 10; notes.push(`10 to ${last ? 'the Scribe' : 'you'} for the last trick.`);
      const b = this.won.map(cs => cs.filter(bzBrisque).length);
      this.score[0] += b[0] * 10; this.score[1] += b[1] * 10;
      notes.push(`Brisques: you ${b[0]}, the Scribe ${b[1]}.`);
      this.total[0] += this.score[0]; this.total[1] += this.score[1];
      notes.push(`This deal: you ${this.score[0]}, the Scribe ${this.score[1]}.` + (this.variant === 'deal' ? '' : ` Game: you ${this.total[0]}, the Scribe ${this.total[1]}.`));
      const [x, y] = this.total, done = this.variant === 'deal' || Math.max(x, y) >= this.limit;
      if (done && x !== y) {
        const w = x > y ? 0 : 1;
        this.decided = { winner: w, title: w ? 'The Scribe wins at Bézique' : 'You win at Bézique', text: `${Math.max(x, y)} points to ${Math.min(x, y)}${this.deals > 1 ? ` after ${this.deals} deals` : ''}.` };
      } else if (done) {
        if (this.variant === 'deal') this.decided = { winner: -1, title: 'A drawn game', text: `${x} points each.` };
        else notes.push('Level past 1,000: another deal.');
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    /* The Scribe keeps what scores: aces and tens are brisques, trumps win tricks, and kings, queens, the
     * queen of spades and the jack of diamonds make melds. It plays from what it can see: its own hand,
     * both players' melds and the cards already played. */
    keep(pl, b) {
      const all = this.holding(pl), pw = bzPow(b), su = bzSuit(b), tr = su === this.trump;
      let v = pw * 0.6 + (bzBrisque(b) ? 6 : 0) + (tr ? 4 : 0);
      if (!this.closed) {
        if (pw === BZ_K || pw === BZ_Q) { const mate = all.some(x => bzSuit(x) === su && bzPow(x) === (pw === BZ_K ? BZ_Q : BZ_K) && !this.usedIn(x, 'marriage')); v += !this.usedIn(b, 'marriage') ? (mate ? 7 : 3) * (tr ? 1.6 : 1) : 0; }
        if (isBzQS(b) || isBzJD(b)) v += this.usedIn(b, 'bezique') && this.usedIn(b, 'double') ? 0 : 6;
        if (pw >= BZ_J && pw !== BZ_T) { const n = all.filter(x => bzPow(x) === pw).length; if (n >= 2 && !this.usedIn(b, 'four')) v += n * 1.5; }
        if (tr && pw >= BZ_J && !this.usedIn(b, 'sequence')) v += 2;
        if (tr && pw === BZ_7 && !this.usedIn(b, 'dix')) v += 5;
      }
      return v;
    },
    aiPlan(pl) {
      if (this.stage === 'next') return [{ pl, kind: 'next' }];
      if (this.stage === 'meld') {
        const opts = this.meldOptions(pl);
        if (!opts.length || (LEVEL.name === 'gentle' && Math.random() < 0.25)) return [{ pl, kind: 'meld', type: 'none', cards: [], pts: 0, label: 'No meld' }];
        return [Object.assign({ pl }, opts[0])];
      }
      const ms = this.legalCards(pl);
      if (ms.length === 1) return [{ pl, kind: 'play', c: ms[0] }];
      if (LEVEL.name === 'gentle' && Math.random() < 0.4) return [{ pl, kind: 'play', c: ms[(Math.random() * ms.length) | 0] }];
      const noise = pick(3, 1.5, 0.3), kv = b => this.keep(pl, b) + Math.random() * noise;
      const low = cs => cs.reduce((x, y) => (kv(y) < kv(x) ? y : x));
      const lead = this.trick.length ? this.trick[0].c : null;
      const wins = b => lead !== null && ((bzSuit(b) === bzSuit(lead) && bzPow(b) > bzPow(lead)) || (bzSuit(b) === this.trump && bzSuit(lead) !== this.trump));
      if (this.closed) {
        if (lead === null) { // lead a card nothing left unseen can beat, else a low one
          const gone = new Set(this.played.concat(this.holding(pl)));
          const master = b => { for (let p = bzPow(b) + 1; p < 8; p++) for (const cp of [0, 32]) { const x = cp + bzSuit(b) * 8 + p; if (!gone.has(x)) return false; } return true; };
          const cash = ms.filter(master); if (cash.length) return [{ pl, kind: 'play', c: cash[0] }];
          return [{ pl, kind: 'play', c: ms.reduce((x, y) => (bzPow(y) < bzPow(x) ? y : x)) }];
        }
        return [{ pl, kind: 'play', c: ms.reduce((x, y) => (bzPow(y) < bzPow(x) ? y : x)) }]; // the rules already demand a winner if there is one
      }
      if (lead === null) return [{ pl, kind: 'play', c: low(ms) }];
      // Following: take a brisque, or win the trick to meld, when it can be done cheaply; otherwise throw the least useful card.
      const winners = ms.filter(wins);
      const meldNow = this.meldOptions(pl).reduce((t, o) => Math.max(t, o.pts), 0);
      const prize = (bzBrisque(lead) ? 10 : 0) + Math.min(meldNow, LEVEL.name === 'sharp' ? 250 : 60) * 0.5;
      if (winners.length && prize) { const w = low(winners); if (this.keep(pl, w) < prize + 4) return [{ pl, kind: 'play', c: w }]; }
      const losers = ms.filter(b => !wins(b) && !bzBrisque(b));
      return [{ pl, kind: 'play', c: low(losers.length ? losers : ms) }];
    },
  };

  /* ---------------------------------------------------------------- Scopa
   * A 40-card Italian pack, numbered as the other card tables number theirs (suit * 13 + rank, rank 0 the ace):
   * ace to seven are ranks 0-6, the fante (knave) 10, the cavallo (knight) 11 and the re (king) 12. The suits,
   * in pack order, are swords, cups, coins and batons, which line up with spades, hearts, diamonds and clubs.
   * Player 0 is the visitor. The player who does not deal plays first; the deal alternates. */
  const SC_RANKS = [0, 1, 2, 3, 4, 5, 6, 10, 11, 12];
  const SC_DECK = []; for (let su = 0; su < 4; su++) for (const rk of SC_RANKS) SC_DECK.push(su * 13 + rk);
  const scSuit = c => (c / 13) | 0, scRank = c => c % 13;
  const scVal = c => (scRank(c) <= 6 ? scRank(c) + 1 : scRank(c) - 2); // fante 8, cavallo 9, re 10
  const SC_PRIME = [16, 12, 13, 14, 15, 18, 21]; // ace to seven; every court card counts 10
  const scPrime = c => (scRank(c) <= 6 ? SC_PRIME[scRank(c)] : 10);
  const SC_SUIT = ['swords', 'cups', 'coins', 'batons'];
  const SC_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', '', '', '', 'knave', 'knight', 'king'];
  const SC_COIN = 2, SC_SETTEBELLO = SC_COIN * 13 + 6;
  const scName = c => `${SC_RANK[scRank(c)]} of ${SC_SUIT[scSuit(c)]}`;
  const scList = cs => (cs.length === 1 ? 'the ' + scName(cs[0]) : cs.slice(0, -1).map(c => 'the ' + scName(c)).join(', ') + ' and the ' + scName(cs[cs.length - 1]));
  function scSubsets(table, v) { // every set of two or more table cards adding up to v
    const out = [], n = table.length;
    for (let mask = 1; mask < 1 << n; mask++) {
      if ((mask & (mask - 1)) === 0) continue; // a single card is a match, not a sum
      let s = 0; const pick = [];
      for (let i = 0; i < n; i++) if (mask & (1 << i)) { s += scVal(table[i]); pick.push(table[i]); if (s > v) break; }
      if (s === v) out.push(pick);
    }
    return out;
  }
  function scCaptures(table, c) { // what the card must take: a single card of its value if there is one, otherwise any set that adds up to it
    const v = scVal(c), single = table.filter(x => scVal(x) === v);
    return single.length ? single.map(x => [x]) : scSubsets(table, v);
  }
  function scPrimiera(pile) { // the best card of each suit, added up; nothing unless all four suits are there
    let t = 0;
    for (let su = 0; su < 4; su++) { const best = Math.max(0, ...pile.filter(c => scSuit(c) === su).map(scPrime)); if (!best) return 0; t += best; }
    return t;
  }
  const SCOPA = {
    ...PLAYERS, maxPlayers: 4,
    id: 'scopa', name: 'Scopa', dice: false, first: 1, cardName: scName,
    variants: [{ id: '11', label: 'To 11' }, { id: '21', label: 'To 21' }], variant: '11', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '21' ? '21' : '11'; },
    get target() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'A 40-card Italian pack: ace to seven in four suits (coins, cups, swords and batons), with the fante (knave) worth 8, the cavallo (knight) 9 and the re (king) 10. Each of you gets three cards and four go face up on the table.',
      'Play one card. If a table card has the same value, you must take it. If none does but two or more add up to your card\'s value, you take them instead (a single card always comes first). If you take nothing, your card stays on the table. You may always choose which card to play.',
      'Clearing the table is a scopa, a point at once. The last play of the hand never counts as a scopa. When both hands are empty, three more cards each are dealt until the pack runs out; then whatever is left on the table goes to whoever took last.',
      'After each hand: a point for most cards, a point for most coins, a point for the settebello (the seven of coins), and a point for the primiera, the better set of one card from each suit (sevens 21, sixes 18, aces 16, fives 15, fours 14, threes 13, twos 12, court cards 10). Ties score nothing. The first to 11 wins; if both get there in the same hand, the higher score wins.',
      'Three can play, each for themselves, and four as scopone: partners sit across the table (you and North against West and East), nine cards each and four on the table, one deal to a hand, and the partners\' takings count together. Choose how many in Options.'
    ],
    source: 'Scopa for two or three players after the rules at pagat.com, and for four as scopone (scopone classico: nine cards each and four on the table). A deal with three or four kings on the table is dealt again, as there.',
    /* Two to four players, in turn to the left; at four, scopone: seats 0 and 2 against 1 and 3. Takings and points
     * are kept by side (one side per player below four). */
    init() {
      const n = this.n = this.playerCount();
      this.colours = n === 2 ? ['South', 'North'] : n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n;
      this.total = Array(this.sides).fill(0); this.hands0 = 0; this.dealer = 0; this.over = null; this.decided = null; this.deal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    // A side by name: "you", "the Scribe", "West", or at scopone "you and North" (capitalised at the start of a note).
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    shuffle() { const d = SC_DECK.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; },
    deal() {
      const n = this.n || 2, each = n === 4 ? 9 : 3;
      let d;
      do { d = this.shuffle(); } while (d.slice(n * each, n * each + 4).filter(c => scRank(c) === 12).length >= 3); // a table no sweep could ever clear is dealt again
      this.hands = Array.from({ length: n }, (_, s) => d.slice(s * each, s * each + each)); this.table = d.slice(n * each, n * each + 4); this.stock = d.slice(n * each + 4);
      this.piles = this.hands.map(() => []); this.scope = Array(this.sides || 2).fill(0); this.sweeps = []; this.lastTaker = -1; this.hands0++;
      this.toMove = (this.dealer + 1) % n; this.stage = 'play'; this.notes = []; this.score = Array(this.sides || 2).fill(0);
    },
    who(pl) { return this.names ? this.names[pl] : pl === 0 ? 'You' : 'The Scribe'; },
    prompt0() {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      return this.table.length ? 'Play a card: it takes a table card of the same value, or cards that add up to it.' : 'The table is empty: play a card to start it again.';
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }];
      const out = [];
      for (const c of this.hands[pl]) {
        const caps = scCaptures(this.table, c);
        // A card that can take in more than one way is offered as a choice for each way, by name.
        if (caps.length > 1) for (const take of caps) out.push({ pl, kind: 'play', c, take, label: `Take ${scList(take)} with the ${scName(c)}` });
        else if (caps.length) out.push({ pl, kind: 'play', c, take: caps[0] });
        else out.push({ pl, kind: 'play', c, take: [] });
      }
      return out;
    },
    apply(m) {
      const pl = m.pl, n = this.n || 2;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % n; this.deal();
        const note = n === 2 && !this.names ? (this.toMove === 0 ? 'The Scribe deals. You play first.' : 'You deal. The Scribe plays first.')
          : `${this.who(this.dealer)} ${this.v(this.dealer, 'deal')}. ${this.who(this.toMove)} ${this.v(this.toMove, 'play')} first.`;
        return { note, events: [{ type: 'deal' }] };
      }
      const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1);
      const events = []; let note;
      if (m.take.length) {
        for (const x of m.take) this.table.splice(this.table.indexOf(x), 1);
        this.piles[pl].push(m.c, ...m.take); this.lastTaker = pl;
        const last = !this.stock.length && this.hands.every(x => !x.length);
        const sweep = !this.table.length && !last;
        if (sweep) { this.scope[this.sideOf(pl)]++; this.sweeps.push(m.c); }
        events.push({ type: 'take', pl, c: m.c, take: m.take.slice(), sweep });
        note = `${this.who(pl)} ${this.v(pl, 'take')} ${scList(m.take)} with the ${scName(m.c)}.${sweep ? ' Scopa!' : ''}`;
      } else {
        this.table.push(m.c); events.push({ type: 'lay', pl, c: m.c });
        note = `${this.who(pl)} ${this.v(pl, 'lay')} the ${scName(m.c)} on the table.`;
      }
      this.toMove = (pl + 1) % n;
      if (this.hands.every(x => !x.length)) {
        if (this.stock.length) {
          const first = (this.dealer + 1) % n; // dealt from the dealer's left, who plays first again
          for (let k = 0; k < n; k++) this.hands[(first + k) % n] = this.stock.splice(0, 3);
          this.toMove = first;
          events.push({ type: 'deal3' });
        } else note += ' ' + this.endHand(events);
      }
      return { note, events };
    },
    endHand(events) {
      const notes = [], S = this.sides, sides = Array.from({ length: S }, (_, t) => t);
      if (this.table.length && this.lastTaker >= 0) {
        const lt = this.lastTaker, two = (this.n || 2) === 2 && !this.names;
        notes.push(`The last ${this.table.length === 1 ? 'card goes' : this.table.length + ' cards go'} to ${two ? (lt ? 'the Scribe' : 'you') : this.whom(lt)}, who took last.`);
        events.push({ type: 'sweepUp', pl: lt, cards: this.table.slice() });
        this.piles[lt].push(...this.table); this.table = [];
      }
      const pile = sides.map(t => this.piles.filter((_, s) => this.sideOf(s) === t).flat());
      const pts = this.scope.slice();
      const best = (vals, what) => { // a point to the one side with the most; a tie at the top scores nothing
        const top = Math.max(...vals), at = sides.filter(t => vals[t] === top);
        if (at.length > 1) { notes.push(`${what}: tied, no point.`); return; }
        pts[at[0]]++; notes.push(`${what}: ${this.sideName(at[0])}, ${top}${S === 2 ? ` to ${Math.min(...vals)}` : ''}.`);
      };
      if (this.scope.some(x => x)) notes.push(`Scope: ${sides.map(t => `${this.sideName(t)} ${this.scope[t]}`).join(', ')}.`);
      best(pile.map(p => p.length), 'Most cards');
      best(pile.map(p => p.filter(c => scSuit(c) === SC_COIN).length), 'Most coins');
      const sb = pile.findIndex(p => p.includes(SC_SETTEBELLO)); pts[sb]++; notes.push(`The settebello: ${this.sideName(sb)}.`);
      best(pile.map(scPrimiera), 'Primiera');
      this.score = pts; sides.forEach(t => { this.total[t] += pts[t]; });
      notes.push(`This hand: ${sides.map(t => `${this.sideName(t)} ${pts[t]}`).join(', ')}. Game: ${sides.map(t => `${this.sideName(t)} ${this.total[t]}`).join(', ')}.`);
      const top = Math.max(...this.total), lead = sides.filter(t => this.total[t] === top);
      if (top >= this.target && lead.length === 1) {
        const w = lead[0], two = S === 2 && (this.n || 2) === 2 && !this.names;
        const title = two ? (w ? 'The Scribe wins at Scopa' : 'You win at Scopa') : `${this.sideName(w, true)} ${this.n === 4 || this.v(w, 'win') === 'win' ? 'win' : 'wins'} at Scopa`;
        // At scopone the winning seats are both partners; the hall reads one winner, the first of the side.
        this.decided = { winner: w, seats: this.n === 4 ? [w, w + 2] : undefined, title, text: `${top} points to ${Math.max(...this.total.filter((_, t) => t !== w))} after ${this.hands0} hand${this.hands0 > 1 ? 's' : ''}.` };
      } else if (top >= this.target) notes.push('Level at the target: another hand.');
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    // The Scribe weighs what a play takes against what it leaves the other player: a table it could sweep, or a seven.
    worth(cs) { return cs.length + cs.filter(c => scSuit(c) === SC_COIN).length * 1.2 + (cs.includes(SC_SETTEBELLO) ? 12 : 0) + cs.filter(c => scRank(c) === 6).length * 3 + cs.filter(c => scRank(c) === 5).length * 1.5 + cs.filter(c => scRank(c) === 0).length; },
    aiPlan(pl) {
      if (this.stage === 'next') return [{ pl, kind: 'next' }];
      const moves = this.legal(pl);
      if (moves.length === 1) return moves;
      if (LEVEL.name === 'gentle' && Math.random() < 0.4) { const takes = moves.filter(m => m.take.length); const pool = takes.length && Math.random() < 0.7 ? takes : moves; return [pool[(Math.random() * pool.length) | 0]]; }
      const opp = (pl + 1) % (this.n || 2), oppN = this.hands[opp].length; // the next to play (at scopone, an opponent)
      // Cards the Scribe cannot see. Fair forgets what has been taken; Sharp counts every card gone.
      const seen = new Set(this.hands[pl].concat(this.table, LEVEL.name === 'sharp' ? this.piles.flat() : []));
      const unseen = SC_DECK.filter(c => !seen.has(c)), U = Math.max(1, unseen.length);
      const chance = v => { const k = unseen.filter(c => scVal(c) === v).length; return 1 - Math.pow(1 - k / U, Math.max(1, oppN)); };
      const last = !this.stock.length && this.hands.reduce((t, x) => t + x.length, 0) <= (this.n || 2);
      const noise = pick(3, 1.2, 0.2);
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        let v = 0;
        const left = m.take.length ? this.table.filter(x => !m.take.includes(x)) : this.table.concat(m.c);
        if (m.take.length) { v += this.worth([m.c, ...m.take]); if (!left.length && !last) v += 10; }
        else v -= this.worth([m.c]) * 0.8;
        if (left.length && oppN > 0) {
          const sum = left.reduce((t, c) => t + scVal(c), 0);
          if (sum <= 10) v -= chance(sum) * 10; // the other player could sweep it
          const seven = left.filter(c => scRank(c) === 6);
          for (const s of seven) v -= chance(7) * (s === SC_SETTEBELLO ? 12 : 3);
        }
        v += Math.random() * noise;
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

  /* ----------------------------------------------------------------- Whist
   * Four seats round the table, clockwise: 0 you (South), 1 West, 2 North, your
   * partner, 3 East. Cards use the cribbage numbering, suit * 13 + rank with
   * rank 0 the ace; wsPow ranks them for play, ace high. Seats 0 and 2 are
   * side 0, seats 1 and 3 side 1. */
  const WS_SEAT = ['You', 'West', 'North', 'East'];
  const WS_SIDE = ['You and North', 'West and East'];
  const WS_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const WS_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const wsSuit = c => (c / 13) | 0, wsPow = c => (c % 13 + 12) % 13;
  const wsName = c => `${WS_RANK[c % 13]} of ${WS_SUIT[wsSuit(c)]}`;
  const wsCard = (suit, pow) => suit * 13 + (pow + 1) % 13;
  const WHIST = {
    id: 'whist', name: 'Whist', dice: false, target: 5, seats: 4, partnership: true,
    get first() { return this.people ? this.toMove : 0; },
    SEATS: WS_SEAT, SIDES: WS_SIDE, SUITS: WS_SUIT, suit: wsSuit, pow: wsPow, cardName: wsName,
    rules: [
      'You sit South. North, opposite you, is your partner, played by the Scribe; West and East, also the Scribe, play against you both. Play goes clockwise.',
      'Each of you holds thirteen cards. The dealer\'s last card is turned face up, and its suit is trumps for the deal. The player on the dealer\'s left leads to the first trick.',
      'Follow suit if you can; if you cannot, play any card, a trump or not. The highest trump wins the trick, or with no trump in it, the highest card of the suit led, aces high. The winner leads to the next trick.',
      'After thirteen tricks, the side that took more scores a point for every trick over six. Then honours: a side that held the ace, king, queen and jack of trumps between them scores 4, and a side that held three of the four scores 2. A side that began the deal on 4 cannot score honours.',
      'Tricks score before honours. The first side to 5 points wins the game.'
    ],
    source: 'Short whist, the 5-point game that replaced long whist in Britain, as described by John McLeod at pagat.com. We play a single game rather than a rubber of three.',
    init(deck) { this.score = [0, 0]; this.over = null; this.dealer = 3; this.hand = 0; this.seat = 0; this.notes = []; this.deal(deck); },
    deal(deck) {
      if (!deck) { deck = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; } }
      // Dealt one at a time from the dealer's left, so the 52nd card, the dealer's last, is turned for trumps.
      this.hands = [[], [], [], []];
      deck.forEach((c, k) => this.hands[(this.dealer + 1 + k) % 4].push(c));
      this.sortAll();
      this.turnUp = deck[51]; this.trump = wsSuit(this.turnUp); this.upShown = true;
      this.trick = []; this.tricks = [0, 0]; this.played = []; this.lastTrick = null;
      this.void = [0, 1, 2, 3].map(() => [false, false, false, false]);
      this.need = 'play'; this.toMove = (this.dealer + 1) % 4; this.seat = this.toMove;
      this.start = this.score.slice(); this.hand++;
      this.honours = [0, 0];
      this.hands.forEach((h, s) => h.forEach(c => { if (wsSuit(c) === this.trump && wsPow(c) >= 9) this.honours[s & 1]++; }));
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : wsSuit(a) - wsSuit(b) || wsPow(a) - wsPow(b)))); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : WS_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    sideName(t) { return this.people ? ['North and South', 'East and West'][t] : WS_SIDE[t]; },
    ledSuit() { return this.trick.length ? wsSuit(this.trick[0].card) : -1; },
    legalCards(hand) {
      const led = this.ledSuit(); if (led < 0) return hand.slice();
      const follow = hand.filter(c => wsSuit(c) === led);
      return follow.length ? follow : hand.slice();
    },
    beats(a, b) { const sa = wsSuit(a), sb = wsSuit(b); return sa === sb ? wsPow(a) > wsPow(b) : sa === this.trump; },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      return this.legalCards(this.hands[s]).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      if (m.kind === 'next') {
        this.dealer = (this.dealer + 1) % 4; this.deal();
        const d = this.dealer;
        return { note: `${this.who(d)} ${this.v(d, 'deal', 'deals')}, and the ${wsName(this.turnUp)} is turned: ${WS_SUIT[this.trump]} are trumps.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, hand = this.hands[s], led = this.ledSuit(), events = [{ type: 'play', seat: s, card: m.card }];
      hand.splice(hand.indexOf(m.card), 1);
      if (led >= 0 && wsSuit(m.card) !== led) this.void[s][led] = true;
      if (s === this.dealer) this.upShown = false; // the turned card joins the dealer's hand once the dealer plays
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      if (this.trick.length < 4) { this.toMove = (s + 1) % 4; return { note: '', events }; }
      const w = this.best().seat;
      this.tricks[w & 1]++; this.lastTrick = { cards: this.trick.map(t => t.card), winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`];
      if (this.hands.every(h => !h.length)) this.endHand(notes);
      return { note: notes.join(' '), events };
    },
    endHand(notes) {
      const side = this.tricks[0] > 6 ? 0 : 1, odd = this.tricks[side] - 6;
      notes.push(`${this.sideName(side)} took ${this.tricks[side]} tricks: ${odd} point${odd > 1 ? 's' : ''}.`);
      this.score[side] += odd;
      if (this.score[side] >= this.target) this.win(side);
      else for (const t of [0, 1]) {
        const h = this.honours[t], pts = h === 4 ? 4 : h === 3 ? 2 : 0;
        if (!pts) continue;
        if (this.start[t] >= 4) { notes.push(`${this.sideName(t)} held ${h === 4 ? 'all four' : 'three'} honours, but a side at four cannot score them.`); continue; }
        this.score[t] += pts; notes.push(`${this.sideName(t)} held ${h === 4 ? 'all four' : 'three'} honours: ${pts} points.`);
        if (this.score[t] >= this.target) { this.win(t); break; }
      }
      this.notes = notes.slice();
      if (!this.over) { this.need = 'next'; this.toMove = 0; }
    },
    win(t) {
      const deals = `${this.hand} deal${this.hand > 1 ? 's' : ''}`;
      this.over = { winner: t, seats: t ? [1, 3] : [0, 2], title: this.people ? `${this.sideName(t)} win` : t ? 'West and East win' : 'You and North win', text: `The game ends ${this.score[0]} to ${this.score[1]}, after ${deals}.` };
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.seat === 2 ? 'North, your partner' : WS_SEAT[this.seat]; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    snapshot() { return JSON.stringify([this.hands, this.trick, this.toMove, this.tricks, this.played, this.void, this.need, this.score, this.over, this.upShown, this.lastTrick, this.seat, this.notes]); },
    restore(x) { [this.hands, this.trick, this.toMove, this.tricks, this.played, this.void, this.need, this.score, this.over, this.upShown, this.lastTrick, this.seat, this.notes] = JSON.parse(x); },
    // A sound card for seat s: cash winners, draw trumps when long in them, let partner ruff,
    // second hand low, third hand high, and win as cheaply as possible when an opponent leads the trick.
    heuristic(s) {
      const hand = this.hands[s], ms = this.legalCards(hand), T = this.trump, partner = (s + 2) % 4;
      if (ms.length === 1) return ms[0];
      const gone = new Set(this.played.concat(hand));
      const master = c => { for (let p = wsPow(c) + 1; p < 13; p++) if (!gone.has(wsCard(wsSuit(c), p))) return false; return true; };
      const low = a => a.reduce((x, y) => (wsPow(y) < wsPow(x) ? y : x));
      const high = a => a.reduce((x, y) => (wsPow(y) > wsPow(x) ? y : x));
      const of = k => hand.filter(c => wsSuit(c) === k);
      let trumpsAbroad = 0; for (let p = 0; p < 13; p++) if (!gone.has(wsCard(T, p))) trumpsAbroad++;
      const oppVoid = k => this.void[(s + 1) % 4][k] || this.void[(s + 3) % 4][k];
      if (!this.trick.length) {
        const cash = ms.filter(c => wsSuit(c) !== T && master(c) && !(oppVoid(wsSuit(c)) && trumpsAbroad));
        if (cash.length) return cash[0];
        const tr = of(T);
        if (tr.length >= 5 && trumpsAbroad) return master(high(tr)) ? high(tr) : low(tr);
        for (let k = 0; k < 4; k++) if (k !== T && of(k).length && this.void[partner][k] && !this.void[partner][T] && trumpsAbroad && !oppVoid(k)) return low(of(k));
        let best = -1; for (let k = 0; k < 4; k++) if (k !== T && of(k).length && (best < 0 || of(k).length > of(best).length)) best = k;
        if (best < 0) return master(high(tr)) ? high(tr) : low(tr);
        return low(of(best));
      }
      const led = this.ledSuit(), win = this.best(), following = wsSuit(ms[0]) === led && hand.some(c => wsSuit(c) === led);
      const winners = ms.filter(c => this.beats(c, win.card)), pos = this.trick.length; // pos: 1 second hand, 2 third, 3 fourth
      const discard = () => {
        const plain = ms.filter(c => wsSuit(c) !== T), pool = plain.length ? plain : ms, spare = pool.filter(c => !master(c));
        return low(spare.length ? spare : pool);
      };
      const duck = () => (following ? low(ms) : discard());
      if (win.seat === partner) {
        if (pos === 3 || master(win.card) || wsSuit(win.card) === T) return duck();
        const top = winners.filter(master); // third hand: overtake partner only with a sure winner
        return following && top.length ? low(top) : duck();
      }
      if (!winners.length) return duck();
      if (pos === 1) {
        if (!following) return low(winners); // ruff in second seat
        const top = winners.filter(master);
        return top.length ? low(top) : duck();
      }
      if (pos === 2 && following) { const top = winners.filter(master); return top.length ? low(top) : high(winners); }
      return low(winners);
    },
    aiPlan() {
      const s = this.toMove, ms = this.legalCards(this.hands[s]);
      const card = Math.random() < pick(0.45, 0.15, 0) ? ms[(Math.random() * ms.length) | 0] : this.heuristic(s); // the gentler Scribes play some cards carelessly
      return [{ pl: 1, seat: s, kind: 'play', card }];
    },
  };

  /* ---------------------------------------------------------------- Euchre
   * Four seats as at Whist: 0 you (South), 1 West, 2 North, your partner, 3 East; seats 0 and 2 against 1
   * and 3. The pack is the nines up of every suit, in the cribbage numbering (suit * 13 + rank, rank 0 the ace:
   * nine 8, ten 9, jack 10, queen 11, king 12), and with the Joker, card 52, the Best Bower, as the top trump.
   * The jack of trumps is the right bower; the other jack of the same colour, the left bower, becomes a trump. */
  const EU_SEAT = ['You', 'West', 'North', 'East'];
  const EU_SIDE = ['You and North', 'West and East'];
  const EU_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const EU_RANK = ['ace', '', '', '', '', '', '', '', 'nine', 'ten', 'jack', 'queen', 'king'];
  const EU_JOKER = 52, EU_J = 10;
  const EU_PACK = []; for (let su = 0; su < 4; su++) for (const r of [8, 9, 10, 11, 12, 0]) EU_PACK.push(su * 13 + r);
  const euMate = su => [3, 2, 1, 0][su]; // the other suit of the same colour
  const euRaw = c => (c === EU_JOKER ? -1 : (c / 13) | 0), euRank = c => c % 13;
  const euName = c => (c === EU_JOKER ? 'Joker' : `${EU_RANK[euRank(c)]} of ${EU_SUIT[euRaw(c)]}`);
  const EU_ORDER = { 0: 6, 12: 5, 11: 4, 10: 3, 9: 2, 8: 1 }; // ace, king, queen, jack, ten, nine
  const EUCHRE = {
    id: 'euchre', name: 'Euchre', dice: false, target: 10, cardName: euName, seats: 4, partnership: true,
    get first() { return this.people ? this.toMove : 0; },
    SEATS: EU_SEAT, SIDES: EU_SIDE, SUITS: EU_SUIT,
    variants: [{ id: 'joker', label: 'With the Joker' }, { id: 'plain', label: '24 cards' }], variant: 'joker', variantLabel: 'Pack',
    setVariant(id) { this.variant = id === 'plain' ? 'plain' : 'joker'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'You sit South; North, your partner, and West and East against you, are played by the Scribe. Each of you holds five cards from a pack of nines to aces, with the Joker as an extra card (or without it, at 24 cards). One card is turned up.',
      'Making trumps: in turn from the dealer\'s left, each player may order the turned card\'s suit as trumps or pass; if they order it, the dealer takes the card and discards one. If all four pass, each in turn may name another suit, or pass again; if everyone passes twice, the deal is thrown in. If the Joker is turned up, the dealer names trumps.',
      'Trumps rank: the Joker (the Best Bower), the jack of trumps (the right bower), the other jack of the same colour (the left bower, which counts as a trump), then ace, king, queen, ten and nine. Other suits rank ace, king, queen, jack, ten, nine.',
      'The side that made trumps must take three of the five tricks. The maker may play alone, without a partner. Follow suit if you can, otherwise play anything; the highest trump wins, or the highest card of the suit led.',
      'Makers take three or four tricks: 1 point; all five, a march: 2, or 4 played alone. Makers who take fewer than three are euchred: the other side scores 2. The first side to 10 wins.'
    ],
    source: 'Four-handed Euchre, after the rules at pagat.com, with American scoring to 10. Going alone is declared once trumps are made; the Joker, when turned up, makes the dealer\'s side the makers.',
    init() { this.score = [0, 0]; this.over = null; this.decided = null; this.dealer = 3; this.hand = 0; this.notes = []; this.deal(); },
    deal() {
      const d = EU_PACK.slice(); if (this.variant === 'joker') d.push(EU_JOKER);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = [[], [], [], []];
      for (let k = 0; k < 20; k++) this.hands[(this.dealer + 1 + k) % 4].push(d[k]);
      this.up = d[20]; this.kitty = d.slice(21); this.upSuit = euRaw(this.up);
      this.trump = -1; this.maker = -1; this.alone = -1; this.out = -1;
      this.trick = []; this.tricks = [0, 0]; this.played = []; this.lastTrick = null; this.buried = null;
      this.void = [0, 1, 2, 3].map(() => [false, false, false, false]);
      this.hand++; this.notes = [];
      if (this.up === EU_JOKER) { this.need = 'joker'; this.toMove = this.dealer; }
      else { this.need = 'order1'; this.toMove = (this.dealer + 1) % 4; }
      this.sortAll();
    },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : EU_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    sideName(t) { return this.people ? ['North and South', 'East and West'][t] : EU_SIDE[t]; },
    side: s => s & 1,
    // The suit a card belongs to now: the Joker and the left bower are trumps.
    suitOf(c, T = this.trump) { if (c === EU_JOKER) return T; if (T >= 0 && euRank(c) === EU_J && euRaw(c) === euMate(T)) return T; return euRaw(c); },
    power(c, T = this.trump) {
      if (c === EU_JOKER) return 100;
      if (T >= 0 && euRank(c) === EU_J) { if (euRaw(c) === T) return 90; if (euRaw(c) === euMate(T)) return 80; }
      return (this.suitOf(c, T) === T ? 50 : 0) + EU_ORDER[euRank(c)];
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { const T = this.trump; this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0) ? a - b : ((this.suitOf(a, T) === T) - (this.suitOf(b, T) === T)) || (this.suitOf(a, T) - this.suitOf(b, T)) || this.power(a, T) - this.power(b, T))); },
    beats(a, b) { const T = this.trump, sa = this.suitOf(a), sb = this.suitOf(b); if (sa === sb) return this.power(a) > this.power(b); return sa === T; },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    ledSuit() { return this.trick.length ? this.suitOf(this.trick[0].card) : -1; },
    legalCards(hand) { const led = this.ledSuit(); if (led < 0) return hand.slice(); const f = hand.filter(c => this.suitOf(c) === led); return f.length ? f : hand.slice(); },
    nextSeat(s) { let n = (s + 1) % 4; if (n === this.out) n = (n + 1) % 4; return n; },
    get active() { return this.out >= 0 ? 3 : 4; },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      const up = euName(this.up), T = EU_SUIT[this.trump], mate = this.people ? COMPASS[(me + 2) % 4] : 'North';
      switch (this.need) {
        case 'order1': return this.toMove === this.dealer ? `The ${up} is turned up. You deal: pick it up to make ${EU_SUIT[this.upSuit]} trumps, or turn it down.` : `The ${up} is turned up. Order it up to make ${EU_SUIT[this.upSuit]} trumps (the dealer takes the card), or pass.`;
        case 'order2': return `Everyone passed on ${EU_SUIT[this.upSuit]}. Name another suit as trumps, or pass.`;
        case 'joker': return 'The Joker is turned up, so your side makes trumps: name the suit. You take the Joker into your hand.';
        case 'alone': return `${T[0].toUpperCase() + T.slice(1)} are trumps, made by you. Play with ${mate}, or alone for 4 points if you take all five tricks?`;
        case 'discard': return `${T[0].toUpperCase() + T.slice(1)} are trumps. You took the turned card: choose a card to discard.`;
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
        default: {
          if (!this.trick.length) return `${T[0].toUpperCase() + T.slice(1)} are trumps. Lead any card.`;
          const led = this.ledSuit(), has = this.hands[me].some(c => this.suitOf(c) === led);
          return has ? `${T[0].toUpperCase() + T.slice(1)} are trumps. Follow with a ${led === this.trump ? 'trump' : EU_SUIT[led].slice(0, -1)}${led === this.trump ? ' (the bowers and the Joker count)' : ''}.` : `You cannot follow: play any card. ${T[0].toUpperCase() + T.slice(1)} are trumps.`;
        }
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      const dealer = s === this.dealer, mate = this.people ? COMPASS[(s + 2) % 4] : 'North';
      switch (this.need) {
        case 'order1': return [{ pl, seat: s, kind: 'order', label: dealer ? 'Pick it up' : 'Order it up' }, { pl, seat: s, kind: 'pass', label: dealer ? 'Turn it down' : 'Pass' }];
        case 'order2': return EU_SUIT.map((n, su) => ({ pl, seat: s, kind: 'name', suit: su, label: n[0].toUpperCase() + n.slice(1) })).filter(m => m.suit !== this.upSuit).concat([{ pl, seat: s, kind: 'pass', label: 'Pass' }]);
        case 'joker': return EU_SUIT.map((n, su) => ({ pl, seat: s, kind: 'name', suit: su, label: n[0].toUpperCase() + n.slice(1) }));
        case 'alone': return [{ pl, seat: s, kind: 'alone', on: false, label: `Play with ${mate}` }, { pl, seat: s, kind: 'alone', on: true, label: 'Play alone' }];
        case 'discard': return this.hands[s].map(card => ({ pl, seat: s, kind: 'discard', card }));
        default: return this.legalCards(this.hands[s]).map(card => ({ pl, seat: s, kind: 'play', card }));
      }
    },
    // Trumps are made: the maker then says whether to play alone.
    make(s, T, events, round) {
      this.trump = T; this.maker = s; this.round = round; this.sortAll();
      events.push({ type: 'trumps', seat: s, suit: T });
      this.need = 'alone'; this.toMove = s;
    },
    startPlay() { this.need = 'play'; this.toMove = this.nextSeat(this.dealer); if (this.alone >= 0 && this.out === this.toMove) this.toMove = this.nextSeat(this.toMove); },
    apply(m) {
      const s = m.seat, events = [], Y = isYou(this, s);
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % 4; this.deal();
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}, and the ${euName(this.up)} is turned up.`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'pass') {
        events.push({ type: 'pass', seat: s });
        if (this.need === 'order1') {
          if (s === this.dealer) { this.need = 'order2'; this.toMove = (this.dealer + 1) % 4; events.push({ type: 'turnDown' }); return { note: `${this.who(s)} ${Y ? 'turn' : 'turns'} the ${euName(this.up)} down.`, events }; }
          this.toMove = (s + 1) % 4; return { note: `${this.who(s)} ${Y ? 'pass' : 'passes'}.`, events };
        }
        if (s === this.dealer) { // everyone passed twice
          this.notes = ['Everyone passed twice: the deal is thrown in.']; this.need = 'next'; this.toMove = 0;
          return { note: this.notes[0], events };
        }
        this.toMove = (s + 1) % 4; return { note: `${this.who(s)} ${Y ? 'pass' : 'passes'}.`, events };
      }
      if (m.kind === 'order') { this.make(s, this.upSuit, events, 1); return { note: `${this.who(s)} ${s === this.dealer ? (Y ? 'pick it up' : 'picks it up') : (Y ? 'order it up' : 'orders it up')}: ${EU_SUIT[this.upSuit]} are trumps.`, events }; }
      if (m.kind === 'name') { this.make(s, m.suit, events, this.need === 'joker' ? 1 : 2); return { note: `${this.who(s)} ${Y ? 'name' : 'names'} ${EU_SUIT[m.suit]} as trumps.`, events }; }
      if (m.kind === 'alone') {
        if (m.on) { this.alone = s; this.out = (s + 2) % 4; events.push({ type: 'alone', seat: s, out: this.out }); }
        // Trumps made in the first round (or on the Joker): the dealer takes the turned card, unless the dealer is the partner sitting out.
        const note = m.on ? `${this.who(s)} ${Y ? 'play' : 'plays'} alone; ${this.who(this.out).replace('You', 'you')} ${this.v(this.out, 'sit', 'sits')} this one out.` : '';
        if (this.round === 1 && this.dealer !== this.out) {
          this.hands[this.dealer].push(this.up); this.sortAll();
          events.push({ type: 'pickup', seat: this.dealer, card: this.up });
          this.need = 'discard'; this.toMove = this.dealer;
        } else this.startPlay();
        return { note, events };
      }
      if (m.kind === 'discard') {
        const h = this.hands[s]; h.splice(h.indexOf(m.card), 1); this.buried = m.card;
        events.push({ type: 'discard', seat: s, card: m.card });
        this.startPlay();
        return { note: `${this.who(s)} ${Y ? 'discard' : 'discards'} a card.`, events };
      }
      // A card to the trick.
      const hand = this.hands[s], led = this.ledSuit();
      hand.splice(hand.indexOf(m.card), 1);
      if (led >= 0 && this.suitOf(m.card) !== led) this.void[s][led] = true;
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      events.push({ type: 'play', seat: s, card: m.card });
      if (this.trick.length < this.active) { this.toMove = this.nextSeat(s); return { note: '', events }; }
      const w = this.best().seat;
      this.tricks[w & 1]++; this.lastTrick = { cards: this.trick.map(t => t.card), winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`];
      if (this.tricks[0] + this.tricks[1] === 5) this.endHand(notes);
      return { note: notes.join(' '), events };
    },
    endHand(notes) {
      const ms = this.maker & 1, mt = this.tricks[ms], alone = this.alone >= 0;
      let side, pts;
      if (mt >= 3) { side = ms; pts = mt === 5 ? (alone ? 4 : 2) : 1; notes.push(`${this.sideName(ms)} made trumps and took ${mt}${mt === 5 ? ', a march' + (alone ? ' alone' : '') : ''}: ${pts} point${pts > 1 ? 's' : ''}.`); }
      else { side = 1 - ms; pts = 2; notes.push(`${this.sideName(ms)} made trumps but took only ${mt}: euchred! ${this.sideName(side)} score 2.`); }
      this.score[side] += pts;
      notes.push(`Score: ${this.score[0]} to ${this.score[1]}.`);
      if (this.score[side] >= this.target) this.decided = { winner: side, seats: side ? [1, 3] : [0, 2], title: this.people ? `${this.sideName(side)} win` : side ? 'West and East win' : 'You and North win', text: `${this.score[0]} to ${this.score[1]}, after ${this.hand} deal${this.hand > 1 ? 's' : ''}.` };
      this.notes = notes.slice(); this.need = 'next'; this.toMove = 0;
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.seat === 2 ? 'North, your partner' : EU_SEAT[this.seat]; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe's judgement. A hand's worth in a trump suit: the Joker and the bowers count most, then the
     * trump ace and the rest; side aces help, and so do empty suits when there are trumps to ruff with. */
    worth(hand, T) {
      let v = 0, n = 0;
      for (const c of hand) {
        if (this.suitOf(c, T) === T) { n++; const p = this.power(c, T); v += p >= 100 ? 3.6 : p >= 90 ? 3.2 : p >= 80 ? 2.6 : [0, 1.0, 1.2, 0, 1.5, 1.8, 2.2][p - 50] || 1; }
        else if (euRank(c) === 0) v += 1.0;
      }
      if (n >= 2) for (let su = 0; su < 4; su++) if (su !== T && !hand.some(c => this.suitOf(c, T) === su)) v += 0.6;
      return v;
    },
    worstCard(hand, T) { // the card to throw away: no trump, no ace, and best a lone card, to leave a suit empty
      const plain = hand.filter(c => this.suitOf(c, T) !== T && euRank(c) !== 0), pool = plain.length ? plain : hand;
      const count = c => hand.filter(x => this.suitOf(x, T) === this.suitOf(c, T)).length;
      return pool.reduce((a, b) => (count(b) < count(a) || (count(b) === count(a) && this.power(b, T) < this.power(a, T)) ? b : a));
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, hand = this.hands[s], side = s & 1, dSide = this.dealer & 1, level = LEVEL.name;
      const bar = pick(7.2, 6.6, 6.2) - (this.variant === 'plain' ? 0.6 : 0) + (Math.random() - 0.5) * pick(1.6, 0.6, 0.2); // without the Joker every hand is weaker
      const mv = o => [Object.assign({ pl: 1, seat: s }, o)];
      if (this.need === 'order1') {
        const T = this.upSuit;
        let v;
        if (s === this.dealer) { const h = hand.concat(this.up); h.splice(h.indexOf(this.worstCard(h, T)), 1); v = this.worth(h, T); }
        else v = this.worth(hand, T) + (side === dSide ? 0.8 : -0.8); // the turned card goes to the dealer's side
        return v >= bar ? mv({ kind: 'order' }) : mv({ kind: 'pass' });
      }
      if (this.need === 'order2' || this.need === 'joker') {
        let best = -1, bv = -1;
        for (let su = 0; su < 4; su++) { if (this.need === 'order2' && su === this.upSuit) continue; const v = this.worth(this.need === 'joker' ? hand.concat(EU_JOKER) : hand, su); if (v > bv) { bv = v; best = su; } }
        if (this.need === 'joker' || bv >= bar) return mv({ kind: 'name', suit: best });
        return mv({ kind: 'pass' });
      }
      if (this.need === 'alone') {
        const T = this.trump, h = s === this.dealer && (this.up === EU_JOKER || T === this.upSuit) ? (() => { const x = hand.concat(this.up); x.splice(x.indexOf(this.worstCard(x, T)), 1); return x; })() : hand;
        const sure = h.filter(c => this.power(c, T) >= 80).length, v = this.worth(h, T);
        return mv({ kind: 'alone', on: level !== 'gentle' && v >= pick(99, 11.4, 10.6) && sure >= 2 });
      }
      if (this.need === 'discard') return mv({ kind: 'discard', card: this.worstCard(hand, this.trump) });
      const ms = this.legalCards(hand);
      if (ms.length === 1 || (level === 'gentle' && Math.random() < 0.4)) return mv({ kind: 'play', card: ms[(Math.random() * ms.length) | 0] });
      return mv({ kind: 'play', card: this.choose(s, ms) });
    },
    choose(s, ms) {
      const T = this.trump, partner = (s + 2) % 4, gone = new Set(this.played.concat(this.hands[s]));
      const all = EU_PACK.concat(this.variant === 'joker' ? [EU_JOKER] : []);
      const master = c => !all.some(x => !gone.has(x) && x !== c && this.suitOf(x) === this.suitOf(c) && this.power(x) > this.power(c));
      const low = a => a.reduce((x, y) => (this.power(y) < this.power(x) ? y : x)), high = a => a.reduce((x, y) => (this.power(y) > this.power(x) ? y : x));
      const trumps = ms.filter(c => this.suitOf(c) === T), plain = ms.filter(c => this.suitOf(c) !== T);
      if (!this.trick.length) {
        const makers = (this.maker & 1) === (s & 1), abroad = all.some(x => !gone.has(x) && this.suitOf(x) === T);
        if (makers && trumps.length && abroad && master(high(trumps))) return high(trumps); // draw trumps with a winner
        const aces = plain.filter(master); if (aces.length) return aces[0];
        return plain.length ? low(plain) : low(trumps);
      }
      const win = this.best(), winners = ms.filter(c => this.beats(c, win.card));
      if (win.seat === partner && (master(win.card) || this.trick.length === this.active - 1)) return low(plain.length ? plain : ms); // partner has it: throw the least card
      if (winners.length) return low(winners);
      return plain.length ? low(plain) : low(ms);
    },
  };

  /* -------------------------------------------------------------- Patience
   * Klondike, the best known of the patience games, and the hall's one table without the Scribe. Cards use the
   * cribbage numbering, suit * 13 + rank, rank 0 the ace; hearts and diamonds (suits 1 and 2) are red. Seven
   * columns (tab), each with its face-down cards first (down[i] of them); the stock, the waste, and four
   * foundations, one for each suit. Places are named 'w' (the waste), 't0'-'t6' and 'f0'-'f3'. */
  const PT_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PT_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const ptSuit = c => (c / 13) | 0, ptRank = c => c % 13, ptRed = c => ptSuit(c) === 1 || ptSuit(c) === 2;
  const ptName = c => `${PT_RANK[ptRank(c)]} of ${PT_SUIT[ptSuit(c)]}`;
  const PATIENCE = {
    id: 'patience', name: 'Patience', dice: false, solo: true, first: 0, cardName: ptName,
    variants: [{ id: 'one', label: 'Draw one' }, { id: 'three', label: 'Draw three' }], variant: 'one', variantLabel: 'Stock',
    setVariant(id) { this.variant = id === 'three' ? 'three' : 'one'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Klondike, played alone. Twenty-eight cards are dealt in seven columns, one to seven cards each, the top card of each face up. The rest are the stock.',
      'Build the four foundations up by suit from the ace to the king. Pick a card, then the place it goes; a card with only one place to go goes there at once.',
      'In the columns, build down in alternating colours: a red six on a black seven. You may move any face-up run together. When a column\'s face-up cards are gone, its next card turns over; only a king (with any run below it) may go into an empty column.',
      'Click the stock to turn a card (or three, in Draw three) onto the waste; its top card can be played. When the stock runs out, turn the waste over and go through it again, as often as you like. You can also take a card back down from a foundation.',
      'You win when all fifty-two cards are on the foundations. Once every card is face up and the stock is spent, the rest go up by themselves.'
    ],
    source: 'Klondike as usually played, with unlimited passes through the stock. Undo and Hint are open to you; there is no Scribe at this table.',
    init() { this.over = null; this.deal(); },
    deal() {
      const d = Array.from({ length: 52 }, (_, i) => i);
      for (let i = 51; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.tab = []; this.down = []; let k = 0;
      for (let i = 0; i < 7; i++) { this.tab.push(d.slice(k, k + i + 1)); this.down.push(i); k += i + 1; }
      this.stock = d.slice(k); this.waste = []; this.found = [[], [], [], []];
      this.moves = 0; this.passes = 0; this.idle = 0; this.toMove = 0;
    },
    get onFound() { return this.found.reduce((t, f) => t + f.length, 0); },
    pile(p) { return p === 'w' ? this.waste : p[0] === 't' ? this.tab[+p[1]] : this.found[+p[1]]; },
    // Where a card (with n - 1 cards on top of it) may go.
    fitsTab(c, i) { const col = this.tab[i]; if (!col.length) return ptRank(c) === 12; const top = col[col.length - 1]; return this.down[i] < col.length && ptRed(top) !== ptRed(c) && ptRank(top) === ptRank(c) + 1; },
    fitsFound(c) { const f = this.found[ptSuit(c)]; return f.length ? ptRank(f[f.length - 1]) === ptRank(c) - 1 : ptRank(c) === 0; },
    stuck() { return this.idle > this.stock.length + this.waste.length; }, // a whole pass through the stock without another move
    prompt0() {
      if (this.stuck()) return 'A whole pass through the stock and nothing to play. Undo a few moves, or give up and deal again.';
      return `${this.onFound} of 52 cards on the foundations. Pick a card to move, or click the stock.`;
    },
    legal(pl) {
      if (this.over || pl !== 0) return [];
      const out = [];
      const add = (from, n, card) => {
        if (n === 1 && from[0] !== 'f' && this.fitsFound(card)) out.push({ pl, kind: 'move', from, n, to: 'f' + ptSuit(card), card });
        for (let i = 0; i < 7; i++) if ('t' + i !== from && this.fitsTab(card, i) && !(ptRank(card) === 12 && from[0] === 't' && this.tab[+from[1]].length === n && this.down[+from[1]] === 0 && !this.tab[i].length)) out.push({ pl, kind: 'move', from, n, to: 't' + i, card });
      };
      if (this.waste.length) add('w', 1, this.waste[this.waste.length - 1]);
      for (let i = 0; i < 7; i++) { const col = this.tab[i]; for (let j = this.down[i]; j < col.length; j++) add('t' + i, col.length - j, col[j]); }
      for (let s = 0; s < 4; s++) if (this.found[s].length) { const c = this.found[s][this.found[s].length - 1]; for (let i = 0; i < 7; i++) if (this.tab[i].length && this.fitsTab(c, i)) out.push({ pl, kind: 'move', from: 'f' + s, n: 1, to: 't' + i, card: c }); }
      if (this.stock.length) out.push({ pl, kind: 'draw', card: this.stock[this.stock.length - 1] });
      else if (this.waste.length) out.push({ pl, kind: 'recycle', label: 'Turn the waste over' });
      out.push({ pl, kind: 'giveup', label: 'Give up' });
      return out;
    },
    apply(m) {
      const events = [];
      if (m.kind === 'giveup') {
        this.over = { winner: 1, title: 'The cards won this time', text: `${this.onFound} of 52 cards reached the foundations, in ${this.moves} moves.` };
        return { note: '', events };
      }
      if (m.kind === 'draw') {
        const n = this.variant === 'three' ? Math.min(3, this.stock.length) : 1, cards = [];
        for (let k = 0; k < n; k++) { const c = this.stock.pop(); this.waste.push(c); cards.push(c); }
        this.idle++; this.moves++; events.push({ type: 'draw', cards });
        return { note: '', events };
      }
      if (m.kind === 'recycle') {
        this.stock = this.waste.reverse(); this.waste = []; this.passes++; this.moves++;
        events.push({ type: 'recycle' });
        return { note: `The waste goes back face down: pass ${this.passes + 1}.`, events };
      }
      const src = this.pile(m.from), cards = src.splice(src.length - m.n, m.n), dst = this.pile(m.to);
      dst.push(...cards); this.moves++; this.idle = 0;
      events.push({ type: 'move', cards, from: m.from, to: m.to });
      let note = m.to[0] === 'f' ? `The ${ptName(cards[0])} goes up.` : '';
      if (m.from[0] === 't') { const i = +m.from[1]; if (this.down[i] && this.down[i] >= this.tab[i].length) { this.down[i] = this.tab[i].length - 1; events.push({ type: 'flip', col: i, card: this.tab[i][this.tab[i].length - 1] }); } }
      this.finishOff(events);
      if (this.onFound === 52) { this.over = { winner: 0, title: 'Patience is rewarded', text: `All fifty-two cards up, in ${this.moves} moves${this.passes ? ` and ${this.passes + 1} passes through the stock` : ''}.` }; note = ''; }
      return { note, events };
    },
    // With every card face up and the stock and waste spent, nothing can go wrong: put everything up.
    finishOff(events) {
      if (this.stock.length || this.waste.length || this.down.some(d => d) || this.onFound === 52) return;
      let moved = true;
      while (moved) {
        moved = false;
        for (let i = 0; i < 7; i++) {
          const col = this.tab[i]; if (!col.length) continue; const c = col[col.length - 1];
          if (this.fitsFound(c)) { col.pop(); this.found[ptSuit(c)].push(c); events.push({ type: 'move', cards: [c], from: 't' + i, to: 'f' + ptSuit(c), auto: true }); moved = true; }
        }
      }
    },
    passTurn() { return 0; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    // For the Hint button: a card up to a foundation, then a move that turns over a hidden card, then the waste, then the stock.
    aiPlan(pl = 0) {
      const ms = this.legal(0), score = m => {
        if (m.kind === 'giveup') return -100;
        if (m.kind === 'recycle') return -5;
        if (m.kind === 'draw') return -1;
        if (m.from[0] === 'f') return -50;
        let v = 0; const src = this.pile(m.from);
        if (m.to[0] === 'f') v += 30 - ptRank(m.card);
        if (m.from[0] === 't') { const i = +m.from[1], left = src.length - m.n; if (left > 0 && this.down[i] >= left) v += 25 + this.down[i]; if (left === 0 && this.down[i] === 0 && m.to[0] === 't' && !this.tab[+m.to[1]].length) v -= 40; if (left === 0 && m.to[0] === 't') v += 4; }
        if (m.from === 'w') v += 12;
        if (m.to[0] === 't' && m.from[0] === 't' && !(this.down[+m.from[1]] >= src.length - m.n)) v -= 8; // shuffling runs between columns for nothing
        return v;
      };
      return [ms.reduce((a, b) => (score(b) > score(a) ? b : a))];
    },
  };

  /* ------------------------------------------------------------- Karnöffel
   * The oldest card game whose rules can be pieced together: first named at Nördlingen in 1426. Four seats as at
   * Whist (0 you, South; 1 West; 2 North, your partner; 3 East), partners opposite. A 48-card German pack with no
   * aces, numbered as every card table numbers its cards (suit * 13 + rank): ranks 1-9 are the two to the ten
   * (the Banner), 10 the Unter, 11 the Ober, 12 the king. Suits in pack order: leaves, hearts, bells, acorns.
   * Each player's first card is dealt face up, and the suit of the lowest of them is chosen. In the chosen suit
   * a few cards have powers: the Unter is the Karnöffel, which beats everything; the seven is the Devil, which
   * beats everything but the Karnöffel when it is led; the six (the Pope) and the two (the Emperor) beat
   * everything below them; the three beats all but kings, the four all but kings and Obers, the five all but
   * kings, Obers and Unters. The chosen king, Ober and the rest have no powers. Nobody need follow suit. */
  const KN_SEAT = ['You', 'West', 'North', 'East'];
  const KN_SIDE = ['You and North', 'West and East'];
  const KN_SUIT = ['leaves', 'hearts', 'bells', 'acorns'];
  const KN_RANK = ['', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'Unter', 'Ober', 'king'];
  const KN_PACK = []; for (let su = 0; su < 4; su++) for (let r = 1; r <= 12; r++) KN_PACK.push(su * 13 + r);
  const knSuit = c => (c / 13) | 0, knRank = c => c % 13;
  const knName = c => `${KN_RANK[knRank(c)]} of ${KN_SUIT[knSuit(c)]}`;
  // How strong a plain card is when it follows the suit led: kings, Obers and Unters sit between the powers.
  const KN_TIER = r => (r === 12 ? 60 : r === 11 ? 45 : r === 10 ? 35 : 16 + r);
  const KN_POWER = { 10: 100, 6: 90, 5: 80, 1: 70, 2: 50, 3: 40, 4: 30 }; // Karnöffel, Devil (led), Pope, Emperor, the three, four and five
  const KN_TITLE = { 10: 'the Karnöffel', 6: 'the Devil', 5: 'the Pope', 1: 'the Emperor', 2: 'the chosen three', 3: 'the chosen four', 4: 'the chosen five' };
  const KARNOFFEL = {
    id: 'karnoffel', name: 'Karnöffel', dice: false, cardName: c => knName(c), seats: 4, partnership: true,
    get first() { return this.people ? this.toMove : 0; },
    SEATS: KN_SEAT, SIDES: KN_SIDE, SUITS: KN_SUIT,
    variants: [{ id: '5', label: 'To 5' }, { id: '7', label: 'To 7' }], variant: '5', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '7' ? '7' : '5'; },
    get target() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Four players in two partnerships: you sit South with North, played by the Scribe, against West and East. Each gets five cards from a 48-card German pack with no aces; the first card each player gets is dealt face up, and the suit of the lowest of them is chosen for the deal. Partners play with their hands open to each other: you can see North\'s cards.',
      'Nobody has to follow suit: play any card. A trick goes to the highest card of the suit led (king, Ober, Unter, ten down to two) unless a card of the chosen suit with a power beats it.',
      'The chosen suit\'s powers: its Unter, the Karnöffel, beats every card. Its seven, the Devil, beats everything but the Karnöffel when it is led, and is a plain seven otherwise; it may not be played to the first trick. Its six, the Pope, and its two, the Emperor, beat everything below them.',
      'The chosen three beats every card but the kings and the cards above; the four every card but kings and Obers; the five every card but kings, Obers and Unters. The chosen king, Ober, ten, nine and eight have no powers.',
      'The first side to take three tricks wins the deal and scores a point; play stops there. The player who led first deals next. The first side to 5 points (or 7) wins.'
    ],
    source: 'After the reconstruction of the Swiss Kaiserspiel and the oldest descriptions (Wikipedia\'s Karnöffel and David Parlett\'s history). The old game raised the stake by offers made during the deal; here every deal is worth one point.',
    init() { this.score = [0, 0]; this.over = null; this.decided = null; this.dealer = 3; this.deals = 0; this.notes = []; this.deal(); },
    deal() {
      const d = KN_PACK.slice();
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = [[], [], [], []]; this.shown = [];
      for (let k = 0; k < 20; k++) { const s = (this.dealer + 1 + k) % 4; this.hands[s].push(d[k]); if (k < 4) this.shown.push(d[k]); }
      // The lowest face-up card names the chosen suit; of equal cards, the first dealt.
      const low = this.shown.reduce((a, b) => (knRank(b) < knRank(a) ? b : a));
      this.chosen = knSuit(low); this.lowCard = low;
      this.trick = []; this.tricks = [0, 0]; this.played = []; this.lastTrick = null; this.nTricks = 0;
      this.toMove = (this.dealer + 1) % 4; this.leader = this.toMove; this.need = 'play'; this.deals++; this.notes = [];
      this.sortAll();
    },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : KN_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    sideName(t) { return this.people ? ['North and South', 'East and West'][t] : KN_SIDE[t]; },
    isDevil(c) { return knSuit(c) === this.chosen && knRank(c) === 6; },
    // A card's strength in the trick: a power if it has one, its rank if it follows the suit led, else nothing.
    eff(c, ledCard) {
      const su = knSuit(c), r = knRank(c);
      if (su === this.chosen && KN_POWER[r] !== undefined) {
        if (r === 6) { if (c === ledCard) return KN_POWER[6]; } else return KN_POWER[r];
      }
      return su === knSuit(ledCard) ? KN_TIER(r) : -1;
    },
    best() { const led = this.trick[0].card; let b = this.trick[0]; for (const t of this.trick) if (this.eff(t.card, led) > this.eff(b.card, led)) b = t; return b; },
    // How good a card is to hold, for sorting and for the Scribe: its power, or its rank as if it led.
    worth(c) { return this.eff(c, c); },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : this.worth(a) - this.worth(b) || a - b))); },
    legalCards(hand) { return this.nTricks === 0 ? hand.filter(c => !this.isDevil(c)) : hand.slice(); },
    title(c) { return knSuit(c) === this.chosen && KN_TITLE[knRank(c)] ? KN_TITLE[knRank(c)] : null; },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      const ch = KN_SUIT[this.chosen];
      if (!this.trick.length) return `${ch[0].toUpperCase() + ch.slice(1)} are chosen (the ${knName(this.lowCard)} was lowest). Lead any card${this.nTricks ? '' : ', but not the Devil to the first trick'}.`;
      const b = this.best(), mine = (b.seat & 1) === (me & 1), mate = this.people ? COMPASS[(me + 2) % 4] : 'North';
      const t = this.title(b.card), named = t && (t !== 'the Devil' || b.card === this.trick[0].card) ? `${t} (the ${knName(b.card)})` : `the ${knName(b.card)}`;
      return `${mine ? (b.seat !== me ? `${mate} holds` : 'You hold') : this.who(b.seat) + ' holds'} the trick with ${named}. Play any card: nobody need follow suit. ${ch[0].toUpperCase() + ch.slice(1)} are chosen.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      return this.legalCards(this.hands[s]).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      const events = [];
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % 4; this.deal();
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}. The ${knName(this.lowCard)} is the lowest card turned up, so ${KN_SUIT[this.chosen]} are chosen.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, hand = this.hands[s];
      hand.splice(hand.indexOf(m.card), 1);
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      events.push({ type: 'play', seat: s, card: m.card });
      const t = this.title(m.card), ledDevil = this.trick.length === 1 && this.isDevil(m.card), big = t && [10, 6, 5, 1].includes(knRank(m.card));
      const note = big && (t !== 'the Devil' || ledDevil) ? `${this.who(s)} ${this.v(s, 'play', 'plays')} ${t}!` : '';
      if (this.trick.length < 4) { this.toMove = (s + 1) % 4; return { note, events }; }
      const w = this.best().seat;
      this.tricks[w & 1]++; this.nTricks++; this.lastTrick = { cards: this.trick.map(x => x.card), winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`];
      if (this.tricks[0] === 3 || this.tricks[1] === 3) this.endDeal(notes);
      return { note: (note ? note + ' ' : '') + notes.join(' '), events };
    },
    endDeal(notes) {
      const side = this.tricks[0] === 3 ? 0 : 1;
      this.score[side]++;
      notes.push(`${this.sideName(side)} take three tricks and win the deal. Score: ${this.score[0]} to ${this.score[1]}.`);
      if (this.score[side] >= this.target) this.decided = { winner: side, seats: side ? [1, 3] : [0, 2], title: this.people ? `${this.sideName(side)} win` : side ? 'West and East win' : 'You and North win', text: `${this.score[0]} to ${this.score[1]}, after ${this.deals} deal${this.deals > 1 ? 's' : ''}.` };
      this.notes = notes.slice(); this.need = 'next'; this.toMove = 0;
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.seat === 2 ? 'North, your partner' : KN_SEAT[this.seat]; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* Sharp: deal the cards it cannot see between the other side at random, many times over, play each deal
     * out with Fair's judgement for everyone, and pick the card that wins the deal most often. */
    sample(s, ms) {
      const partner = (s + 2) % 4, known = new Set(this.played.concat(this.hands[s], this.hands[partner]));
      const pool = KN_PACK.filter(c => !known.has(c)), opp = [(s + 1) % 4, (s + 3) % 4], side = s & 1;
      const tally = new Map(ms.map(c => [c, 0])), N = 48;
      for (let k = 0; k < N; k++) {
        const d = pool.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
        const hands = this.hands.map(h => h.slice()); let at = 0;
        for (const o of opp) { hands[o] = d.slice(at, at + this.hands[o].length); at += this.hands[o].length; }
        for (const c of ms) {
          const w = Object.create(KARNOFFEL);
          Object.assign(w, { rollout: true, chosen: this.chosen, hands: hands.map(h => h.slice()), trick: this.trick.map(t => ({ ...t })), tricks: this.tricks.slice(), played: this.played.slice(), nTricks: this.nTricks, toMove: s, need: 'play', score: [0, 0], deals: 0, variant: '5' });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0;
          while (w.tricks[0] < 3 && w.tricks[1] < 3 && guard++ < 40) w.apply(w.aiPlan()[0]);
          if (w.tricks[side] >= 3) tally.set(c, tally.get(c) + 1);
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
    /* The Scribe. Partners see each other's hands, so each Scribe knows its side's cards and those already
     * played. It leads the Devil once it may, keeps its powers for tricks it must win, lets a partner's sure
     * trick stand, and otherwise wins as cheaply as it can or throws its least useful card. */
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, ms = this.legalCards(this.hands[s]), mv = card => [{ pl: 1, seat: s, kind: 'play', card }];
      if (ms.length === 1) return mv(ms[0]);
      if (LEVEL.name === 'gentle' && Math.random() < 0.45) return mv(ms[(Math.random() * ms.length) | 0]);
      if (LEVEL.name === 'sharp' && !this.rollout) return mv(this.sample(s, ms));
      const partner = (s + 2) % 4, known = new Set(this.played.concat(this.hands[s], this.hands[partner]));
      const unseen = KN_PACK.filter(c => !known.has(c));
      const low = a => a.reduce((x, y) => (this.worth(y) < this.worth(x) ? y : x));
      const beatable = (card, ledCard) => unseen.some(c => this.eff(c, ledCard) > this.eff(card, ledCard));
      if (!this.trick.length) {
        const devil = ms.find(c => this.isDevil(c));
        if (devil && (LEVEL.name !== 'sharp' || unseen.some(c => knSuit(c) === this.chosen && knRank(c) === 10) === false || this.tricks[s & 1] >= 1)) return mv(devil);
        const sure = ms.filter(c => !beatable(c, c) && this.worth(c) >= 30);
        if (sure.length) return mv(low(sure));
        // Lead a king of a suit, or the weakest card if the hand has nothing to press with.
        const kings = ms.filter(c => knRank(c) === 12 && !(knSuit(c) === this.chosen));
        return mv(kings.length ? kings[0] : low(ms));
      }
      const led = this.trick[0].card, b = this.best(), last = this.trick.length === 3;
      const partnerHolds = b.seat === partner && (last || !beatable(b.card, led));
      if (partnerHolds) return mv(low(ms));
      const winners = ms.filter(c => this.eff(c, led) > this.eff(b.card, led));
      if (winners.length) {
        const safe = last ? winners : winners.filter(c => !beatable(c, led));
        const pool = safe.length ? safe : winners;
        const sideNeeds = this.tricks[s & 1] === 2 || this.tricks[1 - (s & 1)] === 2;
        if (safe.length || sideNeeds || LEVEL.name === 'gentle') return mv(pool.reduce((x, y) => (this.eff(y, led) < this.eff(x, led) ? y : x)));
      }
      return mv(low(ms));
    },
  };

  /* ----------------------------------------------------------------- Ombre
   * The Spanish game of the 1600s, the first in which trumps were bid for. Three seats round a three-cornered
   * table: 0 you (South), 1 East, on your right, and 2 West; play goes to the right (counter-clockwise), 0, 1, 2.
   * A 40-card French pack without eights, nines and tens, numbered suit * 13 + rank (rank 0 the ace, 1-6 the
   * two to the seven, 10-12 jack, queen, king); suits spades, hearts, diamonds, clubs, so 0 and 3 are black.
   * The ace of spades (spadille) and the ace of clubs (basta) are always trumps. Manille, second best, is the
   * trump two when black is trumps and the trump seven when red is; punto is the trump ace when red is. */
  const OM_SEAT = ['You', 'East', 'West'];
  const OM_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const OM_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', '', '', '', 'jack', 'queen', 'king'];
  const OM_PACK = []; for (let su = 0; su < 4; su++) for (const r of [0, 1, 2, 3, 4, 5, 6, 10, 11, 12]) OM_PACK.push(su * 13 + r);
  const omSuit = c => (c / 13) | 0, omRank = c => c % 13, omBlack = su => su === 0 || su === 3;
  const OM_SPADILLE = 0, OM_BASTA = 39;
  const omName = c => `${OM_RANK[omRank(c)]} of ${OM_SUIT[omSuit(c)]}`;
  const OM_BID = ['', 'Entrada', 'Solo'];
  // Trumps, best first, for each suit; and the plain suits' order, best first.
  const omTrumps = T => {
    const b = T * 13;
    if (omBlack(T)) return [OM_SPADILLE, b + 1, OM_BASTA, b + 12, b + 11, b + 10, b + 6, b + 5, b + 4, b + 3, b + 2].filter((c, i, a) => a.indexOf(c) === i);
    return [OM_SPADILLE, b + 6, OM_BASTA, b, b + 12, b + 11, b + 10, b + 1, b + 2, b + 3, b + 4, b + 5];
  };
  const OM_PLAIN_BLACK = [12, 11, 10, 6, 5, 4, 3, 2, 1], OM_PLAIN_RED = [12, 11, 10, 0, 1, 2, 3, 4, 5, 6];
  const OMBRE = {
    id: 'ombre', name: 'Ombre', dice: false, cardName: c => omName(c), seats: 3,
    get first() { return this.people ? this.toMove : 0; },
    SEATS: OM_SEAT, SUITS: OM_SUIT,
    variants: [{ id: '6', label: '6 deals' }, { id: '12', label: '12 deals' }], variant: '6', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '12' ? '12' : '6'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Three players: you, and East and West, both played by the Scribe. A 40-card pack without eights, nines and tens; each player gets nine cards and thirteen are left face down. Play goes to the right, and the player on the dealer\'s right (forehand) bids first and leads first.',
      'Bidding: pass, or bid Entrada (you will name trumps and exchange cards) or Solo (you name trumps and play the hand as dealt). Each bid must beat the last; a pass is final. The winning bidder is the Ombre, and plays alone against the other two. If all three pass, the next player deals.',
      'Trumps: the ace of spades (spadille) and the ace of clubs (basta) are always trumps. With black trumps they rank spadille, the two (manille), basta, king, queen, jack, seven down to three. With red trumps: spadille, the seven (manille), basta, the ace (punto), king, queen, jack, two up to six. In plain suits, black runs king, queen, jack, seven down to two; red runs king, queen, jack, ace, two up to seven.',
      'The exchange: the Ombre at Entrada throws away any cards and draws as many from the thirteen, then each defender in turn may do the same with what is left. Click cards to mark them, then exchange. Follow suit if you can. When a trump is led you must play a trump, but a matador (spadille, manille or basta) need never be played unless a higher matador was led and you have no other trump.',
      'The Ombre must take more tricks than either defender: sacada, and each defender pays 1 (3 at Solo). Tying the defender with most is puesta: the Ombre pays each of them. If a defender takes more, it is codille: the Ombre pays both, and that defender twice. After 6 deals (or 12) the most counters wins.'
    ],
    source: 'Classic three-handed Ombre after pagat.com and Wikipedia, with two of the old bids, Entrada and Solo, and payments in counters. Vuelta, the lower bids and the vole are left out.',
    init() { this.bank = [0, 0, 0]; this.over = null; this.decided = null; this.dealer = 2; this.deals = 0; this.notes = []; this.deal(); },
    deal() {
      const d = OM_PACK.slice();
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = [[], [], []];
      for (let k = 0; k < 27; k++) this.hands[(this.dealer + 1 + ((k / 3) | 0)) % 3].push(d[k]); // three at a time, forehand first
      this.talon = d.slice(27); this.discards = [[], [], []];
      this.trump = -1; this.ombre = -1; this.bid = 0; this.passed = [false, false, false]; this.marked = [];
      this.trick = []; this.tricks = [0, 0, 0]; this.played = []; this.lastTrick = null; this.nTricks = 0;
      this.forehand = (this.dealer + 1) % 3; this.toMove = this.forehand; this.need = 'bid'; this.notes = [];
      this.exchangers = []; this.plan = null; this.sortAll();
      this.shuffles = (this.shuffles || 0) + 1; // every deal, one nobody played too (online, each deal's card backs are drawn afresh)
    },
    who(s) { return isYou(this, s) ? 'You' : this.people ? ['South', 'East', 'West'][s] : OM_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    isTrump(c, T = this.trump) { return c === OM_SPADILLE || c === OM_BASTA || (T >= 0 && omSuit(c) === T); },
    suitOf(c, T = this.trump) { return this.isTrump(c, T) ? 4 : omSuit(c); }, // 4: the trump suit
    // A card's strength: trumps above every plain card; plain cards by their suit's order.
    power(c, T = this.trump) {
      if (T >= 0 && this.isTrump(c, T)) return 100 - omTrumps(T).indexOf(c);
      const order = omBlack(omSuit(c)) ? OM_PLAIN_BLACK : OM_PLAIN_RED;
      return 50 - order.indexOf(omRank(c));
    },
    isMatador(c, T = this.trump) { const t = omTrumps(T); return t.indexOf(c) >= 0 && t.indexOf(c) < 3; },
    title(c, T = this.trump) { if (T < 0) return null; const i = omTrumps(T).indexOf(c); return i === 0 ? 'spadille' : i === 1 ? 'manille' : i === 2 ? 'basta' : i === 3 && !omBlack(T) ? 'punto' : null; },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { const T = this.trump; this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0) ? a - b : (T >= 0 ? (this.isTrump(a) - this.isTrump(b)) : 0) || (this.suitOf(a, T) - this.suitOf(b, T)) || this.power(a, T) - this.power(b, T))); },
    beats(a, b) { const sa = this.suitOf(a), sb = this.suitOf(b); if (sa === sb) return this.power(a) > this.power(b); return sa === 4; },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    legalCards(hand) {
      if (!this.trick.length) return hand.slice();
      const led = this.trick[0].card, ls = this.suitOf(led);
      if (ls !== 4) { const f = hand.filter(c => this.suitOf(c) === ls); return f.length ? f : hand.slice(); }
      // A trump led: a trump must be played, but a matador is only forced out by a higher matador.
      const T = this.trump, rank = c => omTrumps(T).indexOf(c), trumps = hand.filter(c => this.isTrump(c));
      const forced = trumps.filter(c => !this.isMatador(c) || (this.isMatador(led) && rank(led) < rank(c)));
      return forced.length ? trumps : hand.slice();
    },
    talonLeft() { return this.talon.length; },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      const T = this.trump >= 0 ? OM_SUIT[this.trump] : '', Tc = T && T[0].toUpperCase() + T.slice(1);
      switch (this.need) {
        case 'bid': return this.bid ? `${this.who(this.ombre)} ${this.v(this.ombre, 'have', 'has')} bid ${OM_BID[this.bid]}. Bid higher, or pass.` : `${this.toMove === this.forehand ? 'You are forehand: bid' : 'Bid'} Entrada (name trumps and exchange) or Solo (no exchange), or pass.`;
        case 'trumps': return `You are the Ombre, at ${OM_BID[this.bid]}. Name trumps.`;
        case 'exchange': {
          const n = this.marked.length, max = Math.min(this.talon.length, 9);
          return `${Tc} are trumps. ${this.ombre === me ? 'Exchange' : 'Defending: exchange'} up to ${max} cards: click cards to mark them, then exchange${n ? ` (${n} marked)` : ''}.`;
        }
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
        default: {
          const role = this.ombre === me ? 'you are the Ombre' : `${this.who(this.ombre)} is the Ombre`;
          if (!this.trick.length) return `${Tc} are trumps; ${role} at ${OM_BID[this.bid]}. Lead any card.`;
          const led = this.trick[0].card, ls = this.suitOf(led);
          const can = ls === 4 ? this.hands[me].some(c => this.isTrump(c)) : this.hands[me].some(c => this.suitOf(c) === ls);
          if (!can) return `You cannot follow: play any card. ${Tc} are trumps.`;
          return ls === 4 ? `A trump was led: play a trump (a matador need not be played unless a higher one was led). ${Tc} are trumps.` : `Follow with a ${OM_SUIT[ls].slice(0, -1)}. ${Tc} are trumps.`;
        }
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      switch (this.need) {
        case 'bid': return [1, 2].filter(b => b > this.bid).map(b => ({ pl, seat: s, kind: 'bid', bid: b, label: OM_BID[b] })).concat([{ pl, seat: s, kind: 'pass', label: 'Pass' }]);
        case 'trumps': return OM_SUIT.map((n, su) => ({ pl, seat: s, kind: 'trumps', suit: su, label: n[0].toUpperCase() + n.slice(1) }));
        case 'exchange': {
          const max = Math.min(this.talon.length, 9), out = [];
          for (const c of this.hands[s]) if (this.marked.includes(c) || this.marked.length < max) out.push({ pl, seat: s, kind: 'mark', card: c });
          const n = this.marked.length;
          out.push({ pl, seat: s, kind: 'exchange', cards: this.marked.slice(), label: n ? `Exchange ${n} card${n > 1 ? 's' : ''}` : 'Keep my hand' });
          return out;
        }
        default: return this.legalCards(this.hands[s]).map(card => ({ pl, seat: s, kind: 'play', card }));
      }
    },
    endAuction(events) {
      if (this.ombre < 0) {
        this.notes = ['All three pass: nobody plays this hand, and the deal moves on.']; this.need = 'next'; this.toMove = 0; this.washed = true;
        return this.notes[0];
      }
      this.need = 'trumps'; this.toMove = this.ombre; events.push({ type: 'ombre', seat: this.ombre });
      return `${this.who(this.ombre)} ${this.v(this.ombre, 'are', 'is')} the Ombre, at ${OM_BID[this.bid]}.`;
    },
    nextBidder(s) { for (let k = 1; k <= 3; k++) { const n = (s + k) % 3; if (!this.passed[n]) return n; } return -1; },
    startExchange() {
      // Entrada: the Ombre exchanges first, then the defenders in turn; at Solo only the defenders do.
      const d1 = (this.ombre + 1) % 3, d2 = (this.ombre + 2) % 3;
      this.exchangers = (this.bid === 1 ? [this.ombre] : []).concat([d1, d2]);
      this.nextExchange();
    },
    nextExchange() {
      while (this.exchangers.length && !this.talon.length) this.exchangers.shift();
      if (!this.exchangers.length) { this.need = 'play'; this.toMove = this.forehand; this.marked = []; return; }
      this.need = 'exchange'; this.toMove = this.exchangers.shift(); this.marked = [];
    },
    apply(m) {
      const s = m.seat, events = [], Y = isYou(this, s);
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % 3; this.deal();
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}; ${this.who(this.forehand).replace('You', 'you')} ${this.v(this.forehand, 'are', 'is')} forehand.`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'pass') {
        this.passed[s] = true; events.push({ type: 'pass', seat: s });
        const left = [0, 1, 2].filter(k => !this.passed[k]);
        let note = `${this.who(s)} ${Y ? 'pass' : 'passes'}.`;
        if (!left.length || (left.length === 1 && this.ombre === left[0])) note += ' ' + this.endAuction(events);
        else this.toMove = this.nextBidder(s);
        return { note, events };
      }
      if (m.kind === 'bid') {
        this.bid = m.bid; this.ombre = s; events.push({ type: 'bid', seat: s, bid: m.bid });
        let note = `${this.who(s)} ${Y ? 'bid' : 'bids'} ${OM_BID[m.bid]}.`;
        const left = [0, 1, 2].filter(k => !this.passed[k]);
        if (left.length === 1) note += ' ' + this.endAuction(events);
        else this.toMove = this.nextBidder(s);
        return { note, events };
      }
      if (m.kind === 'trumps') {
        this.trump = m.suit; this.sortAll(); events.push({ type: 'trumps', seat: s, suit: m.suit });
        this.startExchange();
        return { note: `${this.who(s)} ${Y ? 'name' : 'names'} ${OM_SUIT[m.suit]} as trumps.`, events };
      }
      if (m.kind === 'mark') {
        const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card);
        events.push({ type: 'mark', seat: s }); return { note: '', events };
      }
      if (m.kind === 'exchange') {
        const out = m.cards.filter(c => this.hands[s].includes(c)).slice(0, this.talon.length), h = this.hands[s];
        out.forEach(c => { h.splice(h.indexOf(c), 1); this.discards[s].push(c); });
        const inn = this.talon.splice(0, out.length); h.push(...inn); this.sortAll();
        events.push({ type: 'exchange', seat: s, out, in: inn });
        this.marked = []; this.nextExchange();
        return { note: out.length ? `${this.who(s)} ${Y ? 'exchange' : 'exchanges'} ${out.length} card${out.length > 1 ? 's' : ''}.` : `${this.who(s)} ${Y ? 'keep your' : this.people ? 'keeps their' : 'keeps its'} hand.`, events };
      }
      // A card to the trick.
      const hand = this.hands[s]; hand.splice(hand.indexOf(m.card), 1);
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      events.push({ type: 'play', seat: s, card: m.card });
      const t = this.title(m.card), note = t && this.trick.length === 1 && ['spadille', 'manille', 'basta'].includes(t) ? `${this.who(s)} ${Y ? 'lead' : 'leads'} ${t}.` : '';
      if (this.trick.length < 3) { this.toMove = (s + 1) % 3; return { note, events }; }
      const w = this.best().seat;
      this.tricks[w]++; this.nTricks++; this.lastTrick = { cards: this.trick.map(x => x.card), winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`];
      if (this.nTricks === 9) this.endDeal(notes);
      return { note: (note ? note + ' ' : '') + notes.join(' '), events };
    },
    endDeal(notes) {
      const o = this.ombre, d = [(o + 1) % 3, (o + 2) % 3], stake = this.bid === 2 ? 3 : 1, ot = this.tricks[o];
      const top = Math.max(this.tricks[d[0]], this.tricks[d[1]]);
      const pay = (from, to, n) => { this.bank[from] -= n; this.bank[to] += n; };
      const line = `Tricks: ${this.who(o)} ${ot}, ${this.who(d[0])} ${this.tricks[d[0]]}, ${this.who(d[1])} ${this.tricks[d[1]]}.`;
      if (ot > top) { d.forEach(x => pay(x, o, stake)); notes.push(line, `Sacada: ${this.who(o).replace('You', 'you')} ${this.v(o, 'win', 'wins')}, and each defender pays ${stake}.`); }
      else if (ot === top) { d.forEach(x => pay(o, x, stake)); notes.push(line, `Puesta: a tie, so ${this.who(o).replace('You', 'you')} ${this.v(o, 'pay', 'pays')} each defender ${stake}.`); }
      else {
        const w = this.tricks[d[0]] > this.tricks[d[1]] ? d[0] : d[1];
        d.forEach(x => pay(o, x, stake)); pay(o, w, stake);
        notes.push(line, `Codille! ${this.who(w)} ${this.v(w, 'take', 'takes')} more than the Ombre and ${this.v(w, 'are', 'is')} paid ${stake * 2}; the other defender ${stake}.`);
      }
      this.deals++;
      const each = () => [0, 1, 2].map(k => `${isYou(this, k) ? 'you' : this.who(k)} ${this.bank[k]}`).join(', ');
      notes.push(`Counters: ${each()}.`);
      if (this.deals >= this.limit) {
        const hi = Math.max(...this.bank), win = this.bank.indexOf(hi), tie = this.bank.filter(x => x === hi).length > 1;
        this.decided = { winner: tie && this.bank[0] === hi ? 2 : win === 0 ? 0 : 1, seats: [0, 1, 2].filter(k => this.bank[k] === hi), title: tie ? 'Level at the top' : isYou(this, win) ? 'You win the game' : `${this.who(win)} wins the game`, text: `After ${this.deals} deals: ${each()}.` };
      }
      this.notes = notes.slice(); this.need = 'next'; this.toMove = 0;
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return OM_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. A hand's worth with a given trump: the matadors most, then the high trumps and the side kings.
     * It bids when the worth clears a bar (Solo when it clears a higher one), keeps trumps and kings in the
     * exchange, and in play leads trumps from strength as Ombre; as a defender it lets the other defender's
     * winning card stand and spends its high cards against the Ombre. */
    worth(hand, T) {
      let v = 0, nT = 0;
      for (const c of hand) {
        if (this.isTrump(c, T)) { nT++; const i = omTrumps(T).indexOf(c); v += [3.4, 3.0, 2.6, 1.9, 1.5, 1.2, 1.0][i] || 0.75; }
        else if (omRank(c) === 12) v += 1.0;
        else if (omRank(c) === 11 && hand.includes(omSuit(c) * 13 + 12)) v += 0.4;
      }
      for (let su = 0; su < 4; su++) if (su !== T && nT >= 3 && !hand.some(c => !this.isTrump(c, T) && omSuit(c) === su)) v += 0.5;
      return v;
    },
    bestTrump(hand) { let best = 0, bv = -1; for (let T = 0; T < 4; T++) { const v = this.worth(hand, T); if (v > bv) { bv = v; best = T; } } return [best, bv]; },
    keepValue(c, T) { return this.isTrump(c, T) ? 10 + this.power(c, T) / 10 : omRank(c) === 12 ? 6 : 0; },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, hand = this.hands[s], mv = o => [Object.assign({ pl: 1, seat: s }, o)];
      if (this.need === 'bid' && LEVEL.name === 'sharp' && !this.rollout) {
        // Sharp tries each bid it may make in each suit, against many deals of the cards it cannot see.
        let best = null, bv = 0.05;
        for (const b of [1, 2].filter(x => x > this.bid)) for (let T = 0; T < 4; T++) { const v = this.bidValue(s, T, b); if (v > bv) { bv = v; best = [b, T]; } }
        if (!best) return mv({ kind: 'pass' });
        this.plan = { seat: s, trump: best[1] };
        return mv({ kind: 'bid', bid: best[0] });
      }
      if (this.need === 'trumps' && this.plan && this.plan.seat === s && !this.rollout) return mv({ kind: 'trumps', suit: this.plan.trump });
      if (this.need === 'bid') {
        const [, v] = this.bestTrump(hand), jit = (Math.random() - 0.5) * pick(1.4, 0.5, 0.15);
        const entrada = pick(7.8, 7.0, 6.6) + jit, solo = pick(14, 12.2, 11.6) + jit;
        if (v >= solo && this.bid < 2) return mv({ kind: 'bid', bid: 2 });
        if (v >= entrada && this.bid < 1) return mv({ kind: 'bid', bid: 1 });
        return mv({ kind: 'pass' });
      }
      if (this.need === 'trumps') return mv({ kind: 'trumps', suit: this.bestTrump(hand)[0] });
      if (this.need === 'exchange') {
        const T = this.trump, max = Math.min(this.talon.length, 9), defender = s !== this.ombre;
        // The Ombre throws everything but trumps and kings; a defender keeps a little of the talon for its partner.
        const cap = defender && this.exchangers.length ? Math.min(max, Math.ceil(this.talon.length / 2)) : max;
        const out = hand.filter(c => this.keepValue(c, T) < (defender ? 6 : 6)).sort((a, b) => this.keepValue(a, T) - this.keepValue(b, T) || this.power(a, T) - this.power(b, T)).slice(0, cap);
        return out.map(card => ({ pl: 1, seat: s, kind: 'mark', card })).concat([{ pl: 1, seat: s, kind: 'exchange', cards: out }]);
      }
      const ms = this.legalCards(hand);
      if (ms.length === 1 || (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.35)) return mv({ kind: 'play', card: ms[(Math.random() * ms.length) | 0] });
      if (LEVEL.name === 'sharp' && !this.rollout) return mv({ kind: 'play', card: this.sample(s, ms) });
      return mv({ kind: 'play', card: this.choose(s, ms) });
    },
    // What a bid is worth to its maker on average: the unseen cards dealt at random, the exchange and the play
    // made with Fair's judgement.
    bidValue(s, T, b) {
      const pool = OM_PACK.filter(c => !this.hands[s].includes(c)), N = 14; let total = 0;
      for (let k = 0; k < N; k++) {
        const d = pool.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
        const hands = [[], [], []]; hands[s] = this.hands[s].slice(); let at = 0;
        for (const o of [(s + 1) % 3, (s + 2) % 3]) { hands[o] = d.slice(at, at + 9); at += 9; }
        const w = Object.create(OMBRE);
        Object.assign(w, { rollout: true, trump: T, ombre: s, bid: b, forehand: this.forehand, hands, talon: d.slice(at), discards: [[], [], []], marked: [], passed: [false, false, false], trick: [], tricks: [0, 0, 0], played: [], nTricks: 0, bank: [0, 0, 0], deals: 0, variant: '12', notes: [], exchangers: [] });
        w.sortAll(); w.startExchange();
        let guard = 0;
        while (w.nTricks < 9 && guard++ < 200) for (const m of w.aiPlan()) w.apply(m);
        total += w.bank[s];
      }
      return total / N;
    },
    /* Sharp in play: share out the cards it cannot see (the others' hands, from everything not in its own hand
     * or played) at random many times, play each deal out with Fair's judgement, and pick the card that does
     * best on average for its own counters. */
    sample(s, ms) {
      const known = new Set(this.played.concat(this.hands[s])), pool = OM_PACK.filter(c => !known.has(c));
      const others = [(s + 1) % 3, (s + 2) % 3], tally = new Map(ms.map(c => [c, 0])), N = 40;
      for (let k = 0; k < N; k++) {
        const d = pool.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
        const hands = this.hands.map(h => h.slice()); let at = 0;
        for (const o of others) { hands[o] = d.slice(at, at + this.hands[o].length); at += this.hands[o].length; }
        for (const c of ms) {
          const w = Object.create(OMBRE);
          Object.assign(w, { rollout: true, trump: this.trump, ombre: this.ombre, bid: this.bid, forehand: this.forehand, hands: hands.map(h => h.slice()), trick: this.trick.map(t => ({ ...t })), tricks: this.tricks.slice(), played: this.played.slice(), nTricks: this.nTricks, toMove: s, need: 'play', bank: [0, 0, 0], deals: 0, variant: '12', notes: [] });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0;
          while (w.nTricks < 9 && guard++ < 40) w.apply(w.aiPlan()[0]);
          tally.set(c, tally.get(c) + w.bank[s]);
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
    choose(s, ms) {
      const T = this.trump, o = this.ombre, gone = new Set(this.played.concat(this.hands[s]));
      const low = a => a.reduce((x, y) => (this.power(y) < this.power(x) ? y : x)), high = a => a.reduce((x, y) => (this.power(y) > this.power(x) ? y : x));
      const master = c => !OM_PACK.some(x => !gone.has(x) && x !== c && this.suitOf(x) === this.suitOf(c) && this.power(x) > this.power(c));
      const trumps = ms.filter(c => this.isTrump(c)), plain = ms.filter(c => !this.isTrump(c));
      if (!this.trick.length) {
        if (s === o) {
          const out = OM_PACK.some(x => !gone.has(x) && this.isTrump(x));
          if (trumps.length && out && master(high(trumps))) return high(trumps); // draw trumps with a sure winner
          const sure = plain.filter(master); if (sure.length) return sure[0];
          if (trumps.length >= 3 && out) return high(trumps);
          return plain.length ? low(plain) : low(trumps);
        }
        const sure = plain.filter(master); if (sure.length) return sure[0];
        return plain.length ? low(plain) : low(ms);
      }
      const b = this.best(), last = this.trick.length === 2, winners = ms.filter(c => this.beats(c, b.card));
      if (s !== o && b.seat !== o && (last || master(b.card) || this.trick.length === 2)) return low(plain.length && ms.some(c => !this.isTrump(c)) ? ms.filter(c => !this.isTrump(c)) : ms); // the other defender holds it
      if (winners.length) {
        if (last) return low(winners);
        const sure = winners.filter(master); if (sure.length) return low(sure);
        return low(winners);
      }
      return low(ms);
    },
  };

  /* -------------------------------------------------------------- Conquian
   * The Mexican game (first named in 1857) from which the rummies grew, two-handed in its Anglo-American form.
   * A 40-card French pack: ace to seven and the jack, queen and king of each suit, numbered suit * 13 + rank
   * (rank 0 the ace). In a run the ace is low and the seven goes next to the jack. Ten cards each; one card at a
   * time lies face up in the centre, and only that card can bring a meld down: you must use it, with cards from
   * your hand, or turn it down. You go out by melding all eleven: your ten and the centre card. */
  const CQ_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const CQ_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', '', '', '', 'jack', 'queen', 'king'];
  const CQ_RANKS = [0, 1, 2, 3, 4, 5, 6, 10, 11, 12];
  const CQ_PACK = []; for (let su = 0; su < 4; su++) for (const r of CQ_RANKS) CQ_PACK.push(su * 13 + r);
  const cqSuit = c => (c / 13) | 0, cqRank = c => c % 13, cqSeq = c => CQ_RANKS.indexOf(cqRank(c)); // 0-9, the seven and jack adjacent
  const cqName = c => `${CQ_RANK[cqRank(c)]} of ${CQ_SUIT[cqSuit(c)]}`;
  // Short names in words, so the Pack switch can translate them: 'six of hearts', '5-6-7 of hearts',
  // 'kings of spades, hearts and clubs'.
  const CQ_SHORT = ['ace', '2', '3', '4', '5', '6', '7', '', '', '', 'jack', 'queen', 'king'];
  const CQ_PLURAL = ['aces', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', '', '', '', 'jacks', 'queens', 'kings'];
  const cqAnd = a => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const cqShort = c => `${CQ_SHORT[cqRank(c)]} of ${CQ_SUIT[cqSuit(c)]}`;
  const cqList = cs => {
    if (cs.length === 1) return 'the ' + cqShort(cs[0]);
    if (cs.every(c => cqRank(c) === cqRank(cs[0]))) return `the ${CQ_PLURAL[cqRank(cs[0])]} of ${cqAnd(cs.map(c => CQ_SUIT[cqSuit(c)]))}`;
    if (cs.every(c => cqSuit(c) === cqSuit(cs[0]))) return `the ${cs.slice().sort((a, b) => cqSeq(a) - cqSeq(b)).map(c => CQ_SHORT[cqRank(c)]).join('-')} of ${CQ_SUIT[cqSuit(cs[0])]}`;
    return cqAnd(cs.map(c => 'the ' + cqShort(c)));
  };
  // Is this a meld? A set of three or four of a rank, or a run of three to eight in one suit.
  function cqMeld(cs) {
    if (cs.length < 3) return null;
    if (cs.every(c => cqRank(c) === cqRank(cs[0]))) return cs.length <= 4 ? 'set' : null;
    if (cs.length > 8 || !cs.every(c => cqSuit(c) === cqSuit(cs[0]))) return null;
    const q = cs.map(cqSeq).sort((a, b) => a - b);
    return q.every((x, i) => !i || x === q[i - 1] + 1) ? 'run' : null;
  }
  const cqSort = cs => cs.slice().sort((a, b) => (cqMeld(cs) === 'run' ? cqSeq(a) - cqSeq(b) : cqSuit(a) - cqSuit(b)));
  const CONQUIAN = {
    id: 'conquian', name: 'Conquian', dice: false, first: 0, cardName: c => cqName(c),
    variants: [{ id: '1', label: 'One hand' }, { id: '3', label: 'First to 3' }], variant: '3', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '1' ? '1' : '3'; },
    get target() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Two players, a 40-card pack: ace to seven and the jack, queen and king. Ten cards each; the rest are the stock. A set is three or four cards of a rank; a run is three to eight in a row in one suit, with the ace low and the seven next to the jack (6-7-J is a run, Q-K-A is not).',
      'One card at a time lies face up in the centre. On your turn you may use it: meld it with cards from your hand (a new set or run, or added to one of yours), lay off any other cards that fit your melds, then discard a card face up, which becomes the centre card for the other player.',
      'Or turn it down: it goes face down out of play, and you turn up the top card of the stock. You may use that card the same way, or pass it, and it becomes the centre card for the other player.',
      'A card that fits one of your melds by itself, with no help from your hand, cannot be turned down: the other player forces it on you. You can only meld when you take the centre card.',
      'Go out by melding all eleven cards, your ten and the centre card, leaving nothing to discard: you win the hand. If the stock runs out first, the hand is drawn. The first to win three hands (or a single hand) wins the game.'
    ],
    source: 'Anglo-American two-handed Conquian after pagat.com, which follows R. F. Foster\'s Complete Hoyle (1897). Forcing, an option for the other player in the old game, always happens here.',
    init() { this.wins = [0, 0]; this.over = null; this.decided = null; this.dealer = 1; this.hand = 0; this.notes = []; this.deal(); },
    deal() {
      const d = CQ_PACK.slice();
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = [[], []];
      for (let k = 0; k < 20; k++) this.hands[(this.dealer + 1 + k) % 2].push(d[k]);
      this.stock = d.slice(20); this.dead = []; this.melds = [[], []];
      this.toMove = 1 - this.dealer; this.centre = this.stock.pop(); this.fresh = true; this.from = 'stock';
      this.stage = 'centre'; this.hand++; this.notes = []; this.sortAll();
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => cqSeq(a) - cqSeq(b) || cqSuit(a) - cqSuit(b))); },
    who(pl) { return pl ? 'The Scribe' : 'You'; },
    // Where a single card fits one of a player's melds on its own.
    fits(pl, c) { return this.melds[pl].map((m, i) => (cqMeld(m.concat(c)) ? i : -1)).filter(i => i >= 0); },
    // Every way to bring the centre card down: a new meld with hand cards, or added (with any hand cards it
    // needs to join up) to a meld already down.
    options(pl, c = this.centre) {
      const h = this.hands[pl], out = [], seen = new Set();
      const add = (into, cards) => { const key = into + ':' + cards.slice().sort((a, b) => a - b).join(','); if (seen.has(key)) return; seen.add(key); out.push({ into, cards }); };
      const same = h.filter(x => cqRank(x) === cqRank(c));
      for (let i = 0; i < same.length; i++) for (let j = i + 1; j < same.length; j++) { add(-1, [same[i], same[j]]); for (let k = j + 1; k < same.length; k++) add(-1, [same[i], same[j], same[k]]); }
      const suit = h.filter(x => cqSuit(x) === cqSuit(c)), at = new Map(suit.map(x => [cqSeq(x), x])), q = cqSeq(c);
      for (let lo = Math.max(0, q - 7); lo <= q; lo++) for (let hi = q; hi <= Math.min(9, lo + 7); hi++) {
        if (hi - lo < 2) continue; const cards = [];
        let ok = true; for (let x = lo; x <= hi; x++) if (x !== q) { if (!at.has(x)) { ok = false; break; } cards.push(at.get(x)); }
        if (ok) add(-1, cards);
      }
      this.melds[pl].forEach((m, i) => {
        if (cqMeld(m.concat(c))) add(i, []);
        if (cqMeld(m) !== 'run' || cqSuit(m[0]) !== cqSuit(c)) return;
        const qs = m.map(cqSeq), lo = Math.min(...qs), hi = Math.max(...qs);
        const gap = q > hi ? Array.from({ length: q - hi - 1 }, (_, k) => hi + 1 + k) : q < lo ? Array.from({ length: lo - q - 1 }, (_, k) => q + 1 + k) : [];
        if (gap.length && gap.every(x => at.has(x)) && cqMeld(m.concat(c, gap.map(x => at.get(x))))) add(i, gap.map(x => at.get(x)));
      });
      return out;
    },
    // Hand cards that fit a meld on their own, after the centre card has come down.
    layoffs(pl) { const out = []; for (const x of this.hands[pl]) for (const i of this.fits(pl, x)) out.push({ card: x, into: i }); return out; },
    forced(pl) { return !this.fresh && this.fits(pl, this.centre).length > 0; },
    label(pl, o) {
      if (o.into < 0) return `Meld ${cqList(cqSort(o.cards.concat(this.centre)))}`;
      return `Add ${cqList(cqSort(o.cards.concat(this.centre)))} to ${cqList(cqSort(this.melds[pl][o.into]))}`.replace('Add the ', 'Add the ');
    },
    prompt0(p = 0) { // p: the seat it is for (online, either)
      const c = this.centre === null ? '' : cqName(this.centre);
      switch (this.stage) {
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
        case 'lay': return 'Lay off any card that fits one of your melds, or discard a card: click it.';
        default:
          if (this.forced(p)) return `The ${c} fits one of your melds by itself, so you must take it.`;
          if (!this.options(p).length) return `The centre card is the ${c}. You cannot use it: ${this.fresh ? 'pass it to the Scribe' : 'turn it down and turn up a new card'}.`;
          return `The centre card is the ${c}. Meld it with cards from your hand, or ${this.fresh ? 'pass it' : 'turn it down'}.`;
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      if (this.toMove !== pl) return [];
      if (this.stage === 'lay') {
        return this.layoffs(pl).map(o => ({ pl, kind: 'lay', card: o.card, into: o.into, label: `Lay off the ${cqShort(o.card)} on ${cqList(cqSort(this.melds[pl][o.into]))}` }))
          .concat(this.hands[pl].map(card => ({ pl, kind: 'discard', card })));
      }
      const out = this.options(pl).map(o => ({ pl, kind: 'meld', into: o.into, cards: o.cards, label: this.label(pl, o) }));
      if (!this.forced(pl)) out.push(this.fresh ? { pl, kind: 'pass', label: 'Pass it' } : { pl, kind: 'turn', label: this.stock.length ? 'Turn it down' : 'Turn it down (the stock is empty: a draw)' });
      return out;
    },
    apply(m) {
      const pl = m.pl, events = [], Y = !pl;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = 1 - this.dealer; this.deal();
        return { note: `${this.dealer ? 'The Scribe deals; you turn up the first card.' : 'You deal; the Scribe turns up the first card.'}`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'meld') {
        const h = this.hands[pl], c = this.centre;
        m.cards.forEach(x => h.splice(h.indexOf(x), 1));
        if (m.into < 0) this.melds[pl].push(cqSort(m.cards.concat(c)));
        else this.melds[pl][m.into] = cqSort(this.melds[pl][m.into].concat(m.cards, c));
        this.centre = null;
        events.push({ type: 'meld', pl, card: c, cards: m.cards, into: m.into });
        if (!h.length) return { note: `${this.who(pl)} ${Y ? 'meld' : 'melds'} the ${cqName(c)}. ` + this.goOut(pl), events };
        this.stage = 'lay';
        return { note: `${this.who(pl)} ${Y ? 'meld' : 'melds'} the ${cqName(c)}${m.cards.length ? ' with ' + cqList(m.cards) : ''}.`, events };
      }
      if (m.kind === 'lay') {
        const h = this.hands[pl]; h.splice(h.indexOf(m.card), 1);
        this.melds[pl][m.into] = cqSort(this.melds[pl][m.into].concat(m.card));
        events.push({ type: 'lay', pl, card: m.card, into: m.into });
        if (!h.length) return { note: this.goOut(pl), events };
        return { note: '', events };
      }
      if (m.kind === 'discard') {
        const h = this.hands[pl]; h.splice(h.indexOf(m.card), 1);
        this.centre = m.card; this.fresh = false; this.from = 'discard'; this.stage = 'centre'; this.toMove = 1 - pl;
        events.push({ type: 'discard', pl, card: m.card });
        return { note: `${this.who(pl)} ${Y ? 'discard' : 'discards'} the ${cqName(m.card)}.`, events };
      }
      if (m.kind === 'turn') { // turn the centre card down and turn up a new one
        this.dead.push(this.centre); events.push({ type: 'dead', card: this.centre });
        if (!this.stock.length) return { note: this.drawn(), events };
        this.centre = this.stock.pop(); this.fresh = true; this.from = 'stock';
        events.push({ type: 'turnup', card: this.centre });
        return { note: `${this.who(pl)} ${Y ? 'turn' : 'turns'} it down and ${Y ? 'turn' : 'turns'} up the ${cqName(this.centre)}.`, events };
      }
      // pass: the card a player turned up goes to the other player
      this.fresh = false; this.from = 'pass'; this.toMove = 1 - pl;
      events.push({ type: 'pass', pl });
      return { note: `${this.who(pl)} ${Y ? 'pass' : 'passes'} the ${cqName(this.centre)}.`, events };
    },
    goOut(pl) {
      this.wins[pl]++;
      const t = `${this.who(pl)} ${pl ? 'goes' : 'go'} out with all eleven cards melded and ${pl ? 'wins' : 'win'} the hand. Hands: you ${this.wins[0]}, the Scribe ${this.wins[1]}.`;
      return this.endHand(t, pl);
    },
    drawn() { return this.endHand(`The stock is empty and the centre card is no use: the hand is drawn. Hands: you ${this.wins[0]}, the Scribe ${this.wins[1]}.`, -1); },
    endHand(t, w) {
      this.notes = [t]; this.stage = 'next'; this.toMove = 0; this.centre = null;
      if (w >= 0 && this.wins[w] >= this.target) this.decided = { winner: w, title: w ? 'The Scribe wins' : 'You win', text: `${this.wins[0]} hand${this.wins[0] === 1 ? '' : 's'} to ${this.wins[1]}, after ${this.hand} hand${this.hand > 1 ? 's' : ''}.` };
      return t;
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. A hand card's use: how many others of its rank, and of its suit nearby, it could meld with.
     * It takes the centre card when that brings the most cards down (or when forced), lays off whatever fits,
     * and discards the card it can least use, avoiding (at Fair and Sharp) one that fits the other's melds. */
    use(pl, x, hand = this.hands[pl]) {
      let v = 0;
      for (const y of hand) { if (y === x) continue; if (cqRank(y) === cqRank(x)) v += 1; else if (cqSuit(y) === cqSuit(x)) { const d = Math.abs(cqSeq(y) - cqSeq(x)); if (d === 1) v += 1.1; else if (d === 2) v += 0.5; } }
      return v + this.fits(pl, x).length * 2;
    },
    aiPlan(pl = 1) {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const ms = this.legal(pl);
      if (this.stage === 'lay') {
        const lay = ms.find(m => m.kind === 'lay'); if (lay) return [lay];
        const disc = ms.filter(m => m.kind === 'discard');
        if (LEVEL.name === 'gentle' && Math.random() < 0.35) return [disc[(Math.random() * disc.length) | 0]];
        const risk = c => (LEVEL.name !== 'gentle' && this.fits(1 - pl, c).length ? 3 : 0);
        return [disc.reduce((a, b) => (this.use(pl, b.card) + risk(b.card) + Math.random() * pick(1.5, 0.4, 0.1) < this.use(pl, a.card) + risk(a.card) ? b : a))];
      }
      const melds = ms.filter(m => m.kind === 'meld');
      if (melds.length) {
        // Prefer the meld that brings most cards down while keeping the rest of the hand useful.
        const score = m => { const rest = this.hands[pl].filter(x => !m.cards.includes(x)); return m.cards.length + 1 + rest.reduce((t, x) => t + this.use(pl, x, rest), 0) * 0.15 + (rest.length === 0 ? 50 : 0); };
        const best = melds.reduce((a, b) => (score(b) > score(a) ? b : a));
        if (LEVEL.name !== 'gentle' || Math.random() < 0.8) return [best];
      }
      return [ms.find(m => m.kind !== 'meld') || melds[0]];
    },
  };

  /* --------------------------------------------------------------- Cassino
   * The English fishing game, first in print in 1792. A full French pack, numbered suit * 13 + rank (rank 0 the
   * ace, 1-9 the two to the ten, 10-12 jack, queen, king); spades, hearts, diamonds, clubs. Number cards count
   * their pips, the ace 1; court cards count nothing and pair only one at a time. The table holds items: a loose
   * card, a build (cards that add up to a value, which can still be raised) or a multiple build (cards that
   * each make the same value, which can't). Every build has an owner, the last player to make or raise it. */
  const CA_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const CA_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const caSuit = c => (c / 13) | 0, caRank = c => c % 13, caFace = c => caRank(c) >= 10, caVal = c => (caFace(c) ? 0 : caRank(c) + 1);
  const CA_BIG = 2 * 13 + 9, CA_LITTLE = 1; // the ten of diamonds and the two of spades
  const caName = c => `${CA_RANK[caRank(c)]} of ${CA_SUIT[caSuit(c)]}`;
  const caShort = c => `${['ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'][caRank(c)]} of ${CA_SUIT[caSuit(c)]}`; // in words, for the Pack switch
  const CASSINO = {
    ...PLAYERS, maxPlayers: 4,
    id: 'cassino', name: 'Cassino', dice: false, first: 0, cardName: c => caName(c),
    variants: [{ id: 'plain', label: 'No sweeps' }, { id: 'sweeps', label: 'With sweeps' }], variant: 'plain', variantLabel: 'Sweeps',
    setVariant(id) { this.variant = id === 'sweeps' ? 'sweeps' : 'plain'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Two players, a full pack. Four cards each and four face up on the table; when both hands are empty, four more each, until the pack is used up. Each turn, play one card from your hand.',
      'Take: a card takes every table card of its rank (a court card only one at a time), every build of its value, and any sets of number cards that add up to it: a 9 takes a 4 and a 5. Aces count 1; court cards count nothing and only pair.',
      'Build: put a card on a table card or build so the total is the value of another card you hold (a 3 on a 5 to build 8, holding an 8), or on one of the same value to make a multiple build of that value. Either player may take a build with a card of its value; a plain build can be raised by anyone holding the new total, a multiple build cannot. While you own a build you may not trail.',
      'Trail: lay your card face up on the table. When the pack is spent, the last player to take anything takes what is left on the table.',
      'Each deal scores 11: most cards 3, most spades 1, big cassino (the ten of diamonds) 2, little cassino (the two of spades) 1, and each ace 1; with sweeps, 1 more for clearing the table. The first to 21 at the end of a deal wins.',
      'Three can play, each for themselves, and four in partnerships, partners across the table (you and North against West and East), their takings counted together. Choose how many in Options.'
    ],
    source: 'Two-handed Cassino as in the Hoyles that followed Robert Long\'s rules of 1792, after Wikipedia\'s Cassino and pagat.com. A player who owns a build may not trail, as Hoyle recommends; combining a build with loose cards is left out.',
    /* Two to four players, in turn to the left; four play in partnerships, seats 0 and 2 against 1 and 3. Takings
     * and points are kept by side (one side per player below four). */
    init() {
      const n = this.n = this.playerCount();
      this.colours = n === 2 ? ['South', 'North'] : n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n;
      this.total = Array(this.sides).fill(0); this.over = null; this.decided = null; this.dealer = n - 1; this.deals = 0; this.notes = []; this.deal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    deal() {
      const d = Array.from({ length: 52 }, (_, i) => i), n = this.n || 2;
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.pack = d; this.hands = Array.from({ length: n }, () => []); this.table = []; this.piles = Array.from({ length: n }, () => []);
      this.sweeps = Array(this.sides || 2).fill(0); this.lastTaker = -1; this.nid = 0;
      this.dealHands(); for (let k = 0; k < 4; k++) this.table.push(this.loose(this.pack.pop()));
      this.toMove = (this.dealer + 1) % n; this.stage = 'pick'; this.picked = null; this.deals++; this.notes = [];
    },
    dealHands() { const n = this.hands.length; for (let k = 0; k < 4; k++) for (let j = 1; j <= n; j++) this.hands[(this.dealer + j) % n].push(this.pack.pop()); this.hands.forEach(h => h.sort((a, b) => caRank(a) - caRank(b) || a - b)); },
    loose(c) { return { id: this.nid++, cards: [c], kind: 'card', value: caVal(c), owner: -1 }; },
    who(pl) { return this.names ? this.names[pl] : pl ? 'The Scribe' : 'You'; },
    itemName(t) { return t.kind === 'card' ? 'the ' + caShort(t.cards[0]) : t.kind === 'multi' ? `the build of ${t.value}s` : `the build of ${t.value}`; },
    owns(pl) { return this.table.some(t => t.kind !== 'card' && t.owner === pl); },
    holds(pl, v, not) { return this.hands[pl].some(x => x !== not && !caFace(x) && caVal(x) === v); },
    // What a card takes: its pairs and builds, and the largest set of disjoint sums of loose number cards.
    capture(c) {
      if (caFace(c)) { const t = this.table.find(x => x.kind === 'card' && caRank(x.cards[0]) === caRank(c)); return t ? [t] : []; }
      const v = caVal(c), take = this.table.filter(t => t.value === v && (t.kind !== 'card' || !caFace(t.cards[0])));
      const rest = this.table.filter(t => t.kind === 'card' && !caFace(t.cards[0]) && t.value < v && !take.includes(t));
      let best = [];
      const go = (pool, chosen) => { // pick sums greedily from the smallest card up, keeping the largest packing
        if (chosen.length > best.length) best = chosen.slice();
        if (!pool.length) return;
        const [first, ...others] = pool;
        const sums = [];
        const find = (i, sum, set) => { if (sum === v && set.length >= 2) { sums.push(set.slice()); return; } if (sum >= v) return; for (let j = i; j < others.length; j++) { set.push(others[j]); find(j + 1, sum + others[j].value, set); set.pop(); } };
        find(0, first.value, [first]);
        for (const s of sums) go(others.filter(t => !s.includes(t)), chosen.concat(s));
        go(others, chosen);
      };
      go(rest, []);
      return take.concat(best);
    },
    // Every play for one card from hand.
    plays(pl, c) {
      const out = [], v = caVal(c), cap = this.capture(c);
      if (cap.length) out.push({ pl, kind: 'take', card: c, items: cap.map(t => t.id), label: `Take ${cap.map(t => this.itemName(t)).join(', ')} with the ${caShort(c)}` });
      if (!caFace(c)) for (const t of this.table) {
        if (t.kind === 'card' && caFace(t.cards[0])) continue;
        const nv = t.value + v;
        if (t.kind !== 'multi' && nv <= 10 && this.holds(pl, nv, c)) out.push({ pl, kind: 'build', card: c, item: t.id, value: nv, label: `Build ${nv}: the ${caShort(c)} on ${this.itemName(t)}` });
        if (t.value === v && this.holds(pl, v, c)) out.push({ pl, kind: 'multi', card: c, item: t.id, value: v, label: `Build ${v}s: the ${caShort(c)} on ${this.itemName(t)}` });
      }
      if (!this.owns(pl)) out.push({ pl, kind: 'trail', card: c, label: `Trail the ${caShort(c)}` });
      return out;
    },
    prompt0(p = 0) { // p: the seat it is for (online, either)
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'how') return `What will the ${caName(this.picked)} do?`;
      return this.owns(p) ? 'You own a build, so you may not trail: take, build or raise. Pick a card.' : 'Pick a card to play: to take, to build or to trail.';
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === this.toMove ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      if (this.toMove !== pl) return [];
      if (this.stage === 'how') return this.plays(pl, this.picked).concat([{ pl, kind: 'back', label: 'Another card' }]);
      const out = [];
      for (const c of this.hands[pl]) {
        const ps = this.plays(pl, c);
        if (ps.length === 1) out.push(Object.assign({}, ps[0], { label: undefined, one: true }));
        else if (ps.length) out.push({ pl, kind: 'pick', card: c });
      }
      // A build owned with no card left to take it: trailing is allowed again rather than leave no play.
      if (!out.length) return this.hands[pl].map(c => ({ pl, kind: 'trail', card: c, one: true }));
      return out;
    },
    apply(m) {
      const pl = m.pl, events = [], Y = this.who(pl) === 'You', n = this.hands.length;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % n; this.deal();
        const note = n === 2 && !this.names ? `${this.dealer ? 'The Scribe deals; you play first.' : 'You deal; the Scribe plays first.'}` : `${this.who(this.dealer)} ${this.v(this.dealer, 'deal')}; ${this.whom(this.toMove)} ${this.v(this.toMove, 'play')} first.`;
        return { note, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'pick') { this.picked = m.card; this.stage = 'how'; return { note: '', events: [{ type: 'pick', card: m.card }] }; }
      if (m.kind === 'back') { this.picked = null; this.stage = 'pick'; return { note: '', events: [{ type: 'pick', card: null }] }; }
      const h = this.hands[pl], c = m.card; h.splice(h.indexOf(c), 1);
      this.picked = null; this.stage = 'pick';
      let note;
      if (m.kind === 'take') {
        const got = this.table.filter(t => m.items.includes(t.id)), cards = [c, ...got.flatMap(t => t.cards)];
        this.table = this.table.filter(t => !m.items.includes(t.id));
        this.piles[pl].push(...cards); this.lastTaker = pl;
        const last = !this.pack.length && this.hands.every(x => !x.length);
        const sweep = !this.table.length && !last && this.variant === 'sweeps';
        if (sweep) this.sweeps[this.sideOf(pl)]++;
        events.push({ type: 'take', pl, card: c, cards: got.flatMap(t => t.cards), sweep });
        note = `${this.who(pl)} ${Y ? 'take' : 'takes'} ${got.map(t => this.itemName(t)).join(', ')} with the ${caName(c)}${sweep ? ': a sweep!' : '.'}`;
      } else if (m.kind === 'build' || m.kind === 'multi') {
        const t = this.table.find(x => x.id === m.item);
        t.cards.push(c); t.kind = m.kind === 'multi' ? 'multi' : 'build'; t.value = m.value; t.owner = pl;
        events.push({ type: 'build', pl, card: c, item: t.id });
        note = `${this.who(pl)} ${Y ? 'build' : 'builds'} ${m.kind === 'multi' ? m.value + 's' : m.value}.`;
      } else {
        const t = this.loose(c); this.table.push(t);
        events.push({ type: 'trail', pl, card: c });
        note = `${this.who(pl)} ${Y ? 'trail' : 'trails'} the ${caName(c)}.`;
      }
      this.toMove = (pl + 1) % n;
      if (this.hands.every(x => !x.length)) {
        if (this.pack.length) { this.dealHands(); events.push({ type: 'deal4' }); this.toMove = (this.dealer + 1) % n; note += ` Four more cards each${this.pack.length ? '' : ', the last of the pack'}.`; }
        else note += ' ' + this.endDeal(events);
      }
      return { note, events };
    },
    endDeal(events) {
      const notes = [];
      if (this.table.length && this.lastTaker >= 0) {
        const cards = this.table.flatMap(t => t.cards); this.piles[this.lastTaker].push(...cards); this.table = [];
        events.push({ type: 'sweepUp', pl: this.lastTaker, cards });
        notes.push(`${this.who(this.lastTaker)} took last, and ${this.v(this.lastTaker, 'take')} what is left.`);
      }
      const S = this.sides, sides = Array.from({ length: S }, (_, t) => t), two = S === 2 && this.hands.length === 2 && !this.names;
      const P = sides.map(t => this.piles.filter((_, s) => this.sideOf(s) === t).flat()), pts = Array(S).fill(0), why = sides.map(() => []);
      const most = (f, n, what) => { const v = P.map(f), top = Math.max(...v), at = sides.filter(t => v[t] === top); if (at.length === 1) { pts[at[0]] += n; why[at[0]].push(what); } };
      most(p => p.length, 3, 'cards'); most(p => p.filter(c => caSuit(c) === 0).length, 1, 'spades');
      for (const t of sides) {
        if (P[t].includes(CA_BIG)) { pts[t] += 2; why[t].push('big cassino'); }
        if (P[t].includes(CA_LITTLE)) { pts[t] += 1; why[t].push('little cassino'); }
        const aces = P[t].filter(c => caRank(c) === 0).length; if (aces) { pts[t] += aces; why[t].push(aces + (aces > 1 ? ' aces' : ' ace')); }
        if (this.sweeps[t]) { pts[t] += this.sweeps[t]; why[t].push(this.sweeps[t] + (this.sweeps[t] > 1 ? ' sweeps' : ' sweep')); }
        this.total[t] += pts[t];
      }
      const said = t => `${pts[t]}${why[t].length ? ' (' + why[t].join(', ') + ')' : ''}`;
      if (two) notes.push(`You score ${said(0)}; the Scribe ${said(1)}. Total: ${this.total[0]} to ${this.total[1]}.`);
      else notes.push(`${sides.map(t => `${this.sideName(t, !t)} ${this.n === 4 || this.v(t, 'score') === 'score' ? 'score' : 'scores'} ${said(t)}`).join('; ')}. Total: ${sides.map(t => `${this.sideName(t)} ${this.total[t]}`).join(', ')}.`);
      const top = Math.max(...this.total), lead = sides.filter(t => this.total[t] === top);
      if (top >= 21 && lead.length === 1) {
        const w = lead[0];
        this.decided = two ? { winner: w, title: w ? 'The Scribe wins' : 'You win', text: `${this.total[0]} to ${this.total[1]}, after ${this.deals} deal${this.deals > 1 ? 's' : ''}.` }
          : { winner: w, seats: this.n === 4 ? [w, w + 2] : undefined, title: `${this.sideName(w, true)} ${this.n === 4 || this.v(w, 'win') === 'win' ? 'win' : 'wins'}`, text: `${top} points, after ${this.deals} deal${this.deals > 1 ? 's' : ''}: ${sides.map(t => `${this.sideName(t)} ${this.total[t]}`).join(', ')}.` };
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe weighs each play: what a take is worth (cards, spades, the cassinos, aces, a sweep), what a
     * build should bring next turn, and what a card left on the table could give away. Sharp also counts the
     * cards it has not seen to judge whether the other player can take what it leaves. */
    cardWorth(c) { return 0.25 + (caSuit(c) === 0 ? 0.3 : 0) + (caRank(c) === 0 ? 1 : 0) + (c === CA_BIG ? 2 : 0) + (c === CA_LITTLE ? 1 : 0); },
    aiPlan(pl = 1) {
      if (this.stage === 'next') return [{ pl, kind: 'next' }];
      const all = this.hands[pl].flatMap(c => this.plays(pl, c));
      // A build owned with no play left for any card in hand: legal then allows a trail (see legal), and so does the
      // Scribe, with the card worth least. (Rare, and only at a table of three or four: once in hundreds of deals.)
      if (!all.length) { const trails = this.legal(pl); return trails.length ? [trails.reduce((a, b) => (this.cardWorth(b.card) < this.cardWorth(a.card) ? b : a))] : []; }
      if (LEVEL.name === 'gentle' && Math.random() < 0.35) { const takes = all.filter(m => m.kind === 'take'); const pool = takes.length && Math.random() < 0.7 ? takes : all; return this.asPlan(pool[(Math.random() * pool.length) | 0]); }
      const seen = new Set(this.hands[pl].concat(this.table.flatMap(t => t.cards), LEVEL.name === 'sharp' ? this.piles.flat() : []));
      const unseen = Array.from({ length: 52 }, (_, i) => i).filter(c => !seen.has(c)), oppN = this.hands[(pl + 1) % this.hands.length].length; // the next to play
      const chance = v => { const k = unseen.filter(c => !caFace(c) && caVal(c) === v).length; return 1 - Math.pow(1 - k / Math.max(1, unseen.length), Math.max(1, oppN)); };
      const score = m => {
        let s = 0;
        if (m.kind === 'take') {
          const got = this.table.filter(t => m.items.includes(t.id)).flatMap(t => t.cards);
          s += [m.card, ...got].reduce((t, c) => t + this.cardWorth(c), 0) + 1;
          if (got.length === this.table.flatMap(t => t.cards).length && this.variant === 'sweeps') s += 1.5;
        } else if (m.kind === 'build' || m.kind === 'multi') {
          const t = this.table.find(x => x.id === m.item), cards = [m.card, ...t.cards];
          s += cards.reduce((a, c) => a + this.cardWorth(c), 0) * 0.85 - chance(m.value) * cards.reduce((a, c) => a + this.cardWorth(c), 0) * 0.6 + 0.4;
        } else {
          s -= this.cardWorth(m.card) * 1.2 + (caFace(m.card) ? 0 : chance(caVal(m.card)) * 0.4) + (caVal(m.card) >= 6 ? 0.1 : 0);
        }
        return s + Math.random() * pick(1.2, 0.3, 0.05);
      };
      return this.asPlan(all.reduce((a, b) => (score(b) > score(a) ? b : a)));
    },
    // A play as the hall needs it: a card with one play is played at once, otherwise picked first.
    asPlan(m) { return this.plays(m.pl, m.card).length === 1 ? [Object.assign({}, m, { label: undefined, one: true })] : [{ pl: m.pl, kind: 'pick', card: m.card }, m]; },
  };

  /* ----------------------------------------------------------------- Hearts
   * The American game of the 1880s in its modern form, Black Lady: three to six players each for themselves,
   * four by default, seated as at Whist (0 you, South; 1 West; 2 North; 3 East; roundNames for other counts),
   * play to the left. With three, five or six, the low cards in HT_OUT come out so that the pack deals evenly. A full French pack numbered suit * 13 +
   * rank, rank 0 the ace, which ranks high; spades, hearts, diamonds, clubs. Every heart taken costs a point and
   * the queen of spades thirteen; the lowest score wins. */
  const HT_SEAT = ['You', 'West', 'North', 'East'];
  const HT_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const HT_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const htSuit = c => (c / 13) | 0, htRank = c => c % 13, htPow = c => (htRank(c) === 0 ? 13 : htRank(c)); // two 1 ... ace 13
  const HT_QS = 11, HT_2C = 3 * 13 + 1, HT_H = 1;
  const htName = c => `${HT_RANK[htRank(c)]} of ${HT_SUIT[htSuit(c)]}`;
  const htPoints = c => (c === HT_QS ? 13 : htSuit(c) === HT_H ? 1 : 0);
  const HT_PASS = ['left', 'right', 'across', 'none'], HT_PASS_ODD = ['left', 'right', 'none'];
  // The cards left out for each count: the two of diamonds at three; then the two of spades; then the threes.
  const HT_OUT = { 3: [2 * 13 + 1], 4: [], 5: [2 * 13 + 1, 1], 6: [2 * 13 + 1, 1, 2 * 13 + 2, 2] };
  const HEARTS = {
    id: 'hearts', name: 'Hearts', dice: false, cardName: htName, seats: 4, seatCounts: [3, 4, 5, 6], seatsDefault: 4,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; }, // a Scribe may open the bidding, or hold the two of clubs
    get SEATS() { return this.seats === 4 ? HT_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: HT_SUIT,
    variants: [{ id: '100', label: 'To 100' }, { id: '50', label: 'To 50' }], variant: '100', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '50' ? '50' : '100'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Four players, each for themselves: you against West, North and East, all played by the Scribe. Thirteen cards each. Before each hand, pass three cards: to the left, then the right, then across, then keep them, and round again. Three, five or six can play too (choose in Options): the two of diamonds comes out for three, seventeen cards each; the two of spades too for five, ten each; and the threes of diamonds and spades as well for six, eight each. With three or five there is no passing across. Click three cards, then pass them.',
      'Whoever holds the two of clubs leads it. Follow suit if you can; if you cannot, play any card. The highest card of the suit led wins the trick (aces high), and the winner leads next. There are no trumps.',
      'No heart and not the queen of spades may be played to the first trick, unless you have nothing else. Hearts may not be led until a heart has been played to a trick, unless you have only hearts.',
      'Each heart you take costs 1 point and the queen of spades 13. Take all thirteen hearts and the queen, shooting the moon, and every other player takes 26 instead.',
      'When anyone reaches 100 (or 50) at the end of a hand, the lowest score wins.'
    ],
    source: 'Hearts as usually played today, the Black Lady form with passing, the queen of spades and shooting the moon, after Wikipedia and pagat.com.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.score = Array(this.n).fill(0); this.over = null; this.decided = null; this.handNo = 0; this.notes = []; this.deal();
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    get per() { return (52 - HT_OUT[this.n].length) / this.n; }, // cards (and tricks) to a hand
    deal() {
      const n = this.n, out = HT_OUT[n], d = Array.from({ length: 52 }, (_, i) => i).filter(c => !out.includes(c)), per = this.per;
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = this.seatList().map(s => d.slice(s * per, s * per + per));
      const cycle = n % 2 ? HT_PASS_ODD : HT_PASS;
      this.pass = cycle[this.handNo % cycle.length]; this.handNo++;
      this.picks = this.hands.map(() => null); this.marked = []; this.received = this.hands.map(() => []);
      this.trick = []; this.taken = this.hands.map(() => []); this.played = []; this.lastTrick = null; this.nTricks = 0; this.broken = false;
      this.void = this.hands.map(() => [false, false, false, false]); this.notes = [];
      this.sortAll();
      if (this.pass === 'none') this.startPlay(); else { this.need = 'pass'; this.toMove = 0; }
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : [3, 2, 0, 1].indexOf(htSuit(a)) - [3, 2, 0, 1].indexOf(htSuit(b)) || htPow(a) - htPow(b)))); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    // A verb after who(s): "You take", "West takes".
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    target(s) { const n = this.n; return this.pass === 'left' ? (s + 1) % n : this.pass === 'right' ? (s + n - 1) % n : (s + n / 2) % n; },
    startPlay() {
      this.need = 'play'; this.toMove = this.hands.findIndex(h => h.includes(HT_2C)); this.leader = this.toMove;
    },
    best() { const led = htSuit(this.trick[0].card); let b = this.trick[0]; for (const t of this.trick) if (htSuit(t.card) === led && htPow(t.card) > htPow(b.card)) b = t; return b; },
    legalCards(s) {
      const h = this.hands[s];
      if (!this.trick.length) {
        if (this.nTricks === 0) return h.includes(HT_2C) ? [HT_2C] : h.slice();
        if (this.broken) return h.slice();
        const nonHearts = h.filter(c => htSuit(c) !== HT_H);
        return nonHearts.length ? nonHearts : h.slice();
      }
      const led = htSuit(this.trick[0].card), follow = h.filter(c => htSuit(c) === led);
      if (follow.length) return follow;
      if (this.nTricks === 0) { const clean = h.filter(c => !htPoints(c)); if (clean.length) return clean; }
      return h.slice();
    },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      const got = this.people && this.nTricks === 0 && !this.trick.length && this.need === 'play' && (this.received[me] || []).length ? `You received the ${this.received[me].map(htName).join(', the ')}. ` : '';
      switch (this.need) {
        case 'pass': return `Pass three cards ${this.pass === 'across' ? 'across' : `to the ${this.pass}`}, to ${this.who(this.target(me))}: click three cards, then pass them${this.marked.length ? ` (${this.marked.length} marked)` : ''}.`;
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
        default: {
          if (!this.trick.length) return got + (this.nTricks === 0 ? 'You hold the two of clubs: lead it.' : `Lead any card${this.broken ? '' : ', but not a heart: hearts are not broken yet'}.`);
          const led = htSuit(this.trick[0].card), can = this.hands[me].some(c => htSuit(c) === led);
          return got + (can ? `Follow with a ${HT_SUIT[led].slice(0, -1)}.` : `You have no ${HT_SUIT[led]}: play any card${this.nTricks === 0 ? ' except a heart or the queen of spades' : ''}.`);
        }
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.need === 'pass') {
        const out = this.hands[s].filter(c => this.marked.includes(c) || this.marked.length < 3).map(card => ({ pl, seat: s, kind: 'mark', card }));
        if (this.marked.length === 3) out.push({ pl, seat: s, kind: 'pass', cards: this.marked.slice(), label: 'Pass these three' });
        return out;
      }
      return this.legalCards(s).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      const events = [], s = m.seat;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: this.pass === 'none' ? 'No passing this hand.' : `This hand, three cards go ${this.pass === 'across' ? 'across' : 'to the ' + this.pass}.`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); events.push({ type: 'mark' }); return { note: '', events }; }
      if (m.kind === 'pass') {
        // Each person chooses in turn (online, the next person still to choose is asked); then the Scribes
        // choose theirs, and all four pass at once.
        this.picks[s] = m.cards.slice(); this.marked = [];
        const next = this.people ? this.seatList().find(k => this.people[k] && !this.picks[k]) : undefined;
        if (next !== undefined) { this.toMove = next; return { note: `${this.who(s)} ${this.v(s, 'choose', 'chooses')} three cards to pass.`, events: [{ type: 'mark' }] }; }
        for (const k of this.seatList()) if (!this.picks[k]) this.picks[k] = this.passChoice(k);
        for (const k of this.seatList()) { const t = this.target(k); this.picks[k].forEach(c => { this.hands[k].splice(this.hands[k].indexOf(c), 1); this.hands[t].push(c); }); this.received[t] = this.picks[k].slice(); }
        this.marked = []; this.sortAll(); this.startPlay();
        events.push({ type: 'passed' });
        if (this.people) return { note: 'The cards are passed.', events }; // each reads what they received in their own prompt
        return { note: `You pass three cards and receive the ${this.received[0].map(htName).join(', the ')}.`, events };
      }
      const hand = this.hands[s]; hand.splice(hand.indexOf(m.card), 1);
      if (this.trick.length && htSuit(m.card) !== htSuit(this.trick[0].card)) this.void[s][htSuit(this.trick[0].card)] = true;
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      let note = '';
      if (htSuit(m.card) === HT_H && !this.broken) { this.broken = true; note = 'Hearts are broken.'; }
      if (m.card === HT_QS) note = `${this.who(s)} ${this.v(s, 'play', 'plays')} the queen of spades!`;
      events.push({ type: 'play', seat: s, card: m.card });
      if (this.trick.length < this.n) { this.toMove = (s + 1) % this.n; return { note, events }; }
      const w = this.best().seat, cards = this.trick.map(t => t.card), pts = cards.reduce((t, c) => t + htPoints(c), 0);
      this.taken[w].push(...cards); this.nTricks++; this.lastTrick = { cards, winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick${pts ? `, and ${pts} point${pts > 1 ? 's' : ''}` : ''}.`];
      if (this.nTricks === this.per) this.endHand(notes);
      return { note: (note ? note + ' ' : '') + notes.join(' '), events };
    },
    endHand(notes) {
      const pts = this.taken.map(cs => cs.reduce((t, c) => t + htPoints(c), 0)), moon = pts.indexOf(26);
      const all = list => this.seatList().map(k => `${k === 0 && !this.people ? 'you' : this.who(k)} ${list[k]}`).join(', ');
      if (moon >= 0) { for (const k of this.seatList()) if (k !== moon) this.score[k] += 26; notes.push(`${this.who(moon)} ${this.v(moon, 'shoot', 'shoots')} the moon: everyone else takes 26!`); }
      else { pts.forEach((p, k) => { this.score[k] += p; }); notes.push(`This hand: ${all(pts)}.`); }
      notes.push(`Scores: ${all(this.score)}.`);
      if (Math.max(...this.score) >= this.limit) {
        const lo = Math.min(...this.score), winners = this.seatList().filter(k => this.score[k] === lo);
        // seats: the winning seats, for the players online, where "you" is each of them in turn.
        if (winners.length === 1) this.decided = { winner: winners[0] === 0 ? 0 : 1, seats: winners, title: isYou(this, winners[0]) ? 'You win, with the lowest score' : `${this.who(winners[0])} wins, with the lowest score`, text: `Final scores: ${all(this.score)}.` };
        else notes.push('The lowest scores are level: another hand.');
      }
      this.notes = notes.slice(); this.need = 'next'; this.toMove = 0;
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe passes the queen of spades (unless it holds enough spades to hide her), the ace and king of
     * spades, high hearts and the high cards of a short suit. In play it ducks under the winning card when the
     * trick carries points, wins tricks it can win cleanly to shed high cards, and when it cannot follow it
     * throws the queen of spades first, then its highest heart, then its highest card. Sharp deals the unseen
     * cards among the others many times and plays each hand out, to take as few points as it can. */
    passChoice(s) {
      const h = this.hands[s], spades = h.filter(c => htSuit(c) === 0), lowSpades = spades.filter(c => htPow(c) < 11).length;
      const danger = c => {
        if (c === HT_QS) return lowSpades >= 4 ? 2 : 30;
        if (htSuit(c) === 0 && htPow(c) > 11) return h.includes(HT_QS) || lowSpades >= 4 ? 3 : 20;
        if (htSuit(c) === HT_H) return htPow(c) + 2;
        const n = h.filter(x => htSuit(x) === htSuit(c)).length;
        return htPow(c) + (n <= 3 ? 6 - n : 0);
      };
      const noise = LEVEL.name === 'gentle' ? 8 : 0.5;
      return h.slice().sort((a, b) => danger(b) + Math.random() * noise - (danger(a) + Math.random() * noise)).slice(0, 3);
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      if (this.need === 'pass') { const cs = this.passChoice(0); return cs.map(card => ({ pl: 0, seat: 0, kind: 'mark', card })).concat([{ pl: 0, seat: 0, kind: 'pass', cards: cs }]); }
      const s = this.toMove, ms = this.legalCards(s), mv = card => [{ pl: 1, seat: s, kind: 'play', card }];
      if (ms.length === 1) return mv(ms[0]);
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.35) return mv(ms[(Math.random() * ms.length) | 0]);
      if (LEVEL.name === 'sharp' && !this.rollout) return mv(this.sample(s, ms));
      return mv(this.choose(s, ms));
    },
    choose(s, ms) {
      const hi = a => a.reduce((x, y) => (htPow(y) > htPow(x) ? y : x)), lo = a => a.reduce((x, y) => (htPow(y) < htPow(x) ? y : x));
      const gone = new Set(this.played.concat(this.hands[s]));
      if (!this.trick.length) {
        // Lead low; flush the queen with low spades when she is still out and not in hand.
        const qsOut = !gone.has(HT_QS), spades = ms.filter(c => htSuit(c) === 0 && htPow(c) < 11);
        if (qsOut && spades.length && !this.hands[s].some(c => htSuit(c) === 0 && htPow(c) >= 11)) return lo(spades);
        const safe = ms.filter(c => htSuit(c) !== HT_H && c !== HT_QS && !(htSuit(c) === 0 && htPow(c) > 11 && qsOut));
        return lo(safe.length ? safe : ms);
      }
      const led = htSuit(this.trick[0].card), b = this.best(), last = this.trick.length === this.n - 1;
      const pts = this.trick.reduce((t, x) => t + htPoints(x.card), 0);
      if (htSuit(ms[0]) === led) {
        const under = ms.filter(c => htPow(c) < htPow(b.card));
        if (led === 0 && ms.includes(HT_QS) && htPow(b.card) > 12) return HT_QS; // the king or ace is out in front: drop her on it
        if (under.length) return hi(under.filter(c => c !== HT_QS).length ? under.filter(c => c !== HT_QS) : under);
        if (last && !pts) return hi(ms.filter(c => c !== HT_QS).length ? ms.filter(c => c !== HT_QS) : ms); // a clean trick: win it with the highest
        return lo(ms.filter(c => c !== HT_QS).length ? ms.filter(c => c !== HT_QS) : ms);
      }
      if (ms.includes(HT_QS)) return HT_QS;
      const highSpades = ms.filter(c => htSuit(c) === 0 && htPow(c) > 11 && !gone.has(HT_QS));
      if (highSpades.length) return hi(highSpades);
      const hearts = ms.filter(c => htSuit(c) === HT_H);
      return hi(hearts.length ? hearts : ms);
    },
    sample(s, ms) {
      const n = this.n, known = new Set(this.played.concat(this.hands[s], this.received[s] || [], HT_OUT[n])), pool = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
      const tally = new Map(ms.map(c => [c, 0])), N = n > 4 ? 18 : 30, others = this.seatList().slice(1).map(k => (s + k) % n);
      for (let k = 0; k < N; k++) {
        const hands = this.hands.map(h => h.slice());
        // Deal the unseen cards to the others, keeping each one's known voids, and the cards passed to them where they went.
        let d = pool.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
        const mine = (this.picks && this.picks[s]) ? this.picks[s].filter(c => !this.played.includes(c)) : [];
        const tgt = this.pass !== 'none' && this.picks && this.picks[s] ? this.target(s) : -1;
        for (const o of others) hands[o] = o === tgt ? mine.slice() : [];
        d = d.filter(c => !mine.includes(c));
        for (const o of others) {
          const need = this.hands[o].length - hands[o].length;
          const fits = d.filter(c => !this.void[o][htSuit(c)]), take = (fits.length >= need ? fits : d).slice(0, need);
          hands[o].push(...take); d = d.filter(c => !take.includes(c));
        }
        for (const c of ms) {
          const w = Object.create(HEARTS);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), trick: this.trick.map(t => ({ ...t })), taken: this.taken.map(t => t.slice()), played: this.played.slice(), nTricks: this.nTricks, broken: this.broken, toMove: s, need: 'play', n, seats: this.seats, people: this.people, score: Array(n).fill(0), handNo: 1, variant: '100', void: this.void.map(v => v.slice()), notes: [], picks: Array(n).fill(null), received: this.hands.map(() => []), pass: 'none' });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0;
          while (w.nTricks < this.per && guard++ < 60) w.apply(w.aiPlan()[0]);
          const p = w.taken.map(cs => cs.reduce((t, x) => t + htPoints(x), 0)), mineP = p.indexOf(26) >= 0 ? (p[s] === 26 ? 0 : 26) : p[s];
          tally.set(c, tally.get(c) + mineP);
        }
      }
      return ms.reduce((a, b) => (tally.get(b) < tally.get(a) ? b : a));
    },
  };

  /* -------------------------------------------------------------- Pinochle
   * Two-handed pinochle, the American game descended from bézique by way of the German binokel. A 48-card
   * pack, two of each card from the nine up, each with its own id 0-47: id % 24 is the card (suit * 6 + power),
   * id >= 24 the second copy. Power runs nine, jack, queen, king, ten, ace (0-5). Suits spades, hearts,
   * diamonds, clubs. pnFace turns an id into the number the other card tables use (suit * 13 + rank). The
   * engine is Bézique's, with pinochle's melds and its card points. */
  const PN_POW = ['nine', 'jack', 'queen', 'king', 'ten', 'ace'];
  const PN_POWS = ['nines', 'jacks', 'queens', 'kings', 'tens', 'aces'];
  const PN_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PN_FACE_RANK = [8, 10, 11, 12, 9, 0];
  const pnSuit = b => ((b % 24) / 6) | 0, pnPow = b => b % 6;
  const pnFace = b => pnSuit(b) * 13 + PN_FACE_RANK[pnPow(b)];
  const pnName = b => `${PN_POW[pnPow(b)]} of ${PN_SUIT[pnSuit(b)]}`;
  const PN_9 = 0, PN_J = 1, PN_Q = 2, PN_K = 3, PN_T = 4, PN_A = 5;
  const PN_POINTS = [0, 2, 3, 4, 10, 11];
  const pnPoints = b => PN_POINTS[pnPow(b)];
  const isPnQS = b => pnSuit(b) === 0 && pnPow(b) === PN_Q, isPnJD = b => pnSuit(b) === 2 && pnPow(b) === PN_J;
  const PN_AROUND = { [PN_A]: 100, [PN_K]: 80, [PN_Q]: 60, [PN_J]: 40 };
  /* Pinochle for three or four: auction pinochle. Three play each for themselves with fifteen cards and a widow
   * of three; four play in partnerships (seats 0 and 2 against 1 and 3), twelve cards each and no widow. After
   * the auction the high bidder (at three, taking up the widow and burying three in its place) names trumps;
   * then every hand's meld is counted, and the twelve or fifteen tricks are played under the strict rules from
   * the first: follow suit, beat the card winning the trick if you can, and if you cannot follow, trump (over
   * any trump already in it) if you can. A side scores its meld only if it takes a trick. The bidder's side
   * must make its bid in meld and cards together, or it loses the bid. */
  const PN_MIN_BID = 200;
  // The meld in a hand with trumps t (or none, t = -1), in the three classes, each card counting once in each.
  function pnMeld(hand, t) {
    const cnt = (su, pw) => hand.filter(b => pnSuit(b) === su && pnPow(b) === pw).length;
    const parts = []; let pts = 0;
    const add = (n, label) => { pts += n; parts.push(label); };
    if (t >= 0) {
      const runs = Math.min(...[PN_A, PN_T, PN_K, PN_Q, PN_J].map(pw => cnt(t, pw)));
      if (runs === 2) add(1500, `a double run in ${PN_SUIT[t]}`); else if (runs === 1) add(150, `a run in ${PN_SUIT[t]}`);
      const royal = Math.min(cnt(t, PN_K), cnt(t, PN_Q)) - runs;
      for (let k = 0; k < royal; k++) add(40, 'a royal marriage');
      const dix = cnt(t, PN_9); for (let k = 0; k < dix; k++) add(10, 'the dix');
    }
    for (let su = 0; su < 4; su++) if (su !== t) { const m = Math.min(cnt(su, PN_K), cnt(su, PN_Q)); for (let k = 0; k < m; k++) add(20, `a marriage in ${PN_SUIT[su]}`); }
    for (const pw of [PN_A, PN_K, PN_Q, PN_J]) {
      const k = Math.min(...[0, 1, 2, 3].map(su => cnt(su, pw)));
      if (k >= 2) add(PN_AROUND[pw] * 10, `double ${PN_POWS[pw]} around`); else if (k === 1) add(PN_AROUND[pw], `${PN_POWS[pw]} around`);
    }
    const p = Math.min(hand.filter(isPnQS).length, hand.filter(isPnJD).length);
    if (p >= 2) add(300, 'double pinochle'); else if (p === 1) add(40, 'a pinochle');
    return { pts, parts };
  }
  const pnList = a => (a.length > 2 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(' and '));
  // A meld's parts, with any part made twice said once ("two marriages in hearts", "both dixes").
  const pnParts = parts => [...new Set(parts)].map(x => { const k = parts.filter(y => y === x).length; return k < 2 ? x : x === 'the dix' ? 'both dixes' : x.replace(/^a /, 'two ').replace(/marriage/, 'marriages'); });
  const PN_AUCTION = {
    aInit() {
      const n = this.n;
      this.colours = n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n; this.total = Array(this.sides).fill(0);
      this.deals = 0; this.dealer = n - 2; this.over = null; this.decided = null; // so the first dealer sits on your right, and you bid first
      this.aDeal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    plural(t) { return this.n === 4 || this.who(t) === 'You'; },
    aDeal() {
      const n = this.n, per = n === 3 ? 15 : 12, d = Array.from({ length: 48 }, (_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.dealer = (this.dealer + 1) % n; this.deals++;
      this.hands = this.seatList().map(s => d.slice(s * per, (s + 1) * per));
      this.widow = d.slice(n * per); this.widowShown = []; this.buried = [];
      this.stock = []; this.turnUp = null; this.melds = this.hands.map(() => []); this.used = {}; this.closed = true; this.dixDone = true; this.dixNote = ''; this.log = [];
      this.won = this.hands.map(() => []); this.score = Array(this.sides).fill(0); this.trick = []; this.lastTrick = null; this.played = []; this.notes = [];
      this.trump = -1; this.meldOf = this.hands.map(() => null);
      this.bids = this.hands.map(() => null); this.passed = this.hands.map(() => false); this.high = 0; this.highBy = -1; this.bidder = -1; this.bid = 0;
      this.stage = 'bid'; this.toMove = (this.dealer + 1) % n;
      this.seatList().forEach(s => this.sortHand(s));
    },
    nextBid() { return this.high ? this.high + 10 : PN_MIN_BID; },
    aPrompt(me = 0) {
      const G = this, s = G.stage;
      if (s === 'next') return G.notes.join(' ') + (G.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (s === 'bid') return G.highBy >= 0 ? `The bid is ${G.high}, ${G.who(G.highBy) === 'You' ? 'yours' : `${G.whose(G.highBy, true)}`}. Bid more, or pass.` : `Bid at least ${PN_MIN_BID} to name trumps, or pass. Your bid is what your ${G.n === 4 ? 'side' : 'hand'} must make in meld and cards.`;
      if (s === 'bury') return `You took the widow. Bury ${3 - G.buried.length === 1 ? 'one more card' : `${3 - G.buried.length} cards`} face down: they count for you at the end.`;
      if (s === 'trump') return `You won the auction at ${G.bid}. Name trumps.`;
      const t = PN_SUIT[G.trump];
      if (!G.trick.length) return `Lead any card. Trumps are ${t}.`;
      return `Follow suit and beat the winning card if you can; if you have none of the suit, trump if you can. Trumps are ${t}.`;
    },
    // The card winning a trick so far: a trump over any other suit, else the highest of the suit led; of two the same, the first played.
    aBest(trick = this.trick) { let b = trick[0]; for (const x of trick.slice(1)) { const same = pnSuit(x.c) === pnSuit(b.c); if (same ? pnPow(x.c) > pnPow(b.c) : pnSuit(x.c) === this.trump) b = x; } return b; },
    aLegalCards(pl) {
      const h = this.hands[pl]; if (!this.trick.length) return h.slice();
      const lead = this.trick[0].c, su = pnSuit(lead), best = this.aBest().c, follow = h.filter(b => pnSuit(b) === su);
      if (follow.length) {
        if (pnSuit(best) !== su) return follow; // trumped already: any card of the suit
        const beat = follow.filter(b => pnPow(b) > pnPow(best)); return beat.length ? beat : follow;
      }
      const trumps = h.filter(b => pnSuit(b) === this.trump);
      if (trumps.length) { if (pnSuit(best) !== this.trump) return trumps; const over = trumps.filter(b => pnPow(b) > pnPow(best)); return over.length ? over : trumps; }
      return h.slice();
    },
    aLegal(pl) {
      if (this.over || pl !== this.toMove) return [];
      const s = this.stage;
      if (s === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }];
      if (s === 'bid') {
        const n = this.nextBid(), steps = [0, 10, 20, 50, 100].map(k => n + k);
        return [{ pl, kind: 'bid', amount: 0, label: 'Pass' }].concat(steps.map(a => ({ pl, kind: 'bid', amount: a, label: `Bid ${a}` })));
      }
      if (s === 'bury') return this.hands[pl].map(c => ({ pl, kind: 'bury', c }));
      if (s === 'trump') return [0, 1, 2, 3].map(su => ({ pl, kind: 'trump', suit: su, label: PN_SUIT[su][0].toUpperCase() + PN_SUIT[su].slice(1) }));
      return this.aLegalCards(pl).map(c => ({ pl, kind: 'play', c }));
    },
    aApply(m) {
      const pl = m.pl, n = this.n, events = [], notes = [];
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.aDeal(); events.push({ type: 'deal' });
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal')}. ${this.who(this.toMove)} ${this.v(this.toMove, 'bid')} first.`, events };
      }
      if (m.kind === 'bid') {
        if (m.amount) { this.high = m.amount; this.highBy = pl; this.bids[pl] = m.amount; notes.push(`${this.who(pl)} ${this.v(pl, 'bid')} ${m.amount}.`); }
        else { this.passed[pl] = true; this.bids[pl] = 'pass'; notes.push(`${this.who(pl)} ${this.v(pl, 'pass', 'passes')}.`); }
        events.push({ type: 'bid', pl, amount: m.amount });
        const left = this.seatList().filter(s => !this.passed[s]);
        if (left.length === 1 && (this.highBy === left[0] || this.highBy < 0)) {
          // The auction is over: the last left in has it, at the minimum if nobody bid.
          const b = this.bidder = left[0]; this.bid = Math.max(this.high, PN_MIN_BID); this.highBy = b; this.high = this.bid;
          notes.push(`${this.who(b)} ${this.v(b, 'win')} the auction at ${this.bid}${this.bids[b] === null ? ', as the last left in' : ''}.`);
          if (n === 3) {
            this.widowShown = this.widow.slice(); this.hands[b].push(...this.widow); this.widow = []; this.sortHand(b);
            events.push({ type: 'widow', pl: b, cards: this.widowShown.slice() });
            notes.push(`The widow: ${pnList(this.widowShown.map(c => 'the ' + pnName(c)))}. ${this.who(b)} ${this.v(b, 'take')} it up and ${this.v(b, 'bury', 'buries')} three.`);
            this.stage = 'bury';
          } else this.stage = 'trump';
          this.toMove = b;
        } else {
          let nx = pl; for (let k = 1; k <= n; k++) { const s = (pl + k) % n; if (!this.passed[s]) { nx = s; break; } }
          this.toMove = nx;
        }
        return this.aRes(pl, notes, events);
      }
      if (m.kind === 'bury') {
        const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1); this.buried.push(m.c); events.push({ type: 'bury', pl, c: m.c });
        if (this.buried.length >= 3) { this.stage = 'trump'; notes.push(`${this.who(pl)} ${this.v(pl, 'bury', 'buries')} three cards.`); }
        return this.aRes(pl, notes, events);
      }
      if (m.kind === 'trump') {
        this.trump = m.suit; this.seatList().forEach(s => this.sortHand(s));
        notes.push(`${this.who(pl)} ${this.v(pl, 'name')} ${PN_SUIT[m.suit]} as trumps.`);
        for (const s of this.seatList()) {
          const md = this.meldOf[s] = pnMeld(this.hands[s], this.trump);
          notes.push(md.pts ? `${this.who(s)} ${this.v(s, 'meld')} ${pnList(pnParts(md.parts))}: ${md.pts}.` : `${this.who(s)} ${this.v(s, 'have', 'has')} no meld.`);
        }
        events.push({ type: 'trump', suit: m.suit });
        this.stage = 'play'; this.toMove = this.bidder;
        return this.aRes(pl, notes, events);
      }
      // A card to the trick.
      const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1); this.played.push(m.c); this.trick.push({ pl, c: m.c });
      events.push({ type: 'play', pl, c: m.c });
      if (this.trick.length < n) { this.toMove = (pl + 1) % n; return this.aRes(pl, notes, events); }
      const w = this.aBest().pl, cards = this.trick.map(t => t.c), pts = cards.reduce((t, c) => t + pnPoints(c), 0);
      this.won[w].push(...cards); this.lastTrick = { cards, winner: w, seats: this.trick.map(t => t.pl) }; this.trick = []; this.toMove = w;
      this.score[this.sideOf(w)] += pts;
      events.push({ type: 'trick', winner: w });
      notes.push(`${this.who(w)} ${this.v(w, 'take')} the trick${pts ? ` (${pts} in cards)` : ''}.`);
      if (this.hands.every(x => !x.length)) notes.push(this.aEnd(w));
      return this.aRes(pl, notes, events);
    },
    aRes(pl, notes, events) {
      const res = { note: notes.join(' '), events };
      if (this.toMove === pl && !this.over && this.stage !== 'next' && (this.stage === 'bury' || this.stage === 'trump')) res.followUp = this.aLegal(pl);
      return res;
    },
    aEnd(last) {
      const notes = [], n = this.n, S = this.sides, bs = this.sideOf(this.bidder);
      this.score[this.sideOf(last)] += 10;
      const buried = this.buried.reduce((t, c) => t + pnPoints(c), 0);
      if (buried) this.score[bs] += buried;
      const tookTrick = Array.from({ length: S }, (_, t) => this.seatList().some(s => this.sideOf(s) === t && this.won[s].length));
      const meld = Array.from({ length: S }, (_, t) => this.seatList().filter(s => this.sideOf(s) === t).reduce((x, s) => x + (this.meldOf[s] ? this.meldOf[s].pts : 0), 0));
      notes.push(`10 to ${this.sideName(this.sideOf(last))} for the last trick.${buried ? ` The buried cards count ${buried} for ${this.sideName(bs)}.` : ''}`);
      const deal = [];
      for (let t = 0; t < S; t++) {
        const m = tookTrick[t] ? meld[t] : 0, got = m + this.score[t];
        if (t === bs) {
          const made = got >= this.bid;
          deal[t] = made ? got : -this.bid;
          notes.push(made ? `${this.sideName(t, true)} ${this.plural(t) ? 'make' : 'makes'} the bid of ${this.bid}, with ${m} in meld and ${this.score[t]} in cards: ${got}.` : `${this.sideName(t, true)} ${this.plural(t) ? 'go' : 'goes'} set: ${got} is short of ${this.bid}, and the bid comes off.`);
        } else {
          deal[t] = got;
          notes.push(`${this.sideName(t, true)}: ${m} in meld${meld[t] && !tookTrick[t] ? ' (lost: no trick taken)' : ''} and ${this.score[t]} in cards, ${got}.`);
        }
        this.total[t] += deal[t];
      }
      const all = Array.from({ length: S }, (_, t) => `${this.sideName(t)} ${this.total[t]}`).join(', ');
      if (this.variant !== 'deal') notes.push(`Game: ${all}.`);
      const done = this.variant === 'deal' || this.total.some(x => x >= this.limit);
      if (done) {
        // Past the mark together, the bidder's side goes out first; otherwise the highest.
        const over = Array.from({ length: S }, (_, t) => t).filter(t => this.variant === 'deal' || this.total[t] >= this.limit);
        const hi = Math.max(...over.map(t => this.total[t])), top = over.filter(t => this.total[t] === hi);
        const w = over.includes(bs) && this.variant !== 'deal' && this.total[bs] >= this.limit ? bs : top.length === 1 ? top[0] : -1;
        if (w >= 0) {
          const nm = this.sideName(w, true);
          this.decided = { winner: w, seats: this.seatList().filter(s => this.sideOf(s) === w), title: `${nm} ${this.plural(w) ? 'win' : 'wins'} at Pinochle`, text: `${this.variant === 'deal' ? 'After one deal' : `After ${this.deals} deal${this.deals > 1 ? 's' : ''}`}: ${all}.` };
        } else if (this.variant === 'deal') this.decided = { winner: -1, seats: [], title: 'A drawn game', text: `Level: ${all}.` };
        else notes.push('Level past the mark: another deal.');
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    /* The Scribe's auction: what its hand is worth in each suit as trumps (its meld, and a share of the cards
     * by its trumps and aces, with the widow's hope at three and a partner's help at four), bidding while the
     * next bid is within that, and not over its partner without a good deal more. */
    aWorth(pl, hand = this.hands[pl]) {
      let best = 0, suit = 0;
      for (let t = 0; t < 4; t++) {
        const tl = hand.filter(b => pnSuit(b) === t).length, aces = hand.filter(b => pnPow(b) === PN_A).length, tens = hand.filter(b => pnPow(b) === PN_T && pnSuit(b) === t).length;
        const share = this.n === 3 ? Math.min(0.85, 0.12 + 0.045 * tl + 0.035 * aces + 0.02 * tens) : Math.min(0.9, 0.3 + 0.03 * tl + 0.025 * aces + 0.015 * tens);
        const v = pnMeld(hand, t).pts + 250 * share + (this.n === 3 ? 20 : 40);
        if (v > best) { best = v; suit = t; }
      }
      return { worth: best, suit };
    },
    aKeep(pl, b, t) { // how much a card is wanted, with trumps t
      const h = this.hands[pl], base = pnMeld(h, t).pts, without = h.slice(); without.splice(without.indexOf(b), 1);
      const meldLoss = base - pnMeld(without, t).pts, suitLen = h.filter(x => pnSuit(x) === pnSuit(b)).length;
      return meldLoss * 2 + (pnSuit(b) === t ? 40 : 0) + pnPow(b) * 2 + suitLen * 3 - (pnPoints(b) >= 10 && pnSuit(b) !== t && suitLen <= 2 ? 6 : 0);
    },
    aPlan(pl) {
      const s = this.stage, gentle = LEVEL.name === 'gentle';
      if (s === 'next') return [{ pl, kind: 'next' }];
      if (s === 'bid') {
        const nx = this.nextBid(), { worth } = this.aWorth(pl), margin = gentle ? -20 + Math.random() * 40 : LEVEL.name === 'sharp' ? 0 : 10;
        const partnerHigh = this.n === 4 && this.highBy >= 0 && this.sideOf(this.highBy) === this.sideOf(pl);
        const ok = nx <= worth - margin && (!partnerHigh || nx + 50 <= worth - margin);
        return [{ pl, kind: 'bid', amount: ok ? nx : 0 }];
      }
      if (s === 'bury') {
        const { suit } = this.aWorth(pl), h = this.hands[pl].slice();
        const order = h.map(b => [b, this.aKeep(pl, b, suit) + (gentle ? Math.random() * 20 : 0)]).sort((a, b) => a[1] - b[1]);
        return order.slice(0, 3 - this.buried.length).map(([c]) => ({ pl, kind: 'bury', c }));
      }
      if (s === 'trump') return [{ pl, kind: 'trump', suit: this.aWorth(pl).suit }];
      const ms = this.aLegalCards(pl);
      if (ms.length === 1) return [{ pl, kind: 'play', c: ms[0] }];
      if (gentle && Math.random() < 0.35) return [{ pl, kind: 'play', c: ms[(Math.random() * ms.length) | 0] }];
      const low = cs => cs.reduce((x, y) => (pnPow(y) < pnPow(x) || (pnPow(y) === pnPow(x) && pnSuit(y) !== this.trump && pnSuit(x) === this.trump) ? y : x));
      const rich = cs => cs.reduce((x, y) => (pnPoints(y) > pnPoints(x) ? y : x));
      if (!this.trick.length) {
        // Lead a card nothing unseen can beat; the bidder draws trumps while it holds many; else something low.
        const gone = new Set(this.played.concat(this.hands[pl]));
        const master = b => { if (pnSuit(b) !== this.trump && this.n > 2) { /* a trump could still take it */ }
          for (let p = pnPow(b) + 1; p < 6; p++) for (const cp of [0, 24]) { if (!gone.has(cp + pnSuit(b) * 6 + p)) return false; } return true; };
        const cash = ms.filter(b => master(b) && pnSuit(b) !== this.trump && pnPoints(b) >= 10);
        if (cash.length) return [{ pl, kind: 'play', c: cash[0] }];
        const tr = ms.filter(b => pnSuit(b) === this.trump);
        if (this.sideOf(pl) === this.sideOf(this.bidder) && tr.length >= 4) return [{ pl, kind: 'play', c: tr.reduce((x, y) => (pnPow(y) > pnPow(x) ? y : x)) }];
        const plain = ms.filter(b => pnSuit(b) !== this.trump && pnPoints(b) < 10);
        return [{ pl, kind: 'play', c: low(plain.length ? plain : ms) }];
      }
      // Following: when the trick is its side's (and will stay so if it is the last to play), give it points;
      // otherwise play as cheaply as the rules allow.
      const best = this.aBest(), mine = this.sideOf(best.pl) === this.sideOf(pl) && best.pl !== pl, last = this.trick.length === this.n - 1;
      const beats = b => (pnSuit(b) === pnSuit(best.c) ? pnPow(b) > pnPow(best.c) : pnSuit(b) === this.trump);
      if (mine && (last || pnPow(best.c) === PN_A || pnSuit(best.c) === this.trump)) { const safe = ms.filter(b => !beats(b)); return [{ pl, kind: 'play', c: rich(safe.length ? safe : ms) }]; }
      const winners = ms.filter(beats);
      if (winners.length && last) return [{ pl, kind: 'play', c: rich(winners) }];
      return [{ pl, kind: 'play', c: low(ms) }];
    },
  };
  const PINOCHLE = {
    ...PLAYERS, ...PN_AUCTION, maxPlayers: 4,
    id: 'pinochle', name: 'Pinochle', dice: false, online: false, cardName: pnName, face: pnFace,
    get first() { return this.toMove === undefined ? 1 : this.toMove; }, // at two the Scribe leads the first deal
    variants: [{ id: '1000', label: 'To 1,000' }, { id: 'deal', label: 'One deal' }], variant: '1000', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'deal' ? 'deal' : '1000'; },
    get followPrompt() { return this.prompt0(); },
    get many() { return (this.n || 2) > 2; },
    rules: [
      'A 48-card pinochle pack: two of every card from the nine to the ace in each suit, ranking ace, ten, king, queen, jack, nine. Each of you gets twelve; the next card is turned up for trumps and the rest are the stock.',
      'While the stock lasts you need not follow suit. The higher card of the suit led wins, a trump beats any other suit, and of two identical cards the first played wins. The winner may then meld once, and draws first; the loser draws next.',
      'Melds are laid face up and can still be played to tricks. Run (ace, ten, king, queen, jack of trumps) 150. Royal marriage (king and queen of trumps) 40, other marriages 20. Aces around (one of each suit) 100, kings around 80, queens around 60, jacks around 40. Pinochle (queen of spades and jack of diamonds) 40, double pinochle 300. The dix (nine of trumps) 10; the first one shown is exchanged for the turned-up card. A card may count again in another kind of meld, never the same kind.',
      'When the stock is gone (the loser of that trick takes the turned-up card), melds return to the hand and the last twelve tricks are played strictly: follow suit and win the trick if you can; if you cannot follow, trump if you can.',
      'Cards taken in tricks count: ace 11, ten 10, king 4, queen 3, jack 2, and 10 for the last trick. The first to 1,000 at the end of a deal wins.',
      'Three or four can play auction pinochle instead (choose in Options). Three play each for themselves with fifteen cards each and three in a widow; four play in partnerships, you and North against West and East, twelve cards each. Starting at the dealer\'s left, each bids, at least 200 and up by tens, or passes and is out of the auction. The high bidder (at three, taking up the widow and burying three cards, which count for them) names trumps. Every hand then counts its meld at once: the same melds as above, doubled ones (a double run 1,500, double aces around 1,000 and so on) and each nine of trumps 10. The bidder leads, and every trick is played strictly: follow suit and beat the winning card if you can; if you cannot follow, trump, over any trump already played, if you can. A side keeps its meld only if it takes a trick. The bidder\'s side must make its bid in meld and cards together, or the bid comes off its score.'
    ],
    source: 'Two-handed pinochle after pagat.com, which follows the American books. One meld after each trick won, chosen from a list; the run on a royal marriage already down scores the 110 it adds, and double pinochle on a pinochle already down 260.',
    init() {
      this.n = this.playerCount();
      if (this.n > 2) return this.aInit();
      this.colours = ['South', 'North']; this.sides = 2;
      this.total = [0, 0]; this.deals = 0; this.dealer = 0; this.over = null; this.decided = null; this.deal();
    },
    deal() {
      const d = Array.from({ length: 48 }, (_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      const leader = 1 - this.dealer;
      this.hands = [[], []]; this.hands[leader] = d.slice(0, 12); this.hands[this.dealer] = d.slice(12, 24);
      this.turnUp = d[24]; this.trump = pnSuit(this.turnUp); this.stock = d.slice(25);
      this.melds = [[], []]; this.used = {}; this.won = [[], []]; this.score = [0, 0]; this.trick = []; this.lastTrick = null; this.dixDone = false;
      this.closed = false; this.stage = 'play'; this.toMove = leader; this.played = []; this.notes = []; this.deals++; this.log = []; this.dixNote = '';
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), which are kept in number order, as the server sends them.
    sortHand(pl) { const t = this.trump; this.hands[pl].sort((a, b) => (a < 0 || b < 0 ? a - b : ((pnSuit(a) === t) - (pnSuit(b) === t)) || pnSuit(a) - pnSuit(b) || pnPow(a) - pnPow(b) || a - b)); },
    get limit() { return this.variant === 'deal' ? 0 : 1000; },
    prompt0(me = 0) {
      if (this.many) return this.aPrompt(me);
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'meld') return 'You won the trick. Choose a meld to score, or none.';
      const t = PN_SUIT[this.trump];
      if (this.closed) return this.trick.length ? `Follow suit and beat the card if you can; if you have none of its suit, trump (${t}) if you can.` : `The stock is gone: lead a card. Trumps are ${t}.`;
      return this.trick.length ? `Play any card: the higher of its suit wins, or a trump. Trumps are ${t}.` : `Lead a card. Trumps are ${t}.`;
    },
    // Every card a player can play from: the hand and, while the stock lasts, the melds on the table.
    holding(pl) { return this.hands[pl].concat(this.melds[pl]); },
    legalCards(pl) {
      const all = this.holding(pl);
      if (!this.closed || !this.trick.length) return all;
      const lead = this.trick[0].c, su = pnSuit(lead), follow = all.filter(b => pnSuit(b) === su);
      if (follow.length) { const beat = follow.filter(b => pnPow(b) > pnPow(lead)); return beat.length ? beat : follow; }
      const trumps = all.filter(b => pnSuit(b) === this.trump);
      return trumps.length ? trumps : all;
    },
    usedIn(b, kind) { return (this.used[b] || []).includes(kind); },
    // The melds a player could make now, each with the cards it uses: one of every kind and suit that is open.
    meldOptions(pl) {
      if (this.closed) return [];
      const hand = this.hands[pl], table = this.melds[pl], all = hand.concat(table), out = [], t = this.trump;
      // Pick one card for each need, preferring cards already on the table, so long as one comes from the hand.
      const choose = (needs, kind, extra) => {
        const opts = needs.map(f => all.filter(b => f(b) && !this.usedIn(b, kind) && (!extra || extra(b))));
        if (opts.some(o => !o.length)) return null;
        const pickT = opts.map(o => o.find(b => table.includes(b)) ?? o[0]);
        if (new Set(pickT).size < pickT.length) { // two needs met by one card: only double pinochle can do that
          const seen = new Set(), res = [];
          for (const o of opts) { const b = o.find(x => !seen.has(x)); if (b === undefined) return null; seen.add(b); res.push(b); }
          return res.some(b => hand.includes(b)) ? res : null;
        }
        if (pickT.some(b => hand.includes(b))) return pickT;
        for (let i = 0; i < opts.length; i++) { const h = opts[i].find(b => hand.includes(b) && !pickT.includes(b)); if (h !== undefined) { const r = pickT.slice(); r[i] = h; return r; } }
        return null;
      };
      const is = (su, pw) => b => pnSuit(b) === su && pnPow(b) === pw;
      const seq = choose([PN_A, PN_T, PN_K, PN_Q, PN_J].map(pw => is(t, pw)), 'sequence');
      // A run built on a royal marriage already down scores only the 110 it adds.
      if (seq) { const onMarriage = seq.filter(b => this.usedIn(b, 'marriage') && table.includes(b)).length === 2; const p = onMarriage ? 110 : 150; out.push({ kind: 'meld', type: 'sequence', cards: seq, pts: p, label: `Run in ${PN_SUIT[t]} (${p})` }); }
      for (let su = 0; su < 4; su++) {
        const mar = choose([is(su, PN_K), is(su, PN_Q)], 'marriage', b => !this.usedIn(b, 'sequence'));
        if (mar) out.push({ kind: 'meld', type: 'marriage', cards: mar, pts: su === t ? 40 : 20, label: `${su === t ? 'Royal marriage' : 'Marriage'} in ${PN_SUIT[su]} (${su === t ? 40 : 20})` });
      }
      for (const pw of [PN_A, PN_K, PN_Q, PN_J]) { // one of each suit
        const four = choose([0, 1, 2, 3].map(su => is(su, pw)), 'four');
        if (four) out.push({ kind: 'meld', type: 'four', cards: four, pts: PN_AROUND[pw], label: `${PN_POWS[pw][0].toUpperCase() + PN_POWS[pw].slice(1)} around (${PN_AROUND[pw]})` });
      }
      const qs = all.filter(b => isPnQS(b)), jd = all.filter(b => isPnJD(b));
      if (qs.length === 2 && jd.length === 2 && ![...qs, ...jd].some(b => this.usedIn(b, 'double')) && [...qs, ...jd].some(b => hand.includes(b))) {
        const p = [...qs, ...jd].filter(b => this.usedIn(b, 'bezique') && table.includes(b)).length >= 2 ? 260 : 300; // on a pinochle already down
        out.push({ kind: 'meld', type: 'double', cards: [...qs, ...jd], pts: p, label: `Double pinochle (${p})` });
      }
      const bez = choose([isPnQS, isPnJD], 'bezique');
      if (bez) out.push({ kind: 'meld', type: 'bezique', cards: bez, pts: 40, label: 'Pinochle (40)' });
      const dix = hand.find(b => pnSuit(b) === t && pnPow(b) === PN_9 && !this.usedIn(b, 'dix'));
      if (dix !== undefined) {
        const swap = this.stock.length && this.turnUp !== null && pnPow(this.turnUp) !== PN_9 && !this.dixDone; // only the first dix is exchanged
        out.push({ kind: 'meld', type: 'dix', cards: [dix], pts: 10, swap: !!swap, label: swap ? `Exchange the nine of trumps for the ${pnName(this.turnUp)} (10)` : 'Show the nine of trumps (10)' });
      }
      return out.sort((a, b) => b.pts - a.pts);
    },
    legal(pl) {
      if (this.many) return this.aLegal(pl);
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }];
      if (this.stage === 'meld') { const opts = this.meldOptions(pl); return opts.map(m => Object.assign({ pl }, m)).concat([Object.assign({ pl, kind: 'meld', type: 'none', cards: [], pts: 0, label: 'No meld' }, opts.length ? {} : { auto: true })]); }
      return this.legalCards(pl).map(c => ({ pl, kind: 'play', c }));
    },
    // Drawing after a trick: the winner first. The last card of the stock goes to the winner and the turn-up to the loser.
    draw(w, events) {
      if (this.closed || !this.stock.length) return '';
      const a = this.stock.shift(); let b;
      if (this.stock.length) b = this.stock.shift(); else { b = this.turnUp; this.turnUp = null; }
      this.hands[w].push(a); this.hands[1 - w].push(b);
      events.push({ type: 'draw', cards: [[w, a], [1 - w, b]] });
      if (!this.stock.length && this.turnUp === null) { // the close: melds go back to the hand, and play turns strict
        this.closed = true;
        for (const pl of [0, 1]) { this.hands[pl].push(...this.melds[pl]); this.melds[pl] = []; }
        events.push({ type: 'close' });
        this.sortHand(0); this.sortHand(1);
        return ' The stock is gone: melds go back to the hand, and now you must follow suit and win if you can.';
      }
      this.sortHand(0); this.sortHand(1);
      return '';
    },
    apply(m) {
      if (this.many) return this.aApply(m);
      const pl = m.pl, Y = pl === 0;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = 1 - this.dealer; this.deal(); this.sortHand(0); this.sortHand(1);
        return { note: (this.toMove === 0 ? 'The Scribe deals. You lead.' : 'You deal. The Scribe leads.') + (this.dixNote ? ' ' + this.dixNote : ''), events: [{ type: 'deal' }] };
      }
      if (m.kind === 'meld') {
        const events = []; let note = '';
        if (m.type !== 'none') {
          for (const b of m.cards) {
            (this.used[b] = this.used[b] || []).push(m.type);
            if (m.type !== 'dix' && this.hands[pl].includes(b)) { this.hands[pl].splice(this.hands[pl].indexOf(b), 1); this.melds[pl].push(b); }
          }
          if (m.type === 'dix') this.dixDone = true;
          if (m.type === 'dix' && m.swap) { const h = this.hands[pl], i = h.indexOf(m.cards[0]); h[i] = this.turnUp; this.turnUp = m.cards[0]; events.push({ type: 'swap', pl, got: h[i], gave: m.cards[0] }); }
          this.score[pl] += m.pts;
          events.push({ type: 'meld', pl, cards: m.cards.slice(), meld: m.type });
          const what = { sequence: `a run in ${PN_SUIT[this.trump]}`, double: 'double pinochle', bezique: 'a pinochle', four: m.label.replace(/ \(\d+\)$/, '').toLowerCase(), marriage: 'a ' + m.label.replace(/ \(\d+\)$/, '').toLowerCase() }[m.type];
          note = m.type === 'dix' ? `${this.who(pl)} ${m.swap ? (Y ? 'exchange' : 'exchanges') + ' the dix, the nine of trumps, for the turn-up' : (Y ? 'show' : 'shows') + ' the dix'}: 10.` : `${this.who(pl)} ${Y ? 'meld' : 'melds'} ${what}: ${m.pts}.`;
          this.log.push([pl, m.label]);
        }
        this.sortHand(pl);
        note += this.draw(pl, events);
        this.stage = 'play'; this.toMove = pl;
        return { note: note.trim(), events };
      }
      // A card played to a trick, from the hand or from the melds on the table.
      const fromMeld = this.melds[pl].includes(m.c), src = fromMeld ? this.melds[pl] : this.hands[pl];
      src.splice(src.indexOf(m.c), 1); this.played.push(m.c);
      const events = [{ type: 'play', pl, c: m.c, fromMeld }];
      if (!this.trick.length) { this.trick.push({ pl, c: m.c }); this.toMove = 1 - pl; return { note: '', events }; }
      const lead = this.trick[0]; this.trick.push({ pl, c: m.c });
      const beats = (pnSuit(m.c) === pnSuit(lead.c) && pnPow(m.c) > pnPow(lead.c)) || (pnSuit(m.c) === this.trump && pnSuit(lead.c) !== this.trump);
      const w = beats ? pl : lead.pl;
      const cards = this.trick.map(t => t.c);
      this.won[w].push(...cards); this.lastTrick = { cards, winner: w }; this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const pts = cards.reduce((t, c) => t + pnPoints(c), 0);
      let note = `${this.who(w)} ${w ? 'takes' : 'take'} the trick${pts ? ` (${pts} in cards)` : ''}.`;
      if (!this.holding(0).length && !this.holding(1).length) { note += ' ' + this.endDeal(w); return { note, events }; }
      // Online the winner always comes to the meld (played for them when they have none): a page cannot tell from a hand it sees as backs.
      if (!this.closed && (this.online || this.meldOptions(w).length)) { this.stage = 'meld'; return { note, events }; }
      note += this.draw(w, events);
      return { note, events };
    },
    endDeal(last) {
      const notes = [];
      this.score[last] += 10; notes.push(`10 to ${last ? 'the Scribe' : 'you'} for the last trick.`);
      const b = this.won.map(cs => cs.reduce((t, c) => t + pnPoints(c), 0));
      this.score[0] += b[0]; this.score[1] += b[1];
      notes.push(`Cards taken: you ${b[0]}, the Scribe ${b[1]}.`);
      this.total[0] += this.score[0]; this.total[1] += this.score[1];
      notes.push(`This deal: you ${this.score[0]}, the Scribe ${this.score[1]}.` + (this.variant === 'deal' ? '' : ` Game: you ${this.total[0]}, the Scribe ${this.total[1]}.`));
      const [x, y] = this.total, done = this.variant === 'deal' || Math.max(x, y) >= this.limit;
      if (done && x !== y) {
        const w = x > y ? 0 : 1;
        this.decided = { winner: w, title: w ? 'The Scribe wins at Pinochle' : 'You win at Pinochle', text: `${Math.max(x, y)} points to ${Math.min(x, y)}${this.deals > 1 ? ` after ${this.deals} deals` : ''}.` };
      } else if (done) {
        if (this.variant === 'deal') this.decided = { winner: -1, title: 'A drawn game', text: `${x} points each.` };
        else notes.push('Level past 1,000: another deal.');
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    /* The Scribe keeps what scores: aces and tens count most in tricks, trumps win them, and kings, queens, the
     * queen of spades and the jack of diamonds make melds. It plays from what it can see: its own hand,
     * both players' melds and the cards already played. */
    keep(pl, b) {
      const all = this.holding(pl), pw = pnPow(b), su = pnSuit(b), tr = su === this.trump;
      let v = pw * 0.6 + pnPoints(b) * 0.5 + (tr ? 4 : 0);
      if (!this.closed) {
        if (pw === PN_K || pw === PN_Q) { const mate = all.some(x => pnSuit(x) === su && pnPow(x) === (pw === PN_K ? PN_Q : PN_K) && !this.usedIn(x, 'marriage')); v += !this.usedIn(b, 'marriage') ? (mate ? 7 : 3) * (tr ? 1.6 : 1) : 0; }
        if (isPnQS(b) || isPnJD(b)) v += this.usedIn(b, 'bezique') && this.usedIn(b, 'double') ? 0 : 6;
        if (pw >= PN_J && pw !== PN_T && !this.usedIn(b, 'four')) { const suits = new Set(all.filter(x => pnPow(x) === pw).map(pnSuit)).size; if (suits >= 2) v += suits * 1.5; }
        if (tr && pw >= PN_J && !this.usedIn(b, 'sequence')) v += 2;
        if (tr && pw === PN_9 && !this.usedIn(b, 'dix')) v += 5;
      }
      return v;
    },
    aiPlan(pl) {
      if (this.many) return this.aPlan(pl);
      if (this.stage === 'next') return [{ pl, kind: 'next' }];
      if (this.stage === 'meld') {
        const opts = this.meldOptions(pl);
        if (!opts.length || (LEVEL.name === 'gentle' && Math.random() < 0.25)) return [{ pl, kind: 'meld', type: 'none', cards: [], pts: 0, label: 'No meld' }];
        return [Object.assign({ pl }, opts[0])];
      }
      const ms = this.legalCards(pl);
      if (ms.length === 1) return [{ pl, kind: 'play', c: ms[0] }];
      if (LEVEL.name === 'gentle' && Math.random() < 0.4) return [{ pl, kind: 'play', c: ms[(Math.random() * ms.length) | 0] }];
      const noise = pick(3, 1.5, 0.3), kv = b => this.keep(pl, b) + Math.random() * noise;
      const low = cs => cs.reduce((x, y) => (kv(y) < kv(x) ? y : x));
      const lead = this.trick.length ? this.trick[0].c : null;
      const wins = b => lead !== null && ((pnSuit(b) === pnSuit(lead) && pnPow(b) > pnPow(lead)) || (pnSuit(b) === this.trump && pnSuit(lead) !== this.trump));
      if (this.closed) {
        if (lead === null) { // lead a card nothing left unseen can beat, else a low one
          const gone = new Set(this.played.concat(this.holding(pl)));
          const master = b => { for (let p = pnPow(b) + 1; p < 6; p++) for (const cp of [0, 24]) { const x = cp + pnSuit(b) * 6 + p; if (!gone.has(x)) return false; } return true; };
          const cash = ms.filter(master); if (cash.length) return [{ pl, kind: 'play', c: cash[0] }];
          return [{ pl, kind: 'play', c: ms.reduce((x, y) => (pnPow(y) < pnPow(x) ? y : x)) }];
        }
        return [{ pl, kind: 'play', c: ms.reduce((x, y) => (pnPow(y) < pnPow(x) ? y : x)) }]; // the rules already demand a winner if there is one
      }
      if (lead === null) return [{ pl, kind: 'play', c: low(ms) }];
      // Following: take an ace or ten, or win the trick to meld, when it can be done cheaply; otherwise throw the least useful card.
      const winners = ms.filter(wins);
      const meldNow = this.meldOptions(pl).reduce((t, o) => Math.max(t, o.pts), 0);
      const prize = pnPoints(lead) + Math.min(meldNow, LEVEL.name === 'sharp' ? 150 : 60) * 0.5;
      if (winners.length && prize) { const w = low(winners); if (this.keep(pl, w) < prize + 4) return [{ pl, kind: 'play', c: w }]; }
      const losers = ms.filter(b => !wins(b) && pnPoints(b) < 10);
      return [{ pl, kind: 'play', c: low(losers.length ? losers : ms) }];
    },
  };

  /* ------------------------------------------------------------------- Skat
   * Germany's game, from Altenburg around 1810. Three seats round the three-cornered table: 0 you (South), 1 on
   * your left, 2 on your right; play goes to the left, 0, 1, 2. A 32-card pack numbered suit * 13 + rank (rank 0
   * the ace, 6-9 the seven to the ten, 10-12 jack, queen, king); suits spades, hearts, diamonds, clubs. In suit
   * games and grand the four jacks are the top trumps, clubs, spades, hearts, diamonds, and belong to the trump
   * suit; in null there are no trumps and the cards rank in their natural order. */
  const SK_SEAT = ['You', 'West', 'East'];
  const SK_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const SK_RANK = ['ace', '', '', '', '', '', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const SK_PACK = []; for (let su = 0; su < 4; su++) for (const r of [0, 6, 7, 8, 9, 10, 11, 12]) SK_PACK.push(su * 13 + r);
  const skSuit = c => (c / 13) | 0, skRank = c => c % 13;
  const skName = c => `${SK_RANK[skRank(c)]} of ${SK_SUIT[skSuit(c)]}`;
  const SK_JACKS = [3 * 13 + 10, 10, 13 + 10, 2 * 13 + 10]; // clubs, spades, hearts, diamonds
  const SK_ORDER = [0, 9, 12, 11, 8, 7, 6]; // ace, ten, king, queen, nine, eight, seven: suit order in suit games and grand
  const SK_NULL = [0, 12, 11, 10, 9, 8, 7, 6]; // ace, king, queen, jack, ten ... seven: null order
  const SK_POINTS = { 0: 11, 9: 10, 12: 4, 11: 3, 10: 2 };
  const skPoints = c => SK_POINTS[skRank(c)] || 0;
  const SK_BASE = { 2: 9, 1: 10, 0: 11, 3: 12, grand: 24 }; // diamonds, hearts, spades, clubs, grand
  const SK_BIDS = [18, 20, 22, 23, 24, 27, 30, 33, 35, 36, 40, 44, 45, 46, 48, 50, 54, 55, 59, 60, 63, 66, 70, 72, 77, 80, 81, 84, 88, 90, 96, 99, 100, 108, 110, 117, 120, 121, 126, 130, 132, 135, 140, 143, 144, 150, 153, 154, 156, 160, 162, 165, 168, 170, 176, 180, 187, 192, 198, 204, 216, 240, 264];
  const SK_GAMES = [{ id: 2, label: 'Diamonds' }, { id: 1, label: 'Hearts' }, { id: 0, label: 'Spades' }, { id: 3, label: 'Clubs' }, { id: 'grand', label: 'Grand' }, { id: 'null', label: 'Null' }];
  const SKAT = {
    id: 'skat', name: 'Skat', dice: false, cardName: skName, seats: 3,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; }, // a Scribe may open the bidding, or hold the two of clubs
    SEATS: SK_SEAT, SUITS: SK_SUIT,
    variants: [{ id: '6', label: '6 deals' }, { id: '12', label: '12 deals' }], variant: '6', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '12' ? '12' : '6'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Three players: you, and West and East, both played by the Scribe. A 32-card pack; ten cards each, and two face down in the middle, the skat. Play goes to the left. The player on the dealer\'s left is forehand, then middlehand, then the dealer, rearhand.',
      'Bidding: middlehand names numbers to forehand (18, 20, 22, 23, 24, 27, 30 ...), who says yes or passes; then rearhand bids to whoever is left. The last bidder standing is the declarer and must play a game worth at least the bid. If nobody bids, forehand may play at 18 or throw the cards in.',
      'The declarer may pick up the skat and lay two cards away, or play hand. Then names the game: a suit (diamonds 9, hearts 10, spades 11, clubs 12), grand (24, only the jacks are trumps) or null (23, or 35 hand: lose every trick). The jacks are the top trumps, clubs, spades, hearts, diamonds, then the trump suit\'s ace, ten, king, queen, nine, eight, seven.',
      'Forehand leads. Follow suit if you can (a jack counts as a trump, not its suit). Cards count: ace 11, ten 10, king 4, queen 3, jack 2. The declarer, with the skat, needs 61 of the 120.',
      'A suit or grand game is worth its base times: the matadors (top trumps held, or missing, in an unbroken run from the jack of clubs), plus 1 for game, 1 for hand, 1 for schneider (90 points) and 1 for schwarz (every trick). Won, the declarer scores it; lost, twice as much is taken off; worth less than the bid, it is lost anyway. After 6 deals (or 12) the highest score wins.'
    ],
    source: 'The international rules of 1999 after pagat.com, without the announced schneider, schwarz and open games or null ouvert. Scores are the declarer\'s game values, without the extra 50 a won game earns in tournament scoring.',
    init() { this.score = [0, 0, 0]; this.over = null; this.decided = null; this.dealer = 2; this.deals = 0; this.notes = []; this.deal(); },
    deal() {
      const d = SK_PACK.slice();
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = [[], [], []];
      const fore = (this.dealer + 1) % 3;
      // Three each, two to the skat, four each, three each, starting with forehand.
      let k = 0; const give = n => { for (let r = 0; r < 3; r++) { const s = (fore + r) % 3; for (let i = 0; i < n; i++) this.hands[s].push(d[k++]); } };
      give(3); this.skat = d.slice(k, k + 2); k += 2; give(4); give(3);
      this.fore = fore; this.middle = (fore + 1) % 3; this.rear = this.dealer;
      this.bid = 0; this.asker = this.middle; this.holder = this.fore; this.phase = 'A'; this.out = [false, false, false];
      this.declarer = -1; this.game = null; this.hand = false; this.discards = []; this.marked = [];
      this.trick = []; this.taken = [[], [], []]; this.played = []; this.lastTrick = null; this.nTricks = 0;
      this.need = 'bid'; this.toMove = this.asker; this.notes = []; this.plan = null;
      this.shuffles = (this.shuffles || 0) + 1; // every deal, one thrown in too (online, each deal's card backs are drawn afresh)
      this.sortAll();
    },
    who(s) { return isYou(this, s) ? 'You' : this.people ? ['South', 'West', 'East'][s] : SK_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    nextBid() { return SK_BIDS.find(v => v > this.bid); },
    isTrump(c, g = this.game) { if (g === null || g === 'null') return false; return SK_JACKS.includes(c) || (g !== 'grand' && skSuit(c) === g); },
    suitOf(c, g = this.game) { return this.isTrump(c, g) ? 4 : skSuit(c); },
    power(c, g = this.game) {
      if (g === 'null') return 20 - SK_NULL.indexOf(skRank(c));
      if (this.isTrump(c, g)) { const j = SK_JACKS.indexOf(c); return j >= 0 ? 100 - j : 80 - SK_ORDER.indexOf(skRank(c)); }
      return 50 - SK_ORDER.indexOf(skRank(c));
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll(g = this.game) { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0) ? a - b : (this.isTrump(a, g) - this.isTrump(b, g)) || (this.suitOf(a, g) - this.suitOf(b, g)) || this.power(a, g) - this.power(b, g))); },
    beats(a, b) { const sa = this.suitOf(a), sb = this.suitOf(b); if (sa === sb) return this.power(a) > this.power(b); return sa === 4; },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    legalCards(s) {
      const h = this.hands[s]; if (!this.trick.length) return h.slice();
      const led = this.suitOf(this.trick[0].card), f = h.filter(c => this.suitOf(c) === led);
      return f.length ? f : h.slice();
    },
    // The matadors: the top trumps in an unbroken run from the jack of clubs, held ("with") or missing ("without").
    matadors(cards, g) {
      const order = g === 'grand' ? SK_JACKS : SK_JACKS.concat(SK_ORDER.map(r => g * 13 + r));
      const has = cards.includes(order[0]); let n = 0;
      for (const c of order) { if (cards.includes(c) === has) n++; else break; }
      return { has, n };
    },
    value(g, cards, hand, schneider = false, schwarz = false) {
      if (g === 'null') return hand ? 35 : 23;
      const m = this.matadors(cards, g);
      return SK_BASE[g] * (m.n + 1 + (hand ? 1 : 0) + (schneider ? 1 : 0) + (schwarz ? 1 : 0));
    },
    gameName(g) { return g === 'grand' ? 'grand' : g === 'null' ? 'null' : SK_SUIT[g]; },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      const B = this.bid;
      switch (this.need) {
        case 'bid': return this.phase === 'A' ? `You are middlehand: bid to forehand (${this.who(this.holder)}), or pass.` : `You are rearhand: bid to ${this.who(this.holder).replace('You', 'you')}${B ? `, more than ${B}` : ''}, or pass.`;
        case 'answer': return `${this.who(this.asker)} ${this.v(this.asker, 'bid', 'bids')} ${B}. Say yes to hold it, or pass.`;
        case 'fore18': return 'Nobody bid. You are forehand: play at 18, or throw the cards in.';
        case 'skat': return `You are the declarer at ${B}. Pick up the skat, or play hand (with one more multiplier).`;
        case 'discard': return `Lay away two cards: click two, then put them in the skat${this.marked.length ? ` (${this.marked.length} marked)` : ''}. Points you lay away count for you.`;
        case 'game': return `Name your game: it must be worth at least ${B}.`;
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
        default: {
          const g = this.gameName(this.game), role = this.declarer === me ? `You play ${g}` : `${this.who(this.declarer)} plays ${g}`;
          if (!this.trick.length) return `${role}${this.hand ? ' hand' : ''}. Lead any card.`;
          const led = this.suitOf(this.trick[0].card), can = this.hands[me].some(c => this.suitOf(c) === led);
          if (!can) return `${role}. You cannot follow: play any card.`;
          return `${role}. Follow with ${led === 4 ? 'a trump (the jacks count)' : `a ${SK_SUIT[led].slice(0, -1)}${this.game !== 'null' ? ' (not a jack)' : ''}`}.`;
        }
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      switch (this.need) {
        case 'bid': { const v = this.nextBid(); return (v ? [{ pl, seat: s, kind: 'bid', value: v, label: String(v) }] : []).concat([{ pl, seat: s, kind: 'pass', label: 'Pass' }]); }
        case 'answer': return [{ pl, seat: s, kind: 'yes', label: `Yes, ${this.bid}` }, { pl, seat: s, kind: 'pass', label: 'Pass' }];
        case 'fore18': return [{ pl, seat: s, kind: 'play18', label: 'Play at 18' }, { pl, seat: s, kind: 'throw', label: 'Throw in' }];
        case 'skat': return [{ pl, seat: s, kind: 'pickup', label: 'Pick up the skat' }, { pl, seat: s, kind: 'handgame', label: 'Play hand' }];
        case 'discard': {
          const out = this.hands[s].filter(c => this.marked.includes(c) || this.marked.length < 2).map(card => ({ pl, seat: s, kind: 'mark', card }));
          if (this.marked.length === 2) out.push({ pl, seat: s, kind: 'discard', cards: this.marked.slice(), label: 'Lay these two away' });
          return out;
        }
        case 'game': return SK_GAMES.map(x => ({ pl, seat: s, kind: 'game', game: x.id, label: `${x.label} (${this.value(x.id, this.hands[s].concat(this.hand ? this.skat : this.discards), this.hand)})${this.hand ? ' hand' : ''}` }));
        default: return this.legalCards(s).map(card => ({ pl, seat: s, kind: 'play', card }));
      }
    },
    // After a pass: the other player in the pair survives; the second part of the auction, or the end of it.
    afterPass(s, events) {
      this.out[s] = true; const surv = s === this.asker ? this.holder : this.asker;
      if (this.phase === 'A') { this.phase = 'B'; this.asker = this.rear; this.holder = surv; this.need = 'bid'; this.toMove = this.asker; return ''; }
      if (!this.bid) { // nobody bid: forehand may play at 18
        if (this.out[this.fore]) return this.throwIn(events);
        this.need = 'fore18'; this.toMove = this.fore; return '';
      }
      return this.won(surv, events);
    },
    won(s, events) { this.declarer = s; this.need = 'skat'; this.toMove = s; events.push({ type: 'declarer', seat: s }); return `${this.who(s)} ${this.v(s, 'are', 'is')} the declarer at ${this.bid}.`; },
    throwIn(events) { this.notes = ['Nobody bid: the cards are thrown in, and the deal passes on.']; this.need = 'next'; this.toMove = 0; this.thrown = true; events.push({ type: 'throw' }); return this.notes[0]; },
    apply(m) {
      const s = m.seat, events = [], Y = isYou(this, s);
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % 3; this.thrown = false; this.deal();
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}; ${this.who(this.fore).replace('You', 'you')} ${this.v(this.fore, 'are', 'is')} forehand.`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'bid') { this.bid = m.value; this.need = 'answer'; this.toMove = this.holder; events.push({ type: 'bid', seat: s, value: m.value }); return { note: `${this.who(s)}: ${m.value}.`, events }; }
      if (m.kind === 'yes') { this.need = 'bid'; this.toMove = this.asker; return { note: `${this.who(s)}: yes.`, events }; }
      if (m.kind === 'pass') {
        let note = `${this.who(s)} ${Y ? 'pass' : 'passes'}.`;
        // A pass with nothing bid: the first part ends the same way.
        const extra = this.afterPass(s, events);
        return { note: (note + ' ' + extra).trim(), events };
      }
      if (m.kind === 'play18') { this.bid = 18; return { note: `${this.who(s)} ${Y ? 'play' : 'plays'} at 18. ` + this.won(s, events), events }; }
      if (m.kind === 'throw') return { note: this.throwIn(events), events };
      if (m.kind === 'pickup') { this.hands[s].push(...this.skat); this.skat = []; this.need = 'discard'; this.marked = []; this.sortAll(null); events.push({ type: 'pickup', seat: s }); return { note: `${this.who(s)} ${Y ? 'pick' : 'picks'} up the skat.`, events }; }
      if (m.kind === 'handgame') { this.hand = true; this.need = 'game'; return { note: `${this.who(s)} ${Y ? 'play' : 'plays'} hand.`, events }; }
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); events.push({ type: 'mark', seat: s }); return { note: '', events }; }
      if (m.kind === 'discard') {
        m.cards.forEach(c => { const h = this.hands[s]; h.splice(h.indexOf(c), 1); this.discards.push(c); });
        this.marked = []; this.need = 'game'; events.push({ type: 'discard', seat: s, cards: m.cards });
        return { note: `${this.who(s)} ${Y ? 'lay' : 'lays'} two cards away.`, events };
      }
      if (m.kind === 'game') {
        this.game = m.game; this.dcards = this.hands[s].concat(this.hand ? this.skat : this.discards); // the declarer's twelve, for the matadors
        this.sortAll(); this.need = 'play'; this.toMove = this.fore;
        events.push({ type: 'game', seat: s, game: m.game });
        return { note: `${this.who(s)} ${Y ? 'play' : 'plays'} ${this.gameName(m.game)}${this.hand ? ' hand' : ''}.`, events };
      }
      // A card to the trick.
      const hand = this.hands[s]; hand.splice(hand.indexOf(m.card), 1);
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      events.push({ type: 'play', seat: s, card: m.card });
      if (this.trick.length < 3) { this.toMove = (s + 1) % 3; return { note: '', events }; }
      const w = this.best().seat, cards = this.trick.map(t => t.card), pts = cards.reduce((t, c) => t + skPoints(c), 0);
      this.taken[w].push(...cards); this.nTricks++; this.lastTrick = { cards, winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick${this.game !== 'null' && pts ? ` (${pts})` : ''}.`];
      if (this.nTricks === 10 || (this.game === 'null' && w === this.declarer)) this.endDeal(notes);
      return { note: notes.join(' '), events };
    },
    endDeal(notes) {
      const d = this.declarer, g = this.game, all = this.dcards;
      const mine = this.taken[d].reduce((t, c) => t + skPoints(c), 0) + this.discards.concat(this.hand ? this.skat : []).reduce((t, c) => t + skPoints(c), 0);
      let won, val, line;
      if (g === 'null') {
        won = this.taken[d].length === 0; val = this.value('null', all, this.hand);
        line = won ? `${this.who(d)} ${this.v(d, 'take', 'takes')} no trick: null is won.` : `${this.who(d)} ${this.v(d, 'take', 'takes')} a trick: null is lost.`;
      } else {
        const schneider = mine >= 90 || mine <= 30, schwarz = this.taken[d].length === 30 || this.taken[d].length === 0;
        won = mine >= 61; val = this.value(g, this.dcards, this.hand, schneider, schwarz);
        const m = this.matadors(this.dcards, g);
        line = `${this.who(d)} ${this.v(d, 'take', 'takes')} ${mine} card points: ${won ? 'won' : 'lost'}${schneider ? ', schneider' : ''}${schwarz ? ', schwarz' : ''}. ${m.has ? 'With' : 'Without'} ${m.n}, ${this.gameName(g)}${this.hand ? ' hand' : ''}: ${val}.`;
      }
      if (val < this.bid) { // overbid: lost, at the lowest multiple of the base value that reaches the bid
        won = false; const base = g === 'null' ? val : SK_BASE[g]; val = g === 'null' ? val : Math.ceil(this.bid / base) * base;
        line += ` That is less than the bid of ${this.bid}: lost, at ${val}.`;
      }
      this.score[d] += won ? val : -2 * val;
      this.deals++;
      const each = () => [0, 1, 2].map(s => `${isYou(this, s) ? 'you' : this.who(s)} ${this.score[s]}`).join(', ');
      notes.push(line, `${this.who(d)} ${won ? this.v(d, 'score', 'scores') + ' ' + val : this.v(d, 'lose', 'loses') + ' ' + 2 * val}. Scores: ${each()}.`);
      if (this.deals >= this.limit) {
        const hi = Math.max(...this.score), win = this.score.indexOf(hi), tie = this.score.filter(x => x === hi).length > 1;
        this.decided = { winner: tie && this.score[0] === hi ? 2 : win === 0 ? 0 : 1, seats: [0, 1, 2].filter(s => this.score[s] === hi), title: tie ? 'Level at the top' : isYou(this, win) ? 'You win the game' : `${this.who(win)} wins the game`, text: `After ${this.deals} deals: ${each()}.` };
      }
      this.notes = notes.slice(); this.need = 'next'; this.toMove = 0;
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return SK_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. A hand's strength for a game: the jacks most, then high trumps, side aces and tens with their
     * aces, and empty suits. It bids up to what its best game is worth when the strength clears a bar by level,
     * picks up the skat unless the hand is strong enough to play hand, lays away the pair of cards that best
     * empties a suit and banks points, and names the strongest game that reaches the bid. In play the declarer
     * draws trumps with sure winners; the defenders let each other's tricks stand and throw points on them.
     * Sharp also samples the hidden hands to choose each card. */
    strength(cards, g) {
      if (g === 'null') {
        let v = 6; for (let su = 0; su < 4; su++) { const cs = cards.filter(c => skSuit(c) === su).map(c => SK_NULL.indexOf(skRank(c))).sort((a, b) => b - a); cs.forEach((p, i) => { if (p < 7 - 2 * i) v -= (7 - 2 * i - p) * 0.6; }); }
        return v;
      }
      let v = 0, nT = 0;
      for (const c of cards) {
        if (this.isTrump(c, g)) { nT++; const j = SK_JACKS.indexOf(c); v += j >= 0 ? [3.2, 2.8, 2.4, 2.1][j] : [2.0, 1.6, 1.0, 0.8, 0.6, 0.6, 0.6][SK_ORDER.indexOf(skRank(c))]; }
        else if (skRank(c) === 0) v += g === 'grand' ? 2.2 : 1.6;
        else if (skRank(c) === 9) v += cards.includes(skSuit(c) * 13) ? (g === 'grand' ? 1.6 : 1.0) : 0.2;
      }
      if (g !== 'grand') for (let su = 0; su < 4; su++) if (su !== g && nT >= 5 && !cards.some(c => !this.isTrump(c, g) && skSuit(c) === su)) v += 0.6;
      if (g === 'grand' && cards.filter(c => SK_JACKS.includes(c)).length < 2) v -= 3;
      return v;
    },
    bestGame(cards, hand) {
      let best = null;
      for (const x of SK_GAMES) { const st = this.strength(cards, x.id) + (x.id === 'grand' ? -1.2 : 0); const val = this.value(x.id, cards, hand); if (!best || st > best.st) best = { g: x.id, st, val }; }
      return best;
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, hand = this.hands[s], mv = o => [Object.assign({ pl: 1, seat: s }, o)];
      const bar = pick(10.4, 9.6, 9.2), jit = (Math.random() - 0.5) * pick(1.4, 0.5, 0.15);
      if (this.need === 'bid' || this.need === 'answer' || this.need === 'fore18') {
        if (!this.plan || this.plan.seat !== s || this.plan.deal !== this.deals) {
          // How high to go: the best game's value, when it is strong enough; a third suit card may come from the skat.
          let max = 0;
          for (const x of SK_GAMES) {
            const st = this.strength(hand, x.id) + (x.id === 'null' ? 0 : 0.8) + jit, need = x.id === 'null' ? 5.6 : x.id === 'grand' ? bar + 1.5 : bar;
            if (st >= need) max = Math.max(max, this.value(x.id, hand, false));
          }
          this.plan = { seat: s, deal: this.deals, max };
        }
        const max = this.plan.max;
        if (this.need === 'fore18') return mv({ kind: max >= 18 ? 'play18' : 'throw' });
        if (this.need === 'answer') return mv({ kind: this.bid <= max ? 'yes' : 'pass' });
        const v = this.nextBid(); return mv(v && v <= max ? { kind: 'bid', value: v } : { kind: 'pass' });
      }
      if (this.need === 'skat') { const b = this.bestGame(hand, true); return mv({ kind: b.st >= bar + 3.6 && b.val >= this.bid ? 'handgame' : 'pickup' }); }
      if (this.need === 'discard') {
        let best = null, bv = -1e9;
        for (let i = 0; i < hand.length; i++) for (let j = i + 1; j < hand.length; j++) {
          const rest = hand.filter((_, k) => k !== i && k !== j), b = this.bestGame(rest, false);
          const v = b.st + (skPoints(hand[i]) + skPoints(hand[j])) * 0.05 + (b.val >= this.bid ? 2 : 0);
          if (v > bv) { bv = v; best = [hand[i], hand[j]]; }
        }
        return best.map(card => ({ pl: 1, seat: s, kind: 'mark', card })).concat([{ pl: 1, seat: s, kind: 'discard', cards: best }]);
      }
      if (this.need === 'game') {
        const cards = hand.concat(this.hand ? this.skat : this.discards);
        let best = null, bv = -1e9;
        for (const x of SK_GAMES) { const st = this.strength(hand, x.id) + (x.id === 'grand' ? -1.2 : 0), val = this.value(x.id, cards, this.hand), v = st + (val >= this.bid ? 4 : 0); if (v > bv) { bv = v; best = x.id; } }
        return mv({ kind: 'game', game: best });
      }
      const ms = this.legalCards(s);
      if (ms.length === 1 || (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.35)) return mv({ kind: 'play', card: ms[(Math.random() * ms.length) | 0] });
      if (LEVEL.name === 'sharp' && !this.rollout) return mv({ kind: 'play', card: this.sample(s, ms) });
      return mv({ kind: 'play', card: this.choose(s, ms) });
    },
    choose(s, ms) {
      const d = this.declarer, g = this.game, gone = new Set(this.played.concat(this.hands[s]));
      const low = a => a.reduce((x, y) => (this.power(y) < this.power(x) ? y : x)), high = a => a.reduce((x, y) => (this.power(y) > this.power(x) ? y : x));
      const cheap = a => a.reduce((x, y) => (skPoints(y) * 3 + this.power(y) / 10 < skPoints(x) * 3 + this.power(x) / 10 ? y : x));
      const master = c => !SK_PACK.some(x => !gone.has(x) && x !== c && this.suitOf(x) === this.suitOf(c) && this.power(x) > this.power(c));
      if (g === 'null') {
        if (s === d) { // stay under
          if (!this.trick.length) return low(ms);
          const b = this.best(), under = ms.filter(c => this.suitOf(c) === this.suitOf(b.card) && this.power(c) < this.power(b.card));
          return under.length ? high(under) : (this.suitOf(ms[0]) === this.suitOf(this.trick[0].card) ? low(ms) : high(ms));
        }
        if (!this.trick.length) return low(ms);
        const b = this.best();
        if (b.seat === d) return high(ms); // the declarer is winning: no need to beat
        return low(ms);
      }
      const trumps = ms.filter(c => this.isTrump(c)), plain = ms.filter(c => !this.isTrump(c));
      if (!this.trick.length) {
        if (s === d) {
          const out = SK_PACK.some(x => !gone.has(x) && this.isTrump(x));
          if (trumps.length && out && master(high(trumps))) return high(trumps);
          const sure = plain.filter(master); if (sure.length) return sure[0];
          if (trumps.length >= 3 && out) return high(trumps);
          return plain.length ? cheap(plain) : low(trumps);
        }
        const sure = plain.filter(master); if (sure.length) return sure[0];
        return plain.length ? cheap(plain) : cheap(ms);
      }
      const b = this.best(), last = this.trick.length === 2, winners = ms.filter(c => this.beats(c, b.card));
      if (s !== d && b.seat !== d && (last || master(b.card))) { // the other defender holds it: throw points on
        return ms.reduce((x, y) => (skPoints(y) > skPoints(x) || (skPoints(y) === skPoints(x) && this.power(y) < this.power(x)) ? y : x));
      }
      if (winners.length) {
        const pts = this.trick.reduce((t, x) => t + skPoints(x.card), 0);
        if (last) return (pts || s === d) ? low(winners) : cheap(ms);
        const sure = winners.filter(master); if (sure.length) return low(sure);
        if (pts >= 10) return low(winners);
      }
      return cheap(ms);
    },
    sample(s, ms) {
      const known = new Set(this.played.concat(this.hands[s], s === this.declarer ? this.discards : [])), pool = SK_PACK.filter(c => !known.has(c));
      const others = [(s + 1) % 3, (s + 2) % 3], tally = new Map(ms.map(c => [c, 0])), N = 30, d = this.declarer;
      for (let k = 0; k < N; k++) {
        const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
        const hands = this.hands.map(h => h.slice()); let at = 0;
        for (const o of others) { hands[o] = deck.slice(at, at + this.hands[o].length); at += this.hands[o].length; }
        const rest = deck.slice(at);
        for (const c of ms) {
          const w = Object.create(SKAT);
          Object.assign(w, { rollout: true, game: this.game, declarer: d, dcards: this.dcards, hand: this.hand, bid: this.bid, fore: this.fore, hands: hands.map(h => h.slice()), skat: this.hand ? rest.slice(0, 2) : [], discards: this.discards.length ? this.discards.slice() : (this.hand ? [] : rest.slice(0, 2)), trick: this.trick.map(t => ({ ...t })), taken: this.taken.map(t => t.slice()), played: this.played.slice(), nTricks: this.nTricks, toMove: s, need: 'play', score: [0, 0, 0], deals: 0, variant: '12', notes: [] });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0;
          while (w.need === 'play' && guard++ < 40) w.apply(w.aiPlan()[0]);
          tally.set(c, tally.get(c) + (s === d ? w.score[d] : -w.score[d]));
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
  };

  /* ---------------------------------------------------------------- Primero
   * The vying game of the 16th century, in the English form John Florio set out for two players in 1591, with
   * the forty-card pack, the point values and the order of hands that Cardano and Minsheu record. You (0)
   * against the Scribe (1). Cards are numbered suit * 13 + rank, as on every card table here (rank 0 the ace);
   * only aces, twos to sevens and the three courts are in the pack. Spades, hearts, diamonds, clubs. */
  const PR_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PR_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', '', '', '', 'jack', 'queen', 'king'];
  const PR_RANKS = [0, 1, 2, 3, 4, 5, 6, 10, 11, 12];
  const PR_VAL = [16, 12, 13, 14, 15, 18, 21, 0, 0, 0, 10, 10, 10]; // ace 16, two 12 ... six 18, seven 21, courts 10
  const prSuit = c => (c / 13) | 0, prRank = c => c % 13, prVal = c => PR_VAL[prRank(c)];
  const prName = c => `${PR_RANK[prRank(c)]} of ${PR_SUIT[prSuit(c)]}`;
  const PR_TYPE = ['numerus', 'primero', 'supremus', 'fluxus', 'chorus'];
  const PR_TYPE_NAME = ['a point (numerus)', 'a prime (primero)', 'a fifty-five (supremus)', 'a flush (fluxus)', 'four of a kind (chorus)'];
  // A hand of four, valued: its kind (0 numerus ... 4 chorus) and its points. Fewer than four cards count as a point.
  function prValue(hand) {
    const by = [[], [], [], []]; hand.forEach(c => by[prSuit(c)].push(c));
    const sum = cs => cs.reduce((t, c) => t + prVal(c), 0);
    if (hand.length === 4 && hand.every(c => prRank(c) === prRank(hand[0]))) return { type: 4, pts: sum(hand) };
    if (hand.length === 4 && by.some(s => s.length === 4)) return { type: 3, pts: sum(hand) };
    if (by.some(s => [0, 5, 6].every(r => s.some(c => prRank(c) === r)))) return { type: 2, pts: 55 };
    if (hand.length === 4 && by.every(s => s.length === 1)) return { type: 1, pts: sum(hand) };
    // A point: the best suit of two or three cards; with no two of a suit, the best single card.
    let best = 0; for (const s of by) if (s.length >= 2) best = Math.max(best, sum(s));
    if (!best) best = Math.max(0, ...hand.map(prVal));
    return { type: 0, pts: best };
  }
  const prKey = h => { const v = prValue(h); return v.type * 100 + v.pts; };
  const PR_PACK = [0, 1, 2, 3].flatMap(s => PR_RANKS.map(r => s * 13 + r));
  const prShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Primero for three to six. Each still holding counters antes one and is dealt in; the vying goes round the
   * table from the eldest (the dealer's left) until everyone still in has acted since the last vie and owes
   * nothing. A player may fold at any time they owe; the last left in takes the pot. Nobody may vie more than
   * every other player still in can meet, so nobody is ever all in and there are no side pots. At the show the
   * best hand of those still in takes the pot; equal hands go to the one nearest the eldest. A player with no
   * counters left sits out; the game ends when one player holds them all (or after ten hands). */
  const prList = a => (a.length > 2 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(' and '));
  const PR_MULTI = {
    mInit() {
      const n = this.n;
      this.colours = roundNames(n).slice();
      this.purse = Array(n).fill(30); this.handNo = 0; this.dealer = n - 2; this.over = null; this.decided = null; this.notes = [];
      this.mDeal();
    },
    mNext(s, f) { const n = this.n; for (let k = 1; k <= n; k++) { const q = (s + k) % n; if (f(q)) return q; } return -1; },
    live(q) { return !this.out[q] && !this.folded[q]; },
    mDeal() {
      const n = this.n;
      this.out = this.purse.map(p => p <= 0);
      this.stock = prShuffle(PR_PACK.slice()); this.handNo++;
      this.dealer = this.mNext(this.dealer, q => !this.out[q]); this.eldest = this.mNext(this.dealer, q => !this.out[q]);
      this.hands = this.seatList().map(() => []); this.discards = this.seatList().map(() => []);
      this.pot = 0; this.marked = []; this.swapped = this.out.slice(); this.folded = this.out.slice(); this.shown = false; this.notes = [];
      for (const q of this.seatList()) if (!this.out[q]) { this.purse[q] -= 1; this.pot += 1; }
      const order = this.mOrder();
      for (let k = 0; k < 2; k++) for (const q of order) this.hands[q].push(this.stock.pop());
      this.vies = Array(n).fill(0);
      this.mRound('bet1');
    },
    mOrder() { const n = this.n; return Array.from({ length: n }, (_, k) => (this.eldest + k) % n).filter(q => this.live(q)); }, // from the eldest
    mRound(stage) {
      this.stage = stage; this.inRound = Array(this.n).fill(0); this.acted = this.seatList().map(q => !this.live(q)); this.raises = 0; this.rest = false;
      this.toMove = this.mOrder()[0];
    },
    mHigh() { return Math.max(...this.seatList().filter(q => this.live(q)).map(q => this.inRound[q])); },
    mOwe(s) { return this.mHigh() - this.inRound[s]; },
    // Can s vie extra on top of what it owes? Only if every other player still in could meet it.
    mCanVie(s, extra) {
      if (this.rest || this.raises >= 3) return false;
      const to = this.inRound[s] + this.mOwe(s) + extra;
      if (this.purse[s] < to - this.inRound[s]) return false;
      return this.seatList().every(q => q === s || !this.live(q) || this.purse[q] >= to - this.inRound[q]);
    },
    mLegal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      if (pl !== this.toMove) return [];
      const p = pl;
      if (this.stage === 'swap') {
        const out = this.hands[p].filter(c => this.marked.includes(c) || this.marked.length < 2).map(card => ({ pl, kind: 'mark', card }));
        out.push({ pl, kind: 'swap', cards: this.marked.slice(), label: this.marked.length ? `Exchange ${this.marked.length === 1 ? 'one card' : 'two cards'}` : 'Keep this hand' });
        return out;
      }
      const o = this.mOwe(p), out = [];
      if (o > 0) {
        out.push({ pl, kind: 'see', label: `See (${Math.min(o, this.purse[p])})` });
        if (this.mCanVie(p, 1)) out.push({ pl, kind: 'vie', label: 'Vie again (+1)' });
        out.push({ pl, kind: 'fold', label: 'Fold' });
      } else {
        out.push({ pl, kind: 'pass', label: 'Pass' });
        if (this.mCanVie(p, 1)) out.push({ pl, kind: 'vie', label: 'Vie (1)' });
        if (this.stage === 'bet2' && this.mCanVie(p, 3)) out.push({ pl, kind: 'rest', label: 'Vie the rest (3)' });
      }
      return out;
    },
    mPrompt(me = 0) {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      if (this.stage === 'swap') return `You may discard up to two cards and draw as many: click them, then exchange.${this.marked.length ? ` (${this.marked.length} marked)` : ''}`;
      if (this.out[me]) return 'You have no counters left, and sit this hand out.';
      if (this.folded[me]) return 'You have folded this hand.';
      const o = this.mOwe(me), now = prValue(this.hands[me]);
      const hand = this.hands[me].length === 4 ? ` You hold ${PR_TYPE_NAME[now.type]} of ${now.pts}.` : '';
      return (o > 0 ? `The vie is ${o} to you. See it, vie again, or fold.` : 'Vie, or pass.') + hand;
    },
    mApply(m) {
      const events = [];
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.mDeal();
        return { note: `Hand ${this.handNo}: ${this.who(this.dealer)} ${this.v(this.dealer, 'deal')}, and each player still in puts a counter in the pot.`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); return { note: '', events: [{ type: 'mark' }] }; }
      const s = this.toMove;
      if (m.kind === 'swap') {
        const out = m.cards.slice(), h = this.hands[s];
        out.forEach(c => { h.splice(h.indexOf(c), 1); this.discards[s].push(c); });
        const got = out.map(() => this.stock.pop()); h.push(...got);
        this.swapped[s] = true; this.marked = [];
        events.push({ type: 'swap', seat: s, out, got });
        const said = out.length ? `${this.who(s)} ${this.v(s, 'exchange')} ${out.length === 1 ? 'one card' : 'two cards'}.` : `${this.who(s)} ${this.v(s, 'keep')} ${this.who(s) === 'You' ? 'your' : 'their'} hand.`;
        const note = this.who(s) === 'You' && out.length ? `You discard ${out.length} and draw the ${got.map(prName).join(' and the ')}.` : said;
        const nx = this.mOrder().find(q => !this.swapped[q]);
        if (nx !== undefined) this.toMove = nx; else this.mRound('bet2');
        return { note, publicNote: said, events };
      }
      let note = '';
      if (m.kind === 'fold') {
        this.folded[s] = true; this.acted[s] = true; events.push({ type: 'fold', seat: s });
        note = `${this.who(s)} ${this.v(s, 'fold')}.`;
        const left = this.mOrder();
        if (left.length === 1) return this.mEnd(left[0], `${note} ${this.who(left[0])} ${this.v(left[0], 'are', 'is')} the last left in.`, events);
      }
      if (m.kind === 'pass') note = `${this.who(s)} ${this.v(s, 'pass', 'passes')}.`;
      if (m.kind === 'see') { const o = Math.min(this.mOwe(s), this.purse[s]); this.purse[s] -= o; this.pot += o; this.inRound[s] += o; note = `${this.who(s)} ${this.v(s, 'see')}${o ? ` with ${o}` : ''}.`; events.push({ type: 'chips', seat: s, n: o }); }
      if (m.kind === 'vie' || m.kind === 'rest') {
        const extra = m.kind === 'rest' ? 3 : 1, before = this.mOwe(s), a = before + extra;
        this.purse[s] -= a; this.pot += a; this.inRound[s] += a; this.raises++;
        if (m.kind === 'rest') this.rest = true;
        for (const q of this.seatList()) if (q !== s && this.live(q)) this.acted[q] = false; // everyone else must answer it
        note = m.kind === 'rest' ? `${this.who(s)} ${this.v(s, 'vie')} the rest: three counters, and no more vying.` : `${this.who(s)} ${this.v(s, 'vie')}${before ? ' again' : ''}.`;
        events.push({ type: 'chips', seat: s, n: a });
      }
      this.acted[s] = true;
      const left = this.mOrder();
      if (left.every(q => this.acted[q] && this.mOwe(q) === 0)) {
        if (this.stage === 'bet1') {
          for (let k = 0; k < 2; k++) for (const q of left) this.hands[q].push(this.stock.pop());
          this.stage = 'swap'; this.toMove = left[0]; this.marked = [];
          events.push({ type: 'deal2' });
          return { note: `${note} Two more cards each.`, events };
        }
        return this.mShow(note, events);
      }
      this.toMove = this.mNext(s, q => this.live(q) && (!this.acted[q] || this.mOwe(q) > 0));
      return { note, events };
    },
    mShow(note, events) {
      const left = this.mOrder(), keys = left.map(q => prKey(this.hands[q]));
      let w = left[0], best = keys[0];
      left.forEach((q, i) => { if (keys[i] > best) { best = keys[i]; w = q; } }); // equal hands: the nearer the eldest
      const tell = left.map(q => { const v = prValue(this.hands[q]); return `${this.who(q)} ${this.v(q, 'show')} ${PR_TYPE_NAME[v.type]} of ${v.pts}`; }).join('; ') + '.';
      const tie = keys.filter(k => k === best).length > 1;
      this.shown = true; events.push({ type: 'show' });
      return this.mEnd(w, `${note} ${tell}${tie ? ' Equal hands: the one nearer the eldest wins.' : ''}`, events);
    },
    mEnd(w, note, events) {
      const pot = this.pot; this.purse[w] += pot; this.pot = 0;
      events.push({ type: 'pot', winner: w, n: pot });
      const all = this.seatList().map(q => `${this.whom(q)} ${this.purse[q]}`).join(', ');
      const notes = [note.trim(), `${this.who(w)} ${this.v(w, 'take')} the pot of ${pot}.`, `Counters: ${all}.`];
      const holding = this.seatList().filter(q => this.purse[q] > 0);
      // "Until one is out": the game ends when the first player has no counters left. In ten hands, a player with
      // none sits out the rest, unless only one is left holding any.
      const broke = this.seatList().filter(q => this.purse[q] <= 0);
      if (holding.length <= 1 || (this.variant === 'out' && broke.length) || (this.variant === 'ten' && this.handNo >= 10)) {
        const hi = Math.max(...this.purse), top = this.seatList().filter(q => this.purse[q] === hi);
        const why = holding.length <= 1 ? `${this.who(holding[0])} ${this.v(holding[0], 'hold')} every counter. ` : this.variant === 'out' ? `${prList(broke.map(q => this.who(q)))} ${broke.length > 1 || this.who(broke[0]) === 'You' ? 'have' : 'has'} no counters left. ` : 'Ten hands played. ';
        const text = why + `Final counters: ${all}.`;
        this.decided = top.length === 1 ? { winner: top[0], seats: top, title: `${this.who(top[0])} ${this.v(top[0], 'win')}`, text } : { winner: -1, seats: top, title: `${top.map(q => this.who(q)).join(' and ')} share the win`, text };
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return { note: notes.join(' '), events };
    },
    // The chance its hand beats every other still in, dealing the unseen cards out many times.
    mEquity(s, n) {
      const known = new Set(this.hands[s].concat(this.discards[s])), pool0 = PR_PACK.filter(c => !known.has(c));
      const opp = this.mOrder().filter(q => q !== s);
      let wins = 0;
      for (let t = 0; t < n; t++) {
        const d = prShuffle(pool0.slice());
        let mine = this.hands[s].slice(); while (mine.length < 4) mine.push(d.pop());
        if (!this.swapped[s]) mine = this.quickSwap(mine, d);
        const a = prKey(mine); let beat = true;
        for (const q of opp) {
          let his = d.splice(0, this.hands[q].length); while (his.length < 4) his.push(d.pop());
          if (!this.swapped[q]) his = this.quickSwap(his, d);
          const b = prKey(his);
          if (b > a || (b === a && this.mOrder().indexOf(q) < this.mOrder().indexOf(s))) { beat = false; break; }
        }
        if (beat) wins++;
      }
      return wins / n;
    },
    mPlan(pl) {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove;
      if (this.stage === 'swap') { const out = this.swapChoice(s); return out.map(card => ({ pl: s, kind: 'mark', card })).concat([{ pl: s, kind: 'swap', cards: out }]); }
      const ms = this.mLegal(s), has = k => ms.find(m => m.kind === k), pick = k => [Object.assign({}, has(k), { pl: s })];
      if (LEVEL.name === 'gentle' && Math.random() < 0.3) return [Object.assign({}, ms[(Math.random() * ms.length) | 0], { pl: s })];
      const sharp = LEVEL.name === 'sharp', k = this.mOrder().length - 1, fair = 1 / (k + 1);
      const e = this.mEquity(s, sharp ? 200 : 80), o = this.mOwe(s), odds = o / (this.pot + o), bluff = Math.random() < (sharp ? 0.06 : 0.03);
      if (o > 0) {
        if (has('vie') && (e > Math.min(0.8, fair * 2.2) || (bluff && e > fair))) return pick('vie');
        if (e >= odds || e > fair * 1.15) return pick('see');
        return pick('fold');
      }
      if (has('rest') && e > Math.min(0.85, fair * 2.6)) return pick('rest');
      if (has('vie') && (e > Math.min(0.66, fair * 1.7) || bluff)) return pick('vie');
      return pick('pass');
    },
  };
  const PRIMERO = {
    ...PLAYERS, ...PR_MULTI, maxPlayers: 6,
    id: 'primero', name: 'Primero', dice: false, cardName: prName,
    get many() { return (this.n || 2) > 2; },
    SUITS: PR_SUIT, value: prValue, key: prKey, typeName: t => PR_TYPE_NAME[t],
    get first() { return this.toMove === undefined ? 0 : this.toMove; },
    variants: [{ id: 'ten', label: 'Ten hands' }, { id: 'out', label: 'Until one is out' }], variant: 'ten', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'out' ? 'out' : 'ten'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'You and the Scribe each start with 30 counters, and each hand both put one in the pot. The pack has forty cards: aces, twos to sevens and the three courts of each suit.',
      'Two cards each, then a round of vying. Vie to put a counter in; the other must see you (match it), vie again, or fold and lose the pot. If neither vies, both pass.',
      'Two more cards each. You may then discard up to two and draw as many: click the cards, then exchange them, or keep your hand.',
      'A second round of vying, where you may also vie the rest: three counters, after which there is no more vying. Then both hands are shown.',
      'Hands, high to low: chorus (four of a kind), fluxus (all four of one suit), supremus (the ace, six and seven of one suit, 55), primero (one of each suit), and numerus (the best two or three of one suit). Within a kind, the higher total wins: seven 21, six 18, ace 16, five 15, four 14, three 13, two 12, courts 10. If both are equal, the elder hand (not the dealer) wins.',
      'The game is ten hands (or until one of you has no counters left). Whoever has more counters wins.',
      'Three to six can play (choose in Options). The vying goes round the table from the dealer\'s left until everyone still in has matched the last vie; you may fold whenever you owe, and the last left in takes the pot. Nobody may vie more than every other player still in can meet. At the show the best hand takes the pot, and of equal hands the one nearer the dealer\'s left. A player with no counters sits out, and the game ends when one player holds them all, or after ten hands.'
    ],
    source: 'Primero in the English form John Florio describes for two players (1591), with the hands, values and vying of Cardano and Minsheu, after the reconstructions of Justin du Coeur and pagat.com. The hall plays one exchange and limits each round to two vies.',
    init() {
      this.n = this.playerCount();
      if (this.n > 2) return this.mInit();
      this.colours = ['South', 'North'];
      this.purse = [30, 30]; this.handNo = 0; this.dealer = 1; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      this.stock = prShuffle(PR_PACK.slice()); this.handNo++; this.dealer = 1 - this.dealer; this.eldest = 1 - this.dealer;
      this.hands = [[], []]; this.discards = [[], []];
      this.pot = 0; this.marked = []; this.swapped = [false, false]; this.shown = false; this.notes = [];
      for (const p of [0, 1]) { const a = Math.min(1, this.purse[p]); this.purse[p] -= a; this.pot += a; }
      for (let k = 0; k < 2; k++) for (const p of [this.eldest, this.dealer]) this.hands[p].push(this.stock.pop());
      this.vies = [0, 0]; // what each player has put in during this round of vying
      this.startRound('bet1');
    },
    startRound(stage) { this.stage = stage; this.inRound = [0, 0]; this.acted = [false, false]; this.raises = 0; this.rest = false; this.toMove = this.eldest; },
    owe(p) { return this.inRound[1 - p] - this.inRound[p]; },
    put(p, n) { const a = Math.min(n, this.purse[p]); this.purse[p] -= a; this.pot += a; this.inRound[p] += a; return a; },
    // What the player in seat "me" is told (online, the second seat reads its own hand and the first seat's vies).
    prompt0(me = 0) {
      if (this.many) return this.mPrompt(me);
      switch (this.stage) {
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
        case 'swap': return `You may discard up to two cards and draw as many: click them, then exchange.${this.marked.length ? ` (${this.marked.length} marked)` : ''}`;
        default: {
          const o = this.owe(me), now = prValue(this.hands[me]);
          const hand = this.hands[me].length === 4 ? ` You hold ${PR_TYPE_NAME[now.type]} of ${now.pts}.` : '';
          return (o > 0 ? `The Scribe has vied ${o}. See it, vie again, or fold.` : 'Vie, or pass.') + hand;
        }
      }
    },
    legal(pl) {
      if (this.many) return this.mLegal(pl);
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      if ((this.toMove === 0) !== (pl === 0)) return [];
      const p = this.toMove;
      if (this.stage === 'swap') {
        const out = this.hands[p].filter(c => this.marked.includes(c) || this.marked.length < 2).map(card => ({ pl, kind: 'mark', card }));
        out.push({ pl, kind: 'swap', cards: this.marked.slice(), label: this.marked.length ? `Exchange ${this.marked.length === 1 ? 'one card' : 'two cards'}` : 'Keep this hand' });
        return out;
      }
      const o = this.owe(p), out = [];
      if (o > 0) {
        out.push({ pl, kind: 'see', label: `See (${Math.min(o, this.purse[p])})` });
        if (!this.rest && this.raises < 2 && this.purse[p] > o && this.purse[1 - p] > 0) out.push({ pl, kind: 'vie', label: 'Vie again (+1)' });
        out.push({ pl, kind: 'fold', label: 'Fold' });
      } else {
        out.push({ pl, kind: 'pass', label: 'Pass' });
        if (this.purse[p] > 0 && this.purse[1 - p] > 0 && this.raises < 2) {
          out.push({ pl, kind: 'vie', label: 'Vie (1)' });
          if (this.stage === 'bet2' && this.purse[p] >= 3) out.push({ pl, kind: 'rest', label: 'Vie the rest (3)' });
        }
      }
      return out;
    },
    apply(m) {
      if (this.many) return this.mApply(m);
      const p = m.pl === 0 ? 0 : 1, events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `Hand ${this.handNo}: ${this.dealer ? 'the Scribe deals' : 'you deal'}, and both put a counter in the pot.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); return { note: '', events: [{ type: 'mark' }] }; }
      const s = this.toMove;
      if (m.kind === 'swap') {
        const out = m.cards.slice(), h = this.hands[s];
        out.forEach(c => { h.splice(h.indexOf(c), 1); this.discards[s].push(c); });
        const got = out.map(() => this.stock.pop()); h.push(...got);
        this.swapped[s] = true; this.marked = [];
        events.push({ type: 'swap', seat: s, out, got });
        const note = s === 0 ? (out.length ? `You discard ${out.length} and draw the ${got.map(prName).join(' and the ')}.` : 'You keep your hand.') : (out.length ? `The Scribe exchanges ${out.length === 1 ? 'one card' : 'two cards'}.` : 'The Scribe keeps its hand.');
        // publicNote: what the other player is told online, without the cards drawn.
        const publicNote = out.length ? `${this.who(s)} ${s ? 'exchanges' : 'exchange'} ${out.length === 1 ? 'one card' : 'two cards'}.` : `${this.who(s)} ${s ? 'keeps its' : 'keep your'} hand.`;
        if (!this.swapped[1 - s]) this.toMove = 1 - s; else this.startRound('bet2');
        return { note, publicNote, events };
      }
      let note = '';
      if (m.kind === 'fold') { this.acted[s] = true; return this.endHand(1 - s, `${this.who(s)} ${s ? 'folds' : 'fold'}.`, events); }
      if (m.kind === 'pass') note = `${this.who(s)} ${s ? 'passes' : 'pass'}.`;
      if (m.kind === 'see') { const a = this.put(s, this.owe(s)); note = `${this.who(s)} ${s ? 'sees' : 'see'}${a ? ` with ${a}` : ''}.`; events.push({ type: 'chips', seat: s, n: a }); }
      if (m.kind === 'vie' || m.kind === 'rest') {
        const extra = m.kind === 'rest' ? 3 : 1, before = this.owe(s), a = this.put(s, before + extra);
        if (this.owe(s) < 0) { // the other cannot cover more than they hold: the excess comes back
          const over = Math.max(0, this.inRound[s] - this.inRound[1 - s] - this.purse[1 - s]);
          if (over) { this.purse[s] += over; this.pot -= over; this.inRound[s] -= over; }
        }
        this.raises++;
        if (m.kind === 'rest') this.rest = true;
        note = m.kind === 'rest' ? `${this.who(s)} ${s ? 'vies' : 'vie'} the rest: three counters, and no more vying.` : `${this.who(s)} ${s ? 'vies' : 'vie'}${before ? ' again' : ''}.`;
        events.push({ type: 'chips', seat: s, n: a });
      }
      this.acted[s] = true;
      // The round ends when both have acted and nothing is owed.
      if (this.acted[0] && this.acted[1] && this.owe(0) === 0 && this.owe(1) === 0) {
        if (this.stage === 'bet1') {
          for (let k = 0; k < 2; k++) for (const q of [this.eldest, this.dealer]) this.hands[q].push(this.stock.pop());
          this.stage = 'swap'; this.toMove = this.eldest; this.marked = [];
          events.push({ type: 'deal2' });
          return { note: note + ' Two more cards each.', events };
        }
        return this.showdown(note, events);
      }
      // Someone all in: no more can be vied, so a matched bet goes straight on.
      this.toMove = 1 - s;
      return { note, events };
    },
    showdown(note, events) {
      const v = [0, 1].map(p => prValue(this.hands[p])), k = [0, 1].map(p => prKey(this.hands[p]));
      const w = k[0] === k[1] ? this.eldest : k[0] > k[1] ? 0 : 1;
      const tell = `You show ${PR_TYPE_NAME[v[0].type]} of ${v[0].pts}; the Scribe shows ${PR_TYPE_NAME[v[1].type]} of ${v[1].pts}.`;
      this.shown = true; events.push({ type: 'show' });
      return this.endHand(w, `${note} ${tell}${k[0] === k[1] ? ' Equal: the elder hand wins.' : ''}`, events);
    },
    endHand(w, note, events) {
      const pot = this.pot; this.purse[w] += pot; this.pot = 0;
      events.push({ type: 'pot', winner: w, n: pot });
      const notes = [note.trim(), `${w ? 'The Scribe takes' : 'You take'} the pot of ${pot}.`, `Counters: you ${this.purse[0]}, the Scribe ${this.purse[1]}.`];
      const out = this.purse.indexOf(0);
      if (out >= 0 || (this.variant === 'ten' && this.handNo >= 10)) {
        const win = this.purse[0] === this.purse[1] ? 2 : this.purse[0] > this.purse[1] ? 0 : 1;
        this.decided = { winner: win, title: win === 2 ? 'Even' : win === 0 ? 'You win' : 'The Scribe wins', text: (out >= 0 ? `${out ? 'The Scribe has' : 'You have'} no counters left. ` : 'Ten hands played. ') + `You finish with ${this.purse[0]} counters, the Scribe with ${this.purse[1]}.` };
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return { note: notes.join(' '), events };
    },
    passTurn() { if (this.over) return 0; return this.stage === 'next' ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe judges its hand by dealing out the unseen cards many times: its own cards still to come, and a
     * hand for you, each improved by the same exchange. It vies when it expects to win well over half the
     * time, sees when the pot pays for the risk, and now and then vies on nothing. Sharp deals more often,
     * reads your vies (a player who vies twice is seldom weak) and chooses its exchange by trying each one. */
    quickSwap(h, pool) { // the exchange a player makes without thinking hard: keep the best-scoring pair or trio
      if (h.length < 4) return h;
      const v = prValue(h); if (v.type >= 1 && v.pts >= 40) return h;
      const by = [0, 1, 2, 3].map(s => h.filter(c => prSuit(c) === s)), long = by.reduce((a, b) => (b.length > a.length || (b.length === a.length && b.reduce((t, c) => t + prVal(c), 0) > a.reduce((t, c) => t + prVal(c), 0)) ? b : a));
      let keep;
      if (long.length >= 3) keep = long.slice(0, 3);
      else { // two suits paired, or one pair: chase a prime by keeping one of each suit, highest
        keep = by.filter(s => s.length).map(s => s.reduce((a, b) => (prVal(b) > prVal(a) ? b : a)));
        if (keep.length < 2) keep = h.slice().sort((a, b) => prVal(b) - prVal(a)).slice(0, 2);
      }
      while (h.length - keep.length > 2) keep.push(h.find(c => !keep.includes(c)));
      const out = h.filter(c => !keep.includes(c));
      return keep.concat(out.map(() => pool.pop()));
    },
    equity(s, n) {
      const known = new Set(this.hands[s].concat(this.discards[s])), pool0 = PR_PACK.filter(c => !known.has(c));
      const sharp = LEVEL.name === 'sharp' && !this.rollout, opVies = sharp ? this.oppVies || 0 : 0;
      let wins = 0, tries = 0, guard = 0;
      while (tries < n && guard++ < n * 6) {
        const d = prShuffle(pool0.slice());
        let mine = this.hands[s].slice(), his = d.splice(0, this.hands[1 - s].length);
        while (mine.length < 4) mine.push(d.pop());
        while (his.length < 4) his.push(d.pop());
        if (!this.swapped[s]) mine = this.quickSwap(mine, d);
        if (!this.swapped[1 - s]) his = this.quickSwap(his, d);
        // Read the other's vying: a strong showing makes weak hands for them less likely.
        if (opVies) { const hv = prValue(his); if (hv.type === 0 && hv.pts < 40 && Math.random() < 0.35 * opVies) continue; }
        const a = prKey(mine), b = prKey(his);
        wins += a > b || (a === b && this.eldest === s) ? 1 : 0; tries++;
      }
      return tries ? wins / tries : 0.5;
    },
    swapChoice(s) {
      const h = this.hands[s];
      if (LEVEL.name === 'gentle' && !this.rollout) return h.filter(() => Math.random() < 0.25).slice(0, 2);
      const known = new Set(h.concat(this.discards[s])), pool = PR_PACK.filter(c => !known.has(c));
      // Opponents' likely hands, for a percentile.
      const opp = []; for (let k = 0; k < 160; k++) { const d = prShuffle(pool.slice()); opp.push(prKey(this.quickSwap(d.slice(0, 4), d.slice(4)))); }
      opp.sort((a, b) => a - b);
      const pct = key => { let lo = 0, hi = opp.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (opp[mid] < key) lo = mid + 1; else hi = mid; } return lo / opp.length; };
      const sets = [[]]; h.forEach((c, i) => { sets.push([c]); h.forEach((d, j) => { if (j > i) sets.push([c, d]); }); });
      const N = LEVEL.name === 'sharp' ? 40 : 14;
      let best = [], bestV = -1;
      for (const out of sets) {
        const keep = h.filter(c => !out.includes(c)); let t = 0;
        for (let k = 0; k < (out.length ? N : 1); k++) { const d = pool.slice(); const got = out.map(() => d.splice((Math.random() * d.length) | 0, 1)[0]); t += pct(prKey(keep.concat(got))); }
        const v = t / (out.length ? N : 1);
        if (v > bestV + 1e-9) { bestV = v; best = out; }
      }
      return best;
    },
    aiPlan(pl) {
      if (this.many) return this.mPlan(pl);
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove;
      if (this.stage === 'swap') { const out = this.swapChoice(s); return out.map(card => ({ pl: s, kind: 'mark', card })).concat([{ pl: s, kind: 'swap', cards: out }]); }
      const ms = this.legal(s), has = k => ms.find(m => m.kind === k), pick = k => [Object.assign({}, has(k), { pl: s })];
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.3) return [Object.assign({}, ms[(Math.random() * ms.length) | 0], { pl: s })];
      const sharp = LEVEL.name === 'sharp';
      this.oppVies = this.inRound[1 - s] > this.inRound[s] ? 1 + this.raises : 0;
      const e = this.equity(s, sharp ? 260 : 90), o = this.owe(s), odds = o / (this.pot + o), bluff = Math.random() < (sharp ? 0.1 : 0.05);
      if (o > 0) {
        if (has('vie') && (e > (sharp ? 0.74 : 0.8) || (bluff && e > 0.35))) return pick('vie');
        if (e >= odds - (sharp ? 0.04 : 0) || e > 0.42) return pick('see');
        return pick('fold');
      }
      if (has('rest') && e > (sharp ? 0.8 : 0.86)) return pick('rest');
      if (has('vie') && (e > (sharp ? 0.6 : 0.64) || bluff)) return pick('vie');
      return pick('pass');
    },
  };

  /* ---------------------------------------------------------------- Ma Diao
   * The trick-taking game of late Ming China, played with the forty money cards: Cash, Strings, Myriads and
   * Tens of Myriads. One banker against three, eight cards each; the banker must take two tricks. Seats as at
   * Whist (0 you, South; 1 West; 2 North; 3 East), but play goes the other way round, counter-clockwise:
   * you, East, North, West. Cards are numbered 0-39: Cash 0-10, Strings 11-19, Myriads 20-28, Tens 29-39,
   * each suit from its lowest card to its highest. */
  const MD_SEAT = ['You', 'West', 'North', 'East'];
  const MD_SUIT = ['Cash', 'Strings', 'Myriads', 'Tens'];
  const MD_START = [0, 11, 20, 29], MD_LEN = [11, 9, 9, 11];
  // Names, from each suit's lowest card up. Cash runs backwards: nine is lowest, Zero (Kongwen) highest.
  const MD_NAMES = [
    ['9 Cash', '8 Cash', '7 Cash', '6 Cash', '5 Cash', '4 Cash', '3 Cash', '2 Cash', '1 Cash', 'Half Cash', 'Zero Cash'],
    ['1 String', '2 Strings', '3 Strings', '4 Strings', '5 Strings', '6 Strings', '7 Strings', '8 Strings', '9 Strings'],
    ['1 Myriad', '2 Myriads', '3 Myriads', '4 Myriads', '5 Myriads', '6 Myriads', '7 Myriads', '8 Myriads', '9 Myriads'],
    ['20 Myriads', '30 Myriads', '40 Myriads', '50 Myriads', '60 Myriads', '70 Myriads', '80 Myriads', '90 Myriads', 'Hundred Myriads', 'Thousand Myriads', 'Myriad Myriads'],
  ];
  // The number a card shows, for the cut: Zero, Half and the three great Tens count as none of 2-8.
  const MD_NUM = [[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0], [1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9, 0, 0, 0]];
  const mdSuit = c => (c >= 29 ? 3 : c >= 20 ? 2 : c >= 11 ? 1 : 0), mdPow = c => c - MD_START[mdSuit(c)];
  const mdName = c => MD_NAMES[mdSuit(c)][mdPow(c)];
  const MD_TOP = [10, 19, 28, 39]; // Zero Cash, 9 Strings, 9 Myriads, Myriad Myriads
  const MD_HUNDRED = 37;
  const mdNext = s => (s + 3) % 4; // counter-clockwise: you, East, North, West
  const mdShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MADIAO = {
    id: 'madiao', name: 'Ma Diao', dice: false, cardName: mdName, seats: 4,
    SEATS: MD_SEAT, SUITS: MD_SUIT, suit: mdSuit, power: mdPow, TOP: MD_TOP, HUNDRED: MD_HUNDRED,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Four players with forty money cards in four suits: Cash, Strings, Myriads and Tens of Myriads. In Cash the order runs backwards, so Zero Cash is highest and 9 Cash lowest; in Strings and Myriads the 9 is highest; in Tens, Myriad Myriads is highest. Eight cards each; eight stay in the stock.',
      'One player is the banker and plays against the other three. Each of the four banks once, and play goes counter-clockwise: you, East, North, West.',
      'The cut decides who leads first. Lead any card. The others may play any card: you need not follow suit. A card of the suit led that beats the highest so far is played face up; any other card goes face down. The highest card of the suit led takes the trick, and its taker leads next.',
      'The banker must take at least two of the eight tricks, or pays each player a stake. Whoever takes three or more tricks is paid a stake: the banker by each player, a player by the banker. A trick taken with the top card of a suit (Zero Cash, 9 Strings, 9 Myriads, Myriad Myriads) is paid a stake the same way, the banker only if it made its two. Win a trick with the Hundred Myriads and take exactly two tricks, and the banker pays you three and each other player one; the banker who does it is paid three by each. Taking all eight is paid eight.',
      'After four deals, the highest total wins.'
    ],
    source: 'Ma Diao as described by Pan Zhiheng and Feng Menglong in the early 17th century, after the summaries of Andrew Lo\'s studies on Wikipedia and The World of Playing Cards. The hall plays the heart of the game and its main payments; the special hands that end a deal at once, and the bonus for the card under the stock, are left out.',
    init() { this.score = [0, 0, 0, 0]; this.dealNo = 0; this.banker = 3; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      this.banker = mdNext(this.banker); this.dealNo++;
      const d = mdShuffle(Array.from({ length: 40 }, (_, i) => i));
      // The cut: a card turned from the shuffled pack names who is dealt to, and so leads, first.
      const cut = d[(Math.random() * 40) | 0], n = MD_NUM[mdSuit(cut)][mdPow(cut)];
      const dealer = mdNext(this.banker), shuffler = (this.banker + 1) % 4, opposite = (this.banker + 2) % 4;
      this.cut = cut; this.leader = n === 4 || n === 8 ? dealer : n === 3 || n === 7 ? this.banker : n === 2 || n === 6 ? shuffler : opposite;
      this.hands = [0, 1, 2, 3].map(s => d.slice(s * 8, s * 8 + 8)); this.stock = d.slice(32);
      this.trick = []; this.won = [[], [], [], []]; this.tricks = [0, 0, 0, 0]; this.played = []; this.faceUp = []; this.nTricks = 0; this.lastTrick = null;
      this.need = 'play'; this.toMove = this.leader; this.notes = [];
      this.sortAll();
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => a - b)); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : MD_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    place(s) { return this.people ? COMPASS[s] : MD_SEAT[s]; }, // a seat by its place, for "for West", "West leads"
    side(s) { return s === this.banker ? 'banker' : 'player'; },
    best() { const led = mdSuit(this.trick[0].card); let b = this.trick[0]; for (const t of this.trick) if (mdSuit(t.card) === led && mdPow(t.card) > mdPow(b.card)) b = t; return b; },
    beats(c) { if (!this.trick.length) return true; const b = this.best().card; return mdSuit(c) === mdSuit(b) && mdPow(c) > mdPow(b); },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      const role = this.banker === me ? 'You are the banker: take at least two tricks.' : `${this.place(this.banker)} is the banker: keep it under two tricks.`;
      if (!this.trick.length) return `${role} Lead any card.`;
      const b = this.best();
      return `${role} The ${mdName(b.card)} holds the trick${b.seat !== me ? ` for ${this.place(b.seat)}` : ''}. Beat it with a higher card of ${MD_SUIT[mdSuit(b.card)]}, or play any card face down.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      return this.hands[s].map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      const events = [];
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: this.cutNote(), events: [{ type: 'deal' }] };
      }
      const s = m.seat, hand = this.hands[s]; hand.splice(hand.indexOf(m.card), 1);
      const up = this.beats(m.card);
      // A card played face down is its player's secret: online, "played" keeps only the cards played face up.
      this.trick.push({ seat: s, card: m.card, up }); if (up || !this.people) this.played.push(m.card); if (up) this.faceUp.push(m.card);
      events.push({ type: 'play', seat: s, card: m.card, up });
      let note = '';
      if (this.trick.length < 4) { this.toMove = mdNext(s); return { note, events }; }
      const b = this.best(), w = b.seat, cards = this.trick.map(t => t.card);
      const seats = this.trick.map(t => t.seat), ups = this.trick.map(t => t.up); // who played each card, and which face up
      this.won[w].push({ card: b.card, cards, seats, ups }); this.tricks[w]++; this.nTricks++; this.lastTrick = { cards, winner: w, top: b.card, ups, seats };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      note = `${this.who(w)} ${this.v(w, 'take', 'takes')} the trick with the ${mdName(b.card)}.`;
      if (this.nTricks === 8) note += ' ' + this.endDeal();
      return { note, events };
    },
    cutNote() { return `Deal ${this.dealNo} of 4. ${isYou(this, this.banker) ? 'You are' : this.place(this.banker) + ' is'} the banker. The cut turns up the ${mdName(this.cut)}: ${isYou(this, this.leader) ? 'you lead' : this.place(this.leader) + ' leads'}.`; },
    // What the deal pays, between the banker and each player.
    payments() {
      const B = this.banker, pay = [0, 0, 0, 0], lines = [], t = this.tricks;
      const flow = (from, to, n) => { pay[from] -= n; pay[to] += n; };
      const others = [0, 1, 2, 3].filter(s => s !== B), made = t[B] >= 2;
      if (!made) { others.forEach(s => flow(B, s, 1)); lines.push(`The banker took ${t[B]}: it pays each player a stake.`); }
      for (let s = 0; s < 4; s++) {
        if (t[s] === 8) { if (s === B) others.forEach(o => flow(o, B, 8)); else flow(B, s, 8); lines.push(`${this.who(s)} took all eight tricks.`); continue; }
        if (t[s] >= 3) { if (s === B) others.forEach(o => flow(o, B, 1)); else flow(B, s, 1); }
        const tops = this.won[s].filter(w => MD_TOP.includes(w.card)).length;
        if (tops && (s !== B || made)) { if (s === B) others.forEach(o => flow(o, B, tops)); else flow(B, s, tops); }
        if (t[s] === 2 && this.won[s].some(w => w.card === MD_HUNDRED)) {
          if (s === B) others.forEach(o => flow(o, B, 3)); else { flow(B, s, 3); others.filter(o => o !== s).forEach(o => flow(o, s, 1)); }
          lines.push(`${this.who(s)} won a trick with the Hundred Myriads and took exactly two.`);
        }
      }
      return { pay, lines };
    },
    endDeal() {
      const { pay, lines } = this.payments();
      pay.forEach((p, s) => { this.score[s] += p; });
      const fmt = n => (n > 0 ? '+' + n : String(n));
      const each = list => [0, 3, 2, 1].map(s => `${isYou(this, s) ? 'you' : this.place(s)} ${list[s]}`).join(', ');
      const notes = lines.concat([`Tricks: ${each(this.tricks)}.`, `This deal: ${each(pay.map(fmt))}.`, `Totals: ${each(this.score)}.`]);
      if (this.dealNo >= 4) {
        const hi = Math.max(...this.score), top = [0, 1, 2, 3].filter(s => this.score[s] === hi);
        const text = `Final totals: ${each(this.score)}.`;
        this.decided = (this.people ? top.length > 1 ? { title: `${top.map(s => this.place(s)).join(' and ')} share the win` } : { title: `${this.place(top[0])} wins` }
          : top.length > 1 ? (top.includes(0) ? { winner: 2, title: 'A shared win' } : { winner: 1, title: `${top.map(s => MD_SEAT[s]).join(' and ')} share the win` })
          : { winner: top[0] === 0 ? 0 : 1, title: top[0] === 0 ? 'You win' : `${MD_SEAT[top[0]]} wins` });
        Object.assign(this.decided, { text, seats: top }, this.people ? { winner: top.length > 1 ? 2 : top[0] === 0 ? 0 : 1 } : {});
      }
      this.notes = notes; this.need = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return MD_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The three players work together against the banker. A player beats the banker's card whenever it can,
     * with its cheapest winning card, and leaves a partner's winning card alone, throwing its weakest card face
     * down. The banker wins tricks cheaply until it has its two, then plays for three. Anyone leads a top card
     * when it holds one, as a sure trick, and otherwise leads from its longest suit. Sharp deals the unseen
     * cards to the others many times and plays each deal out, to pick the card that pays it most. */
    isSure(c) { const su = mdSuit(c); for (let k = c + 1; k < MD_START[su] + MD_LEN[su]; k++) if (!this.faceUp.includes(k)) return false; return true; },
    choose(s, ms) {
      const B = this.banker, cheap = a => a.reduce((x, y) => (mdPow(y) < mdPow(x) ? y : x)), weak = a => a.reduce((x, y) => (this.isSure(y) && !this.isSure(x) ? x : !this.isSure(y) && this.isSure(x) ? y : mdPow(y) < mdPow(x) ? y : x));
      if (!this.trick.length) {
        const sure = ms.filter(c => this.isSure(c) || MD_TOP.includes(c));
        if (sure.length && (s !== B || this.tricks[B] < 3)) return sure[0];
        // From the longest suit, its highest card that is not a sure winner.
        const by = [0, 1, 2, 3].map(su => ms.filter(c => mdSuit(c) === su)), long = by.reduce((a, b) => (b.length > a.length ? b : a));
        return long.reduce((x, y) => (mdPow(y) > mdPow(x) ? y : x));
      }
      const b = this.best(), mates = s !== B && b.seat !== B, beat = ms.filter(c => this.beats(c));
      if (mates && (this.isSure(b.card) || this.trick.length === 3)) return weak(ms); // a partner has it: throw away
      if (s === B && b.seat !== B && beat.length) return cheap(beat);
      if (s !== B && b.seat === B && beat.length) return cheap(beat);
      if (beat.length && this.trick.length === 3) return cheap(beat); // last to play: a trick for oneself
      if (beat.length && s !== B && this.tricks[s] < 2) { const sure = beat.filter(c => this.isSure(c)); if (sure.length) return cheap(sure); }
      return weak(ms);
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, ms = this.hands[s], mv = card => [{ pl: 1, seat: s, kind: 'play', card }];
      if (ms.length === 1) return mv(ms[0]);
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.4) return mv(ms[(Math.random() * ms.length) | 0]);
      if (LEVEL.name === 'sharp' && !this.rollout) return mv(this.sample(s, ms));
      return mv(this.choose(s, ms));
    },
    sample(s, ms) {
      // The cards nobody has seen: in the other hands, in the stock, or played face down by others.
      const known = new Set(this.hands[s].concat(this.faceUp, this.trick.map(t => t.card)));
      const pool = Array.from({ length: 40 }, (_, i) => i).filter(c => !known.has(c));
      const tally = new Map(ms.map(c => [c, 0])), N = 60;
      for (let k = 0; k < N; k++) {
        const d = mdShuffle(pool.slice()), hands = this.hands.map((h, o) => (o === s ? h.slice() : []));
        for (let o = 0; o < 4; o++) if (o !== s) hands[o] = d.splice(0, this.hands[o].length);
        for (const c of ms) {
          const w = Object.create(MADIAO);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), trick: this.trick.map(t => ({ ...t })), won: this.won.map(a => a.map(x => ({ card: x.card, cards: x.cards.slice() }))), tricks: this.tricks.slice(), played: this.played.slice(), faceUp: this.faceUp.slice(), nTricks: this.nTricks, toMove: s, need: 'play', banker: this.banker, score: [0, 0, 0, 0], dealNo: 1, notes: [] });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0;
          while (w.nTricks < 8 && guard++ < 40) w.apply(w.aiPlan()[0]);
          const pay = w.payments().pay[s];
          tally.set(c, tally.get(c) + pay);
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
  };

  /* -------------------------------------------------------------- Pope Joan
   * The 18th-century English round game on its staking board of eight compartments. Three to eight players, four
   * by default (0 you, South; 1 West; 2 North; 3 East; roundNames for other counts), and a dead hand (seat n)
   * nobody plays from; play goes to the left. The cards are dealt evenly to the players and the dead hand, which
   * takes the odd ones and the turn-up. A French pack without
   * the eight of diamonds, numbered suit * 13 + rank (rank 0 the ace, which is low here; king 12 highest).
   * Spades, hearts, diamonds, clubs. The nine of diamonds is the Pope. */
  const PJ_SEAT = ['You', 'West', 'North', 'East'];
  const PJ_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PJ_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const pjSuit = c => (c / 13) | 0, pjRank = c => c % 13;
  const PJ_POPE = 2 * 13 + 8, PJ_GONE = 2 * 13 + 7; // the nine of diamonds; the eight of diamonds, taken out
  const pjName = c => (c === PJ_POPE ? 'nine of diamonds, the Pope' : `${PJ_RANK[pjRank(c)]} of ${PJ_SUIT[pjSuit(c)]}`);
  // The board's compartments, in the order they are painted round it, and what the dealer puts on each.
  const PJ_BOX = ['pope', 'matrimony', 'intrigue', 'ace', 'king', 'queen', 'jack', 'game'];
  const PJ_BOX_NAME = { pope: 'Pope', matrimony: 'Matrimony', intrigue: 'Intrigue', ace: 'Ace', king: 'King', queen: 'Queen', jack: 'Jack', game: 'Game' };
  const PJ_DRESS = { pope: 6, matrimony: 2, intrigue: 2, ace: 1, king: 1, queen: 1, jack: 1, game: 1 };
  const PJ_HONOUR = { 0: 'ace', 12: 'king', 11: 'queen', 10: 'jack' };
  const pjShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const POPEJOAN = {
    id: 'popejoan', name: 'Pope Joan', dice: false, cardName: pjName, seats: 4, seatCounts: [3, 4, 5, 6, 7, 8], seatsDefault: 4,
    get SEATS() { return this.seats === 4 ? PJ_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: PJ_SUIT, BOX: PJ_BOX, BOX_NAME: PJ_BOX_NAME, POPE: PJ_POPE,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: '4', label: 'Four deals' }, { id: '8', label: 'Eight deals' }], variant: '4', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '8' ? '8' : '4'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Four players with 30 counters each, and a board of eight compartments. Each dealer dresses the board: six counters on Pope, two each on Matrimony and Intrigue, one each on Ace, King, Queen, Jack and Game. Counters not won stay for the next deal.',
      'The pack has no eight of diamonds. Ten cards each, ten to a dead hand that nobody plays, and the last card turned up for trumps (three to eight can play, chosen in Options: the cards are dealt evenly round the players and the dead hand, which takes any left over). If it is the ace, king, queen or jack of trumps, or the nine of diamonds (the Pope), the dealer takes that compartment at once.',
      'The player left of the dealer leads the lowest card they hold of any suit they choose. Whoever holds the next card up in that suit plays it, and so on, aces low, kings high. The run stops at a king, or when the next card is in the dead hand or out of the pack (the seven of diamonds always stops, since there is no eight). Whoever played the last card leads again, the lowest card of any suit. Here the cards that follow are played for you.',
      'Play the ace, king, queen or jack of trumps and take that compartment; play the Pope and take Pope. Play both the queen and jack of trumps for Intrigue, both the king and queen for Matrimony.',
      'The first to play their last card takes Game, and a counter from each other player for every card they still hold; whoever still holds the Pope pays nothing.',
      'After four deals (or eight), whoever has most counters wins.'
    ],
    source: 'Pope Joan as David Parlett gives it from the Victorian sources, with Wikipedia\'s account of the deal and the turn-up. The hall deals ten to each player and ten and the turn-up to the dead hand.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.purse = Array(this.n).fill(30); this.board = Object.fromEntries(PJ_BOX.map(b => [b, 0])); this.dealNo = 0; this.dealer = this.n - 1; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    get limit() { return +this.variant; },
    deal() {
      const n = this.n; this.dealer = (this.dealer + 1) % n; this.dealNo++;
      const d = pjShuffle(Array.from({ length: 52 }, (_, i) => i).filter(c => c !== PJ_GONE)), per = Math.floor(50 / (n + 1));
      this.hands = this.seatList().map(k => d.slice(k * per, k * per + per)).concat([d.slice(n * per, 50)]); // the dead hand last
      this.turnUp = d[50]; this.hands[n].push(this.turnUp); this.trump = pjSuit(this.turnUp);
      this.played = []; this.playedBy = []; this.honours = {}; this.claimed = []; this.notes = []; this.run = [];
      this.dressed = {};
      for (const b of PJ_BOX) { const a = Math.min(PJ_DRESS[b], this.purse[this.dealer]); this.purse[this.dealer] -= a; this.board[b] += a; this.dressed[b] = a; }
      this.sortAll();
      const r = pjRank(this.turnUp), won = this.turnUp === PJ_POPE ? 'pope' : PJ_HONOUR[r];
      this.turnNote = '';
      if (won) { const n = this.take(this.dealer, won); this.turnNote = `The ${pjName(this.turnUp)} is turned up: ${isYou(this, this.dealer) ? 'you take' : this.who(this.dealer) + ' takes'} ${PJ_BOX_NAME[won]} (${n}).`; }
      this.need = 'lead'; this.toMove = (this.dealer + 1) % n;
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => a - b)); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    take(s, box) { const n = this.board[box]; this.purse[s] += n; this.board[box] = 0; this.claimed.push({ seat: s, box, n }); return n; },
    holder(c) { for (let k = 0; k <= this.n; k++) if (this.hands[k].includes(c)) return k; return -1; },
    leads(s) { // the lowest card of each suit the player holds
      const out = []; for (let su = 0; su < 4; su++) { const cs = this.hands[s].filter(c => pjSuit(c) === su); if (cs.length) out.push(Math.min(...cs)); }
      return out;
    },
    prompt0() {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      return `${PJ_SUIT[this.trump][0].toUpperCase() + PJ_SUIT[this.trump].slice(1)} are trumps. Lead the lowest card of any suit: click it.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      return this.leads(s).map(card => ({ pl, seat: s, kind: 'lead', card }));
    },
    // Play one card from a hand, and take what it wins.
    playCard(s, c, events, notes) {
      const h = this.hands[s]; h.splice(h.indexOf(c), 1); this.played.push(c); if (this.playedBy) this.playedBy.push({ seat: s, card: c });
      events.push({ type: 'play', seat: s, card: c });
      const r = pjRank(c);
      const wins = [];
      if (c === PJ_POPE) wins.push('pope');
      if (pjSuit(c) === this.trump && PJ_HONOUR[r]) {
        wins.push(PJ_HONOUR[r]); this.honours[PJ_HONOUR[r]] = s;
        const H = this.honours;
        if ((r === 11 || r === 10) && H.queen === s && H.jack === s) wins.push('intrigue');
        if ((r === 12 || r === 11) && H.king === s && H.queen === s) wins.push('matrimony');
      }
      for (const b of wins) { const n = this.take(s, b); events.push({ type: 'win', seat: s, box: b, n }); notes.push(`${this.who(s)} ${this.v(s, 'take', 'takes')} ${PJ_BOX_NAME[b]}${n ? ` (${n})` : ', which is empty'}.`); }
    },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: `Deal ${this.dealNo}. ${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')} and dresses the board; ${PJ_SUIT[this.trump]} are trumps. ${this.turnNote}`.trim(), events: [{ type: 'deal' }] };
      }
      const events = [], notes = [];
      let s = m.seat, c = m.card;
      this.run = [];
      this.playCard(s, c, events, notes); this.run.push({ seat: s, card: c });
      // The run goes on while someone at the table holds the next card up.
      while (this.hands[s].length) {
        const nx = c + 1, su = pjSuit(c);
        if (pjRank(c) === 12 || nx === PJ_GONE || pjSuit(nx) !== su) break;
        const k = this.holder(nx);
        if (k < 0 || k === this.n) break;
        s = k; c = nx; this.playCard(s, c, events, notes); this.run.push({ seat: s, card: c });
      }
      events.push({ type: 'stop', seat: s, card: c });
      const why = pjRank(c) === 12 ? 'a king' : c + 1 === PJ_GONE ? 'there is no eight of diamonds' : 'the next card is in the dead hand';
      let note = `${this.who(m.seat)} ${this.v(m.seat, 'lead', 'leads')} the ${pjName(m.card)}${this.run.length > 1 ? `, and the run goes to the ${pjName(c)}` : ''}${this.hands[s].length ? `: stop, ${why}` : ''}.`;
      if (notes.length) note += ' ' + notes.join(' ');
      if (!this.hands[s].length) { note += ' ' + this.endDeal(s, events); return { note, events }; }
      this.toMove = s;
      note += ` ${this.who(s)} ${this.v(s, 'lead', 'leads')} next.`;
      return { note, events };
    },
    endDeal(w, events) {
      const n0 = this.take(w, 'game'); let got = 0; const lines = [];
      for (const s of this.seatList()) {
        if (s === w) continue;
        if (this.hands[s].includes(PJ_POPE)) { lines.push(`${this.who(s)} ${this.v(s, 'hold', 'holds')} the Pope and ${this.v(s, 'pay', 'pays')} nothing.`); continue; }
        const n = Math.min(this.hands[s].length, this.purse[s]); this.purse[s] -= n; this.purse[w] += n; got += n;
      }
      events.push({ type: 'out', seat: w, n: got + n0 });
      const notes = [`${this.who(w)} ${this.v(w, 'are', 'is')} out of cards and ${this.v(w, 'take', 'takes')} Game (${n0}), and ${got} for the cards still held.`].concat(lines);
      const left = PJ_BOX.filter(b => this.board[b]).map(b => `${PJ_BOX_NAME[b]} ${this.board[b]}`);
      if (left.length) notes.push(`Left on the board: ${left.join(', ')}.`);
      const each = () => this.seatList().map(s => `${isYou(this, s) ? 'you' : this.who(s)} ${this.purse[s]}`).join(', ');
      notes.push(`Counters: ${each()}.`);
      if (this.dealNo >= this.limit) {
        const hi = Math.max(...this.purse), top = this.seatList().filter(s => this.purse[s] === hi);
        const text = `Final counters: ${each()}.`;
        this.decided = this.people ? { winner: top.length > 1 ? 2 : top[0] === 0 ? 0 : 1, title: top.length > 1 ? `${top.map(s => this.who(s)).join(' and ')} share the win` : `${this.who(top[0])} wins`, text }
          : top.length > 1 ? (top.includes(0) ? { winner: 2, title: 'A shared win', text } : { winner: 1, title: `${top.map(s => this.SEATS[s]).join(' and ')} share the win`, text })
          : { winner: top[0] === 0 ? 0 : 1, title: top[0] === 0 ? 'You win' : `${this.SEATS[top[0]]} wins`, text };
        this.decided.seats = top;
      }
      this.notes = notes; this.need = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The only choice is which suit to lead. The Scribe leads the suit that lets it play the most cards in a
     * row, above all one that runs up to its own king (so it keeps the lead) or through the honours it holds,
     * and it saves the Pope for a run of diamonds. Sharp deals the unseen cards (the other hands and the dead
     * hand) many times and plays the deal out from each choice, to see which wins it most counters. */
    choose(s, ms) {
      const h = this.hands[s], seen = new Set(this.played.concat(h));
      const score = c => {
        let n = 0, x = c, tops = 0;
        while (h.includes(x)) { n++; if (x === PJ_POPE || (pjSuit(x) === this.trump && PJ_HONOUR[pjRank(x)])) tops += 3; if (pjRank(x) === 12 || x + 1 === PJ_GONE) { tops += 2; break; } x++; }
        const nx = x; // the first card after the run: where it might go
        if (pjSuit(nx) === pjSuit(c) && pjRank(nx) <= 12 && !seen.has(nx) && nx !== PJ_GONE) tops -= 0.5;
        return n + tops + Math.random() * 0.3;
      };
      return ms.reduce((a, b) => (score(b) > score(a) ? b : a));
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, ms = this.leads(s), mv = card => [{ pl: 1, seat: s, kind: 'lead', card }];
      if (ms.length === 1) return mv(ms[0]);
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.5) return mv(ms[(Math.random() * ms.length) | 0]);
      if (LEVEL.name === 'sharp' && !this.rollout) return mv(this.sample(s, ms));
      return mv(this.choose(s, ms));
    },
    sample(s, ms) {
      const known = new Set(this.hands[s].concat(this.played, [this.turnUp]));
      const pool = Array.from({ length: 52 }, (_, i) => i).filter(c => c !== PJ_GONE && !known.has(c));
      const tally = new Map(ms.map(c => [c, 0])), N = 40;
      for (let k = 0; k < N; k++) {
        const d = pjShuffle(pool.slice()), hands = this.hands.map((h, o) => (o === s ? h.slice() : []));
        const dead = this.n;
        for (let o = 0; o <= dead; o++) if (o !== s) { const need = this.hands[o].length - (o === dead ? 1 : 0); hands[o] = d.splice(0, need); if (o === dead) hands[o].push(this.turnUp); }
        for (const c of ms) {
          const w = Object.create(POPEJOAN);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), played: this.played.slice(), honours: { ...this.honours }, claimed: [], board: { ...this.board }, purse: this.purse.slice(), trump: this.trump, turnUp: this.turnUp, toMove: s, need: 'lead', dealNo: 1, variant: '8', notes: [], run: [], n: this.n, seats: this.seats, people: this.people });
          const before = w.purse[s];
          w.apply({ pl: 1, seat: s, kind: 'lead', card: c });
          let guard = 0;
          while (w.need === 'lead' && guard++ < 60) w.apply(w.aiPlan()[0]);
          tally.set(c, tally.get(c) + w.purse[s] - before);
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
  };

  /* ------------------------------------------------------------- Nain Jaune
   * The French game of the yellow dwarf, as played since the Encyclopédie méthodique of 1789: three to eight
   * players each for themselves, four by default (0 you, South; 1 West; 2 North; 3 East; roundNames for other
   * counts), play to the left. A full French pack numbered suit * 13 + rank, rank 0 the ace, which is low (it
   * counts one), king 12 highest. Spades, hearts, diamonds, clubs. The cards are dealt evenly; what is left over
   * is the talon, which nobody plays. Five honours each have a compartment on the board: the ten of diamonds,
   * the jack of clubs, the queen of spades, the king of hearts and, in the middle, the seven of diamonds, the
   * Dwarf. Every player stakes 1 to 5 on them at each deal. */
  const NJ_SEAT = ['You', 'West', 'North', 'East'];
  const NJ_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const NJ_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const njSuit = c => (c / 13) | 0, njRank = c => c % 13;
  const njPips = c => Math.min(10, njRank(c) + 1); // what a card left in hand costs: courts 10, aces 1
  const NJ_BOX = ['ten', 'jack', 'queen', 'king', 'dwarf'];
  const NJ_STAKE = { ten: 1, jack: 2, queen: 3, king: 4, dwarf: 5 };
  const NJ_CARD = { ten: 2 * 13 + 9, jack: 3 * 13 + 10, queen: 0 * 13 + 11, king: 1 * 13 + 12, dwarf: 2 * 13 + 6 };
  const NJ_HONOUR = Object.fromEntries(NJ_BOX.map(b => [NJ_CARD[b], b]));
  const NJ_BOX_NAME = { ten: 'the Ten', jack: 'the Jack', queen: 'the Queen', king: 'the King', dwarf: 'the Dwarf' };
  const NJ_EACH = { 3: 15, 4: 12, 5: 9, 6: 8, 7: 7, 8: 6 }; // cards to each player; the rest is the talon
  const njName = c => (c === NJ_CARD.dwarf ? 'seven of diamonds, the Dwarf' : `${NJ_RANK[njRank(c)]} of ${NJ_SUIT[njSuit(c)]}`);
  const njShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAINJAUNE = {
    id: 'nainjaune', name: 'Nain Jaune', dice: false, cardName: njName, seats: 4, seatCounts: [3, 4, 5, 6, 7, 8], seatsDefault: 4,
    get SEATS() { return this.seats === 4 ? NJ_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: NJ_SUIT, BOX: NJ_BOX, BOX_NAME: NJ_BOX_NAME, BOX_CARD: NJ_CARD, STAKE: NJ_STAKE, RANKS: NJ_RANK,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: 'round', label: 'A deal each' }, { id: 'two', label: 'Two deals each' }], variant: 'round', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'two' ? 'two' : 'round'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Four players with 120 counters each, and a board of five compartments: the ten of diamonds, the jack of clubs, the queen of spades and the king of hearts in the corners, and the seven of diamonds, the Yellow Dwarf, in the middle. At every deal each player stakes 1 on the Ten, 2 on the Jack, 3 on the Queen, 4 on the King and 5 on the Dwarf. Stakes nobody wins stay for the next deal.',
      'Twelve cards each from a full pack, aces low; the four left over are the talon, which nobody plays. Three to eight can play, chosen in Options: 15 cards each for three, 9 for five, 8 for six, 7 for seven and 6 for eight.',
      'The player left of the dealer plays any card, then goes on up the ranks in any suit, the ace, then a two, then a three, for as long as they can. When they cannot, they say "sans" (without) the next rank, and the first player to their left who holds it carries on. A king always ends the run, and so does a rank nobody holds: then the last to play starts a new run with any card.',
      'Play one of the five honours and take its compartment.',
      'The first to play their last card wins the deal. Every other player pays them what is left in hand: 10 for each court card, 1 for an ace, the number for the rest. Whoever is still holding an honour also pays its compartment as much again. To play out your whole hand at your first turn, before anyone else plays, is an Opera: you also sweep the board.',
      'After a deal each (or two), or when someone cannot stake, whoever has most counters wins.'
    ],
    source: 'Nain Jaune as played since the Encyclopédie méthodique (1789), after Wikipedia\'s account of the modern rules and David Parlett. The 1760 rules, with runs in suit and the stops called hocs, are told on the placard.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.purse = Array(this.n).fill(120); this.board = Object.fromEntries(NJ_BOX.map(b => [b, 0])); this.dealNo = 0; this.dealer = this.n - 1; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    get limit() { return this.n * (this.variant === 'two' ? 2 : 1); },
    deal() {
      const n = this.n, k = NJ_EACH[n]; this.dealer = (this.dealer + 1) % n; this.dealNo++;
      const d = njShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.hands = this.seatList().map(s => d.slice(s * k, s * k + k)); this.talon = d.slice(n * k);
      this.played = []; this.playedBy = []; this.claimed = []; this.notes = []; this.run = []; this.cur = -1;
      for (const s of this.seatList()) for (const b of NJ_BOX) { const a = Math.min(NJ_STAKE[b], this.purse[s]); this.purse[s] -= a; this.board[b] += a; }
      this.sortAll();
      this.need = 'lead'; this.toMove = (this.dealer + 1) % n; this.opener = this.toMove; this.others = false;
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => njRank(a) - njRank(b) || a - b)); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    take(s, box) { const n = this.board[box]; this.purse[s] += n; this.board[box] = 0; this.claimed.push({ seat: s, box, n }); return n; },
    holds(s, r) { return this.hands[s].some(c => njRank(c) === r); },
    prompt0() {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.need === 'follow') return `Go on with ${/^[ae]/.test(NJ_RANK[this.cur + 1]) ? 'an' : 'a'} ${NJ_RANK[this.cur + 1]}: click one.`;
      return 'Start a run with any card: click it.';
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      const h = this.hands[s], cs = this.need === 'lead' ? h : h.filter(c => njRank(c) === this.cur + 1);
      return cs.map(card => ({ pl, seat: s, kind: this.need, card }));
    },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: `Deal ${this.dealNo}. ${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}; everyone stakes on the board. ${this.who(this.toMove)} ${this.v(this.toMove, 'start', 'starts')}.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, c = m.card, events = [], h = this.hands[s];
      if (this.need === 'lead') this.run = [];
      h.splice(h.indexOf(c), 1); this.played.push(c); this.playedBy.push({ seat: s, card: c }); this.run.push({ seat: s, card: c });
      if (s !== this.opener) this.others = true;
      events.push({ type: 'play', seat: s, card: c });
      let note = `${this.who(s)} ${this.v(s, 'play', 'plays')} the ${njName(c)}.`;
      const box = NJ_HONOUR[c];
      if (box) { const n = this.take(s, box); events.push({ type: 'win', seat: s, box, n }); note += ` ${this.who(s)} ${this.v(s, 'take', 'takes')} ${NJ_BOX_NAME[box]}${n ? ` (${n})` : ', which is empty'}.`; }
      if (!h.length) { note += ' ' + this.endDeal(s, events); return { note, events }; }
      const r = njRank(c);
      if (r === 12) { this.need = 'lead'; this.toMove = s; this.cur = -1; events.push({ type: 'stop', seat: s }); note += ` A king ends the run: ${isYou(this, s) ? 'you start' : this.who(s) + ' starts'} another.`; return { note, events }; }
      // The next rank up: the player goes on if they hold it, otherwise the first to their left who does.
      // (Online, a page plays the server's move with the seat it found, m.next: the page cannot see the hands.)
      let k = -1;
      if (m.next != null) k = m.next;
      else for (let i = 0; i < this.n; i++) { const t = (s + i) % this.n; if (this.holds(t, r + 1)) { k = t; break; } }
      const moveFacts = { next: k };
      if (k < 0) { this.need = 'lead'; this.toMove = s; this.cur = -1; events.push({ type: 'stop', seat: s }); note += ` Nobody has ${/^[ae]/.test(NJ_RANK[r + 1]) ? 'an' : 'a'} ${NJ_RANK[r + 1]}: ${isYou(this, s) ? 'you start' : this.who(s) + ' starts'} another run.`; return { note, events, moveFacts }; }
      this.need = 'follow'; this.cur = r; this.toMove = k;
      if (k !== s) { events.push({ type: 'pass', seat: s, to: k }); note += ` ${isYou(this, s) ? 'You are' : this.who(s) + ' is'} sans ${NJ_RANK[r + 1]}; ${this.who(k)} ${this.v(k, 'go', 'goes')} on.`; }
      return { note, events, moveFacts };
    },
    endDeal(w, events) {
      const opera = !this.others && w === this.opener, lines = [];
      let got = 0;
      for (const s of this.seatList()) {
        if (s === w) continue;
        const owe = this.hands[s].reduce((t, c) => t + njPips(c), 0), n = Math.min(owe, this.purse[s]);
        this.purse[s] -= n; this.purse[w] += n; got += n;
        for (const c of this.hands[s]) {
          const b = NJ_HONOUR[c]; if (!b) continue;
          const p = Math.min(this.board[b], this.purse[s]); this.purse[s] -= p; this.board[b] += p;
          lines.push(`${this.who(s)} ${this.v(s, 'hold', 'holds')} the ${njName(c)} and ${this.v(s, 'pay', 'pays')} ${NJ_BOX_NAME[b]} ${p} more.`);
          events.push({ type: 'bete', seat: s, box: b, n: p });
        }
      }
      let swept = 0;
      if (opera) for (const b of NJ_BOX) swept += this.take(w, b);
      events.push({ type: 'out', seat: w, n: got + swept, opera });
      const notes = [`${this.who(w)} ${this.v(w, 'are', 'is')} out of cards${opera ? ' at the first turn: an Opera!' : ''} and ${this.v(w, 'take', 'takes')} ${got} for the cards still held${opera ? `, and the whole board (${swept})` : ''}.`].concat(lines);
      const left = NJ_BOX.filter(b => this.board[b]).map(b => `${NJ_BOX_NAME[b].replace('the ', '')} ${this.board[b]}`);
      if (left.length) notes.push(`On the board: ${left.join(', ')}.`);
      const each = () => this.seatList().map(s => `${isYou(this, s) ? 'you' : this.who(s)} ${this.purse[s]}`).join(', ');
      notes.push(`Counters: ${each()}.`);
      const broke = this.seatList().filter(s => this.purse[s] < 15);
      if (this.dealNo >= this.limit || broke.length) {
        const hi = Math.max(...this.purse), top = this.seatList().filter(s => this.purse[s] === hi);
        const text = `${broke.length && this.dealNo < this.limit ? `${broke.map(s => this.who(s)).join(' and ')} cannot stake another deal. ` : ''}Final counters: ${each()}.`;
        this.decided = this.people ? { winner: top.length > 1 ? 2 : top[0] === 0 ? 0 : 1, title: top.length > 1 ? `${top.map(s => this.who(s)).join(' and ')} share the win` : `${this.who(top[0])} wins`, text }
          : top.length > 1 ? (top.includes(0) ? { winner: 2, title: 'A shared win', text } : { winner: 1, title: `${top.map(s => this.SEATS[s]).join(' and ')} share the win`, text })
          : { winner: top[0] === 0 ? 0 : 1, title: top[0] === 0 ? 'You win' : `${this.SEATS[top[0]]} wins`, text };
        this.decided.seats = top;
      }
      this.notes = notes; this.need = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* Leading is the real choice. The Scribe starts the run it can carry furthest by itself, above all one that
     * climbs through its honours or up to its own king (so it keeps the lead), and it sheds its courts, which cost
     * ten apiece if someone else goes out. Of several cards of the rank to play, an honour goes first, and then
     * the card whose suit it holds least of (it makes no difference to the run). Sharp deals the unseen cards
     * many times and plays the deal out from each lead, to see which wins it most counters. */
    reach(s, c) { // the cards this player can play in a row from c, taking an honour where it can
      const h = this.hands[s].slice(), out = [];
      let r = njRank(c), x = c;
      for (;;) {
        h.splice(h.indexOf(x), 1); out.push(x);
        if (r === 12) break;
        const nx = h.filter(y => njRank(y) === r + 1); if (!nx.length) break;
        x = nx.find(y => NJ_HONOUR[y]) ?? nx[0]; r++;
      }
      return out;
    },
    leadScore(s, c) {
      const run = this.reach(s, c), last = run[run.length - 1];
      let v = run.length * 1.5 + run.reduce((t, x) => t + (NJ_HONOUR[x] ? 2 + this.board[NJ_HONOUR[x]] / 8 : 0) + njPips(x) / 12, 0);
      if (njRank(last) === 12) v += 2.5;
      if (run.length === this.hands[s].length) v += 50; // out at once
      return v + Math.random() * 0.4;
    },
    followCard(s, ms, h = this.hands[s]) {
      const hon = ms.find(m => NJ_HONOUR[m.card]); if (hon) return hon;
      const per = su => h.filter(c => njSuit(c) === su).length;
      return ms.reduce((a, b) => (per(njSuit(b.card)) < per(njSuit(a.card)) ? b : a));
    },
    // A turn's plan is the card to play and every card after it the same player goes on with: a player holding
    // the next rank always plays it, so the whole of their part of the run is known at once.
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, ms = this.legal(this.people ? s : s === 0 ? 0 : 1);
      let first;
      if (ms.length === 1) first = ms[0];
      else if (this.need === 'follow') first = this.followCard(s, ms);
      else if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.5) first = ms[(Math.random() * ms.length) | 0];
      else if (LEVEL.name === 'sharp' && !this.rollout) first = this.sample(s, ms);
      else first = ms.reduce((a, b) => (this.leadScore(s, b.card) > this.leadScore(s, a.card) ? b : a));
      const plan = [first], h = this.hands[s].filter(c => c !== first.card);
      for (let r = njRank(first.card); r < 12 && h.length; r++) {
        const nx = h.filter(c => njRank(c) === r + 1); if (!nx.length) break;
        const m = this.followCard(s, nx.map(card => ({ pl: first.pl, seat: s, kind: 'follow', card })), h);
        plan.push(m); h.splice(h.indexOf(m.card), 1);
      }
      return plan;
    },
    sample(s, ms) {
      const known = new Set(this.hands[s].concat(this.played)), pool = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
      // One lead per rank is enough to try: the other suits of it play the same run, but for honours.
      const tries = ms.filter((m, i) => ms.findIndex(x => njRank(x.card) === njRank(m.card) && !!NJ_HONOUR[x.card] === !!NJ_HONOUR[m.card]) === i);
      if (tries.length === 1) return tries[0];
      const tally = new Map(tries.map(m => [m.card, 0])), N = 24;
      for (let k = 0; k < N; k++) {
        const d = njShuffle(pool.slice()), hands = this.hands.map((h, o) => (o === s ? h.slice() : d.splice(0, h.length)));
        for (const m of tries) {
          const w = Object.create(NAINJAUNE);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), talon: d.slice(), played: this.played.slice(), playedBy: [], claimed: [], run: [], board: { ...this.board }, purse: this.purse.slice(), toMove: s, need: 'lead', cur: -1, opener: this.opener, others: this.others, dealNo: 1, variant: 'two', notes: [], n: this.n, seats: this.seats, people: this.people });
          const before = w.purse[s];
          w.apply(Object.assign({}, m));
          let guard = 0;
          while (w.need !== 'next' && guard++ < 200) for (const x of w.aiPlan()) w.apply(x);
          tally.set(m.card, tally.get(m.card) + w.purse[s] - before);
        }
      }
      return tries.reduce((a, b) => (tally.get(b.card) > tally.get(a.card) ? b : a));
    },
  };
  /* ------------------------------------------------------- Bell and Hammer
   * Glocke und Hammer, or Schimmel: the Viennese dice game of the early 1800s, as Ravensburger's rules of 1974
   * give it (after Glonnegger). Two to six players, four by default, each named by the colour of their counters.
   * Eight dice, each blank on five faces: six are marked on the sixth face with 1 to 6 pips, one with a bell, one
   * with a hammer. Five picture cards are auctioned, and then pay or are paid on every throw: the Bell, the
   * Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn.
   *
   * A throw's faces are part of the move (faces: eight 0s and 1s, the six number dice, then the bell and the
   * hammer). They come from a seed drawn once the auction is over (in legal, so a page playing the server's moves
   * takes the server's seed with them), and the page and the server throw the same dice; nothing is chosen while
   * the dice are thrown, so knowing the next throw would help nobody. */
  const BH_CARDS = ['bell', 'hammer', 'both', 'schimmel', 'inn'];
  const BH_NAME = { bell: 'the Bell', hammer: 'the Hammer', both: 'the Bell and Hammer', schimmel: 'the Schimmel', inn: 'the Inn' };
  const BH_START = 36, BH_STAKE = 4, BH_LIMIT = 400; // counters each; each player's stake into the pot; throws before the game is called
  // Eight fair dice from a seed: each shows its mark one throw in six.
  function bhThrow(seed) {
    let a = seed >>> 0; const faces = [];
    for (let i = 0; i < 8; i++) {
      a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      faces.push((((t ^ (t >>> 14)) >>> 0) / 4294967296) < 1 / 6 ? 1 : 0);
    }
    return { faces, next: a };
  }
  const bhPips = f => f.slice(0, 6).reduce((t, x, i) => t + (x ? i + 1 : 0), 0);
  const bhSymbol = f => (f[6] && f[7] ? 'both' : f[6] ? 'bell' : f[7] ? 'hammer' : null);
  const BELLHAMMER = {
    ...PLAYERS, maxPlayers: 6, playersDefault: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black'],
    id: 'bellhammer', name: 'Bell and Hammer', dice: false, get first() { return this.toMove == null ? 1 : this.toMove; }, CARDS: BH_CARDS, CARD_NAME: BH_NAME, START: BH_START,
    rules: [
      'Everyone starts with 36 counters and puts 4 into the pot. The five picture cards are auctioned one by one, in a random order: the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn. Bid in turn or pass; the highest bid buys the card and goes into the pot. If nobody bids, the auctioneer takes the card for 1.',
      'Then everyone in turn throws all eight dice. Each die is blank on five sides: six of them have 1 to 6 pips on the sixth, one a bell, one a hammer.',
      'A throw with pips takes that many counters from the pot: for the thrower, or, if a bell or hammer shows, for the owner of that card (the Bell and Hammer when both show).',
      'A throw with no pips pays one counter to the Schimmel: from the thrower, or from the owner of the card whose symbol shows.',
      'The first throw worth more than the pot opens the Inn. From then on, whoever would take a throw worth more than the pot pays the difference to the Inn instead. Nobody ever pays themselves.',
      'The game ends when a throw takes exactly what is left in the pot. Whoever has most counters wins.'
    ],
    source: 'Glocke und Hammer as Ravensburger\'s rules of 1974 give it, after Erwin Glonnegger\'s Das große Spiele-Buch and the German Wikipedia. The hall gives a card nobody bids for to the auctioneer for one counter, and calls the game after 400 throws if the pot is never emptied exactly.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.purse = this.seatList().map(() => BH_START - BH_STAKE); this.pot = BH_STAKE * this.n;
      this.owner = Object.fromEntries(BH_CARDS.map(c => [c, -1]));
      const order = BH_CARDS.slice(); for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
      this.order = order; this.lot = 0; this.auctioneer = 0; this.stage = 'auction';
      this.innOpen = false; this.seed = null; this.throws = 0; this.last = null; this.over = null;
      this.startLot();
    },
    get card() { return this.order[this.lot]; },
    startLot() { this.bid = 0; this.bidder = -1; this.active = this.seatList(); this.toMove = (this.auctioneer + 1) % this.n; },
    get followPrompt() { return this.prompt0(); },
    prompt0() {
      if (this.stage === 'auction') return `${BH_NAME[this.card][0].toUpperCase() + BH_NAME[this.card].slice(1)} is for sale: ${this.bid ? `the bid is ${this.bid}, by ${this.whom(this.bidder)}` : 'no bid yet'}. Bid, or pass.`;
      return 'Throw the eight dice.';
    },
    steps(pl) { // the bids this player can make now: one more, two, five or ten more, as far as their counters go
      const lo = this.bid + 1, out = [];
      for (const d of [0, 1, 4, 9]) if (lo + d <= this.purse[pl] && !out.includes(lo + d)) out.push(lo + d);
      return out;
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'auction') {
        const name = BH_NAME[this.card];
        return this.steps(pl).map(n => ({ pl, kind: 'bid', n, label: `Bid ${n} for ${name}` })).concat([{ pl, kind: 'pass', label: this.bid ? 'Pass' : 'No bid' }]);
      }
      // The seed for the throws is drawn the first time a throw is offered, after the auction (the server's own
      // random numbers, online): nobody can know the dice while the cards are being bid for.
      if (this.seed == null) this.seed = (Math.random() * 4294967296) >>> 0;
      return [{ pl, kind: 'throw', faces: bhThrow(this.seed).faces, label: 'Throw the eight dice' }];
    },
    pay(from, to, n) { // a payment, as far as the payer's counters go
      const k = Math.min(n, this.purse[from]); this.purse[from] -= k; this.purse[to] += k; return k;
    },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'bid') {
        this.bid = m.n; this.bidder = pl;
        const note = `${this.who(pl)} ${this.v(pl, 'bid')} ${m.n} for ${BH_NAME[this.card]}.`;
        return this.nextBidder(note);
      }
      if (m.kind === 'pass') {
        this.active = this.active.filter(s => s !== pl);
        const note = `${this.who(pl)} ${this.v(pl, 'pass', 'passes')}.`;
        return this.nextBidder(note);
      }
      return this.throwDice(pl, m.faces);
    },
    nextBidder(note) {
      const left = this.active.filter(s => s !== this.bidder);
      if (this.bidder >= 0 && !left.length) return this.sell(note, this.bidder, this.bid);
      if (!this.active.length) return this.sell(note, this.auctioneer, Math.min(1, this.purse[this.auctioneer]), true);
      for (let k = 1; k <= this.n; k++) { const s = (this.toMove + k) % this.n; if (this.active.includes(s) && s !== this.bidder) { this.toMove = s; break; } }
      if (!this.steps(this.toMove).length && this.toMove !== this.bidder) { // cannot raise: passes at once
        const s = this.toMove; this.active = this.active.filter(x => x !== s);
        return this.nextBidder(note + ` ${this.who(s)} cannot raise, and ${this.v(s, 'pass', 'passes')}.`);
      }
      return { note, events: [{ type: 'bid' }] };
    },
    sell(note, w, price, unbid) {
      const card = this.card;
      this.purse[w] -= price; this.pot += price; this.owner[card] = w;
      note += unbid ? ` Nobody bids: ${BH_NAME[card]} goes to the auctioneer, ${this.whom(w)}, for ${price}.` : ` Sold: ${BH_NAME[card]} to ${this.whom(w)} for ${price}. The pot holds ${this.pot}.`;
      const events = [{ type: 'sold', card, seat: w, price }];
      this.lot++;
      if (this.lot < BH_CARDS.length) { this.startLot(); note += ` Next, ${BH_NAME[this.card]}.`; return { note, events }; }
      this.stage = 'throw'; this.seed = null; this.toMove = (this.auctioneer + 1) % this.n;
      note += ` Every card is sold, and the pot holds ${this.pot}. ${this.who(this.toMove)} ${this.v(this.toMove, 'throw')} first.`;
      events.push({ type: 'auctionDone' });
      return { note, events };
    },
    throwDice(pl, faces) {
      faces = faces || bhThrow(this.seed).faces;
      this.seed = bhThrow(this.seed).next; this.throws++;
      const P = bhPips(faces), sym = bhSymbol(faces), events = [{ type: 'throw', seat: pl, faces }];
      const nums = faces.slice(0, 6).map((x, i) => (x ? i + 1 : 0)).filter(Boolean);
      const symText = sym === 'both' ? 'the bell and the hammer' : sym ? `the ${sym}` : '';
      const shown = nums.length ? `${nums.join(' + ')}${nums.length > 1 ? ` (${P})` : ''}${symText ? `, and ${symText}` : ''}` : symText ? `no pips, only ${symText}` : 'only blanks';
      const cap = t => t[0].toUpperCase() + t.slice(1);
      // A seat as the subject of a sentence, and the card it answers for, if any.
      const subj = (s, card) => (card ? `${cap(BH_NAME[card])} (${this.whom(s)})` : this.who(s));
      const verb = (s, card, base, third) => (card || this.who(s) !== 'You' ? third || base + 's' : base);
      let note = `${this.who(pl)} ${this.v(pl, 'throw')} ${shown}. `;
      if (!P) {
        const payer = sym ? this.owner[sym] : pl, horse = this.owner.schimmel;
        if (payer === horse) note += 'The Schimmel would pay itself: nothing changes hands.';
        else { const k = this.pay(payer, horse, 1); events.push({ type: 'pay', from: payer, to: horse, n: k }); note += k ? `${subj(payer, sym)} ${verb(payer, sym, 'pay')} 1 to the Schimmel (${this.whom(horse)}).` : `${subj(payer, sym)} ${verb(payer, sym, 'owe')} the Schimmel 1, with nothing to pay it.`; }
      } else {
        const who = sym ? this.owner[sym] : pl;
        if (P <= this.pot) {
          this.pot -= P; this.purse[who] += P; events.push({ type: 'take', seat: who, n: P });
          note += `${subj(who, sym)} ${verb(who, sym, 'take')} ${P} from the pot${this.pot ? `, which holds ${this.pot}` : ', and empties it'}.`;
        } else {
          const opening = !this.innOpen, inn = this.owner.inn, over = P - this.pot; this.innOpen = true;
          note += `That is more than the pot's ${this.pot}${opening ? ', and the Inn opens' : ''}: `;
          if (who === inn) note += `${subj(who, sym)} ${verb(who, sym, 'keep')} the Inn, so nothing changes hands.`;
          else { const k = this.pay(who, inn, over); events.push({ type: 'pay', from: who, to: inn, n: k }); note += `${subj(who, sym)} ${verb(who, sym, 'pay')} ${k}${k < over ? ` (of ${over})` : ''} to the Inn (${this.whom(inn)}).`; }
          if (opening) events.push({ type: 'inn' });
        }
      }
      this.last = { seat: pl, faces, pips: P, sym };
      this.toMove = this.nextSeat(pl);
      if (!this.pot || this.throws >= BH_LIMIT) this.finishGame(!this.pot);
      return { note: note.trim(), events };
    },
    finishGame(exact) {
      const hi = Math.max(...this.purse), top = this.seatList().filter(s => this.purse[s] === hi);
      const text = `${exact ? 'The pot is empty.' : `After ${BH_LIMIT} throws the game is called.`} ${this.seatList().map(s => `${this.who(s) === 'You' ? 'You' : this.who(s).replace(/^The /, 'the ')} ${this.purse[s]}`).join(', ')}.`;
      if (this.n === 2 && !this.names) this.over = { winner: top.length > 1 ? -1 : top[0], title: top.length > 1 ? 'Even purses' : undefined, text };
      else this.over = { winner: top.length > 1 ? -1 : top[0], title: top.length > 1 ? `${top.map(s => this.who(s)).join(' and ')} share the win` : undefined, text };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe bids what a card is worth. It plays out the rest of the game many times over (the throws from
     * the pot as it will be once the auction is done) with each card in different hands, and counts what each
     * card wins its owner on average, less what it pays out. Fair bids up to most of that; Sharp, with more
     * games played out, up to all of it, less a little; Gentle bids on a whim. */
    worth(card, pot) {
      const key = `${card}:${pot}:${this.n}`, cache = this.worthCache || (BELLHAMMER.worthCache = {});
      if (cache[key] != null) return cache[key];
      const N = 300, total = Object.fromEntries(BH_CARDS.map(c => [c, 0]));
      for (let g = 0; g < N; g++) {
        // Five owners, all different (the thrower another seat again): what each card nets in one game.
        let p = pot, seed = (Math.random() * 4294967296) >>> 0;
        for (let t = 0; t < BH_LIMIT && p; t++) {
          const { faces, next } = bhThrow(seed); seed = next;
          const P = bhPips(faces), sym = bhSymbol(faces);
          if (!P) { if (sym) total[sym] -= 1; total.schimmel += 1; continue; }
          if (P <= p) { p -= P; if (sym) total[sym] += P; }
          else { if (sym) total[sym] -= P - p; total.inn += P - p; }
        }
      }
      for (const c of BH_CARDS) cache[c + ':' + pot + ':' + this.n] = total[c] / N;
      return cache[key];
    },
    aiPlan(pl) {
      const ms = this.legal(pl); if (!ms.length) return [];
      if (this.stage !== 'auction') return [ms[0]];
      // The pot the dice will play for: what is in it now, and about what the other cards will fetch.
      const left = BH_CARDS.length - this.lot - 1, pot = this.pot + this.bid + left * 4;
      const v = this.worth(this.card, Math.max(1, Math.round(pot / 4) * 4));
      const factor = LEVEL.name === 'gentle' ? 0.4 + Math.random() * 1.0 : LEVEL.name === 'sharp' ? 0.95 : 0.8;
      const limit = Math.floor(v * factor), bids = ms.filter(m => m.kind === 'bid' && m.n <= limit);
      if (!bids.length) return [ms[ms.length - 1]];
      // Raise by about half the room left below what the card is worth, so the bidding does not crawl.
      const aim = this.bid + Math.max(1, Math.floor((limit - this.bid) / 2));
      return [bids.filter(m => m.n <= aim).pop() || bids[0]];
    },
  };
  /* --------------------------------------------------------------- L'Attaque
   * Hermance Edan's battle game, patented in France in 1908–09 and sold from 1910: two armies of 36 pieces on a
   * board of 9 × 10 squares, each piece showing its rank to its owner only. You are red, at the near side (rows 6
   * to 9); the Scribe is blue (rows 0 to 3). Squares are r * 9 + c, row 0 the far side. Three lakes of two squares
   * each cross the middle rows (4 and 5) in columns 1, 4 and 7.
   *
   * Every piece has an id, 0 to 35 red and 36 to 71 blue; its rank is ARMY[id % 36]. The board holds ids (null for
   * an empty square). Online a seat is sent the other army's ids as backs (negative numbers, server/referee.mjs)
   * until a fight shows them: any negative number on the board is an enemy piece whose rank this seat does not know.
   * Ranks: 0 the Flag, 1 the Spy, 2 a Scout, 3 a Sapper, 4 Sergeant ... 10 the Commander-in-chief, 11 a Mine. */
  const AT_W = 9, AT_H = 10, AT_N = AT_W * AT_H;
  const AT_LAKE = new Set([4 * 9 + 1, 5 * 9 + 1, 4 * 9 + 4, 5 * 9 + 4, 4 * 9 + 7, 5 * 9 + 7]);
  const AT_FLAG = 0, AT_SPY = 1, AT_SCOUT = 2, AT_SAPPER = 3, AT_SERGEANT = 4, AT_CHIEF = 10, AT_MINE = 11;
  const AT_RANK_NAME = ['Flag', 'Spy', 'Scout', 'Sapper', 'Sergeant', 'Lieutenant', 'Captain', 'Commandant', 'Colonel', 'Brigadier General', 'Commander-in-chief', 'Mine'];
  // One army, strongest first: 1 Commander-in-chief, 1 Brigadier General, 2 Colonels, 2 Commandants, 4 Captains,
  // 4 Lieutenants, 4 Sergeants, 4 Sappers, 8 Scouts, 1 Spy, 1 Flag and 4 Mines.
  const AT_ARMY = [10, 9, 8, 8, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 11, 11, 11, 11];
  const AT_VALUE = [1000, 30, 8, 22, 12, 18, 26, 36, 50, 70, 95, 14];
  const AT_TARGETS = { key: null, q: [] }; // the Scribe's last look (not game state)
  const AT_QUIET = 200; // moves without a capture before the game is called a draw (the hall's rule)
  const atRank = id => (id != null && id >= 0 ? AT_ARMY[id % 36] : -1);
  const atOwner = id => (id == null || id < 0 ? -1 : id < 36 ? 0 : 1);
  const atRow = q => (q / AT_W) | 0, atCol = q => q % AT_W;
  const atName = id => AT_RANK_NAME[atRank(id)];
  const atShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LATTAQUE = {
    id: 'lattaque', name: 'L\'Attaque', dice: false, first: 0, W: AT_W, H: AT_H, LAKE: AT_LAKE, RANK_NAME: AT_RANK_NAME, ARMY: AT_ARMY, handWord: 'army',
    sides: ['red', 'blue'], rank: atRank, owner: atOwner,
    cardName: id => atName(id), // the online views treat each piece as a card
    rules: [
      'Each side has 36 pieces, and only its owner sees their ranks: a Commander-in-chief (10), a Brigadier General (9), two Colonels (8), two Commandants (7), four Captains (6), four Lieutenants (5), four Sergeants (4), four Sappers (3), eight Scouts (2), a Spy (1), a Flag and four Mines.',
      'First set out your army on your four rows: click two of your pieces, or a piece and a square, to swap them, and press Ready. The blue army is set out in secret.',
      'A piece moves one square forward, back or sideways, never into a lake. Scouts may also run any distance forward or sideways over empty squares. The Flag and the Mines never move.',
      'Move onto an enemy piece in front of you or beside you to attack it (a Scout that wins stays where it stood). Both pieces are shown: the lower rank is taken, and equal ranks are both taken.',
      'The Spy takes the Commander-in-chief, but only when the Spy attacks. A Mine takes any piece that attacks it, except a Sapper, who clears it. Scouts cannot take each other.',
      'Take the enemy Flag, or leave the enemy no piece that can move, to win. After 200 moves without a capture the game is drawn.'
    ],
    source: 'L\'Attaque as Hermance Edan patented it and Gibsons sold it, after Wikipedia and a translation of the French rules: attacks only on the square in front or beside, Scouts that run forward or sideways and attack from where they stand, the Spy against the Commander-in-chief. Where the three lakes lie on the 9 × 10 board, and the draw after 200 quiet moves, are the hall\'s.',
    init() {
      this.board = Array(AT_N).fill(null); this.known = []; this.dead = []; this.moved = []; this.ready = [false, false];
      this.stage = 'setup'; this.toMove = 0; this.moves = 0; this.quiet = 0; this.over = null; this.last = null; this.trail = [[], []];
      this.arrange(0); this.arrange(1);
    },
    rows(pl) { return pl === 0 ? [6, 7, 8, 9] : [0, 1, 2, 3]; },
    back(pl) { return pl === 0 ? 9 : 0; },
    fwd(pl) { return pl === 0 ? -1 : 1; },
    // A sensible army, set out at random: the Flag on the back row with Mines beside or in front of it, the
    // Scouts and Sergeants towards the front, the rest shuffled.
    arrange(pl) {
      const base = pl * 36, ids = AT_ARMY.map((r, i) => base + i), sq = this.rows(pl).flatMap(r => Array.from({ length: AT_W }, (_, c) => r * AT_W + c));
      for (const q of sq) this.board[q] = null;
      const put = (q, id) => { this.board[q] = id; ids.splice(ids.indexOf(id), 1); };
      const fc = (Math.random() * AT_W) | 0, flagQ = this.back(pl) * AT_W + fc;
      put(flagQ, base + 31);
      const guard = [flagQ + this.fwd(pl) * AT_W, fc > 0 ? flagQ - 1 : -1, fc < AT_W - 1 ? flagQ + 1 : -1].filter(q => sq.includes(q) && this.board[q] === null);
      const mines = ids.filter(id => atRank(id) === AT_MINE);
      guard.forEach((q, k) => put(q, mines[k]));
      const front = sq.filter(q => atRow(q) === (pl === 0 ? 6 : 3) && this.board[q] === null);
      const light = atShuffle(ids.filter(id => atRank(id) === AT_SCOUT || atRank(id) === AT_SERGEANT)).slice(0, 5);
      atShuffle(front).slice(0, light.length).forEach((q, k) => put(q, light[k]));
      const rest = atShuffle(sq.filter(q => this.board[q] === null));
      ids.slice().forEach((id, k) => put(rest[k], id));
    },
    get followPrompt() { return this.prompt0(); },
    prompt0(pl = 0) {
      if (this.stage === 'setup') return 'Set out your army: click a piece, then another piece or square of your four rows, to swap them. Press Ready when you are done.';
      return 'Click one of your pieces, then where it goes.';
    },
    // What this seat knows of a square's piece: its rank, or -1 for an enemy piece not yet shown.
    seen(id) { return atRank(id); },
    isEnemy(id, pl) { return id != null && (id < 0 || atOwner(id) !== pl); },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'setup') {
        const mine = this.rows(pl).flatMap(r => Array.from({ length: AT_W }, (_, c) => r * AT_W + c)), out = [];
        for (const a of mine) for (const b of mine) if (a !== b) out.push({ pl, kind: 'swap', from: a, to: b });
        out.push({ pl, kind: 'shuffle', label: 'Another arrangement' }, { pl, kind: 'ready', label: 'Ready' });
        return out;
      }
      return this.movesFor(pl);
    },
    movesFor(pl) {
      const out = [], f = this.fwd(pl);
      for (let q = 0; q < AT_N; q++) {
        const id = this.board[q]; if (atOwner(id) !== pl) continue;
        const r = atRank(id); if (r === AT_FLAG || r === AT_MINE) continue;
        const R = atRow(q), C = atCol(q);
        // forward, left, right (attacks allowed), and back (a move only)
        for (const [dr, dc, back] of [[f, 0, false], [0, -1, false], [0, 1, false], [-f, 0, true]]) {
          let rr = R + dr, cc = C + dc;
          for (let step = 1; rr >= 0 && rr < AT_H && cc >= 0 && cc < AT_W; step++, rr += dr, cc += dc) {
            const t = rr * AT_W + cc; if (AT_LAKE.has(t)) break;
            const o = this.board[t];
            if (o === null) { out.push({ pl, kind: 'move', from: q, to: t }); if (r !== AT_SCOUT || back) break; continue; }
            if (!back && step === 1 && this.isEnemy(o, pl)) out.push({ pl, kind: 'attack', from: q, to: t });
            break;
          }
        }
      }
      return out;
    },
    // A fight: who survives. 'att', 'def', 'both' (equal ranks), or 'none' (Scout against Scout).
    fight(a, d) {
      const ra = atRank(a), rd = atRank(d);
      if (rd === AT_FLAG) return 'att';
      if (rd === AT_MINE) return ra === AT_SAPPER ? 'att' : 'def';
      if (ra === AT_SPY && rd === AT_CHIEF) return 'att';
      if (ra === AT_SCOUT && rd === AT_SCOUT) return 'none';
      return ra > rd ? 'att' : ra < rd ? 'def' : 'both';
    },
    side(pl, cap) { const w = this.who(pl); return cap ? w : w === 'You' ? 'your' : 'the Scribe\'s'; },
    who(pl) { return pl === 0 ? 'You' : 'The Scribe'; },
    piece(pl, id) { return `${pl === 0 ? 'your' : 'the Scribe\'s'} ${atName(id)}`; },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'swap') { const a = this.board[m.from]; this.board[m.from] = this.board[m.to]; this.board[m.to] = a; return { note: '' }; }
      if (m.kind === 'shuffle') { // a fresh arrangement, drawn here (online, by the referee, and sent with the move)
        const sq = this.rows(pl).flatMap(r => Array.from({ length: AT_W }, (_, c) => r * AT_W + c));
        if (m.layout) sq.forEach((q, k) => { this.board[q] = m.layout[k]; }); else this.arrange(pl);
        return { note: '', events: [{ type: 'arrange' }], moveFacts: { layout: sq.map(q => this.board[q]) } };
      }
      if (m.kind === 'ready') {
        this.ready[pl] = true;
        if (this.ready[1 - pl]) { this.stage = 'play'; this.toMove = 0; return { note: `${pl === 0 ? 'You are' : 'The Scribe is'} ready. The battle begins: red moves first.`, events: [{ type: 'begin' }] }; }
        this.toMove = 1 - pl;
        return { note: pl === 0 ? 'You are ready. The Scribe sets out its army.' : 'The Scribe is ready.' };
      }
      const a = this.board[m.from], events = [];
      this.moves++; this.quiet++; this.trail[pl] = this.trail[pl].concat(m.from).slice(-8);
      if (!this.moved.includes(a)) this.moved.push(a);
      if (m.kind === 'move') {
        this.board[m.to] = a; this.board[m.from] = null;
        events.push({ type: 'move', from: m.from, to: m.to });
        this.last = { from: m.from, to: m.to };
        this.toMove = 1 - pl; this.checkEnd();
        return { note: pl === 0 ? '' : 'The Scribe moves a piece.', events };
      }
      // An attack: both pieces are shown, and stay known.
      const d = this.board[m.to], res = this.fight(a, d), scout = atRank(a) === AT_SCOUT;
      for (const id of [a, d]) if (!this.known.includes(id)) this.known.push(id);
      const A = this.piece(pl, a), D = this.piece(1 - pl, d);
      let note = `${A[0].toUpperCase() + A.slice(1)} attacks ${D}: `;
      if (res === 'none') note += 'Scouts cannot take each other.';
      if (res === 'att') {
        this.dead.push(d); this.board[m.to] = null; this.quiet = 0;
        if (!scout) { this.board[m.to] = a; this.board[m.from] = null; }
        note += atRank(d) === AT_FLAG ? 'the Flag is taken!' : atRank(d) === AT_MINE ? 'the Sapper clears the Mine.' : `the ${atName(d)} is taken.`;
      }
      if (res === 'def') { this.dead.push(a); this.board[m.from] = null; this.quiet = 0; note += atRank(d) === AT_MINE ? `the Mine takes the ${atName(a)}.` : `the ${atName(a)} is taken.`; }
      if (res === 'both') { this.dead.push(a, d); this.board[m.from] = null; this.board[m.to] = null; this.quiet = 0; note += 'equal ranks: both are taken.'; }
      events.push({ type: 'attack', from: m.from, to: m.to, a, d, res, scout });
      this.last = { from: m.from, to: m.to, res };
      this.toMove = 1 - pl;
      if (res === 'att' && atRank(d) === AT_FLAG) this.over = { winner: pl, text: pl === 0 ? 'You take the Scribe\'s Flag.' : 'The Scribe takes your Flag.' };
      else this.checkEnd();
      return { note, events };
    },
    checkEnd() {
      if (this.over || this.stage !== 'play') return;
      // (A page online that holds the other army as backs cannot tell whether those pieces can move: the referee
      // says, and at the end shows every piece.)
      if (!this.movesFor(this.toMove).length && !this.board.some(id => id !== null && id < 0)) {
        const w = 1 - this.toMove;
        this.over = { winner: w, text: this.toMove === 0 ? 'None of your pieces can move: the Scribe wins.' : 'None of the Scribe\'s pieces can move: you win.' };
      } else if (this.quiet >= AT_QUIET) this.over = { winner: -1, title: 'A draw', text: `${AT_QUIET} moves without a capture: the armies stand off, and the game is drawn.` };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe plays fair: it sees only what you would, its own ranks, the pieces fights have shown, and which of
     * your pieces have moved (so are neither Flag nor Mine). It weighs each move: a fight against a known piece by
     * the rules; against an unknown one, by the chances of what it might be, from the pieces not yet shown. It
     * keeps its strong pieces away from known stronger ones, probes with Scouts, and pushes on towards pieces on
     * your back rows that have never moved, where the Flag will be. Sharp also looks at what you could do to the
     * piece it has just moved. */
    odds(pl, id) { // what an enemy piece might be: { rank: count } over the enemy pieces this seat has not seen
      if (id >= 0 && this.known.includes(id)) return { [atRank(id)]: 1 };
      const enemy = 1 - pl, seenIds = new Set(this.known.filter(x => atOwner(x) === enemy).concat(this.dead.filter(x => atOwner(x) === enemy)));
      const counts = {};
      AT_ARMY.forEach((r, i) => { if (!seenIds.has(enemy * 36 + i)) counts[r] = (counts[r] || 0) + 1; });
      if (this.moved.includes(id)) { delete counts[AT_FLAG]; delete counts[AT_MINE]; }
      return counts;
    },
    attackValue(pl, a, d) {
      const odds = this.odds(pl, d), tot = Object.values(odds).reduce((x, y) => x + y, 0) || 1;
      let v = 0;
      for (const [r, n] of Object.entries(odds)) {
        const dr = +r, p = n / tot, fake = 1 - pl === 0 ? AT_ARMY.indexOf(dr) : 36 + AT_ARMY.indexOf(dr);
        const res = this.fight(a, fake);
        v += p * (res === 'att' ? AT_VALUE[dr] + (dr === AT_FLAG ? 5000 : 0) : res === 'def' ? -AT_VALUE[atRank(a)] : res === 'both' ? AT_VALUE[dr] - AT_VALUE[atRank(a)] : -4);
      }
      return v;
    },
    threat(pl, q, id) { // the worst a known enemy piece next to square q could do to this piece
      let worst = 0;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const r = atRow(q) + dr, c = atCol(q) + dc; if (r < 0 || r >= AT_H || c < 0 || c >= AT_W) continue;
        const e = this.board[r * AT_W + c]; if (!this.isEnemy(e, pl)) continue;
        if (e >= 0 && this.known.includes(e) && atRank(e) !== AT_MINE && atRank(e) !== AT_FLAG && this.fight(e, id) === 'att') worst = Math.max(worst, AT_VALUE[atRank(id)]);
        else if (!(e >= 0 && this.known.includes(e)) && atRank(id) >= 7) worst = Math.max(worst, AT_VALUE[atRank(id)] * 0.25);
      }
      return worst;
    },
    targets(pl, id) { // the squares of enemy pieces this piece would expect to gain by attacking
      const key = id + ':' + this.known.length + ':' + this.moved.length + ':' + this.board.join(','); if (AT_TARGETS.key === key) return AT_TARGETS.q;
      const out = [];
      for (let q = 0; q < AT_N; q++) { const e = this.board[q]; if (this.isEnemy(e, pl) && this.attackValue(pl, id, e) > 0) out.push(q); }
      AT_TARGETS.key = key; AT_TARGETS.q = out; return out;
    },
    score(pl, m) {
      if (m.kind !== 'move' && m.kind !== 'attack') return 0;
      const id = this.board[m.from], r = atRank(id), f = this.fwd(pl);
      let v = 0;
      if (m.kind === 'attack') { const d = this.board[m.to]; v += this.attackValue(pl, id, d) + (d >= 0 && this.known.includes(d) ? 0 : r <= 4 ? 6 : 2); } // a fight also tells what an unknown piece is
      else {
        // Towards unmoved enemy pieces at the back (where the Flag is), and forward in general, Scouts most.
        const ahead = (atRow(m.from) - atRow(m.to)) * -f;
        v += ahead * (r === AT_SCOUT ? 1.6 : r <= 4 ? 1.0 : 0.6);
        // Towards the nearest enemy piece worth attacking with this one (a Sapper towards known Mines, say).
        const near = d => Math.min(12, ...this.targets(pl, id).map(q => Math.abs(atRow(q) - atRow(d)) + Math.abs(atCol(q) - atCol(d))));
        v += (near(m.from) - near(m.to)) * (r <= 6 ? 1.2 : 0.8);
        v -= this.trail[pl].filter(q => q === m.to).length * 2.5; // no going round in circles
        if (r >= 8) v -= 1.5; // the high officers stay back until they are needed
      }
      const to = m.kind === 'attack' && !(r === AT_SCOUT) ? m.to : m.kind === 'move' ? m.to : m.from;
      v -= this.threat(pl, to, id) * (LEVEL.name === 'sharp' ? 1 : 0.6);
      return v + Math.random() * (LEVEL.name === 'gentle' ? 6 : 0.8);
    },
    aiPlan(pl) {
      if (this.stage === 'setup') return [{ pl, kind: 'ready' }];
      const ms = this.movesFor(pl); if (!ms.length) return [];
      if (LEVEL.name === 'gentle' && Math.random() < 0.3) return [ms[(Math.random() * ms.length) | 0]];
      const sc = ms.map(m => this.score(pl, m));
      return [ms[sc.indexOf(Math.max(...sc))]];
    },
  };
  /* --------------------------------------------------------------- Ganjifa
   * The Mughal game of round cards, for three, each for themselves: tricks without trumps, as the English and
   * Indian accounts give it (Chatto 1848, Wilkins 2002, John McLeod's notes on pagat.com, after Wikipedia). A
   * modern reconstruction: the old accounts agree on the pack, the order of the cards, who leads and the rule of
   * following, but leave gaps, filled here as said in the source line.
   *
   * Seats as at Ombre: 0 you (South), 1 East, on your right, 2 West; play goes to the right, 0, 1, 2. The 96
   * cards are numbered suit * 12 + rank: rank 0-9 the numerals one to ten, 10 the wazir, 11 the mir. Suits:
   * 0 slaves, 1 crowns, 2 swords, 3 red gold, 4 harps, 5 bills, 6 white gold, 7 cloth. In the four "weak" suits
   * (red gold, harps, bills, cloth) the numerals run backwards, the one highest. */
  const GJ_SUIT = ['slaves', 'crowns', 'swords', 'red gold', 'harps', 'bills', 'white gold', 'cloth'];
  const GJ_SUIT_ONE = ['slave', 'crown', 'sword', 'red gold coin', 'harp', 'bill', 'white gold coin', 'cloth'];
  const GJ_WEAK = [false, false, false, true, true, true, false, true];
  const GJ_NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const GJ_SEAT = ['You', 'East', 'West'];
  const gjSuit = c => (c / 12) | 0, gjRank = c => c % 12;
  const gjName = c => `${gjRank(c) === 11 ? 'mir' : gjRank(c) === 10 ? 'wazir' : GJ_NUM[gjRank(c)]} of ${GJ_SUIT[gjSuit(c)]}`;
  // A card's strength in its suit: the mir 20, the wazir 19; the numerals 10 down to 1, or 1 down to 10 when weak.
  const gjPower = c => { const r = gjRank(c); return r === 11 ? 20 : r === 10 ? 19 : GJ_WEAK[gjSuit(c)] ? 10 - r : r + 1; };
  const GJ_PACK = Array.from({ length: 96 }, (_, i) => i);
  const GJ_LEAD = { day: 3, night: 6 }; // the suit whose mir leads: red gold by day, white gold by night
  const GANJIFA = {
    id: 'ganjifa', name: 'Ganjifa', dice: false, cardName: c => gjName(c), seats: 3,
    get first() { return this.people ? this.toMove : 0; },
    SEATS: GJ_SEAT, SUITS: GJ_SUIT, WEAK: GJ_WEAK, power: gjPower, suit: gjSuit, rank: gjRank,
    variants: [{ id: 'day', label: 'By day' }, { id: 'night', label: 'By night' }], variant: 'day', variantLabel: 'Played',
    setVariant(id) { this.variant = id === 'night' ? 'night' : 'day'; },
    get leadSuit() { return GJ_LEAD[this.variant]; },
    limit: 4,
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Three players: you, and East and West, played by the Scribe; each for themselves. 96 round cards in eight suits of twelve: the mir (king), the wazir (minister) and the numerals one to ten. There are no trumps. Each player is dealt 32.',
      'In slaves, crowns, swords and white gold the numerals rank ten (highest) down to one; in red gold, harps, bills and cloth they run backwards, one highest. The mir and then the wazir are above them in every suit.',
      'By day the player holding the mir of red gold opens; by night, the mir of white gold. They play it with one other card of their choice, and the others each throw two cards to it: the opener takes those six cards as the first trick.',
      'The player who wins a trick leads the next. A leader who holds a hukm, a card that must win (the highest card of its suit still unplayed), must lead one. With none, the leader shuffles their hand and the player on their right draws the card to lead, unseen.',
      'If you can beat the card winning the trick, you must, with a higher card of the suit led. If you cannot, play any card you like: you need not follow suit. The highest card of the suit led wins.',
      'After each deal every player pays each player who took more tricks the difference, one counter a trick. After four deals the most counters wins.'
    ],
    source: 'The Mughal pack and its order, the opening by the mir of red gold (day) or white gold (night), the hukm and the rule of following, after Wikipedia (Chatto 1848, Wilkins 2002, McLeod on pagat.com, Maudranalay). Leading a hukm when you hold one stands for the old leads (the winning sequence and utari); the deni lead, the akheri and the final challenge game are left out, and the payment of the difference in tricks between every two players is the hall\'s reading of "the loser pays the difference".',
    init() { this.bank = [0, 0, 0]; this.over = null; this.decided = null; this.dealer = 2; this.deals = 0; this.notes = []; this.deal(); },
    deal() {
      const d = GJ_PACK.slice();
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      // Dealt to the right, four at a time, starting with the dealer's right-hand neighbour.
      this.hands = [[], [], []];
      for (let k = 0; k < 96; k++) this.hands[(this.dealer + 1 + ((k / 4) | 0)) % 3].push(d[k]);
      this.trick = []; this.tricks = [0, 0, 0]; this.played = []; this.lastTrick = null; this.nTricks = 0;
      const mir = this.leadSuit * 12 + 11;
      this.opener = [0, 1, 2].find(s => this.hands[s].includes(mir));
      this.need = 'open'; this.toMove = this.opener; this.thrown = [0, 0, 0]; this.notes = [];
      this.sortAll();
      this.shuffles = (this.shuffles || 0) + 1; // online, each deal's card backs are drawn afresh
    },
    who(s) { return isYou(this, s) ? 'You' : this.people ? ['South', 'East', 'West'][s] : GJ_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    right(s) { return (s + 1) % 3; },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0) ? a - b : gjSuit(a) - gjSuit(b) || gjPower(a) - gjPower(b))); },
    // The hukm of a suit: its highest card not yet played (every player can tell, from the cards seen).
    hukm(su) { let best = -1; for (let r = 0; r < 12; r++) { const c = su * 12 + r; if (!this.played.includes(c) && (best < 0 || gjPower(c) > gjPower(best))) best = c; } return best; },
    hukms(hand) { return hand.filter(c => c >= 0 && this.hukm(gjSuit(c)) === c); },
    best() { let b = this.trick[0]; for (const t of this.trick) if (gjSuit(t.card) === gjSuit(b.card) && gjPower(t.card) > gjPower(b.card)) b = t; return b; },
    // A follower who can beat the winning card must; anyone else may play any card.
    legalCards(hand) {
      if (!this.trick.length) return hand.slice();
      const b = this.best().card, win = hand.filter(c => gjSuit(c) === gjSuit(b) && gjPower(c) > gjPower(b));
      return win.length ? win : hand.slice();
    },
    prompt0(me = 0) {
      const lead = `the mir of ${GJ_SUIT[this.leadSuit]}`;
      switch (this.need) {
        case 'open': return `You hold ${lead}, and open: choose a card to play with it.`;
        case 'throw': return `${this.who(this.opener)} ${this.v(this.opener, 'open', 'opens')} with ${lead}. Throw a card to it (${2 - this.thrown[me]} to go).`;
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
        default: {
          if (!this.trick.length) return this.hukms(this.hands[me]).length ? 'Lead a hukm: one of your cards that glows must win its trick.' : `You hold no hukm: shuffle your hand, and ${this.who(this.right(me)).replace('You', 'you')} will draw your lead.`;
          const b = this.best().card, can = this.hands[me].some(c => gjSuit(c) === gjSuit(b) && gjPower(c) > gjPower(b));
          return can ? `You can beat the ${gjName(b)}, so you must: play a higher ${GJ_SUIT_ONE[gjSuit(b)]}.` : `You cannot beat the ${gjName(b)}: play any card.`;
        }
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      const h = this.hands[s], mir = this.leadSuit * 12 + 11;
      if (this.need === 'open') return h.filter(c => c !== mir).map(card => ({ pl, seat: s, kind: 'open', card }));
      if (this.need === 'throw') return h.map(card => ({ pl, seat: s, kind: 'throw', card }));
      if (!this.trick.length) {
        const hk = this.hukms(h);
        return hk.length ? hk.map(card => ({ pl, seat: s, kind: 'play', card })) : [{ pl, seat: s, kind: 'blind', label: 'Shuffle my hand' }];
      }
      return this.legalCards(h).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    toTrick(s, c, events) {
      const h = this.hands[s]; h.splice(h.indexOf(c), 1);
      this.trick.push({ seat: s, card: c }); this.played.push(c);
      events.push({ type: 'play', seat: s, card: c });
    },
    apply(m) {
      const s = m.seat, events = [], Y = isYou(this, s);
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % 3; this.deal();
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}. ${this.who(this.opener)} ${this.v(this.opener, 'hold', 'holds')} the mir of ${GJ_SUIT[this.leadSuit]}.`, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'open') {
        const mir = this.leadSuit * 12 + 11;
        this.toTrick(s, mir, events); this.toTrick(s, m.card, events);
        this.need = 'throw'; this.toMove = this.right(s);
        return { note: `${this.who(s)} ${this.v(s, 'open', 'opens')} with the mir of ${GJ_SUIT[this.leadSuit]} and the ${gjName(m.card)}.`, events };
      }
      if (m.kind === 'throw') {
        this.toTrick(s, m.card, events); this.thrown[s]++;
        if (this.thrown[s] < 2) return { note: '', events };
        const nx = this.right(s);
        if (nx !== this.opener) { this.toMove = nx; return { note: '', events }; }
        // The opener takes the six cards as the first trick, and leads.
        const o = this.opener;
        this.tricks[o]++; this.nTricks++; this.lastTrick = { cards: this.trick.map(x => x.card), winner: o };
        this.trick = []; this.toMove = o; this.need = 'play';
        events.push({ type: 'trick', winner: o });
        return { note: `${this.who(o)} ${this.v(o, 'take', 'takes')} the opening trick.`, events };
      }
      let card = m.card, note = '';
      if (m.kind === 'blind') {
        // The player on the right draws the lead, unseen (online, the referee draws it and the move carries it).
        const h = this.hands[s]; if (card === undefined || !h.includes(card)) card = h[(Math.random() * h.length) | 0];
        note = `${this.who(s)} ${this.v(s, 'hold', 'holds')} no hukm; ${this.who(this.right(s)).replace(/^You$/, 'you')} ${this.v(this.right(s), 'draw', 'draws')} the ${gjName(card)} to lead.`;
      }
      this.toTrick(s, card, events);
      const res = { note, events };
      if (m.kind === 'blind') res.moveFacts = { card };
      if (this.trick.length < 3) { this.toMove = this.right(s); return res; }
      const w = this.best().seat;
      this.tricks[w]++; this.nTricks++; this.lastTrick = { cards: this.trick.map(x => x.card), winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const notes = [`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`];
      if (!this.hands[0].length) this.endDeal(notes);
      res.note = (note ? note + ' ' : '') + notes.join(' ');
      return res;
    },
    endDeal(notes) {
      const t = this.tricks, line = `Tricks: ${[0, 1, 2].map(k => `${this.who(k)} ${t[k]}`).join(', ')}.`;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (t[a] > t[b]) { this.bank[b] -= t[a] - t[b]; this.bank[a] += t[a] - t[b]; }
      this.deals++;
      const each = () => [0, 1, 2].map(k => `${isYou(this, k) ? 'you' : this.who(k)} ${this.bank[k]}`).join(', ');
      notes.push(line, `Each pays every player with more tricks the difference. Counters: ${each()}.`);
      if (this.deals >= this.limit) {
        const hi = Math.max(...this.bank), win = this.bank.indexOf(hi), tie = this.bank.filter(x => x === hi).length > 1;
        this.decided = { winner: tie && this.bank[0] === hi ? 2 : win === 0 ? 0 : 1, seats: [0, 1, 2].filter(k => this.bank[k] === hi), title: tie ? 'Level at the top' : isYou(this, win) ? 'You win the game' : `${this.who(win)} wins the game`, text: `After ${this.deals} deals: ${each()}.` };
      }
      this.notes = notes.slice(); this.need = 'next'; this.toMove = 0;
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return GJ_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. It throws its weakest cards to the opening; it leads the hukm of its longest suit, so that the
     * next card down may become a hukm in turn; following, it plays a sure winner if it holds one, the lowest card
     * that wins if it is last, and otherwise its highest winner; when it cannot win, it throws away the weakest card
     * of a suit where it has no hope of a hukm. Sharp plays as Fair: with blind leads the cards decide so much that
     * playing sampled deals out did not do better. */
    keep(hand, c) { // how much a card is worth keeping: a hukm most, then how near it is to becoming one
      const su = gjSuit(c), above = GJ_PACK.filter(x => gjSuit(x) === su && gjPower(x) > gjPower(c) && !this.played.includes(x));
      const mine = above.filter(x => hand.includes(x)).length;
      return 20 - (above.length - mine) * 2 + gjPower(c) * 0.1;
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, hand = this.hands[s], pl = this.people ? s : s === 0 ? 0 : 1, mv = o => [Object.assign({ pl, seat: s }, o)];
      const weakest = a => a.reduce((x, y) => (this.keep(hand, y) < this.keep(hand, x) ? y : x));
      const mir = this.leadSuit * 12 + 11;
      if (this.need === 'open') return mv({ kind: 'open', card: weakest(hand.filter(c => c !== mir)) });
      if (this.need === 'throw') return mv({ kind: 'throw', card: weakest(hand) });
      const ms = this.legal(pl);
      if (ms.length === 1) return [ms[0]];
      if (LEVEL.name === 'gentle' && Math.random() < 0.35) return [ms[(Math.random() * ms.length) | 0]];
      const cards = ms.map(m => m.card);
      return mv({ kind: 'play', card: this.choose(s, cards) });
    },
    choose(s, cards) {
      const hand = this.hands[s], count = su => hand.filter(c => gjSuit(c) === su).length;
      if (!this.trick.length) return cards.reduce((x, y) => (count(gjSuit(y)) > count(gjSuit(x)) ? y : x));
      const b = this.best().card, win = cards.filter(c => gjSuit(c) === gjSuit(b) && gjPower(c) > gjPower(b));
      if (win.length) {
        const sure = win.find(c => this.hukm(gjSuit(c)) === c); if (sure !== undefined) return sure;
        return this.trick.length === 2 ? win.reduce((x, y) => (gjPower(y) < gjPower(x) ? y : x)) : win.reduce((x, y) => (gjPower(y) > gjPower(x) ? y : x));
      }
      return cards.reduce((x, y) => (this.keep(hand, y) < this.keep(hand, x) ? y : x));
    },
  };
  /* --------------------------------------------------------------- Zohn Ahl
   * The Kiowa stave game, as Stewart Culin recorded it (1898, 1907): forty stones laid in a circle on a blanket,
   * in four tens, with a creek across the circle at two opposite gaps and a dry branch at the other two. Each
   * side's awl (a counter) starts at the same creek and runs round the circle the other way: yours counter-
   * clockwise, the Scribe's clockwise. A side counts the stones from 1 to 40 along its own way round, so its 20 is
   * the near bank of the far creek and its 40 the near bank of the creek it started from; the other side's 20 is
   * the far bank, and safe. Stone k on your count is stone 41 - k on the Scribe's.
   *
   * The four staves: flat (marked) side up or round side up; the fourth, the sahe, is marked in green. */
  const ZA_N = 40;
  // The throw: the number of flat sides up, and whether the sahe is one of them.
  const zaCount = f => {
    const n = f.reduce((a, b) => a + b, 0), sahe = !!f[3];
    if (sahe) return n === 1 ? { value: 1, again: true } : n === 2 ? { value: 2, again: false } : n === 3 ? { value: 3, again: true } : { value: 6, again: true };
    return n === 0 ? { value: 10, again: true } : { value: n, again: false };
  };
  const ZOHNAHL = {
    ...PLAYERS,
    id: 'zohnahl', name: 'Zohn Ahl', dice: true, first: 0, N: 1, autoMove: true, sides: ['red', 'blue'],
    variants: [{ id: '4', label: '8 counters' }, { id: '8', label: '16 counters' }], variant: '4', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '8' ? '8' : '4'; },
    rules: [
      'Forty stones lie in a circle, in four tens. A creek runs across the circle at two opposite gaps; the other two gaps are dry branches, and mean nothing. Both awls start beside the same creek: yours goes round to the left, the Scribe\'s to the right. Each side starts with half the counters.',
      'Throw the four staves and count the flat, marked sides that land up: none counts 10, and one, two or three count as many. The fourth stave, the sahe, is marked in green: with it among the flat sides, one counts 1, two count 2, three count 3 and all four count 6. A throw of 10, 6, or a 1 or 3 with the sahe earns another throw.',
      'Move your awl that many stones. Land on your 20th stone, at the near bank of the far creek, and you fall in: your awl goes back to the start and you give the other side a counter. The same if you land on your 40th stone, at the creek you started from. (The far bank, the other side\'s 20th, is safe.)',
      'Land on the stone where the other side\'s awl stands and you whip it: it goes back to the start, and they give you a counter.',
      'Go right round, past your 40th stone, and the other side gives you a counter; go on round with the rest of your throw.',
      'Win all the counters to win the game.'
    ],
    source: 'Zohn Ahl as Stewart Culin described it in Games of the North American Indians (1907), after Wikipedia: the board, the staves and their counts, falling in, whipping and the counters. How many counters there are was not fixed; the hall plays with eight or sixteen. Two players only (the Kiowa also played in teams).',
    init() { this.n = 2; this.pos = [[1], [1]]; const k = +this.variant; this.cnt = [k, k]; this.over = null; this.lastThrow = null; },
    // A side's stone k, as the stone it is on the other side's count.
    across: k => ZA_N + 1 - k,
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const t = zaCount(f); return { faces: f, value: t.value, again: t.again }; },
    rollName(r) { return `${r.value}${r.faces[3] ? ', with the sahe' : ''}`; },
    plan(pl, roll) {
      const from = this.pos[pl][0], v = roll.value, o = 1 - pl, you = this.who(pl), notes = [], path = [];
      let to = from + v, gain = 0, lose = 0, whip = false;
      for (let k = from + 1; k <= from + v; k++) path.push(((k - 1) % ZA_N) + 1);
      if (to > ZA_N) { to -= ZA_N; gain = 1; notes.push(`${you} ${this.v(pl, 'go', 'goes')} right round, and ${this.whom(o)} ${this.v(o, 'give', 'gives')} ${this.whom(pl).replace(/^you$/, 'you')} a counter.`); }
      if (to === 20 || to === ZA_N) {
        lose = 1; notes.push(to === 20 ? `${you} ${this.v(pl, 'fall', 'falls')} into the creek at the 20th stone, ${this.v(pl, 'go', 'goes')} back to the start and ${this.v(pl, 'give', 'gives')} up a counter.` : `${you} ${this.v(pl, 'fall', 'falls')} into the creek at the 40th stone, ${this.v(pl, 'go', 'goes')} back to the start and ${this.v(pl, 'give', 'gives')} up a counter.`);
        path.push(1); to = 1;
      } else if (this.across(this.pos[o][0]) === to) {
        whip = true; notes.push(`${you} ${this.v(pl, 'whip', 'whips')} ${this.whom(o) === 'you' ? 'your' : this.whose(o, true)} awl back to the start, and ${this.whom(o)} ${this.v(o, 'give', 'gives')} up a counter.`);
      }
      return { pl, i: 0, from, to, path, gain, lose, whip, again: !!roll.again, faces: roll.faces.slice(), notes };
    },
    legal(pl, value, roll) { return this.over ? [] : [this.plan(pl, roll || { faces: [0, 0, 0, 0], value, again: false })]; },
    steps(m) { return m.path; },
    apply(m) {
      const pl = m.pl, o = 1 - pl, moved = [];
      this.pos[pl][0] = m.to;
      const take = (a, b, n) => { const k = Math.min(n, this.cnt[b]); this.cnt[b] -= k; this.cnt[a] += k; };
      if (m.gain) take(pl, o, 1);
      if (m.lose) take(o, pl, 1);
      if (m.whip) { this.pos[o][0] = 1; take(pl, o, 1); moved.push({ pl: o, i: 0 }); }
      this.lastThrow = { pl, value: m.to };
      const loser = [0, 1].find(s => this.cnt[s] === 0);
      if (loser !== undefined) this.over = { winner: 1 - loser, text: `${this.who(1 - loser)} ${this.v(1 - loser, 'win', 'wins')} every counter.` };
      let note = m.notes.join(' ');
      if (note) note += ` Counters: ${this.who(0) === 'You' ? 'you' : this.who(0)} ${this.cnt[0]}, ${this.whom(1)} ${this.cnt[1]}.`;
      return { moved, note };
    },
    extra(m) { return !this.over && !!m.again; },
    extraNote: 'Throw again.',
    done() { return !!this.over; },
    final() { return this.over; },
    home(pl) { return this.cnt[pl]; },
    // Nothing to choose: the awl goes where the throw takes it.
    aiPlan(pl, moves) { return [moves[0]]; },
  };
  /* -------------------------------------------------------------------- Faro
   * The banking game of 18th-century Europe and the American West, "bucking the tiger". One to six punters bet
   * against the bank, which only deals. A full French pack in the dealing box, numbered suit * 13 + rank (rank
   * 0 the ace, low; king 12). The layout is a suit of spades, ace to king; bets are on ranks. Each punter has
   * their own checks and their own bets on the one layout: checks[s], bets[s][rank], high[s], called[s]. With
   * more than one punter, each bets in turn (pl is the seat, as at every table where the number is chosen),
   * and the last to finish betting has the turn dealt. */
  const FA_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const FA_SHORT = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const FA_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const faRank = c => c % 13, faName = c => `${FA_RANK[faRank(c)]} of ${FA_SUIT[(c / 13) | 0]}`;
  const FA_MAX = 10; // checks on one rank
  const FA_COLOURS = ['Red', 'Blue', 'Green', 'Gold', 'Purple', 'White'];
  const FARO = {
    ...PLAYERS, maxPlayers: 6, playerCounts: [1, 2, 3, 4, 5, 6], playersDefault: 1,
    id: 'faro', name: 'Faro', dice: false, first: 0, cardName: faName,
    RANKS: FA_RANK, SHORT: FA_SHORT, rank: faRank,
    get solo() { return (this.n || 1) === 1; }, // alone, the bank only deals: there is no Scribe at the table
    get followPrompt() { return this.prompt0(this.toMove); },
    rules: [
      'You punt against the bank, which deals from a box. You have 50 checks. The layout shows one suit, ace to king: click a card to put a check on that rank (up to ten). The case keeper beside the box shows how many of each rank are still to come.',
      'Deal a turn and the dealer draws two cards. The first is the bank\'s card: bets on its rank lose. The second is yours: bets on its rank win, paid even money. If both are the same rank, a split, the bank takes half the bets on it (at least one check).',
      'A coppered bet is reversed: it wins on the bank\'s card and loses on yours. Switch Copper on, then click a card, to copper the bet there. The high card bet wins if your card outranks the bank\'s.',
      'The first card out of the box, the soda, counts for nothing. Bets stay on the layout until they win or lose, and you may add to them or take them back between turns.',
      'When three cards are left, you may call the turn: guess the order of the bank\'s card, yours, and the last card (the hock). It pays four for one, or one for one when two of the three are a pair.',
      'The game ends when the box is empty. Finish with more than 50 checks and you have beaten the bank.',
      'Up to six can punt at once (choose in Options), each with 50 checks and their own colour of checks on the layout, against the same bank. Each bets in turn, and when the last has finished the turn is dealt. Whoever finishes with the most checks has done best against the bank.'
    ],
    source: 'Faro as Wikipedia and pagat.com describe the American banking game: the layout, flat and coppered bets, splits, the high card bet and calling the turn. Splits between two ranks are left out.',
    init() {
      const n = this.n = this.playerCount();
      this.colours = n === 1 ? ['Red'] : FA_COLOURS.slice(0, n);
      const d = Array.from({ length: 52 }, (_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.box = d; this.out = []; this.left = Array(13).fill(4);
      this.checks = Array(n).fill(50); this.bets = this.seatList().map(() => Array.from({ length: 13 }, () => ({ n: 0, copper: false })));
      this.high = Array(n).fill(0); this.copper = Array(n).fill(false); this.called = Array(n).fill(null);
      this.won = Array(n).fill(0); this.lost = Array(n).fill(0);
      this.turnNo = 0; this.last = null; this.over = null;
      this.soda = this.box.shift(); this.out.push(this.soda); this.left[faRank(this.soda)]--;
      this.stage = 'bet'; this.toMove = 0; this.notes = [];
    },
    seatList() { return Array.from({ length: this.n || 1 }, (_, s) => s); },
    staked(s = 0) { return this.bets[s].reduce((t, b) => t + b.n, 0) + this.high[s]; },
    broke(s) { return this.checks[s] + this.staked(s) === 0; },
    // The punters still betting, from s on: the next one after s still in the game, or -1 if s was the last.
    nextPunter(s) { for (let q = s + 1; q < this.n; q++) if (!this.broke(q)) return q; return -1; },
    firstPunter() { return this.seatList().find(q => !this.broke(q)) ?? 0; },
    // "Your bet", "West's bet": whose bet a note speaks of.
    yours(s) { return this.n === 1 ? 'Your' : this.whose(s); },
    prompt0(me = 0) {
      if (this.stage === 'turn') return `Three cards are left: ${this.callNames()}. Call the turn, or let it go.`;
      if (this.stage === 'done') return this.notes.join(' ') + ' Press See the result.';
      const left = this.box.length;
      const done = this.n > 1 && this.nextPunter(me) >= 0 ? 'then finish betting' : 'then deal';
      return `${this.checks[me]} checks in hand, ${this.staked(me)} on the layout. Click a rank to bet${this.copper[me] ? ' (coppered)' : ''}, ${done}. ${Math.floor((left - 1) / 2)} turns left.`;
    },
    callNames() { const ranks = [...new Set(this.box.map(faRank))]; return ranks.map(r => FA_RANK[r] + (this.box.filter(c => faRank(c) === r).length > 1 ? ` (${this.box.filter(c => faRank(c) === r).length})` : '')).join(', '); },
    // The orders a turn can be called in: distinct orders of the three ranks still in the box.
    calls() {
      const rs = this.box.map(faRank), out = new Set(), keys = [];
      for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) for (const c of [0, 1, 2]) {
        if (a === b || b === c || a === c) continue;
        const k = [rs[a], rs[b], rs[c]].join('-'); if (!out.has(k)) { out.add(k); keys.push([rs[a], rs[b], rs[c]]); }
      }
      return keys;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'done') return pl === 0 ? [{ pl, kind: 'end', label: 'See the result' }] : [];
      if (pl !== this.toMove) return [];
      const s = pl, last = this.nextPunter(s) < 0;
      if (this.stage === 'turn') {
        const out = [];
        if (!this.called[s] && this.checks[s] > 0 && new Set(this.box.map(faRank)).size > 1) for (const k of this.calls()) out.push({ pl, kind: 'call', order: k, label: `Call ${k.map(r => FA_SHORT[r]).join(', ')}` });
        out.push({ pl, kind: 'deal', label: !last ? (this.called[s] ? 'Done' : 'Let it go') : this.called[s] ? 'Deal the turn' : 'Let it go: deal' });
        return out;
      }
      const out = [];
      for (let r = 0; r < 13; r++) if (this.left[r] > 0 && this.checks[s] > 0 && this.bets[s][r].n < FA_MAX) out.push({ pl, kind: 'bet', rank: r });
      out.push({ pl, kind: 'copper', label: this.copper[s] ? 'Copper: on' : 'Copper: off' });
      if (this.checks[s] > 0 && this.high[s] < FA_MAX) out.push({ pl, kind: 'high', label: `High card (${this.high[s]})` });
      if (this.staked(s)) out.push({ pl, kind: 'clear', label: 'Take bets back' });
      out.push({ pl, kind: 'deal', label: last ? 'Deal a turn' : 'Done betting' });
      return out;
    },
    apply(m) {
      const events = [], s = m.pl || 0, Y = this.who(s) === 'You';
      if (m.kind === 'end') { this.over = this.result0(); return { note: '' }; }
      if (m.kind === 'copper') { this.copper[s] = !this.copper[s]; return { note: Y ? (this.copper[s] ? 'Copper on: the bets you place now are coppered.' : 'Copper off.') : '', events }; }
      if (m.kind === 'bet') {
        const b = this.bets[s][m.rank];
        if (b.n && b.copper !== this.copper[s]) { b.copper = this.copper[s]; events.push({ type: 'bets' }); return { note: `${this.yours(s)} bet on the ${FA_RANK[m.rank]} is ${b.copper ? 'coppered' : 'open again'}.`, events }; }
        b.n++; b.copper = this.copper[s]; this.checks[s]--; events.push({ type: 'bets' });
        return { note: '', events };
      }
      if (m.kind === 'high') { this.high[s]++; this.checks[s]--; events.push({ type: 'bets' }); return { note: '', events }; }
      if (m.kind === 'clear') { this.checks[s] += this.staked(s); this.bets[s].forEach(b => { b.n = 0; b.copper = false; }); this.high[s] = 0; events.push({ type: 'bets' }); return { note: `${this.who(s)} ${this.v(s, 'take')} ${Y ? 'your' : 'their'} bets back.`, events }; }
      if (m.kind === 'call') { this.called[s] = m.order; this.checks[s]--; events.push({ type: 'bets' }); return { note: `${this.who(s)} ${this.v(s, 'call')} the turn: ${m.order.map(r => FA_RANK[r]).join(', ')}.`, events }; }
      // Finished betting: the next punter bets, or the last has the turn dealt.
      if (this.n > 1) {
        const nx = this.nextPunter(s);
        if (nx >= 0) { this.toMove = nx; return { note: `${this.who(s)} ${this.v(s, 'have', 'has')} finished betting.`, events: [{ type: 'bets' }] }; }
      }
      // The deal: two cards, the bank's then the punters'.
      const notes = [];
      if (this.stage === 'bet' && this.box.length === 3) { this.stage = 'turn'; this.called = this.called.map(() => null); this.toMove = this.firstPunter(); return { note: 'Three cards are left: the turn.', events: [{ type: 'turnup' }] }; }
      const L = this.box.shift(), W = this.box.shift(), lr = faRank(L), wr = faRank(W);
      this.out.push(L, W); this.left[lr]--; this.left[wr]--; this.turnNo++;
      events.push({ type: 'draw', lose: L, win: W });
      for (const q of this.seatList()) {
        const bets = this.bets[q];
        if (lr === wr) {
          const b = bets[lr];
          if (b.n) { const take = Math.max(1, Math.floor(b.n / 2)); b.n -= take; this.lost[q] += take; notes.push(`A split in ${FA_RANK[lr]}s: the bank takes ${take} of ${this.n === 1 ? 'your' : this.whose(q, true)} ${take + b.n}.`); events.push({ type: 'lose', seat: q, rank: lr, n: take }); }
        } else {
          for (const [r, banks] of [[lr, true], [wr, false]]) {
            const b = bets[r]; if (!b.n) continue;
            const wins = banks === b.copper; // a coppered bet wins on the bank's card
            if (wins) { this.checks[q] += b.n * 2; this.won[q] += b.n; notes.push(`${this.yours(q)} ${b.copper ? 'coppered ' : ''}bet on the ${FA_RANK[r]} wins ${b.n}.`); events.push({ type: 'win', seat: q, rank: r, n: b.n }); }
            else { this.lost[q] += b.n; notes.push(`${this.yours(q)} ${b.copper ? 'coppered ' : ''}bet on the ${FA_RANK[r]} loses ${b.n}.`); events.push({ type: 'lose', seat: q, rank: r, n: b.n }); }
            b.n = 0; b.copper = false;
          }
        }
        const h = this.high[q], hn = this.n === 1 ? 'High card' : `${this.whose(q)} high card`;
        if (h && wr > lr) { this.checks[q] += h * 2; this.won[q] += h; notes.push(`${hn} wins ${h}.`); events.push({ type: 'win', seat: q, rank: 'high', n: h }); this.high[q] = 0; }
        else if (h && wr < lr) { this.lost[q] += h; notes.push(`${hn} loses ${h}.`); events.push({ type: 'lose', seat: q, rank: 'high', n: h }); this.high[q] = 0; }
        // Dead ranks: bets on a rank with no card left come back.
        bets.forEach((b, r) => { if (b.n && !this.left[r]) { this.checks[q] += b.n; b.n = 0; b.copper = false; } });
      }
      if (lr === wr && !notes.some(t => t.startsWith('A split'))) notes.unshift(`A split in ${FA_RANK[lr]}s.`);
      let head = `The bank's card: the ${faName(L)}. ${this.n === 1 ? 'Yours' : 'The punters\''}: the ${faName(W)}.`;
      if (this.stage === 'turn') {
        const hock = this.box.shift(); this.out.push(hock); this.left[faRank(hock)]--;
        head += ` The hock: the ${faName(hock)}.`; events.push({ type: 'hock', card: hock });
        for (const q of this.seatList()) {
          const c = this.called[q]; if (!c) continue;
          const got = [lr, wr, faRank(hock)].join('-') === c.join('-'), cat = new Set([lr, wr, faRank(hock)]).size < 3, pay = cat ? 1 : 4;
          const QY = this.who(q) === 'You';
          if (got) { this.checks[q] += 1 + pay; this.won[q] += pay; notes.push(`${this.who(q)} called the turn right: paid ${pay} for one.`); }
          else { this.lost[q] += 1; notes.push(`${QY ? 'Your' : this.whose(q)} call was wrong.`); }
        }
        // Whatever is still on the layout comes back.
        for (const q of this.seatList()) { this.checks[q] += this.staked(q); this.bets[q].forEach(b => { b.n = 0; b.copper = false; }); this.high[q] = 0; }
        this.stage = 'done'; this.toMove = 0;
        this.notes = [this.n === 1 ? `The box is empty. You finish with ${this.checks[0]} checks.` : `The box is empty. Checks: ${this.seatList().map(q => `${this.whom(q)} ${this.checks[q]}`).join(', ')}.`];
        return { note: [head].concat(notes, this.notes).join(' '), events };
      }
      this.last = { lose: L, win: W };
      if (this.seatList().every(q => this.broke(q))) { this.stage = 'done'; this.toMove = 0; this.notes = [this.n === 1 ? 'You have no checks left.' : 'Every punter is out of checks.']; return { note: [head].concat(notes, this.notes).join(' '), events }; }
      this.toMove = this.firstPunter();
      if (this.box.length === 3) { this.stage = 'turn'; this.called = this.called.map(() => null); notes.push('Three cards are left: the turn.'); events.push({ type: 'turnup' }); }
      return { note: [head].concat(notes).join(' '), events };
    },
    result0() {
      if (this.n === 1) {
        const c = this.checks[0];
        return c > 50 ? { winner: 0, title: 'You beat the bank', text: `You finish with ${c} checks, ${c - 50} up on the bank.` }
          : c < 50 ? { winner: 1, title: 'The bank wins', text: `You finish with ${c} checks, ${50 - c} down to the bank.` }
            : { winner: 2, title: 'Even with the bank', text: 'You finish with the 50 checks you started with.' };
      }
      // More than one punter: whoever finishes with most checks has done best; each is told how they did against the bank.
      const hi = Math.max(...this.checks), top = this.seatList().filter(q => this.checks[q] === hi);
      const each = this.seatList().map(q => `${this.who(q)} ${this.v(q, 'finish', 'finishes')} with ${this.checks[q]}${this.checks[q] > 50 ? ', up on the bank' : this.checks[q] < 50 ? ', down to the bank' : ', even'}`).join('. ') + '.';
      const title = top.length === 1 ? `${this.who(top[0])} ${this.v(top[0], 'finish', 'finishes')} with the most checks` : `${top.map(q => this.who(q)).join(' and ')} finish level with the most checks`;
      return { winner: top.length === 1 ? top[0] : -1, seats: top, title, text: each };
    },
    passTurn() { return this.stage === 'done' || this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* A punter played by the Scribe (and, alone, the guide and the tests): it puts a check or two on ranks with
     * cases still to come, coppers now and then a rank with a card it reckons will come to the bank, takes the
     * high card bet sometimes, and calls the turn when the three cards hold a pair (the order is likelier to be
     * guessed). Faro is a game of chance: there is nothing cleverer to do. */
    aiPlan(pl) {
      const s = pl === undefined ? this.toMove : pl, ms = this.legal(s);
      if (this.stage === 'done') return [ms[0]];
      if (this.stage === 'turn') {
        const calls = ms.filter(m => m.kind === 'call'), pair = new Set(this.box.map(faRank)).size < 3;
        if (calls.length && this.n > 1 && (pair || Math.random() < 0.25)) return [calls[(Math.random() * calls.length) | 0], { pl: s, kind: 'deal' }];
        return [ms[ms.length - 1]];
      }
      const bets = ms.filter(m => m.kind === 'bet'), plan = [];
      if (bets.length && this.staked(s) < 3 && Math.random() < 0.6) {
        const live = bets.filter(m => this.left[m.rank] >= 2), pool = live.length ? live : bets;
        const m = pool[(Math.random() * pool.length) | 0];
        if (this.n > 1 && Math.random() < 0.2 && !this.copper[s]) plan.push({ pl: s, kind: 'copper' }, Object.assign({}, m), { pl: s, kind: 'copper' });
        else plan.push(Object.assign({}, m));
        if (this.n === 1) return plan; // alone, one check at a time (the guide shows each)
      }
      if (this.n > 1 && this.checks[s] > 2 && !this.high[s] && Math.random() < 0.15) plan.push({ pl: s, kind: 'high' });
      plan.push({ pl: s, kind: 'deal' });
      return plan;
    },
  };
  /* -------------------------------------------------------------- Gin Rummy
   * The two-handed rummy of 1909 New York. You (0) against the Scribe (1), with a French pack numbered
   * suit * 13 + rank (rank 0 the ace, low here; king 12). Spades, hearts, diamonds, clubs. */
  const GN_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const GN_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const gnSuit = c => (c / 13) | 0, gnRank = c => c % 13, gnVal = c => Math.min(10, gnRank(c) + 1);
  const gnName = c => `${GN_RANK[gnRank(c)]} of ${GN_SUIT[gnSuit(c)]}`;
  const gnShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Every meld a hand holds: sets of three or four of a rank, and runs of three or more in a suit.
  function gnMelds(hand) {
    const out = [], has = new Set(hand);
    for (let r = 0; r < 13; r++) {
      const cs = hand.filter(c => gnRank(c) === r);
      if (cs.length >= 3) { out.push(cs.slice()); if (cs.length === 4) for (let k = 0; k < 4; k++) out.push(cs.filter((_, i) => i !== k)); }
    }
    for (let s = 0; s < 4; s++) for (let a = 0; a < 11; a++) {
      let b = a; while (b < 13 && has.has(s * 13 + b)) { if (b - a >= 2) { const run = []; for (let k = a; k <= b; k++) run.push(s * 13 + k); out.push(run); } b++; }
    }
    return out;
  }
  // The arrangement of melds that leaves the least deadwood.
  function gnBest(hand) {
    const melds = gnMelds(hand), total = hand.reduce((t, c) => t + gnVal(c), 0);
    let best = { melds: [], dead: total }, seen = 0;
    const go = (start, used, chosen, saved) => {
      if (++seen > 20000) return;
      if (total - saved < best.dead) best = { melds: chosen.slice(), dead: total - saved };
      for (let i = start; i < melds.length; i++) {
        const m = melds[i]; if (m.some(c => used.has(c))) continue;
        m.forEach(c => used.add(c)); chosen.push(m);
        go(i + 1, used, chosen, saved + m.reduce((t, c) => t + gnVal(c), 0));
        chosen.pop(); m.forEach(c => used.delete(c));
      }
    };
    go(0, new Set(), [], 0);
    const inMeld = new Set(best.melds.flat());
    return { melds: best.melds, dead: best.dead, deadwood: hand.filter(c => !inMeld.has(c)) };
  }
  // Can card c go onto meld m (a set short of four, or either end of a run)?
  function gnFits(c, m) {
    if (m.includes(c)) return false;
    if (new Set(m.map(gnRank)).size === 1) return m.length < 4 && gnRank(c) === gnRank(m[0]);
    if (gnSuit(c) !== gnSuit(m[0])) return false;
    const rs = m.map(gnRank), lo = Math.min(...rs), hi = Math.max(...rs);
    return gnRank(c) === lo - 1 || gnRank(c) === hi + 1;
  }
  const GIN = {
    id: 'gin', name: 'Gin Rummy', dice: false, cardName: gnName, SUITS: GN_SUIT, best: gnBest, melds: gnMelds, value: gnVal,
    get first() { return this.toMove === undefined ? 0 : this.toMove; },
    variants: [{ id: '100', label: 'To 100' }, { id: '50', label: 'To 50' }], variant: '100', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '50' ? '50' : '100'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Ten cards each. The next card is turned up to start the discard pile; the rest are the stock. Melds are sets of three or four of a rank, and runs of three or more in one suit (aces low). Cards outside your melds are deadwood: aces 1, courts 10, the rest as numbered.',
      'On the first turn the player who did not deal may take the turned-up card or pass; then the dealer may. If both pass, the first player draws from the stock.',
      'Each turn, draw the top card of the stock or of the discard pile (click it), then discard a card (click it). You may not throw back a card you just took from the pile.',
      'When your deadwood after discarding is 10 or less, you may knock: press Knock, then click the card to discard face down. Melds are laid out, and the other player lays off deadwood on your melds. You score the difference in deadwood; with none at all, you are gin, score 25 more, and nothing may be laid off. If the other player\'s deadwood is as low or lower, they undercut you and score the difference and 25.',
      'If only two cards are left in the stock and nobody has knocked, the hand is void. The first to 100 (or 50) wins the game and scores 100 more, and each side scores 25 for every hand it won.'
    ],
    source: 'Gin rummy as Wikipedia describes the standard game, with its gin and undercut bonuses of 25, the box bonus of 25 a hand and the game bonus of 100; pagat.com for the play.',
    init() { this.score = [0, 0]; this.boxes = [0, 0]; this.dealer = 1; this.handNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      const d = gnShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.dealer = 1 - this.dealer; this.handNo++;
      const first = 1 - this.dealer;
      this.hands = [[], []]; for (let k = 0; k < 10; k++) { this.hands[first].push(d.pop()); this.hands[this.dealer].push(d.pop()); }
      this.pile = [d.pop()]; this.stock = d;
      this.stage = 'upcard'; this.passes = 0; this.toMove = first; this.taken = null; this.knocking = false;
      this.seen = [[], []]; // the cards each player is known to have taken from the pile
      this.show = null; this.notes = [];
      this.sort(0); this.sort(1);
    },
    sort(p) { const h = this.hands[p]; h.sort((a, b) => gnSuit(a) - gnSuit(b) || gnRank(a) - gnRank(b)); },
    who(p) { return p === 0 ? 'You' : 'The Scribe'; },
    canKnock(p, c) { const h = this.hands[p].filter(x => x !== c); return gnBest(h).dead <= 10; },
    prompt0(p = 0) { // p: the player reading it (online, either seat)
      const up = this.pile[this.pile.length - 1];
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      if (this.stage === 'upcard') return `The ${gnName(up)} is turned up. Take it (click it), or pass.`;
      if (this.stage === 'draw') return `Draw from the stock or take the ${gnName(up)}: click one.`;
      if (this.knocking) return 'Click the card to discard face down and knock.';
      const h = this.hands[p], d = Math.min(...h.filter(c => c !== this.taken).map(c => gnBest(h.filter(x => x !== c)).dead));
      return `Discard a card: click it. Your best discard leaves ${d} in deadwood${d <= 10 ? ', low enough to knock' : ' (10 or less to knock)'}.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      if ((this.toMove === 0) !== (pl === 0)) return [];
      const p = this.toMove;
      if (this.stage === 'upcard') return [{ pl, kind: 'take' }, { pl, kind: 'pass', label: 'Pass' }];
      if (this.stage === 'draw') return [{ pl, kind: 'draw' }, { pl, kind: 'take' }];
      const h = this.hands[p], ok = h.filter(c => c !== this.taken);
      const out = [];
      if (this.knocking) { ok.filter(c => this.canKnock(p, c)).forEach(card => out.push({ pl, kind: 'knock', card })); out.push({ pl, kind: 'unknock', label: 'Don\'t knock' }); return out; }
      ok.forEach(card => out.push({ pl, kind: 'discard', card }));
      if (ok.some(c => this.canKnock(p, c))) out.push({ pl, kind: 'knockmode', label: ok.some(c => gnBest(h.filter(x => x !== c)).dead === 0) ? 'Knock (gin!)' : 'Knock' });
      return out;
    },
    apply(m) {
      const events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `Hand ${this.handNo}. ${this.dealer ? 'The Scribe deals' : 'You deal'}; the ${gnName(this.pile[0])} is turned up.`, events: [{ type: 'deal' }] }; }
      const p = this.toMove;
      if (m.kind === 'knockmode') { this.knocking = true; return { note: '', events }; }
      if (m.kind === 'unknock') { this.knocking = false; return { note: '', events }; }
      if (m.kind === 'pass') {
        this.passes++;
        if (this.passes === 1) { this.toMove = 1 - p; return { note: `${this.who(p)} ${p ? 'passes' : 'pass'} on the ${gnName(this.pile[this.pile.length - 1])}.`, events }; }
        // Both passed: the first player draws from the stock. The move is the second player's pass, so its note
        // goes to the one who passed (online, the note goes to the player who moved and publicNote to the other):
        // it must not name the card the other player drew blind. (The drawer sees it arrive in their hand.)
        this.toMove = 1 - p; this.stage = 'draw';
        const r = this.apply({ pl: this.toMove, kind: 'draw', why: 'both passed' });
        return Object.assign(r, { note: r.publicNote });
      }
      if (m.kind === 'take' || m.kind === 'draw') {
        const fromPile = m.kind === 'take', c = fromPile ? this.pile.pop() : this.stock.pop();
        this.hands[p].push(c); this.sort(p); this.taken = fromPile ? c : null;
        if (fromPile) this.seen[p].push(c);
        this.stage = 'discard'; this.knocking = false;
        events.push({ type: 'draw', seat: p, card: c, fromPile });
        const note = fromPile ? `${this.who(p)} ${p ? 'takes' : 'take'} the ${gnName(c)}.` : `${m.why ? 'Both passed. ' : ''}${this.who(p)} ${p ? 'draws' : 'draw'} from the stock${p ? '' : `: the ${gnName(c)}`}.`;
        // publicNote: what the other player is told (online), without the card drawn blind.
        return { note, publicNote: fromPile ? note : `${m.why ? 'Both passed. ' : ''}${this.who(p)} ${p ? 'draws' : 'draw'} from the stock.`, events };
      }
      // A discard, or a knock.
      const c = m.card, h = this.hands[p]; h.splice(h.indexOf(c), 1);
      if (m.kind === 'knock') { this.knocked = c; events.push({ type: 'knock', seat: p, card: c }); return this.showdown(p, events); }
      this.pile.push(c); this.taken = null; this.knocking = false;
      // A player who threw back what the other took from the pile is not still collecting that rank.
      events.push({ type: 'discard', seat: p, card: c });
      if (this.stock.length <= 2) {
        this.notes = ['Only two cards are left in the stock: the hand is void, and the same dealer deals again.'];
        this.dealer = 1 - this.dealer; this.handNo--; this.stage = 'next'; this.toMove = 0;
        events.push({ type: 'void' });
        return { note: `${this.who(p)} ${p ? 'discards' : 'discard'} the ${gnName(c)}. ` + this.notes[0], events };
      }
      this.toMove = 1 - p; this.stage = 'draw';
      return { note: `${this.who(p)} ${p ? 'discards' : 'discard'} the ${gnName(c)}.`, events };
    },
    showdown(k, events) {
      const d = 1 - k, K = gnBest(this.hands[k]), D = gnBest(this.hands[d]), gin = K.dead === 0;
      // The defender lays off deadwood on the knocker's melds, until nothing more fits.
      const melds = K.melds.map(m => m.slice()); let dw = D.deadwood.slice(), laid = [];
      if (!gin) {
        let moved = true;
        while (moved) { moved = false; for (const c of dw) { const m = melds.find(mm => gnFits(c, mm)); if (m) { m.push(c); laid.push(c); dw = dw.filter(x => x !== c); moved = true; break; } } }
      }
      const kd = K.dead, dd = dw.reduce((t, c) => t + gnVal(c), 0);
      let w, pts, how;
      if (gin) { w = k; pts = dd + 25; how = `${this.who(k)} ${k ? 'goes' : 'go'} gin: ${dd} in deadwood and 25 for gin.`; }
      else if (dd <= kd) { w = d; pts = kd - dd + 25; how = `${this.who(d)} ${d ? 'undercuts' : 'undercut'}: ${dd} against ${kd}, and 25.`; }
      else { w = k; pts = dd - kd; how = `${this.who(k)} ${k ? 'knocks' : 'knock'} with ${kd}; ${this.who(d).toLowerCase()} ${d ? 'has' : 'have'} ${dd} after laying off.`; }
      this.score[w] += pts; this.boxes[w]++;
      this.show = { knocker: k, melds: [K.melds, D.melds], deadwood: [K.deadwood, D.deadwood], laid, gin };
      events.push({ type: 'show', knocker: k });
      const notes = [how, `${w ? 'The Scribe scores' : 'You score'} ${pts}.`, `Scores: you ${this.score[0]}, the Scribe ${this.score[1]}.`];
      if (laid.length) notes.splice(1, 0, `Laid off: the ${laid.map(gnName).join(', the ')}.`);
      if (this.score[w] >= this.limit) {
        const total = [0, 1].map(p => this.score[p] + 25 * this.boxes[p] + (p === w ? 100 : 0));
        this.decided = { winner: w === 0 ? 0 : 1, title: w ? 'The Scribe wins' : 'You win', text: `${w ? 'The Scribe reaches' : 'You reach'} ${this.score[w]}. With 100 for the game and 25 for each hand won: you ${total[0]}, the Scribe ${total[1]}.` };
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return { note: notes.join(' '), events };
    },
    passTurn() { if (this.over) return 0; return this.stage === 'next' ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe takes the turned-up or discarded card when it fits a meld or nearly does, and otherwise draws
     * blind. It throws the card that leaves the least deadwood, the highest when that ties, and avoids feeding
     * you: a card next to one you took from the pile, or of a rank you took, keeping pairs and near-runs. It knocks
     * as soon as it can. Sharp plays as Fair: a one-draw look-ahead, and searches that played whole hands out,
     * were tried and played no better. */
    useful(p, c) { const h = this.hands[p]; const before = gnBest(h).dead, after = Math.min(...h.map(x => gnBest(h.concat(c).filter(y => y !== x)).dead)); return before - after; },
    danger(p, c) {
      let d = 0;
      for (const t of this.seen[1 - p]) { if (gnRank(t) === gnRank(c)) d += 3; if (gnSuit(t) === gnSuit(c) && Math.abs(gnRank(t) - gnRank(c)) <= 2) d += 2; }
      return d;
    },
    discardScore(p, c) {
      const left = this.hands[p].filter(x => x !== c), b = gnBest(left);
      // Cards that could still make melds are worth keeping: a near-run or a pair.
      let near = 0; for (const x of b.deadwood) for (const y of b.deadwood) if (x < y && ((gnRank(x) === gnRank(y)) || (gnSuit(x) === gnSuit(y) && Math.abs(gnRank(x) - gnRank(y)) <= 2))) near++;
      return b.dead - near * 1.5 + this.danger(p, c) - gnVal(c) * 0.05;
    },
    discardChoice(p) {
      const ok = this.hands[p].filter(c => c !== this.taken);
      let best = null, bv = Infinity;
      for (const c of ok) { const v = this.discardScore(p, c); if (v < bv) { bv = v; best = c; } }
      return best;
    },
    aiPlan() {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const p = this.toMove, up = this.pile[this.pile.length - 1], gentle = LEVEL.name === 'gentle' && !this.rollout;
      if (this.stage === 'upcard' || this.stage === 'draw') {
        const want = this.useful(p, up) >= (gentle ? 6 : 3) || gnBest(this.hands[p].concat(up)).melds.some(m => m.includes(up));
        if (this.stage === 'upcard') return [{ pl: p, kind: want ? 'take' : 'pass' }];
        return [{ pl: p, kind: want ? 'take' : 'draw' }];
      }
      const c = gentle && Math.random() < 0.15 ? this.hands[p].filter(x => x !== this.taken)[(Math.random() * (this.hands[p].length - 1)) | 0] : this.discardChoice(p);
      const after = gnBest(this.hands[p].filter(x => x !== c)).dead;
      if (after <= 10) return [{ pl: p, kind: 'knockmode' }, { pl: p, kind: 'knock', card: c }];
      return [{ pl: p, kind: 'discard', card: c }];
    },
  };

  /* ----------------------------------------------------------------- Écarté
   * The 19th-century French game for two: five cards each from a 32-card pack, trumps turned up, and the
   * exchange that gives the game its name. You (0) against the Scribe (1). Cards are numbered suit * 13 + rank
   * as on every card table here; the pack keeps the sevens to tens, the aces and the courts. In play the king
   * ranks highest, then queen, jack, ace, ten, nine, eight, seven. */
  const EC_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const EC_RANK = ['ace', '', '', '', '', '', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const EC_RANKS = [6, 7, 8, 9, 0, 10, 11, 12]; // low to high
  const ecSuit = c => (c / 13) | 0, ecRank = c => c % 13, ecPow = c => EC_RANKS.indexOf(ecRank(c));
  const ecName = c => `${EC_RANK[ecRank(c)]} of ${EC_SUIT[ecSuit(c)]}`;
  const EC_PACK = [0, 1, 2, 3].flatMap(s => EC_RANKS.map(r => s * 13 + r));
  const ecShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // The cards a player may play: follow suit and win the trick if you can; if you cannot follow, trump if you can.
  function ecLegal(hand, lead, trump) {
    if (lead === null) return hand.slice();
    const su = ecSuit(lead), follow = hand.filter(c => ecSuit(c) === su);
    if (follow.length) { const over = follow.filter(c => ecPow(c) > ecPow(lead)); return over.length ? over : follow; }
    const tr = hand.filter(c => ecSuit(c) === trump);
    return tr.length ? tr : hand.slice();
  }
  const ecWins = (a, b, trump) => (ecSuit(b) === ecSuit(a) ? ecPow(b) > ecPow(a) : ecSuit(b) === trump); // does b, played second, beat a?
  // Tricks the side to move can make from here with every card known, both playing their best.
  function ecSolve(h0, h1, toMove, lead, trump, me) {
    const key = new Map();
    const go = (a, b, mover, ld, leader) => {
      if (!a.length && ld === null) return 0;
      const k = a.join(',') + '|' + b.join(',') + '|' + mover + '|' + ld + '|' + leader; if (key.has(k)) return key.get(k);
      const hand = mover === me ? a : b, opts = ecLegal(hand, ld, trump);
      let best = mover === me ? -1 : 99;
      for (const c of opts) {
        const na = mover === me ? a.filter(x => x !== c) : a, nb = mover === me ? b : b.filter(x => x !== c);
        let v;
        if (ld === null) v = go(na, nb, 1 - mover, c, mover);
        else { const w = ecWins(ld, c, trump) ? mover : leader; v = (w === me ? 1 : 0) + go(na, nb, w, null, w); }
        if (mover === me ? v > best : v < best) best = v;
      }
      key.set(k, best); return best;
    };
    return go(me === toMove ? h0 : h0, h1, toMove, lead, lead === null ? toMove : 1 - toMove);
  }
  const ECARTE = {
    id: 'ecarte', name: 'Écarté', dice: false, cardName: ecName, SUITS: EC_SUIT, power: ecPow, legalCards: ecLegal,
    get first() { return this.toMove === undefined ? 0 : this.toMove; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Five cards each from a pack of 32 (sevens to kings and the aces), and the next card turned up for trumps. In every suit the king is highest, then the queen, jack, ace, ten, nine, eight and seven. A turned-up king scores 1 for the dealer.',
      'Before play, the player who did not deal may propose an exchange, or play at once. If the dealer accepts, the proposer discards any number of cards and draws as many, then the dealer must exchange at least one; the proposer may then propose again. If the dealer refuses, play begins.',
      'Holding the king of trumps scores 1; it is announced for you before the first card.',
      'The non-dealer leads. You must follow suit if you can, and win the trick if you can; if you cannot follow, you must trump if you can. The winner leads the next trick.',
      'Three or four tricks score 1 point, all five (the vole) 2. If you played without proposing, or refused the first proposal, and then lose, the other player scores 2. The first to 5 points wins.'
    ],
    source: 'Écarté as Wikipedia gives the French game: the pack and its order, the turned king, the proposal and exchange, the duty to head the trick, the vole and the penalties for playing or refusing and losing.',
    init() { this.score = [0, 0]; this.dealer = 1; this.handNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      const d = ecShuffle(EC_PACK.slice());
      this.dealer = 1 - this.dealer; this.handNo++; this.elder = 1 - this.dealer;
      this.hands = [[], []];
      for (const n of [3, 2]) for (const p of [this.elder, this.dealer]) for (let k = 0; k < n; k++) this.hands[p].push(d.pop());
      this.turnUp = d.pop(); this.trump = ecSuit(this.turnUp); this.stock = d;
      this.discards = [[], []]; this.marked = []; this.proposals = 0; this.vulnerable = -1; this.exchanged = [0, 0];
      this.trick = []; this.tricks = [0, 0]; this.played = []; this.lastTrick = null; this.kingSaid = false; this.notes = [];
      this.sortAll();
      let note = '';
      if (ecRank(this.turnUp) === 12) { this.score[this.dealer]++; note = `The king of ${EC_SUIT[this.trump]} is turned up: 1 to ${this.dealer ? 'the Scribe' : 'you'}.`; }
      this.dealNote = note;
      this.stage = 'propose'; this.toMove = this.elder;
      this.checkWin();
    },
    sortAll() { for (const h of this.hands) h.sort((a, b) => ecSuit(a) - ecSuit(b) || ecPow(a) - ecPow(b)); },
    who(p) { return p === 0 ? 'You' : 'The Scribe'; },
    prompt0(p = 0) { // p: the player reading it (online, either seat)
      const T = EC_SUIT[this.trump];
      switch (this.stage) {
        case 'next': return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
        case 'propose': return `${T[0].toUpperCase() + T.slice(1)} are trumps. Propose an exchange, or play at once.`;
        case 'respond': return 'The Scribe proposes an exchange. Accept it, or refuse and play.';
        case 'exchange': return `Click the cards to discard (${this.toMove === this.dealer ? 'at least one' : 'one or more'}), then exchange them.${this.marked.length ? ` ${this.marked.length} marked.` : ''}`;
        default: {
          if (!this.trick.length) return `${T[0].toUpperCase() + T.slice(1)} are trumps. Lead any card.`;
          const lead = this.trick[0].card, ms = ecLegal(this.hands[p], lead, this.trump);
          return ecSuit(ms[0]) === ecSuit(lead) ? (ms.some(c => ecPow(c) > ecPow(lead)) ? 'Follow suit, and win the trick: you must if you can.' : 'Follow suit.') : ecSuit(ms[0]) === this.trump ? 'You cannot follow: you must trump.' : 'You can neither follow nor trump: play any card.';
        }
      }
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      if ((this.toMove === 0) !== (pl === 0)) return [];
      const p = this.toMove;
      if (this.stage === 'propose') { const out = [{ pl, kind: 'play', label: 'Play' }]; if (this.stock.length >= 2) out.unshift({ pl, kind: 'propose', label: 'Propose an exchange' }); return out; }
      if (this.stage === 'respond') return [{ pl, kind: 'accept', label: 'Accept' }, { pl, kind: 'refuse', label: 'Refuse: play' }];
      if (this.stage === 'exchange') {
        const max = Math.min(5, this.stock.length - (p === this.elder ? 1 : 0)); // leave the dealer at least one card to take
        const out = this.hands[p].filter(c => this.marked.includes(c) || this.marked.length < max).map(card => ({ pl, kind: 'mark', card }));
        if (this.marked.length) out.push({ pl, kind: 'exchange', cards: this.marked.slice(), label: `Exchange ${this.marked.length === 1 ? 'one card' : this.marked.length + ' cards'}` });
        return out;
      }
      return ecLegal(this.hands[p], this.trick.length ? this.trick[0].card : null, this.trump).map(card => ({ pl, kind: 'card', card }));
    },
    startPlay(events) {
      this.stage = 'play'; this.toMove = this.elder;
      const k = this.trump * 13 + 12, holder = this.hands[0].includes(k) ? 0 : this.hands[1].includes(k) ? 1 : -1;
      let note = '';
      if (holder >= 0) { this.score[holder]++; this.kingSaid = holder; note = ` ${holder ? 'The Scribe announces' : 'You announce'} the king of trumps: 1 point.`; events.push({ type: 'king', seat: holder }); }
      this.checkWin();
      return note;
    },
    checkWin() {
      const w = this.score[0] >= 5 ? 0 : this.score[1] >= 5 ? 1 : -1;
      if (w < 0) return false;
      this.decided = { winner: w, title: w ? 'The Scribe wins' : 'You win', text: `The game ends ${this.score[0]} to ${this.score[1]}, after ${this.handNo} deal${this.handNo > 1 ? 's' : ''}.` };
      this.notes = [`${w ? 'The Scribe reaches' : 'You reach'} 5.`]; this.stage = 'next'; this.toMove = 0;
      return true;
    },
    apply(m) {
      const events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `${this.dealer ? 'The Scribe deals' : 'You deal'}; the ${ecName(this.turnUp)} is turned up. ${this.dealNote}`.trim(), events: [{ type: 'deal' }] }; }
      const p = this.toMove;
      if (m.kind === 'propose') { this.proposals++; this.stage = 'respond'; this.toMove = this.dealer; return { note: `${this.who(p)} ${p ? 'proposes' : 'propose'} an exchange.`, events }; }
      if (m.kind === 'play') {
        if (this.proposals === 0) this.vulnerable = p;
        const note = `${this.who(p)} ${p ? 'plays' : 'play'}${this.proposals === 0 ? ' without proposing' : ''}.` + this.startPlay(events);
        return { note, events };
      }
      if (m.kind === 'refuse') {
        if (this.proposals === 1) this.vulnerable = p;
        return { note: `${this.who(p)} ${p ? 'refuses' : 'refuse'}.` + this.startPlay(events), events };
      }
      if (m.kind === 'accept') { this.stage = 'exchange'; this.toMove = this.elder; this.marked = []; return { note: `${this.who(p)} ${p ? 'accepts' : 'accept'}.`, events }; }
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); return { note: '', events: [{ type: 'mark' }] }; }
      if (m.kind === 'exchange') {
        const h = this.hands[p], out = m.cards.slice();
        out.forEach(c => { h.splice(h.indexOf(c), 1); this.discards[p].push(c); });
        const got = out.map(() => this.stock.pop()); h.push(...got); this.sortAll(); this.marked = []; this.exchanged[p] += out.length;
        events.push({ type: 'exchange', seat: p, out, got });
        const note = p ? `The Scribe discards ${out.length} and draws ${out.length}.` : `You discard ${out.length} and draw the ${got.map(ecName).join(', the ')}.`;
        const pub = `${this.who(p)} ${p ? 'discards' : 'discard'} ${out.length} and ${p ? 'draws' : 'draw'} ${out.length}.`; // for the other player, online
        if (p === this.elder) { this.toMove = this.dealer; return { note, publicNote: pub, events }; }
        this.stage = 'propose'; this.toMove = this.elder;
        if (this.stock.length < 2) { const more = ' The stock is spent.' + this.startPlay(events); return { note: note + more, publicNote: pub + more, events }; }
        return { note, publicNote: pub, events };
      }
      // A card played.
      const c = m.card, h = this.hands[p]; h.splice(h.indexOf(c), 1);
      this.trick.push({ seat: p, card: c }); this.played.push(c);
      events.push({ type: 'play', seat: p, card: c });
      if (this.trick.length < 2) { this.toMove = 1 - p; return { note: '', events }; }
      const [a, b] = this.trick, w = ecWins(a.card, b.card, this.trump) ? b.seat : a.seat;
      this.tricks[w]++; this.lastTrick = { cards: [a.card, b.card], winner: w }; this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      let note = `${this.who(w)} ${w ? 'takes' : 'take'} the trick.`;
      if (!this.hands[0].length) note += ' ' + this.endDeal();
      return { note, events };
    },
    endDeal() {
      const w = this.tricks[0] >= 3 ? 0 : 1, l = 1 - w, vole = this.tricks[w] === 5;
      const pts = this.vulnerable === l ? 2 : vole ? 2 : 1;
      this.score[w] += pts;
      const why = this.vulnerable === l ? (l === this.elder ? ` ${l ? 'The Scribe' : 'You'} played without proposing, and lost.` : ` ${l ? 'The Scribe' : 'You'} refused the proposal, and lost.`) : vole ? ' The vole!' : '';
      const notes = [`${this.who(w)} ${w ? 'takes' : 'take'} ${this.tricks[w]} tricks: ${pts} point${pts > 1 ? 's' : ''}.${why}`, `Score: you ${this.score[0]}, the Scribe ${this.score[1]}.`];
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      this.checkWin(); if (this.decided) this.notes = notes;
      return notes.join(' ');
    },
    passTurn() { if (this.over) return 0; return this.stage === 'next' ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe counts its hand: trumps by rank, side kings, and queens guarded by another card of their suit. It
     * plays without proposing, or refuses, when that count promises three tricks; in an exchange it keeps trumps
     * and kings and throws the rest. In play the rules leave few choices: it leads its best trump when long in
     * them, otherwise its strongest side card, and follows as cheaply as the rules allow. Sharp deals your hand
     * at random many times, plays each deal out perfectly from both sides, and plays the card (or makes the
     * choice) that wins most often. */
    strength(h) {
      const T = this.trump; let v = 0;
      for (const c of h) {
        if (ecSuit(c) === T) v += [0.45, 0.5, 0.55, 0.6, 0.7, 0.8, 0.95, 1.1][ecPow(c)];
        else if (ecRank(c) === 12) v += 0.75;
        else if (ecRank(c) === 11 && h.some(x => x !== c && ecSuit(x) === ecSuit(c))) v += 0.35;
      }
      return v;
    },
    unseen(p) { const known = new Set(this.hands[p].concat(this.discards[p], this.played, [this.turnUp])); return EC_PACK.filter(c => !known.has(c)); },
    // Sharp: how often the hand as it stands wins the point, against random hands for the other player.
    chance(p, n = 60) {
      const pool = this.unseen(p); let wins = 0;
      for (let k = 0; k < n; k++) {
        const opp = ecShuffle(pool.slice()).slice(0, this.hands[1 - p].length);
        const mine = ecSolve(this.hands[p], opp, this.elder === p ? 0 : 1, null, this.trump, 0);
        if (mine >= 3) wins++;
      }
      return wins / n;
    },
    aiPlan() {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const p = this.toMove, h = this.hands[p], sharp = LEVEL.name === 'sharp' && !this.rollout, gentle = LEVEL.name === 'gentle' && !this.rollout;
      const go = kind => [{ pl: p, kind }];
      if (this.stage === 'propose') {
        if (this.stock.length < 2) return go('play');
        const s = sharp ? this.chance(p) : this.strength(h) / 3.2;
        return go(s >= (gentle ? 0.9 : sharp ? 0.6 : 0.82) ? 'play' : 'propose');
      }
      if (this.stage === 'respond') {
        const s = sharp ? this.chance(p) : this.strength(h) / 3.2;
        return go(s >= (gentle ? 0.95 : sharp ? 0.62 : 0.85) ? 'refuse' : 'accept');
      }
      if (this.stage === 'exchange') {
        const T = this.trump, max = Math.min(5, this.stock.length - (p === this.elder ? 1 : 0));
        let out = h.filter(c => ecSuit(c) !== T && ecRank(c) !== 12);
        if (!out.length) out = [h.reduce((a, b) => (ecSuit(b) !== T && ecSuit(a) === T ? b : ecSuit(a) === ecSuit(b) || (ecSuit(a) !== T && ecSuit(b) !== T) ? (ecPow(b) < ecPow(a) ? b : a) : a))];
        out = out.slice(0, Math.max(1, max));
        return out.map(card => ({ pl: p, kind: 'mark', card })).concat([{ pl: p, kind: 'exchange', cards: out }]);
      }
      const lead = this.trick.length ? this.trick[0].card : null, ms = ecLegal(h, lead, this.trump), mv = c => [{ pl: p, kind: 'card', card: c }];
      if (ms.length === 1) return mv(ms[0]);
      if (gentle && Math.random() < 0.35) return mv(ms[(Math.random() * ms.length) | 0]);
      if (sharp) {
        const pool = this.unseen(p), tally = new Map(ms.map(c => [c, 0]));
        for (let k = 0; k < 40; k++) {
          const opp = ecShuffle(pool.slice()).slice(0, this.hands[1 - p].length);
          for (const c of ms) {
            const a = h.filter(x => x !== c);
            let v;
            if (lead === null) v = ecSolve(a, opp, 1, c, this.trump, 0); // the other must answer c
            else { const w = ecWins(lead, c, this.trump); v = (w ? 1 : 0) + ecSolve(a, opp, w ? 0 : 1, null, this.trump, 0); }
            const total = this.tricks[p] + v;
            tally.set(c, tally.get(c) + (total >= 3 ? 10 : 0) + (total === 5 ? 5 : 0) + v * 0.1);
          }
        }
        return mv(ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a)));
      }
      if (lead === null) {
        const T = this.trump, tr = ms.filter(c => ecSuit(c) === T);
        if (tr.length >= 3 || tr.some(c => ecRank(c) === 12)) return mv(tr.reduce((a, b) => (ecPow(b) > ecPow(a) ? b : a)));
        const kings = ms.filter(c => ecRank(c) === 12); if (kings.length) return mv(kings[0]);
        const side = ms.filter(c => ecSuit(c) !== T);
        return mv((side.length ? side : ms).reduce((a, b) => (ecPow(b) > ecPow(a) ? b : a)));
      }
      return mv(ms.reduce((a, b) => (ecPow(b) < ecPow(a) ? b : a)));
    },
  };

  /* ----------------------------------------------------------------- Spades
   * The partnership game of 1930s America: spades are always trumps, and each player bids the tricks they
   * will take. Seats as at Whist (0 you, South; 1 West; 2 North, your partner; 3 East), play to the left.
   * Cards are numbered suit * 13 + rank (rank 0 the ace, high). Spades, hearts, diamonds, clubs; spades are 0. */
  const SP_SEAT = ['You', 'West', 'North', 'East'];
  const SP_SIDE = ['You and North', 'West and East'];
  const SP_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const SP_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const spSuit = c => (c / 13) | 0, spPow = c => (c % 13 + 12) % 13; // two 0 ... ace 12
  const spName = c => `${SP_RANK[c % 13]} of ${SP_SUIT[spSuit(c)]}`;
  const spCard = (su, pow) => su * 13 + (pow + 1) % 13;
  const spShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const SPADES = {
    id: 'spades', name: 'Spades', dice: false, cardName: spName, seats: 4, partnership: true,
    SEATS: SP_SEAT, SIDES: SP_SIDE, SUITS: SP_SUIT, suit: spSuit, pow: spPow,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: '500', label: 'To 500' }, { id: '250', label: 'To 250' }], variant: '500', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '250' ? '250' : '500'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'You and North, your partner, against West and East, all played by the Scribe. Thirteen cards each. Spades are always trumps; aces are high.',
      'Each player bids the number of tricks they expect to take, starting left of the dealer. Your side\'s bid is yours and North\'s together. A bid of nil promises to take no tricks at all.',
      'The player left of the dealer leads. Follow suit if you can; if you cannot, play any card. The highest spade wins, or with no spade in the trick, the highest card of the suit led. Spades may not be led until one has been played on another suit, unless you hold nothing else.',
      'A side that takes at least its bid scores 10 a trick bid and 1 for each extra trick, a bag; every tenth bag costs 100. A side that falls short loses 10 a trick bid. Nil scores 100 if made and loses 100 if not; the nil bidder\'s tricks count as bags for the side, not towards the partner\'s bid.',
      'The first side to 500 (or 250) wins; a side that falls to −200 loses.'
    ],
    source: 'Spades with the standard partnership rules Wikipedia and pagat.com give: bidding with nil, spades broken before they are led, 10 a trick, bags with a penalty at ten, and 500 to win. Blind nil is left out.',
    init() { this.score = [0, 0]; this.bags = [0, 0]; this.dealer = 3; this.handNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      const d = spShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.dealer = (this.dealer + 1) % 4; this.handNo++;
      this.hands = [0, 1, 2, 3].map(s => d.slice(s * 13, s * 13 + 13));
      this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : [1, 3, 2, 0].indexOf(spSuit(a)) - [1, 3, 2, 0].indexOf(spSuit(b)) || spPow(a) - spPow(b))));
      this.bids = [null, null, null, null]; this.taken = [0, 0, 0, 0]; this.trick = []; this.played = []; this.lastTrick = null; this.broken = false; this.nTricks = 0;
      this.void = [0, 1, 2, 3].map(() => [false, false, false, false]);
      this.need = 'bid'; this.toMove = (this.dealer + 1) % 4; this.notes = [];
    },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : SP_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    whose(s) { return isYou(this, s) ? 'Your' : this.who(s) + '\'s'; },
    sideName(t) { return this.people ? ['North and South', 'East and West'][t] : SP_SIDE[t]; },
    sideBid(t) { return [t, t + 2].reduce((a, s) => a + (this.bids[s] || 0), 0); },
    sideTricks(t) { return [t, t + 2].reduce((a, s) => a + this.taken[s], 0); },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    beats(a, b) { return spSuit(a) === spSuit(b) ? spPow(a) > spPow(b) : spSuit(a) === 0; },
    legalCards(s) {
      const h = this.hands[s];
      if (!this.trick.length) { if (this.broken) return h.slice(); const no = h.filter(c => spSuit(c) !== 0); return no.length ? no : h.slice(); }
      const led = spSuit(this.trick[0].card), follow = h.filter(c => spSuit(c) === led);
      return follow.length ? follow : h.slice();
    },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      if (this.need === 'bid') { const made = this.bids.map((b, s) => (b === null ? null : `${this.who(s)} ${b === 0 ? 'nil' : b}`)).filter(Boolean); return `${made.length ? 'Bids so far: ' + made.join(', ') + '. ' : ''}Bid the tricks you expect to take.`; }
      const mine = this.sideBid(me & 1), got = this.sideTricks(me & 1);
      const head = `Your side bid ${mine} and has ${got}${this.bids[me] === 0 ? ` (you bid nil: ${this.taken[me] ? 'broken' : 'so far so good'})` : ''}. `;
      if (!this.trick.length) return head + `Lead any card${this.broken ? '' : ', but not a spade: spades are not broken yet'}.`;
      const led = spSuit(this.trick[0].card);
      return head + (this.hands[me].some(c => spSuit(c) === led) ? `Follow with a ${SP_SUIT[led].slice(0, -1)}.` : `You have no ${SP_SUIT[led]}: play any card.`);
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.need === 'bid') return Array.from({ length: 14 }, (_, n) => ({ pl, seat: s, kind: 'bid', n, label: n === 0 ? 'Nil' : String(n) }));
      return this.legalCards(s).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      const events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}.`, events: [{ type: 'deal' }] }; }
      const s = m.seat;
      if (m.kind === 'bid') {
        this.bids[s] = m.n; events.push({ type: 'bid', seat: s, n: m.n });
        const note = `${this.who(s)} ${this.v(s, 'bid', 'bids')} ${m.n === 0 ? 'nil' : m.n}.`;
        if (this.bids.every(b => b !== null)) { this.need = 'play'; this.toMove = (this.dealer + 1) % 4; return { note: note + (this.people ? ` ${this.sideName(0)} bid ${this.sideBid(0)}, ${this.sideName(1)} ${this.sideBid(1)}.` : ` Your side bids ${this.sideBid(0)}, theirs ${this.sideBid(1)}.`), events }; }
        this.toMove = (s + 1) % 4; return { note, events };
      }
      const h = this.hands[s]; h.splice(h.indexOf(m.card), 1);
      if (this.trick.length && spSuit(m.card) !== spSuit(this.trick[0].card)) this.void[s][spSuit(this.trick[0].card)] = true;
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      let note = '';
      if (spSuit(m.card) === 0 && !this.broken) { this.broken = true; if (this.trick.length > 1) note = 'Spades are broken.'; }
      events.push({ type: 'play', seat: s, card: m.card });
      if (this.trick.length < 4) { this.toMove = (s + 1) % 4; return { note, events }; }
      const w = this.best().seat;
      this.taken[w]++; this.nTricks++; this.lastTrick = { cards: this.trick.map(t => t.card), winner: w };
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      note = (note ? note + ' ' : '') + `${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`;
      if (this.bids[w] === 0 && this.taken[w] === 1) note += ` ${this.whose(w)} nil is broken.`;
      if (this.nTricks === 13) note += ' ' + this.endHand();
      return { note, events };
    },
    // What a hand scores for side t: the contract, bags, and any nil.
    handScore(t) {
      const seats = [t, t + 2], bid = this.sideBid(t), got = seats.filter(s => this.bids[s] !== 0).reduce((a, s) => a + this.taken[s], 0);
      const nilTricks = seats.filter(s => this.bids[s] === 0).reduce((a, s) => a + this.taken[s], 0);
      let pts = 0, bags = 0; const parts = [];
      if (bid > 0) { if (got >= bid) { pts += bid * 10 + (got - bid); bags += got - bid; parts.push(`made ${bid}${got > bid ? ` with ${got - bid} over` : ''}`); } else { pts -= bid * 10; parts.push(`went down on ${bid}`); } }
      for (const s of seats) if (this.bids[s] === 0) { const ok = !this.taken[s]; pts += ok ? 100 : -100; parts.push(`${this.whose(s).replace(/^Your$/, 'your')} nil ${ok ? 'made' : 'failed'}`); }
      bags += nilTricks; pts += nilTricks;
      return { pts, bags, parts };
    },
    endHand() {
      const notes = [];
      for (const t of [0, 1]) {
        const r = this.handScore(t); this.score[t] += r.pts; this.bags[t] += r.bags;
        let line = `${this.sideName(t)} ${r.parts.join(', ') || 'bid nothing'}: ${r.pts >= 0 ? '+' : ''}${r.pts}.`;
        if (this.bags[t] >= 10) { this.bags[t] -= 10; this.score[t] -= 100; line += ' Ten bags: −100.'; }
        notes.push(line);
      }
      notes.push(`Scores: ${this.sideName(0).replace(/^You/, 'you')} ${this.score[0]}, ${this.sideName(1)} ${this.score[1]}.`);
      const [a, b] = this.score, L = this.limit;
      if ((a >= L || b >= L || a <= -200 || b <= -200) && a !== b) {
        const w = a <= -200 ? 1 : b <= -200 ? 0 : a > b ? 0 : 1;
        this.decided = { winner: w, seats: w ? [1, 3] : [0, 2], title: this.people ? `${this.sideName(w)} win` : w ? 'West and East win' : 'You and North win', text: `The game ends ${a} to ${b}, after ${this.handNo} hand${this.handNo > 1 ? 's' : ''}.` };
      }
      this.notes = notes; this.need = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.seat === 2 ? 'North, your partner' : SP_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* Bidding: the Scribe counts sure and likely tricks: aces, guarded kings, the high spades and long spades,
     * and a void or singleton to ruff with when it holds spades. With almost nothing (no ace, no king, no high
     * spade) it bids nil. In play it follows Whist's book (cash winners, second hand low, third hand high, win
     * cheaply), and keeps count: once its side has made the bid it ducks to avoid bags, it covers a partner who
     * bid nil, and it leads low into an opponent's nil. Sharp deals the unseen cards round many times and plays
     * each deal out, to pick the card that scores its side best. */
    bidFor(s) {
      const h = this.hands[s], of = su => h.filter(c => spSuit(c) === su);
      let t = 0;
      for (let su = 1; su < 4; su++) {
        const cs = of(su), n = cs.length, has = p => cs.some(c => spPow(c) === p);
        if (has(12)) t += 1; if (has(11) && n >= 2) t += n >= 6 ? 0.5 : 0.8; if (has(10) && n >= 3 && n <= 5) t += 0.3;
      }
      const sp = of(0), ns = sp.length;
      for (const c of sp) { const p = spPow(c); if (p === 12) t += 1; else if (p === 11 && ns >= 2) t += 0.9; else if (p === 10 && ns >= 3) t += 0.7; }
      if (ns > 3) t += (ns - 3) * 0.8;
      if (ns >= 2) for (let su = 1; su < 4; su++) { const n = of(su).length; if (n === 0) t += Math.min(ns - 1, 2) * 0.6; else if (n === 1) t += 0.5; }
      const nilOk = !sp.some(c => spPow(c) >= 9) && ns <= 3 && ![1, 2, 3].some(su => of(su).some(c => spPow(c) >= 11) && of(su).length <= 3) && t < 1.6;
      const partner = this.bids[(s + 2) % 4];
      if (nilOk && LEVEL.name !== 'gentle' && partner !== 0) return 0;
      return Math.max(1, Math.round(t - (LEVEL.name === 'gentle' ? 0 : 0.2)));
    },
    choose(s, ms) {
      if (ms.length === 1) return ms[0];
      const partner = (s + 2) % 4, team = s & 1, myNil = this.bids[s] === 0, pNil = this.bids[partner] === 0;
      const opps = [(s + 1) % 4, (s + 3) % 4], oppNil = opps.filter(o => this.bids[o] === 0 && !this.taken[o]);
      const gone = new Set(this.played.concat(this.hands[s]));
      const master = c => { for (let p = spPow(c) + 1; p < 13; p++) if (!gone.has(spCard(spSuit(c), p))) return false; return true; };
      const low = a => a.reduce((x, y) => (spPow(y) < spPow(x) ? y : x)), high = a => a.reduce((x, y) => (spPow(y) > spPow(x) ? y : x));
      const need = this.sideBid(team) - this.sideTricks(team), made = need <= 0;
      if (myNil && !this.taken[s]) { // stay under: play the highest card that cannot win, or the lowest
        if (!this.trick.length) return low(ms);
        const b = this.best(), under = ms.filter(c => !this.beats(c, b.card));
        return under.length ? high(under) : low(ms);
      }
      if (!this.trick.length) {
        if (oppNil.length) { const lows = ms.filter(c => spSuit(c) !== 0); return low(lows.length ? lows : ms); } // lead low into a nil
        const cash = ms.filter(c => spSuit(c) !== 0 && master(c));
        if (cash.length && !made) return cash[0];
        if (made) return low(ms);
        const plain = ms.filter(c => spSuit(c) !== 0);
        if (!plain.length) return master(high(ms)) ? high(ms) : low(ms);
        let best = -1; for (let su = 1; su < 4; su++) { const n = plain.filter(c => spSuit(c) === su).length; if (n && (best < 0 || n > plain.filter(c => spSuit(c) === best).length)) best = su; }
        return low(plain.filter(c => spSuit(c) === best));
      }
      const b = this.best(), led = spSuit(this.trick[0].card), following = spSuit(ms[0]) === led && this.hands[s].some(c => spSuit(c) === led);
      const winners = ms.filter(c => this.beats(c, b.card)), pos = this.trick.length;
      const shed = () => { if (following) return low(ms); const plain = ms.filter(c => spSuit(c) !== 0); return low(plain.length ? plain : ms); };
      // Covering a partner's nil: win the trick over the partner if it is winning.
      if (pNil && !this.taken[partner] && b.seat === partner) { if (winners.length) return low(winners); return shed(); }
      if (oppNil.includes(b.seat) && pos === 3) return shed(); // the nil bidder is winning it: let them
      if (b.seat === partner) return shed();
      if (made && LEVEL.name !== 'gentle') return shed(); // the bid is in: no bags
      if (!winners.length) return shed();
      if (pos === 1 && following) { const top = winners.filter(master); return top.length ? low(top) : shed(); }
      return low(winners);
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove;
      if (this.need === 'bid') return [{ pl: 1, seat: s, kind: 'bid', n: this.bidFor(s) }];
      const ms = this.legalCards(s), mv = card => [{ pl: 1, seat: s, kind: 'play', card }];
      if (ms.length === 1) return mv(ms[0]);
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.35) return mv(ms[(Math.random() * ms.length) | 0]);
      if (LEVEL.name === 'sharp' && !this.rollout) return mv(this.sample(s, ms));
      return mv(this.choose(s, ms));
    },
    sample(s, ms) {
      const known = new Set(this.played.concat(this.hands[s])), pool = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
      const tally = new Map(ms.map(c => [c, 0])), N = 24, team = s & 1;
      for (let k = 0; k < N; k++) {
        let d = spShuffle(pool.slice()); const hands = this.hands.map((h, o) => (o === s ? h.slice() : []));
        for (const o of [1, 2, 3].map(x => (s + x) % 4)) {
          const need = this.hands[o].length, fits = d.filter(c => !this.void[o][spSuit(c)]), take = (fits.length >= need ? fits : d).slice(0, need);
          hands[o] = take; d = d.filter(c => !take.includes(c));
        }
        for (const c of ms) {
          const w = Object.create(SPADES);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), trick: this.trick.map(t => ({ ...t })), taken: this.taken.slice(), played: this.played.slice(), bids: this.bids.slice(), broken: this.broken, nTricks: this.nTricks, toMove: s, need: 'play', score: [0, 0], bags: [0, 0], handNo: 1, variant: '500', void: this.void.map(v => v.slice()), notes: [] });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0; while (w.nTricks < 13 && guard++ < 60) w.apply(w.aiPlan()[0]);
          tally.set(c, tally.get(c) + w.handScore(team).pts - w.handScore(1 - team).pts);
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
  };

  /* --------------------------------------------------------- Contract Bridge
   * Vanderbilt's contract bridge of 1925: an auction for the contract, a dummy laid face up, and scoring that
   * counts only the tricks bid towards game. Seats as at Whist (0 you, South; 1 West; 2 North, your partner;
   * 3 East), play clockwise. Cards are numbered suit * 13 + rank (rank 0 the ace, high): spades 0, hearts 1,
   * diamonds 2, clubs 3. Strains are numbered in bidding order: clubs 0, diamonds 1, hearts 2, spades 3,
   * no trumps 4; a bid is (level - 1) * 5 + strain. */
  const BR_SEAT = ['You', 'West', 'North', 'East'];
  const BR_SIDE = ['North–South', 'East–West'];
  const BR_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const BR_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const BR_STRAIN = ['clubs', 'diamonds', 'hearts', 'spades', 'no trumps'];
  const BR_SIGN = ['♣', '♦', '♥', '♠', 'NT'];
  const STRAIN_SUIT = [3, 2, 1, 0, -1], SUIT_STRAIN = [3, 2, 1, 0];
  const brSuit = c => (c / 13) | 0, brPow = c => (c % 13 + 12) % 13; // two 0 ... ace 12
  const brName = c => `${BR_RANK[c % 13]} of ${BR_SUIT[brSuit(c)]}`;
  const brCard = (su, pow) => su * 13 + (pow + 1) % 13;
  const brHcp = c => Math.max(0, brPow(c) - 8); // jack 1, queen 2, king 3, ace 4
  const bidName = b => `${((b / 5) | 0) + 1}${BR_SIGN[b % 5]}`;
  const bidWords = b => `${((b / 5) | 0) + 1} ${BR_STRAIN[b % 5]}`;
  const brShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const BRIDGE = {
    id: 'bridge', name: 'Contract Bridge', dice: false, cardName: brName, seats: 4, partnership: true,
    SEATS: BR_SEAT, SIDES: BR_SIDE, SUITS: BR_SUIT, STRAINS: BR_STRAIN, SIGN: BR_SIGN, bidName, suit: brSuit, pow: brPow,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: 'chicago', label: 'Four deals (Chicago)' }, { id: 'rubber', label: 'A rubber' }], variant: 'chicago', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'rubber' ? 'rubber' : 'chicago'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'You sit South, with North, played by the Scribe, as your partner, against West and East. Thirteen cards each.',
      'The auction goes round from the dealer. Each player passes, bids, doubles an opponent\'s bid or redoubles a double. A bid names a number of tricks over six (one to seven) and trumps: clubs, diamonds, hearts, spades or no trumps, in that order, and must outrank the last bid. To bid, choose the level, then the strain. Three passes after a bid end the auction; four passes at the start throw the deal in.',
      'The last bid is the contract. Of the side that won it, the player who first named its trumps is declarer. The player on declarer\'s left leads, then declarer\'s partner lays their hand face up as dummy, and declarer plays both hands. When your side wins the contract, you play both your hand and North\'s.',
      'Follow suit if you can; the highest trump wins the trick, or the highest card of the suit led. Aces are high.',
      'Only the tricks bid count towards game: 20 a trick in clubs and diamonds, 30 in hearts and spades, 40 for the first in no trumps and 30 after; doubled twice that, redoubled four times. A hundred of these makes a game. Extra tricks, slams (twelve or thirteen tricks bid and made) and honours score besides. A side that falls short pays for each trick it is down, more when vulnerable or doubled.',
      'Chicago (the default) plays four deals: the first with neither side vulnerable, the second and third with the dealer\'s side vulnerable, the fourth with both; a game made scores 300, or 500 vulnerable, and a part score 50. A rubber is the best of three games, with 700 or 500 for winning it. The higher total wins.'
    ],
    source: 'Contract bridge as Wikipedia gives its laws: the auction, the dummy, Vanderbilt\'s contract scoring with vulnerability, doubles, slams and honours, and the Chicago and rubber forms.',
    init() { this.total = [0, 0]; this.below = [0, 0]; this.games = [0, 0]; this.vulnerable = [false, false]; this.dealNo = 0; this.dealer = 3; this.over = null; this.decided = null; this.notes = []; this.history = []; this.deal(); },
    deal(again) {
      if (!again) { this.dealer = (this.dealer + 1) % 4; this.dealNo++; }
      this.deals = (this.deals || 0) + 1; // every deal, a deal thrown in too (online, each deal's card backs are drawn afresh)
      const d = brShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.hands = [0, 1, 2, 3].map(s => d.slice(s * 13, s * 13 + 13));
      this.dealt = this.hands.map(h => h.slice());
      this.sortAll();
      this.calls = []; this.last = null; this.doubled = 0; this.contract = null; this.declarer = -1; this.dummy = -1;
      this.trick = []; this.played = []; this.tricks = [0, 0]; this.nTricks = 0; this.lastTrick = null; this.dummyShown = false;
      this.void = [0, 1, 2, 3].map(() => [false, false, false, false]);
      if (this.variant === 'chicago') { const ds = this.dealer & 1, n = this.dealNo; this.vulnerable = n === 1 ? [false, false] : n === 4 ? [true, true] : [ds === 0, ds === 1]; }
      this.need = 'auction'; this.toMove = this.dealer; this.notes = [];
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), kept in number order as the server sends them.
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : [0, 1, 3, 2].indexOf(brSuit(a)) - [0, 1, 3, 2].indexOf(brSuit(b)) || brPow(b) - brPow(a)))); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : BR_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    // Online: the seat that plays a seat's cards. Declarer plays the dummy's; everyone else their own.
    controller(s) { return this.need === 'play' && s === this.dummy && this.declarer >= 0 ? this.declarer : s; },
    side: s => s & 1,
    trump() { return this.contract ? STRAIN_SUIT[this.contract.bid % 5] : -1; },
    // Who plays a seat's cards: you play your own, and North's too when your side has the contract.
    controls(s) { return s === 0 || (s === 2 && this.need === 'play' && this.declarer >= 0 && (this.declarer & 1) === 0); },
    legalCalls(s) {
      const out = [{ type: 'pass' }], lastSide = this.last ? this.last.seat & 1 : -1;
      if (this.last && lastSide !== (s & 1) && this.doubled === 0) out.push({ type: 'double' });
      if (this.last && lastSide === (s & 1) && this.doubled === 1) out.push({ type: 'redouble' });
      for (let b = this.last ? this.last.bid + 1 : 0; b < 35; b++) out.push({ type: 'bid', bid: b });
      return out;
    },
    legalCards(s) {
      const h = this.hands[s]; if (!this.trick.length) return h.slice();
      const led = brSuit(this.trick[0].card), f = h.filter(c => brSuit(c) === led);
      return f.length ? f : h.slice();
    },
    beats(a, b) { const T = this.trump(), sa = brSuit(a), sb = brSuit(b); return sa === sb ? brPow(a) > brPow(b) : sa === T; },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    auctionText() { return this.calls.map(c => `${isYou(this, c.seat) ? 'you' : this.who(c.seat)} ${c.type === 'bid' ? bidName(c.bid) : c.type}`).join(', '); },
    contractName() { if (!this.contract) return ''; return bidWords(this.contract.bid) + (this.doubled === 2 ? ', redoubled' : this.doubled === 1 ? ', doubled' : ''); },
    // What the player in seat "me" is told (online, each seat reads its own).
    prompt0(me = 0) {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      const my = me & 1, theirs = this.people ? BR_SIDE[1 - my] : 'East–West';
      const vul = `Vulnerable: ${this.vulnerable[0] && this.vulnerable[1] ? 'both sides' : this.vulnerable[my] ? 'your side' : this.vulnerable[1 - my] ? theirs : 'neither side'}.`;
      if (this.need === 'auction') return `${this.calls.length ? 'The auction: ' + this.auctionText() + '. ' : ''}${vul} Pass, or choose a level to bid.`;
      const d = this.declarer, mate = (me + 2) % 4;
      const c = `${d === me ? 'You are' : d === mate ? `${this.people ? COMPASS[mate] + ', your partner,' : 'North'} is` : this.who(d) + ' is'} declarer in ${this.contractName()}. `;
      const s = this.toMove, dummy = s !== me, dn = this.people ? COMPASS[s] : 'North', sideT = this.tricks[my];
      if (!this.trick.length) return c + `Your side has ${sideT} trick${sideT === 1 ? '' : 's'}. Lead ${dummy ? `from ${dn}'s hand, the dummy` : 'any card'}.`;
      const led = brSuit(this.trick[0].card), can = this.hands[s].some(x => brSuit(x) === led), north = dummy;
      return c + (north ? `From ${dn}'s hand: ` : '') + (can ? `${north ? 'f' : 'F'}ollow with a ${BR_SUIT[led].slice(0, -1)}.` : `${north ? 'n' : 'N'}o ${BR_SUIT[led]}, so play any card.`);
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove;
      if (this.people) { if (this.controller(s) !== pl) return []; } // online: each seat calls and plays for itself; declarer plays the dummy
      else { const mine = this.need === 'auction' ? s === 0 : this.controls(s); if (mine !== (pl === 0)) return []; }
      if (this.need === 'auction') {
        const calls = this.legalCalls(s), out = [];
        for (const c of calls) {
          if (c.type === 'pass') out.push({ pl, seat: s, kind: 'call', type: 'pass', label: 'Pass' });
          else if (c.type === 'double') out.push({ pl, seat: s, kind: 'call', type: 'double', label: 'Double' });
          else if (c.type === 'redouble') out.push({ pl, seat: s, kind: 'call', type: 'redouble', label: 'Redouble' });
          else out.push({ pl, seat: s, kind: 'call', type: 'bid', bid: c.bid }); // chosen through a level, below
        }
        if (pl === 0 || this.people) { const lo = this.last ? ((this.last.bid + 1) / 5 | 0) + 1 : 1; for (let n = lo; n <= 7; n++) if (n <= 7 && (n - 1) * 5 + 4 > (this.last ? this.last.bid : -1)) out.push({ pl, seat: s, kind: 'level', n, label: `Bid ${n}…` }); }
        return out;
      }
      return this.legalCards(s).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      const events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `Deal ${this.dealNo}. ${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'level') {
        const lo = this.last ? this.last.bid + 1 : 0, out = [];
        for (let st = 0; st < 5; st++) { const b = (m.n - 1) * 5 + st; if (b >= lo) out.push({ pl: m.pl, seat: m.seat, kind: 'call', type: 'bid', bid: b, label: bidName(b) }); }
        out.push({ pl: m.pl, seat: m.seat, kind: 'back', label: 'Back' });
        return { note: '', followUp: out, events };
      }
      if (m.kind === 'back') return { note: '', events }; // the hall offers the turn again
      const s = m.seat;
      if (m.kind === 'call') {
        this.calls.push({ seat: s, type: m.type, bid: m.bid });
        events.push({ type: 'call', seat: s });
        const Y = isYou(this, s);
        let note = `${this.who(s)} ${m.type === 'bid' ? (Y ? 'bid ' : 'bids ') + bidWords(m.bid) : m.type === 'pass' ? (Y ? 'pass' : 'passes') : (Y ? m.type : m.type + 's')}.`;
        if (m.type === 'bid') { this.last = { bid: m.bid, seat: s }; this.doubled = 0; }
        if (m.type === 'double') this.doubled = 1;
        if (m.type === 'redouble') this.doubled = 2;
        const n = this.calls.length, tail = this.calls.slice(-3);
        if (!this.last && n === 4) { // passed out
          this.notes = ['All four pass: the deal is thrown in, and dealt again.']; this.need = 'next'; this.toMove = 0; this.dealNo--; this.dealer = (this.dealer + 3) % 4;
          return { note: note + ' ' + this.notes[0], events };
        }
        if (this.last && n >= 4 && tail.length === 3 && tail.every(c => c.type === 'pass')) { note += ' ' + this.startPlay(events); return { note, events }; }
        this.toMove = (s + 1) % 4;
        return { note, events };
      }
      // A card.
      const h = this.hands[s]; h.splice(h.indexOf(m.card), 1);
      if (this.trick.length && brSuit(m.card) !== brSuit(this.trick[0].card)) this.void[s][brSuit(this.trick[0].card)] = true;
      this.trick.push({ seat: s, card: m.card }); this.played.push(m.card);
      events.push({ type: 'play', seat: s, card: m.card });
      if (!this.dummyShown) { this.dummyShown = true; events.push({ type: 'dummy', seat: this.dummy }); }
      if (this.trick.length < 4) { this.toMove = (s + 1) % 4; return { note: '', events }; }
      const w = this.best().seat;
      this.tricks[w & 1]++; this.nTricks++; this.lastTrick = { cards: this.trick.map(t => t.card), winner: w }; this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      let note = `${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`;
      if (this.nTricks === 13) note += ' ' + this.endDeal();
      return { note, events };
    },
    startPlay(events) {
      const b = this.last.bid, side = this.last.seat & 1, st = b % 5;
      this.contract = { bid: b, side };
      this.declarer = this.calls.find(c => c.type === 'bid' && (c.seat & 1) === side && c.bid % 5 === st).seat;
      this.dummy = (this.declarer + 2) % 4; this.need = 'play'; this.toMove = (this.declarer + 1) % 4;
      events.push({ type: 'contract' });
      if (this.people) return `The contract is ${this.contractName()}; ${this.who(this.declarer)} is declarer, and plays ${this.who(this.dummy)}'s hand too. ${this.who(this.toMove)} leads.`;
      const dec = this.declarer === 0 ? 'you are' : (this.declarer === 2 ? 'North is' : BR_SEAT[this.declarer] + ' is');
      return `The contract is ${this.contractName()}; ${dec} declarer${side === 0 ? ', and you play both hands' : ''}. ${this.who(this.toMove)} ${this.v(this.toMove, 'lead', 'leads')}.`;
    },
    // The score for a contract: points below the line (towards game) and above it, for the declaring side
    // when made, for the defenders when not.
    scoreDeal(bid, doubled, vul, tricks) {
      const level = ((bid / 5) | 0) + 1, st = bid % 5, need = level + 6, mult = doubled === 2 ? 4 : doubled === 1 ? 2 : 1;
      const per = st < 2 ? 20 : 30, first = st === 4 ? 40 : per;
      if (tricks >= need) {
        const below = (first + (level - 1) * per) * mult, over = tricks - need;
        let above = over * (doubled ? (vul ? 200 : 100) * (doubled === 2 ? 2 : 1) : per);
        if (doubled) above += doubled === 2 ? 100 : 50;
        if (level === 6) above += vul ? 750 : 500;
        if (level === 7) above += vul ? 1500 : 1000;
        return { made: true, below, above, over };
      }
      const down = need - tricks; let pen = 0;
      for (let k = 1; k <= down; k++) {
        if (!doubled) pen += vul ? 100 : 50;
        else { const d = vul ? (k === 1 ? 200 : 300) : (k === 1 ? 100 : k <= 3 ? 200 : 300); pen += d * (doubled === 2 ? 2 : 1); }
      }
      return { made: false, below: 0, above: pen, down };
    },
    honours() { // for the side holding them: four or five trump honours in one hand, or all four aces at no trumps
      const T = this.trump(), out = [0, 0];
      for (let s = 0; s < 4; s++) {
        const h = this.dealt[s];
        if (T < 0) { if (h.filter(c => c % 13 === 0).length === 4) out[s & 1] += 150; }
        else { const n = h.filter(c => brSuit(c) === T && brPow(c) >= 8).length; if (n === 5) out[s & 1] += 150; else if (n === 4) out[s & 1] += 100; }
      }
      return out;
    },
    endDeal() {
      const side = this.contract.side, r = this.scoreDeal(this.contract.bid, this.doubled, this.vulnerable[side], this.tricks[side]);
      const notes = [], fmt = n => n.toLocaleString('en-GB');
      const hon = this.honours();
      if (r.made) notes.push(`${BR_SIDE[side]} ${side ? 'make' : 'make'} ${this.contractName()}${r.over ? ` with ${r.over} over` : ''}.`);
      else notes.push(`${BR_SIDE[side]} ${r.down === 1 ? 'go one down' : `go ${r.down} down`} in ${this.contractName()}.`);
      let gain = [0, 0];
      if (this.variant === 'chicago') {
        if (r.made) { gain[side] += r.below + r.above + (r.below >= 100 ? (this.vulnerable[side] ? 500 : 300) : 50); }
        else gain[1 - side] += r.above;
        gain = gain.map((g, t) => g + hon[t]);
        this.total[0] += gain[0]; this.total[1] += gain[1];
        notes.push(`${BR_SIDE[0]} ${fmt(gain[0])}, ${BR_SIDE[1]} ${fmt(gain[1])}${hon[0] || hon[1] ? ' (with honours)' : ''}. Totals: ${fmt(this.total[0])} to ${fmt(this.total[1])}.`);
        if (this.dealNo >= 4) this.finish(notes);
      } else {
        if (r.made) { this.below[side] += r.below; this.total[side] += r.below + r.above; } else this.total[1 - side] += r.above;
        this.total[0] += hon[0]; this.total[1] += hon[1];
        if (r.made && this.below[side] >= 100) {
          this.games[side]++; this.below = [0, 0]; this.vulnerable[side] = true;
          notes.push(`A game to ${BR_SIDE[side]}.`);
          if (this.games[side] === 2) { const bonus = this.games[1 - side] ? 500 : 700; this.total[side] += bonus; notes.push(`The rubber, and ${bonus}.`); this.finish(notes); }
        }
        if (!this.decided) notes.push(`Totals: ${fmt(this.total[0])} to ${fmt(this.total[1])}; games ${this.games[0]}–${this.games[1]}.`);
      }
      this.history.push({ contract: this.contract, doubled: this.doubled, declarer: this.declarer, tricks: this.tricks.slice() });
      this.notes = notes; this.need = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    finish(notes) {
      const [a, b] = this.total, w = a === b ? 2 : a > b ? 0 : 1, f = n => n.toLocaleString('en-GB');
      this.decided = { winner: w, seats: w === 2 ? [] : w ? [1, 3] : [0, 2], title: w === 2 ? 'Level' : w ? 'East and West win' : this.people ? 'North and South win' : 'You and North win', text: `Final totals: ${f(a)} to ${f(b)}, after ${this.dealNo} deals.` };
      notes.push(`Final totals: ${f(a)} to ${f(b)}.`);
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; if (this.people) return this.need === 'next' ? 0 : this.controller(this.toMove); return this.need === 'next' ? 0 : (this.need === 'auction' ? this.toMove === 0 : this.controls(this.toMove)) ? 0 : 1; },
    get scribeName() { return this.seat === 2 ? 'North, your partner' : BR_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* Bidding: each Scribe counts its high-card points (ace 4, king 3, queen 2, jack 1) and a point for each card
     * over four in a suit, and reads its partner's calls for the least they promise. It opens with 12 or more
     * (1NT with 15-17 and an even hand, a five-card major first), overcalls a good five-card suit, and from there
     * aims at the contract the two hands together should make: a part score below 23 points, an invitation to 25,
     * game at 26 (3NT, four of a major, five of a minor at 29), a small slam at 33 and a grand at 37, in the suit
     * where the partnership has eight cards, or no trumps without one. It bids towards that contract one step at
     * a time and stops when the next bid would go past it; it doubles opponents who have bid well beyond what the
     * points left for them suggest. In play it follows Whist's book; Sharp, as declarer or defender, deals the
     * hidden hands many times and plays each deal out. */
    eval(s) {
      const h = this.hands[s].length === 13 ? this.hands[s] : this.dealt[s], len = [0, 0, 0, 0];
      let hcp = 0; for (const c of h) { hcp += brHcp(c); len[brSuit(c)]++; }
      const dist = len.reduce((t, n) => t + Math.max(0, n - 4), 0), balanced = len.every(n => n >= 2) && len.filter(n => n === 2).length <= 1;
      return { hcp, pts: hcp + dist, len, balanced };
    },
    // What a seat's calls promise: the least points and the length shown in each suit.
    shown(s) {
      const out = { min: 0, len: [0, 0, 0, 0], nt: false };
      this.calls.forEach((c, i) => {
        if (c.seat !== s || c.type !== 'bid') return;
        const before = this.calls.slice(0, i), opened = before.some(x => x.type === 'bid'), partnerBid = before.some(x => x.type === 'bid' && x.seat === (s + 2) % 4);
        const st = c.bid % 5, level = ((c.bid / 5) | 0) + 1;
        if (st === 4) { out.nt = true; out.min = Math.max(out.min, !opened ? (level === 1 ? 15 : 20) : partnerBid ? (level === 1 ? 6 : level === 2 ? 11 : 13) : 15); }
        else {
          const su = STRAIN_SUIT[st];
          out.len[su] = Math.max(out.len[su] + (out.len[su] ? 1 : 0), !opened ? (st >= 2 ? 5 : 3) : partnerBid ? 4 : 5);
          out.min = Math.max(out.min, !opened ? 12 : partnerBid ? (level === 1 ? 6 : level === 2 ? 10 : 13) : (level === 1 ? 8 : 11));
          if (partnerBid && this.calls.slice(0, i).some(x => x.type === 'bid' && x.seat === (s + 2) % 4 && x.bid % 5 === st)) out.len[su] = Math.max(out.len[su], 3); // a raise
        }
      });
      return out;
    },
    target(s) { // the contract this seat believes its side should play: { strain, level }
      const me = this.eval(s), p = this.shown((s + 2) % 4), pts = me.pts + p.min;
      let strain = -1, fit = 0;
      for (const su of [0, 1, 2, 3]) { const f = me.len[su] + p.len[su]; const st = SUIT_STRAIN[su]; if (f >= 8 && (f > fit || (f === fit && st > strain))) { fit = f; strain = st; } }
      if (strain < 0) {
        // No fit known: no trumps if even enough, else our longest suit.
        if (me.balanced || p.nt || pts >= 25) strain = 4;
        else { let su = 0; for (let k = 1; k < 4; k++) if (me.len[k] > me.len[su] || (me.len[k] === me.len[su] && SUIT_STRAIN[k] > SUIT_STRAIN[su])) su = k; strain = SUIT_STRAIN[su]; }
      }
      if (strain === 4) { const hc = me.hcp + p.min; const lv = hc >= 37 ? 7 : hc >= 33 ? 6 : hc >= 25 ? 3 : hc >= 23 ? 2 : hc >= 19 ? 1 : 0; return { strain, level: lv, pts: hc }; } // no trumps: high cards only
      const game = strain >= 2 ? 4 : 5, gameAt = strain <= 1 ? 29 : 26;
      const level = pts >= 37 ? 7 : pts >= 33 ? 6 : pts >= gameAt ? game : pts >= 23 ? Math.max(1, game - 1) : pts >= 20 ? (strain === 4 ? 1 : 2) : pts >= 17 ? 1 : 0;
      return { strain, level, pts };
    },
    callFor(s) {
      const me = this.eval(s), legal = this.legalCalls(s), pass = { type: 'pass' };
      const canBid = b => legal.some(c => c.type === 'bid' && c.bid === b);
      const bids = this.calls.filter(c => c.type === 'bid'), partner = (s + 2) % 4;
      const ourBids = bids.filter(c => (c.seat & 1) === (s & 1)), theirBids = bids.filter(c => (c.seat & 1) !== (s & 1));
      const gentle = LEVEL.name === 'gentle' && !this.rollout;
      // Opening.
      if (!bids.length) {
        if (me.balanced && me.hcp >= 15 && me.hcp <= 17) return { type: 'bid', bid: 4 };
        if (me.balanced && me.hcp >= 20 && me.hcp <= 21) return { type: 'bid', bid: 9 };
        if (me.hcp >= 12 || (me.pts >= 13 && me.hcp >= 10)) {
          let su = me.len[0] >= 5 && me.len[0] >= me.len[1] ? 0 : me.len[1] >= 5 ? 1 : me.len[2] > me.len[3] || (me.len[2] === me.len[3] && me.len[2] >= 4) ? 2 : 3;
          return { type: 'bid', bid: SUIT_STRAIN[su] };
        }
        const long = me.len.findIndex(n => n >= 7);
        if (long >= 0 && me.hcp >= 5 && me.hcp <= 10 && !gentle) { const b = 10 + SUIT_STRAIN[long]; if (canBid(b)) return { type: 'bid', bid: b }; } // a pre-empt at three
        return pass;
      }
      // Opponents opened and our side has not bid: overcall a good suit, or 1NT with a strong even hand.
      if (!ourBids.length) {
        const top = theirBids[theirBids.length - 1];
        if (me.balanced && me.hcp >= 15 && me.hcp <= 18 && canBid(4)) return { type: 'bid', bid: 4 };
        if (me.hcp >= 8 && me.hcp <= 17) {
          for (const su of [0, 1, 2, 3].sort((a, b) => me.len[b] - me.len[a])) {
            if (me.len[su] < 5) break;
            const quality = this.hands[s].filter(c => brSuit(c) === su && brPow(c) >= 9).length;
            if (quality < 2 && me.hcp < 11) continue;
            let b = SUIT_STRAIN[su]; while (!canBid(b) && b < 35) b += 5;
            if (b < 35 && ((b / 5) | 0) + 1 <= (me.hcp >= 12 ? 2 : 1 + (me.len[su] >= 6 ? 1 : 0))) return { type: 'bid', bid: b };
          }
        }
        if (top && this.doubled === 0 && ((top.bid / 5) | 0) + 1 >= 3 && me.hcp >= 15 && legal.some(c => c.type === 'double') && !gentle) return { type: 'double' };
        return pass;
      }
      // Our side is in the auction: bid towards our target.
      const t = this.target(s);
      if (gentle) t.level = Math.max(0, t.level - (Math.random() < 0.5 ? 1 : 0));
      const lastOurs = ourBids[ourBids.length - 1], lastBid = this.last;
      // Penalty double: they have outbid what the points let them make.
      if (lastBid && (lastBid.seat & 1) !== (s & 1) && this.doubled === 0 && !gentle) {
        const theirLevel = ((lastBid.bid / 5) | 0) + 1, ourPts = t.pts, T = STRAIN_SUIT[lastBid.bid % 5];
        const trumpsHeld = T >= 0 ? this.hands[s].filter(c => brSuit(c) === T).length : 0;
        if (theirLevel >= 3 && ourPts >= 20 + (theirLevel - 3) * 3 && (T < 0 || trumpsHeld >= 3) && theirLevel + 6 > 13 - Math.floor((ourPts - 4) / 3)) return { type: 'double' };
      }
      if (t.level < 1) return pass;
      // Stay in partner's strain unless ours is clearly better.
      let strain = t.strain;
      if (lastOurs && lastOurs.seat === partner && lastOurs.bid % 5 !== strain) {
        const ps = lastOurs.bid % 5, su = STRAIN_SUIT[ps], pShown = this.shown(partner).len[su] || 0;
        if (ps === 4 || (su >= 0 && me.len[su] + pShown >= 7)) strain = ps;
      }
      let b = (t.level - 1) * 5 + strain;
      if (canBid(b)) {
        // Bid one step at a time below game; jump straight to game or slam when we know enough.
        const cheapest = (() => { let x = strain; while (!canBid(x) && x < 35) x += 5; return x; })();
        const gameLevel = strain === 4 ? 3 : strain >= 2 ? 4 : 5;
        if (t.level >= gameLevel || !lastOurs) return { type: 'bid', bid: t.level >= gameLevel ? b : cheapest };
        return { type: 'bid', bid: cheapest <= b ? cheapest : b };
      }
      return pass;
    },
    // Card play: Whist's book, with no trumps when the contract has none, and the dummy's cards in view.
    heuristic(s) {
      const hand = this.hands[s], ms = this.legalCards(s), T = this.trump(), partner = (s + 2) % 4;
      if (ms.length === 1) return ms[0];
      const gone = new Set(this.played.concat(hand, this.dummyShown && this.dummy !== s ? this.hands[this.dummy] : []));
      const master = c => { for (let p = brPow(c) + 1; p < 13; p++) if (!gone.has(brCard(brSuit(c), p))) return false; return true; };
      const low = a => a.reduce((x, y) => (brPow(y) < brPow(x) ? y : x)), high = a => a.reduce((x, y) => (brPow(y) > brPow(x) ? y : x));
      const of = k => hand.filter(c => brSuit(c) === k);
      let trumpsAbroad = 0; if (T >= 0) for (let p = 0; p < 13; p++) if (!gone.has(brCard(T, p))) trumpsAbroad++;
      const oppVoid = k => this.void[(s + 1) % 4][k] || this.void[(s + 3) % 4][k];
      const declaring = (s & 1) === (this.declarer & 1);
      if (!this.trick.length) {
        if (this.nTricks === 0 && !this.played.length && !declaring) { // the opening lead: partner's suit, else the fourth best of the longest
          const pBid = this.calls.filter(c => c.seat === partner && c.type === 'bid' && c.bid % 5 < 4).map(c => STRAIN_SUIT[c.bid % 5]).pop();
          if (pBid !== undefined && of(pBid).length) return high(of(pBid));
          let best = -1; for (let k = 0; k < 4; k++) if (k !== T && of(k).length && (best < 0 || of(k).length > of(best).length)) best = k;
          if (best < 0) return low(ms);
          const cs = of(best).sort((a, b) => brPow(b) - brPow(a));
          return cs.length >= 4 ? cs[3] : cs[0];
        }
        const cash = ms.filter(c => brSuit(c) !== T && master(c) && !(T >= 0 && oppVoid(brSuit(c)) && trumpsAbroad));
        if (cash.length) return cash[0];
        if (declaring && T >= 0 && trumpsAbroad && of(T).length) return master(high(of(T))) ? high(of(T)) : low(of(T)); // draw trumps
        let best = -1; for (let k = 0; k < 4; k++) if (k !== T && of(k).length && (best < 0 || of(k).length > of(best).length)) best = k;
        if (best < 0) return low(ms);
        return low(of(best));
      }
      const led = brSuit(this.trick[0].card), win = this.best(), following = brSuit(ms[0]) === led && hand.some(c => brSuit(c) === led);
      const winners = ms.filter(c => this.beats(c, win.card)), pos = this.trick.length;
      const discard = () => { const plain = ms.filter(c => brSuit(c) !== T), pool = plain.length ? plain : ms, spare = pool.filter(c => !master(c)); return low(spare.length ? spare : pool); };
      const duck = () => (following ? low(ms) : discard());
      if (win.seat === partner) { if (pos === 3 || master(win.card) || brSuit(win.card) === T) return duck(); const top = winners.filter(master); return following && top.length ? low(top) : duck(); }
      if (!winners.length) return duck();
      if (pos === 1) { if (!following) return low(winners); const top = winners.filter(master); return top.length ? low(top) : duck(); }
      if (pos === 2 && following) { const top = winners.filter(master); return top.length ? low(top) : high(winners); }
      return low(winners);
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove;
      if (this.need === 'auction') { const c = this.callFor(s); return [Object.assign({ pl: 1, seat: s, kind: 'call' }, c)]; }
      const ms = this.legalCards(s), mv = card => [{ pl: 1, seat: s, kind: 'play', card }];
      if (ms.length === 1) return mv(ms[0]);
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.3) return mv(ms[(Math.random() * ms.length) | 0]);
      if (LEVEL.name === 'sharp' && !this.rollout) return mv(this.sample(s, ms));
      return mv(this.heuristic(s));
    },
    sample(s, ms) {
      // Seen: one's own hand, the dummy once shown, and declarer sees both of its side's hands.
      const team = s & 1, visible = new Set([s]); if (this.dummyShown) visible.add(this.dummy); if (s === this.dummy || s === this.declarer) { visible.add(this.declarer); visible.add(this.dummy); }
      const known = new Set(this.played); visible.forEach(v => this.hands[v].forEach(c => known.add(c)));
      const pool = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
      const tally = new Map(ms.map(c => [c, 0])), N = 20, need = this.contract.side === team ? ((this.contract.bid / 5) | 0) + 7 : 14 - (((this.contract.bid / 5) | 0) + 7);
      for (let k = 0; k < N; k++) {
        let d = brShuffle(pool.slice()); const hands = this.hands.map((h, o) => (visible.has(o) ? h.slice() : []));
        for (let o = 0; o < 4; o++) if (!visible.has(o)) { const n = this.hands[o].length, fits = d.filter(c => !this.void[o][brSuit(c)]), take = (fits.length >= n ? fits : d).slice(0, n); hands[o] = take; d = d.filter(c => !take.includes(c)); }
        for (const c of ms) {
          const w = Object.create(BRIDGE);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), dealt: this.dealt, trick: this.trick.map(t => ({ ...t })), played: this.played.slice(), tricks: this.tricks.slice(), nTricks: this.nTricks, toMove: s, need: 'play', contract: this.contract, declarer: this.declarer, dummy: this.dummy, dummyShown: true, doubled: this.doubled, calls: this.calls, void: this.void.map(v => v.slice()), notes: [], total: [0, 0], below: [0, 0], games: [0, 0], vulnerable: this.vulnerable.slice(), dealNo: 1, variant: 'chicago', history: [] });
          w.apply({ pl: 1, seat: s, kind: 'play', card: c });
          let guard = 0; while (w.nTricks < 13 && guard++ < 60) w.apply(w.aiPlan()[0]);
          const got = w.tricks[team];
          tally.set(c, tally.get(c) + got + (got >= need ? 4 : 0));
        }
      }
      return ms.reduce((a, b) => (tally.get(b) > tally.get(a) ? b : a));
    },
  };

  /* ---------------------------------------------------------- Rithmomachia
   * An 8 x 16 board: square i = r * 8 + c, with row 0 the visitor's back row.
   * A piece is { pl, shape, v }: shape 'c' round, 't' triangle, 's' square, 'p' pyramid.
   * The opening array is Boissière's (1556), as set out by Richards and Joyner. */
  const RM_STEP = { c: [1], t: [2], s: [3], p: [1, 2, 3] };
  const RM_WIN = 5;
  const RM_HOME = [ // [row, col, shape, value] for the Evens; the Odds' rows are listed from their own back row
    [0, 0, 's', 289], [0, 1, 's', 169], [0, 6, 's', 81], [0, 7, 's', 25],
    [1, 0, 's', 153], [1, 1, 'p', 91], [1, 2, 't', 49], [1, 3, 't', 42], [1, 4, 't', 20], [1, 5, 't', 25], [1, 6, 's', 45], [1, 7, 's', 15],
    [2, 0, 't', 81], [2, 1, 't', 72], [2, 2, 'c', 64], [2, 3, 'c', 36], [2, 4, 'c', 16], [2, 5, 'c', 4], [2, 6, 't', 6], [2, 7, 't', 9],
    [3, 2, 'c', 8], [3, 3, 'c', 6], [3, 4, 'c', 4], [3, 5, 'c', 2]
  ];
  const RM_ODDS = [
    [15, 0, 's', 361], [15, 1, 's', 225], [15, 6, 's', 121], [15, 7, 's', 49],
    [14, 0, 'p', 190], [14, 1, 's', 120], [14, 2, 't', 64], [14, 3, 't', 56], [14, 4, 't', 30], [14, 5, 't', 36], [14, 6, 's', 66], [14, 7, 's', 28],
    [13, 0, 't', 100], [13, 1, 't', 90], [13, 2, 'c', 81], [13, 3, 'c', 49], [13, 4, 'c', 25], [13, 5, 'c', 9], [13, 6, 't', 12], [13, 7, 't', 16],
    [12, 2, 'c', 9], [12, 3, 'c', 7], [12, 4, 'c', 5], [12, 5, 'c', 3]
  ];
  const RM_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const RM_SHAPE = { c: 'round', t: 'triangle', s: 'square', p: 'pyramid' };
  const RITHMO = {
    id: 'rithmo', name: 'Rithmomachia', dice: false, first: 0, WIN: RM_WIN, SHAPE: RM_SHAPE,
    rules: [
      'This is a modern reconstruction: the medieval rules were never fixed. You play the Evens, the white pieces, and move first. Every piece carries a number.',
      'Pieces move straight along a row or a column, never diagonally and never over another piece. Rounds move exactly one square, triangles exactly two and squares exactly three. The pyramid may move one, two or three.',
      'Meeting: move onto an enemy piece of exactly your piece\'s value to take it.',
      'After your move, any enemy piece caught in these ways is taken as well. Assault: one of your pieces, times the number of empty squares between it and the enemy along a row or column, makes the enemy\'s value. Ambuscade: two of your pieces on either side of it, in a row or column, add up to its value. Siege: your pieces or the board\'s edge close it in on all four sides.',
      `The pyramid counts as one piece of its full value: 91 for the Evens, 190 for the Odds. Take the Scribe\'s pyramid, or any ${RM_WIN} of its pieces, to win: victory by bodies, de corpore. A side with no move loses, and after 150 moves each, whoever has taken more wins.`
    ],
    source: 'A modern reconstruction. The array and the moves follow Claude de Boissière\'s book of 1556, as set out by J. F. C. Richards and Jeff Joyner; the four captures are the classic meeting, assault, ambuscade and siege. Pyramids are taken only whole.',
    init() {
      const b = Array(128).fill(null);
      for (const [r, c, shape, v] of RM_HOME) b[r * 8 + c] = { pl: 0, shape, v };
      for (const [r, c, shape, v] of RM_ODDS) b[r * 8 + c] = { pl: 1, shape, v };
      this.b = b; this.taken = [0, 0]; this.ply = 0; this.over = null;
    },
    on: (r, c) => r >= 0 && r < 16 && c >= 0 && c < 8,
    count(pl) { let n = 0; for (const p of this.b) if (p && p.pl === pl) n++; return n; },
    hasPyramid(pl) { return this.b.some(p => p && p.pl === pl && p.shape === 'p'); },
    legal(pl) {
      if (this.over) return [];
      const b = this.b, out = [];
      for (let i = 0; i < 128; i++) {
        const p = b[i]; if (!p || p.pl !== pl) continue;
        const r = i >> 3, c = i & 7;
        for (const [dr, dc] of RM_DIRS) {
          for (let d = 1; d <= 3; d++) {
            const rr = r + dr * d, cc = c + dc * d; if (!this.on(rr, cc)) break;
            const j = rr * 8 + cc, q = b[j];
            if (RM_STEP[p.shape].includes(d)) {
              if (!q) out.push({ pl, from: i, to: j });
              else if (q.pl !== pl && q.v === p.v) out.push({ pl, from: i, to: j, meet: true });
            }
            if (q) break; // nothing leaps
          }
        }
      }
      return out;
    },
    // Enemy pieces that pl now catches by assault, ambuscade or siege.
    caught(pl) {
      const b = this.b, out = [];
      for (let i = 0; i < 128; i++) {
        const e = b[i]; if (!e || e.pl === pl) continue;
        const r = i >> 3, c = i & 7, nb = [];
        let hit = false, closed = true;
        for (const [dr, dc] of RM_DIRS) {
          let k = 0, rr = r + dr, cc = c + dc;
          const first = this.on(rr, cc) ? b[rr * 8 + cc] : undefined;
          nb.push(first);
          if (first === undefined) continue; // the edge closes this side
          if (!first || first.pl !== pl) closed = false;
          while (this.on(rr, cc) && !b[rr * 8 + cc]) { k++; rr += dr; cc += dc; }
          if (k && this.on(rr, cc)) { const q = b[rr * 8 + cc]; if (q.pl === pl && q.v * k === e.v) hit = 'assault'; }
        }
        if (!hit) for (const [a, z] of [[0, 1], [2, 3]]) { const x = nb[a], y = nb[z]; if (x && y && x.pl === pl && y.pl === pl && x.v + y.v === e.v) hit = 'ambuscade'; }
        if (!hit && closed) hit = 'siege';
        if (hit) out.push([i, hit]);
      }
      return out;
    },
    apply(m) {
      const b = this.b, p = b[m.from], notes = [], caps = [];
      const name = (q, mine) => `${mine ? 'your' : 'the Scribe\'s'} ${q.shape === 'p' ? 'pyramid' : RM_SHAPE[q.shape] + ' ' + q.v}`;
      if (m.meet) { const q = b[m.to]; caps.push(m.to); this.taken[m.pl]++; notes.push(`${m.pl ? 'The Scribe meets and takes' : 'You meet and take'} ${name(q, m.pl === 1)}.`); if (q.shape === 'p') this.pyr = true; }
      b[m.to] = p; b[m.from] = null; this.ply++;
      const lost = [];
      for (const [i, how] of this.caught(m.pl)) { lost.push(name(b[i], m.pl === 1) + ` (${how})`); if (b[i].shape === 'p') this.pyr = true; b[i] = null; caps.push(i); this.taken[m.pl]++; }
      if (lost.length) notes.push(`${m.pl ? 'The Scribe takes' : 'You take'} ${lost.join(', ')}.`);
      const you = m.pl === 0;
      if (this.pyr) { this.pyr = false; this.over = { winner: m.pl, text: you ? 'You have taken the Scribe\'s pyramid.' : 'The Scribe has taken your pyramid.' }; }
      else if (this.taken[m.pl] >= RM_WIN) this.over = { winner: m.pl, text: you ? `You have taken ${RM_WIN} of the Scribe's pieces: victory by bodies, de corpore.` : `The Scribe has taken ${RM_WIN} of your pieces.` };
      return { note: notes.join(' '), caps };
    },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move left, and lose.' : 'The Scribe has no move left.' };
      if (this.ply >= 300) {
        const [a, z] = this.taken;
        return { winner: a > z ? 0 : z > a ? 1 : -1, text: `A hundred and fifty moves each, and the more pieces taken wins. You took ${a}, the Scribe ${z}.` };
      }
      return null;
    },
    snapshot() { return [this.b.slice(), this.taken.slice(), this.ply, this.over]; },
    restore(s) { this.b = s[0].slice(); this.taken = s[1].slice(); this.ply = s[2]; this.over = s[3]; this.pyr = false; },
    turns(pl) { // meetings first, then moves forward
      const fwd = m => (pl === 0 ? 1 : -1) * ((m.to >> 3) - (m.from >> 3));
      return this.legal(pl).sort((a, b) => (b.meet ? 10 : 0) + fwd(b) - (a.meet ? 10 : 0) - fwd(a)).map(m => [m]);
    },
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : -1000 - depth;
      return null;
    },
    evaluate(pl) {
      let s = (this.taken[pl] - this.taken[1 - pl]) * 3;
      for (let i = 0; i < 128; i++) { // a little credit for coming forward into contact
        const p = this.b[i]; if (!p || p.shape === 'p') continue;
        const adv = p.pl === 0 ? (i >> 3) : 15 - (i >> 3);
        s += (p.pl === pl ? 1 : -1) * Math.min(adv, 8) * 0.12;
      }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 3); },
  };

  /* ---------------------------------------------------------------- Jungle
   * Dou shou qi on a 7 x 9 board. Square i = r * 7 + c, with row 0 the visitor's
   * home row. A piece is pl * 10 + rank (1 rat ... 8 elephant). The rivers fill
   * rows 3-5 of columns 1-2 and 4-5; each den sits mid-row with three traps. */
  const JU_NAME = ['', 'rat', 'cat', 'dog', 'wolf', 'leopard', 'tiger', 'lion', 'elephant'];
  const JU_VAL = [0, 4.5, 2, 3, 4, 5, 8, 9, 10];
  const JU_DEN = [3, 59];
  const JU_TRAP = (() => { const t = Array(63).fill(-1); for (const i of [2, 4, 10]) t[i] = 0; for (const i of [58, 60, 52]) t[i] = 1; return t; })();
  const JU_WATER = (() => { const w = Array(63).fill(false); for (let r = 3; r <= 5; r++) for (const c of [1, 2, 4, 5]) w[r * 7 + c] = true; return w; })();
  const JU_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const JUNGLE = {
    id: 'jungle', name: 'Jungle', dice: false, first: 0,
    NAME: JU_NAME, DEN: JU_DEN, TRAP: JU_TRAP, WATER: JU_WATER,
    rules: [
      'You play blue and move first. Each side has eight animals, strongest first: elephant, lion, tiger, leopard, wolf, dog, cat and rat.',
      'An animal moves one square forward, back or sideways, and takes an enemy of the same rank or lower by moving onto it. The one exception runs both ways: the rat can take the elephant, and the elephant cannot take the rat.',
      'Only the rat may swim. A rat in a river can be taken only by the other rat, also in the water, and a rat cannot take anything as it enters or leaves the water.',
      'The lion and the tiger leap straight across a river, along a row or a column, and may take what they land on. A rat in the water on the way blocks the leap.',
      'Three traps guard each den. An animal standing in its enemy\'s trap loses all its rank, and any enemy animal may take it.',
      'Walk any animal into the Scribe\'s den, or take all its animals, to win. You may never enter your own den. A position repeated three times, a side left with no move, or 50 moves each without a capture, is a draw.'
    ],
    source: 'Dou shou qi as played in China today. Some sets let only the lion leap sideways across the rivers; here the tiger may too.',
    init() {
      const b = Array(63).fill(0);
      const home = [[0, 0, 6], [0, 6, 7], [1, 1, 2], [1, 5, 3], [2, 0, 8], [2, 2, 4], [2, 4, 5], [2, 6, 1]]; // [row, col, rank], blue's side
      for (const [r, c, k] of home) { b[r * 7 + c] = k; b[(8 - r) * 7 + (6 - c)] = 10 + k; } // red is the same, turned half round
      this.b = b; this.ply = 0; this.quiet = 0; this.over = null;
      this.seen = new Map(); this.trail = [];
      this.mark(0);
    },
    owner: v => (v > 10 ? 1 : 0),
    rank: v => v % 10,
    key(pl) { return this.b.join('') + pl; },
    mark(pl) { const k = this.key(pl); this.seen.set(k, (this.seen.get(k) || 0) + 1); this.trail.push(k); },
    takes(pl, from, to) { // may the piece on from take what stands on to?
      const a = this.rank(this.b[from]), t = this.rank(this.b[to]);
      if (JU_WATER[from] !== JU_WATER[to]) return false; // no capture while entering or leaving the water
      if (a === 1 && t === 8) return true;
      if (JU_TRAP[to] === pl) return true; // an animal in its enemy's trap has no rank
      if (a === 8 && t === 1) return false;
      return a >= t;
    },
    targets(i) {
      const b = this.b, v = b[i], pl = this.owner(v), k = this.rank(v), r = (i / 7) | 0, c = i % 7, out = [];
      for (const [dr, dc] of JU_DIRS) {
        let rr = r + dr, cc = c + dc;
        if (rr < 0 || rr > 8 || cc < 0 || cc > 6) continue;
        let j = rr * 7 + cc, leap = false;
        if (j === JU_DEN[pl]) continue;
        if (JU_WATER[j] && k !== 1) {
          if (k !== 6 && k !== 7) continue;
          let blocked = false;
          while (JU_WATER[j]) { if (b[j]) blocked = true; rr += dr; cc += dc; j = rr * 7 + cc; }
          if (blocked) continue;
          leap = true;
        }
        const w = b[j];
        if (w && this.owner(w) === pl) continue;
        if (w && !this.takes(pl, i, j)) continue;
        out.push({ pl, from: i, to: j, cap: !!w, leap });
      }
      return out;
    },
    legal(pl) {
      if (this.over) return [];
      const out = [];
      for (let i = 0; i < 63; i++) { const v = this.b[i]; if (v && this.owner(v) === pl) out.push(...this.targets(i)); }
      return out;
    },
    count(pl) { let n = 0; for (const v of this.b) if (v && this.owner(v) === pl) n++; return n; },
    apply(m) {
      const b = this.b, v = b[m.from], victim = b[m.to];
      b[m.from] = 0; b[m.to] = v; this.ply++;
      this.quiet = victim ? 0 : this.quiet + 1;
      const you = m.pl === 0, who = you ? 'Your' : 'The Scribe\'s';
      let note = '';
      if (victim) note = you ? `Your ${JU_NAME[this.rank(v)]} takes the Scribe's ${JU_NAME[this.rank(victim)]}.` : `The Scribe's ${JU_NAME[this.rank(v)]} takes your ${JU_NAME[this.rank(victim)]}.`;
      else if (m.leap) note = `${who} ${JU_NAME[this.rank(v)]} leaps the river.`;
      if (m.to === JU_DEN[1 - m.pl]) this.over = { winner: m.pl, text: you ? `Your ${JU_NAME[this.rank(v)]} walks into the Scribe's den. You win.` : `The Scribe's ${JU_NAME[this.rank(v)]} walks into your den. The Scribe wins.` };
      else if (victim && !this.count(1 - m.pl)) this.over = { winner: m.pl, text: you ? 'You have taken every one of the Scribe\'s animals. You win.' : 'The Scribe has taken all your animals.' };
      this.mark(1 - m.pl);
      return { note, caps: victim ? [m.to] : [] };
    },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) return { winner: -1, text: pl === 0 ? 'You have no move left: a draw.' : 'The Scribe has no move left: a draw.' };
      if ((this.seen.get(this.key(pl)) || 0) >= 3) return { winner: -1, text: 'The same position has come round three times: a draw.' };
      if (this.quiet >= 100) return { winner: -1, text: 'Fifty moves each without a capture: a draw.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.ply, this.quiet, this.over, this.trail.length]; },
    restore(s) {
      this.b = s[0].slice(); this.ply = s[1]; this.quiet = s[2]; this.over = s[3];
      while (this.trail.length > s[4]) { const k = this.trail.pop(), n = this.seen.get(k) - 1; if (n) this.seen.set(k, n); else this.seen.delete(k); }
    },
    turns(pl) {
      const den = JU_DEN[1 - pl], dr = (den / 7) | 0;
      const val = m => {
        if (m.to === den) return 1000;
        let s = m.cap ? 10 * JU_VAL[this.rank(this.b[m.to])] - JU_VAL[this.rank(this.b[m.from])] : 0;
        const d = i => Math.abs(((i / 7) | 0) - dr) + Math.abs(i % 7 - 3);
        return s + (d(m.from) - d(m.to)) * 0.5;
      };
      return this.legal(pl).map(m => [m, val(m)]).sort((a, b) => b[1] - a[1]).map(x => [x[0]]);
    },
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : this.over.winner < 0 ? 0 : -1000 - depth;
      if ((this.seen.get(this.key(pl)) || 0) >= 2) return 0; // a repetition inside the search is as good as a draw
      if (!this.legal(pl).length) return 0;
      return null;
    },
    evaluate(pl) {
      let s = 0;
      for (let i = 0; i < 63; i++) {
        const v = this.b[i]; if (!v) continue;
        const p = this.owner(v), k = this.rank(v), den = JU_DEN[1 - p];
        const d = Math.abs(((i / 7) | 0) - ((den / 7) | 0)) + Math.abs(i % 7 - 3);
        let x = JU_VAL[k] + (12 - d) * 0.07;
        if (d <= 2) x += 0.6 / d; // pressing on the enemy den
        if (JU_TRAP[i] === 1 - p) x += 0.3; // standing in an enemy trap, next to the den
        s += p === pl ? x : -x;
      }
      return s;
    },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 6); },
  };

  /* Saved games go to JSON. Boards kept in typed arrays, and the odd Set or Map,
   * are tagged on the way out and rebuilt on the way back. */
  const TYPED = { Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };
  function packState(v) {
    if (v === null || typeof v !== 'object') return v;
    if (ArrayBuffer.isView(v)) return { __typed: v.constructor.name, d: Array.from(v) };
    if (v instanceof Set) return { __set: [...v].map(packState) };
    if (v instanceof Map) return { __map: [...v].map(([k, x]) => [packState(k), packState(x)]) };
    if (Array.isArray(v)) return v.map(packState);
    const out = {}; for (const k of Object.keys(v)) out[k] = packState(v[k]); return out;
  }
  function unpackState(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(unpackState);
    if (v.__typed && TYPED[v.__typed]) return TYPED[v.__typed].from(v.d);
    if (v.__set) return new Set(v.__set.map(unpackState));
    if (v.__map) return new Map(v.__map.map(([k, x]) => [unpackState(k), unpackState(x)]));
    const out = {}; for (const k of Object.keys(v)) out[k] = unpackState(v[k]); return out;
  }

  const api = { DICE_P, LEVELS, setLevel, packState, unpackState, level: () => LEVEL.name, ur: UR, senet: SENET, morris: MORRIS, oware: OWARE, brandubh: BRANDUBH, tables: TABLES, shatranj: SHATRANJ, foxgeese: FOXGEESE, draughts: DRAUGHTS, goose: GOOSE, reversi: REVERSI, dotsboxes: DOTSBOXES, halma: HALMA, go: GO, alquerque: ALQUERQUE, snakes: SNAKES, xiangqi: XIANGQI, tarocchi: TAROCCHI, mutorere: MUTORERE, konane: KONANE, fanorona: FANORONA, chess: CHESS, shogi: SHOGI, yut: YUT, pachisi: PACHISI, mahjong: MAHJONG, bao: BAO, landlord: LANDLORD, chinese: CHINESE, hex: HEX, gomoku: GOMOKU, dominoes: DOMINOES, tablut: TABLUT, makruk: MAKRUK, kalah: KALAH, cribbage: CRIBBAGE, morabaraba: MORABARABA, ludo: LUDO, janggi: JANGGI, chaturaji: CHATURAJI, seega: SEEGA, tab: TAB, baghchal: BAGHCHAL, fourseasons: FOURSEASONS, hounds: HOUNDS, latrunculi: LATRUNCULI, patolli: PATOLLI, mansion: MANSION, lifegame: LIFEGAME, jungle: JUNGLE, chaturanga: CHATURANGA, whist: WHIST, euchre: EUCHRE, patience: PATIENCE, karnoffel: KARNOFFEL, ombre: OMBRE, conquian: CONQUIAN, cassino: CASSINO, hearts: HEARTS, pinochle: PINOCHLE, skat: SKAT, rithmo: RITHMO, lewischess: LEWISCHESS, courier: COURIER, hazard: HAZARD, piquet: PIQUET, bezique: BEZIQUE, scopa: SCOPA, nard: NARD, xii: XII, koikoi: KOIKOI, idraughts: IDRAUGHTS, hnefatafl: HNEFATAFL, primero: PRIMERO, madiao: MADIAO, popejoan: POPEJOAN, nainjaune: NAINJAUNE, bellhammer: BELLHAMMER, lattaque: LATTAQUE, ganjifa: GANJIFA, zohnahl: ZOHNAHL, faro: FARO, gin: GIN, ecarte: ECARTE, spades: SPADES, bridge: BRIDGE };
  // Where this file came from, so the hall can start a worker that loads the very same rules:
  // its address when it is a file of its own, its text when it is written into the page.
  const here = typeof document !== 'undefined' && document.currentScript;
  api.source = here ? { url: here.src || null, text: here.src ? null : here.textContent } : null;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LibrariumRules = api;
})(typeof window !== 'undefined' ? window : globalThis);
