// The online referee (server/referee.mjs): every online table played out at random by two "people",
// through the same turns the hall offers, with the referee packed and unpacked along the way as a sleeping
// room would be. Also checks what a player's page does with each move: apply it to its own copy of the game
// and land on the server's state, so the table animates the move instead of being laid out again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Referee, ONLINE, VIEWS as VIEWS_ } from '../server/referee.mjs';

const R = createRequire(import.meta.url)('../js/rules.js');
const pick = a => a[(Math.random() * a.length) | 0];
// A move at random; but while an army is set out at L'Attaque (over a thousand swaps on offer), Ready now and then.
const anyMove = moves => { const r = moves.findIndex(m => m.kind === 'ready'); return r >= 0 && Math.random() < 0.05 ? r : (Math.random() * moves.length) | 0; };

function playOut(id, { maxActions = 1500, repackEvery = 37, settings = {} } = {}) {
  let ref = new Referee(R, id, settings);
  const events = ref.start();
  // The second player's page: its own engine, kept in step with the state each move event carries.
  const page = Object.create(R[id]); page.surface = 0; if (page.variants) page.setVariant(page.variant); page.init(); if (page.human) page.human = [true, true];
  Object.assign(page, R.unpackState(ref.state()));
  let actions = 0, matched = 0, moves = 0;
  const seen = ev => {
    for (const e of ev) {
      if (e.type !== 'move') continue;
      moves++;
      Object.assign(page, R.unpackState(e.before));
      const was = Math.random; Math.random = () => 0.5; // the page's dice don't matter: the server's state wins
      try { page.apply(Object.assign({}, e.move)); } catch (err) { /* the page lays the table out again */ }
      finally { Math.random = was; }
      const local = R.packState(stateOf(page)); // field by field: the order the fields were made in does not matter
      if (Object.keys(e.state).every(k => JSON.stringify(local[k]) === JSON.stringify(e.state[k])) && Object.keys(local).length === Object.keys(e.state).length) matched++;
      Object.assign(page, R.unpackState(e.state));
    }
  };
  seen(events);
  while (ref.phase !== 'over' && actions < maxActions) {
    actions++;
    if (actions % repackEvery === 0) { assert.ok(Referee.roundTrips(R, ref), `${id}: state survives packing`); ref = Referee.unpack(R, ref.pack()); }
    const seat = ref.cur;
    if (ref.phase === 'throw') { seen(ref.throw(seat)); continue; }
    assert.equal(ref.phase, 'choose', `${id}: a phase a player can act in`);
    if (!ref.moves.length) {
      assert.ok(ref.engine.canPass, `${id}: no moves offered and no pass allowed (stuck)`);
      seen(ref.choose(seat, 0, true)); continue;
    }
    // Moving the other player's piece, or out of turn, is refused (at a table for more, another person's).
    assert.ok(ref.seats.includes(seat), `${id}: only a person is asked to move`);
    if (!ref.engine.both) assert.throws(() => ref.choose(ref.seats.find(s => s !== seat), 0), /not your turn/);
    seen(ref.choose(seat, anyMove(ref.moves)));
  }
  return { ref, actions, moves, matched };
}
function stateOf(g) {
  const out = {}, d = Object.getOwnPropertyDescriptors(g);
  for (const k of Object.keys(d)) if ('value' in d[k] && typeof d[k].value !== 'function' && !['rules', 'source', 'surface'].includes(k)) out[k] = d[k].value;
  return out;
}

// The page's lists (src/hall/23b-online.js) agree with the server's: the tables it offers online are the ones the
// server plays, and the tables it lays out from each player's own seat (keeping the second seat's view on the
// near side) are the card tables, whose hands the server keeps apart.
test('the page offers the tables the server plays, and lays out the card tables from each seat', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../src/hall/23b-online.js', import.meta.url), 'utf8');
  const list = name => { const m = src.match(new RegExp(`const ${name} = new Set\\(\\[([^\\]]*)\\]\\)`)); assert.ok(m, name); return new Set([...m[1].matchAll(/'([a-z0-9]+)'/g)].map(x => x[1])); };
  assert.deepEqual([...list('ONLINE_GAMES')].sort(), [...ONLINE].sort());
  // (Faro keeps its box secret, but every punter sits on the layout's near side: its presenter says so, oneSide.
  // Sungka's view hides only the hole each side chooses for the opening; its board is a board, the second player
  // in the far seat.)
  assert.deepEqual([...list('SEAT_LAID')].sort(), Object.keys(VIEWS_).filter(id => id !== 'faro' && id !== 'sungka').concat('karuta').sort()); // Karuta hides nothing in its state, but each player's cards lie nearest them
});

