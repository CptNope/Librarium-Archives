  /* ------------------------------------------------------------ Toguz Korgool
   * The Kyrgyz mancala of nine holes a side ("nine sheep droppings"; togyz kumalak in Kazakh). Holes 0-8 are yours,
   * left to right as you face them; 9-17 the Scribe's, running back from your right to your left, so sowing goes
   * round 0, 1 … 17, 0 (anticlockwise). Each player's hole number is i % 9 + 1. Trace indices 18 and 19 are your
   * kazan and the Scribe's, where taken stones are kept. */
  const TG_N = 18, TG_START = 9, TG_HALF = 81;
  const TOGUZ = {
    id: 'toguz', name: 'Toguz Korgool', dice: false, first: 0,
    rules: [
      'Each of you has a row of nine holes, nine stones in each: 162 in all. The holes are numbered 1 to 9 from each player\'s left. Between the rows lie the two kazans, where taken stones are kept. You move first.',
      'Take all the stones from one of your holes and sow them one by one, anticlockwise, into the holes that follow, round to the Scribe\'s side and back as far as they go. The first stone goes back into the hole you emptied; if it held a single stone, that stone moves on to the next hole.',
      'If your last stone lands in one of the Scribe\'s holes and makes the stones there an even number, you take them all into your kazan.',
      'If your last stone lands in one of the Scribe\'s holes and makes exactly three, that hole becomes your tuzdyk: you take the three, and every stone sown into it from then on is yours. Each player may make only one tuzdyk a game; never in the other side\'s ninth hole, and not in the hole numbered the same as the other side\'s tuzdyk.',
      'The game ends when the player to move has no stones left to sow: the stones still on the board go to the side they lie on. Whoever has more than 81 stones wins (as soon as anyone has 82, the game is over); 81 each is a draw.'
    ],
    source: 'Toguz korgool as the Toguz Korgool Federation plays it, as Wikipedia gives the rules: nine holes of nine stones, sowing from the hole emptied, even counts taken, one tuzdyk each, not in the ninth hole nor opposite the other side\'s, the stones on the board to the side they lie on at the end.',
    init() { this.p = new Array(TG_N).fill(TG_START); this.kazan = [0, 0]; this.tuz = [-1, -1]; this.over = null; this.ply = 0; },
    num: i => (i % 9) + 1,
    sideOf: i => (i < 9 ? 0 : 1),
    side(pl) { let n = 0; for (let k = 0; k < 9; k++) n += this.p[pl * 9 + k]; return n; },
    tuzOwner(i) { return this.tuz[0] === i ? 0 : this.tuz[1] === i ? 1 : -1; },
    legal(pl) { if (this.over) return []; const out = []; for (let k = 0; k < 9; k++) { const i = pl * 9 + k; if (this.p[i] && this.tuzOwner(i) < 0) out.push({ pl, hole: i }); } return out; },
    // Would the last stone at hole `at` make a tuzdyk for pl, if it brought the hole to three?
    canTuz(pl, at) {
      if (this.tuz[pl] >= 0 || this.sideOf(at) === pl || this.num(at) === 9) return false;
      const t = this.tuz[1 - pl]; return !(t >= 0 && this.num(t) === this.num(at));
    },
    apply(m) {
      const p = this.p, pl = m.pl, me = pl === 0, trace = [], K = 18 + pl;
      let n = p[m.hole], at = m.hole; p[m.hole] = 0; trace.push([m.hole, 0]);
      if (n === 1) at = (at + 1) % TG_N; // a single stone moves on
      for (let k = 0; k < n; k++) {
        if (k > 0) at = (at + 1) % TG_N;
        const o = this.tuzOwner(at);
        if (o >= 0) { this.kazan[o]++; trace.push([18 + o, this.kazan[o]]); } else { p[at]++; trace.push([at, p[at]]); }
      }
      this.ply++;
      let note = '', took = false;
      if (this.tuzOwner(at) < 0 && this.sideOf(at) !== pl) {
        if (p[at] % 2 === 0) {
          const c = p[at]; this.kazan[pl] += c; p[at] = 0; trace.push([at, 0], [K, this.kazan[pl]]);
          note = me ? `You take ${c} stones.` : `The Scribe takes ${c} of your stones.`; took = true;
        } else if (p[at] === 3 && this.canTuz(pl, at)) {
          this.tuz[pl] = at; this.kazan[pl] += 3; p[at] = 0; trace.push([at, 0], [K, this.kazan[pl]]);
          note = me ? `Your tuzdyk: the Scribe's hole ${this.num(at)} is yours from now on.` : `The Scribe makes a tuzdyk of your hole ${this.num(at)}: every stone sown into it is the Scribe's.`; took = true;
        }
      }
      if (this.kazan[pl] > TG_HALF) this.finish(trace);
      else if (!this.legal(1 - pl).length) { this.finish(trace); note = (note ? note + ' ' : '') + (me ? 'The Scribe has no stones to sow; the rest are yours.' : 'You have no stones to sow; the rest are the Scribe\'s.'); }
      return { trace, note, caps: took ? [1] : [] };
    },
    // The end: the stones on each side go to that side's kazan.
    finish(trace) {
      for (const q of [0, 1]) {
        let rest = 0; for (let k = 0; k < 9; k++) { const i = q * 9 + k; if (this.p[i]) { rest += this.p[i]; this.p[i] = 0; trace.push([i, 0]); } }
        if (rest) { this.kazan[q] += rest; trace.push([18 + q, this.kazan[q]]); }
      }
      const [a, b] = this.kazan;
      this.over = { winner: a > b ? 0 : b > a ? 1 : -1, text: `Kazans: you ${a}, the Scribe ${b}.` };
    },
    result() { return this.over; },
    snapshot() { return [this.p.slice(), this.kazan.slice(), this.tuz.slice(), this.over, this.ply]; },
    restore(s) { this.p = s[0].slice(); this.kazan = s[1].slice(); this.tuz = s[2].slice(); this.over = s[3]; this.ply = s[4]; },
    turns(pl) { return this.legal(pl).map(m => [m]); },
    terminal(pl, depth) {
      if (this.over) { const d = this.kazan[pl] - this.kazan[1 - pl]; return d > 0 ? 1000 + depth : d < 0 ? -1000 - depth : 0; }
      if (this.kazan[pl] > TG_HALF) return 1000 + depth;
      if (this.kazan[1 - pl] > TG_HALF) return -1000 - depth;
      return null;
    },
    // Stones taken; a tuzdyk, worth more early in the game, when more stones will pass through it; and a little
    // for stones still on one's own side.
    evaluate(pl) {
      const left = this.side(0) + this.side(1), tz = q => (this.tuz[q] >= 0 ? 4 + left / 18 : 0);
      return this.kazan[pl] - this.kazan[1 - pl] + tz(pl) - tz(1 - pl) + 0.05 * (this.side(pl) - this.side(1 - pl));
    },
    // The Scribe never miscounts a hole, so a full search beats a person at any level. Gentle plays half its moves at
    // random and otherwise looks one move ahead; Fair one in five at random, and two moves ahead; Sharp searches in full.
    aiPlan(pl, depth) {
      if (depth || LEVEL.name === 'sharp') return bestPlan(this, pl, depth, 8);
      const gentle = LEVEL.name === 'gentle', ms = this.legal(pl); if (!ms.length) return [];
      if (Math.random() < (gentle ? 0.5 : 0.2)) return [ms[(Math.random() * ms.length) | 0]];
      return searchAt(this, pl, gentle ? 1 : 2);
    },
  };
