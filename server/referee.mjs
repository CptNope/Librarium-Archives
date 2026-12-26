/* The referee: one game between two people (or three or four), run on the server exactly as the hall runs a table.
 *
 * The hall's turn loop (src/hall/23-learning-the-game.js: beginTurn, humanThrow, choose) is written for the
 * page, with its waits and animations. This is the same loop with neither: it decides whose turn it is, rolls
 * the dice, offers the moves the rules allow, checks the move a player sends against them, applies it, and
 * says what happened as a list of events for the room to pass on. Each game gets an engine of its own
 * (Object.create of the rules object), so rooms sharing a server never share a board, and the dice come from
 * the server's cryptographic random numbers, never from either player.
 *
 * A referee can be packed to plain JSON after every action and unpacked later, so a room that has gone to
 * sleep wakes with its game exactly where it was.
 *
 * Tables for three or four (an engine with seats: 3 or 4): the host chooses how many people play (settings.players)
 * and, at a partnership game, whether a friend sits as partner or opponent (settings.partners). Those seats are
 * the people's (people); the Scribe plays every other seat here on the server, at once, and its moves go to the
 * players as moves like any other. The engine is told which seats are people (g.people) before the deal, and then
 * numbers its seats as they are (0 to 3) rather than as "you" and "the Scribe".
 *
 * Tables where the number of players is chosen (an engine with maxPlayers: the race and dice games): the host
 * chooses how many sit at the table (settings.seats, two by default) as well as how many of them are people. The
 * engine is told the count before the deal (g.players), and names each seat by its colour, a Scribe's seat as
 * "the blue Scribe", for everyone at the table to read alike (g.names). */

// The tables two people can play online: those that seat two at one screen, and the card tables that have a
// view (VIEWS, below) keeping each player's hidden cards from the other.
export const ONLINE = new Set(['karuta', 'hares', 'dablot', 'sahkku', 'crokinole', 'carrom', 'hope', 'asalto', 'agon', 'fourrow', 'bulls', 'sugoroku', 'belote', 'canasta', 'teenpatti', 'doudizhu', 'oldmaid', 'eights', 'briscola', 'truco', 'craps', 'crown', 'sicbo', 'pig', 'baccarat', 'noughts', 'shutbox', 'roulette', 'lotto', 'nim', 'kayles', 'sprouts', 'sim', 'go', 'morris', 'dara', 'adugo', 'toguz', 'sholo', 'sungka', 'oware', 'brandubh', 'shatranj', 'draughts', 'reversi', 'dotsboxes', 'halma', 'alquerque', 'xiangqi', 'mutorere', 'konane', 'surakarta', 'fanorona', 'chess', 'shogi', 'bao', 'hex', 'gomoku', 'tablut', 'makruk', 'kalah', 'morabaraba', 'janggi', 'chaturanga', 'seega', 'baghchal', 'latrunculi', 'rithmo', 'jungle', 'lewischess', 'courier', 'idraughts', 'hnefatafl', 'foxgeese', 'lattaque', 'salvo', 'kriegspiel',
  'ur', 'senet', 'tables', 'goose', 'snakes', 'yut', 'pachisi', 'ludo', 'tab', 'hounds', 'patolli', 'mansion', 'lifegame', 'nard', 'xii', 'hazard', 'landlord', 'chinese', 'bellhammer', 'zohnahl', 'puluc', 'mehen', 'liubo',
  // Card tables, each with a view below that keeps the other hand and the stock face down.
  'gin', 'touring', 'ecarte', 'scopa', 'cassino', 'conquian', 'piquet', 'dominoes', 'koikoi', 'tarocchi', 'cribbage', 'primero', 'bezique', 'pinochle', 'faro',
  // Tables for three or four: the people the host chose, and the Scribe in the other seats.
  'hearts', 'spades', 'whist', 'euchre', 'bridge', 'karnoffel', 'madiao', 'popejoan', 'poker', 'vingtun', 'dudo', 'durak', 'nainjaune', 'skat', 'ombre', 'ganjifa', 'chaturaji', 'fourseasons', 'mahjong', 'generala', 'tiengow']);

// A table's settings as a page sends them (the host's variant and on-off rules; at a table for three or four,
// how many people play and whether two friends are partners), kept to plain, short values.
export function cleanSettings(body) {
  const settings = { variant: body && typeof body.variant === 'string' ? body.variant.slice(0, 20) : null, toggles: {} };
  if (body && body.toggles && typeof body.toggles === 'object') for (const [k, v] of Object.entries(body.toggles).slice(0, 12)) settings.toggles[String(k).slice(0, 30)] = !!v;
  if (body && Number.isInteger(body.players) && body.players >= 2 && body.players <= 8) settings.players = body.players;
  if (body && typeof body.partners === 'boolean') settings.partners = body.partners;
  if (body && Number.isInteger(body.seats) && body.seats >= 2 && body.seats <= 8) settings.seats = body.seats;
  return settings;
}
/* Which seats the people take at a table of n seats. Two people at a partnership game sit across from each other
 * as partners (0 and 2), or side by side as opponents (0 and 1); at a game for each alone, two sit across. Three
 * take the first three seats; four, all. The host is always seat 0, and deals the next hand. */
export function peopleSeats(n, players, partners, partnership) {
  if (n <= 2) return [0, 1];
  const h = Math.max(2, Math.min(n, players | 0 || 2));
  if (h === n) return Array.from({ length: n }, (_, i) => i);
  if (h === 2 && n === 4) return partnership && !partners ? [0, 1] : [0, 2];
  return Array.from({ length: h }, (_, i) => i);
}

// Fair dice and shuffles: the engines call Math.random, so while the referee is working it answers from
// crypto.getRandomValues, which a player cannot predict from the throws they have seen.
const cryptoRandom = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return (a[0] * 2 ** 21 + (a[1] >>> 11)) / 2 ** 53; };
function fair(fn) {
  const was = Math.random; Math.random = cryptoRandom;
  try { return fn(); } finally { Math.random = was; }
}

// The engine's own state: plain data fields, as the hall saves a game (22-saved-games.js).
function engineState(R, g) {
  const out = {}, d = Object.getOwnPropertyDescriptors(g);
  for (const k of Object.keys(d)) {
    if (!('value' in d[k]) || typeof d[k].value === 'function' || k === 'rules' || k === 'source' || k === 'surface') continue;
    out[k] = d[k].value;
  }
  return R.packState(out);
}
// A race on the clock (Karuta): how late a page's word may come, in thousandths of a second, and still be taken as it stands.
const RACE_LAG = 5000, RACE_NEVER = 1e9;
const plain = v => JSON.parse(JSON.stringify(v === undefined ? null : v));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// The Scribe on the server plays at the middle level, whatever level a player has chosen in their own hall.
function asScribe(R, fn) { const was = R.level(); R.setLevel('fair'); try { return fn(); } finally { R.setLevel(was); } }

function makeEngine(R, id, settings) {
  const g = Object.create(R[id]);
  g.surface = 0;
  if (g.maxPlayers) { g.players = settings.seats || 2; g.players = g.playerCount(); settings.seats = g.players; } // how many sit at the table
  if (g.seatCounts) { g.seats = g.seatCounts.includes(settings.seats) ? settings.seats : g.seatsDefault; settings.seats = g.seats; } // a card table whose seats are chosen
  if (g.variants) g.setVariant(settings.variant ?? g.variant); // as the hall does: the table's default unless the host chose
  for (const t of g.toggles || []) if (settings.toggles && t.id in settings.toggles) g.setToggle(t.id, !!settings.toggles[t.id]);
  return g;
}

export class Referee {
  /* settings: { variant, toggles: { id: bool } } as the host's table had them. */
  constructor(R, id, settings = {}) {
    if (!ONLINE.has(id) || !R[id]) throw new Error(`${id} cannot be played online`);
    this.R = R; this.id = id; this.settings = { variant: settings.variant ?? null, toggles: settings.toggles || {} };
    if (settings.players) this.settings.players = settings.players;
    if (settings.partners !== undefined) this.settings.partners = settings.partners;
    if (settings.seats) this.settings.seats = settings.seats;
    this.g = makeEngine(R, id, this.settings);
    this.n = this.g.maxPlayers ? this.g.players : this.g.seats || 2;
    // The seats people play (game seats); at a table for three or four, the rest are the Scribe's.
    this.seats = peopleSeats(this.n, this.settings.players, this.settings.partners, !!this.g.partnership);
    if (this.n > 2) this.settings.players = this.seats.length;
    this.people = this.n > 2 ? Array.from({ length: this.n }, (_, s) => this.seats.includes(s)) : null;
    this.phase = 'idle'; this.cur = 0; this.moves = []; this.roll = null; this.result = null; this.turns = 0;
    this.race = null; // a poem being read: when it began, and what each hand has done (report)
    this.aliases = {}; // card backs: for each deal, a random number for every card (see aliasFor)
  }
  get engine() { return this.g; }
  // The seat to play next: the engine's own (passTurn), the next still in the game, or the other of two.
  next(seat) { const g = this.g; return g.passTurn ? g.passTurn() : this.n > 2 ? g.nextSeat(seat) : 1 - seat; }
  // At a table where the number is chosen, with more than two: the names every seat is known by.
  nameSeats() {
    const g = this.g;
    if (!g.maxPlayers || this.n <= 2) return;
    g.names = g.colours.map((c, s) => (this.people[s] ? c : `The ${c.toLowerCase()} Scribe`));
    if (g.human) g.human = this.people.slice();
  }
  state() { return engineState(this.R, this.g); }