test('the referee refuses tables that cannot be played online', () => {
  assert.throws(() => new Referee(R, 'patience', {}), /cannot be played online/);
  assert.throws(() => new Referee(R, 'nosuchtable', {}), /cannot be played online/);
});

test('every online table plays out between two people, surviving sleep, and the page keeps in step', { timeout: 600000 }, () => {
  const report = [];
  for (const id of [...ONLINE].filter(x => !VIEWS_[x])) { // card tables: their own test, below
    let done = 0, act = 0, mv = 0, ok = 0;
    for (let n = 0; n < 3; n++) {
      const { ref, actions, moves, matched } = playOut(id, { settings: (R[id].seats || 2) > 2 ? SEATINGS[n + 1] : {} });
      if (ref.phase === 'over') done++;
      act += actions; mv += moves; ok += matched;
      if (ref.phase === 'over') assert.ok(ref.result && 'winner' in ref.result || ref.result.title, `${id}: a result`);
    }
    assert.equal(ok, mv, `${id}: the page lands on the server's state after every move`);
    report.push(`${id} ${done}/3 finished, ${mv} moves, page in step ${mv ? Math.round(100 * ok / mv) : 0}%`);
  }
  console.log(report.join('\n'));
});

// The race and dice tables where the number of players is chosen: the host sets how many sit at the table
// (settings.seats) and how many of them are people; the Scribe plays the rest on the server, choices before the
// throw (a stake, lot tickets) included. Every seat is named by its colour, for every page alike.
test('tables where the number is chosen, for three or more: people and the Scribe, every seat named by its colour', { timeout: 900000 }, () => {
  const tables = [...ONLINE].filter(id => R[id].maxPlayers);
  assert.ok(tables.length >= 8, tables.join(', '));
  const sizes = g => (g.playerCounts || Array.from({ length: g.maxPlayers - 1 }, (_, k) => k + 2)).filter(t => t > 2);
  const plans = id => sizes(R[id]).flatMap(t => [...new Set([2, t - 1, t])].filter(k => k >= 2).map(k => ({ seats: t, players: k })));
  for (const id of tables) for (const settings of plans(id)) {
    const { ref, moves, matched } = playOut(id, { settings, maxActions: 2500 });
    const g = ref.engine;
    assert.equal(ref.n, settings.seats, `${id}: the table's size`);
    assert.equal(g.n, settings.seats, `${id}: the engine seats as many`);
    assert.equal(ref.seats.length, settings.players, `${id}: as many people as the host chose`);
    assert.deepEqual(g.names, g.colours.map((c, s) => (ref.seats.includes(s) ? c : `The ${c.toLowerCase()} Scribe`)), `${id}: names`);
    // (At a card table a new deal is the server's own shuffle, which the page takes from its state: its own test, below.)
    if (VIEWS_[id]) assert.ok(matched / moves > 0.8, `${id}: the page plays most moves itself`);
    else assert.equal(matched, moves, `${id}: the page lands on the server's state after every move`);
    if (ref.phase === 'over') {
      assert.ok(Array.isArray(ref.result.seats) && ref.result.title, `${id}: the winning seat, named`);
      if (ref.result.winner >= 0) assert.ok(ref.result.seats.includes(ref.result.winner)); // (at scopone, both partners)
    }
    assert.equal(Referee.unpack(R, ref.pack()).n, settings.seats, `${id}: a sleeping room wakes at its size`);
  }
  // Two seats, as before, unless the host asks for more.
  assert.equal(new Referee(R, 'ludo', {}).n, 2);
});

