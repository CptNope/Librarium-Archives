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

