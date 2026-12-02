  /* --------------------------------------------------------------- Zohn Ahl
   * The Kiowa stave game, as Stewart Culin recorded it (1898, 1907): forty stones laid in a circle on a blanket,
   * in four tens, with a creek across the circle at two opposite gaps and a dry branch at the other two. Each
   * side's awl (a counter) starts at the same creek and runs round the circle the other way: yours counter-
   * clockwise, the Scribe's clockwise. A side counts the stones from 1 to 40 along its own way round, so its 20 is
   * the near bank of the far creek and its 40 the near bank of the creek it started from; the other side's 20 is
   * the far bank, and safe. Stone k on your count is stone 41 - k on the Scribe's.
   *
   * The four staves: flat (marked) side up or round side up; the fourth, the sahe, is marked in green. */
  const ZA_N = 40;
  // The throw: the number of flat sides up, and whether the sahe is one of them.
  const zaCount = f => {
    const n = f.reduce((a, b) => a + b, 0), sahe = !!f[3];
    if (sahe) return n === 1 ? { value: 1, again: true } : n === 2 ? { value: 2, again: false } : n === 3 ? { value: 3, again: true } : { value: 6, again: true };
    return n === 0 ? { value: 10, again: true } : { value: n, again: false };
  };
  const ZOHNAHL = {
    ...PLAYERS,
    id: 'zohnahl', name: 'Zohn Ahl', dice: true, first: 0, N: 1, autoMove: true, sides: ['red', 'blue'],
    variants: [{ id: '4', label: '8 counters' }, { id: '8', label: '16 counters' }], variant: '4', variantLabel: 'Game',
    setVariant(id) { this.variant = id === '8' ? '8' : '4'; },
    rules: [
      'Forty stones lie in a circle, in four tens. A creek runs across the circle at two opposite gaps; the other two gaps are dry branches, and mean nothing. Both awls start beside the same creek: yours goes round to the left, the Scribe\'s to the right. Each side starts with half the counters.',
      'Throw the four staves and count the flat, marked sides that land up: none counts 10, and one, two or three count as many. The fourth stave, the sahe, is marked in green: with it among the flat sides, one counts 1, two count 2, three count 3 and all four count 6. A throw of 10, 6, or a 1 or 3 with the sahe earns another throw.',
      'Move your awl that many stones. Land on your 20th stone, at the near bank of the far creek, and you fall in: your awl goes back to the start and you give the other side a counter. The same if you land on your 40th stone, at the creek you started from. (The far bank, the other side\'s 20th, is safe.)',
      'Land on the stone where the other side\'s awl stands and you whip it: it goes back to the start, and they give you a counter.',
      'Go right round, past your 40th stone, and the other side gives you a counter; go on round with the rest of your throw.',
      'Win all the counters to win the game.'
    ],
    source: 'Zohn Ahl as Stewart Culin described it in Games of the North American Indians (1907), after Wikipedia: the board, the staves and their counts, falling in, whipping and the counters. How many counters there are was not fixed; the hall plays with eight or sixteen. Two players only (the Kiowa also played in teams).',
    init() { this.n = 2; this.pos = [[1], [1]]; const k = +this.variant; this.cnt = [k, k]; this.over = null; this.lastThrow = null; },
    // A side's stone k, as the stone it is on the other side's count.
    across: k => ZA_N + 1 - k,
    roll() { const f = [0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const t = zaCount(f); return { faces: f, value: t.value, again: t.again }; },
    rollName(r) { return `${r.value}${r.faces[3] ? ', with the sahe' : ''}`; },
    plan(pl, roll) {
      const from = this.pos[pl][0], v = roll.value, o = 1 - pl, you = this.who(pl), notes = [], path = [];
      let to = from + v, gain = 0, lose = 0, whip = false;
      for (let k = from + 1; k <= from + v; k++) path.push(((k - 1) % ZA_N) + 1);
      if (to > ZA_N) { to -= ZA_N; gain = 1; notes.push(`${you} ${this.v(pl, 'go', 'goes')} right round, and ${this.whom(o)} ${this.v(o, 'give', 'gives')} ${this.whom(pl).replace(/^you$/, 'you')} a counter.`); }
      if (to === 20 || to === ZA_N) {
        lose = 1; notes.push(to === 20 ? `${you} ${this.v(pl, 'fall', 'falls')} into the creek at the 20th stone, ${this.v(pl, 'go', 'goes')} back to the start and ${this.v(pl, 'give', 'gives')} up a counter.` : `${you} ${this.v(pl, 'fall', 'falls')} into the creek at the 40th stone, ${this.v(pl, 'go', 'goes')} back to the start and ${this.v(pl, 'give', 'gives')} up a counter.`);
        path.push(1); to = 1;
      } else if (this.across(this.pos[o][0]) === to) {
        whip = true; notes.push(`${you} ${this.v(pl, 'whip', 'whips')} ${this.whom(o) === 'you' ? 'your' : this.whose(o, true)} awl back to the start, and ${this.whom(o)} ${this.v(o, 'give', 'gives')} up a counter.`);
      }
      return { pl, i: 0, from, to, path, gain, lose, whip, again: !!roll.again, faces: roll.faces.slice(), notes };
    },
    legal(pl, value, roll) { return this.over ? [] : [this.plan(pl, roll || { faces: [0, 0, 0, 0], value, again: false })]; },
    steps(m) { return m.path; },
    apply(m) {
      const pl = m.pl, o = 1 - pl, moved = [];
      this.pos[pl][0] = m.to;
      const take = (a, b, n) => { const k = Math.min(n, this.cnt[b]); this.cnt[b] -= k; this.cnt[a] += k; };
      if (m.gain) take(pl, o, 1);
      if (m.lose) take(o, pl, 1);
      if (m.whip) { this.pos[o][0] = 1; take(pl, o, 1); moved.push({ pl: o, i: 0 }); }
      this.lastThrow = { pl, value: m.to };
      const loser = [0, 1].find(s => this.cnt[s] === 0);
      if (loser !== undefined) this.over = { winner: 1 - loser, text: `${this.who(1 - loser)} ${this.v(1 - loser, 'win', 'wins')} every counter.` };
      let note = m.notes.join(' ');
      if (note) note += ` Counters: ${this.who(0) === 'You' ? 'you' : this.who(0)} ${this.cnt[0]}, ${this.whom(1)} ${this.cnt[1]}.`;
      return { moved, note };
    },
    extra(m) { return !this.over && !!m.again; },
    extraNote: 'Throw again.',
    done() { return !!this.over; },
    final() { return this.over; },
    home(pl) { return this.cnt[pl]; },
    // Nothing to choose: the awl goes where the throw takes it.
    aiPlan(pl, moves) { return [moves[0]]; },
  };
