  /* --------------------------------------------------------- Liar's Dice (Dudo)
   * The bluffing dice game of the Andes, as Dudo ("I doubt it") is played: five dice each under a cup, bids on
   * how many of a face lie under all the cups together, ones wild, and a challenge that costs someone a die.
   * Three to six players, four by default, seated as at Poker (0 you, South, then round to the left).
   *
   * Dice are kept as numbers, like cards, so the online referee can hide them: die k of seat s showing face f is
   * (s * 5 + k) * 6 + (f - 1). Each round every die is thrown again (the round number changes the ids' backs). */
  const DD_SEAT = ['You', 'West', 'North', 'East'];
  const DD_FACE = ['', 'one', 'two', 'three', 'four', 'five', 'six'], DD_FACES = ['', 'ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];
  const ddFace = id => (id % 6) + 1;
  const ddName = id => `a die showing ${DD_FACE[ddFace(id)]}`;
  const ddBid = (q, f) => `${q} ${q === 1 ? DD_FACE[f] : DD_FACES[f]}`;
  // The chance that at least k of n unknown dice show a face, each with chance p.
  function ddAtLeast(n, k, p) {
    if (k <= 0) return 1; if (k > n) return 0;
    let t = 0, c = 1;
    for (let i = 0; i <= n; i++) { if (i >= k) t += c * p ** i * (1 - p) ** (n - i); c = (c * (n - i)) / (i + 1); }
    return t;
  }
  function ddExactly(n, k, p) { if (k < 0 || k > n) return 0; let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return c * p ** k * (1 - p) ** (n - k); }
  const DUDO = {
    id: 'dudo', name: "Liar's Dice", dice: false, cardName: ddName, seats: 4, seatCounts: [3, 4, 5, 6], seatsDefault: 4, handWord: 'cup',
    get SEATS() { return this.seats === 4 ? DD_SEAT : ['You'].concat(roundNames(this.seats).slice(1)); },
    face: ddFace, bidName: ddBid,
    get first() { return this.people ? this.toMove : this.toMove === undefined || this.toMove === 0 ? 0 : 1; },
    get followPrompt() { return this.prompt0(); },
    toggles: [{ id: 'wild', label: 'Ones are wild', default: true }, { id: 'exact', label: 'Calza (call it exact)', default: false }], wild: true, exact: false,
    setToggle(id, on) { if (id === 'wild') this.wild = !!on; if (id === 'exact') this.exact = !!on; },
    rules: [
      'Everyone has five dice and a cup. All shake at once and look under their own cup only.',
      'Each turn, raise the bid or doubt it. A bid says how many dice of one face there are under all the cups together, yours included: "four fives". Ones are wild (as aces): they count as whatever face is bid. Start with any bid but ones.',
      'A raise names more dice of any face ("five threes" after "four fives"), or as many of a higher face ("four sixes"). To bid ones, you may halve the number, rounding up: "two ones" after "four fives". Back from ones, bid more than twice as many: "five threes" after "two ones". The table offers each face at the lowest raise and one more.',
      'Or call "Dudo!" ("I doubt it"): every cup is lifted and the dice counted. If there are fewer than the bid, the bidder loses a die; if there are as many or more, the one who doubted loses a die. Lost dice are out of the game.',
      'With Calza on (under Options; also called calzo), instead of doubting you may call the bid exact: if it is, you win back a die you lost; if not, you lose a die.',
      'Whoever lost a die starts the next round, with everyone throwing again (if they are out, the next player still in starts). Run out of dice and you are out; the last player with dice wins. With Ones are wild off, ones are an ordinary face, the lowest.'
    ],
    source: 'Dudo as it is commonly played in South America and set down in rule books since: five dice each, ones wild, the halving and doubling rules for bidding ones, and the calza (calzo) as a common option, without the limits some tables put on it. The table offers each face at the lowest raise and one more (a bid can be pushed higher in play); the special round some play at one die (palifico) is left out.',
    init() {
      if (!this.seatCounts.includes(this.seats)) this.seats = this.seatsDefault;
      this.n = this.seats; this.count = Array(this.n).fill(5); this.roundNo = 0; this.over = null; this.decided = null;
      this.toMove = (Math.random() * this.n) | 0; this.last = null; this.notes = [];
      this.throwAll();
    },
    seatList() { return Array.from({ length: this.n }, (_, s) => s); },
    who(s) { return isYou(this, s) ? 'You' : this.people ? roundNames(this.n)[s] : this.SEATS[s]; },
    v(s, verb, verbs) { return isYou(this, s) ? verb : verbs; },
    alive() { return this.seatList().filter(s => this.count[s] > 0); },
    nextAlive(s) { for (let k = 1; k <= this.n; k++) { const t = (s + k) % this.n; if (this.count[t] > 0) return t; } return s; },
    throwAll() {
      this.roundNo++;
      this.cups = this.seatList().map(s => Array.from({ length: this.count[s] }, (_, k) => (s * 5 + k) * 6 + ((Math.random() * 6) | 0)));
      this.bid = null; this.bids = []; this.stage = 'bid'; this.shown = false;
      if (this.count[this.toMove] <= 0) this.toMove = this.nextAlive(this.toMove);
    },
    total() { return this.count.reduce((a, b) => a + b, 0); },
    // How many dice count for a face: those showing it, and the ones, if they are wild and the face is not one.
    tally(f, cups = this.cups) { let n = 0; for (const h of cups) for (const d of h) { const x = ddFace(d); if (x === f || (this.wild && f !== 1 && x === 1)) n++; } return n; },
    // The lowest quantity of face f that raises the bid on the table.
    least(f) {
      const b = this.bid;
      if (!b) return 1;
      if (!this.wild) return f > b.f ? b.q : b.q + 1;
      if (f === 1) return b.f === 1 ? b.q + 1 : Math.ceil(b.q / 2);
      if (b.f === 1) return 2 * b.q + 1;
      return f > b.f ? b.q : b.q + 1;
    },
    prompt0() {
      if (this.stage === 'next') return this.notes.join(' ') + (this.decided ? ' Press See the result.' : ' Press Next round when you are ready.');
      const t = this.total();
      return this.bid ? `${this.who(this.bid.by)} ${this.v(this.bid.by, 'bid', 'bids')} ${ddBid(this.bid.q, this.bid.f)}, with ${t} dice under the cups. Raise, or call Dudo.` : `${t} dice under the cups. Make the first bid.`;
    },
    legal(pl) {
      if (this.over) return [];
      if (this.stage === 'next') return pl === 0 ? [{ pl, kind: 'next', label: this.decided ? 'See the result' : 'Next round' }] : [];
      const s = this.toMove; if (!seatPlays(this, s, pl)) return [];
      const out = [], T = this.total();
      for (let f = 1; f <= 6; f++) {
        if (f === 1 && this.wild && !this.bid) continue; // no opening on ones
        const q = this.least(f);
        for (const k of [q, q + 1]) if (k <= T) out.push({ pl, seat: s, kind: 'bid', q: k, f, label: ddBid(k, f) });
      }
      if (this.bid) {
        out.push({ pl, seat: s, kind: 'dudo', label: 'Dudo!' });
        if (this.exact) out.push({ pl, seat: s, kind: 'calza', label: 'Calza' });
      }
      return out;
    },
    apply(m) {
      if (m.kind === 'next') {
        if (this.decided) { this.over = this.decided; return { note: '' }; }
        this.throwAll();
        return { note: `Round ${this.roundNo}: everyone shakes. ${this.who(this.toMove)} ${this.v(this.toMove, 'bid', 'bids')} first.`, events: [{ type: 'throw' }] };
      }
      const s = m.seat, who = this.who(s);
      if (m.kind === 'bid') {
        this.bid = { q: m.q, f: m.f, by: s }; this.bids.push({ q: m.q, f: m.f, by: s });
        this.toMove = this.nextAlive(s);
        return { note: `${who} ${this.v(s, 'bid', 'bids')} ${ddBid(m.q, m.f)}.`, events: [{ type: 'bid', seat: s }] };
      }
      // Dudo or calza: every cup is lifted.
      const b = this.bid, have = this.tally(b.f), lines = [];
      this.shown = true;
      const counted = `There ${have === 1 ? 'is' : 'are'} ${have === 0 ? 'none' : have} (${this.wild && b.f !== 1 ? 'ones included' : 'counted'}) against ${ddBid(b.q, b.f)}.`;
      let loser = -1;
      if (m.kind === 'dudo') {
        lines.push(`${who} ${this.v(s, 'call', 'calls')} Dudo! ${counted}`);
        loser = have < b.q ? b.by : s;
        lines.push(`${this.who(loser)} ${this.v(loser, 'lose', 'loses')} a die.`);
      } else {
        lines.push(`${who} ${this.v(s, 'call', 'calls')} it exact. ${counted}`);
        if (have === b.q) { if (this.count[s] < 5) this.count[s]++; lines.push(`${who} ${this.v(s, 'are', 'is')} right, and ${this.v(s, 'win', 'wins')} a die back.`); this.toMove = s; }
        else { loser = s; lines.push(`${who} ${this.v(s, 'are', 'is')} wrong, and ${this.v(s, 'lose', 'loses')} a die.`); }
      }
      this.last = { bid: b, have, caller: s, kind: m.kind, loser };
      if (loser >= 0) {
        this.count[loser]--;
        if (!this.count[loser]) lines.push(`${this.who(loser)} ${this.v(loser, 'are', 'is')} out.`);
        this.toMove = this.count[loser] ? loser : this.nextAlive(loser);
      }
      const alive = this.alive();
      if (alive.length < 2) {
        const w = alive[0], text = `${this.who(w)} ${this.v(w, 'have', 'has')} the last ${this.count[w] === 1 ? 'die' : `${this.count[w]} dice`}.`;
        this.decided = this.people ? { winner: w === 0 ? 0 : 1, title: `${this.who(w)} ${this.v(w, 'win', 'wins')}`, text } : { winner: w === 0 ? 0 : 1, title: w === 0 ? 'You win' : `${this.SEATS[w]} wins`, text };
        this.decided.seats = [w];
      } else if (!this.people && !this.count[0]) { // offline, the game is over for you when your dice are gone
        const left = alive.map(t => `${this.SEATS[t]} ${this.count[t]}`).join(', ');
        this.decided = { winner: 1, title: 'Out of dice', text: `Your last die is lost. Still in: ${left}.`, seats: alive };
      }
      this.stage = 'next'; this.notes = lines;
      return { note: lines.join(' '), events: [{ type: 'reveal', seat: s }] };
    },
    passTurn() { if (this.over) return 0; this.seat = this.stage === 'next' ? 0 : this.toMove; return this.people ? this.seat : this.seat === 0 ? 0 : 1; },
    get scribeName() { return this.SEATS[this.seat] || 'The Scribe'; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe. It knows its own dice and counts the rest as unknown, each showing a face (with ones, if wild)
     * one time in six (one in three). Fair takes bids at face value; Sharp also reads them, crediting each other
     * player with one die of every face they have bid. It doubts a bid that is unlikely, and otherwise makes the
     * likeliest raise, now and then a bluff (Gentle more often, and less carefully). */
    chance(s, q, f, read) {
      const mine = this.cups[s].filter(d => ddFace(d) === f || (this.wild && f !== 1 && ddFace(d) === 1)).length;
      let unknown = this.total() - this.count[s], credit = 0;
      if (read) { const seen = new Set(); for (const b of this.bids) if (b.by !== s && (b.f === f || (this.wild && b.f === 1 && f !== 1)) && !seen.has(b.by)) { seen.add(b.by); credit++; } }
      credit = Math.min(credit, unknown); unknown -= credit;
      const p = this.wild && f !== 1 ? 1 / 3 : 1 / 6;
      return { atLeast: ddAtLeast(unknown, q - mine - credit, p), exactly: ddExactly(unknown, q - mine - credit, p) };
    },
    choose(s) {
      const pl = this.people ? s : s === 0 ? 0 : 1, ms = this.legal(pl), lvl = LEVEL.name, read = lvl === 'sharp';
      if (this.stage === 'next') return ms[0];
      const bids = ms.filter(m => m.kind === 'bid');
      if (this.bid) {
        const c = this.chance(s, this.bid.q, this.bid.f, read);
        const doubt = lvl === 'gentle' ? 0.3 + Math.random() * 0.2 : read ? 0.48 : 0.42;
        if (this.exact && c.exactly > (lvl === 'gentle' ? 0.5 : 0.36) && this.count[s] < 5) return ms.find(m => m.kind === 'calza');
        if (c.atLeast < doubt || !bids.length) return ms.find(m => m.kind === 'dudo');
      }
      // The raise most likely to be true, with a little noise; a bluff now and then.
      const score = m => { const c = this.chance(s, m.q, m.f, read); return c.atLeast + (m.f === 1 ? -0.03 : 0) + Math.random() * pick(0.25, 0.08, 0.04); };
      if (Math.random() < pick(0.2, 0.08, 0.06)) return bids[(Math.random() * bids.length) | 0];
      return bids.reduce((a, m) => (score(m) > score(a) ? m : a));
    },
    aiPlan() {
      if (this.stage === 'next') return [{ pl: 0, kind: 'next' }];
      return [this.choose(this.toMove)];
    },
  };
