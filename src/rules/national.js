  /* ------------------------------------------------------------ Belote
   * Four seats as at Whist, 0 and 2 against 1 and 3, but the play goes to the right, as in France: 0, 3, 2, 1. The
   * pack is the thirty-two from the seven up, in the usual numbering (suit * 13 + rank, rank 0 the ace). In trumps
   * the jack and the nine go to the top. Runs and fours are called for each player as they play to the first trick;
   * online a page cannot see another hand, so the move brings what was called (say). */
  const BLT_PACK = [0, 1, 2, 3].flatMap(k => [0, 6, 7, 8, 9, 10, 11, 12].map(r => k * 13 + r));
  const bltSuit = c => (c / 13) | 0, bltRank = c => c % 13;
  const BLT_T = { 10: 20, 8: 14, 0: 11, 9: 10, 12: 4, 11: 3, 7: 0, 6: 0 }, BLT_P = { 0: 11, 9: 10, 12: 4, 11: 3, 10: 2, 8: 0, 7: 0, 6: 0 };
  const BLT_TO = [6, 7, 11, 12, 9, 0, 8, 10], BLT_PO = [6, 7, 8, 10, 11, 12, 9, 0], BLT_RUN = [6, 7, 8, 9, 10, 11, 12, 0]; // lowest first: trumps, other suits, and for a run
  const BLT_NAME = { 0: 'ace', 6: 'seven', 7: 'eight', 8: 'nine', 9: 'ten', 10: 'jack', 11: 'queen', 12: 'king' }, BLT_FOUR = [[10, 200, 'jacks'], [8, 150, 'nines'], [0, 100, 'aces'], [9, 100, 'tens'], [12, 100, 'kings'], [11, 100, 'queens']];
  const bltSeq = (h, T) => { const out = []; for (let k = 0; k < 4; k++) { let run = 0; for (let i = 0; i <= 8; i++) { if (i < 8 && h.includes(k * 13 + BLT_RUN[i])) run++; else { if (run > 2) out.push({ v: run * 1000 + i * 10 + (k === T ? 5 : 0), pts: run > 4 ? 100 : run > 3 ? 50 : 20, text: `a run of ${['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight'][run]} to the ${BLT_NAME[BLT_RUN[i - 1]]}`, cards: Array.from({ length: run }, (_, j) => k * 13 + BLT_RUN[i - 1 - j]) }); run = 0; } } } return out; };
  const bltFours = h => BLT_FOUR.filter(([r]) => [0, 1, 2, 3].every(k => h.includes(k * 13 + r))).map(([r, pts, n], i) => ({ v: 100000 - i, pts, text: `four ${n}`, cards: [0, 1, 2, 3].map(k => k * 13 + r) }));
  // What a hand has to call, or null: its best run or four, and the points of all it holds. No card counts twice.
  function bltCall(h, T) {
    const tries = [true, false].map(foursFirst => { const a = foursFirst ? bltFours(h) : bltSeq(h, T), used = new Set(a.flatMap(x => x.cards)), rest = h.filter(c => !used.has(c)); return a.concat(foursFirst ? bltSeq(rest, T) : bltFours(rest)); });
    const all = tries.sort((a, b) => b.reduce((t, x) => t + x.pts, 0) - a.reduce((t, x) => t + x.pts, 0))[0]; if (!all.length) return null;
    const best = all.slice().sort((a, b) => b.v - a.v)[0]; return { v: best.v, text: best.text, pts: all.reduce((t, x) => t + x.pts, 0) };
  }
  const BELOTE = {
    id: 'belote', name: 'Belote', dice: false, cardName: c => `${BLT_NAME[bltRank(c)]} of ${VT_SUIT[bltSuit(c)]}`, seats: 4, partnership: true,
    SEATS: EU_SEAT, SIDES: EU_SIDE, SUITS: EU_SUIT,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: '500', label: 'To 500' }, { id: '1000', label: 'To 1,000' }], variant: '500', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '1000' ? '1000' : '500'; }, get target() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'You sit South and North is your partner; West and East play against you. The pack is thirty-two cards, sevens to aces, and the play goes round to the right, as in France. Each player has five cards, and one is turned up.',
      'Making trumps: in turn, each player may take the turned card, making its suit trumps, or pass. If all four pass, each in turn may name another suit. If all pass again, the next player deals. When someone has taken, the deal is finished: eight cards each.',
      'In trumps the jack is highest (20 points), then the nine (14), ace 11, ten 10, king 4, queen 3, eight and seven. In other suits: ace 11, ten 10, king 4, queen 3, jack 2, then nine, eight and seven.',
      'Follow suit. When trumps are led, play a higher one if you can. If you cannot follow, you must trump, and higher than any trump already there if you can, unless your partner is winning the trick: then play what you like. The last trick is worth 10 more, which makes 162; all eight tricks make 252.',
      'Runs and fours are called at the first trick. A run of three in a suit is worth 20, four 50, five or more 100; four jacks 200, four nines 150, four aces, tens, kings or queens 100. Only the side with the best of them scores, and it scores all it has. The king and queen of trumps in one hand are the belote: always 20.',
      'The side that took must make at least as many points as the other. If it does, both sides score. If not, it is dedans: the other side scores 162 and everything called. The first side to 500 (or 1,000) wins.'
    ],
    source: 'French belote as pagat.com gives it. The cards are shuffled for each deal, where French players only cut them. Runs and fours are called for you. If both sides reach the target on the same deal, the higher score wins; pagat calls that a draw. The game to 500 is the hall\'s shorter one.',
    init() { this.score = [0, 0]; this.over = null; this.decided = null; this.dealer = 1; this.hand = 0; this.notes = []; this.deal(); },
    after: s => (s + 3) % 4,
    who(s) { return isYou(this, s) ? 'You' : this.people ? COMPASS[s] : EU_SEAT[s]; }, v(s, a, b) { return isYou(this, s) ? a : b; },
    sideName(t) { return this.people ? ['North and South', 'East and West'][t] : EU_SIDE[t]; },
    deal() {
      const d = ltoShuffle(BLT_PACK.slice()); this.hands = [0, 1, 2, 3].map(() => d.splice(0, 5)); this.up = d.pop(); this.stock = d;
      this.trump = -1; this.maker = -1; this.trick = []; this.played = []; this.lastTrick = null; this.tricks = [0, 0]; this.pts = [0, 0]; this.said = [null, null, null, null]; this.called = [0, 0]; this.bel = [0, 0]; this.kq = -1;
      this.void = [0, 1, 2, 3].map(() => [false, false, false, false]); this.hand++; this.notes = []; this.need = 'take1'; this.toMove = this.after(this.dealer); this.sortAll();
    },
    get upSuit() { return bltSuit(this.up); },
    power(c, T = this.trump) { return bltSuit(c) === T ? 20 + BLT_TO.indexOf(bltRank(c)) : BLT_PO.indexOf(bltRank(c)); },
    worth(c, T = this.trump) { return (bltSuit(c) === T ? BLT_T : BLT_P)[bltRank(c)]; },
    sortAll() { const T = this.trump; this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : (bltSuit(a) === T) - (bltSuit(b) === T) || bltSuit(a) - bltSuit(b) || this.power(a) - this.power(b)))); },
    beats(a, b) { const T = this.trump; return bltSuit(a) === bltSuit(b) ? this.power(a) > this.power(b) : bltSuit(a) === T; },
    best() { let b = this.trick[0]; for (const t of this.trick) if (this.beats(t.card, b.card)) b = t; return b; },
    legalCards(s) {
      const h = this.hands[s]; if (!this.trick.length) return h.slice();
      const T = this.trump, led = bltSuit(this.trick[0].card), b = this.best(), f = h.filter(c => bltSuit(c) === led), over = a => { const o = a.filter(c => this.beats(c, b.card)); return o.length ? o : a; };
      if (f.length) return led === T ? over(f) : f;
      if (((b.seat ^ s) & 1) === 0) return h.slice();
      const t = h.filter(c => bltSuit(c) === T); if (!t.length) return h.slice(); return bltSuit(b.card) === T ? over(t) : t;
    },
    prompt0(me = 0) {
      const up = this.cardName(this.up), S = this.trump >= 0 ? EU_SUIT[this.trump] : '', mine = this.toMove === me;
      if (this.need === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.need === 'take1') return `The ${up} is turned up. ${mine ? `Take it, making ${EU_SUIT[this.upSuit]} trumps, or pass.` : `${this.who(this.toMove)} to speak.`}`;
      if (this.need === 'take2') return `Everyone passed on ${EU_SUIT[this.upSuit]}. ${mine ? `Name another suit as trumps, or pass. (You would still get the ${up}.)` : `${this.who(this.toMove)} to speak.`}`;
      const T = `${S[0].toUpperCase() + S.slice(1)} are trumps.`; if (!mine) return T; if (!this.trick.length) return `${T} Lead any card.`;
      const can = this.legalCards(me), led = bltSuit(this.trick[0].card);
      return `${T} ${can.every(c => bltSuit(c) === led) ? (led === this.trump && can.some(c => this.beats(c, this.best().card)) ? 'Play a higher trump.' : `Follow with a ${EU_SUIT[led].slice(0, -1)}.`) : can.length < this.hands[me].length ? 'You cannot follow, and your partner is not winning: you must trump.' : 'You cannot follow: play any card.'}`;
    },
    legal(pl) {
      if (this.over) return []; if (this.need === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return []; const pass = { pl, seat: s, kind: 'pass', label: 'Pass' };
      if (this.need === 'take1') return [{ pl, seat: s, kind: 'take', suit: this.upSuit, label: `Take: ${EU_SUIT[this.upSuit]} trumps` }, pass];
      if (this.need === 'take2') return EU_SUIT.map((n, k) => ({ pl, seat: s, kind: 'take', suit: k, label: n[0].toUpperCase() + n.slice(1) })).filter(m => m.suit !== this.upSuit).concat([pass]);
      return this.legalCards(s).map(card => ({ pl, seat: s, kind: 'play', card }));
    },
    apply(m) {
      const s = m.seat, events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.dealer = this.after(this.dealer); this.deal(); return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}, and the ${this.cardName(this.up)} is turned up.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'pass') {
        const note = `${this.who(s)} ${this.v(s, 'pass', 'passes')}.`; events.push({ type: 'pass', seat: s });
        if (s !== this.dealer) { this.toMove = this.after(s); return { note, events }; }
        if (this.need === 'take1') { this.need = 'take2'; this.toMove = this.after(s); return { note, events }; }
        this.notes = ['Everyone passed twice, so the next player deals.']; this.need = 'next'; this.toMove = 0; return { note: this.notes[0], events };
      }
      if (m.kind === 'take') {
        const named = this.need === 'take2'; this.trump = m.suit; this.maker = s; this.hands[s].push(this.up);
        for (let k = 0, t = this.after(this.dealer); k < 4; k++, t = this.after(t)) this.hands[t].push(...this.stock.splice(0, t === s ? 2 : 3));
        this.sortAll(); this.need = 'play'; this.toMove = this.after(this.dealer); events.push({ type: 'took', seat: s });
        return { note: `${this.who(s)} ${this.v(s, 'take', 'takes')} the ${this.cardName(this.up)}${named ? ' and' : ':'} ${named ? this.v(s, 'name', 'names') + ' ' : ''}${EU_SUIT[m.suit]}${named ? ' as trumps' : ' are trumps'}.`, events };
      }
      const h = this.hands[s], T = this.trump, c = m.card, led = this.trick.length ? bltSuit(this.trick[0].card) : -1, first = this.tricks[0] + this.tricks[1] === 0, words = [], res = { events };
      if (first && !this.fast) { const say = m.say !== undefined ? m.say : bltCall(h, T); this.said[s] = say; res.moveFacts = { say }; if (say) words.push(`${this.who(s)} ${this.v(s, 'call', 'calls')} ${say.text}.`); }
      h.splice(h.indexOf(c), 1); if (led >= 0 && bltSuit(c) !== led) this.void[s][led] = true;
      if (bltSuit(c) === T && (bltRank(c) === 11 || bltRank(c) === 12)) { if (this.kq === s) { this.bel[s & 1] = 20; words.push(`Belote and rebelote for ${this.who(s) === 'You' ? 'you' : this.who(s)}: 20.`); } else if (this.kq < 0) this.kq = s; }
      this.trick.push({ seat: s, card: c }); this.played.push(c); events.push({ type: 'lay', seat: s, card: c });
      if (this.trick.length < 4) { this.toMove = this.after(s); res.note = words.join(' '); return res; }
      const w = this.best().seat; this.tricks[w & 1]++; this.pts[w & 1] += this.trick.reduce((a, t) => a + this.worth(t.card), 0);
      this.lastTrick = { cards: this.trick.map(t => t.card), winner: w };
      if (first && this.said.some(Boolean)) { // the best call is judged: at a tie, whoever played first
        let b = null; for (const t of this.trick) if (this.said[t.seat] && (!b || this.said[t.seat].v > this.said[b.seat].v)) b = t;
        const side = b.seat & 1; this.called[side] = this.said.reduce((a, x, t) => a + (x && (t & 1) === side ? x.pts : 0), 0); this.called[1 - side] = 0;
        words.push(`${this.who(b.seat)} ${this.v(b.seat, 'have', 'has')} the best call: ${this.called[side]} for ${this.sideName(side).replace('You', 'you')}.`);
      }
      this.trick = []; this.toMove = w; events.push({ type: 'take', winner: w }); words.push(`${this.who(w)} ${this.v(w, 'take', 'takes')} the trick.`);
      if (this.tricks[0] + this.tricks[1] === 8) { this.pts[w & 1] += 10; words.push(this.count()); events.push({ type: 'scored' }); }
      res.note = words.join(' '); return res;
    },
    count() {
      const a = this.maker & 1, b = 1 - a, P = this.pts, call = this.called, N = t => this.sideName(t), add = [0, 0]; let line;
      const cap = this.tricks[0] === 8 ? 0 : this.tricks[1] === 8 ? 1 : -1; if (cap >= 0) { P[cap] = 252; call[1 - cap] = 0; }
      const tot = t => P[t] + call[t] + this.bel[t]; this.made = tot(a) >= tot(b);
      if (this.made) { add[0] = tot(0); add[1] = tot(1); line = `${N(a)} took, and made it: ${tot(a)} to ${tot(b)}.`; }
      else { add[b] = (cap === b ? 252 : 162) + call[0] + call[1] + this.bel[b]; add[a] = this.bel[a]; line = `${N(a)} took and are dedans, ${tot(a)} to ${tot(b)}: ${N(b)} score ${add[b]}.`; }
      if (cap >= 0) line = `Capot: every trick to ${N(cap)}. ${line}`; this.add = add;
      this.score = this.score.map((x, t) => x + add[t]); this.notes = [line, `The score is ${this.score[0]}–${this.score[1]}.`]; this.need = 'next'; this.toMove = 0;
      const [x, y] = this.score; if (Math.max(x, y) >= this.target && x !== y) { const w = x > y ? 0 : 1; this.decided = { winner: w, line: `${N(w)} win, ${Math.max(x, y)} to ${Math.min(x, y)}.` }; }
      return this.notes.join(' ');
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.toMove : this.toMove === 0 ? 0 : 1; },
    get scribeName() { return EU_SEAT[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; }, final() { return this.over; }, result() { return this.over || null; },
    // ------ the Scribe
    copy(hands, o) { const G = Object.create(this); return Object.assign(G, { hands: hands.map(h => h.slice()), stock: this.stock.slice(), trick: this.trick.slice(), played: this.played.slice(), tricks: this.tricks.slice(), pts: this.pts.slice(), said: this.said.slice(), called: this.called.slice(), bel: this.bel.slice(), void: this.void.map(v => v.slice()), score: [0, 0], fast: true, decided: null, notes: [] }, o); },
    // The cards seat s has not seen, dealt out at random to fit what the play has shown.
    guess(s, sizes) {
      const seen = new Set([...this.hands[s], ...this.played]); const left = BLT_PACK.filter(c => !seen.has(c)), known = this.need === 'play' && this.maker !== s && left.includes(this.up) ? this.up : -1;
      for (let k = 0; k < 30; k++) {
        const d = ltoShuffle(left.filter(c => c !== known)), out = [0, 1, 2, 3].map(t => (t === s ? this.hands[s].slice() : t === this.maker && known >= 0 ? [known] : [])); let ok = true;
        const order = [0, 1, 2, 3].filter(t => t !== s).sort((a, b) => this.void[b].filter(Boolean).length - this.void[a].filter(Boolean).length);
        for (const t of order) for (let i = 0; i < d.length && out[t].length < sizes[t];) { if (!this.void[t][bltSuit(d[i])] || k > 24) out[t].push(d.splice(i, 1)[0]); else i++; }
        for (const t of order) if (out[t].length < sizes[t]) ok = false; if (ok) return { hands: out, rest: d };
      }
      return null;
    },
    strength(s, T) { const h = this.hands[s].concat([this.up]); let v = 0; for (const c of h) { const r = bltRank(c); if (bltSuit(c) === T) v += { 10: 5, 8: 3.4, 0: 2.2, 9: 1.8 }[r] || 1.3; else if (r === 0) v += 1.6; else if (r === 9 && h.includes(c - 9)) v += 0.9; } if (h.includes(T * 13 + 11) && h.includes(T * 13 + 12)) v += 0.8; return v; },
    card0(s, lvl) { // one card by plain sense
      const ms = this.legalCards(s), T = this.trump, W = c => this.worth(c), low = a => a.slice().sort((x, y) => W(x) - W(y) || this.power(x) - this.power(y))[0], high = a => a.slice().sort((x, y) => W(y) - W(x) || this.power(y) - this.power(x))[0];
      if (ms.length === 1) return ms[0]; if (lvl === 'gentle' && Math.random() < 0.45) return ms[(Math.random() * ms.length) | 0];
      const gone = new Set([...this.played, ...this.hands[s]]), master = c => BLT_PACK.every(x => bltSuit(x) !== bltSuit(c) || gone.has(x) || this.power(x) < this.power(c)), trumpsOut = BLT_PACK.some(x => bltSuit(x) === T && !gone.has(x));
      if (!this.trick.length) {
        const tr = ms.filter(c => bltSuit(c) === T), pl = ms.filter(c => bltSuit(c) !== T);
        if (((this.maker ^ s) & 1) === 0 && trumpsOut) { const t = tr.filter(master); if (t.length) return high(t); if (tr.length > 3) return low(tr); }
        const m = pl.filter(master); if (m.length) return high(m); return pl.length ? low(pl) : low(tr);
      }
      const b = this.best(), last = this.trick.length === 3, mate = ((b.seat ^ s) & 1) === 0, win = ms.filter(c => this.beats(c, b.card));
      if (mate && (last || (master(b.card) && (bltSuit(b.card) === T || !trumpsOut)))) { const g = ms.filter(c => bltSuit(c) !== T && !(master(c) && W(c) > 10 && bltSuit(c) !== bltSuit(this.trick[0].card))); return g.length ? high(g) : low(ms); }
      if (win.length && !mate) { if (last) { const p = win.filter(c => bltSuit(c) !== T); return p.length ? high(p) : low(win); } const m = win.filter(master); if (m.length) return low(m); const t = win.filter(c => bltSuit(c) === T); if (t.length) return low(t); }
      return low(ms);
    },
    aiPlan() {
      const lvl = LEVEL.name, s = this.toMove, pl = this.people ? s : s === 0 ? 0 : 1, ms = this.legal(this.need === 'next' ? 0 : pl); if (ms.length < 2) return ms;
      const side = s & 1, diff = G => G.add[side] - G.add[1 - side], sizes = this.hands.map(h => h.length);
      if (this.need !== 'play') {
        const pass = ms[ms.length - 1], takes = ms.slice(0, -1).map(m => ({ m, v: this.strength(s, m.suit) })).sort((a, b) => b.v - a.v), top = takes[0];
        if (lvl === 'gentle') return [top.v + (Math.random() - 0.5) * 6 > 8 ? top.m : pass];
        if (lvl === 'fair' || top.v < 5) return [top.v > 8 ? top.m : pass];
        let sum = 0, n = 0; for (let k = 0; k < 60; k++) { const g = this.guess(s, [5, 5, 5, 5]); if (!g) continue; const G = this.copy(g.hands, { stock: g.rest.filter(c => c !== this.up).slice(0, 11) }); G.apply(top.m); G.fast = true; while (G.need === 'play') G.apply({ kind: 'play', seat: G.toMove, card: G.card0(G.toMove, 'fair') }); sum += diff(G); n++; }
        return [sum / Math.max(1, n) > 8 ? top.m : pass];
      }
      const plain = this.card0(s, lvl); if (lvl !== 'sharp') return [ms.find(m => m.card === plain)];
      const val = ms.map(() => 0); let n = 0;
      for (let k = 0; k < 60; k++) { const g = this.guess(s, sizes); if (!g) continue; n++; ms.forEach((m, i) => { const G = this.copy(g.hands); G.apply({ kind: 'play', seat: s, card: m.card }); while (G.need === 'play') G.apply({ kind: 'play', seat: G.toMove, card: G.card0(G.toMove, 'fair') }); val[i] += diff(G); }); }
      return n ? [ms[val.indexOf(Math.max(...val))]] : [ms.find(m => m.card === plain)];
    },
  };

  /* ------------------------------------------------------------ Dou Dizhu
   * Three seats, the play to the right: 0, 2, 1. Fifty-four cards: the French pack, 52 the black joker and 53 the
   * red. Only ranks matter, 0 the three up to 11 the ace, 12 the two, 13 and 14 the jokers. One player, the
   * landlord, plays alone against the other two. */
  const DDZ_WORD = ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace', 'two', 'black joker', 'red joker'], DDZ_MANY = ['threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'jacks', 'queens', 'kings', 'aces', 'twos'];
  const ddzRank = c => (c > 51 ? c - 39 : c % 13 === 0 ? 11 : c % 13 === 1 ? 12 : (c % 13) - 2), ddzCount = cs => { const n = Array(15).fill(0); cs.forEach(c => { n[ddzRank(c)]++; }); return n; };
  const DDZ_NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  // What a set of cards is: its kind t, how many cards n, and the rank r it is compared by; or null.
  function ddzKind(cs) {
    const n = cs.length, k = ddzCount(cs), rs = k.map((x, r) => [x, r]).filter(x => x[0]), max = Math.max(...k), of = c => rs.filter(x => x[0] === c).map(x => x[1]), chain = a => a.every((r, i) => r < 12 && (!i || r === a[i - 1] + 1));
    if (!n) return null; if (n === 2 && k[13] && k[14]) return { t: 'rocket', n, r: 14 }; if (n === 4 && max === 4) return { t: 'bomb', n, r: of(4)[0] };
    if (rs.length === 1) return n < 4 ? { t: ['', 'single', 'pair', 'trip'][n], n, r: rs[0][1] } : null;
    if (max === 1) return n > 4 && chain(of(1)) ? { t: 'run', n, r: of(1)[n - 1] } : null;
    if (max === 2) return n > 5 && rs.every(x => x[0] === 2) && chain(of(2)) ? { t: 'pairs', n, r: of(2)[rs.length - 1] } : null;
    const both = k[13] && k[14];
    for (const per of [3, 4, 5]) { // one triplet or several in a row, bare, with a card each, or with a pair each
      if (n % per) continue; const m = n / per;
      for (let top = 11 + (m === 1 ? 1 : 0); top - m + 1 >= 0; top--) {
        let ok = true; for (let i = 0; i < m; i++) if (k[top - i] !== 3) ok = false; if (!ok) continue;
        const rest = rs.filter(x => x[1] > top || x[1] <= top - m);
        if (per === 3 ? !rest.length : per === 4 ? !both : rest.length === m && rest.every(x => x[0] === 2)) return { t: (m === 1 ? 'trip' : 'plane') + ['', '1', '2'][per - 3], n, r: top };
      }
    }
    if (max === 4 && of(4).length === 1 && !both && rs.length === 3) { if (n === 6) return { t: 'quad1', n, r: of(4)[0] }; if (n === 8 && of(2).length === 2) return { t: 'quad2', n, r: of(4)[0] }; }
    return null;
  }
  const ddzBeats = (a, b) => (!b ? true : b.t === 'rocket' ? false : a.t === 'rocket' ? true : a.t === 'bomb' ? b.t !== 'bomb' || a.r > b.r : a.t === b.t && a.n === b.n && a.r > b.r);
  function ddzSay(cs) {
    const k = ddzKind(cs), w = r => DDZ_WORD[r], from = m => k.r - m + 1; if (!k) return '';
    const m = { run: k.n, pairs: k.n / 2, plane: k.n / 3, plane1: k.n / 4, plane2: k.n / 5 }[k.t];
    return { single: () => `the ${w(k.r)}`.replace(/^the (?!black|red)/, k.r === 5 || k.r === 11 ? 'an ' : 'a '), pair: () => `a pair of ${DDZ_MANY[k.r]}`, trip: () => `three ${DDZ_MANY[k.r]}`, trip1: () => `three ${DDZ_MANY[k.r]} and a card`, trip2: () => `three ${DDZ_MANY[k.r]} and a pair`, run: () => `a run, ${w(from(m))} to ${w(k.r)}`, pairs: () => `${DDZ_NUM[m]} pairs in a row, ${w(from(m))} to ${w(k.r)}`,
      plane: () => `${DDZ_NUM[m]} triplets in a row, ${w(from(m))} to ${w(k.r)}`, plane1: () => `${DDZ_NUM[m]} triplets in a row, ${w(from(m))} to ${w(k.r)}, with a card each`, plane2: () => `${DDZ_NUM[m]} triplets in a row, ${w(from(m))} to ${w(k.r)}, with a pair each`, quad1: () => `four ${DDZ_MANY[k.r]} and two cards`, quad2: () => `four ${DDZ_MANY[k.r]} and two pairs`, bomb: () => `a bomb, four ${DDZ_MANY[k.r]}`, rocket: () => 'the rocket, both jokers' }[k.t]();
  }
  // How many plays a hand needs to go out, if nobody stood in its way: the fewer the better.
  const ddzMemo = new Map();
  function ddzTurns(k) {
    const key = k.join(''), hit = ddzMemo.get(key); if (hit !== undefined) return hit;
    let q = 0, t = 0, p = 0, s = 0; for (let r = 0; r < 13; r++) { if (k[r] === 4) q++; else if (k[r] === 3) t++; else if (k[r] === 2) p++; else if (k[r] === 1) s++; } const j = k[13] + k[14]; if (j === 2) q++; else s += j;
    let best = q + t + Math.max(0, s + p - t);
    for (const [w, least] of [[1, 5], [2, 3], [3, 2]]) for (let a = 0; a + least <= 12; a++) {
      let b = a; while (b < 12 && k[b] >= w) b++; if (b - a < least) { continue; }
      for (const e of b - a > least ? [b, b - 1] : [b]) { if (e - a < least) continue; const n = k.slice(); for (let r = a; r < e; r++) n[r] -= w; best = Math.min(best, w === 3 ? 1 + Math.max(0, ddzTurns(n) - (e - a)) : 1 + ddzTurns(n)); }
      if (w < 3 || b > a) a = Math.max(a, w === 1 ? a : b - 1);
    }
    if (ddzMemo.size > 150000) ddzMemo.clear(); ddzMemo.set(key, best); return best;
  }
  /* The plays worth thinking about from hand h that beat prev (or any, when prev is null). Cards that go along with a
   * triplet are the ones least wanted: a rank on its own, the lowest, before one that breaks up a pair. */
  function ddzPlays(h, prev) {
    const by = Array.from({ length: 15 }, () => []); h.forEach(c => by[ddzRank(c)].push(c)); const out = [], k = by.map(x => x.length), take = (r, w) => by[r].slice(0, w);
    const add = cs => { const x = ddzKind(cs); if (x && ddzBeats(x, prev)) out.push(cs); };
    const loose = (used, w, m) => { const o = []; const order = k.map((n, r) => [n, r]).filter(([n, r]) => n >= w && !used.includes(r) && (w === 1 || r < 13)).sort((a, b) => (a[0] !== w) - (b[0] !== w) || (a[1] > 11) - (b[1] > 11) || a[0] - b[0] || a[1] - b[1]); for (const [, r] of order) { if (o.length === m * w) break; if (r === 14 && o.includes(52)) continue; if (r === 13 && o.includes(53)) continue; o.push(...take(r, w)); } return o.length === m * w ? o : null; };
    const want = t => !prev || prev.t === t;
    for (let r = 0; r < 15; r++) { if (k[r] && want('single')) add(take(r, 1)); if (k[r] > 1 && r < 13 && want('pair')) add(take(r, 2)); if (k[r] === 4) add(take(r, 4));
      if (k[r] > 2) { if (want('trip')) add(take(r, 3)); for (const w of [1, 2]) if (want('trip' + w)) { const l = loose([r], w, 1); if (l) add(take(r, 3).concat(l)); } }
      if (k[r] === 4) for (const w of [1, 2]) if (prev && prev.t === 'quad' + w) { const l = loose([r], w, 2); if (l) add(take(r, 4).concat(l)); } }
    if (k[13] && k[14]) add([52, 53]);
    for (const [w, least, t] of [[1, 5, 'run'], [2, 3, 'pairs'], [3, 2, 'plane']]) if (!prev || prev.t.startsWith(t) && prev.t !== 'pair') for (let a = 0; a + least <= 12; a++) for (let b = a; b < 12 && k[b] >= w; b++) {
      const m = b - a + 1; if (m < least) continue; const core = []; for (let r = a; r <= b; r++) core.push(...take(r, w)); if (want(t)) add(core);
      if (w === 3) for (const x of [1, 2]) if (want('plane' + x)) { const l = loose(Array.from({ length: m }, (_, i) => a + i), x, m); if (l) add(core.concat(l)); }
    }
    return out;
  }
  const DOUDIZHU = {
    id: 'doudizhu', name: 'Dou Dizhu', dice: false, seats: 3, SEATS: ['You', 'West', 'East'], kind: ddzKind, beatsKind: ddzBeats, turns: h => ddzTurns(ddzCount(h)),
    cardName: c => (c === 52 ? 'black joker' : c === 53 ? 'red joker' : vtName(c)),
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    variants: [{ id: '4', label: 'Four deals' }, { id: '8', label: 'Eight deals' }], variant: '4', variantLabel: 'Game', setVariant(id) { this.variant = id === '8' ? '8' : '4'; }, get limit() { return +this.variant; },
    get followPrompt() { return this.prompt0(); },
    rules: [
      'Three players and fifty-four cards, with both jokers. The cards rank from the three, the lowest, up to the ace; then the two, the black joker and the red joker. Suits do not matter. Each player has seventeen, and three lie face down.',
      'In turn, bid 1, 2 or 3, higher than the last bid, or pass. The highest bidder is the landlord, takes the three cards, and plays alone against the other two. If nobody bids, the cards are dealt again.',
      'The landlord leads. Lead a single card, a pair, a triplet (alone, or with one more card or a pair), a run of five or more, three or more pairs in a row, or two or more triplets in a row (with a card each, or a pair each). Runs stop at the ace. Four alike may also go with two different cards, or two different pairs.',
      'The next player must pass or beat it with the same kind of play, of the same number of cards and higher. You may pass now and play later. When two players pass in turn, whoever played last leads again.',
      'Four of a kind on their own are a bomb: they beat anything but a higher bomb. Both jokers together are the rocket, and beat everything.',
      'The first to run out of cards ends the deal. If it is the landlord, each of the others pays the bid; if it is either of the others, the landlord pays the bid to each. Every bomb and rocket played doubles it. It doubles again if the landlord wins before the others play a card, or loses having played only once.',
      'Click cards to choose them, then press Play; or press one of the plays suggested.'
    ],
    source: 'The three-player game as pagat.com gives it. The three cards are shown to everyone when the landlord takes them, as many players do now. Playing four or eight deals and adding up the scores is the hall\'s choice.',
    init() { this.score = [0, 0, 0]; this.over = null; this.decided = null; this.dealNo = 0; this.notes = []; this.deal(); },
    after: s => (s + 2) % 3,
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(3)[s] : this.SEATS[s]; }, whom(s) { return isYou(this, s) ? 'you' : this.who(s); }, v(s, a, b) { return isYou(this, s) ? a : b; },
    deal() {
      const d = ltoShuffle(Array.from({ length: 54 }, (_, i) => i)); this.hands = [0, 1, 2].map(() => d.splice(0, 17)); this.bottom = d; this.dealNo++; this.sortAll();
      this.lord = -1; this.bid = 0; this.high = -1; this.passes = 0; this.pile = []; this.last = null; this.plays = [0, 0, 0]; this.bombs = 0; this.marked = []; this.notes = []; this.stage = 'bid'; this.toMove = (Math.random() * 3) | 0;
    },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : ddzRank(a) - ddzRank(b) || a - b))); },
    prompt0(me = 0) {
      const mine = this.toMove === me, S = this.who(this.toMove);
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'bid') return mine ? `${this.bid ? `The bid is ${this.bid}, from ${this.whom(this.high)}. ` : ''}Bid to be the landlord, or pass.` : `${S} to bid.`;
      const against = this.lord === me ? '' : this.last && this.last.seat !== me && this.last.seat !== this.lord ? ' (your partner)' : '';
      if (!mine) return `${S} to play.`; if (!this.last) return 'Lead anything: click cards and press Play, or press a suggestion.';
      return `${this.who(this.last.seat)}${against} played ${ddzSay(this.last.cards)}. Beat it, or pass.`;
    },
    label: cs => { const t = ddzSay(cs); return t[0].toUpperCase() + t.slice(1); },
    // The plays put forward as buttons: the best few for the hand.
    suggest(s) {
      const h = this.hands[s]; if (h.some(c => c < 0)) return [];
      const all = ddzPlays(h, this.last && ddzKind(this.last.cards)).map(cs => { const k = ddzKind(cs); return { cs, k, v: ddzTurns(ddzCount(h.filter(c => !cs.includes(c)))) * 10 + k.r * 0.6 - k.n * 0.3 + (k.t === 'bomb' || k.t === 'rocket' ? 25 : 0) }; }).sort((a, b) => a.v - b.v), out = [], seen = {};
      for (const x of all) { seen[x.k.t] = (seen[x.k.t] || 0) + 1; if (seen[x.k.t] > (this.last ? 3 : 1)) continue; out.push(x.cs); if (out.length === 4) break; }
      return out;
    },
    legal(pl) {
      if (this.over) return []; if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.stage === 'bid') return [1, 2, 3].filter(n => n > this.bid).map(n => ({ pl, seat: s, kind: 'bid', n, label: `Bid ${n}` })).concat([{ pl, seat: s, kind: 'pass', label: 'Pass' }]);
      const out = this.hands[s].map(card => ({ pl, seat: s, kind: 'mark', card })), prev = this.last && ddzKind(this.last.cards), mk = this.marked.length ? ddzKind(this.marked) : null, same = cs => cs.length === this.marked.length && cs.every(c => this.marked.includes(c));
      if (mk && ddzBeats(mk, prev)) out.push({ pl, seat: s, kind: 'play', cards: this.marked.slice(), label: `Play ${ddzSay(this.marked)}` });
      for (const cs of this.suggest(s)) if (!same(cs)) out.push({ pl, seat: s, kind: 'play', cards: cs, label: this.label(cs) });
      if (this.marked.length > 1) out.push({ pl, seat: s, kind: 'clear', label: 'Put them back' });
      if (this.last) out.push({ pl, seat: s, kind: 'pass', label: 'Pass' });
      return out;
    },
    apply(m) {
      const s = m.seat, events = [], W = s === undefined ? '' : this.who(s);
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `A new deal. ${this.who(this.toMove)} ${this.v(this.toMove, 'bid', 'bids')} first.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'mark') { const i = this.marked.indexOf(m.card); if (i >= 0) this.marked.splice(i, 1); else this.marked.push(m.card); return { note: '', events: [{ type: 'mark' }] }; }
      if (m.kind === 'clear') { this.marked = []; return { note: '', events: [{ type: 'mark' }] }; }
      if (this.stage === 'bid') {
        if (m.kind === 'bid') { this.bid = m.n; this.high = s; this.passes = 0; } else this.passes++;
        const note = m.kind === 'bid' ? `${W} ${this.v(s, 'bid', 'bids')} ${m.n}.` : `${W} ${this.v(s, 'pass', 'passes')}.`;
        if (this.bid === 3 || (this.bid && this.passes === 2)) {
          const L = this.lord = this.high; this.hands[L].push(...this.bottom); this.sortAll(); this.stage = 'play'; this.toMove = L; this.passes = 0; events.push({ type: 'lord', seat: L });
          return { note: `${note} ${this.who(L)} ${this.v(L, 'are', 'is')} the landlord at ${this.bid}, and ${this.v(L, 'take', 'takes')} the ${this.bottom.map(this.cardName).join(', the ').replace(/, the ([^,]*)$/, ' and the $1')}.`, events };
        }
        if (this.passes === 3) { this.dealNo--; this.deal(); return { note: `${note} Nobody bid, so the cards are dealt again.`, events: [{ type: 'deal' }] }; }
        this.toMove = this.after(s); return { note, events };
      }
      this.marked = [];
      if (m.kind === 'pass') { this.passes++; this.toMove = this.after(s); if (this.passes === 2) { this.last = null; this.passes = 0; events.push({ type: 'clear' }); } else events.push({ type: 'pass', seat: s }); return { note: `${W} ${this.v(s, 'pass', 'passes')}.`, events }; }
      const cs = m.cards, k = ddzKind(cs), lead = !this.last; this.hands[s] = this.hands[s].filter(c => !cs.includes(c)); this.last = { seat: s, cards: cs.slice() }; this.pile.push(...cs); this.plays[s]++; this.passes = 0; if (k.t === 'bomb' || k.t === 'rocket') this.bombs++;
      const left = this.hands[s].length; events.push({ type: 'lays', seat: s, cards: cs, bomb: k.t === 'bomb' || k.t === 'rocket' });
      let note = `${W} ${lead ? this.v(s, 'lead', 'leads') : this.v(s, 'play', 'plays')} ${ddzSay(cs)}.`; if (left && left < 3) note += ` ${W} ${this.v(s, 'have', 'has')} ${left === 1 ? 'one card' : 'two cards'} left.`;
      if (left) { this.toMove = this.after(s); return { note, events }; }
      const L = this.lord, won = s === L, spring = won ? this.plays.every((p, t) => t === L || !p) : this.plays[L] === 1, pay = this.bid * 2 ** (this.bombs + (spring ? 1 : 0));
      this.score = this.score.map((x, t) => x + (t === L ? 2 : -1) * (won ? pay : -pay)); events.push({ type: 'out', seat: s });
      const why = [this.bombs ? `${this.bombs === 1 ? 'one bomb' : DDZ_NUM[this.bombs] + ' bombs'}` : '', spring ? 'a spring' : ''].filter(Boolean).join(' and ');
      const others = [0, 1, 2].filter(t => t !== L).map(t => this.whom(t)).sort((a, b) => (a === 'you' ? -1 : b === 'you' ? 1 : 0)).join(' and ');
      this.notes = [`${W} ${this.v(s, 'go', 'goes')} out. ${won ? `The landlord wins ${pay} from each` : `The landlord, ${this.whom(L)}, pays ${pay} each to ${others}`}${why ? `: the bid of ${this.bid}, doubled for ${why}` : ''}.`]; this.stage = 'next'; this.toMove = 0;
      if (this.dealNo >= this.limit) { const top = Math.max(...this.score), w = [0, 1, 2].filter(t => this.score[t] === top); this.decided = { winner: w.length > 1 ? -1 : this.people ? w[0] : w[0] === 0 ? 0 : 1, seats: w, line: w.length > 1 ? `${w.map(t => this.who(t)).join(' and ')} finish level at ${top}.` : `${this.who(w[0])} ${this.v(w[0], 'win', 'wins')} with ${top > 0 ? '+' : ''}${top}.` }; }
      return { note: this.notes[0], events };
    },
    passTurn() { if (this.over) return 0; this.seat = this.toMove; return this.people ? this.toMove : this.toMove === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; }, final() { return this.over; }, result() { return this.over || null; },
    // ------ the Scribe
    count(h) { const k = ddzCount(h); let v = 0; if (k[14]) v += 4; if (k[13]) v += 3; v += k[12] * 2 + k[11] * 0.7; for (let r = 0; r < 13; r++) if (k[r] === 4) v += 4; return v - Math.max(0, ddzTurns(k) - 7) * 0.8; },
    play0(s, lvl) { // one play by plain sense: null to pass
      const h = this.hands[s], prev = this.last && ddzKind(this.last.cards), ps = ddzPlays(h, prev); if (!ps.length) return null; if (lvl === 'gentle' && Math.random() < 0.4) return prev && Math.random() < 0.4 ? null : ps[(Math.random() * ps.length) | 0];
      const now = ddzTurns(ddzCount(h)), foe = s === this.lord ? Math.min(...[0, 1, 2].filter(t => t !== s).map(t => this.hands[t].length)) : this.hands[this.lord].length, mate = s === this.lord ? -1 : 3 - s - this.lord, next = this.after(s);
      const xs = ps.map(cs => { const k = ddzKind(cs); return { cs, k, t: cs.length === h.length ? 0 : ddzTurns(ddzCount(h.filter(c => !cs.includes(c)))), bang: k.t === 'bomb' || k.t === 'rocket' }; });
      const out = xs.find(x => x.cs.length === h.length); if (out) return out.cs;
      if (!prev) {
        if (mate === next && this.hands[mate].length === 1) { const lo = xs.filter(x => x.k.t === 'single').sort((a, b) => a.k.r - b.k.r)[0]; if (lo) return lo.cs; }
        let c = xs.filter(x => !x.bang || x.t < 2); if (!c.length) c = xs;
        const val = x => x.t * 10 + x.k.r * 0.9 - x.k.n * 0.25 + (foe === 1 && x.k.t === 'single' ? 30 - x.k.r * 2.5 : 0) + (foe === 2 && x.k.t === 'pair' ? 12 - x.k.r : 0);
        return c.sort((a, b) => val(a) - val(b))[0].cs;
      }
      const mateLed = this.last.seat === mate, soft = xs.filter(x => !x.bang).sort((a, b) => a.t * 10 + a.k.r - b.t * 10 - b.k.r), x = soft[0], bang = xs.filter(y => y.bang).sort((a, b) => a.t - b.t)[0];
      if (mateLed) return x && x.t < now && x.k.r < 9 && prev.r < 7 && this.hands[mate].length > 2 ? x.cs : null;
      if (x) { const big = x.k.r > 11 && x.k.n < 3; if (x.t < now && (!big || foe < 11 || now < 5)) return x.cs; if (x.t <= now && (foe < 7 || (!big && prev.r > 6))) return x.cs; if (foe < 4) return x.cs; }
      if (bang && (bang.t < 2 || foe < 3 || (foe < 6 && bang.t < now))) return bang.cs; return null;
    },
    aiPlan() {
      const lvl = LEVEL.name, s = this.toMove, pl = this.people ? s : s === 0 ? 0 : 1; if (this.stage === 'next') return this.legal(0);
      if (this.stage === 'bid') { const v = this.count(this.hands[s]) + (lvl === 'gentle' ? (Math.random() - 0.5) * 8 : 0), want = v > 9 ? 3 : v > 7 ? 2 : v > 5.5 ? 1 : 0; return [want > this.bid ? { pl, seat: s, kind: 'bid', n: want } : { pl, seat: s, kind: 'pass' }]; }
      const mv = cs => (cs ? { pl, seat: s, kind: 'play', cards: cs } : { pl, seat: s, kind: 'pass' }), plain = this.play0(s, lvl); if (lvl !== 'sharp' || (plain && plain.length === this.hands[s].length)) return [mv(plain)];
      const prev = this.last && ddzKind(this.last.cards), h = this.hands[s], same = (a, b) => (!a || !b ? a === b : a.length === b.length && a.every(c => b.includes(c)));
      const opts = ddzPlays(h, prev).map(cs => ({ cs, v: ddzTurns(ddzCount(h.filter(c => !cs.includes(c)))) * 10 + ddzKind(cs).r * 0.8 })).sort((a, b) => a.v - b.v).slice(0, 7).map(x => x.cs); if (prev) opts.push(null); if (!opts.some(o => same(o, plain))) opts.push(plain); if (opts.length < 2) return [mv(plain)];
      const base = opts.findIndex(o => same(o, plain)), gain = opts.map(() => []), seen = new Set([...h, ...this.pile]), bot = s === this.lord ? [] : this.bottom.filter(c => !seen.has(c)), un = Array.from({ length: 54 }, (_, i) => i).filter(c => !seen.has(c) && !bot.includes(c)), side = t => (t === this.lord) === (s === this.lord);
      for (let g = 0; g < 40; g++) {
        const d = ltoShuffle(un.slice()), hands = this.hands.map((x, t) => (t === s ? h : t === this.lord ? bot.concat(d.splice(0, x.length - bot.length)) : d.splice(0, x.length)));
        const val = opts.map(cs => { const G = Object.create(this); Object.assign(G, { hands: hands.map(x => x.slice()), pile: this.pile.slice(), plays: this.plays.slice(), score: [0, 0, 0], marked: [], notes: [], dealNo: 0 }); G.apply(mv(cs)); for (let k = 0; k < 200 && G.stage === 'play'; k++) G.apply({ ...(c => (c ? { kind: 'play', cards: c } : { kind: 'pass' }))(G.play0(G.toMove, 'fair')), seat: G.toMove }); return G.score[s] / this.bid / (s === this.lord ? 2 : 1); });
        val.forEach((v, i) => gain[i].push(Math.max(-3, Math.min(3, v)) - Math.max(-3, Math.min(3, val[base]))));
      }
      let best = base, lead = 0; gain.forEach((x, i) => { const mean = x.reduce((a, b) => a + b, 0) / x.length, se = Math.sqrt(x.reduce((a, b) => a + (b - mean) ** 2, 0)) / x.length; if (i !== base && mean - 0.8 * se > lead) { lead = mean - 0.8 * se; best = i; } });
      return [mv(opts[best])];
    },
  };

  /* ------------------------------------------------------------ Teen Patti
   * Two to six seats, chosen; the play goes to the left. Three cards each, which nobody may look at without saying so:
   * seen[s]. The stake is what a blind player must bet; a player who has seen their cards pays twice that. */
  const TPT_V = c => (c % 13 === 0 ? 14 : (c % 13) + 1), TPT_W = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'], TPT_M = ['', '', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'jacks', 'queens', 'kings', 'aces'];
  // A hand as a list to compare: its kind (5 a trio ... 0 a high card), then what breaks ties. Ace, two, three is the best run.
  function tptParts(h) {
    const v = h.map(TPT_V).sort((a, b) => b - a), flush = h.every(c => ((c / 13) | 0) === ((h[0] / 13) | 0)), low = v[0] === 14 && v[1] === 3 && v[2] === 2, run = low ? 15 : v[0] - v[1] === 1 && v[1] - v[2] === 1 ? v[0] : 0;
    if (v[0] === v[2]) return [5, v[0], 0, 0]; if (run) return [flush ? 4 : 3, run, 0, 0]; if (flush) return [2, ...v]; if (v[0] === v[1] || v[1] === v[2]) return [1, v[1], v[0] === v[1] ? v[2] : v[0], 0]; return [0, ...v];
  }
  const tptScore = h => tptParts(h).reduce((x, y) => x * 16 + y, 0);
  function tptSay(h) { const [k, a, b] = tptParts(h), top = a === 15 ? 'ace, two, three' : `to the ${TPT_W[a]}`; return [`${TPT_W[a]} high`, `a pair of ${TPT_M[a]}`, `a colour, ${TPT_W[a]} high`, `a run, ${top}`, `a pure run, ${top}`, `three ${TPT_M[a]}`][k]; }
  // The share of all hands that a hand beats, from 0 to 1.
  let tptAll = null;
  function tptRank(h) { if (!tptAll) { tptAll = []; for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++) tptAll.push(tptScore([a, b, c])); tptAll.sort((x, y) => x - y); } const x = tptScore(h); let lo = 0, hi = tptAll.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tptAll[m] < x) lo = m + 1; else hi = m; } return lo / tptAll.length; }
  const TEENPATTI = parlour({
    id: 'teenpatti', name: 'Teen Patti', seats: 4, seatCounts: [2, 3, 4, 5, 6], seatsDefault: 4, score3: tptScore, say3: tptSay, share: tptRank, PURSE: 100, POT: 120,
    variants: [{ id: '10', label: 'Ten deals' }, { id: '20', label: 'Twenty deals' }], variant: '10', variantLabel: 'Game', setVariant(id) { this.variant = id === '20' ? '20' : '10'; }, get limit() { return +this.variant; },
    rules: [
      'Everyone starts with 100 chips and puts one, the boot, into the pot before each deal. Three cards each, face down. Nobody looks at them yet.',
      'On your turn, bet or fold. While you have not looked you are playing blind, and bet the stake, or twice it. You may look at your cards when your turn comes. From then on you are a seen player and pay double: twice the stake, or four times.',
      'The stake begins at one chip. A blind bet becomes the new stake; so does half of a seen player\'s bet.',
      'The hands, best first: a trio (three alike), a pure run (three in a row in one suit), a run, a colour (three of one suit), a pair, a high card. Ace, two, three is the best run, and then ace, king, queen.',
      'When only two are left, either may pay for a show: the stake if you are blind, twice it if you have seen. You cannot ask for a show if you have seen your cards and the other player has not. The better hand takes the pot; if they are equal, whoever asked loses.',
      'When everyone still in has seen their cards, you may bet the least you can and ask the player before you for a sideshow. If they agree, you two compare in private and the worse hand folds. If the hands are equal, the one who asked folds.',
      'When the pot reaches 120, or a player bets their last chip, every hand still in is shown. After ten deals (or twenty), the most chips wins.'
    ],
    source: 'Teen Patti as pagat.com gives it, with the ace, two, three run at the top. pagat allows any bet between the least and the most; here there are the two ends. The purse of 100, the pot limit, the show when a purse runs out and the number of deals are the hall\'s.',
    init() { if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault; this.n = this.seats; this.purse = Array(this.n).fill(this.PURSE); this.dealer = this.n - 1; this.dealNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      do this.dealer = (this.dealer + 1) % this.n; while (!this.purse[this.dealer]); this.dealNo++; const d = ltoShuffle(Array.from({ length: 52 }, (_, i) => i));
      this.out = this.purse.map(p => p <= 0); this.hands = this.seatList().map(s => (this.out[s] ? [] : d.splice(0, 3).sort((a, b) => TPT_V(b) - TPT_V(a) || a - b))); this.folded = this.out.slice(); this.seen = this.seatList().map(() => false); this.shown = []; this.put = this.purse.map(p => (p > 0 ? 1 : 0)); this.purse = this.purse.map(p => Math.max(0, p - 1));
      this.stake = 1; this.turns = 0; this.asker = -1; this.asked = -1; this.notes = []; this.won = []; this.stage = 'bet'; this.toMove = this.next(this.dealer);
    },
    sortAll() {}, inHand(s) { return !this.folded[s]; }, get live() { return this.seatList().filter(s => !this.folded[s]); }, get pot() { return this.put.reduce((a, b) => a + b, 0); },
    next(s) { for (let k = 1; k <= this.n; k++) { const t = (s + k) % this.n; if (!this.folded[t]) return t; } return s; }, prev(s) { for (let k = 1; k <= this.n; k++) { const t = (s - k + this.n) % this.n; if (!this.folded[t]) return t; } return s; },
    prompt0(me) {
      const s = this.toMove, mine = s === me, my = this.hands[me], tell = this.seen[me] && my.length && my[0] >= 0 && !this.folded[me] ? ` You have ${tptSay(my)}.` : '';
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next deal when you are ready.');
      if (this.stage === 'side') return mine ? `${this.who(this.asker)} ${this.v(this.asker, 'ask', 'asks')} you for a sideshow: compare hands in private, and the worse one folds.${tell}` : `${this.who(s)} ${this.v(s, 'are', 'is')} asked for a sideshow.${tell}`;
      if (!mine) return `${this.who(s)} to bet.${tell}`;
      return this.seen[me] ? `The stake is ${this.stake}; you have seen your cards, so bet ${2 * this.stake} or ${4 * this.stake}.${tell}` : `The stake is ${this.stake}. Bet blind, or look at your cards and pay double from now on.`;
    },
    legal(pl) {
      if (this.over) return []; if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next deal' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      if (this.stage === 'side') return [{ pl, seat: s, kind: 'answer', yes: true, label: 'Compare' }, { pl, seat: s, kind: 'answer', yes: false, label: 'Refuse' }];
      const w = this.seen[s] ? 2 : 1, money = this.purse[s], live = this.live, out = [], bet = (n, side) => ({ pl, seat: s, kind: side ? 'side' : 'bet', n: Math.min(n, money), label: side ? `Bet ${Math.min(n, money)}, ask for a sideshow` : money <= n ? `Bet your last ${money}` : `Bet ${n}` });
      if (!this.seen[s]) out.push({ pl, seat: s, kind: 'look', label: 'Look at your cards' });
      out.push(bet(w * this.stake)); if (money > w * this.stake) out.push(bet(2 * w * this.stake));
      if (live.length === 2 && money >= w * this.stake && (w === 1 || this.seen[this.next(s)])) out.push({ pl, seat: s, kind: 'show', n: w * this.stake, label: `Pay ${w * this.stake} for a show` });
      if (live.length > 2 && live.every(t => this.seen[t]) && money > 2 * this.stake) out.push(bet(2 * this.stake, true));
      out.push({ pl, seat: s, kind: 'fold', label: 'Fold' }); return out;
    },
    pay(s, n) { this.purse[s] -= n; this.put[s] += n; },
    apply(m) {
      const s = m.seat, W = s === undefined ? '' : this.who(s), events = [];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.deal(); return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}, and everyone puts in the boot.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'look') { this.seen[s] = true; return { note: `${W} ${this.v(s, 'look at your', 'looks at their')} cards.`, events: [{ type: 'look', seat: s }] }; }
      if (m.kind === 'answer') {
        const a = this.asker; this.stage = 'bet'; this.toMove = this.next(a); this.asker = this.asked = -1;
        if (!m.yes) return { note: `${W} ${this.v(s, 'refuse', 'refuses')} the sideshow.`, events };
        const lost = m.lost !== undefined ? m.lost : tptScore(this.hands[s]) < tptScore(this.hands[a]) ? s : a; this.folded[lost] = true; events.push({ type: 'side', a, b: s, lost }); this.toMove = this.next(a);
        return { note: `${this.who(a)} and ${this.whom(s)} compare hands. ${this.who(lost)} ${this.v(lost, 'fold', 'folds')}.`, events, moveFacts: { lost } };
      }
      if (m.kind === 'fold') { this.folded[s] = true; events.push({ type: 'fold', seat: s }); const live = this.live; if (live.length === 1) return this.finish(m, live, `${W} ${this.v(s, 'fold', 'folds')}.`, events, null); this.toMove = this.next(s); return { note: `${W} ${this.v(s, 'fold', 'folds')}.`, events }; }
      this.pay(s, m.n); events.push({ type: 'bet', seat: s }); this.turns++;
      if (m.kind === 'show') return this.finish(m, this.live, `${W} ${this.v(s, 'pay', 'pays')} ${m.n} for a show.`, events, s);
      const was = this.stake, w = this.seen[s] ? 2 : 1, broke = !this.purse[s]; this.stake = Math.max(was, Math.floor(m.n / w)); let note = `${W} ${this.v(s, 'bet', 'bets')} ${m.n}${w === 1 ? ' blind' : ''}.`;
      if (broke || this.pot >= this.POT) return this.finish(m, this.live, `${note} ${broke ? `That is ${this.v(s, 'your', 'their')} last chip` : `The pot has reached ${this.POT}`}, so all the hands are shown.`, events, s);
      if (m.kind === 'side') { this.asker = s; this.asked = this.toMove = this.prev(s); this.stage = 'side'; return { note: `${note} ${W} ${this.v(s, 'ask', 'asks')} ${this.whom(this.toMove)} for a sideshow.`, events }; }
      this.toMove = this.next(s); return { note, events };
    },
    // The deal ends: the last player in takes the pot, or the hands in are shown (asker loses a tie between two).
    finish(m, live, note, events, asker) {
      let w = live, facts;
      if (live.length > 1) {
        if (m.laid) live.forEach((t, i) => { this.hands[t] = m.laid.slice(i * 3, i * 3 + 3); });
        this.shown = live.slice(); facts = { laid: live.flatMap(t => this.hands[t]) }; const top = Math.max(...live.map(t => tptScore(this.hands[t]))); w = live.filter(t => tptScore(this.hands[t]) === top); if (w.length === 2 && live.length === 2 && w.includes(asker)) w = w.filter(t => t !== asker);
        events.push({ type: 'show' }); note += ' ' + live.map(t => `${this.who(t)} ${this.v(t, 'have', 'has')} ${tptSay(this.hands[t])}.`).join(' ');
      }
      const pot = this.pot, each = Math.floor(pot / w.length); w.forEach((t, i) => { this.purse[t] += each + (i < pot - each * w.length ? 1 : 0); }); this.won = w; this.put = this.put.map(() => 0); events.push({ type: 'win', seats: w });
      const line = w.length > 1 ? `${w.map(t => this.who(t)).join(' and ')} share the pot of ${pot}.` : `${this.who(w[0])} ${this.v(w[0], 'take', 'takes')} the pot of ${pot}.`; this.notes = [note + ' ' + line]; this.stage = 'next'; this.toMove = 0;
      const rich = this.purse.filter(p => p > 0).length;
      if (this.dealNo >= this.limit || rich < 2) { const best = Math.max(...this.purse), x = this.seatList().filter(t => this.purse[t] === best); this.decided = { winner: x.length > 1 ? -1 : this.people ? x[0] : x[0] === 0 ? 0 : 1, seats: x, line: x.length > 1 ? `${x.map(t => this.who(t)).join(' and ')} finish level with ${best} chips.` : `${this.who(x[0])} ${this.v(x[0], 'win', 'wins')} with ${best} chips.` }; }
      return { note: this.notes[0], events, ...(facts && { moveFacts: facts }) };
    },
    // ------ the Scribe: it never reads its own cards before it has looked, nor anyone else's at all.
    aiPlan() {
      const lvl = LEVEL.name; if (this.stage === 'next') return this.legal(0); const s = this.toMove, ms = this.legal(this.people ? s : s === 0 ? 0 : 1), of = k => ms.find(m => m.kind === k), bets = ms.filter(m => m.kind === 'bet'), rivals = this.live.length - 1, sharp = lvl === 'sharp';
      const seenRivals = this.live.filter(t => t !== s && this.seen[t]).length, p = this.seen[s] ? tptRank(this.hands[s]) : 0.5;
      // The chance to be best: rivals who stay in after looking hold better than most.
      const lift = sharp ? Math.min(0.6, 0.25 + 0.07 * Math.log2(this.stake)) : 0.2, beat = q => Math.max(0, (q - lift) / (1 - lift)), win = Math.pow(p, rivals - seenRivals) * Math.pow(beat(p), seenRivals);
      if (this.stage === 'side') return [lvl === 'gentle' ? ms[Math.random() < 0.5 ? 0 : 1] : p > 0.72 ? ms[0] : ms[1]];
      if (lvl === 'gentle') { if (!this.seen[s]) return [Math.random() < 0.6 ? of('look') : bets[Math.random() < 0.3 && bets[1] ? 1 : 0]]; const q = p + (Math.random() - 0.5) * 0.7; return [q < 0.35 ? of('fold') : q > 0.9 && bets[1] ? bets[1] : of('show') && Math.random() < 0.4 ? of('show') : bets[0]]; }
      if (!this.seen[s]) { // blind is cheap, but only while the stake is one chip: a round of it, and then a look
        if (this.stake > 1 || this.turns >= this.n) return [of('look')];
        return [bets[1] && Math.random() < 0.15 ? bets[1] : bets[0]];
      }
      const cost = bets[0].n, pot = this.pot, odds = cost / (pot + cost); let val = win;
      if (sharp && Math.random() < 0.06 && this.stake <= 2 && rivals < 3) val = 0.8;
      const show = of('show'); if (val < odds + (sharp ? 0.15 : 0.08)) return [of('fold')];
      if (of('side') && p > 0.7 && p < 0.93 && rivals > 1) return [of('side')];
      if (show && val < (sharp ? 0.72 : 0.6)) return [show]; if (bets[1] && val > 0.75) return [bets[1]]; return [show && val < 0.8 && Math.random() < 0.3 ? show : bets[0]];
    },
  });

  /* ------------------------------------------------------------ Canasta
   * For two. Two packs with their four jokers: a card is 0 to 107, and c % 54 its face, 52 and 53 the jokers. Twos and
   * jokers are wild. melds[pl] holds, for each rank 0 to 12, the cards laid down; a run of seven or more is a canasta.
   * Melds of a first turn must add up to the minimum before a card is discarded, and can be taken back until then. */
  const cnaF = c => c % 54, cnaWild = c => cnaF(c) > 51 || cnaF(c) % 13 === 1, cnaRank = c => cnaF(c) % 13, cnaThree = c => cnaF(c) < 52 && cnaRank(c) === 2, cnaRed = c => cnaThree(c) && (((cnaF(c) / 13) | 0) === 1 || ((cnaF(c) / 13) | 0) === 2), cnaBlack = c => cnaThree(c) && !cnaRed(c), cnaJoker = c => cnaF(c) > 51;
  const cnaPts = c => (cnaJoker(c) ? 50 : [20, 20, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 10][cnaRank(c)]), cnaSum = a => a.reduce((t, c) => t + cnaPts(c), 0), cnaOrder = c => (cnaJoker(c) ? 40 : cnaRank(c) === 1 ? 30 : cnaRank(c) === 0 ? 20 : cnaRank(c)), CNA_ONE = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king'], CNA_NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const cnaW = c => (cnaJoker(c) ? 'a joker' : 'a two');
  const CANASTA = {
    id: 'canasta', name: 'Canasta', dice: false, cardName: c => (cnaF(c) === 52 ? 'black joker' : cnaF(c) === 53 ? 'red joker' : vtName(cnaF(c))), isWild: cnaWild, points: cnaSum,
    variants: [{ id: 'one', label: 'One hand' }, { id: '5000', label: 'To 5,000' }], variant: 'one', variantLabel: 'Game', setVariant(id) { this.variant = id === '5000' ? '5000' : 'one'; }, HANDS: 12,
    get followPrompt() { return this.prompt0(); }, get first() { return this.toMove; },
    rules: [
      'Two packs with four jokers: 108 cards, fifteen each. On your turn draw two cards from the stock, or take the whole pile. Lay down melds if you can, and then discard one card.',
      'A meld is three or more cards of one rank. Jokers and twos are wild: a meld needs two real cards at least, and may have three wild ones at most. You have one meld of each rank and may add to it on any turn. Seven cards or more in a meld make a canasta: natural with no wild cards, mixed with some.',
      'Your first melds must come to 50 points between them, all in one turn (90 once your score is 1,500, 120 from 3,000, and 15 if it is below nothing). Jokers count 50, aces and twos 20, kings to eights 10, sevens to fours 5. Until they do, you may take them back.',
      'To take the pile you must use its top card at once, with a pair of that rank from your hand, or, if the pile is not frozen, with one and a wild card, or on a meld you already have. The pile is frozen for you until you have melded, and for both players while it holds a wild card or a red three: then only a real pair will do.',
      'A red three is laid down at once and replaced: 100 points each, 800 for all four, but against you if you have not melded. A black three on the pile stops the next player from taking it. Black threes are melded only as you go out.',
      'To go out you need two canastas. Going out is worth 100, or 200 if you had laid nothing down before that turn. A natural canasta is worth 500, a mixed one 300. Add the cards you melded, and take away those still in your hand. The hand also ends when the stock runs out.',
      'Play one hand, or on to 5,000.'
    ],
    source: 'Classic canasta for two, as pagat.com gives it. If nobody has 5,000 after twelve hands the higher score wins: that, and the game of one hand, are the hall\'s. A player with the stock gone may still take the pile, or end the hand.',
    who: pl => (pl === 0 ? 'You' : 'The Scribe'), v: (pl, a, b) => (pl === 0 ? a : b),
    init() { this.score = [0, 0]; this.dealer = 1; this.handNo = 0; this.over = null; this.decided = null; this.notes = []; this.deal(); },
    deal() {
      const d = ltoShuffle(Array.from({ length: 108 }, (_, i) => i)); this.handNo++; this.hands = [d.splice(0, 15), d.splice(0, 15)]; this.stock = d; this.reds = [[], []]; this.melds = [0, 1].map(() => Array.from({ length: 13 }, () => [])); this.opened = [false, false]; this.blacks = [[], []];
      this.pile = []; this.frozen = false; do { const c = this.stock.pop(); this.pile.push(c); if (cnaWild(c) || cnaRed(c)) this.frozen = true; } while (cnaWild(this.pile[this.pile.length - 1]) || cnaRed(this.pile[this.pile.length - 1]));
      for (const pl of [0, 1]) this.layReds(pl); this.owed = null; this.fresh = 0; this.began = false; this.notes = []; this.stage = 'draw'; this.toMove = 1 - this.dealer; this.sortAll();
    },
    layReds(pl) { let got = 0; for (let i = this.hands[pl].findIndex(cnaRed); i >= 0; i = this.hands[pl].findIndex(cnaRed)) { this.reds[pl].push(this.hands[pl].splice(i, 1)[0]); got++; if (this.stock.length) this.hands[pl].push(this.stock.pop()); } return got; },
    sortAll() { this.hands.forEach(h => h.sort((a, b) => (a < 0 || b < 0 ? a - b : cnaOrder(a) - cnaOrder(b) || a - b))); },
    need(pl) { const s = this.score[pl]; return s < 0 ? 15 : s < 1500 ? 50 : s < 3000 ? 90 : 120; },
    canastas(pl) { return this.melds[pl].filter(x => x.length > 6).length; }, get top() { return this.pile[this.pile.length - 1]; },
    // After melding, a hand must keep a card to discard and one more, unless two canastas are down.
    leave(pl, left, can = this.canastas(pl)) { return can > 1 || left > 1; },
    // The most a first turn could come to from these cards: every natural set, pairs with a wild card, and spare wild cards added.
    reach(cards) {
      const by = Array.from({ length: 13 }, () => []); let w = cards.filter(cnaWild).sort((a, b) => cnaPts(b) - cnaPts(a)), t = 0, room = 0; cards.filter(c => !cnaWild(c) && !cnaThree(c)).forEach(c => by[cnaRank(c)].push(c));
      for (const x of by) if (x.length > 2) { t += cnaSum(x); room += 3; } for (const x of by.filter(x => x.length === 2).sort((a, b) => cnaSum(b) - cnaSum(a))) if (w.length) { t += cnaSum(x) + cnaPts(w.shift()); room += 2; } return t + cnaSum(w.slice(0, room));
    },
    takes(pl) { // the ways to take the pile now
      const out = [], c = this.top; if (c === undefined || cnaWild(c) || cnaThree(c)) return out; const h = this.hands[pl], r = cnaRank(c), nat = h.filter(x => !cnaWild(x) && cnaRank(x) === r), wild = h.filter(cnaWild).sort((a, b) => cnaPts(a) - cnaPts(b)), cold = this.frozen || !this.opened[pl], more = this.pile.length - 1, m = this.melds[pl][r];
      const okLeft = (used, len) => this.leave(pl, h.length - used + more, this.canastas(pl) + (m.length < 7 && len > 6 ? 1 : 0));
      if (nat.length > 1 && okLeft(2, m.length + 3)) { if (this.opened[pl] || cnaSum([c, nat[0], nat[1]]) + this.reach(h.filter(x => x !== nat[0] && x !== nat[1])) >= this.need(pl)) out.push({ with: nat.slice(0, 2), label: `Take the pile with a pair of ${OMD_PAIR[r]}` }); }
      if (!cold) { if (m.length && okLeft(0, m.length + 1)) out.push({ with: [], label: `Take the pile: add to your ${OMD_PAIR[r]}` }); else if (!m.length && nat.length && wild.length && okLeft(2, 3)) out.push({ with: [nat[0], wild[0]], label: `Take the pile with ${r === 0 || r === 7 ? 'an' : 'a'} ${CNA_ONE[r]} and ${cnaW(wild[0])}` }); }
      return out;
    },
    prompt0(me = 0) {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next hand when you are ready.'); if (this.toMove !== me) return 'The other player\'s turn.';
      const c = this.top, held = this.frozen ? ' The pile is frozen.' : ''; if (this.stage === 'draw') return this.stock.length ? `Draw ${this.stock.length > 1 ? 'two cards' : 'the last card'}${this.takes(me).length ? ', or take the pile' : ''}.${c === undefined ? '' : ` The ${this.cardName(c)} is on top.${cnaBlack(c) ? ' A black three: the pile cannot be taken.' : cnaWild(c) ? ' It cannot be taken with a wild card on top.' : held}`}` : 'The stock is gone: take the pile, or end the hand.';
      if (!this.opened[me] && this.fresh) return `Your first melds come to ${this.fresh} of the ${this.need(me)} you need.${this.owed ? ' The rest of the pile is yours when they do.' : ''}`;
      return `Meld what you like, then click a card to discard it.${this.opened[me] ? '' : ` Your first melds must come to ${this.need(me)}.`}`;
    },
    legal(pl) {
      if (this.over) return []; if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next hand' }] : []; if (pl !== this.toMove) return [];
      if (this.stage === 'draw') { const out = this.takes(pl).map(t => ({ pl, kind: 'take', with: t.with, label: t.label })); out.push(this.stock.length ? { pl, kind: 'draw', label: this.stock.length > 1 ? 'Draw two cards' : 'Draw the last card' } : { pl, kind: 'end', label: 'End the hand' }); return out; }
      const h = this.hands[pl], out = [], M = this.melds[pl], wild = h.filter(cnaWild).sort((a, b) => cnaPts(a) - cnaPts(b)), kinds = [wild.find(c => !cnaJoker(c)), wild.find(cnaJoker)].filter(c => c !== undefined), short = !this.opened[pl] && this.fresh < this.need(pl), more = this.owed ? this.owed.length : 0;
      const ok = (cards, r) => this.leave(pl, h.length - cards.length + more, this.canastas(pl) + (M[r].length < 7 && M[r].length + cards.length > 6 ? 1 : 0)) || (!this.opened[pl] && h.length - cards.length > 0 && this.fresh + cnaSum(cards) < this.need(pl)), add = (cards, r, label) => { if (ok(cards, r)) out.push({ pl, kind: 'meld', rank: r, cards, label }); };
      for (let r = 12; r > -1; r--) {
        if (r === 1 || r === 2) continue; const nat = h.filter(c => !cnaWild(c) && cnaRank(c) === r), m = M[r], many = OMD_PAIR[r];
        if (m.length) { if (nat.length) add(nat, r, `Add ${nat.length === 1 ? `the ${CNA_ONE[r]}` : `${CNA_NUM[nat.length]} ${many}`}`); if (m.filter(cnaWild).length < 3) for (const w of kinds) add([w], r, `Add ${cnaW(w)} to the ${many}`); }
        else if (nat.length > 2) add(nat, r, `Lay down ${CNA_NUM[nat.length] || nat.length} ${many}`);
        else if (nat.length === 2) for (const w of kinds) add([...nat, w], r, `Lay down two ${many} and ${cnaW(w)}`);
      }
      const bl = h.filter(cnaBlack); if (bl.length > 2 && !short && this.canastas(pl) > 1 && h.length - bl.length < 2) out.push({ pl, kind: 'black', cards: bl, label: 'Lay down the black threes' });
      if (short && (this.fresh || this.owed)) out.push({ pl, kind: 'back', label: this.owed ? 'Give the pile back' : 'Take them back' });
      if (!this.owed && !(short && this.fresh) && this.leave(pl, h.length)) h.forEach(card => out.push({ pl, kind: 'discard', card }));
      // (A red three drawn as the last of the stock is not replaced, and can leave one card that may not be let go.)
      if (!out.length) out.push({ pl, kind: 'end', label: 'End the hand' }); return out;
    },
    apply(m) {
      const pl = m.pl, W = this.who(pl), events = [], h = this.hands[pl];
      if (m.kind === 'next') { if (this.decided) { this.over = this.decided; return { note: '' }; } this.dealer = 1 - this.dealer; this.deal(); return { note: `${this.who(this.dealer)} ${this.v(this.dealer, 'deal', 'deals')}. ${this.who(this.toMove)} ${this.v(this.toMove, 'begin', 'begins')}.`, events: [{ type: 'deal' }] }; }
      if (m.kind === 'end') return this.finish(-1, `${W} ${this.v(pl, 'end', 'ends')} the hand: ${this.stock.length ? 'no card may be let go' : 'the stock is gone'}.`, events);
      if (m.kind === 'draw') { const n = Math.min(2, this.stock.length); for (let i = 0; i < n; i++) h.push(this.stock.pop()); const got = this.layReds(pl); this.sortAll(); this.stage = 'meld'; this.fresh = 0; this.began = this.opened[pl]; events.push({ type: 'draw', pl, n }); if (got) events.push({ type: 'red', pl }); return { note: `${W} ${this.v(pl, 'draw', 'draws')} ${n === 2 ? 'two cards' : 'the last card'}${got ? `, and ${this.v(pl, 'lay', 'lays')} down ${got === 1 ? 'a red three' : CNA_NUM[got] + ' red threes'}` : ''}.`, events }; }
      if (m.kind === 'take') {
        const c = this.pile.pop(), r = cnaRank(c), rest = this.pile; this.pile = []; this.stage = 'meld'; this.fresh = 0; this.began = this.opened[pl]; this.wasFrozen = this.frozen; this.frozen = false; this.lay(pl, r, [c, ...m.with]); events.push({ type: 'draw', pl }); this.owed = rest;
        const got = this.settle(pl); return { note: `${W} ${this.v(pl, 'take', 'takes')} the ${this.cardName(c)}${got ? ` and the pile${rest.length ? `, ${rest.length + 1} cards` : ''}` : ' for a first meld'}.`, events };
      }
      if (m.kind === 'back') {
        const back = this.melds[pl].flat(); this.melds[pl] = Array.from({ length: 13 }, () => []); this.fresh = 0; events.push({ type: 'back', pl });
        if (this.owed) { const top = this.taken; this.hands[pl] = h.concat(back.filter(c => c !== top)); this.pile = this.owed.concat([top]); this.owed = null; this.frozen = this.wasFrozen; this.stage = 'draw'; this.sortAll(); return { note: `${W} ${this.v(pl, 'put', 'puts')} the pile back.`, events }; }
        this.hands[pl] = h.concat(back); this.sortAll(); return { note: `${W} ${this.v(pl, 'take the melds', 'takes the melds')} back.`, events };
      }
      if (m.kind === 'meld') { const r = m.rank, was = this.melds[pl][r].length; this.lay(pl, r, m.cards); events.push({ type: 'meld', pl, rank: r }); const now = this.melds[pl][r], got = this.settle(pl), w = m.cards.filter(cnaWild).length, nat = m.cards.length - w;
        let note = `${W} ${was ? this.v(pl, 'add', 'adds') : this.v(pl, 'lay', 'lays')}${was ? '' : ' down'} ${[nat ? `${CNA_NUM[nat] || nat} ${nat === 1 ? CNA_ONE[r] : OMD_PAIR[r]}` : '', w ? cnaW(m.cards.find(cnaWild)) : ''].filter(Boolean).join(' and ')}${was && !nat ? ` to the ${OMD_PAIR[r]}` : ''}.`; if (was < 7 && now.length > 6) note += ` That makes a ${now.some(cnaWild) ? 'mixed' : 'natural'} canasta.`; if (got > 0) note += ` ${W} ${this.v(pl, 'take', 'takes')} the rest of the pile, ${got} ${got === 1 ? 'card' : 'cards'}.`;
        return this.hands[pl].length ? { note, events } : this.finish(pl, note, events); }
      if (m.kind === 'black') { this.blacks[pl] = m.cards.slice(); this.hands[pl] = h.filter(c => !m.cards.includes(c)); events.push({ type: 'meld', pl, rank: 2 }); const note = `${W} ${this.v(pl, 'lay', 'lays')} down ${CNA_NUM[m.cards.length]} black threes.`; return this.hands[pl].length ? { note, events } : this.finish(pl, note, events); }
      h.splice(h.indexOf(m.card), 1); this.pile.push(m.card); events.push({ type: 'lay', seat: pl, card: m.card }); let note = `${W} ${this.v(pl, 'discard', 'discards')} the ${this.cardName(m.card)}.`; if (cnaWild(m.card)) { if (!this.frozen) note += ' The pile is frozen.'; this.frozen = true; }
      if (!h.length) return this.finish(pl, note, events); this.stage = 'draw'; this.toMove = 1 - pl; return { note, events };
    },
    lay(pl, r, cards) { this.taken = cards[0]; if (this.stage === 'meld' && this.owed) this.taken = this.keep; else this.keep = cards[0]; this.hands[pl] = this.hands[pl].filter(c => !cards.includes(c)); this.melds[pl][r] = this.melds[pl][r].concat(cards).sort((a, b) => cnaOrder(a) - cnaOrder(b) || a - b); this.fresh += cnaSum(cards); },
    // Once the first melds are enough, they stand, and the rest of a pile being taken comes in. Its red threes go down.
    settle(pl) { if (!this.opened[pl] && this.fresh < this.need(pl)) return 0; this.opened[pl] = true; if (!this.owed) return -1; const n = this.owed.length; for (const c of this.owed) (cnaRed(c) ? this.reds[pl] : this.hands[pl]).push(c); this.owed = null; this.sortAll(); return n || -1; },
    tally(pl, out) {
      const M = this.melds[pl], open = this.opened[pl], cards = cnaSum(M.flat()) + cnaSum(this.blacks[pl]), cans = M.filter(x => x.length > 6).reduce((t, x) => t + (x.some(cnaWild) ? 300 : 500), 0), n = this.reds[pl].length, reds = (n === 4 ? 800 : n * 100) * (open ? 1 : -1), hand = cnaSum(this.hands[pl]);
      return { cards, cans, reds, out: out ? (this.began ? 100 : 200) : 0, hand, total: cards + cans + reds + (out ? (this.began ? 100 : 200) : 0) - hand };
    },
    finish(pl, note, events) {
      const t = [this.tally(0, pl === 0), this.tally(1, pl === 1)]; this.score = this.score.map((x, i) => x + t[i].total); this.sums = t; events.push({ type: 'show' });
      if (pl >= 0) note += ` ${this.who(pl)} ${this.v(pl, 'go', 'goes')} out.`; const tell = i => `${this.who(i)} ${this.v(i, 'score', 'scores')} ${t[i].total}`; this.notes = [note, `${tell(0)}, ${tell(1).replace('You', 'you').replace('The', 'the')}.${this.handNo > 1 ? ` The game stands at ${this.score[0]}–${this.score[1]}.` : ''}`]; this.stage = 'next'; this.toMove = 0;
      const [a, b] = this.score; if (this.variant === 'one' || Math.max(a, b) >= 5000 || this.handNo >= this.HANDS) this.decided = { winner: a > b ? 0 : b > a ? 1 : -1, line: a === b ? `Level at ${a}.` : `${a > b ? 'You win' : 'The Scribe wins'}, ${Math.max(a, b)} to ${Math.min(a, b)}.` };
      return { note: this.notes.join(' '), events };
    },
    passTurn() { return this.toMove; }, ended() { return !!this.over; }, final() { return this.over; }, result() { return this.over || null; },
    // ------ the Scribe
    aiPlan(pl) { const lvl = LEVEL.name, ms = this.legal(pl === undefined ? this.toMove : pl); if (ms.length < 2) return ms; return [this.think(ms, lvl)]; },
    think(ms, lvl) {
      const pl = ms[0].pl, h = this.hands[pl], M = this.melds[pl], T = this.melds[1 - pl], of = k => ms.find(m => m.kind === k), sharp = lvl === 'sharp'; if (lvl === 'gentle' && this.stage === 'meld' && !this.owed && !(this.fresh && !this.opened[pl]) && Math.random() < 0.35) { const d = ms.filter(m => m.kind === 'discard'); if (d.length) return d[(Math.random() * d.length) | 0]; }
      if (this.stage === 'draw') { const t = ms.filter(m => m.kind === 'take'); if (!t.length) return of('draw') || of('end'); const best = t.sort((a, b) => a.with.filter(cnaWild).length - b.with.filter(cnaWild).length)[0], r = cnaRank(this.top), gain = this.pile.length + (M[r].length > 3 ? 2 : 0) - best.with.filter(cnaWild).length * 2; return gain >= (sharp ? 5 : 3) || !of('draw') ? best : of('draw'); }
      const melds = ms.filter(m => m.kind === 'meld'), wild = m => m.cards.filter(cnaWild).length, out = this.canastas(pl) > 1, near = this.stock.length < 14 || this.hands[1 - pl].length < 5; if (of('black')) return of('black');
      if (!this.opened[pl]) {
        if (!this.owed && !this.fresh && this.reach(h) < this.need(pl)) return this.toss(ms, lvl);
        const c = melds.sort((a, b) => wild(a) - wild(b) || cnaSum(b.cards) - cnaSum(a.cards)); if (c.length) return c[0]; return of('back') || this.toss(ms, lvl);
      }
      const free = melds.filter(m => !wild(m)); if (free.length) return free[0];
      const w = melds.filter(wild).map(m => { const l = M[m.rank].length, after = l + m.cards.length; return { m, v: l > 6 ? (out ? 1 : -5) : after > 6 ? 20 : after === 6 ? 4 : after === 5 ? 1 : l ? 0 : 2 }; }).sort((a, b) => b.v - a.v)[0];
      if (w && (w.v >= 20 || (w.v > 0 && (near || w.v > 3 || (this.canastas(pl) && h.length < 8))))) return w.m;
      return this.toss(ms, lvl);
    },
    // The card to let go: not one that the other player can use, nor one wanted here.
    toss(ms, lvl) {
      const d = ms.filter(m => m.kind === 'discard'); if (!d.length) return ms[0]; const pl = d[0].pl, h = this.hands[pl], M = this.melds[pl], T = this.melds[1 - pl], big = this.pile.length, sharp = lvl === 'sharp', seen = this.pile.concat(this.melds.flat(2), h);
      const cost = m => {
        const c = m.card, r = cnaRank(c); if (cnaWild(c)) return 60 + (cnaJoker(c) ? 9 : 0); if (cnaBlack(c)) return big > 5 ? -14 : -3;
        const mine = h.filter(x => !cnaWild(x) && cnaRank(x) === r).length, left = 8 - seen.filter(x => !cnaWild(x) && cnaRank(x) === r).length; let v = (mine === 1 ? 0 : mine === 2 ? 7 : 12) + (M[r].length ? 9 : 0) - cnaPts(c) * 0.15;
        const safe = this.frozen || !this.opened[1 - pl]; if (T[r].length) v += safe ? 3 : 9 + big * 1.6; else v += sharp ? left * (0.7 + big * 0.24) - (this.pile.some(x => cnaRank(x) === r && !cnaWild(x)) ? 1.5 + big * 0.1 : 0) : 0; return v + Math.random() * 0.5;
      };
      return d.map(m => [cost(m), m]).sort((a, b) => a[0] - b[0])[0][1];
    },
  };
