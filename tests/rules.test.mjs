import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rules = require('../js/rules.js');
const { ur: UR, senet: SENET } = rules;

const P0 = 0, P1 = 1;

/* ---------------------------------------------------------- Royal Game of Ur */

test('Ur: a throw of 0 has no moves', () => {
  UR.init();
  assert.deepEqual(UR.legal(P0, 0), []);
});

test('Ur: only one entry move is offered when several pieces wait', () => {
  UR.init();
  const moves = UR.legal(P0, 2);
  assert.equal(moves.length, 1);
  assert.equal(moves[0].from, 0);
  assert.equal(moves[0].to, 2);
});

test('Ur: landing on a rosette earns another throw', () => {
  UR.init();
  for (const sq of [4, 8, 14]) assert.equal(UR.extra({ to: sq }), true);
  assert.equal(UR.extra({ to: 5 }), false);
});

test('Ur: captures happen only in the shared middle row', () => {
  UR.init();
  UR.pos[P0][0] = 3; UR.pos[P1][0] = 6;
  const cap = UR.legal(P0, 3).find(m => m.i === 0);
  assert.equal(cap.to, 6);
  assert.equal(cap.cap, 0);
  UR.apply(cap);
  assert.equal(UR.pos[P1][0], 0, 'captured piece returns to the start');
});

test('Ur: private squares never clash between players', () => {
  UR.init();
  UR.pos[P0][0] = 1; UR.pos[P1][0] = 3;
  const m = UR.legal(P0, 2).find(x => x.i === 0);
  assert.equal(m.to, 3);
  assert.equal(m.cap, -1, 'square 3 is in each player\'s own row');
});

test('Ur: the central rosette is safe', () => {
  UR.init();
  UR.pos[P0][0] = 6; UR.pos[P1][0] = 8;
  assert.equal(UR.legal(P0, 2).some(m => m.i === 0), false);
});

test('Ur: bearing off needs an exact throw', () => {
  UR.init();
  UR.pos[P0][0] = 13;
  assert.equal(UR.legal(P0, 2).find(m => m.i === 0).to, 15);
  assert.equal(UR.legal(P0, 3).some(m => m.i === 0), false);
});

test('Ur: dice values follow four binary dice', () => {
  const counts = [0, 0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) counts[UR.roll().value]++;
  rules.DICE_P.forEach((p, v) => assert.ok(Math.abs(counts[v] / 20000 - p) < 0.02, `value ${v}`));
});

/* ------------------------------------------------------------------- Senet */

test('Senet: no white sticks counts as 5, and 1/4/5 throw again', () => {
  let saw5 = false;
  for (let i = 0; i < 400; i++) { const r = SENET.roll(); if (r.faces.every(f => f === 0)) { assert.equal(r.value, 5); saw5 = true; } }
  assert.ok(saw5);
  assert.deepEqual([1, 2, 3, 4, 5].map(v => SENET.extra({}, v)), [true, false, false, true, true]);
});

test('Senet: landing on a lone opponent swaps places', () => {
  SENET.init();
  SENET.pos = [[12, 31, 31, 31, 31], [14, 31, 31, 31, 31]];
  const m = SENET.legal(P0, 2)[0];
  assert.equal(m.swap, 0);
  SENET.apply(m);
  assert.equal(SENET.pos[P0][0], 14);
  assert.equal(SENET.pos[P1][0], 12);
});

test('Senet: two pieces side by side guard each other', () => {
  SENET.init();
  SENET.pos = [[12, 31, 31, 31, 31], [14, 15, 31, 31, 31]];
  assert.equal(SENET.legal(P0, 2).length, 0);
});

test('Senet: three in a row cannot be passed', () => {
  SENET.init();
  SENET.pos = [[11, 31, 31, 31, 31], [12, 13, 14, 31, 31]];
  assert.equal(SENET.legal(P0, 5).length, 0);
});

test('Senet: every piece must stop on house 26', () => {
  SENET.init();
  SENET.pos = [[24, 31, 31, 31, 31], [1, 31, 31, 31, 31]];
  assert.equal(SENET.legal(P0, 3).length, 0, 'cannot jump past 26');
  assert.equal(SENET.legal(P0, 2)[0].to, 26);
});

test('Senet: the House of Water washes a piece back to 15', () => {
  SENET.init();
  SENET.pos = [[26, 31, 31, 31, 31], [1, 31, 31, 31, 31]];
  const m = SENET.legal(P0, 1)[0];
  assert.equal(m.water, true);
  SENET.apply(m);
  assert.equal(SENET.pos[P0][0], 15);
});

test('Senet: houses 28, 29 and 30 need an exact 3, 2 or 1', () => {
  for (const [sq, need] of [[28, 3], [29, 2], [30, 1]]) {
    SENET.init();
    SENET.pos = [[sq, 31, 31, 31, 31], [1, 31, 31, 31, 31]];
    for (let r = 1; r <= 5; r++) assert.equal(SENET.legal(P0, r).length, r === need ? 1 : 0, `house ${sq}, throw ${r}`);
  }
});

/* ------------------------------------------------------- full simulated games */

function simulate(G, games) {
  const wins = [0, 0];
  for (let n = 0; n < games; n++) {
    G.init();
    let pl = 0, turns = 0;
    for (;;) {
      assert.ok(++turns < 5000, `${G.id} game ${n} did not finish`);
      const r = G.roll(), moves = G.legal(pl, r.value);
      if (!moves.length) { pl = 1 - pl; continue; }
      const m = G.ai(moves);
      G.apply(m);
      if (G.id === 'senet') {
        const seen = new Set();
        for (const p of [0, 1]) for (const q of G.pos[p]) if (q <= 30) {
          assert.ok(!seen.has(q), `two pieces on house ${q}`); seen.add(q);
          assert.notEqual(q, 27, 'a piece was left in the House of Water');
        }
      } else {
        for (const p of [0, 1]) {
          const on = G.pos[p].filter(q => q > 0 && q < 15);
          assert.equal(new Set(on).size, on.length, 'two of one player\'s pieces share a square');
        }
        const a = G.pos[0].filter(q => q >= 5 && q <= 12);
        assert.ok(!G.pos[1].some(q => a.includes(q)), 'both players share a middle square');
      }
      if (G.done(pl)) { wins[pl]++; break; }
      if (!G.extra(m, r.value)) pl = 1 - pl;
    }
  }
  return wins;
}

test('Ur: 500 AI-vs-AI games finish with no illegal positions', () => {
  const w = simulate(UR, 500);
  assert.equal(w[0] + w[1], 500);
});

test('Senet: 500 AI-vs-AI games finish with no illegal positions', () => {
  const w = simulate(SENET, 500);
  assert.equal(w[0] + w[1], 500);
});

/* ------------------------------------------------------- Nine Men's Morris */
const { morris: MORRIS, oware: OWARE, brandubh: BR } = rules;

test("Morris: the board has 24 points, 16 mills and 32 lines", () => {
  assert.equal(MORRIS.MILLS.length, 16);
  assert.equal(MORRIS.ADJ.reduce((a, n) => a + n.length, 0) / 2, 32);
});

test('Morris: placing comes first, then moving along lines', () => {
  MORRIS.init();
  assert.equal(MORRIS.legal(0).length, 24);
  assert.ok(MORRIS.legal(0).every(m => m.type === 'place'));
  MORRIS.hand = [0, 0];
  MORRIS.board[0] = 0;
  assert.deepEqual(MORRIS.legal(0).map(m => m.to).sort(), [1, 7]);
});

test('Morris: a mill asks for a removal and protects pieces in mills', () => {
  MORRIS.init();
  MORRIS.board[0] = 0; MORRIS.board[1] = 0; MORRIS.hand[0] = 7;
  MORRIS.board[16] = 1; MORRIS.board[17] = 1; MORRIS.board[18] = 1; MORRIS.board[9] = 1; MORRIS.hand[1] = 5;
  const r = MORRIS.apply({ type: 'place', pl: 0, to: 2 });
  assert.ok(r.followUp, 'mill gives a follow-up');
  assert.deepEqual(r.followUp.map(f => f.at), [9], 'pieces in the 16-17-18 mill are protected');
});

test('Morris: three pieces may fly; two pieces lose', () => {
  MORRIS.init(); MORRIS.hand = [0, 0];
  MORRIS.board[0] = 0; MORRIS.board[12] = 0; MORRIS.board[20] = 0;
  for (const p of [3, 5, 7, 9]) MORRIS.board[p] = 1;
  assert.ok(MORRIS.legal(0).every(m => m.fly));
  MORRIS.board[20] = -1;
  assert.equal(MORRIS.result(0).winner, 1);
});

/* ------------------------------------------------------------------- Oware */

test('Oware: sowing skips the emptied pit and captures 2s and 3s backwards', () => {
  OWARE.init();
  OWARE.pits = [0, 0, 0, 0, 0, 3, 1, 2, 1, 4, 4, 4];
  const r = OWARE.apply({ pl: 0, pit: 5 });
  assert.deepEqual(r.path, [6, 7, 8]);
  assert.deepEqual(r.caps, [8, 7, 6]);
  assert.equal(OWARE.store[0], 7);
  OWARE.init();
  OWARE.pits = Array(12).fill(0); OWARE.pits[0] = 12; OWARE.pits[6] = 1;
  const r2 = OWARE.apply({ pl: 0, pit: 0 });
  assert.ok(!r2.path.includes(0), 'origin pit skipped');
  assert.equal(OWARE.pits[0], 0);
});

test('Oware: a grand slam captures nothing', () => {
  OWARE.init();
  OWARE.pits = [0, 0, 0, 0, 0, 2, 1, 1, 0, 0, 0, 0];
  const r = OWARE.apply({ pl: 0, pit: 5 });
  assert.deepEqual(r.caps, []);
  assert.equal(OWARE.store[0], 0);
});

test('Oware: you must feed an empty opponent', () => {
  OWARE.init();
  OWARE.pits = [5, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  assert.deepEqual(OWARE.legal(0).map(m => m.pit), []);
  OWARE.pits = [6, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  assert.deepEqual(OWARE.legal(0).map(m => m.pit), [0]);
});

/* ---------------------------------------------------------------- Brandubh */

test('Brandubh: setup, attackers first, rook moves', () => {
  BR.init();
  assert.equal(BR.count(1), 8);
  assert.equal(BR.count(0), 5);
  assert.equal(BR.first, 1);
  assert.ok(BR.legal(1).length > 0);
  assert.ok(!BR.legal(1).some(m => BR.restricted(m.to)), 'only the king stops on the throne or corners');
});

test('Brandubh: custodial capture, corners as anvils', () => {
  BR.init(); BR.b.fill(0); BR.b[24] = 3;
  BR.b[1] = 2; BR.b[3] = 1;
  const r = BR.apply({ pl: 1, from: 3, to: 2 });
  assert.deepEqual(r.caps, [1], 'the corner traps the defender');
});

test('Brandubh: the king needs four on the throne, two in the open', () => {
  BR.init(); BR.b.fill(0); BR.b[24] = 3;
  BR.b[17] = 1; BR.b[23] = 1; BR.b[25] = 1; BR.b[38] = 1;
  BR.apply({ pl: 1, from: 38, to: 31 });
  assert.equal(BR.win.winner, 1);
  BR.init(); BR.b.fill(0); BR.b[10] = 3; BR.b[9] = 1; BR.b[13] = 1;
  BR.apply({ pl: 1, from: 13, to: 11 });
  assert.equal(BR.win && BR.win.winner, 1);
});

test('Brandubh: the king wins on a corner', () => {
  BR.init(); BR.b.fill(0); BR.b[3] = 3; BR.b[45] = 1;
  const m = BR.legal(0).find(x => x.to === 0);
  assert.ok(m);
  BR.apply(m);
  assert.equal(BR.win.winner, 0);
});

/* ------------------------------------------------- strategy games end cleanly */

function playOut(G, maxTurns = 400) {
  G.init();
  let pl = G.first, turns = 0, slowest = 0;
  for (;;) {
    const r = G.result(pl);
    if (r) return { r, turns, slowest };
    assert.ok(++turns < maxTurns, `${G.id} ran past ${maxTurns} turns`);
    const t0 = Date.now();
    const plan = G.aiPlan(pl);
    slowest = Math.max(slowest, Date.now() - t0);
    assert.ok(plan && plan.length, `${G.id}: AI found no plan`);
    for (const m of plan) G.apply(m);
    pl = 1 - pl;
  }
}

// Oware can run long and still end by the rules: every capture restarts its count of 100 quiet moves, so a game
// between two Scribes now and then passes 400 turns (most end by 250). The rules bound it: at most 24 captures (48
// seeds, two or more each), each after fewer than 100 quiet moves, so no game reaches 2,500 turns.
const TURN_LIMIT = { oware: 2500 };
for (const G of [MORRIS, OWARE, BR]) {
  test(`${G.name}: AI-vs-AI games finish and the AI answers quickly`, () => {
    for (let n = 0; n < 4; n++) {
      const { r, slowest } = playOut(G, TURN_LIMIT[G.id]);
      assert.ok([0, 1, -1].includes(r.winner));
      assert.ok(slowest < 2500, `${G.id} AI took ${slowest} ms`);
    }
  });
}

/* -------------------------------------------------------- Tables (backgammon) */
const { tables: TB, shatranj: SHJ } = rules;

test('Tables: standard start, 15 checkers each, pip count 167', () => {
  TB.init();
  for (const pl of [0, 1]) { assert.equal(TB.c[pl].reduce((a, b) => a + b, 0), 15); assert.equal(TB.pip(pl), 167); }
});

test('Tables: a full turn uses both dice when it can', () => {
  TB.init();
  const first = TB.legal(0, 4, { faces: [3, 1], value: 4 });
  assert.ok(first.length > 0);
  assert.ok(TB.turn.seqs.every(s => s.length === 2));
});

test('Tables: doubles give four moves', () => {
  TB.init();
  TB.legal(0, 12, { faces: [6, 6], value: 12 });
  assert.ok(TB.turn.seqs.every(s => s.length === 4));
});

test('Tables: a checker on the bar must enter first, and blocked points refuse it', () => {
  TB.init(); TB.c[0][24]--; TB.c[0][25] = 1;
  const ms = TB.legal(0, 7, { faces: [6, 1], value: 7 });
  assert.ok(ms.every(m => m.from === 25));
  // The Scribe holds its own 6-point, which is the visitor's 19-point: entering with a 6 is blocked.
  assert.ok(!ms.some(m => m.die === 6));
});

test('Tables: hitting a blot sends it to the bar', () => {
  TB.init();
  TB.c[1].fill(0); TB.c[1][20] = 1; TB.c[1][1] = 14; // a Scribe blot on the visitor's 5-point
  const m = TB.legal(0, 2, { faces: [1, 1], value: 2 }).find(x => x.from === 6 && x.to === 5);
  assert.ok(m && m.hit);
  TB.apply(m);
  assert.equal(TB.c[1][25], 1);
});

test('Tables: bearing off with a higher die only from the highest point', () => {
  TB.init(); TB.c[0].fill(0); TB.c[0][3] = 2; TB.c[0][1] = 13; TB.c[1].fill(0); TB.c[1][1] = 15;
  const ms = TB.legal(0, 11, { faces: [6, 5], value: 11 });
  assert.ok(ms.every(m => m.from === 3 && m.to === 0));
});

test('Tables: the follow-up offers the second die after the first move', () => {
  TB.init();
  const ms = TB.legal(0, 9, { faces: [5, 4], value: 9 });
  const r = TB.apply(ms[0]);
  assert.ok(r.followUp && r.followUp.length);
  assert.ok(r.followUp.every(m => m.die !== ms[0].die));
});

test('Tables: 200 AI-vs-AI games finish', () => {
  for (let n = 0; n < 200; n++) {
    TB.init(); let pl = 0, turns = 0;
    while (!TB.done(0) && !TB.done(1)) {
      assert.ok(++turns < 1000, 'game did not finish');
      const r = TB.roll();
      if (TB.legal(pl, r.value, r).length) for (const m of TB.aiPlan(pl)) TB.apply(m);
      for (const p of [0, 1]) assert.equal(TB.c[p].reduce((a, b) => a + b, 0), 15);
      pl = 1 - pl;
    }
  }
});

/* ---------------------------------------------------------------- Shatranj */

test('Shatranj: opening position and moves', () => {
  SHJ.init();
  assert.equal(SHJ.legal(0).length, 8 + 4 + 4, '8 pawn steps, 4 knight moves, 4 alfil leaps');
});

test('Shatranj: the alfil leaps two diagonally over pieces; the firzan steps one', () => {
  SHJ.init(); SHJ.b.fill(0);
  SHJ.b[0] = SHJ.SH.K; SHJ.b[63] = SHJ.SH.K + 8;
  SHJ.b[27] = SHJ.SH.E; SHJ.b[36] = SHJ.SH.P + 8;
  const e = SHJ.legal(0).filter(m => m.from === 27).map(m => m.to).sort((a, b) => a - b);
  assert.deepEqual(e, [9, 13, 41, 45]);
  SHJ.b[27] = SHJ.SH.F;
  const f = SHJ.legal(0).filter(m => m.from === 27).map(m => m.to).sort((a, b) => a - b);
  assert.deepEqual(f, [18, 20, 34, 36]);
});

test('Shatranj: pawns step once and promote to firzan', () => {
  SHJ.init(); SHJ.b.fill(0);
  SHJ.b[0] = SHJ.SH.K; SHJ.b[7] = SHJ.SH.K + 8; SHJ.b[52] = SHJ.SH.P;
  const m = SHJ.legal(0).find(x => x.from === 52);
  assert.equal(m.to, 60); assert.ok(m.promo);
  SHJ.apply(m);
  assert.equal(SHJ.b[60], SHJ.SH.F);
});

test('Shatranj: stalemating the opponent wins', () => {
  SHJ.init(); SHJ.b.fill(0);
  SHJ.b[56] = SHJ.SH.K + 8;           // Scribe king a8
  SHJ.b[42] = SHJ.SH.K;               // visitor king c6
  SHJ.b[49] = SHJ.SH.R; SHJ.b[48] = 0; // rook b7 is defended by the king, so the Scribe king has no move
  SHJ.b[40] = SHJ.SH.P + 8;           // a blocked Scribe pawn on a6 keeps material on the board
  SHJ.b[32] = SHJ.SH.P;
  const r = SHJ.result(1);
  assert.equal(r.winner, 0);
});

test('Shatranj: a bare king loses unless it can strip the other next move', () => {
  SHJ.init(); SHJ.b.fill(0);
  SHJ.b[0] = SHJ.SH.K; SHJ.b[63] = SHJ.SH.K + 8; SHJ.b[30] = SHJ.SH.R + 8; SHJ.b[29] = SHJ.SH.P + 8;
  assert.equal(SHJ.result(0).winner, 1);
  SHJ.b[29] = 0; SHJ.b[30] = 0; SHJ.b[9] = SHJ.SH.K; SHJ.b[0] = 0; SHJ.b[18] = SHJ.SH.R + 8; // lone rook next to the visitor's king
  assert.equal(SHJ.result(0), null, 'the visitor can take the last piece');
});

test('Shatranj: AI-vs-AI games finish and the AI answers quickly', () => {
  for (let n = 0; n < 3; n++) {
    SHJ.init(); let pl = 0, turns = 0, slowest = 0, r;
    while (!(r = SHJ.result(pl))) {
      // Most games end in 250 to 400 moves, but the draw comes only after 100 with no capture or pawn move, so a
      // few run longer: 600 failed about 1 test run in 25; the longest of 150 measured was under 750.
      assert.ok(++turns < 2000, 'game did not finish');
      const t0 = Date.now(); const plan = SHJ.aiPlan(pl, 2); slowest = Math.max(slowest, Date.now() - t0);
      plan.forEach(m => SHJ.apply(m)); pl = 1 - pl;
    }
    assert.ok([0, 1, -1].includes(r.winner));
    assert.ok(slowest < 2500, `took ${slowest} ms`);
  }
});

/* ----------------------------------------------------------- Scribe levels */

test('Levels: unknown names are ignored, known ones stick', () => {
  assert.equal(rules.setLevel('sharp'), 'sharp');
  assert.equal(rules.setLevel('nonsense'), 'sharp');
  assert.equal(rules.setLevel('fair'), 'fair');
});

for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Levels: at ${level}, the Scribe stays within its thinking budget and leaves the board untouched`, () => {
    rules.setLevel(level);
    const limit = { gentle: 400, fair: 1100, sharp: 2200 }[level];
    for (const G of [MORRIS, OWARE, BR, SHJ]) {
      G.init();
      let pl = G.first;
      for (let k = 0; k < 6 && !G.result(pl); k++) {
        const before = JSON.stringify(G.snapshot());
        const t0 = Date.now();
        const plan = G.aiPlan(pl);
        const took = Date.now() - t0;
        assert.equal(JSON.stringify(G.snapshot()), before, `${G.id} changed the board while thinking`);
        assert.ok(took < limit, `${G.id} at ${level} took ${took} ms`);
        plan.forEach(m => G.apply(m)); pl = 1 - pl;
      }
    }
    rules.setLevel('fair');
  });
}

/* ---------------------------------------------------------- Fox and Geese */
const { foxgeese: FG, draughts: DRA, goose: GO } = rules;

test('Fox and Geese: 33 points, 13 geese, the fox in the centre, geese first', () => {
  FG.init();
  assert.equal(FG.geese(), 13);
  assert.equal(FG.fox(), 24);
  assert.equal(FG.first, 1);
  let points = 0; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if ((r >= 2 && r <= 4) || (c >= 2 && c <= 4)) points++;
  assert.equal(points, 33);
});

test('Fox and Geese: geese never move back toward their side', () => {
  FG.init();
  assert.ok(FG.legal(1).every(m => ((m.to / 7) | 0) >= ((m.from / 7) | 0)));
});

test('Fox and Geese: the fox jumps geese and may chain jumps', () => {
  FG.init(); FG.b.fill(0);
  FG.b[24] = 1; FG.b[31] = 2; FG.b[45] = 2; // geese at (4,3) and (6,3)
  const jumps = FG.legal(0).filter(m => m.caps.length);
  assert.deepEqual(jumps.map(m => m.to), [38]);
  FG.b.fill(0); FG.b[17] = 1; FG.b[24] = 2; FG.b[38] = 2; FG.b[31] = 0; FG.b[2] = 2;
  const chain = FG.legal(0).find(m => m.caps.length === 2);
  assert.ok(chain, 'a double jump is offered');
  FG.apply(chain);
  assert.equal(FG.geese(), 1);
});

test('Fox and Geese: penning the fox wins for the geese; a thin flock loses', () => {
  FG.init(); FG.b.fill(0);
  FG.b[2] = 1; FG.b[3] = 2; FG.b[4] = 2; FG.b[9] = 2; FG.b[16] = 2; FG.b[10] = 2; FG.b[11] = 2; FG.b[17] = 2;
  assert.equal(FG.result(0).winner, 1, 'fox in the top corner with no move or jump');
  FG.init(); FG.b.fill(0); FG.b[24] = 1; [2, 3, 4, 9, 10, 11].forEach(i => { FG.b[i] = 2; });
  assert.equal(FG.result(1).winner, 0);
});

test('Fox and Geese: the geese lose if they stop advancing', () => {
  FG.init(); FG.stall = FG.STALL;
  assert.equal(FG.result(1).winner, 0);
});

/* ---------------------------------------------------------------- Draughts */

test('Draughts: 12 pieces each on dark squares; seven opening moves', () => {
  DRA.init();
  assert.equal(DRA.count(0), 12); assert.equal(DRA.count(1), 12);
  assert.ok(DRA.b.every((v, i) => !v || (((i >> 3) + (i & 7)) % 2 === 1)));
  assert.equal(DRA.legal(0).length, 7);
});

test('Draughts: capture is compulsory and chains continue', () => {
  DRA.init(); DRA.b.fill(0);
  DRA.b[2 * 8 + 1] = 1;            // man at (2,1)
  DRA.b[3 * 8 + 2] = 3;            // enemy at (3,2)
  DRA.b[5 * 8 + 4] = 3;            // enemy at (5,4)
  DRA.b[0 * 8 + 7] = 1;            // another man with a quiet move available
  const ms = DRA.legal(0);
  assert.ok(ms.every(m => m.caps.length), 'only captures are legal');
  assert.equal(ms[0].caps.length, 2, 'the double jump is taken in one move');
  assert.equal(ms[0].to, 6 * 8 + 5);
});

test('Draughts: men crown on the far row and the capture stops there', () => {
  DRA.init(); DRA.b.fill(0);
  DRA.b[5 * 8 + 0] = 1; DRA.b[6 * 8 + 1] = 3; DRA.b[6 * 8 + 3] = 3; DRA.b[0] = 0; DRA.b[1 * 8 + 0] = 3;
  const m = DRA.legal(0).find(x => x.caps.length);
  assert.ok(m.crown); assert.equal(m.caps.length, 1, 'a man crowned mid-capture stops');
  DRA.apply(m);
  assert.equal(DRA.b[7 * 8 + 2], 2);
});

test('Draughts: kings move backwards; men do not', () => {
  DRA.init(); DRA.b.fill(0);
  DRA.b[3 * 8 + 4] = 1; DRA.b[7 * 8 + 0] = 3;
  assert.ok(DRA.legal(0).every(m => (m.to >> 3) > 3));
  DRA.b[3 * 8 + 4] = 2;
  assert.ok(DRA.legal(0).some(m => (m.to >> 3) < 3));
});

/* ------------------------------------------------------- Game of the Goose */

test('Goose: a 9 from the start goes to 26 or 53, never straight home', () => {
  GO.init();
  assert.equal(GO.legal(0, 9, { faces: [6, 3], value: 9 })[0].to, 26);
  assert.equal(GO.legal(0, 9, { faces: [4, 5], value: 9 })[0].to, 53);
  GO.fresh = [false, false]; // back at the start after Death: the rule still applies
  assert.equal(GO.legal(0, 9, { faces: [3, 6], value: 9 })[0].to, 26);
});

test('Goose: geese fly on by the same throw', () => {
  GO.init(); GO.pos[0][0] = 1;
  assert.equal(GO.legal(0, 4, { faces: [2, 2], value: 4 })[0].to, 13, '1 + 4 = 5 (goose), 9 (goose), 13');
});

test('Goose: the Bridge, the Maze and Death', () => {
  GO.init(); GO.pos[0][0] = 3;
  assert.equal(GO.legal(0, 3, { faces: [1, 2], value: 3 })[0].to, 12);
  GO.pos[0][0] = 38;
  assert.equal(GO.legal(0, 4, { faces: [1, 3], value: 4 })[0].to, 39);
  GO.pos[0][0] = 55;
  assert.equal(GO.legal(0, 3, { faces: [1, 2], value: 3 })[0].to, 0);
});

test('Goose: exact landing on 63, and a bounce back', () => {
  GO.init(); GO.pos[0][0] = 57;
  assert.equal(GO.legal(0, 6, { faces: [3, 3], value: 6 })[0].to, 63);
  GO.pos[0][0] = 60; // 61, 62, 63, back to 59: a goose while bouncing, so back 7 more, to the Prison
  const m = GO.legal(0, 7, { faces: [3, 4], value: 7 })[0];
  assert.equal(m.to, 52); assert.equal(m.skip, 3);
});

test('Goose: the Inn costs a turn, and landing on the other player swaps', () => {
  GO.init(); GO.fresh = [false, false];
  GO.pos[0][0] = 16; GO.pos[1][0] = 30;
  const inn = GO.legal(0, 3, { faces: [1, 2], value: 3 })[0];
  GO.apply(inn);
  assert.equal(GO.pos[0][0], 19); assert.ok(GO.skipTurn(0)); assert.equal(GO.skipTurn(0), '');
  GO.pos[0][0] = 26;
  const sw = GO.legal(0, 4, { faces: [1, 3], value: 4 })[0];
  assert.ok(sw.swap);
  GO.apply(sw);
  assert.deepEqual([GO.pos[0][0], GO.pos[1][0]], [30, 26]);
});

test('Goose: 500 two-player games finish', () => {
  for (let n = 0; n < 500; n++) {
    GO.init(); let pl = 0, t = 0;
    while (!GO.done(0) && !GO.done(1)) {
      assert.ok(++t < 3000, 'game did not finish');
      if (GO.skipTurn(pl)) { pl = 1 - pl; continue; }
      const r = GO.roll(); GO.apply(GO.legal(pl, r.value, r)[0]);
      for (const p of [0, 1]) assert.ok(GO.pos[p][0] >= 0 && GO.pos[p][0] <= 63);
      if (!GO.done(pl)) pl = 1 - pl;
    }
  }
});

/* ----------------------------------------------------------------- Reversi */
const { reversi: RV, dotsboxes: DB } = rules;

test('Reversi: four centre discs, four opening moves, each flipping one', () => {
  RV.init();
  assert.equal(RV.count(0), 2); assert.equal(RV.count(1), 2);
  const ms = RV.legal(0);
  assert.equal(ms.length, 4);
  assert.ok(ms.every(m => m.flips.length === 1));
});

test('Reversi: flips run in every direction that is closed off', () => {
  RV.init(); RV.b.fill(0);
  RV.b[0] = 1; RV.b[1] = 2; RV.b[2] = 2; // along row 0: dark, light, light, then the empty square 3
  RV.b[3 * 8 + 3] = 1; RV.b[2 * 8 + 3] = 2; // and up column 3: light at row 2, dark at row 3
  const m = RV.legal(0).find(x => x.at === 3);
  assert.deepEqual(m.flips.sort((a, b) => a - b), [1, 2]);
  const both = RV.legal(0).find(x => x.at === 1 * 8 + 3);
  assert.deepEqual(both.flips, [2 * 8 + 3], 'the column flip is found too');
  RV.apply(m);
  assert.equal(RV.count(1), 1);
});

test('Reversi: a player with no move passes; the game ends when neither can move', () => {
  RV.init(); RV.b.fill(0); RV.b[0] = 1; RV.b[1] = 2;
  assert.ok(RV.skipTurn(1), 'light has no flipping move but dark does');
  RV.b.fill(1); RV.b[63] = 2;
  const r = RV.result(0);
  assert.equal(r.winner, 0);
});

test('Reversi: Gentle Scribe chooses any legal move without searching', () => {
  const oldLevel = rules.level(), oldRandom = Math.random;
  try {
    rules.setLevel('gentle');
    RV.init();
    RV.apply(RV.legal(0)[0]); // Give the Scribe a real position with several replies.
    const moves = RV.legal(1), before = RV.snapshot();
    assert.ok(moves.length > 1);
    Math.random = () => 0;
    assert.deepEqual(RV.aiPlan(1), [moves[0]]);
    Math.random = () => 0.999999;
    assert.deepEqual(RV.aiPlan(1), [moves[moves.length - 1]]);
    assert.deepEqual(RV.snapshot(), before, 'AI selection does not alter the board');

    RV.b.fill(0); RV.b[0] = 1; RV.b[1] = 2;
    assert.deepEqual(RV.aiPlan(1), [{ pl: 1, pass: true }], 'a player with no legal move still passes');
  } finally {
    Math.random = oldRandom;
    rules.setLevel(oldLevel);
  }
});

test('Reversi: AI-vs-AI games finish within the thinking budget', () => {
  rules.setLevel('fair');
  RV.init(); let pl = 0, n = 0, r, slowest = 0;
  while (!(r = RV.result(pl))) {
    if (RV.skipTurn(pl)) { pl = 1 - pl; continue; }
    const t0 = Date.now(); RV.aiPlan(pl).forEach(m => RV.apply(m)); slowest = Math.max(slowest, Date.now() - t0);
    pl = 1 - pl; assert.ok(++n < 100);
  }
  assert.equal(RV.count(0) + RV.count(1) <= 64, true);
  assert.ok(slowest < 1100, `took ${slowest} ms`);
});

/* ---------------------------------------------------------- Dots and Boxes */

test('Dots and Boxes: 40 lines and 16 boxes; each inner line borders two boxes', () => {
  DB.init();
  assert.equal(DB.legal(0).length, 40);
  assert.equal(DB.EDGE_BOXES.filter(b => b.length === 2).length, 24);
  assert.equal(DB.EDGE_BOXES.filter(b => b.length === 1).length, 16);
});

test('Dots and Boxes: closing a box scores it and gives another turn', () => {
  DB.init();
  const [t, b, l, r] = DB.BOX_EDGES[0];
  [t, b, l].forEach(e => DB.apply({ pl: 1, e }));
  const res = DB.apply({ pl: 0, e: r });
  assert.deepEqual(res.boxes, [0]);
  assert.equal(DB.score[0], 1);
  assert.ok(res.followUp && res.followUp.length, 'the same player draws again');
});

test('Dots and Boxes: one line can close two boxes', () => {
  DB.init();
  const shared = DB.BOX_EDGES[0][3]; // right side of box 0 = left side of box 1
  for (const box of [0, 1]) for (const e of DB.BOX_EDGES[box]) if (e !== shared) DB.drawn[e] = true;
  const res = DB.apply({ pl: 0, e: shared });
  assert.equal(res.boxes.length, 2);
});

test('Dots and Boxes: the endgame solver finds the right move in a two-chain ending', () => {
  // Every box except two corner dominoes already belongs to someone; whoever must open a domino loses it.
  DB.init();
  DB.drawn.fill(true);
  // Reopen the lines inside and around two separate 2-box chains: boxes 0,1 and 14,15.
  for (const box of [0, 1, 14, 15]) DB.owner[box] = -1;
  const open = new Set([DB.BOX_EDGES[0][3], DB.BOX_EDGES[0][2], DB.BOX_EDGES[1][3], DB.BOX_EDGES[14][3], DB.BOX_EDGES[14][2], DB.BOX_EDGES[15][3]]);
  open.forEach(e => { DB.drawn[e] = false; });
  const e = DB.solve(2000);
  assert.ok(open.has(e));
});

for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Dots and Boxes: at ${level}, a whole game finishes and every turn stays in budget`, () => {
    rules.setLevel(level);
    DB.init(); let pl = 0, slowest = 0;
    while (!DB.result(pl)) {
      const t0 = Date.now(); const plan = DB.aiPlan(pl); slowest = Math.max(slowest, Date.now() - t0);
      assert.ok(plan.length > 0);
      plan.forEach(m => DB.apply(m)); pl = 1 - pl;
    }
    assert.equal(DB.score[0] + DB.score[1], 16);
    assert.ok(slowest < { gentle: 400, fair: 1100, sharp: 2200 }[level], `took ${slowest} ms`);
    rules.setLevel('fair');
  });
}

/* -------------------------------------------------------------------- Halma */
const { halma: HM } = rules;
const hm = (r, c) => r * 16 + c;

test('Halma: each camp holds 19 men in its corner', () => {
  HM.init();
  assert.equal(HM.men(0).length, 19);
  assert.equal(HM.men(1).length, 19);
  assert.equal(HM.b[hm(0, 0)], 1);
  assert.equal(HM.b[hm(15, 15)], 2);
  assert.equal(HM.b[hm(4, 2)], 0); // the camp's rows run 5, 5, 4, 3, 2
});

test('Halma: a man steps to any empty neighbour, or leaps in a chain', () => {
  HM.init(); HM.b.fill(0);
  HM.b[hm(7, 7)] = 1;
  assert.equal(HM.legal(0).length, 8);
  HM.b[hm(8, 8)] = 2; HM.b[hm(10, 10)] = 1;
  const far = HM.reach(hm(7, 7)).find(m => m.to === hm(11, 11));
  assert.ok(far, 'two leaps in a row reach 11,11');
  assert.deepEqual(far.path, [hm(9, 9), hm(11, 11)]);
  assert.ok(!HM.reach(hm(7, 7)).some(m => m.to === hm(7, 7)), 'a chain never ends where it began');
});

test('Halma: a man in the far camp may not leave it', () => {
  HM.init(); HM.b.fill(0);
  HM.b[hm(15, 11)] = 1; // on the camp's edge (row 15 holds columns 11-15)
  const outs = HM.legal(0).filter(m => !HM.GOAL[0][m.to]);
  assert.equal(outs.length, 0);
});

test('Halma: filling the far camp wins, and so does a full camp with one of your men in it', () => {
  HM.init(); HM.b.fill(0);
  HM.CAMP[1].forEach(i => { HM.b[i] = 1; });
  assert.equal(HM.result(1).winner, 0);
  HM.init(); HM.b.fill(0);
  HM.CAMP[1].forEach((i, k) => { HM.b[i] = k === 0 ? 1 : 2; });
  HM.b[hm(8, 8)] = 1;
  assert.equal(HM.result(0).winner, 0);
});

test('Halma: the house rule ends a long game on men home', () => {
  HM.init();
  HM.ply = 400;
  const r = HM.result(0);
  assert.ok(r);
  assert.equal(r.winner, -1);
});

test('Halma: the Scribe takes a long leap when one is open', () => {
  rules.setLevel('fair');
  HM.init(); HM.b.fill(0);
  HM.CAMP[0].forEach(i => { HM.b[i] = 1; });
  HM.b[hm(9, 9)] = 2; HM.b[hm(8, 8)] = 1; HM.b[hm(6, 6)] = 1; HM.b[hm(4, 4)] = 1;
  HM.b[hm(15, 15)] = 2;
  const [m] = HM.aiPlan(1, 1);
  assert.equal(m.from, hm(9, 9));
  assert.ok(m.path.length >= 3, 'leaps down the chain');
});

for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Halma: at ${level}, the Scribe moves within budget`, () => {
    rules.setLevel(level);
    HM.init(); let pl = 0, slowest = 0;
    for (let k = 0; k < 24; k++) {
      const t0 = Date.now(); const plan = HM.aiPlan(pl); slowest = Math.max(slowest, Date.now() - t0);
      plan.forEach(m => HM.apply(m)); pl = 1 - pl;
    }
    assert.ok(slowest < { gentle: 400, fair: 1100, sharp: 2200 }[level], `took ${slowest} ms`);
    rules.setLevel('fair');
  });
}

/* ----------------------------------------------------------------------- Go */
const { go: WEIQI } = rules;
const gp = (r, c) => r * 9 + c;
const goSet = (stones) => { WEIQI.init(); for (const [r, c, v] of stones) WEIQI.b[gp(r, c)] = v; };

test('Go: surrounding a stone captures it', () => {
  goSet([[4, 4, 2], [3, 4, 1], [5, 4, 1], [4, 3, 1]]);
  const res = WEIQI.apply({ pl: 0, p: gp(4, 5) });
  assert.deepEqual(res.caps, [gp(4, 4)]);
  assert.equal(WEIQI.b[gp(4, 4)], 0);
  assert.equal(WEIQI.caps[0], 1);
});

test('Go: suicide is illegal, but a move that captures is not', () => {
  goSet([[0, 1, 2], [1, 0, 2]]);
  assert.ok(!WEIQI.legal(0).some(m => m.p === gp(0, 0)), 'the corner is suicide for black');
  goSet([[0, 1, 2], [1, 0, 2], [0, 2, 1], [1, 1, 1], [2, 0, 1]]);
  assert.ok(WEIQI.legal(0).some(m => m.p === gp(0, 0)), 'filling the corner captures two white stones');
});

test('Go: ko forbids retaking straight away', () => {
  // Black to capture at (4,5) inside a ko shape; white may not retake at (4,4) at once.
  goSet([[4, 3, 1], [3, 4, 1], [5, 4, 1], [4, 4, 2], [3, 5, 2], [5, 5, 2], [4, 6, 2]]);
  const res = WEIQI.apply({ pl: 0, p: gp(4, 5) });
  assert.deepEqual(res.caps, [gp(4, 4)]);
  assert.ok(!WEIQI.legal(1).some(m => m.p === gp(4, 4)), 'white may not retake the ko');
  WEIQI.apply({ pl: 1, p: gp(0, 0) }); WEIQI.apply({ pl: 0, p: gp(8, 8) });
  assert.ok(WEIQI.legal(1).some(m => m.p === gp(4, 4)), 'after a move elsewhere it may');
});

test('Go: two passes end the game and the board is counted with komi', () => {
  WEIQI.init();
  for (let r = 0; r < 9; r++) WEIQI.b[gp(r, 4)] = 1; // black owns a wall: 5 columns to the left with it, 4 to the right
  for (let r = 0; r < 9; r++) WEIQI.b[gp(r, 5)] = 2;
  // A second wall on each side leaves no room for the other to live in the random playouts that count the board
  // (with a single wall, white now and then made a living group on black's side, and the count came out 43).
  for (let r = 0; r < 9; r++) { WEIQI.b[gp(r, 1)] = 1; WEIQI.b[gp(r, 7)] = 2; }
  WEIQI.apply({ pl: 0, pass: true });
  assert.equal(WEIQI.result(), null);
  WEIQI.apply({ pl: 1, pass: true });
  const r = WEIQI.result();
  assert.ok(r);
  assert.match(r.text, /You 45, the Scribe 36 \+ 7 komi = 43/);
  assert.equal(r.winner, 0);
});

test('Go: the Scribe captures a stone left in atari', () => {
  rules.setLevel('fair');
  goSet([[4, 4, 1], [3, 4, 2], [5, 4, 2], [4, 3, 2], [0, 0, 1], [8, 8, 2]]);
  WEIQI.ply = 6;
  // The search runs for a time, not a count, so a slow or busy machine gets fewer playouts: give it longer, and
  // three tries, before calling it a miss (on CI it sometimes chose elsewhere in 600 ms).
  const tries = [];
  for (let k = 0; k < 3 && !tries.includes(gp(4, 5)); k++) { WEIQI.ply = 6; tries.push(WEIQI.aiPlan(1, 1500)[0].p); }
  assert.ok(tries.includes(gp(4, 5)), `the capture at ${gp(4, 5)}; the Scribe chose ${tries.join(', ')}`);
});

for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Go: at ${level}, the Scribe moves within budget`, () => {
    rules.setLevel(level);
    WEIQI.init(); WEIQI.apply({ pl: 0, p: gp(4, 4) });
    const t0 = Date.now(); const plan = WEIQI.aiPlan(1); const dt = Date.now() - t0;
    assert.equal(plan.length, 1);
    assert.ok(plan[0].pass || WEIQI.legal(1).some(m => m.p === plan[0].p));
    assert.ok(dt < { gentle: 400, fair: 1100, sharp: 2200 }[level], `took ${dt} ms`);
    rules.setLevel('fair');
  });
}

/* ---------------------------------------------------------------- Alquerque */
const { alquerque: AQ, snakes: SL, xiangqi: XQG } = rules;

test('Alquerque: twelve pieces a side and the centre empty', () => {
  AQ.init();
  assert.equal(AQ.count(0), 12); assert.equal(AQ.count(1), 12);
  assert.equal(AQ.b[12], 0);
});

test('Alquerque: pieces never step backwards, and diagonals only run through even points', () => {
  AQ.init(); AQ.b.fill(0);
  AQ.b[12] = 1; // centre: an even point with diagonals
  const to = AQ.legal(0).map(m => m.to).sort((a, b) => a - b);
  assert.deepEqual(to, [11, 13, 16, 17, 18]);
  AQ.b.fill(0); AQ.b[7] = 1; // (1,2): odd, no diagonals
  assert.deepEqual(AQ.legal(0).map(m => m.to).sort((a, b) => a - b), [6, 8, 12]);
});

test('Alquerque: capture is compulsory and chains', () => {
  AQ.init(); AQ.b.fill(0);
  AQ.b[0] = 1; AQ.b[6] = 2; AQ.b[18] = 2; AQ.b[20] = 1; // a free move is open to the piece on 20
  const ms = AQ.legal(0);
  assert.ok(ms.every(m => m.caps.length), 'only captures are offered');
  const chain = ms.find(m => m.caps.length === 2);
  assert.ok(chain); assert.deepEqual(chain.path, [12, 24]);
});

/* ------------------------------------------------------- Snakes and Ladders */
test('Snakes and Ladders: ladders climb, snakes slide, and 100 needs an exact throw', () => {
  SL.init();
  SL.pos[0][0] = 9;
  let [m] = SL.legal(0, 3, { faces: [3], value: 3 });
  assert.equal(m.to, 31);
  SL.pos[0][0] = 95;
  [m] = SL.legal(0, 4, { faces: [4], value: 4 });
  assert.equal(m.to, 61); // the snake of Lust at 99
  [m] = SL.legal(0, 6, { faces: [6], value: 6 });
  assert.equal(m.to, 95);
  SL.pos[0][0] = 97;
  [m] = SL.legal(0, 3, { faces: [3], value: 3 });
  SL.apply(m); assert.ok(SL.done(0));
});

/* ------------------------------------------------------------------ Xiangqi */
const xq = (r, c) => r * 9 + c;
test('Xiangqi: red has 44 opening moves', () => {
  XQG.init();
  assert.equal(XQG.legal(0).length, 44);
});

test('Xiangqi: the generals may not face each other on an open file', () => {
  XQG.init(); XQG.b.fill(0);
  XQG.b[xq(0, 4)] = XQG.T.K; XQG.b[xq(9, 3)] = XQG.T.K + 8;
  assert.ok(!XQG.legal(0).some(m => m.from === xq(0, 4) && m.to === xq(0, 3)), 'the red general may not step onto the black general\'s file');
});

test('Xiangqi: a cannon captures only over a screen, and a horse can be hobbled', () => {
  XQG.init(); XQG.b.fill(0);
  XQG.b[xq(0, 4)] = XQG.T.K; XQG.b[xq(9, 3)] = XQG.T.K + 8;
  XQG.b[xq(4, 0)] = XQG.T.C; XQG.b[xq(4, 8)] = XQG.T.P + 8;
  assert.ok(!XQG.legal(0).some(m => m.from === xq(4, 0) && m.to === xq(4, 8)), 'no screen, no capture');
  XQG.b[xq(4, 4)] = XQG.T.P;
  assert.ok(XQG.legal(0).some(m => m.from === xq(4, 0) && m.to === xq(4, 8)), 'over a screen it captures');
  XQG.b.fill(0); XQG.b[xq(0, 4)] = XQG.T.K; XQG.b[xq(9, 3)] = XQG.T.K + 8;
  XQG.b[xq(2, 2)] = XQG.T.H;
  const free = XQG.legal(0).filter(m => m.from === xq(2, 2)).length;
  XQG.b[xq(3, 2)] = XQG.T.P;
  const hobbled = XQG.legal(0).filter(m => m.from === xq(2, 2)).length;
  assert.equal(free, 8); assert.equal(hobbled, 6);
});

test('Xiangqi: elephants stay home and a general with no move loses', () => {
  XQG.init(); XQG.b.fill(0);
  XQG.b[xq(0, 4)] = XQG.T.K; XQG.b[xq(9, 3)] = XQG.T.K + 8;
  XQG.b[xq(4, 2)] = XQG.T.E;
  assert.ok(XQG.legal(0).filter(m => m.from === xq(4, 2)).every(m => m.to < 45));
  // Two black chariots pin the red general in the corner of his palace.
  XQG.b.fill(0); XQG.b[xq(0, 3)] = XQG.T.K; XQG.b[xq(9, 5)] = XQG.T.K + 8;
  XQG.b[xq(9, 3)] = XQG.T.R + 8; XQG.b[xq(5, 4)] = XQG.T.R + 8;
  const r = XQG.result(0);
  assert.ok(r); assert.equal(r.winner, 1);
});

for (const id of ['alquerque', 'xiangqi']) for (const level of ['gentle', 'fair', 'sharp']) {
  test(`${id}: at ${level}, the Scribe moves within budget`, () => {
    rules.setLevel(level);
    const G = rules[id]; G.init(); let pl = 0, slowest = 0;
    for (let k = 0; k < 8 && !G.result(pl); k++) { const t0 = Date.now(); const plan = G.aiPlan(pl); slowest = Math.max(slowest, Date.now() - t0); plan.forEach(m => G.apply(m)); pl = 1 - pl; }
    assert.ok(slowest < { gentle: 400, fair: 1100, sharp: 2200 }[level], `took ${slowest} ms`);
    rules.setLevel('fair');
  });
}

/* ----------------------------------------------------------------- Tarocchi */
const { tarocchi: TC } = rules;
const card = (suit, rank) => suit * 14 + rank - 1, trump = n => 55 + n;

test('Tarocchi: you must follow suit, else trump, and the Fool is always allowed', () => {
  TC.init(); TC.hands = [[card(0, 3), card(1, 9), trump(4), TC.FOOL], [card(0, 12)]]; TC.toMove = 1;
  TC.apply({ pl: 1, card: card(0, 12) });
  assert.deepEqual(TC.legal(0).map(m => m.card).sort((a, b) => a - b), [card(0, 3), TC.FOOL].sort((a, b) => a - b));
  TC.init(); TC.hands = [[card(1, 9), trump(4), trump(9)], [card(0, 12)]]; TC.toMove = 1;
  TC.apply({ pl: 1, card: card(0, 12) });
  assert.deepEqual(TC.legal(0).map(m => m.card), [trump(4), trump(9)]);
});

test('Tarocchi: trumps win, the led suit beats a discard, and the Fool never wins', () => {
  TC.init(); TC.hands = [[trump(1)], [card(2, 14)]]; TC.toMove = 1;
  TC.apply({ pl: 1, card: card(2, 14) }); let r = TC.apply({ pl: 0, card: trump(1) });
  assert.equal(r.winner, 0);
  TC.init(); TC.hands = [[card(3, 14)], [card(2, 2)]]; TC.toMove = 1;
  TC.apply({ pl: 1, card: card(2, 2) }); r = TC.apply({ pl: 0, card: card(3, 14) });
  assert.equal(r.winner, 1, 'a king of another suit is only a discard');
  TC.init(); TC.hands = [[TC.FOOL], [card(2, 2)]]; TC.toMove = 0;
  TC.apply({ pl: 0, card: TC.FOOL }); r = TC.apply({ pl: 1, card: card(2, 2) });
  assert.equal(r.winner, 1);
  assert.ok(TC.won[0].includes(TC.FOOL), 'the Fool goes back to its owner');
});

test('Tarocchi: the winner of a trick leads the next, and the count adds card points and tricks', () => {
  TC.init(); TC.hands = [[card(0, 14), card(1, 1)], [card(0, 2), card(1, 2)]]; TC.toMove = 0;
  TC.apply({ pl: 0, card: card(0, 14) });
  const r = TC.apply({ pl: 1, card: card(0, 2) });
  assert.equal(r.winner, 0); assert.equal(TC.toMove, 0); assert.ok(TC.legal(0).length);
  assert.equal(r.followUp, undefined, 'the leader won, so play passes back normally');
  assert.equal(TC.score(0), 5 + 1);
  assert.equal([...Array(78).keys()].reduce((n, c) => n + TC.points(c), 0), 71);
});

for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Tarocchi: at ${level}, a whole hand finishes and every Scribe turn stays in budget`, () => {
    rules.setLevel(level);
    TC.init(); let slowest = 0;
    while (!TC.result()) { const pl = TC.toMove; const t0 = Date.now(); const plan = TC.aiPlan(pl); slowest = Math.max(slowest, Date.now() - t0); assert.ok(plan.length); plan.forEach(m => TC.apply(m)); }
    assert.equal(TC.tricks[0] + TC.tricks[1], 13);
    assert.ok(slowest < { gentle: 400, fair: 1100, sharp: 2200 }[level], `took ${slowest} ms`);
    rules.setLevel('fair');
  });
}

/* --------------------------------------------------------------- Mū tōrere */
const { mutorere: MT, konane: KN, fanorona: FN } = rules;
test('Mū tōrere: a man enters the centre only beside an enemy man', () => {
  MT.init();
  // At the start the centre is empty: only the two end men of each group touch the other side.
  assert.deepEqual(MT.legal(0).map(m => m.from).sort(), [4, 7]);
  MT.b = [2, 2, 2, 0, 1, 1, 1, 1, 2]; // centre held by the Scribe, arm 3 empty
  assert.deepEqual(MT.legal(0).map(m => m.from).sort(), [4]);
  assert.deepEqual(MT.legal(1).map(m => m.from).sort(), [2, 8]);
});
test('Mū tōrere: a side with no move loses', () => {
  MT.init();
  MT.b = [2, 2, 2, 1, 0, 1, 1, 2, 1]; // arm 4 is empty, and its neighbours and the centre are all the visitor's
  assert.equal(MT.legal(1).length, 0);
  assert.equal(MT.result(1).winner, 0);
});

/* ------------------------------------------------------------------ Kōnane */
test('Kōnane: the opening lifts a centre or corner stone, then one beside the gap', () => {
  KN.init();
  assert.deepEqual(KN.legal(0).map(m => m.remove).sort((a, b) => a - b), [0, 27, 36, 63]);
  KN.apply({ pl: 0, remove: 27 });
  assert.deepEqual(KN.legal(1).map(m => m.remove).sort((a, b) => a - b), [19, 26, 28, 35]);
});
test('Kōnane: jumps run in a straight line and may stop', () => {
  KN.init(); KN.b.fill(0); KN.ply = 2;
  KN.b[0] = 1; KN.b[1] = 2; KN.b[3] = 2; KN.b[8] = 2;
  const ms = KN.legal(0).filter(m => m.from === 0);
  assert.deepEqual(ms.map(m => m.to).sort((a, b) => a - b), [2, 4, 16]);
  assert.deepEqual(ms.find(m => m.to === 4).caps, [1, 3]);
});

/* ---------------------------------------------------------------- Fanorona */
test('Fanorona: approach and withdrawal capture whole lines, and capture is compulsory', () => {
  FN.init(); FN.b.fill(0);
  const at = (r, c) => r * 9 + c;
  FN.b[at(2, 2)] = 1; FN.b[at(2, 4)] = 2; FN.b[at(2, 5)] = 2; FN.b[at(2, 1)] = 2; FN.b[at(0, 8)] = 1;
  const ms = FN.legal(0);
  assert.ok(ms.every(m => m.caps.length), 'no quiet moves while a capture exists');
  const appr = ms.find(m => m.kind === 'approach' && m.to === at(2, 3));
  assert.deepEqual(appr.caps, [at(2, 4), at(2, 5)]);
  const wd = ms.find(m => m.kind === 'withdrawal' && m.to === at(2, 3));
  assert.deepEqual(wd.caps, [at(2, 1)]);
});
test('Fanorona: a capturing stone may go on, not back to a visited point nor the same way twice', () => {
  FN.init(); FN.b.fill(0);
  const at = (r, c) => r * 9 + c;
  FN.b[at(0, 0)] = 1; FN.b[at(0, 2)] = 2; FN.b[at(2, 1)] = 2; FN.b[at(4, 8)] = 2;
  const res = FN.apply(FN.legal(0).find(m => m.to === at(0, 1)));
  assert.ok(res.followUp, 'a second capture is on offer');
  assert.ok(res.followUp.some(m => m.pass), 'and so is stopping');
  assert.ok(res.followUp.every(m => m.pass || m.to !== at(0, 0)), 'never back to where it started');
});

/* -------------------------------------------------------------------- Chess */
const { chess: CHG } = rules;
function chessFen(fen) {
  const [rows, side, castle, ep] = fen.split(' ');
  const T = { k: 1, q: 2, b: 3, n: 4, r: 5, p: 6 };
  CHG.init(); CHG.b.fill(0);
  rows.split('/').forEach((row, k) => { let c = 0; for (const ch of row) { if (/\d/.test(ch)) c += +ch; else { CHG.b[(7 - k) * 8 + c] = T[ch.toLowerCase()] + (ch === ch.toLowerCase() ? 8 : 0); c++; } } });
  CHG.castle = [[castle.includes('Q'), castle.includes('K')], [castle.includes('q'), castle.includes('k')]];
  CHG.ep = ep === '-' ? -1 : (+ep[1] - 1) * 8 + ep.charCodeAt(0) - 97;
  return side === 'w' ? 0 : 1;
}
function perft(pl, d) { if (!d) return 1; let n = 0; for (const m of CHG.legal(pl)) { const s = CHG.snapshot(); CHG.raw(m); n += perft(1 - pl, d - 1); CHG.restore(s); } return n; }
test('Chess: move counts from the start match the known values', () => {
  CHG.init();
  assert.deepEqual([1, 2, 3].map(d => perft(0, d)), [20, 400, 8902]);
});
test('Chess: castling, en passant and promotion counted right in the Kiwipete position', () => {
  const pl = chessFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -');
  assert.deepEqual([1, 2].map(d => perft(pl, d)), [48, 2039]);
});
test('Chess: checkmate and stalemate', () => {
  let pl = chessFen('7k/6Q1/6K1/8/8/8/8/8 b - -'); // black is mated
  assert.equal(CHG.result(pl).winner, 0);
  pl = chessFen('7k/5Q2/6K1/8/8/8/8/8 b - -'); // black to move, no moves, not in check
  assert.equal(CHG.result(pl).winner, -1);
});

/* -------------------------------------------------------------------- Shogi */
const { shogi: SGG } = rules;
const sq = (r, c) => r * 9 + c, T = SGG.SG;
function sgPerft(pl, d) { if (!d) return 1; let n = 0; for (const m of SGG.legal(pl)) { const s = SGG.snapshot(); SGG.raw(m); n += sgPerft(1 - pl, d - 1); SGG.restore(s); } return n; }
test('Shogi: move counts match the standard ones, less the optional promotions we make automatic', () => {
  SGG.init();
  assert.deepEqual([1, 2, 3].map(d => sgPerft(0, d)), [30, 900, 25470 - 30]);
});
test('Shogi: captured pieces go to hand and can be dropped, but not a second pawn on a file', () => {
  SGG.init(); SGG.b.fill(0);
  SGG.b[sq(0, 4)] = T.K; SGG.b[sq(8, 4)] = T.K + 32;
  SGG.b[sq(4, 4)] = T.R; SGG.b[sq(6, 4)] = T.P + 32;
  SGG.apply(SGG.legal(0).find(m => m.from === sq(4, 4) && m.to === sq(6, 4)));
  assert.equal(SGG.hands[0][T.P - 1], 1);
  SGG.b[sq(2, 3)] = T.P; // an unpromoted pawn of ours on file 3
  const drops = SGG.legal(0).filter(m => m.drop === T.P);
  assert.ok(drops.length > 0);
  assert.ok(drops.every(m => m.to % 9 !== 3), 'no second pawn on file 3');
  assert.ok(drops.every(m => ((m.to / 9) | 0) !== 8), 'no pawn dropped on the last rank');
});
test('Shogi: no checkmate by dropping a pawn', () => {
  SGG.init(); SGG.b.fill(0);
  // The Scribe's king in the corner, boxed in by its own pieces; a dropped pawn in front would mate.
  SGG.b[sq(8, 0)] = T.K + 32; SGG.b[sq(8, 1)] = T.L + 32; SGG.b[sq(7, 1)] = T.S + 32;
  SGG.b[sq(6, 0)] = T.G; SGG.b[sq(0, 8)] = T.K;
  SGG.hands[0][T.P - 1] = 1;
  assert.ok(!SGG.legal(0).some(m => m.drop === T.P && m.to === sq(7, 0)));
});
for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Shogi: at ${level}, the Scribe moves within budget`, () => {
    rules.setLevel(level);
    SGG.init(); let pl = 0, slowest = 0;
    for (let k = 0; k < 6; k++) { const t0 = Date.now(); const plan = SGG.aiPlan(pl); slowest = Math.max(slowest, Date.now() - t0); plan.forEach(m => SGG.apply(m)); pl = 1 - pl; }
    assert.ok(slowest < { gentle: 400, fair: 1100, sharp: 2200 }[level], `took ${slowest} ms`);
    rules.setLevel('fair');
  });
}

/* ----------------------------------------------------------------- Yut Nori */
const { yut: YT } = rules;
test('Yut Nori: shortcuts from the corners and the centre', () => {
  assert.deepEqual(YT.route(5).slice(0, 3), [20, 21, 22]);
  assert.deepEqual(YT.route(10), [25, 26, 22, 27, 28, 0, YT.HOME]);
  assert.deepEqual(YT.route(22), [27, 28, 0, YT.HOME]);
  assert.deepEqual(YT.route(3).slice(0, 3), [4, 5, 6], 'passing a corner does not cut across');
});
test('Yut Nori: pieces stack, captures send a stack home, and yut, mo or a capture throw again', () => {
  YT.init();
  YT.pos[0] = [3, 3, -1, -1]; YT.pos[1] = [6, -1, -1, -1];
  const m = YT.legal(0, 3).find(x => x.from === 3);
  assert.deepEqual(m.group.sort(), [0, 1]);
  assert.deepEqual(m.cap, [0]);
  YT.apply(m);
  assert.deepEqual(YT.pos[0].slice(0, 2), [6, 6]); assert.equal(YT.pos[1][0], -1);
  assert.ok(YT.extra(m), 'a capture earns a throw');
  assert.ok(YT.extra({ cap: [], value: 5 }), 'so does mo');
  assert.ok(!YT.extra({ cap: [], value: 2 }));
});
test('Yut Nori: a piece goes home by passing the start corner', () => {
  YT.init(); YT.pos[0] = [28, YT.HOME, YT.HOME, YT.HOME];
  const m = YT.legal(0, 2)[0];
  assert.equal(m.to, YT.HOME); YT.apply(m); assert.ok(YT.done(0));
});

/* ------------------------------------------------------------------ Pachisi */
const { pachisi: PC } = rules;
test('Pachisi: an 84-step route, with the castles 25 from home where the sources put them', () => {
  for (let a = 0; a < 4; a++) {
    assert.equal(PC.ROUTE[a].length, 84);
    assert.ok(PC.castle(PC.ROUTE[a][84 - 25]));
  }
});
test('Pachisi: the first piece of a colour comes out on any throw; later ones need a grace', () => {
  PC.setVariant('short'); PC.init();
  assert.ok(PC.legal(0, 3).some(m => m.from === 0));
  PC.pos[0][0] = 5;
  assert.ok(!PC.legal(0, 3).some(m => m.from === 0 && PC.arm(0, m.i) === PC.arm(0, 0)), 'yellow\'s second piece needs a grace');
  assert.ok(PC.legal(0, 10).some(m => m.from === 0 && PC.arm(0, m.i) === PC.arm(0, 0)));
});
test('Pachisi: captures off castles only, no landing on an enemy castle, and no stopping one short of home', () => {
  PC.setVariant('short'); PC.init();
  PC.pos[0] = [5, 0, 0, 0];
  const target = PC.cellOf(0, 0, 8); // yellow's 8th square, the castle at the end of its arm
  assert.ok(PC.castle(target));
  // Put a Scribe piece there: yellow may not land on it.
  PC.pos[1] = [0, 0, 0, 0];
  for (let idx = 1; idx < 84; idx++) if (PC.cellOf(1, 0, idx) === target) { PC.pos[1][0] = idx; break; }
  assert.ok(!PC.legal(0, 3).some(m => m.i === 0 && m.to === 8));
  // On an ordinary square, the same landing captures.
  const plain = PC.cellOf(0, 0, 9);
  for (let idx = 1; idx < 84; idx++) if (PC.cellOf(1, 0, idx) === plain) { PC.pos[1][0] = idx; break; }
  const m = PC.legal(0, 4).find(x => x.i === 0 && x.to === 9);
  assert.deepEqual(m.cap, [0]);
  PC.pos[0][0] = 80;
  assert.ok(!PC.legal(0, 3).some(x => x.i === 0), 'square 83 is a dead end');
  assert.ok(PC.legal(0, 4).some(x => x.i === 0 && x.to === 84));
});

/* ------------------------------------------------------------------ Mahjong */
const { mahjong: MJ } = rules;
const mjIds = ts => ts.map((t, k) => t * 4 + (k % 4));
test('Mahjong: counts how far a hand is from winning, including seven pairs and thirteen orphans', () => {
  assert.equal(MJ.shanten(mjIds([0, 1, 2, 9, 10, 11, 18, 19, 20, 27, 27, 27, 31, 31]), 0), -1);
  assert.equal(MJ.shanten(mjIds([0, 1, 2, 9, 10, 11, 18, 19, 20, 27, 27, 27, 31]), 0), 0);
  assert.equal(MJ.shanten(mjIds([0, 0, 3, 3, 5, 5, 9, 9, 12, 12, 30, 30, 33, 33]), 0), -1);
  assert.equal(MJ.shanten(mjIds([0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33, 33]), 0), -1);
  assert.equal(MJ.shanten(mjIds([0, 1, 2, 9, 10, 11, 31, 31]), 2), -1, 'with two sets already shown');
});
test('Mahjong: a chow can be claimed only from the player on the left', () => {
  MJ.init();
  MJ.hands[0] = [1 * 4, 2 * 4, 30 * 4, 30 * 4 + 1];
  const fromLeft = MJ.claimsFor(0, { seat: 3, tile: 0 * 4 + 1 }), fromRight = MJ.claimsFor(0, { seat: 1, tile: 0 * 4 + 1 });
  assert.ok(fromLeft.some(c => c.kind === 'chow'));
  assert.ok(!fromRight.some(c => c.kind === 'chow'));
  assert.ok(MJ.claimsFor(0, { seat: 1, tile: 30 * 4 + 2 }).some(c => c.kind === 'pung'));
});
test('Mahjong: you are not asked to chow when a Scribe will pung the same tile', () => {
  MJ.init(); rules.setLevel('fair');
  MJ.hands[0] = [1 * 4, 2 * 4, 33 * 4, 33 * 4 + 1, 33 * 4 + 2, 27 * 4, 28 * 4, 29 * 4, 31 * 4, 32 * 4, 4 * 4, 5 * 4, 6 * 4];
  MJ.hands[1] = [0 * 4 + 2, 0 * 4 + 3, 9 * 4, 10 * 4, 11 * 4, 12 * 4, 13 * 4, 14 * 4, 15 * 4, 16 * 4, 17 * 4, 22 * 4, 23 * 4];
  MJ.openClaims({ seat: 3, tile: 0 * 4 + 1 });
  if (MJ.need.ai && MJ.need.ai.kind === 'pung') assert.ok(!MJ.need.mine.some(c => c.kind === 'chow'));
});
for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Mahjong: at ${level}, a whole hand plays out, every Scribe turn in good time`, () => {
    rules.setLevel(level); MJ.init(); let slowest = 0, guard = 0;
    while (!MJ.result() && guard++ < 1000) {
      const ms = MJ.legal(0);
      if (ms.length) { const pick0 = MJ.need.type === 'discard' ? MJ.chooseDiscard(0) : -1; const m = ms.find(x => x.kind === 'tsumo' || x.kind === 'ron') || ms.find(x => x.kind === 'pass') || ms.find(x => x.kind === 'discard' && x.tile === pick0); MJ.apply(m); continue; }
      const t0 = Date.now(); const plan = MJ.aiPlan(); slowest = Math.max(slowest, Date.now() - t0);
      assert.ok(plan.length, 'the Scribes always have something to do');
      plan.forEach(st => MJ.apply(st));
    }
    assert.ok(MJ.result());
    assert.ok(slowest < 1500, `took ${slowest} ms`);
    rules.setLevel('fair');
  });
}

/* ---------------------------------------------------------- Bao la Kujifunza */
const BAO = rules.bao;
const baoEmpty = () => { BAO.init(); BAO.p.fill(0); };
test('Bao: 64 seeds, two to a pit, and every opening move captures', () => {
  BAO.init();
  assert.equal(BAO.count(0) + BAO.count(1), 64);
  const ms = BAO.legal(0);
  assert.ok(ms.length > 0 && ms.every(m => m.mtaji));
});
test('Bao: a capture in the middle is sown from the kichwa that keeps the direction', () => {
  baoEmpty();
  BAO.p[9] = 2; BAO.p[11] = 1; BAO.p[28] = 3; BAO.p[24] = 1;
  const m = BAO.legal(0).find(x => x.pit === 9 && x.dir === 1);
  assert.ok(m && m.mtaji);
  BAO.apply(m);
  assert.deepEqual([8, 9, 10, 11, 12].map(i => BAO.p[i]), [1, 1, 0, 3, 1]);
  assert.equal(BAO.p[28], 0);
});
test('Bao: a capture near an end is sown from the nearer kichwa', () => {
  baoEmpty();
  BAO.p[12] = 2; BAO.p[14] = 1; BAO.p[25] = 2; BAO.p[24] = 1;
  BAO.apply(BAO.legal(0).find(x => x.pit === 12 && x.dir === 1));
  assert.deepEqual([11, 12, 13, 14, 15].map(i => BAO.p[i]), [1, 1, 2, 0, 1]);
  assert.equal(BAO.p[25], 0);
});
test('Bao: with no capture open, you must sow from the inner row', () => {
  baoEmpty();
  BAO.p[0] = 3; BAO.p[9] = 2; BAO.p[16] = 5;
  const ms = BAO.legal(0);
  assert.equal(ms.length, 2);
  assert.ok(ms.every(m => m.pit === 9 && !m.mtaji));
});
test('Bao: an empty inner row loses', () => {
  baoEmpty();
  BAO.p[0] = 4; BAO.p[24] = 2;
  assert.equal(BAO.result(0).winner, 1);
});
test('Bao: random games keep all 64 seeds and always end', () => {
  for (let g = 0; g < 50; g++) {
    BAO.init(); let pl = 0, r = null;
    for (let t = 0; t < 400 && !(r = BAO.result(pl)); t++) { const ms = BAO.legal(pl); BAO.apply(ms[(Math.random() * ms.length) | 0]); pl = 1 - pl; }
    assert.ok(r);
    assert.equal(BAO.count(0) + BAO.count(1), 64);
  }
});
for (const level of ['gentle', 'fair', 'sharp']) {
  test(`Bao: at ${level}, the Scribe answers in good time`, () => {
    rules.setLevel(level); BAO.init(); BAO.apply(BAO.legal(0)[0]);
    const t0 = Date.now(), plan = BAO.aiPlan(1);
    assert.ok(plan.length && Date.now() - t0 < 2000);
    rules.setLevel('fair');
  });
}

/* ------------------------------------------------- The Landlord's Game (1904) */
const LLG = rules.landlord;
const llFresh = () => { LLG.setVariant('3'); LLG.init(); LLG.ticketsOpen = [false, false]; };
test('Landlord: the patent board has forty spaces, 22 lots priced ten times their number', () => {
  const S = LLG.SPACES;
  assert.equal(S.length, 40);
  const lots = S.filter(sp => sp.t === 'lot');
  assert.equal(lots.length, 22);
  assert.ok(lots.every(sp => sp.price === 10 * sp.n && sp.rent === sp.n));
  assert.equal(S[0].key, 'earth'); assert.equal(S[10].key, 'coal'); assert.equal(S[20].key, 'park'); assert.equal(S[30].t, 'trespass');
  assert.equal(S.filter(sp => sp.t === 'rr').length, 4);
  assert.equal(S.filter(sp => sp.t === 'lux').length, 3);
  assert.equal(S.filter(sp => sp.t === 'need').length, 4);
});
test('Landlord: each player draws six lot tickets and may buy them before the first throw', () => {
  LLG.init();
  assert.equal(LLG.tickets[0].length, 6); assert.equal(LLG.tickets[1].length, 6);
  const pre = LLG.preThrow(0), buy = pre.find(m => m.kind === 'ticket');
  const r = LLG.apply(buy);
  assert.equal(LLG.owner[buy.n], 0); assert.equal(LLG.cash[0], 500 - 10 * buy.n);
  assert.ok(r.followUp.some(m => m.kind === 'endTickets'));
  assert.ok(LLG.apply({ pl: 0, kind: 'endTickets', pre: true }).thenThrow);
  assert.equal(LLG.preThrow(0), null);
});
test('Landlord: passing Mother Earth pays $100 wages and counts a round', () => {
  llFresh(); LLG.pos[0] = 38;
  LLG.apply({ pl: 0, kind: 'move', from: 38, steps: 4, dir: 1, to: 2 }); // lands on Bread
  assert.equal(LLG.laps[0], 1); assert.equal(LLG.cash[0], 500 + 100 - 5);
});
test('Landlord: an unowned lot offers buy or rent; an owned one charges rent to the owner', () => {
  llFresh();
  const r = LLG.apply({ pl: 0, kind: 'move', from: 0, steps: 3, dir: 1, to: 3 });
  assert.deepEqual(r.followUp.map(m => m.kind), ['buyLot', 'rentLot']);
  LLG.apply(r.followUp[0]);
  assert.equal(LLG.owner[2], 0); assert.equal(LLG.cash[0], 480);
  LLG.apply({ pl: 1, kind: 'move', from: 0, steps: 3, dir: 1, to: 3 });
  assert.equal(LLG.cash[1], 498); assert.equal(LLG.cash[0], 482);
});
test('Landlord: No Trespassing sends you to jail; a double gets you out', () => {
  llFresh();
  LLG.apply({ pl: 0, kind: 'move', from: 0, steps: 4, dir: 1, to: 4 });
  assert.equal(LLG.pos[0], LLG.JAIL); assert.ok(LLG.jailed[0]);
  assert.deepEqual(LLG.preThrow(0).map(m => m.kind), ['fine', 'tryDouble']);
  assert.equal(LLG.legal(0, 7, { value: 7, faces: [3, 4] })[0].kind, 'stay');
  const out = LLG.legal(0, 6, { value: 6, faces: [3, 3] })[0];
  assert.ok(out.free); LLG.apply(out);
  assert.ok(!LLG.jailed[0]);
});
test('Landlord: a double that passes a railroad may ride to the next one', () => {
  llFresh(); LLG.pos[0] = 1;
  const ms = LLG.legal(0, 8, { value: 8, faces: [4, 4] });
  const ride = ms.find(m => m.ride !== undefined);
  assert.ok(ride); assert.equal(ride.to, 15);
});
test('Landlord: declining a luxury loses the move', () => {
  llFresh(); LLG.pos[0] = 5;
  const r = LLG.apply({ pl: 0, kind: 'move', from: 5, steps: 3, dir: 1, to: 8 });
  const dec = r.followUp.find(m => m.kind === 'declineLux');
  LLG.apply(dec);
  assert.equal(LLG.pos[0], 5); assert.equal(LLG.cash[0], 500);
});
test('Landlord: short of cash you borrow against your lots, and with none you go to the poorhouse', () => {
  llFresh(); LLG.cash[0] = 0; LLG.owner[20] = 0; LLG.owner[2] = 1;
  LLG.apply({ pl: 0, kind: 'move', from: 0, steps: 3, dir: 1, to: 3 });
  assert.equal(LLG.notes[0], 1); assert.equal(LLG.cash[0], 98);
  llFresh(); LLG.cash[0] = 0; LLG.owner[2] = 1;
  LLG.apply({ pl: 0, kind: 'move', from: 0, steps: 3, dir: 1, to: 3 });
  assert.equal(LLG.pos[0], LLG.PARK);
});
test('Landlord: simulated games end, and the worth adds up', () => {
  for (const lv of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lv);
    for (let g = 0; g < 20; g++) {
      LLG.setVariant(g % 2 ? '5' : '3'); LLG.init(); let pl = 0, t = 0;
      while (!LLG.done() && t++ < 2000) {
        for (const m of LLG.aiPre(pl)) LLG.apply(m);
        const r = LLG.roll(); for (const m of LLG.aiPlan(pl, LLG.legal(pl, r.value, r))) LLG.apply(m);
        assert.equal(LLG.pend, null); pl = 1 - pl;
      }
      assert.ok(LLG.done());
      const f = LLG.final(); assert.ok([0, 1, -1].includes(f.winner));
    }
  }
  rules.setLevel('fair'); LLG.setVariant('3');
});

/* ------------------------------------------------------- Chinese checkers */
const CCK = rules.chinese;
test('Chinese checkers: a star of 121 holes, ten marbles a side in opposite points', () => {
  assert.equal(CCK.CELLS.length, 121);
  CCK.init();
  assert.equal(CCK.men(0).length, 10); assert.equal(CCK.men(1).length, 10);
  assert.ok(CCK.CAMP[0].every(i => CCK.CELLS[i][2] > 4)); assert.ok(CCK.CAMP[1].every(i => CCK.CELLS[i][2] < -4));
});
test('Chinese checkers: hops chain over either colour and capture nothing', () => {
  CCK.init(); CCK.b.fill(0);
  const at = (x, y) => CCK.CELLS.findIndex(c => c[0] === x && c[1] === y);
  const a = at(0, 0); CCK.b[a] = 1; CCK.b[at(1, -1)] = 2; CCK.b[at(3, -3)] = 1;
  const far = CCK.reach(a).find(m => m.to === at(4, -4));
  assert.ok(far && far.path.length === 2);
  CCK.apply(far); assert.equal(CCK.b[at(1, -1)], 2);
});
test('Chinese checkers: filling the far point wins, even with the other side\'s marbles in it', () => {
  CCK.init(); CCK.b.fill(0);
  CCK.CAMP[1].forEach((i, k) => { CCK.b[i] = k < 9 ? 1 : 2; });
  assert.equal(CCK.winner(), 0);
});

/* -------------------------------------------------------------------- Hex */
const HX = rules.hex;
test('Hex: red joins near and far rows, blue joins the sides', () => {
  HX.setVariant('7'); HX.init();
  for (let r = 0; r < 7; r++) HX.apply({ pl: 0, at: r * 7 + 3 });
  assert.equal(HX.result().winner, 0);
  HX.init(); for (let c = 0; c < 7; c++) HX.apply({ pl: 1, at: 2 * 7 + c });
  assert.equal(HX.result().winner, 1);
});
test('Hex: a full board always has exactly one winner', () => {
  HX.setVariant('7');
  for (let g = 0; g < 50; g++) {
    HX.init(); const b = new Uint8Array(49);
    for (let i = 0; i < 49; i++) b[i] = Math.random() < 0.5 ? 1 : 2;
    assert.notEqual(HX.joined(b, 1), HX.joined(b, 2));
  }
});
test('Hex: you move first, and the swap rule is off unless you turn it on', () => {
  HX.setVariant('9'); HX.setToggle('swap', false); HX.init();
  assert.equal(HX.first, 0);
  HX.apply({ pl: 0, at: 4 * 9 + 4 });
  assert.ok(!HX.legal(1).some(m => m.swap));
  rules.setLevel('sharp'); assert.ok(!HX.aiPlan(1).some(m => m.swap)); rules.setLevel('fair');
  assert.match(HX.rules[3], /swap rule is off/);
});
test('Hex: with the swap rule on, the swap reflects the opening stone into blue', () => {
  HX.setVariant('9'); HX.setToggle('swap', true); HX.init(); HX.apply({ pl: 0, at: 2 * 9 + 5 });
  const sw = HX.legal(1).find(m => m.swap); assert.ok(sw);
  HX.apply(sw);
  assert.equal(HX.b[5 * 9 + 2], 2); assert.equal(HX.b[2 * 9 + 5], 0);
  assert.ok(!HX.legal(1).some(m => m.swap));
  HX.setToggle('swap', false);
});
test('Hex: the Scribe answers on a 9 × 9 board in good time', () => {
  rules.setLevel('fair'); HX.setVariant('9'); HX.init(); HX.apply({ pl: 0, at: 0 });
  const t0 = Date.now(), plan = HX.aiPlan(1);
  assert.ok(plan.length === 1 && Date.now() - t0 < 2000);
  HX.setVariant('9');
});

/* ----------------------------------------------------------------- Gomoku */
const GMK = rules.gomoku;
test('Gomoku: five in a row wins, and so do six', () => {
  GMK.init();
  for (let c = 0; c < 5; c++) GMK.apply({ pl: 0, at: 7 * 15 + c });
  assert.equal(GMK.result().winner, 0); assert.equal(GMK.line.length, 5);
  GMK.init();
  for (const c of [0, 1, 2, 4, 5]) GMK.apply({ pl: 1, at: c });
  assert.equal(GMK.result(), null);
  GMK.apply({ pl: 1, at: 3 });
  assert.equal(GMK.result().winner, 1); assert.equal(GMK.line.length, 6);
});
test('Gomoku: the Scribe takes a win and blocks an open four', () => {
  for (const lv of ['fair', 'sharp']) {
    rules.setLevel(lv);
    GMK.init(); for (const c of [3, 4, 5, 6]) GMK.b[7 * 15 + c] = 2; for (const c of [3, 4, 5]) GMK.b[2 * 15 + c] = 1; GMK.ply = 7;
    assert.ok([7 * 15 + 2, 7 * 15 + 7].includes(GMK.aiPlan(1)[0].at));
    GMK.init(); for (const c of [3, 4, 5, 6]) GMK.b[7 * 15 + c] = 1; GMK.b[0] = 2; GMK.b[14] = 2; GMK.ply = 6;
    assert.ok([7 * 15 + 2, 7 * 15 + 7].includes(GMK.aiPlan(1)[0].at));
  }
  rules.setLevel('fair');
});

/* --------------------------------------------------------------- Dominoes */
const DMN = rules.dominoes;
test('Dominoes: a double-six set of 28, seven each and fourteen in the boneyard', () => {
  assert.equal(DMN.TILES.length, 28);
  DMN.init();
  assert.equal(DMN.hands[0].length, 7); assert.equal(DMN.hands[1].length, 7); assert.equal(DMN.yard.length, 14);
});
test('Dominoes: tiles match the open ends, and you draw until you can play but never the last two', () => {
  DMN.init();
  const t = DMN.TILES.findIndex(([a, b]) => a === 6 && b === 6);
  const id = (a, b) => DMN.TILES.findIndex(([x, y]) => x === a && y === b);
  DMN.hands = [[t, id(2, 3)], [id(0, 1)]];
  DMN.yard = [id(0, 2), id(1, 1), id(4, 6)]; // drawn from the end: the 4-6 first
  DMN.apply({ pl: 0, kind: 'play', t, side: 1 });
  assert.deepEqual(DMN.ends, [6, 6]);
  assert.equal(DMN.legal(1)[0].kind, 'draw');
  DMN.apply(DMN.legal(1)[0]);
  assert.equal(DMN.legal(1)[0].kind, 'play');
  DMN.hands[1] = [id(0, 1)];
  assert.equal(DMN.legal(1)[0].kind, 'pass'); // two left in the boneyard
});
test('Dominoes: a blocked hand goes to the lower pip count', () => {
  DMN.init();
  DMN.hands = [[DMN.TILES.findIndex(([a, b]) => a === 0 && b === 1)], [DMN.TILES.findIndex(([a, b]) => a === 5 && b === 6)]];
  DMN.passes = 2;
  const r = DMN.result(); assert.equal(r.winner, 0);
});
test('Dominoes: simulated hands always end, and every tile is accounted for', () => {
  for (const lv of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lv);
    for (let g = 0; g < 40; g++) {
      DMN.init(); let pl = 0, t = 0;
      while (!DMN.result() && t++ < 200) { for (const m of DMN.aiPlan(pl)) DMN.apply(m); pl = 1 - pl; }
      assert.ok(DMN.result());
      assert.equal(DMN.hands[0].length + DMN.hands[1].length + DMN.yard.length + DMN.line.length, 28);
    }
  }
  rules.setLevel('fair');
});

/* ------------------------------------------------------------------ Tablut */
const TBL = rules.tablut;
test('Tablut: 16 Muscovites against the king and 8 Swedes on 9 × 9', () => {
  TBL.init(); assert.equal(TBL.count(1), 16); assert.equal(TBL.count(0), 9); assert.equal(TBL.b[40], 3);
});
test('Tablut: the king escapes at any edge square', () => {
  TBL.init(); TBL.b.fill(0); TBL.b[22] = 3; TBL.b[0] = 1;
  TBL.apply({ pl: 0, from: 22, to: 4 });
  assert.equal(TBL.result(0).winner, 0);
});
test('Tablut: away from the throne two Muscovites capture the king; beside it, three and the throne', () => {
  TBL.init(); TBL.b.fill(0); TBL.b[20] = 3; TBL.b[19] = 1; TBL.b[30] = 1; TBL.b[80] = 2;
  TBL.apply({ pl: 1, from: 30, to: 21 });
  assert.equal(TBL.win && TBL.win.winner, 1);
  TBL.init(); TBL.b.fill(0); TBL.b[31] = 3; TBL.b[30] = 1; TBL.b[32] = 1; TBL.b[13] = 1; TBL.b[80] = 2;
  TBL.apply({ pl: 1, from: 13, to: 22 });
  assert.equal(TBL.win && TBL.win.winner, 1);
  TBL.init(); TBL.b.fill(0); TBL.b[31] = 3; TBL.b[30] = 1; TBL.b[13] = 1; TBL.b[80] = 2;
  TBL.apply({ pl: 1, from: 13, to: 22 });
  assert.equal(TBL.win, null);
});
test('Tablut: the king helps capture, and only he may stop on the throne', () => {
  TBL.init(); TBL.b.fill(0); TBL.b[10] = 3; TBL.b[11] = 1; TBL.b[30] = 2; TBL.b[0] = 1;
  const r = TBL.apply({ pl: 0, from: 30, to: 12 });
  assert.deepEqual(r.caps, [11]);
  TBL.init(); assert.ok(!TBL.legal(0).some(m => m.to === 40));
});

/* ------------------------------------------------------------------ Makruk */
const MKR = rules.makruk;
test('Makruk: 23 legal opening moves, pawns on the third rank, no double step', () => {
  MKR.init(); assert.equal(MKR.legal(0).length, 23);
  assert.ok(MKR.legal(0).filter(m => (MKR.b[m.from] & 7) === 6).every(m => m.to - m.from === 8));
});
test('Makruk: a bia reaching the sixth rank turns into a met', () => {
  MKR.init(); MKR.b.fill(0); MKR.b[3] = 1; MKR.b[60] = 9; MKR.b[32] = 6;
  MKR.apply({ pl: 0, from: 32, to: 40 });
  assert.equal(MKR.b[40], 7);
});
test('Makruk: the khon steps one diagonally or one straight forward', () => {
  MKR.init(); MKR.b.fill(0); MKR.b[0] = 1; MKR.b[63] = 9; MKR.b[27] = 3;
  const to = MKR.legal(0).filter(m => m.from === 27).map(m => m.to).sort((a, b) => a - b);
  assert.deepEqual(to, [18, 20, 34, 35, 36]);
});
test('Makruk: checkmate wins and stalemate draws', () => {
  MKR.init(); MKR.b.fill(0); MKR.b[56] = 9; MKR.b[42] = 1; MKR.b[49] = 5; MKR.b[1] = 5;
  MKR.apply({ pl: 0, from: 1, to: 57 });
  assert.equal(MKR.result(1).winner, 0);
});

/* ------------------------------------------------------------------- Kalah */
const KLH = rules.kalah;
test('Kalah: a last seed in your store earns another move', () => {
  KLH.setVariant('4'); KLH.init();
  const r = KLH.apply({ pl: 0, pit: 2 });
  assert.ok(r.again); assert.equal(KLH.p[6], 1); assert.ok(r.followUp.length);
});
test('Kalah: landing in your own empty pit captures the pit opposite', () => {
  KLH.init(); KLH.p.fill(0); KLH.p[0] = 1; KLH.p[11] = 5; KLH.p[12] = 1; KLH.p[5] = 1;
  KLH.apply({ pl: 0, pit: 0 });
  assert.equal(KLH.p[6], 6); assert.equal(KLH.p[11], 0); assert.equal(KLH.p[1], 0);
});
test('Kalah: sowing skips the Scribe\'s store, and the game ends when a side is empty', () => {
  KLH.init(); KLH.p.fill(0); KLH.p[5] = 9; KLH.p[7] = 1;
  KLH.apply({ pl: 0, pit: 5 });
  assert.equal(KLH.p[13], 0); assert.equal(KLH.p[0], 1); // wrapped past the Scribe's store (and captured with the last seed)
  KLH.init(); KLH.p.fill(0); KLH.p[5] = 1; KLH.p[8] = 3;
  KLH.apply({ pl: 0, pit: 5 });
  assert.equal(KLH.p[6], 1); assert.equal(KLH.p[13], 3); assert.ok(KLH.result());
});

/* ---------------------------------------------------------------- Cribbage */
const CRB = rules.cribbage, crd = (r, s) => s * 13 + r;
test('Cribbage: the show counts fifteens, pairs, runs, flushes and nobs (29 is the best hand)', () => {
  assert.equal(CRB.show([crd(4, 0), crd(4, 1), crd(4, 2), crd(10, 3)], crd(4, 3), false).total, 29);
  assert.equal(CRB.show([crd(2, 0), crd(3, 1), crd(4, 0), crd(4, 2)], crd(5, 3), false).total, 14);
  assert.equal(CRB.show([crd(0, 1), crd(2, 1), crd(6, 1), crd(8, 1)], crd(11, 0), false).total, 4);
  assert.equal(CRB.show([crd(0, 1), crd(2, 1), crd(6, 1), crd(8, 1)], crd(11, 0), true).total, 0);
});
test('Cribbage: the play pegs fifteens, pairs, runs and thirty-one', () => {
  assert.equal(CRB.peg([crd(4, 0), crd(4, 1), crd(4, 2)], 15).pts, 8);
  assert.equal(CRB.peg([crd(3, 0), crd(5, 1), crd(4, 2)], 15).pts, 5);
  assert.equal(CRB.peg([crd(12, 0), crd(11, 1), crd(10, 2), crd(0, 3)], 31).pts, 2);
});
test('Cribbage: a full game ends, every card is accounted for each deal, and scores reach the target', () => {
  for (const lv of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lv); CRB.setVariant('61');
    for (let g = 0; g < 10; g++) {
      CRB.init(); let t = 0;
      while (CRB.over < 0 && t++ < 3000) {
        const pl = CRB.need.pl, ms = CRB.legal(pl);
        assert.ok(ms.length);
        if (pl === 0) CRB.apply(CRB.need.type === 'play' ? CRB.aiCard(0, ms) : ms[(Math.random() * ms.length) | 0]);
        else for (const m of CRB.aiPlan(1)) CRB.apply(m);
        if (CRB.need.type === 'play') assert.ok(CRB.count <= 31);
      }
      assert.ok(CRB.over >= 0); assert.equal(CRB.score[CRB.over], 61);
    }
  }
  rules.setLevel('fair');
});

/* -------------------------------------------------------------- Morabaraba */
const MBR = rules.morabaraba;
test('Morabaraba: twelve cows each, and the diagonals carry moves and mills', () => {
  MBR.init(); assert.deepEqual(MBR.hand, [12, 12]);
  assert.ok(MBR.ADJ[0].includes(8) && MBR.ADJ[8].includes(16));
  assert.ok(MBR.MILLS.some(m => m.join() === '0,8,16'));
  MBR.board[0] = 0; MBR.board[8] = 0; MBR.hand[0] = 10;
  const r = MBR.apply({ type: 'place', pl: 0, to: 16 });
  assert.ok(r.followUp && r.followUp.length === 0 || r.followUp === undefined || r.followUp.every(m => m.type === 'remove'));
  assert.ok(MBR.inMill(16, 0));
});
test('Morabaraba: Nine Men\'s Morris is unchanged by the shared code', () => {
  const M = rules.morris; M.init();
  assert.deepEqual(M.hand, [9, 9]); assert.equal(M.ADJ[0].length, 2); assert.equal(M.MILLS.length, 16);
});
test('Morabaraba: three cows each and ten quiet moves each is a draw', () => {
  MBR.init(); MBR.hand = [0, 0]; MBR.board.fill(-1); [0, 2, 4].forEach(p => { MBR.board[p] = 0; }); [17, 19, 21].forEach(p => { MBR.board[p] = 1; });
  MBR.quiet = 20; assert.equal(MBR.result(0).winner, -1);
});

/* -------------------------------------------------------------------- Ludo */
const LDO = rules.ludo;
test('Ludo: a 52-square track; a six brings a token out', () => {
  assert.equal(LDO.TRACK.length, 52); assert.equal(new Set(LDO.TRACK.map(p => p.join())).size, 52);
  LDO.init(); assert.equal(LDO.legal(0, 5).length, 0); assert.equal(LDO.legal(0, 6).length, 1);
  LDO.apply(LDO.legal(0, 6)[0]); assert.deepEqual(LDO.pos[0], [0, -1, -1, -1]);
  assert.ok(LDO.extra({ pl: 0 }, 6));
});
test('Ludo: landing on a Scribe token sends it home, and the finish needs the exact throw', () => {
  LDO.init(); LDO.pos[0] = [24, -1, -1, -1]; LDO.pos[1] = [0, -1, -1, -1]; // the Scribe's start is square 26
  const m = LDO.legal(0, 2)[0]; const r = LDO.apply(m);
  assert.deepEqual(r.caps, [0]); assert.equal(LDO.pos[1][0], -1);
  LDO.init(); LDO.pos[0] = [53, 56, 56, 56];
  assert.equal(LDO.legal(0, 4).length, 0); assert.equal(LDO.legal(0, 3).length, 1);
  LDO.apply(LDO.legal(0, 3)[0]); assert.ok(LDO.done(0));
});
test('Ludo: the home column is safe', () => {
  LDO.init(); LDO.pos[0] = [52, -1, -1, -1]; LDO.pos[1] = [50, -1, -1, -1];
  assert.equal(LDO.abs(0, 52), -1);
});

/* ------------------------------------------------------------------ Janggi */
const JGI = rules.janggi;
test('Janggi: the setup, the points (72 to 73.5) and no river', () => {
  JGI.init(); assert.equal(JGI.points(0), 72); assert.equal(JGI.points(1), 73.5);
  assert.equal(JGI.b[13], 1); assert.equal(JGI.b[76], 9);
  assert.ok(JGI.legal(0).some(m => m.pass));
});
test('Janggi: a cannon needs a screen, and can neither jump nor take a cannon', () => {
  JGI.init(); assert.ok(!JGI.legal(0).some(m => (JGI.b[m.from] & 7) === 6));
  JGI.b.fill(0); JGI.b[4] = 1; JGI.b[85] = 9; JGI.b[40] = 6; JGI.b[42] = 7; JGI.b[38] = 14;
  const to = JGI.legal(0).filter(m => m.from === 40).map(m => m.to).sort((a, b) => a - b);
  assert.deepEqual(to, [43, 44]); // over the soldier to the right, but not over the Han cannon to the left
});
test('Janggi: the elephant moves one straight and two diagonally, and can be blocked', () => {
  JGI.init(); JGI.b.fill(0); JGI.b[4] = 1; JGI.b[85] = 9; JGI.b[40] = 3;
  const to = JGI.legal(0).filter(m => m.from === 40).map(m => m.to).sort((a, b) => a - b);
  assert.equal(to.length, 8);
  JGI.b[49] = 7; assert.equal(JGI.legal(0).filter(m => m.from === 40).length, 6);
});
test('Janggi: bikjang left unblocked goes to points', () => {
  JGI.init(); JGI.b.fill(0); JGI.b[4] = 1; JGI.b[3] = 5; JGI.b[76] = 9; JGI.b[31] = 7;
  JGI.apply({ pl: 0, from: 31, to: 30 }); // opens the file: generals face each other
  assert.ok(JGI.facing());
  JGI.apply({ pl: 1, pass: true });
  assert.ok(JGI.over); assert.equal(JGI.over.winner, 0);
});

/* ---------------------------------------------------------- Chaturaji */

const CJ = rules.chaturaji;
const cjAt = (x, y) => y * 8 + x;
const cjClear = () => { CJ.init(); CJ.b.fill(0); };
const cjPut = (seat, type, x, y) => { CJ.b[cjAt(x, y)] = (seat << 3) | type; };

test('Chaturaji: four armies of eight, set out in a pinwheel', () => {
  CJ.init();
  for (let s = 0; s < 4; s++) {
    let n = 0; for (let i = 0; i < 64; i++) if (CJ.b[i] && (CJ.b[i] >> 3) === s) n++;
    assert.equal(n, 8);
    assert.equal(CJ.count(s, 1), 1); assert.equal(CJ.count(s, 5), 4);
  }
  // Turning the board a quarter turn carries each army onto the next one's squares.
  for (let i = 0; i < 64; i++) {
    const v = CJ.b[i]; if (!v) continue;
    const x = i & 7, y = i >> 3, j = cjAt(y, 7 - x);
    assert.equal(CJ.b[j], (((v >> 3) + 1) % 4) << 3 | (v & 7));
  }
  assert.equal(CJ.b[cjAt(3, 0)], 1); // your king on d1
});

test('Chaturaji: each face moves its own kind of piece, and the boat jumps two diagonally', () => {
  CJ.init();
  const types = f => new Set(CJ.legal(0, 0, { faces: [f, f] }).filter(m => !m.pass).map(m => CJ.b[m.from] & 7));
  assert.deepEqual([...types(3)], [3]);
  assert.deepEqual([...types(1)].sort(), [1, 5]);
  assert.deepEqual([...types(5)].sort(), [1, 5]);
  assert.equal(types(4).size, 0); // the elephant is boxed in at the start
  cjClear(); cjPut(0, 4, 3, 3); cjPut(1, 5, 4, 4); cjPut(0, 1, 0, 0);
  const boat = CJ.legal(0, 0, { faces: [2, 2] }).filter(m => !m.pass).map(m => m.to).sort((a, b) => a - b);
  assert.deepEqual(boat, [cjAt(1, 1), cjAt(5, 1), cjAt(1, 5), cjAt(5, 5)]); // it jumps the pawn on e5
  cjClear(); cjPut(0, 2, 0, 0); cjPut(2, 5, 0, 5); cjPut(0, 1, 7, 7);
  const el = CJ.legal(0, 0, { faces: [4, 6] }).filter(m => !m.pass);
  assert.equal(el.filter(m => (m.to & 7) === 0).length, 5); // up the a-file to a6, taking the pawn
  assert.ok(el.some(m => m.to === cjAt(0, 5) && m.cap));
  assert.equal(new Set(el.map(m => m.from * 64 + m.to)).size, el.length); // 4 and 6 do not offer the same move twice
});

test('Chaturaji: pawns step away from their own side, and take diagonally forward', () => {
  const step = (seat, x, y) => { cjClear(); cjPut(seat, 5, x, y); return CJ.movesFor(seat, [1], 1).map(m => m.to); };
  assert.deepEqual(step(0, 3, 3), [cjAt(3, 4)]);
  assert.deepEqual(step(1, 3, 3), [cjAt(4, 3)]);
  assert.deepEqual(step(2, 3, 3), [cjAt(3, 2)]);
  assert.deepEqual(step(3, 3, 3), [cjAt(2, 3)]);
  cjClear(); cjPut(1, 5, 3, 3); cjPut(0, 3, 4, 4); cjPut(0, 3, 4, 2); cjPut(0, 3, 2, 4); cjPut(0, 3, 4, 3);
  assert.deepEqual(CJ.movesFor(1, [5], 1).map(m => m.to).sort((a, b) => a - b), [cjAt(4, 2), cjAt(4, 4)]); // blocked ahead; takes both forward diagonals
});

test('Chaturaji: a pawn on the far edge becomes a piece only if that piece has been lost', () => {
  cjClear(); cjPut(0, 1, 0, 0); cjPut(0, 3, 7, 0); cjPut(0, 5, 6, 6); CJ.left = [5];
  CJ.apply({ seat: 0, pl: 0, from: cjAt(6, 6), to: cjAt(6, 7), face: 5 });
  assert.equal(CJ.b[cjAt(6, 7)] & 7, 5); // g8 is a horse's square, and the horse is still in play
  cjClear(); cjPut(0, 1, 0, 0); cjPut(0, 5, 5, 6); CJ.left = [1];
  const r = CJ.apply({ seat: 0, pl: 0, from: cjAt(5, 6), to: cjAt(5, 7), face: 1 });
  assert.equal(CJ.b[cjAt(5, 7)] & 7, 2); // f8: an elephant, since ours is gone
  assert.equal(r.promo, 2);
  cjClear(); cjPut(0, 1, 0, 0); cjPut(0, 5, 3, 6); CJ.left = [1];
  CJ.apply({ seat: 0, pl: 0, from: cjAt(3, 6), to: cjAt(3, 7), face: 1 });
  assert.equal(CJ.b[cjAt(3, 7)] & 7, 5); // a king's square never promotes
});

test('Chaturaji: a boat that completes a square of four boats takes the other three', () => {
  cjClear(); cjPut(0, 1, 0, 0); cjPut(1, 4, 3, 3); cjPut(2, 4, 4, 3); cjPut(3, 4, 3, 4); cjPut(0, 4, 2, 6); CJ.left = [2];
  const r = CJ.apply({ seat: 0, pl: 0, from: cjAt(2, 6), to: cjAt(4, 4), face: 2 });
  assert.ok(r.triumph);
  assert.equal(r.captured.length, 3);
  assert.equal(CJ.score[0], 6);
  assert.equal(CJ.count(1, 4) + CJ.count(2, 4) + CJ.count(3, 4), 0);
});

test('Chaturaji: a player without a king is out, its army stays, and play skips it', () => {
  cjClear(); cjPut(0, 1, 0, 0); cjPut(1, 1, 7, 7); cjPut(1, 2, 7, 6); cjPut(2, 1, 4, 4); cjPut(3, 1, 6, 0); cjPut(0, 3, 6, 5);
  CJ.left = [3];
  const t = CJ.apply({ seat: 0, pl: 0, from: cjAt(6, 5), to: cjAt(7, 7), face: 3 });
  assert.match(t.note, /Black is out/);
  assert.equal(CJ.alive[1], false);
  assert.equal(CJ.b[cjAt(7, 6)], (1 << 3) | 2); // Black's elephant stays, to be taken
  CJ.seat = 0;
  assert.equal(CJ.passTurn(), 1); assert.equal(CJ.seat, 2); // Black is skipped
  assert.equal(CJ.over, null);
});

test('Chaturaji: losing your king ends the game; taking all three is chaturaji', () => {
  cjClear(); cjPut(0, 1, 3, 3); cjPut(2, 3, 5, 4); cjPut(1, 1, 0, 7); cjPut(3, 1, 7, 0); cjPut(2, 1, 7, 7);
  CJ.left = [3];
  CJ.apply({ seat: 2, pl: 1, from: cjAt(5, 4), to: cjAt(3, 3), face: 3 });
  assert.equal(CJ.over.winner, 1);
  assert.match(CJ.over.text, /Red took your king/);
  cjClear(); cjPut(0, 1, 3, 3); cjPut(0, 2, 0, 0); cjPut(1, 1, 0, 7); cjPut(2, 1, 7, 7); cjPut(3, 1, 7, 0);
  CJ.alive = [true, false, false, true]; CJ.kings[0] = [1, 2]; CJ.b[cjAt(0, 7)] = 0; CJ.b[cjAt(7, 7)] = 0; CJ.outNoted = [false, true, true, false];
  CJ.left = [4];
  CJ.apply({ seat: 0, pl: 0, from: cjAt(0, 0), to: cjAt(7, 0), face: 4 });
  assert.equal(CJ.over.winner, 0);
  assert.equal(CJ.over.title, 'Chaturaji');
});

test('Chaturaji: the visitor may skip, and is offered the other die after the first move', () => {
  CJ.init();
  const ms = CJ.legal(0, 8, { faces: [3, 5], value: 8 });
  assert.ok(ms.some(m => m.pass));
  const horse = ms.find(m => m.face === 3);
  const r = CJ.apply(horse);
  assert.ok(r.followUp.length > 1);
  assert.ok(r.followUp.every(m => m.pass || m.face === 5));
  assert.match(CJ.followPrompt, /other die, 5/);
});

test('Chaturaji: after thirty rounds the highest score among the kings left wins', () => {
  CJ.init(); CJ.score = [7, 3, 9, 2]; CJ.alive = [true, true, false, true]; CJ.round = 30; CJ.seat = 3;
  assert.equal(CJ.passTurn(), 0);
  assert.equal(CJ.over.winner, 0); // Red scored more but is out
  CJ.init(); CJ.score = [4, 4, 1, 0]; CJ.round = 30; CJ.seat = 3; CJ.passTurn();
  assert.equal(CJ.over.winner, -1);
});

test('Chaturaji: simulated games end, and every point scored is a piece off the board', () => {
  for (const level of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(level);
    for (let g = 0; g < 4; g++) {
      CJ.init(); let pl = 0, guard = 0, raised = 0;
      while (!CJ.over && guard++ < 600) {
        const r = CJ.roll(), seat = pl === 0 ? 0 : CJ.seat;
        const ms = CJ.legal(pl, r.value, r);
        if (ms.length) {
          const t = Date.now(), plan = CJ.aiPlan(1, ms);
          assert.ok(Date.now() - t < 1500);
          for (const m of plan) { assert.ok(m.pass || CJ.movesFor(seat, CJ.left, 1).some(x => x.from === m.from && x.to === m.to)); const r = CJ.apply(Object.assign({}, m, { pl, seat })); if (r.promo) raised += CJ.VAL[r.promo] - 1; }
        }
        if (!CJ.over) pl = CJ.passTurn();
        let left = 0; for (let i = 0; i < 64; i++) if (CJ.b[i]) left += CJ.VAL[CJ.b[i] & 7];
        assert.equal(left + CJ.score.reduce((a, b) => a + b, 0), 4 * 18 + raised);
      }
      assert.ok(CJ.over, 'the game ends');
    }
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Seega */

const SG = rules.seega;
const sgMid = () => { SG.init(); SG.placed = [12, 12]; SG.started = true; SG.b.fill(0); };
test('Seega: pieces go down two at a time, never on the centre, and the first move fills it', () => {
  SG.init();
  const first = SG.legal(0);
  assert.equal(first.length, 24);
  assert.ok(!first.some(m => m.place === 12));
  const r = SG.apply(first[0]);
  assert.ok(r.followUp && r.followUp.every(m => m.pl === 0));
  assert.equal(SG.apply(r.followUp[0]).followUp, undefined);
  SG.init();
  let pl = 0;
  while (SG.placing()) { const r2 = SG.apply(SG.legal(pl)[0]); if (r2.followUp) SG.apply(r2.followUp[0]); pl = 1 - pl; }
  assert.equal(SG.count(0), 12); assert.equal(SG.count(1), 12);
  const ms = SG.legal(0);
  assert.ok(ms.length && ms.every(m => m.to === 12));
});

test('Seega: a piece trapped between the mover and a friend is taken; moving between two is safe', () => {
  sgMid(); SG.b[1] = 1; SG.b[2] = 2; SG.b[8] = 1; SG.b[20] = 2; SG.b[24] = 1;
  assert.deepEqual(SG.apply({ pl: 0, from: 8, to: 3 }).taken, [2]); // c1 between b1 and d1
  sgMid(); SG.b[11] = 2; SG.b[13] = 2; SG.b[17] = 1; SG.b[0] = 1; SG.b[24] = 2;
  const r = SG.apply({ pl: 0, from: 17, to: 12 });
  assert.equal(r.taken.length, 0); assert.equal(SG.b[12], 1); // safe between two enemies
});

test('Seega: after a capture the mover goes on capturing, and a boxed-in side gets a way opened', () => {
  sgMid(); SG.b[5] = 1; SG.b[7] = 2; SG.b[8] = 1; SG.b[18] = 2; SG.b[19] = 1; SG.b[0] = 2; SG.b[22] = 1;
  const r = SG.apply({ pl: 0, from: 5, to: 6 }); // takes c2; then c5 to c4 would trap d4 against e4
  assert.deepEqual(r.taken, [7]);
  assert.ok(r.followUp && r.followUp.length && r.followUp.every(m => m.cap));
  sgMid(); SG.b[0] = 2; SG.b[2] = 1; SG.b[5] = 1; SG.b[24] = 1;
  const b = SG.apply({ pl: 0, from: 2, to: 1 });
  assert.ok(b.followUp && b.followUp.every(m => m.lift !== undefined), 'the Scribe is boxed in at a1');
  SG.apply(b.followUp[0]);
  assert.ok(SG.steps(1).length > 0);
});

test('Seega: taking every enemy piece wins, and twenty quiet moves each go to the larger side', () => {
  sgMid(); SG.b[1] = 1; SG.b[2] = 2; SG.b[8] = 1;
  SG.apply({ pl: 0, from: 8, to: 3 });
  assert.equal(SG.over.winner, 0);
  sgMid(); SG.b[0] = 1; SG.b[1] = 1; SG.b[24] = 2; SG.quiet = 39;
  SG.apply({ pl: 0, from: 1, to: 2 });
  assert.equal(SG.over.winner, 0);
});

/* ---------------------------------------------------------- Tâb */

const TBG = rules.tab;
test('Tâb: throws count white sides, with none as 6, and 1, 4 and 6 throw again', () => {
  TBG.init();
  for (let k = 0; k < 200; k++) { const r = TBG.roll(); const w = r.faces.reduce((a, b) => a + b, 0); assert.equal(r.value, w || 6); }
  assert.ok(TBG.extra(null, 1) && TBG.extra(null, 4) && TBG.extra(null, 6));
  assert.ok(!TBG.extra(null, 2) && !TBG.extra(null, 3));
});

test('Tâb: only a tâb starts a piece, and pieces follow the rows round', () => {
  TBG.init();
  assert.equal(TBG.legal(0, 2).length, 0);
  const ms = TBG.legal(0, 1);
  assert.deepEqual(ms.map(m => m.from), [8]); // only the front piece has room
  assert.equal(ms[0].to, 17);
  TBG.apply(ms[0]);
  assert.deepEqual(TBG.legal(0, 3).map(m => m.to), [14]); // along the second row, to the left
  // From the end of the third row a piece may go on into the enemy row, or round the middle.
  const p = TBG.pc[8]; TBG.at[p.cell] = -1; p.cell = 2 * 9 + 8; TBG.at[p.cell] = 8;
  assert.deepEqual(TBG.walk(p, 2).map(d => d.cell).sort((a, b) => a - b), [16, 34]);
});

test('Tâb: landing on an enemy takes it; a raider waits while pieces remain at home', () => {
  TBG.init();
  const p = TBG.pc[8]; TBG.at[p.cell] = -1; p.cell = 2 * 9 + 7; p.conv = true; TBG.at[p.cell] = 8;
  const m = TBG.legal(0, 2).find(x => x.to === 35);
  assert.ok(m && m.cap); // onto the Scribe's piece on its home row
  TBG.apply(m);
  assert.equal(TBG.count(1), 8);
  assert.equal(TBG.legal(0, 2).filter(x => x.piece === 8).length, 0); // your other pieces are still at home
});

test('Tâb: games between Scribes end with one side wiped out', () => {
  for (const level of ['gentle', 'sharp']) {
    rules.setLevel(level);
    TBG.init(); let pl = 0, n = 0;
    while (!TBG.over && n++ < 5000) {
      const r = TBG.roll(), ms = TBG.legal(pl, r.value, r); let m = null;
      if (ms.length) { m = TBG.aiPlan(pl, ms)[0]; TBG.apply(m); }
      if (!TBG.over && !TBG.extra(m, r.value)) pl = 1 - pl;
    }
    assert.ok(TBG.over);
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Bagh-chal */

const BC = rules.baghchal;
test('Bagh-chal: tigers on the corners, goats placed first, and goats wait until all twenty are down', () => {
  BC.setVariant('goats'); BC.init();
  assert.equal(BC.first, 0);
  assert.deepEqual([0, 4, 20, 24].map(i => BC.b[i]), [2, 2, 2, 2]);
  assert.equal(BC.legal(0).length, 21);
  assert.ok(BC.legal(0).every(m => m.place !== undefined));
  BC.setVariant('tigers'); BC.init();
  assert.equal(BC.first, 1);
  assert.ok(BC.legal(0).every(m => m.from !== undefined));
  BC.setVariant('goats');
});

test('Bagh-chal: a tiger jumps a goat along a line, but not along a diagonal that is not drawn', () => {
  BC.setVariant('goats'); BC.init(); BC.b.fill(0); BC.inHand = 0;
  BC.b[12] = 2; BC.b[13] = 1; BC.b[17] = 1; BC.b[18] = 1;
  assert.deepEqual(BC.legal(1).filter(m => m.cap).map(m => m.to).sort((a, b) => a - b), [14, 22, 24]);
  BC.b.fill(0); BC.b[7] = 2; BC.b[13] = 1; // b2 has no diagonal
  assert.equal(BC.legal(1).filter(m => m.cap).length, 0);
});

test('Bagh-chal: five goats win it for the tigers; hemmed-in tigers lose; positions may not repeat', () => {
  BC.setVariant('goats'); BC.init(); BC.b.fill(0); BC.inHand = 0; BC.taken = 4;
  BC.b[0] = 2; BC.b[1] = 1; BC.b[24] = 1;
  BC.apply({ pl: 1, from: 0, to: 2, over: 1, cap: 1 });
  assert.equal(BC.over.winner, 1);
  BC.init(); BC.b.fill(0); BC.inHand = 0;
  BC.b[0] = 2; BC.b[1] = 1; BC.b[2] = 1; BC.b[5] = 1; BC.b[10] = 1; BC.b[6] = 1; BC.b[12] = 1;
  assert.equal(BC.result(1).winner, 0);
  BC.init(); BC.b.fill(0); BC.inHand = 0; BC.b[0] = 2; BC.b[24] = 1;
  BC.apply({ pl: 0, from: 24, to: 23 }); BC.apply({ pl: 1, from: 0, to: 1 }); BC.apply({ pl: 0, from: 23, to: 24 }); BC.apply({ pl: 1, from: 1, to: 0 });
  assert.ok(!BC.legal(0).some(m => m.from === 24 && m.to === 23)); // that would bring back a position already seen
});

/* ---------------------------------------------------------- Four Seasons chess */

const FS = rules.fourseasons;
const fsPiece = (s, t, d = 0) => (s << 5) | (d << 3) | t;
const fsKings = () => { FS.init(); FS.b.fill(0); FS.b[0] = fsPiece(0, 1); FS.b[7] = fsPiece(1, 1); FS.b[63] = fsPiece(2, 1); FS.b[56] = fsPiece(3, 1); };
test('Four Seasons chess: four corner armies, Green first, then round to Red, Black and White', () => {
  FS.init();
  for (let s = 0; s < 4; s++) { let n = 0; for (const v of FS.b) if (v && (v >> 5) === s) n++; assert.equal(n, 8); }
  assert.equal(FS.first, 1); assert.equal(FS.seat, 3);
  assert.equal(FS.passTurn(), 0); assert.equal(FS.passTurn(), 1); assert.equal(FS.seat, 1);
  FS.init();
  const mine = FS.legal(0).map(m => `${m.from}-${m.to}`);
  assert.ok(mine.includes('16-24') && mine.includes('2-3') && mine.includes('9-27')); // a3 up, c1 across, the alfil b2 to d4
  assert.ok(!mine.some(m => m.startsWith('0-'))); // the king is boxed in
});

test('Four Seasons chess: the alfil leaps two diagonally, and pawns become generals at the edge', () => {
  fsKings(); FS.b[27] = fsPiece(0, 4); FS.b[36] = fsPiece(1, 5, 3);
  assert.deepEqual(FS.legal(0).filter(m => m.from === 27).map(m => m.to).sort((a, b) => a - b), [9, 13, 41, 45]); // over e5 too
  fsKings(); FS.b[51] = fsPiece(0, 5, 0); // a red pawn marching up, on d7
  const r = FS.apply({ seat: 0, pl: 0, from: 51, to: 59 });
  assert.ok(r.promo); assert.equal(FS.b[59] & 7, 6);
});

test('Four Seasons chess: you may not stay in check; a mate hands the army to the mater', () => {
  fsKings(); FS.b[16] = fsPiece(1, 2);
  assert.ok(FS.legal(0).every(m => m.from === 0 && m.to !== 8)); // the rook on a3 checks: the king must leave the a-file
  fsKings(); FS.b[48] = fsPiece(3, 5, 2); FS.b[49] = fsPiece(3, 5, 2); FS.b[25] = fsPiece(3, 3); FS.b[36] = fsPiece(1, 2);
  const m = FS.apply({ seat: 1, pl: 1, from: 36, to: 60 }); // Black's rook to e8: Green's king on a8 is boxed by its pawns
  assert.match(m.note, /Black checkmates Green/);
  assert.equal(FS.alive[3], false);
  assert.equal(FS.b[56], 0);
  assert.equal(FS.b[25] >> 5, 1); // Green's knight now serves Black
});

test('Four Seasons chess: a stalemated army leaves the board, and the last army left wins', () => {
  fsKings(); FS.b[17] = fsPiece(0, 2); FS.b[18] = fsPiece(0, 2); FS.b[40] = fsPiece(3, 5, 2);
  // Green has a king on a8 and a pawn on a6, blocked by a red pawn on a5. The rook on b3 covers b7 and b8; the rook from c3 to c7 covers a7.
  FS.b[32] = fsPiece(0, 5, 0);
  const r = FS.apply({ seat: 0, pl: 0, from: 18, to: 50 });
  assert.match(r.note, /Green is stalemated/);
  assert.ok(!FS.b[56] && !FS.b[40]);
  fsKings(); FS.alive = [true, false, false, true]; FS.b[7] = 0; FS.b[63] = 0;
  FS.b[48] = fsPiece(3, 5, 2); FS.b[49] = fsPiece(3, 5, 2); FS.b[25] = fsPiece(3, 3); FS.b[36] = fsPiece(0, 2);
  FS.apply({ seat: 0, pl: 0, from: 36, to: 60 });
  assert.equal(FS.over && FS.over.winner, 0);
});

test('Four Seasons chess: simulated games end, and every Scribe move is legal', () => {
  for (const level of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(level);
    FS.init(); let pl = FS.first, n = 0;
    while (n++ < 400) {
      if (FS.result(pl) || FS.ended()) break;
      if (pl === 0) FS.seat = 0;
      for (const m of FS.aiPlan()) { assert.ok(FS.movesOf(FS.seat).some(x => x.from === m.from && x.to === m.to)); m.pl = pl; FS.apply(m); }
      if (FS.over) break;
      pl = FS.passTurn();
    }
    assert.ok(FS.over, 'the game ends');
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Hounds and Jackals */

const HJ = rules.hounds;
test('Hounds and Jackals: pins enter from the bottom, one to a hole, and reach the goal exactly', () => {
  HJ.init();
  const ms = HJ.legal(0, 3);
  assert.equal(ms.length, 1); // all five waiting pins are alike
  HJ.apply(ms[0]);
  assert.deepEqual(HJ.legal(0, 3).map(m => m.to), [6]); // hole 3 is taken, so no new pin can enter
  HJ.pos[0] = [27, 0, 0, 0, 0];
  assert.ok(!HJ.legal(0, 3).some(m => m.from === 27)); // 30 would overshoot the goal
  assert.ok(HJ.legal(0, 2).some(m => m.from === 27 && m.end === 29));
});

test('Hounds and Jackals: holes 20 and 10 slide back down their lines; 15 and 25 throw again', () => {
  HJ.init(); HJ.pos[0] = [17, 7, 0, 0, 0];
  const m = HJ.legal(0, 3).find(x => x.from === 17);
  assert.equal(m.to, 20); assert.equal(m.end, 6);
  assert.equal(HJ.legal(0, 3).find(x => x.from === 7).end, 8);
  HJ.init(); HJ.pos[0] = [12, 0, 0, 0, 0];
  const g = HJ.legal(0, 3).find(x => x.from === 12); HJ.apply(g);
  assert.ok(HJ.extra(g));
  HJ.init(); HJ.pos[0] = [29, 29, 29, 29, 27];
  HJ.apply(HJ.legal(0, 2).find(x => x.from === 27));
  assert.equal(HJ.over.winner, 0);
});

/* ---------------------------------------------------------- Latrunculi */

const LT = rules.latrunculi;
const ltMid = () => { LT.init(); LT.placed = [20, 20]; LT.b.fill(0); };
test('Latrunculi: twenty counters each, placed one at a time on any empty square', () => {
  LT.init();
  assert.equal(LT.legal(0).length, 64);
  let pl = 0; while (LT.placing()) { LT.apply(LT.legal(pl)[0]); pl = 1 - pl; }
  assert.equal(LT.count(0), 20); assert.equal(LT.count(1), 20);
  assert.ok(LT.legal(0).every(m => m.from !== undefined));
});

test('Latrunculi: a counter trapped between two enemies is taken; corners need only the two beside them', () => {
  ltMid(); LT.b[10] = 1; LT.b[11] = 2; LT.b[20] = 1; LT.b[40] = 2; LT.b[50] = 1;
  const r = LT.apply({ pl: 0, from: 20, to: 12 });
  assert.deepEqual(r.taken, [11]);
  ltMid(); LT.b[0] = 2; LT.b[8] = 1; LT.b[2] = 1; LT.b[40] = 2; LT.b[50] = 1;
  assert.deepEqual(LT.apply({ pl: 0, from: 2, to: 1 }).taken, [0]);
  ltMid(); LT.b[11] = 2; LT.b[13] = 2; LT.b[20] = 1; LT.b[40] = 2; LT.b[50] = 1;
  LT.apply({ pl: 0, from: 20, to: 12 });
  assert.equal(LT.b[12], 1); // safe between two
});

test('Latrunculi: no stepping straight back, and the game ends at one counter', () => {
  ltMid(); LT.b[20] = 1; LT.b[50] = 1; LT.b[40] = 2; LT.b[44] = 2;
  LT.apply({ pl: 0, from: 20, to: 21 });
  assert.ok(!LT.legal(0).some(m => m.from === 21 && m.to === 20));
  ltMid(); LT.b[10] = 1; LT.b[11] = 2; LT.b[20] = 1; LT.b[50] = 1;
  LT.apply({ pl: 0, from: 20, to: 12 });
  assert.equal(LT.over.winner, 0); // the Scribe's last counter is gone
});

/* ---------------------------------------------------------- Patolli */

const PT = rules.patolli;
test('Patolli: five beans count their marks, all five count 10, and none means an offering', () => {
  PT.init();
  for (let k = 0; k < 200; k++) { const r = PT.roll(); const n = r.faces.reduce((a, b) => a + b, 0); assert.equal(r.value, n === 5 ? 10 : n); }
  const o = PT.legal(0, 0); assert.ok(o[0].offering);
  PT.apply(o[0]); assert.equal(PT.treasure[0], 5); assert.equal(PT.pot, 1);
});

test('Patolli: a 1 enters a marker; markers may not land on others except in the centre', () => {
  PT.init();
  assert.equal(PT.legal(0, 2).length, 0);
  const e = PT.legal(0, 1); assert.equal(e.length, 1); assert.ok(e[0].enter);
  PT.apply(e[0]);
  PT.pos[1][0] = 24; // the Scribe's marker sits on our house 50
  PT.pos[0][1] = 47;
  assert.ok(!PT.legal(0, 3).some(m => m.k === 1)); // house 50 is taken, and not a centre house
  PT.pos[1][0] = 13; // now on house 39, a centre house
  PT.pos[0][1] = 37;
  const c = PT.legal(0, 2).find(m => m.k === 1); assert.ok(c && c.cap);
  PT.apply(c);
  assert.equal(PT.pos[1][0], -1); assert.equal(PT.treasure[1], 5); assert.equal(PT.treasure[0], 7);
});

test('Patolli: dark houses cost a treasure, tips throw again, and the circuit ends by exact count', () => {
  PT.init(); PT.pos[0][0] = 1;
  const d = PT.legal(0, 3)[0]; assert.equal(PT.KIND(d.house), 'dark'); PT.apply(d);
  assert.equal(PT.treasure[0], 5);
  PT.init(); PT.pos[0][0] = 3;
  const t = PT.legal(0, 3)[0]; PT.apply(t); assert.ok(PT.extra(t));
  PT.init(); PT.pos[0][0] = 49;
  assert.equal(PT.legal(0, 3).length, 0); // 52 is past the last house
  const off = PT.legal(0, 2)[0]; assert.ok(off.off); PT.apply(off);
  assert.equal(PT.home(0), 1); assert.equal(PT.treasure[0], 7);
});

test('Patolli and Hounds and Jackals: games between Scribes end', () => {
  for (const G of [PT, HJ]) for (const level of ['gentle', 'sharp']) {
    rules.setLevel(level); G.init(); let pl = 0, n = 0;
    while (!G.over && n++ < 5000) {
      const r = G.roll(), ms = G.legal(pl, r.value, r); let m = null;
      if (ms.length) { m = G.aiPlan(pl, ms)[0]; G.apply(m); }
      if (!G.over && !(m && G.extra(m, r.value))) pl = 1 - pl;
    }
    assert.ok(G.over);
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- The Mansion of Happiness */

const MH = rules.mansion;
const mhMove = (pl, from, v) => { MH.pos[pl] = from; return MH.legal(pl, v, { faces: [v], value: v })[0]; };
test('Mansion of Happiness: every virtue and vice on the 1843 board is where the rules expect it', () => {
  const kind = k => Object.entries(MH.SQ).filter(([, v]) => v[1] === k).map(([n, v]) => v[0]);
  assert.equal(kind('virtue').length, 13);
  assert.deepEqual(kind('vice').sort(), ['Audacity', 'Cruelty', 'Immodesty', 'Ingratitude']);
  assert.equal(MH.SQ[6][0], 'The Water'); assert.equal(MH.SQ[9][0], 'The Inn'); assert.equal(MH.SQ[60][0], 'Seat of Expectation');
});

test('Mansion of Happiness: virtues advance six, vices send you back, the Water and the Inn carry you on', () => {
  MH.init();
  assert.equal(mhMove(0, 0, 2).to, 8); // Piety
  assert.equal(mhMove(0, 3, 4).to, 3); // Audacity at 7: back where you were
  assert.equal(mhMove(0, 0, 6).to, 10); // the Water
  assert.equal(mhMove(0, 5, 4).to, 12); // the Inn
  assert.equal(mhMove(0, 10, 1).to, 12); // Poverty (11) is not counted
});

test('Mansion of Happiness: crimes are punished, and cheats and robbers lose turns and begin again', () => {
  MH.init();
  assert.equal(mhMove(0, 12, 1).to, 19); // Temperance (13), then six more
  assert.equal(mhMove(0, 17, 1).to, 25); // Prudence (18): six on, not counting the Whipping Post (22); Immodesty there does not act again
  MH.init();
  assert.equal(mhMove(0, 10, 3).to, 6); // Passion (14): to the Water
  const c = mhMove(0, 32, 2); assert.equal(c.to, 30); assert.equal(c.jail, 1); MH.apply(c);
  assert.match(MH.skipTurn(0), /begin the game again/);
  assert.equal(MH.pos[0], 0);
  assert.equal(MH.skipTurn(0), '');
  MH.init();
  const r = mhMove(1, 56, 1); assert.equal(r.to, 50); assert.equal(r.jail, 2); MH.apply(r);
  assert.match(MH.skipTurn(1), /serves a month/); assert.match(MH.skipTurn(1), /begins again/);
});

test('Mansion of Happiness: landing on a counter sends it back; 67 needs an exact count', () => {
  MH.init(); MH.pos[1] = 5;
  const m = mhMove(0, 3, 2); MH.apply(m);
  assert.equal(MH.pos[0], 5); assert.equal(MH.pos[1], 3);
  MH.init();
  const o = mhMove(0, 65, 4); assert.equal(o.to, 60); MH.apply(o);
  const o2 = mhMove(0, 64, 6); assert.equal(o2.to, 0); // a second overshoot: begin again
  MH.init();
  MH.apply(mhMove(0, 64, 3)); assert.equal(MH.won.winner, 0);
});

/* ---------------------------------------------------------- The Checkered Game of Life */

const CL = rules.lifegame;
test('Checkered Game of Life: the 32 squares of the board, and hands that carry you on', () => {
  const sq = Object.keys(CL.SQ).map(Number);
  assert.equal(sq.length, 32);
  assert.ok(sq.every(s => ((s >> 3) + (s & 7)) % 2 === 1)); // only the pale squares are played on
  assert.equal(CL.SQ[56][0], 'Infancy'); assert.equal(CL.SQ[7][0], 'Happy Old Age'); assert.equal(CL.SQ[46][0], 'Suicide');
  CL.init(); CL.pos[0] = 56;
  const m = CL.legal(0, 2); // right from Infancy: Disgrace
  assert.deepEqual(m.map(x => x.to), [58]);
  CL.pos[0] = 58;
  const s = CL.legal(0, 3).find(x => x.via === 49); // diagonally onto School, which leads to College
  assert.ok(s.hand); assert.equal(s.to, 44);
});

test('Checkered Game of Life: points, Jail, Prison, Speculation and the hundred', () => {
  CL.init(); CL.pos[0] = 58;
  CL.apply(CL.legal(0, 3).find(x => x.via === 49));
  assert.equal(CL.score[0], 5); // College
  CL.pos[1] = 26; CL.pos[0] = 44; // the Scribe stands on Honor; College is two squares diagonally away
  CL.apply(CL.legal(0, 6).find(x => x.to === 26));
  assert.equal(CL.pos[1], 60); // sent back to Jail
  CL.pos[0] = 53; CL.apply(CL.legal(0, 3).find(x => x.to === 62));
  assert.match(CL.skipTurn(0), /Prison/); assert.equal(CL.skipTurn(0), '');
  CL.pos[0] = 30; assert.equal(CL.legal(0, 6)[0].to, 1); assert.equal(CL.legal(0, 2)[0].to, 39);
  CL.init(); CL.score[0] = 95; CL.pos[0] = 15;
  CL.apply({ pl: 0, from: 15, via: 7, to: 7, hand: false });
  assert.equal(CL.over.winner, 0);
});

/* ---------------------------------------------------------- Jungle (Dou Shou Qi) */

const JU = rules.jungle;
const juEmpty = () => { JU.init(); JU.b.fill(0); JU.seen.clear(); JU.trail = []; };
test('Jungle: the opening array, the rivers and the dens', () => {
  JU.init();
  assert.equal(JU.count(0), 8); assert.equal(JU.count(1), 8);
  assert.equal(JU.b[6], 7); assert.equal(JU.b[0], 6); // your lion on the right, tiger on the left
  assert.equal(JU.b[14], 8); assert.equal(JU.b[42], 11); // your elephant faces the Scribe's rat
  assert.equal(JU.WATER.filter(Boolean).length, 12);
  assert.equal(JU.legal(0).length, 24);
  juEmpty(); JU.b[10] = 3; JU.b[56] = 13; // a dog beside its own den may not step in
  assert.ok(!JU.legal(0).some(m => m.to === 3));
});

test('Jungle: rank, the rat and the elephant, and traps', () => {
  juEmpty(); JU.b[8] = 8; JU.b[9] = 11; // elephant beside an enemy rat on land
  assert.ok(!JU.legal(0).some(m => m.to === 9));
  assert.ok(JU.legal(1).some(m => m.from === 9 && m.to === 8)); // the rat takes the elephant
  juEmpty(); JU.b[7] = 3; JU.b[8] = 14; // a dog cannot take a wolf...
  assert.ok(!JU.legal(0).some(m => m.to === 8));
  juEmpty(); JU.b[9] = 2; JU.b[10] = 18; // ...but a cat takes an elephant standing in your trap
  assert.ok(JU.legal(0).some(m => m.from === 9 && m.to === 10));
});

test('Jungle: only the rat swims, and it cannot take while entering or leaving', () => {
  juEmpty(); JU.b[21] = 1; JU.b[22] = 0; JU.b[35] = 4;
  assert.ok(JU.legal(0).some(m => m.from === 21 && m.to === 22)); // the rat swims
  JU.b[21] = 4; assert.ok(!JU.legal(0).some(m => m.from === 21 && m.to === 22)); // a wolf cannot
  juEmpty(); JU.b[21] = 1; JU.b[22] = 11; // an enemy rat in the water cannot be taken from the bank
  assert.ok(!JU.legal(0).some(m => m.to === 22));
  JU.b[23] = 1; JU.b[21] = 0; JU.b[22] = 0; JU.b[30] = 11; JU.b[29] = 1; // both rats in the water: one may take the other
  assert.ok(JU.legal(0).some(m => m.from === 29 && m.to === 30));
});

test('Jungle: the lion and tiger leap the rivers unless a rat blocks them', () => {
  juEmpty(); JU.b[15] = 7; // lion below the left river
  assert.ok(JU.legal(0).some(m => m.from === 15 && m.to === 43 && m.leap));
  JU.b[29] = 11; assert.ok(!JU.legal(0).some(m => m.from === 15 && m.to === 43));
  juEmpty(); JU.b[28] = 6; // tiger on the bank leaps sideways too
  assert.ok(JU.legal(0).some(m => m.from === 28 && m.to === 31 && m.leap));
  juEmpty(); JU.b[15] = 5; assert.ok(!JU.legal(0).some(m => m.from === 15 && m.to !== 8 && m.to !== 14 && m.to !== 16)); // a leopard cannot
});

test('Jungle: entering the den wins, and the Scribe takes a free den', () => {
  juEmpty(); JU.b[52] = 2; JU.b[0] = 18;
  JU.apply({ pl: 0, from: 52, to: 59 });
  assert.equal(JU.result(1).winner, 0);
  juEmpty(); JU.b[10] = 12; JU.b[62] = 8; JU.b[46] = 3;
  const plan = JU.aiPlan(1, 2);
  assert.equal(plan[0].to, 3);
});

/* ---------------------------------------------------------- Chaturanga (reconstruction) */

const CRG = rules.chaturanga;
test('Chaturanga: plays by shatranj rules under Sanskrit names, and says it is a reconstruction', () => {
  CRG.init(); rules.shatranj.init();
  assert.deepEqual(CRG.b, rules.shatranj.b);
  assert.equal(CRG.legal(0).length, rules.shatranj.legal(0).length);
  assert.match(CRG.rules[0], /modern reconstruction/);
  assert.equal(CRG.pieceName(CRG.SH.E), 'gaja');
  const e = CRG.legal(0).find(m => CRG.type(CRG.b[m.from]) === CRG.SH.E);
  assert.equal(Math.abs((e.to >> 3) - (e.from >> 3)), 2); // the gaja leaps two squares diagonally
  CRG.b.fill(0); CRG.b[0] = CRG.SH.K; CRG.b[2] = CRG.SH.R; CRG.b[63] = CRG.SH.K + 8;
  assert.match(CRG.result(1).text, /raja is bare/);
});

/* ---------------------------------------------------------- Whist */

const WS = rules.whist;
const wsDeck = () => Array.from({ length: 52 }, (_, i) => i);
test('Whist: the deal, the turned trump and the first lead', () => {
  WS.init(wsDeck());
  assert.equal(WS.dealer, 3); assert.equal(WS.toMove, 0);
  assert.ok(WS.hands.every(h => h.length === 13));
  assert.equal(WS.turnUp, 51); assert.ok(WS.hands[3].includes(51)); assert.equal(WS.trump, 3); // the dealer's last card: clubs
  assert.equal(WS.legal(0).length, 13); assert.equal(WS.legal(1).length, 0);
});

test('Whist: follow suit, trumps win, and the winner leads', () => {
  WS.init(wsDeck());
  WS.hands = [[1, 14], [2, 40], [3, 30], [27, 44]]; WS.toMove = 0; WS.trump = 3;
  WS.apply({ seat: 0, card: 1, kind: 'play' }); // a two of spades
  assert.deepEqual(WS.legalCards(WS.hands[1]), [2]); // West must follow
  WS.apply({ seat: 1, card: 2, kind: 'play' }); WS.apply({ seat: 2, card: 3, kind: 'play' });
  assert.deepEqual(WS.legalCards(WS.hands[3]).sort(), [27, 44]); // East has no spade
  const res = WS.apply({ seat: 3, card: 44, kind: 'play' }); // and trumps with a club
  assert.equal(WS.lastTrick.winner, 3); assert.equal(WS.toMove, 3); assert.deepEqual(WS.tricks, [0, 1]);
  assert.match(res.note, /East takes the trick/);
});

test('Whist: odd tricks, honours and the side at four', () => {
  WS.init(wsDeck());
  WS.tricks = [9, 4]; WS.honours = [0, 4]; WS.start = [0, 0]; WS.score = [0, 0];
  const notes = []; WS.endHand(notes);
  assert.deepEqual(WS.score, [3, 4]); assert.equal(WS.need, 'next');
  WS.tricks = [5, 8]; WS.honours = [3, 0]; WS.start = [4, 1]; WS.score = [4, 1];
  WS.endHand([]); // the side at four cannot score its honours
  assert.deepEqual(WS.score, [4, 3]);
  WS.tricks = [8, 5]; WS.honours = [0, 4]; WS.start = [4, 3]; WS.score = [4, 3];
  WS.endHand([]); // tricks score first, so you reach five before their honours
  assert.equal(WS.over.winner, 0); assert.deepEqual(WS.score, [6, 3]);
});

test('Whist: every Scribe plays a legal card through a whole game', () => {
  rules.setLevel('fair'); WS.init();
  let n = 0;
  while (!WS.over && n++ < 2000) {
    if (WS.need === 'next') { WS.apply({ pl: 0, kind: 'next' }); WS.passTurn(); continue; }
    const s = WS.toMove, [m] = WS.aiPlan();
    assert.ok(WS.legalCards(WS.hands[s]).includes(m.card));
    WS.apply(m); WS.passTurn();
  }
  assert.ok(WS.over && WS.score[WS.over.winner] >= 5);
});

/* ---------------------------------------------------------- Rithmomachia (reconstruction) */

const RM = rules.rithmo;
const rmEmpty = () => { RM.init(); RM.b.fill(null); };
test('Rithmomachia: Boissière\'s array, and moves of one, two and three', () => {
  RM.init();
  assert.equal(RM.count(0), 24); assert.equal(RM.count(1), 24);
  const sum = pl => RM.b.reduce((n, p) => n + (p && p.pl === pl ? 1 : 0), 0);
  assert.equal(sum(0), 24);
  assert.equal(RM.b[9].shape, 'p'); assert.equal(RM.b[9].v, 91); assert.equal(RM.b[112].v, 190);
  rmEmpty(); RM.b[60] = { pl: 0, shape: 't', v: 6 };
  assert.deepEqual(RM.legal(0).map(m => m.to).sort((a, b) => a - b), [44, 58, 62, 76]); // a triangle moves exactly two
  RM.b[52] = { pl: 1, shape: 'c', v: 3 }; // and cannot pass over a piece
  assert.ok(!RM.legal(0).some(m => m.to === 44));
});

test('Rithmomachia: meeting, assault, ambuscade and siege', () => {
  rmEmpty(); RM.b[60] = { pl: 0, shape: 'c', v: 9 }; RM.b[68] = { pl: 1, shape: 'c', v: 9 }; RM.b[0] = { pl: 0, shape: 'p', v: 91 }; RM.b[127] = { pl: 1, shape: 'p', v: 190 };
  const meet = RM.legal(0).find(m => m.to === 68); assert.ok(meet.meet);
  RM.apply(meet); assert.equal(RM.taken[0], 1); assert.equal(RM.b[68].pl, 0);
  rmEmpty(); RM.b[0] = { pl: 0, shape: 'p', v: 91 }; RM.b[127] = { pl: 1, shape: 'p', v: 190 };
  RM.b[3] = { pl: 0, shape: 'c', v: 4 }; RM.b[35] = { pl: 1, shape: 't', v: 12 }; // 4 times three empty squares makes 12
  assert.deepEqual(RM.caught(0).map(x => x[1]), ['assault']);
  rmEmpty(); RM.b[0] = { pl: 0, shape: 'p', v: 91 }; RM.b[127] = { pl: 1, shape: 'p', v: 190 };
  RM.b[42] = { pl: 0, shape: 'c', v: 9 }; RM.b[44] = { pl: 0, shape: 'c', v: 16 }; RM.b[43] = { pl: 1, shape: 'c', v: 25 };
  assert.deepEqual(RM.caught(0).map(x => x[1]), ['ambuscade']);
  rmEmpty(); RM.b[127] = { pl: 0, shape: 'p', v: 91 }; RM.b[0] = { pl: 1, shape: 'c', v: 7 }; RM.b[1] = { pl: 0, shape: 'c', v: 2 }; RM.b[8] = { pl: 0, shape: 'c', v: 8 };
  assert.deepEqual(RM.caught(0), [[0, 'siege']]); // in the corner, closed by two pieces and two edges
});

test('Rithmomachia: taking the pyramid wins at once', () => {
  rmEmpty(); RM.b[0] = { pl: 0, shape: 'p', v: 91 }; RM.b[64] = { pl: 0, shape: 'c', v: 25 }; RM.b[74] = { pl: 0, shape: 'c', v: 165 }; RM.b[127] = { pl: 1, shape: 'p', v: 190 };
  RM.b[73] = { pl: 1, shape: 'p', v: 190 }; RM.b[127] = null;
  RM.apply({ pl: 0, from: 64, to: 72 }); // 25 and 165 now flank the 190
  assert.equal(RM.result(1).winner, 0);
});

/* ---------------------------------------------------------- Medieval chess (Lewis chessmen) */

const LW = rules.lewischess;
test('Medieval chess: shatranj moves under European names, and only checkmate wins', () => {
  LW.init();
  rules.shatranj.init(); assert.equal(LW.legal(0).length, rules.shatranj.legal(0).length);
  assert.match(LW.rules[0], /modern reconstruction/);
  assert.equal(LW.pieceName(LW.SH.F), 'queen'); assert.equal(LW.pieceName(LW.SH.E), 'bishop');
  LW.b.fill(0); LW.b[0] = LW.SH.K; LW.b[2] = LW.SH.R; LW.b[63] = LW.SH.K + 8; // a bare king is no longer a loss
  assert.equal(LW.result(1), null);
  LW.b.fill(0); LW.b[56] = LW.SH.K + 8; LW.b[41] = LW.SH.K; LW.b[50] = LW.SH.F; // the Scribe's king in the corner, stalemated
  assert.equal(LW.result(1).winner, -1);
});

/* ---------------------------------------------------------- Courier chess */

const CO = rules.courier;
test('Courier chess: twelve files, the opening leaps made, and the new pieces', () => {
  CO.init(); const P = CO.CO;
  assert.equal(CO.b.length, 96); assert.equal(CO.material(0), 23);
  assert.equal(CO.b[5], P.K); assert.equal(CO.b[30], P.F); assert.equal(CO.b[36], P.P); assert.equal(CO.b[47], P.P); // king f1, queen g3, pawns a4 and l4
  assert.equal(CO.b[66], P.F + 16); assert.equal(CO.b[48], P.P + 16);
  CO.b.fill(0); CO.b[0] = P.K; CO.b[95] = P.K + 16;
  CO.b[40] = P.C; assert.equal(CO.legal(0).filter(m => m.from === 40).length, 4 + 4 + 3 + 3); // the courier slides diagonally
  CO.b[40] = P.S; assert.equal(CO.legal(0).filter(m => m.from === 40).length, 4); // the schleich steps straight
  CO.b[40] = P.M; assert.equal(CO.legal(0).filter(m => m.from === 40).length, 8); // the sage steps like a king
});

test('Courier chess: check, mate and promotion', () => {
  CO.init(); const P = CO.CO;
  CO.b.fill(0); CO.b[0] = P.K; CO.b[95] = P.K + 16; CO.b[84] = P.R; CO.b[72] = P.R; // two rooks mate on the back rank
  assert.equal(CO.result(1).winner, 0);
  CO.b.fill(0); CO.b[0] = P.K; CO.b[95] = P.K + 16; CO.b[78] = P.P;
  const pr = CO.legal(0).find(m => m.from === 78); assert.ok(pr.promo);
  CO.apply(pr); assert.equal(CO.b[90], P.F);
});

/* ---------------------------------------------------------- Hazard */

const HZ = rules.hazard;
test('Hazard: nicks, outs and the chance', () => {
  for (const [main, v, nick, out] of [[7, 7, true, false], [7, 11, true, false], [7, 12, false, true], [6, 12, true, false], [8, 11, false, true], [5, 12, false, true], [9, 3, false, true], [5, 6, false, false]]) {
    assert.equal(HZ.nick(main, v), nick, `${main}/${v}`); assert.equal(HZ.out(main, v), out, `${main}/${v}`);
  }
  HZ.init();
  assert.deepEqual(HZ.preThrow(0).map(m => m.n), [1, 2, 5]);
  HZ.apply({ pl: 0, kind: 'stake', n: 2 }); HZ.apply({ pl: 0, kind: 'main', n: 7 });
  HZ.apply({ pl: 0, kind: 'throw', value: 6 }); assert.ok(HZ.extra()); assert.equal(HZ.chance, 6);
  HZ.apply({ pl: 0, kind: 'throw', value: 4 }); assert.ok(HZ.extra());
  HZ.apply({ pl: 0, kind: 'throw', value: 6 }); assert.ok(!HZ.extra());
  assert.deepEqual(HZ.purse, [12, 8]);
});

test('Hazard: the dice pass after three losses running', () => {
  HZ.init();
  for (let k = 0; k < 3; k++) { HZ.apply({ pl: 0, kind: 'stake', n: 1 }); HZ.apply({ pl: 0, kind: 'main', n: 7 }); HZ.apply({ pl: 0, kind: 'throw', value: 2 }); }
  assert.equal(HZ.caster, 1); assert.deepEqual(HZ.purse, [7, 13]); assert.equal(HZ.passTurn(), 1);
});

/* ---------------------------------------------------------- Piquet */

const PQ = rules.piquet;
const pq = (r, su) => su * 13 + r; // rank 0 is the ace
test('Piquet: declarations of point, sequence and sets', () => {
  const d = PQ_DECLARE([pq(0, 0), pq(12, 0), pq(11, 0), pq(10, 0), pq(9, 0), pq(0, 1), pq(0, 2), pq(0, 3), pq(12, 1), pq(12, 2), pq(7, 3), pq(6, 3)]);
  assert.equal(d.point.len, 5); assert.equal(d.seqs[0].len, 5); assert.equal(d.sets[0].n, 4); assert.equal(d.sets[1].n, 3);
  assert.ok(!d.blanche);
});
const PQ_DECLARE = h => rules.piquet.declareHand(h);

test('Piquet: exchange, scoring the deal, and a full partie between Scribes', () => {
  rules.setLevel('fair'); PQ.setVariant('2'); PQ.init();
  assert.equal(PQ.hands[0].length, 12); assert.equal(PQ.talon.length, 8); assert.equal(PQ.elder, 0);
  PQ.apply({ pl: 0, kind: 'mark', c: PQ.hands[0][0] }); assert.equal(PQ.legal(0).filter(m => m.kind === 'exchange').length, 1);
  let n = 0;
  while (!PQ.over && n++ < 500) {
    const pl = PQ.toMove;
    if (PQ.stage === 'next') { PQ.apply({ pl, kind: 'next' }); continue; }
    for (const m of PQ.aiPlan(pl)) { if (m.kind === 'play') assert.ok(PQ.legalCards(pl).includes(m.c)); PQ.apply(m); }
  }
  assert.ok(PQ.over); assert.equal(PQ.deals, 2);
  PQ.setVariant('6');
});

/* ---------------------------------------------------------- Scopa */

const SC = rules.scopa;
const sc = (r, su) => su * 13 + r; // ace to seven are 0-6, fante 10, cavallo 11, re 12
test('Scopa: a single card of the same value must be taken before any sum', () => {
  SC.init(); SC.stage = 'play'; SC.toMove = 0;
  SC.table = [sc(4, 0), sc(1, 1), sc(2, 3)]; SC.hands[0] = [sc(4, 2)]; // five on the table; the five of coins, or two plus three
  assert.deepEqual(SC.legal(0).map(m => m.take), [[sc(4, 0)]]);
  SC.table = [sc(1, 1), sc(2, 3), sc(0, 0), sc(3, 3)]; // no five: two plus three, or ace plus four
  assert.equal(SC.legal(0).length, 2);
  SC.hands[0] = [sc(12, 2)]; assert.deepEqual(SC.legal(0)[0].take, [sc(1, 1), sc(2, 3), sc(0, 0), sc(3, 3)]); // the re (10) takes all four
});
test('Scopa: a sweep scores, except on the very last play', () => {
  SC.init(); SC.stage = 'play'; SC.toMove = 0; SC.stock = [];
  SC.table = [sc(6, 0)]; SC.hands = [[sc(6, 1), sc(1, 1)], [sc(2, 2)]];
  SC.apply({ pl: 0, kind: 'play', c: sc(6, 1), take: [sc(6, 0)] }); assert.equal(SC.scope[0], 1);
  SC.apply({ pl: 1, kind: 'play', c: sc(2, 2), take: [] });
  SC.apply({ pl: 0, kind: 'play', c: sc(1, 1), take: [sc(2, 2)] }); // the last card of the hand clears the table: no scopa
  assert.equal(SC.scope[0], 1); assert.equal(SC.stage, 'next');
});
test('Scopa: primiera needs all four suits, and full games between Scribes add up', () => {
  rules.setLevel('fair');
  for (let k = 0; k < 20; k++) {
    SC.init(); let n = 0;
    while (!SC.over && n++ < 2000) {
      const pl = SC.passTurn();
      if (SC.stage === 'play') { const cards = SC.hands[0].length + SC.hands[1].length + SC.table.length + SC.stock.length + SC.piles[0].length + SC.piles[1].length; assert.equal(cards, 40); }
      for (const m of SC.aiPlan(pl)) SC.apply(m);
    }
    assert.ok(SC.over); assert.ok(Math.max(...SC.total) >= 11); assert.notEqual(SC.total[0], SC.total[1]);
  }
});

/* ---------------------------------------------------------- Bézique */

const BZ = rules.bezique;
const bz = (pow, su, pack = 0) => pack * 32 + su * 8 + pow; // pow: seven 0 … jack 3, queen 4, king 5, ten 6, ace 7
test('Bézique: a trick goes to the higher card of the suit led or a trump, and identical cards to the first', () => {
  BZ.init(); BZ.trump = 1; BZ.stage = 'play'; BZ.toMove = 0; BZ.hands = [[bz(6, 0)], [bz(7, 0), bz(0, 1), bz(6, 0, 1)]]; BZ.melds = [[], []];
  const trick = c1 => { BZ.trick = []; BZ.toMove = 0; BZ.hands[0] = [bz(6, 0)]; BZ.apply({ pl: 0, kind: 'play', c: bz(6, 0) }); BZ.hands[1].push(c1); BZ.apply({ pl: 1, kind: 'play', c: c1 }); return BZ.lastTrick.winner; };
  assert.equal(trick(bz(7, 0)), 1); // the ace beats the ten
  assert.equal(trick(bz(0, 1)), 1); // a trump seven beats it
  assert.equal(trick(bz(6, 0, 1)), 0); // the other pack's ten of spades: the first played wins
});
test('Bézique: melds score once per kind, and a king married once cannot marry again', () => {
  BZ.init(); BZ.trump = 3; BZ.closed = false; BZ.stage = 'meld'; BZ.toMove = 0; BZ.melds = [[], []]; BZ.used = {}; BZ.score = [0, 0]; // (a seven turned up would have scored the dealer 10)
  BZ.hands[0] = [bz(5, 1), bz(4, 1), bz(4, 1, 1), bz(4, 0), bz(3, 2), bz(5, 0), bz(5, 2), bz(5, 3)];
  const types = () => BZ.meldOptions(0).map(o => o.type + ':' + o.pts);
  assert.ok(types().includes('marriage:20')); assert.ok(types().includes('bezique:40')); assert.ok(types().includes('four:80'));
  const mar = BZ.meldOptions(0).find(o => o.type === 'marriage' && o.cards.some(b => (b & 31) >> 3 === 1));
  BZ.apply(Object.assign({ pl: 0 }, mar)); assert.equal(BZ.score[0], 20); assert.equal(BZ.melds[0].length, 2);
  BZ.stage = 'meld'; BZ.toMove = 0;
  // The heart king just married is spent for marriages. (The draw after the meld can bring the other pack's king
  // and queen of hearts, a marriage of their own: so the test is of this king.)
  const king = mar.cards.find(b => (b & 7) === 5);
  assert.ok(!BZ.meldOptions(0).some(o => o.type === 'marriage' && o.cards.includes(king)));
  assert.ok(BZ.meldOptions(0).some(o => o.type === 'four' && o.pts === 80)); // but may still count in four kings
});
test('Bézique: after the close you must follow suit and win if you can', () => {
  BZ.init(); BZ.trump = 2; BZ.closed = true; BZ.stage = 'play'; BZ.melds = [[], []];
  BZ.trick = [{ pl: 1, c: bz(3, 0) }]; BZ.toMove = 0;
  BZ.hands[0] = [bz(1, 0), bz(5, 0), bz(7, 2)]; assert.deepEqual(BZ.legalCards(0), [bz(5, 0)]);
  BZ.hands[0] = [bz(1, 0), bz(7, 2)]; assert.deepEqual(BZ.legalCards(0), [bz(1, 0)]);
  BZ.hands[0] = [bz(1, 1), bz(7, 2)]; assert.deepEqual(BZ.legalCards(0), [bz(7, 2)]);
});
test('Bézique: full deals between Scribes keep all 64 cards and end with brisques and the last trick', () => {
  rules.setLevel('fair'); BZ.setVariant('deal');
  for (let k = 0; k < 6; k++) {
    BZ.init(); let n = 0;
    while (!BZ.over && n++ < 3000) {
      const pl = BZ.passTurn();
      if (BZ.stage !== 'next') assert.equal(BZ.hands[0].length + BZ.hands[1].length + BZ.melds[0].length + BZ.melds[1].length + BZ.stock.length + (BZ.turnUp === null ? 0 : 1) + BZ.won[0].length + BZ.won[1].length + BZ.trick.length, 64);
      for (const m of BZ.aiPlan(pl)) { if (m.kind === 'play') assert.ok(BZ.legalCards(pl).includes(m.c)); BZ.apply(m); }
    }
    assert.ok(BZ.over); assert.equal(BZ.won[0].length + BZ.won[1].length, 64);
  }
  BZ.setVariant('1000');
});

/* ---------------------------------------------------------- Euchre */

const EU = rules.euchre;
const eu = (r, su) => su * 13 + r; // nine 8, ten 9, jack 10, queen 11, king 12, ace 0; the Joker is 52
test('Euchre: the Joker, the right bower and the left bower are the top trumps, and the left bower follows as a trump', () => {
  EU.setVariant('joker'); EU.init(); EU.trump = 1; // hearts
  const order = [52, eu(10, 1), eu(10, 2), eu(0, 1), eu(12, 1), eu(11, 1), eu(9, 1), eu(8, 1)];
  for (let i = 1; i < order.length; i++) assert.ok(EU.power(order[i - 1]) > EU.power(order[i]), EU.cardName(order[i - 1]) + ' over ' + EU.cardName(order[i]));
  assert.equal(EU.suitOf(eu(10, 2)), 1); assert.equal(EU.suitOf(52), 1); assert.equal(EU.suitOf(eu(10, 0)), 0);
  EU.need = 'play'; EU.trick = [{ seat: 1, card: eu(8, 1) }]; EU.toMove = 0;
  EU.hands[0] = [eu(10, 2), eu(0, 2), eu(12, 0)]; // a heart is led: the jack of diamonds must follow, the ace of diamonds may not
  assert.deepEqual(EU.legal(0).map(m => m.card), [eu(10, 2)]);
});
test('Euchre: ordering up gives the dealer the turned card; a euchre scores 2 to the defenders', () => {
  EU.setVariant('plain'); EU.init();
  EU.dealer = 3; EU.deal(); while (EU.need !== 'order1') EU.deal();
  const up = EU.up; EU.toMove = 0;
  EU.apply({ pl: 0, seat: 0, kind: 'order' }); assert.equal(EU.trump, (up / 13) | 0); assert.equal(EU.need, 'alone');
  EU.apply({ pl: 0, seat: 0, kind: 'alone', on: false }); assert.equal(EU.need, 'discard'); assert.equal(EU.toMove, 3); assert.ok(EU.hands[3].includes(up));
  EU.apply({ pl: 1, seat: 3, kind: 'discard', card: EU.hands[3][0] }); assert.equal(EU.hands[3].length, 5); assert.equal(EU.need, 'play');
  EU.tricks = [2, 3]; EU.maker = 0; EU.alone = -1; EU.score = [0, 0]; EU.endHand([]);
  assert.deepEqual(EU.score, [0, 2]);
  EU.tricks = [5, 0]; EU.maker = 2; EU.alone = 2; EU.score = [0, 0]; EU.decided = null; EU.endHand([]);
  assert.deepEqual(EU.score, [4, 0]); // a lone march
});
test('Euchre: whole games between Scribes reach 10, with or without the Joker', () => {
  rules.setLevel('fair');
  for (const v of ['joker', 'plain']) for (let k = 0; k < 8; k++) {
    EU.setVariant(v); EU.init(); let n = 0;
    while (!EU.over && n++ < 4000) { const pl = EU.passTurn(); const m = Object.assign(EU.aiPlan()[0], { pl }); assert.ok(EU.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.suit === m.suit), JSON.stringify(m)); EU.apply(m); }
    assert.ok(EU.over); assert.ok(Math.max(...EU.score) >= 10);
  }
  EU.setVariant('joker');
});

/* ---------------------------------------------------------- Karnöffel */

const KF = rules.karnoffel;
const kf = (r, su) => su * 13 + r; // two 1 ... ten 9, Unter 10, Ober 11, king 12; leaves, hearts, bells, acorns
// Play a trick from scratch: the cards in seat order from seat 0; returns the seat that wins it.
const kfTrick = (cards, chosen = 1) => { KF.init(); KF.chosen = chosen; KF.nTricks = 1; KF.trick = cards.map((card, seat) => ({ seat, card })); return KF.best().seat; };
test('Karnöffel: the chosen Unter beats everything; the Devil wins only when led, and the Pope and Emperor beat kings', () => {
  assert.equal(kfTrick([kf(12, 0), kf(10, 1), kf(5, 1), kf(1, 1)]), 1); // the Karnöffel over the Pope and Emperor
  assert.equal(kfTrick([kf(6, 1), kf(5, 1), kf(1, 1), kf(12, 0)]), 0); // the Devil led beats the Pope
  assert.equal(kfTrick([kf(6, 1), kf(10, 1), kf(5, 1), kf(12, 1)]), 1); // but not the Karnöffel
  assert.equal(kfTrick([kf(12, 0), kf(6, 1), kf(3, 0), kf(9, 0)]), 0); // the Devil not led is a plain seven
  assert.equal(kfTrick([kf(12, 2), kf(1, 1), kf(11, 2), kf(2, 1)]), 1); // the Emperor beats a king
});
test('Karnöffel: the three, four and five beat all but kings, Obers and Unters in turn; no one need follow suit', () => {
  assert.equal(kfTrick([kf(12, 0), kf(2, 1)]), 0); // the three cannot beat a king
  assert.equal(kfTrick([kf(11, 0), kf(2, 1)]), 1); // but beats an Ober
  assert.equal(kfTrick([kf(11, 0), kf(3, 1)]), 0); // the four cannot beat an Ober
  assert.equal(kfTrick([kf(10, 0), kf(3, 1)]), 1); // but beats an Unter
  assert.equal(kfTrick([kf(10, 0), kf(4, 1)]), 0); // the five cannot beat an Unter
  assert.equal(kfTrick([kf(9, 0), kf(4, 1), kf(12, 3)]), 1); // but beats a ten; an off-suit king wins nothing
  KF.init(); KF.chosen = 1; KF.nTricks = 0; KF.toMove = 0; KF.trick = [];
  KF.hands[0] = [kf(6, 1), kf(12, 0), kf(2, 3)];
  assert.ok(!KF.legal(0).some(m => m.card === kf(6, 1)), 'the Devil may not be played to the first trick');
  KF.nTricks = 1; KF.trick = [{ seat: 3, card: kf(9, 0) }];
  assert.equal(KF.legal(0).length, 3); // any card, whatever was led
});
test('Karnöffel: the lowest card turned up chooses the suit, and three tricks win the deal', () => {
  for (let k = 0; k < 20; k++) { KF.init(); const low = Math.min(...KF.shown.map(c => c % 13)); assert.equal(KF.lowCard % 13, low); assert.equal(KF.chosen, (KF.lowCard / 13) | 0); assert.equal(KF.hands.flat().length, 20); }
  rules.setLevel('fair');
  for (let g = 0; g < 6; g++) {
    KF.init(); let n = 0;
    while (!KF.over && n++ < 3000) { const pl = KF.passTurn(); const m = Object.assign(KF.aiPlan()[0], { pl }); assert.ok(KF.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); KF.apply(m); if (KF.need === 'next' && !KF.decided) assert.ok(KF.tricks.includes(3)); }
    assert.ok(KF.over); assert.ok(Math.max(...KF.score) >= 5);
  }
});

/* ---------------------------------------------------------- Ombre */

const OMB = rules.ombre;
const om = (r, su) => su * 13 + r; // ace 0, two 1 ... seven 6, jack 10, queen 11, king 12; spades, hearts, diamonds, clubs
test('Ombre: spadille, manille and basta lead the trumps, black and red; punto in red; plain suits in their old orders', () => {
  OMB.init();
  OMB.trump = 0; // spades: spadille, the two, basta, king ...
  const black = [om(0, 0), om(1, 0), om(0, 3), om(12, 0), om(11, 0), om(10, 0), om(6, 0), om(2, 0)];
  for (let i = 1; i < black.length; i++) assert.ok(OMB.power(black[i - 1]) > OMB.power(black[i]), OMB.cardName(black[i - 1]) + ' over ' + OMB.cardName(black[i]));
  OMB.trump = 1; // hearts: spadille, the seven, basta, the ace (punto), king, queen, jack, two ... six
  const red = [om(0, 0), om(6, 1), om(0, 3), om(0, 1), om(12, 1), om(10, 1), om(1, 1), om(5, 1)];
  for (let i = 1; i < red.length; i++) assert.ok(OMB.power(red[i - 1]) > OMB.power(red[i]), OMB.cardName(red[i - 1]) + ' over ' + OMB.cardName(red[i]));
  assert.ok(OMB.isTrump(om(0, 3)) && OMB.isTrump(om(0, 0))); // the black aces are always trumps
  assert.ok(OMB.power(om(0, 2)) > OMB.power(om(1, 2))); // a red plain ace is above the two
  assert.ok(OMB.power(om(2, 3)) > OMB.power(om(1, 3))); // a black plain three is above the two
});
test('Ombre: a matador need only be played to a higher matador; plain suits must be followed', () => {
  OMB.init(); OMB.trump = 0; OMB.need = 'play'; OMB.toMove = 0;
  OMB.hands[0] = [om(0, 3), om(12, 1), om(5, 2)]; // basta, and no other trump
  OMB.trick = [{ seat: 2, card: om(11, 0) }]; // the queen of trumps led
  assert.equal(OMB.legal(0).length, 3); // basta need not be played
  OMB.trick = [{ seat: 2, card: om(1, 0) }]; // manille led: basta is forced
  assert.deepEqual(OMB.legal(0).map(m => m.card), [om(0, 3)]);
  OMB.hands[0] = [om(0, 0), om(12, 1)]; OMB.trick = [{ seat: 2, card: om(1, 0) }];
  assert.equal(OMB.legal(0).length, 2); // spadille is never forced
  OMB.hands[0] = [om(0, 3), om(4, 0), om(12, 1)]; OMB.trick = [{ seat: 2, card: om(11, 0) }];
  assert.deepEqual(OMB.legal(0).map(m => m.card).sort((a, b) => a - b), [om(4, 0), om(0, 3)].sort((a, b) => a - b)); // a plain trump held: a trump must go
  OMB.hands[0] = [om(12, 1), om(3, 1), om(5, 2)]; OMB.trick = [{ seat: 2, card: om(2, 1) }];
  assert.deepEqual(OMB.legal(0).map(m => m.card).sort((a, b) => a - b), [om(3, 1), om(12, 1)]);
});
test('Ombre: sacada, puesta and codille pay as they should; whole games between Scribes finish', () => {
  OMB.init(); OMB.ombre = 1; OMB.bid = 1; OMB.bank = [0, 0, 0];
  OMB.tricks = [2, 5, 2]; OMB.endDeal([]); assert.deepEqual(OMB.bank, [-1, 2, -1]);
  OMB.bank = [0, 0, 0]; OMB.tricks = [4, 4, 1]; OMB.endDeal([]); assert.deepEqual(OMB.bank, [1, -2, 1]);
  OMB.bank = [0, 0, 0]; OMB.bid = 2; OMB.tricks = [5, 3, 1]; OMB.endDeal([]); assert.deepEqual(OMB.bank, [6, -9, 3]); // codille at Solo
  rules.setLevel('fair');
  for (let g = 0; g < 6; g++) {
    OMB.init(); let n = 0;
    while (!OMB.over && n++ < 4000) {
      const pl = OMB.passTurn();
      for (const m0 of OMB.aiPlan()) { const m = Object.assign({}, m0, { pl }); assert.ok(OMB.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.bid === m.bid && x.suit === m.suit), JSON.stringify(m)); OMB.apply(m); }
      assert.equal(OMB.hands.flat().length + OMB.talon.length + OMB.played.length + OMB.discards.flat().length, 40);
    }
    assert.ok(OMB.over); assert.equal(OMB.bank.reduce((a, b) => a + b, 0), 0); // counters only change hands
  }
});

/* ---------------------------------------------------------- Conquian */

const CQ = rules.conquian;
const cq = (r, su) => su * 13 + r; // ace 0 ... seven 6, jack 10, queen 11, king 12
test('Conquian: runs have the ace low and the seven next to the jack; the centre card makes the meld', () => {
  CQ.init(); CQ.melds = [[], []];
  CQ.hands[0] = [cq(5, 1), cq(6, 1), cq(11, 0), cq(12, 0), cq(1, 3), cq(2, 3)]; CQ.centre = cq(10, 1); CQ.fresh = true; CQ.toMove = 0; CQ.stage = 'centre';
  const labels = CQ.legal(0).map(m => m.label);
  assert.ok(labels.includes('Meld the 6-7-jack of hearts'), labels.join(' / '));
  CQ.centre = cq(0, 0); // the ace of spades will not go after the king
  assert.ok(!CQ.legal(0).some(m => m.kind === 'meld'));
  CQ.centre = cq(0, 3); // but goes before the two and three of clubs
  assert.ok(CQ.legal(0).some(m => m.label === 'Meld the ace-2-3 of clubs'));
});
test('Conquian: a card that fits a meld by itself is forced, and melding everything goes out', () => {
  CQ.init(); CQ.melds = [[[cq(3, 0), cq(3, 1), cq(3, 2)]], []];
  CQ.hands[0] = [cq(5, 1), cq(6, 1), cq(10, 1)]; CQ.centre = cq(3, 3); CQ.fresh = false; CQ.toMove = 0; CQ.stage = 'centre';
  const ms = CQ.legal(0); assert.ok(!ms.some(m => m.kind === 'turn'), 'a forced card cannot be turned down');
  CQ.melds = [[[cq(3, 0), cq(3, 1), cq(3, 2)], [cq(0, 2), cq(1, 2), cq(2, 2)], [cq(10, 3), cq(11, 3), cq(12, 3)], [cq(4, 0), cq(5, 0)]], []];
  CQ.hands[0] = [cq(5, 1), cq(6, 1)]; CQ.centre = cq(10, 1); CQ.fresh = true; CQ.wins = [0, 0];
  CQ.apply(CQ.legal(0).find(m => m.kind === 'meld' && m.into < 0));
  assert.equal(CQ.wins[0], 1); assert.equal(CQ.stage, 'next');
});
test('Conquian: whole games between Scribes end, and every card is accounted for', () => {
  rules.setLevel('fair');
  for (let g = 0; g < 8; g++) {
    CQ.setVariant('3'); CQ.init(); let n = 0;
    while (!CQ.over && n++ < 6000) {
      const pl = CQ.passTurn(), m = Object.assign({}, CQ.aiPlan(pl)[0], { pl });
      assert.ok(CQ.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.into === m.into && String(x.cards) === String(m.cards)), JSON.stringify(m));
      CQ.apply(m);
      if (CQ.stage !== 'next') assert.equal(CQ.hands.flat().length + CQ.melds.flat(2).length + CQ.stock.length + CQ.dead.length + (CQ.centre === null ? 0 : 1), 40);
      for (const pl2 of [0, 1]) for (const md of CQ.melds[pl2]) assert.ok(md.length >= 3, 'a meld of fewer than three');
    }
    assert.ok(CQ.over);
  }
});

/* ---------------------------------------------------------- Cassino */

const CA = rules.cassino;
const ca = (r, su) => su * 13 + r; // ace 0, two 1 ... ten 9, jack 10, queen 11, king 12
const caItem = c => ({ id: 900 + c, cards: [c], kind: 'card', value: c % 13 >= 10 ? 0 : c % 13 + 1, owner: -1 });
test('Cassino: a card takes its pairs and every set of number cards adding up to it; court cards only pair', () => {
  CA.init(); CA.table = [caItem(ca(6, 1)), caItem(ca(2, 0)), caItem(ca(3, 2)), caItem(ca(1, 3)), caItem(ca(4, 3)), caItem(ca(11, 1))];
  const got = CA.capture(ca(6, 0)).flatMap(t => t.cards).sort((a, b) => a - b); // the seven of spades: the other seven, 3+4, and 2+5
  assert.deepEqual(got, [ca(6, 1), ca(2, 0), ca(3, 2), ca(1, 3), ca(4, 3)].sort((a, b) => a - b));
  assert.deepEqual(CA.capture(ca(11, 2)).flatMap(t => t.cards), [ca(11, 1)]);
});
test('Cassino: a build needs the card to take it; its owner may not trail', () => {
  CA.init(); CA.table = [caItem(ca(4, 1))]; CA.hands[0] = [ca(2, 0), ca(7, 3), ca(9, 2)]; CA.toMove = 0; CA.stage = 'pick';
  const plays = CA.plays(0, ca(2, 0)).map(m => m.kind + (m.value || ''));
  assert.ok(plays.includes('build8'), plays.join(' ')); // a three on the five, holding the eight
  assert.ok(!CA.plays(0, ca(9, 2)).some(m => m.kind === 'build')); // fifteen is too many
  CA.apply(CA.plays(0, ca(2, 0)).find(m => m.kind === 'build'));
  CA.toMove = 0; assert.ok(CA.owns(0));
  assert.ok(!CA.plays(0, ca(9, 2)).some(m => m.kind === 'trail'), 'the owner of a build may not trail');
  assert.ok(CA.plays(0, ca(7, 3)).some(m => m.kind === 'take'));
});
// At a table of three or four, a seat can be left owning a build with no play for any card in hand. legal then
// allows a trail, and the Scribe must take it too: it used to find no play and stop the game (seen on CI, about
// once in a few hundred deals).
test('Cassino: the Scribe trails when it owns a build and no card has a play', () => {
  for (const level of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(level);
    CA.players = 3; CA.names = null; CA.init();
    CA.table = [{ id: 950, cards: [ca(4, 1), ca(2, 0)], kind: 'build', value: 8, owner: 1 }, caItem(ca(9, 3))];
    CA.hands[1] = [ca(12, 1), ca(11, 0)]; CA.toMove = 1; CA.stage = 'pick'; // a king and a queen, and neither on the table
    assert.ok(CA.hands[1].every(c => !CA.plays(1, c).length), 'no card has a play of its own');
    const legal = CA.legal(1), plan = CA.aiPlan(1);
    assert.deepEqual(legal.map(m => m.kind), ['trail', 'trail']);
    assert.equal(plan.length, 1); assert.equal(plan[0].kind, 'trail');
    assert.ok(legal.some(m => m.card === plan[0].card), `${level}: a legal trail`);
    CA.apply(plan[0]);
    assert.equal(CA.hands[1].length, 1);
  }
  CA.players = undefined; rules.setLevel('fair');
});
test('Cassino: each deal scores 11 without sweeps; whole games reach 21', () => {
  rules.setLevel('fair');
  for (const v of ['plain', 'sweeps']) for (let g = 0; g < 5; g++) {
    CA.setVariant(v); CA.init(); let n = 0, before = [0, 0];
    while (!CA.over && n++ < 6000) {
      const pl = CA.passTurn();
      for (const m0 of CA.aiPlan(pl)) { const m = Object.assign({}, m0, { pl }); assert.ok(CA.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.item === m.item && x.value === m.value), JSON.stringify(m)); CA.apply(m); }
      if (CA.stage === 'next') {
        const gained = CA.total[0] + CA.total[1] - before[0] - before[1];
        if (v === 'plain') assert.ok(gained <= 11 && gained >= 7, 'a deal scored ' + gained); // ties for cards or spades score nothing
        assert.equal(CA.piles.flat().length, 52);
        before = CA.total.slice();
        if (!CA.decided) CA.apply({ pl: 0, kind: 'next' }); else CA.apply({ pl: 0, kind: 'next' });
      }
    }
    assert.ok(CA.over); assert.ok(Math.max(...CA.total) >= 21);
  }
  CA.setVariant('plain');
});

/* ---------------------------------------------------------- Hearts */

const HT = rules.hearts;
const ht = (r, su) => su * 13 + r; // ace 0 (high), two 1 ... king 12; spades, hearts, diamonds, clubs
test('Hearts: the two of clubs leads; no points on the first trick; hearts wait until broken', () => {
  HT.init(); HT.need = 'play'; HT.pass = 'none';
  HT.hands = [[ht(1, 3), ht(5, 1), ht(11, 0)], [ht(4, 3), ht(9, 1)], [ht(12, 2), ht(3, 1)], [ht(2, 0)]];
  HT.startPlay(); assert.equal(HT.toMove, 0); assert.deepEqual(HT.legal(0).map(m => m.card), [ht(1, 3)]);
  HT.apply({ pl: 0, seat: 0, kind: 'play', card: ht(1, 3) });
  HT.hands[1] = [ht(9, 1), ht(11, 0), ht(4, 2)]; // no clubs: on the first trick, only the diamond
  assert.deepEqual(HT.legal(1).map(m => m.card), [ht(4, 2)]);
  HT.trick = []; HT.nTricks = 1; HT.toMove = 0; HT.broken = false; HT.hands[0] = [ht(5, 1), ht(3, 2)];
  assert.deepEqual(HT.legal(0).map(m => m.card), [ht(3, 2)]); // a heart may not be led yet
  HT.hands[0] = [ht(5, 1), ht(7, 1)]; assert.equal(HT.legal(0).length, 2); // unless there is nothing else
});
test('Hearts: hearts score 1 and the queen 13; shooting the moon gives everyone else 26', () => {
  HT.init(); HT.score = [0, 0, 0, 0];
  HT.taken = [[ht(11, 0), ht(0, 1), ht(2, 1)], [ht(3, 1)], [], [ht(1, 2)]]; HT.endHand([]);
  assert.deepEqual(HT.score, [15, 1, 0, 0]);
  HT.score = [0, 0, 0, 0]; HT.decided = null;
  HT.taken = [[ht(11, 0), ...Array.from({ length: 13 }, (_, r) => ht(r, 1))], [], [], []]; HT.endHand([]);
  assert.deepEqual(HT.score, [0, 26, 26, 26]);
});
test('Hearts: passes go left, right, across and not at all; whole games reach the limit', () => {
  HT.init(); assert.equal(HT.pass, 'left'); assert.equal(HT.target(0), 1);
  const before = HT.hands.map(h => h.slice()), mine = before[0].slice(0, 3);
  mine.forEach(c => HT.apply({ pl: 0, seat: 0, kind: 'mark', card: c }));
  HT.apply({ pl: 0, seat: 0, kind: 'pass', cards: mine });
  assert.ok(mine.every(c => HT.hands[1].includes(c))); assert.equal(HT.hands.flat().length, 52);
  rules.setLevel('fair');
  for (let g = 0; g < 4; g++) {
    HT.init(); let n = 0;
    while (!HT.over && n++ < 9000) { const pl = HT.passTurn(); for (const m0 of HT.aiPlan()) { const m = Object.assign({}, m0, { pl }); assert.ok(HT.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); HT.apply(m); } }
    assert.ok(HT.over); assert.ok(Math.max(...HT.score) >= 100);
  }
});

/* ---------------------------------------------------------- Pinochle */

const PN = rules.pinochle;
const pn = (pw, su, copy = 0) => copy * 24 + su * 6 + pw; // nine 0, jack 1, queen 2, king 3, ten 4, ace 5
test('Pinochle: aces around need one ace of each suit; the run on a royal marriage adds 110', () => {
  PN.init(); PN.trump = 1; PN.stage = 'meld'; PN.toMove = 0; PN.melds = [[], []]; PN.used = {}; PN.closed = false;
  PN.hands[0] = [pn(5, 0), pn(5, 1), pn(5, 2), pn(5, 0, 1), pn(3, 1), pn(2, 1)];
  const labels = () => PN.meldOptions(0).map(o => o.label);
  assert.ok(!labels().some(l => /Aces around/.test(l)), 'two aces of spades are not aces around');
  PN.hands[0].push(pn(5, 3)); assert.ok(labels().includes('Aces around (100)'));
  assert.ok(labels().includes('Royal marriage in hearts (40)'));
  PN.apply(Object.assign({ pl: 0 }, PN.meldOptions(0).find(o => o.type === 'marriage' && o.pts === 40)));
  PN.hands[0].push(pn(4, 1), pn(1, 1)); PN.stage = 'meld'; PN.toMove = 0;
  assert.ok(labels().includes('Run in hearts (110)'), labels().join(' / '));
});
test('Pinochle: the pinochle is the queen of spades and jack of diamonds; cards count 250 with the last trick', () => {
  PN.init(); PN.trump = 3; PN.melds = [[], []]; PN.used = {}; PN.closed = false;
  PN.hands[0] = [pn(2, 0), pn(1, 2), pn(2, 0, 1), pn(1, 2, 1)];
  const opts = PN.meldOptions(0);
  assert.ok(opts.some(o => o.label === 'Double pinochle (300)')); assert.ok(opts.some(o => o.label === 'Pinochle (40)'));
  let total = 0; for (let id = 0; id < 48; id++) total += [0, 2, 3, 4, 10, 11][id % 6];
  assert.equal(total + 10, 250);
});
test('Pinochle: whole games between Scribes, with every card accounted for', () => {
  rules.setLevel('fair');
  for (let g = 0; g < 4; g++) {
    PN.init(); let n = 0;
    while (!PN.over && n++ < 4000) {
      const pl = PN.passTurn(), m = Object.assign({}, PN.aiPlan(pl)[0], { pl });
      assert.ok(PN.legal(pl).some(x => x.kind === m.kind && x.c === m.c && x.type === m.type), JSON.stringify(m)); PN.apply(m);
      if (PN.stage !== 'next') assert.equal(PN.hands.flat().length + PN.melds.flat().length + PN.stock.length + (PN.turnUp === null ? 0 : 1) + PN.won.flat().length + PN.trick.length, 48);
    }
    assert.ok(PN.over);
  }
});

test('Pinochle for three: the auction, the widow, the meld counted at once, and strict play', () => {
  PN.players = 3; PN.names = null; PN.init();
  assert.equal(PN.n, 3); assert.equal(PN.hands[0].length, 15); assert.equal(PN.widow.length, 3); assert.equal(PN.toMove, 0, 'you bid first');
  assert.deepEqual(PN.legal(0).map(m => m.amount), [0, 200, 210, 220, 250, 300]);
  PN.apply({ pl: 0, kind: 'bid', amount: 200 }); PN.apply({ pl: 1, kind: 'bid', amount: 0 });
  assert.equal(PN.toMove, 2); PN.apply({ pl: 2, kind: 'bid', amount: 0 });
  assert.equal(PN.bidder, 0); assert.equal(PN.bid, 200); assert.equal(PN.stage, 'bury'); assert.equal(PN.hands[0].length, 18);
  for (const c of PN.hands[0].slice(0, 3)) PN.apply({ pl: 0, kind: 'bury', c });
  assert.equal(PN.stage, 'trump'); assert.equal(PN.hands[0].length, 15);
  // Meld: a run in hearts with an extra king and queen of hearts (a royal marriage too), aces around, a pinochle, the dix.
  PN.hands[0] = [pn(5, 1), pn(4, 1), pn(3, 1), pn(2, 1), pn(1, 1), pn(3, 1, 1), pn(2, 1, 1), pn(5, 0), pn(5, 2), pn(5, 3), pn(2, 0, 1), pn(1, 2), pn(0, 1), pn(0, 3), pn(1, 3)];
  PN.apply({ pl: 0, kind: 'trump', suit: 1 });
  assert.equal(PN.meldOf[0].pts, 150 + 40 + 100 + 40 + 10);
  // Strict play: follow suit and beat the winning card; with none of the suit, trump, over a trump already in.
  PN.hands = [[pn(0, 0), pn(5, 0)], [pn(2, 0), pn(3, 0)], [pn(4, 2), pn(0, 1), pn(5, 1)]]; PN.trick = []; PN.toMove = 0;
  PN.apply({ pl: 0, kind: 'play', c: pn(0, 0) });
  assert.deepEqual(PN.legal(1).map(m => m.c).sort(), [pn(2, 0), pn(3, 0)].sort(), 'both beat the nine');
  PN.apply({ pl: 1, kind: 'play', c: pn(3, 0) });
  assert.deepEqual(PN.legal(2).map(m => m.c).sort(), [pn(0, 1), pn(5, 1)].sort(), 'no spades: trump');
  PN.players = undefined; PN.init(); assert.equal(PN.n, 2);
});
/* ---------------------------------------------------------- Skat */

const SKG = rules.skat;
const sk = (r, su) => su * 13 + r; // ace 0, seven 6 ... ten 9, jack 10, queen 11, king 12; spades, hearts, diamonds, clubs
test('Skat: the jacks are the top trumps and belong to the trump suit; null has its own order', () => {
  SKG.init(); SKG.game = 1; // hearts
  const order = [sk(10, 3), sk(10, 0), sk(10, 1), sk(10, 2), sk(0, 1), sk(9, 1), sk(12, 1), sk(11, 1), sk(8, 1), sk(6, 1)];
  for (let i = 1; i < order.length; i++) assert.ok(SKG.power(order[i - 1]) > SKG.power(order[i]), SKG.cardName(order[i - 1]) + ' over ' + SKG.cardName(order[i]));
  SKG.need = 'play'; SKG.toMove = 0; SKG.trick = [{ seat: 2, card: sk(0, 3) }]; // the ace of clubs led
  SKG.hands[0] = [sk(10, 3), sk(7, 1), sk(6, 2)]; // the jack of clubs is a trump, not a club
  assert.equal(SKG.legal(0).length, 3);
  SKG.game = 'null'; assert.ok(SKG.power(sk(12, 0)) > SKG.power(sk(10, 0)) && SKG.power(sk(10, 0)) > SKG.power(sk(9, 0)));
});
test('Skat: game values count matadors with or without, game, hand and schneider; an overbid loses', () => {
  SKG.init();
  const w2 = [sk(10, 3), sk(10, 0), sk(0, 2), sk(9, 2)]; // with two, diamonds
  assert.deepEqual(SKG.matadors(w2, 2), { has: true, n: 2 });
  assert.equal(SKG.value(2, w2, false), 27); // with 2, game 3, times 9
  const without3 = [sk(10, 2), sk(0, 0)]; // the three top jacks missing, spades
  assert.equal(SKG.value(0, without3, false), 44); // without 3, game 4, times 11
  assert.equal(SKG.value('grand', [sk(10, 3)], true), 72); // with 1, game, hand: 3 times 24
  assert.equal(SKG.value('null', [], true), 35);
  // An overbid: diamonds with one is worth 18; bid 20, the declarer loses 2 x 27.
  SKG.declarer = 0; SKG.game = 2; SKG.hand = false; SKG.bid = 20; SKG.score = [0, 0, 0]; SKG.dcards = [sk(10, 3), sk(9, 1)];
  SKG.taken = [SK_PACK_ALL().slice(0, 21), [], []]; SKG.discards = []; SKG.skat = [];
  SKG.endDeal([]); assert.equal(SKG.score[0], -54);
});
const SK_PACK_ALL = () => { const p = []; for (let su = 0; su < 4; su++) for (const r of [0, 6, 7, 8, 9, 10, 11, 12]) p.push(su * 13 + r); return p; };
test('Skat: the auction, the skat and whole games between Scribes', () => {
  rules.setLevel('fair');
  for (let g = 0; g < 4; g++) {
    SKG.init(); let n = 0;
    while (!SKG.over && n++ < 6000) {
      const pl = SKG.passTurn();
      for (const m0 of SKG.aiPlan()) { const m = Object.assign({}, m0, { pl }); assert.ok(SKG.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.value === m.value && x.game === m.game), JSON.stringify(m)); SKG.apply(m); }
      if (SKG.need === 'play') assert.equal(SKG.hands.flat().length + SKG.skat.length + SKG.discards.length + SKG.played.length, 32);
    }
    assert.ok(SKG.over);
  }
});

/* ---------------------------------------------------------- Patience */

const KL = rules.patience;
test('Patience: builds down in alternating colours, kings to empty columns, foundations up by suit', () => {
  KL.init();
  KL.tab = [[1 * 13 + 6], [], [0 * 13 + 5], [], [], [], []]; KL.down = [0, 0, 0, 0, 0, 0, 0]; // the seven of hearts, the six of spades
  KL.found = [[], [], [], []]; KL.stock = []; KL.waste = [0 * 13 + 12, 2 * 13 + 0];
  const ms = KL.legal(0).filter(m => m.kind === 'move');
  assert.ok(ms.some(m => m.from === 't2' && m.to === 't0')); // black six on red seven
  assert.ok(ms.some(m => m.from === 'w' && m.to === 'f2')); // the ace of diamonds goes up
  KL.apply(ms.find(m => m.from === 'w' && m.to === 'f2'));
  assert.ok(KL.legal(0).some(m => m.from === 'w' && m.card === 12 && m.to === 't1')); // now the king of spades may take an empty column
  assert.ok(!KL.legal(0).some(m => m.from === 't0' && m.to === 't2')); // the seven of hearts will not go on the six of spades
});
test('Patience: an uncovered card turns over, and the waste turns over when the stock runs out', () => {
  KL.init();
  const col = KL.tab[1].slice(); KL.found = [[], [], [], []];
  const m = { pl: 0, kind: 'move', from: 't1', n: 1, to: 't0', card: col[1] };
  KL.tab[0] = [ (((col[1] / 13) | 0) % 3 === 0 ? 1 : 0) * 13 + (col[1] % 13) + 1 ]; KL.down[0] = 0; // a card of the other colour, one higher
  if (col[1] % 13 < 12) { KL.apply(m); assert.equal(KL.down[1], 0); assert.equal(KL.tab[1].length, 1); }
  KL.stock = [5]; KL.waste = []; KL.apply({ pl: 0, kind: 'draw', card: 5 });
  assert.deepEqual(KL.legal(0).filter(x => x.kind === 'recycle').length, 1);
  KL.apply({ pl: 0, kind: 'recycle' }); assert.deepEqual(KL.stock, [5]); assert.equal(KL.passes, 1);
});
test('Patience: the Hint player keeps all 52 cards in play and sometimes wins', () => {
  let won = 0;
  for (let k = 0; k < 60; k++) {
    KL.setVariant('one'); KL.init(); let n = 0;
    while (!KL.over && n++ < 2000) {
      assert.equal(KL.tab.flat().length + KL.stock.length + KL.waste.length + KL.found.flat().length, 52);
      let m = KL.aiPlan()[0]; if (KL.stuck() || (m.kind === 'recycle' && KL.passes > 6)) m = { pl: 0, kind: 'giveup' };
      KL.apply(m);
    }
    if (!KL.over) KL.apply({ pl: 0, kind: 'giveup' });
    if (KL.over.winner === 0) won++;
  }
  assert.ok(won > 5, `won ${won} of 60`);
});

/* ---------------------------------------------------------- Saved games
 * The hall saves an engine's plain data fields as JSON and restores them over a
 * fresh init(). Every game that offers saving must come back exactly. */

const SAVED = ['karuta', 'hares', 'dablot', 'crokinole', 'carrom', 'asalto', 'agon', 'fourrow', 'bulls', 'belote', 'canasta', 'teenpatti', 'doudizhu', 'oldmaid', 'eights', 'briscola', 'truco', 'craps', 'crown', 'sicbo', 'pig', 'baccarat', 'noughts', 'shutbox', 'roulette', 'lotto', 'sprouts', 'tangram', 'icosian', 'nim', 'kayles', 'sim', 'hanoi', 'fifteen', 'hearts', 'pinochle', 'skat', 'karnoffel', 'ombre', 'conquian', 'cassino', 'chess', 'xiangqi', 'janggi', 'makruk', 'shatranj', 'chaturanga', 'lewischess', 'courier', 'rithmo', 'whist', 'piquet', 'bezique', 'scopa', 'euchre', 'patience', 'draughts', 'tablut', 'halma', 'reversi', 'idraughts', 'hnefatafl',
  'jungle', 'mutorere', 'oware', 'kalah', 'go', 'morris', 'morabaraba', 'brandubh', 'foxgeese', 'dotsboxes', 'alquerque', 'konane', 'fanorona', 'shogi', 'bao', 'chinese', 'hex', 'gomoku', 'seega', 'baghchal', 'latrunculi', 'mahjong', 'surakarta', 'dara', 'adugo', 'toguz', 'sholo', 'sungka'];
const dataFields = g => {
  const out = {}, d = Object.getOwnPropertyDescriptors(g);
  for (const k of Object.keys(d)) if ('value' in d[k] && typeof d[k].value !== 'function' && !['rules', 'source', 'surface'].includes(k)) out[k] = d[k].value;
  return rules.unpackState(JSON.parse(JSON.stringify(rules.packState(out)))); // as the hall stores it
};
test('Saved games: every saveable engine restores to the same position and moves', () => {
  rules.setLevel('gentle');
  for (const id of SAVED) {
    const g = rules[id]; g.init();
    let pl = g.first;
    for (let k = 0; k < 6; k++) { // a few plies by the Scribe for both sides
      if (g.stage === 'next' || g.need === 'next') { g.apply({ pl: 0, kind: 'next' }); }
      const who = g.toMove !== undefined ? (g.toMove === 0 ? 0 : 1) : pl;
      const plan = g.aiPlan(who); if (!plan || !plan.length) break;
      for (const m of plan) g.apply(m);
      pl = g.passTurn ? g.passTurn() : 1 - pl;
    }
    const saved = dataFields(g), before = JSON.stringify(g.legal(pl));
    g.init(); Object.assign(g, saved);
    assert.equal(JSON.stringify(g.legal(pl)), before, id);
  }
});

/* ---------------------------------------------------------- Nard */

const ND = rules.nard;
test('Nard: everyone on the head, one checker off it a turn, and no landing on the enemy', () => {
  ND.init();
  assert.equal(ND.c[0][24], 15); assert.equal(ND.c[1][24], 15);
  const ms = ND.legal(0, 7, { faces: [5, 2] });
  assert.ok(ND.turn.seqs.every(s => s.filter(m => m.from === 24).length === 1)); // only one leaves the head
  assert.ok(ms.length > 0);
  ND.init(); ND.legal(0, 12, { faces: [6, 6] }); // a first throw of 6-6 lets two leave
  assert.ok(ND.turn.seqs.some(s => s.filter(m => m.from === 24).length === 2));
  ND.init(); ND.c[0][24] = 14; ND.c[0][20] = 1; ND.c[1][24] = 14; ND.c[1][8] = 1; // the Scribe's point 8 is your point 20, and one checker there blocks it
  ND.headUsed = 0; ND.headLimit = 1;
  assert.ok(!ND.single(0, 4).some(m => m.to === 20 && m.from === 24));
});

test('Nard: no wall of six with every enemy checker behind it', () => {
  ND.init(); ND.c[0].fill(0); ND.c[1].fill(0); ND.c[1][24] = 15;
  for (const t of [18, 17, 16, 15, 14]) ND.c[0][t] = 2; ND.c[0][24] = 5;
  ND.headUsed = 0; ND.headLimit = 1;
  assert.ok(!ND.single(0, 5).some(m => m.from === 24 && m.to === 19)); // 19 to 14 would wall in every Scribe checker
  ND.c[1][24] = 14; ND.c[1][1] = 1; // one Scribe checker is already past the wall
  assert.ok(ND.single(0, 5).some(m => m.from === 24 && m.to === 19));
});

/* ---------------------------------------------------------- Duodecim scripta */

const XS = rules.xii;
test('Duodecim scripta: entering, the home row rule, hits and exact bearing off', () => {
  XS.init();
  XS.legal(0, 9, { faces: [1, 3, 5] });
  assert.ok(XS.turn.seqs.length && XS.turn.seqs.every(s => s.length === 3)); // all three dice used
  assert.ok(XS.turn.seqs.every(s => s.every(m => m.to <= 6))); // nothing leaves the home row while pieces wait
  XS.init(); XS.p[0].fill(0); XS.p[1].fill(0); XS.p[0][10] = 1; XS.p[0][3] = 14; XS.p[1][13] = 1; XS.p[1][31] = 14;
  const hit = XS.single(0, 3).find(m => m.from === 10);
  assert.ok(hit.hit); XS.doMove(hit); assert.equal(XS.p[1][0], 1);
  XS.p[1][15] = 2; assert.ok(!XS.single(0, 2).some(m => m.from === 13)); // two together block
  XS.init(); XS.p[0].fill(0); XS.p[0][30] = 1; XS.p[0][25] = 14;
  assert.ok(XS.single(0, 1).some(m => m.from === 30 && m.to === 31)); // the last space needs exactly a 1
  assert.ok(!XS.single(0, 3).some(m => m.from === 30));
});

/* ---------------------------------------------------------- Koi-koi */

const KK = rules.koikoi;
test('Koi-koi: the pack, the yaku and their points', () => {
  const kinds = Array.from({ length: 48 }, (_, c) => KK.kind(c));
  assert.equal(kinds.filter(k => k === 'b').length, 5); assert.equal(kinds.filter(k => k === 'a').length, 9);
  assert.equal(kinds.filter(k => k[0] === 'r').length, 10); assert.equal(kinds.filter(k => k === 'k').length, 24);
  assert.equal(KK.points([0, 8, 28]), 5); // three brights
  assert.equal(KK.points([0, 8, 28, 40]), 7); // four with the rain man
  assert.equal(KK.points([28, 32]), 5); // moon and sake
  assert.equal(KK.points([24, 36, 20]), 5); // boar, deer, butterflies
  assert.equal(KK.points([1, 5, 9, 21, 33, 37]), 10 + 2); // red poem and blue ribbons, plus six ribbons
});

test('Koi-koi: matching, koi-koi and a full game between Scribes', () => {
  rules.setLevel('fair'); KK.setVariant('3'); KK.init();
  assert.equal(KK.hands[0].length + KK.hands[1].length + KK.field.length + KK.pile.length, 48);
  let n = 0;
  while (!KK.over && n++ < 2000) {
    const pl = KK.toMove;
    if (KK.need === 'next') { KK.apply({ pl, kind: 'next' }); continue; }
    if (KK.need === 'koi') { KK.apply({ pl, kind: 'stop' }); continue; }
    if (KK.need === 'draw') { KK.apply(KK.legal(pl)[0]); continue; }
    const [m] = KK.aiPlan(pl); assert.ok(KK.legal(pl).some(x => x.c === m.c && x.take === m.take)); KK.apply(m);
  }
  assert.ok(KK.over); assert.equal(KK.month, 3);
  KK.setVariant('6');
});

/* ---------------------------------------------------------- International draughts */

const ID = rules.idraughts;
const idEmpty = () => { ID.init(); ID.b.fill(0); };
test('International draughts: the opening, men and the numbered squares', () => {
  ID.init();
  assert.equal(ID.count(0), 20); assert.equal(ID.count(1), 20);
  assert.equal(ID.b[0], 1); assert.equal(ID.b[99], 3); // each side's near-left corner is dark
  assert.equal(ID.legal(0).length, 9);
  assert.ok(ID.legal(0).every(m => m.to >= 40 && m.to < 50 && !m.caps.length));
});
test('International draughts: men capture backwards, and the most pieces must be taken', () => {
  idEmpty();
  ID.b[46] = 1; ID.b[35] = 3; // a man that can take backwards, once
  ID.b[11] = 1; ID.b[22] = 3; ID.b[42] = 3; // another man that can take two
  const ms = ID.legal(0);
  assert.equal(ms.length, 1); assert.equal(ms[0].from, 11); assert.equal(ms[0].to, 51); assert.deepEqual(ms[0].caps.sort((a, b) => a - b), [22, 42]);
  idEmpty(); ID.b[46] = 1; ID.b[35] = 3;
  const back = ID.legal(0); assert.equal(back.length, 1); assert.equal(back[0].to, 24);
});
test('International draughts: flying kings, no piece jumped twice, and crowning only at the end', () => {
  idEmpty();
  ID.b[0] = 2; ID.b[44] = 3; // the king takes from a distance and may land on any square beyond
  const ms = ID.legal(0);
  assert.deepEqual(ms.map(m => m.to).sort((a, b) => a - b), [55, 66, 77, 88, 99]);
  assert.ok(ms.every(m => m.caps.length === 1 && m.caps[0] === 44));
  idEmpty(); ID.b[0] = 2; ID.b[1] = 4; ID.b[2] = 4; // nothing to take along the main diagonal: the king flies
  assert.equal(ID.legal(0).length, 9);
  idEmpty(); ID.b[86] = 1; ID.b[97] = 0; // a man stepping onto the far row is crowned
  const up = ID.legal(0).find(m => m.to === 97); assert.ok(up.crown); ID.apply(up); assert.equal(ID.b[97], 2);
  idEmpty(); ID.b[75] = 1; ID.b[86] = 3; ID.b[88] = 3; // through the far row and back out: no crown
  const pass = ID.legal(0); assert.equal(pass.length, 1); assert.equal(pass[0].to, 79); assert.ok(!pass[0].crown);
});
test('International draughts: a game between Scribes ends', () => {
  rules.setLevel('gentle'); ID.init(); let pl = 0, res, n = 0;
  while (!(res = ID.result(pl)) && n++ < 600) { for (const m of ID.aiPlan(pl)) ID.apply(m); pl = 1 - pl; }
  assert.ok(res);
});

/* ---------------------------------------------------------- Hnefatafl */

const HN = rules.hnefatafl;
const hnEmpty = () => { HN.init(); HN.b.fill(0); };
test('Hnefatafl: the Copenhagen opening, and the throne and corners', () => {
  HN.init();
  assert.equal(HN.count(1), 24); assert.equal(HN.count(0), 13); assert.equal(HN.b[60], 3);
  assert.equal(HN.first, 1);
  hnEmpty(); HN.b[5] = 1; HN.b[49] = 2; // a defender passes over the empty throne but may not stop on it
  const d = HN.legal(0).filter(m => m.from === 49).map(m => m.to);
  assert.ok(!d.includes(60)); assert.ok(d.includes(71));
  hnEmpty(); HN.b[1] = 1; // only the king may stop on a corner
  assert.ok(!HN.legal(1).some(m => m.to === 0));
});
test('Hnefatafl: custodial capture, hostile squares and the armed king', () => {
  hnEmpty(); HN.b[12] = 2; HN.b[33] = 1; HN.apply({ pl: 1, from: 33, to: 11 }); assert.equal(HN.b[12], 2); // one side only: no capture
  hnEmpty(); HN.b[12] = 2; HN.b[13] = 1; HN.b[33] = 1; HN.apply({ pl: 1, from: 33, to: 11 }); assert.equal(HN.b[12], 0); // two sides
  hnEmpty(); HN.b[1] = 2; HN.b[24] = 1; HN.apply({ pl: 1, from: 24, to: 2 }); assert.equal(HN.b[1], 0); // the corner closes the trap
  hnEmpty(); HN.b[49] = 2; HN.b[27] = 1; HN.apply({ pl: 1, from: 27, to: 38 }); assert.equal(HN.b[49], 0); // the empty throne is hostile to defenders
  hnEmpty(); HN.b[60] = 3; HN.b[49] = 2; HN.b[27] = 1; HN.apply({ pl: 1, from: 27, to: 38 }); assert.equal(HN.b[49], 2); // but not with the king on it
  hnEmpty(); HN.b[50] = 1; HN.b[49] = 3; HN.b[73] = 2; HN.apply({ pl: 0, from: 73, to: 51 }); assert.equal(HN.b[50], 0); // the king helps to capture
});
test('Hnefatafl: taking the king, the edge, the corner and the ring', () => {
  hnEmpty(); HN.b[38] = 3; HN.b[27] = 1; HN.b[37] = 1; HN.b[39] = 1; HN.b[71] = 1;
  HN.apply({ pl: 1, from: 71, to: 49 }); assert.equal(HN.result(0).winner, 1); // four sides
  hnEmpty(); HN.b[49] = 3; HN.b[38] = 1; HN.b[48] = 1; HN.b[72] = 1;
  HN.apply({ pl: 1, from: 72, to: 50 }); assert.equal(HN.result(0).winner, 1); // three sides and the throne
  hnEmpty(); HN.b[5] = 3; HN.b[4] = 1; HN.b[6] = 1; HN.b[27] = 1;
  HN.apply({ pl: 1, from: 27, to: 16 }); assert.equal(HN.win, null); // never on the edge
  hnEmpty(); HN.b[5] = 3; HN.b[60] = 1; HN.apply({ pl: 0, from: 5, to: 10 }); assert.equal(HN.result(1).winner, 0);
  hnEmpty(); HN.b[60] = 3; HN.b[59] = 2;
  for (const i of [47, 48, 49, 50, 57, 62, 69, 70, 71, 72, 73]) HN.b[i] = 1; HN.b[58] = 0; HN.b[46] = 1; HN.b[61] = 1;
  HN.b[80] = 1; HN.apply({ pl: 1, from: 80, to: 58 });
  assert.ok(HN.enclosed()); assert.equal(HN.result(0).winner, 1);
});
test('Hnefatafl: a game between Scribes ends', () => {
  rules.setLevel('gentle'); HN.init(); let pl = HN.first, res, n = 0;
  while (!(res = HN.result(pl)) && n++ < 400) { for (const m of HN.aiPlan(pl)) HN.apply(m); pl = 1 - pl; }
  assert.ok(res);
});

/* ---------------------------------------------------------- 0.28: state, search */

test('Saved state: typed-array boards, Sets and Maps survive JSON', () => {
  const st = { b: Int8Array.from([0, 1, -1, 2]), seen: new Set(['a', 'b']), m: new Map([[1, [2, 3]]]), n: { u: Uint8Array.from([7]) }, plain: [1, { x: 2 }] };
  const back = rules.unpackState(JSON.parse(JSON.stringify(rules.packState(st))));
  assert.ok(back.b instanceof Int8Array); assert.deepEqual(Array.from(back.b), [0, 1, -1, 2]);
  assert.ok(back.seen instanceof Set && back.seen.has('b')); assert.deepEqual(back.m.get(1), [2, 3]);
  assert.ok(back.n.u instanceof Uint8Array); assert.deepEqual(back.plain, [1, { x: 2 }]);
});
test('Janggi: the Scribe always has a move to offer while the game goes on', () => {
  const J = rules.janggi; J.init(); J.passes = 1;
  // After a pass, the Scribe still offers a move; and with nothing but a pass left, it offers the pass.
  assert.ok(J.turns(1).length && J.turns(1).every(([m]) => !m.pass));
  J.b.fill(0); J.b[3] = 1; J.b[76] = 9; J.b[66] = 2 + 8; J.b[84] = 2 + 8; // Han's general, hemmed in by its own guards
  for (const m of J.legal(1)) assert.ok(m.pass || m.from !== undefined);
  assert.ok(J.turns(1).length);
});
test('Sharp search: capture playouts keep to the clock', () => {
  rules.setLevel('sharp');
  for (const id of ['janggi', 'latrunculi']) {
    const g = rules[id]; g.init(); let pl = g.first, worst = 0;
    for (let k = 0; k < (id === 'latrunculi' ? 44 : 6); k++) { const t = Date.now(); const p = g.aiPlan(pl); worst = Math.max(worst, Date.now() - t); for (const m of p) g.apply(m); pl = 1 - pl; }
    assert.ok(worst < 4000, `${id} took ${worst} ms`);
  }
  rules.setLevel('fair');
});
test('Koi-koi: Sharp counts what a play leaves the opponent', () => {
  const K = rules.koikoi; K.setVariant('6'); K.init();
  const seen = new Set(K.won[0].concat(K.won[1], K.field, K.hands[1]));
  const t = K.threat(1, seen, [], []);
  assert.ok(t >= 0 && Number.isFinite(t));
  K.hands[0] = []; assert.equal(K.threat(1, seen, [], []), 0); // nothing in their hand, nothing to fear
});

/* ---------------------------------------------------------- Primero */

const PRI = rules.primero;
const pc = (r, su) => su * 13 + r; // ace 0, two 1 ... seven 6, jack 10, queen 11, king 12; spades, hearts, diamonds, clubs
test('Primero: the hands rank chorus, fluxus, supremus, primero, numerus, and count 21, 18, 16 ...', () => {
  const v = h => PRI.value(h);
  assert.deepEqual(v([pc(6, 0), pc(6, 1), pc(6, 2), pc(6, 3)]), { type: 4, pts: 84 }); // four sevens
  assert.deepEqual(v([pc(6, 1), pc(5, 1), pc(0, 1), pc(10, 1)]), { type: 3, pts: 65 }); // a flush in hearts
  assert.deepEqual(v([pc(0, 2), pc(5, 2), pc(6, 2), pc(3, 0)]), { type: 2, pts: 55 }); // ace, six, seven of diamonds
  assert.deepEqual(v([pc(6, 0), pc(5, 1), pc(0, 2), pc(6, 3)]), { type: 1, pts: 76 }); // a prime
  assert.deepEqual(v([pc(6, 0), pc(5, 0), pc(1, 1), pc(2, 1)]), { type: 0, pts: 39 }); // a point of 39 in spades
  assert.ok(PRI.key([pc(6, 0), pc(5, 0), pc(0, 0), pc(4, 1)]) > PRI.key([pc(10, 0), pc(11, 1), pc(12, 2), pc(1, 3)]), 'a fifty-five beats a prime');
  assert.ok(PRI.key([pc(0, 2), pc(5, 2), pc(6, 2), pc(3, 0)]) > PRI.key([pc(6, 0), pc(5, 1), pc(0, 2), pc(6, 3)]));
});
test('Primero: vying, seeing and folding move the counters; the pack is forty cards', () => {
  rules.setLevel('fair');
  PRI.setVariant('ten'); PRI.init();
  assert.equal(PRI.hands[0].length + PRI.hands[1].length + PRI.stock.length, 40);
  assert.equal(PRI.pot, 2); assert.deepEqual(PRI.purse, [29, 29]);
  const s = PRI.toMove, o = 1 - s;
  PRI.apply({ pl: s, kind: 'vie' }); assert.equal(PRI.pot, 3);
  assert.ok(PRI.legal(o).some(m => m.kind === 'see') && PRI.legal(o).some(m => m.kind === 'fold'));
  PRI.apply({ pl: o, kind: 'fold' });
  assert.equal(PRI.purse[s], 31); assert.equal(PRI.purse[o], 29); assert.equal(PRI.stage, 'next');
});
test('Primero: whole games between Scribes, counters kept', () => {
  for (const v of ['ten', 'out']) for (let g = 0; g < 4; g++) {
    PRI.setVariant(v); PRI.init(); let n = 0;
    while (!PRI.over && n++ < 6000) {
      const pl = PRI.passTurn();
      for (const m0 of PRI.aiPlan(pl)) { const m = Object.assign({}, m0, { pl }); assert.ok(PRI.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); PRI.apply(m); }
      assert.equal(PRI.purse[0] + PRI.purse[1] + PRI.pot, 60);
    }
    assert.ok(PRI.over);
  }
});

/* ---------------------------------------------------------- Ma Diao */

const MDG = rules.madiao;
test('Ma Diao: forty cards; Cash runs backwards; only a higher card of the suit led takes the trick', () => {
  MDG.init();
  assert.equal(MDG.hands.flat().length + MDG.stock.length, 40);
  assert.equal(MDG.cardName(10), 'Zero Cash'); assert.equal(MDG.cardName(0), '9 Cash'); assert.equal(MDG.cardName(39), 'Myriad Myriads');
  assert.ok(MDG.power(10) > MDG.power(0)); // Zero Cash over 9 Cash
  MDG.need = 'play'; MDG.trick = []; MDG.toMove = 0; MDG.banker = 0;
  MDG.hands = [[13], [15], [30], [12]]; // 3 Strings led; West has 5 Strings, North a Ten, East 2 Strings
  MDG.apply({ pl: 0, seat: 0, kind: 'play', card: 13 });
  assert.equal(MDG.toMove, 3, 'play goes counter-clockwise, to East');
  MDG.apply({ pl: 1, seat: 3, kind: 'play', card: 12 }); assert.equal(MDG.trick[1].up, false, 'a lower card goes face down');
  MDG.apply({ pl: 1, seat: 2, kind: 'play', card: 30 }); assert.equal(MDG.trick[2].up, false, 'another suit goes face down');
  MDG.apply({ pl: 1, seat: 1, kind: 'play', card: 15 });
  assert.equal(MDG.lastTrick.winner, 1);
});
test('Ma Diao: a banker short of two tricks pays each player; three tricks are paid', () => {
  MDG.init(); MDG.banker = 0;
  MDG.tricks = [1, 3, 2, 2]; MDG.won = [[{ card: 5, cards: [] }], [{ card: 14, cards: [] }, { card: 15, cards: [] }, { card: 16, cards: [] }], [{ card: 31, cards: [] }, { card: 32, cards: [] }], [{ card: 2, cards: [] }, { card: 3, cards: [] }]];
  assert.deepEqual(MDG.payments().pay, [-4, 2, 1, 1]);
  MDG.tricks = [2, 2, 2, 2]; MDG.won = [[{ card: 37, cards: [] }, { card: 3, cards: [] }], [{ card: 4, cards: [] }, { card: 6, cards: [] }], [{ card: 21, cards: [] }, { card: 22, cards: [] }], [{ card: 12, cards: [] }, { card: 13, cards: [] }]];
  assert.deepEqual(MDG.payments().pay, [9, -3, -3, -3], 'the banker wins with the Hundred Myriads and takes exactly two');
});
test('Ma Diao: whole games of four deals, each player banking once', () => {
  rules.setLevel('fair');
  for (let g = 0; g < 4; g++) {
    MDG.init(); let n = 0; const banked = new Set([MDG.banker]);
    while (!MDG.over && n++ < 3000) {
      const pl = MDG.passTurn(), m = Object.assign({}, MDG.aiPlan(pl)[0], { pl });
      assert.ok(MDG.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); MDG.apply(m);
      if (MDG.need === 'play') banked.add(MDG.banker);
    }
    assert.ok(MDG.over); assert.equal(banked.size, 4); assert.equal(MDG.score.reduce((a, b) => a + b, 0), 0);
  }
});

/* ---------------------------------------------------------- Pope Joan */

const PJG = rules.popejoan;
const pj = (r, su) => su * 13 + r; // ace 0 (low) ... king 12; spades, hearts, diamonds, clubs
test('Pope Joan: a run goes up the suit through every hand and stops at the dead hand; honours win their wells', () => {
  PJG.init(); PJG.trump = 0; PJG.board = { pope: 6, matrimony: 2, intrigue: 2, ace: 1, king: 1, queen: 1, jack: 1, game: 1 }; PJG.purse = [30, 30, 30, 30]; PJG.honours = {}; PJG.played = []; PJG.playedBy = [];
  PJG.hands = [[pj(8, 0), pj(10, 0), pj(11, 0), pj(2, 1)], [pj(9, 0), pj(3, 1)], [pj(5, 1)], [pj(12, 1)], [pj(12, 0), pj(4, 1)]];
  PJG.need = 'lead'; PJG.toMove = 0;
  assert.deepEqual(PJG.legal(0).map(m => m.card), [pj(8, 0), pj(2, 1)], 'the lowest card of each suit');
  const r = PJG.apply({ pl: 0, seat: 0, kind: 'lead', card: pj(8, 0) });
  // nine of spades (West), ten (you), queen (you): the king is in the dead hand, so the queen stops it.
  assert.deepEqual(PJG.played, [pj(8, 0), pj(9, 0), pj(10, 0), pj(11, 0)]);
  assert.equal(PJG.toMove, 0);
  assert.equal(PJG.board.jack, 0); assert.equal(PJG.board.queen, 0); assert.equal(PJG.board.intrigue, 0, 'queen and jack of trumps: Intrigue');
  assert.equal(PJG.purse[0], 30 + 1 + 1 + 2); assert.ok(/Intrigue/.test(r.note));
});
test('Pope Joan: the first out takes Game and a counter for each card held; the Pope\'s holder pays nothing', () => {
  PJG.init(); PJG.trump = 3; PJG.board = { pope: 6, matrimony: 2, intrigue: 2, ace: 1, king: 1, queen: 1, jack: 1, game: 4 }; PJG.purse = [30, 30, 30, 30]; PJG.played = []; PJG.playedBy = []; PJG.honours = {};
  PJG.hands = [[pj(12, 1)], [pj(2, 0), pj(3, 0)], [PJG.POPE, pj(4, 0)], [pj(5, 0)], [pj(6, 0)]];
  PJG.need = 'lead'; PJG.toMove = 0; PJG.dealNo = 1;
  PJG.apply({ pl: 0, seat: 0, kind: 'lead', card: pj(12, 1) });
  assert.equal(PJG.need, 'next');
  assert.deepEqual(PJG.purse, [30 + 4 + 2 + 1, 28, 30, 29]);
});
test('Pope Joan: whole games, every counter accounted for', () => {
  rules.setLevel('fair');
  for (const v of ['4', '8']) for (let g = 0; g < 3; g++) {
    PJG.setVariant(v); PJG.init(); let n = 0;
    while (!PJG.over && n++ < 3000) {
      const pl = PJG.passTurn(), m = Object.assign({}, PJG.aiPlan(pl)[0], { pl });
      assert.ok(PJG.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); PJG.apply(m);
      assert.equal(PJG.purse.reduce((a, b) => a + b, 0) + Object.values(PJG.board).reduce((a, b) => a + b, 0), 120);
    }
    assert.ok(PJG.over); assert.equal(PJG.dealNo, +v);
  }
});

/* ---------------------------------------------------------- Bell and Hammer */

const BHG = rules.bellhammer;
// Faces: the six number dice (1 to 6 pips), then the bell, then the hammer; 1 where the mark is up.
const bhF = (pips = [], bell = 0, hammer = 0) => [1, 2, 3, 4, 5, 6].map(k => (pips.includes(k) ? 1 : 0)).concat([bell, hammer]);
const bhThrowSet = (pot, owner, purse = [20, 20, 20, 20]) => {
  BHG.players = 4; BHG.names = ['You', 'The blue Scribe', 'The green Scribe', 'The yellow Scribe']; BHG.init();
  Object.assign(BHG, { stage: 'throw', pot, purse, owner, seed: 12345, innOpen: false, throws: 0 });
};
test('Bell and Hammer: the auction sells each card to the highest bid, into the pot; a card nobody bids for goes to the auctioneer for 1', () => {
  BHG.players = 3; BHG.names = null; BHG.init();
  assert.equal(BHG.pot, 12); assert.deepEqual(BHG.purse, [32, 32, 32]);
  const card = BHG.card; assert.equal(BHG.toMove, 1);
  BHG.apply({ pl: 1, kind: 'bid', n: 3 });
  assert.equal(BHG.toMove, 2); BHG.apply({ pl: 2, kind: 'bid', n: 5 });
  assert.equal(BHG.toMove, 0); BHG.apply({ pl: 0, kind: 'pass' });
  assert.equal(BHG.toMove, 1); BHG.apply({ pl: 1, kind: 'pass' });
  assert.equal(BHG.owner[card], 2); assert.equal(BHG.purse[2], 27); assert.equal(BHG.pot, 17); assert.equal(BHG.lot, 1);
  const next = BHG.card;
  for (const s of [1, 2, 0]) BHG.apply({ pl: s, kind: 'pass' });
  assert.equal(BHG.owner[next], 0, 'nobody bid: the auctioneer has it'); assert.equal(BHG.purse[0], 31); assert.equal(BHG.pot, 18);
  for (let k = 0; k < 3; k++) for (const s of [1, 2, 0]) BHG.apply({ pl: s, kind: 'pass' });
  assert.equal(BHG.stage, 'throw'); assert.ok(BHG.CARDS.every(c => BHG.owner[c] >= 0));
  BHG.players = undefined; BHG.names = null;
});
test('Bell and Hammer: the dice come from the seed, the same on every page; each shows its mark one throw in six', () => {
  bhThrowSet(40, { bell: 1, hammer: 2, both: 3, schimmel: 1, inn: 2 });
  const a = BHG.legal(BHG.toMove)[0].faces, b = BHG.legal(BHG.toMove)[0].faces;
  assert.deepEqual(a, b); assert.equal(a.length, 8);
  let up = 0, n = 0; BHG.seed = 99;
  for (let k = 0; k < 3000; k++) { const f = BHG.legal(BHG.toMove)[0].faces; up += f.reduce((x, y) => x + y, 0); n += 8; BHG.seed = (BHG.seed * 1664525 + 1013904223) >>> 0; }
  assert.ok(Math.abs(up / n - 1 / 6) < 0.02, `marks up ${(up / n).toFixed(3)}`);
});
test('Bell and Hammer: a throw with pips takes from the pot for the thrower, or for the owner of the symbol that shows', () => {
  bhThrowSet(40, { bell: 1, hammer: 2, both: 3, schimmel: 1, inn: 2 });
  BHG.apply({ pl: 0, kind: 'throw', faces: bhF([2, 5]) });
  assert.equal(BHG.pot, 33); assert.equal(BHG.purse[0], 27);
  BHG.apply({ pl: 1, kind: 'throw', faces: bhF([4], 0, 1) }); // the hammer: green's card takes 4
  assert.equal(BHG.pot, 29); assert.equal(BHG.purse[2], 24); assert.equal(BHG.purse[1], 20);
  BHG.apply({ pl: 2, kind: 'throw', faces: bhF([1, 6], 1, 1) }); // both: yellow's Bell and Hammer takes 7
  assert.equal(BHG.pot, 22); assert.equal(BHG.purse[3], 27);
});
test('Bell and Hammer: a throw of no pips pays the Schimmel, from the thrower or the symbol\'s owner; nobody pays themselves', () => {
  bhThrowSet(40, { bell: 3, hammer: 2, both: 3, schimmel: 1, inn: 2 });
  BHG.apply({ pl: 0, kind: 'throw', faces: bhF() });
  assert.deepEqual(BHG.purse, [19, 21, 20, 20]);
  BHG.apply({ pl: 2, kind: 'throw', faces: bhF([], 1, 0) }); // the bell: yellow pays
  assert.deepEqual(BHG.purse, [19, 22, 20, 19]);
  BHG.apply({ pl: 1, kind: 'throw', faces: bhF() }); // the Schimmel's owner throws blanks: nothing
  assert.deepEqual(BHG.purse, [19, 22, 20, 19]); assert.equal(BHG.pot, 40);
});
test('Bell and Hammer: a throw worth more than the pot opens the Inn and pays it the difference; an exact throw empties the pot and ends the game', () => {
  bhThrowSet(5, { bell: 3, hammer: 2, both: 3, schimmel: 1, inn: 2 });
  const r = BHG.apply({ pl: 0, kind: 'throw', faces: bhF([3, 6]) });
  assert.ok(BHG.innOpen); assert.equal(BHG.pot, 5); assert.deepEqual(BHG.purse, [16, 20, 24, 20]); assert.match(r.note, /the Inn opens/);
  BHG.apply({ pl: 1, kind: 'throw', faces: bhF([4], 1) }); // 4 for yellow's Bell
  assert.equal(BHG.pot, 1); assert.ok(!BHG.over);
  BHG.apply({ pl: 2, kind: 'throw', faces: bhF([2]) }); // more than the pot, but green keeps the Inn: nothing
  assert.deepEqual(BHG.purse, [16, 20, 24, 24]);
  BHG.apply({ pl: 3, kind: 'throw', faces: bhF([1]) });
  assert.equal(BHG.pot, 0); assert.ok(BHG.over); assert.equal(BHG.over.winner, 3);
});
test('Bell and Hammer: whole games at every size, every counter accounted for', () => {
  for (const level of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(level);
    for (const n of [2, 3, 4, 6]) for (let g = 0; g < 4; g++) {
      BHG.players = n; BHG.names = null; BHG.init(); let steps = 0;
      while (!BHG.over && steps++ < 3000) {
        const pl = BHG.passTurn();
        for (const m of BHG.aiPlan(pl)) { assert.ok(BHG.legal(m.pl).some(x => x.kind === m.kind && x.n === m.n), JSON.stringify(m)); BHG.apply(m); }
        assert.equal(BHG.purse.reduce((a, b) => a + b, 0) + BHG.pot, 36 * n);
        assert.ok(BHG.purse.every(p => p >= 0));
      }
      assert.ok(BHG.over, `${level}, ${n}: the game ends`);
    }
  }
  rules.setLevel('fair'); BHG.players = undefined;
});

/* ---------------------------------------------------------- Nain Jaune */

const NJG = rules.nainjaune;
const nj = (r, su) => su * 13 + r; // ace 0 (low) ... king 12; spades, hearts, diamonds, clubs
const njSet = (hands, need = 'lead', toMove = 0) => {
  NJG.seats = hands.length; NJG.init(); NJG.hands = hands; NJG.talon = []; NJG.played = []; NJG.playedBy = []; NJG.run = []; NJG.claimed = [];
  NJG.board = { ten: 4, jack: 8, queen: 12, king: 16, dwarf: 20 }; NJG.purse = hands.map(() => 100); NJG.need = need; NJG.toMove = toMove; NJG.opener = toMove; NJG.others = false; NJG.cur = -1; NJG.dealNo = 1;
};
test('Nain Jaune: the deal at every size, the stakes, and the talon nobody plays', () => {
  for (const [n, k] of [[3, 15], [4, 12], [5, 9], [6, 8], [7, 7], [8, 6]]) {
    NJG.seats = n; NJG.init();
    assert.equal(NJG.n, n); assert.ok(NJG.hands.every(h => h.length === k), `${n}: ${k} each`);
    assert.equal(NJG.talon.length, 52 - n * k);
    assert.deepEqual(NJG.board, { ten: n, jack: 2 * n, queen: 3 * n, king: 4 * n, dwarf: 5 * n }, `${n}: everyone stakes 1 to 5`);
    assert.ok(NJG.purse.every(p => p === 105));
  }
  NJG.seats = 4; NJG.init();
});
test('Nain Jaune: a run goes up the ranks in any suit, to the left when a player is sans; a king ends it', () => {
  njSet([[nj(2, 0), nj(3, 3), nj(12, 2), nj(9, 0)], [nj(4, 1), nj(0, 2)], [nj(4, 2), nj(5, 0)], [nj(6, 3), nj(1, 1)]]);
  assert.equal(NJG.legal(0).length, 4, 'a run starts with any card');
  NJG.apply({ pl: 0, seat: 0, kind: 'lead', card: nj(2, 0) }); // a three of spades: you hold the four of clubs too
  assert.equal(NJG.toMove, 0); assert.equal(NJG.need, 'follow');
  assert.deepEqual(NJG.legal(0).map(m => m.card), [nj(3, 3)]);
  const r = NJG.apply({ pl: 0, seat: 0, kind: 'follow', card: nj(3, 3) });
  // You are sans five: West holds the five of hearts, North the five of diamonds; West, on your left, goes on.
  assert.equal(NJG.toMove, 1); assert.match(r.note, /sans five; West goes on/);
  NJG.apply({ pl: 1, seat: 1, kind: 'follow', card: nj(4, 1) });
  assert.equal(NJG.toMove, 2, 'nobody else has a five of the same suit: North has a six');
  NJG.apply({ pl: 1, seat: 2, kind: 'follow', card: nj(5, 0) });
  assert.equal(NJG.toMove, 3); NJG.apply({ pl: 1, seat: 3, kind: 'follow', card: nj(6, 3) });
  assert.equal(NJG.need, 'lead'); assert.equal(NJG.toMove, 3, 'nobody holds an eight: the last to play starts again');
  njSet([[nj(11, 1), nj(12, 3), nj(4, 0)], [nj(0, 0)], [nj(0, 1)], [nj(0, 3)]]);
  NJG.apply({ pl: 0, seat: 0, kind: 'lead', card: nj(11, 1) }); NJG.apply({ pl: 0, seat: 0, kind: 'follow', card: nj(12, 3) });
  assert.equal(NJG.need, 'lead'); assert.equal(NJG.toMove, 0, 'after a king, its player starts again');
});
test('Nain Jaune: honours take their compartments; the first out is paid for every card left, and an honour still held pays again', () => {
  njSet([[nj(9, 2), nj(10, 3)], [nj(11, 0), nj(0, 1), nj(12, 2)], [nj(6, 2), nj(3, 1)], [nj(4, 0)]]);
  NJG.others = true; // others have played this deal, so going out is not an Opera
  NJG.apply({ pl: 0, seat: 0, kind: 'lead', card: nj(9, 2) }); // the ten of diamonds: the Ten
  assert.equal(NJG.board.ten, 0); assert.equal(NJG.purse[0], 104);
  const r = NJG.apply({ pl: 0, seat: 0, kind: 'follow', card: nj(10, 3) }); // the jack of clubs: the Jack, and out
  assert.equal(NJG.need, 'next');
  // West: queen 10 + ace 1 + king 10 = 21, and holds the Queen (12) so pays 12 more onto it; North: seven 7 + four 4 = 11,
  // and the Dwarf (20) again; East: five 5.
  assert.equal(NJG.purse[0], 104 + 8 + 21 + 11 + 5);
  assert.equal(NJG.purse[1], 100 - 21 - 12); assert.equal(NJG.board.queen, 24);
  assert.equal(NJG.purse[2], 100 - 11 - 20); assert.equal(NJG.board.dwarf, 40);
  assert.equal(NJG.purse[3], 95);
  assert.match(r.note, /holds the queen of spades and pays the Queen 12 more/);
  assert.ok(!/Opera/.test(r.note));
});
test('Nain Jaune: out at the first turn, before anyone else plays, is an Opera and sweeps the board', () => {
  njSet([[nj(10, 0), nj(11, 1), nj(12, 3)], [nj(2, 1)], [nj(3, 1)], [nj(4, 1)]]);
  for (const c of [nj(10, 0), nj(11, 1), nj(12, 3)]) NJG.apply({ pl: 0, seat: 0, kind: NJG.need, card: c });
  assert.equal(NJG.need, 'next'); assert.ok(Object.values(NJG.board).every(v => v === 0));
  assert.equal(NJG.purse[0], 100 + 60 + 3 + 4 + 5);
});
test('Nain Jaune: whole games at every size, every counter accounted for, every Scribe step legal', () => {
  for (const level of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(level);
    for (const n of [3, 4, 6, 8]) for (const v of ['round', 'two']) {
      if (level === 'sharp' && v === 'two') continue;
      NJG.seats = n; NJG.setVariant(v); NJG.init(); let steps = 0;
      while (!NJG.over && steps++ < 5000) {
        const pl = NJG.passTurn();
        for (const m of NJG.aiPlan(pl)) {
          assert.ok(NJG.legal(m.pl).some(x => x.kind === m.kind && x.card === m.card), `${n}: ${JSON.stringify(m)} (${NJG.need})`);
          const r = NJG.apply(m); assert.doesNotMatch(r.note || '', /undefined|NaN/);
        }
        assert.equal(NJG.purse.reduce((a, b) => a + b, 0) + Object.values(NJG.board).reduce((a, b) => a + b, 0), 120 * n);
      }
      assert.ok(NJG.over, `${level}, ${n}, ${v}: the game ends`);
      assert.ok(NJG.dealNo === NJG.limit || NJG.purse.some(p => p < 15));
    }
  }
  rules.setLevel('fair'); NJG.seats = 4; NJG.setVariant('round');
});

/* ---------------------------------------------------------- Faro */

const FAG = rules.faro;
test('Faro: the bank\'s card loses, yours wins, a copper reverses, a split costs half', () => {
  FAG.players = undefined; FAG.init(); assert.equal(FAG.n, 1, 'alone by default'); FAG.checks[0] = 50; FAG.left = Array(13).fill(4);
  FAG.box = [3 * 13 + 4, 13 + 9, 2, 13 + 5, 0 + 7, 26 + 7, 1, 2 * 13 + 1, 3 * 13 + 1];
  FAG.apply({ pl: 0, kind: 'bet', rank: 4 }); FAG.apply({ pl: 0, kind: 'bet', rank: 9 }); FAG.apply({ pl: 0, kind: 'bet', rank: 9 });
  FAG.apply({ pl: 0, kind: 'deal' }); // the bank's five, your ten
  assert.equal(FAG.checks[0], 50 - 1 - 2 + 4);
  FAG.apply({ pl: 0, kind: 'copper' }); FAG.apply({ pl: 0, kind: 'bet', rank: 2 }); FAG.apply({ pl: 0, kind: 'copper' });
  FAG.apply({ pl: 0, kind: 'deal' }); // the bank's three: a coppered bet on the three wins
  assert.equal(FAG.checks[0], 51 - 1 + 2);
  for (let k = 0; k < 4; k++) FAG.apply({ pl: 0, kind: 'bet', rank: 7 });
  FAG.apply({ pl: 0, kind: 'deal' }); // a split in eights: the bank takes two of four
  assert.equal(FAG.bets[0][7].n, 2);
});
test('Faro: a whole deal ends with every card out and the turn called', () => {
  for (let g = 0; g < 20; g++) {
    FAG.players = undefined; FAG.init(); let n = 0;
    while (!FAG.over && n++ < 2000) { const m = FAG.aiPlan(0)[0]; assert.ok(FAG.legal(0).some(x => x.kind === m.kind && x.rank === m.rank), JSON.stringify(m)); FAG.apply(m); }
    assert.ok(FAG.over); assert.equal(FAG.out.length, 52); assert.ok(FAG.left.every(x => x === 0));
  }
});
test('Faro for three punters: each bets in turn, the last deals, and every punter is paid on the same cards', () => {
  FAG.players = 3; FAG.names = ['You', 'Blue', 'The green Scribe']; FAG.init(); assert.equal(FAG.n, 3);
  FAG.box = [3 * 13 + 4, 13 + 9, 2, 13 + 5, 0 + 7, 26 + 7, 1, 2 * 13 + 1, 3 * 13 + 1];
  FAG.apply({ pl: 0, kind: 'bet', rank: 4 }); FAG.apply({ pl: 0, kind: 'deal' });
  assert.equal(FAG.toMove, 1, 'the next punter bets'); assert.equal(FAG.turnNo, 0);
  FAG.apply({ pl: 1, kind: 'bet', rank: 9 }); FAG.apply({ pl: 1, kind: 'deal' });
  assert.equal(FAG.legal(2).find(m => m.kind === 'deal').label, 'Deal a turn');
  const r = FAG.apply({ pl: 2, kind: 'deal' }); // the bank's five, the punters' ten
  assert.equal(FAG.turnNo, 1); assert.deepEqual(FAG.checks, [49, 51, 50]); assert.equal(FAG.toMove, 0);
  assert.match(r.note, /Your bet on the five loses 1\. Blue's bet on the ten wins 1\./);
  FAG.players = undefined; FAG.names = null; FAG.init();
});
/* ---------------------------------------------------------- Écarté */

const ECG = rules.ecarte;
const ec = (r, su) => su * 13 + r; // ace 0, seven 6 ... ten 9, jack 10, queen 11, king 12; spades, hearts, diamonds, clubs
test('Écarté: king high and the ace below the jack; follow, head the trick, or trump', () => {
  const P = ECG.power;
  assert.ok(P(ec(12, 0)) > P(ec(11, 0)) && P(ec(10, 0)) > P(ec(0, 0)) && P(ec(0, 0)) > P(ec(9, 0)) && P(ec(9, 0)) > P(ec(6, 0)));
  const L = (h, lead, t) => ECG.legalCards(h, lead, t).sort((a, b) => a - b);
  assert.deepEqual(L([ec(6, 1), ec(10, 1), ec(11, 0)], ec(8, 1), 2), [ec(10, 1)], 'must win with the jack');
  assert.deepEqual(L([ec(6, 1), ec(11, 0)], ec(8, 1), 2), [ec(6, 1)], 'must follow even when it cannot win');
  assert.deepEqual(L([ec(11, 0), ec(7, 2)], ec(8, 1), 2), [ec(7, 2)], 'cannot follow: must trump');
  assert.deepEqual(L([ec(11, 0), ec(7, 3)], ec(8, 1), 2), [ec(11, 0), ec(7, 3)].sort((a, b) => a - b), 'neither: any card');
});
test('Écarté: the point, the vole, and two against a player who played without proposing and lost', () => {
  ECG.init(); ECG.score = [0, 0]; ECG.decided = null; ECG.vulnerable = -1;
  ECG.tricks = [3, 2]; ECG.endDeal(); assert.deepEqual(ECG.score, [1, 0]);
  ECG.score = [0, 0]; ECG.tricks = [5, 0]; ECG.endDeal(); assert.deepEqual(ECG.score, [2, 0]);
  ECG.score = [0, 0]; ECG.vulnerable = 1; ECG.tricks = [3, 2]; ECG.endDeal(); assert.deepEqual(ECG.score, [2, 0]);
});
test('Écarté: whole games between Scribes reach 5, every card accounted for', () => {
  for (const lv of ['fair', 'sharp']) for (let g = 0; g < 3; g++) {
    rules.setLevel(lv); ECG.init(); let n = 0;
    while (!ECG.over && n++ < 3000) {
      const pl = ECG.passTurn();
      for (const m0 of ECG.aiPlan(pl)) { const m = Object.assign({}, m0, { pl }); assert.ok(ECG.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); ECG.apply(m); }
      if (ECG.stage !== 'next') assert.equal(ECG.hands.flat().length + ECG.stock.length + ECG.discards.flat().length + ECG.played.length + 1, 32);
    }
    assert.ok(ECG.over); assert.ok(Math.max(...ECG.score) >= 5);
  }
});

/* ---------------------------------------------------------- Gin Rummy */

const GNG = rules.gin;
const gc = (r, su) => su * 13 + r; // ace 0 (low) ... king 12
test('Gin Rummy: the melds that leave least deadwood, with a card shared between a run and a set', () => {
  const h = [gc(6, 0), gc(7, 0), gc(8, 0), gc(6, 1), gc(6, 2), gc(12, 3), gc(11, 3), gc(0, 1), gc(1, 2), gc(2, 3)];
  const b = GNG.best(h);
  assert.equal(b.dead, 7 + 7 + 10 + 10 + 1 + 2 + 3, JSON.stringify(b)); // the run 7-8-9 of spades: the other sevens are deadwood
  assert.equal(GNG.best([gc(0, 0), gc(1, 0), gc(2, 0), gc(9, 1), gc(9, 2), gc(9, 3), gc(12, 0), gc(12, 1), gc(12, 2), gc(12, 3)]).dead, 0);
});
test('Gin Rummy: a knock, an undercut and gin score as they should', () => {
  const scribe = [gc(12, 1), gc(12, 2), gc(1, 1), gc(7, 2), gc(8, 3), gc(5, 3), gc(6, 1), gc(2, 2), gc(10, 3), gc(11, 2)];
  const dd = GNG.best(scribe).dead;
  const fresh = () => { GNG.init(); GNG.score = [0, 0]; GNG.boxes = [0, 0]; GNG.decided = null; };
  // You knock with the four of hearts over: runs of spades, a set of fives.
  fresh(); GNG.hands = [[gc(0, 0), gc(1, 0), gc(2, 0), gc(4, 1), gc(4, 2), gc(4, 3), gc(9, 0), gc(10, 0), gc(11, 0), gc(3, 1)], scribe.slice()];
  assert.equal(GNG.best(GNG.hands[0]).dead, 4);
  GNG.showdown(0, []); assert.deepEqual(GNG.score, [dd - 4, 0]);
  // Gin: 25 and all the other's deadwood.
  fresh(); GNG.hands = [[gc(0, 0), gc(1, 0), gc(2, 0), gc(9, 1), gc(9, 2), gc(9, 3), gc(12, 0), gc(12, 1), gc(12, 2), gc(12, 3)], scribe.slice()];
  GNG.showdown(0, []); assert.deepEqual(GNG.score, [25 + dd, 0]);
  // Undercut: the knocker has as much deadwood as the other, or more.
  fresh(); GNG.hands = [[gc(0, 0), gc(1, 0), gc(2, 0), gc(4, 1), gc(4, 2), gc(4, 3), gc(9, 0), gc(10, 0), gc(11, 0), gc(8, 1)], [gc(0, 1), gc(1, 1), gc(2, 1), gc(6, 2), gc(6, 3), gc(6, 0), gc(3, 2), gc(3, 3), gc(3, 0), gc(1, 3)]];
  assert.equal(GNG.best(GNG.hands[0]).dead, 9); assert.equal(GNG.best(GNG.hands[1]).dead, 2);
  GNG.showdown(0, []); assert.deepEqual(GNG.score, [0, 9 - 2 + 25]);
});
test('Gin Rummy: whole games between Scribes reach the limit, every card accounted for', () => {
  for (const lv of ['fair', 'sharp']) for (let g = 0; g < 2; g++) {
    rules.setLevel(lv); GNG.setVariant('50'); GNG.init(); let n = 0;
    while (!GNG.over && n++ < 8000) {
      const pl = GNG.passTurn();
      for (const m0 of GNG.aiPlan(pl)) { const m = Object.assign({}, m0, { pl }); assert.ok(GNG.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m) + GNG.stage); GNG.apply(m); }
      if (GNG.stage !== 'next') assert.equal(GNG.hands.flat().length + GNG.stock.length + GNG.pile.length, 52);
    }
    assert.ok(GNG.over);
  }
  GNG.setVariant('100');
});

/* ---------------------------------------------------------- Touring */

const TRG = rules.touring;
// A card of each kind: the first card of the 1906 pack with that kind.
const tr = k => [...Array(100).keys()].find(c => TRG.kind(c) === k);
const trAll = k => [...Array(100).keys()].filter(c => TRG.kind(c) === k);
test('Touring: the 1906 pack of a hundred cards', () => {
  const n = k => trAll(k).length;
  assert.deepEqual([n('m1'), n('m3'), n('m5'), n('m10')], [20, 10, 10, 12]);
  assert.deepEqual([n('collision'), n('puncture'), n('outofgas'), n('hauled'), n('gasoline'), n('go'), n('city'), n('country')], [3, 2, 3, 8, 8, 15, 4, 5]);
  TRG.init(); assert.deepEqual(TRG.hands.map(h => h.length).sort(), [5, 6], 'five each, and the first player has drawn');
});
test('Touring: Go first; no 10 in the city; never past the distance', () => {
  TRG.init(); TRG.toMove = 0; TRG.need = ['go', null];
  TRG.hands[0] = [tr('m5'), tr('go'), tr('m10')];
  assert.deepEqual(TRG.legal(0).filter(m => m.kind === 'play').map(m => m.card), [tr('go')], 'only Go, until moving');
  TRG.need[0] = null; assert.deepEqual(TRG.legal(0).filter(m => m.kind === 'play').map(m => m.card), [tr('m5')], 'in the city, not the 10');
  TRG.roadPile = [tr('country')]; assert.deepEqual(TRG.legal(0).filter(m => m.kind === 'play').map(m => m.card).sort((a, b) => a - b), [tr('m5'), tr('m10')].sort((a, b) => a - b));
  TRG.trip[0] = trAll('m10').slice(0, 4).concat(trAll('m3').slice(0, 1)); // 43 of 50
  assert.deepEqual(TRG.legal(0).filter(m => m.kind === 'play').map(m => m.card), [tr('m5')], '5 fits, 10 would overrun');
  TRG.trip[0].push(trAll('m1')[0], trAll('m1')[1]); // 45
  const r = TRG.apply({ pl: 0, kind: 'play', card: tr('m5') });
  assert.equal(TRG.total(0), 50); assert.equal(TRG.over.winner, 0); assert.match(r.note, /50 of 50/);
});
test('Touring: a delay stops the car and costs an hour\'s run for each hour', () => {
  TRG.init(); TRG.toMove = 0; TRG.need = [null, null]; TRG.over = null;
  TRG.trip[1] = [trAll('m5')[0], trAll('m3')[0], trAll('m1')[0], trAll('m10')[0]]; // 19, the 10 played last
  TRG.hands[0] = [tr('puncture'), tr('collision')];
  // In the city a Puncture (2 hours) costs 10 miles: the 10 is taken back.
  TRG.apply({ pl: 0, kind: 'play', card: tr('puncture') });
  assert.equal(TRG.total(1), 9); assert.equal(TRG.need[1], 'go');
  TRG.toMove = 0; TRG.hands[0] = [tr('collision')];
  assert.deepEqual(TRG.legal(0).map(m => m.kind), ['discard'], 'no delay on a stopped car: only a card thrown away');
  // In the country a Collision (1 hour) costs 10: the 1 and the 3 are not enough, so the 5 goes too.
  TRG.toMove = 0; TRG.need[1] = null; TRG.roadPile = [tr('country')]; TRG.hands[0] = [tr('collision')];
  TRG.apply({ pl: 0, kind: 'play', card: tr('collision') });
  assert.equal(TRG.total(1), 0); assert.equal(TRG.need[1], 'hauled');
  // Hauled In, then Go.
  TRG.toMove = 1; TRG.hands[1] = [tr('go'), tr('hauled')];
  assert.deepEqual(TRG.legal(1).filter(m => m.kind === 'play').map(m => m.card), [tr('hauled')]);
  TRG.apply({ pl: 1, kind: 'play', card: tr('hauled') }); assert.equal(TRG.need[1], 'go');
  TRG.toMove = 1; TRG.apply({ pl: 1, kind: 'play', card: tr('go') }); assert.equal(TRG.need[1], null);
});
test('Touring: the trip ends when the pack runs out a fourth time, the car further along winning', () => {
  TRG.init(); TRG.toMove = 0; TRG.need = [null, null]; TRG.packs = TRG.PACKS; TRG.stock = []; TRG.pile = [];
  TRG.trip = [[trAll('m5')[0]], [trAll('m3')[0]]]; TRG.battle = [[tr('go')], [trAll('go')[1]]]; TRG.roadPile = [];
  TRG.hands[0] = [trAll('m1')[0]]; TRG.hands[1] = [];
  const r = TRG.apply({ pl: 0, kind: 'discard', card: trAll('m1')[0] });
  assert.equal(TRG.over.winner, 0); assert.match(r.note, /fourth time/);
});
test('Touring: City Limits and Country change the road for both cars', () => {
  TRG.init(); TRG.toMove = 0; TRG.hands[0] = [tr('city'), tr('country')];
  assert.equal(TRG.road, 'city');
  assert.deepEqual(TRG.legal(0).filter(m => m.kind === 'play').map(m => m.card), [tr('country')]);
  TRG.apply({ pl: 0, kind: 'play', card: tr('country') }); assert.equal(TRG.road, 'country');
  TRG.toMove = 0; TRG.hands[0] = [tr('city')]; TRG.apply({ pl: 0, kind: 'play', card: tr('city') }); assert.equal(TRG.road, 'city');
});
test('Touring: whole games between Scribes finish, every card accounted for', () => {
  for (const lv of ['gentle', 'fair', 'sharp']) for (let g = 0; g < 4; g++) {
    rules.setLevel(lv); TRG.init(); let n = 0;
    while (!TRG.over && n++ < 4000) {
      const pl = TRG.passTurn();
      for (const m0 of TRG.aiPlan(pl)) { const m = Object.assign({}, m0, { pl }); assert.ok(TRG.legal(pl).some(x => x.kind === m.kind && x.card === m.card), JSON.stringify(m)); TRG.apply(m); }
      const all = TRG.hands.flat().concat(TRG.stock, TRG.pile, TRG.trip.flat(), TRG.battle.flat(), TRG.roadPile);
      assert.equal(new Set(all).size, 100); assert.equal(all.length, 100);
    }
    assert.ok(TRG.over, `${lv}: finished in ${n} turns`);
    if (TRG.packs <= TRG.PACKS) assert.equal(TRG.total(TRG.over.winner), TRG.target);
  }
  rules.setLevel('fair');
});

test('Touring for three, four and six: a car each, or partners across sharing one; a delay on the car chosen', () => {
  const T = Object.create(TRG);
  T.seats = 4; T.init();
  assert.equal(T.cars, 2); assert.deepEqual(T.carSeats(0), [0, 2], 'you and North drive one car'); assert.deepEqual(T.carSeats(1), [1, 3]);
  assert.equal(T.carName(0), 'You and North'); assert.equal(T.carName(1), 'West and East');
  // North's mileage goes on the car you share.
  T.toMove = 2; T.need = [null, null]; T.hands[2] = [tr('m5')];
  T.apply({ pl: 1, kind: 'play', card: tr('m5') }); assert.equal(T.total(0), 5, 'a partner drives the shared car');
  assert.equal(T.toMove, 3, 'play passes to the left');
  // East finishes for West and East: both win.
  T.trip[1] = trAll('m10').slice(0, 4).concat(trAll('m5').slice(1, 2)); T.need = [null, null]; T.hands[3] = [trAll('m5')[2]];
  T.apply({ pl: 1, kind: 'play', card: trAll('m5')[2] });
  assert.deepEqual(T.over.seats, [1, 3]); assert.equal(T.over.winner, 1); assert.match(T.over.title, /West and East win/);
  // Three cars: a delay is played on the car chosen, and only on a moving one.
  T.seats = 3; T.init(); assert.equal(T.cars, 3);
  T.toMove = 0; T.need = [null, null, null]; T.trip[2] = [trAll('m5')[0], trAll('m5')[1]]; T.hands[0] = [tr('puncture')];
  const on = T.legal(0).filter(m => m.kind === 'play').map(m => m.on);
  assert.deepEqual(on, [1, 2], 'one move for each car the puncture could stop');
  const r = T.apply({ pl: 0, kind: 'play', card: tr('puncture'), on: 2 });
  assert.equal(T.need[2], 'go'); assert.equal(T.need[1], null); assert.equal(T.total(2), 0); assert.match(r.note, /Puncture on East/);
  // Six: three pairs, partners across (0 and 3).
  T.seats = 6; T.init(); assert.equal(T.cars, 3); assert.deepEqual(T.carSeats(0), [0, 3]); assert.equal(T.hands.length, 6);
  // Back to two, as the table has always been.
  T.seats = 2; T.init(); assert.equal(T.cars, 2); assert.equal(T.who(1), 'The Scribe');
});
test('Touring for three, four and six: whole games between Scribes, every card accounted for', () => {
  const T = Object.create(TRG);
  for (const n of [3, 4, 6]) for (let g = 0; g < 3; g++) {
    T.seats = n; T.init(); let k = 0;
    while (!T.over && k++ < 6000) {
      const pl = T.passTurn();
      for (const m0 of T.aiPlan(pl)) { const m = Object.assign({}, m0, { pl }); assert.ok(T.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.on === m.on), `${n}: ${JSON.stringify(m)}`); T.apply(m); }
      const all = T.hands.flat().concat(T.stock, T.pile, T.trip.flat(), T.battle.flat(), T.roadPile);
      assert.equal(new Set(all).size, 100); assert.equal(all.length, 100);
    }
    assert.ok(T.over, `${n}: finished`);
    if (T.over.seats.length) assert.ok(T.over.seats.every(s => T.carOf(s) === T.carOf(T.over.seats[0])), `${n}: the winners drive one car`);
  }
});

/* ---------------------------------------------------------- Spades */

const SPG = rules.spades;
const spc = (r, su) => su * 13 + r; // ace 0 (high) ... king 12; spades 0
test('Spades: no spade led until broken; a made bid, bags, a set and nil', () => {
  SPG.init(); SPG.need = 'play'; SPG.broken = false; SPG.trick = []; SPG.toMove = 0;
  SPG.hands[0] = [spc(4, 0), spc(9, 1)]; assert.deepEqual(SPG.legal(0).map(m => m.card), [spc(9, 1)]);
  SPG.hands[0] = [spc(4, 0), spc(7, 0)]; assert.equal(SPG.legal(0).length, 2, 'only spades: any');
  SPG.bids = [3, 2, 0, 4]; SPG.taken = [5, 2, 0, 6];
  assert.deepEqual(SPG.handScore(0), { pts: 3 * 10 + 2 + 100, bags: 2, parts: SPG.handScore(0).parts });
  assert.equal(SPG.handScore(1).pts, 60 + 2);
  SPG.bids = [4, 3, 2, 3]; SPG.taken = [1, 5, 2, 5]; assert.equal(SPG.handScore(0).pts, -60, 'set: 6 bid, 3 taken');
  SPG.bids = [3, 3, 0, 3]; SPG.taken = [4, 3, 1, 5]; assert.equal(SPG.handScore(0).pts, 30 + 1 - 100 + 1, 'a broken nil');
});
test('Spades: whole games between Scribes', () => {
  for (const lv of ['fair', 'sharp']) for (let g = 0; g < 2; g++) {
    rules.setLevel(lv); SPG.setVariant('250'); SPG.init(); let n = 0;
    while (!SPG.over && n++ < 6000) {
      const pl = SPG.passTurn(), m = Object.assign({}, SPG.aiPlan(pl)[0], { pl });
      assert.ok(SPG.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.n === m.n), JSON.stringify(m)); SPG.apply(m);
    }
    assert.ok(SPG.over);
  }
  SPG.setVariant('500');
});

/* ---------------------------------------------------------- Contract Bridge */

const BRG = rules.bridge;
const bid = (level, strain) => (level - 1) * 5 + strain; // clubs 0, diamonds 1, hearts 2, spades 3, no trumps 4
test('Contract Bridge: contract scoring, with overtricks, the insult, slams and undertricks', () => {
  const S = (b, d, v, t) => { const r = BRG.scoreDeal(b, d, v, t); return [r.below, r.above]; };
  assert.deepEqual(S(bid(4, 3), 0, false, 10), [120, 0]);
  assert.deepEqual(S(bid(3, 4), 0, true, 10), [100, 30]);
  assert.deepEqual(S(bid(4, 2), 1, false, 8), [0, 300], 'four hearts doubled, two down, not vulnerable');
  assert.deepEqual(S(bid(6, 4), 0, true, 12), [190, 750]);
  assert.deepEqual(S(bid(1, 4), 2, false, 8), [160, 200 + 100], 'redoubled: 160 below, an overtrick 200 and the insult 100');
  assert.deepEqual(S(bid(3, 0), 1, true, 6), [0, 200 + 300 + 300]);
});
test('Contract Bridge: the auction ends after three passes; the first of the side to name the strain declares', () => {
  BRG.init(); BRG.need = 'auction'; BRG.calls = []; BRG.last = null; BRG.doubled = 0; BRG.dealer = 0; BRG.toMove = 0;
  const call = (s, type, b) => BRG.apply({ pl: s ? 1 : 0, seat: s, kind: 'call', type, bid: b });
  call(0, 'bid', bid(1, 2)); call(1, 'pass'); call(2, 'bid', bid(3, 2)); call(3, 'pass'); call(0, 'bid', bid(4, 2)); call(1, 'double');
  assert.ok(BRG.legal(0).length === 0 && BRG.legalCalls(2).some(c => c.type === 'redouble'), 'North may redouble; it is not your call');
  call(2, 'pass'); call(3, 'pass'); call(0, 'pass');
  assert.equal(BRG.need, 'play'); assert.equal(BRG.declarer, 0); assert.equal(BRG.dummy, 2); assert.equal(BRG.doubled, 1); assert.equal(BRG.toMove, 1);
  assert.equal(BRG.controls(2), true, 'you play the dummy');
  BRG.init(); BRG.need = 'auction'; BRG.calls = []; BRG.last = null; BRG.toMove = BRG.dealer;
  for (let k = 0; k < 4; k++) BRG.apply({ pl: 1, seat: BRG.toMove, kind: 'call', type: 'pass' });
  assert.equal(BRG.need, 'next', 'passed out');
});
test('Contract Bridge: whole Chicago games and a rubber between Scribes', () => {
  for (const [v, lv] of [['chicago', 'fair'], ['chicago', 'sharp'], ['rubber', 'fair']]) {
    rules.setLevel(lv); BRG.setVariant(v); BRG.init(); let n = 0, deals = 0;
    while (!BRG.over && n++ < 30000) {
      const pl = BRG.passTurn(), m = Object.assign({}, BRG.aiPlan(pl)[0], { pl });
      assert.ok(BRG.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.type === m.type && x.bid === m.bid), JSON.stringify(m)); BRG.apply(m);
      if (BRG.need === 'next') deals++;
    }
    assert.ok(BRG.over, v); if (v === 'chicago') assert.equal(BRG.dealNo, 4);
  }
  BRG.setVariant('chicago');
});

/* -------------------------------------------------------------- L'Attaque */
const ATG = rules.lattaque;
const at = (r, c) => r * 9 + c;
const atId = (pl, rank, k = 0) => pl * 36 + ATG.ARMY.map((x, i) => [x, i]).filter(([x]) => x === rank)[k][1];
const atSet = (pieces, toMove = 0) => { // pieces: [square, id]
  ATG.init(); ATG.board.fill(null); ATG.stage = 'play'; ATG.ready = [true, true]; ATG.toMove = toMove;
  for (const [q, id] of pieces) ATG.board[q] = id;
};
test('L\'Attaque: each army is set out on its own four rows, Flag on the back row; both say Ready', () => {
  for (let n = 0; n < 20; n++) {
    ATG.init();
    for (const pl of [0, 1]) {
      const sq = ATG.board.map((id, q) => [id, q]).filter(([id]) => id !== null && ATG.owner(id) === pl);
      assert.equal(sq.length, 36);
      assert.ok(sq.every(([, q]) => ATG.rows(pl).includes((q / 9) | 0)));
      const flag = sq.find(([id]) => ATG.rank(id) === 0)[1];
      assert.equal((flag / 9) | 0, pl ? 0 : 9, 'the Flag on the back row');
    }
  }
  ATG.init();
  assert.equal(ATG.stage, 'setup');
  const ms = ATG.legal(0);
  assert.equal(ms.filter(m => m.kind === 'swap').length, 36 * 35);
  const sw = ms.find(m => m.kind === 'swap'), a = ATG.board[sw.from], b = ATG.board[sw.to];
  ATG.apply(sw); assert.equal(ATG.board[sw.to], a); assert.equal(ATG.board[sw.from], b);
  // A fresh arrangement, carried with the move, lands the same on another copy (the page online).
  const res = ATG.apply({ pl: 0, kind: 'shuffle' });
  const copy = Object.create(ATG); copy.board = ATG.board.slice(); copy.rows = ATG.rows;
  copy.board.fill(null, 54); copy.apply({ pl: 0, kind: 'shuffle', layout: res.moveFacts.layout });
  assert.deepEqual(copy.board.slice(54), ATG.board.slice(54));
  ATG.apply({ pl: 0, kind: 'ready' }); assert.equal(ATG.toMove, 1); assert.equal(ATG.stage, 'setup');
  ATG.apply({ pl: 1, kind: 'ready' }); assert.equal(ATG.stage, 'play'); assert.equal(ATG.toMove, 0);
});
test('L\'Attaque: who wins a fight', () => {
  const f = (ra, rd) => ATG.fight(atId(0, ra), atId(1, rd));
  assert.equal(f(6, 5), 'att'); assert.equal(f(5, 6), 'def'); assert.equal(f(7, 7), 'both');
  assert.equal(f(1, 10), 'att', 'the Spy attacking takes the Commander-in-chief');
  assert.equal(ATG.fight(atId(1, 10), atId(0, 1)), 'att', 'but not when the Commander-in-chief attacks it');
  assert.equal(f(3, 11), 'att', 'a Sapper clears a Mine'); assert.equal(f(10, 11), 'def', 'a Mine takes anyone else');
  assert.equal(f(2, 2), 'none', 'Scouts cannot take each other');
  assert.equal(f(2, 0), 'att', 'anyone takes the Flag');
});
test('L\'Attaque: Scouts run forward and sideways; attacks only on the square in front or beside', () => {
  const scout = atId(0, 2), sgt = atId(0, 4);
  atSet([[at(8, 4), scout], [at(9, 0), sgt], [at(0, 0), atId(1, 0)], [at(0, 8), atId(1, 11)]]);
  const to = ATG.legal(0).filter(m => m.from === at(8, 4)).map(m => m.to).sort((a, b) => a - b);
  // Forward up the file to row 6 (row 5 and 4 at column 4 are a lake), sideways along row 8, and one square back.
  assert.deepEqual(to, [at(6, 4), at(7, 4), at(8, 0), at(8, 1), at(8, 2), at(8, 3), at(8, 5), at(8, 6), at(8, 7), at(8, 8), at(9, 4)].sort((a, b) => a - b));
  const enemy = atId(1, 6);
  atSet([[at(8, 4), scout], [at(8, 8), enemy], [at(9, 4), atId(1, 5)], [at(0, 0), atId(1, 0)], [at(9, 0), atId(0, 0)]]);
  const att = ATG.legal(0).filter(m => m.kind === 'attack');
  assert.deepEqual(att, [], 'no attack at the end of a run, and none backwards');
  // A Scout that wins stays where it stood.
  const weak = atId(1, 1);
  atSet([[at(8, 4), scout], [at(7, 4), weak], [at(0, 0), atId(1, 0)], [at(9, 0), atId(0, 0)], [at(0, 5), atId(1, 4)]]);
  const r = ATG.apply({ pl: 0, kind: 'attack', from: at(8, 4), to: at(7, 4) });
  assert.match(r.note, /Spy is taken/);
  assert.equal(ATG.board[at(8, 4)], scout); assert.equal(ATG.board[at(7, 4)], null);
  assert.ok(ATG.known.includes(scout) && ATG.dead.includes(weak));
});
test('L\'Attaque: taking the Flag wins, and so does leaving the enemy nothing that moves', () => {
  atSet([[at(1, 0), atId(0, 5)], [at(0, 0), atId(1, 0)], [at(0, 5), atId(1, 4)], [at(9, 0), atId(0, 0)]]);
  ATG.apply({ pl: 0, kind: 'attack', from: at(1, 0), to: at(0, 0) });
  assert.equal(ATG.over.winner, 0);
  atSet([[at(1, 0), atId(0, 5)], [at(0, 0), atId(1, 0)], [at(1, 5), atId(1, 11)], [at(9, 0), atId(0, 0)], [at(6, 6), atId(0, 4)]]);
  ATG.apply({ pl: 0, kind: 'move', from: at(6, 6), to: at(5, 6) });
  assert.equal(ATG.over.winner, 0, 'Flag and Mines alone cannot move');
});
test('L\'Attaque: Scribes play each other to an end, at every level', { timeout: 120000 }, () => {
  for (const lv of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lv);
    for (let n = 0; n < 3; n++) {
      ATG.init(); let t = 0;
      while (!ATG.over && t++ < 3000) {
        const pl = ATG.passTurn();
        for (const m of ATG.aiPlan(pl)) { assert.ok(ATG.legal(pl).some(x => x.kind === m.kind && x.from === m.from && x.to === m.to), `${lv}: a legal move`); ATG.apply(m); }
      }
      assert.ok(ATG.over, `${lv}: the game ends`);
    }
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------------- Ganjifa */
const GJG = rules.ganjifa;
const gj = (su, r) => su * 12 + r; // r 0-9 the numerals one to ten, 10 the wazir, 11 the mir
test('Ganjifa: 32 cards each; the mir of red gold opens by day, of white gold by night', () => {
  for (const [v, su] of [['day', 3], ['night', 6]]) {
    GJG.setVariant(v); GJG.init();
    assert.ok(GJG.hands.every(h => h.length === 32));
    assert.ok(GJG.hands[GJG.opener].includes(gj(su, 11)));
    assert.equal(GJG.toMove, GJG.opener); assert.equal(GJG.need, 'open');
    assert.ok(GJG.legal(GJG.opener === 0 ? 0 : 1).every(m => m.kind === 'open' && m.card !== gj(su, 11)));
  }
  GJG.setVariant('day');
});
test('Ganjifa: the numerals run backwards in the weak suits; the hukm is the best card still unplayed', () => {
  assert.ok(GJG.power(gj(0, 9)) > GJG.power(gj(0, 0)), 'slaves: ten above one');
  assert.ok(GJG.power(gj(3, 0)) > GJG.power(gj(3, 9)), 'red gold: one above ten');
  assert.ok(GJG.power(gj(5, 11)) > GJG.power(gj(5, 10)) && GJG.power(gj(5, 10)) > GJG.power(gj(5, 0)), 'mir, wazir, then the numerals');
  GJG.init(); GJG.played = [gj(4, 11), gj(4, 10)];
  assert.equal(GJG.hukm(4), gj(4, 0), 'harps: with mir and wazir gone, the one');
  GJG.played = [gj(0, 11)]; assert.equal(GJG.hukm(0), gj(0, 10));
});
test('Ganjifa: the opening trick of six, then a hukm led, or the hand shuffled and the lead drawn', () => {
  GJG.init();
  const o = GJG.opener, pl = s => (s === 0 ? 0 : 1), mir = gj(3, 11);
  const extra = GJG.hands[o].find(c => c !== mir);
  GJG.apply({ pl: pl(o), seat: o, kind: 'open', card: extra });
  for (let k = 0; k < 4; k++) { const s = GJG.toMove; assert.notEqual(s, o); GJG.apply({ pl: pl(s), seat: s, kind: 'throw', card: GJG.hands[s][0] }); }
  assert.equal(GJG.tricks[o], 1); assert.equal(GJG.lastTrick.cards.length, 6); assert.equal(GJG.toMove, o); assert.equal(GJG.need, 'play');
  assert.ok(GJG.hands.every(h => h.length === 30));
  // A leader with hukms must lead one of them. (Forget the opening trick's cards: by chance it can hold the slaves' mir,
  // and then the mir is no longer the hukm of its suit.)
  GJG.played = [];
  GJG.hands[o] = [gj(0, 11), gj(1, 2)]; let ms = GJG.legal(pl(o));
  assert.deepEqual(ms.map(m => m.card), [gj(0, 11)]);
  // With none, a single choice: the hand shuffled, and a card drawn from it.
  GJG.hands[o] = [gj(0, 2), gj(1, 2)]; ms = GJG.legal(pl(o));
  assert.equal(ms.length, 1); assert.equal(ms[0].kind, 'blind');
  const r = GJG.apply(ms[0]);
  assert.ok([gj(0, 2), gj(1, 2)].includes(r.moveFacts.card)); assert.equal(GJG.trick[0].card, r.moveFacts.card);
  assert.match(r.note, /no hukm/);
});
test('Ganjifa: beat the winning card if you can; otherwise play anything', () => {
  GJG.init(); GJG.need = 'play'; GJG.hands = [[gj(0, 5)], [gj(0, 7), gj(0, 3), gj(2, 0)], [gj(1, 1)]];
  GJG.trick = [{ seat: 0, card: gj(0, 5) }]; GJG.toMove = 1;
  assert.deepEqual(GJG.legal(1).map(m => m.card), [gj(0, 7)], 'only the higher slave');
  GJG.trick = [{ seat: 0, card: gj(0, 9) }];
  assert.equal(GJG.legal(1).length, 3, 'nothing beats the ten: any card');
});
test('Ganjifa: each pays every player with more tricks the difference', () => {
  GJG.init(); GJG.tricks = [15, 10, 6]; GJG.endDeal([]);
  assert.deepEqual(GJG.bank, [5 + 9, -5 + 4, -9 - 4]);
});
test('Ganjifa: Scribes play four deals to an end', { timeout: 120000 }, () => {
  for (const lv of ['gentle', 'fair']) {
    rules.setLevel(lv); GJG.init(); let t = 0;
    while (!GJG.over && t++ < 2000) { const pl = GJG.passTurn(); for (const m of GJG.aiPlan(pl)) { assert.ok(GJG.legal(pl).some(x => x.kind === m.kind && x.card === m.card), `${lv}: legal`); GJG.apply(m); } }
    assert.ok(GJG.over && GJG.deals === 4);
  }
  rules.setLevel('fair');
});

/* --------------------------------------------------------------- Zohn Ahl */
const ZAG = rules.zohnahl;
const zaRoll = f => { const was = Math.random; const q = f.slice(); Math.random = () => (q.shift() ? 0.2 : 0.8); try { return ZAG.roll(); } finally { Math.random = was; } };
test('Zohn Ahl: the staves count, the sahe and the throws again', () => {
  const t = f => { const r = zaRoll(f); return [r.value, r.again]; };
  assert.deepEqual(t([0, 0, 0, 0]), [10, true], 'no flat side: 10, and again');
  assert.deepEqual(t([1, 0, 0, 0]), [1, false]); assert.deepEqual(t([1, 1, 0, 0]), [2, false]); assert.deepEqual(t([1, 1, 1, 0]), [3, false]);
  assert.deepEqual(t([0, 0, 0, 1]), [1, true], 'the sahe alone: 1 and again'); assert.deepEqual(t([1, 0, 0, 1]), [2, false]);
  assert.deepEqual(t([1, 1, 0, 1]), [3, true]); assert.deepEqual(t([1, 1, 1, 1]), [6, true], 'all four: 6 and again');
});
test('Zohn Ahl: falling into the creek, whipping, and going right round', () => {
  ZAG.setVariant('4'); ZAG.init();
  const go = (pl, value) => { const m = ZAG.legal(pl, value, { faces: [0, 0, 0, 0], value, again: false })[0]; ZAG.apply(m); return m; };
  ZAG.pos = [[17], [1]]; go(0, 3);
  assert.equal(ZAG.pos[0][0], 1, 'the 20th stone: back to the start'); assert.deepEqual(ZAG.cnt, [3, 5]);
  ZAG.init(); ZAG.pos = [[37], [1]]; go(0, 3); assert.equal(ZAG.pos[0][0], 1, 'the 40th too'); assert.deepEqual(ZAG.cnt, [3, 5]);
  ZAG.init(); ZAG.pos = [[5], [30]]; go(0, 6); // red's 11th stone is blue's 30th
  assert.equal(ZAG.pos[1][0], 1, 'whipped back'); assert.deepEqual(ZAG.cnt, [5, 3]); assert.equal(ZAG.pos[0][0], 11);
  ZAG.init(); ZAG.pos = [[36], [5]]; go(0, 10); assert.equal(ZAG.pos[0][0], 6, 'round and on'); assert.deepEqual(ZAG.cnt, [5, 3]);
  ZAG.init(); ZAG.pos = [[3], [19]]; go(1, 1); assert.equal(ZAG.pos[1][0], 1); assert.deepEqual(ZAG.cnt, [5, 3], 'blue falls in at its own 20th');
});
test('Zohn Ahl: the side that wins every counter wins', () => {
  ZAG.setVariant('4'); ZAG.init(); ZAG.cnt = [7, 1]; ZAG.pos = [[5], [30]];
  ZAG.apply(ZAG.legal(0, 6, { faces: [0, 0, 0, 0], value: 6, again: false })[0]);
  assert.ok(ZAG.done(0)); assert.equal(ZAG.final().winner, 0);
  ZAG.setVariant('8'); ZAG.init(); assert.deepEqual(ZAG.cnt, [8, 8]); ZAG.setVariant('4');
});

/* ------------------------------------------------------------------ Puluc */
const PU = rules.puluc;
const puRoll = f => { const was = Math.random; const q = f.slice(); Math.random = () => (q.shift() ? 0.2 : 0.8); try { return PU.roll(); } finally { Math.random = was; } };
const puGo = (pl, value, pick = m => true) => { const m = PU.legal(pl, value).find(pick); assert.ok(m, `no such move for ${pl} at ${value}`); PU.apply(m); return m; };
test('Puluc: four kernels, count the black sides; none counts 5', () => {
  assert.equal(puRoll([1, 0, 0, 0]).value, 1); assert.equal(puRoll([1, 1, 0, 1]).value, 3); assert.equal(puRoll([1, 1, 1, 1]).value, 4);
  assert.equal(puRoll([0, 0, 0, 0]).value, 5);
});
test('Puluc: pieces enter from each end and may not land on their own', () => {
  PU.init();
  assert.deepEqual(puGo(0, 3).to, 3, 'yours from the left'); assert.deepEqual(puGo(1, 2).to, 8, 'the Scribe\'s from the right');
  assert.ok(!PU.legal(0, 3).some(m => m.kind === 'enter'), 'not onto your own piece');
  assert.ok(PU.legal(0, 3).some(m => m.kind === 'move' && m.to === 6));
});
test('Puluc: a capture builds a tower that turns for home, and home kills the prisoners', () => {
  PU.init(); puGo(0, 3); puGo(1, 4); // yours on 3, the Scribe's on 6
  const m = puGo(0, 3, x => x.kind === 'move'); assert.equal(m.cap, 1);
  const s = PU.stackAt(6); assert.deepEqual(s.pcs, [5, 0]); assert.ok(s.home, 'turns for home'); assert.equal(PU.owner(s), 0);
  assert.ok(PU.legal(0, 4).some(x => x.kind === 'move' && x.from === 6 && x.to === 2), 'heads back left');
  PU.stackAt(6).pos = 2; // carried most of the way back
  const h = puGo(0, 2, x => x.kind === 'home'); assert.equal(h.to, 0);
  assert.equal(PU.pc[5].at, 'dead'); assert.equal(PU.pc[0].at, 'house'); assert.deepEqual(PU.killed, [1, 0]);
});
test('Puluc: the enemy can take a whole tower, and frees its own when it gets home', () => {
  PU.init(); PU.pc[0].at = 'board'; PU.pc[5].at = 'board'; PU.st.push({ pos: 6, pcs: [5, 0], home: true }); // your tower, holding a Scribe's piece
  puGo(1, 4); // the Scribe enters on 6 and takes it
  const s = PU.stackAt(6); assert.deepEqual(s.pcs, [5, 0, 6]); assert.equal(PU.owner(s), 1);
  puGo(1, 5, x => x.from === 6); // 6 + 5 to the right: home at the Scribe's end
  assert.equal(PU.pc[0].at, 'dead', 'your stone dies'); assert.equal(PU.pc[5].at, 'house', 'the Scribe\'s own goes free'); assert.deepEqual(PU.killed, [0, 1]);
});
test('Puluc: a piece that runs off the far end goes home to come out again', () => {
  PU.init(); PU.pc[0].at = 'board'; PU.st.push({ pos: 8, pcs: [0], home: false });
  const m = puGo(0, 2, x => x.kind === 'off'); assert.equal(m.to, 10); assert.equal(PU.pc[0].at, 'house'); assert.equal(PU.st.length, 0);
});
test('Puluc: when your last piece is taken prisoner the game ends at once', () => {
  PU.init(); for (let k = 1; k < 5; k++) PU.pc[k].at = 'dead'; // you have one piece left, out on 3
  PU.pc[0].at = 'board'; PU.st.push({ pos: 3, pcs: [0], home: false });
  PU.pc[5].at = 'board'; PU.st.push({ pos: 5, pcs: [5], home: false }); // a Scribe's piece two spaces away
  puGo(1, 2, x => x.from === 5 && x.to === 3);
  assert.ok(PU.done(), 'no dragging it home first'); assert.equal(PU.final().winner, 1);
  assert.match(PU.final().text, /prisoner/);
  // But not while you still have a piece in your house to come out with.
  PU.init(); for (let k = 2; k < 5; k++) PU.pc[k].at = 'dead';
  PU.pc[0].at = 'board'; PU.st.push({ pos: 3, pcs: [0], home: false }); PU.pc[5].at = 'board'; PU.st.push({ pos: 5, pcs: [5], home: false });
  puGo(1, 2, x => x.from === 5 && x.to === 3); assert.ok(!PU.done());
});
test('Puluc: killing all five wins; 300 Scribe-against-Scribe games finish', () => {
  PU.init(); for (let k = 5; k < 10; k++) PU.pc[k].at = 'dead'; PU.pc[9].at = 'board'; PU.pc[0].at = 'board'; PU.st.push({ pos: 2, pcs: [9, 0], home: true });
  puGo(0, 2, x => x.kind === 'home'); assert.equal(PU.final().winner, 0);
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl);
    for (let g = 0; g < 100; g++) {
      PU.init(); let pl = 0;
      while (!PU.done()) {
        const r = PU.roll(), ms = PU.legal(pl, r.value);
        if (ms.length) PU.apply(PU.aiPlan(pl, ms)[0]);
        const pos = PU.st.map(s => s.pos); assert.equal(new Set(pos).size, pos.length, 'one stack to a space');
        pl = 1 - pl;
      }
    }
  }
  rules.setLevel('fair');
});

/* ------------------------------------------------------------------ Salvo */
const SV = rules.salvo;
// A fleet from its ships' squares, ship by ship in the engine's order.
const svFleet = (pl, ships) => ships.flat().map(q => 1000 + 100 * pl + q);
const SV_A = [[0, 1, 2, 3], [20, 21, 22], [24, 25, 26], [40, 41], [43, 44], [46, 47], [60, 61], [80], [99]];
test('Salvo: a fleet of nine ships, straight, whole and never touching', () => {
  for (let k = 0; k < 200; k++) assert.ok(SV.fleetOk(0, SV.arrange(0)));
  assert.ok(SV.fleetOk(0, svFleet(0, SV_A)));
  const bent = SV_A.map(s => s.slice()); bent[0] = [0, 1, 2, 12]; assert.ok(!SV.fleetOk(0, svFleet(0, bent)), 'a bent battleship');
  const touch = SV_A.map(s => s.slice()); touch[7] = [11]; assert.ok(!SV.fleetOk(0, svFleet(0, touch)), 'a submarine touching two ships');
  const corner = SV_A.map(s => s.slice()); corner[8] = [62]; assert.ok(!SV.fleetOk(0, svFleet(0, corner)), 'touching at a corner');
});
test('Salvo: set out, ready, then a salvo of one shot for each ship afloat', () => {
  SV.init();
  assert.deepEqual(SV.legal(0).map(m => m.kind), ['shuffle', 'ready']);
  SV.apply({ pl: 0, kind: 'shuffle', layout: svFleet(0, SV_A) }); assert.deepEqual(SV.fleet[0], svFleet(0, SV_A));
  SV.apply({ pl: 0, kind: 'ready' }); assert.equal(SV.toMove, 1); assert.deepEqual(SV.legal(0), []);
  SV.fleet[1] = svFleet(1, SV_A); SV.apply({ pl: 1, kind: 'ready' });
  assert.equal(SV.stage, 'fire'); assert.equal(SV.toMove, 0); assert.equal(SV.left, 9); assert.equal(SV.legal(0).length, 100);
  assert.match(SV.apply({ pl: 0, kind: 'shot', q: 50 }).note, /J?A?.*miss/);
  assert.match(SV.apply({ pl: 0, kind: 'shot', q: 80 }).note, /sunk/, 'a submarine sinks at one hit');
  assert.match(SV.apply({ pl: 0, kind: 'shot', q: 0 }).note, /hit on the Scribe's battleship/);
  assert.ok(!SV.legal(0).some(m => m.q === 0), 'no square twice'); assert.equal(SV.left, 6);
  for (const q of [5, 6, 7, 8, 9, 10]) SV.apply({ pl: 0, kind: 'shot', q });
  assert.equal(SV.toMove, 1); assert.equal(SV.left, 9, 'the Scribe fires nine: it had nine afloat when the round began');
  for (let q = 90; q < 99; q++) SV.apply({ pl: 1, kind: 'shot', q });
  assert.equal(SV.toMove, 0); assert.equal(SV.left, 9, 'you lost nothing: nine shots'); assert.deepEqual(SV.round, [9, 8], 'the Scribe, a submarine down, will fire eight');
});
test('Salvo: the second player fires the round out; both sunk in one round is a draw', () => {
  const ready = () => { SV.init(); SV.fleet = [svFleet(0, SV_A), svFleet(1, SV_A)]; SV.apply({ pl: 0, kind: 'ready' }); SV.apply({ pl: 1, kind: 'ready' }); };
  const cells = SV_A.flat(), other = Array.from({ length: 100 }, (_, q) => q).filter(q => !cells.includes(q));
  ready(); SV.shots[0] = cells.slice(1).map(q => ({ q, hit: 1, ship: 0, sunk: 0 })); SV.wrecks[1] = SV_A.slice(1).map((c, k) => ({ ship: k + 1, cells: c }));
  SV.shots[1] = cells.slice(1).map(q => ({ q, hit: 1, ship: 0, sunk: 0 })); SV.wrecks[0] = SV_A.slice(1).map((c, k) => ({ ship: k + 1, cells: c }));
  SV.round = [1, 1]; SV.left = 1;
  SV.apply({ pl: 0, kind: 'shot', q: 0 }); assert.ok(!SV.over, 'not yet: the Scribe fires the round out'); assert.equal(SV.toMove, 1); assert.equal(SV.left, 1);
  SV.apply({ pl: 1, kind: 'shot', q: 0 }); assert.equal(SV.over.winner, -1);
  ready(); SV.shots[0] = cells.slice(1).map(q => ({ q, hit: 1, ship: 0, sunk: 0 })); SV.wrecks[1] = SV_A.slice(1).map((c, k) => ({ ship: k + 1, cells: c }));
  SV.round = [1, 1]; SV.left = 1; SV.apply({ pl: 0, kind: 'shot', q: 0 }); SV.apply({ pl: 1, kind: 'shot', q: other[0] });
  assert.equal(SV.over.winner, 0);
});
test('Salvo: every Scribe finishes, follows up its hits, and Sharp beats Gentle', () => {
  const play = (lvl0, lvl1) => { SV.init(); while (!SV.over) { const pl = SV.toMove; rules.setLevel(pl ? lvl1 : lvl0); const [m] = SV.aiPlan(pl); SV.apply(m); } return SV.over.winner; };
  // Sharp wins about 64 games in 100 (575 of 900, measured). Play until it is twenty games ahead: that takes about seventy
  // games, and with up to 300 to do it in, chance alone hardly ever fails it (55 of 100 failed about once in forty runs).
  let ahead = 0, g = 0; for (; g < 300 && ahead < 20; g++) { const s = g % 2, w = play(s ? 'gentle' : 'sharp', s ? 'sharp' : 'gentle'); ahead += w === s ? 1 : -1; }
  assert.ok(ahead >= 20, `Sharp was only ${ahead} ahead after ${g} games`);
  // After a hit not yet sunk, the next shot is beside it.
  SV.init(); SV.fleet = [svFleet(0, SV_A), svFleet(1, SV_A)]; SV.apply({ pl: 0, kind: 'ready' }); SV.apply({ pl: 1, kind: 'ready' });
  for (const lvl of ['gentle', 'fair', 'sharp']) { rules.setLevel(lvl); const was = SV.shots[0]; SV.shots[0] = [{ q: 44, hit: 1, ship: 4, sunk: 0 }]; assert.ok([43, 45, 34, 54].includes(SV.aim(0)), lvl); SV.shots[0] = was; }
  rules.setLevel('fair');
});

/* ------------------------------------------------------------------ Poker */
const PK = rules.poker;
const pkc = (v, s) => s * 13 + (v === 14 ? 0 : v - 1); // a card by its value (2-14, the ace 14) and suit
test('Poker: the hands rank in order, with the ace high or low in a straight', () => {
  const H = [
    [[14, 0], [13, 1], [9, 2], [7, 3], [4, 0]], // ace high
    [[2, 0], [2, 1], [9, 2], [7, 3], [4, 0]], // a pair
    [[2, 0], [2, 1], [4, 2], [4, 3], [9, 0]], // two pairs
    [[2, 0], [2, 1], [2, 2], [4, 3], [9, 0]], // threes
    [[14, 0], [2, 1], [3, 2], [4, 3], [5, 0]], // a straight to the five
    [[6, 0], [7, 1], [8, 2], [9, 3], [10, 0]], // a straight to the ten
    [[2, 1], [7, 1], [9, 1], [11, 1], [4, 1]], // a flush
    [[3, 0], [3, 1], [3, 2], [2, 3], [2, 0]], // a full house
    [[5, 0], [5, 1], [5, 2], [5, 3], [2, 0]], // fours
    [[10, 2], [11, 2], [12, 2], [13, 2], [14, 2]], // a royal flush
  ].map(h => h.map(([v, s]) => pkc(v, s)));
  for (let k = 1; k < H.length; k++) assert.ok(PK.score(H[k]) > PK.score(H[k - 1]), `${PK.say(H[k])} beats ${PK.say(H[k - 1])}`);
  assert.equal(PK.say(H[4]), 'a straight to the five'); assert.equal(PK.say(H[7]), 'a full house, threes on twos'); assert.equal(PK.say(H[9]), 'a royal flush');
  const a = [[8, 0], [8, 1], [4, 2], [4, 3], [13, 0]].map(([v, s]) => pkc(v, s)), b = [[8, 2], [8, 3], [4, 0], [4, 1], [12, 0]].map(([v, s]) => pkc(v, s));
  assert.ok(PK.score(a) > PK.score(b), 'the odd card breaks a tie'); assert.equal(PK.score(a.slice(0, 4).concat(pkc(13, 2))), PK.score(a), 'suits are equal');
});
test('Poker: what the Scribe keeps at the draw', () => {
  const k = h => PK.keep(h.map(([v, s]) => pkc(v, s))).map(c => c % 13).sort((x, y) => x - y);
  assert.equal(PK.keep([[6, 0], [7, 1], [8, 2], [9, 3], [10, 0]].map(([v, s]) => pkc(v, s))).length, 5, 'a straight stands pat');
  assert.deepEqual(k([[9, 0], [9, 1], [2, 2], [5, 3], [13, 0]]), [8, 8], 'a pair keeps the pair');
  assert.equal(k([[2, 1], [7, 1], [9, 1], [11, 1], [4, 0]]).length, 4, 'four to a flush');
  assert.equal(k([[5, 0], [6, 1], [7, 2], [8, 3], [13, 0]]).length, 4, 'four in a row, open at both ends');
  assert.deepEqual(k([[2, 0], [6, 1], [9, 2], [11, 3], [14, 1]]), [0, 10], 'nothing: the ace and the jack');
});
test('Poker: antes, a bet, a call and a raise; one player left takes the pot unseen', () => {
  PK.seats = 3; PK.init();
  assert.deepEqual(PK.purse, [49, 49, 49]); assert.equal(PK.pot, 3); assert.equal(PK.hands[0].length, 5);
  const s0 = PK.toMove; assert.equal(s0, (PK.dealer + 1) % 3, 'the dealer\'s left speaks first');
  const act = kind => { const s = PK.toMove, m = PK.legal(PK.people ? s : s === 0 ? 0 : 1).find(x => x.kind === kind); assert.ok(m, `${kind} for seat ${s}`); return PK.apply(m); };
  act('bet'); assert.equal(PK.toCall, 2);
  act('raise'); assert.equal(PK.toCall, 4); assert.equal(PK.raises, 2);
  act('fold'); act('fold');
  assert.equal(PK.stage, 'next'); assert.equal(PK.pot, 0); assert.equal(PK.purse.reduce((a, b) => a + b, 0), 150);
  assert.equal(Math.max(...PK.purse), 49 + 3 + 2, 'the raiser takes the antes and the bet'); assert.deepEqual(PK.shown, []);
});
test('Poker: the draw, the second round in 4s, and a showdown with a side pot', () => {
  PK.seats = 3; PK.init();
  // Rig it: seat a all in for 5, seats b and c with more.
  const [a, b, c] = PK.order();
  PK.hands[a] = [[14, 0], [14, 1], [14, 2], [3, 0], [5, 1]].map(([v, s]) => pkc(v, s)); // three aces
  PK.hands[b] = [[13, 0], [13, 1], [13, 2], [3, 1], [5, 2]].map(([v, s]) => pkc(v, s)); // three kings
  PK.hands[c] = [[2, 0], [7, 1], [9, 2], [11, 3], [4, 3]].map(([v, s]) => pkc(v, s));
  const used = new Set(PK.hands.flat()); PK.stock = Array.from({ length: 52 }, (_, i) => i).filter(x => !used.has(x));
  PK.purse[a] = 4; // five in all with the ante
  const act = (kind, cards) => { const s = PK.toMove, pl = s === 0 ? 0 : 1, m = PK.legal(pl).find(x => x.kind === kind); assert.ok(m, `${kind} for seat ${s} at ${PK.stage}`); if (cards) m.cards = cards; return PK.apply(m); };
  act('bet'); act('call'); act('call'); // a bets 2; b and c call
  assert.equal(PK.stage, 'draw');
  act('draw', []); act('draw', []); act('draw', PK.hands[c].slice(0, 3)); assert.equal(PK.hands[c].length, 5); assert.equal(PK.drew[c], 3);
  assert.equal(PK.stage, 'bet2'); assert.equal(PK.size, 4);
  act('bet'); // a bets the 2 left: all in
  assert.equal(PK.purse[a], 0);
  act('raise'); act('call');
  assert.equal(PK.stage, 'next');
  assert.equal(PK.purse.reduce((x, y) => x + y, 0), 150 - 45, 'no chip lost (a had 45 fewer to start)');
  assert.equal(PK.purse[b], 49 - 8 + 8, 'three kings take the side pot: four from c and their own four back');
  assert.equal(PK.purse[a], 15, 'three aces win the main pot: five from each');
  assert.ok(PK.shown.includes(a) && PK.shown.includes(b));
});
test('Poker: every Scribe plays a whole game, the chips always add up, and Fair beats Gentle', () => {
  for (const n of [3, 4, 6]) {
    rules.setLevel('gentle'); PK.seats = n; PK.init(); let guard = 0;
    while (!PK.over && guard++ < 5000) {
      for (const m of PK.aiPlan()) PK.apply(m);
      assert.equal(PK.purse.reduce((a, b) => a + b, 0) + PK.pot, 50 * n);
    }
    assert.ok(PK.over, `${n} players finish`);
  }
  let fair = 0;
  for (let g = 0; g < 16; g++) {
    PK.seats = 3; PK.init(); const hero = g % 3;
    while (!PK.over) { rules.setLevel(PK.toMove === hero && PK.stage !== 'next' ? 'fair' : 'gentle'); for (const m of PK.aiPlan()) PK.apply(m); }
    fair += PK.purse[hero];
  }
  assert.ok(fair / 16 > 50, `Fair ends with ${fair / 16} chips on average against two Gentle Scribes`);
  rules.setLevel('fair'); PK.seats = 4;
});

/* ------------------------------------------------ The rules under Options */
test('Salvo, with Finish the round off: the first to sink the whole fleet wins at once', () => {
  SV.setToggle('round', false);
  SV.init(); SV.fleet = [svFleet(0, SV_A), svFleet(1, SV_A)]; SV.apply({ pl: 0, kind: 'ready' }); SV.apply({ pl: 1, kind: 'ready' });
  const cells = SV_A.flat();
  SV.shots[0] = cells.slice(1).map(q => ({ q, hit: 1, ship: 0, sunk: 0 })); SV.wrecks[1] = SV_A.slice(1).map((c, k) => ({ ship: k + 1, cells: c })); SV.left = 1;
  SV.apply({ pl: 0, kind: 'shot', q: 0 }); assert.equal(SV.over.winner, 0, 'no last salvo for the Scribe');
  SV.init(); SV.fleet = [svFleet(0, SV_A), svFleet(1, SV_A)]; SV.apply({ pl: 0, kind: 'ready' }); SV.apply({ pl: 1, kind: 'ready' });
  SV.apply({ pl: 0, kind: 'shot', q: 80 }); for (const q of [50, 51, 52, 53, 54, 55, 56, 57]) SV.apply({ pl: 0, kind: 'shot', q });
  assert.equal(SV.toMove, 1); assert.equal(SV.left, 8, 'a submarine down already counts: eight shots');
  SV.setToggle('round', true);
});
test('Poker, with Draw up to five and Bets of 5 and 10', () => {
  PK.setToggle('draw5', true); PK.setToggle('big', true); PK.seats = 3; PK.init();
  const act = kind => { const s = PK.toMove, m = PK.legal(s === 0 ? 0 : 1).find(x => x.kind === kind); assert.ok(m, kind); return PK.apply(m); };
  act('bet'); assert.equal(PK.toCall, 5, 'a bet of 5 before the draw');
  act('call'); act('call'); assert.equal(PK.stage, 'draw');
  const s = PK.toMove, pl = s === 0 ? 0 : 1;
  for (const c of PK.hands[s]) PK.apply(PK.legal(pl).find(m => m.kind === 'mark' && m.card === c));
  assert.equal(PK.marked.length, 5, 'all five may be thrown'); PK.apply(PK.legal(pl).find(m => m.kind === 'draw')); assert.equal(PK.drew[s], 5); assert.equal(PK.hands[s].length, 5);
  while (PK.stage === 'draw') PK.apply(PK.aiPlan().at(-1));
  act('bet'); assert.equal(PK.toCall, 10, 'and 10 after it');
  assert.deepEqual(PK.keep([[2, 0], [6, 1], [9, 2], [11, 3], [14, 1]].map(([v, su]) => pkc(v, su))).length, 2);
  assert.equal(rules.poker.keep([[2, 0], [6, 1], [9, 2], [11, 3], [14, 1]].map(([v, su]) => pkc(v, su)), 5).length, 1, 'up to five: an ace alone is kept');
  PK.setToggle('draw5', false); PK.setToggle('big', false); PK.seats = 4;
});
test('Puluc, with Free your own from a tower: the part above your stone moves on and leaves it free', () => {
  PU.setToggle('rescue', true); PU.init();
  // Your tower on 4: a Scribe's stone (5) at the bottom, yours (0) on it, a Scribe's (6) that took them, and yours (1) on top.
  for (const k of [0, 1, 5, 6]) PU.pc[k].at = 'board'; PU.st.push({ pos: 4, pcs: [5, 0, 6, 1], home: true });
  const m = PU.legal(0, 2).find(x => x.kind === 'split'); assert.ok(m); assert.equal(m.piece, 6); assert.equal(m.to, 2);
  const res = PU.apply(m); assert.match(res.note, /free one of your stones/);
  assert.deepEqual(PU.stackAt(4).pcs, [5, 0], 'your stone stays, free, on its prisoner'); assert.equal(PU.owner(PU.stackAt(4)), 0);
  assert.deepEqual(PU.stackAt(2).pcs, [6, 1], 'the rest goes on toward your house');
  PU.setToggle('rescue', false); PU.init(); for (const k of [0, 1, 5, 6]) PU.pc[k].at = 'board'; PU.st.push({ pos: 4, pcs: [5, 0, 6, 1], home: true });
  assert.ok(!PU.legal(0, 2).some(x => x.kind === 'split'), 'off by default');
});

/* ------------------------------------------------------------------ Mehen */
const MEH = rules.mehen;
const mehGo = (pl, value, pick = m => true) => { const m = MEH.legal(pl, value).find(pick); assert.ok(m, `no such move for ${pl} at ${value}`); MEH.apply(m); return m; };
test('Mehen: marbles come on at the tail and run to the head, one piece to a space', () => {
  MEH.setVariant('4'); MEH.init();
  assert.equal(MEH.N, 4); assert.deepEqual(MEH.legal(0, 3).map(m => [m.kind, m.to]), [['enter', 3]], 'the waiting marbles are all alike');
  mehGo(0, 3); mehGo(1, 5);
  assert.ok(!MEH.legal(0, 3).some(m => m.kind === 'enter'), 'not onto your own marble');
  assert.ok(!MEH.legal(0, 2).some(m => m.kind === 'move' && m.to === 5), 'nor onto the Scribe\'s');
  assert.ok(MEH.legal(0, 4).some(m => m.kind === 'move' && m.from === 3 && m.to === 7), 'but it may jump over it');
});
test('Mehen: the head needs no exact throw, and the first marble home wakes its lion', () => {
  MEH.init(); MEH.pos[0][0] = 30;
  const m = mehGo(0, 5, x => x.from === 30); assert.equal(m.kind, 'home'); assert.equal(MEH.pos[0][0], 32);
  assert.deepEqual(MEH.lion[0], { at: 32, dir: -1 }, 'your lion wakes in the head, facing the tail'); assert.equal(MEH.lion[1], null);
  MEH.pos[0][1] = 29; mehGo(0, 3, x => x.from === 29); assert.deepEqual(MEH.lion[0], { at: 32, dir: -1 }, 'one lion only');
});
test('Mehen: a lion moves only to pounce, unless no marble can move, and turns at each end', () => {
  MEH.init(); MEH.lion[0] = { at: 32, dir: -1 }; MEH.pos[0] = [32, 0, 0, 0]; MEH.pos[1][0] = 29;
  assert.ok(!MEH.legal(0, 2).some(m => m.kind === 'lion'), 'no pounce, and marbles can move');
  const m = mehGo(0, 3, x => x.kind === 'lion'); assert.equal(m.to, 29); assert.equal(MEH.pos[1][0], -1, 'eaten'); assert.deepEqual(MEH.eaten, [1, 0]);
  MEH.init(); MEH.lion[0] = { at: 3, dir: -1 }; MEH.pos[0] = [32, 32, 32, 32];
  const t = mehGo(0, 5, x => x.kind === 'lion'); assert.equal(t.to, 1); assert.deepEqual(MEH.lion[0], { at: 1, dir: 1 }, 'a throw past the tail ends there, and it turns');
  assert.deepEqual(MEH.steps({ kind: 'lion', pl: 0, to: 4 }), [2, 3, 4]);
  MEH.lion[0] = { at: 30, dir: 1 }; mehGo(0, 4, x => x.kind === 'lion'); assert.deepEqual(MEH.lion[0], { at: 32, dir: -1 });
  MEH.init(); MEH.lion[0] = { at: 32, dir: -1 }; MEH.lion[1] = { at: 30, dir: 1 }; MEH.pos[0] = [32, 32, 32, 32];
  assert.ok(!MEH.legal(0, 2).length, 'not onto the other lion');
});
test('Mehen: more marbles home wins when neither side has one to play; 300 Scribe-against-Scribe games finish', () => {
  MEH.init(); MEH.pos = [[32, 32, -1, 30], [32, -1, -1, -1]];
  mehGo(0, 2); assert.ok(MEH.done()); assert.equal(MEH.final().winner, 0); assert.match(MEH.final().text, /3 marbles home and the Scribe 1/);
  MEH.init(); MEH.pos = [[32, 32, -1, 30], [32, 32, -1, -1]]; mehGo(0, 2); assert.equal(MEH.final().winner, 0);
  MEH.init(); MEH.pos = [[32, 32, -1, -1], [32, 32, -1, 31]]; MEH.lion[0] = { at: 30, dir: 1 }; mehGo(0, 1, x => x.kind === 'lion'); assert.equal(MEH.final().winner, -1, 'the same number is a draw');
  for (const [lvl, v] of [['gentle', '4'], ['fair', '6'], ['sharp', '4']]) {
    rules.setLevel(lvl); MEH.setVariant(v);
    for (let g = 0; g < 100; g++) {
      MEH.init(); let pl = 0;
      while (!MEH.done()) {
        const r = MEH.roll(), ms = MEH.legal(pl, r.value);
        if (ms.length) MEH.apply(MEH.aiPlan(pl, ms)[0]);
        const on = MEH.pos.flat().filter(p => p > 0 && p < 32).concat(MEH.lion.filter(L => L && L.at < 32).map(L => L.at));
        assert.equal(new Set(on).size, on.length, 'one piece to a space');
        pl = 1 - pl;
      }
      assert.equal(MEH.home(0) + MEH.home(1) + MEH.eaten[0] + MEH.eaten[1], 2 * MEH.N);
    }
  }
  rules.setLevel('fair'); MEH.setVariant('4');
});

/* -------------------------------------------------------------- Surakarta */
const SURA = rules.surakarta;
const suAt = (r, c) => r * 6 + c;
test('Surakarta: twelve a side; a step goes one point any way to an empty point', () => {
  SURA.init();
  assert.equal(SURA.count(0), 12); assert.equal(SURA.count(1), 12);
  const ms = SURA.legal(0); assert.ok(ms.every(m => !m.caps), 'no captures at the start');
  assert.deepEqual(ms.filter(m => m.from === suAt(1, 0)).map(m => m.to).sort((a, b) => a - b), [suAt(2, 0), suAt(2, 1)]);
  assert.equal(ms.filter(m => m.from === suAt(1, 2)).length, 3, 'straight on and both diagonals');
});
test('Surakarta: a capture must go round a loop, and may not jump a piece', () => {
  SURA.init(); SURA.b.fill(0);
  SURA.b[suAt(1, 0)] = 1; SURA.b[suAt(1, 3)] = 2; SURA.b[suAt(1, 5)] = 1; // the same line of the inner circuit, no loop between; the long way round is blocked
  assert.ok(!SURA.legal(0).some(m => m.caps && m.to === suAt(1, 3)), 'no loop, no capture');
  SURA.b[suAt(1, 5)] = 0; assert.ok(SURA.legal(0).some(m => m.caps && m.from === suAt(1, 0) && m.to === suAt(1, 3)), 'but all the way round the circuit, it may');
  SURA.b[suAt(1, 3)] = 0; SURA.b[suAt(0, 4)] = 2; // round the near right-hand small loop onto column 4
  const m = SURA.legal(0).find(x => x.caps && x.to === suAt(0, 4)); assert.ok(m, 'round one loop');
  assert.deepEqual(m.route, [suAt(1, 1), suAt(1, 2), suAt(1, 3), suAt(1, 4), suAt(1, 5), -1, suAt(0, 4)]);
  SURA.b[suAt(1, 4)] = 2; // now a piece stands in the way, and is itself not behind a loop
  assert.ok(!SURA.legal(0).some(x => x.caps && x.to === suAt(0, 4)), 'blocked');
  SURA.b.fill(0); SURA.b[suAt(2, 0)] = 1; SURA.b[suAt(0, 3)] = 2; SURA.b[suAt(1, 0)] = 2; // the large loop for the outer circuit; the inner does not reach
  const o = SURA.legal(0).filter(x => x.caps).map(x => x.to); assert.ok(o.includes(suAt(0, 3))); assert.ok(!o.includes(suAt(1, 0)), 'a neighbour is not on its circuit');
  SURA.apply(SURA.legal(0).find(x => x.caps && x.to === suAt(0, 3))); assert.equal(SURA.b[suAt(0, 3)], 1); assert.equal(SURA.b[suAt(2, 0)], 0); assert.equal(SURA.count(1), 1);
});
test('Surakarta: a run may pass its own starting point; corner points are on no circuit', () => {
  SURA.init(); SURA.b.fill(0);
  SURA.b[suAt(1, 1)] = 1; SURA.b[suAt(4, 1)] = 2; // (1,1) is where row 1 crosses column 1: the long way round passes (1,1) again
  const m = SURA.legal(0).find(x => x.caps && x.to === suAt(4, 1)); assert.ok(m);
  SURA.b.fill(0); SURA.b[suAt(0, 0)] = 1; SURA.b[suAt(2, 2)] = 2;
  assert.ok(!SURA.legal(0).some(x => x.caps), 'a corner piece cannot capture'); assert.equal(SURA.runs(1, suAt(2, 2)).size, 0);
});
test('Surakarta: taking all twelve wins; forty quiet moves each call the game; the Scribe finishes games', () => {
  SURA.init(); SURA.b.fill(0); SURA.b[suAt(1, 0)] = 1; SURA.b[suAt(0, 4)] = 2;
  SURA.apply(SURA.legal(0).find(x => x.caps)); assert.equal(SURA.result(1).winner, 0);
  SURA.init(); SURA.b.fill(0); SURA.b[suAt(0, 0)] = 1; SURA.b[suAt(0, 5)] = 1; SURA.b[suAt(5, 5)] = 2; SURA.quiet = 79;
  SURA.apply(SURA.legal(0).find(x => !x.caps)); assert.equal(SURA.result(1).winner, 0); assert.match(SURA.result(1).text, /2 of your pieces against 1/);
  rules.setLevel('gentle');
  for (let g = 0; g < 4; g++) {
    SURA.init(); let pl = 0, n = 0;
    while (!SURA.result(pl) && n < 400) { for (const m of SURA.aiPlan(pl, 2)) SURA.apply(m); pl = 1 - pl; n++; }
    assert.ok(SURA.result(pl), 'the game ends');
  }
  rules.setLevel('fair');
});

/* ------------------------------------------------------------ Vingt-et-un */
const VTG = rules.vingtun;
// A deal with the cards stacked: after the stakes each seat is dealt the two cards listed (one round at a time,
// from the banker's left), and the pack then gives the draws in order.
const vtc = (rank, suit = 0) => suit * 13 + rank; // rank 0 the ace … 12 the king
function vtRig(hands, draws = []) {
  VTG.seats = 4; VTG.passOnNatural = true; VTG.init(); VTG.bank = 3; VTG.purse = [50, 50, 50, 50];
  VTG.dealNo = 0; VTG.deal();
  const deal = [0, 1].flatMap(k => VTG.order().map(s => hands[s][k]));
  VTG.stock = deal.concat(draws).reverse();
}
const vtDo = (kind, n) => { const s = VTG.toMove, m = VTG.legal(VTG.people ? s : s === 0 ? 0 : 1).find(x => x.kind === kind && (n === undefined || x.n === n)); assert.ok(m, `no ${kind} for seat ${s}`); return VTG.apply(m); };
test('Vingt-et-un: an ace counts 1 or 11, the court cards 10; a natural is an ace and a ten-card', () => {
  assert.equal(VTG.total([vtc(0), vtc(12)]), 21); assert.ok(VTG.natural([vtc(0), vtc(9)]));
  assert.equal(VTG.total([vtc(0), vtc(0, 1), vtc(8)]), 21, 'one ace as 11, the other as 1');
  assert.equal(VTG.total([vtc(0), vtc(8), vtc(9)]), 20); assert.ok(!VTG.natural([vtc(0), vtc(4), vtc(4, 1)]));
  assert.deepEqual(VTG.count([vtc(0), vtc(5)]), { t: 17, soft: true });
});
test('Vingt-et-un: stakes, then two cards; a punter over 21 pays at once; a tie stands off', () => {
  // Seats 0, 1, 2 punt (the banker is 3). You: 10 and 6; West 9 and 9; North 10 and 7. Bank: 10 and 8.
  vtRig([[vtc(9), vtc(5)], [vtc(8), vtc(8, 1)], [vtc(9, 2), vtc(6)], [vtc(9, 3), vtc(7, 3)]], [vtc(7, 1)]);
  assert.equal(VTG.stage, 'stake'); assert.equal(VTG.toMove, 0); assert.equal(VTG.legal(0).length, 5); assert.equal(VTG.hands[0].length, 0, 'stakes come first');
  vtDo('stake', 3); vtDo('stake', 2); vtDo('stake', 1);
  assert.equal(VTG.stage, 'play'); assert.equal(VTG.hands[0].length, 2);
  vtDo('draw'); assert.ok(VTG.bust[0]); assert.equal(VTG.purse[0], 47, 'over 21 with 24: pays 3 at once'); assert.equal(VTG.purse[3], 53);
  vtDo('stand'); vtDo('stand');
  assert.equal(VTG.stage, 'bank'); assert.ok(VTG.shown.includes(3));
  vtDo('stand'); // the bank sticks on 18: West's 18 stands off, North's 17 pays
  assert.equal(VTG.stage, 'next'); assert.deepEqual(VTG.purse, [47, 50, 49, 54]);
});
test('Vingt-et-un: the bank going over pays every punter still in', () => {
  vtRig([[vtc(9), vtc(7)], [vtc(8), vtc(8, 1)], [vtc(9, 2), vtc(6)], [vtc(9, 3), vtc(5, 3)]], [vtc(9, 1)]);
  vtDo('stake', 2); vtDo('stake', 2); vtDo('stake', 2);
  vtDo('stand'); vtDo('stand'); vtDo('stand');
  vtDo('draw'); // 16 and a ten
  assert.equal(VTG.stage, 'next'); assert.deepEqual(VTG.purse, [52, 52, 52, 44]);
});
test('Vingt-et-un: naturals are paid double, a banker\'s natural takes double, and the bank passes on a natural', () => {
  vtRig([[vtc(0), vtc(12)], [vtc(8), vtc(8, 1)], [vtc(9, 2), vtc(6)], [vtc(9, 3), vtc(5, 3)]]);
  vtDo('stake', 2); vtDo('stake', 1); vtDo('stake', 1);
  assert.equal(VTG.purse[0], 54, 'your natural is paid double'); assert.equal(VTG.nextBank, 0);
  vtDo('stand'); vtDo('stand'); vtDo('stand');
  assert.equal(VTG.stage, 'next'); assert.equal(VTG.bank, 0, 'you take the bank');
  vtRig([[vtc(0), vtc(12)], [vtc(8), vtc(8, 1)], [vtc(9, 2), vtc(6)], [vtc(0, 3), vtc(11, 3)]]);
  vtDo('stake', 2); vtDo('stake', 3); vtDo('stake', 1);
  assert.equal(VTG.stage, 'next', 'a banker\'s natural ends the deal'); assert.deepEqual(VTG.purse, [50, 44, 48, 58], 'your natural stands off; the others pay double');
  vtRig([[vtc(9), vtc(7)], [vtc(8), vtc(8, 1)], [vtc(9, 2), vtc(6)], [vtc(9, 3), vtc(7, 3)]]); VTG.passOnNatural = false;
  vtDo('stake', 1); vtDo('stake', 1); vtDo('stake', 1); vtDo('stand'); vtDo('stand'); vtDo('stand'); vtDo('stand');
  assert.equal(VTG.bank, 0, 'with the option off, the bank passes to the left'); VTG.passOnNatural = true;
});
test('Vingt-et-un: whole games between Scribes keep every chip and end after the deals', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl);
    for (const n of [3, 4, 6]) for (let g = 0; g < (lvl === 'sharp' ? 2 : 10); g++) {
      VTG.seats = n; VTG.init(); let guard = 0;
      while (!VTG.over && guard++ < 3000) {
        for (const m of VTG.aiPlan()) VTG.apply(m);
        assert.equal(VTG.purse.reduce((a, b) => a + b, 0), 50 * n);
        assert.ok(VTG.purse.every(p => p >= 0));
      }
      assert.ok(VTG.over, 'the game ends'); assert.ok(VTG.dealNo <= 12);
    }
  }
  rules.setLevel('fair'); VTG.seats = 4;
});

/* ------------------------------------------------------------------ Liubo */
const LBG = rules.liubo;
const lbGo = (pl, value, pick = () => true) => { const m = LBG.legal(pl, value).find(pick); assert.ok(m, `no such move for ${pl} at ${value}`); LBG.apply(m); return m; };
test('Liubo: pieces enter at their own T and run the ring; ordinary pieces never land on another', () => {
  LBG.setVariant('6'); LBG.init();
  assert.deepEqual(LBG.legal(0, 3).map(m => [m.kind, m.to]), [['enter', 2]], 'your T is the first station; pieces off the board are alike');
  assert.deepEqual(LBG.legal(1, 1).map(m => [m.kind, m.to]), [['enter', 8]], 'the Scribe enters at the opposite T');
  lbGo(0, 3); LBG.pc[1][0] = { at: 5, steps: 14, owl: false };
  assert.ok(!LBG.legal(0, 3).some(m => m.to === 5), 'an ordinary piece kills nothing');
  assert.ok(LBG.legal(0, 4).some(m => m.k === 0 && m.to === 6), 'but passes over');
});
test('Liubo: a piece that comes round to its own T is stood up as an owl, and owls fish on any T', () => {
  LBG.init(); LBG.pc[0][0] = { at: 14, steps: 15, owl: false };
  const m = lbGo(0, 5, x => x.k === 0); assert.equal(m.kind, 'rise'); assert.deepEqual(LBG.pc[0][0], { at: 0, steps: 17, owl: true }, 'a throw past its T ends there');
  assert.equal(LBG.tokens[0], 0, 'rising is not fishing');
  const f = lbGo(0, 4, x => x.k === 0); assert.ok(f.fish); assert.equal(LBG.pc[0][0].at, 4); assert.equal(LBG.tokens[0], 1);
  lbGo(0, 1, x => x.k === 0); assert.equal(LBG.tokens[0], 1, 'only on a T');
});
test('Liubo: an owl kills, but never on a T; six fish win', () => {
  LBG.init(); LBG.pc[0][0] = { at: 1, steps: 18, owl: true }; LBG.pc[1][0] = { at: 3, steps: 12, owl: true }; LBG.pc[1][1] = { at: 4, steps: 13, owl: false };
  const k = lbGo(0, 2, x => x.k === 0); assert.equal(k.kill, 0); assert.deepEqual(LBG.pc[1][0], { at: -1, steps: 0, owl: false }, 'killed, owl or not');
  assert.ok(!LBG.legal(0, 1).some(x => x.k === 0 && x.to === 4), 'safe on a T');
  LBG.init(); LBG.tokens[0] = 5; LBG.pc[0][0] = { at: 2, steps: 20, owl: true };
  lbGo(0, 2, x => x.k === 0); assert.ok(LBG.done()); assert.equal(LBG.final().winner, 0);
  LBG.setVariant('3'); LBG.init(); assert.equal(LBG.target, 3); LBG.setVariant('6');
});
test('Liubo: Scribe-against-Scribe games finish with one piece to a station', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl);
    for (let g = 0; g < (lvl === 'sharp' ? 6 : 40); g++) {
      LBG.init(); let pl = 0;
      while (!LBG.done()) {
        const r = LBG.roll(), ms = LBG.legal(pl, r.value);
        if (ms.length) LBG.apply(LBG.aiPlan(pl, ms)[0]);
        const on = LBG.pc.flat().filter(p => p.at >= 0).map(p => p.at);
        assert.equal(new Set(on).size, on.length);
        pl = 1 - pl;
      }
    }
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Peg Solitaire */
const PGG = rules.pegs;
test('Peg Solitaire: 33 holes and 37, one empty; a jump takes the peg jumped over', () => {
  PGG.setVariant('english'); PGG.init();
  assert.equal(PGG.left, 32); assert.equal(PGG.b.filter(v => v >= 0).length, 33); assert.equal(PGG.b[24], 0);
  const js = PGG.legal(0).filter(m => m.kind === 'jump');
  assert.deepEqual(js.map(m => [m.from, m.over, m.to]).sort(), [[10, 17, 24], [22, 23, 24], [26, 25, 24], [38, 31, 24]].sort(), 'four jumps into the centre');
  PGG.apply(js.find(m => m.from === 10)); assert.equal(PGG.b[10], 0); assert.equal(PGG.b[17], 0); assert.equal(PGG.b[24], 1); assert.equal(PGG.left, 31);
  PGG.setVariant('french'); PGG.init(); assert.equal(PGG.b.filter(v => v >= 0).length, 37); assert.equal(PGG.b[10], 0); assert.equal(PGG.left, 36);
});
test('Peg Solitaire: Hint solves both boards from the start, the English in the centre; the game ends when no jump is left', () => {
  for (const v of ['english', 'french']) {
    PGG.setVariant(v); PGG.init();
    while (!PGG.ended()) PGG.apply(PGG.aiPlan()[0]);
    assert.equal(PGG.left, 1, v); assert.equal(PGG.final().winner, 0);
    if (v === 'english') { assert.equal(PGG.b[24], 1); assert.match(PGG.final().title, /centre/); }
  }
  PGG.setVariant('english'); PGG.init(); PGG.b = PGG.b.map(x => (x >= 0 ? 0 : -1)); PGG.b[2] = 1; PGG.b[4] = 1; PGG.b[44] = 1;
  PGG.apply({ pl: 0, kind: 'giveup' }); assert.equal(PGG.final().winner, 1); assert.match(PGG.final().text, /3 pegs left/);
});
test('Peg Solitaire: from a position off the book, Hint still finds a way to one peg when there is one', () => {
  PGG.setVariant('english'); PGG.init();
  for (const [f, t] of [[22, 24], [9, 23], [24, 22], [37, 23]]) { const m = PGG.legal(0).find(x => x.from === f && x.to === t); assert.ok(m, `${f}-${t}`); PGG.apply(m); }
  const path = PGG.solve(PGG.b.slice(), false, 1e6); assert.ok(path && path.length === PGG.left - 1, 'this one can be solved');
  while (!PGG.ended()) PGG.apply(PGG.aiPlan()[0]);
  assert.equal(PGG.left, 1);
});

/* ---------------------------------------------------------- Liar's Dice (Dudo) */
const DDG = rules.dudo;
// Set every cup by hand: faces[s] are the faces under seat s's cup.
const ddSet = faces => { DDG.cups = faces.map((h, s) => h.map((f, k) => (s * 5 + k) * 6 + f - 1)); DDG.count = faces.map(h => h.length); };
test("Liar's Dice: ones are wild; the raises, and to ones and back by halving and doubling", () => {
  DDG.seats = 4; DDG.setToggle('wild', true); DDG.setToggle('exact', false); DDG.init(); DDG.toMove = 0;
  assert.equal(DDG.cups.length, 4); assert.ok(DDG.cups.every(h => h.length === 5));
  ddSet([[1, 1, 5, 5, 2], [5, 3, 3, 3, 3], [6, 6, 6, 6, 6], [2, 2, 4, 4, 1]]);
  assert.equal(DDG.tally(5), 6, 'three fives and three ones'); assert.equal(DDG.tally(1), 3, 'ones count only as themselves');
  const open = DDG.legal(0);
  assert.ok(!open.some(m => m.f === 1), 'no opening on ones'); assert.ok(!open.some(m => m.kind === 'dudo'), 'nothing to doubt yet');
  DDG.bid = { q: 4, f: 5, by: 3 };
  assert.equal(DDG.least(5), 5); assert.equal(DDG.least(6), 4); assert.equal(DDG.least(3), 5); assert.equal(DDG.least(1), 2, 'four fives: two ones');
  DDG.bid = { q: 3, f: 1, by: 3 };
  assert.equal(DDG.least(1), 4); assert.equal(DDG.least(2), 7, 'three ones: seven of a face');
  DDG.setToggle('wild', false); DDG.bid = { q: 4, f: 5, by: 3 };
  assert.equal(DDG.least(1), 5, 'ones plain: the lowest face'); assert.equal(DDG.tally(5), 3);
  DDG.setToggle('wild', true);
});
test("Liar's Dice: Dudo costs the bidder a die when the bid is short, the doubter when it stands; calza wins one back", () => {
  DDG.seats = 3; DDG.setToggle('wild', true); DDG.setToggle('exact', true); DDG.init();
  ddSet([[1, 5, 2, 2, 2], [5, 5, 3, 3, 3], [6, 6, 6, 6, 6]]); DDG.toMove = 0;
  DDG.apply({ pl: 0, seat: 0, kind: 'bid', q: 5, f: 5 }); assert.equal(DDG.toMove, 1);
  DDG.apply({ pl: 1, seat: 1, kind: 'dudo' });
  assert.equal(DDG.last.have, 4); assert.deepEqual(DDG.count, [4, 5, 5], 'four counted against five: the bidder loses one');
  assert.equal(DDG.toMove, 0, 'the loser starts the next round'); assert.ok(DDG.shown);
  DDG.apply({ pl: 0, kind: 'next' }); assert.equal(DDG.roundNo, 2); assert.deepEqual(DDG.cups.map(h => h.length), [4, 5, 5]); assert.ok(!DDG.shown);
  ddSet([[1, 5, 2, 2], [5, 5, 3, 3, 3], [6, 6, 6, 6, 6]]); DDG.toMove = 0;
  DDG.apply({ pl: 0, seat: 0, kind: 'bid', q: 4, f: 5 });
  DDG.apply({ pl: 1, seat: 1, kind: 'calza' });
  assert.deepEqual(DDG.count, [4, 5, 5], 'exactly four: the caller is right (and has five already)');
  DDG.apply({ pl: 0, kind: 'next' }); ddSet([[1, 5, 2, 2], [5, 5, 3, 3, 3], [6, 6, 6, 6, 6]]); DDG.toMove = 1;
  DDG.apply({ pl: 1, seat: 1, kind: 'bid', q: 3, f: 6 });
  DDG.apply({ pl: 1, seat: 2, kind: 'dudo' });
  assert.deepEqual(DDG.count, [4, 5, 4], 'five sixes stand against three: the doubter loses one');
  DDG.apply({ pl: 0, kind: 'next' }); ddSet([[1, 5, 2, 2], [5, 5, 3, 3, 3], [6, 6, 6, 6]]); DDG.toMove = 0;
  DDG.apply({ pl: 0, seat: 0, kind: 'bid', q: 2, f: 2 });
  DDG.apply({ pl: 1, seat: 1, kind: 'calza' });
  assert.deepEqual(DDG.count, [4, 4, 4], 'three twos, not two: calza wrong costs the caller a die');
});
test("Liar's Dice: the game plays out to the last player with dice, the Scribe at every level", () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); DDG.seats = 4; DDG.setToggle('exact', lvl === 'sharp'); DDG.init(); DDG.people = [true, true, true, true];
    let k = 0;
    while (!DDG.over && k++ < 5000) { const pl = DDG.passTurn(); const m = Object.assign({}, DDG.aiPlan()[0], { pl }); assert.ok(DDG.legal(pl).some(x => x.kind === m.kind && x.q === m.q && x.f === m.f), lvl); DDG.apply(m); }
    assert.ok(DDG.over, lvl); assert.equal(DDG.alive().length, 1); assert.deepEqual(DDG.over.seats, DDG.alive());
    delete DDG.people;
  }
  rules.setLevel('fair'); DDG.setToggle('exact', false);
});
test("Liar's Dice: against the Scribe, the game is over for you when your last die is lost", () => {
  DDG.seats = 3; DDG.init(); DDG.count = [1, 5, 5]; DDG.cups = [[0], [30, 31, 32, 33, 34], [60, 61, 62, 63, 64]]; DDG.toMove = 0;
  DDG.apply({ pl: 0, seat: 0, kind: 'bid', q: 10, f: 6 }); DDG.apply({ pl: 1, seat: 1, kind: 'dudo' });
  DDG.apply({ pl: 0, kind: 'next' });
  assert.equal(DDG.final().winner, 1); assert.equal(DDG.final().title, 'Out of dice');
});

/* ---------------------------------------------------------- Dara */
const DAG = rules.dara;
test('Dara: twelve each placed, never four in a row, threes while placing take nothing (or are barred, under Options)', () => {
  DAG.setToggle('nodrop', false); DAG.init();
  assert.equal(DAG.legal(0).length, 30);
  for (const i of [0, 1, 2]) DAG.b[i] = 1; // three of yours along the near row
  assert.ok(!DAG.legal(0).some(m => m.to === 3), 'a fourth in the row is barred');
  const r = DAG.apply({ type: 'place', pl: 0, to: 12 }); assert.ok(!r.followUp);
  DAG.init(); DAG.b[0] = 1; DAG.b[1] = 1;
  assert.ok(DAG.legal(0).some(m => m.to === 2), 'a three while placing is allowed');
  DAG.setToggle('nodrop', true); assert.ok(!DAG.legal(0).some(m => m.to === 2), 'but not with the Niger rule');
  DAG.setToggle('nodrop', false);
});
test('Dara: a move making exactly three takes one piece not in a three; two rows at once still take one', () => {
  DAG.init(); DAG.hand = [0, 0];
  // Yours: 0, 1 and 8; 8 steps to 2 to make 0-1-2.
  for (const i of [0, 1, 8]) DAG.b[i] = 1;
  for (const i of [20, 21, 22, 29, 27]) DAG.b[i] = 2; // the Scribe's: 20-21-22 a three, 29 and 27 loose
  const m = DAG.legal(0).find(x => x.from === 8 && x.to === 2); assert.ok(m && m.three);
  const r = DAG.apply(m); assert.ok(r.followUp);
  assert.deepEqual(r.followUp.map(f => f.at).sort((a, b) => a - b), [27, 29], 'the three at 20-21-22 is safe');
  DAG.apply(r.followUp[0]); assert.equal(DAG.onBoard(1), 4);
  // Two rows at once: one capture. Yours at 0, 1 (the near row) and 8, 14 (column 3, below hollow 2); 3 steps into 2.
  DAG.init(); DAG.hand = [0, 0];
  for (const i of [0, 1, 3, 8, 14]) DAG.b[i] = 1; for (const i of [28, 29, 25]) DAG.b[i] = 2;
  const two = DAG.legal(0).find(x => x.from === 3 && x.to === 2); assert.ok(two && two.three);
  const r2 = DAG.apply(two); assert.equal(DAG.lines(2, 0), 2, 'a row and a column at once');
  assert.ok(r2.followUp); DAG.apply(r2.followUp[0]); assert.equal(DAG.onBoard(1), 2, 'one taken');
  assert.equal(DAG.result(1).winner, 0, 'down to two: the Scribe loses');
});
test('Dara: the Scribe plays a game out at every level', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); DAG.init(); let pl = 0, k = 0, r = null;
    while (!(r = DAG.result(pl)) && k++ < 400) { for (const m of DAG.aiPlan(pl, 2)) DAG.apply(m); pl = 1 - pl; }
    assert.ok(r, lvl);
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Adugo */
const ADG = rules.adugo;
test('Adugo: fourteen dogs and the jaguar in the middle; the jaguar first; the den joined to the square by its lines', () => {
  ADG.setVariant('dogs'); ADG.init();
  assert.equal(ADG.dogs(), 14); assert.equal(ADG.jag, 12); assert.equal(ADG.first, 1);
  assert.equal(ADG.ADJ.reduce((a, l) => a + l.length, 0) / 2, 66, 'the lines of the square (56) and of the den (10)');
  assert.deepEqual(ADG.ADJ[22].slice().sort((a, b) => a - b), [16, 17, 18, 21, 23, 25, 26, 27]);
  ADG.setVariant('jaguar'); assert.equal(ADG.first, 0); ADG.setVariant('dogs');
});
test('Adugo: the jaguar jumps a dog, may go on jumping, and wins with five; hemmed in, it loses', () => {
  ADG.setVariant('dogs'); ADG.init(); ADG.b.fill(0); ADG.b[12] = 2; ADG.jag = 12;
  for (const i of [17, 26, 3]) ADG.b[i] = 1; // 12 over 17 to 22, then over 26 to 29 (down the den's middle line)
  const ms = ADG.legal(1), chain = ms.find(m => m.to === 29);
  assert.ok(chain && chain.caps.length === 2, 'two dogs in one turn');
  assert.ok(ms.some(m => m.to === 22 && m.caps.length === 1), 'or stop after one');
  assert.deepEqual(ADG.steps(chain), [22, 29]);
  ADG.taken = 3; ADG.apply(chain);
  assert.equal(ADG.taken, 5); assert.equal(ADG.result(0).winner, 1, 'five taken: the jaguar wins');
  ADG.init(); ADG.b.fill(0); ADG.b[28] = 2; ADG.jag = 28; // in a corner of the den
  for (const i of [25, 29, 22, 30]) ADG.b[i] = 1; // 25 backed by 22, 29 backed by 30
  assert.equal(ADG.legal(1).length, 0); assert.equal(ADG.result(1).winner, 0, 'hemmed in: the dogs win');
});
test('Adugo: the Scribe plays a game out on either side', () => {
  for (const v of ['dogs', 'jaguar']) {
    ADG.setVariant(v); ADG.init(); let pl = ADG.first, k = 0, r = null;
    while (!(r = ADG.result(pl)) && k++ < 500) { for (const m of ADG.aiPlan(pl, 2)) ADG.apply(m); pl = 1 - pl; }
    assert.ok(r, v);
  }
  ADG.setVariant('dogs');
});

/* ---------------------------------------------------------- Toguz Korgool */
const TGG = rules.toguz;
test('Toguz Korgool: 162 stones; sowing from the emptied hole; an even number on the other side is taken', () => {
  TGG.init();
  assert.equal(TGG.p.reduce((a, b) => a + b, 0), 162);
  TGG.apply({ pl: 0, hole: 0 }); // nine: one back into hole 1, then holes 2 to 9
  assert.deepEqual(TGG.p.slice(0, 9), [1, 10, 10, 10, 10, 10, 10, 10, 10]); assert.equal(TGG.kazan[0], 0);
  TGG.init(); TGG.apply({ pl: 0, hole: 8 }); // nine from hole 9: the last lands in the Scribe's hole 8, making 10
  assert.equal(TGG.kazan[0], 10); assert.equal(TGG.p[16], 0);
  TGG.init(); TGG.p[3] = 1; const p4 = TGG.p[4]; TGG.apply({ pl: 0, hole: 3 });
  assert.equal(TGG.p[3], 0, 'a single stone moves on'); assert.equal(TGG.p[4], p4 + 1);
});
test('Toguz Korgool: a tuzdyk on three, one each, not the ninth hole nor opposite the other\'s; its stones go to its owner', () => {
  TGG.init(); TGG.p.fill(0); TGG.p[7] = 4; TGG.p[10] = 2; TGG.p[0] = 1; // from your hole 8: 7, 8, 9 (Scribe's hole 1), 10 (its hole 2)
  TGG.apply({ pl: 0, hole: 7 });
  assert.equal(TGG.tuz[0], 10, 'the Scribe\'s hole 2 is your tuzdyk'); assert.equal(TGG.kazan[0], 3); assert.equal(TGG.p[10], 0);
  TGG.p[8] = 3; TGG.apply({ pl: 0, hole: 8 }); // through the tuzdyk: that stone is yours
  assert.equal(TGG.kazan[0], 4); assert.equal(TGG.p[10], 0);
  assert.ok(!TGG.canTuz(0, 12), 'only one each');
  assert.ok(!TGG.canTuz(1, 8), 'never the other side\'s ninth hole');
  assert.ok(!TGG.canTuz(1, 1), 'nor the hole numbered as the other\'s tuzdyk (2)');
  assert.ok(TGG.canTuz(1, 2));
  assert.ok(!TGG.legal(1).some(m => m.hole === 10), 'a tuzdyk is not sown from');
});
test('Toguz Korgool: with no stones to sow the game ends, the rest to their side; more than 81 wins', () => {
  TGG.init(); TGG.p.fill(0); TGG.kazan = [70, 80]; TGG.p[8] = 1; TGG.p[2] = 11;
  TGG.apply({ pl: 0, hole: 8 }); // one stone to the Scribe's hole 1: odd, nothing taken; now the Scribe can sow it
  assert.ok(!TGG.over);
  TGG.p.fill(0); TGG.p[3] = 11; TGG.kazan = [70, 81]; TGG.p[9] = 0;
  TGG.apply({ pl: 0, hole: 3 }); // sows onto the Scribe's side; the Scribe then has stones, play on
  assert.ok(!TGG.over);
  TGG.init(); TGG.p.fill(0); TGG.kazan = [75, 80]; TGG.p[0] = 2; TGG.p[5] = 5;
  TGG.apply({ pl: 0, hole: 0 }); // the Scribe's side is empty after this: the game ends, your 7 to you
  assert.ok(TGG.over); assert.equal(TGG.kazan[0], 82); assert.equal(TGG.over.winner, 0);
  for (const lvl of ['gentle', 'sharp']) {
    rules.setLevel(lvl); TGG.init(); let pl = 0, k = 0;
    while (!TGG.over && k++ < 600) { for (const m of TGG.aiPlan(pl, 2)) TGG.apply(m); pl = 1 - pl; }
    assert.ok(TGG.over, lvl); assert.equal(TGG.kazan[0] + TGG.kazan[1], 162);
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Sixteen Soldiers */
const SXG = rules.sholo;
test('Sixteen Soldiers: sixteen each, the middle row empty, the triangles joined to the square by its lines', () => {
  SXG.init();
  assert.equal(SXG.count(0), 16); assert.equal(SXG.count(1), 16);
  for (let i = 10; i < 15; i++) assert.equal(SXG.b[i], 0);
  assert.equal(SXG.ADJ.reduce((a, l) => a + l.length, 0) / 2, 76, 'the square (56) and two triangles (10 each)');
  assert.deepEqual(SXG.ADJ[2].slice().sort((a, b) => a - b), [1, 3, 6, 7, 8, 25, 26, 27]);
});
test('Sixteen Soldiers: a jump may go on and may stop; taking is never compulsory; take them all to win', () => {
  SXG.init(); SXG.b.fill(0); SXG.b[12] = 1; SXG.b[17] = 2; SXG.b[32] = 2; SXG.b[0] = 1; // 12 over 17 to 22, then over 32 to 35
  const ms = SXG.legal(0), two = ms.find(m => m.from === 12 && m.to === 35);
  assert.ok(two && two.caps.length === 2); assert.deepEqual(SXG.steps(two), [22, 35]);
  assert.ok(ms.some(m => m.from === 12 && m.to === 22 && m.cap === 1), 'or stop after one');
  assert.ok(ms.some(m => !m.cap), 'a plain move is still allowed');
  SXG.apply(two); assert.equal(SXG.result(1).winner, 0, 'all taken: you win');
});
test('Sixteen Soldiers: the Scribe plays a game out', () => {
  SXG.init(); let pl = 0, k = 0, r = null;
  while (!(r = SXG.result(pl)) && k++ < 400) { for (const m of SXG.aiPlan(pl, 2)) SXG.apply(m); pl = 1 - pl; }
  assert.ok(r);
});

/* ---------------------------------------------------------- Sungka */
const SUG = rules.sungka;
const suTotal = () => SUG.p.reduce((a, b) => a + Math.max(0, b), 0);
test('Sungka: 98 shells; a last shell in your store moves again', () => {
  SUG.setVariant('round'); SUG.init(); assert.equal(suTotal(), 98); SUG.opening = false; // (the opening has its own test)
  const r = SUG.apply({ pl: 0, pit: 0 }); // seven: holes 1 to 6, then the store
  assert.ok(r.again && r.followUp && r.followUp.length); assert.equal(SUG.p[7], 1); assert.equal(suTotal(), 98);
});
test('Sungka: a full hole sows on; an empty hole of yours takes the hole opposite', () => {
  SUG.init(); SUG.opening = false; SUG.p.fill(0); SUG.p[3] = 1; SUG.p[10] = 5; SUG.p[12] = 1;
  SUG.apply({ pl: 0, pit: 3 }); // to hole 4, empty and yours: takes the 5 opposite (hole 10) and the shell itself
  assert.equal(SUG.p[7], 6); assert.equal(SUG.p[10], 0); assert.equal(SUG.p[4], 0);
  SUG.init(); SUG.opening = false; SUG.p.fill(0); SUG.p[0] = 1; SUG.p[1] = 2; SUG.p[8] = 3;
  SUG.apply({ pl: 0, pit: 0 }); // to hole 1 (now 3): sow on to 2, 3, 4, ending in empty hole 4 opposite an empty 10
  assert.deepEqual([SUG.p[1], SUG.p[2], SUG.p[3], SUG.p[4], SUG.p[7]], [0, 1, 1, 0, 1]);
});
test('Sungka: both open at once, each choosing unseen, and whoever finishes first moves next', () => {
  SUG.setVariant('round'); SUG.init();
  assert.ok(SUG.opening); assert.deepEqual(SUG.opts, [[0, 1, 2, 3, 4, 5, 6], [8, 9, 10, 11, 12, 13, 14]]);
  const a = SUG.apply({ pl: 0, pit: 3, open: true });
  assert.equal(a.trace.length, 0, 'choosing sows nothing yet'); assert.ok(!a.again); assert.ok(!/\d/.test(a.note), 'the note names no hole');
  assert.deepEqual(SUG.legal(0), [], 'a hole once chosen is kept'); assert.ok(!SUG.opts[0].includes(3));
  assert.deepEqual(SUG.legal(1).map(m => m.pit), [8, 9, 10, 11, 12, 13, 14]);
  const b = SUG.apply({ pl: 1, pit: 9, open: true });
  assert.ok(!SUG.opening && !SUG.openPick && !SUG.opts); assert.deepEqual(SUG.opened, [3, 9]); assert.equal(suTotal(), 98);
  assert.ok(b.trace.some(t => t[2] === 0) && b.trace.some(t => t[2] === 1), 'both hands sow');
  const drops = b.trace.filter(t => t[1] > 0); assert.deepEqual([drops[0][2], drops[1][2]], [0, 1], 'a shell each in turn');
  assert.match(b.note, /your hole 4 and the Scribe from its hole 6/);
  // Seven from the hole at each end of the row reach each store together: a dead heat, settled by the toss.
  SUG.init(); SUG.apply({ pl: 0, pit: 0, open: true }); const c = SUG.apply({ pl: 1, pit: 8, open: true });
  assert.match(c.note, /finish together/); assert.equal(SUG.p[7], 1); assert.equal(SUG.p[15], 1);
  // Every pair of opening holes keeps all 98 shells.
  for (let i = 0; i < 7; i++) for (let j = 8; j < 15; j++) { SUG.init(); SUG.apply({ pl: 0, pit: i, open: true }); SUG.apply({ pl: 1, pit: j, open: true }); assert.equal(suTotal(), 98, `${i} ${j}`); }
  // The Scribe chooses without looking: the same choice whatever hole you chose.
  const was = Math.random; Math.random = () => 0.3;
  try {
    for (const lvl of ['fair', 'sharp']) {
      rules.setLevel(lvl);
      const picks = [0, 2, 4, 6].map(i => { SUG.init(); SUG.apply({ pl: 0, pit: i, open: true }); return SUG.openChoice(1).pit; });
      assert.equal(new Set(picks).size, 1, lvl);
      SUG.init(); SUG.apply({ pl: 0, pit: 5, open: true }); const plan = SUG.aiPlan(1, 2);
      assert.ok(plan[0].open && plan.slice(1).every(m => !m.open), 'and its turn goes on if it finishes first');
    }
  } finally { Math.random = was; rules.setLevel('fair'); }
});
test('Sungka: a round ends when a side is empty; in match play the holes are filled again and the rest burnt', () => {
  SUG.setVariant('match'); SUG.init(); SUG.opening = false; SUG.p.fill(0); SUG.p[6] = 1; SUG.p[7] = 30; SUG.p[15] = 60; SUG.p[9] = 7;
  SUG.apply({ pl: 0, pit: 6 }); // into the store; your side is now empty: the round ends
  assert.ok(!SUG.over); assert.equal(SUG.round, 2);
  assert.equal(SUG.holes(0), 4, 'thirty-one shells fill four holes'); assert.equal(SUG.p[3], 7); assert.equal(SUG.p[2], -1, 'the rest are burnt');
  assert.equal(SUG.p[7], 3); assert.equal(suTotal(), 98); assert.ok(SUG.opening, 'the next round opens at once again');
  for (let k = 0, pl = 0; k < 80; k++) { const m = SUG.legal(pl)[0]; if (!m) { pl = 1 - pl; continue; } const r = SUG.apply(m); if (!r.again) pl = 1 - pl; assert.ok(SUG.p.every((v, i) => v >= -1), 'never below a burnt hole'); assert.equal(suTotal(), 98); if (SUG.over) break; }
  SUG.setVariant('round');
  for (const lvl of ['gentle', 'sharp']) {
    rules.setLevel(lvl); SUG.init(); let pl = 0, k = 0;
    while (!SUG.over && k++ < 500) { const plan = SUG.aiPlan(pl, 2); for (const m of plan) SUG.apply(m); pl = 1 - pl; }
    assert.ok(SUG.over, lvl); assert.equal(SUG.p[7] + SUG.p[15], 98);
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Durak */
const DKG = rules.durak;
const dkCount = () => DKG.hands.flat().length + DKG.discard.length + DKG.talon.length + (DKG.turnUp !== null ? 1 : 0) + DKG.table.reduce((n, t) => n + (t.d === null ? 1 : 2), 0);
test('Durak: 36 cards, six each, the lowest trump attacks first', () => {
  for (const n of [2, 3, 6]) {
    DKG.seats = n; DKG.init(); assert.equal(dkCount(), 36, `${n}`); assert.ok(DKG.hands.every(h => h.length === 6));
    if (n < 6) assert.equal(DKG.turnUp % 13 === 0 || DKG.turnUp % 13 >= 5, true);
    const low = Math.min(...DKG.hands.flat().filter(c => DKG.isTrump(c)).map(c => (c % 13 === 0 ? 8 : (c % 13) - 5)));
    if (low < 99) assert.ok(DKG.hands[DKG.attacker].some(c => DKG.isTrump(c) && (c % 13 === 0 ? 8 : (c % 13) - 5) === low));
  }
});
test('Durak: beating, throwing in on ranks played, picking up, and who attacks next', () => {
  DKG.seats = 3; DKG.init(); DKG.trump = 3; // clubs
  const S = (su, r) => su * 13 + r; // r: 0 ace, 5 six ... 12 king
  DKG.hands = [[S(0, 5), S(1, 5), S(2, 9)], [S(0, 7), S(3, 5), S(1, 11)], [S(0, 12), S(2, 5), S(1, 6)]];
  DKG.talon = []; DKG.turnUp = null; DKG.startBout(0);
  assert.equal(DKG.defender, 1); assert.deepEqual(DKG.attackers, [0, 2]);
  assert.ok(DKG.beats(S(0, 7), S(0, 5)) && DKG.beats(S(3, 5), S(0, 12)) && !DKG.beats(S(1, 11), S(0, 5)));
  DKG.apply({ pl: 0, seat: 0, kind: 'throw', card: S(0, 5) });
  assert.deepEqual(DKG.legal(1).map(m => m.kind).sort(), ['beat', 'beat', 'take']);
  DKG.apply({ pl: 1, seat: 1, kind: 'beat', card: S(0, 7) });
  assert.equal(DKG.actor, 0, 'the attacker may throw in first');
  assert.deepEqual(DKG.legal(0).filter(m => m.kind === 'throw').map(m => m.card), [S(1, 5)], 'only a six or an eight');
  DKG.apply({ pl: 0, seat: 0, kind: 'throw', card: S(1, 5) });
  DKG.apply({ pl: 1, seat: 1, kind: 'take' });
  assert.equal(DKG.stage, 'pile'); assert.equal(DKG.actor, 0, 'the attacker is asked first, even with nothing to throw in');
  assert.deepEqual(DKG.legal(0).map(m => m.kind), ['pass'], 'with no six or eight, the attacker can only pass');
  assert.match(DKG.prompt0(0), /None of your cards matches/);
  DKG.apply({ pl: 0, seat: 0, kind: 'pass' });
  assert.equal(DKG.actor, 2, 'then the other attacker throws in to the pick-up');
  DKG.apply({ pl: 1, seat: 2, kind: 'throw', card: S(2, 5) }); DKG.apply({ pl: 1, seat: 2, kind: 'pass' });
  assert.equal(DKG.hands[1].length, 2 + 4 + 1 - 1, 'the defender took the four on the table and the thrown-in six');
  assert.equal(DKG.attacker, 2, 'after a pick-up, the player after the defender attacks');
});
test('Durak: games play out at every size and level, with the people seats, and one fool', () => {
  for (const n of [2, 3, 4, 5, 6]) for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); DKG.seats = n; DKG.init(); DKG.people = Array(n).fill(true); let k = 0;
    while (!DKG.over && k++ < 4000) { const pl = DKG.passTurn(); const m = DKG.aiPlan()[0]; assert.ok(DKG.legal(pl).some(x => x.kind === m.kind && x.card === m.card)); DKG.apply(m); assert.equal(dkCount(), 36); }
    assert.ok(DKG.over, `${n} ${lvl}`);
    delete DKG.people;
  }
  rules.setLevel('fair'); DKG.seats = 3;
});

// Generala: five dice, three throws a turn, a box of the card filled each turn.
const GLG = rules.generala;
const glFix = faces => { let k = 0; const was = Math.random; Math.random = () => (faces[k++ % faces.length] - 1) / 6 + 0.01; return () => { Math.random = was; }; };
test('Generala: the boxes score as the card says, with 5 more for a hand made at the first throw', () => {
  const p = GLG.points;
  assert.equal(p([4, 4, 4, 2, 6], '4'), 12); assert.equal(p([4, 4, 4, 2, 6], '2'), 2); assert.equal(p([4, 4, 4, 2, 6], 'full'), 0);
  assert.equal(p([2, 3, 4, 5, 6], 'escalera'), 20); assert.equal(p([5, 4, 3, 2, 1], 'escalera', true), 25); assert.equal(p([1, 3, 4, 5, 6], 'escalera'), 0, 'no straight that skips a face');
  assert.equal(p([3, 3, 5, 5, 5], 'full'), 30); assert.equal(p([3, 3, 5, 5, 5], 'full', true), 35);
  assert.equal(p([6, 6, 6, 6, 1], 'poker'), 40); assert.equal(p([6, 6, 6, 6, 6], 'poker'), 40, 'five alike is also four of a kind');
  assert.equal(p([2, 2, 2, 2, 2], 'generala'), 50); assert.equal(p([2, 2, 2, 2, 2], 'generala', true), 50, 'no bonus on a Generala');
});
test('Generala: throw, keep, throw again, fill a box; the turn passes and the card fills', () => {
  GLG.seats = 2; GLG.setVariant('classic'); GLG.init();
  assert.deepEqual(GLG.legal(0).map(m => m.kind), ['roll'], 'a turn starts with the first throw');
  assert.deepEqual(GLG.legal(1), [], 'and only for the player to move');
  let undo = glFix([3, 3, 5, 6, 1]); GLG.apply({ pl: 0, seat: 0, kind: 'roll' }); undo();
  assert.deepEqual(GLG.faces, [3, 3, 5, 6, 1]); assert.equal(GLG.rolls, 1);
  const ms = GLG.legal(0);
  assert.equal(ms.filter(m => m.kind === 'hold').length, 5); assert.equal(ms.filter(m => m.kind === 'score').length, 10);
  GLG.apply({ pl: 0, seat: 0, kind: 'hold', i: 0 }); GLG.apply({ pl: 0, seat: 0, kind: 'hold', i: 1 });
  undo = glFix([3, 4, 4]); GLG.apply({ pl: 0, seat: 0, kind: 'roll' }); undo();
  assert.deepEqual(GLG.faces, [3, 3, 3, 4, 4], 'the kept dice stay');
  assert.equal(GLG.legal(0).find(m => m.box === 'full').pts, 30, 'no bonus after the first throw');
  GLG.apply({ pl: 0, seat: 0, kind: 'score', box: 'full' });
  assert.equal(GLG.card[0].full, 30); assert.equal(GLG.toMove, 1); assert.equal(GLG.rolls, 0); assert.ok(GLG.held.every(h => !h));
  // After a third throw, only boxes remain; a box crossed out scores 0.
  for (let k = 0; k < 3; k++) GLG.apply({ pl: 1, seat: 1, kind: 'roll' });
  assert.ok(GLG.legal(1).every(m => m.kind === 'score'));
  const bad = GLG.legal(1).find(m => m.pts === 0); GLG.apply(bad); assert.equal(GLG.card[1][bad.box], 0);
});
test('Generala: five alike at the first throw wins at once (servida), while the Generala box is open', () => {
  GLG.seats = 3; GLG.init();
  const undo = glFix([6, 6, 6, 6, 6]); GLG.apply({ pl: 0, seat: 0, kind: 'roll' }); undo();
  assert.ok(GLG.over); assert.equal(GLG.over.winner, 0); assert.match(GLG.over.text, /servida/);
  GLG.init(); GLG.card[0].generala = 50;
  const u2 = glFix([2, 2, 2, 2, 2]); GLG.apply({ pl: 0, seat: 0, kind: 'roll' }); u2();
  assert.ok(!GLG.over, 'with the Generala box filled, it is only a throw');
  GLG.seats = 2;
});
test('Generala: the Double Generala takes a second Generala, only once the first is scored', () => {
  GLG.seats = 2; GLG.setVariant('doble'); GLG.init();
  assert.equal(GLG.boxes().length, 11);
  GLG.faces = [4, 4, 4, 4, 4]; GLG.rolls = 2;
  assert.equal(GLG.legal(0).find(m => m.box === 'doble').pts, 0, 'not before a Generala');
  GLG.card[0].generala = 50;
  assert.equal(GLG.legal(0).find(m => m.box === 'doble').pts, 100);
  GLG.setVariant('classic');
});
test('Generala: every Scribe plays whole games, filling every box', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); GLG.seats = lvl === 'fair' ? 3 : 2; GLG.init(); GLG.people = GLG.seatList().map(() => true);
    let k = 0;
    while (!GLG.over && k++ < 2000) for (const m of GLG.aiPlan()) { const legal = GLG.legal(m.seat); assert.ok(legal.some(x => x.kind === m.kind && x.i === m.i && x.box === m.box), `${lvl}: ${JSON.stringify(m)}`); GLG.apply(m); if (GLG.over) break; }
    assert.ok(GLG.over, lvl);
    if (!/servida/.test(GLG.over.text)) for (const s of GLG.seatList()) assert.equal(GLG.open(s).length, 0);
    delete GLG.people;
  }
  rules.setLevel('fair'); GLG.seats = 2;
});

// Tien Gow: 32 Chinese dominoes, tricks of one to four tiles, the last trick wins the hand.
const TWG = rules.tiengow;
const twTot = () => TWG.hands.flat().length + TWG.trick.reduce((n, p) => n + p.tiles.length, 0) + TWG.tricks.reduce((a, b) => a + b, 0) * 1;
test('Tien Gow: the 32 tiles, two of each civil kind and one of each military tile', () => {
  const key = t => TWG.PIPS[t].join('-');
  const civil = Array.from({ length: 22 }, (_, t) => key(t)), mil = Array.from({ length: 10 }, (_, t) => key(22 + t));
  assert.equal(new Set(civil).size, 11); assert.equal(new Set(mil).size, 10);
  assert.equal(new Set(civil.concat(mil)).size, 21, 'every throw of two dice once');
  assert.deepEqual(TWG.PIPS[0], [6, 6]); assert.deepEqual(TWG.PIPS[2], [1, 1]); assert.deepEqual(TWG.PIPS[22], [3, 6]); assert.deepEqual(TWG.PIPS[31], [1, 2]);
});
test('Tien Gow: what makes a play, and what beats it', () => {
  const c = TWG.combo;
  assert.equal(c([0]).sub, 'civil'); assert.equal(c([22]).sub, 'military');
  assert.ok(c([0, 1]) && c([0, 1]).sub === 'civil', 'two Heavens'); assert.equal(c([0, 2]), null, 'Heaven and Earth are not a pair');
  assert.equal(c([22, 23]).sub, 'military'); assert.equal(c([22, 24]), null, 'a nine and an eight are not a pair');
  assert.equal(c([28, 31]).sub, 'supreme'); assert.equal(c([0, 22]).sub, 'mixed', 'Heaven Nine'); assert.equal(c([0, 24]), null, 'Heaven goes with a nine');
  assert.equal(c([0, 1, 22]).sub, '21'); assert.equal(c([0, 22, 23]).sub, '12'); assert.equal(c([0, 1, 22, 23]).type, 4); assert.equal(c([0, 1, 22, 24]), null);
  TWG.init(); TWG.people = [true, true, true, true];
  TWG.hands = [[2, 3, 24, 25, 4, 6, 8, 10], [0, 30, 1, 13, 14, 16, 18, 20], [12, 29, 5, 7, 9, 11, 15, 17], [22, 23, 26, 27, 28, 31, 19, 21]];
  TWG.banker = 0; TWG.toMove = 0; TWG.trick = []; TWG.k = 0;
  const lead = TWG.legal(0).filter(m => m.kind === 'lead');
  assert.ok(lead.some(m => m.tiles.join() === '2,3'), 'the pair of Earths'); assert.ok(lead.some(m => m.tiles.join() === '2,3,24,25'), 'Earth and Eight, all four');
  TWG.apply({ pl: 0, seat: 0, kind: 'lead', tiles: [2] });
  assert.equal(TWG.toMove, 3, 'play goes counter-clockwise: you, East, North, West');
  // East has no civil tile above Earth except none: every play is face down; the military tiles cannot beat a civil lead.
  assert.ok(TWG.legal(3).every(m => m.kind === 'down'));
  TWG.apply({ pl: 3, seat: 3, kind: 'down', tile: 31 });
  // North holds no civil tile above Earth. West holds Heaven, which beats it.
  assert.ok(TWG.legal(2).every(m => m.kind === 'down'));
  TWG.apply({ pl: 2, seat: 2, kind: 'down', tile: 12 });
  assert.ok(TWG.legal(1).some(m => m.kind === 'beat' && m.tiles[0] === 0));
  const r = TWG.apply({ pl: 1, seat: 1, kind: 'beat', tiles: [0] });
  assert.equal(TWG.tricks[1], 1); assert.equal(TWG.toMove, 1); assert.match(r.note, /takes the trick with Heaven/);
  delete TWG.people;
});
test('Tien Gow: a set is followed tile by tile face down; a trick of two counts two', () => {
  TWG.init(); TWG.people = [true, true, true, true];
  TWG.hands = [[0, 1, 4, 6, 8, 10, 12, 14], [2, 3, 5, 7, 9, 11, 13, 15], [16, 17, 18, 19, 20, 21, 22, 23], [24, 25, 26, 27, 28, 29, 30, 31]];
  TWG.banker = 0; TWG.toMove = 0; TWG.trick = []; TWG.k = 0;
  TWG.apply({ pl: 0, seat: 0, kind: 'lead', tiles: [0, 1] });
  assert.equal(TWG.k, 2);
  assert.ok(TWG.legal(3).every(m => m.kind === 'down'), 'nothing beats two Heavens');
  TWG.apply({ pl: 3, seat: 3, kind: 'down', tile: 24 });
  assert.equal(TWG.toMove, 3, 'the same player throws a second tile');
  TWG.apply({ pl: 3, seat: 3, kind: 'down', tile: 25 });
  for (const s of [2, 1]) { TWG.apply(TWG.legal(s).find(m => m.kind === 'down')); TWG.apply(TWG.legal(s).find(m => m.kind === 'down')); }
  assert.equal(TWG.tricks[0], 2); assert.equal(TWG.nTiles, 8);
  delete TWG.people;
});
test('Tien Gow: the settlement against four tricks, the banker doubled, and the last single trick', () => {
  TWG.init(); TWG.banker = 0;
  TWG.tricks = [3, 0, 4, 1]; TWG.bonus = [0, 0, 0, 0];
  // Winner East (3) took 1: South (banker) 3 pays 1 doubled, West 0 pays 5, North 4 is even.
  assert.deepEqual(TWG.payments(3), [-2, -5, 0, 7]);
  TWG.tricks = [8, 0, 0, 0];
  assert.deepEqual(TWG.payments(0), [60, -20, -20, -20], 'all eight: every payment doubled again');
  // Seven tiles each played, and the last trick a single: who took nothing cannot win it.
  TWG.init(); TWG.people = [true, true, true, true];
  TWG.hands = [[5], [0], [9], [12]]; TWG.tricks = [4, 0, 2, 2]; TWG.nTiles = 28; TWG.toMove = 0; TWG.trick = []; TWG.k = 0;
  TWG.apply({ pl: 0, seat: 0, kind: 'lead', tiles: [5] });
  TWG.apply(TWG.legal(3)[0]); TWG.apply(TWG.legal(2)[0]);
  assert.ok(TWG.legal(1).every(m => m.kind === 'down'), 'West holds Heaven but has taken nothing');
  delete TWG.people;
});
test('Tien Gow: every Scribe plays whole games, every tile accounted for', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); TWG.setVariant('4'); TWG.init(); TWG.people = [true, true, true, true];
    let k = 0;
    while (!TWG.over && k++ < 3000) {
      if (TWG.need === 'next') { assert.equal(TWG.nTiles, 32); TWG.apply({ pl: 0, kind: 'next' }); continue; }
      const m = TWG.aiPlan()[0], s = TWG.toMove;
      assert.ok(TWG.legal(s).some(x => x.kind === m.kind && String(x.tiles) === String(m.tiles) && x.tile === m.tile), `${lvl} ${JSON.stringify(m)}`);
      TWG.apply(m);
    }
    assert.ok(TWG.over, lvl); assert.equal(TWG.score.reduce((a, b) => a + b, 0), 0, 'the scores balance');
    delete TWG.people;
  }
  rules.setLevel('fair');
});

// Kriegspiel: chess with an umpire; each side sees only its own pieces.
const KSG = rules.kriegspiel;
const ksTry = (pl, from, to) => KSG.apply({ pl, from, to });
const ksSq = s => 'abcdefgh'.indexOf(s[0]) + (+s[1] - 1) * 8;
test('Kriegspiel: a legal try is made; an illegal one is answered No, and the same player tries again', () => {
  KSG.init();
  assert.equal(KSG.side[0].b.filter(Boolean).length, 16); assert.equal(KSG.side[1].b.filter(Boolean).length, 16);
  const tries = KSG.legal(0);
  assert.ok(tries.some(m => m.from === ksSq('e2') && m.to === ksSq('d3')), 'a pawn capture may always be tried');
  let r = ksTry(0, ksSq('e2'), ksSq('d3'));
  assert.equal(r.moveFacts.ok, false); assert.equal(KSG.cur, 0); assert.match(r.publicNote, /tries a move: No|try a move: No/);
  assert.ok(!r.publicNote.includes('e2'), 'the other player does not hear the move tried');
  assert.ok(!KSG.legal(0).some(m => m.from === ksSq('e2') && m.to === ksSq('d3')), 'a refused try is not offered again this turn');
  r = ksTry(0, ksSq('e2'), ksSq('e4'));
  assert.equal(r.moveFacts.ok, true); assert.equal(KSG.cur, 1); assert.deepEqual(KSG.side[0].tried, []);
  assert.equal(KSG.side[0].b[ksSq('e4')], 6);
});
test('Kriegspiel: the umpire announces a capture by its square, a check by its line, and a pawn try', () => {
  KSG.init();
  for (const [pl, a, b] of [[0, 'e2', 'e4'], [1, 'd7', 'd5']]) ksTry(pl, ksSq(a), ksSq(b));
  assert.equal(KSG.last.tries, true, 'White may take on d5: Try!');
  const r = ksTry(0, ksSq('e4'), ksSq('d5'));
  assert.equal(r.moveFacts.cap, ksSq('d5')); assert.match(r.publicNote, /Capture on d5/);
  assert.equal(KSG.side[1].b[ksSq('d5')], 0);
  // A check on the e-file: a white rook on an open file. (The board set by hand.)
  KSG.init(); KSG.side[0].b = Array(64).fill(0); KSG.side[1].b = Array(64).fill(0);
  KSG.side[0].b[ksSq('e1')] = 1; KSG.side[0].b[ksSq('a2')] = 5; KSG.side[1].b[ksSq('e8')] = 1; KSG.side[0].castle = [false, false]; KSG.side[1].castle = [false, false];
  const c = ksTry(0, ksSq('a2'), ksSq('e2'));
  assert.deepEqual(c.moveFacts.check, ['file']); assert.match(c.publicNote, /Check on the file/);
  // Diagonals: from h8, the long diagonal is a1-h8.
  KSG.init(); KSG.side[0].b = Array(64).fill(0); KSG.side[1].b = Array(64).fill(0);
  KSG.side[0].b[ksSq('e1')] = 1; KSG.side[0].b[ksSq('c1')] = 3; KSG.side[1].b[ksSq('h8')] = 1; KSG.side[0].castle = [false, false]; KSG.side[1].castle = [false, false];
  assert.deepEqual(ksTry(0, ksSq('c1'), ksSq('b2')).moveFacts.check, ['long']);
});
test('Kriegspiel: a page holding only its own side plays both players\' moves from what the umpire said', () => {
  KSG.init();
  const page = Object.create(KSG); page.init(); page.side[1] = null; page.ep = null; page.quiet = null;
  const moves = [[0, 'e2', 'e4'], [1, 'd7', 'd5'], [0, 'e4', 'd5'], [1, 'd8', 'd5']];
  for (const [pl, a, b] of moves) {
    const r = ksTry(pl, ksSq(a), ksSq(b)), f = r.moveFacts;
    const m = pl === 0 ? Object.assign({ pl, from: ksSq(a), to: ksSq(b) }, f) : f.ok ? { pl, hidden: true, ok: true, cap: f.cap, ep: f.ep, check: f.check, tries: f.tries } : { pl, hidden: true, ok: false };
    page.apply(m);
  }
  assert.deepEqual(page.side[0], KSG.side[0], 'the page keeps its own side as the umpire does, the pawn taken on d5 gone');
  assert.equal(page.ply, KSG.ply); assert.deepEqual(page.log, KSG.log);
});
test('Kriegspiel: the Scribe plays from its own pieces and the umpire only', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); KSG.init();
    // Moving the white pieces about must not change what Black's Scribe would try, given the same announcements.
    const black = () => { const was = Math.random; Math.random = () => 0.42; try { return JSON.stringify(KSG.aiPlan(1)); } finally { Math.random = was; } };
    ksTry(0, ksSq('g1'), ksSq('f3'));
    const a = black(), keep = KSG.side[0].b.slice();
    KSG.side[0].b = KSG.side[0].b.map(() => 0); KSG.side[0].b[ksSq('a1')] = 1;
    assert.equal(black(), a, lvl); KSG.side[0].b = keep;
  }
  rules.setLevel('fair');
});
test('Kriegspiel: Scribes play whole games to an end', () => {
  for (const lvl of ['gentle', 'fair', 'sharp']) {
    rules.setLevel(lvl); KSG.init();
    let k = 0;
    while (!KSG.over && k++ < 8000) { const pl = KSG.cur, [m] = KSG.aiPlan(pl); assert.ok(m, `${lvl} has a try`); KSG.apply(m); }
    assert.ok(KSG.over, lvl);
  }
  rules.setLevel('fair');
});

/* ---------------------------------------------------------- Wing VII: Games of Reason */
// Play a two-player game out: the Scribe at `level` for seat `scribe`, random moves for the other.
const outPlay = (g, scribe, level) => {
  g.init(); let pl = g.first, n = 0;
  while (!g.result() && n++ < 200) {
    rules.setLevel(pl === scribe ? level : 'gentle');
    const ms = g.legal(pl), m = pl === scribe ? g.aiPlan(pl)[0] : ms[(Math.random() * ms.length) | 0];
    g.apply(m); pl = 1 - pl;
  }
  return g.result();
};
test('Nim: a move takes from one heap; the last counter wins, or loses in the misère game', () => {
  const G = rules.nim; G.setVariant('bouton'); G.setToggle('misere', false); G.init();
  assert.deepEqual(G.heaps, [3, 4, 5]); assert.equal(G.legal(0).length, 12);
  G.apply({ pl: 0, heap: 2, take: 5 }); assert.deepEqual(G.heaps, [3, 4, 0]); assert.equal(G.result(), null);
  G.apply({ pl: 1, heap: 0, take: 3 }); G.apply({ pl: 0, heap: 1, take: 4 });
  assert.equal(G.result().winner, 0, 'the last counter wins');
  G.setToggle('misere', true); G.init(); G.heaps = [0, 0, 1]; G.apply({ pl: 1, heap: 2, take: 1 });
  assert.equal(G.result().winner, 0, 'in misère, whoever takes the last loses'); G.setToggle('misere', false);
  G.setVariant('marienbad'); G.init(); assert.deepEqual(G.heaps, [1, 3, 5, 7]);
});
test('Nim: at Sharp the Scribe leaves a nim-sum of zero, and never loses a won game', () => {
  const G = rules.nim;
  for (const [v, mis] of [['bouton', false], ['marienbad', false], ['bouton', true], ['big', true]]) {
    G.setVariant(v); G.setToggle('misere', mis);
    G.init(); const seat = G.heaps.reduce((x, y) => x ^ y, 0) ? 0 : 1; // the Scribe takes the winning seat: first when the nim-sum is not zero
    for (let k = 0; k < 30; k++) assert.equal(outPlay(G, seat, 'sharp').winner, seat, `${v}${mis ? ' misère' : ''}`);
  }
  G.setVariant('bouton'); G.setToggle('misere', false); G.init(); G.heaps = [2, 4, 5];
  const m = G.best(0); G.apply(m); assert.equal(G.heaps.reduce((a, b) => a ^ b, 0), 0, 'nim-sum zero');
});
test('Kayles: one pin or two adjoining; Grundy values as Guy and Smith give them; Sharp finds Dudeney\'s winning knock', () => {
  const G = rules.kayles; G.setVariant('dudeney'); G.init();
  assert.equal(G.n, 13); assert.equal(G.standing, 12); assert.equal(G.up[1], false);
  assert.deepEqual(Array.from({ length: 13 }, (_, n) => G.grundy(n)), [0, 1, 2, 3, 1, 4, 3, 2, 1, 4, 2, 6, 4]);
  assert.ok(!G.legal(0).some(m => m.two && (m.at === 0 || m.at === 1)), 'no pair across the fallen pin');
  rules.setLevel('sharp'); const m = G.aiPlan(0)[0];
  assert.ok(!m.two && (m.at === 5 || m.at === 9), `the sixth or the tenth pin (got ${JSON.stringify(m)})`);
  G.apply(m); assert.equal(G.value(), 0);
  for (let k = 0; k < 30; k++) assert.equal(outPlay(G, 0, 'sharp').winner, 0);
});
test('Sim: fifteen lines, twenty triangles; closing your own triangle loses; the second player wins the solved game', () => {
  const G = rules.sim; G.init();
  assert.equal(G.EDGES.length, 15); assert.equal(G.TRI.length, 20); assert.equal(G.legal(0).length, 15);
  const e = (a, b) => G.EDGES.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));
  G.apply({ pl: 0, e: e(0, 1) }); G.apply({ pl: 1, e: e(3, 4) }); G.apply({ pl: 0, e: e(1, 2) }); G.apply({ pl: 1, e: e(4, 5) });
  assert.equal(G.result(), null); assert.ok(G.closes(0, e(0, 2)));
  G.apply({ pl: 0, e: e(0, 2) }); assert.equal(G.result().winner, 1, 'red closed a red triangle');
  assert.equal(G.wins(0, 0), false, 'from the empty board the player to move loses');
  for (let k = 0; k < 20; k++) assert.equal(outPlay(G, 1, 'sharp').winner, 1);
});
test('The Tower of Hanoi: no disc on a smaller; Hint solves in 2^n - 1 from the start and finishes from anywhere', () => {
  const G = rules.hanoi;
  for (const n of [3, 5, 8]) {
    G.setVariant(String(n)); G.init(); assert.equal(G.least, 2 ** n - 1);
    while (!G.ended()) G.apply(G.aiPlan()[0]);
    assert.equal(G.moves, 2 ** n - 1); assert.equal(G.pegs[2].length, n); assert.match(G.final().title, /fewest/);
  }
  G.setVariant('4'); G.init(); G.apply({ pl: 0, from: 0, to: 1, disc: 1 });
  assert.ok(!G.legal(0).some(m => m.disc === 2 && m.to === 1), 'disc 2 may not go on disc 1');
  for (let k = 0; k < 5; k++) { const ms = G.legal(0).filter(m => !m.kind); G.apply(ms[k % ms.length]); }
  while (!G.ended()) G.apply(G.aiPlan()[0]);
  assert.equal(G.pegs[2].length, 4); assert.equal(G.final().winner, 0);
  G.init(); G.apply({ pl: 0, kind: 'giveup' }); assert.equal(G.final().winner, 1);
});
test('The Fifteen Puzzle: only solvable scrambles are dealt, and Hint brings them home', () => {
  const G = rules.fifteen;
  assert.ok(G.solvable(G.GOAL)); const bad = G.GOAL.slice(); [bad[13], bad[14]] = [bad[14], bad[13]]; assert.ok(!G.solvable(bad), 'Loyd\'s 14-15 cannot be solved');
  G.setVariant('craze');
  for (let k = 0; k < 3; k++) {
    G.init(); assert.ok(G.solvable(G.t)); assert.equal(G.t.filter(Boolean).length, 15);
    let n = 0; while (!G.ended() && n++ < 400) G.apply(G.aiPlan()[0]);
    assert.ok(G.ended(), 'solved'); assert.equal(G.final().winner, 0); assert.equal(G.placed, 15);
  }
  G.setVariant('easy'); G.init(); const z = G.t.indexOf(0);
  assert.ok(G.legal(0).filter(m => !m.kind).every(m => m.to === z && [1, 4].includes(Math.abs(m.from - z))));
});
test('Tangram: every figure has a true solution, pieces may not overlap or stick out, and Hint fills each figure from a wrong start', () => {
  const G = rules.tangram, area = { B: 2, M: 1, S: 0.5, Q: 1, P: 1 };
  assert.equal(G.FIGS.length, 8);
  for (const f of G.FIGS) {
    assert.deepEqual(f.sol.map(([t]) => t).sort(), ['B', 'B', 'M', 'P', 'Q', 'S', 'S'], f.id);
    G.setVariant(f.id); G.init();
    for (let n = 0; n < 7; n++) { // the solution's pieces are the real shapes, and each fits where the solution puts it
      const [t, q] = f.sol[n], i = G.PIECES.findIndex((u, j) => u === t && !G.placed[j]);
      let ok = false;
      for (let fl = 0; fl < 2 && !ok; fl++) for (let k = 0; k < 8 && !ok; k++) { const p = G.poly(t, k, fl); const d = [q[0][0] - p[0][0], q[0][1] - p[0][1]];
        for (const [qx, qy] of q) { const dx = qx - p[0][0], dy = qy - p[0][1], moved = p.map(([x, y]) => [x + dx, y + dy]); if (moved.every(([x, y]) => q.some(([u, v]) => Math.abs(u - x) < 1e-6 && Math.abs(v - y) < 1e-6))) { G.or[i] = { k, f: fl }; G.hold = i; assert.ok(G.fits(moved), `${f.id}: piece ${n} fits`); G.placed[i] = { k, f: fl, x: dx, y: dy }; ok = true; break; } } void d; }
      assert.ok(ok, `${f.id}: piece ${n} is a ${t}`);
    }
    G.hold = -1;
  }
  G.setVariant('square'); G.init(); G.apply({ pl: 0, kind: 'hold', piece: 0 });
  const ps = G.legal(0).filter(m => m.kind === 'place'); assert.ok(ps.length > 0);
  G.apply(ps[0]); G.apply({ pl: 0, kind: 'hold', piece: 1 });
  assert.ok(!G.legal(0).filter(m => m.kind === 'place').some(m => G.fits(G.poly('B', G.or[1].k, G.or[1].f, m.x, m.y), 1) === false), 'every ring offered is a place that fits');
  assert.ok(!G.fits(G.poly('B', 0, 0, ps[0].x, ps[0].y)), 'not on top of the first');
  for (const f of G.FIGS) {
    G.setVariant(f.id); G.init();
    for (let k = 0; k < 6; k++) { const ms = G.legal(0).filter(m => m.kind !== 'giveup'), pl = ms.filter(m => m.kind === 'place'); G.apply(pl.length ? pl[pl.length - 1] : ms[k % ms.length]); }
    let n = 0; while (!G.ended() && n++ < 200) G.apply(G.aiPlan()[0]);
    assert.ok(G.ended() && G.final().winner === 0 && G.down === 7, `${f.id} filled`);
  }
});
test('The Icosian Game: thirty voyages; every row of five can be finished; the Scribe\'s Sharp five leave the fewest ways', () => {
  const G = rules.icosian;
  assert.equal(G.EDGES.length, 30); assert.ok(G.N.every(n => n.length === 3));
  G.setVariant('free'); G.init(); G.path = [0]; assert.equal(G.count(), 60, 'thirty voyages, each two ways round');
  rules.setLevel('sharp'); G.setVariant('five'); G.init();
  assert.equal(G.path.length, 5); assert.equal(G.fixed, 5); assert.equal(G.count(), 2);
  assert.ok(G.path.every((v, k) => !k || G.N[G.path[k - 1]].includes(v)), 'five in a row along the lines');
  assert.ok(!G.legal(0).some(m => m.kind === 'lift'), 'the Scribe\'s pegs cannot be taken back');
  const first = G.legal(0).find(m => m.v !== undefined); G.apply(first); assert.ok(G.legal(0).some(m => m.kind === 'lift'));
  G.apply({ pl: 0, kind: 'lift' }); assert.equal(G.path.length, 5);
  let n = 0; while (!G.ended() && n++ < 100) G.apply(G.aiPlan()[0]);
  assert.equal(G.path.length, 20); assert.ok(G.N[G.path[19]].includes(G.path[0])); assert.equal(new Set(G.path).size, 20); assert.equal(G.final().winner, 0);
  G.setVariant('free'); G.init(); assert.equal(G.legal(0).filter(m => m.v !== undefined).length, 20);
});
test('Sprouts: the published winners; every move does to the topology what it says; no line crosses another', () => {
  const G = rules.sprouts;
  assert.deepEqual([1, 2, 3, 4, 5].map(n => G.loses(n)), [true, true, false, false, false], 'the first player wins from 3, 4 and 5 spots');
  assert.deepEqual([1, 2, 3].map(n => G.grundyOf(n)), [0, 0, 1]);
  const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const crosses = (a, b, c, d) => o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  for (const v of ['2', '3', '4']) for (let k = 0; k < 8; k++) {
    G.setVariant(v); G.init();
    while (!G.result()) {
      const pl = G.turns % 2, ms = G.legal(pl), m = ms[(Math.random() * ms.length) | 0], says = G.valueOf(G.route(m.id).name);
      G.apply(m); assert.equal(G.value(), says, 'the drawing has the topology the move promised');
      assert.ok(G.spots.every((_, i) => G.ends(i) <= 3), 'three lines at most');
      const S = G.lines.flatMap(l => l.pts.slice(1).map((p, i) => [l.pts[i], p]));
      for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) assert.ok(!crosses(...S[a], ...S[b]), 'no crossing');
    }
    assert.equal(G.study().all.length, 0, 'the game ends only when no line could be drawn');
    assert.ok(G.turns >= 2 * +v && G.turns <= 3 * +v - 1, `${G.turns} moves from ${v} spots`);
    assert.equal(G.result().winner, (G.turns - 1) % 2);
  }
});
test('Sprouts: at Sharp the Scribe never loses a won game', () => {
  const G = rules.sprouts;
  for (const [v, seat] of [['2', 1], ['3', 0], ['4', 0]]) { G.setVariant(v); for (let k = 0; k < 6; k++) assert.equal(outPlay(G, seat, 'sharp').winner, seat, `${v} spots`); }
});
test('Toguz Korgool: at Gentle a player who always takes the most on offer usually wins', () => {
  // (It wins about seven games in ten: two hundred leave nothing to luck.)
  const G = rules.toguz; let won = 0; rules.setLevel('gentle');
  for (let k = 0; k < 200; k++) {
    G.init(); let pl = 0;
    while (!G.over && G.ply < 400) {
      if (pl) G.apply(G.aiPlan(1)[0]);
      else { let best = null, bv = -1e9; for (const m of G.legal(0)) { const s = G.snapshot(); G.apply(m); const v = G.kazan[0] - G.kazan[1]; G.restore(s); if (v > bv) { bv = v; best = m; } } G.apply(best); }
      pl = 1 - pl;
    }
    if (G.over && G.over.winner === 0) won++;
  }
  assert.ok(won >= 100, `won ${won} of 200`);
});

/* ---------------------------------------------------------- Games everybody knows (0.91.0) */
const playAll = (G, l0, l1) => { // both seats by the Scribe at a level (or any move, for 'any')
  G.init(); let pl = 0, n = 0;
  const key = m => JSON.stringify([m.kind, m.t, m.spot, m.to, m.from]);
  for (;;) {
    const r = G.result(pl); if (r) return r;
    const lv = pl ? l1 : l0; let ms = G.legal(pl);
    if (lv !== 'any') { rules.setLevel(lv); ms = G.aiPlan(pl); } else ms = [ms[(Math.random() * ms.length) | 0]];
    for (const m of ms) { assert.ok(G.legal(pl).some(x => key(x) === key(m)), 'a legal move: ' + key(m)); G.apply(m); assert.ok(++n < 3000); }
    pl = G.passTurn ? G.passTurn() : 1 - pl;
  }
};
test('Noughts and Crosses: Sharp never loses and draws with itself; three men\'s morris is won from the centre', () => {
  const G = rules.noughts; G.setVariant('classic');
  for (let k = 0; k < 60; k++) assert.notEqual(playAll(G, 'any', 'sharp').winner, 0);
  for (let k = 0; k < 10; k++) assert.equal(playAll(G, 'sharp', 'sharp').winner, -1);
  G.setVariant('three'); const e = Array(9).fill(-1), at = i => { const b = e.slice(); b[i] = 0; return b; };
  assert.ok(G.solved(e, 0) > 0); assert.ok(G.solved(at(4), 1) < 0, 'the centre wins');
  for (const i of [0, 1, 2, 3, 5, 6, 7, 8]) assert.ok(G.solved(at(i), 1) >= 0, 'nowhere else does');
  for (let k = 0; k < 10; k++) assert.equal(playAll(G, 'sharp', 'sharp').winner, 0);
  G.init(); [4, 0, 1, 7, 2, 6].forEach((to, k) => G.apply({ pl: k % 2, to }));
  assert.ok(G.legal(0).every(m => m.from !== undefined && G.NEXT[m.from].includes(m.to)), 'a mark slides only to the next empty point');
  G.setVariant('classic');
});
test('Shut the Box: tiles add up to the throw; one die once 7 and up are shut; the expected score is exact', () => {
  const G = rules.shutbox; G.setVariant('nine'); G.init();
  G.apply({ pl: 0, kind: 'roll', dice: 2, faces: [4, 5] }); assert.equal(G.left, 9); assert.deepEqual(G.legal(0).map(m => m.t), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  G.apply({ pl: 0, kind: 'shut', t: 6 }); assert.deepEqual(G.legal(0).map(m => m.t), [1, 2, 3], 'the 3, or 1 and 2');
  G.apply({ pl: 0, kind: 'shut', t: 1 }); assert.deepEqual(G.legal(0).map(m => m.t), [2]); G.apply({ pl: 0, kind: 'shut', t: 2 });
  assert.equal(G.left, 0); assert.equal(G.legal(0).length, 1, 'two dice only');
  G.open = 0b11; assert.equal(G.legal(0).length, 2, 'one die or two');
  G.apply({ pl: 0, kind: 'roll', dice: 1, faces: [6] }); assert.deepEqual(G.score, [3, 0]); assert.equal(G.passTurn(), 1); assert.equal(G.open, 511);
  assert.ok(Math.abs(G.value(1) - 5 / 6) < 1e-9, 'one tile left: only a one shuts it'); assert.ok(Math.abs(G.value(511) - 11.009) < 0.001);
  for (let k = 0; k < 40; k++) assert.ok(playAll(G, 'sharp', 'gentle'));
  assert.equal(G.rounds[0].length, 3); assert.equal(G.rounds[1].length, 3);
});
test('Roulette: every pocket once; every bet returns the same share; no counter is lost on the way', () => {
  const G = rules.roulette;
  for (const [v, n] of [['one', 37], ['two', 38]]) {
    G.setVariant(v); G.init(); assert.equal(new Set(G.wheel).size, n); assert.equal(G.wheel.length, n);
    for (const s of G.spots()) assert.equal(G.wheel.filter(p => G.wins(s, p)).length * (G.pays(s) + 1), 36, s);
    for (let i = 0; i < n; i++) assert.notEqual(G.colour(G.wheel[i]), G.colour(G.wheel[(i + 1) % n]), 'colours alternate');
  }
  G.setVariant('one'); G.init();
  G.apply({ pl: 0, kind: 'bet', spot: 'n17', n: 1 }); G.apply({ pl: 0, kind: 'bet', spot: 'black', n: 1 }); G.apply({ pl: 0, kind: 'done' }); assert.equal(G.passTurn(), 1);
  G.apply({ pl: 1, kind: 'bet', spot: 'red', n: 2 }); G.apply({ pl: 1, kind: 'done', pocket: 17 }); assert.deepEqual(G.purse, [18 + 36 + 2, 18]);
  G.apply({ pl: 0, kind: 'bet', spot: 'even', n: 1 }); G.apply({ pl: 0, kind: 'clear' }); assert.equal(G.purse[0], 56);
  for (let k = 0; k < 40; k++) { assert.ok(playAll(G, 'gentle', 'sharp')); assert.ok(G.spin <= 12 && G.purse.every(p => p >= 0)); }
});
test('Lotto: proper tickets, ninety numbers, a row of five wins, and a shared last number shares the game', () => {
  const G = rules.lotto; G.setVariant('row');
  for (let k = 0; k < 200; k++) {
    G.init();
    for (const t of G.ticket) { assert.ok(t.every(r => r.filter(Boolean).length === 5)); for (let c = 0; c < 9; c++) { const col = t.map(r => r[c]).filter(Boolean); assert.ok(col.length); assert.deepEqual(col, col.slice().sort((a, b) => a - b)); assert.ok(col.every(n => Math.min(8, (n / 10) | 0) === c)); } }
  }
  G.ticket[1] = G.ticket[0].map(r => r.slice());
  for (const n of G.ticket[0][0].filter(Boolean)) { G.apply({ pl: G.toMove, kind: 'draw', balls: [n] }); G.apply({ pl: 0, kind: 'cover', n }); G.apply({ pl: 1, kind: 'cover', n }); }
  assert.equal(G.result().winner, -1);
  for (const v of ['full', 'row']) { G.setVariant(v); for (let k = 0; k < 40; k++) { const r = playAll(G, 'fair', 'fair'); assert.equal(new Set(G.drawn).size, G.drawn.length); if (r.winner >= 0) assert.equal(G.toGo(r.winner), 0); } }
});
test('Every move the Scribe makes at these tables has words for the move list', () => { // (one without them once stopped it at Roulette)
  for (const id of ['shutbox', 'roulette', 'lotto', 'noughts', 'craps', 'crown', 'sicbo', 'pig', 'baccarat']) {
    const G = rules[id]; G.init(); rules.setLevel('fair');
    for (let k = 0, pl = 0; k < 60 && !G.result(pl); k++) { for (const m of G.aiPlan(pl)) { assert.ok(m.label || m.t || m.spot || m.kind === 'cover' || m.to !== undefined, id + JSON.stringify(m)); G.apply(m); } pl = G.passTurn ? G.passTurn() : 1 - pl; }
  }
});

/* ---------------------------------------------------------- Dice and stakes (0.92.0) */
const SIDES = [1, 2, 3, 4, 5, 6];
test('Crown and Anchor and Sic Bo: every bet loses to the bank at the published rate', () => {
  const edge = (G, s) => { let e = 0; for (const a of SIDES) for (const b of SIDES) for (const c of SIDES) e += G.profit(s, [a, b, c], 0); return e; }; // of 216
  for (const s of Object.keys(rules.crown.SPOTS)) assert.equal(edge(rules.crown, s), -17, s);
  const want = { small: 2.78, big: 2.78, any: 13.89, d1: 18.52, t6: 16.2, s3: 7.87, n4: 15.28, n5: 13.89, n6: 12.04, n7: 9.72, n8: 12.5, n9: 7.41, n10: 12.5, n17: 15.28 };
  for (const [s, w] of Object.entries(want)) assert.ok(Math.abs(-edge(rules.sicbo, s) / 2.16 - w) < 0.006, `${s}: ${-edge(rules.sicbo, s) / 2.16}`);
});
test('Craps: the odds to the last fraction; the point rides; the dice pass on a seven', () => {
  const G = rules.craps;
  const value = (s, pt = 0) => { let e = 0, stay = 0; for (const a of SIDES) for (const b of SIDES) { const p = G.profit(s, [a, b], pt); if (p !== null) e += p; else if (pt) stay++; else e += value(s, a + b); } return e / (36 - stay); };
  for (const [s, v] of [['pass', -7 / 495], ['dont', -3 / 220], ['field', -1 / 18], ['seven', -1 / 6], ['craps', -1 / 9]]) assert.ok(Math.abs(value(s) - v) < 1e-12, s);
  G.init(); G.apply({ pl: 0, kind: 'bet', spot: 'pass', n: 2 }); G.apply({ pl: 0, kind: 'bet', spot: 'field', n: 1 }); G.apply({ pl: 0, kind: 'done' }); G.apply({ pl: 1, kind: 'bet', spot: 'dont', n: 3 }); G.apply({ pl: 1, kind: 'done' });
  assert.equal(G.passTurn(), 0, 'you have the dice'); G.apply({ pl: 0, kind: 'throw', faces: [2, 2] });
  assert.equal(G.point, 4); assert.deepEqual(G.purse, [17 + 2, 17], 'the field is paid at once'); assert.equal(G.passTurn(), 0);
  G.apply({ pl: 0, kind: 'throw', faces: [6, 5] }); assert.equal(G.point, 4, 'eleven means nothing now');
  G.apply({ pl: 0, kind: 'throw', faces: [3, 4] }); assert.equal(G.point, 0); assert.deepEqual(G.purse, [19, 23]); assert.equal(G.thrower, 1, 'the dice pass');
});
test('Dice and stakes: counters are never made or lost on the way, and every game ends', () => {
  for (const id of ['craps', 'crown', 'sicbo']) { const G = rules[id]; for (let k = 0; k < 60; k++) { assert.ok(playAll(G, ['gentle', 'fair', 'sharp'][k % 3], 'sharp')); assert.ok(G.round <= G.ROUNDS && G.purse.every(p => p >= 0) && !G.bets.length, id); } }
  const G = rules.crown; G.init(); G.apply({ pl: 0, kind: 'bet', spot: 'anchor', n: 1 }); G.apply({ pl: 0, kind: 'bet', spot: 'heart', n: 1 }); G.apply({ pl: 0, kind: 'done' }); G.apply({ pl: 1, kind: 'done' });
  G.apply({ pl: 0, kind: 'throw', faces: [5, 5, 2] }); assert.deepEqual(G.purse, [18 + 3, 20]); assert.equal(G.thrower, 1);
});
test('Pig: the solved game agrees with Neller and Presser; a one loses the turn', () => {
  const G = rules.pig; G.setVariant('100'); G.init();
  assert.ok(Math.abs(G.solve(100)[0][0] - 0.5306) < 0.0001, 'the first player wins 53.06% of the time');
  G.apply({ pl: 0, kind: 'roll', face: 6 }); G.apply({ pl: 0, kind: 'roll', face: 5 }); assert.equal(G.turn, 11); G.apply({ pl: 0, kind: 'roll', face: 1 }); assert.deepEqual([G.turn, G.score[0], G.passTurn()], [0, 0, 1]);
  G.score = [0, 0]; G.turn = 20; assert.equal(G.shouldHold(0), false, 'at the start the best play goes on to 21'); G.turn = 21; assert.equal(G.shouldHold(0), true);
  G.score = [60, 99]; G.turn = 25; assert.equal(G.shouldHold(0), false, 'with the other pig one step from home, go for it'); G.score = [90, 0]; G.turn = 10; assert.equal(G.shouldHold(0), true);
  for (let k = 0; k < 40; k++) { const r = playAll(G, 'fair', 'sharp'); assert.ok(G.score[r.winner] >= 100); }
});
test('Baccarat: naturals, the player\'s set play, the banker\'s best play, and the counters', () => {
  const G = rules.baccarat, c = v => (v === 0 ? 9 : v - 1); // a card of value v (0: a ten)
  const at = (stage, mine, third) => { G.init(); G.bank = 0; G.stage = stage; G.shown = false; G.stake = 1; if (stage === 'bank') { G.toMove = 0; G.hands = [mine, [40, 41]]; G.third = [-1, third]; } else { G.toMove = 1; G.hands = [[40, 41], mine]; } };
  for (const [t, kinds] of [[4, ['draw']], [5, ['draw', 'stand']], [6, ['stand']]]) { at('punter', [c(0), 13 + c(t)], -1); assert.deepEqual(G.legal(1).map(m => m.kind), kinds, `on ${t}`); }
  const draws = (t, third) => { at('bank', [c(0), 13 + c(t)], third < 0 ? -1 : 26 + c(third)); const g = G.bankGain(0); return g.draw > g.stand; };
  // Where theory and the casino's fixed rules agree, whatever the pack: always on 2, on 3 but for an eight, on 5 against 5 to 7, on 6 against a 7.
  assert.ok(draws(2, 8) && draws(3, 5) && draws(4, 6) && draws(5, 6) && draws(6, 7) && draws(5, -1)); assert.ok(!draws(4, 0) && !draws(5, 1) && !draws(5, 9) && !draws(6, 4) && !draws(7, 6) && !draws(7, -1));
  for (let k = 0; k < 60; k++) { playAll(G, ['gentle', 'fair', 'sharp'][k % 3], 'sharp'); assert.equal(G.purse[0] + G.purse[1], 40); assert.ok(G.coup <= 16); }
  let natural = 0; for (let k = 0; k < 300; k++) { G.init(); G.apply({ pl: 0, kind: 'stake', n: 1 }); if (G.shown) { natural++; assert.ok(Math.max(G.total(0), G.total(1)) >= 8 && G.third.every(x => x === -1)); } else assert.ok(Math.max(G.total(0), G.total(1)) < 8); }
  assert.ok(natural > 60 && natural < 150, `naturals: ${natural} of 300`);
});
test('Baccarat: the Scribe does not look at your hand', () => {
  const G = rules.baccarat; rules.setLevel('sharp'); let same = 0;
  for (let k = 0; k < 60; k++) { G.init(); G.bank = 1; G.stage = 'bank'; G.toMove = 1; G.shown = false; G.hands = [[k % 13, 13 + (k * 5) % 13], [26 + k % 5, 26 + 11]]; G.third = [39 + k % 13, -1]; const a = G.aiPlan(1)[0].kind; G.hands[0] = [13 + 12 - k % 3, 5]; if (G.aiPlan(1)[0].kind === a) same++; }
  assert.equal(same, 60);
});
/* ---------------------------------------------------------- Cards round the world (0.93.0) */
const round = (G, lvl) => { const by = [].concat(lvl); for (let k = 0; k < 6000 && !G.over; k++) { const pl = G.passTurn(); rules.setLevel(by[(G.toMove || 0) % by.length]); const m = G.aiPlan(pl)[0]; assert.ok(G.legal(pl).some(x => x.kind === m.kind && x.card === m.card && x.i === m.i && x.suit === m.suit && x.e === m.e), `${G.id}: ${JSON.stringify(m)}`); G.apply(m); } assert.ok(G.over, G.id + ' ends'); return G.over; };
test('Old Maid: one odd card is left over, and only its holder loses', () => {
  const G = rules.oldmaid;
  for (const [v, rank] of [['maid', 11], ['peter', 10]]) for (const n of G.seatCounts) for (let k = 0; k < 8; k++) {
    G.setVariant(v); G.seats = n; G.init(); assert.equal(G.hands.flat().length + G.pairs.flat().length, 51);
    for (const h of G.hands) assert.equal(new Set(h.map(c => c % 13)).size, h.length, 'no pair is left in a hand'); assert.ok(G.pairs.every(([a, b]) => a % 13 === b % 13));
    round(G, 'fair'); assert.equal(G.pairs.length, 25); const left = G.hands.flat(); assert.equal(left.length, 1); assert.equal(left[0] % 13, rank); assert.equal(G.over.seats.length, n - 1); assert.ok(!G.over.seats.includes(G.hands.findIndex(h => h.length)));
  }
  G.setVariant('maid'); G.seats = 3; G.init(); // the draw is from the player on the right, and a card that pairs goes down
  G.hands = [[3], [4], [16, 11]]; G.pairs = []; G.outs = []; G.toMove = 0; G.from = 2;
  let res = G.apply({ pl: 0, seat: 0, kind: 'draw', from: 2, i: 0, card: 11 }); assert.deepEqual([G.hands, G.pairs, G.toMove, G.from], [[[3, 11], [4], [16]], [], 1, 0]); assert.match(res.note, /queen of spades/); assert.doesNotMatch(res.publicNote, /queen/);
  res = G.apply({ pl: 1, seat: 1, kind: 'draw', from: 0, i: 1, card: 3 }); assert.deepEqual([G.hands[1], G.toMove, G.from], [[3, 4], 2, 1]); assert.doesNotMatch(res.publicNote, /four/);
  res = G.apply({ pl: 1, seat: 2, kind: 'draw', from: 1, i: 0, card: 3 }); assert.deepEqual([G.hands, G.pairs.length, G.toMove, G.from], [[[11], [4], []], 1, 0, 1]); assert.match(res.publicNote, /pair of fours/);
});
test('Crazy Eights: matching, wild eights, drawing, action cards and the count', () => {
  const G = rules.eights, set = (hands, top, over = {}) => { G.init(); G.hands = hands; G.pile = [top]; G.suit = (top / 13) | 0; G.toMove = 0; Object.assign(G, over); };
  G.setVariant('plain'); G.seats = 3; set([[1, 13 + 4, 26 + 7, 39 + 9], [2], [3]], 13 + 9); // the ten of hearts is up
  assert.deepEqual(G.legal(0).map(m => m.card ?? m.kind), [17, 33, 48, 'draw'], 'a heart, an eight or a ten, or draw');
  G.apply({ pl: 0, seat: 0, kind: 'play', card: 33 }); assert.equal(G.stage, 'suit'); assert.equal(G.legal(0).length, 4); G.apply({ pl: 0, seat: 0, kind: 'suit', suit: 0 }); assert.deepEqual([G.suit, G.toMove], [0, 1]); assert.ok(G.fits(2) && !G.fits(39 + 2) && !G.fits(13));
  set([[1, 2], [3], [4]], 40, { stock: [5, 43] }); G.apply({ pl: 0, seat: 0, kind: 'draw' }); assert.deepEqual([G.stage, G.drew, G.toMove], ['drawn', 43, 0], 'a card that fits may be played at once'); assert.deepEqual(G.legal(0).map(m => m.card ?? m.kind), [43, 'keep']); G.apply(G.legal(0)[1]); assert.equal(G.toMove, 1);
  set([[7], [7 + 13, 9, 12], [0, 5]], 3); G.apply({ pl: 0, seat: 0, kind: 'play', card: 7 }); assert.deepEqual(G.total, [0, 50 + 10 + 10, 1 + 6]); assert.equal(G.stage, 'next');
  G.setVariant('action'); set([[1, 20], [14, 30], [31, 32], [33]].slice(0, 3), 3); G.apply({ pl: 0, seat: 0, kind: 'play', card: 1 }); assert.equal(G.owed, 2); assert.deepEqual(G.legal(1).map(m => m.card ?? m.kind), [14, 'draw']); G.apply({ pl: 1, seat: 1, kind: 'play', card: 14 }); assert.equal(G.owed, 4); G.apply({ pl: 1, seat: 2, kind: 'draw' }); assert.deepEqual([G.hands[2].length, G.owed, G.toMove], [6, 0, 0]);
  set([[11, 20], [14, 30], [31, 32]], 3); G.apply({ pl: 0, seat: 0, kind: 'play', card: 11 }); assert.equal(G.toMove, 2, 'a queen skips'); set([[0, 20], [14, 30], [31, 32]], 3); G.apply({ pl: 0, seat: 0, kind: 'play', card: 0 }); assert.deepEqual([G.dir, G.toMove], [-1, 2], 'an ace turns the play round');
  for (const v of ['plain', 'action']) for (const n of G.seatCounts) { G.setVariant(v); G.seats = n; for (let k = 0; k < 3; k++) { G.init(); while (!G.over) { rules.setLevel(['gentle', 'fair'][k % 2]); G.apply(G.aiPlan(G.passTurn())[0]); const all = [...G.hands.flat(), ...G.stock, ...G.pile]; assert.equal(new Set(all).size, 52); assert.equal(all.length, 52); } assert.ok(Math.max(...G.total) >= 100 && G.over.seats.every(s => G.total[s] === Math.min(...G.total))); } }
  G.setVariant('plain'); G.seats = 3;
});
test('Briscola: tricks, trumps, the last draw, and 120 points', () => {
  const G = rules.briscola; G.setVariant('one');
  assert.equal(G.pts([...Array(40).keys()].map(i => ((i / 10) | 0) * 13 + [0, 1, 2, 3, 4, 5, 6, 10, 11, 12][i % 10])), 120);
  assert.ok(G.beats(0, 2, 1) && G.beats(2, 12, 1) && G.beats(12, 11, 1) && G.beats(10, 6, 1), 'ace, three, king, knight, knave, seven'); assert.ok(G.beats(14, 0, 1), 'the two of trumps takes an ace'); assert.ok(!G.beats(26, 1, 1), 'an ace of another suit does not take a two');
  for (let k = 0; k < 40; k++) { G.init(); const up = G.turnUp; let n = 0; while (!G.over) { rules.setLevel(['gentle', 'fair', 'sharp'][k % 3]); const stock = G.stock.length + (G.turnUp !== null); G.apply(G.aiPlan(G.toMove)[0]); if (stock === 2 && G.turnUp === null) { assert.ok(G.hands.flat().includes(up)); n++; } } assert.equal(n, 1, 'the turned-up trump is drawn last'); assert.equal(G.pts(G.piles.flat()), 120); assert.equal(G.piles.flat().length, 40); const [a, b] = G.piles.map(G.pts); assert.equal(G.over.winner, a > b ? 0 : b > a ? 1 : -1); }
  G.setVariant('three'); G.init(); round(G, 'fair'); assert.equal(Math.max(...G.wins), 2); G.setVariant('one');
});
test('Truco: the order of the cards, envido, ties, refusals and raises', () => {
  const G = rules.truco, order = [[0], [39], [6], [32], [2, 15, 28, 41], [1, 14, 27, 40], [13, 26], [12, 25], [11, 24], [10, 23], [19, 45], [5, 18], [4, 17], [3, 16]].map(g => g.map(G.power));
  for (let i = 0; i < order.length; i++) { assert.equal(new Set(order[i]).size, 1); if (i) assert.ok(order[i - 1][0] > order[i][0], 'group ' + i); }
  assert.equal(G.envido([18, 19, 0]), 33); assert.equal(G.envido([10, 11, 40]), 20); assert.equal(G.envido([4, 10, 40]), 25); assert.equal(G.envido([3, 19, 38]), 7);
  for (const [t, mano, w] of [[[0, 0], 1, 0], [[0, 1], 0, undefined], [[0, 1, -1], 1, 0], [[-1, 1], 0, 1], [[1, -1], 0, 1], [[-1, -1], 0, undefined], [[-1, -1, 0], 1, 0], [[-1, -1, -1], 1, 1]]) assert.equal(G.handWinner(t, mano), w, JSON.stringify(t));
  const deal = (a, b) => { G.setVariant('15'); G.init(); G.hands = [a, b]; };
  deal([18, 19, 3], [12, 11, 40]); G.apply({ pl: 0, kind: 'envido', e: 'envido' }); assert.deepEqual(G.legal(1).filter(m => m.e).map(m => m.e), ['envido', 'real', 'falta']); G.apply({ pl: 1, kind: 'yes' }); assert.deepEqual(G.score, [2, 0]); assert.equal(G.toMove, 0); assert.ok(!G.legal(0).some(m => m.kind === 'envido'));
  deal([18, 19, 3], [12, 11, 40]); G.apply({ pl: 0, kind: 'envido', e: 'envido' }); G.apply({ pl: 1, kind: 'envido', e: 'real' }); G.apply({ pl: 0, kind: 'no' }); assert.deepEqual(G.score, [0, 2], 'refusing the raise gives what was on the table');
  deal([18, 19, 3], [12, 11, 40]); G.score = [9, 4]; G.apply({ pl: 0, kind: 'envido', e: 'falta' }); G.apply({ pl: 1, kind: 'yes' }); assert.equal(G.score[0], 15); assert.equal(G.stage, 'next', 'falta envido can win the game');
  deal([18, 19, 3], [12, 11, 40]); G.apply({ pl: 0, kind: 'truco' }); assert.ok(G.legal(1).some(m => m.kind === 'envido'), 'the envido comes first'); G.apply({ pl: 1, kind: 'envido', e: 'envido' }); G.apply({ pl: 0, kind: 'no' }); assert.deepEqual(G.score, [0, 1]); assert.equal(G.toMove, 1); G.apply({ pl: 1, kind: 'raise' }); assert.equal(G.truco, 2); G.apply({ pl: 0, kind: 'no' }); assert.deepEqual(G.score, [0, 3], 'retruco refused: 2');
  deal([18, 19, 3], [12, 11, 40]); G.apply({ pl: 0, kind: 'truco' }); G.apply({ pl: 1, kind: 'yes' }); assert.equal(G.holder, 1); assert.ok(!G.legal(0).some(m => m.kind === 'truco'), 'only the one who accepted may raise');
  for (const v of ['15', '30']) for (let k = 0; k < 20; k++) { G.setVariant(v); G.init(); round(G, ['gentle', 'fair', 'sharp'][k % 3]); assert.equal(Math.max(...G.score), +v); }
  G.setVariant('15');
});
test('Cards round the world: the Scribe does not look at a hand it cannot see', () => {
  const was = Math.random, seeded = f => { let x = 12345; Math.random = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x80000000); try { return JSON.stringify(f()); } finally { Math.random = was; } };
  for (const lvl of ['fair', 'sharp']) for (let k = 0; k < 12; k++) {
    rules.setLevel(lvl); let G = rules.truco; G.setVariant('15'); G.init(); G.toMove = G.turn = 1; const t = seeded(() => G.aiPlan(1)); const gone = new Set(G.hands.flat()); G.hands[0] = [0, 39, 6, 32, 2, 15, 28].filter(c => !gone.has(c)).slice(0, 3); assert.equal(seeded(() => G.aiPlan(1)), t, 'truco');
    G = rules.briscola; G.init(); G.toMove = 1; const b = seeded(() => G.aiPlan(1)); G.hands[0].push(...G.stock.splice(0, 3)); G.stock.push(...G.hands[0].splice(0, 3)); assert.equal(seeded(() => G.aiPlan(1)), b, 'briscola');
    if (lvl === 'sharp' && k > 3) continue;
    G = rules.eights; G.seats = 2; G.init(); G.toMove = 1; const e = seeded(() => G.aiPlan(1)); G.hands[0].push(...G.stock.splice(0, 7)); G.stock.push(...G.hands[0].splice(0, 7)); assert.equal(seeded(() => G.aiPlan(1)), e, 'crazy eights'); G.seats = 3;
  }
});
/* ---------------------------------------------------------- National games (0.94.0) */
const whole = (G, n, all) => { assert.equal(all.length, n, `${G.id}: ${all.length} cards`); assert.equal(new Set(all).size, n, `${G.id}: no card twice`); };
test('Belote: the order of the cards, what must be played, and the calls', () => {
  const G = rules.belote; G.setVariant('500'); G.init(); G.need = 'play'; G.trump = 0;
  const order = (T, rs) => rs.map(r => G.power(r + (T ? 0 : 13), 0)); for (const o of [order(true, [10, 8, 0, 9, 12, 11, 7, 6]), order(false, [0, 9, 12, 11, 10, 8, 7, 6])]) for (let i = 1; i < 8; i++) assert.ok(o[i - 1] > o[i]);
  assert.equal([0, 1, 2, 3].flatMap(k => [0, 6, 7, 8, 9, 10, 11, 12].map(r => k * 13 + r)).reduce((a, c) => a + G.worth(c), 0), 152, 'and ten for the last trick makes 162');
  const at = (hand, trick) => { G.hands = [hand, [], [], []]; G.trick = trick.map(([seat, card]) => ({ seat, card })); return G.legalCards(0).slice().sort((a, b) => a - b); };
  assert.deepEqual(at([6, 10, 13 + 6, 26], [[3, 13 + 0]]), [19], 'follow suit'); assert.deepEqual(at([6, 10, 11, 26], [[3, 0]]), [10], 'a higher trump when trumps are led'); assert.deepEqual(at([6, 7, 26], [[3, 0]]), [6, 7], 'or any trump');
  assert.deepEqual(at([6, 10, 26], [[3, 13 + 6]]), [6, 10], 'trump when you cannot follow'); assert.deepEqual(at([6, 10, 26], [[2, 13 + 6], [1, 12]]), [10], 'and over a trump already there'); assert.deepEqual(at([6, 7, 26], [[2, 13 + 6], [1, 10]]), [6, 7], 'or under it'); assert.deepEqual(at([6, 10, 26], [[2, 13 + 0], [1, 13 + 6]]), [6, 10, 26], 'free when partner is winning');
  // One deal by hand: South takes in spades with a run of four to the king, and has the king and queen of trumps.
  const deal = hands => { G.init(); G.hands = hands.map(h => h.slice()); G.trump = 0; G.maker = 0; G.need = 'play'; G.toMove = 0; G.up = hands[0][0]; };
  const S = [10, 8, 0, 9, 12, 11, 13, 26], W = [6, 7, 14 + 5, 14 + 6, 27 + 5, 27 + 6, 39 + 6, 39 + 7], N = [13 + 8, 13 + 9, 13 + 10, 26 + 8, 26 + 9, 26 + 10, 39 + 0, 39 + 8], E = [13 + 11, 13 + 12, 26 + 11, 26 + 12, 39 + 9, 39 + 10, 39 + 11, 39 + 12];
  deal([S, W, N, E]); G.apply({ kind: 'play', seat: 0, card: 10 }); assert.equal(G.said[0].pts, 100, 'a run of six is a hundred'); assert.match(G.said[0].text, /run of six to the ace/); assert.equal(G.toMove, 3, 'the play goes to the right');
  while (G.need === 'play') { const s = G.toMove, ok = G.legalCards(s); G.apply({ kind: 'play', seat: s, card: s === 0 ? ok.slice().sort((a, b) => G.power(b) - G.power(a))[0] : ok[0] }); }
  assert.deepEqual(G.tricks, [8, 0]); assert.equal(G.score[1], 0); assert.equal(G.score[0], 252 + G.called[0] + 20, 'capot, the calls, and the belote');
  // Dedans: the takers come short, and the others score 162 with every call.
  G.init(); Object.assign(G, { trump: 0, maker: 0, pts: [70, 92], tricks: [4, 4], called: [20, 0], bel: [20, 0] }); G.pts = [40, 122]; G.count(); assert.deepEqual(G.score, [20, 182]);
  for (const v of ['500', '1000']) for (let k = 0; k < 6; k++) { G.setVariant(v); G.init(); round(G, ['gentle', 'fair', 'sharp'][v === '500' ? k % 3 : k % 2]); assert.ok(Math.max(...G.score) >= +v); } G.setVariant('500');
});
test('Dou Dizhu: what each play is, what beats what, and what a deal is worth', () => {
  const G = rules.doudizhu, c = t => { const n = {}; return t.split(' ').map(x => { if (x === 'b') return 52; if (x === 'r') return 53; const r = { A: 0, J: 10, Q: 11, K: 12 }[x] ?? +x - 1; n[r] = (n[r] ?? -1) + 1; return n[r] * 13 + r; }); }, t = x => { const k = G.kind(c(x)); return k && k.t; };
  for (const [x, k] of [['3', 'single'], ['b', 'single'], ['4 4', 'pair'], ['b r', 'rocket'], ['5 5 5', 'trip'], ['5 5 5 9', 'trip1'], ['5 5 5 9 9', 'trip2'], ['5 5 5 9 8', null], ['3 4 5 6 7', 'run'], ['3 4 5 6', null], ['10 J Q K A', 'run'], ['J Q K A 2', null], ['3 3 4 4 5 5', 'pairs'], ['3 3 4 4', null], ['K K A A 2 2', null], ['3 3 3 4 4 4', 'plane'], ['3 3 3 4 4 4 7 9', 'plane1'], ['3 3 3 4 4 4 9 9', 'plane1'], ['3 3 3 4 4 4 b r', null], ['3 3 3 4 4 4 9 9 J J', 'plane2'], ['A A A 2 2 2', null], ['9 9 9 9', 'bomb'], ['9 9 9 9 3 5', 'quad1'], ['9 9 9 9 3 3 5 5', 'quad2'], ['9 9 9 9 b r', null], ['3 5', null], ['2 2 2 3', 'trip1']]) assert.equal(t(x), k, x);
  const beats = (a, b) => G.beatsKind(G.kind(c(a)), G.kind(c(b))); assert.ok(beats('2', 'A') && beats('b', '2') && beats('r', 'b') && !beats('K', 'A')); assert.ok(!beats('4 5 6 7 8 9', '3 4 5 6 7'), 'as many cards'); assert.ok(beats('3 3 3 3', '2 2') && beats('4 4 4 4', '3 3 3 3') && beats('b r', '2 2 2 2')); assert.ok(beats('3 3 3 3', 'A A A A 5 7'), 'four with two is no bomb'); assert.ok(beats('6 6 6 3', '5 5 5 A'));
  assert.equal(G.turns(c('3 4 5 6 7 9 9')), 2); assert.equal(G.turns(c('5 5 5 8')), 1); assert.equal(G.turns(c('3 3 3 4 4 4 9 J')), 1); assert.equal(G.turns(c('3 5 7')), 3);
  const set = (hands, over) => { G.init(); Object.assign(G, { hands, stage: 'play', lord: 0, bid: 2, toMove: 0, bottom: [], last: null, pile: [], passes: 0, plays: [0, 0, 0], bombs: 0, score: [0, 0, 0] }, over); };
  set([c('3 3 3 3 9'), c('4 5'), c('6 7')]); G.apply({ seat: 0, kind: 'play', cards: c('3 3 3 3') }); assert.equal(G.toMove, 2, 'to the right'); G.apply({ seat: 2, kind: 'pass' }); G.apply({ seat: 1, kind: 'pass' }); assert.deepEqual([G.toMove, G.last], [0, null]); G.apply({ seat: 0, kind: 'play', cards: c('9') }); assert.deepEqual(G.score, [16, -8, -8], 'two, doubled for the bomb and the spring');
  set([c('3 8'), c('4 5'), c('6')]); G.apply({ seat: 0, kind: 'play', cards: c('3') }); G.apply({ seat: 2, kind: 'play', cards: c('6') }); assert.deepEqual(G.score, [-8, 4, 4], 'the landlord played once and lost');
  for (let k = 0; k < 20; k++) { G.setVariant(k % 2 ? '4' : '8'); G.init(); while (!G.over) { rules.setLevel(['gentle', 'fair'][k % 2]); G.apply(G.aiPlan(G.passTurn())[0]); whole(G, 54, [...G.hands.flat(), ...G.pile, ...(G.stage === 'bid' ? G.bottom : [])]); assert.equal(G.score.reduce((a, b) => a + b, 0), 0); } } G.setVariant('4');
  rules.setLevel('fair'); G.init(); while (G.stage === 'bid') G.apply(G.legal(G.passTurn()).find(m => m.kind === 'bid')); for (const m of G.legal(G.toMove === 0 ? 0 : 1).filter(m => m.kind === 'play')) assert.ok(G.kind(m.cards), 'every suggestion is a play');
});
test('Teen Patti: the hands, blind and seen bets, shows and sideshows', () => {
  const G = rules.teenpatti, hands = [[0, 13, 26], [1, 14, 27], [0, 1, 2], [0, 12, 11], [3, 2, 1], [0, 14, 28], [13, 12, 24], [3, 15, 27], [0, 12, 10], [4, 2, 1], [0, 13, 12], [1, 14, 2], [0, 25, 36], [1, 15, 30]].map(G.score3);
  for (let i = 1; i < hands.length; i++) assert.ok(hands[i - 1] > hands[i], `hand ${i} is lower`); assert.ok(G.share([0, 13, 26]) > 0.999 && G.share([1, 15, 30]) < 0.01);
  const deal = (n, hs, over) => { G.setVariant('10'); G.seats = n; G.init(); Object.assign(G, { hands: hs, toMove: 0 }, over); }, kinds = pl => G.legal(pl).map(m => m.kind + (m.n || ''));
  deal(3, [[0, 13, 26], [1, 14, 2], [1 + 26, 2 + 26, 9]]); assert.deepEqual(kinds(0), ['look', 'bet1', 'bet2', 'fold']); G.apply({ seat: 0, kind: 'bet', n: 2 }); assert.equal(G.stake, 2, 'a blind bet is the stake'); G.apply({ seat: 1, kind: 'look' }); assert.equal(G.toMove, 1); assert.deepEqual(kinds(1), ['bet4', 'bet8', 'fold']); G.apply({ seat: 1, kind: 'bet', n: 8 }); assert.equal(G.stake, 4, 'half of a seen bet'); G.apply({ seat: 2, kind: 'fold' }); assert.ok(kinds(0).includes('show4')); assert.equal(G.toMove, 0);
  G.apply({ seat: 0, kind: 'bet', n: 4 }); assert.ok(!kinds(1).some(k => k.startsWith('show')), 'no show against a blind player'); G.apply({ seat: 1, kind: 'fold' }); assert.deepEqual(G.won, [0]); assert.equal(G.purse.reduce((a, b) => a + b, 0), 300);
  deal(2, [[0, 14, 28], [13, 27, 2]], { seen: [true, true] }); G.apply({ seat: 0, kind: 'show', n: 2 }); assert.deepEqual(G.won, [1], 'equal hands: whoever asked loses');
  deal(3, [[0, 13, 26], [1, 14, 2], [5, 20, 35]], { seen: [true, true, true], toMove: 1 }); G.apply({ seat: 1, kind: 'side', n: 2 }); assert.deepEqual([G.stage, G.toMove], ['side', 0]); G.apply({ seat: 0, kind: 'answer', yes: true }); assert.deepEqual([G.folded, G.toMove], [[false, true, false], 2]);
  for (const n of G.seatCounts) for (let k = 0; k < 6; k++) { G.setVariant('10'); G.seats = n; G.init(); rules.setLevel(['gentle', 'fair', 'sharp'][k % 3]); while (!G.over) { G.apply(G.aiPlan(G.passTurn())[0]); assert.equal(G.purse.reduce((a, b) => a + b, 0) + G.pot, 100 * n); } } G.seats = 4;
});
test('Canasta: the pile, the first melds, going out and the count', () => {
  const G = rules.canasta; G.setVariant('one'); G.init(); whole(G, 108, [...G.hands.flat(), ...G.stock, ...G.pile, ...G.reds.flat()]); assert.equal(G.hands[0].length, 15);
  const set = (hand, over) => { G.init(); Object.assign(G, { hands: [hand, [3, 4, 5, 6]], stage: 'draw', toMove: 0, melds: [0, 1].map(() => Array.from({ length: 13 }, () => [])), reds: [[], []], pile: [], frozen: false, opened: [false, false], score: [0, 0], owed: null, fresh: 0 }, over); }, L = k => G.legal(0).filter(m => m.kind === k), K = [12, 25, 38, 51];
  set([12, 25, 0, 13, 26, 5, 6], { pile: [8, 38] }); assert.equal(L('take').length, 1); G.apply(L('take')[0]); assert.deepEqual([G.fresh, G.opened[0], G.owed], [30, false, [8]], 'three kings are thirty: not yet'); assert.equal(L('discard').length, 0); assert.ok(L('back').length); G.apply(L('meld').find(m => m.rank === 0)); assert.deepEqual([G.opened[0], G.owed, G.hands[0].includes(8)], [true, null, true], 'with three aces it is ninety, and the pile comes in');
  set([12, 25, 0, 13, 26, 5, 6], { pile: [8, 38] }); G.apply(L('take')[0]); G.apply(L('back')[0]); assert.deepEqual([G.stage, G.pile, G.hands[0].length], ['draw', [8, 38], 7], 'the pile goes back as it was');
  set([12, 1, 5, 6, 7], { pile: [8, 38], opened: [true, true] }); assert.equal(L('take').length, 1, 'one king and a two'); G.frozen = true; assert.equal(L('take').length, 0, 'but not from a frozen pile'); set([12, 5, 6, 7], { pile: [8, 2], opened: [true, true] }); assert.equal(L('take').length, 0, 'a black three stops the pile');
  set([12, 25, 5, 6, 7, 1], { stage: 'meld' }); G.apply({ pl: 0, kind: 'meld', rank: 12, cards: [12, 25, 1] }); assert.equal(G.fresh, 40); assert.equal(L('discard').length, 0); G.apply(L('back')[0]); assert.equal(G.hands[0].length, 6); assert.equal(L('discard').length, 6);
  const nat = r => [0, 1, 2, 3].flatMap(k => [k * 13 + r, 54 + k * 13 + r]).slice(0, 7); set([5], { stage: 'meld', opened: [true, true], began: true, fresh: 0 }); G.melds[0][12] = nat(12); assert.equal(L('discard').length, 0, 'one canasta is not enough to go out'); G.melds[0][11] = nat(11).slice(0, 6).concat([1]); G.reds[0] = [15]; assert.equal(L('discard').length, 1);
  G.apply({ pl: 0, kind: 'discard', card: 5 }); assert.deepEqual(G.sums[0], { cards: 70 + 60 + 20, cans: 800, reds: 100, out: 100, hand: 0, total: 1150 }); assert.equal(G.sums[1].total, -20, 'four low cards left');
  assert.deepEqual([-5, 0, 1500, 3000].map(s => { G.score = [s, 0]; return G.need(0); }), [15, 50, 90, 120]);
  for (let k = 0; k < 24; k++) { G.setVariant(k % 6 ? 'one' : '5000'); G.init(); rules.setLevel(['gentle', 'fair', 'sharp'][k % 3]); while (!G.over) { G.apply(G.aiPlan()[0]); whole(G, 108, [...G.hands.flat(), ...G.stock, ...G.pile, ...G.reds.flat(), ...G.melds.flat(2), ...G.blacks.flat(), ...(G.owed || [])]); for (const m of G.melds.flat()) assert.ok(!m.length || (m.filter(G.isWild).length < 4 && m.filter(c => !G.isWild(c)).length > 1)); } } G.setVariant('one');
});
test('National games: the Scribe does not look at cards it cannot see', () => {
  const was = Math.random, seeded = f => { let x = 4321; Math.random = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x80000000); try { return JSON.stringify(f()); } finally { Math.random = was; } };
  const swap = (a, b) => { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) [a[i], b[i]] = [b[i], a[i]]; };
  for (const lvl of ['fair', 'sharp']) for (let k = 0; k < 8; k++) {
    rules.setLevel(lvl); let G = rules.belote; G.init(); G.toMove = 1; const bid = seeded(() => G.aiPlan(1)); swap(G.hands[0], G.hands[2]); assert.equal(seeded(() => G.aiPlan(1)), bid, 'belote bids'); G.apply({ kind: 'take', seat: 1, suit: G.upSuit }); G.toMove = 1; const b = seeded(() => G.aiPlan(1)); swap(G.hands[0], G.hands[2]); assert.equal(seeded(() => G.aiPlan(1)), b, 'belote');
    G = rules.doudizhu; G.init(); Object.assign(G, { stage: 'play', lord: 1, bid: 1, high: 1, toMove: 1 }); G.hands[1].push(...G.bottom); G.sortAll(); const d = seeded(() => G.aiPlan(1)); swap(G.hands[0], G.hands[2]); assert.equal(seeded(() => G.aiPlan(1)), d, 'dou dizhu');
    G = rules.teenpatti; G.seats = 4; G.init(); G.toMove = 1; const t = seeded(() => G.aiPlan(1)); swap(G.hands[1], G.hands[2]); assert.equal(seeded(() => G.aiPlan(1)), t, 'teen patti: its own hand, before it looks'); G.seen[1] = true; const u = seeded(() => G.aiPlan(1)); swap(G.hands[0], G.hands[3]); assert.equal(seeded(() => G.aiPlan(1)), u, 'teen patti');
    G = rules.canasta; G.init(); G.toMove = 1; G.apply({ pl: 1, kind: 'draw' }); const c = seeded(() => G.aiPlan(1)); swap(G.hands[0], G.stock); assert.equal(seeded(() => G.aiPlan(1)), c, 'canasta');
  }
});
/* ---------------------------------------------------------- Boards and pencils (0.95.0) */
const runOut = (G, lvls, most, each) => { G.init(); let pl = G.first || 0, k = 0, stuck = 0; for (;;) { const r = G.result(pl); if (r) return r; assert.ok(k++ < most, `${G.id} ends`); const L = G.legal(pl); if (!L.length) { assert.ok(++stuck < 3); pl = 1 - pl; continue; } stuck = 0; rules.setLevel(lvls[pl]); for (const m of G.aiPlan(pl, 1)) { assert.ok(G.legal(pl).some(x => JSON.stringify(x) === JSON.stringify(m)), `${G.id}: ${JSON.stringify(m)}`); G.apply(m); if (each) each(G); } pl = G.passTurn ? G.passTurn() : 1 - pl; } };
test('Asalto: the fortress, the lines a soldier may use, captures and the huff', () => {
  const G = rules.asalto, at = (r, c) => r * 7 + c, set = (S, O) => { G.init(); G.b.fill(0); S.forEach(([r, c]) => { G.b[at(r, c)] = 1; }); O.forEach(([r, c]) => { G.b[at(r, c)] = 2; }); }, to = (pl, f) => G.legal(pl).filter(m => m.from === at(...f)).map(m => m.to).sort((a, b) => a - b);
  G.setVariant('must'); G.init(); assert.equal(G.soldiers, 24); assert.equal(G.officers, 2); assert.equal(G.FORT.length, 9); assert.equal(G.held(), 0);
  set([[4, 2], [4, 3], [2, 0], [2, 6], [2, 1], [5, 3]], [[0, 2]]); assert.deepEqual(to(0, [4, 2]), [at(3, 1), at(3, 2), at(3, 3)], 'ahead and slantwise where r + c is even'); assert.deepEqual(to(0, [4, 3]), [at(3, 3)], 'straight ahead only elsewhere'); assert.deepEqual(to(0, [2, 0]), [], 'the next point is taken'); assert.deepEqual(to(0, [2, 6]), [at(2, 5)], 'inwards on the top of an arm'); assert.deepEqual(to(0, [2, 1]), [at(2, 2)]);
  set([[1, 3], [2, 4], [6, 6]].slice(0, 2).concat([[4, 4]]), [[0, 2], [0, 4]]); let L = G.legal(1); assert.ok(L.every(m => m.caps.length), 'must take'); G.setVariant('huff'); L = G.legal(1); assert.ok(L.some(m => !m.caps.length));
  set([[1, 2]], [[0, 2], [3, 0]]); const r = G.apply(G.legal(1).find(m => m.from === at(3, 0))); assert.deepEqual(r.huffed, [at(0, 2)]); assert.equal(G.officers, 1, 'the one that missed it goes');
  G.setVariant('must'); set([[1, 2], [2, 3], [3, 3]], [[0, 2], [0, 4]]); G.b[at(2, 3)] = 0; G.b[at(2, 2)] = 0; const two = G.legal(1).filter(m => m.caps.length); assert.ok(two.length); G.apply(two[0]); assert.ok(G.soldiers < 3);
  set(G.FORT.map(i => [(i / 7) | 0, i % 7]), [[6, 3]]); assert.equal(G.result(1).winner, 0); set([[4, 3], [4, 4]], [[0, 2]]); assert.equal(G.result(0).winner, 1, 'too few'); set([[6, 6]], []); assert.equal(G.result(0).winner, 0);
  for (const v of ['must', 'huff']) for (let k = 0; k < 6; k++) { G.setVariant(v); runOut(G, [['gentle', 'fair'], ['fair', 'gentle']][k % 2], 260); } G.setVariant('must');
});
test('Agon: the rings, captures and their return, the throne', () => {
  const G = rules.agon, id = (q, r) => G.CELLS.findIndex(c => c[0] === q && c[1] === r), clear = () => { G.setVariant('set'); G.init(); G.b.fill(0); };
  G.setVariant('set'); G.init(); assert.equal(G.CELLS.length, 91); assert.equal(G.OUTER.length, 30); assert.equal(new Set(G.OUTER).size, 30); assert.ok(G.OUTER.every(i => G.RING[i] === 5)); assert.deepEqual([1, 2, 3, 4].map(v => G.b.filter(x => x === v).length), [6, 1, 6, 1]); assert.equal(G.b[id(0, 5)], 2); assert.equal(G.b[id(0, -5)], 4);
  const round = G.OUTER.map(i => G.b[i]).filter(Boolean).map(v => (v > 2 ? 1 : 0)); round.forEach((v, k) => assert.notEqual(v, round[(k + 1) % 14], 'the sides alternate')); for (const pl of [0, 1]) for (const m of G.legal(pl)) assert.ok(G.RING[m.to] <= G.RING[m.from]);
  clear(); G.b[id(0, 1)] = 1; G.b[id(1, 1)] = 2; G.b[id(-3, 0)] = 4; assert.ok(!G.legal(0).some(m => m.to === G.THRONE), 'no guard on the throne, and the queen is not beside it'); G.b[id(1, 0)] = 2; G.b[id(1, 1)] = 0; assert.ok(G.legal(0).some(m => m.to === G.THRONE));
  clear(); G.b[id(0, 3)] = 1; G.b[id(-3, 1)] = 3; G.b[id(2, 2)] = 1; G.b[id(1, 2)] = 3; G.b[id(-4, 0)] = 4; // a red guard at (1,2): white at (0,3) and (2,1) would hold it
  let r = G.apply(G.legal(0).find(m => m.from === id(2, 2) && m.to === id(2, 1))); assert.deepEqual(r.caps, [id(1, 2)]); let L = G.legal(1); assert.ok(L.length && L.every(m => m.kind === 'back' && m.from === id(1, 2) && G.RING[m.to] === 5), 'a guard goes to the edge'); G.apply(L[0]); assert.deepEqual(G.out[1], []);
  clear(); G.b[id(0, 3)] = 1; G.b[id(2, 2)] = 1; G.b[id(1, 2)] = 4; G.b[id(-3, 1)] = 3; G.apply({ pl: 0, from: id(2, 2), to: id(2, 1) }); L = G.legal(1); assert.ok(L.every(m => m.from === id(1, 2))); assert.ok(L.some(m => m.to === G.THRONE), 'a queen may go anywhere'); assert.ok(!L.some(m => m.to === id(1, 2)));
  clear(); G.b[id(0, 1)] = 3; G.b[id(0, 3)] = 3; G.b[id(1, 2)] = 1; assert.ok(!G.legal(0).some(m => m.to === id(0, 2)), 'not between two enemies');
  for (const throne of [2, 0, 4]) { clear(); G.INNER.slice(1).forEach(i => { G.b[i] = 1; }); G.b[G.THRONE] = throne; const [q, s] = G.CELLS[G.INNER[0]], from = id(2 * q, 2 * s); G.b[from] = 1; if (throne !== 2) G.b[id(5, 0)] = 2; G.apply({ pl: 0, from, to: G.INNER[0] }); assert.equal(G.result(1).winner, throne === 2 ? 0 : 1); }
  G.setVariant('place'); G.init(); assert.equal(G.b.filter(Boolean).length, 2); for (let k = 0; k < 12; k++) { const m = G.legal(k % 2); assert.ok(m.every(x => x.kind === 'place' && x.to !== G.THRONE)); G.apply(m[k * 3]); } assert.deepEqual(G.hand, [0, 0]); assert.ok(G.legal(0).every(m => !m.kind));
  for (const lvl of ['gentle', 'fair', 'sharp']) { rules.setLevel(lvl); clear(); G.b[id(0, 3)] = 1; for (let k = 0; k < 12; k++) { assert.deepEqual(G.aiPlan(1, 2).map(m => m.kind), ['pass'], 'a Scribe with no move passes'); assert.equal(G.aiPlan(0, 3).length, 1, 'and is thought about'); } }
  const whole = g => assert.deepEqual([1, 2, 3, 4].map(v => g.b.filter(x => x === v).length), [6, 1, 6, 1]); for (let k = 0; k < 6; k++) { G.setVariant('set'); runOut(G, [['gentle', 'fair'], ['fair', 'gentle']][k % 2], 400, whole); }
});
test('Four in a Row: the fall, the lines, and a Scribe that finishes', () => {
  const G = rules.fourrow, drop = s => { G.init(); [...s].forEach((c, k) => G.apply({ pl: k % 2, col: +c })); return G.result(0); };
  assert.equal(G.LINES.length, 69); assert.equal(drop('01010'), null); assert.equal(drop('0101010').winner, 0); assert.deepEqual(G.line.slice().sort((a, b) => a - b), [0, 1, 2, 3]); assert.equal(drop('6061626').winner, 0, 'upright'); assert.equal(drop('0011223').winner, 0, 'across'); assert.equal(drop('01122323363').winner, 0, 'slanting');
  G.init(); for (let k = 0; k < 6; k++) G.apply({ pl: k % 2, col: 2 }); assert.ok(!G.legal(0).some(m => m.col === 2), 'a full chute');
  rules.setLevel('sharp'); drop('001122'); assert.equal(G.aiPlan(0, 4)[0].col, 3, 'takes the win'); drop('030303'.slice(0, 5)); assert.equal(G.aiPlan(1, 4)[0].col, 0, 'and stops one'); const kept = JSON.stringify(G.snapshot()); G.aiPlan(1, 6); assert.equal(JSON.stringify(G.snapshot()), kept, 'thinking leaves the board as it was');
  let w = 0; for (let k = 0; k < 20; k++) { const r = runOut(G, k % 2 ? ['gentle', 'fair'] : ['fair', 'gentle'], 43); if (r.winner === k % 2) w++; } assert.ok(w > 12, `Fair wins ${w} of 20`);
});
test('Bulls and Cows: the answers, the round, and a Scribe that reasons', () => {
  const G = rules.bulls; assert.deepEqual(G.answer([1, 2, 3, 4], [4, 2, 7, 1]), [1, 2]); assert.deepEqual(G.answer([0, 1, 2, 3], [0, 1, 2, 3]), [4, 0]); assert.deepEqual(G.answer([5, 6, 7, 8], [0, 1, 2, 3]), [0, 0]);
  const hide = (a, b) => { G.init(); for (const [pl, s] of [[0, a], [1, b]]) { for (const d of s) { assert.ok(G.legal(pl).some(m => m.kind === 'hide' && m.card === pl * 10 + d)); G.apply({ pl, kind: 'hide', card: pl * 10 + d }); } assert.ok(!G.legal(pl).some(m => m.kind === 'hide')); G.apply({ pl, kind: 'ready' }); } }, ask = (pl, g) => { assert.equal(G.toMove, pl); g.forEach(d => G.apply({ pl, kind: 'digit', d })); return G.apply({ pl, kind: 'ask' }); };
  G.setVariant('4'); hide([4, 2, 7, 1], [9, 0, 5, 3]); assert.equal(G.stage, 'guess'); assert.deepEqual(ask(0, [9, 5, 0, 1]).moveFacts.said, [1, 2]); ask(1, [1, 2, 3, 4]); assert.deepEqual(G.tries[1][0], { d: [1, 2, 3, 4], bulls: 1, cows: 2 }); ask(0, [9, 0, 5, 3]); assert.equal(G.result(), null, 'the round is finished'); ask(1, [4, 2, 7, 1]); assert.equal(G.result().winner, -1);
  hide([4, 2, 7, 1], [9, 0, 5, 3]); ask(0, [9, 0, 5, 3]); ask(1, [0, 1, 2, 3]); assert.equal(G.result().winner, 0);
  let n = 0, most = 0; for (let k = 0; k < 40; k++) { G.setVariant(k % 4 ? '4' : '3'); G.init(); rules.setLevel(k % 2 ? 'sharp' : 'fair'); while (!G.over) for (const m of G.aiPlan(G.passTurn())) { const pl = m.pl; assert.ok(G.legal(pl).some(x => x.kind === m.kind && x.d === m.d && x.card === m.card)); G.apply(m); } const t = Math.max(...G.tries.map(x => x.length)); n += t; most = Math.max(most, t); } assert.ok(most <= 11 && n / 40 < 7.5, `${n / 40} guesses, ${most} at most`); G.setVariant('4');
  const was = Math.random; for (const lvl of ['fair', 'sharp']) { rules.setLevel(lvl); hide([4, 2, 7, 1], [9, 0, 5, 3]); ask(0, [0, 1, 2, 3]); G.secret[0] = [4, 2, 7, 1]; const pick = () => { let x = 99; Math.random = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x80000000); try { return JSON.stringify(G.aiPlan(1)); } finally { Math.random = was; } }, a = pick(); G.secret[0] = [8, 6, 5, 0]; assert.equal(pick(), a, 'it does not look at your number'); }
});
test('Sugoroku: the road to Kyoto, its stations, and the exact throw', () => {
  const G = rules.sugoroku; G.players = 2; G.init(); assert.equal(G.NAMES.length, 55); assert.equal(new Set(G.NAMES).size, 55); assert.deepEqual([G.NAMES[0], G.NAMES[10], G.NAMES[41], G.NAMES[53], G.NAMES[54]], ['Nihonbashi', 'Hakone', 'Miya', 'Ōtsu', 'Kyoto']);
  const go = (at, v) => { G.pos[0][0] = at; const m = G.legal(0, v, { faces: [v], value: v })[0]; G.apply(m); return m; };
  assert.equal(go(0, 2).to, 3, 'the ferry'); go(8, 2); assert.deepEqual(G.skip, [1, 0]); assert.match(G.skipTurn(0), /Hakone/); assert.equal(G.skipTurn(0), ''); assert.ok(G.extra(go(18, 2)), 'Mariko: again'); assert.ok(!G.extra(go(18, 1))); assert.equal(go(28, 3).to, 30); assert.equal(go(50, 2).to, 50); assert.equal(go(53, 1).to, 54); assert.ok(G.done(0)); assert.equal(go(53, 3).to, 50, 'one to Kyoto, two back to 52, and the wrong road from there');
  for (const n of [2, 3, 4]) { G.players = n; G.init(); let pl = 0, k = 0; while (!G.seatList().some(s => G.done(s))) { assert.ok(k++ < 3000); if (!G.skipTurn(pl)) { const r = G.roll(), m = G.legal(pl, r.value, r)[0]; G.apply(m); assert.ok(G.pos[pl][0] >= 0 && G.pos[pl][0] <= 54); if (G.extra(m)) continue; } pl = G.nextSeat(pl); } } G.players = 2;
});
test('Renju: what black may not play', () => {
  const G = rules.gomoku, at = (r, c) => r * 15 + c, no = (B, W, p) => { G.init(); B.forEach(([r, c]) => { G.b[at(r, c)] = 1; }); W.forEach(([r, c]) => { G.b[at(r, c)] = 2; }); G.ply = 8; const f = G.forbidden(at(...p)); assert.equal(G.legal(0).some(m => m.at === at(...p)), !f); assert.ok(G.legal(1).some(m => m.at === at(...p)), 'white may'); return f; };
  G.setVariant('renju'); assert.equal(no([[7, 5], [7, 6], [5, 7], [6, 7]], [], [7, 7]), true, 'two open threes'); assert.equal(no([[7, 5], [7, 6], [5, 7], [6, 7]], [[7, 4]], [7, 7]), false, 'one of them closed'); assert.equal(no([[7, 4], [7, 6], [4, 7], [6, 7]], [], [7, 7]), true, 'split threes'); assert.equal(no([[7, 4], [7, 5], [7, 6], [5, 7], [6, 7]], [[7, 3]], [7, 7]), false, 'a four and a three');
  assert.equal(no([[7, 4], [7, 5], [7, 6], [4, 7], [5, 7], [6, 7]], [[7, 3], [3, 7]], [7, 7]), true, 'two fours'); assert.equal(no([[7, 3], [7, 5], [7, 6], [7, 9]], [], [7, 7]), true, 'two fours on one line'); assert.equal(no([[7, 4], [7, 5], [7, 6]], [], [7, 7]), false, 'a straight four'); assert.equal(no([[7, 3], [7, 4], [7, 5], [7, 7], [7, 8]], [], [7, 6]), true, 'six'); assert.equal(no([[7, 3], [7, 4], [7, 5], [7, 6], [5, 7], [6, 7], [8, 7], [9, 7], [10, 7]], [], [7, 7]), false, 'five comes first');
  assert.equal(no([[7, 5], [7, 6], [7, 2], [7, 10], [5, 7], [6, 7]], [], [7, 7]), false, 'a three that can never be an open four');
  G.init(); [0, 1, 2, 4, 5].forEach(c => { G.b[at(3, c)] = 2; }); G.apply({ pl: 1, at: at(3, 3) }); assert.equal(G.win, 1, 'white wins with six'); G.setVariant('free'); assert.equal(no([[7, 5], [7, 6], [5, 7], [6, 7]], [], [7, 7]), false);
  for (let k = 0; k < 4; k++) { G.setVariant('renju'); G.init(); let pl = 0, r; while (!(r = G.result(pl))) { rules.setLevel(['fair', 'gentle'][(pl + k) % 2]); const m = G.aiPlan(pl)[0]; if (pl === 0) assert.ok(!G.forbidden(m.at), 'the Scribe keeps the rule'); G.apply(m); pl = 1 - pl; } } G.setVariant('free');
});
test('The Game of Hope: the leaflet\'s cards, the held, the box, and going back', () => {
  const G = rules.hope, go = (pl, at, a, b, k = 0) => { G.pos[pl][0] = at; const L = G.legal(pl, a + b, { faces: [a, b], value: a + b }); G.apply(L[k]); return G.pos[pl][0]; };
  G.players = 2; G.init(); assert.deepEqual([G.pot, ...G.purse], [16, 20, 20]); assert.equal(G.NAMES.length, 37); const pack = G.CARDS.slice(1); assert.equal(new Set(pack).size, 36); for (const s of [0, 1, 2, 3]) assert.equal(pack.filter(c => c.endsWith(':' + s)).length, 9, 'nine of each suit');
  assert.equal(go(0, 0, 1, 2), 12, 'the Ship'); assert.equal(go(0, 2, 1, 3), 2, 'the Thundercloud'); assert.equal(go(0, 12, 1, 1), 5, 'the Fox'); assert.equal(go(0, 20, 1, 1), 20, 'the Path'); assert.equal(go(0, 20, 2, 4), 20, 'the Book'); assert.equal(go(0, 20, 5, 3), 31, 'the Youth'); assert.equal(go(0, 20, 5, 4), 32, 'the Girl');
  G.init(); go(0, 2, 1, 1); assert.deepEqual([G.pot, G.purse[0]], [18, 18], 'the House'); go(0, 5, 1, 1); assert.deepEqual([G.pot, G.purse[0]], [21, 15], 'the Snake'); go(0, 10, 3, 3); assert.deepEqual([G.pot, G.purse[0]], [15, 21], 'the Star'); G.pot = 1; go(0, 20, 2, 3); assert.deepEqual([G.pot, G.purse[0]], [0, 22], 'no more than the box holds'); G.purse[0] = 1; go(0, 17, 1, 1); assert.deepEqual([G.pot, G.purse[0]], [1, 0]);
  G.init(); go(0, 5, 1, 2); assert.ok(G.held[0]); let L = G.legal(0, 5, { faces: [2, 3], value: 5 }); assert.equal(L.length, 1); G.apply(L[0]); assert.equal(G.pos[0][0], 8, 'still there'); assert.ok(G.held[0]); G.apply(G.legal(0, 4, { faces: [2, 2], value: 4 })[0]); assert.equal(G.pos[0][0], 12, 'a double, and moved'); assert.ok(!G.held[0]);
  G.init(); go(0, 5, 1, 2); go(1, 5, 1, 2); assert.deepEqual(G.held, [false, true], 'the newcomer takes the place');
  G.init(); G.pos[0][0] = 5; L = G.legal(0, 6, { faces: [2, 4], value: 6 }); assert.deepEqual(L.map(m => [m.to, m.pay]), [[11, 2], [13, 0]]); assert.ok(L.every(m => m.label)); G.pos[0][0] = 20; L = G.legal(0, 4, { faces: [1, 3], value: 4 }); assert.deepEqual(L.map(m => m.to), [28, 29]); G.apply(L[0]); assert.equal(G.pos[0][0], 28, 'and waits there');
  assert.equal(G.land(32, 8), 28, 'the leaflet\'s own example'); assert.equal(go(0, 34, 1, 1), 36); assert.ok(G.held[0]); assert.equal(go(1, 30, 2, 3), 35); assert.ok(G.done(1)); assert.equal(G.pot, 0);
  assert.ok(G.waits()[0][0] > 20 && G.waits()[0][0] < 32); for (const n of [2, 3, 4]) for (let k = 0; k < 60; k++) { G.players = n; G.init(); const all = G.pot + G.purse.reduce((a, b) => a + b); let pl = 0, t = 0; while (!G.seatList().some(s => G.done(s))) { assert.ok(t++ < 4000); const r = G.roll(), M = G.legal(pl, r.value, r); G.apply(G.aiPlan(pl, M)[0]); assert.equal(G.pot + G.purse.reduce((a, b) => a + b), all, 'no mark is lost'); assert.ok(G.pot >= 0 && G.purse.every(x => x >= 0)); pl = G.nextSeat(pl); } } G.players = 2;
});
test('Flicked discs: the physics keeps momentum, ends still, and gives the same answer twice', () => {
  const G = rules.carrom, near = (a, b, e, m) => assert.ok(Math.abs(a - b) < e, `${m}: ${a} and ${b}`);
  for (const d of [-2000, -700, 0, 333, 2000]) { const [x, z] = G.dir(d); near(x * x + z * z, 1, 1e-12, 'a unit vector'); } assert.deepEqual(G.dir(0), [0, 1]);
  // A half-ball hit on a lone man: it leaves along the line of centres.
  G.init(); G.broken = true; G.men = [[0, 0, 0]]; const u = 36.15, f = [], m = G.shot(0, 0, G.aimAt(0, 0, -u * 0.5, u * 0.8660254), 1500); G.run(m, f);
  const hit = f.findIndex(p => p[0][0] !== 0 || p[0][1] !== 0), [x, z] = f[hit + 2][0]; near(x / -z, 0.5 / 0.8660254, 0.02, 'the line of centres');
  const a = JSON.stringify(G.run(m).D), b = JSON.stringify(G.run(m).D); assert.equal(a, b); assert.ok(G.run(m).D.every(o => o.vx === 0 && o.vz === 0));
  // The spread of the opening: nothing lost, nothing overlapping at the end, everything on the board.
  G.init(); assert.deepEqual([0, 1, 2].map(c => G.men.filter(m => m[0] === c).length), [9, 9, 1]); const D = G.run(G.shot(0, 0, 0, 4200)).D.filter(o => !o.out); for (const p of D) { assert.ok(Math.abs(p.x) <= 370 && Math.abs(p.z) <= 370); for (const q of D) if (p !== q) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > p.r + q.r - 0.6); }
});
test('Crokinole: the must-hit rule, the hole, the lines and the count', () => {
  const G = rules.crokinole, shoot = (pl, p, x, z, v) => G.apply(G.shot(pl, p, G.aimAt(pl, p, x, z), v));
  G.setVariant('one'); G.init(); assert.ok(shoot(0, 0, 0, 0, 975).twenty === 1); assert.equal(G.twenties[0], 1); assert.equal(G.left[0], 11); assert.equal(G.passTurn(), 1);
  let r = shoot(1, 0, 0, 0, 500); assert.equal(r.valid, false, 'short of the middle'); assert.equal(G.discs.length, 0); r = shoot(0, 0, 30, 60, 860); assert.ok(r.valid); assert.equal(G.discs.length, 1);
  r = shoot(1, 500, 250, 0, 700); assert.equal(r.valid, false); assert.equal(G.discs.length, 1, 'a miss comes off'); G.discs = [[0, 0, 60], [1, 0, 200]]; G.toMove = 1; r = shoot(1, 0, 0, 60, 1500); assert.ok(r.valid && r.hits);
  G.discs = [[0, 0, 150], [1, 200, -200]]; G.toMove = 0; r = shoot(0, 0, 0, 0, 1000); assert.equal(r.valid, false); assert.equal(G.discs.filter(d => d[0] === 0).length, 0, 'the shot and the disc of its own that it struck');
  G.discs = [[0, 0, 85.6], [0, 0, 86], [0, 187, 0], [0, 188, 0], [1, 260, 0]]; G.twenties = [1, 2]; assert.deepEqual([G.sum(0), G.sum(1)], [15 + 10 + 10 + 5 + 20, 5 + 40], 'on a line: the lower');
  assert.ok(G.blocked(0, 0) === false); const s = G.spot(0, 0); G.discs = [[1, s[0], s[1] - 20]]; assert.ok(G.blocked(0, 0)); G.toMove = 0; assert.equal(G.can(G.shot(0, 0, 0, 900)), false); assert.ok(G.can(G.legal(0)[0]), 'another place is offered');
  assert.deepEqual((({ p, d, v }) => [p, d, v])(G.shot(0, 1e9, -1e9, NaN)), [1000, -2000, G.VMIN], 'an aim is kept to its limits');
  for (const v of ['one', 'four', 'hundred']) { G.setVariant(v); G.init(); rules.setLevel('gentle'); let n = 0; while (!G.ended()) { assert.ok(n++ < 800); const pl = G.passTurn(); assert.equal(G.legal(pl).length, 1); assert.equal(G.legal(1 - pl).length, 0); G.apply(G.aiPlan(pl)[0]); assert.ok(G.discs.every(d => Math.hypot(d[1], d[2]) <= 304.8)); } if (v === 'one') assert.equal(n, 24); if (v === 'four') assert.ok(n >= 96 && G.score[0] + G.score[1] >= 8); if (v === 'hundred') assert.ok(Math.max(...G.score) >= 100); } G.setVariant('one'); rules.setLevel('fair');
});
test('Carrom: the turn, the due, the queen and her cover, and the last man', () => {
  const G = rules.carrom, set = (men, o = {}) => { G.setVariant('board'); G.init(); G.broken = true; G.men = men; G.pot = [9 - men.filter(m => m[0] === 0).length, 9 - men.filter(m => m[0] === 1).length]; Object.assign(G, o); };
  const far = [[1, -200, -200], [0, -200, 0]], at = 300, pot = () => G.apply(G.shot(0, 0, G.aimAt(0, 0, at - 25.5, -at + 25.5), 2600)); // a man on the way to the far right pocket
  set([[0, at, -at], ...far]); let r = pot(); assert.equal(r.own, 1, r.note); assert.equal(G.passTurn(), 0, 'pocketed: play again'); assert.equal(G.pot[0], 9 - 1);
  set([[1, at, -at], ...far]); r = pot(); assert.equal(r.theirs, 1); assert.equal(G.passTurn(), 1); assert.equal(G.pot[1], 8, 'it counts for them');
  set([[2, at, -at], ...far, [0, 0, -100]]); r = pot(); assert.equal(G.queen, 'wait', r.note); assert.equal(G.passTurn(), 0); r = G.apply(G.shot(0, 0, 0, 300)); assert.equal(G.queen, null, r.note); assert.ok(G.men.some(m => m[0] === 2 && m[1] === 0), 'she goes back'); assert.equal(G.passTurn(), 1);
  set([[0, at, -at], ...far], { queen: 'wait' }); pot(); assert.equal(G.queen, 0, 'covered');
  set([[2, at, -at], [1, -200, -200], ...Array.from({ length: 9 }, (_, k) => [0, -300 + k * 40, 100])]); r = pot(); assert.equal(G.queen, null, 'no man in yet'); assert.equal(G.passTurn(), 1);
  set([[0, at, -at], [1, -200, -200], [1, -200, 0]], { queen: 0 }); pot(); assert.deepEqual([G.final().winner, G.score[0]], [0, 5], 'two men and the queen'); set([[0, at, -at], [1, -200, -200]], { queen: 1 }); pot(); assert.deepEqual([G.final().winner, G.score[0]], [0, 1]);
  set([[0, at, -at], [1, -200, -200], [2, 0, -330]]); pot(); assert.deepEqual([G.final().winner, G.score[1]], [1, 3], 'the last man before the queen'); set([[1, at, -at], [0, -200, 0], [0, -200, 60]], { queen: 0 }); pot(); assert.deepEqual([G.final().winner, G.score[1]], [1, 5], 'their last man');
  // The striker in a pocket: a due, owed if there is nothing to pay it with.
  const foul = () => G.apply(G.shot(0, 0, G.aimAt(0, 0, 347, -347), 2500)); set(far); r = foul(); assert.ok(r.striker, r.note); assert.equal(G.pot[0], 7); assert.equal(G.onBoard(0), 2); assert.equal(G.passTurn(), 1);
  set([[1, -200, -200], ...Array.from({ length: 9 }, (_, k) => [0, -300 + k * 30, 100])]); G.men = G.men.filter(m => m[1] < 0); G.pot[0] = 0; foul(); assert.equal(G.due[0], 1);
  G.init(); for (let k = 0; k < 3; k++) { assert.equal(G.passTurn(), 0); G.apply(G.shot(0, 1000, 1990, 300)); } assert.equal(G.passTurn(), 1, 'three tries at the break');
  for (const v of ['board', 'game']) { G.setVariant(v); G.init(); rules.setLevel('gentle'); let n = 0; while (!G.ended()) { assert.ok(n++ < 2600); const pl = G.passTurn(); G.apply(G.aiPlan(pl)[0]); if (!G.ended()) { assert.deepEqual([0, 1].map(s => G.onBoard(s) + G.pot[s]), [9, 9]); assert.equal(G.men.filter(m => m[0] === 2).length, G.queen === null ? 1 : 0); } } } G.setVariant('board'); rules.setLevel('fair');
});
test('Hare and Hounds: the board, the moves, both ways to win, and the whole game worked out', () => {
  const G = rules.hares; G.setVariant('hounds'); G.init(); assert.equal(G.first, 0); assert.equal(G.ADJ.flat().length, 44, 'twenty-two lines');
  assert.deepEqual(G.legal(0).filter(m => m.from === 0).map(m => m.to), [2], 'the two beside it are taken'); assert.ok(G.legal(0).every(m => G.COL[m.to] >= G.COL[m.from]), 'hounds never go back');
  G.hounds = [7, 8, 9]; G.hare = 10; assert.equal(G.legal(1).length, 0); assert.equal(G.result(1).winner, 0, 'hemmed in');
  G.init(); G.hounds = [4, 5, 7]; G.hare = 3; G.apply(G.legal(1).find(m => m.to === 2)); assert.equal(G.result(0).winner, 1, 'past them all');
  G.init(); G.hounds = [1, 2, 0]; G.hare = 10; for (let k = 0; !G.over; k++) { assert.ok(k < 10); G.apply(G.legal(0).find(m => G.COL[m.to] === G.COL[m.from])); G.hare = 10; if (k < 9) assert.equal(G.over, null); else assert.equal(G.over.winner, 1, 'ten without an advance'); }
  rules.setLevel('sharp'); for (const v of ['hounds', 'hare']) { G.setVariant(v); G.init(); let pl = G.first, n = 0, r; while (!(r = G.result(pl))) { assert.ok(n++ < 24, 'Lucas: at most twelve moves'); G.apply(G.aiPlan(pl)[0]); pl = 1 - pl; } assert.equal(G.side(r.winner), 'hounds', 'with the best play the hounds win'); }
  G.setVariant('hounds'); rules.setLevel('fair');
});
test('Dablot: who may take whom, chains, compulsion, and the three goals', () => {
  const G = rules.dablot, at = (r, x) => G.AT.findIndex(p => p[0] === r && p[1] === x), set = (v, men) => { G.setVariant(v); G.init(); G.b.fill(0); for (const [r, x, k] of men) G.b[at(r, x)] = k; };
  G.setVariant('king'); G.init(); assert.equal(G.AT.length, 72); assert.deepEqual([G.count(0), G.count(1)], [30, 30]); assert.equal(G.legal(0).length, 15);
  for (let a = 1; a <= 3; a++) for (let d = 1; d <= 3; d++) { set('must', [[4, 4, a], [5, 5, -d], [12, 0, -1]]); assert.equal(G.legal(0).some(m => m.cap), a >= d, `${a} takes ${d}`); }
  set('must', [[4, 4, 1], [5, 5, -1], [7, 7, -1], [0, 0, 1], [12, 0, -1]]); let L = G.legal(0); assert.ok(L.length && L.every(m => m.caps && m.from === at(4, 4)), 'it must take'); assert.deepEqual(L.map(m => m.caps.length).sort(), [1, 2], 'and may stop'); const m = L.find(q => q.caps.length === 2); G.apply(m); assert.equal(G.b[at(8, 8)], 1); assert.equal(G.count(1), 1);
  set('free', [[4, 4, 1], [5, 5, -1], [12, 0, -1]]); L = G.legal(0); assert.ok(L.some(q => q.cap) && L.some(q => !q.cap));
  for (const [v, over] of [['king', true], ['must', false]]) { set(v, [[4, 4, 3], [5, 5, -3], [12, 0, -1]]); G.apply(G.legal(0).find(q => q.cap)); assert.equal(!!G.over, over, v); if (over) assert.equal(G.over.winner, 0); }
  set('must', [[4, 4, 3], [5, 5, -1]]); G.apply(G.legal(0).find(q => q.cap)); assert.equal(G.result(1).winner, 0, 'nothing left');
  G.setVariant('king'); G.init(); let pl = 0, n = 0; while (!G.result(pl) && n++ < 40) { G.apply(G.aiPlan(pl, 1)[0]); pl = 1 - pl; } assert.equal(rules.dablot.b.length, 72);
});
test('Sáhkku: sleeping and waking, the round, taking, and the king who changes sides', () => {
  const G = rules.sahkku, throwing = (...f) => { const v = f.reduce((a, b) => a + b, 0); return G.legal(0, v, { faces: f, value: v }); }; G.init();
  assert.equal(new Set(G.CELL[0]).size, 45); for (let t = 0; t < 60; t++) assert.equal(G.CELL[1][t], 44 - G.CELL[0][t], 'the same round, from the other side');
  assert.equal(throwing(2, 3, 0).length, 0, 'all asleep'); let L = throwing(1, 3, 0); assert.deepEqual(L.map(m => [G.pc[m.i].t, m.to]), [[14, 29]], 'only the last has room'); let r = G.apply(L[0]); assert.ok(G.pc[14].on); assert.ok(r.followUp.every(m => m.i === 14 && m.die === 3)); r = G.apply(r.followUp[0]); assert.equal(G.cell(G.pc[14]), 26); assert.ok(!r.followUp || !r.followUp.length);
  // Onto the king: he joins; and he is won back by an enemy who reaches him.
  G.init(); Object.assign(G.pc[14], { t: 21, on: true }); assert.equal(G.CELL[0][21], 23); r = G.apply(throwing(1, 0, 0).find(m => m.i === 14)); assert.equal(G.kingOf, 0);
  L = throwing(2, 0, 0).filter(m => m.king); assert.ok(L.length >= 2); assert.ok(L.every(m => { const d = Math.abs(m.to - 22); return d === 2; }), 'straight, along the row; a row up and down is too near for two');
  // A woken enemy is taken; a sleeping one bars the way.
  G.init(); Object.assign(G.pc[14], { t: 29, on: true }); const cell = G.CELL[0][30]; assert.equal(throwing(1, 0, 0).some(m => m.i === 14), false, 'asleep: safe'); const e = G.pc.findIndex(p => p.pl === 1 && G.cell(p) === cell); G.pc[e].on = true; const cap = throwing(1, 0, 0).find(m => m.i === 14); assert.ok(cap.cap); r = G.apply(cap); assert.equal(G.pc[e].alive, false); assert.equal(G.count(1), 14);
  for (const lv of ['gentle', 'fair']) { rules.setLevel(lv); G.init(); let pl = 0, n = 0; while (!G.over) { assert.ok(n++ < 300); const x = G.roll(), ms = G.legal(pl, x.value, x); if (ms.length) for (const m of G.aiPlan(pl, ms)) G.apply(m); assert.ok(G.pc.every(p => p.alive || true)); const c = G.pc.filter(p => p.alive).map(p => G.cell(p)); assert.equal(new Set(c).size, c.length, 'one soldier to a line'); pl = 1 - pl; } } rules.setLevel('fair');
});
test('Komikan: a puma beyond the middle, twelve dogs, and five to win', () => {
  const G = rules.adugo; for (const v of ['kdogs', 'kpuma']) { G.setVariant(v); G.init(); assert.equal(G.b.filter(x => x === 1 || x === 2).length, 13); assert.ok(/puma/.test(G.rules.join(' ')) && !/The jaguar/.test(G.rules.join(' '))); } G.setVariant('dogs'); G.init(); assert.ok(/fourteen/.test(G.rules[0]));
});
test('Agon: a side with no move passes, and no game stops for want of one', () => {
  const G = rules.agon, at = (q, r) => G.CELLS.findIndex(c => c[0] === q && c[1] === r); G.setVariant('set'); G.init(); G.b.fill(0); G.b[at(0, 0)] = 2; [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]].forEach(([q, r]) => { G.b[at(q, r)] = 3; });
  const L = G.legal(0); assert.deepEqual(L.map(m => [m.kind, m.pass]), [['pass', true]], 'a queen on the throne steps nowhere'); G.apply(L[0]); assert.deepEqual([G.ply, G.quiet], [1, 1]);
  for (let g = 0; g < 600; g++) { G.setVariant(g % 2 ? 'place' : 'set'); G.init(); let pl = 0, n = 0; while (!G.result(pl)) { assert.ok(n++ < 300); const ms = G.legal(pl); assert.ok(ms.length); G.apply(ms[(Math.random() * ms.length) | 0]); pl = 1 - pl; } } G.setVariant('set');
});
test('Karuta: a hundred poems whose readings agree with their kana, told apart as players tell them', () => {
  const P = rules.karuta.POEMS, G = rules.karuta; assert.equal(P.length, 100); const n = {};
  P.forEach((p, i) => {
    const L = p.syl.map(l => l.length); assert.equal(L.length, 5); assert.equal(L[0] + L[1] + L[2], [...p.up].length, `poem ${i + 1}, the opening`); assert.equal(L[3] + L[4], [...p.low].length, `poem ${i + 1}, the closing`);
    assert.equal(p.syl.map(l => l.join('')).join('/').toLowerCase(), p.read.join('/').toLowerCase()); assert.ok(p.says.length > 30 && p.poet);
    let k = 1; while (P.some((q, j) => j !== i && p.key.slice(0, k).every((x, h) => q.key[h] === x))) k++; n[k] = (n[k] || 0) + 1;
  });
  assert.deepEqual(n, { 1: 7, 2: 42, 3: 37, 4: 6, 5: 2, 6: 6 }, 'the deciding syllables, as players count them'); assert.equal(new Set(P.map(p => p.low)).size, 100);
  for (const p of [0, 57]) { let was = 0; for (let k = 1; k <= G.length(p); k++) { const t = G.moment(p, k); assert.ok(t > was); assert.equal(G.heard(p, t), k); assert.equal(G.heard(p, t - 1), k - 1); was = t; } }
});
test('Karuta: who was first, faults, what cancels out, and the end', () => {
  const G = rules.karuta, set = (a, b, poem, foe = []) => { G.setVariant('short'); G.init(); G.mat = [a.slice(), b.slice()]; G.read = [poem]; G.dead = 10; G.at = 0; G.poem = poem; G.stage = 'read'; G.foe = foe.map(([t, card]) => ({ t, card })); }, touch = (card, t) => G.apply({ pl: 0, kind: 'touch', card, t }), n = () => [G.count(0), G.count(1)];
  G.setVariant('full'); G.init(); assert.deepEqual([G.count(0), G.count(1), G.dead], [25, 25, 50]); G.setVariant('short'); G.init(); assert.deepEqual([G.count(0), G.count(1), G.dead], [10, 10, 10]);
  set([1, 2, 3], [4, 5, 6], 1, [[5000, 1]]); touch(1, 4000); assert.deepEqual(n(), [2, 3]); assert.equal(G.stage, 'after');
  set([1, 2, 3], [4, 5, 6], 1, [[4000, 1]]); let r = touch(1, 4300); assert.deepEqual(n(), [3, 2], 'the Scribe first, and a card sent to you'); assert.equal(r.sent.length, 1); assert.equal(G.side(1), -1);
  set([1, 2, 3], [4, 5, 6], 1, [[4000, 1]]); touch(1, 4030); assert.equal(G.taken[0], 1, 'together, on your side: yours'); set([1, 2, 3], [4, 5, 6], 4, [[4000, 4]]); touch(4, 3980); assert.equal(G.taken[1], 1, 'together, on the Scribe\'s: the Scribe\'s');
  set([1, 2, 3], [4, 5, 6], 4); touch(4, 100); assert.equal(G.stage, 'send'); assert.deepEqual(G.legal(0).map(m => m.card), [1, 2, 3]); G.apply(G.legal(0)[1]); assert.deepEqual(n(), [2, 3]); assert.equal(G.side(2), 1);
  set([1, 2, 3], [4, 5, 6], 4, [[9000, 4]]); r = touch(6, 100); assert.deepEqual(G.fault, [0, 0]); assert.ok(r.followUp); r = touch(2, 200); assert.deepEqual(G.fault, [1, 0], 'the wrong side'); touch(3, 300); assert.deepEqual(G.fault, [1, 0], 'one fault a poem'); touch(4, 400); assert.equal(G.stage, 'after', 'the card you may send and the one you are owed cancel out'); assert.deepEqual(n(), [3, 2]);
  set([1, 2, 3], [4, 5, 6], 9); touch(2, 100); assert.deepEqual(n(), [4, 2], 'its card is not on the mat'); set([1, 2, 3], [4, 5, 6], 9, [[500, 5]]); G.apply({ pl: 0, kind: 'pass' }); assert.equal(G.stage, 'send', 'a fault of the Scribe\'s');
  set([1, 2, 3], [4, 5, 6], 1, [[500, 5], [900, 1]]); r = G.apply({ pl: 0, kind: 'late', t: 600 }); assert.equal(G.fault[1], 1); assert.ok(r.followUp); G.apply({ pl: 0, kind: 'late', t: 950 }); assert.deepEqual(n(), [2, 3], 'taken by the Scribe from your side, less its fault'); assert.equal(G.stage, 'after');
  set([1], [4, 5, 6], 1); touch(1, 100); assert.equal(G.result(0).winner, 0); set([1, 2], [4], 4, [[100, 4]]); G.apply({ pl: 0, kind: 'late', t: 150 }); assert.equal(G.result(0).winner, 1); set([1], [4, 5], 4); touch(4, 100); G.apply(G.legal(0)[0]); assert.equal(G.result(0).winner, 0, 'the last card sent across');
  for (const v of ['short', 'calm', 'full']) for (const lv of ['gentle', 'fair', 'sharp']) { rules.setLevel(lv); G.setVariant(v); G.init(); let k = 0; while (!G.over) { assert.ok(k++ < 900); const all = new Set(G.mat.flat().filter(c => c !== null)); assert.equal(all.size, G.count(0) + G.count(1)); assert.equal(new Set(G.read).size, G.read.length, 'no poem is read twice'); assert.ok(G.dead >= 0); G.apply(G.aiPlan(0)[0]); } }
  G.read = []; assert.equal(G.decides(16), 2); G.read = Array.from({ length: 100 }, (_, i) => i).filter(i => i !== 16); assert.equal(G.decides(16), 1, 'fewer syllables as fewer poems are left');
  G.init(); const old = G.mat.flat().concat([90, 91, 92].filter(c => G.side(c) < 0)); G.order = old; G.at = 1; const gone = old.slice(0, 2); G.mat[0][0] = null; G.mat[0][1] = null; G.draw(); assert.equal(G.order, undefined); assert.deepEqual(G.read.slice(0, 2), gone, 'a game saved by 0.99.0 goes on'); G.init(); G.setVariant('short'); rules.setLevel('fair');
});
test('the counts on the front page agree with the hall', async () => {
  const { readFileSync } = await import('node:fs'), read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const [, all, play] = /\*\*(\d+) exhibits, (\d+) of them playable/.exec(read('docs/exhibits.md'));
  assert.ok(read('index.html').includes(`${all} exhibits, ${play} of them`), 'index.html'); assert.ok(read('README.md').includes(`| ${all} exhibits | ${play} playable tables`), 'README'); assert.ok(read('wordpress/readme.txt').includes(`${all} exhibits, ${play} of them`), 'the plugin');
  const stops = read('src/hall/09-exhibit-data.js'); assert.equal((stops.match(/\bgame: '/g) || []).length, +play, 'tables in the hall');
});