  // Start the game: the first player's turn. Returns the events.
  start() {
    const g = this.g, ev = [];
    if (this.people) g.people = this.people.slice(); // before the deal: the engine numbers its seats as they are
    if ('online' in g) g.online = true; // an engine that plays differently online (Bézique's meld after every trick won)
    fair(() => g.init());
    if (g.human) g.human = [true, true];
    this.nameSeats();
    this.settings.variant = g.variant ?? this.settings.variant;
    this.begin(g.first || 0, ev);
    return ev;
  }

  // Whose turn, and what they may do: the hall's beginTurn, with a friend in the second seat.
  begin(pl, ev, depth = 0) {
    const g = this.g;
    if (depth > 8) { this.over({ winner: -1, title: 'A draw', text: 'Neither player can move.' }, ev); return; }
    this.cur = pl; this.roll = null;
    if (!g.dice) { const r = g.result(pl); if (r) return this.over(r, ev); }
    if (g.ended && g.ended()) return this.over(g.final(), ev);
    if (g.skipTurn) {
      const why = g.skipTurn(pl);
      if (why) { ev.push({ type: 'skip', seat: pl, note: why }); if (g.ended && g.ended()) return this.over(g.final(), ev); return this.begin(this.next(pl), ev, depth + 1); }
    }
    if (this.people && !this.people[pl]) return this.scribe(pl, ev);
    this.turns++;
    if (g.dice) {
      const pre = g.preThrow ? g.preThrow(pl) : null;
      if (pre && pre.length) return this.offer(pre, ev);
      this.phase = 'throw'; this.moves = [];
      ev.push({ type: 'turn', seat: pl, phase: 'throw' });
      return;
    }
    if (g.both) return this.offerBoth(ev);
    const moves = g.legal(pl);
    // A move the rules make for the player (auto: a draw from the wall, say) is played at once.
    if (moves.length === 1 && moves[0].auto && depth < 8) { ev.push(...this.play(pl, plain(moves[0]), true, depth + 1)); return; }
    return this.offer(moves, ev);
  }
  /* A time when both may act (an engine's both: Karuta, while cards are looked over, a poem is read, or the next is waited
   * for). Each seat is offered its own moves (movesFor); cur is one that still has something to do. */
  movesFor(seat) {
    if (this.phase !== 'choose') return [];
    if (!this.g.both) return seat === this.cur ? this.moves : [];
    const r = this.race; if (this.g.stage === 'read' && r && (r.upto[seat] >= RACE_NEVER || r.final[seat])) return [];
    return this.g.legal(seat).map(plain);
  }
  offerBoth(ev, only) {
    const g = this.g; this.phase = 'choose';
    if (g.stage === 'read' && !(this.race && this.race.at === g.at)) this.race = { at: g.at, start: Date.now(), acts: [[], []], upto: [0, 0], final: [false, false] };
    const s = [0, 1].find(x => this.movesFor(x).length); this.cur = s === undefined ? 0 : s; this.moves = this.movesFor(this.cur);
    ev.push({ type: 'turn', seat: this.cur, phase: 'choose', both: true, only, moves: this.moves, canPass: false, note: '', prompt: '' });
  }
  /* A page's word on the poem being read: a touch { card, t }, t by its own clock; still: it had done nothing more up to then;
   * pass: it will not touch; or nothing, only to have the time looked at again. A touch is settled when what the other hand
   * did up to that moment is known: the other page is asked (ask), and what it has not said RACE_LAG later it can no longer
   * say, so a lost connection holds nothing up. Nobody is told what the other did until then. */
  report(seat, a) {
    const g = this.g, r = this.race;
    if (this.phase !== 'choose' || !g.race || g.stage !== 'read' || !r || a.at !== g.at || r.at !== g.at) return []; // a word that came after the poem was settled
    const now = Date.now() - r.start, ev = []; for (const s of [0, 1]) r.upto[s] = Math.max(r.upto[s], now - RACE_LAG);
    const open = !r.final[seat] && r.upto[seat] < RACE_NEVER;
    if (open && Number.isInteger(a.card) && g.side(a.card) >= 0) {
      const t = Math.round(Math.min(now, Math.max(r.upto[seat], +a.t || 0))), live = g.side(g.poem); r.upto[seat] = t;
      if (a.card === g.poem || live < 0) { r.acts[seat].push({ card: a.card, t }); r.final[seat] = true; }
      else { if (g.side(a.card) !== live && !r.acts[seat].length) r.acts[seat].push({ card: a.card, t }); this.offerBoth(ev, seat); }
    } else if (open && a.pass) r.upto[seat] = RACE_NEVER;
    else if (open && a.still) r.upto[seat] = Math.max(r.upto[seat], Math.min(now, +a.still || 0));
    const v = g.judge(r); if (v && v.move) { this.race = null; return this.play(v.move.pl, plain(v.move), false); }
    if (v) ev.push({ type: 'ask', seat: v.ask, t: v.t });
    const s = [0, 1].find(x => this.movesFor(x).length); if (s !== undefined) { this.cur = s; this.moves = this.movesFor(s); }
    return ev;
  }
  // A saved game carried on: the poem that was being read is read again from its start.
  rewind() { if (this.race) this.race = { at: this.g.at, start: Date.now(), acts: [[], []], upto: [0, 0], final: [false, false] }; return this; }
  // note: what just happened, in the rules' words; prompt: what to do now, addressed to the player choosing.
  offer(moves, ev, note, prompt) {
    this.phase = 'choose'; this.moves = moves.map(plain);
    ev.push({ type: 'turn', seat: this.cur, phase: 'choose', moves: this.moves, canPass: !!this.g.canPass, note: note || '', prompt: prompt || '' });
  }
  over(res, ev) {
    const g = this.g;
    if (g.maxPlayers && this.n > 2 && res && !res.seats) { // the winning seat, named, for every page to read as its own
      const w = res.winner, name = w >= 0 ? g.names[w] : '';
      res = Object.assign({}, res, { seats: w >= 0 ? [w] : [], title: res.title || (name ? `${name} wins` : 'No winner') });
    }
    this.phase = 'over'; this.moves = []; this.result = plain(res);
    ev.push({ type: 'over', result: this.result });
  }

  // The player whose turn it is throws (humanThrow).
  throw(seat) {
    if (this.phase !== 'throw') throw new Error('not a time to throw');
    if (seat !== this.cur) throw new Error('not your turn');
    const g = this.g, ev = [];
    const r = fair(() => g.roll()), moves = g.legal(seat, r.value, r);
    this.roll = plain(r);
    ev.push({ type: 'roll', seat, roll: this.roll });
    if (!moves.length) {
      ev.push({ type: 'nomove', seat, roll: this.roll });
      this.begin(this.next(seat), ev);
      return ev;
    }
    if (g.autoMove && moves.length === 1) { this.moves = moves.map(plain); this.phase = 'choose'; return ev.concat(this.play(seat, this.moves[0], true)); }
    this.offer(moves, ev);
    return ev;
  }

  // The player whose turn it is chooses a move: by its place in the list offered, or a pass where the game
  // lets a player pass at any time (the hall's Pass button).
  choose(seat, index, pass, aim) {
    if (this.g.race && aim && typeof aim === 'object') return this.report(seat, aim);
    if (this.phase !== 'choose') throw new Error('not a time to move');
    if (this.g.both) {
      const m = this.movesFor(seat)[pass ? 0 : index]; if (!m) throw new Error('not your turn');
      return this.g.stage === 'read' ? this.report(seat, m.kind === 'pass' ? { at: this.g.at, pass: true } : { at: this.g.at, card: m.card, t: Date.now() - this.race.start }) : this.play(seat, m, false);
    }
    if (seat !== this.cur) throw new Error('not your turn');
    let m;
    if (pass) {
      m = this.moves.find(x => x.pass) || (this.g.canPass ? { pl: seat, pass: true } : null);
      if (!m) throw new Error('you cannot pass here');
    } else {
      m = this.moves[index];
      if (!m) throw new Error('no such move');
      // A flicked disc (Crokinole, Carrom): the page sends its aim, and the finger shakes here, on the server's dice.
      if (m.free) { const a = aim && typeof aim === 'object' ? aim : {}; m = plain(fair(() => this.g.aimed(seat, { p: +a.p || 0, d: +a.d || 0, v: +a.v || 0 }))); if (!this.g.can(m)) throw new Error('you cannot shoot from there'); }
    }
    return this.play(seat, m, false);
  }

