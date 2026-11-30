  /* ---------------------------------------------------------------- Cribbage
   * Two-player six-card cribbage. Card c: rank c % 13 (0 ace ... 12 king), suit
   * (c / 13) | 0 (spades, hearts, diamonds, clubs). The turn order is not simple
   * alternation, so need says who acts next and how: discard, play, or next (the
   * visitor reads the show and asks for the next deal). */
  const CR_RANK = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' '), CR_SUIT = ['♠', '♥', '♦', '♣'];
  const crRank = c => c % 13, crSuit = c => (c / 13) | 0, crVal = c => Math.min(10, (c % 13) + 1);
  const crName = c => CR_RANK[crRank(c)] + CR_SUIT[crSuit(c)];
  // Score a hand of four with the starter: fifteens, pairs, runs, flush and nobs, with the words for each.
  function crShow(hand, starter, crib) {
    const all = starter >= 0 ? hand.concat([starter]) : hand.slice(), n = all.length, parts = []; let total = 0;
    let fif = 0;
    for (let mask = 1; mask < 1 << n; mask++) { let sum = 0; for (let k = 0; k < n; k++) if (mask & (1 << k)) sum += crVal(all[k]); if (sum === 15) fif++; }
    if (fif) { total += 2 * fif; parts.push(`${fif === 1 ? 'fifteen' : fif + ' fifteens'} for ${2 * fif}`); }
    let pairs = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (crRank(all[i]) === crRank(all[j])) pairs++;
    if (pairs) { total += 2 * pairs; parts.push(`${pairs === 1 ? 'a pair' : pairs === 3 ? 'a pair royal' : pairs === 6 ? 'a double pair royal' : pairs + ' pairs'} for ${2 * pairs}`); }
    const cnt = new Array(13).fill(0); all.forEach(c => cnt[crRank(c)]++);
    let runPts = 0;
    for (let r = 0; r < 13;) {
      if (!cnt[r]) { r++; continue; }
      let e = r, mult = 1; while (e < 13 && cnt[e]) { mult *= cnt[e]; e++; }
      if (e - r >= 3) { runPts += (e - r) * mult; parts.push(`${mult > 1 ? mult + ' runs' : 'a run'} of ${e - r} for ${(e - r) * mult}`); }
      r = e;
    }
    total += runPts;
    const fs = crSuit(hand[0]);
    if (hand.every(c => crSuit(c) === fs)) {
      if (starter >= 0 && crSuit(starter) === fs) { total += 5; parts.push('a flush of five for 5'); }
      else if (!crib) { total += 4; parts.push('a flush for 4'); }
    }
    if (starter >= 0 && hand.some(c => crRank(c) === 10 && crSuit(c) === crSuit(starter))) { total += 1; parts.push('his nobs for 1'); }
    return { total, parts };
  }
  // Points for the card just played onto the run of play.
  function crPeg(seq, count) {
    let pts = 0; const why = [];
    if (count === 15) { pts += 2; why.push('fifteen for 2'); }
    if (count === 31) { pts += 2; why.push('thirty-one for 2'); }
    let k = 1; const last = crRank(seq[seq.length - 1]);
    while (k < seq.length && crRank(seq[seq.length - 1 - k]) === last) k++;
    if (k >= 2) { const p = [0, 0, 2, 6, 12][k]; pts += p; why.push(k === 2 ? 'a pair for 2' : k === 3 ? 'a pair royal for 6' : 'a double pair royal for 12'); }
    for (let n = seq.length; n >= 3; n--) {
      const ranks = seq.slice(-n).map(crRank), lo = Math.min(...ranks), hi = Math.max(...ranks);
      if (hi - lo === n - 1 && new Set(ranks).size === n) { pts += n; why.push(`a run of ${n} for ${n}`); break; }
    }
    return { pts, why };
  }
  const CRIBBAGE = {
    ...PLAYERS, maxPlayers: 4,
    id: 'cribbage', name: 'Cribbage', dice: false, first: 0, target: 61,
    variants: [{ id: '61', label: 'To 61' }, { id: '121', label: 'To 121' }],
    variant: '61', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '121' ? '121' : '61'; this.target = +this.variant; },
    show: crShow, peg: crPeg, name_: crName, cardName: crName, rank: crRank, suit: crSuit, val: crVal,
    get followPrompt() {
      const t = this.need.type;
      if (t === 'discard') return `Lay one more card aside for ${this.whose(this.dealer, true)} crib.`;
      if (t === 'next') return 'Press Next deal when you are ready.';
      return `The count is ${this.count}. Click a card to play.`;
    },
    rules: [
      'Each deal, you each get six cards and lay two aside, face down, for the crib, which scores for the dealer. The deal alternates; the Scribe deals first. Then a starter card is turned up, and if it is a jack the dealer pegs 2 for his heels.',
      'The play: starting with the player who did not deal, you take turns laying a card and calling the running total, which may not pass 31. Score 2 for making 15 or 31, 2 for a pair with the card before (6 for three of a kind, 12 for four) and 1 a card for a run of three or more in any order. A player who cannot play says go; the other plays on as far as they can, and the last to play pegs 1 for the go (or 2 for 31). Then the count starts again from nothing.',
      'The show: each hand of four, with the starter, counts 2 for every combination making 15, 2 for every pair, 1 a card for runs, 4 for a flush (5 if the starter matches; the crib needs all five) and 1 for his nobs, a jack of the starter\'s suit. The non-dealer counts first, then the dealer\'s hand, then the crib.',
      'Three can play, each with five cards, laying one each for the crib and one more from the pack; four play in partnerships, partners across the table (you and North against West and East), five cards each, one each for the crib, pegging together. The deal and the play pass to the left. Choose how many in Options.',
      'The first to peg out wins: 61 points here by default, or the full 121.'
    ],
    source: 'Cribbage as Sir John Suckling is said to have devised it in the 1630s from the older game of noddy, in its modern two-player six-card form, with the three- and four-handed games as pagat.com gives them.',
    /* Two to four players, in turn to the left; four play in partnerships, seats 0 and 2 against 1 and 3, and
     * the score is kept by side (one side per player below four): score[side], and over is the winning side. */
    init() {
      const n = this.n = this.playerCount();
      this.colours = n === 2 ? ['South', 'North'] : n === 3 ? ['South', 'West', 'East'] : ['South', 'West', 'North', 'East'];
      this.sides = n === 4 ? 2 : n;
      this.score = Array(this.sides).fill(0); this.dealer = n - 1; this.over = -1; this.deals = 0; this.lastShow = null;
      this.human = this.seatList().map(s => s === 0); // seats a person plays (online, every person's): each lays their own for the crib
      this.deal();
    },
    sideOf(s) { return this.n === 4 ? s % 2 : s; },
    sideName(t, cap) {
      const name = s => (this.names ? this.whom(s) : s === 0 ? 'you' : 'the Scribe');
      const w = this.n === 4 ? `${name(t)} and ${name(t + 2)}` : name(t);
      return cap ? w[0].toUpperCase() + w.slice(1) : w;
    },
    plural(t) { return this.n === 4 || this.who(t) === 'You'; }, // a side spoken of as "they" or "you"
    get per() { return (this.n || 2) === 2 ? 6 : 5; }, // cards dealt to each
    get quota() { return this.per - 4; }, // cards each lays for the crib
    deal() {
      const n = this.n || 2, per = this.per, d = Array.from({ length: 52 }, (_, k) => k);
      for (let k = 51; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [d[k], d[j]] = [d[j], d[k]]; }
      // The deck: the cards not dealt, from which the starter is cut. At three, one more card goes to the crib from
      // the pack (extra), face down. Each player's cards for the crib are kept apart (laid) until the show, when
      // they become the crib: so each player still sees their own, and the others' stay hidden from them.
      this.hands = Array.from({ length: n }, (_, s) => d.slice(s * per, (s + 1) * per));
      this.extra = n === 3 ? [d[n * per]] : [];
      this.deck = d.slice(n * per + this.extra.length);
      this.laid = this.hands.map(() => []); this.crib = []; this.starter = -1; this.deals++;
      this.seq = []; this.count = 0; this.played = this.hands.map(() => []); this.gone = this.hands.map(() => false); this.kept = null; this.lastShow = null; this.lastPlayer = -1; this.resets = 0;
      // The visitor lays for the crib first; then each other seat in turn (a Scribe's at once).
      this.need = { pl: 0, type: 'discard' };
    },
    add(pl, pts, notes, why) {
      if (!pts || this.over >= 0) return;
      const t = this.sideOf(pl);
      this.score[t] = Math.min(this.target, this.score[t] + pts);
      if (why) notes.push(why);
      if (this.score[t] >= this.target) { this.over = t; notes.push(this.outNote()); }
    },
    outNote() { const t = this.over; return (this.n || 2) === 2 && !this.names ? (t === 0 ? 'You peg out!' : 'The Scribe pegs out.') : `${this.sideName(t, true)} ${this.plural(t) ? 'peg' : 'pegs'} out!`; },
    canPlay(pl) { return this.hands[pl].some(c => this.count + crVal(c) <= 31); },
    says(pl) { return !!this.human[pl] && this.human.filter(Boolean).length > 1; }, // a person says their own go when more than one person plays
    legal(pl) {
      if (this.over >= 0 || this.need.pl !== pl) return [];
      if (this.need.type === 'discard') return this.hands[pl].map(c => ({ pl, kind: 'discard', c }));
      if (this.need.type === 'next') return [{ pl, kind: 'next', label: this.over >= 0 ? 'Done' : 'Next deal' }];
      const ms = this.hands[pl].filter(c => this.count + crVal(c) <= 31).map(c => ({ pl, kind: 'play', c }));
      return ms.length || !this.hands[pl].length ? ms : [{ pl, kind: 'go', label: 'Go' }]; // online, a player who cannot play says so
    },
    passTurn() { return this.need.pl; },
    apply(m) {
      const pl = m.pl, notes = [], res = { note: '', events: [] }, n = this.n || 2;
      if (m.kind === 'discard') {
        this.hands[pl].splice(this.hands[pl].indexOf(m.c), 1); this.laid[pl].push(m.c);
        res.events.push({ type: 'crib', c: m.c, pl });
        if (this.laid[pl].length >= this.quota) this.nextDiscard(pl, notes, res);
      } else if (m.kind === 'play') {
        this.hands[pl].splice(this.hands[pl].indexOf(m.c), 1); this.played[pl].push(m.c);
        this.seq.push(m.c); this.count += crVal(m.c); this.lastPlayer = pl;
        res.events.push({ type: 'play', c: m.c, pl, count: this.count });
        const pg = crPeg(this.seq, this.count);
        notes.push(`${this.count}.`);
        if (pg.pts) this.add(pl, pg.pts, notes, `${this.who(pl)}: ${pg.why.join(', ')}.`);
        if (this.count === 31) this.reset(res);
        this.need = { pl: (pl + 1) % n, type: 'play' };
        this.settle(notes, res);
      } else if (m.kind === 'go') {
        this.gone[pl] = true; notes.push(`${this.who(pl)} ${this.v(pl, 'say')} go.`);
        this.need = { pl: (pl + 1) % n, type: 'play' };
        this.settle(notes, res);
      } else if (m.kind === 'next') {
        if (this.over < 0) {
          this.dealer = (this.dealer + 1) % n; this.deal(); res.events.push({ type: 'deal' });
          const d = this.dealer, Y = this.who(d) === 'You';
          notes.push(n === 2 && !this.names ? (d === 0 ? 'Your deal: the crib is yours.' : 'The Scribe deals: the crib is its.') : `${this.who(d)} ${Y ? 'deal' : 'deals'}: the crib is ${Y ? 'yours' : n === 4 ? this.sideName(this.sideOf(d)) + '\'s' : 'theirs'}.`);
        }
      }
      res.note = notes.join(' ');
      if (this.human[pl] && this.need.pl === pl && this.over < 0) res.followUp = this.legal(pl); // the same player goes on (another card for the crib, or after a go)
      return res;
    },
    // After a player has laid their share for the crib: the next seat to lay theirs (a person is asked; the Scribe
    // lays at once), and when every share is in, the starter.
    nextDiscard(from, notes, res) {
      const n = this.n || 2;
      for (let k = 1; k <= n; k++) {
        const s = (from + k) % n;
        if (this.laid[s].length >= this.quota) continue;
        if (this.human[s]) { this.need = { pl: s, type: 'discard' }; return; }
        this.aiDiscard(s).forEach(c => { this.hands[s].splice(this.hands[s].indexOf(c), 1); this.laid[s].push(c); });
      }
      this.starter = this.deck[(Math.random() * this.deck.length) | 0];
      res.events.push({ type: 'starter', c: this.starter });
      notes.push(`The starter is the ${crName(this.starter)}.`);
      if (crRank(this.starter) === 10) this.add(this.dealer, 2, notes, `${this.who(this.dealer)} ${this.v(this.dealer, 'peg')} 2 for his heels.`);
      this.need = { pl: (this.dealer + 1) % n, type: 'play' };
      this.settle(notes, res);
    },
    reset(res) { this.seq = []; this.count = 0; this.resets++; this.gone = this.hands.map(() => false); res.events.push({ type: 'reset' }); },
    // After a card: pass the turn over anyone who cannot play, score the go, and run the show when the cards are out.
    // A player is out of the count once they have said go, or have no cards left; the others play on, in turn. For
    // the Scribe, and for a lone person against it, the go is said for whoever cannot play; online, each person
    // says it themselves (a "Go" move), because whether someone can play depends on a hand the other players'
    // pages cannot see, and every page must reach the same state as the server from what it knows.
    settle(notes, res) {
      if (this.over >= 0) return;
      const n = this.n || 2, out = k => !this.hands[k].length || this.gone[k];
      for (let guard = 0; guard < 40; guard++) {
        const q = this.need.pl;
        if (this.hands.every(h => !h.length)) {
          if (this.count && this.count < 31) this.add(this.lastPlayer, 1, notes, `${this.who(this.lastPlayer)}: 1 for the last card.`);
          if (this.over < 0) this.showAll(notes, res);
          return;
        }
        if (!out(q)) {
          if (this.says(q) || this.canPlay(q)) return;
          this.gone[q] = true; notes.push(`${this.who(q)} ${this.v(q, 'say')} go.`);
        }
        let nx = -1;
        for (let k = 1; k <= n && nx < 0; k++) if (!out((q + k) % n)) nx = (q + k) % n;
        if (nx >= 0) { this.need = { pl: nx, type: 'play' }; continue; }
        // No one can play: a go for the last to play, and a fresh count, led by the next player with cards.
        if (this.count && this.count < 31) this.add(this.lastPlayer, 1, notes, `${this.who(this.lastPlayer)}: 1 for the go.`);
        if (this.over >= 0) return;
        this.reset(res);
        let next = this.lastPlayer;
        for (let k = 1; k <= n; k++) if (this.hands[(this.lastPlayer + k) % n].length) { next = (this.lastPlayer + k) % n; break; }
        this.need = { pl: next, type: 'play' };
      }
    },
    showAll(notes, res) {
      // Each hand as it was kept for the show: by now, the four cards each player has played (not copied at the
      // start of the play, so no card is ever in two hidden places at once, which online play relies on).
      const n = this.n || 2, two = n === 2 && !this.names;
      this.kept = this.played.map(p => p.slice());
      this.crib = this.laid.flat().concat(this.extra || []); this.laid = this.hands.map(() => []); this.extra = [];
      const order = Array.from({ length: n }, (_, k) => (this.dealer + 1 + k) % n), out = [];
      const whose = (pl, crib) => (two ? (crib ? (pl === 0 ? 'Your crib' : 'The Scribe\'s crib') : (pl === 0 ? 'Your hand' : 'The Scribe\'s hand')) : `${this.whose(pl)} ${crib ? 'crib' : 'hand'}`);
      for (const [pl, cards, crib] of order.map(pl => [pl, this.kept[pl], false]).concat([[this.dealer, this.crib, true]])) {
        const sh = crShow(cards, this.starter, crib);
        out.push({ pl, crib, cards, total: sh.total, text: `${whose(pl, crib)}: ${sh.parts.length ? sh.parts.join(', ') : 'nineteen (nothing)'}${sh.total ? `, ${sh.total} in all` : ''}.` });
        this.add(pl, sh.total, []);
        if (this.over >= 0) break;
      }
      this.lastShow = out;
      res.events.push({ type: 'show', show: out });
      notes.push(out.map(x => x.text).join(' '));
      if (this.over >= 0) notes.push(this.outNote());
      this.need = { pl: 0, type: 'next' };
    },
    result() {
      if (this.over < 0) return null;
      const w = this.over, n = this.n || 2;
      if (n === 2 && !this.names) {
        const l = 1 - w, lurch = this.score[l] < (this.target === 121 ? 91 : 31);
        return { winner: w, text: `${w === 0 ? 'You' : 'The Scribe'} reached ${this.target}; ${w === 0 ? 'the Scribe' : 'you'} had ${this.score[l]}.${lurch ? ' A lurch: a double game.' : ''}` };
      }
      const rest = Array.from({ length: this.sides }, (_, t) => t).filter(t => t !== w);
      return {
        winner: w, seats: n === 4 ? [w, w + 2] : undefined,
        title: `${this.sideName(w, true)} ${this.plural(w) ? 'win' : 'wins'}`,
        text: `${this.sideName(w, true)} reached ${this.target}; ${rest.map(t => `${this.sideName(t)} had ${this.score[t]}`).join(', ')}.`,
      };
    },
    snapshot() { return JSON.stringify({ n: this.n, sides: this.sides, score: this.score, dealer: this.dealer, over: this.over, deals: this.deals, deck: this.deck, hands: this.hands, laid: this.laid, extra: this.extra, crib: this.crib, gone: this.gone, starter: this.starter, seq: this.seq, count: this.count, played: this.played, kept: this.kept, lastPlayer: this.lastPlayer, need: this.need, lastShow: this.lastShow, resets: this.resets }); },
    restore(s) {
      const o = JSON.parse(s);
      // A game saved before the two for the crib were kept apart: they were in the crib until the show.
      if (!o.laid) { o.laid = [[], []]; if (!(o.need && o.need.type === 'next')) { o.laid = [o.crib.slice(0, 2), o.crib.slice(2)]; o.crib = []; } }
      if (!o.gone) o.gone = [false, false];
      if (!o.extra) o.extra = [];
      if (!o.n) { o.n = 2; o.sides = 2; } // a game saved when Cribbage was for two
      Object.assign(this, o);
    },
    // The Scribe's cards for the crib: the four it keeps should score well with any starter.
    aiDiscard(pl) {
      const h = this.hands[pl], q = h.length - 4, mine = this.sideOf(this.dealer) === this.sideOf(pl);
      if (LEVEL.name === 'gentle') { const a = h.slice().sort(() => Math.random() - 0.5); return a.slice(0, q); }
      let best = null, bv = -Infinity;
      const others = Array.from({ length: 52 }, (_, k) => k).filter(c => !h.includes(c));
      const lays = [];
      for (let i = 0; i < h.length; i++) { if (q === 1) lays.push([i]); else for (let j = i + 1; j < h.length; j++) lays.push([i, j]); }
      for (const ix of lays) {
        const keep = h.filter((_, k) => !ix.includes(k)), lay = ix.map(k => h[k]);
        let v;
        if (LEVEL.name === 'fair') v = crShow(keep, -1, false).total; // no starter: score what is held
        else { v = 0; for (const st of others) v += crShow(keep, st, false).total; v /= others.length; }
        // What the cards laid aside are worth in the crib: a pair, a fifteen or fives help whoever owns it.
        let c = lay.filter(x => crRank(x) === 4).length * 1.5;
        if (lay.length === 2) {
          if (crRank(lay[0]) === crRank(lay[1])) c += 2; if (crVal(lay[0]) + crVal(lay[1]) === 15) c += 2;
          if (Math.abs(crRank(lay[0]) - crRank(lay[1])) === 1) c += 0.8;
        }
        v += mine ? c : -c;
        if (v > bv) { bv = v; best = lay; }
      }
      return best;
    },
    // The Scribe's card in the play: take points, and avoid leaving 5 or 21 or an easy pair or run.
    aiCard(pl, ms) {
      if (ms.length === 1 || LEVEL.name === 'gentle') return ms[(Math.random() * ms.length) | 0];
      let best = ms[0], bv = -Infinity;
      for (const m of ms) {
        const seq = this.seq.concat([m.c]), count = this.count + crVal(m.c);
        let v = crPeg(seq, count).pts * 10;
        if (LEVEL.name === 'sharp') {
          if (count === 5 || count === 21) v -= 6;
          if (count < 31 && 31 - count <= 10) v -= 1; // leaves the other a likely 31
          if (count < 15 && count + 10 >= 15 && count !== 5) v -= 1.5;
          if (this.seq.length === 0 && crVal(m.c) < 5) v += 2; // a low lead cannot be made fifteen
          if (this.hands[pl].some(x => x !== m.c && crRank(x) === crRank(m.c))) v += 0.8; // a pair in hand can answer a pair
          v += crVal(m.c) * 0.05;
        } else if (count === 5 || count === 21) v -= 3;
        if (v > bv) { bv = v; best = m; }
      }
      return best;
    },
    aiPlan(pl) {
      const plan = [], snap = this.snapshot();
      for (let k = 0; k < 20 && this.over < 0 && this.need.pl === pl; k++) {
        const ms = this.legal(pl); if (!ms.length) break;
        const lay = ms[0].kind === 'discard' ? this.aiDiscard(pl) : null;
        const m = ms[0].kind === 'play' ? this.aiCard(pl, ms) : lay ? ms.find(x => x.c === lay[0]) : ms[0];
        plan.push(m); this.apply(m);
        if (m.kind === 'next') break; // a new deal: what comes of it is not known until it is dealt
      }
      this.restore(snap);
      return plan;
    },
  };

