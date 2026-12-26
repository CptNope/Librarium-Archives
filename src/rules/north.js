  /* --------------------------------------------------------- Hare and Hounds (0.98.0)
   * The French Military Game of the 1880s: three hounds and a hare on eleven points joined by twenty-two lines. Points:
   * 0 the hounds' end; 1-3, 4-6 and 7-9 the columns between (top, middle, bottom); 10 the far end. */
  const HRE_COL = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4], HRE_LIMIT = 10;
  const HRE_LINES = [[0, 1, 4, 7, 10], [0, 2, 5, 8, 10], [0, 3, 6, 9, 10], [1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 5, 9], [3, 5, 7]].map(l => l.slice());
  HRE_LINES[0] = [1, 4, 7]; HRE_LINES[2] = [3, 6, 9]; HRE_LINES.push([0, 1], [0, 3], [7, 10], [9, 10]);
  const HRE_ADJ = Array.from({ length: 11 }, () => []);
  for (const l of HRE_LINES) for (let k = 0; k + 1 < l.length; k++) { HRE_ADJ[l[k]].push(l[k + 1]); HRE_ADJ[l[k + 1]].push(l[k]); }
  const hreMemo = new Map(); // the whole game, worked out as it is asked for
  const HARES = {
    id: 'hares', name: 'Hare and Hounds', dice: false, ADJ: HRE_ADJ, LINES: HRE_LINES, COL: HRE_COL,
    variants: [{ id: 'hounds', label: 'You run the hounds' }, { id: 'hare', label: 'You are the hare' }], variant: 'hounds', variantLabel: 'Side',
    setVariant(id) { this.variant = id === 'hare' ? 'hare' : 'hounds'; this.harePl = this.variant === 'hare' ? 0 : 1; },
    harePl: 1, get first() { return 1 - this.harePl; },
    get rules() {
      return [
        `${this.harePl ? 'You run the three hounds and the Scribe is the hare' : 'You are the hare and the Scribe runs the three hounds'}. You can swap sides above. The hounds start at one end and move first; the hare starts at the other.`,
        'On a turn, move one piece along a line to the next empty point. Nothing is ever taken.',
        'The hounds go forwards, slanting or straight, or sideways, but never back. The hare goes any way.',
        'The hounds win by hemming the hare in, so that it cannot move.',
        'The hare wins by getting level with the last of the hounds, or past it, so that none is left behind it. It also wins if the hounds make ten moves in a row without one going forwards.'
      ];
    },
    source: 'The French Military Game as Édouard Lucas described it in La Nature in 1887, after the Digital Ludeme Project\'s study of 2021. Lucas gives the hounds a number of moves agreed beforehand; the limit of ten without an advance is the usual one today.',
    init() { this.hounds = [0, 1, 3]; this.hare = 10; this.still = 0; this.over = null; },
    side(pl) { return pl === this.harePl ? 'hare' : 'hounds'; },
    legal(pl) {
      if (this.over) return []; const full = i => i === this.hare || this.hounds.includes(i);
      if (this.side(pl) === 'hare') return HRE_ADJ[this.hare].filter(j => !full(j)).map(to => ({ pl, from: this.hare, to }));
      return this.hounds.flatMap(h => HRE_ADJ[h].filter(j => !full(j) && HRE_COL[j] >= HRE_COL[h]).map(to => ({ pl, from: h, to })));
    },
    apply(m) {
      const you = m.pl === 0, hare = this.side(m.pl) === 'hare';
      if (hare) { this.hare = m.to; if (this.hounds.every(h => HRE_COL[h] >= HRE_COL[m.to])) this.over = { winner: m.pl, text: you ? 'You are past the hounds, and away.' : 'The hare is past your hounds, and away.' }; return { note: '' }; }
      this.hounds = this.hounds.map(h => (h === m.from ? m.to : h)).sort((a, b) => a - b); this.still = HRE_COL[m.to] > HRE_COL[m.from] ? 0 : this.still + 1;
      if (this.hounds.every(h => HRE_COL[h] >= HRE_COL[this.hare])) this.over = { winner: 1 - m.pl, text: you ? 'No hound is left behind the hare, so it is away.' : 'No hound is left behind you, so you are away.' };
      else if (this.still >= HRE_LIMIT && HRE_ADJ[this.hare].some(j => !this.hounds.includes(j))) this.over = { winner: 1 - m.pl, text: you ? 'Ten moves without a hound going forwards: the hare wins.' : 'Ten moves without a hound going forwards: you win.' };
      return { note: !this.over && this.still >= 6 ? `${10 - this.still} more move${this.still === 9 ? '' : 's'} without going forwards and the hare wins.` : '' };
    },
    result(pl) {
      if (this.over) return this.over;
      if (!this.legal(pl).length) return this.side(pl) === 'hare' ? { winner: 1 - pl, text: pl === 0 ? 'The hounds have hemmed you in.' : 'Your hounds have hemmed the hare in.' } : { winner: 1 - pl, text: pl === 0 ? 'Your hounds have no move left.' : 'The hounds have no move left, so you are away.' };
      return null;
    },
    /* The game cannot go on for ever (the hounds only go forwards, and may not idle), so it can be worked out to the end:
     * how many moves off the win is, above nought for the side to move and below it for the other. */
    solve(hounds, hare, still, side) {
      const key = ((((hounds[0] * 11 + hounds[1]) * 11 + hounds[2]) * 11 + hare) * 11 + still) * 2 + (side === 'hare' ? 1 : 0), known = hreMemo.get(key); if (known !== undefined) return known;
      let best = -1000; const see = v => { const s = v > 0 ? -(v - 1) : -(v + 1); if (s > best) best = s; };
      if (side === 'hare') { for (const j of HRE_ADJ[hare]) if (!hounds.includes(j)) see(hounds.every(h => HRE_COL[h] >= HRE_COL[j]) ? -1000 : this.solve(hounds, j, still, 'hounds')); }
      else for (const h of hounds) for (const j of HRE_ADJ[h]) {
        if (j === hare || hounds.includes(j) || HRE_COL[j] < HRE_COL[h]) continue;
        const H = hounds.map(x => (x === h ? j : x)).sort((a, b) => a - b), s = HRE_COL[j] > HRE_COL[h] ? 0 : still + 1;
        see(H.every(x => HRE_COL[x] >= HRE_COL[hare]) || (s >= HRE_LIMIT && HRE_ADJ[hare].some(x => !H.includes(x))) ? 1000 : this.solve(H, hare, s, 'hare'));
      }
      hreMemo.set(key, best); return best;
    },
    value(m) { const S = [this.hounds, this.hare, this.still, this.over]; this.apply(m); const v = this.over ? (this.over.winner === m.pl ? 1000 : -1000) : -this.solve(this.hounds, this.hare, this.still, this.side(1 - m.pl)); [this.hounds, this.hare, this.still, this.over] = S; return v; },
    aiPlan(pl) {
      const ms = this.legal(pl), slip = pick(0.5, 0.18, 0); if (Math.random() < slip) return [ms[(Math.random() * ms.length) | 0]];
      let best = [], top = -1e9; for (const m of ms) { const v = this.value(m); if (v > top) { top = v; best = [m]; } else if (v === top) best.push(m); } return [best[(Math.random() * best.length) | 0]];
    },
  };

  /* ------------------------------------------------------------ Dablot prejjesne (0.98.0)
   * The South Sámi war game: thirty squares with both diagonals, 72 points in thirteen ranks of six and five in turn.
   * b holds 1 a soldier, 2 the prince, 3 the king; below nought for the Scribe's side. Rank 0 is nearest you. */
  const DBL_AT = [], DBL_ID = {}; for (let r = 0; r < 13; r++) for (let x = r % 2; x <= 10; x += 2) { DBL_ID[`${r},${x}`] = DBL_AT.length; DBL_AT.push([r, x]); }
  const DBL_N = DBL_AT.length, DBL_ADJ = DBL_AT.map(() => []), DBL_JUMP = DBL_AT.map(() => []);
  DBL_AT.forEach(([r, x], i) => { for (const [a, b] of (r % 2 ? [] : [[0, 2], [0, -2], [2, 0], [-2, 0]]).concat([[1, 1], [1, -1], [-1, 1], [-1, -1]])) { const j = DBL_ID[`${r + a},${x + b}`], k = DBL_ID[`${r + 2 * a},${x + 2 * b}`]; if (j !== undefined) DBL_ADJ[i].push(j); if (j !== undefined && k !== undefined) DBL_JUMP[i].push([j, k]); } });
  const DBL_WORTH = [0, 30, 62, 95], DBL_CAP = 100, DBL_NAME = ['', 'soldier', 'prince', 'king'];
  const DABLOT = {
    id: 'dablot', name: 'Dablot Prejjesne', dice: false, first: 0, AT: DBL_AT, ADJ: DBL_ADJ,
    variants: [{ id: 'king', label: 'Take the king to win' }, { id: 'must', label: 'Take everyone' }, { id: 'free', label: 'Take everyone; taking is a choice' }], variant: 'king', variantLabel: 'Goal',
    setVariant(id) { this.variant = id === 'free' || id === 'must' ? id : 'king'; },
    get rules() {
      return [
        'You lead the Sámi and the Scribe leads the farmers. Each side has twenty-eight soldiers, a prince and a king; the farmers\' prince and king are the landowner\'s son and the landowner. You move first.',
        'Every piece moves alike: one step along a line to the next empty point, in any direction.',
        'Take an enemy next to you by jumping over it, along a line, to the empty point just beyond. You may go on jumping with the same piece, in any direction, and stop when you like.',
        'A piece can take only its equals and those below it. The king takes anything. The prince takes princes and soldiers. A soldier takes only soldiers.',
        this.variant !== 'free' ? 'If you can take, you must, but you may choose which piece takes and how far it goes.' : 'You need never take.',
        `${this.variant === 'king' ? 'Take the landowner to win, and guard your own king' : 'Take everything the other side has to win'}. A side left with no move loses. ${this.variant === 'king' ? 'Fifty moves each without a capture are a draw.' : 'Two kings alone are a draw, and so are fifty moves each without a capture.'}`
      ];
    },
    source: 'Dablot prejjesne as Nils Keyland wrote it down at Frostviken in 1921, after Peter Michaelsen (2010) and the Ludii game database. Keyland has every piece taken, and taking is a choice; today it is usually compulsory. That taking the king may win, by agreement, is from Wiklund (1892), who had it for a smaller board. You can choose among them. His single combat between two last pieces is left out.',
    init() {
      this.b = new Int8Array(DBL_N); DBL_AT.forEach(([r], i) => { if (r < 5) this.b[i] = 1; else if (r > 7) this.b[i] = -1; });
      this.b[DBL_ID['5,9']] = 2; this.b[DBL_ID['6,10']] = 3; this.b[DBL_ID['7,1']] = -2; this.b[DBL_ID['6,0']] = -3; this.quiet = 0; this.over = null;
    },
    count(pl) { let n = 0; for (const v of this.b) if (pl ? v < 0 : v > 0) n++; return n; },
    // Every run of jumps from a point, by where it ends; of two ending on the same point, the one taking more.
    chains(from) {
      const b = this.b, me = b[from], s = me > 0 ? 1 : -1, rank = Math.abs(me), best = new Map(); let tries = 0;
      const go = (at, path, caps, sum) => {
        for (const [o, to] of DBL_JUMP[at]) {
          const v = b[o]; if (v * s >= 0 || Math.abs(v) > rank || b[to]) continue;
          b[o] = 0; const p = path.concat([to]), c = caps.concat([o]), w = sum + DBL_WORTH[Math.abs(v)], old = best.get(to);
          if (!old || w > old.w) best.set(to, { p, c, w }); if (++tries < 400) go(to, p, c, w); b[o] = v;
        }
      };
      b[from] = 0; go(from, [], [], 0); b[from] = me; return best;
    },
    takes(pl) { const out = []; for (let i = 0; i < DBL_N; i++) if (pl ? this.b[i] < 0 : this.b[i] > 0) for (const [to, { p, c, w }] of this.chains(i)) out.push({ pl, from: i, to, path: p, caps: c, cap: c.length, w }); return out; },
    legal(pl) {
      if (this.over) return []; const T = this.takes(pl); if (T.length && this.variant !== 'free') return T;
      for (let i = 0; i < DBL_N; i++) if (pl ? this.b[i] < 0 : this.b[i] > 0) for (const j of DBL_ADJ[i]) if (!this.b[j]) T.push({ pl, from: i, to: j }); return T;
    },
    apply(m) {
      const b = this.b, me = m.pl === 0, res = { note: '' }, foe = 1 - m.pl; b[m.to] = b[m.from]; b[m.from] = 0; this.quiet++;
      if (m.caps) {
        const got = [0, 0, 0, 0]; for (const c of m.caps) { got[Math.abs(b[c])]++; b[c] = 0; } this.quiet = 0; res.caps = m.caps.slice();
        const big = [3, 2].filter(k => got[k]).map(k => (me ? ['', '', 'the landowner\'s son', 'the landowner'] : ['', '', 'your prince', 'your king'])[k]), n = got[1], what = big.concat(n ? [n === 1 ? (me ? 'a soldier' : 'one of your soldiers') : me ? `${n} soldiers` : `${n} of your soldiers`] : []);
        res.note = `${me ? 'You take' : 'The Scribe takes'} ${what.join(' and ')}.`;
        if (got[3] && this.variant === 'king') this.over = { winner: m.pl, text: me ? 'You have taken the landowner.' : 'The Scribe has taken your king.' };
        else if (!this.count(foe)) this.over = { winner: m.pl, text: me ? 'You have taken every one of the farmers.' : 'The Scribe has taken all your people.' };
        else if (this.count(0) === 1 && this.count(1) === 1 && b.includes(3) && b.includes(-3)) this.over = { winner: -1, text: 'Only the two kings are left. The game is drawn.' };
      }
      return res;
    },
    steps(m) { return m.path || [m.to]; },
    result(pl) {
      if (this.over) return this.over; if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move left.' : 'The Scribe has no move left.' };
      return this.quiet >= DBL_CAP ? { winner: -1, text: 'Fifty moves each without a capture. The game is drawn.' } : null;
    },
    snapshot() { return [this.b.slice(), this.quiet, this.over]; }, restore(s) { this.b = s[0].slice(); this.quiet = s[1]; this.over = s[2]; },
    turns(pl) { return this.legal(pl).sort((a, b) => (b.w || 0) - (a.w || 0)).map(m => [m]); }, noisy(pl) { return this.takes(pl).sort((a, b) => b.w - a.w).map(m => [m]); }, noisyDepth: 4,
    terminal(pl, depth) { if (this.over) return this.over.winner < 0 ? 0 : this.over.winner === pl ? 1000 + depth : -1000 - depth; return this.quiet >= DBL_CAP ? 0 : null; },
    // The pieces by rank; those that could be taken next move; ground gained, and keeping together while the armies are large.
    evaluate(pl) {
      const b = this.b; let s = 0, n = 0;
      for (let i = 0; i < DBL_N; i++) {
        const v = b[i]; if (!v) continue; n++; const a = v > 0 ? 1 : -1, k = Math.abs(v), r = v > 0 ? DBL_AT[i][0] : 12 - DBL_AT[i][0]; let hang = 0, friends = 0;
        for (const j of DBL_ADJ[i]) if (b[j] * a > 0) friends++;
        for (const [o, to] of DBL_JUMP[i]) if (b[o] * a < 0 && Math.abs(b[o]) <= k && !b[to]) hang += DBL_WORTH[Math.abs(b[o])] * 0.14; // it threatens
        s += a * ((k === 3 && this.variant === 'king' ? 400 : DBL_WORTH[k]) + (k === 1 ? r * 0.7 : 0) + friends * 0.35 + hang);
      }
      // Towards the end the stronger side closes in: each enemy piece is hunted by the nearest that may take it, and shut in.
      if (n <= 26 && Math.abs(s) > 12) {
        const a = s > 0 ? 1 : -1, near = (i, j) => Math.max(Math.abs(DBL_AT[i][0] - DBL_AT[j][0]), Math.abs(DBL_AT[i][1] - DBL_AT[j][1]));
        for (let i = 0; i < DBL_N; i++) if (b[i] * a < 0) { let d1 = 12, d2 = 12, free = 0; for (let j = 0; j < DBL_N; j++) if (b[j] * a > 0) { const d = near(i, j) + (Math.abs(b[j]) < Math.abs(b[i]) ? 1 : 0); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } for (const j of DBL_ADJ[i]) if (!b[j]) free++; s -= a * (d1 * 1.1 + d2 * 0.8 + free * 0.5); }
      }
      return (pl ? -s : s) * (1 + (60 - n) * 0.004);
    },
    aiPlan(pl, depth) { if (!depth && LEVEL.name === 'gentle' && Math.random() < 0.22) { const ms = this.legal(pl); return [ms[(Math.random() * ms.length) | 0]]; } return bestPlan(this, pl, depth, 5); },
  };

  /* ------------------------------------------------------------------ Sáhkku (0.98.0)
   * The Sámi running-fight game, as Alan Borvo found it played: three rows of fifteen, a row of soldiers each, a king who
   * serves whoever reached him last, and three stick dice marked X, III, II and blank. A soldier's track is sixty steps
   * round: 0-14 its home row, 15-29 the middle, 30-44 the enemy's row, 45-59 the middle again. Cells: row * 15 + column,
   * row 0 yours, column 0 at your left. */
  const SHK_W = 15, SHK_CASTLE = 22, SHK_CAP = 240, SHK_CELL = [0, 1].map(pl => Array.from({ length: 60 }, (_, t) => { const lap = (t / 15) | 0, k = t % 15, row = [0, 1, 2, 1][lap], col = lap % 2 ? 14 - k : k; return pl ? (2 - row) * 15 + 14 - col : row * 15 + col; }));
  const shkFace = v => ['a blank', 'X', 'II', 'III'][v];
  const SAHKKU = {
    id: 'sahkku', name: 'Sáhkku', dice: true, first: 0, W: SHK_W, CASTLE: SHK_CASTLE, CELL: SHK_CELL, extraNote: '',
    get followPrompt() { return `Still to use: ${this.left.slice().sort().map(v => ['', 'X', 'II', 'III'][v]).join(', ')}.`; },
    rules: [
      'You have the row of fifteen soldiers nearest you, and the Scribe has the row opposite. The king stands in the castle at the centre and serves nobody yet. You throw first.',
      'Throw three stick dice, marked X, III, II and blank. X counts one, III three and II two; a blank counts nothing. Use the dice in any order, each on one piece. A die you can use, you must.',
      'A soldier sleeps until an X wakes it and moves it one place. Until then it cannot be moved, or taken.',
      'Soldiers go to the right along their own row, back along the middle, to the right again along the enemy\'s row, back along the middle, and so home, round and round. They may pass over others.',
      'Land on a woken enemy and you take it. You may not land on a sleeping soldier, or on your own.',
      'Reach the king with a soldier and he serves you, until an enemy soldier reaches him. Move him with a die like a soldier, but straight in any direction, along or across the rows. He takes enemies he lands on, and is never taken himself.',
      'Take all the Scribe\'s soldiers to win. After 120 throws each, the side with more left wins.'
    ],
    source: 'Sáhkku as Alan Borvo described it in Board Game Studies 4 (2001), after the Ludii game database. Every district had rules of its own. Left out here: throwing three X\'s to begin. The rule that a die must be used, and the end after 120 throws each, are the hall\'s.',
    init() { this.pc = []; for (const pl of [0, 1]) for (let k = 0; k < 15; k++) this.pc.push({ pl, t: k, on: false, alive: true }); this.king = SHK_CASTLE; this.kingOf = -1; this.left = []; this.throws = 0; this.over = null; },
    cell(p) { return SHK_CELL[p.pl][p.t]; }, count(pl) { return this.pc.filter(p => p.alive && p.pl === pl).length; }, awake(pl) { return this.pc.filter(p => p.alive && p.on && p.pl === pl).length; },
    roll() { const f = [0, 0, 0].map(() => (Math.random() * 4) | 0); return { faces: f, value: f.reduce((a, b) => a + b, 0) }; },
    rollName(r) { return r.faces.some(Boolean) ? r.faces.map(shkFace).join(', ').replace(/, ([^,]*)$/, ' and $1') : 'three blanks'; },
    on() { const at = new Array(45).fill(-1); this.pc.forEach((p, i) => { if (p.alive) at[this.cell(p)] = i; }); return at; },
    // Every use of the dice still to be used.
    uses(pl) {
      const out = [], at = this.on(), ok = c => { const k = at[c]; return k < 0 || (this.pc[k].pl !== pl && this.pc[k].on); };
      for (const v of [...new Set(this.left)].sort((a, b) => a - b)) {
        this.pc.forEach((p, i) => { if (!p.alive || p.pl !== pl || (!p.on && v !== 1)) return; const t = (p.t + v) % 60, to = SHK_CELL[pl][t]; if (ok(to)) out.push({ pl, die: v, i, from: this.cell(p), to, t, cap: at[to] >= 0 ? 1 : 0, wake: !p.on }); });
        if (this.kingOf === pl) { const r = (this.king / 15) | 0, c = this.king % 15; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const R = r + a * v, C = c + b * v; if (R < 0 || R > 2 || C < 0 || C > 14) continue; const to = R * 15 + C; if (ok(to)) out.push({ pl, die: v, king: true, from: this.king, to, cap: at[to] >= 0 ? 1 : 0 }); } }
      }
      return out;
    },
    legal(pl, value, r) { if (this.over) return []; if (r) { this.left = r.faces.filter(Boolean); this.throws++; if (!this.left.length || !this.uses(pl).length) this.tally(); } return this.uses(pl); },
    tally() { if (this.throws >= SHK_CAP && !this.over) { const a = this.count(0), b = this.count(1); this.over = { winner: a > b ? 0 : b > a ? 1 : -1, text: a === b ? `A hundred and twenty throws each, and ${a} soldiers each: a draw.` : `A hundred and twenty throws each. ${a > b ? 'You have' : 'The Scribe has'} more soldiers left, ${Math.max(a, b)} to ${Math.min(a, b)}.` }; } },
    apply(m) {
      const me = m.pl === 0, say = [], k = this.pc.findIndex(p => p.alive && p.pl !== m.pl && this.cell(p) === m.to), d = this.left.indexOf(m.die); if (d >= 0) this.left.splice(d, 1);
      if (k >= 0) { this.pc[k].alive = false; say.push(me ? `You take a soldier (${this.count(1)} left).` : `The Scribe takes one of your soldiers (${this.count(0)} left).`); }
      if (m.king) this.king = m.to; else { const p = this.pc[m.i]; p.t = m.t; p.on = true; if (m.to === this.king && this.kingOf !== m.pl) { this.kingOf = m.pl; say.push(me ? 'The king is yours.' : 'The king goes over to the Scribe.'); } }
      if (!this.count(1 - m.pl)) this.over = { winner: m.pl, text: me ? 'You have taken all the Scribe\'s soldiers.' : 'The Scribe has taken all your soldiers.' };
      const more = this.over ? [] : this.uses(m.pl); if (!more.length) this.tally(); return { note: say.join(' '), taken: k, followUp: more.length ? more : null };
    },
    extra() { return false; }, done() { return !!this.over; }, ended() { return !!this.over; }, final() { return this.over; },
    copy() { return [this.pc.map(p => ({ ...p })), this.king, this.kingOf, this.left.slice(), this.over, this.throws]; }, back(s) { this.pc = s[0].map(p => ({ ...p })); [, this.king, this.kingOf, , this.over, this.throws] = s; this.left = s[3].slice(); },
    // Soldiers left, those in reach of an enemy die or of the king, those awake, and whose the king is.
    worth(pl) {
      const at = this.on(); let s = 0; const risk = [0, 0], odds = [0, 0.58, 0.58, 0.58, 0.2, 0.2, 0.1], hit = new Map();
      for (const p of this.pc) if (p.alive && p.on) for (let v = 1; v <= 6; v++) { const c = SHK_CELL[p.pl][(p.t + v) % 60], k = at[c]; if (k >= 0 && this.pc[k].pl !== p.pl && this.pc[k].on) hit.set(k, 1 - (1 - (hit.get(k) || 0)) * (1 - odds[v])); }
      if (this.kingOf >= 0) { const r = (this.king / 15) | 0, c = this.king % 15; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let v = 1; v <= 3; v++) { const R = r + a * v, C = c + b * v; if (R < 0 || R > 2 || C < 0 || C > 14) continue; const k = at[R * 15 + C]; if (k >= 0 && this.pc[k].pl !== this.kingOf && this.pc[k].on) hit.set(k, 1 - (1 - (hit.get(k) || 0)) * 0.42); } }
      for (const [k, q] of hit) risk[this.pc[k].pl] += q;
      for (const p of this.pc) if (p.alive) s += (p.pl === pl ? 1 : -1) * (20 + (p.on ? 1.2 : 0)); return s - risk[pl] * 17 + risk[1 - pl] * 7 + (this.kingOf === pl ? 9 : this.kingOf >= 0 ? -9 : 0);
    },
    // The best uses of a throw, by what they leave: [the uses, their worth], best first.
    plans(pl, moves, wide, keep) {
      const found = []; const go = (seq, list) => { const S = this.copy(), kids = list.map(m => { const r = this.apply(m), w = this.worth(pl) + (this.over ? 500 : 0); this.back(S); return { m, w, r }; }).sort((a, b) => b.w - a.w).slice(0, wide); for (const { m, w, r } of kids) { if (r.followUp) { this.apply(m); go(seq.concat([m]), r.followUp); this.back(S); } else found.push([seq.concat([m]), w]); } };
      const root = this.copy(); go([], moves); this.back(root); return found.sort((a, b) => b[1] - a[1]).slice(0, keep);
    },
    // Fair takes the use that leaves it best; Sharp also tries its best few against the replies of a dozen throws.
    aiPlan(pl, moves) {
      if (LEVEL.name === 'gentle' && Math.random() < 0.45) { const S = this.copy(), out = []; let L = moves; while (L && L.length) { const m = L[(Math.random() * L.length) | 0]; out.push(m); L = this.apply(m).followUp; } this.back(S); return out; }
      const best = this.plans(pl, moves, pick(3, 5, 9), pick(1, 1, 7)); if (best.length < 2) return best[0][0];
      const S = this.copy(), dice = Array.from({ length: 12 }, () => this.roll()), foe = 1 - pl; let pickd = best[0][0], top = -1e9;
      for (const [seq] of best) {
        for (const m of seq) this.apply(m); let v = 0; const T = this.copy();
        if (this.over) v = 1e6; else for (const r of dice) { this.left = r.faces.filter(Boolean); const L = this.uses(foe); if (L.length) for (const m of this.plans(foe, L, 3, 1)[0][0]) this.apply(m); v += this.worth(pl) - (this.over ? 500 : 0); this.back(T); }
        this.back(S); if (v > top) { top = v; pickd = seq; }
      }
      return pickd;
    },
  };
