  /* -------------------------------------------------------------------- Puluc
     The Maya running fight of Belize and Guatemala (also bul, or boolik), as
     R. C. Bell gave it from Karl Sapper's account of the Kekchi (1906): a road
     of nine spaces between two houses, five pieces each, four maize kernels
     blackened on one side. Spaces are 1 to 9 from the visitor's house (0) to
     the Scribe's (10). A stack is pieces in a tower, bottom first; the top
     piece's owner moves it. A tower that has taken prisoners turns for home. */
  const PL_P = { 1: 4 / 16, 2: 6 / 16, 3: 4 / 16, 4: 1 / 16, 5: 1 / 16 }; // chances of each throw
  const PULUC = {
    id: 'puluc', name: 'Puluc', dice: true, first: 0, N: 9, PIECES: 5, extraNote: '',
    toggles: [{ id: 'rescue', label: 'Free your own from a tower', default: false }], rescue: false,
    setToggle(id, on) { if (id === 'rescue') this.rescue = !!on; },
    rules: [
      'You have five pale stones in your house, at the left end of the road; the Scribe has five dark ones in its house at the right. The road between is nine spaces. Your pieces run to the right, the Scribe\'s to the left.',
      'Throw four maize kernels, each blackened on one side, and count the black sides: 1 to 4 count as many, and none counts 5. Each throw moves one piece: bring a new one out of your house onto the road, or move one already out.',
      'A piece may jump over any others, but may not land on one of yours.',
      'Land on an enemy piece and you take it prisoner: your piece sits on top of it, and the tower turns round and heads back to your house, taking any piece it lands on as it goes. A tower belongs to whoever is on top, so the enemy can land on it and take the whole tower, freeing their own pieces in it.',
      'A piece that runs off the far end of the road goes home to your house, to come out again. A tower that gets home kills the enemy pieces in it, and yours in it are free again.',
      'With Free your own from a tower on (under Options), as R. C. Bell allows: when a tower of yours holds one of your stones under an enemy one, you may move just the part from that enemy stone up, and leave your stone free on the space.',
      'Kill all five of the Scribe\'s pieces to win. If every piece a side has left is a prisoner in the other\'s towers, with none in its house to come out, it can never move again, and it has lost: the game ends there, without carrying the prisoners home.'
    ],
    source: 'After R. C. Bell, Board and Table Games from Many Civilizations (1960), from Karl Sapper\'s account of the Kekchi Maya (1906). Bell\'s rescue of a piece from the middle of a tower is an option, off unless chosen, so your pieces in a tower go free when it gets home; and after 200 throws each, the side that has killed more pieces wins: those are our choices.',
    init() {
      this.pc = []; // each piece: its owner, and where it is: in its house, out on the road, or dead
      for (const pl of [0, 1]) for (let k = 0; k < this.PIECES; k++) this.pc.push({ pl, at: 'house' });
      this.st = []; this.throws = 0; this.over = null; this.killed = [0, 0];
    },
    top(s) { return s.pcs[s.pcs.length - 1]; },
    owner(s) { return this.pc[this.top(s)].pl; },
    stackAt(pos) { return this.st.find(s => s.pos === pos) || null; },
    stackOf(piece) { return this.st.find(s => this.top(s) === piece) || null; },
    house(pl) { return this.pc.findIndex(p => p.pl === pl && p.at === 'house'); },
    alive(pl) { return this.pc.filter(p => p.pl === pl && p.at !== 'dead').length; },
    trapped(pl) { return this.alive(pl) > 0 && this.house(pl) < 0 && !this.st.some(s => this.owner(s) === pl); },
    // Which way a stack goes: out toward the enemy's house, or (with prisoners) back to its owner's.
    dir(pl, home) { const out = pl ? -1 : 1; return home ? -out : out; },
    entry(pl, v) { return pl ? this.N + 1 - v : v; },
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n || 5 }; },
    rollName(r) { return r.faces.some(f => f) ? String(r.value) : 'no black side: 5'; },
    // Where a tower of pl's may be split to free one of pl's own stones: the highest of them with an enemy stone on it.
    splitAt(s, pl) { for (let i = s.pcs.length - 2; i >= 0; i--) if (this.pc[s.pcs[i]].pl === pl && this.pc[s.pcs[i + 1]].pl !== pl) return i; return -1; },
    // The enemy pieces a move would take.
    prisoners(s) { return s ? s.pcs.length : 0; },
    legal(pl, value) {
      if (this.over) return [];
      const out = [], N = this.N, h = this.house(pl);
      if (h >= 0) {
        const to = this.entry(pl, value), o = this.stackAt(to);
        if (!o || this.owner(o) !== pl) out.push({ pl, kind: 'enter', piece: h, from: pl ? N + 1 : 0, to, cap: o ? o.pcs.length : 0 });
      }
      for (const s of this.st) {
        if (this.owner(s) !== pl) continue;
        const to = s.pos + this.dir(pl, s.home) * value;
        if (to <= 0 || to > N) { out.push({ pl, kind: s.home ? 'home' : 'off', piece: this.top(s), from: s.pos, to: to <= 0 ? 0 : N + 1, cap: 0 }); continue; }
        const o = this.stackAt(to);
        if (o && this.owner(o) === pl) continue;
        out.push({ pl, kind: 'move', piece: this.top(s), from: s.pos, to, cap: o ? o.pcs.length : 0 });
      }
      // Bell's rescue (an option): from a tower of yours, the part above one of your own stones held prisoner
      // moves on by itself, and leaves your stone free on the space with whatever lies under it.
      if (this.rescue) for (const s of this.st) {
        if (this.owner(s) !== pl) continue;
        const i = this.splitAt(s, pl); if (i < 0) continue;
        const to = s.pos + this.dir(pl, true) * value;
        if (to <= 0 || to > N) { out.push({ pl, kind: 'split', piece: s.pcs[i + 1], from: s.pos, to: to <= 0 ? 0 : N + 1, cap: 0, home: true }); continue; }
        const o = this.stackAt(to);
        if (o && this.owner(o) === pl) continue;
        out.push({ pl, kind: 'split', piece: s.pcs[i + 1], from: s.pos, to, cap: o ? o.pcs.length : 0 });
      }
      return out;
    },
    // The spaces a piece passes over, for the table to hop it along.
    steps(m) {
      const out = [], d = m.to > m.from ? 1 : -1;
      for (let p = m.from + d; d > 0 ? p <= m.to : p >= m.to; p += d) out.push(p);
      return out;
    },
    apply(m) {
      const me = m.pl === 0, res = { note: '' }, N = this.N;
      this.throws++;
      let s, freeNote = '';
      if (m.kind === 'enter') { this.pc[m.piece].at = 'board'; s = { pos: m.from, pcs: [m.piece], home: false }; this.st.push(s); }
      else if (m.kind === 'split') { // the part from m.piece up goes on; the stone below it is free where it stands
        const t = this.st.find(x => x.pcs.includes(m.piece)), k = t.pcs.indexOf(m.piece);
        s = { pos: t.pos, pcs: t.pcs.slice(k), home: true };
        t.pcs = t.pcs.slice(0, k); t.home = t.pcs.some(x => this.pc[x].pl !== m.pl);
        this.st.push(s);
        freeNote = me ? 'You free one of your stones from the tower.' : 'The Scribe frees one of its stones from the tower.';
      } else s = this.stackOf(m.piece);
      const kind = m.kind === 'split' ? (m.home ? 'home' : 'move') : m.kind;
      if (kind === 'off' || kind === 'home') {
        this.st.splice(this.st.indexOf(s), 1);
        let dead = 0, freed = 0;
        for (const k of s.pcs) { const p = this.pc[k]; if (p.pl === m.pl) { p.at = 'house'; if (k !== m.piece) freed++; } else { p.at = 'dead'; dead++; } }
        this.killed[m.pl] += dead;
        if (dead) res.note = me ? `Your tower is home: ${dead === 1 ? 'a Scribe\'s piece is' : `${dead} Scribe's pieces are`} killed${freed ? ', and your own pieces in it are free' : ''}.` : `The Scribe's tower is home: ${dead === 1 ? 'one of your pieces is' : `${dead} of your pieces are`} killed${freed ? ', and its own pieces are free' : ''}.`;
        else if (kind === 'off') res.note = me ? 'Your piece runs off the end of the road and goes home to your house.' : 'The Scribe\'s piece runs off the end of the road and goes home.';
      } else {
        const o = this.stackAt(m.to);
        if (o) { // take the tower: this stack sits on top of it, and turns for home
          this.st.splice(this.st.indexOf(o), 1);
          s.pcs = o.pcs.concat(s.pcs); s.home = true;
          const mine = o.pcs.filter(k => this.pc[k].pl === m.pl).length, theirs = o.pcs.length - mine;
          res.caps = [m.to];
          res.note = me ? `You take ${theirs === 1 ? 'a Scribe\'s piece' : `${theirs} Scribe's pieces`} prisoner${mine ? `, and rescue ${mine === 1 ? 'one of yours' : `${mine} of yours`}` : ''}. The tower heads for your house.` : `The Scribe takes ${theirs === 1 ? 'one of your pieces' : `${theirs} of your pieces`} prisoner. Its tower heads home.`;
        }
        s.pos = m.to;
      }
      for (const pl of [0, 1]) if (!this.alive(pl)) this.over = { winner: 1 - pl, text: pl ? 'You have killed every one of the Scribe\'s pieces.' : 'The Scribe has killed every one of your pieces.' };
      // A side whose pieces left are all prisoners in the enemy's towers (none in its house, none on top of a stack) can
      // never move again: those towers will carry them home. No need to play that out; the game ends now.
      for (const pl of [0, 1]) if (!this.over && this.trapped(pl)) this.over = { winner: 1 - pl, text: pl ? 'Every piece the Scribe has left is your prisoner: it can never move again.' : 'Every piece you have left is the Scribe\'s prisoner: you can never move again.' };
      if (freeNote) res.note = (freeNote + ' ' + res.note).trim();
      if (!this.over && this.throws >= 400) {
        const a = this.killed[0], c = this.killed[1];
        this.over = { winner: a > c ? 0 : c > a ? 1 : -1, text: `After 200 throws each you have killed ${a} of the Scribe's pieces and the Scribe ${c} of yours.` };
      }
      return res;
    },
    extra() { return false; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    // The chance the other side can land on a space with its next throw.
    danger(pl, pos) {
      const opp = 1 - pl, h = this.house(opp) >= 0; let p = 0;
      for (const v of [1, 2, 3, 4, 5]) {
        if ((h && this.entry(opp, v) === pos) || this.st.some(s => this.owner(s) === opp && s.pos + this.dir(opp, s.home) * v === pos)) p += PL_P[v];
      }
      return p;
    },
    // What a side's stacks are worth on the road: prisoners count, and a tower near home is nearly safe.
    worth(pl) {
      let v = (this.killed[pl] - this.killed[1 - pl]) * 12;
      for (const s of this.st) {
        const o = this.owner(s), sign = o === pl ? 1 : -1;
        const prisoners = s.pcs.filter(k => this.pc[k].pl !== o).length, ownIn = s.pcs.length - prisoners;
        const toHome = o ? this.N + 1 - s.pos : s.pos; // spaces to its owner's house
        v += sign * (prisoners * (8 - toHome * 0.4) + ownIn * 0.5);
        v -= sign * this.danger(o, s.pos) * (prisoners * 9 + ownIn * 6);
      }
      return v;
    },
    // Sharp looks one throw ahead: for each throw the other side might make, its best answer by the same measure.
    reply(pl) {
      const opp = 1 - pl; let v = 0;
      for (const t of [1, 2, 3, 4, 5]) {
        const ms = this.legal(opp, t);
        if (!ms.length) { v += PL_P[t] * this.worth(pl); continue; }
        let worst = Infinity;
        for (const m of ms) { const was = this.snapshot(); this.apply(m); const w = this.over ? (this.over.winner === pl ? 1000 : -1000) : this.worth(pl); this.restore(was); if (w < worst) worst = w; }
        v += PL_P[t] * worst;
      }
      return v;
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      const lvl = LEVEL.name;
      if (lvl === 'gentle' && Math.random() < 0.4) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        const was = this.snapshot();
        this.apply(m);
        let v = this.over ? (this.over.winner === pl ? 1000 : -1000) : 0;
        if (lvl === 'gentle') v += m.cap * 10 + (m.kind === 'home' ? 8 : 0);
        else if (lvl === 'sharp' && !this.over) v += this.reply(pl);
        else v += this.worth(pl);
        this.restore(was);
        v += Math.random() * pick(3, 0.6, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
    snapshot() { return [this.pc.map(p => Object.assign({}, p)), this.st.map(s => ({ pos: s.pos, pcs: s.pcs.slice(), home: s.home })), this.throws, this.over, this.killed.slice()]; },
    restore(s) { this.pc = s[0].map(p => Object.assign({}, p)); this.st = s[1].map(x => ({ pos: x.pos, pcs: x.pcs.slice(), home: x.home })); this.throws = s[2]; this.over = s[3]; this.killed = s[4].slice(); },
  };
