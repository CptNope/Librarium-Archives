  /* -------------------------------------------------------------------- Dara
   * The West African game of threes (dara, doki, dili, derrah), on five rows of six hollows: cell r * 6 + c, row 0
   * nearest you. Twelve pieces each are placed one at a time, then moved one step along a row or column. A move
   * that makes exactly three of your pieces in a row (never four) takes one enemy piece. You play first. */
  const DR_R = 5, DR_C = 6, DR_N = DR_R * DR_C, DR_HAND = 12, DR_CAP = 120;
  const DR_ADJ = Array.from({ length: DR_N }, (_, i) => {
    const r = (i / DR_C) | 0, c = i % DR_C, out = [];
    if (r > 0) out.push(i - DR_C); if (r < DR_R - 1) out.push(i + DR_C); if (c > 0) out.push(i - 1); if (c < DR_C - 1) out.push(i + 1);
    return out;
  });
  const DARA = {
    id: 'dara', name: 'Dara', dice: false, first: 0,
    toggles: [{ id: 'nodrop', label: 'No threes while placing', default: false }], noDrop: false,
    setToggle(id, on) { if (id === 'nodrop') this.noDrop = !!on; },
    followPrompt: 'Pick one of the Scribe\'s pieces to take.',
    get rules() {
      return [
        'The board has five rows of six hollows. You have twelve nuts and the Scribe twelve sticks. You play first.',
        `First, take turns placing your pieces in empty hollows, one at a time, until all twenty-four are down. ${this.noDrop ? 'You may not make three in a row while placing (as in Niger).' : 'Rows of three made while placing take nothing.'}`,
        'Then take turns moving one piece a step along a row or a column (never diagonally) into an empty hollow.',
        'A move that makes three of your pieces in a row, along a row or a column, takes one of the Scribe\'s pieces: pick any that is not itself in a row of three (if all are, any). Making two rows at once still takes only one.',
        'Never more than three: no placing or move may make four or more of your pieces in a row.',
        'A player who has only two pieces left, and so can never make three again, loses; so does a player with no move. After sixty moves each without a capture, the game is drawn.'
      ];
    },
    source: 'Dara as the Dakarkari of Nigeria and the Zarma of Niger play it, as Wikipedia and the Ludii game database give it: a board of five by six, twelve pieces each, threes in placing that take nothing, exactly three to take, and one piece taken for a move. The Niger rule against threes while placing is under Options. The draw after sixty moves each without a capture, and the loss for a player with no move, are our house rules.',
    init() { this.b = new Int8Array(DR_N); this.hand = [DR_HAND, DR_HAND]; this.quiet = 0; this.taken = [0, 0]; },
    onBoard(pl) { let n = 0; for (const v of this.b) if (v === pl + 1) n++; return n; },
    count(pl) { return this.hand[pl] + this.onBoard(pl); },
    // (Cells hold 0 when empty, or the owner's seat + 1.) The run of pl's pieces through cell i, along its row (dir 1) or column (dir DR_C), counting i as pl's.
    run(i, pl, dir) {
      const r = (i / DR_C) | 0, c = i % DR_C, b = this.b, v = pl + 1; let n = 1;
      if (dir === 1) { for (let k = c - 1; k >= 0 && b[r * DR_C + k] === v; k--) n++; for (let k = c + 1; k < DR_C && b[r * DR_C + k] === v; k++) n++; }
      else { for (let k = r - 1; k >= 0 && b[k * DR_C + c] === v; k--) n++; for (let k = r + 1; k < DR_R && b[k * DR_C + c] === v; k++) n++; }
      return n;
    },
    // Rows of three that a piece of pl standing at i would be in (0, 1 or 2), or -1 if it would make four.
    lines(i, pl) { const h = this.run(i, pl, 1), v = this.run(i, pl, DR_C); if (h > 3 || v > 3) return -1; return (h === 3 ? 1 : 0) + (v === 3 ? 1 : 0); },
    inThree(i) { const pl = this.b[i] - 1; return pl >= 0 && (this.run(i, pl, 1) === 3 || this.run(i, pl, DR_C) === 3); },
    legal(pl) {
      const b = this.b, out = [];
      if (this.hand[pl] > 0) {
        for (let i = 0; i < DR_N; i++) { if (b[i]) continue; const l = this.lines(i, pl); if (l < 0 || (l > 0 && this.noDrop)) continue; out.push({ type: 'place', pl, to: i }); }
        // (Should no hollow be allowed, which the board can hardly come to, any empty one will do.)
        if (!out.length) for (let i = 0; i < DR_N; i++) if (!b[i]) out.push({ type: 'place', pl, to: i });
        return out;
      }
      for (let i = 0; i < DR_N; i++) {
        if (b[i] !== pl + 1) continue;
        for (const j of DR_ADJ[i]) {
          if (b[j]) continue;
          b[i] = 0; const l = this.lines(j, pl); b[i] = pl + 1;
          if (l >= 0) out.push({ type: 'move', pl, from: i, to: j, three: l > 0 });
        }
      }
      return out;
    },
    removals(pl) {
      const opp = 1 - pl, pts = [];
      for (let i = 0; i < DR_N; i++) if (this.b[i] === opp + 1) pts.push(i);
      const free = pts.filter(i => !this.inThree(i));
      return (free.length ? free : pts).map(i => ({ type: 'remove', pl, at: i }));
    },
    apply(m) {
      const b = this.b, me = m.pl === 0;
      if (m.type === 'remove') {
        b[m.at] = 0; this.quiet = 0; this.taken[m.pl]++;
        return { note: me ? 'You take one of the Scribe\'s sticks.' : 'The Scribe takes one of your nuts.', caps: [m.at] };
      }
      if (m.type === 'place') {
        b[m.to] = m.pl + 1; this.hand[m.pl]--;
        if (!this.hand[0] && !this.hand[1]) return { note: 'All twenty-four pieces are down. Now pieces move, one step along a row or column.' };
        return { note: '' };
      }
      b[m.from] = 0; b[m.to] = m.pl + 1; this.quiet++;
      if (this.lines(m.to, m.pl) > 0) {
        const f = this.removals(m.pl);
        if (f.length) return { note: me ? 'Three in a row.' : 'The Scribe makes three in a row.', followUp: f };
      }
      return { note: '' };
    },
    result(pl) {
      if (this.hand[0] || this.hand[1]) return null;
      for (const p of [0, 1]) if (this.onBoard(p) < 3) return { winner: 1 - p, text: p === 0 ? 'You are down to two nuts and can never make three again.' : 'The Scribe is down to two sticks and can never make three again.' };
      if (!this.legal(pl).length) return { winner: 1 - pl, text: pl === 0 ? 'You have no move left.' : 'The Scribe has no move left.' };
      if (this.quiet >= DR_CAP) return { winner: -1, text: 'Sixty moves each without a capture. The game is drawn.' };
      return null;
    },
    snapshot() { return [this.b.slice(), this.hand.slice(), this.quiet, this.taken.slice()]; },
    restore(s) { this.b = s[0].slice(); this.hand = s[1].slice(); this.quiet = s[2]; this.taken = s[3].slice(); },
    turns(pl) {
      const out = [];
      for (const m of this.legal(pl)) {
        if (m.type === 'move' && m.three) {
          const s = this.snapshot(); const r = this.apply(m); this.restore(s);
          if (r.followUp) { for (const f of r.followUp) out.push([m, f]); continue; }
        }
        out.push([m]);
      }
      return out.sort((a, b) => b.length - a.length); // captures first, so alpha-beta prunes more
    },
    terminal(pl, depth) {
      const r = this.result(pl);
      if (!r) return null;
      return r.winner === -1 ? 0 : r.winner === pl ? 1000 + depth : -1000 - depth;
    },
    // Threats: empty hollows where a piece of pl would make exactly three and that one of pl's pieces, not part
    // of that row, can step into (or, while placing, simply reach).
    threats(pl) {
      const b = this.b; let n = 0;
      for (let i = 0; i < DR_N; i++) {
        if (b[i]) continue;
        if (this.lines(i, pl) <= 0) continue;
        if (this.hand[pl] > 0) { n += 0.5; continue; }
        for (const j of DR_ADJ[i]) {
          if (b[j] !== pl + 1) continue;
          b[j] = 0; const l = this.lines(i, pl); b[j] = pl + 1;
          if (l > 0) { n++; break; }
        }
      }
      return n;
    },
    evaluate(pl) {
      const opp = 1 - pl;
      let s = (this.count(pl) - this.count(opp)) * 20 + (this.threats(pl) - this.threats(opp)) * 4;
      if (!this.hand[0] && !this.hand[1]) s += (this.legal(pl).length - this.legal(opp).length) * 0.3;
      else { // while placing: pieces in pairs, ready to make threes later
        for (let i = 0; i < DR_N; i++) { const v = this.b[i]; if (!v) continue; for (const j of DR_ADJ[i]) if (this.b[j] === v) s += v === pl + 1 ? 0.3 : -0.3; }
      }
      return s;
    },
    aiPlan(pl, depth) {
      if (LEVEL.name === 'gentle' && Math.random() < 0.3) { const ts = this.turns(pl); return ts[(Math.random() * ts.length) | 0]; }
      return bestPlan(this, pl, depth, this.hand[pl] > 0 ? 3 : 5);
    },
  };
