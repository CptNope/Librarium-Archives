  /* ------------------------------------------------------------ Discs that are flicked (0.97.0)
   * Crokinole and Carrom share one small piece of physics. Millimetres and seconds; z runs towards player 0. A shot is
   * three whole numbers (p where the disc is set, d its direction, v its speed), and a direction is worked out with
   * + - * / alone: Math.sin may differ in its last digit from one browser to the next, and two people playing online
   * have to see the same shot end in the same place. */
  const dscDir = d => { const t = d / 2000, k = 1 + t * t; return [2 * t / k, (1 - t * t) / k]; }; // [sideways, ahead], a unit vector; d from -2000 (a quarter turn left) to 2000
  const dscAim = (sx, cx) => Math.round(2000 * sx / (1 + cx)); // and back: the d nearest to a unit vector
  /* Let the discs run until all are still. D: { x, z, vx, vz, r, m }; W: drag (mm/s²), e (disc to disc), and, as the board
   * has them, pegs [[x, z, r]] with pegE, half and wallE (cushions), and gone(disc, speed), which says why a disc has left the board
   * ('' while it has not). No disc moves more than five millimetres in a step, and two that have
   * run into each other are taken back to the moment they touched, so the angle of a hit is true. */
  function dscRun(D, W, frames) {
    const n = D.length, touched = []; let t = 0, next = 0;
    for (const o of D) o.out = '';
    for (let guard = 0; guard < 60000; guard++) {
      let top = 0; for (const o of D) if (!o.out) { const s = o.vx * o.vx + o.vz * o.vz; if (s > top) top = s; }
      if (frames && t >= next) { frames.push(D.map(o => (o.out ? null : [o.x, o.z]))); next += 1 / 60; }
      if (!top) break;
      const dt = Math.min(1 / 240, 5 / Math.sqrt(top)); t += dt;
      for (const o of D) {
        if (o.out || !(o.vx || o.vz)) continue;
        o.x += o.vx * dt; o.z += o.vz * dt;
        const s = Math.sqrt(o.vx * o.vx + o.vz * o.vz), k = s > W.drag * dt ? 1 - W.drag * dt / s : 0; o.vx *= k; o.vz *= k;
        if (W.half) for (const [a, va] of [['x', 'vx'], ['z', 'vz']]) { const lim = W.half - o.r; if (o[a] > lim) { o[a] = 2 * lim - o[a]; o[va] = -Math.abs(o[va]) * W.wallE; } else if (o[a] < -lim) { o[a] = -2 * lim - o[a]; o[va] = Math.abs(o[va]) * W.wallE; } }
        for (const [px, pz, pr] of W.pegs || []) { const dx = o.x - px, dz = o.z - pz, q = dx * dx + dz * dz, R = o.r + pr; if (q < R * R) { const l = Math.sqrt(q) || 1, nx = dx / l, nz = dz / l, u = o.vx * nx + o.vz * nz; o.x = px + nx * R; o.z = pz + nz * R; if (u < 0) { o.vx -= (1 + W.pegE) * u * nx; o.vz -= (1 + W.pegE) * u * nz; } } }
      }
      for (let i = 0; i < n; i++) { const a = D[i]; if (a.out) continue; for (let j = i + 1; j < n; j++) {
        const b = D[j]; if (b.out || !(a.vx || a.vz || b.vx || b.vz)) continue;
        const dx = b.x - a.x, dz = b.z - a.z, R = a.r + b.r, q = dx * dx + dz * dz; if (q >= R * R) continue;
        const M = a.m + b.m, wx = b.vx - a.vx, wz = b.vz - a.vz, w2 = wx * wx + wz * wz, dw = dx * wx + dz * wz; let back = 0; touched.push([i, j]);
        if (dw < 0 && w2 > 1) { back = (dw + Math.sqrt(dw * dw + w2 * (R * R - q))) / w2; if (!(back > 0 && back <= dt * 1.5)) back = 0; }
        a.x -= a.vx * back; a.z -= a.vz * back; b.x -= b.vx * back; b.z -= b.vz * back;
        const ex = b.x - a.x, ez = b.z - a.z, l = Math.sqrt(ex * ex + ez * ez), nx = l > 1e-9 ? ex / l : 1, nz = l > 1e-9 ? ez / l : 0, over = R - l, u = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
        if (u > 0) { const J = (1 + W.e) * u / M; a.vx -= J * b.m * nx; a.vz -= J * b.m * nz; b.vx += J * a.m * nx; b.vz += J * a.m * nz; }
        a.x += a.vx * back; a.z += a.vz * back; b.x += b.vx * back; b.z += b.vz * back;
        if (over > 0) { a.x -= nx * over * b.m / M; a.z -= nz * over * b.m / M; b.x += nx * over * a.m / M; b.z += nz * over * a.m / M; }
      } }
      for (const o of D) if (!o.out) { const why = W.gone(o, Math.sqrt(o.vx * o.vx + o.vz * o.vz)); if (why) { o.out = why; o.at = t; o.vx = o.vz = 0; } }
    }
    return { touched, time: t };
  }
  // Nobody's finger is perfectly steady: every shot, yours and the Scribe's, goes a little astray (steady 1; larger is wilder).
  const dscShake = () => Math.random() + Math.random() + Math.random() - 1.5;
  const dscSteady = { sharp: 1, fair: 2.2, gentle: 4.5 };

  /* -------------------------------------------------------------- Crokinole
   * The Canadian board: a round field of three rings, eight pegs and a hole. discs: [owner, x, z]. */
  const CRK = { R5: 304.8, R10: 203.2, R15: 101.6, edge: 330, hole: 17.5, r: 15.9, pegR: 4.4 };
  CRK.pegs = [[1, 2.414], [2.414, 1]].flatMap(([a, b]) => { const k = CRK.R15 / Math.sqrt(a * a + b * b); return [[a, b], [-a, b], [a, -b], [-a, -b]].map(([x, z]) => [x * k, z * k, CRK.pegR]); });
  const CRK_W = { drag: 1500, e: 0.82, pegs: CRK.pegs, pegE: 0.72, gone: (o, s) => { const q = o.x * o.x + o.z * o.z; if (q > CRK.edge * CRK.edge) return 'ditch'; if (q < 81 && s < 290 && Math.sqrt(q) + s * 0.01 < 9) return 'twenty'; if (!s && q > (CRK.R5 - CRK.r) * (CRK.R5 - CRK.r)) return 'line'; return ''; } };
  const crkRing = (x, z) => { const q = Math.sqrt(x * x + z * z) + CRK.r; return q <= CRK.R15 ? 15 : q <= CRK.R10 ? 10 : 5; }; // on a line: the lower
  const CROKINOLE = {
    id: 'crokinole', name: 'Crokinole', dice: false, first: 0, flick: true, DIM: CRK, dir: dscDir, VMIN: 300, VMAX: 3600,
    variants: [{ id: 'one', label: 'One round' }, { id: 'four', label: 'Four rounds' }, { id: 'hundred', label: 'First to 100' }], variant: 'one', variantLabel: 'Length',
    setVariant(id) { this.variant = id === 'four' || id === 'hundred' ? id : 'one'; },
    get rules() {
      return [
        'Each side has twelve discs. Take turns to flick one from the outer line, anywhere in your own quarter of the board. You go first; in later rounds the start changes sides.',
        'If the other side has a disc on the board, your shot must hit one, directly or by way of another disc. If it does not, your disc comes off, and so does any other disc of yours that was struck.',
        'If the other side has none, your disc must stop in the middle circle, or touching its line, or it comes off.',
        'A disc that drops into the hole is worth twenty. It is taken out and counted at the end of the round. A disc that stops on the outer line, or leaves the board, is out.',
        'When all the discs are played, count 15 for each disc in the middle circle, 10 in the next ring and 5 in the outer one, with 20 for each in the hole. A disc on a line counts the lower.',
        this.variant === 'four' ? 'The better total wins the round, for two points; a tie gives one each. The most points after four rounds wins. If they are level, another round is played.' : this.variant === 'hundred' ? 'The better total scores the difference. The first to 100 wins.' : 'The better total wins.',
        'No finger is perfectly steady: every shot, yours and the Scribe\'s, strays a little from its aim.'
      ];
    },
    source: 'The rules of the World Crokinole Championship, for two. The speed of the board, the bounce of the pegs and the wander of a shot are the hall\'s.',
    init() { this.discs = []; this.left = [12, 12]; this.twenties = [0, 0]; this.round = 1; this.score = [0, 0]; this.starter = 0; this.toMove = 0; this.last = null; this.sums = null; this.over = null; },
    // Where a disc is set: p from -1000 to 1000 along the player's quarter of the outer line.
    spot(pl, p) { const t = p / 1000 * 0.386, k = 1 + t * t, s = pl ? -1 : 1; return [s * CRK.R5 * 2 * t / k, s * CRK.R5 * (1 - t * t) / k]; },
    // The direction from a spot towards a point.
    aimAt(pl, p, x, z) { const [sx, sz] = this.spot(pl, p), s = pl ? -1 : 1, dx = s * (x - sx), dz = -s * (z - sz), l = Math.sqrt(dx * dx + dz * dz) || 1; return dz <= 0 ? (dx < 0 ? -2000 : 2000) : dscAim(dx / l, dz / l); },
    shot(pl, p, d, v) { const c = (n, a, b) => Math.max(a, Math.min(b, Math.round(+n || 0))); return { pl, kind: 'flick', free: true, p: c(p, -1000, 1000), d: c(d, -2000, 2000), v: c(v, this.VMIN, this.VMAX) }; },
    aimed(pl, a, wild = 1) { return this.shot(pl, a.p, +a.d + dscShake() * 14 * wild, +a.v * (1 + dscShake() * 0.034 * wild)); }, // about a third of a degree, and a fiftieth of the strength
    blocked(pl, p) { const [x, z] = this.spot(pl, p); return this.discs.some(([, a, b]) => (a - x) * (a - x) + (b - z) * (b - z) < 4 * CRK.r * CRK.r); },
    legal(pl) { if (this.over || pl !== this.toMove) return []; let p = 0; for (let k = 0; k < 40 && this.blocked(pl, p); k++) p = (k % 2 ? -1 : 1) * 50 * ((k >> 1) + 1); return [this.shot(pl, p, this.aimAt(pl, p, 0, 0), 975)]; },
    can(m) { return !this.over && m.pl === this.toMove && !this.blocked(m.pl, m.p); },
    // Play a shot out without changing anything: where every disc ends, and what the rules make of it.
    run(m, frames) {
      const [x, z] = this.spot(m.pl, m.p), [a, b] = dscDir(m.d), s = m.pl ? -1 : 1, foe = 1 - m.pl;
      const D = this.discs.map(([o, x, z]) => ({ o, x, z, vx: 0, vz: 0, r: CRK.r, m: 1 })); D.push({ o: m.pl, x, z, vx: s * a * m.v, vz: -s * b * m.v, r: CRK.r, m: 1 });
      const me = D.length - 1, { touched } = dscRun(D, CRK_W, frames), foes = this.discs.some(c => c[0] === foe), struck = new Set(); let hit = false;
      for (const [i, j] of touched) { struck.add(i); struck.add(j); if (D[i].o !== D[j].o) hit = true; }
      const S = D[me], mid = CRK.R15 + CRK.r, valid = foes ? hit : S.out === 'twenty' || (!S.out && S.x * S.x + S.z * S.z <= mid * mid), off = [];
      if (!valid) D.forEach((o, i) => { if (o.o === m.pl && (i === me || struck.has(i)) && (o.out !== 'ditch' && o.out !== 'line')) { o.out = 'foul'; off.push(i); } });
      return { D, valid, hit, foes, off };
    },
    apply(m) {
      const pl = m.pl, foe = 1 - pl, R = this.run(m), me = pl === 0, who = me ? 'You' : 'The Scribe', gone = [0, 0], tw = [0, 0], S = R.D[R.D.length - 1];
      for (const o of R.D) { if (o.out === 'twenty') tw[o.o]++; else if (o.out && o !== S) gone[o.o]++; }
      this.twenties[0] += tw[0]; this.twenties[1] += tw[1]; this.left[pl]--; this.discs = R.D.filter(o => !o.out).map(o => [o.o, o.x, o.z]); this.last = { pl, p: m.p, d: m.d, v: m.v };
      const n = k => ['no discs', 'one disc', 'two discs', 'three discs', 'four discs'][k] || `${k} discs`; let note;
      if (!R.valid) note = R.foes ? `${who} did not touch a disc of ${me ? 'the Scribe\'s' : 'yours'}, so the shot comes off.` : `${who} did not reach the middle circle, so the disc comes off.`;
      else if (S.out === 'twenty') note = me ? 'In the hole: twenty!' : 'The Scribe drops one in the hole: twenty.';
      else note = [gone[foe] ? `${n(gone[foe])} of ${me ? 'the Scribe\'s' : 'yours'} knocked off` : R.foes ? 'A hit' : '', S.out ? `${me ? 'yours' : 'the Scribe\'s'} went off too` : `${me ? 'yours' : 'the Scribe\'s'} lies on ${crkRing(S.x, S.z)}`].filter(Boolean).join(', and ') + '.';
      note = note[0].toUpperCase() + note.slice(1); if (R.valid && S.out !== 'twenty' && tw[pl]) note += ` ${me ? 'You also sent' : 'It also sent'} one into the hole.`;
      this.toMove = foe; const res = { note, hits: R.hit, twenty: tw[pl], valid: R.valid };
      if (!this.left[0] && !this.left[1]) res.note += ' ' + this.count();
      return res;
    },
    sum(pl) { return this.twenties[pl] * 20 + this.discs.reduce((t, [o, x, z]) => t + (o === pl ? crkRing(x, z) : 0), 0); },
    count() {
      const a = this.sum(0), b = this.sum(1), w = a > b ? 0 : b > a ? 1 : -1; this.sums = [a, b]; let say = `The round: ${a} to you and ${b} to the Scribe.`;
      if (this.variant === 'one') { this.over = { winner: w, text: w < 0 ? `Both sides have ${a}: a draw.` : `${w === 0 ? 'You win' : 'The Scribe wins'} the round, ${Math.max(a, b)} to ${Math.min(a, b)}.` }; return say; }
      if (this.variant === 'four') { if (w < 0) { this.score[0]++; this.score[1]++; } else this.score[w] += 2; } else if (w >= 0) this.score[w] += Math.abs(a - b);
      const [s, t] = this.score, lead = s > t ? 0 : 1;
      if (this.variant === 'four' ? this.round >= 4 && s !== t : Math.max(s, t) >= 100) { this.over = { winner: lead, text: `${lead === 0 ? 'You win' : 'The Scribe wins'}, ${Math.max(s, t)} points to ${Math.min(s, t)}.` }; return say; }
      if (this.round >= 30) { this.over = { winner: s === t ? -1 : lead, text: `Thirty rounds are enough: ${s} points to ${t}.` }; return say; }
      this.round++; this.discs = []; this.left = [12, 12]; this.twenties = [0, 0]; this.starter = 1 - this.starter; this.toMove = this.starter;
      return say + ` That makes ${s} to ${t}. Round ${this.round}: ${this.starter === 0 ? 'you start' : 'the Scribe starts'}.`;
    },
    passTurn() { return this.over ? 0 : this.toMove; }, result() { return this.over; }, ended() { return !!this.over; }, final() { return this.over; },
    // How good a board is for a player: the count, with a little more for a disc behind a peg.
    worth(D, pl) {
      let t = 0; for (const o of D) { if (o.out === 'twenty') { t += o.o === pl ? 20 : -20; continue; } if (o.out) continue; const g = crkRing(o.x, o.z), s = o.o === pl ? 1 : -1, hid = CRK.pegs.some(([x, z]) => (x - o.x) * (x - o.x) + (z - o.z) * (z - o.z) < 1300 && x * x + z * z > o.x * o.x + o.z * o.z); t += s * (g + (hid ? 2.5 : 0)); }
      return t;
    },
    /* The Scribe tries many shots in its head (Gentle a few, Sharp many), tries the best again with a shaking finger,
     * and plays the one that does best on average. Its finger shakes more at the lower levels. */
    aiPlan(pl) {
      const lvl = LEVEL.name, wild = dscSteady[lvl], foes = this.discs.filter(c => c[0] !== pl), all = [], add = (p, d, v) => { if (!this.blocked(pl, p)) all.push(this.shot(pl, p, d, v)); };
      const spots = lvl === 'sharp' ? [-900, -600, -300, 0, 300, 600, 900] : lvl === 'fair' ? [-800, -400, 0, 400, 800] : [-500, 0, 500];
      if (!foes.length) for (const p of spots) for (const v of [930, 960, 975, 990]) add(p, this.aimAt(pl, p, 0, 0), v);
      else for (const [, x, z] of foes) for (const p of spots) { const [sx, sz] = this.spot(pl, p), dx = x - sx, dz = z - sz, l = Math.sqrt(dx * dx + dz * dz) || 1; for (const o of lvl === 'gentle' ? [0] : [-20, -9, 0, 9, 20]) for (const v of lvl === 'sharp' ? [1050, 1400, 2000] : [1500]) add(p, this.aimAt(pl, p, x - dz / l * o, z + dx / l * o), v); }
      const cap = lvl === 'sharp' ? 420 : lvl === 'fair' ? 110 : 14; for (let i = all.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [all[i], all[j]] = [all[j], all[i]]; }
      const best = all.slice(0, cap).map(m => ({ m, w: this.worth(this.run(m).D, pl) })).sort((a, b) => b.w - a.w).slice(0, lvl === 'sharp' ? 10 : lvl === 'fair' ? 4 : 1);
      let pick = null, top = -1e9; const tries = lvl === 'sharp' ? 8 : 4; for (const { m } of best) { let w = 0; for (let k = 0; k < tries; k++) w += this.worth(this.run(this.aimed(pl, m, wild)).D, pl) / tries; if (w > top) { top = w; pick = m; } }
      return [this.aimed(pl, pick || this.legal(pl)[0], wild)];
    },
  };

  /* ---------------------------------------------------------------- Carrom
   * The Indian board, 74 cm square, with a pocket in each corner. men: [colour, x, z], colour 0 white, 1 black, 2 the
   * queen. white is the player with the white men, who breaks. queen is null on the board, 'wait' in the pocket until
   * the next stroke covers it, or the number of the player who has covered it. */
  const CRM = { half: 370, pocket: 22.25, r: 15.5, R: 20.65, base: 252.6, reach: 219, outer: 85 };
  CRM.pockets = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [a * (CRM.half - CRM.pocket), b * (CRM.half - CRM.pocket)]);
  const CRM_W = { drag: 900, e: 0.88, half: CRM.half, wallE: 0.72, gone: o => (CRM.pockets.some(([x, z]) => (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z) < 480) ? 'pocket' : '') };
  // The opening: the queen, six men round her in turn, and twelve round them, three white ones making a Y with the first ring's.
  const CRM_START = (() => {
    const u = 31.2, h = 0.8660254037844386, dirs = [[0, -1], [h, -0.5], [h, 0.5], [0, 1], [-h, 0.5], [-h, -0.5]], out = [[2, 0, 0]];
    dirs.forEach(([x, z], k) => out.push([k % 2, x * u, z * u])); // the first ring: white and black in turn
    dirs.forEach(([x, z], k) => { const [a, b] = dirs[(k + 1) % 6]; out.push([k % 2, x * 2 * u, z * 2 * u], [k % 2 ? 0 : 1, (x + a) * u, (z + b) * u]); }); // the second: white beyond white, and the rest in turn
    return out;
  })();
  const CARROM = {
    id: 'carrom', name: 'Carrom', dice: false, first: 0, flick: true, DIM: CRM, START: CRM_START, dir: dscDir, VMIN: 300, VMAX: 5200,
    variants: [{ id: 'board', label: 'One board' }, { id: 'game', label: 'To 25 points' }], variant: 'board', variantLabel: 'Length',
    setVariant(id) { this.variant = id === 'game' ? 'game' : 'board'; },
    get rules() {
      return [
        'Flick the striker from between your two base lines to send the men into the corner pockets. The side with the white men breaks; you have them first. Nine men are yours, nine the other side\'s, and the red queen is for either.',
        'Pocket a man of your own and you play again. Pocket none, and the turn passes. A man of the other side\'s that you pocket counts for them.',
        'The queen may be pocketed once you have a man in. You must then cover her: pocket one of your own men in the same stroke or the next. If you do not, she goes back to the centre.',
        'If the striker goes into a pocket, one of your men comes out as a due, with any of yours pocketed by that stroke. If you have none in, you owe it.',
        'Whoever has all nine men in first wins the board, provided the queen has been covered. The winner scores one for each man the other side still has on the board, and three for covering the queen.',
        'If you pocket your last man while the queen is still on the board, you lose the board and three points. If you pocket the other side\'s last man, you lose your own men still on the board and three more.',
        this.variant === 'game' ? 'The first to 25 points wins, or whoever leads after eight boards. The break changes sides each board. From 22 points on, the queen no longer counts.' : 'One board decides the game.'
      ];
    },
    source: 'The laws of the International Carrom Federation, as the Maharashtra Carrom Association prints them, for two. Left out: fouls of the hand, time limits and choosing where a due is put, which the hall does. The speed of the board and the wander of a shot are the hall\'s.',
    init() { this.score = [0, 0]; this.boardNo = 1; this.over = null; this.deal(0); },
    deal(white) { this.white = white; this.men = CRM_START.map(m => m.slice()); this.pot = [0, 0]; this.due = [0, 0]; this.queen = null; this.broken = false; this.tries = 0; this.strokes = 0; this.toMove = white; this.last = null; },
    col(pl) { return pl === this.white ? 0 : 1; }, onBoard(pl) { const c = this.col(pl); return this.men.filter(m => m[0] === c).length; },
    spot(pl, p) { const s = pl ? -1 : 1; return [s * p / 1000 * CRM.reach, s * CRM.base]; },
    aimAt(pl, p, x, z) { return CROKINOLE.aimAt.call(this, pl, p, x, z); }, shot(pl, p, d, v) { return CROKINOLE.shot.call(this, pl, p, d, v); },
    aimed(pl, a, wild = 1) { return this.shot(pl, a.p, +a.d + dscShake() * 5 * wild * (wild > 1 ? 1.7 : 1), +a.v * (1 + dscShake() * 0.03 * wild)); },
    blocked(pl, p) { const [x, z] = this.spot(pl, p), q = (CRM.r + CRM.R) * (CRM.r + CRM.R); return this.men.some(([, a, b]) => (a - x) * (a - x) + (b - z) * (b - z) < q); },
    legal(pl) { if (this.over || pl !== this.toMove) return []; let p = 0; for (let k = 0; k < 40 && this.blocked(pl, p); k++) p = (k % 2 ? -1 : 1) * 50 * ((k >> 1) + 1); return [this.shot(pl, p, 0, this.broken ? 2000 : 4200)]; },
    can(m) { return !this.over && m.pl === this.toMove && !this.blocked(m.pl, m.p); },
    run(m, frames) {
      const [x, z] = this.spot(m.pl, m.p), [a, b] = dscDir(m.d), s = m.pl ? -1 : 1, D = this.men.map(([c, x, z]) => ({ c, x, z, vx: 0, vz: 0, r: CRM.r, m: 5.25 }));
      D.push({ c: 3, x, z, vx: s * a * m.v, vz: -s * b * m.v, r: CRM.R, m: 15 }); const { touched } = dscRun(D, CRM_W, frames);
      return { D, touched: touched.length > 0 };
    },
    // Put men (or the queen) back near the centre, on the first free place.
    put(c, n = 1) {
      const free = (x, z) => this.men.every(([, a, b]) => (a - x) * (a - x) + (b - z) * (b - z) >= 961);
      while (n-- > 0) {
        if (c === 2 && free(0, 0)) { this.men.push([2, 0, 0]); continue; }
        search: for (let ring = 1; ring < 12; ring++) for (let k = 0; k < 24; k++) { const [a, b] = dscDir((k % 12) * 330 - 1815), s = k < 12 ? 1 : -1, q = 24 + ring * 9, x = a * q * s, z = -b * q * s; if (free(x, z)) { this.men.push([c, x, z]); break search; } }
      }
    },
    apply(m) {
      const pl = m.pl, foe = 1 - pl, me = pl === 0, R = this.run(m), mine = this.col(pl), inn = c => R.D.filter(o => o.c === c && o.out).length, own = inn(mine), theirs = inn(1 - mine), q = inn(2) > 0, st = inn(3) > 0;
      const You = me ? 'You' : 'The Scribe', your = me ? 'your' : 'its', say = [], n = (k, w) => `${['no', 'one', 'two', 'three', 'four'][k] || k} ${k === 1 ? w[0] : w[1]}`, MEN = ['man', 'men'];
      this.men = R.D.filter(o => o.c < 3 && !o.out).map(o => [o.c, o.x, o.z]); this.strokes++; this.last = { pl, p: m.p, d: m.d, v: m.v };
      const before = this.pot[pl], owed = this.due[pl] > 0, was = this.queen; this.pot[pl] += own; this.pot[foe] += theirs; let go = own > 0;
      if (!this.broken && !R.touched) {
        this.tries++; if (this.tries < 3) return { note: `${You} touched no man. ${me ? 'Break' : 'It breaks'} again.`, own: 0 };
        this.broken = true; this.toMove = foe; return { note: `${You} touched no man in three tries, so the turn passes.`, own: 0 };
      }
      this.broken = true;
      if (theirs) say.push(`${You} pocketed ${n(theirs, MEN)} of ${me ? 'the Scribe\'s' : 'yours'}`);
      if (own && !st) say.push(`${You} pocketed ${n(own, MEN)}`);
      if (st) {
        this.pot[pl] -= own; this.put(mine, own); this.due[pl]++; say.push(`${me ? 'Your' : 'The Scribe\'s'} striker went in${own ? `, so ${n(own, MEN)} came back` : ''}, with a due to pay`);
        if (q || was === 'wait') { this.queen = null; this.put(2); say.push('The queen went back'); }
      } else if (q) {
        if (owed || (!before && !own)) { this.queen = null; this.put(2); say.push(owed ? `The queen went back, because ${me ? 'you owe' : 'it owes'} a man` : `The queen went back, because ${me ? 'you have' : 'it has'} no man in yet`); }
        else if (own >= (before ? 1 : 2)) { this.queen = pl; say.push(`${You} pocketed and covered the queen`); }
        else { this.queen = 'wait'; go = true; say.push(`${You} pocketed the queen, and must cover her with ${your} next stroke`); }
      } else if (was === 'wait') {
        if (own) { this.queen = pl; say.push('That covers the queen'); } else { this.queen = null; this.put(2); say.push('The queen was not covered, and went back'); }
      }
      let paid = 0; while (this.due[pl] && this.pot[pl]) { this.due[pl]--; this.pot[pl]--; this.put(mine); paid++; } if (paid) say.push(`${me ? 'You paid' : 'The Scribe paid'} ${n(paid, ['due', 'dues'])}`);
      const left = this.onBoard(pl), other = this.onBoard(foe), covered = this.queen === 0 || this.queen === 1, res = { own: st ? 0 : own, theirs, queen: q, striker: st };
      if (!left || !other) {
        const three = w => (this.score[w] >= 22 ? 1 : 3), add = w => (this.score[w] >= 22 ? 0 : 3); let w, pts;
        if (!left && covered) { w = pl; pts = other ? other + (this.queen === pl ? add(pl) : 0) : three(pl); } else if (!left) { w = foe; pts = three(foe); say.push(`${me ? 'Your' : 'Its'} last man went in before the queen was covered`); } else { w = foe; pts = left + add(foe); say.push(`That was ${me ? 'the Scribe\'s' : 'your'} last man`); }
        res.note = say.join('. ') + '. ' + this.settle(w, pts); return res;
      }
      if (this.strokes >= 300) { const w = left < other ? pl : other < left ? foe : -1; this.over = { winner: w, text: `Three hundred strokes are enough: ${w < 0 ? 'the board is drawn' : `${w === 0 ? 'you have' : 'the Scribe has'} fewer men left`}.` }; }
      this.toMove = go ? pl : foe; if (!say.length) say.push(me ? 'Nothing in' : 'The Scribe pocketed nothing');
      res.note = say.join('. ') + (go ? `. ${me ? 'You play' : 'It plays'} again.` : '.'); return res;
    },
    settle(w, pts) {
      this.score[w] += pts; const [a, b] = this.score, say = `${w === 0 ? 'You win' : 'The Scribe wins'} the board and ${pts === 1 ? 'one point' : pts + ' points'}.`;
      if (this.variant === 'board') { this.over = { winner: w, text: say }; return say; }
      if (Math.max(a, b) >= 25 || this.boardNo >= 8) { const k = a > b ? 0 : b > a ? 1 : -1; this.over = { winner: k, text: `${k < 0 ? 'A draw' : k === 0 ? 'You win' : 'The Scribe wins'}, ${Math.max(a, b)} points to ${Math.min(a, b)}.` }; return say; }
      this.boardNo++; this.deal(1 - this.white); return `${say} That makes ${a} to ${b}. Board ${this.boardNo}: ${this.white === 0 ? 'you break, with the white men' : 'the Scribe breaks, and you have the black men'}.`;
    },
    passTurn() { return this.over ? 0 : this.toMove; }, result() { return this.over; }, ended() { return !!this.over; }, final() { return this.over; },
    // What a stroke is worth: men in, the queen, the striker lost, and how near the pockets the rest are left.
    worth(m) {
      const pl = m.pl, c = this.col(pl), D = this.run(m).D; let t = 0, own = 0, st = false, q = false;
      const near = o => { let best = 1e9; for (const [x, z] of CRM.pockets) best = Math.min(best, (o.x - x) * (o.x - x) + (o.z - z) * (o.z - z)); return 60 / (60 + Math.sqrt(best)); };
      for (const o of D) { if (o.c === 3) { st = !!o.out; continue; } if (o.out) { if (o.c === c) own++; else if (o.c === 2) q = true; else t -= 9; } else if (o.c !== 2) t += (o.c === c ? 1.6 : -1.2) * near(o) - (o.c === c && (pl ? -o.z : o.z) > CRM.base - 34 ? 1.5 : 0); }
      if (st) return t - 14; t += own * 10 + (own ? 5 : 0); if (this.queen === 'wait') t += own ? 16 : -4; if (q) t += this.pot[pl] || own > 1 ? 14 : -3;
      const mineLeft = this.onBoard(pl) - own; if (!mineLeft) t += this.queen === 0 || this.queen === 1 || (own && (q || this.queen === 'wait')) ? 60 : -60; return t;
    },
    // The Scribe lines a man of its own up with each pocket and works back to where the striker has to be.
    aiPlan(pl) {
      const lvl = LEVEL.name, wild = dscSteady[lvl], c = this.col(pl), s = pl ? -1 : 1, all = [];
      if (!this.broken) return [this.aimed(pl, this.shot(pl, 0, 0, 4200), wild)];
      const want = this.men.filter(m => m[0] === c || (m[0] === 2 && this.pot[pl] && !this.due[pl]));
      for (const [, x, z] of want) for (const [px, pz] of CRM.pockets) {
        const dx = px - x, dz = pz - z, l = Math.sqrt(dx * dx + dz * dz) || 1, gx = x - dx / l * (CRM.r + CRM.R), gz = z - dz / l * (CRM.r + CRM.R);
        for (let p = -1000; p <= 1000; p += lvl === 'sharp' ? 125 : 250) {
          const [sx, sz] = this.spot(pl, p), ax = gx - sx, az = gz - sz, al = Math.sqrt(ax * ax + az * az) || 1, cut = (ax * dx + az * dz) / (al * l); if (cut < 0.3 || -s * az <= 0 || this.blocked(pl, p)) continue;
          all.push({ easy: cut - (al + l) / 1500, m: this.shot(pl, p, this.aimAt(pl, p, gx, gz), Math.min(5000, 900 + (al + l) * 1.6 / Math.sqrt(cut))) });
        }
      }
      for (const [, x, z] of this.men.filter(m => m[0] !== 1 - c)) for (const p of [-700, 0, 700]) if (!this.blocked(pl, p) && s * z < CRM.base - 30) all.push({ easy: -2, m: this.shot(pl, p, this.aimAt(pl, p, x, z), 2600) }); // or just hit something
      // A man behind its own base line can only be reached off a cushion: sweep the board with hard shots.
      if (!all.some(a => a.easy > -2)) { const step = lvl === 'sharp' ? 54 : lvl === 'fair' ? 90 : 300; for (let p = -900; p <= 900; p += 300) if (!this.blocked(pl, p)) for (let d = -1100 + ((Math.random() * step) | 0); d <= 1100; d += step) all.push({ easy: -1, m: this.shot(pl, p, d, 3900) }); }
      all.sort((a, b) => b.easy - a.easy); const swept = all.length && all[0].easy === -1, cap = swept ? 300 : lvl === 'sharp' ? 90 : lvl === 'fair' ? 40 : 8, keep = lvl === 'sharp' ? 7 : lvl === 'fair' ? 4 : 1;
      const best = all.slice(0, cap).map(a => ({ m: a.m, w: this.worth(a.m) })).sort((a, b) => b.w - a.w).slice(0, keep);
      let pick = null, top = -1e9; const tries = lvl === 'sharp' ? 6 : 4; for (const { m } of best) { let w = 0; for (let k = 0; k < tries; k++) w += this.worth(this.aimed(pl, m, wild)) / tries; if (w > top) { top = w; pick = m; } }
      return [this.aimed(pl, pick || this.legal(pl)[0], wild)];
    },
  };
