  /* -------------------------------------------------------------------- Generala
   * The dice game of Latin America, kin to poker dice and to Yacht: five dice, three throws a turn, keeping what
   * you like between them, and a box on the card to fill each turn. Two to four players, two by default, seated as
   * at Liar's Dice (0 you, then round to the left). Played until every box is filled; a Generala on the first
   * throw of a turn (servida) wins at once.
   *
   * The dice are plain faces 1 to 6 (nothing is hidden), held[i] says die i is kept, and rolls counts the throws
   * made this turn. card[s][c] is seat s's score in box c, or null while the box is open. */
  const GN_BOX = ['1', '2', '3', '4', '5', '6', 'escalera', 'full', 'poker', 'generala', 'doble'];
  const GN_NAME = { 1: 'Ones', 2: 'Twos', 3: 'Threes', 4: 'Fours', 5: 'Fives', 6: 'Sixes', escalera: 'Escalera', full: 'Full', poker: 'Poker', generala: 'Generala', doble: 'Double Generala' };
  const GN_BASE = { escalera: 20, full: 30, poker: 40, generala: 50, doble: 100 };
  const GN_FACE = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  // What a box is worth on average left open (roughly what a fair player expects to score in it later): the
  // price of filling it now, which the Scribe weighs against the points it would take.
  const GN_WORTH = { 1: 2, 2: 5, 3: 8, 4: 11, 5: 14, 6: 17, escalera: 13, full: 19, poker: 15, generala: 11, doble: 5 };
  function gnCounts(d) { const c = [0, 0, 0, 0, 0, 0, 0]; for (const f of d) c[f]++; return c; }
  function gnStraight(d) { const s = [...d].sort().join(''); return s === '12345' || s === '23456'; }
  // The points dice d take in box b (servida: made on the turn's first throw).
  function gnPoints(d, b, servida) {
    const c = gnCounts(d), max = Math.max(...c);
    if (/^[1-6]$/.test(b)) return c[+b] * +b;
    const made = b === 'escalera' ? gnStraight(d) : b === 'full' ? (c.includes(3) && c.includes(2)) || max === 5 : b === 'poker' ? max >= 4 : max === 5;
    if (!made) return 0;
    return GN_BASE[b] + (servida && ['escalera', 'full', 'poker'].includes(b) ? 5 : 0);
  }
  // Every way of throwing k dice, as sorted faces with their chance (k from 0 to 5).
  const GN_OUT = (() => {
    const out = [[{ f: [], p: 1 }]];
    for (let k = 1; k <= 5; k++) {
      const m = new Map();
      const rec = (pre, n) => { if (!n) { const key = pre.slice().sort().join(''); m.set(key, (m.get(key) || 0) + 1); return; } for (let f = 1; f <= 6; f++) { pre.push(f); rec(pre, n - 1); pre.pop(); } };
      rec([], k);
      out.push([...m].map(([key, n]) => ({ f: key.split('').map(Number), p: n / 6 ** k })));
    }
    return out;
  })();
  const GENERALA = {
    id: 'generala', name: 'Generala', dice: false, seats: 2, seatCounts: [2, 3, 4], seatsDefault: 2,
    get SEATS() { return ['You'].concat(roundNames(this.seats).slice(1)); },
    variants: [{ id: 'classic', label: 'Ten boxes' }, { id: 'doble', label: 'With a Double Generala' }], variant: 'classic', variantLabel: 'Card',
    setVariant(id) { this.variant = id === 'doble' ? 'doble' : 'classic'; },
    get first() { return this.people ? this.toMove : this.toMove === 0 ? 0 : 1; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Five dice and a card of boxes: Ones to Sixes, Escalera (a straight), Full (a full house), Poker (four of a kind) and Generala (five of a kind). Each turn you throw up to three times and fill one box.',
      'Throw all five; then keep any dice you like (click them) and throw the rest again, up to twice more. Stop when you like and choose a box. A box can be filled once, and the same throw may go in any box it fits.',
      'Ones to Sixes score the dice of that face: three fours in Fours are 12. Escalera, 1-2-3-4-5 or 2-3-4-5-6, scores 20; Full, three of one face and two of another, 30; Poker, four of a kind, 40; Generala, all five alike, 50. An Escalera, Full or Poker made on the turn\'s first throw (servida) scores 5 more.',
      'A Generala on the first throw of a turn (Generala servida) wins the game at once, while your Generala box is open.',
      'When nothing fits, or nothing fits well, cross out a box: it scores 0 and is filled. When every box is filled, the highest total wins.',
      'With a Double Generala (under Options), a second Generala, once the first is scored, goes in a box of its own for 100.'
    ],
    source: 'Generala as Wikipedia gives it, with the scores and the bonus of 5 for a hand made on the first throw that are the common rule; Escalera is 1-2-3-4-5 or 2-3-4-5-6 only (the straights that wrap round, or use a one as a two, are left out). Five alike may also go in Full or Poker, and a Generala servida wins only while the Generala box is open. The Double Generala, for 100, is an option.',
    boxes() { return this.variant === 'doble' ? GN_BOX : GN_BOX.slice(0, 10); },
    boxName: b => GN_NAME[b],
    points: gnPoints,
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.card = this.seatList().map(() => Object.fromEntries(this.boxes().map(b => [b, null])));
      this.faces = [1, 2, 3, 4, 5]; this.held = [false, false, false, false, false]; this.rolls = 0;
      this.toMove = 0; this.turnNo = 1; this.over = null; this.last = null;
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    total(s) { return Object.values(this.card[s]).reduce((a, x) => a + (x || 0), 0); },
    open(s) { return this.boxes().filter(b => this.card[s][b] === null); },
    // Double Generala takes a second Generala only once the first has been scored (not crossed out).
    fits(s, b) { return b !== 'doble' || this.card[s].generala > 0; },
    diceText(d = this.faces) { return d.join(' '); },
    prompt0() {
      const s = this.toMove, me = this.who(s);
      if (this.over) return this.over.text;
      if (!this.rolls) return `${me === 'You' ? 'Your' : me + '\'s'} turn: throw the five dice.`;
      if (this.rolls < 3) return `Throw ${this.rolls} of 3: ${this.diceText()}. Click dice to keep or free them and throw again, or choose a box.`;
      return `Last throw: ${this.diceText()}. Choose a box to fill.`;
    },
    legal(pl) {
      if (this.over) return [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (!this.rolls) return [{ pl, seat: s, kind: 'roll', label: 'Throw' }];
      const out = [];
      if (this.rolls < 3) {
        for (let i = 0; i < 5; i++) out.push({ pl, seat: s, kind: 'hold', i, label: `${this.held[i] ? 'Free' : 'Keep'} the ${GN_FACE[this.faces[i]]}` });
        if (!this.held.every(Boolean)) out.push({ pl, seat: s, kind: 'roll', label: 'Throw again' });
      }
      for (const b of this.open(s)) {
        const pts = this.fits(s, b) ? gnPoints(this.faces, b, this.rolls === 1) : 0;
        out.push({ pl, seat: s, kind: 'score', box: b, pts, label: pts ? `${GN_NAME[b]}: ${pts}` : `Cross out ${GN_NAME[b]}` });
      }
      return out;
    },
    apply(m) {
      const s = m.seat, who = this.who(s);
      if (m.kind === 'hold') { this.held[m.i] = !this.held[m.i]; return { note: '', events: [{ type: 'hold', i: m.i }] }; }
      if (m.kind === 'roll') {
        const thrown = [];
        // (A throw played from the server carries its faces, so every page lands where the server did.)
        for (let i = 0; i < 5; i++) if (!this.held[i]) { this.faces[i] = m.faces ? m.faces[i] : 1 + ((Math.random() * 6) | 0); thrown.push(i); }
        this.rolls++;
        let note = `${who} ${this.v(s, 'throw', 'throws')} ${this.diceText()}.`;
        const c = gnCounts(this.faces);
        if (this.rolls === 1 && Math.max(...c) === 5 && this.card[s].generala === null) {
          note = `${who} ${this.v(s, 'throw', 'throws')} five ${GN_FACE[this.faces[0]]}s at the first throw: Generala servida!`;
          this.over = { winner: this.people ? s : s === 0 ? 0 : 1, title: `${who} ${this.v(s, 'win', 'wins')}`, text: `${note} ${isYou(this, s) ? 'You win' : `${who} wins`} at once.`, seats: [s] };
        }
        return { note, events: [{ type: 'roll', dice: thrown }], moveFacts: { faces: this.faces.slice() } };
      }
      // A box is filled: the turn passes, and the dice are gathered up.
      const pts = this.fits(s, m.box) ? gnPoints(this.faces, m.box, this.rolls === 1) : 0;
      this.card[s][m.box] = pts;
      this.last = { seat: s, box: m.box, pts };
      const note = pts ? `${who} ${this.v(s, 'score', 'scores')} ${pts} in ${GN_NAME[m.box]}.` : `${who} ${this.v(s, 'cross', 'crosses')} out ${GN_NAME[m.box]}.`;
      this.held = [false, false, false, false, false]; this.rolls = 0;
      this.toMove = (s + 1) % this.n; if (this.toMove === 0) this.turnNo++;
      if (this.seatList().every(t => !this.open(t).length)) {
        const best = Math.max(...this.seatList().map(t => this.total(t))), top = this.seatList().filter(t => this.total(t) === best);
        const scores = this.seatList().map(t => `${this.who(t)} ${this.total(t)}`).join(', ');
        const title = top.length > 1 ? 'A tie' : `${this.who(top[0])} ${this.v(top[0], 'win', 'wins')}`;
        this.over = { winner: top.length > 1 ? -1 : this.people ? top[0] : top[0] === 0 ? 0 : 1, title, text: `Every box is filled. ${scores}.`, seats: top };
      }
      return { note, events: [{ type: 'score', seat: s, box: m.box }] };
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. Sharp and Fair work out exactly, over every way the dice can fall, which dice to keep and when
     * to stop: Sharp looks across both throws to come, Fair only at the next. Either fills the box that gains the
     * most over what the box is worth left open, so it crosses out Ones rather than waste a good Full. Gentle
     * keeps its commonest face and takes the most points it can see, with a slip now and then. */
    boxValue(s, d, servida) {
      let best = -1e9, box = null;
      const left = this.open(s).length;
      for (const b of this.open(s)) {
        const pts = this.fits(s, b) ? gnPoints(d, b, servida) : 0;
        // Near the end a box's worth matters less: there are fewer turns left to fill it well.
        const v = pts - GN_WORTH[b] * Math.min(1, left / 4);
        if (v > best) { best = v; box = b; }
      }
      return { v: best, box };
    },
    keepValue(s, d, rollsLeft, memo) {
      const key = d.slice().sort().join('') + rollsLeft;
      if (memo.has(key)) return memo.get(key);
      let best = this.boxValue(s, d, false).v;
      if (rollsLeft > 0) {
        const sorted = d.slice().sort();
        for (const keep of this.keeps(sorted)) {
          let e = 0;
          for (const o of GN_OUT[5 - keep.length]) e += o.p * this.keepValue(s, keep.concat(o.f), rollsLeft - 1, memo);
          if (e > best) best = e;
        }
      }
      memo.set(key, best);
      return best;
    },
    // The different handfuls that can be kept from sorted dice (as sorted faces), each once.
    keeps(sorted) {
      const seen = new Set(), out = [];
      for (let mask = 0; mask < 32; mask++) {
        const k = sorted.filter((f, i) => mask & (1 << i)), key = k.join('');
        if (k.length < 5 && !seen.has(key)) { seen.add(key); out.push(k); }
      }
      return out;
    },
    // The dice to keep (as faces) and whether to stop and score.
    plan(s) {
      const lvl = LEVEL.name, d = this.faces, left = 3 - this.rolls;
      if (lvl === 'gentle') {
        const c = gnCounts(d), f = c.indexOf(Math.max(...c)), stop = Math.max(...c) === 5 || gnStraight(d) || Math.random() < 0.15;
        return { stop, keep: d.filter(x => x === f) };
      }
      const memo = new Map(), depth = lvl === 'sharp' ? left : Math.min(1, left);
      let best = this.boxValue(s, d, this.rolls === 1).v, keep = null;
      for (const k of this.keeps(d.slice().sort())) {
        let e = 0;
        for (const o of GN_OUT[5 - k.length]) e += o.p * this.keepValue(s, k.concat(o.f), depth - 1, memo);
        if (e > best + 1e-9) { best = e; keep = k; }
      }
      return { stop: !keep, keep: keep || [] };
    },
    aiPlan() {
      const s = this.toMove, pl = this.people ? s : s === 0 ? 0 : 1;
      if (!this.rolls) return [{ pl, seat: s, kind: 'roll' }];
      const p = this.rolls < 3 ? this.plan(s) : { stop: true };
      if (p.stop) {
        let box;
        if (LEVEL.name === 'gentle') {
          const opts = this.open(s).map(b => ({ b, pts: this.fits(s, b) ? gnPoints(this.faces, b, this.rolls === 1) : 0 }));
          const top = Math.max(...opts.map(o => o.pts));
          box = Math.random() < 0.2 ? opts[(Math.random() * opts.length) | 0].b : (opts.find(o => o.pts === top && top > 0) || opts.reduce((a, o) => (GN_WORTH[o.b] < GN_WORTH[a.b] ? o : a))).b;
        } else box = this.boxValue(s, this.faces, this.rolls === 1).box;
        const pts = this.fits(s, box) ? gnPoints(this.faces, box, this.rolls === 1) : 0;
        return [{ pl, seat: s, kind: 'score', box, pts }];
      }
      // Hold exactly the dice to keep (the first of each face found), free the rest, and throw.
      const want = p.keep.slice(), wantHeld = this.faces.map(f => { const k = want.indexOf(f); if (k >= 0) { want.splice(k, 1); return true; } return false; });
      const out = [];
      for (let i = 0; i < 5; i++) if (wantHeld[i] !== this.held[i]) out.push({ pl, seat: s, kind: 'hold', i });
      out.push({ pl, seat: s, kind: 'roll' });
      return out;
    },
  };
