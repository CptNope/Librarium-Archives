  /* ---------------------------------------------------------------- Patolli
     A common modern reconstruction from Diego Durán's account: 52 houses in
     an X, six markers a side, five beans, and treasures staked. Houses are
     numbered round the circuit from the visitor's start; the Scribe starts
     opposite, at 26. Every 13th house (0, 13, 26, 39) is one of the four
     centre houses; within each arm, houses 6 and 7 are the tips and 4 and 9
     the dark houses. */
  const PT_N = 52, PT_MARKERS = 6, PT_TREASURE = 6, PT_LIMIT = 300;
  const PT_KIND = h => { const a = h % 13; return a === 0 ? 'centre' : a === 6 || a === 7 ? 'tip' : a === 4 || a === 9 ? 'dark' : ''; };
  const PATOLLI = {
    ...PLAYERS, maxPlayers: 4, COLOURS: ['Red', 'Blue', 'Green', 'Yellow'],
    id: 'patolli', name: 'Patolli', dice: true, first: 0, START: [0, 26], KIND: PT_KIND, extraNote: '',
    rules: [
      'This is a modern reconstruction. Spanish writers such as Diego Durán describe the mat, the beans, the six markers and the stakes, but not every rule; the table follows the reconstruction most often given today.',
      'You have six red markers and six treasures; the Scribe has six blue markers and six treasures. Throw five beans and count the marked sides: 1 to 4 move that many houses, all five move 10, and none means you pay a treasure as an offering to the god Macuilxochitl.',
      'A throw of 1 may put a new marker on your starting house, in the centre. Markers run clockwise round all 52 houses and leave the mat on reaching the last house by an exact throw.',
      'A marker may not land on an occupied house, except in the four centre houses: land on an enemy marker there and it goes back to its owner, who pays you a treasure.',
      'Landing on one of the dark houses costs you a treasure, paid to the other player. Landing on a red tip at the end of an arm earns another throw. Each marker that completes the circuit earns a treasure from the other player.',
      'When one player has brought all six markers round, that player also takes the offerings and a last treasure, and whoever holds more treasures wins. A player who cannot pay loses at once.',
      'Three or four can play, each from a centre house of their own (choose how many in Options). Then a dark house pays into the offerings, a completed circuit earns a treasure from every other player, and a player who cannot pay is out: the rest play on.'
    ],
    source: 'A modern reconstruction, following the rules most often given today from Diego Durán\'s 16th-century account and the Aztec codices. Treasure paid for a completed circuit, the 150-throw limit and deciding the game on treasure after one round are our choices.',
    init() {
      this.n = this.playerCount(); this.colours = this.COLOURS.slice(0, this.n);
      this.START = this.n === 2 ? [0, 26] : [0, 13, 26, 39].slice(0, this.n); // each seat enters at a centre house of its own
      this.pos = this.seatList().map(() => Array(PT_MARKERS).fill(-1)); this.treasure = this.seatList().map(() => PT_TREASURE);
      this.out = this.seatList().map(() => false); this.pot = 0; this.throws = 0; this.over = null;
    },
    isOut(pl) { return !!(this.out && this.out[pl]); }, // could not pay, at a table for more than two
    rivals(pl) { return this.others(pl).filter(s => !this.isOut(s)); },
    roll() { const f = [0, 0, 0, 0, 0].map(() => (Math.random() < 0.5 ? 1 : 0)); const n = f.reduce((a, b) => a + b, 0); return { faces: f, value: n === 5 ? 10 : n }; },
    rollName(r) { const n = r.faces.reduce((a, b) => a + b, 0); return n === 0 ? 'no marked beans' : n === 5 ? 'all five marked: 10' : `${n}`; },
    house(pl, rel) { return (this.START[pl] + rel) % PT_N; },
    at(h) { for (const pl of this.seatList()) for (let k = 0; k < PT_MARKERS; k++) { const r = this.pos[pl][k]; if (r >= 0 && r < PT_N - 1 && this.house(pl, r) === h) return [pl, k]; } return null; },
    home(pl) { return this.pos[pl].filter(r => r >= PT_N - 1).length; },
    legal(pl, value) {
      if (this.over) return [];
      if (value === 0) return [{ pl, offering: true, label: 'Pay the offering' }];
      const out = []; let entered = false;
      this.pos[pl].forEach((r, k) => {
        let to;
        if (r < 0) { if (value !== 1 || entered) return; to = 0; }
        else if (r >= PT_N - 1) return;
        else { to = r + value; if (to > PT_N - 1) return; }
        const h = this.house(pl, to), o = to === PT_N - 1 ? null : this.at(h);
        if (o && (o[0] === pl || PT_KIND(h) !== 'centre')) return;
        if (r < 0) entered = true;
        out.push({ pl, k, from: r, to, house: h, cap: o ? 1 : 0, enter: r < 0, off: to === PT_N - 1 });
      });
      return out;
    },
    steps(m) { const s = []; for (let r = Math.max(0, m.from + 1); r <= m.to; r++) s.push(this.house(m.pl, r)); if (m.enter) s.splice(0, s.length, this.house(m.pl, 0)); return s; },
    pay(from, to, words) {
      if (this.treasure[from] <= 0) {
        if (this.n > 2) { // out of the game: its markers leave the mat, and the rest play on
          this.out[from] = true; this.pos[from].fill(-1); this.broke = (this.broke || []).concat(from);
          const left = this.seatList().filter(s => !this.isOut(s));
          if (left.length === 1) this.over = { winner: left[0], text: `${this.who(from)} ${this.v(from, 'have', 'has')} no treasure left to pay with. ${this.who(left[0])} ${this.v(left[0], 'are', 'is')} the last player left.` };
          return false;
        }
        this.over = { winner: 1 - from, text: from === 0 ? 'You have no treasure left to pay with, and lose the game.' : 'The Scribe has no treasure left to pay with: you win.' }; return false;
      }
      this.treasure[from]--; if (to === 'pot') this.pot++; else this.treasure[to]++;
      return true;
    },
    apply(m) {
      const pl = m.pl, me = pl === 0, opp = 1 - pl, notes = [], res = { note: '' }, many = !!this.names, who = this.who(pl);
      this.throws++;
      this.again = false; this.broke = [];
      const broke = r => { // at a table for more than two, the players who could not pay are named, and leave
        for (const s of this.broke) notes.push(`${this.who(s)} cannot pay, and ${this.v(s, 'are', 'is')} out of the game.`);
        r.broke = this.broke.slice(); r.note = notes.filter(Boolean).join(' '); return this.finishCheck(r);
      };
      if (m.offering) {
        notes.push(many ? `${who} ${this.v(pl, 'throw')} no marked beans and ${this.v(pl, 'pay')} an offering.` : me ? 'No marked beans: you pay a treasure as an offering.' : 'The Scribe threw no marked beans and pays an offering.');
        this.pay(pl, 'pot');
        return broke(res);
      }
      if (m.cap) {
        const o = this.at(m.house); this.pos[o[0]][o[1]] = -1;
        notes.push(many ? `${who} ${this.v(pl, 'send')} ${this.whose(o[0], true)} marker back from the centre.` : me ? 'You land on the Scribe\'s marker in the centre and send it back.' : 'The Scribe sends your marker back from the centre.');
        res.sent = o;
        if (!this.pay(o[0], pl) && !many) return this.finishCheck(Object.assign(res, { note: notes.join(' ') }));
      }
      this.pos[pl][m.k] = m.to;
      const kind = m.off ? '' : PT_KIND(m.house);
      if (m.off) {
        if (many) { notes.push(`${this.whose(pl)} marker completes the circuit and leaves the mat; every other player pays ${this.whom(pl)} a treasure.`); for (const o of this.rivals(pl)) this.pay(o, pl); }
        else { notes.push(me ? 'Your marker completes the circuit and leaves the mat; the Scribe pays you a treasure.' : 'A Scribe marker completes the circuit; you pay a treasure.'); this.pay(opp, pl); }
      } else if (kind === 'dark') {
        if (many) { notes.push(`A dark house: ${this.whom(pl)} ${this.v(pl, 'pay')} a treasure into the offerings.`); this.pay(pl, 'pot'); }
        else { notes.push(me ? 'A dark house: you pay the Scribe a treasure.' : 'The Scribe lands on a dark house and pays you a treasure.'); this.pay(pl, opp); }
      } else if (kind === 'tip') notes.push(many ? `${who} ${this.v(pl, 'reach', 'reaches')} the tip of an arm and ${this.v(pl, 'throw')} again.` : me ? 'The tip of an arm: throw again.' : 'The Scribe reaches the tip of an arm and throws again.');
      else if (m.enter) notes.push(me ? 'A marker enters the mat.' : '');
      this.again = kind === 'tip' && !this.isOut(pl);
      return broke(res);
    },
    finishCheck(res) {
      if (!this.over && this.n > 2) return this.finishMany(res);
      if (!this.over) {
        const done = [0, 1].find(p => this.home(p) === PT_MARKERS);
        if (done !== undefined || this.throws >= PT_LIMIT) {
          if (done !== undefined) { this.treasure[done] += this.pot; this.pot = 0; if (this.treasure[1 - done] > 0) { this.treasure[1 - done]--; this.treasure[done]++; } }
          const [a, c] = this.treasure, line = `You hold ${a} treasures, the Scribe ${c}.`;
          const lead = done === 0 ? 'All six of your markers are home, and the offerings are yours.' : done === 1 ? 'The Scribe has brought all six markers home and takes the offerings.' : 'After 150 throws each the game stops.';
          const w = a > c ? 0 : c > a ? 1 : done !== undefined ? done : -1;
          this.over = { winner: w, text: `${lead} ${line}` };
        }
      }
      return res;
    },
    // At a table for more than two: the first to bring all six round takes the offerings and a last treasure from
    // every player still in, and the most treasure among those left wins.
    finishMany(res) {
      const left = this.seatList().filter(s => !this.isOut(s)), done = left.find(p => this.home(p) === PT_MARKERS);
      if (done === undefined && this.throws < PT_LIMIT / 2 * this.n) return res;
      if (done !== undefined) { this.treasure[done] += this.pot; this.pot = 0; for (const o of left) if (o !== done && this.treasure[o] > 0) { this.treasure[o]--; this.treasure[done]++; } }
      const top = Math.max(...left.map(s => this.treasure[s])), best = left.filter(s => this.treasure[s] === top);
      const w = best.length === 1 ? best[0] : best.includes(done) ? done : -1;
      const lead = done !== undefined ? `${this.who(done)} ${this.v(done, 'bring')} all six markers home and ${this.v(done, 'take')} the offerings.` : `After ${PT_LIMIT / 2} throws each the game stops.`;
      this.over = { winner: w, text: `${lead} Treasures: ${left.map(s => `${this.names ? this.names[s].replace(/^The /, '') : s ? 'Scribe' : 'you'} ${this.treasure[s]}`).join(', ')}.` };
      return res;
    },
    extra(m) { return !!m && !m.offering && !this.over && !!this.again; },
    done() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over; },
    // Chance the other side can land on a centre house h with its next throw (only there can markers be hit).
    danger(pl, h) {
      const P = { 1: 5 / 32, 2: 10 / 32, 3: 10 / 32, 4: 5 / 32, 10: 1 / 32 };
      let p = 0;
      for (const opp of this.rivals(pl)) for (const v of [1, 2, 3, 4, 10]) if (this.pos[opp].some((r, k) => (r < 0 ? v === 1 && this.house(opp, 0) === h : r < PT_N - 1 && r + v < PT_N - 1 && this.house(opp, r + v) === h))) p += P[v];
      return Math.min(1, p);
    },
    aiPlan(pl, moves) {
      if (!moves.length) return [];
      if (moves[0].offering) return [moves[0]];
      if (LEVEL.name === 'gentle' && Math.random() < 0.45) return [moves[(Math.random() * moves.length) | 0]];
      let best = moves[0], bv = -Infinity;
      for (const m of moves) {
        const kind = m.off ? '' : PT_KIND(m.house);
        let v = (m.to - Math.max(0, m.from)) * 0.15;
        if (m.off) v += 8; if (m.cap) v += 7; if (m.enter) v += 4;
        if (kind === 'tip') v += 3; if (kind === 'dark') v -= 4;
        if (LEVEL.name === 'sharp') {
          if (kind === 'centre' && !m.off) v -= this.danger(pl, m.house) * 9;
          const was = m.from >= 0 ? this.house(pl, m.from) : -1;
          if (was >= 0 && PT_KIND(was) === 'centre') v += this.danger(pl, was) * 6;
        }
        v += Math.random() * pick(2, 0.3, 0.05);
        if (v > bv) { bv = v; best = m; }
      }
      return [best];
    },
  };