  // Apply one move, and say so.
  applyMove(seat, m, auto, ev) {
    const g = this.g, before = this.state(); // the turn's own bookkeeping (skips, cached plays) happens before the move
    const res = fair(() => g.apply(Object.assign({}, m))) || {};
    // A move can carry what playing it settled from cards a page may not see (moveFacts): at Nain Jaune, who goes
    // on with the next rank. The page plays the move with it, and lands where the server did.
    ev.push({ type: 'move', seat, move: Object.assign(plain(m), res.moveFacts || {}), auto: !!auto, note: res.note || '', publicNote: res.publicNote, before, state: this.state() });
    return res;
  }
  /* A seat the Scribe plays, at a table for three or four: it plans and plays at once, and the game goes on to
   * the next seat, until a person is to move (or the game is over). The chain is counted, so a game that never
   * came back to a person would stop rather than run on. */
  scribe(pl, ev) {
    const g = this.g;
    if ((this.chain = (this.chain || 0) + 1) > 400) return this.over({ winner: -1, title: 'The game stops', text: 'The Scribe could not finish its turns.' }, ev);
    this.cur = pl; this.turns++;
    if (g.dice) { // throw for it, as for a person, and then plan with what the dice allow
      if (g.aiPre && g.preThrow(pl)) { // its choices before the throw: lot tickets, a stake and a main, the way out of jail
        for (const m of fair(() => asScribe(this.R, () => g.aiPre(pl)))) this.applyMove(pl, Object.assign({}, m, { pl }), true, ev);
        if (g.ended && g.ended()) return this.over(g.final(), ev);
      }
      const r = fair(() => g.roll()), moves = g.legal(pl, r.value, r);
      this.roll = plain(r); ev.push({ type: 'roll', seat: pl, roll: this.roll });
      if (!moves.length) { ev.push({ type: 'nomove', seat: pl, roll: this.roll }); return this.begin(this.next(pl), ev); }
      const plan = fair(() => asScribe(this.R, () => g.aiPlan(pl, moves)));
      let last = plan[plan.length - 1];
      for (const m of plan) this.applyMove(pl, Object.assign({}, m, { pl }), true, ev);
      if (g.done(pl)) return this.over(g.final ? g.final() : { winner: pl, text: '' }, ev);
      if (last && g.extra(last, r.value)) return this.scribe(pl, ev);
      return this.begin(this.next(pl), ev);
    }
    const plan = fair(() => asScribe(this.R, () => g.aiPlan(pl)));
    if (!plan || !plan.length) throw new Error(`the Scribe has no move for seat ${pl}`);
    let res = {};
    for (const m of plan) res = this.applyMove(pl, Object.assign({}, m, { pl }), true, ev);
    if (g.ended && g.ended()) return this.over(g.final(), ev);
    if (res.followUp && res.followUp.length) return this.scribe(pl, ev);
    return this.begin(this.next(pl), ev);
  }

  // Apply a move and decide what comes next (choose).
  play(seat, m, auto, depth = 0) {
    const g = this.g, ev = [];
    if (!depth) this.chain = 0;
    const res = this.applyMove(seat, m, auto, ev);
    const followUp = res.followUp && res.followUp.length ? res.followUp : null;
    if (followUp) { this.offer(followUp, ev, '', VIEWS[this.id] ? '' : g.followPrompt || ''); return ev; } // the move's own note came with it; a card table's page writes its own prompt, from its own hand
    if (m.pre && res.thenThrow) { this.phase = 'throw'; this.moves = []; ev.push({ type: 'turn', seat, phase: 'throw', prompt: 'Now throw the dice.' }); return ev; }
    if (g.dice) {
      if (g.done(seat)) { this.over(g.final ? g.final() : { winner: seat, text: g.winText ? g.winText(seat) : '' }, ev); return ev; }
      if (this.roll && g.extra(m, this.roll.value)) { this.phase = 'throw'; this.moves = []; ev.push({ type: 'turn', seat, phase: 'throw', note: g.extraNote || '' }); return ev; }
    }
    this.begin(this.next(seat), ev, depth);
    return ev;
  }

  // Everything a player needs to pick the game up where it is: on joining, and after a lost connection.
  snapshot() {
    return { id: this.id, settings: this.settings, phase: this.phase, cur: this.cur, moves: this.moves, roll: this.roll, result: this.result, canPass: !!this.g.canPass, seats: this.n, people: this.seats, state: this.state() };
  }
  /* What one seat is sent. At a table with a view (VIEWS), every card the seat may not see is replaced by its
   * back: a negative number, the same for that card throughout one deal and drawn afresh, at random, for the
   * next, so a back says nothing about the card (aliasFor). A move event carries the state before the move as
   * well as after it: in the "before" state, the cards the move brings into view (a card played from the other
   * hand, a hand laid down at a knock) are already shown, so the page can play the move itself and land on the
   * "after" state; the move's own cards are given as backs where the seat may not see them (a discard made face
   * down), and the note is the public one where the rules give one (the mover alone reads which card they drew). */
  aliasFor(st) {
    const spec = VIEWS[this.id], ep = String(spec.epoch(st));
    if (!this.aliases[ep]) {
      const r = new Uint32Array(spec.deck.length); crypto.getRandomValues(r);
      const map = {}; spec.deck.map((v, i) => [r[i], v]).sort((a, b) => a[0] - b[0]).forEach(([, v], k) => { map[v] = -(1 + k); });
      this.aliases[ep] = map;
      const eps = Object.keys(this.aliases); if (eps.length > 3) delete this.aliases[eps[0]];
    }
    return this.aliases[ep];
  }
  redact(seat, st, reveal) {
    const spec = VIEWS[this.id];
    if (!spec) return st;
    const out = plain(st), alias = this.aliasFor(st);
    for (const path of spec.hidden(seat, st)) {
      const arr = getPath(out, path);
      if (Array.isArray(arr)) {
        arr.forEach((v, i) => { const a = hideCard(v, alias, reveal); if (a !== v) arr[i] = a; });
        // A hand the rules keep sorted is sorted again by its backs, as the page will sort it: left in the
        // order of the cards, the backs would tell where each card sits in the suits.
        if (spec.sortHidden && spec.sortHidden.includes(pathKey(path).replace(/\.\d+$/, ''))) spec.sort(this.R[this.id], arr);
      } else if (typeof arr === 'number') setPath(out, path, hideCard(arr, alias, reveal));
    }
    // Places this seat is not even shown as backs (blank): a record of who passed what to whom, say, which would
    // tell a back's card once the card is played.
    for (const path of spec.blank ? spec.blank(seat, st) : []) {
      const arr = getPath(out, path);
      if (Array.isArray(arr)) setPath(out, path, arr.map(() => null)); else if (arr != null) setPath(out, path, null);
    }
    return out;
  }
  snapshotFor(seat) {
    const s = this.snapshot();
    s.state = this.redact(seat, s.state);
    if (this.g.both) { // each seat's own moves, and how far the reading has got
      s.moves = this.movesFor(seat); s.cur = s.moves.length ? seat : 1 - seat;
      if (this.race) { const v = this.g.judge(this.race); s.race = { at: this.race.at, gone: Date.now() - this.race.start, ask: v && v.ask === seat ? v.t : 0 }; }
    }
    if (s.cur !== seat) s.moves = []; // the other player's choices are theirs
    return s;
  }
  eventsFor(seat, events) {
    const spec = VIEWS[this.id];
    return events.filter(e => !(e.type === 'ask' && e.seat !== seat) && !(e.type === 'turn' && e.only !== undefined && e.only !== seat)).map(e => {
      if (e.type === 'turn' && e.both) { const moves = this.movesFor(seat); return Object.assign({}, e, { seat: moves.length ? seat : 1 - seat, moves }); }
      if (e.type === 'turn' && e.seat !== seat) { const o = Object.assign({}, e); delete o.moves; return o; }
      if (e.type !== 'move') return e;
      const o = Object.assign({}, e); delete o.publicNote;
      if (seat !== e.seat && e.publicNote != null) o.note = e.publicNote;
      if (!spec) return o;
      // Cards the move brings into view for this seat: shown already in "before".
      const visA = cardCounts(e.state, visiblePaths(spec, seat, e.state)), visB = cardCounts(e.before, visiblePaths(spec, seat, e.before));
      const hidB = cardCounts(e.before, spec.hidden(seat, e.before)), reveal = new Map();
      // (Every card value is in the deck once, so a card hidden in two places at once, as Cassino's card picked up
      // is both in the hand and picked, is one card: shown, it is shown in both.)
      for (const [v, n] of visA) { const d = n - (visB.get(v) || 0), h = hidB.get(v) || 0; if (d > 0 && h > 0) reveal.set(v, Math.max(d, h)); }
      const shown = new Set(reveal.keys());
      o.state = this.redact(seat, e.state);
      o.before = this.redact(seat, e.before, reveal);
      const alias = this.aliasFor(e.before), still = v => typeof v === 'number' && hidB.has(v) && !shown.has(v);
      o.move = plain(e.move);
      for (const f of spec.moveCards) {
        if (Array.isArray(o.move[f])) o.move[f] = o.move[f].map(v => (still(v) ? alias[v] : v));
        else if (still(o.move[f])) o.move[f] = alias[o.move[f]];
      }
      // A move this seat may not see at all, only hear of (Kriegspiel's): the view says what of it is sent.
      if (spec.moveFor) o.move = spec.moveFor(seat, o.move, e.seat);
      return o;
    });
  }
  // Packed for the room's storage, and back.
  pack() { return plain({ id: this.id, settings: this.settings, phase: this.phase, cur: this.cur, moves: this.moves, roll: this.roll, result: this.result, turns: this.turns, aliases: this.aliases, race: this.race || null, state: this.state() }); }
  static unpack(R, d) {
    const ref = new Referee(R, d.id, d.settings);
    const g = ref.g;
    if (ref.people) g.people = ref.people.slice();
    if ('online' in g) g.online = true; // as start() sets it, before the deal (so the state's fields come back in the same order)
    fair(() => g.init());
    if (g.human) g.human = [true, true];
    ref.nameSeats();
    Object.assign(g, R.unpackState(d.state));
    Object.assign(ref, { phase: d.phase, cur: d.cur, moves: d.moves, roll: d.roll, result: d.result, turns: d.turns || 0, aliases: d.aliases || {}, race: d.race || null });
    return ref;
  }
  // Does the engine come back from its packed state as it was? (Used by the tests for every online game.)
  static roundTrips(R, ref) { return same(Referee.unpack(R, ref.pack()).state(), ref.state()); }
}

