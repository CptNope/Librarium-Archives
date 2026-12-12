  /* ------------------------------------------------------------ Vingt-et-un
   * Twenty-one as the French rules of 1817 and the English Hoyle of 1800 give it: a French pack of 52, one player
   * the banker against all the others (the punters). Three to six players, four by default, seated as at Poker
   * (0 you, South, then round to the left). Cards are suit * 13 + rank, rank 0 the ace, which counts 1 or 11;
   * the court cards count 10.
   *
   * A deal: every punter stakes 1 to 5 chips; two cards each. Naturals (21 in two cards) are paid double at
   * once. Then each punter in turn sticks or asks for cards (over 21 pays the bank), and the banker last turns
   * up and plays its own hand: if it goes over, it pays every punter still in; otherwise each higher hand is
   * paid its stake, each lower one pays the bank, and a tie stands off. */
  const VT_SEAT = ['You', 'West', 'North', 'East'];
  const VT_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const VT_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const vtName = c => `${VT_RANK[c % 13]} of ${VT_SUIT[(c / 13) | 0]}`;
  const vtPip = c => Math.min(10, (c % 13) + 1); // the ace as 1
  const vtShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // A hand's best count, an ace as 11 where that does not go over 21; and whether an ace is so counted (soft).
  function vtCount(h) { let t = 0, ace = false; for (const c of h) { t += vtPip(c); if (c % 13 === 0) ace = true; } return ace && t + 10 <= 21 ? { t: t + 10, soft: true } : { t, soft: false }; }
  const vtTotal = h => vtCount(h).t;
  const vtNatural = h => h.length === 2 && vtTotal(h) === 21;
  const VINGTUN = {
    id: 'vingtun', name: 'Vingt-et-un', dice: false, cardName: vtName, seats: 4, seatCounts: [3, 4, 5, 6], seatsDefault: 4, handWord: 'hand',
    get SEATS() { return this.seats === 4 ? VT_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: VT_SUIT,
    total: vtTotal, count: vtCount, natural: vtNatural,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: '12', label: 'Twelve deals' }, { id: '24', label: 'Twenty-four deals' }], variant: '12', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '24' ? '24' : '12'; },
    get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    MAX: 5, PURSE: 50,
    toggles: [{ id: 'natural', label: 'Natural takes the bank', default: true }], passOnNatural: true,
    setToggle(id, on) { if (id === 'natural') this.passOnNatural = !!on; },
    rules: [
      'Everyone starts with 50 chips. One player holds the bank, chosen by lot for the first deal; the others are punters, playing against the banker alone. Cards count their number, the court cards 10, and an ace 1 or 11 as you please.',
      'Each punter stakes 1 to 5 chips. Then the banker deals everyone two cards, face down, one at a time.',
      'Twenty-one in two cards, an ace and a ten or a court card, is a natural (vingt-un d\'emblée), shown at once. A punter\'s natural is paid double by the banker. A banker\'s natural takes double from every punter, except one who has a natural too: between those two nothing changes hands, and the deal is over.',
      'Then each punter in turn, from the banker\'s left, sticks or asks for another card, as many as they like. A punter who goes over 21 shows their cards and pays their stake to the bank at once.',
      'Last, the banker turns up its cards and sticks or draws. If the banker goes over 21, it pays every punter still in. Otherwise each punter with a higher count is paid their stake, and each with a lower count pays the banker; a tie stands off, and nothing changes hands.',
      'With Natural takes the bank on (under Options), as Hoyle has it, the first punter to hold a natural takes the bank at the next deal; with it off, the bank passes to the left after every deal. A banker with no chips left gives it up.',
      'After twelve deals (or twenty-four), or when one player has every chip, the most chips wins.'
    ],
    source: 'After the French rules of 1817 (the Petite Académie des Jeux) and Hoyle\'s Games of 1800, as the Wikipedia article Twenty-one (card game) gives them. The stakes of 1 to 5, the purse of 50, the number of deals and the choice of the first banker by lot are the hall\'s; the bank passes to the first punter dealt a natural, as in Hoyle, which can be changed under Options.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.purse = Array(this.n).fill(this.PURSE); this.dealNo = 0;
      this.bank = (Math.random() * this.n) | 0; this.nextBank = -1;
      this.over = null; this.decided = null; this.notes = []; this.deal();
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    // The seats from the banker's left round to the banker.
    order() { return Array.from({ length: this.n }, (_, k) => (this.bank + 1 + k) % this.n); },
    punters() { return this.order().filter(s => s !== this.bank && !this.out[s]); },
    deal() {
      this.dealNo++;
      if (this.purse[this.bank] <= 0) { do this.bank = (this.bank + 1) % this.n; while (this.purse[this.bank] <= 0); }
      this.nextBank = -1;
      this.out = this.purse.map(p => p <= 0);
      this.stock = vtShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.hands = this.seatList().map(() => []); this.stake = Array(this.n).fill(0);
      this.done = Array(this.n).fill(false); this.settled = Array(this.n).fill(false); this.bust = Array(this.n).fill(false); this.shown = []; this.paid = Array(this.n).fill(0); this.notes = [];
      this.stage = 'stake'; this.toMove = this.punters()[0];
    },
    prompt0() {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      const s = this.toMove, t = vtCount(this.hands[s]);
      if (this.stage === 'stake') return `${this.who(this.bank)} ${this.v(this.bank, 'hold', 'holds')} the bank. Stake 1 to ${Math.min(this.MAX, this.purse[s])} on this deal.`;
      if (this.stage === 'play') return `You count ${t.soft ? `${t.t} (or ${t.t - 10})` : t.t}, with ${this.stake[s]} staked. Stick, or ask for a card.`;
      return `You hold the bank and count ${t.soft ? `${t.t} (or ${t.t - 10})` : t.t}. Stick, or draw a card.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.stage === 'stake') { const out = []; for (let k = 1; k <= Math.min(this.MAX, this.purse[s]); k++) out.push({ pl, seat: s, kind: 'stake', n: k, label: `Stake ${k}` }); return out; }
      const t = vtTotal(this.hands[s]), bank = this.stage === 'bank';
      const out = [{ pl, seat: s, kind: 'stand', label: 'Stick' }];
      if (t < 21) out.push({ pl, seat: s, kind: 'draw', label: bank ? 'Draw a card' : 'Ask for a card' });
      return out;
    },
    // Chips from one player to another, no more than the payer has.
    pay(from, to, n) { n = Math.min(n, this.purse[from]); this.purse[from] -= n; this.purse[to] += n; this.paid[from] -= n; this.paid[to] += n; return n; },
    show(s) { if (!this.shown.includes(s)) this.shown.push(s); },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: `Deal ${this.dealNo}: ${this.who(this.bank)} ${this.v(this.bank, 'hold', 'holds')} the bank.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, who = this.who(s), B = this.bank, events = [];
      if (m.kind === 'stake') {
        this.stake[s] = Math.min(m.n, this.MAX, this.purse[s]);
        let note = `${who} ${this.v(s, 'stake', 'stakes')} ${this.stake[s]}.`;
        events.push({ type: 'stake', seat: s });
        const ps = this.punters(), nx = ps[ps.indexOf(s) + 1];
        if (nx !== undefined) { this.toMove = nx; return { note, events }; }
        for (let k = 0; k < 2; k++) for (const t of this.order()) if (!this.out[t]) this.hands[t].push(this.stock.pop()); // two cards each, one at a time
        events.push({ type: 'cards' });
        note += ' ' + this.naturals();
        if (this.stage === 'next') events.push({ type: 'settle' });
        return { note: note.trim(), events };
      }
      const h = this.hands[s];
      if (m.kind === 'draw') {
        h.push(this.stock.pop());
        events.push({ type: 'card', seat: s });
        const t = vtTotal(h);
        if (t <= 21) return { note: s === B ? `${who} ${this.v(s, 'draw', 'draws')}.` : `${who} ${this.v(s, 'ask', 'asks')} for a card.`, events };
        this.bust[s] = true; this.show(s);
        if (s === B) { // the bank goes over: every punter still in is paid
          for (const p of this.punters()) if (!this.bust[p] && !this.natural(this.hands[p]) && this.stake[p]) this.pay(B, p, this.stake[p]);
          const note = `${who} ${this.v(s, 'go', 'goes')} over, with ${t}, and ${this.v(s, 'pay', 'pays')} every punter still in.`;
          this.finishDeal(note); events.push({ type: 'settle' }); return { note: this.notes.join(' '), events };
        }
        this.pay(s, B, this.stake[s]); this.done[s] = true; this.settled[s] = true;
        const note = `${who} ${this.v(s, 'go', 'goes')} over, with ${t}, and ${this.v(s, 'pay', 'pays')} ${this.stake[s]} to the bank.`;
        return { note: (note + ' ' + this.advance()).trim(), events: events.concat(this.stage === 'next' ? [{ type: 'settle' }] : []) };
      }
      // Sticking.
      if (s === B) {
        const bt = vtTotal(h), lines = [`${who} ${this.v(s, 'stick', 'sticks')} on ${bt}.`];
        for (const p of this.punters()) {
          if (this.bust[p] || this.natural(this.hands[p]) || !this.stake[p]) continue;
          this.show(p);
          const pt = vtTotal(this.hands[p]);
          if (pt > bt) { const n = this.pay(B, p, this.stake[p]); lines.push(`${this.who(p)} ${this.v(p, 'have', 'has')} ${pt} and ${this.v(p, 'win', 'wins')} ${n}.`); }
          else if (pt === bt) lines.push(`${this.who(p)} ${this.v(p, 'have', 'has')} ${pt} too: a stand-off.`);
          else { const n = this.pay(p, B, this.stake[p]); lines.push(`${this.who(p)} ${this.v(p, 'have', 'has')} ${pt} and ${this.v(p, 'pay', 'pays')} ${n}.`); }
        }
        this.finishDeal(lines.join(' ')); events.push({ type: 'settle' });
        return { note: this.notes.join(' '), events };
      }
      this.done[s] = true;
      const note = `${who} ${this.v(s, 'stick', 'sticks')}.`;
      return { note: (note + ' ' + this.advance()).trim(), events: events.concat(this.stage === 'next' ? [{ type: 'settle' }] : this.stage === 'bank' ? [{ type: 'bank' }] : []) };
    },
    // After the deal: naturals are shown and paid.
    naturals() {
      const B = this.bank, ps = this.punters(), lines = [];
      if (this.natural(this.hands[B])) {
        this.show(B);
        lines.push(`${this.who(B)} ${this.v(B, 'turn', 'turns')} up a natural.`);
        for (const p of ps) {
          this.show(p); this.done[p] = true; this.settled[p] = true;
          if (this.natural(this.hands[p])) lines.push(`${this.who(p)} ${this.v(p, 'have', 'has')} one too: nothing changes hands.`);
          else { const n = this.pay(p, B, 2 * this.stake[p]); lines.push(`${this.who(p)} ${this.v(p, 'pay', 'pays')} ${n}.`); }
        }
        this.finishDeal(lines.join(' ')); return this.notes.join(' ');
      }
      for (const p of ps) if (this.natural(this.hands[p])) {
        this.show(p); this.done[p] = true; this.settled[p] = true;
        const n = this.pay(B, p, 2 * this.stake[p]);
        lines.push(`${this.who(p)} ${this.v(p, 'turn', 'turns')} up a natural, paid ${n}.`);
        if (this.nextBank < 0) this.nextBank = p;
      }
      this.stage = 'play';
      return (lines.join(' ') + ' ' + this.advance(true)).trim();
    },
    // On to the next punter still to play; when none is left, the banker plays (if anyone is still in against it).
    advance(fromStart) {
      const ps = this.punters(), nx = (fromStart ? ps : ps.slice(ps.indexOf(this.toMove) + 1)).find(p => !this.done[p]);
      if (nx !== undefined) { this.toMove = nx; return ''; }
      if (ps.some(p => !this.bust[p] && !this.natural(this.hands[p]))) {
        this.stage = 'bank'; this.toMove = this.bank; this.show(this.bank);
        return `${this.who(this.bank)} ${this.v(this.bank, 'turn', 'turns')} up ${this.v(this.bank, 'your', 'their')} cards: ${vtTotal(this.hands[this.bank])}.`;
      }
      this.finishDeal(''); return this.notes.join(' ');
    },
    // The deal is over: every hand is shown, the bank passes if it should, and the game may be decided.
    finishDeal(line) {
      for (const s of this.seatList()) if (!this.out[s]) this.show(s);
      this.notes = line ? [line] : [];
      const was = this.bank;
      if (this.passOnNatural) { if (this.nextBank >= 0) this.bank = this.nextBank; } else this.bank = (this.bank + 1) % this.n;
      if (this.purse[this.bank] <= 0) { const alive = this.seatList().filter(t => this.purse[t] > 0); if (alive.length) { do this.bank = (this.bank + 1) % this.n; while (this.purse[this.bank] <= 0); } }
      if (this.bank !== was) this.notes.push(`${this.who(this.bank)} ${this.v(this.bank, 'take', 'takes')} the bank.`);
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
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe's play. As a punter it stakes little, since a punter loses on average: the punters play first,
     * and one who goes over has lost before the banker plays. Fair stakes 1 or 2; Sharp 1, unless it is well
     * behind near the end of the game, when it stakes all it may.
     * It sticks or draws by its count: Fair draws to 16 and on a soft 17, Gentle at a guess, Sharp by dealing out
     * the banker's hand many times from the cards it has not seen. As banker it sticks at 17 (Gentle at a guess);
     * Sharp weighs, against the hands it cannot see, what sticking wins against what one more card would. */
    unseen(s) {
      const seen = new Set(this.hands[s]);
      for (const t of this.shown) for (const c of this.hands[t]) seen.add(c);
      return Array.from({ length: 52 }, (_, i) => i).filter(c => !seen.has(c));
    },
    // The banker's hand played out by the rule of sticking at 17, from two cards.
    bankOut(h, d) { while (vtTotal(h) < 17) h.push(d.pop()); return vtTotal(h); },
    punterDraws(s) {
      const lvl = LEVEL.name, c = vtCount(this.hands[s]);
      if (lvl === 'gentle') return c.t < 14 + ((Math.random() * 4) | 0);
      if (lvl === 'fair') return c.t <= 16 || (c.soft && c.t <= 17);
      if (c.t <= 11) return true;
      // Sharp: the chance of winning by sticking now, against drawing one card and then sticking by Fair's rule.
      const pool = this.unseen(s), mine = this.hands[s], N = 300, others = this.hands[this.bank].length;
      let stick = 0, draw = 0;
      for (let k = 0; k < N; k++) {
        const d = vtShuffle(pool.slice()), bh = d.splice(0, others), my2 = mine.concat([d.pop()]);
        let c2 = vtCount(my2); while (c2.t <= 16 || (c2.soft && c2.t <= 17)) { my2.push(d.pop()); c2 = vtCount(my2); }
        const bt = this.bankOut(bh, d);
        const cmp = t => (t > 21 ? -1 : bt > 21 || t > bt ? 1 : t === bt ? 0 : -1);
        stick += cmp(c.t); draw += cmp(c2.t);
      }
      return draw > stick;
    },
    bankDraws() {
      const lvl = LEVEL.name, B = this.bank, c = vtCount(this.hands[B]);
      if (lvl === 'gentle') return c.t < 15 + ((Math.random() * 3) | 0);
      if (lvl === 'fair' || c.t <= 11) return c.t < 17;
      // Sharp: what sticking now wins against the punters still in, against one more card (and sticking on it).
      const live = this.punters().filter(p => !this.bust[p] && !this.natural(this.hands[p]) && this.stake[p]);
      if (!live.length) return false;
      const pool = this.unseen(B), N = 300;
      let stick = 0, draw = 0;
      for (let k = 0; k < N; k++) {
        const d = vtShuffle(pool.slice()), totals = [];
        for (const p of live) { // a hand as a punter drawing to 17 would have stood on, with as many cards (no natural)
          const k = this.hands[p].length; let h = null;
          for (let tries = 0; tries < 30 && !h; tries++) {
            const g = d.slice(-k); vtShuffle(d);
            let ok = true; for (let j = 2; j < k && ok; j++) { const c = vtCount(g.slice(0, j)); ok = c.t <= 16 || (c.soft && c.t <= 17); }
            const c = vtCount(g); if (ok && c.t <= 21 && !(k === 2 && c.t === 21) && !(c.t <= 16 || (c.soft && c.t <= 17))) h = g; // and stood on it
          }
          if (!h) h = d.slice(-k);
          for (const c of h) d.splice(d.indexOf(c), 1);
          totals.push([vtTotal(h), this.stake[p]]);
        }
        const nh = this.hands[B].concat([d.pop()]), nb = this.bankOut(nh, d); // one card, then on by the rule of 17
        for (const [t, st] of totals) { stick += Math.sign(c.t - t) * st; draw += nb > 21 ? -st : Math.sign(nb - t) * st; }
      }
      return draw > stick;
    },
    choose(s) {
      const pl = this.people ? s : s === 0 ? 0 : 1, ms = this.legal(pl), lvl = LEVEL.name;
      if (this.stage === 'stake') {
        const top = Math.min(this.MAX, this.purse[s]), behind = this.limit - this.dealNo < 3 && this.purse[s] + this.MAX * 2 <= Math.max(...this.purse); // late, and well behind the leader
        let n = lvl === 'gentle' ? 1 + ((Math.random() * 3) | 0) : lvl === 'sharp' ? (behind ? this.MAX : 1) : 1 + (Math.random() < 0.5 ? 1 : 0);
        n = Math.max(1, Math.min(top, n));
        return ms.find(m => m.n === n) || ms[0];
      }
      const draws = s === this.bank ? this.bankDraws() : this.punterDraws(s);
      return ms.find(m => m.kind === (draws ? 'draw' : 'stand')) || ms[0];
    },
    aiPlan() {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      return [this.choose(this.toMove)];
    },
  };
