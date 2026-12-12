  /* ------------------------------------------------------------------ Poker
   * Draw poker as American players had it by the 1870s: a French pack of 52, five cards each, a round of betting,
   * a draw, a second round and the showdown. Three to six players, four by default (0 you, South; 1 West;
   * 2 North; 3 East; roundNames for other counts); play goes to the left. Cards are suit * 13 + rank (rank 0 the
   * ace, which is high, and also low in a straight to the five). Spades, hearts, diamonds, clubs.
   *
   * Chips: everyone antes 1 a deal; bets and raises are 2 before the draw and 4 after, at most three raises a
   * round. A player who cannot cover a bet may call with what they have left, and side pots are made at the end. */
  const PK_SEAT = ['You', 'West', 'North', 'East'];
  const PK_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PK_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const PK_PLURAL = ['', '', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'jacks', 'queens', 'kings', 'aces'];
  const PK_ONE = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'];
  const PK_HANDS = ['high card', 'one pair', 'two pairs', 'threes', 'a straight', 'a flush', 'a full house', 'fours', 'a straight flush'];
  const pkSuit = c => (c / 13) | 0, pkVal = c => (c % 13 === 0 ? 14 : (c % 13) + 1);
  const pkName = c => `${PK_RANK[c % 13]} of ${PK_SUIT[pkSuit(c)]}`;
  const pkShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // A hand of five as one number: its kind (0 high card ... 8 a straight flush), then the values that break ties.
  function pkParts(cards) {
    const v = cards.map(pkVal).sort((a, b) => b - a), s = cards.map(pkSuit), cnt = new Map();
    v.forEach(x => cnt.set(x, (cnt.get(x) || 0) + 1));
    const g = [...cnt].sort((a, b) => b[1] - a[1] || b[0] - a[0]), flush = s.every(x => x === s[0]), u = g.map(x => x[0]);
    let straight = 0;
    if (g.length === 5) { if (v[0] - v[4] === 4) straight = v[0]; else if (v[0] === 14 && v[1] === 5) straight = 5; }
    if (straight && flush) return [8, straight];
    if (g[0][1] === 4) return [7, ...u];
    if (g[0][1] === 3 && g[1][1] === 2) return [6, ...u];
    if (flush) return [5, ...v];
    if (straight) return [4, straight];
    if (g[0][1] === 3) return [3, ...u];
    if (g[0][1] === 2 && g[1][1] === 2) return [2, ...u];
    if (g[0][1] === 2) return [1, ...u];
    return [0, ...v];
  }
  const pkScore = cards => { const p = pkParts(cards); let x = 0; for (let i = 0; i < 6; i++) x = x * 15 + (p[i] || 0); return x; };
  // A hand in words: "a pair of kings", "two pairs, jacks and fours", "a flush, ace high".
  function pkSay(cards) {
    const [k, a, b] = pkParts(cards);
    return [`${PK_ONE[a]} high`, `a pair of ${PK_PLURAL[a]}`, `two pairs, ${PK_PLURAL[a]} and ${PK_PLURAL[b]}`, `three ${PK_PLURAL[a]}`, `a straight to the ${PK_ONE[a]}`,
      `a flush, ${PK_ONE[a]} high`, `a full house, ${PK_PLURAL[a]} on ${PK_PLURAL[b]}`, `four ${PK_PLURAL[a]}`, a === 14 ? 'a royal flush' : `a straight flush to the ${PK_ONE[a]}`][k];
  }
  /* Which cards to keep at the draw: a made hand stands pat; threes keep three, two pairs four, a pair two; four
   * to a flush, or four in a row open at both ends, keep the four; otherwise the two highest. At most three are
   * thrown, so at least two are kept (or, with Draw up to five, an ace alone is kept and the rest thrown). */
  function pkKeep(h, max = 3) {
    const [k] = pkParts(h), byVal = new Map();
    if (k >= 4) return h.slice();
    h.forEach(c => { const v = pkVal(c); if (!byVal.has(v)) byVal.set(v, []); byVal.get(v).push(c); });
    if (k >= 1) return h.filter(c => byVal.get(pkVal(c)).length > 1);
    for (let su = 0; su < 4; su++) { const f = h.filter(c => pkSuit(c) === su); if (f.length === 4) return f; }
    const vs = h.map(pkVal);
    for (const c of h) { // four in a row without this card, open at both ends
      const rest = vs.filter((x, i) => h[i] !== c).sort((a, b) => a - b);
      if (rest[3] - rest[0] === 3 && new Set(rest).size === 4 && rest[0] > 2 && rest[3] < 14) return h.filter(x => x !== c);
    }
    // Nothing: the two highest; or, where up to five may be drawn, an ace alone (or nothing at all).
    if (max > 3) return h.filter(c => pkVal(c) === 14).slice(0, 1);
    return h.slice().sort((a, b) => pkVal(b) - pkVal(a)).slice(0, 2);
  }
  const POKER = {
    id: 'poker', name: 'Poker', dice: false, cardName: pkName, seats: 4, seatCounts: [3, 4, 5, 6], seatsDefault: 4, handWord: 'hand',
    get SEATS() { return this.seats === 4 ? PK_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: PK_SUIT, HANDS: PK_HANDS,
    score: pkScore, say: pkSay, keep: pkKeep,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: '12', label: 'Twelve deals' }, { id: '24', label: 'Twenty-four deals' }], variant: '12', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '24' ? '24' : '12'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    ANTE: 1, RAISES: 3, PURSE: 50,
    // The hall's limits, and the two that can be changed under Options.
    toggles: [{ id: 'draw5', label: 'Draw up to five', default: false }, { id: 'big', label: 'Bets of 5 and 10', default: false }], drawMax: 3, bigBets: false,
    setToggle(id, on) { if (id === 'draw5') this.drawMax = on ? 5 : 3; if (id === 'big') this.bigBets = !!on; },
    get SIZES() { return this.bigBets ? [5, 10] : [2, 4]; },
    rules: [
      'Each player starts with 50 chips and antes 1 into the pot before every deal. Five cards each, face down.',
      'The first round of betting begins at the dealer\'s left. Check while nobody has bet, or bet 2; after a bet, fold, call it, or raise by 2. At most three raises a round. A player who cannot cover a bet may call with all they have left. (With Bets of 5 and 10 on, under Options, the bets are 5 here and 10 after the draw.)',
      'Then the draw: in turn, each player still in throws away up to three cards (five, with Draw up to five on) and is dealt as many new ones. Click the cards to throw, then Draw; or Stand pat.',
      'A second round of betting, now in 4s. Then the showdown: the best hand wins the pot. If everyone else folds, the last player in takes it without showing.',
      'The hands, best first: a straight flush, fours, a full house, a flush, a straight (the ace high or low), threes, two pairs, one pair, the highest card. Suits are all equal; a tie splits the pot.',
      'After twelve deals (or twenty-four), or when one player has every chip, the most chips wins.'
    ],
    source: 'Draw poker as the American Hoyle of 1875 and R. F. Foster\'s Practical Poker (1905) give it, with Wikipedia and David Parlett\'s pagat.com for its history. Everyone antes, the bets are fixed at 2 and 4 with three raises a round, and the draw is at most three cards: those are the hall\'s choices, from among the many limits players set, and the draw and the bets can be changed under Options.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.purse = Array(this.n).fill(this.PURSE); this.dealNo = 0; this.dealer = this.n - 1;
      this.over = null; this.decided = null; this.notes = []; this.deal();
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    deal() {
      const n = this.n;
      this.dealNo++;
      do this.dealer = (this.dealer + 1) % n; while (!this.purse[this.dealer]);
      this.out = this.purse.map(p => p <= 0); // no chips: out of the game
      this.folded = this.out.slice(); this.put = Array(n).fill(0); this.drew = Array(n).fill(-1);
      this.stock = pkShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.hands = this.seatList().map(() => []); this.discards = this.seatList().map(() => []);
      for (let k = 0; k < 5; k++) for (const s of this.order()) if (!this.out[s]) this.hands[s].push(this.stock.pop());
      for (const s of this.seatList()) if (!this.out[s]) { const a = Math.min(this.ANTE, this.purse[s]); this.purse[s] -= a; this.put[s] += a; }
      this.sortAll(); this.shown = []; this.marked = []; this.notes = []; this.won = [];
      this.stage = 'bet1'; this.startRound();
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => pkVal(b) - pkVal(a) || a - b)); },
    // The seats from the dealer's left round to the dealer.
    order() { return Array.from({ length: this.n }, (_, k) => (this.dealer + 1 + k) % this.n); },
    inHand(s) { return !this.out[s] && !this.folded[s]; },
    canAct(s) { return this.inHand(s) && this.purse[s] > 0; },
    get pot() { return this.put.reduce((a, b) => a + b, 0); },
    get size() { return this.SIZES[this.stage === 'bet2' ? 1 : 0]; },
    startRound() {
      this.bet = Array(this.n).fill(0); this.toCall = 0; this.raises = 0; this.acted = Array(this.n).fill(false);
      const first = this.order().find(s => this.canAct(s));
      // Nobody left to bet against (all but one are all in): the round is skipped.
      if (first === undefined || this.seatList().filter(s => this.canAct(s)).length < 2 && this.seatList().every(s => !this.canAct(s) || this.bet[s] >= this.toCall)) return this.endRound();
      this.toMove = first;
    },
    next(s) { for (let k = 1; k <= this.n; k++) { const t = (s + k) % this.n; if (this.canAct(t)) return t; } return -1; },
    roundDone() { return this.seatList().every(s => !this.canAct(s) || (this.acted[s] && this.bet[s] >= this.toCall)); },
    endRound() {
      if (this.stage === 'bet1') { this.stage = 'draw'; this.toMove = this.order().find(s => this.inHand(s)); this.marked = []; return; }
      if (this.stage === 'draw') { this.stage = 'bet2'; return this.startRound(); }
      this.showdown();
    },
    prompt0(pl = this.toMove) {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'draw') return `The draw: click up to ${this.drawMax === 5 ? 'five' : 'three'} cards to throw away, then Draw; or Stand pat.`;
      const need = this.toCall - this.bet[this.toMove];
      return `The pot holds ${this.pot}. ${need > 0 ? `${need} to call.` : 'Nobody has bet yet.'}`;
    },
    // The moves of the seat to play: betting, or at the draw the cards to throw.
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.stage === 'draw') {
        const h = this.hands[s], out = h.filter(c => this.marked.includes(c) || this.marked.length < this.drawMax).map(card => ({ pl, seat: s, kind: 'mark', card }));
        out.push({ pl, seat: s, kind: 'draw', cards: this.marked.slice(), label: this.marked.length ? `Draw ${this.marked.length}` : 'Stand pat' });
        return out;
      }
      const need = this.toCall - this.bet[s], money = this.purse[s], size = this.size, out = [];
      if (need > 0) {
        out.push({ pl, seat: s, kind: 'fold', label: 'Fold' });
        out.push({ pl, seat: s, kind: 'call', label: money <= need ? `Call ${money}, all in` : `Call ${need}` });
        if (this.raises < this.RAISES && money > need + 0) out.push({ pl, seat: s, kind: 'raise', label: money < need + size ? `Raise ${money - need}, all in` : `Raise to ${this.toCall + size}` });
      } else {
        out.push({ pl, seat: s, kind: 'check', label: 'Check' });
        if (this.raises < this.RAISES && this.seatList().some(t => t !== s && this.canAct(t))) out.push({ pl, seat: s, kind: this.toCall ? 'raise' : 'bet', label: this.toCall ? `Raise to ${this.toCall + Math.min(size, money)}` : `Bet ${Math.min(size, money)}` });
      }
      return out;
    },
    pay(s, n) { n = Math.min(n, this.purse[s]); this.purse[s] -= n; this.bet[s] += n; this.put[s] += n; return n; },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: `Deal ${this.dealNo}: ${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}. Everyone antes 1.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, who = this.who(s), events = [];
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); return { note: '', events: [{ type: 'mark' }] }; }
      if (m.kind === 'draw') {
        const throwN = (m.cards || this.marked).filter(c => this.hands[s].includes(c)).slice(0, this.drawMax), h = this.hands[s];
        for (const c of throwN) { h.splice(h.indexOf(c), 1); this.discards[s].push(c); }
        const got = [];
        for (let k = 0; k < throwN.length; k++) {
          if (!this.stock.length) { // the pack is out: the cards thrown away by the others are shuffled in
            for (const t of this.seatList()) if (t !== s) { this.stock.push(...this.discards[t]); this.discards[t] = []; }
            pkShuffle(this.stock);
          }
          got.push(this.stock.pop());
        }
        h.push(...got); this.sortAll(); this.drew[s] = throwN.length; this.marked = [];
        events.push({ type: 'draw', seat: s, out: throwN, in: got });
        const note = throwN.length ? `${who} ${this.v(s, 'draw', 'draws')} ${throwN.length}.` : `${who} ${this.v(s, 'stand', 'stands')} pat.`;
        const nx = this.order().slice(this.order().indexOf(s) + 1).find(t => this.inHand(t));
        if (nx === undefined) { this.endRound(); if (this.stage === 'next') { events.push({ type: 'win' }); return { note: note + ' ' + this.notes.join(' '), events }; } }
        else this.toMove = nx;
        return { note, events };
      }
      let note;
      if (m.kind === 'fold') { this.folded[s] = true; note = `${who} ${this.v(s, 'fold', 'folds')}.`; }
      else if (m.kind === 'check') note = `${who} ${this.v(s, 'check', 'checks')}.`;
      else if (m.kind === 'call') { const p = this.pay(s, this.toCall - this.bet[s]); note = `${who} ${this.v(s, 'call', 'calls')}${this.purse[s] ? '' : ', all in'} (${p}).`; }
      else { // a bet or a raise
        const need = this.toCall - this.bet[s], p = this.pay(s, need + this.size);
        this.toCall = Math.max(this.toCall, this.bet[s]); this.raises++;
        this.acted = this.acted.map(() => false);
        note = m.kind === 'bet' ? `${who} ${this.v(s, 'bet', 'bets')} ${p}${this.purse[s] ? '' : ', all in'}.` : `${who} ${this.v(s, 'raise', 'raises')} to ${this.bet[s]}${this.purse[s] ? '' : ', all in'}.`;
      }
      this.acted[s] = true;
      events.push({ type: 'bet', seat: s, kind: m.kind });
      // One player left: the pot is theirs, unseen.
      const live = this.seatList().filter(t => this.inHand(t));
      if (live.length === 1) { note += ' ' + this.award([[live[0]]], [this.pot], false); events.push({ type: 'win' }); return { note, events }; }
      if (this.roundDone()) { const was = this.stage; this.endRound(); if (this.stage === 'next') { note += ' ' + this.notes.join(' '); events.push({ type: 'win' }); } else if (was !== this.stage) events.push({ type: 'round', stage: this.stage }); }
      else this.toMove = this.next(s);
      return { note, events };
    },
    // The showdown: every hand still in is shown, and each pot (the main pot, and a side pot for every player all
    // in for less) goes to the best hand among those who put that much in.
    showdown() {
      const live = this.seatList().filter(t => this.inHand(t)), sc = new Map(live.map(t => [t, pkScore(this.hands[t])]));
      this.shown = live.slice();
      const levels = [...new Set(live.map(t => this.put[t]))].sort((a, b) => a - b), pots = [], winners = [];
      let prev = 0;
      for (const L of levels) {
        const amount = this.seatList().reduce((a, t) => a + Math.max(0, Math.min(this.put[t], L) - prev), 0);
        const able = live.filter(t => this.put[t] >= L), best = Math.max(...able.map(t => sc.get(t)));
        if (amount) { pots.push(amount); winners.push(able.filter(t => sc.get(t) === best)); }
        prev = L;
      }
      const lines = live.map(t => `${this.who(t)}: ${pkSay(this.hands[t])}.`);
      this.notes = [lines.join(' ')];
      this.award(winners, pots, true);
    },
    award(winners, pots, shown) {
      const lines = [];
      this.won = [];
      winners.forEach((ws, k) => {
        const each = Math.floor(pots[k] / ws.length); let odd = pots[k] - each * ws.length;
        for (const t of this.order()) if (ws.includes(t)) { const n = each + (odd-- > 0 ? 1 : 0); this.purse[t] += n; this.won.push({ seat: t, n }); }
        const name = ws.map(t => this.who(t)).join(' and ');
        lines.push(`${name} ${ws.length > 1 ? 'split' : this.v(ws[0], 'win', 'wins')} ${k ? 'a side pot' : 'the pot'} of ${pots[k]}${shown ? ` with ${pkSay(this.hands[ws[0]])}` : ''}.`);
      });
      this.put = Array(this.n).fill(0);
      this.notes = (shown ? this.notes : []).concat(lines);
      const alive = this.seatList().filter(t => this.purse[t] > 0);
      if (this.dealNo >= this.limit || alive.length < 2) {
        const hi = Math.max(...this.purse), top = this.seatList().filter(t => this.purse[t] === hi);
        const text = `Chips: ${this.seatList().map(t => `${isYou(this, t) ? 'you' : this.who(t)} ${this.purse[t]}`).join(', ')}.`;
        this.decided = this.people ? { winner: top.length > 1 ? 2 : top[0] === 0 ? 0 : 1, title: top.length > 1 ? `${top.map(t => this.who(t)).join(' and ')} share the win` : `${this.who(top[0])} wins`, text }
          : top.length > 1 ? (top.includes(0) ? { winner: 2, title: 'A shared win', text } : { winner: 1, title: `${top.map(t => this.SEATS[t]).join(' and ')} share the win`, text })
          : { winner: top[0] === 0 ? 0 : 1, title: top[0] === 0 ? 'You win' : `${this.SEATS[top[0]]} wins`, text };
        this.decided.seats = top;
      }
      this.stage = 'next'; this.toMove = 0;
      return lines.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe's play. Its chance of winning the pot (equity) comes from dealing out the unseen cards many times:
     * the others' hands at random (at Fair and Sharp, only hands that would have drawn as many cards as each player
     * did), then the draw still to come, by its own way of drawing, and the showdown. It bets and raises when that
     * chance is well above its fair share, calls when the pot pays for the risk, and otherwise checks or folds.
     * Gentle deals out few, guesses wide and seldom raises; Sharp deals out many and now and then bluffs. */
    equity(s, N) {
      const known = new Set(this.hands[s].concat(this.discards[s])), pool = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
      const others = this.seatList().filter(t => t !== s && this.inHand(t)), cond = LEVEL.name !== 'gentle';
      let win = 0;
      for (let k = 0; k < N; k++) {
        // The unseen cards, dealt out; the cards thrown at a draw go back under them, as the real pack is made up
        // again from the discards when it runs out (six players drawing five each can need more than 47 cards).
        const d = pkShuffle(pool.slice()), spare = [];
        const take = n => { if (d.length < n) d.push(...pkShuffle(spare.splice(0))); return d.splice(0, n); };
        const draw = (h, kp) => { spare.push(...h.filter(c => !kp.includes(c))); return kp.concat(take(5 - kp.length)); };
        let mine = this.hands[s];
        if (this.stage === 'bet1') mine = draw(mine, pkKeep(mine, this.drawMax));
        const ms = pkScore(mine);
        let best = -1, tie = 1;
        for (const t of others) {
          let h;
          for (let tries = 0; tries < 12; tries++) {
            h = take(5);
            if (this.stage === 'bet1') { h = draw(h, pkKeep(h, this.drawMax)); break; }
            if (!cond || this.drew[t] < 0 || tries === 11) break;
            const kp = pkKeep(h, this.drawMax); if (5 - kp.length === this.drew[t]) { h = draw(h, kp); break; }
            d.push(...h);
          }
          const sc = pkScore(h);
          if (sc > best) { best = sc; tie = 1; } else if (sc === best) tie++;
        }
        if (ms > best) win += 1; else if (ms === best) win += 1 / (tie + 1);
      }
      return win / N;
    },
    choose(s) {
      const lvl = LEVEL.name, ms = this.legal(this.people ? s : s === 0 ? 0 : 1);
      const find = k => ms.find(m => m.kind === k);
      const e = this.equity(s, pick(60, 160, 360)) + (lvl === 'gentle' ? (Math.random() - 0.5) * 0.3 : 0);
      const opp = this.seatList().filter(t => t !== s && this.inHand(t)).length, fair = 1 / (opp + 1);
      const need = this.toCall - this.bet[s], odds = need / (this.pot + need);
      const strong = e > Math.min(0.85, fair * pick(2.4, 1.8, 1.7)), good = e > fair * 1.15;
      const bluff = lvl === 'sharp' && this.stage === 'bet2' && opp === 1 && this.drew[s] === 0 && Math.random() < 0.25;
      const up = find('raise') || find('bet');
      if (need > 0) {
        if ((strong || (bluff && this.raises < 2)) && up && !(lvl === 'gentle' && Math.random() < 0.6)) return up;
        if (e >= odds * pick(0.8, 0.95, 1) || (lvl === 'gentle' && Math.random() < 0.25)) return find('call');
        return find('fold');
      }
      if ((good || bluff) && up && !(lvl === 'gentle' && Math.random() < 0.5)) return up;
      return find('check');
    },
    aiPlan() {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, pl = this.people ? s : s === 0 ? 0 : 1;
      if (this.stage === 'draw') {
        const keep = pkKeep(this.hands[s], this.drawMax), out = this.hands[s].filter(c => !keep.includes(c)).slice(0, this.drawMax);
        return out.map(card => ({ pl, seat: s, kind: 'mark', card })).concat([{ pl, seat: s, kind: 'draw', cards: out, label: out.length ? `Draw ${out.length}` : 'Stand pat' }]);
      }
      return [this.choose(s)];
    },
  };
