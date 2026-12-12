  /* -------------------------------------------------------------------- Mehen
     The coiled-serpent game of early Egypt. No rules survive, so this table
     plays a reconstruction of our own, put together from what the finds and
     the scholars suggest: a race from the tail, at the rim, to the head at
     the centre (Ranke, Piccione, Kendall); marbles for the runners and a lion
     for each player (the sets found with the boards); and a lion that comes
     out of the head to hunt once a player has a marble home.
     Spaces 1 to 31 run from the tail inward; 32 is the head. A marble is at
     0 while it waits by the tail, 1 to 31 on the coils, 32 when home in the
     head, and -1 once a lion has eaten it. */
  const MH_P = { 1: 4 / 16, 2: 6 / 16, 3: 4 / 16, 4: 1 / 16, 5: 1 / 16 }; // chances of each throw
  const MH_HEAD = 32;
  const MEHEN = {
    id: 'mehen', name: 'Mehen', dice: true, first: 0, HEAD: MH_HEAD, extraNote: '',
    variants: [{ id: '4', label: 'Four marbles each' }, { id: '6', label: 'Six marbles each' }], variant: '4', variantLabel: 'Marbles',
    setVariant(id) { this.variant = id === '6' ? '6' : '4'; },
    get N() { return this.variant === '6' ? 6 : 4; },
    rules: [
      'No rules for Mehen survive. This table plays a reconstruction of our own, built on what the boards and the pieces found with them suggest; it is a guess, like every Mehen played today.',
      'The serpent\'s body is 31 spaces, from the tail at the rim to the head at the centre. You have four pale marbles and a gilded lion; the Scribe has four red marbles and a grey lion. (Under Options you can play with six marbles each.)',
      'Throw four sticks and count the white sides: 1 to 4 count as many, and none counts 5. Each throw moves one of your pieces that many spaces: bring a marble onto the tail, or move one already on the coils toward the head.',
      'A marble needs no exact throw for the head: any throw that reaches it carries the marble home, safe for the rest of the game.',
      'Only one piece may stand on a space of the body, so a marble may not land on another piece, but it may jump over any.',
      'Your lion wakes in the head when your first marble gets there. It prowls down the coils to the tail, then back up to the head, and round again, turning at each end (a throw that would take it further ends there). A lion moves only to pounce: when the throw would land it on an enemy marble, you may move it instead of a marble, and it eats that marble, which is out of the game. When none of your marbles can move, the lion must move instead if it can, landing on an empty space or an enemy marble. Marbles in the head are safe.',
      'You must move if you can. The game ends when neither side has a marble left to play: whoever brought more marbles home wins, and the same number is a draw.'
    ],
    source: 'A reconstruction of our own. The ancient rules are lost; the race from the tail to the head follows Ranke (1920), Piccione (1990) and Kendall (2007), and the marbles and lions are the pieces found with the boards; the stick throws, the length of the body, the number of marbles and the way the lions hunt are our choices.',
    init() {
      this.pos = [Array(this.N).fill(0), Array(this.N).fill(0)];
      this.lion = [null, null]; // a lion out of the head: where it is, and which way it is going (-1 toward the tail, +1 toward the head)
      this.throws = 0; this.over = null; this.eaten = [0, 0];
    },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n || 5 }; },
    rollName(r) { return r.faces.some(f => f) ? String(r.value) : 'no white side: 5'; },
    home(pl) { return this.pos[pl].filter(p => p === MH_HEAD).length; },
    left(pl) { return this.pos[pl].filter(p => p >= 0 && p < MH_HEAD).length; }, // marbles still to play: waiting or on the coils
    // Who stands on a space of the body: { pl, k } for a marble, { pl, lion: true } for a lion, or null.
    who(s) {
      if (s <= 0 || s >= MH_HEAD) return null;
      for (const pl of [0, 1]) { const k = this.pos[pl].indexOf(s); if (k >= 0) return { pl, k }; if (this.lion[pl] && this.lion[pl].at === s) return { pl, lion: true }; }
      return null;
    },
    // Where a lion going dir from at ends after v spaces, and which way it then faces.
    prowl(at, dir, v) {
      let to = at + dir * v, d = dir;
      if (to <= 1) { to = 1; d = 1; } else if (to >= MH_HEAD) { to = MH_HEAD; d = -1; }
      return { to, dir: d };
    },
    legal(pl, value) {
      if (this.over) return [];
      const out = [], opp = 1 - pl, P = this.pos[pl];
      const waiting = P.indexOf(0);
      P.forEach((p, k) => {
        if (p < 0 || p === MH_HEAD) return;
        if (p === 0 && k !== waiting) return; // the waiting marbles are all alike
        const to = Math.min(MH_HEAD, p + value);
        if (to === MH_HEAD) { out.push({ pl, kind: 'home', k, from: p, to }); return; }
        if (this.who(to)) return;
        out.push({ pl, kind: p ? 'move' : 'enter', k, from: p, to });
      });
      // The lion moves only to eat, or when no marble can move.
      const L = this.lion[pl];
      if (L) {
        const { to, dir } = this.prowl(L.at, L.dir, value), o = this.who(to);
        if (o ? o.pl === opp && !o.lion : !out.length) out.push({ pl, kind: 'lion', from: L.at, to, dir, eat: o ? o.k : -1 });
      }
      return out;
    },
    // The spaces a piece passes over, for the table to hop it along (a lion turning at an end walks back).
    steps(m) {
      const out = [];
      if (m.kind === 'lion') {
        const L = this.lion[m.pl]; let at = L.at, d = L.dir;
        while (at !== m.to || !out.length) { at += d; out.push(at); if (at <= 1 || at >= MH_HEAD) break; }
        return out;
      }
      for (let s = m.from + 1; s <= m.to; s++) out.push(s);
      return out;
    },
    apply(m) {
      const me = m.pl === 0, res = { note: '' }, opp = 1 - m.pl;
      this.throws++;
      if (m.kind === 'lion') {
        const L = this.lion[m.pl]; L.at = m.to; L.dir = m.dir;
        if (m.eat >= 0) {
          this.pos[opp][m.eat] = -1; this.eaten[m.pl]++; res.caps = [m.to];
          res.note = me ? 'Your lion eats one of the Scribe\'s marbles.' : 'The Scribe\'s lion eats one of your marbles.';
        }
      } else {
        this.pos[m.pl][m.k] = m.to;
        if (m.kind === 'home') {
          const n = this.home(m.pl);
          res.note = me ? `Your marble reaches the head (${n} home).` : `A Scribe's marble reaches the head (${n} home).`;
          if (!this.lion[m.pl]) { this.lion[m.pl] = { at: MH_HEAD, dir: -1 }; res.lion = true; res.note += me ? ' Your lion wakes in the head.' : ' The Scribe\'s lion wakes in the head.'; }
        }
      }
      if (!this.left(0) && !this.left(1)) this.end();
      else if (this.throws >= 600) this.end(true);
      return res;
    },
    end(long) {
      const a = this.home(0), b = this.home(1);
      const text = `${long ? 'After 300 throws each, y' : 'Y'}ou brought ${a} ${a === 1 ? 'marble' : 'marbles'} home and the Scribe ${b}.`;
      this.over = { winner: a > b ? 0 : b > a ? 1 : -1, text };
    },
    extra() { return false; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    // The chance the other side's lion lands on space s with its next throw.
    danger(pl, s) {
      const L = this.lion[1 - pl]; if (!L || s >= MH_HEAD || s <= 0) return 0;
      let p = 0; for (const v of [1, 2, 3, 4, 5]) if (this.prowl(L.at, L.dir, v).to === s) p += MH_P[v];
      return p;
    },
    // What a side's position is worth, with mover to throw next: marbles home, how far the rest have come, and
    // the chance the mover's lion pounces on one of the other side's.
    worth(pl, mover) {
      let v = 0;
      for (const side of [pl, 1 - pl]) {
        const sign = side === pl ? 1 : -1;
        let w = 0;
        for (const p of this.pos[side]) {
          if (p === MH_HEAD) w += 40;
          else if (p >= 0) w += 6 + p * 0.9 - (side === mover ? 0 : this.danger(side, p) * (6 + p * 0.9));
        }
        const L = this.lion[side]; // a lion near the enemy's marbles, and facing them, is worth more
        if (L) for (const p of this.pos[1 - side]) if (p > 0 && p < MH_HEAD) { const ahead = (p - L.at) * L.dir; if (ahead > 0 && ahead <= 10) w += (11 - ahead) * 0.12; }
        v += sign * w;
      }
      return v;
    },
    // Sharp looks ahead: for each throw the side to move might make, its best move by the same measure (the worst,
    // for pl, when it is the other side's), then the next throw after that, and so on depth throws deep.
    ahead(pl, mover, depth) {
      let v = 0;
      for (const t of [1, 2, 3, 4, 5]) {
        const ms = this.legal(mover, t);
        let best = mover === pl ? -Infinity : Infinity;
        if (!ms.length) best = depth > 1 ? this.ahead(pl, 1 - mover, depth - 1) : this.worth(pl, 1 - mover);
        for (const m of ms) {
          const was = this.snapshot(); this.apply(m);
          const w = this.over ? (this.over.winner === pl ? 1000 : this.over.winner < 0 ? 0 : -1000) : depth > 1 ? this.ahead(pl, 1 - mover, depth - 1) : this.worth(pl, 1 - mover);
          this.restore(was);
          if (mover === pl ? w > best : w < best) best = w;
        }
        v += MH_P[t] * best;
      }
      return v;
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      const lvl = LEVEL.name;
      if (lvl === 'gentle' && Math.random() < 0.4) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        const was = this.snapshot();
        this.apply(m);
        let v = this.over ? (this.over.winner === pl ? 1000 : this.over.winner < 0 ? 0 : -1000) : 0;
        if (lvl === 'gentle') v += (m.kind === 'home' ? 10 : 0) + (m.eat >= 0 ? 8 : 0) + (m.to - m.from) * 0.3;
        else if (lvl === 'sharp' && !this.over) v += this.ahead(pl, 1 - pl, 2);
        else v += this.worth(pl, 1 - pl);
        this.restore(was);
        v += Math.random() * pick(3, 0.6, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
    snapshot() { return [this.pos.map(a => a.slice()), this.lion.map(L => (L ? { at: L.at, dir: L.dir } : null)), this.throws, this.over, this.eaten.slice()]; },
    restore(s) { this.pos = s[0].map(a => a.slice()); this.lion = s[1].map(L => (L ? { at: L.at, dir: L.dir } : null)); this.throws = s[2]; this.over = s[3]; this.eaten = s[4].slice(); },
  };
