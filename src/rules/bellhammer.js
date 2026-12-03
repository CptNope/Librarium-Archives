  /* ------------------------------------------------------- Bell and Hammer
   * Glocke und Hammer, or Schimmel: the Viennese dice game of the early 1800s, as Ravensburger's rules of 1974
   * give it (after Glonnegger). Two to six players, four by default, each named by the colour of their counters.
   * Eight dice, each blank on five faces: six are marked on the sixth face with 1 to 6 pips, one with a bell, one
   * with a hammer. Five picture cards are auctioned, and then pay or are paid on every throw: the Bell, the
   * Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn.
   *
   * A throw's faces are part of the move (faces: eight 0s and 1s, the six number dice, then the bell and the
   * hammer). They come from a seed drawn once the auction is over (in legal, so a page playing the server's moves
   * takes the server's seed with them), and the page and the server throw the same dice; nothing is chosen while
   * the dice are thrown, so knowing the next throw would help nobody. */
  const BH_CARDS = ['bell', 'hammer', 'both', 'schimmel', 'inn'];
  const BH_NAME = { bell: 'the Bell', hammer: 'the Hammer', both: 'the Bell and Hammer', schimmel: 'the Schimmel', inn: 'the Inn' };
  const BH_START = 36, BH_STAKE = 4, BH_LIMIT = 400; // counters each; each player's stake into the pot; throws before the game is called
  // Eight fair dice from a seed: each shows its mark one throw in six.
  function bhThrow(seed) {
    let a = seed >>> 0; const faces = [];
    for (let i = 0; i < 8; i++) {
      a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      faces.push((((t ^ (t >>> 14)) >>> 0) / 4294967296) < 1 / 6 ? 1 : 0);
    }
    return { faces, next: a };
  }
  const bhPips = f => f.slice(0, 6).reduce((t, x, i) => t + (x ? i + 1 : 0), 0);
  const bhSymbol = f => (f[6] && f[7] ? 'both' : f[6] ? 'bell' : f[7] ? 'hammer' : null);
  const BELLHAMMER = {
    ...PLAYERS, maxPlayers: 6, playersDefault: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black'],
    id: 'bellhammer', name: 'Bell and Hammer', dice: false, get first() { return this.toMove == null ? 1 : this.toMove; }, CARDS: BH_CARDS, CARD_NAME: BH_NAME, START: BH_START,
    rules: [
      'Everyone starts with 36 counters and puts 4 into the pot. The five picture cards are auctioned one by one, in a random order: the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn. Bid in turn or pass; the highest bid buys the card and goes into the pot. If nobody bids, the auctioneer takes the card for 1.',
      'Then everyone in turn throws all eight dice. Each die is blank on five sides: six of them have 1 to 6 pips on the sixth, one a bell, one a hammer.',
      'A throw with pips takes that many counters from the pot: for the thrower, or, if a bell or hammer shows, for the owner of that card (the Bell and Hammer when both show).',
      'A throw with no pips pays one counter to the Schimmel: from the thrower, or from the owner of the card whose symbol shows.',
      'The first throw worth more than the pot opens the Inn. From then on, whoever would take a throw worth more than the pot pays the difference to the Inn instead. Nobody ever pays themselves.',
      'The game ends when a throw takes exactly what is left in the pot. Whoever has most counters wins.'
    ],
    source: 'Glocke und Hammer as Ravensburger\'s rules of 1974 give it, after Erwin Glonnegger\'s Das große Spiele-Buch and the German Wikipedia. The hall gives a card nobody bids for to the auctioneer for one counter, and calls the game after 400 throws if the pot is never emptied exactly.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.purse = this.seatList().map(() => BH_START - BH_STAKE); this.pot = BH_STAKE * this.n;
      this.owner = Object.fromEntries(BH_CARDS.map(c => [c, -1]));
      const order = BH_CARDS.slice(); for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
      this.order = order; this.lot = 0; this.auctioneer = 0; this.stage = 'auction';
      this.innOpen = false; this.seed = null; this.throws = 0; this.last = null; this.over = null;
      this.startLot();
    },
    get card() { return this.order[this.lot]; },
    startLot() { this.bid = 0; this.bidder = -1; this.active = this.seatList(); this.toMove = (this.auctioneer + 1) % this.n; },
    get followPrompt() { return this.prompt0(); },
    prompt0() {
      if (this.stage === 'auction') return `${BH_NAME[this.card][0].toUpperCase() + BH_NAME[this.card].slice(1)} is for sale: ${this.bid ? `the bid is ${this.bid}, by ${this.whom(this.bidder)}` : 'no bid yet'}. Bid, or pass.`;
      return 'Throw the eight dice.';
    },
    steps(pl) { // the bids this player can make now: one more, two, five or ten more, as far as their counters go
      const lo = this.bid + 1, out = [];
      for (const d of [0, 1, 4, 9]) if (lo + d <= this.purse[pl] && !out.includes(lo + d)) out.push(lo + d);
      return out;
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'auction') {
        const name = BH_NAME[this.card];
        return this.steps(pl).map(n => ({ pl, kind: 'bid', n, label: `Bid ${n} for ${name}` })).concat([{ pl, kind: 'pass', label: this.bid ? 'Pass' : 'No bid' }]);
      }
      // The seed for the throws is drawn the first time a throw is offered, after the auction (the server's own
      // random numbers, online): nobody can know the dice while the cards are being bid for.
      if (this.seed == null) this.seed = (Math.random() * 4294967296) >>> 0;
      return [{ pl, kind: 'throw', faces: bhThrow(this.seed).faces, label: 'Throw the eight dice' }];
    },
    pay(from, to, n) { // a payment, as far as the payer's counters go
      const k = Math.min(n, this.purse[from]); this.purse[from] -= k; this.purse[to] += k; return k;
    },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'bid') {
        this.bid = m.n; this.bidder = pl;
        const note = `${this.who(pl)} ${this.v(pl, 'bid')} ${m.n} for ${BH_NAME[this.card]}.`;
        return this.nextBidder(note);
      }
      if (m.kind === 'pass') {
        this.active = this.active.filter(s => s !== pl);
        const note = `${this.who(pl)} ${this.v(pl, 'pass', 'passes')}.`;
        return this.nextBidder(note);
      }
      return this.throwDice(pl, m.faces);
    },
    nextBidder(note) {
      const left = this.active.filter(s => s !== this.bidder);
      if (this.bidder >= 0 && !left.length) return this.sell(note, this.bidder, this.bid);
      if (!this.active.length) return this.sell(note, this.auctioneer, Math.min(1, this.purse[this.auctioneer]), true);
      for (let k = 1; k <= this.n; k++) { const s = (this.toMove + k) % this.n; if (this.active.includes(s) && s !== this.bidder) { this.toMove = s; break; } }
      if (!this.steps(this.toMove).length && this.toMove !== this.bidder) { // cannot raise: passes at once
        const s = this.toMove; this.active = this.active.filter(x => x !== s);
        return this.nextBidder(note + ` ${this.who(s)} cannot raise, and ${this.v(s, 'pass', 'passes')}.`);
      }
      return { note, events: [{ type: 'bid' }] };
    },
    sell(note, w, price, unbid) {
      const card = this.card;
      this.purse[w] -= price; this.pot += price; this.owner[card] = w;
      note += unbid ? ` Nobody bids: ${BH_NAME[card]} goes to the auctioneer, ${this.whom(w)}, for ${price}.` : ` Sold: ${BH_NAME[card]} to ${this.whom(w)} for ${price}. The pot holds ${this.pot}.`;
      const events = [{ type: 'sold', card, seat: w, price }];
      this.lot++;
      if (this.lot < BH_CARDS.length) { this.startLot(); note += ` Next, ${BH_NAME[this.card]}.`; return { note, events }; }
      this.stage = 'throw'; this.seed = null; this.toMove = (this.auctioneer + 1) % this.n;
      note += ` Every card is sold, and the pot holds ${this.pot}. ${this.who(this.toMove)} ${this.v(this.toMove, 'throw')} first.`;
      events.push({ type: 'auctionDone' });
      return { note, events };
    },
    throwDice(pl, faces) {
      faces = faces || bhThrow(this.seed).faces;
      this.seed = bhThrow(this.seed).next; this.throws++;
      const P = bhPips(faces), sym = bhSymbol(faces), events = [{ type: 'throw', seat: pl, faces }];
      const nums = faces.slice(0, 6).map((x, i) => (x ? i + 1 : 0)).filter(Boolean);
      const symText = sym === 'both' ? 'the bell and the hammer' : sym ? `the ${sym}` : '';
      const shown = nums.length ? `${nums.join(' + ')}${nums.length > 1 ? ` (${P})` : ''}${symText ? `, and ${symText}` : ''}` : symText ? `no pips, only ${symText}` : 'only blanks';
      const cap = t => t[0].toUpperCase() + t.slice(1);
      // A seat as the subject of a sentence, and the card it answers for, if any.
      const subj = (s, card) => (card ? `${cap(BH_NAME[card])} (${this.whom(s)})` : this.who(s));
      const verb = (s, card, base, third) => (card || this.who(s) !== 'You' ? third || base + 's' : base);
      let note = `${this.who(pl)} ${this.v(pl, 'throw')} ${shown}. `;
      if (!P) {
        const payer = sym ? this.owner[sym] : pl, horse = this.owner.schimmel;
        if (payer === horse) note += 'The Schimmel would pay itself: nothing changes hands.';
        else { const k = this.pay(payer, horse, 1); events.push({ type: 'pay', from: payer, to: horse, n: k }); note += k ? `${subj(payer, sym)} ${verb(payer, sym, 'pay')} 1 to the Schimmel (${this.whom(horse)}).` : `${subj(payer, sym)} ${verb(payer, sym, 'owe')} the Schimmel 1, with nothing to pay it.`; }
      } else {
        const who = sym ? this.owner[sym] : pl;
        if (P <= this.pot) {
          this.pot -= P; this.purse[who] += P; events.push({ type: 'take', seat: who, n: P });
          note += `${subj(who, sym)} ${verb(who, sym, 'take')} ${P} from the pot${this.pot ? `, which holds ${this.pot}` : ', and empties it'}.`;
        } else {
          const opening = !this.innOpen, inn = this.owner.inn, over = P - this.pot; this.innOpen = true;
          note += `That is more than the pot's ${this.pot}${opening ? ', and the Inn opens' : ''}: `;
          if (who === inn) note += `${subj(who, sym)} ${verb(who, sym, 'keep')} the Inn, so nothing changes hands.`;
          else { const k = this.pay(who, inn, over); events.push({ type: 'pay', from: who, to: inn, n: k }); note += `${subj(who, sym)} ${verb(who, sym, 'pay')} ${k}${k < over ? ` (of ${over})` : ''} to the Inn (${this.whom(inn)}).`; }
          if (opening) events.push({ type: 'inn' });
        }
      }
      this.last = { seat: pl, faces, pips: P, sym };
      this.toMove = this.nextSeat(pl);
      if (!this.pot || this.throws >= BH_LIMIT) this.finishGame(!this.pot);
      return { note: note.trim(), events };
    },
    finishGame(exact) {
      const hi = Math.max(...this.purse), top = this.seatList().filter(s => this.purse[s] === hi);
      const text = `${exact ? 'The pot is empty.' : `After ${BH_LIMIT} throws the game is called.`} ${this.seatList().map(s => `${this.who(s) === 'You' ? 'You' : this.who(s).replace(/^The /, 'the ')} ${this.purse[s]}`).join(', ')}.`;
      if (this.n === 2 && !this.names) this.over = { winner: top.length > 1 ? -1 : top[0], title: top.length > 1 ? 'Even purses' : undefined, text };
      else this.over = { winner: top.length > 1 ? -1 : top[0], title: top.length > 1 ? `${top.map(s => this.who(s)).join(' and ')} share the win` : undefined, text };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe bids what a card is worth. It plays out the rest of the game many times over (the throws from
     * the pot as it will be once the auction is done) with each card in different hands, and counts what each
     * card wins its owner on average, less what it pays out. Fair bids up to most of that; Sharp, with more
     * games played out, up to all of it, less a little; Gentle bids on a whim. */
    worth(card, pot) {
      const key = `${card}:${pot}:${this.n}`, cache = this.worthCache || (BELLHAMMER.worthCache = {});
      if (cache[key] != null) return cache[key];
      const N = 300, total = Object.fromEntries(BH_CARDS.map(c => [c, 0]));
      for (let g = 0; g < N; g++) {
        // Five owners, all different (the thrower another seat again): what each card nets in one game.
        let p = pot, seed = (Math.random() * 4294967296) >>> 0;
        for (let t = 0; t < BH_LIMIT && p; t++) {
          const { faces, next } = bhThrow(seed); seed = next;
          const P = bhPips(faces), sym = bhSymbol(faces);
          if (!P) { if (sym) total[sym] -= 1; total.schimmel += 1; continue; }
          if (P <= p) { p -= P; if (sym) total[sym] += P; }
          else { if (sym) total[sym] -= P - p; total.inn += P - p; }
        }
      }
      for (const c of BH_CARDS) cache[c + ':' + pot + ':' + this.n] = total[c] / N;
      return cache[key];
    },
    aiPlan(pl) {
      const ms = this.legal(pl); if (!ms.length) return [];
      if (this.stage !== 'auction') return [ms[0]];
      // The pot the dice will play for: what is in it now, and about what the other cards will fetch.
      const left = BH_CARDS.length - this.lot - 1, pot = this.pot + this.bid + left * 4;
      const v = this.worth(this.card, Math.max(1, Math.round(pot / 4) * 4));
      const factor = LEVEL.name === 'gentle' ? 0.4 + Math.random() * 1.0 : LEVEL.name === 'sharp' ? 0.95 : 0.8;
      const limit = Math.floor(v * factor), bids = ms.filter(m => m.kind === 'bid' && m.n <= limit);
      if (!bids.length) return [ms[ms.length - 1]];
      // Raise by about half the room left below what the card is worth, so the bidding does not crawl.
      const aim = this.bid + Math.max(1, Math.floor((limit - this.bid) / 2));
      return [bids.filter(m => m.n <= aim).pop() || bids[0]];
    },
  };
