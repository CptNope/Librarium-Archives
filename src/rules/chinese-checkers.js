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