test('card tables whose seats are chosen: every size, with people and the Scribe', { timeout: 900000 }, () => {
  const tables = [...ONLINE].filter(id => R[id].seatCounts);
  assert.deepEqual(tables.sort(), ['dudo', 'durak', 'eights', 'generala', 'hearts', 'nainjaune', 'oldmaid', 'poker', 'popejoan', 'teenpatti', 'touring', 'vingtun']);
  for (const id of tables) for (const t of R[id].seatCounts) for (const k of [...new Set([2, t])]) {
    const { ref } = playOut(id, { settings: { seats: t, players: k }, maxActions: 1500 });
    assert.equal(ref.n, t, `${id}: the table's size`);
    assert.equal(ref.engine.n, t, `${id}: the engine seats as many`);
    assert.equal((ref.engine.hands || ref.engine.cups || ref.engine.card).length, id === 'popejoan' ? t + 1 : t, `${id}: a hand (a cup of dice, a column of the score card) for every seat`);
    assert.equal(ref.seats.length, k, `${id}: as many people as the host chose`);
    assert.equal(Referee.unpack(R, ref.pack()).n, t, `${id}: a sleeping room wakes at its size`);
  }
  assert.equal(new Referee(R, 'hearts', {}).n, 4, 'four unless the host asks otherwise');
  assert.equal(new Referee(R, 'popejoan', { seats: 9 }).n, 4);
});
test('a throw comes from the server, and only the player to move may throw', () => {
  const ref = new Referee(R, 'ur', {});
  ref.start();
  assert.equal(ref.phase, 'throw');
  assert.throws(() => ref.throw(1 - ref.cur), /not your turn/);
  const ev = ref.throw(ref.cur);
  assert.equal(ev[0].type, 'roll');
  assert.ok(ev[0].roll.value >= 0 && ev[0].roll.value <= 4);
});

test('a move that was not offered is refused', () => {
  const ref = new Referee(R, 'chess', {});
  ref.start();
  assert.throws(() => ref.choose(0, 999), /no such move/);
  assert.throws(() => ref.choose(0, 0, true), /cannot pass/);
});

test('the host\'s variant carries to the referee', () => {
  const ref = new Referee(R, 'hex', { variant: '7' });
  ref.start();
  assert.equal(ref.snapshot().settings.variant, '7');
  assert.equal(ref.engine.n, 7);
});

// Card tables: what each seat is sent. Every game is played out at random by two people through the referee,
// and each seat's messages are checked as that seat's page would get them.
import { VIEWS } from '../server/referee.mjs';
const getAt = (o, p) => p.reduce((x, k) => (x == null ? x : x[k]), o);
function cardsAt(st, paths) { const out = []; for (const p of paths) { const x = getAt(st, p); if (Array.isArray(x)) out.push(...x); else if (x != null) out.push(x); } return out.filter(v => typeof v === 'number'); }

