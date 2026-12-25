  /* ------------------------------------------------------------ Dice on a cloth: Craps, Crown and Anchor, Sic Bo
   * Two purses of twenty counters bet against the bank on one cloth, as at Roulette (classics.js). Both bet, then the
   * thrower throws. A bet is { pl, spot, n }. Each table gives its spots, how many dice it throws, and
   * profit(spot, faces, point): what one counter there wins (0 gives it back, -1 loses it), or null while it rides. */
  const STK_START = 20;
  function stkTable(T) {
    return Object.assign({
      dice: false, first: 0, ROUNDS: 12, START: STK_START, NDICE: 3,
      get followPrompt() { return this.prompt0(); },
      init() { this.purse = [STK_START, STK_START]; this.bets = []; this.round = 0; this.stage = 'bet'; this.toMove = 0; this.thrower = 0; this.point = 0; this.faces = this.REST.slice(); this.over = null; },
      staked(pl) { return this.bets.reduce((a, b) => a + (b.pl === pl ? b.n : 0), 0); },
      spotName(s) { return this.SPOTS[s]; },
      prompt0() {
        const n = this.staked(this.toMove);
        if (this.stage === 'throw') return this.point ? `The point is ${this.point}. Throw it again before a seven.` : 'Your throw: throw the dice.';
        return n ? `${n} counter${n > 1 ? 's' : ''} on the cloth. Add more, or say "No more bets".` : this.ask;
      },
      legal(pl) {
        if (this.over || pl !== this.toMove) return [];
        if (this.stage === 'throw') return [{ pl, kind: 'throw', label: 'Throw the dice' }];
        const out = this.purse[pl] ? Object.keys(this.SPOTS).map(spot => ({ pl, kind: 'bet', spot, n: 1 })) : [];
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
        if (m.kind === 'done') { if (pl === 0) this.toMove = 1; else { this.stage = 'throw'; this.toMove = this.thrower; } return { note: '' }; }
        const faces = m.faces ? m.faces.slice() : Array.from({ length: this.NDICE }, () => 1 + ((Math.random() * 6) | 0));
        this.faces = faces;
        const net = [0, 0], had = [this.staked(0), this.staked(1)], paid = [], lost = [], ride = [];
        for (const b of this.bets) {
          const p = this.profit(b.spot, faces, this.point);
          if (p === null) { ride.push(b); continue; }
          net[b.pl] += p * b.n; if (p >= 0) { this.purse[b.pl] += b.n * (p + 1); paid.push({ ...b, p }); } else lost.push(b);
        }
        this.bets = ride;
        const said = [0, 1].map(k => { const w = k ? 'The Scribe' : 'You', any = paid.concat(lost).some(b => b.pl === k); return !had[k] ? '' : !any ? '' : net[k] > 0 ? `${w} ${k ? 'wins' : 'win'} ${net[k]}.` : net[k] < 0 ? `${w} ${k ? 'loses' : 'lose'} ${-net[k]}.` : `${w} ${k ? 'breaks' : 'break'} even.`; }).filter(Boolean).join(' ');
        const words = this.settle(faces), on = this.point > 0; // settle: the table's own bookkeeping, and what the throw is called
        if (!on) {
          this.round++; this.stage = 'bet'; this.toMove = 0;
          const [a, b] = this.purse;
          if (this.round >= this.ROUNDS || !a || !b) this.over = { winner: a > b ? 0 : b > a ? 1 : -1, title: a === b ? 'Even purses' : undefined, text: `After ${this.round} ${this.round > 1 ? this.rounds : this.rounds.replace(/s$/, '')} you have ${a} counter${a === 1 ? '' : 's'} and the Scribe ${b}.` };
        }
        return { note: `${words}${said ? ' ' + said : ''}`, thrown: { by: pl, faces, paid, lost }, moveFacts: { faces } };
      },
      settle(faces) { this.thrower = 1 - this.thrower; return this.call(faces); },
      passTurn() { return this.toMove; },
      result() { return this.over; },
      snapshot() { return JSON.stringify([this.purse, this.bets, this.round, this.stage, this.toMove, this.thrower, this.point, this.faces, this.over]); },
      restore(s) { [this.purse, this.bets, this.round, this.stage, this.toMove, this.thrower, this.point, this.faces, this.over] = JSON.parse(s); },
      /* Sharp keeps to the bets that lose least to the bank (safe), one counter while it is ahead; near the end, when
       * behind, it bets just enough to pass you. Fair mixes in a longer shot now and then; Gentle bets anywhere. */
      aiPlan(pl) {
        if (this.over || pl !== this.toMove) return [];
        if (this.stage === 'throw') return this.legal(pl);
        const lvl = LEVEL.name, me = this.purse[pl], you = this.purse[1 - pl] + this.staked(1 - pl), left = this.ROUNDS - this.round, pick = a => a[(Math.random() * a.length) | 0], all = Object.keys(this.SPOTS), plan = [];
        let has = me; const bet = (spot, n) => { n = Math.min(n, has); if (n > 0) { plan.push({ pl, kind: 'bet', spot, n }); has -= n; } };
        if (lvl === 'gentle') bet(pick(all), 1 + ((Math.random() * 4) | 0));
        else if (lvl === 'sharp') { const gap = you - me; bet(pick(this.safe), gap >= 0 && left <= 4 ? Math.min(me, gap + 1) : gap >= 0 ? 2 : 1); }
        else { bet(pick(this.safe), Math.random() < 0.5 ? 1 : 2); if (me > 3 && Math.random() < 0.25) bet(pick(all), 1); }
        plan.push({ pl, kind: 'done', label: 'No more bets' });
        return plan;
      },
    }, T);
  }
  const stkMany = (faces, n) => faces.filter(f => f === n).length, stkSum = faces => faces.reduce((a, b) => a + b, 0);

  /* Crown and Anchor. The dice carry 1 heart, 2 crown, 3 diamond, 4 spade, 5 anchor, 6 club. */
  const CRN_SIGN = ['', 'heart', 'crown', 'diamond', 'spade', 'anchor', 'club'], CRN_SAY = ['', 'jam tart', 'sergeant-major', 'curse', 'shovel', 'mud-hook', 'shamrock'];
  const CROWN = stkTable({
    id: 'crown', name: 'Crown and Anchor', REST: [2, 5, 1], rounds: 'throws', SIGN: CRN_SIGN,
    SPOTS: Object.fromEntries(CRN_SIGN.slice(1).map(s => [s, `the ${s}`])), safe: CRN_SIGN.slice(1),
    ask: 'Click a sign on the cloth to put a counter on it.',
    rules: [
      'You and the Scribe each have twenty counters, and both bet against the bank. After twelve throws, whoever has more counters wins.',
      'The cloth has six signs: heart, crown, diamond, spade, anchor and club. Put counters on as many as you like, then say "No more bets". The Scribe bets too, and you take turns to throw.',
      'Three dice are thrown, each with the six signs on its faces. If your sign comes up once you win what you staked; twice, double; three times, treble. If it does not come up, you lose the stake.',
      'It sounds like an even game, and it is not: out of every 216 counters staked the bank keeps 17 on average, nearly eight in a hundred. Every sign is as good as any other.'
    ],
    source: 'Crown and Anchor as it is commonly played, paying one, two or three to one. Two purses against each other over twelve throws, and taking turns to throw, are the hall\'s; in the old game the banker threw. The callers\' names for the signs are from soldiers\' accounts of the First World War.',
    profit(spot, faces) { return stkMany(faces, CRN_SIGN.indexOf(spot)) || -1; },
    call(faces) { const w = faces.map(f => CRN_SAY[f]); return `${w[0][0].toUpperCase() + w[0].slice(1)}, ${w[1]} and ${w[2]}.`; },
  });

  /* Sic Bo, with the odds that Wikipedia gives for the United Kingdom. */
  const SCB_TOTAL = { 4: 60, 5: 30, 6: 18, 7: 12, 8: 8, 9: 7, 10: 6, 11: 6, 12: 7, 13: 8, 14: 12, 15: 18, 16: 30, 17: 60 };
  const SICBO = stkTable({
    id: 'sicbo', name: 'Sic Bo', REST: [3, 4, 6], rounds: 'throws', TOTAL: SCB_TOTAL,
    SPOTS: Object.assign({ small: 'Small', big: 'Big', any: 'any triple' }, ...[1, 2, 3, 4, 5, 6].map(n => ({ ['d' + n]: `a pair of ${n}s`, ['t' + n]: `three ${n}s`, ['s' + n]: `the ${n}` })), ...Object.keys(SCB_TOTAL).map(n => ({ ['n' + n]: `a total of ${n}` }))),
    safe: ['small', 'big'],
    ask: 'Click the cloth to place a counter: Big or Small, a number, a pair, a triple or a total.',
    rules: [
      'You and the Scribe each have twenty counters, and both bet against the bank. After twelve throws, whoever has more counters wins.',
      'Three dice are thrown. Small (a total of 4 to 10) and Big (11 to 17) pay 1 to 1, but both lose when all three dice match.',
      'A single number pays 1 to 1 if it comes up once, 2 to 1 for twice and 3 to 1 for three times. A pair pays 10 to 1. Any triple pays 30 to 1, and a triple of your own number 180 to 1.',
      'You can also bet on the exact total: from 6 to 1 on 10 or 11 up to 60 to 1 on 4 or 17. The odds are printed on the cloth.',
      'Big and Small are the bets to make: the bank keeps under three counters in a hundred there, and up to eighteen on the long shots.'
    ],
    source: 'Sic Bo with the odds Wikipedia gives for the United Kingdom; Macau pays less on most of the long shots. Bets on two given numbers together, and on odd or even, are left out. Two purses against each other over twelve throws, and taking turns to throw, are the hall\'s.',
    profit(spot, faces) {
      const sum = stkSum(faces), tri = faces[0] === faces[1] && faces[1] === faces[2], n = +spot.slice(1);
      switch (spot) { case 'small': return !tri && sum <= 10 ? 1 : -1; case 'big': return !tri && sum >= 11 ? 1 : -1; case 'any': return tri ? 30 : -1; }
      const c = stkMany(faces, n);
      return spot[0] === 'n' ? (sum === n ? SCB_TOTAL[n] : -1) : spot[0] === 's' ? c || -1 : spot[0] === 'd' ? (c >= 2 ? 10 : -1) : c === 3 ? 180 : -1;
    },
    call(faces) { const s = stkSum(faces), tri = faces[0] === faces[1] && faces[1] === faces[2]; return `${faces.join(', ')}: ${s}, ${tri ? 'a triple' : s <= 10 ? 'Small' : 'Big'}.`; },
  });

  /* Craps. The line bets ride until the point is made or a seven comes; the others are settled by the first throw. */
  const CRAPS = stkTable({
    id: 'craps', name: 'Craps', NDICE: 2, REST: [3, 4], ROUNDS: 10, rounds: 'games',
    SPOTS: { pass: 'Pass', dont: 'Don\'t Pass', field: 'the Field', seven: 'any seven', craps: 'any craps' }, safe: ['pass', 'dont'],
    ask: 'Bet with the thrower on Pass, or against on Don\'t Pass. The other bets are on the first throw only.',
    rules: [
      'You and the Scribe each have twenty counters, and both bet against the bank. After ten games, whoever has more counters wins.',
      'The first throw of two dice: 7 or 11 is a natural, and Pass wins. 2, 3 or 12 is craps, and Pass loses. Any other total becomes the point.',
      'Then the thrower goes on until the point comes again, and Pass wins, or a seven comes first, and Pass loses. The bets wait on the cloth until then.',
      'Don\'t Pass is the other side of the bet, except that 12 on the first throw only gives it back. Both pay 1 to 1.',
      'Three more bets are settled by the first throw: the Field (2, 3, 4, 9, 10, 11 or 12) pays 1 to 1, and 2 to 1 on 2 or 12; any seven pays 4 to 1; any craps (2, 3 or 12) pays 7 to 1.',
      'The thrower keeps the dice until a seven beats the point; then they pass to the other player. Pass and Don\'t Pass lose least to the bank, about seven counters in five hundred.'
    ],
    source: 'Bank craps as American casinos play it, with John H. Winn\'s Don\'t Pass (12 barred). Come bets, odds behind the line and the bets on single points are left out. Two purses against each other over ten games are the hall\'s.',
    profit(spot, faces, point) {
      const s = stkSum(faces);
      if (spot === 'field') return s === 2 || s === 12 ? 2 : [3, 4, 9, 10, 11].includes(s) ? 1 : -1;
      if (spot === 'seven') return s === 7 ? 4 : -1;
      if (spot === 'craps') return s === 2 || s === 3 || s === 12 ? 7 : -1;
      const pass = spot === 'pass';
      if (point) return s === point ? (pass ? 1 : -1) : s === 7 ? (pass ? -1 : 1) : null;
      if (s === 7 || s === 11) return pass ? 1 : -1;
      if (s === 2 || s === 3) return pass ? -1 : 1;
      return s === 12 ? (pass ? -1 : 0) : null;
    },
    settle(faces) {
      const s = stkSum(faces), said = `${faces.join(' and ')}: ${s}`;
      if (this.point) {
        const p = this.point;
        if (s === p) { this.point = 0; return `${said}. The point is made.`; }
        if (s === 7) { this.point = 0; this.thrower = 1 - this.thrower; return `${said}, seven out. The dice pass.`; }
        return `${said}.`;
      }
      if (s === 7 || s === 11) return `${said}, a natural.`;
      if (s === 2 || s === 3 || s === 12) return `${said}, craps.`;
      this.point = this.bets.length ? s : 0; // with nothing riding on the line there is nothing to play for
      return `${said}. ${this.point ? 'That is the point.' : 'Nobody is on the line, so the game ends there.'}`;
    },
  });

  /* ------------------------------------------------------------ Pig
   * One die. Throw as often as you like and add up; a one loses the turn's points, holding banks them. pgSolve works
   * out the chance of winning from every position (Neller and Presser's analysis of 2004): W[i][j] is the chance for
   * the player to move, with i banked against j, at the start of a turn. */
  const pgTables = {};
  function pgTurn(W, T, i, j) { // the best a turn from (i, j) can do, given W at every other pair; R[k] with k thrown so far
    const lose = 1 - W[j][i], R = Array(T - i + 7).fill(1); // k at or past what is needed: hold and win
    for (let k = T - i - 1; k >= 0; k--) { const roll = (lose + R[k + 2] + R[k + 3] + R[k + 4] + R[k + 5] + R[k + 6]) / 6; R[k] = k ? Math.max(roll, 1 - W[j][i + k]) : roll; }
    return R;
  }
  function pgSolve(T) {
    if (pgTables[T]) return pgTables[T];
    const W = Array.from({ length: T }, () => new Float64Array(T).fill(0.5));
    for (let s = 2 * T - 2; s >= 0; s--) for (let i = Math.max(0, s - T + 1); i <= s - i; i++) {
      const j = s - i;
      for (let n = 0; n < 60; n++) { const a = pgTurn(W, T, i, j)[0], d = Math.abs(a - W[i][j]); W[i][j] = a; const b = pgTurn(W, T, j, i)[0], e = Math.abs(b - W[j][i]); W[j][i] = b; if (d + e < 1e-10) break; }
    }
    return (pgTables[T] = W);
  }
  const PIG = {
    id: 'pig', name: 'Pig', dice: false, first: 0,
    variants: [{ id: '100', label: 'To 100' }, { id: '50', label: 'To 50' }], variant: '100', variantLabel: 'Race',
    setVariant(id) { this.variant = id === '50' ? '50' : '100'; },
    rules: [
      'Be the first to 100. On your turn throw the die as often as you like, and add up what you throw.',
      'Hold whenever you want to stop: your points for the turn are banked, and your pig moves up to them. Then it is the Scribe\'s turn.',
      'But throw a one and your turn is over, with nothing for it. What you had banked before is safe.',
      'Holding at twenty or so is a good rule of thumb, since past that a throw risks more than it can win. Late in the race, be braver if you are behind.',
      'A race to 50 (under Options) is a shorter game.'
    ],
    source: 'Pig with one die as John Scarne gave it in Scarne on Dice (1945). The Scribe at Sharp plays the best game there is, worked out by the method Todd Neller and Clifton Presser published in 2004.',
    get followPrompt() { return this.prompt0(); },
    get T() { return +this.variant; },
    init() { this.score = [0, 0]; this.turn = 0; this.toMove = 0; this.face = 6; this.over = null; },
    solve: pgSolve,
    prompt0() { return this.turn ? `${this.turn} this turn. Throw again, or hold?` : 'Throw the die.'; },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      return this.turn ? [{ pl, kind: 'roll', label: 'Throw' }, { pl, kind: 'hold', label: `Hold, and bank ${this.turn}` }] : [{ pl, kind: 'roll', label: 'Throw' }];
    },
    apply(m) {
      const pl = m.pl, who = pl === 0 ? 'You' : 'The Scribe', s = pl === 0 ? '' : 's';
      if (m.kind === 'hold') {
        const n = this.turn; this.score[pl] += n; this.turn = 0; this.toMove = 1 - pl;
        if (this.score[pl] >= this.T) this.over = { winner: pl, text: `${pl === 0 ? 'Your pig is' : 'The Scribe\'s pig is'} home, with ${this.score[pl]} against ${this.score[1 - pl]}.` };
        return { note: `${who} hold${s}, and bank${s} ${n}.`, held: true };
      }
      const f = m.face || 1 + ((Math.random() * 6) | 0); this.face = f;
      if (f === 1) { const lost = this.turn; this.turn = 0; this.toMove = 1 - pl; return { note: `A one! ${who} lose${s} ${lost ? `the ${lost}` : 'the turn'}.`, moveFacts: { face: f } }; }
      this.turn += f; return { note: pl === 0 ? '' : `The Scribe throws ${f}: ${this.turn} this turn.`, moveFacts: { face: f } };
    },
    passTurn() { return this.toMove; },
    result() { return this.over; },
    snapshot() { return JSON.stringify([this.score, this.turn, this.toMove, this.face, this.over]); },
    restore(s) { [this.score, this.turn, this.toMove, this.face, this.over] = JSON.parse(s); },
    shouldHold(pl) { // the best move, worked out exactly
      const i = this.score[pl], j = this.score[1 - pl], k = this.turn; if (!k) return false; if (i + k >= this.T) return true;
      const W = pgSolve(this.T), R = pgTurn(W, this.T, i, j); return 1 - W[j][i + k] >= (1 - W[j][i] + R[k + 2] + R[k + 3] + R[k + 4] + R[k + 5] + R[k + 6]) / 6;
    },
    aiPlan(pl) {
      const ms = this.legal(pl); if (ms.length < 2) return ms;
      const lvl = LEVEL.name, home = this.score[pl] + this.turn >= this.T;
      const hold = home || (lvl === 'sharp' ? this.shouldHold(pl) : lvl === 'fair' ? this.turn >= 20 : this.turn >= 8 + ((Math.random() * 5) | 0));
      return [ms[hold ? 1 : 0]];
    },
  };

  /* ------------------------------------------------------------ Baccarat, chemin de fer
   * For two: one holds the bank and stakes, the other plays against it. Two cards each, a third on request, and the
   * last figure of the total counts. third[pl] is a third card, dealt face up (-1 for none); shown is set once the
   * hands are laid down, and they stay down until the next deal. */
  const bccVal = c => { const r = c % 13 + 1; return r > 9 ? 0 : r }, BCC_COUPS = 16;
  const BACCARAT = {
    id: 'baccarat', name: 'Baccarat', dice: false, cardName: vtName, first: 0, COUPS: BCC_COUPS, START: STK_START, val: bccVal, handWord: 'hand',
    rules: [
      'This is chemin de fer, the game for two. You each have twenty counters, and you hold the bank first. The banker stakes 1, 2 or 5, and the other player puts up as much.',
      'You get two cards each. Aces count one, tens and court cards nothing, the rest their number, and only the last figure of the total matters: a seven and an eight make fifteen, which is 5. Nine is the best hand.',
      'If either hand is 8 or 9 it is a natural, and both are laid down at once.',
      'Otherwise the player against the bank goes first. On 0 to 4 you must take a third card and on 6 or 7 you must stand; on 5 you may do either. The third card is dealt face up.',
      'Then the banker, who has seen what the other did, takes a third card or stands as they like. The higher hand takes the stakes; equal hands take nothing.',
      'The bank passes when the banker loses. The deals run on through the pack until it is low, and then it is shuffled. After sixteen deals, or when a purse is empty, the fuller purse wins.'
    ],
    source: 'Baccarat chemin de fer as a game for two, by the rules Ethier and Lee set out (The evolution of the game of baccarat, 2013). It is played here with one pack, shuffled when it runs low, where a casino uses six. Stakes of 1, 2 or 5, and sixteen deals, are the hall\'s. In punto banco, the casino game of today, nobody chooses anything after the bet.',
    get followPrompt() { return this.prompt0(this.toMove); },
    init() { this.purse = [STK_START, STK_START]; this.bank = 0; this.toMove = 0; this.stage = 'stake'; this.stake = 0; this.coup = 0; this.hands = [[], []]; this.third = [-1, -1]; this.stock = this.shuffled(); this.used = []; this.packNo = 1; this.shown = true; this.over = null; },
    shuffled() { const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; },
    total(pl) { return (this.hands[pl].reduce((a, c) => a + bccVal(c), 0) + (this.third[pl] >= 0 ? bccVal(this.third[pl]) : 0)) % 10; },
    prompt0(me = 0) {
      if (this.stage === 'stake') return 'You hold the bank. Choose your stake.';
      const t = this.total(me);
      if (this.stage === 'punter') return t <= 4 ? `You have ${t}, so you must take a card.` : t === 5 ? 'You have 5. Take a card, or stand?' : `You have ${t}, so you must stand.`;
      return `You have ${t}. ${this.third[1 - me] >= 0 ? `The other hand took the ${vtName(this.third[1 - me])}.` : 'The other hand stood.'} Take a card, or stand?`;
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'stake') { const top = Math.min(...this.purse), s = [1, 2, 5].filter(n => n <= top); return s.map(n => ({ pl, kind: 'stake', n, label: `Stake ${n}` })); }
      const t = this.total(pl), draw = { pl, kind: 'draw', label: 'Take a card' }, stand = { pl, kind: 'stand', label: 'Stand' };
      return this.stage === 'punter' && t <= 4 ? [draw] : this.stage === 'punter' && t >= 6 ? [stand] : [draw, stand];
    },
    apply(m) {
      const pl = m.pl, who = pl === 0 ? 'You' : 'The Scribe', s = pl === 0 ? '' : 's';
      if (m.kind === 'stake') {
        this.stake = m.n; this.coup++; this.shown = false; this.used.push(...this.hands[0], ...this.hands[1], ...this.third.filter(c => c >= 0)); this.third = [-1, -1];
        if (this.stock.length < 12) { this.stock = this.shuffled(); this.used = []; this.packNo++; } // the pack runs on from deal to deal, and is shuffled when it is low
        const d = this.stock; this.hands = [[d.pop(), d.pop()], [d.pop(), d.pop()]]; this.stage = 'punter'; this.toMove = 1 - this.bank;
        const said = `${who} stake${s} ${m.n}.`;
        if (this.total(0) >= 8 || this.total(1) >= 8) return this.settle(`${said} A natural: the hands go down.`, [{ type: 'deal' }]);
        return { note: said, events: [{ type: 'deal' }] };
      }
      if (m.kind === 'draw') this.third[pl] = this.stock.pop();
      const said = m.kind === 'draw' ? `${who} take${s} the ${vtName(this.third[pl])}.` : `${who} stand${s}.`, ev = [{ type: 'third', pl }];
      if (this.stage === 'punter') { this.stage = 'bank'; this.toMove = this.bank; return { note: said, events: ev }; }
      return this.settle(said, ev);
    },
    settle(said, events) {
      const t = [this.total(0), this.total(1)], n = this.stake, w = t[0] > t[1] ? 0 : t[1] > t[0] ? 1 : -1; this.shown = true; this.stage = 'stake';
      let note = `${said} ${t[0]} against ${t[1]}: `;
      if (w < 0) note += 'equal hands, and nobody wins.';
      else { this.purse[w] += n; this.purse[1 - w] -= n; note += w === 0 ? `you win ${n}.` : `the Scribe wins ${n}.`; if (w !== this.bank) { this.bank = w; note += w === 0 ? ' The bank passes to you.' : ' The bank passes to the Scribe.'; } }
      this.toMove = this.bank; const [a, b] = this.purse;
      if (this.coup >= BCC_COUPS || !a || !b) this.over = { winner: a > b ? 0 : b > a ? 1 : -1, title: a === b ? 'Even purses' : undefined, text: `After ${this.coup} deal${this.coup > 1 ? 's' : ''} you have ${a} counter${a === 1 ? '' : 's'} and the Scribe ${b}.` };
      return { note, events: events.concat([{ type: 'show' }]) };
    },
    passTurn() { return this.toMove; },
    result() { return this.over; },
    // The banker's gain, for one counter, by drawing or by standing: every hand the other player can hold after what
    // they did, weighed by how likely it is (they are taken to draw on 5 nine times in eleven, the best mixture).
    bankGain(pl) {
      const mine = this.hands[pl], c3 = this.third[1 - pl], seen = new Set(mine.concat(c3 >= 0 ? [c3] : [], this.used)), rest = Array.from({ length: 52 }, (_, i) => i).filter(c => !seen.has(c)), me = this.total(pl), out = [0, 0]; let all = 0;
      for (let i = 0; i < rest.length; i++) for (let j = 0; j < i; j++) {
        const t = (bccVal(rest[i]) + bccVal(rest[j])) % 10, w = c3 >= 0 ? (t < 5 ? 1 : t === 5 ? 9 / 11 : 0) : t === 5 ? 2 / 11 : t === 6 || t === 7 ? 1 : 0; if (!w) continue;
        const his = (t + (c3 >= 0 ? bccVal(c3) : 0)) % 10; all += w; out[1] += w * Math.sign(me - his);
        const n = Array(10).fill(0); for (const c of rest) n[bccVal(c)]++; n[bccVal(rest[i])]--; n[bccVal(rest[j])]--;
        for (let v = 0; v < 10; v++) out[0] += w * n[v] / (rest.length - 2) * Math.sign((me + v) % 10 - his);
      }
      return { draw: out[0] / all, stand: out[1] / all };
    },
    // The Scribe looks only at its own hand, at what lies face up, and at the cards already played from the pack.
    aiPlan(pl) {
      const ms = this.legal(pl); if (!ms.length) return []; const lvl = LEVEL.name;
      if (this.stage === 'stake') { // the banker has a little the better of it, so Sharp stakes well, unless it is ahead near the end
        const gap = this.purse[1 - pl] - this.purse[pl], left = BCC_COUPS - this.coup;
        return [lvl === 'gentle' ? ms[(Math.random() * ms.length) | 0] : lvl === 'sharp' ? (gap < 0 && left < 5 ? ms[0] : ms[ms.length - 1]) : ms[Math.min(1, ms.length - 1)]];
      }
      if (ms.length < 2) return ms;
      if (this.stage === 'punter') return [ms[Math.random() < (lvl === 'sharp' ? 9 / 11 : 0.5) ? 0 : 1]];
      if (lvl === 'sharp') { const g = this.bankGain(pl); return [ms[g.draw > g.stand ? 0 : 1]]; }
      const t = this.total(pl), draw = lvl === 'fair' ? t <= 5 : Math.random() < 0.25 ? t > 4 : t <= 4;
      return [ms[draw ? 0 : 1]];
    },
  };
