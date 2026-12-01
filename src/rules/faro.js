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
