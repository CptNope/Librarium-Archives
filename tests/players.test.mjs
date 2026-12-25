// Tables where the number of players is chosen (an engine with maxPlayers): at every count each table plays to an
// end, every seat gets its turns, and the rules speak of each seat by the name the hall gives it.
//
//   node --test tests/players.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../js/rules.js');
R.setLevel('gentle'); // quick Scribes: the point is that every seat plays, not how well
const counts = g => g.playerCounts || Array.from({ length: g.maxPlayers - 1 }, (_, k) => k + 2);
const MULTI = Object.keys(R).filter(k => R[k] && typeof R[k] === 'object' && R[k].maxPlayers);

// The names the hall gives (20-play-table.js): you, friends by colour, and a Scribe by colour.
const named = (g, kinds) => kinds.map((k, s) => (k === 'you' ? 'You' : k === 'scribe' ? `The ${g.colours[s].toLowerCase()} Scribe` : g.colours[s]));

// The hall's turn loop (23-learning-the-game.js) with the Scribe in every seat.
function playOut(g, n, kinds, maxTurns = 6000) {
  g.players = n; g.names = null; g.init();
  if (kinds) g.names = named(g, kinds);
  if (g.human) g.human = g.seatList().map(() => false);
  const notes = [], turnsBy = g.seatList().map(() => 0);
  const say = t => { if (t) notes.push(t); };
  const next = pl => (g.passTurn ? g.passTurn() : n > 2 ? g.nextSeat(pl) : 1 - pl);
  let pl = g.first || 0, result = null;
  if (!g.dice) { // a board without dice: the result is read at the start of each turn
    for (let turn = 0; turn < maxTurns && !result; turn++) {
      result = g.result(pl) || (g.ended && g.ended() ? g.final() : null); if (result) break; // (a card table ends by its own rules: ended, final)
      if (g.skipTurn) { const why = g.skipTurn(pl); if (why) { say(why); pl = next(pl); continue; } }
      const moves = g.legal(pl);
      if (!moves.length) { pl = next(pl); continue; }
      turnsBy[pl]++;
      for (const m of g.aiPlan(pl, moves)) say(g.apply(m).note);
      pl = next(pl);
    }
    return { result, notes, turnsBy };
  }
  for (let turn = 0; turn < maxTurns && !result; turn++) {
    if (g.ended && g.ended()) { result = g.final(); break; }
    if (g.skipTurn) { const why = g.skipTurn(pl); if (why) { say(why); pl = next(pl); continue; } }
    turnsBy[pl]++;
    for (let again = true, k = 0; again && k < 40; k++) {
      again = false;
      if (g.aiPre && g.preThrow(pl)) for (const step of g.aiPre(pl)) say(g.apply(step).note);
      if (g.ended && g.ended()) break;
      const r = g.roll(), moves = g.legal(pl, r.value, r);
      if (!moves.length) break;
      const plan = g.aiPlan(pl, moves);
      assert.ok(plan && plan.length, `${g.id}: a plan for seat ${pl}`);
      let m;
      for (m of plan) say(g.apply(m).note);
      if (g.done(pl)) { result = g.final ? g.final() : { winner: pl, text: g.winText ? g.winText(pl) : '' }; break; }
      again = g.extra(m, r.value);
    }
    if (!result) pl = next(pl);
  }
  return { result, notes, turnsBy };
}

