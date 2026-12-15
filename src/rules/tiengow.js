  /* ---------------------------------------------------------------------- Tien Gow
   * "Heaven and Nine", the trick-taking game of Chinese dominoes: 32 tiles, four players, eight tiles each. Seats
   * as at Ma Diao (0 you, South; 1 West; 2 North; 3 East), and play goes the same way, counter-clockwise: you,
   * East, North, West.
   *
   * Tiles are numbered 0-31. The civil suit, 22 tiles, eleven kinds of two each, highest first: tile i is kind
   * i >> 1. The military suit, ten single tiles, 22-31: the nines (3-6, 4-5), eights (2-6, 3-5), sevens (2-5,
   * 3-4), the six 2-4, the fives (1-4, 2-3) and the three 1-2. The six and the three together are the Supreme
   * pair. A play is one tile or a set of two, three or four that the rules allow (see tgCombo). */
  const TG_CIVIL = [[6, 6], [1, 1], [4, 4], [1, 3], [5, 5], [3, 3], [2, 2], [5, 6], [4, 6], [1, 6], [1, 5]];
  const TG_CNAME = ['Heaven', 'Earth', 'Man', 'Harmony', 'Plum Flower', 'Long Three', 'Bench', 'Tiger\'s Head', 'Red Head Ten', 'Long Leg Seven', 'Red Mallet Six'];
  const TG_MIL = [[3, 6], [4, 5], [2, 6], [3, 5], [2, 5], [3, 4], [2, 4], [1, 4], [2, 3], [1, 2]];
  const TG_MRANK = [0, 0, 1, 1, 2, 2, 3, 4, 4, 5]; // nine, nine, eight, eight, seven, seven, six, five, five, three
  const TG_MNUM = ['nine', 'eight', 'seven', 'six', 'five', 'three'];
  const TG_PIPS = Array.from({ length: 32 }, (_, t) => (t < 22 ? TG_CIVIL[t >> 1] : TG_MIL[t - 22]));
  const TG_SEAT = ['You', 'West', 'North', 'East'];
  // The four families that make the sets of three and four: a civil kind with the military number beside it.
  const TG_FAM = [{ kind: 0, m: 0, name: 'Heaven and Nine' }, { kind: 1, m: 1, name: 'Earth and Eight' }, { kind: 2, m: 2, name: 'Man and Seven' }, { kind: 3, m: 4, name: 'Harmony and Five' }];
  const tgCivil = t => t < 22, tgKind = t => t >> 1, tgM = t => TG_MRANK[t - 22];
  const tgPips = t => TG_PIPS[t].join('-');
  const tgName = t => (tgCivil(t) ? `${TG_CNAME[tgKind(t)]} (${tgPips(t)})` : `the ${tgPips(t)} ${TG_MNUM[tgM(t)]}`);
  const tgNext = s => (s + 3) % 4; // counter-clockwise, as at Ma Diao
  const tgShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* What a set of tiles is as a play, or null: { type, sub, rank, name }. Rank 0 is highest. A play beats another
   * only of the same type and sub with a better rank; the Supreme pair beats nothing but cannot be beaten. */
  function tgCombo(tiles) {
    const t = tiles.slice().sort((a, b) => a - b), n = t.length;
    const civ = t.filter(tgCivil), mil = t.filter(x => !tgCivil(x));
    if (n === 1) return civ.length ? { type: 1, sub: 'civil', rank: tgKind(t[0]), name: tgName(t[0]) } : { type: 1, sub: 'military', rank: tgM(t[0]), name: tgName(t[0]) };
    if (n === 2) {
      if (civ.length === 2 && tgKind(civ[0]) === tgKind(civ[1])) return { type: 2, sub: 'civil', rank: tgKind(civ[0]), name: `the pair of ${TG_CNAME[tgKind(civ[0])]}` };
      if (mil.length === 2 && t[0] === 28 && t[1] === 31) return { type: 2, sub: 'supreme', rank: -1, name: 'the Supreme pair' };
      if (mil.length === 2 && tgM(mil[0]) === tgM(mil[1]) && tgM(mil[0]) !== 3) { const r = [0, 1, 2, -1, 3][tgM(mil[0])]; return { type: 2, sub: 'military', rank: r, name: `the pair of ${TG_MNUM[tgM(mil[0])]}s` }; }
      if (civ.length === 1) { const f = TG_FAM.findIndex(F => F.kind === tgKind(civ[0]) && F.m === tgM(mil[0])); if (f >= 0) return { type: 2, sub: 'mixed', rank: f, name: `${TG_CNAME[TG_FAM[f].kind]} ${TG_MNUM[TG_FAM[f].m][0].toUpperCase() + TG_MNUM[TG_FAM[f].m].slice(1)}` }; }
      return null;
    }
    // Sets of three and four come only from a family: two of its civil tiles and one or two of its military
    // tiles, or one civil and both military. Each beats only a set made the same way.
    const f = TG_FAM.findIndex(F => civ.every(x => tgKind(x) === F.kind) && mil.every(x => tgM(x) === F.m));
    if (f < 0 || !civ.length || !mil.length || new Set(mil).size !== mil.length) return null;
    if (n === 3) return { type: 3, sub: `${civ.length}${mil.length}`, rank: f, name: `${TG_FAM[f].name}, three tiles` };
    if (n === 4 && civ.length === 2 && mil.length === 2) return { type: 4, sub: '22', rank: f, name: `${TG_FAM[f].name}, all four` };
    return null;
  }
  const tgBeats = (a, b) => a.type === b.type && a.sub === b.sub && a.sub !== 'supreme' && a.rank < b.rank;
  // Every play of k tiles to be made from a hand (each set once, though two identical civil tiles make the same).
  function tgSets(hand, k) {
    const out = [], seen = new Set(), h = hand.slice().sort((a, b) => a - b);
    const rec = (i, pick) => {
      if (pick.length === k) { const c = tgCombo(pick); if (c) { const key = pick.map(t => (tgCivil(t) ? 'c' + tgKind(t) : 'm' + t)).join(); if (!seen.has(key)) { seen.add(key); out.push({ tiles: pick.slice(), c }); } } return; }
      for (let j = i; j < h.length; j++) { pick.push(h[j]); rec(j + 1, pick); pick.pop(); }
    };
    rec(0, []);
    return out;
  }
  const TIENGOW = {
    id: 'tiengow', name: 'Tien Gow', dice: false, cardName: tgName, seats: 4, handWord: 'tiles',
    SEATS: TG_SEAT, PIPS: TG_PIPS, combo: tgCombo, isCivil: tgCivil,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    get followPrompt() { return this.prompt0(); },
    variants: [{ id: '4', label: 'Four hands' }, { id: '8', label: 'Eight hands' }], variant: '4', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '8' ? '8' : '4'; },
    rules: [
      'Four players, 32 Chinese dominoes, eight tiles each. There are two suits. Civil: eleven kinds, two of each, from the highest: Heaven 6-6, Earth 1-1, Man 4-4, Harmony 1-3, Plum Flower 5-5, Long Three 3-3, Bench 2-2, Tiger\'s Head 5-6, Red Head Ten 4-6, Long Leg Seven 1-6, Red Mallet Six 1-5. Military, by their total: nines 3-6 and 4-5, eights 2-6 and 3-5, sevens 2-5 and 3-4, the six 2-4, fives 1-4 and 2-3, the three 1-2.',
      'The banker leads first; play goes counter-clockwise: you, East, North, West. Lead one tile, or a set: a pair of the same civil kind; a military pair of the same number (two nines, eights, sevens or fives); a mixed pair of Heaven and a nine, Earth and an eight, Man and a seven, or Harmony and a five; the Supreme pair, 2-4 and 1-2; or three or four tiles of one of those four families (Heaven Heaven Nine, Heaven Nine Nine, Heaven Heaven Nine Nine, and so on).',
      'Everyone else plays as many tiles. To beat the play, play a higher one of the very same kind: a higher tile of the suit led, a higher pair of the same kind, a set of three made the same way (two civil and one military, or one and two). Otherwise play any tiles face down. You need not follow suit or try to win. The Supreme pair wins when it is led and beats nothing otherwise; the first of equal plays stands.',
      'The best play takes the trick, one trick for each tile in it, and leads next. If the last trick is a single tile, a player who has taken nothing before it cannot win it.',
      'Whoever takes the last trick wins the hand and becomes the next banker. Every other player settles with the winner: four tricks is even; fewer, they pay the winner the difference; more, the winner pays them. A player who took nothing pays 5. Every payment to or from the banker is doubled, and if the winner took all eight, every payment is doubled again. Winning a trick with the Supreme pair collects 2 from each other player, with a set of four, 4.',
      'After four hands (or eight, under Options) the highest total wins.'
    ],
    source: 'Tien Gow as pagat.com and Wikipedia give it, with the tile ranks, the sets, the rule for the last trick and the settlement against four tricks from pagat. Play goes counter-clockwise as in Chinese games generally; the mixed pairs are from Wikipedia. The doubling for the way the last trick is won, the banker\'s growing stakes for a run of wins and the exceptions for a banker\'s certain first lead are left out, and the game is four or eight hands (our choice).',
    init() { this.score = [0, 0, 0, 0]; this.handNo = 0; this.banker = (Math.random() * 4) | 0; this.over = null; this.decided = null; this.notes = []; this.deal(true); },
    hands4() { return this.variant === '8' ? 8 : 4; },
    deal(first) {
      if (!first) this.banker = this.lastTrick ? this.lastTrick.winner : this.banker;
      this.handNo++;
      const d = tgShuffle(Array.from({ length: 32 }, (_, i) => i));
      this.hands = [0, 1, 2, 3].map(s => d.slice(s * 8, s * 8 + 8));
      this.trick = []; this.k = 0; this.tricks = [0, 0, 0, 0]; this.faceUp = []; this.nTiles = 0; this.lastTrick = null; this.bonus = [0, 0, 0, 0];
      this.need = 'play'; this.toMove = this.banker; this.notes = [];
      this.sortAll();
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => a - b)); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : TG_SEAT[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    place(s) { return this.people ? COMPASS[s] : TG_SEAT[s]; },
    // The best play in the trick so far: the lead, or the latest play that beat it.
    best() { let b = null; for (const p of this.trick) if (p.up && p.tiles.length === this.k && (!b || tgBeats(p.c, b.c))) b = p; return b; },
    // The entry of the player now playing (a play face down is made tile by tile).
    mine(s) { return this.trick.find(p => p.seat === s); },
    // Whether this player may win the trick: not on a last single trick with nothing taken before it.
    canWin(s) { return !(this.k === 1 && this.nTiles === 28 && this.tricks[s] === 0); },
    prompt0(me = 0) {
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.');
      const role = this.banker === me ? 'You are the banker.' : `${this.place(this.banker)} is the banker.`;
      if (!this.trick.length) return `${role} Lead a tile (click it), or a set.`;
      const b = this.best(), p = this.mine(me);
      if (p && !p.up) return `Play ${this.k - p.tiles.length} more tile${this.k - p.tiles.length > 1 ? 's' : ''} face down.`;
      const n = this.k === 1 ? 'a tile' : `${this.k} tiles`;
      return `${role} ${b.c.name[0].toUpperCase() + b.c.name.slice(1)} holds the trick${b.seat !== me ? ` for ${this.place(b.seat)}` : ''}. Beat it with a higher play of the same kind, or play ${n} face down${this.k > 1 ? ', one at a time' : ''}.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      const h = this.hands[s], out = [];
      if (!this.trick.length) {
        for (const t of h) out.push({ pl, seat: s, kind: 'lead', tiles: [t] });
        for (const k of [2, 3, 4]) for (const x of tgSets(h, k)) out.push({ pl, seat: s, kind: 'lead', tiles: x.tiles, label: `Lead ${x.c.name}` });
        return out;
      }
      const p = this.mine(s), b = this.best();
      if (!p && this.canWin(s)) for (const x of tgSets(h, this.k)) if (tgBeats(x.c, b.c)) out.push({ pl, seat: s, kind: 'beat', tiles: x.tiles, label: this.k > 1 ? `Beat with ${x.c.name}` : undefined });
      const up = new Set(this.k === 1 ? out.map(m => m.tiles[0]) : []);
      for (const t of h) if (!up.has(t)) out.push({ pl, seat: s, kind: 'down', tile: t });
      return out;
    },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.deal();
        return { note: `Hand ${this.handNo} of ${this.hands4()}. ${isYou(this, this.banker) ? 'You are' : this.place(this.banker) + ' is'} the banker and ${this.v(this.banker, 'lead', 'leads')}.`, events: [{ type: 'deal' }] };
      }
      const s = m.seat, h = this.hands[s], events = [];
      const take = t => h.splice(h.indexOf(t), 1);
      if (m.kind === 'lead' || m.kind === 'beat') {
        m.tiles.forEach(take);
        const c = tgCombo(m.tiles);
        if (m.kind === 'lead') this.k = m.tiles.length;
        this.trick.push({ seat: s, tiles: m.tiles.slice(), up: true, c });
        this.faceUp.push(...m.tiles);
        events.push({ type: 'play', seat: s, tiles: m.tiles.slice(), up: true });
      } else {
        take(m.tile);
        let p = this.mine(s);
        if (!p) { p = { seat: s, tiles: [], up: false, c: null }; this.trick.push(p); }
        p.tiles.push(m.tile);
        events.push({ type: 'play', seat: s, tiles: [m.tile], up: false });
        if (p.tiles.length < this.k) return { note: '', events }; // the same player goes on discarding
      }
      if (this.trick.length < 4) { this.toMove = tgNext(s); return { note: '', events }; }
      // The trick is complete.
      const b = this.best(), w = b.seat, tiles = this.trick.flatMap(p => p.tiles);
      this.tricks[w] += this.k; this.nTiles += this.k * 4;
      this.lastTrick = { winner: w, k: this.k, plays: this.trick.map(p => ({ seat: p.seat, tiles: p.tiles.slice(), up: p.up })), name: b.c.name };
      if (b.c.sub === 'supreme') this.bonus[w] += 2;
      if (b.c.type === 4) this.bonus[w] += 4;
      this.trick = []; this.toMove = w;
      events.push({ type: 'trick', winner: w, tiles });
      let note = `${this.who(w)} ${this.v(w, 'take', 'takes')} ${this.k === 1 ? 'the trick' : `${this.k} tricks`} with ${b.c.name}.`;
      if (this.nTiles === 32) note += ' ' + this.endHand(w);
      return { note, events };
    },
    // The hand's settlement: every other player against the winner of the last trick, by tricks against four.
    payments(W) {
      const pay = [0, 0, 0, 0], B = this.banker, all = this.tricks[W] === 8;
      const flow = (from, to, n) => { const x = n * (from === B || to === B ? 2 : 1) * (all ? 2 : 1); pay[from] -= x; pay[to] += x; };
      for (let s = 0; s < 4; s++) {
        if (s === W) continue;
        const t = this.tricks[s];
        if (!t) flow(s, W, 5); else if (t < 4) flow(s, W, 4 - t); else if (t > 4) flow(W, s, t - 4);
      }
      // The bonuses for a trick won with the Supreme pair or a set of four: from each other player.
      for (let s = 0; s < 4; s++) if (this.bonus[s]) for (let o = 0; o < 4; o++) if (o !== s) { const x = this.bonus[s] * (o === B || s === B ? 2 : 1); pay[o] -= x; pay[s] += x; }
      return pay;
    },
    endHand(W) {
      const pay = this.payments(W);
      pay.forEach((p, s) => { this.score[s] += p; });
      const fmt = n => (n > 0 ? '+' + n : String(n));
      const each = list => [0, 3, 2, 1].map(s => `${isYou(this, s) ? 'you' : this.place(s)} ${list[s]}`).join(', ');
      const lines = [`${this.who(W)} ${this.v(W, 'win', 'wins')} the hand${this.tricks[W] === 8 ? ', taking all eight' : ''}.`, `Tricks: ${each(this.tricks)}.`, `This hand: ${each(pay.map(fmt))}.`, `Totals: ${each(this.score)}.`];
      if (this.handNo >= this.hands4()) {
        const hi = Math.max(...this.score), top = [0, 1, 2, 3].filter(s => this.score[s] === hi);
        const text = `Final totals: ${each(this.score)}.`;
        this.decided = (this.people ? top.length > 1 ? { title: `${top.map(s => this.place(s)).join(' and ')} share the win` } : { title: `${this.place(top[0])} wins` }
          : top.length > 1 ? (top.includes(0) ? { winner: 2, title: 'A shared win' } : { winner: 1, title: `${top.map(s => TG_SEAT[s]).join(' and ')} share the win` })
          : { winner: top[0] === 0 ? 0 : 1, title: top[0] === 0 ? 'You win' : `${TG_SEAT[top[0]]} wins` });
        Object.assign(this.decided, { text, seats: top }, this.people ? { winner: top.length > 1 ? 2 : top[0] === 0 ? 0 : 1 } : {});
      }
      this.notes = lines; this.need = 'next'; this.toMove = 0;
      return lines.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return TG_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. It reckons which tiles it has not seen (in the other hands, or played face down) and calls a
     * play sure when nothing made from those could beat it. It leads its biggest sure play, and otherwise leads
     * its weakest tile, keeping its best single for the last trick; it beats a play cheaply when it has fewer
     * than four tricks or the trick is the last, and throws its weakest tiles face down. Sharp deals the unseen
     * tiles to the others many times and plays each hand out, to choose the play that pays it most. */
    unseen(s) { const known = new Set(this.hands[s].concat(this.faceUp)); return Array.from({ length: 32 }, (_, i) => i).filter(t => !known.has(t)); },
    sure(s, c, k, pool) {
      if (c.sub === 'supreme') return true;
      return !tgSets(pool, k).some(x => tgBeats(x.c, c));
    },
    // How much a tile is worth keeping: the lower the better rank, the more (civil kinds and military numbers on one scale).
    worth(t) { return tgCivil(t) ? 11 - tgKind(t) : 6 - tgM(t) + (t === 28 || t === 31 ? 3 : 0); },
    choose(s, ms) {
      const pool = this.unseen(s), last = this.hands[s].length === 1;
      if (!this.trick.length) {
        const leads = ms.filter(m => m.kind === 'lead').map(m => ({ m, c: tgCombo(m.tiles) }));
        const sure = leads.filter(x => this.sure(s, x.c, x.m.tiles.length, pool)).sort((a, b) => b.m.tiles.length - a.m.tiles.length || a.c.rank - b.c.rank);
        // A sure single is kept for the last trick when it is the only one.
        const keepLast = sure.filter(x => x.m.tiles.length === 1).length === 1 && this.hands[s].length > 2;
        const pickSure = sure.find(x => !(keepLast && x.m.tiles.length === 1));
        if (pickSure) return pickSure.m;
        const singles = leads.filter(x => x.m.tiles.length === 1).sort((a, b) => this.worth(a.m.tiles[0]) - this.worth(b.m.tiles[0]));
        return (singles[0] || leads[0]).m;
      }
      const beats = ms.filter(m => m.kind === 'beat'), downs = ms.filter(m => m.kind === 'down');
      const lastTrick = this.nTiles + this.k * 4 === 32;
      const cheap = () => beats.reduce((a, b) => (tgCombo(b.tiles).rank > tgCombo(a.tiles).rank ? b : a));
      if (beats.length && (lastTrick || this.tricks[s] + this.k <= 5 || LEVEL.name === 'gentle' || !downs.length)) return cheap();
      return downs.reduce((a, b) => (this.worth(b.tile) < this.worth(a.tile) ? b : a));
    },
    aiPlan() {
      if (this.need === 'next') return [{ pl: 0, kind: 'next' }];
      const s = this.toMove, pl = this.people ? s : s === 0 ? 0 : 1, ms = this.legal(pl);
      if (ms.length === 1) return [ms[0]];
      if (LEVEL.name === 'gentle' && !this.rollout && Math.random() < 0.4) return [ms[(Math.random() * ms.length) | 0]];
      if (LEVEL.name === 'sharp' && !this.rollout && ms.length > 1) return [this.sample(s, ms)];
      return [this.choose(s, ms)];
    },
    sample(s, ms) {
      const pool = this.unseen(s), N = 40, tally = ms.map(() => 0);
      for (let k = 0; k < N; k++) {
        const d = tgShuffle(pool.slice()), hands = this.hands.map((h, o) => (o === s ? h.slice() : []));
        // Tiles already played face down are out of the hands; each other hand gets as many as it holds.
        for (let o = 0; o < 4; o++) if (o !== s) hands[o] = d.splice(0, this.hands[o].length);
        ms.forEach((m, i) => {
          const w = Object.create(TIENGOW);
          Object.assign(w, { rollout: true, people: [true, true, true, true], hands: hands.map(h => h.slice()), trick: this.trick.map(p => ({ ...p, tiles: p.tiles.slice() })), k: this.k, tricks: this.tricks.slice(), faceUp: this.faceUp.slice(), nTiles: this.nTiles, toMove: s, need: 'play', banker: this.banker, score: [0, 0, 0, 0], handNo: 1, variant: '8', bonus: this.bonus.slice(), notes: [], lastTrick: null });
          w.apply(Object.assign({}, m, { pl: s }));
          let guard = 0;
          while (w.need === 'play' && guard++ < 80) { const t = w.toMove; w.apply(w.choose(t, w.legal(t))); }
          tally[i] += w.score[s];
        });
      }
      let bi = 0; tally.forEach((v, i) => { if (v > tally[bi]) bi = i; });
      return ms[bi];
    },
  };