// At a table for three or four, the four games are played with two people as partners, two as opponents, three,
// and four; the Scribe plays the other seats on the server.
const SEATINGS = [{ players: 2, partners: true }, { players: 2, partners: false }, { players: 3 }, { players: 4 }];
// Karuta: a poem read on two devices. The clock is ours here, so that every word comes when we say.
test('Karuta: the first hand by its own clock wins, however late its word comes, and nobody is told before it is settled', () => {
  const real = Date.now; let clock = 1e6; Date.now = () => clock;
  try {
    const at = (ms, fn) => { clock = 1e6 + ms; return fn(); }, only = (evs, ref, seat) => ref.eventsFor(seat, evs), kinds = evs => evs.map(e => e.type + (e.move ? ':' + e.move.kind : ''));
    const begin = (poem, mats = [[0, 1, 2], [10, 11, 12]]) => { clock = 1e6; const ref = new Referee(R, 'karuta', { variant: 'short' }); ref.start(); ref.g.mat = mats.map(m => m.slice()); ref.g.dead = 10; assert.equal(ref.movesFor(0).length, 1); assert.equal(ref.movesFor(1).length, 1);
      ref.choose(1, 0); assert.equal(ref.movesFor(1).length, 0); assert.throws(() => ref.choose(1, 0), /not your turn/); ref.choose(0, 0); const g = ref.g; assert.equal(g.stage, 'read'); if (g.side(g.poem) < 0) g.dead++; g.poem = poem; g.read = [poem]; return ref; };
    const say = (ref, seat, word) => ref.choose(seat, 0, false, Object.assign({ at: ref.g.at }, word));
    // Seat 0 touches at 3.0 s. Seat 1 is asked, and is told a time but no card; its own touch, at 2.9 s, arrives later and wins.
    let ref = begin(10), ev = at(3050, () => say(ref, 0, { card: 10, t: 3000 }));
    assert.deepEqual(kinds(ev), ['ask']); assert.deepEqual(only(ev, ref, 0), []); assert.deepEqual(only(ev, ref, 1), [{ type: 'ask', seat: 1, t: 3040 }]); assert.ok(!/10|card/.test(JSON.stringify(ref.snapshotFor(1).race)));
    ref = Referee.unpack(R, ref.pack()); ev = at(3400, () => say(ref, 1, { card: 10, t: 2900 }));
    assert.equal(ev[0].move.kind, 'race'); assert.equal(ref.g.taken[1], 1); assert.match(ev[0].note, /0\.10 seconds/); assert.equal(ref.g.count(1), 2); assert.equal(ref.g.stage, 'after');
    // The same, but seat 1 had done nothing: the card is seat 0's, and seat 0 chooses one to send.
    ref = begin(10); at(3050, () => say(ref, 0, { card: 10, t: 3000 })); ev = at(3300, () => say(ref, 1, { still: 3040 })); assert.equal(ref.g.taken[0], 1); assert.equal(ref.g.stage, 'send'); assert.equal(ref.cur, 0); assert.throws(() => ref.choose(1, 0), /not your turn/);
    assert.equal(only(ev, ref, 1).find(e => e.type === 'turn').moves, undefined); ev = ref.choose(0, 1); assert.equal(ev[0].move.card, 1); assert.equal(ref.g.side(1), 1); assert.equal(ref.g.stage, 'after'); assert.equal(ref.movesFor(0).length + ref.movesFor(1).length, 2);
    // Touches within a twenty-fifth of a second: the side the card lies on.
    ref = begin(10); at(3050, () => say(ref, 0, { card: 10, t: 3000 })); ev = at(3100, () => say(ref, 1, { card: 10, t: 3030 })); assert.equal(ref.g.taken[1], 1); assert.match(ev[0].note, /together/);
    // A friend whose connection is gone: after five seconds the touch stands. A word that late is taken as made five seconds ago.
    ref = begin(0); at(2000, () => say(ref, 0, { card: 0, t: 1950 })); assert.deepEqual(kinds(at(6000, () => say(ref, 0, {}))), ['ask'], 'asked again'); at(7100, () => say(ref, 0, {})); assert.equal(ref.g.taken[0], 1);
    ref = begin(0); at(9000, () => say(ref, 1, { card: 0, t: 100 })); assert.equal(ref.race.acts[1][0].t, 4000);
    ref = begin(0); at(500, () => say(ref, 1, { card: 0, t: 90000 })); assert.equal(ref.race.acts[1][0].t, 500, 'nor in the time to come');
    // A fault on a live poem: only the one who made it hears of it, and the card is still to be had. Then both ways cancel out.
    ref = begin(10); ev = at(1000, () => say(ref, 1, { card: 1, t: 950 })); assert.deepEqual(only(ev, ref, 0), []); assert.deepEqual(only(ev, ref, 1).map(e => e.type), ['turn']); at(1500, () => say(ref, 1, { card: 2, t: 1450 })); at(3000, () => say(ref, 1, { card: 10, t: 2950 })); ev = at(3100, () => say(ref, 0, { still: 2990 }));
    assert.deepEqual(ev[0].move.acts.map(a => [a.pl, a.card]), [[1, 1], [1, 10]]); assert.equal(ref.g.stage, 'send'); assert.equal(ref.g.giver, 0); assert.deepEqual([ref.g.count(0), ref.g.count(1)], [3, 2]);
    // A poem not on the mat: a touch is a fault, and the other player sends a card. Two still hands, and it goes by.
    ref = begin(50); at(1000, () => say(ref, 0, { card: 0, t: 900 })); at(1100, () => say(ref, 1, { pass: 1 })); assert.equal(ref.g.stage, 'send'); assert.equal(ref.g.giver, 1); assert.equal(ref.cur, 1); ref.choose(1, 0); assert.deepEqual([ref.g.count(0), ref.g.count(1)], [4, 2]);
    ref = begin(50); at(1000, () => say(ref, 0, { pass: 1 })); assert.equal(ref.movesFor(0).length, 0); at(1100, () => say(ref, 1, { pass: 1 })); assert.equal(ref.g.stage, 'after'); assert.ok(ref.g.read.includes(50));
    // A card nobody takes is read again another time. A word that comes too late, or for another poem, changes nothing.
    ref = begin(0); const n = ref.g.at; at(1000, () => say(ref, 0, { pass: 1 })); ev = at(1100, () => say(ref, 1, { pass: 1 })); assert.match(ev[0].note, /read again/); assert.ok(!ref.g.read.includes(0)); assert.equal(ref.g.side(0), 0);
    const was = JSON.stringify(ref.pack()); assert.deepEqual(ref.choose(0, 0, false, { at: n, card: 0, t: 900 }), []); assert.equal(JSON.stringify(ref.pack()), was);
    // The last card, taken: the game is over. And a saved game reads its poem from the start.
    ref = begin(0, [[0], [10, 11]]); at(1000, () => say(ref, 0, { card: 0, t: 950 })); ev = at(1100, () => say(ref, 1, { still: 990 })); assert.equal(ref.phase, 'over'); assert.equal(ref.result.winner, 0);
    ref = begin(0); clock += 9e8; ref = Referee.unpack(R, ref.pack()).rewind(); assert.equal(ref.snapshotFor(0).race.gone, 0);
  } finally { Date.now = real; }
});
test('Karuta: whole matches between two readers of different quickness end, and the pages keep in step', () => {
  const real = Date.now; let clock = 5e6; Date.now = () => clock; const wins = [0, 0];
  try {
    for (let n = 0; n < 60; n++) {
      let ref = new Referee(R, 'karuta', { variant: n % 3 ? 'short' : 'full' }), k = 0; ref.start(); const page = Object.create(R.karuta); page.setVariant(ref.settings.variant); page.init(); Object.assign(page, R.unpackState(ref.state()));
      const see = evs => { for (const e of evs) if (e.type === 'move') { page.apply(Object.assign({}, e.move)); assert.deepEqual(R.packState(stateOf(page)), e.state); } };
      while (ref.phase !== 'over') {
        assert.ok(k++ < 4000); const g = ref.g; if (k % 11 === 0) ref = Referee.unpack(R, ref.pack());
        if (g.stage !== 'read') { see(ref.choose(ref.cur, (Math.random() * ref.moves.length) | 0)); continue; }
        const start = clock, live = g.side(g.poem), hands = [0, 1].map(s => ({ s, t: live < 0 ? (Math.random() < 0.1 ? 3000 : 0) : 2000 + s * 400 + Math.random() * 3000 })), poem = g.at; let evs = [];
        for (const h of hands.sort((a, b) => (a.t || 9000) - (b.t || 9000))) { if (ref.g.at !== poem || ref.g.stage !== 'read') break; clock = Math.max(clock, start + (h.t || 9000) + Math.random() * 300); evs = ref.choose(h.s, 0, false, h.t ? { at: poem, card: live < 0 ? ref.g.mat[0].find(c => c !== null) : ref.g.poem, t: h.t } : { at: poem, pass: 1 }); see(evs); const ask = evs.find(e => e.type === 'ask'); if (ask && Math.random() < 0.7) { const o = hands.find(x => x.s === ask.seat); clock += 60; see(ref.choose(ask.seat, 0, false, o.t && o.t <= ask.t ? { at: poem, card: live < 0 ? ref.g.mat[0].find(c => c !== null) : ref.g.poem, t: o.t } : { at: poem, still: ask.t })); } }
        clock += 6000; if (ref.phase !== 'over' && ref.g.at === poem && ref.g.stage === 'read') see(ref.choose(0, 0, false, { at: poem }));
        if (ref.phase !== 'over' && ref.g.at === poem && ref.g.stage === 'read') for (const s of [0, 1]) if (ref.g.stage === 'read' && ref.g.at === poem) see(ref.choose(s, 0, false, { at: poem, pass: 1 }));
      }
      wins[ref.result.winner]++;
    }
  } finally { Date.now = real; }
  assert.ok(wins[0] > wins[1], `the quicker reader wins more often (${wins})`);
});

