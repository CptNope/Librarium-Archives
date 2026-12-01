  /* -------------------------------------------------------------- Pinochle
   * Two-handed pinochle, the American game descended from bézique by way of the German binokel. A 48-card
   * pack, two of each card from the nine up, each with its own id 0-47: id % 24 is the card (suit * 6 + power),
   * id >= 24 the second copy. Power runs nine, jack, queen, king, ten, ace (0-5). Suits spades, hearts,
   * diamonds, clubs. pnFace turns an id into the number the other card tables use (suit * 13 + rank). The
   * engine is Bézique's, with pinochle's melds and its card points. */
  const PN_POW = ['nine', 'jack', 'queen', 'king', 'ten', 'ace'];
  const PN_POWS = ['nines', 'jacks', 'queens', 'kings', 'tens', 'aces'];
  const PN_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const PN_FACE_RANK = [8, 10, 11, 12, 9, 0];
  const pnSuit = b => ((b % 24) / 6) | 0, pnPow = b => b % 6;
  const pnFace = b => pnSuit(b) * 13 + PN_FACE_RANK[pnPow(b)];
  const pnName = b => `${PN_POW[pnPow(b)]} of ${PN_SUIT[pnSuit(b)]}`;
  const PN_9 = 0, PN_J = 1, PN_Q = 2, PN_K = 3, PN_T = 4, PN_A = 5;
  const PN_POINTS = [0, 2, 3, 4, 10, 11];
  const pnPoints = b => PN_POINTS[pnPow(b)];
  const isPnQS = b => pnSuit(b) === 0 && pnPow(b) === PN_Q, isPnJD = b => pnSuit(b) === 2 && pnPow(b) === PN_J;
  const PN_AROUND = { [PN_A]: 100, [PN_K]: 80, [PN_Q]: 60, [PN_J]: 40 };
  /* Pinochle for three or four: auction pinochle. Three play each for themselves with fifteen cards and a widow
   * of three; four play in partnerships (seats 0 and 2 against 1 and 3), twelve cards each and no widow. After
   * the auction the high bidder (at three, taking up the widow and burying three in its place) names trumps;
   * then every hand's meld is counted, and the twelve or fifteen tricks are played under the strict rules from
   * the first: follow suit, beat the card winning the trick if you can, and if you cannot follow, trump (over
   * any trump already in it) if you can. A side scores its meld only if it takes a trick. The bidder's side
   * must make its bid in meld and cards together, or it loses the bid. */
  const PN_MIN_BID = 200;
  // The meld in a hand with trumps t (or none, t = -1), in the three classes, each card counting once in each.
  function pnMeld(hand, t) {
    const cnt = (su, pw) => hand.filter(b => pnSuit(b) === su && pnPow(b) === pw).length;
    const parts = []; let pts = 0;
    const add = (n, label) => { pts += n; parts.push(label); };
    if (t >= 0) {
      const runs = Math.min(...[PN_A, PN_T, PN_K, PN_Q, PN_J].map(pw => cnt(t, pw)));
      if (runs === 2) add(1500, `a double run in ${PN_SUIT[t]}`); else if (runs === 1) add(150, `a run in ${PN_SUIT[t]}`);
      const royal = Math.min(cnt(t, PN_K), cnt(t, PN_Q)) - runs;
      for (let k = 0; k < royal; k++) add(40, 'a royal marriage');
      const dix = cnt(t, PN_9); for (let k = 0; k < dix; k++) add(10, 'the dix');
    }
    for (let su = 0; su < 4; su++) if (su !== t) { const m = Math.min(cnt(su, PN_K), cnt(su, PN_Q)); for (let k = 0; k < m; k++) add(20, `a marriage in ${PN_SUIT[su]}`); }
    for (const pw of [PN_A, PN_K, PN_Q, PN_J]) {
      const k = Math.min(...[0, 1, 2, 3].map(su => cnt(su, pw)));
      if (k >= 2) add(PN_AROUND[pw] * 10, `double ${PN_POWS[pw]} around`); else if (k === 1) add(PN_AROUND[pw], `${PN_POWS[pw]} around`);
    }
    const p = Math.min(hand.filter(isPnQS).length, hand.filter(isPnJD).length);
    if (p >= 2) add(300, 'double pinochle'); else if (p === 1) add(40, 'a pinochle');
    return { pts, parts };
  }
  const pnList = a => (a.length > 2 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(' and '));
  // A meld's parts, with any part made twice said once ("two marriages in hearts", "both dixes").
  const pnParts = parts => [...new Set(parts)].map(x => { const k = parts.filter(y => y === x).length; return k < 2 ? x : x === 'the dix' ? 'both dixes' : x.replace(/^a /, 'two ').replace(/marriage/, 'marriages'); });
  const PN_AUCTION = {
    aInit() {
      const n = this.n;
      this.colours = n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n; this.total = Array(this.sides).fill(0);
      this.deals = 0; this.dealer = n - 2; this.over = null; this.decided = null; // so the first dealer sits on your right, and you bid first
      this.aDeal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    plural(t) { return this.n === 4 || this.who(t) === 'You'; },
    aDeal() {
      const n = this.n, per = n === 3 ? 15 : 12, d = Array.from({ length: 48 }, (_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.dealer = (this.dealer + 1) % n; this.deals++;
      this.hands = this.seatList().map(s => d.slice(s * per, (s + 1) * per));
      this.widow = d.slice(n * per); this.widowShown = []; this.buried = [];
      this.stock = []; this.turnUp = null; this.melds = this.hands.map(() => []); this.used = {}; this.closed = true; this.dixDone = true; this.dixNote = ''; this.log = [];
      this.won = this.hands.map(() => []); this.score = Array(this.sides).fill(0); this.trick = []; this.lastTrick = null; this.played = []; this.notes = [];
      this.trump = -1; this.meldOf = this.hands.map(() => null);
      this.bids = this.hands.map(() => null); this.passed = this.hands.map(() => false); this.high = 0; this.highBy = -1; this.bidder = -1; this.bid = 0;
      this.stage = 'bid'; this.toMove = (this.dealer + 1) % n;
      this.seatList().forEach(s => this.sortHand(s));
    },
    nextBid() { return this.high ? this.high + 10 : PN_MIN_BID; },
    aPrompt(me = 0) {
      const G = this, s = G.stage;
      if (s === 'next') return G.notes.join(' ') + (G.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (s === 'bid') return G.highBy >= 0 ? `The bid is ${G.high}, ${G.who(G.highBy) === 'You' ? 'yours' : `${G.whose(G.highBy, true)}`}. Bid more, or pass.` : `Bid at least ${PN_MIN_BID} to name trumps, or pass. Your bid is what your ${G.n === 4 ? 'side' : 'hand'} must make in meld and cards.`;
      if (s === 'bury') return `You took the widow. Bury ${3 - G.buried.length === 1 ? 'one more card' : `${3 - G.buried.length} cards`} face down: they count for you at the end.`;
      if (s === 'trump') return `You won the auction at ${G.bid}. Name trumps.`;
      const t = PN_SUIT[G.trump];
      if (!G.trick.length) return `Lead any card. Trumps are ${t}.`;
      return `Follow suit and beat the winning card if you can; if you have none of the suit, trump if you can. Trumps are ${t}.`;
    },
    // The card winning a trick so far: a trump over any other suit, else the highest of the suit led; of two the same, the first played.
    aBest(trick = this.trick) { let b = trick[0]; for (const x of trick.slice(1)) { const same = pnSuit(x.c) === pnSuit(b.c); if (same ? pnPow(x.c) > pnPow(b.c) : pnSuit(x.c) === this.trump) b = x; } return b; },
    aLegalCards(pl) {
      const h = this.hands[pl]; if (!this.trick.length) return h.slice();
      const lead = this.trick[0].c, su = pnSuit(lead), best = this.aBest().c, follow = h.filter(b => pnSuit(b) === su);
      if (follow.length) {
        if (pnSuit(best) !== su) return follow; // trumped already: any card of the suit
        const beat = follow.filter(b => pnPow(b) > pnPow(best)); return beat.length ? beat : follow;
      }
      const trumps = h.filter(b => pnSuit(b) === this.trump);
      if (trumps.length) { if (pnSuit(best) !== this.trump) return trumps; const over = trumps.filter(b => pnPow(b) > pnPow(best)); return over.length ? over : trumps; }
      return h.slice();
    },
    aLegal(pl) {
      if (this.over || pl !== this.toMove) return [];
      const s = this.stage;
      if (s === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }];
      if (s === 'bid') {
        const n = this.nextBid(), steps = [0, 10, 20, 50, 100].map(k => n + k);
        return [{ pl, kind: 'bid', amount: 0, label: 'Pass' }].concat(steps.map(a => ({ pl, kind: 'bid', amount: a, label: `Bid ${a}` })));
      }
      if (s === 'bury') return this.hands[pl].map(c => ({ pl, kind: 'bury', c }));
      if (s === 'trump') return [0, 1, 2, 3].map(su => ({ pl, kind: 'trump', suit: su, label: PN_SUIT[su][0].toUpperCase() + PN_SUIT[su].slice(1) }));
      return this.aLegalCards(pl).map(c => ({ pl, kind: 'play', c }));
    },
    aApply(m) {
      const pl = m.pl, n = this.n, events = [], notes = [];
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.aDeal(); events.push({ type: 'deal' });
        return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal')}. ${this.who(this.toMove)} ${this.v(this.toMove, 'bid')} first.`, events };
      }
      if (m.kind === 'bid') {
        if (m.amount) { this.high = m.amount; this.highBy = pl; this.bids[pl] = m.amount; notes.push(`${this.who(pl)} ${this.v(pl, 'bid')} ${m.amount}.`); }
        else { this.passed[pl] = true; this.bids[pl] = 'pass'; notes.push(`${this.who(pl)} ${this.v(pl, 'pass', 'passes')}.`); }
        events.push({ type: 'bid', pl, amount: m.amount });
        const left = this.seatList().filter(s => !this.passed[s]);
        if (left.length === 1 && (this.highBy === left[0] || this.highBy < 0)) {
          // The auction is over: the last left in has it, at the minimum if nobody bid.
          const b = this.bidder = left[0]; this.bid = Math.max(this.high, PN_MIN_BID); this.highBy = b; this.high = this.bid;
          notes.push(`${this.who(b)} ${this.v(b, 'win')} the auction at ${this.bid}${this.bids[b] === null ? ', as the last left in' : ''}.`);
          if (n === 3) {
            this.widowShown = this.widow.slice(); this.hands[b].push(...this.widow); this.widow = []; this.sortHand(b);
            events.push({ type: 'widow', pl: b, cards: this.widowShown.slice() });
            notes.push(`The widow: ${pnList(this.widowShown.map(c => 'the ' + pnName(c)))}. ${this.who(b)} ${this.v(b, 'take')} it up and ${this.v(b, 'bury', 'buries')} three.`);
            this.stage = 'bury';
          } else this.stage = 'trump';
          this.toMove = b;
        } else {
          let nx = pl; for (let k = 1; k <= n; k++) { const s = (pl + k) % n; if (!this.passed[s]) { nx = s; break; } }
          this.toMove = nx;
        }
        return this.aRes(pl, notes, events);
      }
      if (m.kind === 'bury') {
        const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1); this.buried.push(m.c); events.push({ type: 'bury', pl, c: m.c });
        if (this.buried.length >= 3) { this.stage = 'trump'; notes.push(`${this.who(pl)} ${this.v(pl, 'bury', 'buries')} three cards.`); }
        return this.aRes(pl, notes, events);
      }
      if (m.kind === 'trump') {
        this.trump = m.suit; this.seatList().forEach(s => this.sortHand(s));
        notes.push(`${this.who(pl)} ${this.v(pl, 'name')} ${PN_SUIT[m.suit]} as trumps.`);
        for (const s of this.seatList()) {
          const md = this.meldOf[s] = pnMeld(this.hands[s], this.trump);
          notes.push(md.pts ? `${this.who(s)} ${this.v(s, 'meld')} ${pnList(pnParts(md.parts))}: ${md.pts}.` : `${this.who(s)} ${this.v(s, 'have', 'has')} no meld.`);
        }
        events.push({ type: 'trump', suit: m.suit });
        this.stage = 'play'; this.toMove = this.bidder;
        return this.aRes(pl, notes, events);
      }
      // A card to the trick.
      const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1); this.played.push(m.c); this.trick.push({ pl, c: m.c });
      events.push({ type: 'play', pl, c: m.c });
      if (this.trick.length < n) { this.toMove = (pl + 1) % n; return this.aRes(pl, notes, events); }
      const w = this.aBest().pl, cards = this.trick.map(t => t.c), pts = cards.reduce((t, c) => t + pnPoints(c), 0);
      this.won[w].push(...cards); this.lastTrick = { cards, winner: w, seats: this.trick.map(t => t.pl) }; this.trick = []; this.toMove = w;
      this.score[this.sideOf(w)] += pts;
      events.push({ type: 'trick', winner: w });
      notes.push(`${this.who(w)} ${this.v(w, 'take')} the trick${pts ? ` (${pts} in cards)` : ''}.`);
      if (this.hands.every(x => !x.length)) notes.push(this.aEnd(w));
      return this.aRes(pl, notes, events);
    },
    aRes(pl, notes, events) {
      const res = { note: notes.join(' '), events };
      if (this.toMove === pl && !this.over && this.stage !== 'next' && (this.stage === 'bury' || this.stage === 'trump')) res.followUp = this.aLegal(pl);
      return res;
    },
    aEnd(last) {
      const notes = [], n = this.n, S = this.sides, bs = this.sideOf(this.bidder);
      this.score[this.sideOf(last)] += 10;
      const buried = this.buried.reduce((t, c) => t + pnPoints(c), 0);
      if (buried) this.score[bs] += buried;
      const tookTrick = Array.from({ length: S }, (_, t) => this.seatList().some(s => this.sideOf(s) === t && this.won[s].length));
      const meld = Array.from({ length: S }, (_, t) => this.seatList().filter(s => this.sideOf(s) === t).reduce((x, s) => x + (this.meldOf[s] ? this.meldOf[s].pts : 0), 0));
      notes.push(`10 to ${this.sideName(this.sideOf(last))} for the last trick.${buried ? ` The buried cards count ${buried} for ${this.sideName(bs)}.` : ''}`);
      const deal = [];
      for (let t = 0; t < S; t++) {
        const m = tookTrick[t] ? meld[t] : 0, got = m + this.score[t];
        if (t === bs) {
          const made = got >= this.bid;
          deal[t] = made ? got : -this.bid;
          notes.push(made ? `${this.sideName(t, true)} ${this.plural(t) ? 'make' : 'makes'} the bid of ${this.bid}, with ${m} in meld and ${this.score[t]} in cards: ${got}.` : `${this.sideName(t, true)} ${this.plural(t) ? 'go' : 'goes'} set: ${got} is short of ${this.bid}, and the bid comes off.`);
        } else {
          deal[t] = got;
          notes.push(`${this.sideName(t, true)}: ${m} in meld${meld[t] && !tookTrick[t] ? ' (lost: no trick taken)' : ''} and ${this.score[t]} in cards, ${got}.`);
        }
        this.total[t] += deal[t];
      }
      const all = Array.from({ length: S }, (_, t) => `${this.sideName(t)} ${this.total[t]}`).join(', ');
      if (this.variant !== 'deal') notes.push(`Game: ${all}.`);
      const done = this.variant === 'deal' || this.total.some(x => x >= this.limit);
      if (done) {
        // Past the mark together, the bidder's side goes out first; otherwise the highest.
        const over = Array.from({ length: S }, (_, t) => t).filter(t => this.variant === 'deal' || this.total[t] >= this.limit);
        const hi = Math.max(...over.map(t => this.total[t])), top = over.filter(t => this.total[t] === hi);
        const w = over.includes(bs) && this.variant !== 'deal' && this.total[bs] >= this.limit ? bs : top.length === 1 ? top[0] : -1;
        if (w >= 0) {
          const nm = this.sideName(w, true);
          this.decided = { winner: w, seats: this.seatList().filter(s => this.sideOf(s) === w), title: `${nm} ${this.plural(w) ? 'win' : 'wins'} at Pinochle`, text: `${this.variant === 'deal' ? 'After one deal' : `After ${this.deals} deal${this.deals > 1 ? 's' : ''}`}: ${all}.` };
        } else if (this.variant === 'deal') this.decided = { winner: -1, seats: [], title: 'A drawn game', text: `Level: ${all}.` };
        else notes.push('Level past the mark: another deal.');
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    /* The Scribe's auction: what its hand is worth in each suit as trumps (its meld, and a share of the cards
     * by its trumps and aces, with the widow's hope at three and a partner's help at four), bidding while the
     * next bid is within that, and not over its partner without a good deal more. */
    aWorth(pl, hand = this.hands[pl]) {
      let best = 0, suit = 0;
      for (let t = 0; t < 4; t++) {
        const tl = hand.filter(b => pnSuit(b) === t).length, aces = hand.filter(b => pnPow(b) === PN_A).length, tens = hand.filter(b => pnPow(b) === PN_T && pnSuit(b) === t).length;
        const share = this.n === 3 ? Math.min(0.85, 0.12 + 0.045 * tl + 0.035 * aces + 0.02 * tens) : Math.min(0.9, 0.3 + 0.03 * tl + 0.025 * aces + 0.015 * tens);
        const v = pnMeld(hand, t).pts + 250 * share + (this.n === 3 ? 20 : 40);
        if (v > best) { best = v; suit = t; }
      }
      return { worth: best, suit };
    },
    aKeep(pl, b, t) { // how much a card is wanted, with trumps t
      const h = this.hands[pl], base = pnMeld(h, t).pts, without = h.slice(); without.splice(without.indexOf(b), 1);
      const meldLoss = base - pnMeld(without, t).pts, suitLen = h.filter(x => pnSuit(x) === pnSuit(b)).length;
      return meldLoss * 2 + (pnSuit(b) === t ? 40 : 0) + pnPow(b) * 2 + suitLen * 3 - (pnPoints(b) >= 10 && pnSuit(b) !== t && suitLen <= 2 ? 6 : 0);
    },
    aPlan(pl) {
      const s = this.stage, gentle = LEVEL.name === 'gentle';
      if (s === 'next') return [{ pl, kind: 'next' }];
      if (s === 'bid') {
        const nx = this.nextBid(), { worth } = this.aWorth(pl), margin = gentle ? -20 + Math.random() * 40 : LEVEL.name === 'sharp' ? 0 : 10;
        const partnerHigh = this.n === 4 && this.highBy >= 0 && this.sideOf(this.highBy) === this.sideOf(pl);
        const ok = nx <= worth - margin && (!partnerHigh || nx + 50 <= worth - margin);
        return [{ pl, kind: 'bid', amount: ok ? nx : 0 }];
      }
      if (s === 'bury') {
        const { suit } = this.aWorth(pl), h = this.hands[pl].slice();
        const order = h.map(b => [b, this.aKeep(pl, b, suit) + (gentle ? Math.random() * 20 : 0)]).sort((a, b) => a[1] - b[1]);
        return order.slice(0, 3 - this.buried.length).map(([c]) => ({ pl, kind: 'bury', c }));
      }
      if (s === 'trump') return [{ pl, kind: 'trump', suit: this.aWorth(pl).suit }];
      const ms = this.aLegalCards(pl);
      if (ms.length === 1) return [{ pl, kind: 'play', c: ms[0] }];
      if (gentle && Math.random() < 0.35) return [{ pl, kind: 'play', c: ms[(Math.random() * ms.length) | 0] }];
      const low = cs => cs.reduce((x, y) => (pnPow(y) < pnPow(x) || (pnPow(y) === pnPow(x) && pnSuit(y) !== this.trump && pnSuit(x) === this.trump) ? y : x));
      const rich = cs => cs.reduce((x, y) => (pnPoints(y) > pnPoints(x) ? y : x));
      if (!this.trick.length) {
        // Lead a card nothing unseen can beat; the bidder draws trumps while it holds many; else something low.
        const gone = new Set(this.played.concat(this.hands[pl]));
        const master = b => { if (pnSuit(b) !== this.trump && this.n > 2) { /* a trump could still take it */ }
          for (let p = pnPow(b) + 1; p < 6; p++) for (const cp of [0, 24]) { if (!gone.has(cp + pnSuit(b) * 6 + p)) return false; } return true; };
        const cash = ms.filter(b => master(b) && pnSuit(b) !== this.trump && pnPoints(b) >= 10);
        if (cash.length) return [{ pl, kind: 'play', c: cash[0] }];
        const tr = ms.filter(b => pnSuit(b) === this.trump);
        if (this.sideOf(pl) === this.sideOf(this.bidder) && tr.length >= 4) return [{ pl, kind: 'play', c: tr.reduce((x, y) => (pnPow(y) > pnPow(x) ? y : x)) }];
        const plain = ms.filter(b => pnSuit(b) !== this.trump && pnPoints(b) < 10);
        return [{ pl, kind: 'play', c: low(plain.length ? plain : ms) }];
      }
      // Following: when the trick is its side's (and will stay so if it is the last to play), give it points;
      // otherwise play as cheaply as the rules allow.
      const best = this.aBest(), mine = this.sideOf(best.pl) === this.sideOf(pl) && best.pl !== pl, last = this.trick.length === this.n - 1;
      const beats = b => (pnSuit(b) === pnSuit(best.c) ? pnPow(b) > pnPow(best.c) : pnSuit(b) === this.trump);
      if (mine && (last || pnPow(best.c) === PN_A || pnSuit(best.c) === this.trump)) { const safe = ms.filter(b => !beats(b)); return [{ pl, kind: 'play', c: rich(safe.length ? safe : ms) }]; }
      const winners = ms.filter(beats);
      if (winners.length && last) return [{ pl, kind: 'play', c: rich(winners) }];
      return [{ pl, kind: 'play', c: low(ms) }];
    },
  };
  const PINOCHLE = {
    ...PLAYERS, ...PN_AUCTION, maxPlayers: 4,
    id: 'pinochle', name: 'Pinochle', dice: false, online: false, cardName: pnName, face: pnFace,
    get first() { return this.toMove === undefined ? 1 : this.toMove; }, // at two the Scribe leads the first deal
    variants: [{ id: '1000', label: 'To 1,000' }, { id: 'deal', label: 'One deal' }], variant: '1000', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'deal' ? 'deal' : '1000'; },
    get followPrompt() { return this.prompt0(); },
    get many() { return (this.n || 2) > 2; },
    rules: [
      'A 48-card pinochle pack: two of every card from the nine to the ace in each suit, ranking ace, ten, king, queen, jack, nine. Each of you gets twelve; the next card is turned up for trumps and the rest are the stock.',
      'While the stock lasts you need not follow suit. The higher card of the suit led wins, a trump beats any other suit, and of two identical cards the first played wins. The winner may then meld once, and draws first; the loser draws next.',
      'Melds are laid face up and can still be played to tricks. Run (ace, ten, king, queen, jack of trumps) 150. Royal marriage (king and queen of trumps) 40, other marriages 20. Aces around (one of each suit) 100, kings around 80, queens around 60, jacks around 40. Pinochle (queen of spades and jack of diamonds) 40, double pinochle 300. The dix (nine of trumps) 10; the first one shown is exchanged for the turned-up card. A card may count again in another kind of meld, never the same kind.',
      'When the stock is gone (the loser of that trick takes the turned-up card), melds return to the hand and the last twelve tricks are played strictly: follow suit and win the trick if you can; if you cannot follow, trump if you can.',
      'Cards taken in tricks count: ace 11, ten 10, king 4, queen 3, jack 2, and 10 for the last trick. The first to 1,000 at the end of a deal wins.',
      'Three or four can play auction pinochle instead (choose in Options). Three play each for themselves with fifteen cards each and three in a widow; four play in partnerships, you and North against West and East, twelve cards each. Starting at the dealer\'s left, each bids, at least 200 and up by tens, or passes and is out of the auction. The high bidder (at three, taking up the widow and burying three cards, which count for them) names trumps. Every hand then counts its meld at once: the same melds as above, doubled ones (a double run 1,500, double aces around 1,000 and so on) and each nine of trumps 10. The bidder leads, and every trick is played strictly: follow suit and beat the winning card if you can; if you cannot follow, trump, over any trump already played, if you can. A side keeps its meld only if it takes a trick. The bidder\'s side must make its bid in meld and cards together, or the bid comes off its score.'
    ],
    source: 'Two-handed pinochle after pagat.com, which follows the American books. One meld after each trick won, chosen from a list; the run on a royal marriage already down scores the 110 it adds, and double pinochle on a pinochle already down 260.',
    init() {
      this.n = this.playerCount();
      if (this.n > 2) return this.aInit();
      this.colours = ['South', 'North']; this.sides = 2;
      this.total = [0, 0]; this.deals = 0; this.dealer = 0; this.over = null; this.decided = null; this.deal();
    },
    deal() {
      const d = Array.from({ length: 48 }, (_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      const leader = 1 - this.dealer;
      this.hands = [[], []]; this.hands[leader] = d.slice(0, 12); this.hands[this.dealer] = d.slice(12, 24);
      this.turnUp = d[24]; this.trump = pnSuit(this.turnUp); this.stock = d.slice(25);
      this.melds = [[], []]; this.used = {}; this.won = [[], []]; this.score = [0, 0]; this.trick = []; this.lastTrick = null; this.dixDone = false;
      this.closed = false; this.stage = 'play'; this.toMove = leader; this.played = []; this.notes = []; this.deals++; this.log = []; this.dixNote = '';
    },
    // Online, a hand this seat cannot see holds backs (negative numbers), which are kept in number order, as the server sends them.
    sortHand(pl) { const t = this.trump; this.hands[pl].sort((a, b) => (a < 0 || b < 0 ? a - b : ((pnSuit(a) === t) - (pnSuit(b) === t)) || pnSuit(a) - pnSuit(b) || pnPow(a) - pnPow(b) || a - b)); },
    get limit() { return this.variant === 'deal' ? 0 : 1000; },
    prompt0(me = 0) {
      if (this.many) return this.aPrompt(me);
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'meld') return 'You won the trick. Choose a meld to score, or none.';
      const t = PN_SUIT[this.trump];
      if (this.closed) return this.trick.length ? `Follow suit and beat the card if you can; if you have none of its suit, trump (${t}) if you can.` : `The stock is gone: lead a card. Trumps are ${t}.`;
      return this.trick.length ? `Play any card: the higher of its suit wins, or a trump. Trumps are ${t}.` : `Lead a card. Trumps are ${t}.`;
    },
    // Every card a player can play from: the hand and, while the stock lasts, the melds on the table.
    holding(pl) { return this.hands[pl].concat(this.melds[pl]); },
    legalCards(pl) {
      const all = this.holding(pl);
      if (!this.closed || !this.trick.length) return all;
      const lead = this.trick[0].c, su = pnSuit(lead), follow = all.filter(b => pnSuit(b) === su);
      if (follow.length) { const beat = follow.filter(b => pnPow(b) > pnPow(lead)); return beat.length ? beat : follow; }
      const trumps = all.filter(b => pnSuit(b) === this.trump);
      return trumps.length ? trumps : all;
    },
    usedIn(b, kind) { return (this.used[b] || []).includes(kind); },
    // The melds a player could make now, each with the cards it uses: one of every kind and suit that is open.
    meldOptions(pl) {
      if (this.closed) return [];
      const hand = this.hands[pl], table = this.melds[pl], all = hand.concat(table), out = [], t = this.trump;
      // Pick one card for each need, preferring cards already on the table, so long as one comes from the hand.
      const choose = (needs, kind, extra) => {
        const opts = needs.map(f => all.filter(b => f(b) && !this.usedIn(b, kind) && (!extra || extra(b))));
        if (opts.some(o => !o.length)) return null;
        const pickT = opts.map(o => o.find(b => table.includes(b)) ?? o[0]);
        if (new Set(pickT).size < pickT.length) { // two needs met by one card: only double pinochle can do that
          const seen = new Set(), res = [];
          for (const o of opts) { const b = o.find(x => !seen.has(x)); if (b === undefined) return null; seen.add(b); res.push(b); }
          return res.some(b => hand.includes(b)) ? res : null;
        }
        if (pickT.some(b => hand.includes(b))) return pickT;
        for (let i = 0; i < opts.length; i++) { const h = opts[i].find(b => hand.includes(b) && !pickT.includes(b)); if (h !== undefined) { const r = pickT.slice(); r[i] = h; return r; } }
        return null;
      };
      const is = (su, pw) => b => pnSuit(b) === su && pnPow(b) === pw;
      const seq = choose([PN_A, PN_T, PN_K, PN_Q, PN_J].map(pw => is(t, pw)), 'sequence');
      // A run built on a royal marriage already down scores only the 110 it adds.
      if (seq) { const onMarriage = seq.filter(b => this.usedIn(b, 'marriage') && table.includes(b)).length === 2; const p = onMarriage ? 110 : 150; out.push({ kind: 'meld', type: 'sequence', cards: seq, pts: p, label: `Run in ${PN_SUIT[t]} (${p})` }); }
      for (let su = 0; su < 4; su++) {
        const mar = choose([is(su, PN_K), is(su, PN_Q)], 'marriage', b => !this.usedIn(b, 'sequence'));
        if (mar) out.push({ kind: 'meld', type: 'marriage', cards: mar, pts: su === t ? 40 : 20, label: `${su === t ? 'Royal marriage' : 'Marriage'} in ${PN_SUIT[su]} (${su === t ? 40 : 20})` });
      }
      for (const pw of [PN_A, PN_K, PN_Q, PN_J]) { // one of each suit
        const four = choose([0, 1, 2, 3].map(su => is(su, pw)), 'four');
        if (four) out.push({ kind: 'meld', type: 'four', cards: four, pts: PN_AROUND[pw], label: `${PN_POWS[pw][0].toUpperCase() + PN_POWS[pw].slice(1)} around (${PN_AROUND[pw]})` });
      }
      const qs = all.filter(b => isPnQS(b)), jd = all.filter(b => isPnJD(b));
      if (qs.length === 2 && jd.length === 2 && ![...qs, ...jd].some(b => this.usedIn(b, 'double')) && [...qs, ...jd].some(b => hand.includes(b))) {
        const p = [...qs, ...jd].filter(b => this.usedIn(b, 'bezique') && table.includes(b)).length >= 2 ? 260 : 300; // on a pinochle already down
        out.push({ kind: 'meld', type: 'double', cards: [...qs, ...jd], pts: p, label: `Double pinochle (${p})` });
      }
      const bez = choose([isPnQS, isPnJD], 'bezique');
      if (bez) out.push({ kind: 'meld', type: 'bezique', cards: bez, pts: 40, label: 'Pinochle (40)' });
      const dix = hand.find(b => pnSuit(b) === t && pnPow(b) === PN_9 && !this.usedIn(b, 'dix'));
      if (dix !== undefined) {
        const swap = this.stock.length && this.turnUp !== null && pnPow(this.turnUp) !== PN_9 && !this.dixDone; // only the first dix is exchanged
        out.push({ kind: 'meld', type: 'dix', cards: [dix], pts: 10, swap: !!swap, label: swap ? `Exchange the nine of trumps for the ${pnName(this.turnUp)} (10)` : 'Show the nine of trumps (10)' });
      }
      return out.sort((a, b) => b.pts - a.pts);
    },
    legal(pl) {
      if (this.many) return this.aLegal(pl);
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }];
      if (this.stage === 'meld') { const opts = this.meldOptions(pl); return opts.map(m => Object.assign({ pl }, m)).concat([Object.assign({ pl, kind: 'meld', type: 'none', cards: [], pts: 0, label: 'No meld' }, opts.length ? {} : { auto: true })]); }
      return this.legalCards(pl).map(c => ({ pl, kind: 'play', c }));
    },
    // Drawing after a trick: the winner first. The last card of the stock goes to the winner and the turn-up to the loser.
    draw(w, events) {
      if (this.closed || !this.stock.length) return '';
      const a = this.stock.shift(); let b;
      if (this.stock.length) b = this.stock.shift(); else { b = this.turnUp; this.turnUp = null; }
      this.hands[w].push(a); this.hands[1 - w].push(b);
      events.push({ type: 'draw', cards: [[w, a], [1 - w, b]] });
      if (!this.stock.length && this.turnUp === null) { // the close: melds go back to the hand, and play turns strict
        this.closed = true;
        for (const pl of [0, 1]) { this.hands[pl].push(...this.melds[pl]); this.melds[pl] = []; }
        events.push({ type: 'close' });
        this.sortHand(0); this.sortHand(1);
        return ' The stock is gone: melds go back to the hand, and now you must follow suit and win if you can.';
      }
      this.sortHand(0); this.sortHand(1);
      return '';
    },
    apply(m) {
      if (this.many) return this.aApply(m);
      const pl = m.pl, Y = pl === 0;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = 1 - this.dealer; this.deal(); this.sortHand(0); this.sortHand(1);
        return { note: (this.toMove === 0 ? 'The Scribe deals. You lead.' : 'You deal. The Scribe leads.') + (this.dixNote ? ' ' + this.dixNote : ''), events: [{ type: 'deal' }] };
      }
      if (m.kind === 'meld') {
        const events = []; let note = '';
        if (m.type !== 'none') {
          for (const b of m.cards) {
            (this.used[b] = this.used[b] || []).push(m.type);
            if (m.type !== 'dix' && this.hands[pl].includes(b)) { this.hands[pl].splice(this.hands[pl].indexOf(b), 1); this.melds[pl].push(b); }
          }
          if (m.type === 'dix') this.dixDone = true;
          if (m.type === 'dix' && m.swap) { const h = this.hands[pl], i = h.indexOf(m.cards[0]); h[i] = this.turnUp; this.turnUp = m.cards[0]; events.push({ type: 'swap', pl, got: h[i], gave: m.cards[0] }); }
          this.score[pl] += m.pts;
          events.push({ type: 'meld', pl, cards: m.cards.slice(), meld: m.type });
          const what = { sequence: `a run in ${PN_SUIT[this.trump]}`, double: 'double pinochle', bezique: 'a pinochle', four: m.label.replace(/ \(\d+\)$/, '').toLowerCase(), marriage: 'a ' + m.label.replace(/ \(\d+\)$/, '').toLowerCase() }[m.type];
          note = m.type === 'dix' ? `${this.who(pl)} ${m.swap ? (Y ? 'exchange' : 'exchanges') + ' the dix, the nine of trumps, for the turn-up' : (Y ? 'show' : 'shows') + ' the dix'}: 10.` : `${this.who(pl)} ${Y ? 'meld' : 'melds'} ${what}: ${m.pts}.`;
          this.log.push([pl, m.label]);
        }
        this.sortHand(pl);
        note += this.draw(pl, events);
        this.stage = 'play'; this.toMove = pl;
        return { note: note.trim(), events };
      }
      // A card played to a trick, from the hand or from the melds on the table.
      const fromMeld = this.melds[pl].includes(m.c), src = fromMeld ? this.melds[pl] : this.hands[pl];
      src.splice(src.indexOf(m.c), 1); this.played.push(m.c);
      const events = [{ type: 'play', pl, c: m.c, fromMeld }];
      if (!this.trick.length) { this.trick.push({ pl, c: m.c }); this.toMove = 1 - pl; return { note: '', events }; }
      const lead = this.trick[0]; this.trick.push({ pl, c: m.c });
      const beats = (pnSuit(m.c) === pnSuit(lead.c) && pnPow(m.c) > pnPow(lead.c)) || (pnSuit(m.c) === this.trump && pnSuit(lead.c) !== this.trump);
      const w = beats ? pl : lead.pl;
      const cards = this.trick.map(t => t.c);
      this.won[w].push(...cards); this.lastTrick = { cards, winner: w }; this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w });
      const pts = cards.reduce((t, c) => t + pnPoints(c), 0);
      let note = `${this.who(w)} ${w ? 'takes' : 'take'} the trick${pts ? ` (${pts} in cards)` : ''}.`;
      if (!this.holding(0).length && !this.holding(1).length) { note += ' ' + this.endDeal(w); return { note, events }; }
      // Online the winner always comes to the meld (played for them when they have none): a page cannot tell from a hand it sees as backs.
      if (!this.closed && (this.online || this.meldOptions(w).length)) { this.stage = 'meld'; return { note, events }; }
      note += this.draw(w, events);
      return { note, events };
    },
    endDeal(last) {
      const notes = [];
      this.score[last] += 10; notes.push(`10 to ${last ? 'the Scribe' : 'you'} for the last trick.`);
      const b = this.won.map(cs => cs.reduce((t, c) => t + pnPoints(c), 0));
      this.score[0] += b[0]; this.score[1] += b[1];
      notes.push(`Cards taken: you ${b[0]}, the Scribe ${b[1]}.`);
      this.total[0] += this.score[0]; this.total[1] += this.score[1];
      notes.push(`This deal: you ${this.score[0]}, the Scribe ${this.score[1]}.` + (this.variant === 'deal' ? '' : ` Game: you ${this.total[0]}, the Scribe ${this.total[1]}.`));
      const [x, y] = this.total, done = this.variant === 'deal' || Math.max(x, y) >= this.limit;
      if (done && x !== y) {
        const w = x > y ? 0 : 1;
        this.decided = { winner: w, title: w ? 'The Scribe wins at Pinochle' : 'You win at Pinochle', text: `${Math.max(x, y)} points to ${Math.min(x, y)}${this.deals > 1 ? ` after ${this.deals} deals` : ''}.` };
      } else if (done) {
        if (this.variant === 'deal') this.decided = { winner: -1, title: 'A drawn game', text: `${x} points each.` };
        else notes.push('Level past 1,000: another deal.');
      }
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    /* The Scribe keeps what scores: aces and tens count most in tricks, trumps win them, and kings, queens, the
     * queen of spades and the jack of diamonds make melds. It plays from what it can see: its own hand,
     * both players' melds and the cards already played. */
    keep(pl, b) {
      const all = this.holding(pl), pw = pnPow(b), su = pnSuit(b), tr = su === this.trump;
      let v = pw * 0.6 + pnPoints(b) * 0.5 + (tr ? 4 : 0);
      if (!this.closed) {
        if (pw === PN_K || pw === PN_Q) { const mate = all.some(x => pnSuit(x) === su && pnPow(x) === (pw === PN_K ? PN_Q : PN_K) && !this.usedIn(x, 'marriage')); v += !this.usedIn(b, 'marriage') ? (mate ? 7 : 3) * (tr ? 1.6 : 1) : 0; }
        if (isPnQS(b) || isPnJD(b)) v += this.usedIn(b, 'bezique') && this.usedIn(b, 'double') ? 0 : 6;
        if (pw >= PN_J && pw !== PN_T && !this.usedIn(b, 'four')) { const suits = new Set(all.filter(x => pnPow(x) === pw).map(pnSuit)).size; if (suits >= 2) v += suits * 1.5; }
        if (tr && pw >= PN_J && !this.usedIn(b, 'sequence')) v += 2;
        if (tr && pw === PN_9 && !this.usedIn(b, 'dix')) v += 5;
      }
      return v;
    },
    aiPlan(pl) {
      if (this.many) return this.aPlan(pl);
      if (this.stage === 'next') return [{ pl, kind: 'next' }];
      if (this.stage === 'meld') {
        const opts = this.meldOptions(pl);
        if (!opts.length || (LEVEL.name === 'gentle' && Math.random() < 0.25)) return [{ pl, kind: 'meld', type: 'none', cards: [], pts: 0, label: 'No meld' }];
        return [Object.assign({ pl }, opts[0])];
      }
      const ms = this.legalCards(pl);
      if (ms.length === 1) return [{ pl, kind: 'play', c: ms[0] }];
      if (LEVEL.name === 'gentle' && Math.random() < 0.4) return [{ pl, kind: 'play', c: ms[(Math.random() * ms.length) | 0] }];
      const noise = pick(3, 1.5, 0.3), kv = b => this.keep(pl, b) + Math.random() * noise;
      const low = cs => cs.reduce((x, y) => (kv(y) < kv(x) ? y : x));
      const lead = this.trick.length ? this.trick[0].c : null;
      const wins = b => lead !== null && ((pnSuit(b) === pnSuit(lead) && pnPow(b) > pnPow(lead)) || (pnSuit(b) === this.trump && pnSuit(lead) !== this.trump));
      if (this.closed) {
        if (lead === null) { // lead a card nothing left unseen can beat, else a low one
          const gone = new Set(this.played.concat(this.holding(pl)));
          const master = b => { for (let p = pnPow(b) + 1; p < 6; p++) for (const cp of [0, 24]) { const x = cp + pnSuit(b) * 6 + p; if (!gone.has(x)) return false; } return true; };
          const cash = ms.filter(master); if (cash.length) return [{ pl, kind: 'play', c: cash[0] }];
          return [{ pl, kind: 'play', c: ms.reduce((x, y) => (pnPow(y) < pnPow(x) ? y : x)) }];
        }
        return [{ pl, kind: 'play', c: ms.reduce((x, y) => (pnPow(y) < pnPow(x) ? y : x)) }]; // the rules already demand a winner if there is one
      }
      if (lead === null) return [{ pl, kind: 'play', c: low(ms) }];
      // Following: take an ace or ten, or win the trick to meld, when it can be done cheaply; otherwise throw the least useful card.
      const winners = ms.filter(wins);
      const meldNow = this.meldOptions(pl).reduce((t, o) => Math.max(t, o.pts), 0);
      const prize = pnPoints(lead) + Math.min(meldNow, LEVEL.name === 'sharp' ? 150 : 60) * 0.5;
      if (winners.length && prize) { const w = low(winners); if (this.keep(pl, w) < prize + 4) return [{ pl, kind: 'play', c: w }]; }
      const losers = ms.filter(b => !wins(b) && pnPoints(b) < 10);
      return [{ pl, kind: 'play', c: low(losers.length ? losers : ms) }];
    },
  };