/* Card tables: what each seat may see.
 *
 *   deck      every card value the game uses (each once)
 *   epoch     a number that changes with every deal: card backs are drawn afresh for each
 *   cards     every place a card can be, as paths into the state (each an array of cards, or one card; a place
 *             that is hidden card by card is listed card by card)
 *   hidden    the places this seat may not see, as it stands (some open at the end of a hand)
 *   blank     places this seat is sent empty, not even as backs (optional; see Hearts)
 *   moveFor   (seat, move, mover): the move as this seat is told of it (optional; see Kriegspiel)
 *   public    the state's other fields, each checked to hold nothing hidden (see the notes on each)
 *   moveCards the fields of a move that name cards
 *   sortHidden, sort   places the rules keep sorted (hands), and the rules' own sort for them
 *
 * The tests play every card table out and check that each field of its state is listed (cards, or public), and
 * that no card a seat has never seen is ever named in what that seat is sent. */
const getPath = (o, path) => path.reduce((x, k) => (x == null ? x : x[k]), o);
function setPath(o, path, v) { const p = getPath(o, path.slice(0, -1)); if (p != null) p[path[path.length - 1]] = v; }
function hideCard(v, alias, reveal) {
  if (typeof v !== 'number' || v < 0) return v;
  if (reveal && reveal.get(v) > 0) { reveal.set(v, reveal.get(v) - 1); return v; }
  return alias[v] ?? -999;
}
const pathKey = p => p.join('.');
function visiblePaths(spec, seat, st) { const hid = new Set(spec.hidden(seat, st).concat(spec.blank ? spec.blank(seat, st) : []).map(pathKey)); return spec.cards(st).filter(p => !hid.has(pathKey(p))); }
function cardCounts(st, paths) {
  const n = new Map(), add = v => { if (typeof v === 'number' && v >= 0) n.set(v, (n.get(v) || 0) + 1); };
  for (const p of paths) { const x = getPath(st, p); if (Array.isArray(x)) x.forEach(add); else add(x); }
  return n;
}
const FRENCH = Array.from({ length: 52 }, (_, i) => i);
const ITALIAN = [0, 1, 2, 3].flatMap(su => [0, 1, 2, 3, 4, 5, 6, 10, 11, 12].map(rk => su * 13 + rk)); // Scopa's forty
export const VIEWS = {
  // Bulls and Cows: each secret number, kept as cards (10 * owner + digit), is sent to the other side only as backs until
  // the end. The guesses and their answers are public, and the answer comes with the move (said).
  bulls: {
    deck: Array.from({ length: 20 }, (_, i) => i), epoch: () => 0,
    cards: () => [['secret', 0], ['secret', 1]],
    hidden: (seat, st) => (st.over ? [] : [['secret', 1 - seat]]),
    public: ['variant', 'n', 'ready', 'guess', 'tries', 'stage', 'toMove', 'found', 'over'],
    moveCards: ['card', 'cards'],
  },
  // Belote: the hands and the undealt cards are secret. What a player calls at the first trick comes with their card (say).
  belote: {
    deck: [0, 1, 2, 3].flatMap(su => [0, 6, 7, 8, 9, 10, 11, 12].map(r => su * 13 + r)), epoch: st => st.hand,
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['stock'], ['up'], ['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s]).concat([['stock']]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'score', 'over', 'decided', 'dealer', 'hand', 'notes', 'trump', 'maker', 'trick', 'lastTrick', 'tricks', 'pts', 'said', 'called', 'bel', 'kq', 'void', 'need', 'made', 'add', 'toMove', 'people', 'seat'],
    moveCards: ['card'],
  },
  // Canasta: the hands and the stock are secret until the hand is over. The pile, the melds and the red threes are open.
  canasta: {
    deck: Array.from({ length: 108 }, (_, i) => i), epoch: st => st.handNo,
    cards: st => [['hands', 0], ['hands', 1], ['stock'], ['pile'], ['keep'], ['taken']].concat([0, 1].flatMap(pl => [['reds', pl], ['blacks', pl], ...st.melds[pl].map((m, r) => ['melds', pl, r])]), [['owed']]),
    hidden: (seat, st) => [['stock']].concat(st.stage === 'next' || st.over ? [] : [['hands', 1 - seat]]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'score', 'dealer', 'handNo', 'over', 'decided', 'notes', 'frozen', 'wasFrozen', 'opened', 'fresh', 'began', 'stage', 'toMove', 'sums'],
    moveCards: ['card', 'cards', 'with'],
  },
  // Teen Patti: a hand is secret even from its owner until they look at it (seen), and from the others until it is shown.
  teenpatti: {
    deck: FRENCH, epoch: st => st.dealNo,
    cards: st => st.hands.map((h, s) => ['hands', s]),
    hidden: (seat, st) => st.hands.map((h, s) => s).filter(s => !st.shown.includes(s) && !(s === seat && st.seen[s])).map(s => ['hands', s]),
    public: ['variant', 'n', 'seats', 'purse', 'dealer', 'dealNo', 'over', 'decided', 'notes', 'out', 'folded', 'seen', 'shown', 'put', 'stake', 'turns', 'asker', 'asked', 'won', 'stage', 'toMove', 'people', 'seat'],
    moveCards: ['laid'],
  },
  // Dou Dizhu: the hands are secret, and the three cards on the table until someone is the landlord. Marked cards are the player's own.
  doudizhu: {
    deck: Array.from({ length: 54 }, (_, i) => i), epoch: st => st.dealNo,
    cards: st => [0, 1, 2].map(s => ['hands', s]).concat([['bottom'], ['pile'], ['marked']], st.last ? [['last', 'cards']] : []),
    hidden: (seat, st) => (st.stage === 'next' || st.over ? [] : [0, 1, 2].filter(s => s !== seat).map(s => ['hands', s])).concat(st.stage === 'bid' ? [['bottom']] : [], st.toMove === seat ? [] : [['marked']]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'score', 'over', 'decided', 'dealNo', 'notes', 'lord', 'bid', 'high', 'passes', 'last', 'plays', 'bombs', 'stage', 'toMove', 'people', 'seat'],
    moveCards: ['card', 'cards'],
  },
  // Old Maid: every hand is secret but its owner's until the game is over; pairs lie face up. A move carries the card that changed hands.
  oldmaid: {
    deck: FRENCH, epoch: () => 1,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat((st.pairs || []).map((p, k) => ['pairs', k])),
    hidden: (seat, st) => (st.over ? [] : st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s])),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'n', 'seats', 'pairs', 'outs', 'over', 'toMove', 'from', 'people', 'seat'],
    moveCards: ['card'],
  },
  // Crazy Eights: the hands and the stock are secret, and so is a card just drawn that its owner may still play; at the end of a hand all are shown.
  eights: {
    deck: FRENCH, epoch: st => st.handNo,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['stock'], ['pile'], ['drew']]),
    hidden: (seat, st) => [['stock']].concat(st.stage === 'next' || st.over ? [] : st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s]), st.toMove === seat ? [] : [['drew']]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'n', 'seats', 'over', 'decided', 'total', 'dealer', 'handNo', 'notes', 'suit', 'dir', 'owed', 'stage', 'stuck', 'toMove', 'people', 'seat'],
    moveCards: ['card'],
  },
  // Briscola: the hands and the stock are secret; the trump under it, the trick and the cards taken are not.
  briscola: {
    deck: ITALIAN, epoch: st => st.dealNo,
    cards: st => [['hands', 0], ['hands', 1], ['stock'], ['turnUp'], ['piles', 0], ['piles', 1]].concat((st.trick || []).map((t, k) => ['trick', k, 'c'])),
    hidden: (seat, st) => [['stock'], ['hands', 1 - seat]],
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'wins', 'dealer', 'dealNo', 'over', 'decided', 'notes', 'trump', 'trick', 'stage', 'toMove'],
    moveCards: ['card'],
  },
  // Truco: each hand is secret until the deal is over (shown). An envido is told only as it is at the table (said).
  truco: {
    deck: ITALIAN, epoch: st => st.handNo,
    cards: () => [['hands', 0], ['hands', 1], ['played', 0], ['played', 1]],
    hidden: (seat, st) => (st.shown ? [] : [['hands', 1 - seat]]),
    public: ['variant', 'score', 'dealer', 'handNo', 'over', 'decided', 'notes', 'tricks', 'truco', 'holder', 'ask', 'hold', 'envDone', 'said', 'lead', 'turn', 'toMove', 'stage', 'shown'],
    moveCards: ['card', 'laid'],
  },
  // Baccarat. Each hand is its owner's secret until both are laid down (shown); third cards are dealt face up.
  baccarat: {
    deck: FRENCH,
    epoch: st => st.packNo,
    cards: () => [['hands', 0], ['hands', 1], ['third'], ['stock'], ['used']],
    hidden: (seat, st) => [['stock']].concat(st.shown ? [] : [['hands', 1 - seat]]),
    public: ['purse', 'bank', 'toMove', 'stage', 'stake', 'coup', 'packNo', 'shown', 'over'],
    moveCards: [],
  },
  // Gin rummy. The stock is face down; each hand is the other's secret until a knock lays both down (stage
  // 'next' with show). Public: the discard pile, the cards each player took from it (seen, taken), the knock
  // card (knocked: laid down at once), the showdown (show), the scores and the notes.
  gin: {
    deck: FRENCH,
    epoch: st => st.handNo,
    cards: () => [['hands', 0], ['hands', 1], ['pile'], ['stock']],
    hidden: (seat, st) => [['stock']].concat(st.stage === 'next' && st.show ? [] : [['hands', 1 - seat]]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sort(0); },
    public: ['variant', 'limit', 'score', 'boxes', 'dealer', 'handNo', 'over', 'decided', 'notes', 'stage', 'passes', 'toMove', 'taken', 'knocking', 'seen', 'show', 'knocked'],
    moveCards: ['card'],
  },
  // Touring (the 1906 pack of 100, numbered 0-99). The pack is face down and each hand is the other's secret, and
  // so is the card just drawn (drawn: it is in the hand too) until the game ends. Every card played lies face up:
  // the trips, the Go piles, the road pile and the cards thrown away.
  touring: {
    deck: Array.from({ length: 100 }, (_, i) => i),
    epoch: st => st.handNo * 10 + st.packs,
    // Two to six seats: a hand for each, and a trip and a Go pile for each car (partners across share one).
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['stock'], ['pile']], st.trip.map((t, k) => ['trip', k]), st.battle.map((t, k) => ['battle', k]), [['roadPile'], ['drawn']]),
    hidden: (seat, st) => [['stock']].concat(st.over ? [] : st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s]), st.over || st.toMove === seat ? [] : [['drawn']]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sort(0); },
    public: ['target', 'PACKS', 'dealer', 'handNo', 'over', 'decided', 'notes', 'discarding', 'need', 'packs', 'toMove', 'n', 'cars', 'seats', 'people'],
    moveCards: ['card'],
  },
  // Écarté (32 cards: 2 to 6 are not dealt, but backs are drawn for the whole French deck). The talon is face
  // down, and so is each player's discard pile in the exchange; each hand is the other's secret, and so are
  // the cards the player exchanging has marked. Public: the turned-up trump, the tricks (trick, played,
  // lastTrick), the king announced, the proposals and scores, and the notes.
  ecarte: {
    deck: FRENCH,
    epoch: st => st.handNo,
    cards: () => [['hands', 0], ['hands', 1], ['stock'], ['discards', 0], ['discards', 1], ['marked'], ['played'], ['turnUp']],
    hidden: (seat, st) => [['stock'], ['hands', 1 - seat], ['discards', 1 - seat]].concat(st.toMove === seat ? [] : [['marked']]),
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'score', 'dealer', 'handNo', 'over', 'decided', 'notes', 'elder', 'turnUp', 'trump', 'proposals', 'vulnerable', 'exchanged', 'trick', 'tricks', 'played', 'lastTrick', 'kingSaid', 'dealNote', 'stage', 'toMove'],
    moveCards: ['card', 'cards'],
  },
  // Cassino: the hands, the pack, and the card a player has picked but not yet played are secret; the table's
  // cards and builds, and the taken piles, were all face up. The hands are kept sorted by rank.
  cassino: {
    deck: FRENCH,
    epoch: st => st.deals,
    cards: st => [...st.hands.map((h, s) => ['hands', s]), ['pack'], ...st.piles.map((p, s) => ['piles', s]), ['picked'], ...(st.table || []).map((t, i) => ['table', i, 'cards'])],
    hidden: (seat, st) => [['pack'], ...st.hands.map((h, s) => ['hands', s]).filter(p => p[1] !== seat)].concat(st.toMove === seat ? [] : [['picked']]),
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => (a % 13) - (b % 13) || a - b),
    public: ['variant', 'total', 'over', 'decided', 'dealer', 'deals', 'notes', 'table', 'sweeps', 'lastTaker', 'nid', 'toMove', 'stage', 'n', 'sides', 'colours', 'names', 'human', 'people', 'players'],
    moveCards: ['card'],
  },
  // Conquian: the hands and the stock are secret. The centre card, the melds and the cards turned down were all
  // seen face up by both. The hands are kept sorted.
  conquian: {
    deck: [0, 1, 2, 3].flatMap(su => [0, 1, 2, 3, 4, 5, 6, 10, 11, 12].map(rk => su * 13 + rk)),
    epoch: st => st.hand,
    cards: st => [['hands', 0], ['hands', 1], ['stock'], ['dead'], ['centre'], ...[0, 1].flatMap(pl => ((st.melds || [])[pl] || []).map((m, i) => ['melds', pl, i]))],
    hidden: seat => [['stock'], ['hands', 1 - seat]],
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    public: ['variant', 'target', 'wins', 'over', 'decided', 'dealer', 'hand', 'notes', 'melds', 'toMove', 'fresh', 'from', 'stage'],
    moveCards: ['card', 'cards'],
  },
  // Piquet (the 32-card pack): the talon, each hand and each player's discards are secret, and the cards a
  // player has marked to exchange, from the other. The declarations are made aloud, as at the table.
  piquet: {
    deck: [0, 1, 2, 3].flatMap(su => [0, 6, 7, 8, 9, 10, 11, 12].map(rk => su * 13 + rk)),
    epoch: st => st.deals,
    cards: st => [['hands', 0], ['hands', 1], ['talon'], ['discards', 0], ['discards', 1], ['marked'], ['played'], ...(st.trick || []).map((t, i) => ['trick', i, 'c']), ...(st.lastTrick ? [['lastTrick', 'cards']] : [])],
    hidden: (seat, st) => [['talon'], ['hands', 1 - seat], ['discards', 1 - seat]].concat(st.toMove === seat ? [] : [['marked']]),
    sortHidden: ['hands'], sort: (G, h) => G.sortHand(h),
    public: ['variant', 'total', 'deals', 'dealer', 'over', 'decided', 'elder', 'stage', 'toMove', 'taken', 'score', 'declScore', 'trick', 'tricks', 'notes', 'declNote', 'void', 'piqueOpen', 'lastTrick'],
    moveCards: ['c', 'cards'],
  },
  // Dominoes (the double-six set): each hand and the boneyard are secret; the line is face up.
  dominoes: {
    deck: Array.from({ length: 28 }, (_, i) => i),
    epoch: () => 0,
    cards: st => [...st.hands.map((h, s) => ['hands', s]), ['yard'], ...(st.line || []).map((p, i) => ['line', i, 't'])],
    hidden: (seat, st) => [['yard'], ...st.hands.map((h, s) => ['hands', s]).filter(p => p[1] !== seat)],
    public: ['line', 'ends', 'passes', 'out', 'ply', 'lead', 'lacks', 'n', 'colours', 'names', 'human', 'people', 'players'],
    moveCards: ['t'],
  },
  // Koi-koi (the 48 hanafuda): each hand and the draw pile are secret. The field, the card turned up and the
  // cards each player has taken are face up. The hands are kept in order.
  koikoi: {
    deck: Array.from({ length: 48 }, (_, i) => i),
    epoch: st => st.month,
    cards: () => [['hands', 0], ['hands', 1], ['field'], ['pile'], ['won', 0], ['won', 1], ['pendingDraw']],
    hidden: seat => [['pile'], ['hands', 1 - seat]],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    public: ['variant', 'total', 'month', 'oya', 'over', 'koi', 'lastPts', 'toMove', 'need', 'notes', 'human'],
    moveCards: ['c', 'take'],
  },
  // Tarocchi (the 78-card tarot, 26 of them dealt): each hand is secret; every card played is face up.
  tarocchi: {
    deck: Array.from({ length: 78 }, (_, i) => i),
    epoch: () => 0,
    cards: st => [['hands', 0], ['hands', 1], ['won', 0], ['won', 1], ['played'], ...(st.trick || []).map((t, i) => ['trick', i, 'card'])],
    hidden: seat => [['hands', 1 - seat]],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    public: ['trick', 'leader', 'toMove', 'tricks', 'void'],
    moveCards: ['card'],
  },
  // Cribbage: each hand, the undealt deck (and at three, the crib's card from it) and the cards the others have
  // laid away for the crib are secret (the rules keep each player's apart, as "laid", until the show makes them the crib, face up). The
  // cards played and the starter are face up; the starter is a card of the deck shown.
  cribbage: {
    deck: FRENCH,
    epoch: st => st.deals,
    cards: st => [...st.hands.map((h, s) => ['hands', s]), ['deck'], ...st.laid.map((h, s) => ['laid', s]), ['extra'], ['crib'], ['starter'], ['seq'], ...st.played.map((h, s) => ['played', s]), ...(st.kept ? st.kept.map((h, s) => ['kept', s]) : []), ...(st.lastShow || []).map((x, i) => ['lastShow', i, 'cards'])],
    hidden: (seat, st) => [['deck'], ['extra'], ...st.hands.map((h, s) => ['hands', s]).filter(p => p[1] !== seat), ...st.laid.map((h, s) => ['laid', s]).filter(p => p[1] !== seat)],
    public: ['variant', 'target', 'score', 'dealer', 'over', 'deals', 'lastShow', 'kept', 'count', 'lastPlayer', 'resets', 'need', 'human', 'gone', 'n', 'sides', 'colours', 'names', 'people', 'players'],
    moveCards: ['c'],
  },
  // Scopa (the 40-card Italian pack). Every card is played face up, so only the stock and each hand are secret.
  // The taken piles are public: every card in them was face up on the table when it was taken.
  scopa: {
    deck: ITALIAN,
    epoch: st => st.hands0,
    cards: st => [...st.hands.map((h, s) => ['hands', s]), ['table'], ['stock'], ...st.piles.map((p, s) => ['piles', s]), ['sweeps']],
    hidden: (seat, st) => [['stock'], ...st.hands.map((h, s) => ['hands', s]).filter(p => p[1] !== seat)],
    public: ['variant', 'total', 'hands0', 'dealer', 'over', 'decided', 'scope', 'lastTaker', 'toMove', 'stage', 'notes', 'score', 'n', 'sides', 'colours', 'names', 'human', 'people', 'players'],
    moveCards: ['c', 'take'],
  },
  // Faro: every punter sees the same table. Only the box is secret: the cards still to be dealt. The soda and
  // every card drawn are open (last, the turn just dealt, too), and so is the case keeper (left), which counts
  // what is still to come by rank.
  faro: {
    deck: FRENCH,
    epoch: () => 0, // one deal to a game
    cards: () => [['box'], ['out'], ['soda']],
    hidden: () => [['box']],
    public: ['last', 'n', 'colours', 'names', 'people', 'players', 'left', 'checks', 'bets', 'high', 'copper', 'called', 'won', 'lost', 'turnNo', 'over', 'stage', 'toMove', 'notes'],
    moveCards: [],
  },
  // Primero: the stock, the other hands, the cards marked to change and the cards changed away are secret; at the
  // showdown the hands still in are turned up (a folded hand, and the discards, stay face down).
  primero: {
    deck: ITALIAN, // its forty, numbered as Scopa's
    epoch: st => st.handNo,
    cards: st => [...st.hands.map((h, s) => ['hands', s]), ['stock'], ['marked'], ...st.discards.map((h, s) => ['discards', s])],
    hidden: (seat, st) => [['stock'], ...st.discards.map((h, s) => ['discards', s]).filter(p => p[1] !== seat)].concat(st.toMove === seat ? [] : [['marked']],
      st.hands.map((h, s) => s).filter(s => s !== seat && !(st.shown && !(st.folded && st.folded[s]))).map(s => ['hands', s])),
    public: ['variant', 'purse', 'handNo', 'dealer', 'eldest', 'over', 'decided', 'notes', 'pot', 'swapped', 'shown', 'vies', 'stage', 'inRound', 'acted', 'raises', 'rest', 'toMove',
      'n', 'colours', 'names', 'people', 'players', 'out', 'folded'],
    moveCards: ['card', 'cards'],
  },
  // Bézique: two packs, numbered 0-63 (the second pack's cards have bit 32), so no two cards share a number.
  // The stock and the other hand are secret; melds lie face up and every card played is seen, so the tricks
  // taken, the cards played and the turn-up are open. A back is kept in number order in the hand.
  bezique: {
    deck: Array.from({ length: 64 }, (_, i) => i),
    epoch: st => st.deals,
    cards: st => [['hands', 0], ['hands', 1], ['stock'], ['turnUp'], ['melds', 0], ['melds', 1], ['won', 0], ['won', 1], ['played'], ...st.trick.map((x, i) => ['trick', i, 'c']), ...(st.lastTrick ? [['lastTrick', 'cards']] : [])],
    hidden: seat => [['stock'], ['hands', 1 - seat]],
    public: ['variant', 'total', 'deals', 'dealer', 'over', 'decided', 'used', 'score', 'trick', 'lastTrick', 'closed', 'stage', 'toMove', 'notes', 'log', 'dixNote', 'trump', 'online'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['c', 'cards'],
  },
  // Pinochle: Bézique's engine with a 48-card pack, each card's two copies numbered apart (0-47), and the same view.
  pinochle: {
    deck: Array.from({ length: 48 }, (_, i) => i),
    epoch: st => st.deals,
    // At three or four (auction pinochle), the widow is hidden until the auction is won, when it is turned up for
    // all (widowShown) and goes into the bidder's hand; the three the bidder buries are the bidder's alone.
    cards: st => [...st.hands.map((h, s) => ['hands', s]), ['stock'], ['turnUp'], ...st.melds.map((h, s) => ['melds', s]), ...st.won.map((h, s) => ['won', s]), ['played'], ...st.trick.map((x, i) => ['trick', i, 'c']), ...(st.lastTrick ? [['lastTrick', 'cards']] : []),
      ...(st.widow ? [['widow'], ['widowShown'], ['buried']] : [])],
    hidden: (seat, st) => [['stock'], ...st.hands.map((h, s) => ['hands', s]).filter(p => p[1] !== seat), ...(st.widow ? [['widow']].concat(seat === st.bidder ? [] : [['buried']]) : [])],
    public: ['variant', 'total', 'deals', 'dealer', 'over', 'decided', 'used', 'score', 'trick', 'lastTrick', 'closed', 'stage', 'toMove', 'notes', 'log', 'dixNote', 'trump', 'dixDone', 'online',
      'n', 'sides', 'colours', 'names', 'people', 'players', 'bids', 'passed', 'high', 'highBy', 'bidder', 'bid', 'meldOf'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['c', 'cards'],
  },
  // Hearts, for three to six at the table, with two or more people (the Scribe plays any other seats). Each hand is its owner's; while a person
  // chooses three cards to pass, the cards they have marked are theirs alone. Who passed which cards to whom is
  // known only to the passer (picks) and the receiver (received), so the others are sent those places empty:
  // as backs, they would tell which card a back is once it is played. Every card played is seen, so the tricks
  // taken are open.
  hearts: {
    deck: FRENCH,
    epoch: st => st.handNo,
    cards: st => st.hands.flatMap((h, s) => [['hands', s], ['taken', s], ['picks', s], ['received', s]]).concat([['marked'], ['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s]).concat(st.toMove === seat ? [] : [['marked']]),
    blank: (seat, st) => st.hands.map((h, s) => s).filter(s => s !== seat).flatMap(s => [['picks', s], ['received', s]]),
    public: ['variant', 'score', 'over', 'decided', 'handNo', 'notes', 'pass', 'trick', 'lastTrick', 'nTricks', 'broken', 'void', 'need', 'toMove', 'leader', 'people', 'seat', 'seats', 'n'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card', 'cards'],
  },
  // Spades: each hand is its owner's; the bids, the tricks and every card played are open.
  spades: {
    deck: FRENCH,
    epoch: st => st.handNo,
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s]),
    public: ['variant', 'score', 'bags', 'dealer', 'handNo', 'over', 'decided', 'notes', 'bids', 'taken', 'trick', 'lastTrick', 'broken', 'nTricks', 'void', 'need', 'toMove', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Whist: each hand is its owner's; the turned trump is seen by all (it joins the dealer's hand once the dealer
  // plays). How many honours each side holds is told only at the end of the hand, as it is claimed then.
  whist: {
    deck: FRENCH,
    epoch: st => st.hand,
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['played'], ['turnUp']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s]),
    blank: (seat, st) => (st.need === 'next' || st.over ? [] : [['honours']]),
    public: ['score', 'over', 'dealer', 'hand', 'seat', 'notes', 'trump', 'upShown', 'trick', 'tricks', 'lastTrick', 'void', 'need', 'toMove', 'start', 'honours', 'people'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Euchre: each hand is its owner's, and the kitty is never seen; the card the dealer buries after taking the
  // turned card is the dealer's alone. The turned card is seen by all.
  euchre: {
    deck: Array.from({ length: 53 }, (_, i) => i), // the French deck's numbers, and the Joker (52)
    epoch: st => st.hand,
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['kitty'], ['up'], ['buried'], ['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s]).concat([['kitty']], seat === st.dealer ? [] : [['buried']]),
    public: ['variant', 'score', 'over', 'decided', 'dealer', 'hand', 'notes', 'upSuit', 'trump', 'maker', 'alone', 'out', 'trick', 'tricks', 'lastTrick', 'void', 'need', 'toMove', 'round', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Contract bridge: each hand is its owner's until the opening lead, when the dummy's is laid face up for all.
  // The hands as dealt (dealt, for honours and the Scribe's bidding) are each seat's own, and the others are sent
  // them empty. The auction and every card played are open.
  bridge: {
    deck: FRENCH,
    epoch: st => st.deals,
    cards: st => [0, 1, 2, 3].flatMap(s => [['hands', s], ['dealt', s]]).concat([['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => [0, 1, 2, 3].filter(s => s !== seat && !(st.dummyShown && s === st.dummy)).map(s => ['hands', s]),
    blank: (seat) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['dealt', s]),
    public: ['variant', 'total', 'below', 'games', 'vulnerable', 'dealNo', 'deals', 'dealer', 'over', 'decided', 'notes', 'history', 'calls', 'last', 'doubled', 'contract', 'declarer', 'dummy', 'trick', 'tricks', 'nTricks', 'lastTrick', 'dummyShown', 'void', 'need', 'toMove', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Karnöffel: partners play with their hands open to each other, so each seat sees its own hand and its
  // partner's; the other side's two hands are secret. The first card dealt to each player is dealt face up.
  karnoffel: {
    deck: FRENCH,
    epoch: st => st.deals,
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['shown'], ['played'], ['lowCard']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: seat => [0, 1, 2, 3].filter(s => (s & 1) !== (seat & 1)).map(s => ['hands', s]),
    public: ['variant', 'score', 'over', 'decided', 'dealer', 'deals', 'notes', 'chosen', 'trick', 'tricks', 'lastTrick', 'nTricks', 'toMove', 'leader', 'need', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Ma Diao: each hand and the stock are secret. A card that does not beat the trick is played face down, and
  // stays its player's secret in the trick, in the tricks taken and in the last trick (the rules record who
  // played each card and which were face up); a card played face up is seen by all.
  // Tien Gow: every hand is its player's, and a play thrown away face down is its player's secret (in the trick, and
  // in the last trick kept for show); a play made face up is seen by all.
  // Kriegspiel: each player sees only their own side (its pieces, castling, the moves refused it, where it thinks
  // the enemy king is); en passant and the fifty-move count are the umpire's alone. The other player's move comes
  // as the umpire announced it: whether it was made, a capture's square, a check's line, a pawn try. At the end
  // everything is shown.
  kriegspiel: {
    deck: [], epoch: () => 0, cards: () => [], hidden: () => [],
    blank: (seat, st) => (st.over ? [] : [['side', 1 - seat], ['ep'], ['quiet']]),
    public: ['side', 'cur', 'ply', 'ep', 'quiet', 'log', 'last', 'over', 'people', 'seat'],
    moveCards: [],
    moveFor: (seat, m, mover) => (seat === mover ? m : m.ok ? { pl: m.pl, hidden: true, ok: true, cap: m.cap, ep: m.ep, check: m.check, tries: m.tries } : { pl: m.pl, hidden: true, ok: false }),
  },
  tiengow: {
    deck: Array.from({ length: 32 }, (_, i) => i),
    epoch: st => st.handNo,
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['faceUp']], st.trick.map((p, i) => ['trick', i, 'tiles']),
      st.lastTrick ? st.lastTrick.plays.map((p, j) => ['lastTrick', 'plays', j, 'tiles']) : []),
    hidden: (seat, st) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s]).concat(
      st.trick.flatMap((p, i) => (!p.up && p.seat !== seat ? [['trick', i, 'tiles']] : [])),
      st.lastTrick ? st.lastTrick.plays.flatMap((p, j) => (!p.up && p.seat !== seat ? [['lastTrick', 'plays', j, 'tiles']] : [])) : []),
    public: ['score', 'handNo', 'banker', 'over', 'decided', 'notes', 'trick', 'k', 'tricks', 'nTiles', 'lastTrick', 'bonus', 'need', 'toMove', 'people', 'seat', 'variant'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['tile', 'tiles'],
  },
  madiao: {
    deck: Array.from({ length: 40 }, (_, i) => i),
    epoch: st => st.dealNo,
    // (card by card where a place can hold both kinds: a hidden place must be listed as the card it is)
    cards: st => [0, 1, 2, 3].map(s => ['hands', s]).concat([['stock'], ['played'], ['faceUp'], ['cut']], st.trick.map((t, i) => ['trick', i, 'card']),
      [0, 1, 2, 3].flatMap(w => st.won[w].flatMap((x, i) => x.cards.map((c, j) => ['won', w, i, 'cards', j]).concat([['won', w, i, 'card']]))),
      st.lastTrick ? st.lastTrick.cards.map((c, j) => ['lastTrick', 'cards', j]).concat([['lastTrick', 'top']]) : []),
    hidden: (seat, st) => [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s]).concat([['stock']],
      st.trick.flatMap((t, i) => (!t.up && t.seat !== seat ? [['trick', i, 'card']] : [])),
      [0, 1, 2, 3].flatMap(w => st.won[w].flatMap((x, i) => (x.cards || []).flatMap((c, j) => (x.ups && !x.ups[j] && x.seats[j] !== seat ? [['won', w, i, 'cards', j]] : [])))),
      st.lastTrick && st.lastTrick.ups ? st.lastTrick.cards.flatMap((c, j) => (!st.lastTrick.ups[j] && st.lastTrick.seats[j] !== seat ? [['lastTrick', 'cards', j]] : [])) : []),
    public: ['score', 'dealNo', 'banker', 'over', 'decided', 'notes', 'leader', 'trick', 'won', 'tricks', 'nTricks', 'lastTrick', 'need', 'toMove', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Pope Joan: each hand and the dead hand are secret (the turned-up trump lies on the dead hand, face up). A
  // lead plays a run of cards from several hands, all face up as they are played, so the page plays the run
  // itself from the cards it has just been shown.
  popejoan: {
    deck: FRENCH,
    epoch: st => st.dealNo,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['played'], ['turnUp']], (st.playedBy || []).map((p, i) => ['playedBy', i, 'card']), (st.run || []).map((p, i) => ['run', i, 'card'])),
    hidden: (seat, st) => st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s]), // the other players' and the dead hand (the last)
    public: ['variant', 'purse', 'board', 'dealNo', 'dealer', 'over', 'decided', 'notes', 'trump', 'playedBy', 'honours', 'claimed', 'run', 'dressed', 'turnNote', 'need', 'toMove', 'people', 'seat', 'seats', 'n'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Poker: each hand is its owner's until the showdown, when the hands still in are shown (a folded hand never is).
  // The pack is face down, and so are the cards each player throws at the draw, and the ones the player drawing
  // has marked to throw.
  poker: {
    deck: FRENCH,
    epoch: st => st.dealNo,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['stock'], ['marked']], st.discards.map((d, s) => ['discards', s])),
    hidden: (seat, st) => [['stock']].concat(
      st.hands.map((h, s) => s).filter(s => s !== seat && !(st.shown || []).includes(s) && !(st.over && !st.folded[s])).map(s => ['hands', s]),
      st.discards.map((d, s) => s).filter(s => s !== seat).map(s => ['discards', s]),
      st.toMove === seat ? [] : [['marked']]),
    public: ['variant', 'drawMax', 'bigBets', 'n', 'seats', 'purse', 'dealNo', 'dealer', 'over', 'decided', 'notes', 'out', 'folded', 'put', 'drew', 'shown', 'won', 'stage', 'bet', 'toCall', 'raises', 'acted', 'toMove', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    moveCards: ['card', 'cards'],
  },
  // Vingt-et-un: each hand is its owner's until it is shown (a natural, a punter who goes over, the banker's when it
  // plays, and every hand still in when the deal is settled). The pack is face down.
  vingtun: {
    deck: FRENCH,
    epoch: st => st.dealNo,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['stock']]),
    hidden: (seat, st) => [['stock']].concat(st.hands.map((h, s) => s).filter(s => s !== seat && !(st.shown || []).includes(s)).map(s => ['hands', s])),
    public: ['variant', 'passOnNatural', 'n', 'seats', 'purse', 'dealNo', 'bank', 'nextBank', 'over', 'decided', 'notes', 'out', 'stake', 'done', 'settled', 'bust', 'shown', 'paid', 'stage', 'toMove', 'people', 'seat'],
    sortHidden: [], sort: () => {},
    moveCards: [],
  },
  // Liar's Dice: each player's dice are theirs alone under the cup until someone calls Dudo (or calza), when every
  // cup is lifted. A die is a number, as a card is: (seat * 5 + die) * 6 + face - 1, thrown afresh each round.
  dudo: {
    deck: Array.from({ length: 180 }, (_, i) => i),
    epoch: st => st.roundNo,
    cards: st => st.cups.map((h, s) => ['cups', s]),
    hidden: (seat, st) => (st.shown ? [] : st.cups.map((h, s) => s).filter(s => s !== seat).map(s => ['cups', s])),
    public: ['wild', 'exact', 'n', 'seats', 'count', 'roundNo', 'over', 'decided', 'notes', 'toMove', 'last', 'bid', 'bids', 'stage', 'shown', 'people', 'seat'],
    sortHidden: [], sort: () => {},
    moveCards: [],
  },
  // Durak: each hand is secret, and so is the talon (but not its turned-up trump, kept apart as turnUp). Cards on
  // the table and the discards were seen by everyone. One deal makes a game, so the epoch never changes.
  durak: {
    deck: [0, 5, 6, 7, 8, 9, 10, 11, 12].flatMap(r => [0, 1, 2, 3].map(su => su * 13 + r)),
    epoch: () => 1,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['talon'], ['turnUp'], ['discard']], (st.table || []).flatMap((t, i) => [['table', i, 'a'], ['table', i, 'd']])),
    hidden: (seat, st) => st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s]).concat([['talon']]),
    // (The table, turn-up and discards are card places everyone sees; they stay listed here for when they are empty.)
    public: ['n', 'seats', 'turnUp', 'trump', 'discard', 'table', 'outs', 'idle', 'outsAt', 'attacker', 'defender', 'attackers', 'cap', 'stage', 'actor', 'passed', 'over', 'notes', 'firstNote', 'people', 'seat'],
    // (A hidden hand is laid out as the page lays it out after a draw, so the page keeps in step.)
    sortHidden: ['hands'], sort: (G, h) => { const t = Object.create(G); t.hands = [h]; t.sortAll(); },
    moveCards: ['card'],
  },
  // Nain Jaune: each hand and the talon are secret. Every card played is face up, and the page plays each one
  // from the cards it has just been shown. When a deal is won, the hands left are shown to be counted (the
  // talon stays face down).
  nainjaune: {
    deck: FRENCH,
    epoch: st => st.dealNo,
    cards: st => st.hands.map((h, s) => ['hands', s]).concat([['talon'], ['played']], (st.playedBy || []).map((p, i) => ['playedBy', i, 'card']), (st.run || []).map((p, i) => ['run', i, 'card'])),
    hidden: (seat, st) => (st.need === 'next' ? [] : st.hands.map((h, s) => s).filter(s => s !== seat).map(s => ['hands', s])).concat([['talon']]),
    public: ['variant', 'purse', 'board', 'dealNo', 'dealer', 'over', 'decided', 'notes', 'playedBy', 'claimed', 'run', 'cur', 'opener', 'others', 'need', 'toMove', 'people', 'seat', 'seats', 'n'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a % 13 - b % 13 || a - b),
    moveCards: ['card'],
  },
  // Skat, for three. Each hand is its owner's; the skat is face down until the deal is over, and the two the
  // declarer lays away are the declarer's alone until then. While the declarer chooses two to lay away, the
  // cards marked are theirs alone. The declarer's twelve (dcards, counted for the matadors) are the declarer's,
  // and the others are sent them empty; so is the Scribe's own note of how high it will bid (plan).
  skat: {
    deck: FRENCH,
    epoch: st => st.shuffles,
    cards: st => [0, 1, 2].flatMap(s => [['hands', s], ['taken', s]]).concat([['skat'], ['discards'], ['marked'], ['played'], ['dcards']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => [0, 1, 2].filter(s => s !== seat).map(s => ['hands', s]).concat(st.need === 'next' ? [] : [['skat']], st.need === 'next' || seat === st.declarer ? [] : [['discards']], st.toMove === seat ? [] : [['marked']]),
    blank: (seat, st) => (st.need === 'next' || seat === st.declarer ? [] : [['dcards']]).concat([['plan']]),
    public: ['variant', 'score', 'over', 'decided', 'dealer', 'deals', 'notes', 'fore', 'middle', 'rear', 'bid', 'asker', 'holder', 'phase', 'out', 'declarer', 'game', 'hand', 'trick', 'lastTrick', 'nTricks', 'need', 'toMove', 'plan', 'thrown', 'shuffles', 'dcards', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card', 'cards'],
  },
  // Ombre, for three. Each hand is its owner's, the talon is face down, and the cards each player throws away
  // in the exchange are theirs alone; so are the cards marked to throw away. The Scribe's own note of the
  // trumps it means to name (plan) is sent empty.
  ombre: {
    deck: FRENCH,
    epoch: st => st.shuffles,
    cards: st => [0, 1, 2].flatMap(s => [['hands', s], ['discards', s]]).concat([['talon'], ['marked'], ['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => [0, 1, 2].filter(s => s !== seat).flatMap(s => [['hands', s], ['discards', s]]).concat([['talon']], st.toMove === seat ? [] : [['marked']]),
    blank: () => [['plan']],
    public: ['variant', 'bank', 'over', 'decided', 'dealer', 'deals', 'notes', 'trump', 'ombre', 'bid', 'passed', 'trick', 'tricks', 'lastTrick', 'nTricks', 'forehand', 'toMove', 'need', 'exchangers', 'plan', 'shuffles', 'washed', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card', 'cards'],
  },
  // L'Attaque: every piece is a card. Each army's ranks are its own until a fight shows a piece (known, dead),
  // so the other army's squares on the board, and its pieces in the list of those that have moved, go as backs
  // (one back for each piece all game: the pieces stand on the board in plain sight, so a back tells where a
  // piece has been, as the board does, and nothing of its rank). At the end every piece is shown. An army set
  // out afresh comes with the move, as backs (layout).
  lattaque: {
    deck: Array.from({ length: 72 }, (_, i) => i),
    epoch: () => 0,
    cards: st => st.board.map((v, q) => ['board', q]).concat(st.moved.length ? st.moved.map((v, i) => ['moved', i]) : [['moved']], [['known'], ['dead']]),
    hidden: (seat, st) => {
      if (st.over) return [];
      const theirs = id => id !== null && id >= 0 && (id < 36 ? 0 : 1) !== seat && !st.known.includes(id);
      return st.board.map((v, q) => (theirs(v) ? ['board', q] : null)).concat(st.moved.map((v, i) => (theirs(v) ? ['moved', i] : null))).filter(Boolean);
    },
    public: ['ready', 'stage', 'toMove', 'moves', 'quiet', 'over', 'last', 'trail'],
    moveCards: ['layout'],
  },
  // Salvo. Each fleet is its 20 squares as cards (1000 + 100 * owner + square), ship by ship. The other side's
  // fleet is sent as backs, except the squares this seat has hit (a hit names its ship, so those are known); the
  // shots, their answers and the ships sunk are public. A fresh arrangement is drawn by the referee and sent with
  // the move, to its own seat only.
  // Sungka's opening: each side chooses a hole unseen. The holes a side may open from (opts) are its own, like a
  // hand, so the hole it chooses (openPick) is hidden from the other until both have chosen; then the two holes
  // opened are shown (opened). Every shell is on the board, open to both. A round of a match is an epoch.
  sungka: {
    deck: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14],
    epoch: st => st.round,
    cards: st => (st.opts ? [['opts', 0], ['opts', 1]] : []).concat(st.openPick ? [['openPick', 'pit']] : [], st.opened ? [['opened']] : []),
    hidden: (seat, st) => (st.opts ? [['opts', 1 - seat]] : []).concat(st.openPick && st.openPick.pl !== seat ? [['openPick', 'pit']] : []),
    sortHidden: ['opts'], sort: (G, h) => h.sort((a, b) => a - b),
    public: ['p', 'round', 'over', 'ply', 'opening', 'openPick', 'opts', 'opened', 'variant'],
    moveCards: ['pit'],
  },
  salvo: {
    deck: Array.from({ length: 200 }, (_, i) => 1000 + i),
    epoch: () => 0,
    cards: st => [0, 1].flatMap(p => st.fleet[p].map((v, i) => ['fleet', p, i])),
    hidden: (seat, st) => {
      if (st.over) return [];
      const opp = 1 - seat, hit = new Set(st.shots[seat].filter(s => s.hit).map(s => s.q));
      return st.fleet[opp].map((v, i) => (typeof v === 'number' && v >= 0 && hit.has(v % 100) ? null : ['fleet', opp, i])).filter(Boolean);
    },
    public: ['finishRound', 'shots', 'wrecks', 'ready', 'stage', 'toMove', 'left', 'salvos', 'over', 'last', 'round', 'sunkAll'],
    moveCards: ['layout'],
  },
  // Ganjifa, for three. Each hand is its owner's; every card played, the opening trick's six included, is seen
  // face up. A blind lead is drawn by the referee and comes with the move.
  ganjifa: {
    deck: Array.from({ length: 96 }, (_, i) => i),
    epoch: st => st.shuffles,
    cards: st => [0, 1, 2].map(s => ['hands', s]).concat([['played']], st.trick.map((t, i) => ['trick', i, 'card']), st.lastTrick ? [['lastTrick', 'cards']] : []),
    hidden: (seat, st) => [0, 1, 2].filter(s => s !== seat).map(s => ['hands', s]),
    public: ['variant', 'bank', 'over', 'decided', 'dealer', 'deals', 'notes', 'trick', 'tricks', 'lastTrick', 'nTricks', 'opener', 'need', 'toMove', 'thrown', 'shuffles', 'people', 'seat'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['card'],
  },
  // Mahjong, for two to four people (the Scribe plays any other seats). Each hand is its owner's, and the wall
  // is never seen; discards and melds lie face up. When someone goes out, every hand is shown.
  mahjong: {
    deck: Array.from({ length: 136 }, (_, i) => i),
    epoch: () => 0,
    cards: st => [['wall']].concat([0, 1, 2, 3].flatMap(s => [['hands', s], ['discards', s]].concat(st.melds[s].map((m, i) => ['melds', s, i, 'tiles'])))),
    hidden: (seat, st) => [['wall']].concat(st.winner !== null ? [] : [0, 1, 2, 3].filter(s => s !== seat).map(s => ['hands', s])),
    public: ['melds', 'discards', 'need', 'winner', 'how', 'people'],
    sortHidden: ['hands'], sort: (G, h) => h.sort((a, b) => a - b),
    moveCards: ['tile', 'use'],
  },
};