test('Gin: when both pass on the upcard, the one who passed is not told the card the other drew blind', () => {
  // Play on until a hand opens with each seat first in turn, and pass twice there.
  const name = c => R.gin.cardName(c);
  const checked = [0, 0]; // by the seat that drew
  for (let k = 0; k < 60 && Math.min(...checked) < 3; k++) {
    const ref = new Referee(R, 'gin', {}); ref.start();
    for (let a = 0; a < 3000 && ref.phase !== 'over' && Math.min(...checked) < 3; a++) {
      const g = ref.engine;
      if (g.stage === 'upcard' && g.passes === 0 && ref.moves.some(m => m.kind === 'pass')) {
        const first = ref.cur; ref.choose(first, ref.moves.findIndex(m => m.kind === 'pass'));
        const second = ref.cur, evs = ref.choose(second, ref.moves.findIndex(m => m.kind === 'pass'));
        const st = R.unpackState(ref.state()), drawn = st.hands[first].filter(c => !st.hands[second].some(x => name(x) === name(c)) && !st.pile.some(x => name(x) === name(c)));
        const told = JSON.stringify(ref.eventsFor(second, evs)), leak = drawn.find(c => told.includes(name(c)));
        assert.equal(leak, undefined, `seat ${second} passed, and was told of the ${leak !== undefined ? name(leak) : ''} that seat ${first} drew`);
        checked[first]++; continue;
      }
      ref.choose(ref.cur, (Math.random() * ref.moves.length) | 0);
    }
  }
  assert.ok(Math.min(...checked) >= 3, `double passes checked, by the seat that drew: ${checked}`);
});
test('card tables: no card a seat has not seen ever reaches it, and its page keeps in step', { timeout: 900000 }, () => {
  const report = [];
  for (const id of (process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(VIEWS))) {
    const spec = VIEWS[id], name = c => R[id].cardName(c), blank = (seat, st) => (spec.blank ? spec.blank(seat, st) : []);
    let checked = 0, moves = 0, inStep = 0, games = 0;
    for (let n = 0; n < 4; n++) {
      // (A table where the number is chosen sits two, then three and four, with the Scribe in some seats.)
      // (A card table whose seats are chosen sits its smallest and largest tables, and five, with two or three people.)
      const sc = R[id].seatCounts, big = sc && sc[sc.length - 1];
      const ref = new Referee(R, id, R[id].maxPlayers ? [{}, { seats: 3, players: 2 }, { seats: 4, players: 3 }, { seats: 4, players: 2 }][n] : sc ? [{ players: 2 }, { seats: sc[0], players: 2 }, { seats: big, players: 3 }, { seats: 5, players: 2 }][n] : (R[id].seats || 2) > 2 ? SEATINGS[n] : {});
      const people = ref.seats;
      const first = ref.start();
      // Each person's page, and the cards that seat has seen (its own, and everything shown on the table).
      const pages = [], seen = [];
      for (const s of people) { const g = Object.create(R[id]); g.surface = 0; if (g.seatCounts) g.seats = ref.n; if (g.variants) g.setVariant(g.variant); g.init(); pages[s] = g; seen[s] = new Set(); }
      const look = (seat, raw) => { const hid = new Set(spec.hidden(seat, raw).concat(blank(seat, raw)).map(p => p.join('.'))); cardsAt(raw, spec.cards(raw).filter(p => !hid.has(p.join('.')))).forEach(v => seen[seat].add(v)); };
      // Nothing in what a seat is sent may be, or name, a card hidden from it that it has never seen.
      const check = (seat, raw, msg) => {
        look(seat, raw);
        const secret = cardsAt(raw, spec.hidden(seat, raw)).filter(v => v >= 0 && !seen[seat].has(v));
        const text = JSON.stringify(msg);
        // A name shared with a card the seat may see (Koi-koi has three "paulownia chaff") says nothing.
        const open = new Set([...seen[seat]].map(name));
        for (const v of secret) {
          const nm = name(v);
          if (nm && !nm.startsWith(' ') && !open.has(nm)) assert.ok(!text.includes(nm), `${id}: seat ${seat} was sent "${nm}", which it may not see`);
        }
        const st = msg.state || msg.snap?.state;
        if (st) { const shown = new Set(cardsAt(st, spec.cards(st)).filter(v => v >= 0)); for (const v of secret) assert.ok(!shown.has(v), `${id}: seat ${seat} was sent card ${v} face up`); }
        if (st) for (const p of blank(seat, raw)) assert.ok(!cardsAt(st, [p]).length, `${id}: seat ${seat} was sent ${p.join('.')}, which it is sent empty`);
        if (msg.move) for (const f of spec.moveCards) for (const v of [].concat(msg.move[f] ?? [])) assert.ok(!secret.includes(v), `${id}: seat ${seat} was sent card ${v} in a move`);
        checked++;
      };
      for (const seat of people) { const snap = ref.snapshotFor(seat); check(seat, ref.state(), { snap }); Object.assign(pages[seat], R.unpackState(snap.state)); }
      const deliver = evs => {
        // (eventsFor keeps the events in order, one for one: each seat's event is paired with its own raw move,
        // as two moves in one batch can be alike, a Scribe drawing tile after tile at Dominoes.)
        for (const seat of people) ref.eventsFor(seat, evs).forEach((e, i) => {
          if (e.type === 'turn' && e.moves) { look(seat, ref.state()); e.moves.forEach(m => spec.moveCards.forEach(f => [].concat(m[f] ?? []).forEach(v => seen[seat].add(v)))); }
          if (e.type !== 'move') return;
          const raw = evs[i];
          look(seat, raw.state); // what the move brings into view may already show in "before"
          check(seat, raw.before, { state: e.before, move: e.move, note: e.note });
          check(seat, raw.state, { state: e.state, note: e.note });
          // The page plays the move on the server's "before" and should land on its "after".
          const page = pages[seat]; moves++;
          Object.assign(page, R.unpackState(e.before));
          const was = Math.random; Math.random = () => 0.5;
          try { page.apply(Object.assign({}, e.move)); } catch (err) { /* laid out again from the server's state */ } finally { Math.random = was; }
          const mine = R.packState(stateOf(page));
          if (Object.keys(e.state).every(k => JSON.stringify(mine[k]) === JSON.stringify(e.state[k]))) inStep++;
          Object.assign(page, R.unpackState(e.state));
        });
      };
      deliver(first);
      let a = 0;
      while (ref.phase !== 'over' && a++ < 2500) {
        // Every field of the state is accounted for: a card place, or public.
        const known = new Set(spec.public.concat(spec.cards(ref.state()).map(p => String(p[0]))));
        assert.ok(people.includes(ref.cur), `${id}: only a person is ever asked to move (the Scribe plays its seats at once)`);
        for (const k of Object.keys(ref.state())) assert.ok(known.has(k), `${id}: the field "${k}" is not listed as cards or public`);
        const s = ref.cur;
        if (ref.phase === 'throw') deliver(ref.throw(s));
        else if (ref.moves.length) deliver(ref.choose(s, anyMove(ref.moves)));
        else deliver(ref.choose(s, 0, true));
      }
      if (ref.phase === 'over') games++;
    }
    report.push(`${id}: ${games}/4 finished, ${checked} messages checked, page in step after ${Math.round(100 * inStep / moves)}% of ${moves} moves`);
    if (process.env.ONLY) console.log(report[report.length - 1]);
    // (A new deal is a shuffle no page can foresee. At Truco, where hands are short and chance players go to the deck at once, deals are up to a quarter of the moves.)
    assert.ok(inStep / moves > (id === 'truco' ? 0.7 : 0.8), `${id}: the page should play most moves itself`);
  }
  console.log(report.join('\n'));
});

