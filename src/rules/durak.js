  /* -------------------------------------------------------------------- Durak
   * Podkidnoy durak, the Russian game of attack and defence: 36 cards (six to ace), six to a hand, a trump suit,
   * and no winner, only a loser, the durak ("fool"), the last with cards. Two to six players, three by default,
   * seated round the table (0 you, then to the left). Cards are numbered suit * 13 + rank, rank 0 the ace, as at
   * Hearts, so the hall's card faces serve. Power: six 0 ... king 7, ace 8. */
  const DK_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const DK_RANK = ['ace', '', '', '', '', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const DK_RANKS = ['aces', '', '', '', '', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'jacks', 'queens', 'kings'];
  const dkSuit = c => (c / 13) | 0, dkRank = c => c % 13, dkPow = c => (dkRank(c) === 0 ? 8 : dkRank(c) - 5);
  const dkName = c => `${DK_RANK[dkRank(c)]} of ${DK_SUIT[dkSuit(c)]}`;
  const DK_DECK = []; for (let su = 0; su < 4; su++) for (const rk of [0, 5, 6, 7, 8, 9, 10, 11, 12]) DK_DECK.push(su * 13 + rk);
  const DURAK = {
    id: 'durak', name: 'Durak', dice: false, cardName: dkName, seats: 3, seatCounts: [2, 3, 4, 5, 6], seatsDefault: 3,
    get SEATS() { return ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: DK_SUIT,
    get first() { return this.people ? this.actor : this.actor === 0 ? 0 : 1; },
    rules: [
      'Thirty-six cards, six to ace. Everyone is dealt six; the next card is turned up for trumps and the rest laid across it as the talon, the turned-up card to be drawn last. With six players every card is dealt, and the dealer\'s last card names trumps. There is no winner, only a loser: the durak, the fool, the last player left holding cards.',
      'Whoever holds the lowest trump attacks first, against the player to their left, with any card. The defender beats it with a higher card of the same suit, or with any trump (a trump only with a higher trump), or picks up.',
      'Once a card is beaten, the attacker, and with three or more the player on the defender\'s other side, may throw in another card of a rank already on the table, one at a time, each to be beaten in turn: at most six cards, and no more than the defender held at the start. When no one will or can throw in, the attack is beaten off: the cards are discarded, and the defender attacks next.',
      'A defender who picks up takes every card on the table, after the attackers have thrown in any more they like (within the same limits), and loses the next turn to attack: the player after them attacks next.',
      'After each attack everyone draws back up to six from the talon, the attacker first and the defender last. When the talon is gone, a player who runs out of cards is out, safe. The last one still holding cards is the durak.',
      'If the talon is gone and thirty attacks go by with none beaten off and no one going out, the same cards are only going round: the game stops, and whoever holds the most cards is the durak.'
    ],
    source: 'Podkidnoy durak as pagat.com and Wikipedia give it: the 36-card pack, six cards, the turned-up trump drawn last, the lowest trump to begin, beating and throwing in on ranks already played, six cards at most and no more than the defender holds, drawing attacker first and defender last, the last with cards the fool. Our table lets only the principal attacker and the defender\'s other neighbour throw in, as is usual with five or six, at every size of table; and the stop after thirty attacks going round is ours.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.over = null; this.notes = [];
      const d = DK_DECK.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; }
      this.hands = this.seatList().map(s => d.slice(s * 6, s * 6 + 6));
      const rest = d.slice(this.n * 6);
      if (rest.length) { this.turnUp = rest[0]; this.talon = rest.slice(1); } // talon: drawn from the end; the turn-up last of all
      else { this.turnUp = null; this.talon = []; }
      this.trump = dkSuit(rest.length ? rest[0] : this.hands[this.n - 1][5]);
      this.discard = []; this.table = []; this.outs = []; this.idle = 0; this.outsAt = 0;
      // The holder of the lowest trump attacks first.
      let low = 99, who = 0;
      this.hands.forEach((h, s) => h.forEach(c => { if (dkSuit(c) === this.trump && dkPow(c) < low) { low = dkPow(c); who = s; } }));
      this.firstNote = low < 99 ? `${this.who(who)} ${this.v(who, 'hold', 'holds')} the lowest trump and ${this.v(who, 'attack', 'attacks')} first.` : '';
      this.sortAll();
      this.startBout(who);
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    isTrump(c) { return dkSuit(c) === this.trump; },
    worth(c) { return dkPow(c) + (this.isTrump(c) ? 9 : 0); },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : (this.isTrump(a) - this.isTrump(b)) || dkSuit(a) - dkSuit(b) || dkPow(a) - dkPow(b)))); },
    inGame(s) { return this.hands[s].length > 0 || this.talon.length > 0 || this.turnUp !== null; },
    nextIn(s) { for (let k = 1; k <= this.n; k++) { const t = (s + k) % this.n; if (this.inGame(t)) return t; } return -1; },
    beats(d, a) { return dkSuit(d) === dkSuit(a) ? dkPow(d) > dkPow(a) : this.isTrump(d); },
    ranksOnTable() { const r = new Set(); for (const t of this.table) { r.add(dkRank(t.a)); if (t.d !== null) r.add(dkRank(t.d)); } return r; },
    startBout(attacker) {
      this.attacker = attacker; this.defender = this.nextIn(attacker);
      const third = this.nextIn(this.defender);
      this.attackers = [attacker]; if (third >= 0 && third !== attacker) this.attackers.push(third);
      this.cap = Math.min(6, this.hands[this.defender].length);
      this.table = []; this.stage = 'attack'; this.actor = attacker; this.passed = [];
    },
    unbeaten() { return this.table.find(t => t.d === null); },
    prompt0(me) {
      if (this.over) return '';
      const d = this.who(this.defender), a = this.who(this.attacker), T = DK_SUIT[this.trump];
      if (this.actor !== me) {
        const x = this.who(this.actor);
        return this.stage === 'defend' ? `${x} ${this.v(this.actor, 'are', 'is')} defending. ${T[0].toUpperCase() + T.slice(1)} are trumps.` : `${x} ${this.v(this.actor, 'are', 'is')} to ${this.table.length ? 'throw in or pass' : 'attack'}.`;
      }
      if (this.stage === 'defend') { const u = this.unbeaten(); return `Beat the ${dkName(u.a)} with a higher ${DK_SUIT[dkSuit(u.a)].slice(0, -1)} or a trump (${T}), or pick up.`; }
      if (this.table.length && this.table.length < this.cap && !this.canThrow(me).length) return `None of your cards matches a rank on the table, so pass${this.stage === 'pile' ? ` and let ${d === 'You' ? 'yourself' : d} pick up` : ''}.`;
      if (this.stage === 'pile') return this.table.length >= this.cap ? `The table is full. Let ${d === 'You' ? 'yourself' : d} pick up.` : `${d} ${this.v(this.defender, 'pick', 'picks')} up. Throw in more of the ranks on the table, or pass.`;
      if (!this.table.length) return `Attack ${d === 'You' ? 'yourself' : d} with any card. ${T[0].toUpperCase() + T.slice(1)} are trumps.`;
      return `${d} ${this.v(this.defender, 'have', 'has')} beaten every card. Throw in another of a rank on the table, or pass.`;
    },
    // The cards this seat may play now, for an attack or a throw-in.
    canThrow(s) {
      if (this.table.length >= this.cap) return [];
      if (this.stage === 'pile') { const room = this.cap - this.table.length; if (room <= 0) return []; }
      if (!this.table.length) return this.hands[s].slice();
      const r = this.ranksOnTable(); return this.hands[s].filter(c => c >= 0 && r.has(dkRank(c)));
    },
    legal(pl) {
      if (this.over) return [];
      const s = this.actor; if (!seatPlays(this, s, pl)) return [];
      const h = this.hands[s], out = [];
      if (this.stage === 'defend') {
        const u = this.unbeaten();
        for (const c of h) if (c >= 0 && this.beats(c, u.a)) out.push({ pl, seat: s, kind: 'beat', card: c, on: u.a, label: `Beat with the ${dkName(c)}` });
        out.push({ pl, seat: s, kind: 'take', label: 'Pick up' });
        return out;
      }
      for (const c of this.canThrow(s)) out.push({ pl, seat: s, kind: 'throw', card: c, label: `${this.table.length ? 'Throw in' : 'Attack with'} the ${dkName(c)}` });
      if (this.table.length) out.push({ pl, seat: s, kind: 'pass', label: this.stage === 'pile' ? 'Let them pick up' : 'Pass' });
      return out;
    },
    apply(m) {
      const s = m.seat, who = this.who(s), events = [];
      let note = '';
      if (m.kind === 'throw') {
        this.hands[s].splice(this.hands[s].indexOf(m.card), 1);
        this.table.push({ a: m.card, d: null, by: s });
        events.push({ type: 'attack', seat: s, card: m.card });
        note = `${who} ${this.v(s, this.table.length === 1 ? 'attack' : 'throw', this.table.length === 1 ? 'attacks' : 'throws')} ${this.table.length === 1 ? 'with' : 'in'} the ${dkName(m.card)}.`;
        if (this.table.length === 1 && this.firstNote) { note = this.firstNote + ' ' + note; this.firstNote = ''; }
        this.passed = [];
        // (When the table is full, the thrower still says so, letting them pick up: the card is seen before it goes.)
        if (this.stage === 'pile') { this.actor = s; return { note, events }; }
        this.stage = 'defend'; this.actor = this.defender;
        return { note, events };
      }
      if (m.kind === 'beat') {
        this.hands[s].splice(this.hands[s].indexOf(m.card), 1);
        const t = this.unbeaten(); t.d = m.card;
        events.push({ type: 'beat', seat: s, card: m.card, on: t.a });
        note = `${who} ${this.v(s, 'beat', 'beats')} it with the ${dkName(m.card)}.`;
        if (this.table.length >= this.cap || !this.hands[s].length) return this.endBout(true, note, events);
        this.stage = 'attack'; this.passed = []; this.actor = this.firstAttacker();
        if (this.actor < 0) return this.endBout(true, note, events);
        return { note, events };
      }
      if (m.kind === 'take') {
        events.push({ type: 'take', seat: s });
        note = `${who} ${this.v(s, 'pick', 'picks')} up.`;
        this.stage = 'pile'; this.passed = []; this.actor = this.firstAttacker();
        if (this.actor < 0 || this.table.length >= this.cap) return this.endBout(false, note, events);
        return { note, events };
      }
      // A pass: the next attacker may throw in, or the bout is over.
      this.passed.push(s);
      note = this.stage === 'pile' ? '' : `${who} ${this.v(s, 'pass', 'passes')}.`;
      const nx = this.firstAttacker();
      if (nx < 0) return this.endBout(this.stage !== 'pile', note, events);
      this.actor = nx;
      return { note, events };
    },
    // The first attacker (the principal first) who has cards and has not passed since the last card, while the table has
    // room. Whether they hold a rank to throw in is their secret, so one who cannot is asked all the same, and passes.
    firstAttacker() { for (const a of this.attackers) if (!this.passed.includes(a) && this.hands[a].length && this.table.length < this.cap) return a; return -1; },
    endBout(beaten, note, events) {
      const d = this.defender, cards = this.table.flatMap(t => (t.d === null ? [t.a] : [t.a, t.d]));
      if (beaten) { this.discard.push(...cards); note += ` The attack is beaten off.`; events.push({ type: 'discard', cards }); }
      else { this.hands[d].push(...cards); note += ` ${this.who(d)} ${this.v(d, 'take', 'takes')} ${cards.length} card${cards.length === 1 ? '' : 's'}.`; events.push({ type: 'pickup', seat: d, cards }); }
      this.table = [];
      // Draw up to six: the attacker, the other attacker, then the defender.
      const order = this.attackers.concat([d]), drew = [];
      for (const s of order) while (this.hands[s].length < 6 && (this.talon.length || this.turnUp !== null)) { const c = this.talon.length ? this.talon.pop() : this.turnUp; if (!this.talon.length && c === this.turnUp) this.turnUp = null; this.hands[s].push(c); drew.push(s); }
      if (drew.length) events.push({ type: 'draw' });
      this.sortAll();
      const live = this.seatList().filter(s => this.inGame(s));
      for (const s of this.seatList()) if (!this.inGame(s) && !this.outs.includes(s)) { this.outs.push(s); note += ` ${this.who(s)} ${this.v(s, 'are', 'is')} out.`; }
      if (live.length <= 1) {
        const fool = live[0];
        if (fool === undefined) this.over = { winner: -1, title: 'No fool', text: 'Everyone went out together: a draw.', seats: this.seatList() };
        else {
          const safe = this.seatList().filter(s => s !== fool);
          this.over = isYou(this, fool) && !this.people ? { winner: 1, title: 'You are the durak', text: 'You are the last left holding cards.', seats: safe }
            : { winner: fool === 0 && !this.people ? 1 : 0, title: this.people ? `${this.who(fool)} ${this.v(fool, 'are', 'is')} the durak` : 'You are not the fool', text: `${this.who(fool)} ${this.v(fool, 'are', 'is')} the last left holding cards: the durak.`, seats: safe };
        }
        return { note, events };
      }
      // With the talon gone, cards can go round and round with no one able to beat them. After thirty attacks with
      // none beaten off and no one out, the game stops, and whoever holds the most cards is the fool.
      this.idle = beaten || this.outs.length > this.outsAt || this.talon.length || this.turnUp !== null ? 0 : this.idle + 1; this.outsAt = this.outs.length;
      if (this.idle >= 30) {
        const most = Math.max(...live.map(s => this.hands[s].length)), fool = live.find(s => this.hands[s].length === most), safe = this.seatList().filter(s => s !== fool);
        const text = `The same cards have gone round thirty times with none beaten off. ${this.who(fool)} ${this.v(fool, 'hold', 'holds')} the most cards, and ${this.v(fool, 'are', 'is')} the durak.`;
        this.over = isYou(this, fool) && !this.people ? { winner: 1, title: 'You are the durak', text, seats: safe } : { winner: 0, title: this.people ? `${this.who(fool)} ${this.v(fool, 'are', 'is')} the durak` : 'You are not the fool', text, seats: safe };
        return { note, events };
      }
      const nextA = beaten ? (this.inGame(d) ? d : this.nextIn(d)) : this.nextIn(d);
      this.startBout(nextA);
      note += ` ${this.who(this.attacker)} ${this.v(this.attacker, 'attack', 'attacks')} ${this.who(this.defender) === 'You' ? 'you' : this.who(this.defender)} next.`;
      return { note, events };
    },
    passTurn() { if (this.over) return 0; this.seat = this.actor; return this.people ? this.actor : this.actor === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe plays by rules of thumb. It attacks with its cheapest card (trumps cost nine more), throwing in
     * only cheap ones while the talon lasts and anything once it is gone; it beats with the cheapest card that
     * will do, and picks up rather than spend a high trump early on a small attack. Sharp also gives away every
     * spare card it can when a defender is picking up, not only small ones. Gentle often plays at random. */
    choose(s) {
      const pl = this.people ? s : s === 0 ? 0 : 1, ms = this.legal(pl), lvl = LEVEL.name, early = this.talon.length > 4;
      if (lvl === 'gentle' && Math.random() < 0.45) return ms[(Math.random() * ms.length) | 0];
      const by = (a, b) => this.worth(a.card) - this.worth(b.card);
      if (this.stage === 'defend') {
        const beats = ms.filter(m => m.kind === 'beat').sort(by), take = ms.find(m => m.kind === 'take');
        if (!beats.length) return take;
        const c = beats[0].card, u = this.unbeaten().a;
        if (early && this.isTrump(c) && dkPow(c) >= 5 && !this.isTrump(u) && this.table.length <= 2) return take;
        return beats[0];
      }
      const throws = ms.filter(m => m.kind === 'throw').sort(by), pass = ms.find(m => m.kind === 'pass');
      if (!this.table.length) {
        return throws[0];
      }
      if (!throws.length) return pass;
      const c = throws[0].card;
      if (this.stage === 'pile') return !this.isTrump(c) && (dkPow(c) <= 4 || lvl === 'sharp') ? throws[0] : pass;
      if (!early) return throws[0];
      return !this.isTrump(c) && dkPow(c) <= 3 ? throws[0] : pass;
    },
    aiPlan() { return [this.choose(this.actor)]; },
  };
