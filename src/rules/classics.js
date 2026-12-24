  /* ------------------------------------------------------------ Noughts and Crosses
   * Three in a row on a grid of nine. Variant 'classic': fill the grid by turns. Variant 'three': three men's morris,
   * the older game: three marks each, and once all are down a turn slides one along a line to the next empty point. */
  const NX_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const NX_NEXT = (() => { const n = Array.from({ length: 9 }, () => new Set()); NX_LINES.forEach(([a, b, c]) => { n[a].add(b); n[b].add(a).add(c); n[c].add(b); }); return n.map(s => [...s]); })();
  const NX_NAME = ['top left', 'top middle', 'top right', 'middle left', 'centre', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];
  /* Three men's morris solved: for every position and player to move, how many turns to the end under perfect play
   * (positive when the mover wins, negative when they lose, 0 for a game that never ends). Worked out backwards from
   * the finished positions, once, when first asked for. */
  let nxTable = null;
  const nxKey = (b, pl) => b.reduce((k, x) => k * 3 + x + 1, 0) * 2 + pl;
  function nxSolve() {
    if (nxTable) return nxTable;
    const at = new Map(), row = (b, pl) => NX_LINES.some(l => l.every(c => b[c] === pl)), todo = [[Array(9).fill(-1), 0]];
    at.set(nxKey(todo[0][0], 0), null);
    const all = [];
    while (todo.length) {
      const [b, pl] = todo.pop(), node = { k: nxKey(b, pl), next: [], lost: row(b, 1 - pl) }; all.push(node);
      if (node.lost) continue;
      const mine = b.filter(x => x === pl).length, go = (from, to) => { const c = b.slice(); if (from >= 0) c[from] = -1; c[to] = pl; const k = nxKey(c, 1 - pl); node.next.push(k); if (!at.has(k)) { at.set(k, null); todo.push([c, 1 - pl]); } };
      if (mine < 3) b.forEach((x, to) => { if (x < 0) go(-1, to); }); else b.forEach((x, from) => { if (x === pl) NX_NEXT[from].forEach(to => { if (b[to] < 0) go(from, to); }); });
    }
    const val = new Map(); all.forEach(n => { if (n.lost || !n.next.length) val.set(n.k, -1); }); // a row against you, or no move, loses
    for (let more = true, d = 2; more || d < 4; d++) {
      more = false; const found = [];
      for (const n of all) if (!val.has(n.k)) { const v = n.next.map(k => val.get(k)); if (v.some(x => x < 0)) found.push([n.k, d]); else if (v.every(x => x > 0)) found.push([n.k, -d]); }
      found.forEach(([k, v]) => { val.set(k, v); more = true; });
    }
    return (nxTable = val);
  }
  const NOUGHTS = {
    id: 'noughts', name: 'Noughts and Crosses', dice: false, first: 0, LINES: NX_LINES, NEXT: NX_NEXT,
    variants: [{ id: 'classic', label: 'Fill the grid' }, { id: 'three', label: 'Three marks each, then slide' }], variant: 'classic', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'three' ? 'three' : 'classic'; },
    rules: [
      'You play crosses and go first; the Scribe plays noughts. Take turns marking an empty square, and the first with three in a row, across, down or corner to corner, wins.',
      'If the grid fills with no row of three, the game is a draw. Played without a mistake it always is: the Scribe at Sharp never loses, so look for a slip at Gentle or Fair.',
      'Three marks each, then slide (under Options) is three men\'s morris, a much older game. Each player has only three marks. Once all six are down, a turn slides one of your marks along a line to the next empty point. It is a draw after forty turns, but whoever goes first can force a win, starting from the centre.'
    ],
    source: 'Noughts and crosses as it is played everywhere. Three men\'s morris with the slide to a neighbouring point that H. J. R. Murray gives; in the commoner version a mark may move to any empty point. The draw after forty turns is the hall\'s. That the first player can win was worked out here by solving the game.',
    get followPrompt() { return this.prompt0(); },
    init() { this.b = Array(9).fill(-1); this.won = null; this.turns = 0; this.last = -1; },
    solved(b, pl) { return nxSolve().get(nxKey(b, pl)) || 0; },
    count(pl) { return this.b.filter(x => x === pl).length; },
    sliding(pl) { return this.variant === 'three' && this.count(pl) === 3; },
    prompt0() { return this.sliding(0) ? 'Pick one of your crosses, then the ring to slide it to.' : 'Choose an empty square for your cross.'; },
    legal(pl) {
      if (this.won || this.full()) return [];
      const out = [];
      if (this.sliding(pl)) { this.b.forEach((x, from) => { if (x === pl) for (const to of NX_NEXT[from]) if (this.b[to] < 0) out.push({ pl, from, to }); }); return out; }
      this.b.forEach((x, to) => { if (x < 0) out.push({ pl, to }); });
      return out;
    },
    full() { return this.variant === 'three' ? this.turns >= 40 : this.b.every(x => x >= 0); },
    lineOf(pl) { return NX_LINES.find(l => l.every(c => this.b[c] === pl)) || null; },
    apply(m) {
      if (m.from !== undefined) this.b[m.from] = -1;
      this.b[m.to] = m.pl; this.last = m.to; this.turns++;
      const line = this.lineOf(m.pl); if (line) this.won = { pl: m.pl, line };
      const who = m.pl === 0 ? 'You' : 'The Scribe';
      return { note: m.from !== undefined ? `${who} ${m.pl ? 'slides' : 'slide'} to the ${NX_NAME[m.to]}.` : `${who} ${m.pl ? 'marks' : 'mark'} the ${NX_NAME[m.to]}.` };
    },
    result(pl) {
      if (this.won) return { winner: this.won.pl, text: this.won.pl === 0 ? 'Three crosses in a row.' : 'Three noughts in a row.' };
      if (this.full()) return { winner: -1, title: 'A draw', text: this.variant === 'three' ? 'Forty turns, and no row of three.' : 'The grid is full, with no row of three.' };
      if (pl !== undefined && !this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'None of your marks can move.' : 'None of the Scribe\'s marks can move.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.won, this.turns, this.last]; },
    restore(s) { this.b = s[0].slice(); [, this.won, this.turns, this.last] = s; },
    // The value of the position for pl to move: a win counts for more the sooner it comes.
    look(pl, depth) {
      const r = this.result(pl); if (r) return r.winner < 0 ? 0 : (r.winner === pl ? 1 : -1) * (100 + depth);
      if (!depth) return 0;
      let best = -1e9;
      for (const m of this.legal(pl)) { const s = this.snapshot(); this.apply(m); best = Math.max(best, -this.look(1 - pl, depth - 1)); this.restore(s); }
      return best;
    },
    aiPlan(pl) {
      const ms = this.legal(pl); if (!ms.length) return [];
      const slip = { gentle: 0.45, fair: 0.15, sharp: 0 }[LEVEL.name] ?? 0.15;
      if (Math.random() < slip) return [ms[(Math.random() * ms.length) | 0]];
      const T = this.variant === 'three' ? nxSolve() : null; // a win as soon as can be, a loss as late
      const val = ms.map(m => { const s = this.snapshot(); this.apply(m); let v; if (T) { const t = T.get(nxKey(this.b, 1 - pl)) || 0; v = t ? -Math.sign(t) * (100 - Math.abs(t)) : 0; } else v = -this.look(1 - pl, 8); this.restore(s); return v; });
      const top = Math.max(...val), good = ms.filter((_, k) => val[k] === top);
      return [good[(Math.random() * good.length) | 0]];
    },
  };

  /* ------------------------------------------------------------ Shut the Box
   * A box of numbered tiles and two dice. Throw, then shut open tiles that add up to the throw, one at a time (left is
   * what is still to be shut). When nothing fits, the open tiles are your score for the round; the lowest total over
   * the rounds wins. sbValue is the exact expected score of a set of open tiles under perfect play. */
  const SB_ROUNDS = 3;
  const sbSum = mask => { let s = 0; for (let t = 1; mask >> (t - 1); t++) if (mask & (1 << (t - 1))) s += t; return s; };
  // Every set of open tiles that adds up to n, as masks.
  const sbSets = (mask, n) => { const out = []; const go = (t, left, got) => { if (!left) { out.push(got); return; } for (let k = t; k >= 1; k--) if (k <= left && (mask & (1 << (k - 1)))) go(k - 1, left - k, got | (1 << (k - 1))); }; go(12, n, 0); return out; };
  const sbOneDie = mask => mask < 64; // 7 and everything above it shut
  const sbMemo = new Map();
  function sbAfter(mask, dice) { // the expected score on throwing so many dice at these tiles
    let e = 0;
    for (let n = dice; n <= dice * 6; n++) { const p = dice === 1 ? 1 / 6 : (6 - Math.abs(7 - n)) / 36, sets = sbSets(mask, n); e += p * (sets.length ? Math.min(...sets.map(s => sbValue(mask ^ s))) : sbSum(mask)); }
    return e;
  }
  function sbValue(mask) { if (!mask) return 0; let v = sbMemo.get(mask); if (v === undefined) { v = sbAfter(mask, 2); if (sbOneDie(mask)) v = Math.min(v, sbAfter(mask, 1)); sbMemo.set(mask, v); } return v; }
  const SHUTBOX = {
    id: 'shutbox', name: 'Shut the Box', dice: false, first: 0, ROUNDS: SB_ROUNDS,
    variants: [{ id: 'nine', label: '1 to 9' }, { id: 'twelve', label: '1 to 12' }], variant: 'nine', variantLabel: 'Tiles',
    setVariant(id) { this.variant = id === 'twelve' ? 'twelve' : 'nine'; },
    rules: [
      'The box holds a row of tiles, 1 to 9, all standing open. On your turn throw the two dice and shut open tiles that add up to the throw: on a 9 you could shut the 9, or 4 and 5, or 1, 2 and 6.',
      'Keep throwing and shutting. Once 7, 8 and 9 are all shut you may throw one die instead of two.',
      'When no open tiles add up to your throw, your turn ends, and the tiles still open are added up as your score. Then the box is opened again for the other player.',
      'Shut every tile and you have shut the box, and score nothing. After three rounds each, the lowest total wins.',
      'The box of 1 to 12 (under Options) is the same game with three more tiles; there, one die may be thrown once 7 to 12 are shut.'
    ],
    source: 'Shut the Box as James Masters gives it in the Online Guide to Traditional Games and as the pub game is commonly played. Three rounds, and scoring by adding the open tiles (some read them off as one number), are the hall\'s choices.',
    get followPrompt() { return this.prompt0(); },
    get N() { return this.variant === 'twelve' ? 12 : 9; },
    init() { this.open = (1 << this.N) - 1; this.score = [0, 0]; this.rounds = [[], []]; this.toMove = 0; this.faces = [6, 5]; this.left = 0; this.over = null; },
    isOpen(t) { return !!(this.open & (1 << (t - 1))); },
    sets: sbSets, value: sbValue, sum: sbSum,
    prompt0() {
      const you = this.toMove === 0;
      if (this.left) return `${you ? 'Shut' : 'The Scribe shuts'} tiles that add up to ${this.left}.`;
      return `${you ? 'Throw the dice' : 'The Scribe throws'}. The open tiles add up to ${sbSum(this.open)}.`;
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (!this.left) return sbOneDie(this.open) ? [{ pl, kind: 'roll', dice: 2, label: 'Throw two dice' }, { pl, kind: 'roll', dice: 1, label: 'Throw one die' }] : [{ pl, kind: 'roll', dice: 2, label: 'Throw the dice' }];
      const can = sbSets(this.open, this.left).reduce((a, s) => a | s, 0), out = [];
      for (let t = 1; t <= this.N; t++) if (can & (1 << (t - 1))) out.push({ pl, kind: 'shut', t });
      return out;
    },
    apply(m) {
      const who = m.pl === 0 ? 'You' : 'The Scribe', s = m.pl === 0 ? '' : 's';
      if (m.kind === 'roll') {
        const faces = m.faces || Array.from({ length: m.dice }, () => 1 + ((Math.random() * 6) | 0));
        this.faces = faces.slice(); this.left = faces.reduce((a, b) => a + b, 0);
        const said = `${who} threw ${faces.length > 1 ? `${faces.join(' and ')}: ${this.left}` : faces[0]}.`;
        if (sbSets(this.open, this.left).length) return { note: m.pl === 0 ? '' : said, thrown: true, moveFacts: { faces: this.faces.slice() } };
        const left = sbSum(this.open); this.left = 0;
        return { note: `${said} No open tiles add up to that, so ${m.pl === 0 ? 'you score' : 'it scores'} ${left}.`, thrown: true, ended: this.endTurn(left), moveFacts: { faces: this.faces.slice() } };
      }
      this.open ^= 1 << (m.t - 1); this.left -= m.t;
      if (!this.open) return { note: `${who} shut${s} the box!`, shut: true, ended: this.endTurn(0) };
      return { note: m.pl === 0 || this.left ? '' : `The Scribe shuts ${m.t}.`, shut: true };
    },
    endTurn(pts) {
      const pl = this.toMove; this.score[pl] += pts; this.rounds[pl].push(pts); this.left = 0;
      this.open = (1 << this.N) - 1; this.toMove = 1 - pl;
      if (this.rounds[1].length === SB_ROUNDS && this.rounds[0].length === SB_ROUNDS) {
        const [a, b] = this.score;
        this.over = { winner: a < b ? 0 : b < a ? 1 : -1, title: a === b ? 'A tie' : undefined, text: `After ${SB_ROUNDS} rounds you have ${a} and the Scribe ${b}. The lower score wins.` };
      }
      return true;
    },
    passTurn() { return this.toMove; },
    result() { return this.over; },
    snapshot() { return JSON.stringify([this.open, this.score, this.rounds, this.toMove, this.faces, this.left, this.over]); },
    restore(s) { [this.open, this.score, this.rounds, this.toMove, this.faces, this.left, this.over] = JSON.parse(s); },
    /* Sharp shuts whatever leaves the lowest expected score, worked out exactly, and throws one die or two by the same
     * sums. Fair shuts the set with the biggest tile; Gentle shuts any set that fits. */
    aiPlan(pl) {
      const ms = this.legal(pl); if (!ms.length) return [];
      const lvl = LEVEL.name;
      if (!this.left) return [ms.length > 1 && (lvl === 'sharp' ? sbAfter(this.open, 1) < sbAfter(this.open, 2) : sbSum(this.open) <= 6) ? ms[1] : ms[0]];
      const sets = sbSets(this.open, this.left); let pick;
      if (lvl === 'gentle') pick = sets[(Math.random() * sets.length) | 0];
      else if (lvl === 'sharp') pick = sets.reduce((a, b) => (sbValue(this.open ^ b) < sbValue(this.open ^ a) ? b : a));
      else pick = sets.reduce((a, b) => (b > a ? b : a));
      const plan = []; for (let t = this.N; t >= 1; t--) if (pick & (1 << (t - 1))) plan.push({ pl, kind: 'shut', t });
      return plan;
    },
  };

  /* ------------------------------------------------------------ Roulette
   * Both players bet against the bank, on one cloth and one wheel. Each has a purse of twenty counters; after twelve
   * spins the fuller purse wins. A bet is { pl, spot, n }: spot is 'n17', or red, black, odd, even, low, high, d1-d3
   * (the dozens) or c1-c3 (the columns). */
  const RLT_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const RLT_ONE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const RLT_TWO = [0, 28, 9, 26, 30, 11, 7, 20, 32, 17, 5, 22, 34, 15, 3, 24, 36, 13, 1, 37, 27, 10, 25, 29, 12, 8, 19, 31, 18, 6, 21, 33, 16, 4, 23, 35, 14, 2]; // 37 stands for the double zero
  const RLT_NAME = { red: 'red', black: 'black', odd: 'odd', even: 'even', low: '1 to 18', high: '19 to 36', d1: 'the first dozen', d2: 'the second dozen', d3: 'the third dozen', c1: 'the first column', c2: 'the second column', c3: 'the third column' };
  const rltPays = spot => (spot[0] === 'n' ? 35 : /^[dc][123]$/.test(spot) ? 2 : 1);
  function rltWins(spot, n) {
    if (spot[0] === 'n') return +spot.slice(1) === n;
    if (n === 0 || n === 37) return false; // the zeros are the bank's
    switch (spot) {
      case 'red': return RLT_RED.has(n); case 'black': return !RLT_RED.has(n);
      case 'odd': return n % 2 === 1; case 'even': return n % 2 === 0; case 'low': return n <= 18; case 'high': return n >= 19;
      default: return spot[0] === 'd' ? Math.ceil(n / 12) === +spot[1] : (n - 1) % 3 + 1 === +spot[1];
    }
  }
  const ROULETTE = {
    id: 'roulette', name: 'Roulette', dice: false, first: 0, SPINS: 12, START: 20, RED: RLT_RED,
    variants: [{ id: 'one', label: 'One zero (Homburg, 1843)' }, { id: 'two', label: 'Zero and double zero (Paris, 1796)' }], variant: 'one', variantLabel: 'Wheel',
    setVariant(id) { this.variant = id === 'two' ? 'two' : 'one'; },
    rules: [
      'You and the Scribe each have twenty counters, and both bet against the bank. After twelve spins, whoever has more counters wins.',
      'Click a place on the cloth to put a counter there, and again to add another. Then say "No more bets": the Scribe bets, and the wheel is spun.',
      'A single number pays 35 to 1. A dozen (1 to 12, 13 to 24, 25 to 36) or a column of twelve pays 2 to 1. Red or black, odd or even, 1 to 18 or 19 to 36 pay 1 to 1.',
      'When the ball falls on zero every bet loses but one on the zero itself. That is the bank\'s whole advantage: with one zero it keeps one counter in 37 on average, and with two zeros one in 19.',
      'You may sit out a spin by placing nothing.'
    ],
    source: 'Roulette as it has been played since the Paris wheels of the 1790s; the single zero is François and Louis Blanc\'s, Homburg, 1843. Bets on two, three, four or six numbers at once are left out, and so is the French rule that gives back half an even bet on zero. Playing two purses against each other over twelve spins is the hall\'s.',
    get followPrompt() { return this.prompt0(); },
    get wheel() { return this.wheelOf(this.variant === 'two'); }, wheelOf: two => (two ? RLT_TWO : RLT_ONE),
    label: n => (n === 37 ? '00' : String(n)), wins: rltWins, pays: rltPays,
    colour: n => (n === 0 || n === 37 ? 'green' : RLT_RED.has(n) ? 'red' : 'black'),
    spots() { return this.spotsOf(this.variant === 'two'); },
    spotsOf(two) { const s = []; for (let n = 0; n <= 36; n++) s.push('n' + n); if (two) s.push('n37'); return s.concat(Object.keys(RLT_NAME)); },
    spotName(s) { return s[0] === 'n' ? this.label(+s.slice(1)) : RLT_NAME[s]; },
    init() { this.purse = [this.START, this.START]; this.bets = []; this.spin = 0; this.toMove = 0; this.pocket = -1; this.past = []; this.over = null; },
    staked(pl) { return this.bets.reduce((a, b) => a + (b.pl === pl ? b.n : 0), 0); },
    prompt0() { const n = this.staked(this.toMove); return n ? `${n} counter${n > 1 ? 's' : ''} on the cloth. Add more, or say "No more bets".` : 'Click the cloth to place a counter, on a number, a colour, a dozen or a column.'; },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      const out = this.purse[pl] ? this.spots().map(spot => ({ pl, kind: 'bet', spot, n: 1 })) : [];
      if (this.staked(pl)) out.push({ pl, kind: 'clear', label: 'Take them back' });
      out.push({ pl, kind: 'done', label: 'No more bets' });
      return out;
    },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'bet') {
        const n = Math.min(m.n || 1, this.purse[pl]), at = this.bets.find(b => b.pl === pl && b.spot === m.spot);
        if (at) at.n += n; else this.bets.push({ pl, spot: m.spot, n });
        this.purse[pl] -= n;
        return { note: pl === 0 ? '' : `The Scribe puts ${n} on ${this.spotName(m.spot)}.` };
      }
      if (m.kind === 'clear') { this.purse[pl] += this.staked(pl); this.bets = this.bets.filter(b => b.pl !== pl); return { note: '' }; }
      if (pl === 0) { this.toMove = 1; return { note: '' }; }
      // Both have bet: the wheel is spun.
      const pocket = m.pocket !== undefined ? m.pocket : this.wheel[(Math.random() * this.wheel.length) | 0], won = [0, 0], put = [this.staked(0), this.staked(1)];
      this.pocket = pocket; this.spin++; this.past.push(pocket); this.toMove = 0;
      const paid = this.bets.filter(b => rltWins(b.spot, pocket));
      for (const b of paid) won[b.pl] += b.n * (rltPays(b.spot) + 1);
      this.purse = this.purse.map((p, k) => p + won[k]); const lay = this.bets; this.bets = [];
      const net = k => won[k] - put[k], say = (k, who, w, l) => (!put[k] ? `${who} sat out.` : net(k) > 0 ? `${who} ${w} ${net(k)}.` : net(k) < 0 ? `${who} ${l} ${-net(k)}.` : `${who} ${k ? 'breaks' : 'break'} even.`);
      const c = this.colour(pocket);
      if (this.spin >= this.SPINS || !this.purse[0] || !this.purse[1]) {
        const [a, b] = this.purse;
        this.over = { winner: a > b ? 0 : b > a ? 1 : -1, title: a === b ? 'Even purses' : undefined, text: `After ${this.spin} spin${this.spin > 1 ? 's' : ''} you have ${a} counter${a === 1 ? '' : 's'} and the Scribe ${b}.` };
      }
      return { note: `${this.label(pocket)}${c === 'green' ? '' : ', ' + c}. ${say(0, 'You', 'win', 'lose')} ${say(1, 'The Scribe', 'wins', 'loses')}`, spun: { pocket, lay, paid }, moveFacts: { pocket } };
    },
    passTurn() { return this.toMove; },
    result() { return this.over; },
    snapshot() { return JSON.stringify([this.purse, this.bets, this.spin, this.toMove, this.pocket, this.past, this.over]); },
    restore(s) { [this.purse, this.bets, this.spin, this.toMove, this.pocket, this.past, this.over] = JSON.parse(s); },
    /* Every bet on the cloth loses to the bank at the same rate, so there is no clever place to put a counter: only how
     * much to risk. Sharp risks one while it is ahead, and near the end, when behind, bets just enough to pass you. */
    aiPlan(pl) {
      if (this.over || pl !== this.toMove) return [];
      const lvl = LEVEL.name, me = this.purse[pl], you = this.purse[1 - pl] + this.staked(1 - pl), left = this.SPINS - this.spin, pick = a => a[(Math.random() * a.length) | 0];
      const even = pick(['red', 'black', 'odd', 'even', 'low', 'high']), plan = [], bet = (spot, n) => { if (n > 0 && me) plan.push({ pl, kind: 'bet', spot, n: Math.min(n, me) }); };
      if (lvl === 'gentle') { bet(pick(this.spots()), 1 + ((Math.random() * 3) | 0)); }
      else if (lvl === 'sharp') { const gap = you - me; if (gap >= 0 && left <= 4) { if (gap + 1 <= me) bet(even, gap + 1); else bet(pick(['d1', 'd2', 'd3']), Math.min(me, Math.ceil((gap + 1) / 2))); } else bet(even, gap >= 0 ? 2 : 1); }
      else { bet(even, 2); if (me > 3 && Math.random() < 0.4) bet(pick(['d1', 'd2', 'd3', 'c1', 'c2', 'c3']), 1); }
      plan.push({ pl, kind: 'done', label: 'No more bets' });
      return plan;
    },
  };

  /* ------------------------------------------------------------ Lotto
   * The French loto ticket: three rows of nine, five numbers in a row, 1 to 90 by columns of ten. Numbers are drawn
   * from the bag by turns until one of them is on somebody's ticket; whoever has it covers it. First to cover a row,
   * or the whole ticket, wins. If both finish on the same number, both have won. */
  const LTO_LO = c => (c ? c * 10 : 1), LTO_HI = c => (c === 8 ? 90 : c * 10 + 9);
  const ltoShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function ltoTicket() { // three rows of nine: 0 for a blank; every column has one number at least
    for (;;) {
      const rows = [0, 1, 2].map(() => { const r = Array(9).fill(0); ltoShuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5).forEach(c => { r[c] = 1; }); return r; });
      if (rows[0].some((_, c) => !rows[0][c] && !rows[1][c] && !rows[2][c])) continue;
      for (let c = 0; c < 9; c++) { const at = [0, 1, 2].filter(r => rows[r][c]), pool = []; for (let n = LTO_LO(c); n <= LTO_HI(c); n++) pool.push(n); ltoShuffle(pool).slice(0, at.length).sort((a, b) => a - b).forEach((n, k) => { rows[at[k]][c] = n; }); }
      return rows;
    }
  }
  const LOTTO = {
    id: 'lotto', name: 'Lotto', dice: false, first: 0,
    variants: [{ id: 'row', label: 'First to a row' }, { id: 'full', label: 'First to a full ticket' }], variant: 'row', variantLabel: 'To win',
    setVariant(id) { this.variant = id === 'full' ? 'full' : 'row'; },
    rules: [
      'You and the Scribe each have a ticket: three rows of nine squares, with five numbers in every row. The first column holds 1 to 9, the next 10 to 19, and so on to 80 to 90.',
      'The bag holds the numbers 1 to 90. Take turns to draw. Numbers that nobody has are put aside, and drawing goes on until one comes up that is on a ticket.',
      'When your number is called, click it on your ticket to cover it with a counter. If you both have it, you both cover it.',
      'The first to cover all five numbers of a row wins. For a longer game choose the full ticket (under Options): all fifteen numbers. If you both finish on the same number, the game is shared.',
      'There is nothing to decide in lotto: it is pure luck, and the Scribe has no better chance than you at any level.'
    ],
    source: 'The French game Le Lotto of 1778 as Wikipedia\'s article on bingo gives it: tickets of three rows by nine columns, five numbers a row, 1 to 90. Taking turns at the bag, and drawing on past numbers nobody holds, are the hall\'s.',
    get followPrompt() { return this.prompt0(); },
    init() {
      this.ticket = [ltoTicket(), ltoTicket()]; this.covered = [[], []]; this.drawn = []; this.bag = ltoShuffle(Array.from({ length: 90 }, (_, i) => i + 1));
      this.caller = 0; this.toMove = 0; this.ball = 0; this.waits = []; this.over = null;
    },
    has(pl, n) { return this.ticket[pl].some(r => r.includes(n)); },
    at(pl, n) { for (let r = 0; r < 3; r++) { const c = this.ticket[pl][r].indexOf(n); if (n && c >= 0) return [r, c]; } return null; },
    toGo(pl) { const left = this.ticket[pl].map(r => r.filter(n => n && !this.covered[pl].includes(n)).length); return this.variant === 'full' ? left.reduce((a, b) => a + b, 0) : Math.min(...left); },
    prompt0() { return this.waits.length ? `${this.ball} is on your ticket. Click it to cover it.` : 'Draw a number from the bag.'; },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      return this.waits.length ? [{ pl, kind: 'cover', n: this.ball }] : [{ pl, kind: 'draw', label: 'Draw a number' }];
    },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'draw') {
        const balls = m.balls ? m.balls.slice() : [];
        if (!m.balls) for (;;) { const n = this.bag[this.drawn.length + balls.length]; balls.push(n); if (this.has(0, n) || this.has(1, n)) break; }
        this.drawn.push(...balls); this.ball = balls[balls.length - 1]; this.caller = 1 - pl;
        this.waits = [0, 1].filter(s => this.has(s, this.ball)); this.toMove = this.waits[0];
        const past = balls.slice(0, -1), whose = this.waits.length > 1 ? 'on both tickets' : this.waits[0] === 0 ? 'on your ticket' : 'on the Scribe\'s ticket';
        return { note: `${past.length ? `${past.slice(-4).join(', ')}: nobody has ${past.length > 1 ? 'those' : 'that'}. ` : ''}${this.ball} is ${whose}.`, balls, moveFacts: { balls } };
      }
      this.covered[pl].push(m.n); this.waits = this.waits.filter(s => s !== pl);
      this.toMove = this.waits.length ? this.waits[0] : this.caller;
      if (!this.waits.length) {
        const done = [0, 1].filter(s => !this.toGo(s)), what = this.variant === 'full' ? 'a full ticket' : 'a full row';
        if (done.length) this.over = { winner: done.length > 1 ? -1 : done[0], title: done.length > 1 ? 'A shared win' : undefined, text: done.length > 1 ? `${m.n} gives you both ${what}.` : `${done[0] === 0 ? 'You have' : 'The Scribe has'} ${what}, after ${this.drawn.length} numbers.` };
      }
      return { note: '' };
    },
    passTurn() { return this.toMove; },
    result() { return this.over; },
    snapshot() { return JSON.stringify([this.ticket, this.covered, this.drawn, this.bag, this.caller, this.toMove, this.ball, this.waits, this.over]); },
    restore(s) { [this.ticket, this.covered, this.drawn, this.bag, this.caller, this.toMove, this.ball, this.waits, this.over] = JSON.parse(s); },
    aiPlan(pl) { return this.legal(pl).slice(0, 1); },
  };
