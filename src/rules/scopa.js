  /* ---------------------------------------------------------------- Scopa
   * A 40-card Italian pack, numbered as the other card tables number theirs (suit * 13 + rank, rank 0 the ace):
   * ace to seven are ranks 0-6, the fante (knave) 10, the cavallo (knight) 11 and the re (king) 12. The suits,
   * in pack order, are swords, cups, coins and batons, which line up with spades, hearts, diamonds and clubs.
   * Player 0 is the visitor. The player who does not deal plays first; the deal alternates. */
  const SC_RANKS = [0, 1, 2, 3, 4, 5, 6, 10, 11, 12];
  const SC_DECK = []; for (let su = 0; su < 4; su++) for (const rk of SC_RANKS) SC_DECK.push(su * 13 + rk);
  const scSuit = c => (c / 13) | 0, scRank = c => c % 13;
  const scVal = c => (scRank(c) <= 6 ? scRank(c) + 1 : scRank(c) - 2); // fante 8, cavallo 9, re 10
  const SC_PRIME = [16, 12, 13, 14, 15, 18, 21]; // ace to seven; every court card counts 10
  const scPrime = c => (scRank(c) <= 6 ? SC_PRIME[scRank(c)] : 10);
  const SC_SUIT = ['swords', 'cups', 'coins', 'batons'];
  const SC_RANK = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', '', '', '', 'knave', 'knight', 'king'];
  const SC_COIN = 2, SC_SETTEBELLO = SC_COIN * 13 + 6;
  const scName = c => `${SC_RANK[scRank(c)]} of ${SC_SUIT[scSuit(c)]}`;
  const scList = cs => (cs.length === 1 ? 'the ' + scName(cs[0]) : cs.slice(0, -1).map(c => 'the ' + scName(c)).join(', ') + ' and the ' + scName(cs[cs.length - 1]));
  function scSubsets(table, v) { // every set of two or more table cards adding up to v
    const out = [], n = table.length;
    for (let mask = 1; mask < 1 << n; mask++) {
      if ((mask & (mask - 1)) === 0) continue; // a single card is a match, not a sum
      let s = 0; const pick = [];
      for (let i = 0; i < n; i++) if (mask & (1 << i)) { s += scVal(table[i]); pick.push(table[i]); if (s > v) break; }
      if (s === v) out.push(pick);
    }
    return out;
  }
  function scCaptures(table, c) { // what the card must take: a single card of its value if there is one, otherwise any set that adds up to it
    const v = scVal(c), single = table.filter(x => scVal(x) === v);
    return single.length ? single.map(x => [x]) : scSubsets(table, v);
  }
  function scPrimiera(pile) { // the best card of each suit, added up; nothing unless all four suits are there
    let t = 0;
    for (let su = 0; su < 4; su++) { const best = Math.max(0, ...pile.filter(c => scSuit(c) === su).map(scPrime)); if (!best) return 0; t += best; }
    return t;
  }
  const SCOPA = {
    ...PLAYERS, maxPlayers: 4,
    id: 'scopa', name: 'Scopa', dice: false, first: 1, cardName: scName,
    variants: [{ id: '11', label: 'To 11' }, { id: '21', label: 'To 21' }], variant: '11', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '21' ? '21' : '11'; },
    get target() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'A 40-card Italian pack: ace to seven in four suits (coins, cups, swords and batons), with the fante (knave) worth 8, the cavallo (knight) 9 and the re (king) 10. Each of you gets three cards and four go face up on the table.',
      'Play one card. If a table card has the same value, you must take it. If none does but two or more add up to your card\'s value, you take them instead (a single card always comes first). If you take nothing, your card stays on the table. You may always choose which card to play.',
      'Clearing the table is a scopa, a point at once. The last play of the hand never counts as a scopa. When both hands are empty, three more cards each are dealt until the pack runs out; then whatever is left on the table goes to whoever took last.',
      'After each hand: a point for most cards, a point for most coins, a point for the settebello (the seven of coins), and a point for the primiera, the better set of one card from each suit (sevens 21, sixes 18, aces 16, fives 15, fours 14, threes 13, twos 12, court cards 10). Ties score nothing. The first to 11 wins; if both get there in the same hand, the higher score wins.',
      'Three can play, each for themselves, and four as scopone: partners sit across the table (you and North against West and East), nine cards each and four on the table, one deal to a hand, and the partners\' takings count together. Choose how many in Options.'
    ],
    source: 'Scopa for two or three players after the rules at pagat.com, and for four as scopone (scopone classico: nine cards each and four on the table). A deal with three or four kings on the table is dealt again, as there.',
    /* Two to four players, in turn to the left; at four, scopone: seats 0 and 2 against 1 and 3. Takings and points
     * are kept by side (one side per player below four). */
    init() {
      const n = this.n = this.playerCount();
      this.colours = n === 2 ? ['South', 'North'] : n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n;
      this.total = Array(this.sides).fill(0); this.hands0 = 0; this.dealer = 0; this.over = null; this.decided = null; this.deal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    // A side by name: "you", "the Scribe", "West", or at scopone "you and North" (capitalised at the start of a note).
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    shuffle() { const d = SC_DECK.slice(); for (let i = d.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; },
    deal() {
      const n = this.n || 2, each = n === 4 ? 9 : 3;
      let d;
      do { d = this.shuffle(); } while (d.slice(n * each, n * each + 4).filter(c => scRank(c) === 12).length >= 3); // a table no sweep could ever clear is dealt again
      this.hands = Array.from({ length: n }, (_, s) => d.slice(s * each, s * each + each)); this.table = d.slice(n * each, n * each + 4); this.stock = d.slice(n * each + 4);
      this.piles = this.hands.map(() => []); this.scope = Array(this.sides || 2).fill(0); this.sweeps = []; this.lastTaker = -1; this.hands0++;
      this.toMove = (this.dealer + 1) % n; this.stage = 'play'; this.notes = []; this.score = Array(this.sides || 2).fill(0);
    },
    who(pl) { return this.names ? this.names[pl] : pl === 0 ? 'You' : 'The Scribe'; },
    prompt0() {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      return this.table.length ? 'Play a card: it takes a table card of the same value, or cards that add up to it.' : 'The table is empty: play a card to start it again.';
    },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'next') return [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }];
      const out = [];
      for (const c of this.hands[pl]) {
        const caps = scCaptures(this.table, c);
        // A card that can take in more than one way is offered as a choice for each way, by name.
        if (caps.length > 1) for (const take of caps) out.push({ pl, kind: 'play', c, take, label: `Take ${scList(take)} with the ${scName(c)}` });
        else if (caps.length) out.push({ pl, kind: 'play', c, take: caps[0] });
        else out.push({ pl, kind: 'play', c, take: [] });
      }
      return out;
    },
    apply(m) {
      const pl = m.pl, n = this.n || 2;
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.dealer = (this.dealer + 1) % n; this.deal();
        const note = n === 2 && !this.names ? (this.toMove === 0 ? 'The Scribe deals. You play first.' : 'You deal. The Scribe plays first.')
          : `${this.who(this.dealer)} ${this.v(this.dealer, 'deal')}. ${this.who(this.toMove)} ${this.v(this.toMove, 'play')} first.`;
        return { note, events: [{ type: 'deal' }] };
      }
      const h = this.hands[pl]; h.splice(h.indexOf(m.c), 1);
      const events = []; let note;
      if (m.take.length) {
        for (const x of m.take) this.table.splice(this.table.indexOf(x), 1);
        this.piles[pl].push(m.c, ...m.take); this.lastTaker = pl;
        const last = !this.stock.length && this.hands.every(x => !x.length);
        const sweep = !this.table.length && !last;
        if (sweep) { this.scope[this.sideOf(pl)]++; this.sweeps.push(m.c); }
        events.push({ type: 'take', pl, c: m.c, take: m.take.slice(), sweep });
        note = `${this.who(pl)} ${this.v(pl, 'take')} ${scList(m.take)} with the ${scName(m.c)}.${sweep ? ' Scopa!' : ''}`;
      } else {
        this.table.push(m.c); events.push({ type: 'lay', pl, c: m.c });
        note = `${this.who(pl)} ${this.v(pl, 'lay')} the ${scName(m.c)} on the table.`;
      }
      this.toMove = (pl + 1) % n;
      if (this.hands.every(x => !x.length)) {
        if (this.stock.length) {
          const first = (this.dealer + 1) % n; // dealt from the dealer's left, who plays first again
          for (let k = 0; k < n; k++) this.hands[(first + k) % n] = this.stock.splice(0, 3);
          this.toMove = first;
          events.push({ type: 'deal3' });
        } else note += ' ' + this.endHand(events);
      }
      return { note, events };
    },
    endHand(events) {
      const notes = [], S = this.sides, sides = Array.from({ length: S }, (_, t) => t);
      if (this.table.length && this.lastTaker >= 0) {
        const lt = this.lastTaker, two = (this.n || 2) === 2 && !this.names;
        notes.push(`The last ${this.table.length === 1 ? 'card goes' : this.table.length + ' cards go'} to ${two ? (lt ? 'the Scribe' : 'you') : this.whom(lt)}, who took last.`);
        events.push({ type: 'sweepUp', pl: lt, cards: this.table.slice() });
        this.piles[lt].push(...this.table); this.table = [];
      }
      const pile = sides.map(t => this.piles.filter((_, s) => this.sideOf(s) === t).flat());
      const pts = this.scope.slice();
      const best = (vals, what) => { // a point to the one side with the most; a tie at the top scores nothing
        const top = Math.max(...vals), at = sides.filter(t => vals[t] === top);
        if (at.length > 1) { notes.push(`${what}: tied, no point.`); return; }
        pts[at[0]]++; notes.push(`${what}: ${this.sideName(at[0])}, ${top}${S === 2 ? ` to ${Math.min(...vals)}` : ''}.`);
      };
      if (this.scope.some(x => x)) notes.push(`Scope: ${sides.map(t => `${this.sideName(t)} ${this.scope[t]}`).join(', ')}.`);
      best(pile.map(p => p.length), 'Most cards');
      best(pile.map(p => p.filter(c => scSuit(c) === SC_COIN).length), 'Most coins');
      const sb = pile.findIndex(p => p.includes(SC_SETTEBELLO)); pts[sb]++; notes.push(`The settebello: ${this.sideName(sb)}.`);
      best(pile.map(scPrimiera), 'Primiera');
      this.score = pts; sides.forEach(t => { this.total[t] += pts[t]; });
      notes.push(`This hand: ${sides.map(t => `${this.sideName(t)} ${pts[t]}`).join(', ')}. Game: ${sides.map(t => `${this.sideName(t)} ${this.total[t]}`).join(', ')}.`);
      const top = Math.max(...this.total), lead = sides.filter(t => this.total[t] === top);
      if (top >= this.target && lead.length === 1) {
        const w = lead[0], two = S === 2 && (this.n || 2) === 2 && !this.names;
        const title = two ? (w ? 'The Scribe wins at Scopa' : 'You win at Scopa') : `${this.sideName(w, true)} ${this.n === 4 || this.v(w, 'win') === 'win' ? 'win' : 'wins'} at Scopa`;
        // At scopone the winning seats are both partners; the hall reads one winner, the first of the side.
        this.decided = { winner: w, seats: this.n === 4 ? [w, w + 2] : undefined, title, text: `${top} points to ${Math.max(...this.total.filter((_, t) => t !== w))} after ${this.hands0} hand${this.hands0 > 1 ? 's' : ''}.` };
      } else if (top >= this.target) notes.push('Level at the target: another hand.');
      this.notes = notes; this.stage = 'next'; this.toMove = 0;
      return notes.join(' ');
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return null; },
    // The Scribe weighs what a play takes against what it leaves the other player: a table it could sweep, or a seven.
    worth(cs) { return cs.length + cs.filter(c => scSuit(c) === SC_COIN).length * 1.2 + (cs.includes(SC_SETTEBELLO) ? 12 : 0) + cs.filter(c => scRank(c) === 6).length * 3 + cs.filter(c => scRank(c) === 5).length * 1.5 + cs.filter(c => scRank(c) === 0).length; },
    aiPlan(pl) {
      if (this.stage === 'next') return [{ pl, kind: 'next' }];
      const moves = this.legal(pl);
      if (moves.length === 1) return moves;
      if (LEVEL.name === 'gentle' && Math.random() < 0.4) { const takes = moves.filter(m => m.take.length); const pool = takes.length && Math.random() < 0.7 ? takes : moves; return [pool[(Math.random() * pool.length) | 0]]; }
      const opp = (pl + 1) % (this.n || 2), oppN = this.hands[opp].length; // the next to play (at scopone, an opponent)
      // Cards the Scribe cannot see. Fair forgets what has been taken; Sharp counts every card gone.
      const seen = new Set(this.hands[pl].concat(this.table, LEVEL.name === 'sharp' ? this.piles.flat() : []));
      const unseen = SC_DECK.filter(c => !seen.has(c)), U = Math.max(1, unseen.length);
      const chance = v => { const k = unseen.filter(c => scVal(c) === v).length; return 1 - Math.pow(1 - k / U, Math.max(1, oppN)); };
      const last = !this.stock.length && this.hands.reduce((t, x) => t + x.length, 0) <= (this.n || 2);
      const noise = pick(3, 1.2, 0.2);
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        let v = 0;
        const left = m.take.length ? this.table.filter(x => !m.take.includes(x)) : this.table.concat(m.c);
        if (m.take.length) { v += this.worth([m.c, ...m.take]); if (!left.length && !last) v += 10; }
        else v -= this.worth([m.c]) * 0.8;
        if (left.length && oppN > 0) {
          const sum = left.reduce((t, c) => t + scVal(c), 0);
          if (sum <= 10) v -= chance(sum) * 10; // the other player could sweep it
          const seven = left.filter(c => scRank(c) === 6);
          for (const s of seven) v -= chance(7) * (s === SC_SETTEBELLO ? 12 : 3);
        }
        v += Math.random() * noise;
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

