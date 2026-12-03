  /* --------------------------------------------------------------- L'Attaque
   * Hermance Edan's battle game, patented in France in 1908–09 and sold from 1910: two armies of 36 pieces on a
   * board of 9 × 10 squares, each piece showing its rank to its owner only. You are red, at the near side (rows 6
   * to 9); the Scribe is blue (rows 0 to 3). Squares are r * 9 + c, row 0 the far side. Three lakes of two squares
   * each cross the middle rows (4 and 5) in columns 1, 4 and 7.
   *
   * Every piece has an id, 0 to 35 red and 36 to 71 blue; its rank is ARMY[id % 36]. The board holds ids (null for
   * an empty square). Online a seat is sent the other army's ids as backs (negative numbers, server/referee.mjs)
   * until a fight shows them: any negative number on the board is an enemy piece whose rank this seat does not know.
   * Ranks: 0 the Flag, 1 the Spy, 2 a Scout, 3 a Sapper, 4 Sergeant ... 10 the Commander-in-chief, 11 a Mine. */
  const AT_W = 9, AT_H = 10, AT_N = AT_W * AT_H;
  const AT_LAKE = new Set([4 * 9 + 1, 5 * 9 + 1, 4 * 9 + 4, 5 * 9 + 4, 4 * 9 + 7, 5 * 9 + 7]);
  const AT_FLAG = 0, AT_SPY = 1, AT_SCOUT = 2, AT_SAPPER = 3, AT_SERGEANT = 4, AT_CHIEF = 10, AT_MINE = 11;
  const AT_RANK_NAME = ['Flag', 'Spy', 'Scout', 'Sapper', 'Sergeant', 'Lieutenant', 'Captain', 'Commandant', 'Colonel', 'Brigadier General', 'Commander-in-chief', 'Mine'];
  // One army, strongest first: 1 Commander-in-chief, 1 Brigadier General, 2 Colonels, 2 Commandants, 4 Captains,
  // 4 Lieutenants, 4 Sergeants, 4 Sappers, 8 Scouts, 1 Spy, 1 Flag and 4 Mines.
  const AT_ARMY = [10, 9, 8, 8, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 11, 11, 11, 11];
  const AT_VALUE = [1000, 30, 8, 22, 12, 18, 26, 36, 50, 70, 95, 14];
  const AT_TARGETS = { key: null, q: [] }; // the Scribe's last look (not game state)
  const AT_QUIET = 200; // moves without a capture before the game is called a draw (the hall's rule)
  const atRank = id => (id != null && id >= 0 ? AT_ARMY[id % 36] : -1);
  const atOwner = id => (id == null || id < 0 ? -1 : id < 36 ? 0 : 1);
  const atRow = q => (q / AT_W) | 0, atCol = q => q % AT_W;
  const atName = id => AT_RANK_NAME[atRank(id)];
  const atShuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LATTAQUE = {
    id: 'lattaque', name: 'L\'Attaque', dice: false, first: 0, W: AT_W, H: AT_H, LAKE: AT_LAKE, RANK_NAME: AT_RANK_NAME, ARMY: AT_ARMY, handWord: 'army',
    sides: ['red', 'blue'], rank: atRank, owner: atOwner,
    cardName: id => atName(id), // the online views treat each piece as a card
    rules: [
      'Each side has 36 pieces, and only its owner sees their ranks: a Commander-in-chief (10), a Brigadier General (9), two Colonels (8), two Commandants (7), four Captains (6), four Lieutenants (5), four Sergeants (4), four Sappers (3), eight Scouts (2), a Spy (1), a Flag and four Mines.',
      'First set out your army on your four rows: click two of your pieces, or a piece and a square, to swap them, and press Ready. The blue army is set out in secret.',
      'A piece moves one square forward, back or sideways, never into a lake. Scouts may also run any distance forward or sideways over empty squares. The Flag and the Mines never move.',
      'Move onto an enemy piece in front of you or beside you to attack it (a Scout that wins stays where it stood). Both pieces are shown: the lower rank is taken, and equal ranks are both taken.',
      'The Spy takes the Commander-in-chief, but only when the Spy attacks. A Mine takes any piece that attacks it, except a Sapper, who clears it. Scouts cannot take each other.',
      'Take the enemy Flag, or leave the enemy no piece that can move, to win. After 200 moves without a capture the game is drawn.'
    ],
    source: 'L\'Attaque as Hermance Edan patented it and Gibsons sold it, after Wikipedia and a translation of the French rules: attacks only on the square in front or beside, Scouts that run forward or sideways and attack from where they stand, the Spy against the Commander-in-chief. Where the three lakes lie on the 9 × 10 board, and the draw after 200 quiet moves, are the hall\'s.',
    init() {
      this.board = Array(AT_N).fill(null); this.known = []; this.dead = []; this.moved = []; this.ready = [false, false];
      this.stage = 'setup'; this.toMove = 0; this.moves = 0; this.quiet = 0; this.over = null; this.last = null; this.trail = [[], []];
      this.arrange(0); this.arrange(1);
    },
    rows(pl) { return pl === 0 ? [6, 7, 8, 9] : [0, 1, 2, 3]; },
    back(pl) { return pl === 0 ? 9 : 0; },
    fwd(pl) { return pl === 0 ? -1 : 1; },
    // A sensible army, set out at random: the Flag on the back row with Mines beside or in front of it, the
    // Scouts and Sergeants towards the front, the rest shuffled.
    arrange(pl) {
      const base = pl * 36, ids = AT_ARMY.map((r, i) => base + i), sq = this.rows(pl).flatMap(r => Array.from({ length: AT_W }, (_, c) => r * AT_W + c));
      for (const q of sq) this.board[q] = null;
      const put = (q, id) => { this.board[q] = id; ids.splice(ids.indexOf(id), 1); };
      const fc = (Math.random() * AT_W) | 0, flagQ = this.back(pl) * AT_W + fc;
      put(flagQ, base + 31);
      const guard = [flagQ + this.fwd(pl) * AT_W, fc > 0 ? flagQ - 1 : -1, fc < AT_W - 1 ? flagQ + 1 : -1].filter(q => sq.includes(q) && this.board[q] === null);
      const mines = ids.filter(id => atRank(id) === AT_MINE);
      guard.forEach((q, k) => put(q, mines[k]));
      const front = sq.filter(q => atRow(q) === (pl === 0 ? 6 : 3) && this.board[q] === null);
      const light = atShuffle(ids.filter(id => atRank(id) === AT_SCOUT || atRank(id) === AT_SERGEANT)).slice(0, 5);
      atShuffle(front).slice(0, light.length).forEach((q, k) => put(q, light[k]));
      const rest = atShuffle(sq.filter(q => this.board[q] === null));
      ids.slice().forEach((id, k) => put(rest[k], id));
    },
    get followPrompt() { return this.prompt0(); },
    prompt0(pl = 0) {
      if (this.stage === 'setup') return 'Set out your army: click a piece, then another piece or square of your four rows, to swap them. Press Ready when you are done.';
      return 'Click one of your pieces, then where it goes.';
    },
    // What this seat knows of a square's piece: its rank, or -1 for an enemy piece not yet shown.
    seen(id) { return atRank(id); },
    isEnemy(id, pl) { return id != null && (id < 0 || atOwner(id) !== pl); },
    legal(pl) {
      if (this.over || pl !== this.toMove) return [];
      if (this.stage === 'setup') {
        const mine = this.rows(pl).flatMap(r => Array.from({ length: AT_W }, (_, c) => r * AT_W + c)), out = [];
        for (const a of mine) for (const b of mine) if (a !== b) out.push({ pl, kind: 'swap', from: a, to: b });
        out.push({ pl, kind: 'shuffle', label: 'Another arrangement' }, { pl, kind: 'ready', label: 'Ready' });
        return out;
      }
      return this.movesFor(pl);
    },
    movesFor(pl) {
      const out = [], f = this.fwd(pl);
      for (let q = 0; q < AT_N; q++) {
        const id = this.board[q]; if (atOwner(id) !== pl) continue;
        const r = atRank(id); if (r === AT_FLAG || r === AT_MINE) continue;
        const R = atRow(q), C = atCol(q);
        // forward, left, right (attacks allowed), and back (a move only)
        for (const [dr, dc, back] of [[f, 0, false], [0, -1, false], [0, 1, false], [-f, 0, true]]) {
          let rr = R + dr, cc = C + dc;
          for (let step = 1; rr >= 0 && rr < AT_H && cc >= 0 && cc < AT_W; step++, rr += dr, cc += dc) {
            const t = rr * AT_W + cc; if (AT_LAKE.has(t)) break;
            const o = this.board[t];
            if (o === null) { out.push({ pl, kind: 'move', from: q, to: t }); if (r !== AT_SCOUT || back) break; continue; }
            if (!back && step === 1 && this.isEnemy(o, pl)) out.push({ pl, kind: 'attack', from: q, to: t });
            break;
          }
        }
      }
      return out;
    },
    // A fight: who survives. 'att', 'def', 'both' (equal ranks), or 'none' (Scout against Scout).
    fight(a, d) {
      const ra = atRank(a), rd = atRank(d);
      if (rd === AT_FLAG) return 'att';
      if (rd === AT_MINE) return ra === AT_SAPPER ? 'att' : 'def';
      if (ra === AT_SPY && rd === AT_CHIEF) return 'att';
      if (ra === AT_SCOUT && rd === AT_SCOUT) return 'none';
      return ra > rd ? 'att' : ra < rd ? 'def' : 'both';
    },
    side(pl, cap) { const w = this.who(pl); return cap ? w : w === 'You' ? 'your' : 'the Scribe\'s'; },
    who(pl) { return pl === 0 ? 'You' : 'The Scribe'; },
    piece(pl, id) { return `${pl === 0 ? 'your' : 'the Scribe\'s'} ${atName(id)}`; },
    apply(m) {
      const pl = m.pl;
      if (m.kind === 'swap') { const a = this.board[m.from]; this.board[m.from] = this.board[m.to]; this.board[m.to] = a; return { note: '' }; }
      if (m.kind === 'shuffle') { // a fresh arrangement, drawn here (online, by the referee, and sent with the move)
        const sq = this.rows(pl).flatMap(r => Array.from({ length: AT_W }, (_, c) => r * AT_W + c));
        if (m.layout) sq.forEach((q, k) => { this.board[q] = m.layout[k]; }); else this.arrange(pl);
        return { note: '', events: [{ type: 'arrange' }], moveFacts: { layout: sq.map(q => this.board[q]) } };
      }
      if (m.kind === 'ready') {
        this.ready[pl] = true;
        if (this.ready[1 - pl]) { this.stage = 'play'; this.toMove = 0; return { note: `${pl === 0 ? 'You are' : 'The Scribe is'} ready. The battle begins: red moves first.`, events: [{ type: 'begin' }] }; }
        this.toMove = 1 - pl;
        return { note: pl === 0 ? 'You are ready. The Scribe sets out its army.' : 'The Scribe is ready.' };
      }
      const a = this.board[m.from], events = [];
      this.moves++; this.quiet++; this.trail[pl] = this.trail[pl].concat(m.from).slice(-8);
      if (!this.moved.includes(a)) this.moved.push(a);
      if (m.kind === 'move') {
        this.board[m.to] = a; this.board[m.from] = null;
        events.push({ type: 'move', from: m.from, to: m.to });
        this.last = { from: m.from, to: m.to };
        this.toMove = 1 - pl; this.checkEnd();
        return { note: pl === 0 ? '' : 'The Scribe moves a piece.', events };
      }
      // An attack: both pieces are shown, and stay known.
      const d = this.board[m.to], res = this.fight(a, d), scout = atRank(a) === AT_SCOUT;
      for (const id of [a, d]) if (!this.known.includes(id)) this.known.push(id);
      const A = this.piece(pl, a), D = this.piece(1 - pl, d);
      let note = `${A[0].toUpperCase() + A.slice(1)} attacks ${D}: `;
      if (res === 'none') note += 'Scouts cannot take each other.';
      if (res === 'att') {
        this.dead.push(d); this.board[m.to] = null; this.quiet = 0;
        if (!scout) { this.board[m.to] = a; this.board[m.from] = null; }
        note += atRank(d) === AT_FLAG ? 'the Flag is taken!' : atRank(d) === AT_MINE ? 'the Sapper clears the Mine.' : `the ${atName(d)} is taken.`;
      }
      if (res === 'def') { this.dead.push(a); this.board[m.from] = null; this.quiet = 0; note += atRank(d) === AT_MINE ? `the Mine takes the ${atName(a)}.` : `the ${atName(a)} is taken.`; }
      if (res === 'both') { this.dead.push(a, d); this.board[m.from] = null; this.board[m.to] = null; this.quiet = 0; note += 'equal ranks: both are taken.'; }
      events.push({ type: 'attack', from: m.from, to: m.to, a, d, res, scout });
      this.last = { from: m.from, to: m.to, res };
      this.toMove = 1 - pl;
      if (res === 'att' && atRank(d) === AT_FLAG) this.over = { winner: pl, text: pl === 0 ? 'You take the Scribe\'s Flag.' : 'The Scribe takes your Flag.' };
      else this.checkEnd();
      return { note, events };
    },
    checkEnd() {
      if (this.over || this.stage !== 'play') return;
      // (A page online that holds the other army as backs cannot tell whether those pieces can move: the referee
      // says, and at the end shows every piece.)
      if (!this.movesFor(this.toMove).length && !this.board.some(id => id !== null && id < 0)) {
        const w = 1 - this.toMove;
        this.over = { winner: w, text: this.toMove === 0 ? 'None of your pieces can move: the Scribe wins.' : 'None of the Scribe\'s pieces can move: you win.' };
      } else if (this.quiet >= AT_QUIET) this.over = { winner: -1, title: 'A draw', text: `${AT_QUIET} moves without a capture: the armies stand off, and the game is drawn.` };
    },
    passTurn() { return this.over ? 0 : this.toMove; },
    ended() { return !!this.over; },
    final() { return this.over; },
    result() { return this.over || null; },
    /* The Scribe plays fair: it sees only what you would, its own ranks, the pieces fights have shown, and which of
     * your pieces have moved (so are neither Flag nor Mine). It weighs each move: a fight against a known piece by
     * the rules; against an unknown one, by the chances of what it might be, from the pieces not yet shown. It
     * keeps its strong pieces away from known stronger ones, probes with Scouts, and pushes on towards pieces on
     * your back rows that have never moved, where the Flag will be. Sharp also looks at what you could do to the
     * piece it has just moved. */
    odds(pl, id) { // what an enemy piece might be: { rank: count } over the enemy pieces this seat has not seen
      if (id >= 0 && this.known.includes(id)) return { [atRank(id)]: 1 };
      const enemy = 1 - pl, seenIds = new Set(this.known.filter(x => atOwner(x) === enemy).concat(this.dead.filter(x => atOwner(x) === enemy)));
      const counts = {};
      AT_ARMY.forEach((r, i) => { if (!seenIds.has(enemy * 36 + i)) counts[r] = (counts[r] || 0) + 1; });
      if (this.moved.includes(id)) { delete counts[AT_FLAG]; delete counts[AT_MINE]; }
      return counts;
    },
    attackValue(pl, a, d) {
      const odds = this.odds(pl, d), tot = Object.values(odds).reduce((x, y) => x + y, 0) || 1;
      let v = 0;
      for (const [r, n] of Object.entries(odds)) {
        const dr = +r, p = n / tot, fake = 1 - pl === 0 ? AT_ARMY.indexOf(dr) : 36 + AT_ARMY.indexOf(dr);
        const res = this.fight(a, fake);
        v += p * (res === 'att' ? AT_VALUE[dr] + (dr === AT_FLAG ? 5000 : 0) : res === 'def' ? -AT_VALUE[atRank(a)] : res === 'both' ? AT_VALUE[dr] - AT_VALUE[atRank(a)] : -4);
      }
      return v;
    },
    threat(pl, q, id) { // the worst a known enemy piece next to square q could do to this piece
      let worst = 0;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const r = atRow(q) + dr, c = atCol(q) + dc; if (r < 0 || r >= AT_H || c < 0 || c >= AT_W) continue;
        const e = this.board[r * AT_W + c]; if (!this.isEnemy(e, pl)) continue;
        if (e >= 0 && this.known.includes(e) && atRank(e) !== AT_MINE && atRank(e) !== AT_FLAG && this.fight(e, id) === 'att') worst = Math.max(worst, AT_VALUE[atRank(id)]);
        else if (!(e >= 0 && this.known.includes(e)) && atRank(id) >= 7) worst = Math.max(worst, AT_VALUE[atRank(id)] * 0.25);
      }
      return worst;
    },
    targets(pl, id) { // the squares of enemy pieces this piece would expect to gain by attacking
      const key = id + ':' + this.known.length + ':' + this.moved.length + ':' + this.board.join(','); if (AT_TARGETS.key === key) return AT_TARGETS.q;
      const out = [];
      for (let q = 0; q < AT_N; q++) { const e = this.board[q]; if (this.isEnemy(e, pl) && this.attackValue(pl, id, e) > 0) out.push(q); }
      AT_TARGETS.key = key; AT_TARGETS.q = out; return out;
    },
    score(pl, m) {
      if (m.kind !== 'move' && m.kind !== 'attack') return 0;
      const id = this.board[m.from], r = atRank(id), f = this.fwd(pl);
      let v = 0;
      if (m.kind === 'attack') { const d = this.board[m.to]; v += this.attackValue(pl, id, d) + (d >= 0 && this.known.includes(d) ? 0 : r <= 4 ? 6 : 2); } // a fight also tells what an unknown piece is
      else {
        // Towards unmoved enemy pieces at the back (where the Flag is), and forward in general, Scouts most.
        const ahead = (atRow(m.from) - atRow(m.to)) * -f;
        v += ahead * (r === AT_SCOUT ? 1.6 : r <= 4 ? 1.0 : 0.6);
        // Towards the nearest enemy piece worth attacking with this one (a Sapper towards known Mines, say).
        const near = d => Math.min(12, ...this.targets(pl, id).map(q => Math.abs(atRow(q) - atRow(d)) + Math.abs(atCol(q) - atCol(d))));
        v += (near(m.from) - near(m.to)) * (r <= 6 ? 1.2 : 0.8);
        v -= this.trail[pl].filter(q => q === m.to).length * 2.5; // no going round in circles
        if (r >= 8) v -= 1.5; // the high officers stay back until they are needed
      }
      const to = m.kind === 'attack' && !(r === AT_SCOUT) ? m.to : m.kind === 'move' ? m.to : m.from;
      v -= this.threat(pl, to, id) * (LEVEL.name === 'sharp' ? 1 : 0.6);
      return v + Math.random() * (LEVEL.name === 'gentle' ? 6 : 0.8);
    },
    aiPlan(pl) {
      if (this.stage === 'setup') return [{ pl, kind: 'ready' }];
      const ms = this.movesFor(pl); if (!ms.length) return [];
      if (LEVEL.name === 'gentle' && Math.random() < 0.3) return [ms[(Math.random() * ms.length) | 0]];
      const sc = ms.map(m => this.score(pl, m));
      return [ms[sc.indexOf(Math.max(...sc))]];
    },
  };
