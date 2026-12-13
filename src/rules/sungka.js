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
        'Each of you has seven holes, seven shells in each, and a store at your left. Both of you start at once: each chooses a hole to scoop without seeing the other\'s, and the two scoops are sown together, a shell each in turn. Whoever finishes sowing first moves next (if you finish together, a toss decides); then you take turns.',
        'Take all the shells from one of your holes and sow them one at a time clockwise: along your row toward your store, into your store, then along the Scribe\'s row, and round again, skipping the Scribe\'s store.',
        'Where the last shell falls decides what happens. In your store: move again. In a hole that already held shells, on either side: pick them all up and sow on from there. In an empty hole of your own: take the shells in the Scribe\'s hole opposite, with your last shell, into your store, and your turn ends. In an empty hole of the Scribe\'s: your turn ends.',
        'When either player has no shells left in their holes, the round ends and the shells still in holes go to the store of the side they are on.',
        this.variant === 'match'
          ? 'Then each of you fills your holes from your store, seven to a hole, from your left; a hole you cannot fill is burnt, and sowing skips it from then on. The next round opens as the first did, both at once. Whoever cannot fill a single hole loses the game; after twelve rounds, the most shells wins.'
          : 'The most shells in store wins. (The match of several rounds, with burnt holes, is under Options.)'
      ];
    },
    source: 'Sungka as Wikipedia gives it: seven holes and seven shells, clockwise sowing into one\'s own store, relay sowing, a move again from the store, the capture from an empty hole of one\'s own, the round\'s end, and later rounds with burnt holes. The opening played at once and the first to finish moving next are from Mancala World. Choosing unseen (in person a player may start a moment late to answer the other), sowing the two scoops a shell each in turn, a toss for a dead heat, a last shell in the store ending the opening sowing without another move, every round opening the same way rather than the loser starting it, and the limit of twelve rounds in a match are our own.',
    init() { this.p = Array(SU_N).fill(SU7); this.p[7] = 0; this.p[15] = 0; this.round = 1; this.over = null; this.ply = 0; this.startOpening(); },
    // Each side's holes it may open from, kept apart (online, the other side's are hidden, so a hole chosen is
    // not given away); the two holes opened last are kept, open to both, as opened.
    startOpening() { this.opening = true; this.openPick = null; this.opened = null; this.opts = [0, 1].map(q => this.legal(q).map(m => m.pit)); },
    store: pl => (pl === 0 ? 7 : 15),
    mine: (pl, i) => (pl === 0 ? i < 7 : i >= 8 && i < 15),
    side(pl) { let n = 0; for (let k = 0; k < 7; k++) { const v = this.p[pl * 8 + k]; if (v > 0) n += v; } return n; },
    holes(pl) { let n = 0; for (let k = 0; k < 7; k++) if (this.p[pl * 8 + k] >= 0) n++; return n; },
    legal(pl) {
      if (this.over) return [];
      if (this.opening && this.openPick && this.openPick.pl === pl) return [];
      const out = []; for (let k = 0; k < 7; k++) { const i = pl * 8 + k; if (this.p[i] > 0) out.push(this.opening ? { pl, pit: i, open: true } : { pl, pit: i }); } return out;
    },
    next(at, pl) { do { at = (at + 1) % SU_N; } while (at === this.store(1 - pl) || this.p[at] < 0); return at; },
    // A hole's number as its owner counts it, from their left.
    holeNo: i => (i < 7 ? 7 - i : 15 - i),
    cardName(i) { return i >= 0 ? `hole ${this.holeNo(i)}` : ''; }, // the online view treats the holes chosen in the opening as cards
    apply(m) {
      if (this.opening) return this.openMove(m);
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
    // The opening, as in the Philippines both players start at once: each chooses a hole unseen by the other (the
    // first choice is kept secret, and the Scribe chooses without looking), and the two scoops are sown together, a
    // shell each in turn. A last shell in a full hole sows on, in an empty hole of one's own takes the hole opposite,
    // and anywhere else (one's store included) ends that player's sowing. Whoever finishes first moves next; a
    // dead heat goes by a toss, made here from the two holes. Trace entries carry whose hand moves the shell.
    openMove(m) {
      const p = this.p, pl = m.pl;
      if (!this.openPick || this.openPick.pl === pl) {
        this.openPick = { pl, pit: m.pit }; this.ply++;
        if (this.opts) this.opts[pl] = this.opts[pl].filter(v => v !== m.pit);
        return { trace: [], again: false, caps: [], note: pl === 0 ? 'You have chosen your hole. Now the Scribe chooses its own, unseen.' : 'The Scribe has chosen its hole, unseen. Choose yours, and you both sow at once.' };
      }
      const picks = []; picks[this.openPick.pl] = this.openPick.pit; picks[pl] = m.pit;
      this.openPick = null; this.opening = false; this.opts = null; this.opened = [picks[0], picks[1]];
      const trace = [], st = [0, 1].map(q => ({ at: picks[q], hand: p[picks[q]], end: 0, got: 0 }));
      for (const q of [0, 1]) { p[picks[q]] = 0; trace.push([picks[q], 0, q]); }
      let tick = 0;
      while ((!st[0].end || !st[1].end) && tick < SU_LOOP) {
        tick++;
        for (const q of [0, 1]) {
          const s = st[q]; if (s.end) continue;
          s.at = this.next(s.at, q); p[s.at]++; s.hand--; trace.push([s.at, p[s.at], q]);
          if (s.hand) continue;
          if (s.at !== this.store(q) && p[s.at] > 1) { s.hand = p[s.at]; p[s.at] = 0; trace.push([s.at, 0, q]); continue; }
          if (this.mine(q, s.at) && p[s.at] === 1) {
            const opp = 14 - s.at, S = this.store(q); s.got = p[opp] > 0 ? p[opp] : 0;
            p[S] += s.got + 1; p[s.at] = 0; if (s.got) { p[opp] = 0; trace.push([opp, 0, q]); } trace.push([s.at, 0, q], [S, p[S], q]);
          }
          s.end = tick;
        }
      }
      for (const q of [0, 1]) if (!st[q].end) st[q].end = tick + 1;
      const next = st[0].end === st[1].end ? (picks[0] * 5 + picks[1] * 3 + this.round) % 2 : st[0].end < st[1].end ? 0 : 1;
      this.ply++;
      let note = `You open from your hole ${this.holeNo(picks[0])} and the Scribe from its hole ${this.holeNo(picks[1])}, sowing at once. ${st[0].end === st[1].end ? `You finish together, and the toss goes to ${next === 0 ? 'you' : 'the Scribe'}.` : next === 0 ? 'You finish first and move next.' : 'The Scribe finishes first and moves next.'}`;
      if (st[0].got) note += ` You take ${st[0].got} shells from the Scribe's hole.`;
      if (st[1].got) note += ` The Scribe takes ${st[1].got} of your shells.`;
      let again = next === pl;
      if (!this.side(0) || !this.side(1)) { note += ' ' + this.endRound(trace); again = false; }
      const r = { trace, note, again, caps: st[0].got || st[1].got ? [1] : [] };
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
      this.round++; this.startOpening();
      const burnt = [7 - this.holes(0), 7 - this.holes(1)];
      return `Round ${this.round}: the holes are filled again from the stores.${burnt[0] ? ` ${burnt[0]} of yours ${burnt[0] === 1 ? 'is' : 'are'} burnt.` : ''}${burnt[1] ? ` ${burnt[1]} of the Scribe's ${burnt[1] === 1 ? 'is' : 'are'} burnt.` : ''}`;
    },
    result() { return this.over; },
    snapshot() { return [this.p.slice(), this.over, this.ply, this.round, this.opening, this.openPick, this.opts && this.opts.map(o => o.slice()), this.opened]; },
    restore(s) { this.p = s[0].slice(); [, this.over, this.ply, this.round, this.opening, this.openPick] = s; this.opts = s[6] && s[6].map(o => o.slice()); this.opened = s[7]; },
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
    aiPlan(pl, depth) {
      if (!this.opening) return bestPlan(this, pl, depth, 7);
      // The hole is chosen blind; if it is the second choice and the Scribe finishes first, its turn goes on.
      const m = this.openChoice(pl), keep = this.snapshot(), r = this.apply(Object.assign({}, m));
      const more = r.again && !this.over ? bestPlan(this, pl, depth, 7) : [];
      this.restore(keep);
      return [m].concat(more);
    },
    // The opening, chosen without looking at the other side's hole: each of its holes is tried against every hole
    // the other side might open from, scoring the shells banked and, most of all, who moves next (the player who
    // moves next can often bank a great many in one turn). Gentle picks any; Fair and Sharp pick among the best,
    // at random, so their opening cannot be learnt.
    openChoice(pl) {
      const mine = this.legal(pl); if (!mine.length) return null;
      if (LEVEL.name === 'gentle') return mine[(Math.random() * mine.length) | 0];
      const theirs = [0, 1, 2, 3, 4, 5, 6].map(k => (1 - pl) * 8 + k).filter(i => this.p[i] > 0), keep = this.snapshot();
      const score = mine.map(m => {
        let t = 0;
        for (const j of theirs) {
          this.restore(keep); this.openPick = { pl: 1 - pl, pit: j }; this.opts = null;
          const r = this.apply(Object.assign({}, m)), next = r.again ? pl : 1 - pl;
          t += this.p[this.store(pl)] - this.p[this.store(1 - pl)] + (this.over ? (this.over.winner === pl ? 60 : this.over.winner === -1 ? 0 : -60) : next === pl ? 25 : -25);
        }
        return t / Math.max(1, theirs.length);
      });
      this.restore(keep);
      const best = Math.max(...score), near = mine.filter((m, k) => score[k] >= best - (LEVEL.name === 'sharp' ? 2 : 4));
      return near[(Math.random() * near.length) | 0];
    },
  };
