  /* ------------------------------------------------------------ Old Maid
   * One queen (or, for Black Peter, one jack) is out of the pack, so one is left without a partner. Pairs go down as
   * they are made; in turn each player draws a card, unseen, from the player on their right. Which card of the hand
   * comes away is chance, so a move names only the place pointed at (i), and the card is settled when it is played. */
  const omdRank = c => c % 13, OMD_PAIR = ['aces', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'jacks', 'queens', 'kings'];
  // What tables with chosen seats share: names, whose turn, and the result as the hall reads it.
  const PARLOUR = {
    dice: false, cardName: vtName, followPrompt: '',
    get SEATS() { return ['You'].concat(roundNames(this.seats).slice(1)); },
    get first() { return this.people ? this.toMove : this.toMove === 0 ? 0 : 1; },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    whom(s) { return isYou(this, s) ? 'you' : this.who(s); },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.toMove : this.toMove === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; }, final() { return this.over; }, result() { return this.over || null; },
  };
  const parlour = T => Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(PARLOUR), ...Object.getOwnPropertyDescriptors(T) });
  const OLDMAID = parlour({
    id: 'oldmaid', name: 'Old Maid', seats: 3, seatCounts: [2, 3, 4, 5, 6], seatsDefault: 3,
    variants: [{ id: 'maid', label: 'Old Maid' }, { id: 'peter', label: 'Black Peter' }], variant: 'maid', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'peter' ? 'peter' : 'maid'; },
    rules: [
      'One queen is taken out of the pack, and all the other cards are dealt round. Everyone lays down the pairs they hold: two fives, two kings and so on. That leaves one queen with no partner, the Old Maid.',
      'On your turn, take one card from the player on your right, without seeing it. If it makes a pair with a card of yours, the pair is laid down.',
      'A player with no cards left is safe. There is no winner, only a loser: whoever is left at the end holding the Old Maid.',
      'Black Peter (under Options) is the same game with a jack taken out, so that a black jack or a red one is left over: Peter.',
      'It is all luck, and the Scribes have no better chance than you at any level.'
    ],
    source: 'Old Maid as pagat.com gives it for a standard pack. Pairs are laid down for you, and you begin.',
    get odd() { return this.variant === 'peter' ? 10 : 11; }, get oddName() { return this.variant === 'peter' ? 'Black Peter' : 'the Old Maid'; },
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.over = null; this.pairs = []; this.outs = [];
      const d = ltoShuffle(Array.from({ length: 52 }, (_, i) => i).filter(c => c !== 39 + this.odd));
      this.hands = this.seatList().map(s => d.filter((_, i) => i % this.n === s));
      this.seatList().forEach(s => { for (let r = 0; r < 13; r++) { const h = this.hands[s].filter(c => omdRank(c) === r); while (h.length > 1) this.layPair(s, h.pop(), h.pop()); } });
      this.sortAll(); this.toMove = this.seatList().find(s => this.hands[s].length); this.from = this.prevIn(this.toMove);
      this.outs = this.seatList().filter(s => !this.hands[s].length);
    },
    layPair(s, a, b) { this.hands[s] = this.hands[s].filter(c => c !== a && c !== b); this.pairs.push([a, b]); },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : omdRank(a) - omdRank(b) || a - b))); },
    nextIn(s) { for (let k = 1; k <= this.n; k++) { const t = (s + k) % this.n; if (this.hands[t].length) return t; } return -1; },
    prevIn(s) { for (let k = 1; k <= this.n; k++) { const t = (s - k + this.n) % this.n; if (this.hands[t].length) return t; } return -1; },
    prompt0(me) {
      if (this.over) return '';
      return this.toMove === me ? `Take a card from ${this.whom(this.from)}: click any one of them.` : `${this.who(this.toMove)} ${this.v(this.toMove, 'are', 'is')} to take a card from ${this.from === me ? 'you' : this.whom(this.from)}.`;
    },
    legal(pl) { const s = this.toMove; return this.over || !seatPlays(this, s, pl) ? [] : this.hands[this.from].map((_, i) => ({ pl, seat: s, kind: 'draw', from: this.from, i })); },
    apply(m) {
      const s = m.seat, f = m.from, h = this.hands[f], card = m.card !== undefined ? m.card : h[(Math.random() * h.length) | 0], events = [{ type: 'drawn', seat: s, from: f, card, i: m.i }];
      this.hands[f] = h.filter(c => c !== card);
      const mate = card < 0 ? undefined : this.hands[s].find(c => omdRank(c) === omdRank(card)); this.hands[s].push(card);
      const W = this.who(s), took = `${W} ${this.v(s, 'take', 'takes')}`, away = this.whom(f);
      let end = '';
      if (mate !== undefined) { this.layPair(s, card, mate); events.push({ type: 'pair', cards: [card, mate] }); end = ` and ${this.v(s, 'lay', 'lays')} down a pair of ${OMD_PAIR[omdRank(card)]}`; }
      this.sortAll(); let tail = '';
      for (const t of [f, s]) if (!this.hands[t].length && !this.outs.includes(t)) { this.outs.push(t); tail += ` ${this.who(t)} ${this.v(t, 'are', 'is')} safe.`; }
      const live = this.seatList().filter(t => this.hands[t].length);
      if (live.length === 1) {
        const l = live[0], text = `${this.who(l)} ${this.v(l, 'are', 'is')} left holding the ${vtName(this.hands[l][0])}: ${this.oddName}.`, safe = this.seatList().filter(t => t !== l);
        this.over = { winner: l === 0 && !this.people ? 1 : 0, title: isYou(this, l) ? `You are ${this.oddName}` : this.people ? `${this.who(l)} is ${this.oddName}` : 'You are safe', text, seats: safe };
      } else { this.toMove = this.nextIn(s); this.from = this.prevIn(this.toMove); }
      // Only the two players concerned know which card changed hands, unless it made a pair.
      const named = isYou(this, s) || isYou(this, f) || this.people, odd = named && card >= 0 && omdRank(card) === this.odd && mate === undefined ? `: ${this.oddName}!` : '';
      const plain = `${took} a card from ${away}${end}.${tail}`;
      return { note: named && card >= 0 ? `${took} the ${vtName(card)} from ${away}${end}${odd || '.'}${tail}` : plain, publicNote: plain, events, moveFacts: { card } };
    },
    aiPlan() { const ms = this.legal(this.people ? this.toMove : this.toMove === 0 ? 0 : 1); return [ms[(Math.random() * ms.length) | 0]]; },
  });

  /* ------------------------------------------------------------ Crazy Eights
   * Match the top card by suit or rank, or play an eight and name a suit; otherwise draw one, which may be played.
   * Whoever goes out scores nothing and the others what they hold; at 100 the lowest score wins. suit is the suit to
   * follow; owed is what a run of twos has built up to (Action cards). */
  const C8_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'], c8Suit = c => (c / 13) | 0, c8Rank = c => c % 13 + 1, c8Worth = c => (c8Rank(c) === 8 ? 50 : Math.min(10, c8Rank(c))), C8_LIMIT = 100;
  const EIGHTS = parlour({
    id: 'eights', name: 'Crazy Eights', seats: 3, seatCounts: [2, 3, 4, 5, 6], seatsDefault: 3, LIMIT: C8_LIMIT, SUITS: C8_SUIT,
    variants: [{ id: 'plain', label: 'Plain' }, { id: 'action', label: 'Action cards' }], variant: 'plain', variantLabel: 'Cards',
    setVariant(id) { this.variant = id === 'action' ? 'action' : 'plain'; },
    rules: [
      'Everyone is dealt five cards, or seven when two play. The next card is turned up to start the pile, and the rest are the stock.',
      'On your turn, play a card that matches the top of the pile, by suit or by rank. An eight can be played on anything, and you then name the suit that the next player must follow.',
      'If you cannot play, or would rather not, draw a card. If it fits you may play it at once; if not, your turn is over.',
      'The first to play their last card ends the hand and scores nothing. Everyone else scores what they are left with: 50 for an eight, 10 for a ten or a court card, the number for the rest, and 1 for an ace.',
      'When someone reaches 100 the game is over, and the lowest score wins.',
      'With action cards (under Options), a queen makes the next player miss a turn, an ace turns the play the other way round, and a two makes the next player take two cards, unless they answer with another two, which makes it four, and so on.'
    ],
    source: 'Crazy Eights by the basic rules and the common special cards at pagat.com, which lists dozens of local versions. An eight turned up to start is put back and another card turned. Calling "last card" is left out, and playing to 100 is the hall\'s.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.over = null; this.decided = null; this.total = this.seatList().map(() => 0); this.dealer = this.n - 1; this.handNo = 0; this.notes = []; this.deal();
    },
    deal() {
      const d = ltoShuffle(Array.from({ length: 52 }, (_, i) => i)), k = this.n === 2 ? 7 : 5;
      this.handNo++; this.hands = this.seatList().map(() => d.splice(0, k)); while (c8Rank(d[d.length - 1]) === 8) d.unshift(d.pop());
      this.pile = [d.pop()]; this.stock = d; this.suit = c8Suit(this.pile[0]); this.dir = 1; this.owed = 0; this.stage = 'play'; this.drew = -1; this.stuck = 0; this.sortAll(); this.toMove = (this.dealer + 1) % this.n;
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => a - b)); },
    get top() { return this.pile[this.pile.length - 1]; },
    fits(c) { return this.owed ? c8Rank(c) === 2 : c8Rank(c) === 8 || c8Suit(c) === this.suit || c8Rank(c) === c8Rank(this.top); },
    canDraw() { return this.stock.length > 0 || this.pile.length > 1; },
    prompt0(me) {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      if (this.toMove !== me) return `${this.who(this.toMove)} ${this.v(this.toMove, 'are', 'is')} to play.`;
      if (this.stage === 'suit') return 'Name the suit to follow.';
      const S = C8_SUIT[this.suit];
      if (this.owed) return `Play a two, or take ${this.owed} cards.`;
      if (this.stage === 'drawn') return `You drew the ${vtName(this.drew)}. Play it, or keep it?`;
      return `${c8Rank(this.top) === 8 && this.pile.length > 1 ? `The suit is ${S}` : `Match the ${vtName(this.top)}`}: play ${/^[aeiou]/.test(S) ? 'an' : 'a'} ${S.slice(0, -1)}${c8Rank(this.top) === 8 ? '' : `, ${/^[ae]/.test(vtName(this.top)) ? 'an' : 'a'} ${vtName(this.top).split(' of ')[0]}`} or an eight, or draw.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, seat: 0, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.stage === 'suit') return C8_SUIT.map((n, suit) => ({ pl, seat: s, kind: 'suit', suit, label: n[0].toUpperCase() + n.slice(1) }));
      const out = (this.stage === 'drawn' ? [this.drew] : this.hands[s]).filter(c => c >= 0 && this.fits(c)).map(card => ({ pl, seat: s, kind: 'play', card }));
      out.push(this.stage === 'drawn' ? { pl, seat: s, kind: 'keep', label: 'Keep it' } : this.owed ? { pl, seat: s, kind: 'draw', label: `Take ${this.owed} cards` } : this.canDraw() ? { pl, seat: s, kind: 'draw', label: 'Draw a card' } : { pl, seat: s, kind: 'keep', label: 'Pass' });
      return out;
    },
    pull(s) { if (!this.stock.length) { const t = this.pile.pop(); this.stock = ltoShuffle(this.pile); this.pile = [t]; } if (!this.stock.length) return -1; const c = this.stock.pop(); this.hands[s].push(c); return c; },
    step(k = 1) { this.toMove = ((this.toMove + this.dir * k) % this.n + this.n) % this.n; this.stage = 'play'; this.drew = -1; },
    apply(m) {
      const s = m.seat, W = this.who(s), v = (a, b) => this.v(s, a, b);
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.dealer = (this.dealer + 1) % this.n; this.deal(); return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}. The ${vtName(this.top)} is turned up.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'suit') { this.suit = m.suit; this.step(); return { note: `${W} ${v('name', 'names')} ${C8_SUIT[m.suit]}.` }; }
      if (m.kind === 'keep') { const passed = this.stage !== 'drawn'; this.stuck = passed ? this.stuck + 1 : 0; if (this.stuck >= this.n) return this.finishHand(-1, 'Nobody can play or draw.', []); this.step(); return { note: `${W} ${passed ? v('pass', 'passes') : v('keep', 'keeps') + ' it'}.` }; }
      if (m.kind === 'draw') {
        const k = this.owed || 1, got = []; for (let i = 0; i < k; i++) { const c = this.pull(s); if (c !== -1) got.push(c); }
        this.sortAll(); const seen = isYou(this, s) || this.people, ev = [{ type: 'draw', seat: s }];
        if (this.owed) { this.owed = 0; this.step(); return { note: `${W} ${v('take', 'takes')} ${got.length} cards.`, events: ev }; }
        const plain = `${W} ${v('draw', 'draws')} a card`;
        if (got.length && got[0] >= 0 && this.fits(got[0])) { this.stage = 'drawn'; this.drew = got[0]; return { note: `${plain}.`, events: ev }; }
        this.step(); return { note: seen && got[0] >= 0 ? `${W} ${v('draw', 'draws')} the ${vtName(got[0])}, which does not fit.` : `${plain} and cannot play it.`, publicNote: `${plain} and cannot play it.`, events: ev };
      }
      const c = m.card, r = c8Rank(c), act = this.variant === 'action'; this.hands[s] = this.hands[s].filter(x => x !== c); this.pile.push(c); this.suit = c8Suit(c); this.stuck = 0;
      let note = `${W} ${v('play', 'plays')} the ${vtName(c)}.`; const ev = [{ type: 'lay', seat: s, card: c }];
      if (!this.hands[s].length) return this.finishHand(s, note, ev);
      if (r === 8) { this.stage = 'suit'; this.drew = -1; return { note, events: ev }; }
      if (act && r === 1 && this.n > 2) { this.dir = -this.dir; note += ' The play turns round.'; }
      if (act && r === 2) { this.owed += 2; note += ` ${this.owed} to take.`; }
      const skip = act && r === 12; if (skip) { const t = ((s + this.dir) % this.n + this.n) % this.n; note += ` ${this.who(t)} ${this.v(t, 'miss', 'misses')} a turn.`; }
      this.step(skip ? 2 : 1); if (this.hands[s].length === 1) note += ` ${W} ${v('have', 'has')} one card left.`;
      return { note, events: ev };
    },
    finishHand(s, note, events) {
      const pts = this.hands.map(h => h.reduce((a, c) => a + c8Worth(c), 0)); pts.forEach((p, t) => { this.total[t] += p; });
      this.notes = [s < 0 ? note : `${this.who(s)} ${this.v(s, 'go', 'goes')} out.`, this.seatList().filter(t => t !== s).map(t => `${this.who(t)} ${this.v(t, 'score', 'scores')} ${pts[t]}`).join(', ') + '.'];
      if (Math.max(...this.total) >= C8_LIMIT) {
        const low = Math.min(...this.total), top = this.seatList().filter(t => this.total[t] === low);
        this.decided = { winner: top.length > 1 ? -1 : this.people ? top[0] : top[0] === 0 ? 0 : 1, title: top.length > 1 ? 'A tie' : `${this.who(top[0])} ${this.v(top[0], 'win', 'wins')}`, text: `After ${this.handNo} hand${this.handNo > 1 ? 's' : ''}: ${this.seatList().map(t => `${this.who(t)} ${this.total[t]}`).join(', ')}. The lowest score wins.`, seats: top };
      }
      this.stage = 'next'; this.toMove = 0; return { note, events: events.concat([{ type: 'show' }]) };
    },
    /* Sharp deals the cards it cannot see many ways, plays each deal to the end of the hand by plain good sense for
     * everybody (plan), and picks the move that leaves it best off against the others. Fair plays by that plain sense
     * without looking ahead, and Gentle plays any card that fits. */
    aiPlan() {
      const lvl = LEVEL.name; if (this.stage === 'next' || lvl !== 'sharp') return this.plan(lvl);
      const s = this.toMove, ms = this.legal(this.people ? s : s === 0 ? 0 : 1); if (ms.length < 2) return ms;
      const seen = new Set([...this.pile, ...this.hands[s]]), un = Array.from({ length: 52 }, (_, i) => i).filter(c => !seen.has(c)), plain = this.plan('fair')[0], base = Math.max(0, ms.findIndex(m => m.kind === plain.kind && m.card === plain.card && m.suit === plain.suit)), gain = ms.map(() => []);
      for (let g = 0; g < 110; g++) {
        const d = ltoShuffle(un.slice()), hands = this.hands.map((h, t) => (t === s ? h : d.splice(0, h.length)));
        const val = ms.map(m => {
          const G = Object.create(this); Object.assign(G, { hands: hands.map(h => h.slice()), stock: d.slice(), pile: this.pile.slice(), total: this.total.map(() => 0), notes: [], decided: null }); G.apply(m);
          for (let k = 0; k < 120 && G.stage !== 'next'; k++) G.apply(G.plan('fair')[0]);
          const pts = G.stage === 'next' ? G.total : G.hands.map(h => h.reduce((a, c) => a + c8Worth(c), 0));
          return pts.reduce((a, b) => a + b, 0) / this.n - pts[s];
        });
        val.forEach((v, i) => gain[i].push(v - val[base]));
      }
      // The same deals are played out for every move, so the gains over the plain move can be compared: it is left only for one that is clearly better.
      let best = base, lead = 0;
      gain.forEach((d, i) => { const mean = d.reduce((a, b) => a + b, 0) / d.length, se = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length / d.length), sure = mean - se; if (i !== base && sure > lead) { lead = sure; best = i; } });
      return [ms[best]];
    },
    plan(lvl) {
      if (this.stage === 'next') return [{ pl: 0, seat: 0, kind: 'next' }];
      const s = this.toMove, ms = this.legal(this.people ? s : s === 0 ? 0 : 1), h = this.hands[s], held = [0, 1, 2, 3].map(k => h.filter(c => c8Suit(c) === k && c8Rank(c) !== 8).length);
      if (this.stage === 'suit') { const w = k => (lvl === 'gentle' ? Math.random() : held[k]); const val = [0, 1, 2, 3].map(w); return [ms[val.indexOf(Math.max(...val))]]; }
      const plays = ms.filter(m => m.kind === 'play'), other = ms.find(m => m.kind !== 'play'); if (!plays.length) return [other];
      if (lvl === 'gentle') return [Math.random() < 0.15 ? other : plays[(Math.random() * plays.length) | 0]];
      const eights = plays.filter(m => c8Rank(m.card) === 8), rest = plays.filter(m => c8Rank(m.card) !== 8);
      rest.sort((a, b) => c8Worth(b.card) - c8Worth(a.card)); return [rest[0] || eights[0]];
    },
  });

  /* ------------------------------------------------------------ Briscola
   * For two, with the forty-card Italian pack as Scopa numbers it. Nobody has to follow suit. Points: ace 11, three
   * 10, king 4, knight 3, knave 2, of 120 in the pack. turnUp is the trump card under the stock, null once drawn. */
  const BSC_POW = [9, 0, 8, 1, 2, 3, 4, 0, 0, 0, 5, 6, 7], BSC_PTS = [11, 0, 10, 0, 0, 0, 0, 0, 0, 0, 2, 3, 4];
  const bscPts = c => BSC_PTS[c % 13], bscSum = cs => cs.reduce((a, c) => a + bscPts(c), 0);
  const bscBeats = (b, a, T) => (scSuit(b) === scSuit(a) ? BSC_POW[b % 13] > BSC_POW[a % 13] : scSuit(b) === T); // does b, played second, take a?
  const bscCost = (c, T) => bscPts(c) + (scSuit(c) === T ? 5 + BSC_POW[c % 13] * 0.5 : 0) + BSC_POW[c % 13] * 0.05; // how much it hurts to part with a card
  // A plain good player's choice: lead or throw what costs least; take a trick worth taking as cheaply as it can be had.
  function bscPlain(h, led, T) {
    const low = h.reduce((a, b) => (bscCost(b, T) < bscCost(a, T) ? b : a)); if (led === undefined) return low;
    const own = h.filter(c => scSuit(c) === scSuit(led) && scSuit(c) !== T && bscBeats(c, led, T)); if (own.length) return own.reduce((a, b) => (bscPts(b) > bscPts(a) ? b : a)); // win in the suit, with the most points
    const win = h.filter(c => bscBeats(c, led, T)); if (!win.length) return low;
    const w = win.reduce((a, b) => (bscCost(b, T) < bscCost(a, T) ? b : a)); return bscPts(led) >= 10 || (bscPts(led) >= 2 && bscPts(w) === 0) || bscCost(w, T) <= bscCost(low, T) ? w : low;
  }
  // With the stock gone both hands are known: the most points (the mover's less the other's) that can still be made.
  function bscSolve(a, b, led, T) {
    let best = -999, pick = null;
    for (const c of a) {
      const rest = a.filter(x => x !== c); let v;
      if (led === undefined) v = -bscSolve(b, rest, c, T).v;
      else { const p = bscPts(c) + bscPts(led), won = bscBeats(c, led, T); v = won ? p + (rest.length ? bscSolve(rest, b, undefined, T).v : 0) : -p - (b.length ? bscSolve(b, rest, undefined, T).v : 0); }
      if (v > best) { best = v; pick = c; }
    }
    return { v: best, pick };
  }
  const BRISCOLA = {
    id: 'briscola', name: 'Briscola', dice: false, cardName: scName, handWord: 'hand', pts: bscSum, solve: bscSolve, beats: bscBeats,
    variants: [{ id: 'one', label: 'One deal' }, { id: 'three', label: 'Best of three' }], variant: 'one', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'three' ? 'three' : 'one'; },
    rules: [
      'A forty-card Italian pack: swords, cups, coins and batons. In each suit the ace is highest, then the three, king, knight, knave, seven, six, five, four and two.',
      'You each have three cards. The next is turned up and laid under the stock: its suit is the briscola, the trump.',
      'One player leads a card and the other plays any card at all: you never have to follow suit. The higher card of the suit led takes the trick, unless a trump is played, and then the higher trump does.',
      'The winner of the trick draws a card, then the loser, and the winner leads. The turned-up trump is the last card drawn, and then the hands are played out.',
      'What counts is the points in the cards you take: 11 for an ace, 10 for a three, 4 for a king, 3 for a knight and 2 for a knave, 120 in all. More than 60 wins; 60 each is a draw.'
    ],
    source: 'Two-handed briscola as pagat.com gives it. The points taken so far are shown, which at a real table you would have to remember.',
    get followPrompt() { return this.prompt0(this.toMove); },
    get first() { return this.toMove; },
    init() { this.wins = [0, 0]; this.dealer = 1; this.dealNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      const d = ltoShuffle(SC_DECK.slice()); this.dealNo++; this.hands = [d.splice(0, 3), d.splice(0, 3)]; this.turnUp = d.shift(); this.trump = scSuit(this.turnUp); this.stock = d;
      this.trick = []; this.piles = [[], []]; this.stage = 'play'; this.toMove = 1 - this.dealer; this.sortAll();
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : (scSuit(a) === this.trump) - (scSuit(b) === this.trump) || scSuit(a) - scSuit(b) || BSC_POW[a % 13] - BSC_POW[b % 13]))); },
    prompt0(me = 0) {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.toMove !== me) return 'The Scribe is to play.';
      const T = `${SC_SUIT[this.trump][0].toUpperCase() + SC_SUIT[this.trump].slice(1)} are trumps.`;
      return this.trick.length ? `Answer the ${scName(this.trick[0].c)} with any card. ${T}` : `Lead any card. ${T}`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      return pl === this.toMove ? this.hands[pl].map(card => ({ pl, kind: 'play', card })) : [];
    },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.dealer = 1 - this.dealer; this.deal(); return { note: `${this.dealer ? 'The Scribe deals' : 'You deal'}. The ${scName(this.turnUp)} is turned up.`, events: [{ type: 'deal' }] }; }
      this.hands[pl] = this.hands[pl].filter(c => c !== m.card); this.trick.push({ pl, c: m.card });
      const said = `${pl ? 'The Scribe plays' : 'You play'} the ${scName(m.card)}.`, ev = [{ type: 'lay', seat: pl, card: m.card, k: this.trick.length - 1 }];
      if (this.trick.length < 2) { this.toMove = 1 - pl; return { note: said, events: ev }; }
      const [a, b] = this.trick, w = bscBeats(b.c, a.c, this.trump) ? b.pl : a.pl, p = bscPts(a.c) + bscPts(b.c); this.piles[w].push(a.c, b.c); this.trick = [];
      for (const q of [w, 1 - w]) if (this.stock.length) this.hands[q].push(this.stock.pop()); else if (this.turnUp !== null) { this.hands[q].push(this.turnUp); this.turnUp = null; }
      this.sortAll(); this.toMove = w; ev.push({ type: 'take', seat: w });
      const note = `${said} ${w ? 'The Scribe takes' : 'You take'} the trick${p ? `, worth ${p}` : ''}.`;
      if (this.hands[0].length || this.hands[1].length) return { note, events: ev };
      const [x, y] = this.piles.map(bscSum), win = x > y ? 0 : y > x ? 1 : -1, text = `You have ${x} points and the Scribe ${y}.`;
      if (win >= 0) this.wins[win]++;
      if (this.variant === 'one') { this.over = { winner: win, title: win < 0 ? 'Sixty each' : undefined, text }; return { note, events: ev }; }
      this.notes = [text, `Deals won: ${this.wins[0]}–${this.wins[1]}.`]; this.stage = 'next'; this.toMove = 0;
      if (Math.max(...this.wins) === 2) this.decided = { winner: this.wins[0] === 2 ? 0 : 1, text: `Deals won: you ${this.wins[0]}, the Scribe ${this.wins[1]}.` };
      return { note, events: ev };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    result() { return this.over; }, ended() { return !!this.over; }, final() { return this.over; },
    /* Sharp deals the cards it cannot see many ways, plays each deal out by plain good sense, and picks the card that
     * wins most of them; once the stock is gone it knows your hand and plays the ending exactly. Fair plays by plain
     * good sense, and Gentle half the time by chance. */
    aiPlan(pl) {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const ms = this.legal(pl), h = this.hands[pl], T = this.trump, led = this.trick.length ? this.trick[0].c : undefined, lvl = LEVEL.name, take = c => [ms.find(m => m.card === c)];
      if (lvl === 'gentle' && Math.random() < 0.5) return [ms[(Math.random() * ms.length) | 0]];
      if (lvl !== 'sharp' || h.length < 2) return take(bscPlain(h, led, T));
      const seen = new Set([...h, ...this.piles[0], ...this.piles[1], ...this.trick.map(t => t.c)]); if (this.turnUp !== null) seen.add(this.turnUp);
      const unseen = SC_DECK.filter(c => !seen.has(c)), k = this.hands[1 - pl].length;
      if (this.turnUp === null) return take(bscSolve(h, unseen, led, T).pick);
      const pts = this.piles.map(bscSum), val = h.map(() => 0);
      for (let g = 0; g < 90; g++) {
        const d = ltoShuffle(unseen.slice()), opp = d.slice(0, k), stock = [this.turnUp, ...d.slice(k)]; // drawn from the end, the turned-up trump last
        h.forEach((c, i) => {
          const H = [h.filter(x => x !== c), opp.slice()], P = [pts[pl], pts[1 - pl]]; let S = stock.length, lead, a, b;
          const trick = (first, x, y) => { const w = bscBeats(y, x, T) ? 1 - first : first; P[w] += bscPts(x) + bscPts(y); for (const q of [w, 1 - w]) if (S > 0) H[q].push(stock[--S]); return w; };
          if (led === undefined) { a = c; b = bscPlain(H[1], a, T); H[1] = H[1].filter(x => x !== b); lead = trick(0, a, b); } else lead = trick(1, led, c);
          while (H[0].length || H[1].length) { a = bscPlain(H[lead], undefined, T); H[lead] = H[lead].filter(x => x !== a); b = bscPlain(H[1 - lead], a, T); H[1 - lead] = H[1 - lead].filter(x => x !== b); lead = trick(lead, a, b); }
          val[i] += (P[0] > 60 ? 1 : P[0] === 60 ? 0.5 : 0) + P[0] * 0.004;
        });
      }
      return take(h[val.indexOf(Math.max(...val))]);
    },
  };

  /* ------------------------------------------------------------ Truco
   * Argentine truco for two, without flor. Three cards each, best of three tricks (truco), and a side bet on the best
   * two cards of a suit (envido). truco is what the hand is worth now, holder who may raise it next (null: either).
   * ask is a bet waiting for an answer ({ type, by, level } or { type, by, bets }), hold a truco put off by "the envido
   * comes first". turn is whose card it is, toMove who acts. */
  const TRC_CARD = { 0: 14, 39: 13, 6: 12, 32: 11 }, TRC_POW = [8, 9, 10, 1, 2, 3, 4, 0, 0, 0, 5, 6, 7]; // the four special cards: ace of swords, ace of batons, seven of swords, seven of coins
  const trcPow = c => TRC_CARD[c] || TRC_POW[c % 13], trcPip = c => (c % 13 > 6 ? 0 : c % 13 + 1);
  const trcEnvido = cs => { let best = 0; cs.forEach((a, i) => { best = Math.max(best, trcPip(a)); cs.slice(i + 1).forEach(b => { if (scSuit(a) === scSuit(b)) best = Math.max(best, 20 + trcPip(a) + trcPip(b)); }); }); return best; };
  const TRC_CALL = { 2: 'Truco', 3: 'Retruco', 4: 'Vale cuatro' }, TRC_ENV = { envido: 'Envido', real: 'Real envido', falta: 'Falta envido' };
  // Who has won the hand, given the tricks so far (0, 1, or -1 for a tie) and who is mano; undefined while it is open.
  function trcWinner(t, mano) {
    if (t.length < 2) return undefined;
    if (t[0] === t[1]) { if (t[0] >= 0) return t[0]; return t.length < 3 ? undefined : t[2] >= 0 ? t[2] : mano; }
    if (t[0] < 0) return t[1]; if (t[1] < 0) return t[0];
    return t.length < 3 ? undefined : t[2] >= 0 ? t[2] : t[0];
  }
  // With both hands open: does player 0 win from here? H the hands, on the card waiting for an answer (or undefined).
  function trcPlay(H, t, who, on, lead, mano) {
    for (const c of H[who]) {
      const G = [H[0], H[1]]; G[who] = H[who].filter(x => x !== c); let r;
      if (on === undefined) r = trcPlay(G, t, 1 - who, c, lead, mano);
      else { const a = trcPow(on), b = trcPow(c), w = a > b ? 1 - who : b > a ? who : -1, T = t.concat(w), e = trcWinner(T, mano), l = w < 0 ? lead : w; r = e !== undefined ? e === 0 : trcPlay(G, T, l, undefined, l, mano); }
      if (r === (who === 0)) return r;
    }
    return who !== 0;
  }
  const TRUCO = {
    id: 'truco', name: 'Truco', dice: false, cardName: scName, handWord: 'hand', envido: trcEnvido, power: trcPow, handWinner: trcWinner,
    variants: [{ id: '15', label: 'To 15' }, { id: '30', label: 'To 30' }], variant: '15', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '30' ? '30' : '15'; }, get T() { return +this.variant; },
    rules: [
      'A forty-card Spanish pack and three cards each. The best two of three tricks win the hand, for one point, or more if someone says truco. The first to 15 wins (or 30, under Options).',
      'Four cards beat all others, in this order: the ace of swords, the ace of batons, the seven of swords, the seven of coins. Then come the threes, twos, the other two aces, kings, knights, knaves, the other two sevens, sixes, fives and fours. Suits do not matter, and nobody has to follow.',
      'Equal cards tie the trick. If one trick is tied, whoever wins the first trick that is not tied wins the hand; if all three are, the player who led to the first (the mano) wins it.',
      'Truco: on your turn you may say truco, to make the hand worth 2. The other player says quiero (accept), no quiero (refuse, and you score 1), or raises: retruco makes it 3 and vale cuatro 4. Only the player who last accepted may raise again.',
      'Envido is a bet on two cards of one suit: 20 and their numbers added up, court cards counting nothing. (With no two alike, it is your highest number.) It must be called before you play your first card, and it may be called in answer to a truco, which then waits. Envido is worth 2 and real envido 3 more; falta envido is worth all that the player in the lead still needs to win the game. Refusing gives the caller 1, or whatever had been accepted before. If you are level, the mano wins.',
      'Most of truco is bluff. Say truco with nothing, now and then, and see who believes you.'
    ],
    source: 'Argentine truco for two, without flor, by the rules at pagat.com. Real envido may be called once. Going to the deck gives the other player what the hand is worth at the time. Both hands are laid down at the end of each deal, which is the hall\'s: at a real table only the winner of the envido has to show.',
    get followPrompt() { return this.prompt0(this.toMove); }, get first() { return this.toMove; },
    init() { this.score = [0, 0]; this.dealer = 1; this.handNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      const d = ltoShuffle(SC_DECK.slice()); this.handNo++; this.hands = [d.splice(0, 3), d.splice(0, 3)]; this.hands.forEach(h => h.sort((a, b) => trcPow(b) - trcPow(a)));
      this.played = [[], []]; this.tricks = []; this.truco = 1; this.holder = null; this.ask = null; this.hold = null; this.envDone = false; this.said = [null, null]; this.lead = 1 - this.dealer; this.turn = this.lead; this.toMove = this.lead; this.stage = 'play'; this.shown = false; this.notes = [];
    },
    get mano() { return 1 - this.dealer; },
    falta() { return this.T - Math.max(...this.score); },
    envWorth(b) { return b.includes('falta') ? this.falta() : b.reduce((a, x) => a + (x === 'real' ? 3 : 2), 0); },
    envRefused(b) { return b.length < 2 ? 1 : this.envWorth(b.slice(0, -1)); },
    myEnvido(pl) { return trcEnvido(this.hands[pl].concat(this.played[pl])); },
    envCalls(pl, bets = []) {
      const out = []; if (!bets.length || (bets.length === 1 && bets[0] === 'envido')) out.push('envido'); if (!bets.includes('real') && !bets.includes('falta')) out.push('real'); if (!bets.includes('falta')) out.push('falta');
      return out.map(e => ({ pl, kind: 'envido', e, label: TRC_ENV[e] }));
    },
    canEnvido(pl) { return !this.envDone && !this.tricks.length && !this.played[pl].length && this.truco === 1; },
    prompt0(me = 0) {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      if (this.toMove !== me) return 'The Scribe is thinking it over.';
      const E = !this.envDone && !this.played[me].length ? ` Your envido is ${this.myEnvido(me)}.` : '';
      if (this.ask && this.ask.type === 'truco') return `${TRC_CALL[this.ask.level]}! Accept, and the hand is worth ${this.ask.level}. Refuse, and the Scribe scores ${this.ask.level - 1}.${E}`;
      if (this.ask) return `${TRC_ENV[this.ask.bets[this.ask.bets.length - 1]]}! Accept to play for ${this.envWorth(this.ask.bets)}, or refuse and give ${this.envRefused(this.ask.bets)}. You have ${this.myEnvido(me)}.`;
      const o = this.played[1 - me][this.tricks.length]; return `${o !== undefined ? `Answer the ${scName(o)}` : 'Play a card'}, or make a bet.${E}`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      if (pl !== this.toMove) return [];
      if (this.ask) {
        const out = [{ pl, kind: 'yes', label: 'Quiero' }, { pl, kind: 'no', label: 'No quiero' }];
        if (this.ask.type === 'truco') { if (this.ask.level < 4) out.push({ pl, kind: 'raise', label: TRC_CALL[this.ask.level + 1] }); return this.ask.level === 2 && this.canEnvido(pl) ? out.concat(this.envCalls(pl)) : out; }
        return out.concat(this.envCalls(pl, this.ask.bets));
      }
      const out = this.hands[pl].map(card => ({ pl, kind: 'play', card }));
      if (this.canEnvido(pl)) out.push(...this.envCalls(pl));
      if (this.truco < 4 && (this.holder === null || this.holder === pl)) out.push({ pl, kind: 'truco', label: TRC_CALL[this.truco + 1] });
      out.push({ pl, kind: 'fold', label: 'Go to the deck' });
      return out;
    },
    apply(m) {
      const pl = m.pl, W = pl ? 'The Scribe' : 'You', s = pl ? 's' : '', say = t => `${W} say${s}: ${t}`;
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.dealer = 1 - this.dealer; this.deal(); return { note: this.dealer ? 'The Scribe deals. You lead.' : 'You deal. The Scribe leads.', events: [{ type: 'deal' }] }; }
      if (m.kind === 'fold') return this.endHand(m, 1 - pl, this.truco, `${W} go${pl ? 'es' : ''} to the deck.`, []);
      if (m.kind === 'truco') { this.ask = { type: 'truco', by: pl, level: this.truco + 1 }; this.toMove = 1 - pl; return { note: say(`${TRC_CALL[this.truco + 1].toLowerCase()}!`), called: true }; }
      if (m.kind === 'envido') {
        if (this.ask && this.ask.type === 'truco') { this.hold = this.ask; this.ask = null; }
        this.ask = { type: 'envido', by: pl, bets: (this.ask ? this.ask.bets : []).concat(m.e) }; this.toMove = 1 - pl;
        return { note: say(`${this.hold && this.ask.bets.length === 1 ? 'the envido comes first. ' : ''}${TRC_ENV[m.e][0].toUpperCase() + TRC_ENV[m.e].slice(1)}!`), called: true };
      }
      if (m.kind === 'raise') { this.truco = this.ask.level; this.envDone = true; this.ask = { type: 'truco', by: pl, level: this.truco + 1 }; this.toMove = 1 - pl; return { note: say(`${TRC_CALL[this.truco + 1].toLowerCase()}!`), called: true }; }
      if (m.kind === 'yes' || m.kind === 'no') {
        const q = this.ask, yes = m.kind === 'yes', word = say(yes ? 'quiero.' : 'no quiero.'); this.ask = null;
        if (q.type === 'truco') {
          if (!yes) return this.endHand(m, q.by, q.level - 1, word, []);
          this.truco = q.level; this.holder = pl; this.envDone = true; this.toMove = this.turn; return { note: `${word} The hand is worth ${q.level}.`, called: true };
        }
        this.envDone = true; let w = q.by, pts = this.envRefused(q.bets), note = word, facts;
        if (yes) {
          // (Online, a page cannot see both hands: the move brings what was said, which is all the table hears.)
          const a = this.mano, v = m.said ? m.said.slice() : [this.myEnvido(0), this.myEnvido(1)]; w = v[1 - a] !== null && v[1 - a] > v[a] ? 1 - a : a; if (w === a) v[1 - a] = null;
          pts = this.envWorth(q.bets); this.said = v; facts = { said: v.slice() };
          note += ` ${a ? 'The Scribe has' : 'You have'} ${v[a]}${w !== a ? `, ${a ? 'you have' : 'the Scribe has'} ${v[1 - a]}` : ', and that is good'}.`;
        }
        this.score[w] = Math.min(this.T, this.score[w] + pts); note += ` ${w ? 'The Scribe scores' : 'You score'} ${pts} for the envido.`;
        if (this.score[w] >= this.T) { const end = this.endHand(m, w, 0, note, []); Object.assign(end.moveFacts, facts); return end; }
        if (this.hold) { this.ask = this.hold; this.hold = null; this.toMove = 1 - this.ask.by; note += ' And the truco?'; } else this.toMove = this.turn;
        return Object.assign({ note, called: true }, facts && { moveFacts: facts });
      }
      const c = m.card, k = this.tricks.length; this.hands[pl] = this.hands[pl].filter(x => x !== c); this.played[pl].push(c);
      const ev = [{ type: 'lay', seat: pl, card: c, k }]; let note = `${W} play${s} the ${scName(c)}.`;
      if (this.played[1 - pl].length <= k) { this.turn = this.toMove = 1 - pl; return { note, events: ev }; }
      const a = trcPow(this.played[0][k]), b = trcPow(this.played[1][k]), w = a > b ? 0 : b > a ? 1 : -1; this.tricks.push(w); this.envDone = true;
      note += w < 0 ? ' A tie.' : w ? ' The Scribe takes the trick.' : ' You take the trick.'; ev.push({ type: 'pause' });
      const e = trcWinner(this.tricks, this.mano); if (e !== undefined) return this.endHand(m, e, this.truco, note, ev);
      if (w >= 0) this.lead = w; this.turn = this.toMove = this.lead;
      return { note, events: ev };
    },
    endHand(m, w, pts, note, events) {
      if (pts) { this.score[w] = Math.min(this.T, this.score[w] + pts); this.notes = [`${note} ${w ? 'The Scribe scores' : 'You score'} ${pts} for the hand.`]; } else this.notes = [note];
      if (this.score[w] >= this.T) this.decided = { winner: w, text: `${this.score[0]} to ${this.score[1]}, after ${this.handNo} hand${this.handNo > 1 ? 's' : ''}.` };
      this.stage = 'next'; this.toMove = 0; this.ask = this.hold = null; this.shown = true;
      // (Both hands are laid down. Online, the move brings them: laid is seat 0's cards and then seat 1's, laid0 how many are seat 0's.)
      if (m.laid) { const k = m.laid0; this.hands = [m.laid.slice(0, k), m.laid.slice(k)]; }
      return { note: this.notes[0], events: events.concat([{ type: 'show' }]), moveFacts: { laid: this.hands.flat(), laid0: this.hands[0].length } };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    result() { return this.over; }, ended() { return !!this.over; }, final() { return this.over; },
    // Hands the other player may hold, dealt at random from what pl has not seen (and, if they have told their envido, only hands that have it).
    guesses(pl, n) {
      const o = 1 - pl, seen = new Set([...this.hands[pl], ...this.played[0], ...this.played[1]]), un = SC_DECK.filter(c => !seen.has(c)), k = this.hands[o].length, out = [];
      for (let i = 0; i < n * 30 && out.length < n; i++) { const h = []; while (h.length < k) { const c = un[(Math.random() * un.length) | 0]; if (!h.includes(c)) h.push(c); } if (this.said[o] !== null && trcEnvido(h.concat(this.played[o])) !== this.said[o] && i < n * 25) continue; out.push(h); }
      return out;
    },
    /* Everything rests on two chances, from hands dealt at random for the other player: of having the better envido,
     * and of winning the tricks if both play their best. Sharp bets and answers by them, and bluffs now and then; Fair
     * is more careful and never bluffs; Gentle answers mostly by chance. */
    aiPlan(pl) {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      const ms = this.legal(pl), lvl = LEVEL.name, of = (k, e) => ms.find(m => m.kind === k && (!e || m.e === e)), sharp = lvl === 'sharp', o = 1 - pl;
      const G = this.guesses(pl, sharp ? 70 : 35), cards = ms.filter(m => m.kind === 'play'), k = this.tricks.length, on = this.turn === pl ? this.played[o][k] : undefined;
      const flip = a => (pl ? [a[1], a[0]] : a), mine = this.hands[pl], tr = this.tricks.map(w => (w < 0 ? w : w === pl ? 0 : 1)), mano = this.mano === pl ? 0 : 1, lead = this.lead === pl ? 0 : 1;
      const wins = c => G.reduce((n, h) => { const rest = mine.filter(x => x !== c); if (on === undefined) return n + trcPlay([rest, h], tr, 1, c, lead, mano); const a = trcPow(on), b = trcPow(c), w = a > b ? 1 : b > a ? 0 : -1, T = tr.concat(w), e = trcWinner(T, mano), l = w < 0 ? lead : w; return n + (e !== undefined ? e === 0 : trcPlay([rest, h], T, l, undefined, l, mano)); }, 0) / G.length;
      const chance = () => { if (this.turn === pl) return Math.max(...mine.map(wins)); const c = this.played[pl][k]; return G.reduce((n, h) => n + trcPlay([mine, h], tr, 1, c, lead, mano), 0) / G.length; };
      const env = () => { const v = this.myEnvido(pl); return G.reduce((n, h) => { const x = trcEnvido(h.concat(this.played[o])); return n + (v > x || (v === x && this.mano === pl)); }, 0) / G.length; };
      // Sharp also reads the bet it is answering: a hand that would seldom have made it counts for less.
      const told = (h, kind) => { if (!sharp) return 1; const all = h.concat(this.played[o]); if (kind === 'envido') { const v = trcEnvido(all); return v >= 27 ? 1 : v >= 24 ? 0.4 : 0.1; } const q = all.map(trcPow).sort((a, b) => b - a); return q[0] >= 11 || (q[0] === 10 && q[1] >= 9) ? 1 : q[0] >= 10 ? 0.45 : 0.12; };
      const weigh = (f, kind) => { let a = 0, t = 0; for (const h of G) { const w = told(h, kind); t += w; if (f(h)) a += w; } return a / t; };
      const dire = give => this.score[o] + give >= this.T; // to refuse is to lose the game
      if (this.ask && this.ask.type === 'envido') {
        const b = this.ask.bets, v0 = this.myEnvido(pl), p = weigh(h => { const x = trcEnvido(h.concat(this.played[o])); return v0 > x || (v0 === x && this.mano === pl); }, 'envido'), V = this.envWorth(b), R0 = this.envRefused(b); if (dire(R0)) return [of('yes')]; if (lvl === 'gentle') return [p + (Math.random() - 0.5) * 0.7 > 0.45 ? of('yes') : of('no')];
        if (p > 0.88 && of('envido', 'real') && b.length < 2) return [of('envido', 'real')];
        return [p > (sharp ? (V - R0) / (2 * V) + 0.05 : (b.includes('falta') ? 0.8 : 0.5) + (b.length > 1 ? 0.12 : 0)) ? of('yes') : of('no')]; // Sharp by the odds the pot gives
      }
      if (this.ask) {
        if (lvl !== 'gentle' && of('envido', 'envido') && env() > 0.62) return [of('envido', 'envido')];
        if (dire(this.ask.level - 1)) return [of('yes')]; if (lvl === 'gentle') return [chance() + (Math.random() - 0.5) * 0.7 > 0.42 ? of('yes') : of('no')];
        const L = this.ask.level, c = this.turn === pl ? undefined : this.played[pl][k];
        const p = !sharp ? chance() : c !== undefined ? weigh(h => trcPlay([mine, h], tr, 1, c, lead, mano)) : weigh(h => trcPlay([mine, h], tr, 0, on, lead, mano));
        if (of('raise') && p > (sharp ? 0.78 : 0.92)) return [of('raise')];
        return [p > (sharp ? 1 / (2 * L) + 0.07 : 0.45 + (L - 2) * 0.06) ? of('yes') : of('no')];
      }
      if (lvl === 'gentle' && Math.random() < 0.5) return Math.random() < 0.1 && of('truco') ? [of('truco')] : [cards[(Math.random() * cards.length) | 0]];
      if (lvl !== 'gentle' && of('envido', 'envido')) { const p = env(); if (p > 0.9 && Math.random() < 0.5) return [of('envido', 'real')]; if (p > (sharp ? 0.58 : 0.66) || (sharp && Math.random() < 0.07)) return [of('envido', 'envido')]; }
      const val = cards.map(m => wins(m.card)), top = Math.max(...val);
      if (lvl !== 'gentle' && of('truco') && this.score[pl] + this.truco < this.T && (top > (sharp ? 0.68 : 0.78) || (sharp && k > 0 && top < 0.2 && Math.random() < 0.12))) return [of('truco')];
      return [cards.filter((_, i) => val[i] >= top - 0.02).reduce((a, b) => (trcPow(b.card) < trcPow(a.card) ? b : a))];
    },
  };