// Kriegspiel: neither player is ever told where the other's pieces are or which move they made, only what the
// umpire announced; at the end both armies are shown.
test('Kriegspiel online: the other side and the squares of its moves never reach a player', () => {
  const ref = new Referee(R, 'kriegspiel', {});
  let ev = ref.start(), turns = 0;
  const check = (seat, list) => {
    for (const e of ref.eventsFor(seat, list)) {
      if (e.state && !(e.state.over)) assert.equal(e.state.side[1 - seat], null, `seat ${seat} is sent the other side`);
      if (e.state && !e.state.over) { assert.equal(e.state.ep, null); assert.equal(e.state.quiet, null); }
      if (e.before && !e.before.over) assert.equal(e.before.side[1 - seat], null);
      if (e.type === 'move' && e.seat !== seat) { assert.equal(e.move.from, undefined); assert.equal(e.move.to, undefined); assert.equal(e.move.promo, undefined); assert.ok(e.move.hidden); }
      if (e.type === 'move' && e.seat !== seat && e.note) assert.ok(!/[a-h][1-8]–[a-h][1-8]/.test(e.note), `seat ${seat} hears the move: ${e.note}`);
      if (e.type === 'turn' && e.seat !== seat) assert.ok(!e.moves || !e.moves.length);
    }
  };
  check(0, ev); check(1, ev);
  while (ref.phase === 'choose' && turns++ < 4000) {
    const seat = ref.cur, i = (Math.random() * ref.moves.length) | 0;
    ev = ref.choose(seat, i); check(0, ev); check(1, ev);
  }
  assert.ok(ref.phase === 'over' || turns >= 4000);
  if (ref.phase === 'over') { const s = ref.snapshotFor(0).state; assert.ok(s.side[1], 'at the end both armies are shown'); }
});
