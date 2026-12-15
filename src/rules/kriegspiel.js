  /* ------------------------------------------------------------------ Kriegspiel
   * Chess in the dark, Henry Michael Temple's game of 1899: each player sees only their own pieces, and an umpire,
   * who sees both, rules each move legal or not and announces what both may know: that a move was made or
   * refused, the square of a capture, a check and its line, and whether the player to move has a pawn capture.
   *
   * Each side's pieces are kept apart, side[pl].b (64 squares, the chess piece types 1-6, 0 for none), with that
   * side's castling rights and the moves the umpire has refused it this turn (tried). The board is put together
   * only to rule on a move (full). Online the server sends each player only their own side; a move comes to the
   * other player as what the umpire announced (moveFor in server/referee.mjs), and a page plays it from that.
   * Squares as at chess: r*8+c, rank 0 nearest white. Seat 0 is white and moves first. */
  const KG_COL = ['White', 'Black'];
  const KG_SQ = i => 'abcdefgh'[i & 7] + ((i >> 3) + 1);
  const KG_LINE = { file: 'on the file', rank: 'on the rank', long: 'on the long diagonal', short: 'on the short diagonal', knight: 'by a knight' };
  const KRIEGSPIEL = {
    id: 'kriegspiel', name: 'Kriegspiel', dice: false, first: 0, cardName: () => '', handWord: 'pieces',
    COLS: KG_COL, sq: KG_SQ,
    get followPrompt() { return this.prompt0(this.cur); },
    rules: [
      'Chess, but you see only your own pieces. The umpire sees both and rules on every move. You are White and move first; the Scribe\'s pieces are hidden from you, as yours are from it.',
      'Try any move your pieces could make on an empty board. If it is legal, it is made. If not (a piece stands in the way, the move leaves your king in check, a pawn moves onto a piece or captures nothing), the umpire says "No" and you try again: everyone hears the "No", but not the move tried.',
      'After a move the umpire announces a capture and its square (not the pieces), and a check and its line: on the file, on the rank, on the long or the short diagonal (of the two through the king\'s square), or by a knight. He also says whether the player to move has a pawn capture ("Try!").',
      'Castling, en passant and promotion (always to a queen) are as in chess; a promotion is not announced. Checkmate wins; stalemate, bare kings, or fifty moves each without a capture or pawn move are draws. At the end both armies are shown.'
    ],
    source: 'Kriegspiel as the Chess Variant Pages give it: a move refused with "No", captures announced by square only, checks by their line, and "Any?" answered "Try!" or "No". Here the umpire answers "Any?" for the player to move every turn, without the duty to try a pawn capture that asking brings. Promotion is always to a queen, and there is no draw by repetition.',
    init() {
      const back = [5, 4, 3, 2, 1, 3, 4, 5], w = Array(64).fill(0), b = Array(64).fill(0);
      for (let c = 0; c < 8; c++) { w[c] = back[c]; w[8 + c] = 6; b[48 + c] = 6; b[56 + c] = back[c]; }
      this.side = [{ b: w, castle: [true, true], tried: [], kb: [60] }, { b, castle: [true, true], tried: [], kb: [4] }];
      this.cur = 0; this.ply = 0; this.ep = -1; this.quiet = 0; this.log = []; this.last = null; this.over = null;
    },
    who(pl) { return this.people ? KG_COL[pl] : pl === 0 ? 'You' : 'The Scribe'; },
    v(pl, a, b) { return !this.people && pl === 0 ? a : b; },
    // The board as the umpire sees it: a chess position to rule on (CHESS's own rules, chess.js).
    full() {
      const C = Object.create(CHESS), b = Array(64).fill(0);
      for (let i = 0; i < 64; i++) { if (this.side[0].b[i]) b[i] = this.side[0].b[i]; if (this.side[1].b[i]) b[i] = this.side[1].b[i] + 8; }
      Object.assign(C, { b, castle: [this.side[0].castle.slice(), this.side[1].castle.slice()], ep: this.ep, quiet: this.quiet, ply: this.ply });
      return C;
    },
    // What a player may try: every move its pieces could make if the board held nothing else, and every pawn
    // capture, less what the umpire has already refused this turn.
    attempts(pl) {
      const own = this.side[pl], C = Object.create(CHESS), b = Array(64).fill(0);
      for (let i = 0; i < 64; i++) if (own.b[i]) b[i] = own.b[i] + 8 * pl;
      Object.assign(C, { b, castle: [[false, false], [false, false]], ep: -1, quiet: 0, ply: 0 }); C.castle[pl] = own.castle.slice();
      const out = [], seen = new Set(own.tried);
      const add = (from, to) => { const k = from + '-' + to; if (seen.has(k)) return; seen.add(k); const m = { pl, from, to }; if (own.b[from] === 6 && (to >> 3) === (pl === 0 ? 7 : 0)) m.promo = true; out.push(m); };
      for (const m of C.pseudo(pl)) add(m.from, m.to);
      const dr = pl === 0 ? 1 : -1;
      for (let i = 0; i < 64; i++) if (own.b[i] === 6) for (const dc of [-1, 1]) { const r = (i >> 3) + dr, c = (i & 7) + dc; if (r >= 0 && r < 8 && c >= 0 && c < 8 && !own.b[r * 8 + c]) add(i, r * 8 + c); }
      return out;
    },
    legal(pl) { if (this.over || pl !== this.cur || !this.side[pl]) return []; return this.attempts(pl); },
    // The lines along which the king of pl is checked: file, rank, long or short diagonal, or knight.
    checkLines(C, pl) {
      const k = C.b.indexOf(1 + 8 * pl); if (k < 0) return [];
      const kr = k >> 3, kc = k & 7, out = [];
      for (let i = 0; i < 64; i++) {
        const v = C.b[i]; if (!v || C.owner(v) === pl) continue;
        // Does this one enemy piece give check? (The board with every other enemy piece lifted.)
        const one = C.b.slice(); for (let j = 0; j < 64; j++) if (j !== i && one[j] && C.owner(one[j]) !== pl) one[j] = 0;
        const t = Object.create(CHESS); t.b = one;
        if (!t.attacked(k, 1 - pl)) continue;
        const r = i >> 3, c = i & 7;
        if (C.type(v) === 4) out.push('knight');
        else if (r === kr) out.push('rank');
        else if (c === kc) out.push('file');
        else {
          // The two diagonals through the king's square: the one the checker stands on, long or short.
          const lenA = 8 - Math.abs(kr - kc), lenB = 8 - Math.abs(kr + kc - 7);
          const onA = r - c === kr - kc;
          out.push((onA ? lenA >= lenB : lenB >= lenA) ? 'long' : 'short');
        }
      }
      return out;
    },
    /* Where each side believes the enemy king can be (side[o].kb, kept with its own pieces and as private): only
     * its own pieces and the umpire's words go into it. After an enemy move the king may have stepped (or
     * castled); it cannot stand where one's own pieces stand or attack, as a king may not be left in check. After
     * one's own move, a check puts it where one's pieces attack, and no check puts it anywhere else. Lines are
     * judged with only one's own pieces on the board, so the guess can be wrong; an empty guess starts again. */
    ownAttacks(o) {
      const O = Object.create(CHESS); O.b = this.side[o].b.map(t => (t ? t + 8 * o : 0));
      const at = new Set(); for (let i = 0; i < 64; i++) if (!O.b[i] && O.attacked(i, o)) at.add(i);
      return at;
    },
    believe(o, a) {
      const own = this.side[o]; if (!own || a.kind !== 'move') return;
      let K = new Set(own.kb), at = this.ownAttacks(o);
      if (a.pl !== o) {
        const wide = new Set(K);
        for (const k of K) { const r = k >> 3, c = k & 7; for (const [dr, dc] of SH_KING) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) wide.add(rr * 8 + cc); } if (k === 4 || k === 60) { wide.add(k + 2); wide.add(k - 2); } }
        K = new Set([...wide].filter(k => !own.b[k] && !at.has(k)));
      } else {
        K = new Set([...K].filter(k => !own.b[k] && (a.check.length ? at.has(k) : !at.has(k))));
      }
      if (!K.size) for (let i = 0; i < 64; i++) if (!own.b[i] && (a.pl !== o || !a.check.length || at.has(i))) K.add(i);
      own.kb = [...K].sort((x, y) => x - y);
    },
    // The umpire's words on an announcement, as a player hears them.
    announce(a) {
      if (a.kind === 'no') return `${this.who(a.pl)} ${this.v(a.pl, 'try', 'tries')} a move: No.`;
      const parts = [`${this.who(a.pl)} ${this.v(a.pl, 'have', 'has')} moved.`];
      if (a.cap !== null) parts.push(`Capture on ${KG_SQ(a.cap)}${a.ep ? ', en passant' : ''}.`);
      for (const l of a.check) parts.push(`Check ${KG_LINE[l]}.`);
      if (a.tries) parts.push(`${this.who(1 - a.pl)} ${this.v(1 - a.pl, 'have', 'has')} a pawn capture: Try!`);
      return parts.join(' ');
    },
    apply(m) {
      if (m.ok !== undefined || m.hidden) return this.replay(m);
      const pl = m.pl, C = this.full(), real = C.legal(pl).find(x => x.from === m.from && x.to === m.to);
      const mine = `${KG_SQ(m.from)}–${KG_SQ(m.to)}`;
      if (!real) {
        this.side[pl].tried.push(m.from + '-' + m.to);
        const a = { pl, ply: this.ply, kind: 'no' }; this.log.push(a); this.last = a;
        return { note: this.people || pl === 0 ? `${this.who(pl)} ${this.v(pl, 'try', 'tries')} ${mine}: No.` : this.announce(a), publicNote: this.announce(a), moveFacts: { ok: false }, caps: [] };
      }
      C.raw(real);
      for (let i = 0; i < 64; i++) { const v = C.b[i]; this.side[0].b[i] = v && C.owner(v) === 0 ? C.type(v) : 0; this.side[1].b[i] = v && C.owner(v) === 1 ? C.type(v) : 0; }
      this.side[0].castle = C.castle[0].slice(); this.side[1].castle = C.castle[1].slice();
      this.ep = C.ep; this.quiet = C.quiet; this.ply = C.ply;
      const next = 1 - pl, cap = real.cap ? (real.epTake !== undefined ? real.epTake : real.to) : null;
      const tries = C.legal(next).some(x => C.type(C.b[x.from]) === 6 && x.cap);
      const a = { pl, ply: this.ply - 1, kind: 'move', cap, ep: real.epTake !== undefined, check: this.checkLines(C, next), tries };
      this.side[pl].tried = []; this.cur = next; this.log.push(a); this.last = a;
      this.believe(0, a); this.believe(1, a);
      const end = C.result(next);
      let tail = '';
      if (end) {
        const col = KG_COL[end.winner === -1 ? 0 : end.winner];
        tail = end.winner === -1 ? ` ${end.text}` : ` Checkmate: ${this.people ? `${col} wins` : end.winner === 0 ? 'you win' : 'the Scribe wins'}.`;
        this.over = { winner: end.winner, title: end.winner === -1 ? 'A draw' : this.people ? `${col} wins` : end.winner === 0 ? 'You win' : 'The Scribe wins', text: (end.winner === -1 ? end.text : `Checkmate. ${this.people ? `${col} wins` : end.winner === 0 ? 'You win' : 'The Scribe wins'}.`) + ' Both armies are shown.' };
      }
      const said = this.announce(a) + tail;
      return { note: (this.people || pl === 0 ? `${this.who(pl)} ${this.v(pl, 'play', 'plays')} ${mine}${real.promo ? ', a queen' : ''}. ` : '') + said, publicNote: said, caps: cap !== null ? [cap] : [],
        moveFacts: { ok: true, cap, ep: a.ep, check: a.check, tries, promo: !!real.promo, castle: !!real.castle } };
    },
    /* A move played from what the umpire said of it (online, on a page that holds only its own side): one's own
     * move as made, the other player's as announced, a capture taking one's own piece from its square. */
    replay(m) {
      const pl = m.pl, a = m.ok ? { pl, ply: this.ply, kind: 'move', cap: m.cap, ep: !!m.ep, check: m.check || [], tries: !!m.tries } : { pl, ply: this.ply, kind: 'no' };
      const own = !m.hidden && this.side[pl];
      if (!m.ok) { if (own) own.tried.push(m.from + '-' + m.to); this.log.push(a); this.last = a; return { note: this.announce(a), caps: [] }; }
      if (own) {
        const t = own.b[m.from]; own.b[m.from] = 0; own.b[m.to] = t === 6 && (m.to >> 3) === (pl === 0 ? 7 : 0) ? 2 : t;
        const home = pl === 0 ? 0 : 56;
        if (t === 1 && Math.abs(m.to - m.from) === 2) { const [rf, rt] = m.to > m.from ? [home + 7, home + 5] : [home, home + 3]; own.b[rt] = own.b[rf]; own.b[rf] = 0; }
        if (t === 1) own.castle = [false, false];
        if (m.from === home) own.castle[0] = false; if (m.from === home + 7) own.castle[1] = false;
        own.tried = [];
      }
      const them = this.side[1 - pl];
      if (m.cap !== null && m.cap !== undefined && them) {
        them.b[m.cap] = 0; const home = pl === 0 ? 56 : 0;
        if (m.cap === home) them.castle[0] = false; if (m.cap === home + 7) them.castle[1] = false;
      }
      this.ply++; this.cur = 1 - pl; this.log.push(a); this.last = a;
      this.believe(0, a); this.believe(1, a);
      return { note: this.announce(a), caps: m.cap !== null && m.cap !== undefined ? [m.cap] : [] };
    },
    passTurn() { return this.over ? 0 : this.cur; },
    prompt0(me = 0) {
      if (this.over) return this.over.text;
      if (this.cur !== me) return `${this.who(this.cur)} ${this.v(this.cur, 'are', 'is')} to move.`;
      const l = this.last, tried = this.side[me] ? this.side[me].tried.length : 0;
      const heard = l && l.kind === 'move' && l.pl !== me ? this.announce(l) + ' ' : '';
      return `${heard}${tried ? `${tried} ${tried === 1 ? 'try' : 'tries'} refused. ` : ''}Your move: click a piece, then a square.`;
    },
    result() { return this.over || null; },
    snapshot() { return JSON.stringify([this.side, this.cur, this.ply, this.ep, this.quiet, this.log, this.last, this.over]); },
    restore(s) { [this.side, this.cur, this.ply, this.ep, this.quiet, this.log, this.last, this.over] = JSON.parse(s); },
    /* The Scribe plays blind too: it reads only its own pieces and the umpire's announcements. It pictures the
     * enemy army where it began, less what it has taken (Sharp also moves a piece onto each square where the
     * enemy has taken one of its own), and tries first what is most likely to be legal and good: a pawn capture
     * when there is a Try, a recapture where it has just lost a piece, a way out of check, then the move that
     * best develops its pieces against that pictured army. Gentle tries any move, a pawn capture when it can. */
    phantom(pl) {
      const ph = Array(64).fill(0), back = [5, 4, 3, 2, 1, 3, 4, 5], e = 1 - pl;
      for (let c = 0; c < 8; c++) { ph[(e === 0 ? 0 : 56) + c] = back[c]; ph[(e === 0 ? 8 : 48) + c] = 6; }
      for (const a of this.log) {
        if (a.kind !== 'move' || a.cap === null) continue;
        if (a.pl === pl) ph[a.cap] = 0;
        else if (LEVEL.name === 'sharp') ph[a.cap] = 4;
      }
      for (let i = 0; i < 64; i++) if (this.side[pl].b[i]) ph[i] = 0;
      return ph;
    },
    aiPlan(pl = this.cur) {
      const ms = this.legal(pl), own = this.side[pl].b, lvl = LEVEL.name;
      if (!ms.length) return [];
      const l = this.last, theirs = l && l.kind === 'move' && l.pl !== pl ? l : null;
      const pawnCap = m => own[m.from] === 6 && (m.from & 7) !== (m.to & 7);
      if (lvl === 'gentle') {
        const tries = theirs && theirs.tries ? ms.filter(pawnCap) : [];
        const pool = tries.length && Math.random() < 0.7 ? tries : ms.filter(m => !pawnCap(m) || Math.random() < 0.3);
        return [(pool.length ? pool : ms)[(Math.random() * (pool.length || ms.length)) | 0]];
      }
      const ph = this.phantom(pl), V = [0, 0, 9, 3.2, 3, 5, 1];
      const C = Object.create(CHESS), b = Array(64).fill(0);
      for (let i = 0; i < 64; i++) { if (own[i]) b[i] = own[i] + 8 * pl; else if (ph[i]) b[i] = ph[i] + 8 * (1 - pl); }
      Object.assign(C, { b, castle: [[false, false], [false, false]], ep: -1, quiet: 0, ply: this.ply }); C.castle[pl] = this.side[pl].castle.slice();
      const inCheck = theirs && theirs.check.length;
      // Late in the game, pawns are the way to win blind: push them to queen. And with no capture for a long
      // while (as far as it knows: its own pawn moves and every capture), a pawn move keeps the game alive.
      const men = own.filter(Boolean).length + ph.filter(Boolean).length, late = men <= 16;
      let calm = 0; for (let i = this.log.length - 1; i >= 0; i--) { const a = this.log[i]; if (a.kind === 'move' && a.cap !== null) break; calm++; }
      // How many enemy men are left is known exactly: sixteen, less every capture it has made. With the enemy
      // nearly bare, it hunts: it spreads its heavy pieces to cover as many squares as it can, squeezing the king.
      const left = 16 - this.log.filter(a => a.kind === 'move' && a.pl === pl && a.cap !== null).length;
      const hunt = left <= 6 && own.some(t => t === 2 || t === 5), K = new Set(this.side[pl].kb), track = hunt || lvl === 'sharp';
      // How many of the squares the enemy king may be on a move would attack (checking it, or fencing it in).
      const onK = () => { let n = 0; const O = Object.create(CHESS); O.b = C.b.map(v => (v && C.owner(v) === pl ? v : 0)); for (const k of K) if (O.attacked(k, pl)) n++; return n; };
      const onK0 = track ? onK() : 0;
      const cover = () => { let n = 0; const O = Object.create(CHESS); O.b = C.b.map(v => (v && C.owner(v) === pl ? v : 0)); for (let i = 0; i < 64; i++) if (!O.b[i] && O.attacked(i, pl)) n++; return n; };
      const cover0 = hunt ? cover() : 0;
      const score = m => {
        let s = Math.random() * 0.3;
        if (pawnCap(m)) s += theirs && theirs.tries ? 6 : ph[m.to] ? 1 : -4;
        if (theirs && theirs.cap === m.to) s += 6 + (V[own[m.from]] < 4 ? 1 : 0);
        if (ph[m.to] && !pawnCap(m)) s += V[ph[m.to]] * 0.6 - V[own[m.from]] * 0.25;
        if (inCheck) s += own[m.from] === 1 ? 3 : theirs.cap === m.to ? 4 : 0;
        if (own[m.from] === 1 && Math.abs(m.to - m.from) === 2) s += 2.5;
        // The move on the pictured board, as if the square were empty (a pictured piece may well be gone): how it
        // develops, and whether it stands where the pictured army attacks it.
        const s0 = C.snapshot(); C.b[m.to] = 0; const b0 = C.evaluate(pl);
        C.raw({ pl, from: m.from, to: m.to, cap: 0, promo: m.promo }); s += (C.evaluate(pl) - b0) * 2;
        if (C.attacked(m.to, 1 - pl) && !(theirs && theirs.cap === m.to)) s -= V[own[m.from]] * (hunt ? 0.2 : lvl === 'sharp' ? 0.9 : 0.7);
        if (hunt) s += (cover() - cover0) * 0.2;
        if (track && K.size) { const n = onK(); s += (n - onK0) * (hunt ? 1.2 : 0.25) + (hunt && n === K.size ? 3 : 0); }
        C.restore(s0);
        // A piece set where a pictured enemy pawn would take it is a risk.
        const r = m.to >> 3, c = m.to & 7, fr = pl === 0 ? r + 1 : r - 1;
        for (const dc of [-1, 1]) if (fr >= 0 && fr < 8 && c + dc >= 0 && c + dc < 8 && ph[fr * 8 + c + dc] === 6) s -= V[own[m.from]] * 0.4;
        if (own[m.from] === 1 && !inCheck && this.ply < 30 && Math.abs(m.to - m.from) !== 2) s -= 1.5;
        if (own[m.from] === 6 && !pawnCap(m)) { const rank = pl === 0 ? m.to >> 3 : 7 - (m.to >> 3); if (late) s += 0.8 + rank * 0.5; if (m.promo) s += 9; if (calm > 60) s += 3; }
        return s;
      };
      let best = ms[0], bs = -1e9;
      for (const m of ms) { const s = score(m); if (s > bs) { bs = s; best = m; } }
      return [best];
    },
  };
