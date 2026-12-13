  /* ------------------------------------------------------------------- Sungka
   * The mancala of the Philippines (congkak in Malaysia, congklak and dakon in Indonesia): seven holes a side, seven
   * shells in each, and a store (ulo, "head") at each player's left. Sowing goes clockwise: along your row from your
   * right to your left, into your store, then along the Scribe's row and on round, past its store. Holes 0-6 are
   * yours, 0 at your right; 7 is your store; 8-14 the Scribe's, 8 at your left; 15 its store. The hole opposite
   * i is 14 - i. A burnt hole (match play) is -1 and is skipped. */
  const SU7 = 7, SU_N = 16, SU_LOOP = 3000;
  const SUNGKA = {
    id: 'sungka', name: 'Sungka', dice: false,
    followPrompt: 'Choose another of your holes to sow.',
    variants: [{ id: 'round', label: 'One round' }, { id: 'match', label: 'Rounds, with burnt holes' }], variant: 'round', variantLabel: 'Game',
    setVariant(id) { this.variant = id === 'match' ? 'match' : 'round'; },
    first: 0,
    get rules() {
      return [
        'Each of you has seven holes, seven shells in each, and a store at your left. You move first (in the Philippines both players start at once; here you take turns).',
        'Take all the shells from one of your holes and sow them one at a time clockwise: along your row toward your store, into your store, then along the Scribe\'s row, and round again, skipping the Scribe\'s store.',
        'Where the last shell falls decides what happens. In your store: move again. In a hole that already held shells, on either side: pick them all up and sow on from there. In an empty hole of your own: take the shells in the Scribe\'s hole opposite, with your last shell, into your store, and your turn ends. In an empty hole of the Scribe\'s: your turn ends.',
        'When either player has no shells left in their holes, the round ends and the shells still in holes go to the store of the side they are on.',
        this.variant === 'match'
          ? 'Then each of you fills your holes from your store, seven to a hole, from your left; a hole you cannot fill is burnt, and sowing skips it from then on, and the next round goes on in turn. Whoever cannot fill a single hole loses the game; after twelve rounds, the most shells wins.'
          : 'The most shells in store wins. (The match of several rounds, with burnt holes, is under Options.)'
      ];
    },
    source: 'Sungka as Wikipedia gives it: seven holes and seven shells, clockwise sowing into one\'s own store, relay sowing, a move again from the store, the capture from an empty hole of one\'s own, the round\'s end, and later rounds with burnt holes. Taking turns from the start, rather than both players starting at once; the next round going on in turn, rather than the loser starting it; and the limit of twelve rounds in a match are our own.',
    init() { this.p = Array(SU_N).fill(SU7); this.p[7] = 0; this.p[15] = 0; this.round = 1; this.over = null; this.ply = 0; },
    store: pl => (pl === 0 ? 7 : 15),
    mine: (pl, i) => (pl === 0 ? i < 7 : i >= 8 && i < 15),
    side(pl) { let n = 0; for (let k = 0; k < 7; k++) { const v = this.p[pl * 8 + k]; if (v > 0) n += v; } return n; },
    holes(pl) { let n = 0; for (let k = 0; k < 7; k++) if (this.p[pl * 8 + k] >= 0) n++; return n; },
    legal(pl) {
      if (this.over) return [];
      const out = []; for (let k = 0; k < 7; k++) { const i = pl * 8 + k; if (this.p[i] > 0) out.push({ pl, pit: i }); } return out;
    },
    next(at, pl) { do { at = (at + 1) % SU_N; } while (at === this.store(1 - pl) || this.p[at] < 0); return at; },
    apply(m) {
      const p = this.p, pl = m.pl, me = pl === 0, trace = [], S = this.store(pl);
      let at = m.pit, n = p[at], guard = 0, again = false, caps = 0, note = '';
      p[at] = 0; trace.push([at, 0]);
      for (;;) {
        while (n) { at = this.next(at, pl); p[at]++; n--; trace.push([at, p[at]]); }
        if (at === S) { again = true; break; }
        if (p[at] > 1 && ++guard < SU_LOOP) { n = p[at]; p[at] = 0; trace.push([at, 0]); continue; } // relay: sow on
        if (this.mine(pl, at) && p[at] === 1) { // an empty hole of one's own: take the hole opposite
          const opp = 14 - at, got = p[opp] > 0 ? p[opp] : 0;
          caps = got + 1; p[S] += caps; p[at] = 0; if (got) { p[opp] = 0; trace.push([opp, 0]); } trace.push([at, 0], [S, p[S]]);
          if (got) note = me ? `You take ${got} shells from the Scribe's hole.` : `The Scribe takes ${got} of your shells.`;
        }
        break;
      }
      this.ply++;
      if (!this.side(0) || !this.side(1)) { const n2 = this.endRound(trace); again = false; note = (note ? note + ' ' : '') + n2; }
      else if (again) {
        if (!this.side(pl)) again = false;
        else note = (note ? note + ' ' : '') + (me ? 'Your last shell lands in your store: move again.' : 'The Scribe\'s last shell lands in its store, and it moves again.');
      }
      const r = { trace, note, again, caps: caps > 1 ? [1] : [] };
      if (again && pl === 0) r.followUp = this.legal(0);
      return r;
    },
    // The shells left in holes go to their own side's store; then the round (or the game) is decided.
    endRound(trace) {
      for (const q of [0, 1]) {
        let rest = 0; for (let k = 0; k < 7; k++) { const i = q * 8 + k; if (this.p[i] > 0) { rest += this.p[i]; this.p[i] = 0; trace.push([i, 0]); } }
        if (rest) { this.p[this.store(q)] += rest; trace.push([this.store(q), this.p[this.store(q)]]); }
      }
      const a = this.p[7], b = this.p[15], w = a > b ? 0 : b > a ? 1 : -1;
      if (this.variant !== 'match' || a < SU7 || b < SU7 || this.round >= 12) {
        const text = this.variant === 'match' ? (a < SU7 || b < SU7 ? `${a < SU7 ? 'You' : 'The Scribe'} cannot fill a single hole. Stores: you ${a}, the Scribe ${b}.` : `Twelve rounds played. Stores: you ${a}, the Scribe ${b}.`) : `Stores: you ${a}, the Scribe ${b}.`;
        this.over = { winner: w, text };
        return '';
      }
      const done = `Round ${this.round} is over: you ${a}, the Scribe ${b}. `;
      return done + this.refill(trace);
    },
    // Match play: fill the holes from the store, seven to a hole from the owner's left; the rest are burnt.
    refill(trace) {
      for (const q of [0, 1]) {
        const order = q === 0 ? [6, 5, 4, 3, 2, 1, 0] : [14, 13, 12, 11, 10, 9, 8], S = this.store(q);
        for (const i of order) {
          if (this.p[S] >= SU7) { this.p[S] -= SU7; this.p[i] = SU7; trace.push([S, this.p[S]], [i, SU7]); }
          else this.p[i] = -1;
        }
      }
      this.round++;
      const burnt = [7 - this.holes(0), 7 - this.holes(1)];
      return `Round ${this.round}: the holes are filled again from the stores.${burnt[0] ? ` ${burnt[0]} of yours ${burnt[0] === 1 ? 'is' : 'are'} burnt.` : ''}${burnt[1] ? ` ${burnt[1]} of the Scribe's ${burnt[1] === 1 ? 'is' : 'are'} burnt.` : ''}`;
    },
    result() { return this.over; },
    snapshot() { return [this.p.slice(), this.over, this.ply, this.round]; },
    restore(s) { this.p = s[0].slice(); [, this.over, this.ply, this.round] = s; },
    turns(pl) {
      const out = [], rec = (prefix, depth) => {
        for (const m of this.legal(pl)) {
          const s = this.snapshot(), r = this.apply(m);
          if (r.again && depth < 6 && this.legal(pl).length) rec(prefix.concat([m]), depth + 1);
          else out.push(prefix.concat([m]));
          this.restore(s);
        }
      };
      rec([], 0);
      return out.length ? out : [[]];
    },
    terminal(pl, depth) {
      if (this.over) return this.over.winner === pl ? 1000 + depth : this.over.winner === -1 ? 0 : -1000 - depth;
      return null;
    },
    evaluate(pl) { return this.p[this.store(pl)] - this.p[this.store(1 - pl)] + 0.3 * (this.side(pl) - this.side(1 - pl)); },
    aiPlan(pl, depth) { return bestPlan(this, pl, depth, 7); },
  };