for (const id of MULTI) {
  const g = R[id];
  test(`${g.name}: plays to an end with every number of players`, () => {
    // (A board without dice at two is the game the rules tests play already, with the Scribe's full search.)
    for (const n of counts(g).filter(c => g.dice || c > 2)) for (let k = 0; k < (g.dice ? 6 : 1); k++) {
      const { result, turnsBy } = playOut(g, n, null);
      assert.ok(result, `${id} for ${n}: the game ends`);
      assert.ok(Number.isInteger(result.winner) && result.winner >= -1 && result.winner < n, `${id} for ${n}: a winner among the seats (${result.winner})`);
      if (!g.passTurn) assert.ok(turnsBy.every(t => t > 0), `${id} for ${n}: every seat plays (${turnsBy})`); // at Hazard a caster can keep the dice all game
      assert.equal(g.n, n);
    }
  });
  test(`${g.name}: at a table for more than two, every seat is named as the hall names it`, () => {
    for (const n of counts(g).filter(c => c > 2)) for (let k = 0; k < (g.dice ? 4 : 1); k++) {
      const kinds = Array.from({ length: n }, (_, s) => (s === 0 ? 'you' : s % 2 ? 'scribe' : 'friend'));
      const { result, notes } = playOut(g, n, kinds);
      for (const t of notes.concat(result.text || '', result.title || '')) {
        assert.doesNotMatch(t, /undefined|NaN|\[object/, `${id} for ${n}: ${t}`);
        assert.doesNotMatch(t, /\b[Tt]he Scribe\b|\bthe other player\b/, `${id} for ${n}: a seat left unnamed in "${t}"`);
      }
    }
  });
}

test('every table for more than two names its seats and takes its count back to its default', () => {
  assert.ok(MULTI.length >= 8, MULTI.join(', '));
  for (const id of MULTI) {
    const g = R[id];
    g.players = Math.max(...counts(g)); g.init();
    assert.equal(g.colours.length, g.n, `${id}: a colour for every seat`);
    g.players = undefined; g.names = null; g.init();
    assert.equal(g.n, g.playersDefault || 2, `${id}: two when nothing says otherwise (online, the server), or the table's own default (Faro: one punter)`);
  }
});

// Card tables whose seats are chosen (seatCounts, with seats): at every size the deal fills every hand evenly,
// each seat is named by its place round the table, and the game plays to an end, the Scribe in every seat; with
// people seated (g.people, as friends at the screen or online), every seat is spoken of by its place.
const ROUNDS = Object.keys(R).filter(k => R[k] && typeof R[k] === 'object' && R[k].seatCounts);
for (const id of ROUNDS) {
  const g = R[id];
  test(`${g.name}: deals and plays at every size of table`, () => {
    for (const n of g.seatCounts) for (const people of [null, Array.from({ length: n }, (_, s) => s % 2 === 0)]) {
      g.seats = n; if (people) g.people = people; else delete g.people;
      if (g.variants) g.setVariant(g.variants[0].id); g.init();
      assert.equal(g.n, n);
      if (g.hands || g.cups) { // (Generala deals nothing: everyone throws the same five dice)
        const sizes = (g.hands || g.cups).slice(0, n).map((h, s) => h.length - (g.drawn != null && s === g.toMove ? 1 : 0)); // (at Liar's Dice, the dice under each cup; at Touring the first player has drawn already)
        assert.ok(sizes.every(k => k === sizes[0]) && sizes[0] >= (id === 'vingtun' ? 0 : 5) || id === 'oldmaid' || id === 'teenpatti', `${id} for ${n}: even hands (${sizes})`); // (at Vingt-et-un the stakes come before the deal; at Old Maid the pairs are down already, and Teen Patti deals three)
      }
      assert.equal(g.SEATS.length >= n && new Set(g.seatList().map(s => g.who(s))).size, n, `${id} for ${n}: a name for every seat`);
      const notes = [];
      for (let k = 0; k < 20000 && !g.over; k++) {
        const pl = g.passTurn();
        // (A person's three cards to pass at Hearts: as the Scribe would choose them for that seat.)
        const plan = g.need === 'pass' && people ? [{ pl, seat: g.toMove, kind: 'pass', cards: g.passChoice(g.toMove) }] : g.aiPlan();
        for (const m0 of plan) { const m = Object.assign({}, m0, { pl }); assert.ok(m.kind === 'pass' || g.legal(pl).some(x => x.kind === m.kind && x.card === m.card), `${id} for ${n}: a legal move`); notes.push(g.apply(m).note || ''); }
      }
      assert.ok(g.over, `${id} for ${n}: the game ends`);
      for (const t of notes.concat(g.over.text || '', g.over.title || '')) assert.doesNotMatch(t, /undefined|NaN|\[object/, `${id} for ${n}: ${t}`);
      if (people) for (const t of notes) assert.doesNotMatch(t, /\bYou\b|\bthe Scribe\b/i, `${id} for ${n}: with people seated, "${t}"`);
    }
    g.seats = 4; delete g.people; g.init(); assert.equal(g.n, 4, `${id}: four when nothing says otherwise`);
  });
}
test('the card tables whose seats are chosen', () => assert.deepEqual(ROUNDS.sort(), ['dudo', 'durak', 'eights', 'generala', 'hearts', 'nainjaune', 'oldmaid', 'poker', 'popejoan', 'teenpatti', 'touring', 'vingtun']));
