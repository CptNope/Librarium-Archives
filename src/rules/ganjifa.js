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
