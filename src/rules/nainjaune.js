  /* ------------------------------------------------------------- Nain Jaune
   * The French game of the yellow dwarf, as played since the Encyclopédie méthodique of 1789: three to eight
   * players each for themselves, four by default (0 you, South; 1 West; 2 North; 3 East; roundNames for other
   * counts), play to the left. A full French pack numbered suit * 13 + rank, rank 0 the ace, which is low (it
   * counts one), king 12 highest. Spades, hearts, diamonds, clubs. The cards are dealt evenly; what is left over
   * is the talon, which nobody plays. Five honours each have a compartment on the board: the ten of diamonds,
   * the jack of clubs, the queen of spades, the king of hearts and, in the middle, the seven of diamonds, the
   * Dwarf. Every player stakes 1 to 5 on them at each deal. */
  const NJ_SEAT = ['You', 'West', 'North', 'East'];
  const NJ_SUIT = ['spades', 'hearts', 'diamonds', 'clubs'];
  const NJ_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'];
  const njSuit = c => (c / 13) | 0, njRank = c => c % 13;
  const njPips = c => Math.min(10, njRank(c) + 1); // what a card left in hand costs: courts 10, aces 1
  const NJ_BOX = ['ten', 'jack', 'queen', 'king', 'dwarf'];
  const NJ_STAKE = { ten: 1, jack: 2, queen: 3, king: 4, dwarf: 5 };
  const NJ_CARD = { ten: 2 * 13 + 9, jack: 3 * 13 + 10, queen: 0 * 13 + 11, king: 1 * 13 + 12, dwarf: 2 * 13 + 6 };
  const NJ_HONOUR = Object.fromEntries(NJ_BOX.map(b => [NJ_CARD[b], b]));
  const NJ_BOX_NAME = { ten: 'the Ten', jack: 'the Jack', queen: 'the Queen', king: 'the King', dwarf: 'the Dwarf' };
  const NJ_EACH = { 3: 15, 4: 12, 5: 9, 6: 8, 7: 7, 8: 6 }; // cards to each player; the rest is the talon
  const njName = c => (c === NJ_CARD.dwarf ? 'seven of diamonds, the Dwarf' : `${NJ_RANK[njRank(c)]} of ${NJ_SUIT[njSuit(c)]}`);
  const njShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAINJAUNE = {
    id: 'nainjaune', name: 'Nain Jaune', dice: false, cardName: njName, seats: 4, seatCounts: [3, 4, 5, 6, 7, 8], seatsDefault: 4,
    get SEATS() { return this.seats === 4 ? NJ_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); }, SUITS: NJ_SUIT, BOX: NJ_BOX, BOX_NAME: NJ_BOX_NAME, BOX_CARD: NJ_CARD, STAKE: NJ_STAKE, RANKS: NJ_RANK,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: 'round', label: 'A deal each' }, { id: 'two', label: 'Two deals each' }], variant: 'round', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'two' ? 'two' : 'round'; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Four players with 120 counters each, and a board of five compartments: the ten of diamonds, the jack of clubs, the queen of spades and the king of hearts in the corners, and the seven of diamonds, the Yellow Dwarf, in the middle. At every deal each player stakes 1 on the Ten, 2 on the Jack, 3 on the Queen, 4 on the King and 5 on the Dwarf. Stakes nobody wins stay for the next deal.',
      'Twelve cards each from a full pack, aces low; the four left over are the talon, which nobody plays. Three to eight can play, chosen in Options: 15 cards each for three, 9 for five, 8 for six, 7 for seven and 6 for eight.',
      'The player left of the dealer plays any card, then goes on up the ranks in any suit, the ace, then a two, then a three, for as long as they can. When they cannot, they say "sans" (without) the next rank, and the first player to their left who holds it carries on. A king always ends the run, and so does a rank nobody holds: then the last to play starts a new run with any card.',
      'Play one of the five honours and take its compartment.',
      'The first to play their last card wins the deal. Every other player pays them what is left in hand: 10 for each court card, 1 for an ace, the number for the rest. Whoever is still holding an honour also pays its compartment as much again. To play out your whole hand at your first turn, before anyone else plays, is an Opera: you also sweep the board.',
      'After a deal each (or two), or when someone cannot stake, whoever has most counters wins.'
    ],
    source: 'Nain Jaune as played since the Encyclopédie méthodique (1789), after Wikipedia\'s account of the modern rules and David Parlett. The 1760 rules, with runs in suit and the stops called hocs, are told on the placard.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.purse = Array(this.n).fill(120); this.board = Object.fromEntries(NJ_BOX.map(b => [b, 0])); this.dealNo = 0; this.dealer = this.n - 1; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    get limit() { return this.n * (this.variant === 'two' ? 2 : 1); },
    deal() {
      const n = this.n, k = NJ_EACH[n]; this.dealer = (this.dealer + 1) % n; this.dealNo++;
      const d = njShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.hands = this.seatList().map(s => d.slice(s * k, s * k + k)); this.talon = d.slice(n * k);
      this.played = []; this.playedBy = []; this.claimed = []; this.notes = []; this.run = []; this.cur = -1;
      for (const s of this.seatList()) for (const b of NJ_BOX) { const a = Math.min(NJ_STAKE[b], this.purse[s]); this.purse[s] -= a; this.board[b] += a; }
      this.sortAll();
      this.need = 'lead'; this.toMove = (this.dealer + 1) % n; this.opener = this.toMove; this.others = false;
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => njRank(a) - njRank(b) || a - b)); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    take(s, box) { const n = this.board[box]; this.purse[s] += n; this.board[box] = 0; this.claimed.push({ seat: s, box, n }); return n; },
    holds(s, r) { return this.hands[s].some(c => njRank(c) === r); },
    prompt0() {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.need === 'follow') return `Go on with ${/^[ae]/.test(NJ_RANK[this.cur + 1]) ? 'an' : 'a'} ${NJ_RANK[this.cur + 1]}: click one.`;
      return 'Start a run with any card: click it.';
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      const h = this.hands[s], cs = this.need === 'lead' ? h : h.filter(c => njRank(c) === this.cur + 1);
      return cs.map(card => ({ pl, seat: s, kind: this.need, card }));
    },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: `Deal ${this.dealNo}. ${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}; everyone stakes on the board. ${this.who(this.toMove)} ${this.v(this.toMove, 'start', 'starts')}.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, c = m.card, events = [], h = this.hands[s];
      if (this.need === 'lead') this.run = [];
      h.splice(h.indexOf(c), 1); this.played.push(c); this.playedBy.push({ seat: s, card: c }); this.run.push({ seat: s, card: c });
      if (s !== this.opener) this.others = true;
      events.push({ type: 'play', seat: s, card: c });
      let note = `${this.who(s)} ${this.v(s, 'play', 'plays')} the ${njName(c)}.`;
      const box = NJ_HONOUR[c];
      if (box) { const n = this.take(s, box); events.push({ type: 'win', seat: s, box, n }); note += ` ${this.who(s)} ${this.v(s, 'take', 'takes')} ${NJ_BOX_NAME[box]}${n ? ` (${n})` : ', which is empty'}.`; }
      if (!h.length) { note += ' ' + this.endDeal(s, events); return { note, events }; }
      const r = njRank(c);
      if (r === 12) { this.need = 'lead'; this.toMove = s; this.cur = -1; events.push({ type: 'stop', seat: s }); note += ` A king ends the run: ${isYou(this, s) ? 'you start' : this.who(s) + ' starts'} another.`; return { note, events }; }
      // The next rank up: the player goes on if they hold it, otherwise the first to their left who does.
      // (Online, a page plays the server's move with the seat it found, m.next: the page cannot see the hands.)
      let k = -1;
      if (m.next != null) k = m.next;
      else for (let i = 0; i < this.n; i++) { const t = (s + i) % this.n; if (this.holds(t, r + 1)) { k = t; break; } }
      const moveFacts = { next: k };
      if (k < 0) { this.need = 'lead'; this.toMove = s; this.cur = -1; events.push({ type: 'stop', seat: s }); note += ` Nobody has ${/^[ae]/.test(NJ_RANK[r + 1]) ? 'an' : 'a'} ${NJ_RANK[r + 1]}: ${isYou(this, s) ? 'you start' : this.who(s) + ' starts'} another run.`; return { note, events, moveFacts }; }
      this.need = 'follow'; this.cur = r; this.toMove = k;
      if (k !== s) { events.push({ type: 'pass', seat: s, to: k }); note += ` ${isYou(this, s) ? 'You are' : this.who(s) + ' is'} sans ${NJ_RANK[r + 1]}; ${this.who(k)} ${this.v(k, 'go', 'goes')} on.`; }
      return { note, events, moveFacts };
    },
    endDeal(w, events) {
      const opera = !this.others && w === this.opener, lines = [];
      let got = 0;
      for (const s of this.seatList()) {
        if (s === w) continue;
        const owe = this.hands[s].reduce((t, c) => t + njPips(c), 0), n = Math.min(owe, this.purse[s]);
        this.purse[s] -= n; this.purse[w] += n; got += n;
        for (const c of this.hands[s]) {
          const b = NJ_HONOUR[c]; if (!b) continue;
          const p = Math.min(this.board[b], this.purse[s]); this.purse[s] -= p; this.board[b] += p;
          lines.push(`${this.who(s)} ${this.v(s, 'hold', 'holds')} the ${njName(c)} and ${this.v(s, 'pay', 'pays')} ${NJ_BOX_NAME[b]} ${p} more.`);
          events.push({ type: 'bete', seat: s, box: b, n: p });
        }
      }
      let swept = 0;
      if (opera) for (const b of NJ_BOX) swept += this.take(w, b);
      events.push({ type: 'out', seat: w, n: got + swept, opera });
      const notes = [`${this.who(w)} ${this.v(w, 'are', 'is')} out of cards${opera ? ' at the first turn: an Opera!' : ''} and ${this.v(w, 'take', 'takes')} ${got} for the cards still held${opera ? `, and the whole board (${swept})` : ''}.`].concat(lines);
      const left = NJ_BOX.filter(b => this.board[b]).map(b => `${NJ_BOX_NAME[b].replace('the ', '')} ${this.board[b]}`);
      if (left.length) notes.push(`On the board: ${left.join(', ')}.`);
      const each = () => this.seatList().map(s => `${isYou(this, s) ? 'you' : this.who(s)} ${this.purse[s]}`).join(', ');
      notes.push(`Counters: ${each()}.`);
      const broke = this.seatList().filter(s => this.purse[s] < 15);
      if (this.dealNo >= this.limit || broke.length) {
        const hi = Math.max(...this.purse), top = this.seatList().filter(s => this.purse[s] === hi);
        const text = `${broke.length && this.dealNo < this.limit ? `${broke.map(s => this.who(s)).join(' and ')} cannot stake another deal. ` : ''}Final counters: ${each()}.`;
        this.decided = this.people ? { winner: top.length > 1 ? 2 : top[0] === 0 ? 0 : 1, title: top.length > 1 ? `${top.map(s => this.who(s)).join(' and ')} share the win` : `${this.who(top[0])} wins`, text }
          : top.length > 1 ? (top.includes(0) ? { winner: 2, title: 'A shared win', text } : { winner: 1, title: `${top.map(s => this.SEATS[s]).join(' and ')} share the win`, text })
          : { winner: top[0] === 0 ? 0 : 1, title: top[0] === 0 ? 'You win' : `${this.SEATS[top[0]]} wins`, text };
        this.decided.seats = top;
      }
      this.notes = notes; this.need = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* Leading is the real choice. The Scribe starts the run it can carry furthest by itself, above all one that
     * climbs through its honours or up to its own king (so it keeps the lead), and it sheds its courts, which cost
     * ten apiece if someone else goes out. Of several cards of the rank to play, an honour goes first, and then
     * the card whose suit it holds least of (it makes no difference to the run). Sharp deals the unseen cards
     * many times and plays the deal out from each lead, to see which wins it most counters. */
    reach(s, c) { // the cards this player can play in a row from c, taking an honour where it can
      const h = this.hands[s].slice(), out = [];
      let r = njRank(c), x = c;
      for (;;) {
        h.splice(h.indexOf(x), 1); out.push(x);
        if (r === 12) break;
        const nx = h.filter(y => njRank(y) === r + 1); if (!nx.length) break;
        x = nx.find(y => NJ_HONOUR[y]) ?? nx[0]; r++;
      }
      return out;
    },
    leadScore(s, c) {
      const run = this.reach(s, c), last = run[run.length - 1];
      let v = run.length * 1.5 + run.reduce((t, x) => t + (NJ_HONOUR[x] ? 2 + this.board[NJ_HONOUR[x]] / 8 : 0) + njPips(x) / 12, 0);
      if (njRank(last) === 12) v += 2.5;
      if (run.length === this.hands[s].length) v += 50; // out at once
      return v + Math.random() * 0.4;
    },
    followCard(s, ms, h = this.hands[s]) {
      const hon = ms.find(m => NJ_HONOUR[m.card]); if (hon) return hon;
      const per = su => h.filter(c => njSuit(c) === su).length;
      return ms.reduce((a, b) => (per(njSuit(b.card)) < per(njSuit(a.card)) ? b : a));
    },
    // A turn's plan is the card to play and every card after it the same player goes on with: a player holding
    // the next rank always plays it, so the whole of their part of the run is known at once.
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, ms = this.legal(this.people ? s : s === 0 ? 0 : 1);
      let first;
      if (ms.length === 1) first = ms[0];
      else if (this.need === 'follow') first = this.followCard(s, ms);
      else if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.5) first = ms[(Math.random() * ms.length) | 0];
      else if (LEVEL.name === 'sharp' && !this.rollout) first = this.sample(s, ms);
      else first = ms.reduce((a, b) => (this.leadScore(s, b.card) > this.leadScore(s, a.card) ? b : a));
      const plan = [first], h = this.hands[s].filter(c => c !== first.card);
      for (let r = njRank(first.card); r < 12 && h.length; r++) {
        const nx = h.filter(c => njRank(c) === r + 1); if (!nx.length) break;
        const m = this.followCard(s, nx.map(card => ({ pl: first.pl, seat: s, kind: 'follow', card })), h);
        plan.push(m); h.splice(h.indexOf(m.card), 1);
      }
      return plan;
    },
    sample(s, ms) {
      const known = new Set(this.hands[s].concat(this.played)), pool = Array.from({ length: 52 }, (_, i) => i).filter(c => !known.has(c));
      // One lead per rank is enough to try: the other suits of it play the same run, but for honours.
      const tries = ms.filter((m, i) => ms.findIndex(x => njRank(x.card) === njRank(m.card) && !!NJ_HONOUR[x.card] === !!NJ_HONOUR[m.card]) === i);
      if (tries.length === 1) return tries[0];
      const tally = new Map(tries.map(m => [m.card, 0])), N = 24;
      for (let k = 0; k < N; k++) {
        const d = njShuffle(pool.slice()), hands = this.hands.map((h, o) => (o === s ? h.slice() : d.splice(0, h.length)));
        for (const m of tries) {
          const w = Object.create(NAINJAUNE);
          Object.assign(w, { rollout: true, hands: hands.map(h => h.slice()), talon: d.slice(), played: this.played.slice(), playedBy: [], claimed: [], run: [], board: { ...this.board }, purse: this.purse.slice(), toMove: s, need: 'lead', cur: -1, opener: this.opener, others: this.others, dealNo: 1, variant: 'two', notes: [], n: this.n, seats: this.seats, people: this.people });
          const before = w.purse[s];
          w.apply(Object.assign({}, m));
          let guard = 0;
          while (w.need !== 'next' && guard++ < 200) for (const x of w.aiPlan()) w.apply(x);
          tally.set(m.card, tally.get(m.card) + w.purse[s] - before);
        }
      }
      return tries.reduce((a, b) => (tally.get(b.card) > tally.get(a.card) ? b : a));
    },
  };
