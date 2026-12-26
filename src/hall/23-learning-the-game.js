/* ---------------------------------------------------- learning the game
 * A list of the moves so far, a replay once a game is over, a reason with
 * every hint, and a guide that walks a first game at the hardest tables. */
// Boards laid out on a square grid, where a square can take a name from the visitor's side: files a, b, c… from the
// left, ranks 1, 2, 3… from the near edge. The names come from where each square is drawn, so every board agrees.
const GRID_NAMES = new Set(['dara', 'adugo', 'sholo', 'kriegspiel', 'chess', 'shatranj', 'chaturanga', 'lewischess', 'makruk', 'courier', 'xiangqi', 'janggi', 'shogi', 'draughts', 'tablut', 'brandubh', 'hnefatafl', 'jungle', 'rithmo', 'reversi', 'halma', 'go', 'gomoku', 'latrunculi', 'seega', 'alquerque', 'konane', 'fanorona', 'baghchal', 'foxgeese', 'asalto', 'agon', 'morris', 'morabaraba', 'surakarta']);
const squareNames = {};
function squareName(g, i) {
  const key = g.id + ':' + (g.variant || '');
  if (!squareNames[key]) {
    const P = PRES[g.id], at = P.pos || P.pt, n = (g.b || g.board || []).length, pts = [];
    for (let k = 0; k < n; k++) { try { const v = at.call(P, k); if (v) pts.push([k, Math.round(v.x * 1000), Math.round(v.z * 1000)]); } catch (e) { /* a square the board does not draw */ } }
    const xs = [...new Set(pts.map(p => p[1]))].sort((a, b) => a - b), zs = [...new Set(pts.map(p => p[2]))].sort((a, b) => b - a);
    const names = {}; for (const [k, x, z] of pts) names[k] = 'abcdefghijklmnopqrstuvwxyz'[xs.indexOf(x)] + (zs.indexOf(z) + 1);
    squareNames[key] = names;
  }
  return squareNames[key][i] || '?';
}
// A short written form of a move, worked out before it is played (a capture shows ×).
function moveText(g, m) {
  if (!m || g.dice) return '';
  if (m.label) return m.label;
  // Kriegspiel: only one's own moves, and never at one screen shared by two (the list is seen by both).
  if (g.id === 'kriegspiel' && (m.hidden || m.pl !== ME() || (play.hotseat && !play.online))) return 'a move, unseen';
  if (g.id === 'karuta') return m.kind === 'late' ? 'the Scribe is first' : m.kind === 'race' ? (m.acts.some(a => a.card === g.poem) ? 'takes ' : 'nobody takes ') + g.POEMS[g.poem].read[3] : (m.kind === 'send' ? 'sends ' : '') + g.POEMS[m.card].read[3];
  if (m.pass) return 'Pass';
  if (g.id === 'idraughts') return [m.from, ...m.path].map(idNumber).join(m.caps.length ? '×' : '–') + (m.crown ? ', crowned' : ''); // the board's own numbers, as the FMJD writes them
  if (g.id === 'hex') { const n = g.n; return 'abcdefghijk'[m.at % n] + (((m.at / n) | 0) + 1); }
  if (!GRID_NAMES.has(g.id)) {
    if (m.hole !== undefined) return `hole ${(m.hole % 9) + 1}`; // Toguz Korgool, numbered from each player's left
    if (g.id === 'sungka' && m.open) return 'a hole to open from, unseen';
    if (g.id === 'sungka' && m.pit !== undefined) return `hole ${m.pit < 7 ? 7 - m.pit : 15 - m.pit}`; // numbered from each player's left
    if (m.pit !== undefined) return `pit ${(m.pit % 16) + 1}` + (m.dir ? (m.dir > 0 ? ', sowing right' : ', sowing left') : '');
    if (m.e !== undefined) return `line ${m.e + 1}`;
    if (g.id === 'noughts') return (m.from !== undefined ? `${NX_NAMES[m.from]} to ` : '') + NX_NAMES[m.to];
    if (g.id === 'shutbox') return `shut the ${m.t}`;
    if (m.spot) return `${m.n} on ${g.spotName(m.spot)}`;
    if (g.id === 'lotto') return `cover ${m.n}`;
    if (m.col !== undefined && g.id === 'fourrow') return `chute ${m.col + 1}`;
    if (g.id === 'bulls') return m.kind === 'digit' ? `digit ${m.d}` : m.kind === 'hide' && m.pl === ME() ? `digit ${m.card % 10}` : '';
    return '';
  }
  const sq = i => squareName(g, i);
  if (m.type === 'remove') return `takes on ${sq(m.at)}`;
  if (m.drop) return `drop on ${sq(m.to)}`;
  const at = m.place !== undefined ? m.place : m.at !== undefined ? m.at : m.p !== undefined ? m.p : m.type === 'place' ? m.to : m.remove !== undefined ? m.remove : m.lift;
  if (m.from === undefined && at !== undefined) return (m.remove !== undefined || m.lift !== undefined ? 'lifts ' : '') + sq(at);
  if (m.from === undefined || m.to === undefined) return '';
  const cap = (m.caps && m.caps.length) || m.cap || m.meet || (g.b && g.b[m.to] && g.b[m.to] !== 0);
  const via = m.path && m.path.length > 1 ? m.path.slice(0, -1).map(sq) : [];
  return [sq(m.from), ...via, sq(m.to)].join(cap ? '×' : '–') + (m.promo ? ', promoted' : '') + (m.crown ? ', crowned' : '');
}
const canReview = g => UNDO_OK.has(g.id); // tables that rebuild from their state can be replayed
function startHistory() {
  const g = play.game;
  play.history = canReview(g) ? [{ pl: -1, text: play.resumed ? 'The saved game' : 'The start', note: '', state: copyState(g) }] : [];
  play.undoH = [];
  $('#lm-movesBtn').hidden = !canReview(g); $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false');
  $('#lm-movesKey').textContent = g.id === 'idraughts' ? 'Squares carry the board\'s own numbers, 1 to 50, as players write them; × marks a capture.'
    : GRID_NAMES.has(g.id) ? 'Squares are named from your side: files a, b, c… from your left, ranks 1, 2, 3… from the row nearest you. × marks a capture.' : '';
  renderMoves();
}
function recordMove(pl, m, text, res) {
  const g = play.game; if (!play.history || !play.history.length) return;
  const caps = res && res.caps && res.caps.length;
  if (caps && text && !text.includes('×')) text += ` (takes ${caps})`;
  text = asPack(text);
  try { play.history.push({ pl, m, text, note: asPack((res && res.note) || ''), state: copyState(g) }); } catch (e) { return; }
  if (!$('#lm-moves').hidden) renderMoves();
}
function renderMoves(now) {
  const ol = $('#lm-moveList'); ol.innerHTML = '';
  const h = play.history || [];
  if (h.length < 2) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'No moves yet.'; ol.appendChild(li); return; }
  let turn = 0;
  h.forEach((e, k) => {
    if (k === 0) return;
    if (e.pl === 0 && (k === 1 || h[k - 1].pl !== 0)) turn++;
    const li = document.createElement('li'); li.className = (e.pl === 0 ? 'you' : 'scribe') + (k === now ? ' now' : '');
    const n = document.createElement('span'); n.className = 'n'; n.textContent = e.pl === 0 && (k === 1 || h[k - 1].pl !== 0) ? turn + '.' : '';
    const w = document.createElement('span'); w.className = 'w'; w.textContent = seatLabel(e.pl);
    const t = document.createElement('span'); t.className = 't';
    if (e.text) { const b = document.createElement('b'); b.textContent = e.text; t.appendChild(b); }
    if (e.note) { const i = document.createElement('i'); i.textContent = (e.text ? ' · ' : '') + forSeat(e.note); t.appendChild(i); }
    li.append(n, w, t); ol.appendChild(li);
  });
  if (now !== undefined) { const on = ol.querySelector('.now'); if (on) on.scrollIntoView({ block: 'nearest' }); }
  else ol.parentElement.scrollTop = ol.parentElement.scrollHeight;
}
$('#lm-movesBtn').addEventListener('click', () => {
  hudMenu(false);
  const box = $('#lm-moves'), on = box.hidden;
  box.hidden = !on; $('#lm-movesBtn').setAttribute('aria-expanded', String(on));
  if (on) { $('#lm-rules').hidden = true; chatShow(false); renderMoves(play.phase === 'replay' ? play.replayAt : undefined); }
});

/* Replay: once the game is over, step through it position by position. */
function showReplay(k) {
  const g = play.game, P = play.P, h = play.history, e = h[k];
  play.replayAt = k; settleTweens(); clearLastMove();
  Object.assign(g, structuredClone(e.state)); P.setup(play.ex); updateScore();
  if (e.m) { try { markLastMove(P.fromFor ? P.fromFor(e.m) : null, P.ringFor(e.m)); } catch (err) { /* a move with no spot */ } }
  const who = e.pl >= 0 && play.game.names ? play.game.names[e.pl] : e.pl === 0 ? 'You' : e.pl === 1 ? asFriend('The Scribe') : '';
  setMsg('Reviewing turns played', k === 0 ? `${e.text}. Step through the game with the arrows.` : `Move ${k} of ${h.length - 1}. ${who}${e.text ? ': ' + e.text : ''}.${e.note ? ' ' + asFriend(e.note) : ''}`);
  const box = $('#lm-choices'); box.innerHTML = ''; box.hidden = false; box.classList.add('replaybar');
  const add = (label, aria, to, off) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.setAttribute('aria-label', aria); b.disabled = off; b.addEventListener('click', () => (to === 'done' ? endReplay() : showReplay(to))); box.appendChild(b); };
  add('⏮', 'Back to the start', 0, k === 0); add('◀', 'Previous move', k - 1, k === 0); add('▶', 'Next move', k + 1, k === h.length - 1); add('Done', 'Stop reviewing', 'done', false);
  if (!$('#lm-moves').hidden) renderMoves(k);
}
function startReplay() {
  if (!play.history || play.history.length < 2) return;
  play.phase = 'replay'; $('#lm-win').hidden = true; $('#lm-throwBtn').hidden = true; $('#lm-passBtn').hidden = true; $('#lm-hintBtn').hidden = true; $('#lm-undoBtn').hidden = true;
  showReplay(0);
}
function endReplay() {
  showReplay(play.history.length - 1); // the board as the game ended
  const box = $('#lm-choices'); box.innerHTML = ''; box.hidden = true; box.classList.remove('replaybar');
  play.phase = 'over'; clearLastMove();
  $('#lm-win').hidden = false; $('#lm-replayBtn').focus({ preventScroll: true });
}
$('#lm-replayBtn').addEventListener('click', startReplay);
addEventListener('keydown', e => {
  if (mode !== 'play' || play.phase !== 'replay' || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); } // the arrows step the replay, nothing else
  if (e.code === 'ArrowLeft' && play.replayAt > 0) showReplay(play.replayAt - 1);
  else if (e.code === 'ArrowRight' && play.replayAt < play.history.length - 1) showReplay(play.replayAt + 1);
  else if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); endReplay(); }
}, true);

/* Why a hint is good: play it on the side, see what it does, and put everything back. */
const HINT_NOUN = { oware: ['a pit of seeds', 'pits of seeds'], kalah: ['a pit of seeds', 'pits of seeds'], bao: ['seeds', 'lots of seeds'], go: ['a stone', 'stones'], konane: ['a stone', 'stones'], fanorona: ['a stone', 'stones'], seega: ['a stone', 'stones'], latrunculi: ['a counter', 'counters'], gomoku: ['a stone', 'stones'] };
function capturesFor(g, p) { // how many of p's moves take something, where that can be told from the move itself
  if (g.dice || !g.legal) return null;
  let ms; try { ms = g.legal(p); } catch (e) { return null; }
  const telling = ms.some(m => m.caps !== undefined || m.cap !== undefined || m.meet !== undefined) || ['chess', 'shatranj', 'chaturanga', 'lewischess', 'makruk', 'courier', 'xiangqi', 'janggi', 'shogi', 'jungle'].includes(g.id);
  if (!telling) return null;
  return ms.filter(m => (m.caps && m.caps.length) || m.cap || m.meet || (m.from !== undefined && m.to !== undefined && !m.drop && g.b && g.b[m.to])).length;
}
function explainHint(g, pl, m) {
  const before = copyState(g), why = [], opp = 1 - pl;
  const threatsBefore = capturesFor(g, opp);
  const runsBefore = g.kingRuns ? g.kingRuns() : g.kingLines ? g.kingLines().open : 0;
  const countBefore = g.count ? g.count(pl) : null;
  try {
    const res = g.apply(Object.assign({}, m)) || {};
    const r = !g.dice && g.result ? g.result(opp) : null;
    if (r && r.winner === pl) why.push('it wins the game');
    else {
      const noun = HINT_NOUN[g.id] || ['a piece', 'pieces'];
      if (g.dice && pl === 0 && res.note) why.push(res.note.split('. ')[0].replace(/^You /, 'you ').replace(/\.$/, '')); // at dice tables the table's own words say it best
      else if (res.boxes && res.boxes.length) why.push(`it completes ${res.boxes.length > 1 ? res.boxes.length + ' boxes' : 'a box'} and you move again`);
      else if (pl === 0 && res.note && /^You (take|capture|meet)/.test(res.note)) why.push(res.note.split('. ')[0].replace(/^You /, 'you ').replace(/\.$/, '')); // the table's own words
      else if (res.caps && res.caps.length) why.push(`it takes ${res.caps.length > 1 ? res.caps.length + ' ' + noun[1] : noun[0]}`);
      else if (m.flips && m.flips.length) why.push(`it turns ${m.flips.length > 1 ? m.flips.length + ' discs' : 'a disc'}`);
      if (m.promo || m.crown) why.push('it promotes your piece');
      if (res.followUp && res.followUp.length && g.id.match(/morris|morabaraba/)) why.push('it makes a mill, so you take a piece');
      if ((g.inCheck && g.inCheck(opp)) || (g.id === 'janggi' && g.attacked(opp))) why.push(asFriend('it puts the Scribe in check'));
      const runsAfter = g.kingRuns ? g.kingRuns() : g.kingLines ? g.kingLines().open : 0;
      if (pl === 0 && runsAfter > runsBefore) why.push('it opens a road for your king');
      if (pl === 1 && runsAfter < runsBefore) why.push('it closes a road for the king');
      const threatsAfter = threatsBefore === null ? null : capturesFor(g, opp);
      if (threatsBefore && threatsAfter === 0) why.push(asFriend('it leaves the Scribe nothing to take'));
      else if (threatsBefore !== null && threatsAfter < threatsBefore && !why.length) why.push('it takes a piece out of danger');
      if (g.id === 'reversi' && countBefore !== null && !why.length) why.push(`it turns ${g.count(pl) - countBefore - 1} discs`);
    }
  } catch (e) { /* the reason is a courtesy: the hint stands without it */ }
  Object.assign(g, structuredClone(before));
  if (!why.length && g.hintWhy) return g.hintWhy(m);
  if (!why.length) return g.id === 'go' || g.id === 'hex' ? 'It is the move that wins most often when the Scribe plays the game out from here many times.'
    : g.dice ? 'Of the moves this throw allows, it leaves your pieces best placed: furthest on, and least exposed.' : 'It is the move the Scribe rates best after looking several moves ahead.';
  const text = why.slice(0, 2).join(', and ');
  return text[0].toUpperCase() + text.slice(1) + '.';
}

/* The guide: a few words at the right moment in a first game at the hardest tables. Each tip shows once a game. */
const COACH = {
  rithmo: [
    { when: (g, c) => c.turn === 1, text: 'Every piece carries its number. Rounds step exactly one square, triangles two and squares three, always straight along a row or a column and never over another piece. Pick a piece to see where it can go.' },
    { when: (g, c) => c.moves.some(m => m.meet), text: 'A ring on an enemy piece is a meeting: that piece has exactly your piece\'s value, so moving onto it takes it.' },
    { when: (g, c) => c.turn >= 3, text: 'Captures also happen after you move. An enemy is taken if one of your pieces, times the empty squares between them, makes its value (assault); if two of yours on either side add up to it (ambuscade); or if it is shut in on all four sides (siege).' },
    { when: (g) => g.taken[0] + g.taken[1] >= 1, text: 'Take five of the Scribe\'s pieces, or its pyramid, to win. The score bar keeps the count. If no one gets there in 150 moves each, whoever has taken more wins.' },
  ],
  bao: [
    { when: (g, c) => c.turn === 1, text: 'A move lifts every seed in one of your pits and drops them one at a time into the pits that follow, round your own two rows and never into the Scribe\'s. The two rings sit on the pits either side of the one you pick: choose the way to sow.' },
    { when: (g, c) => c.turn >= 2 && c.moves.some(m => m.mtaji), text: 'You can capture, so you must. If your last seed lands in an occupied pit of your inner row and the Scribe\'s pit opposite has seeds, you take them and sow them in from an end of your inner row.' },
    { when: (g, c) => c.turn >= 2, text: 'When your last seed lands in a pit that already has seeds, you lift them all and keep sowing. The turn ends only when a last seed falls into an empty pit.' },
    { when: (g, c) => c.turn >= 4 || g.innerCount(0) <= 8, text: 'Watch your inner row, the one nearer the middle: you lose if it is ever empty, or if you cannot move.' },
  ],
  shogi: [
    { when: (g, c) => c.turn === 1, text: 'Your pieces point away from you. Each moves its own way, and none as freely as in chess except the bishop and rook. Pick a piece to see where it can go; the rules panel lists every move.' },
    { when: (g, c) => c.turn >= 4, text: 'A piece that moves into, out of or within the Scribe\'s three back ranks promotes, and here it always does. Most small pieces then step like a gold general; bishop and rook add the king\'s step.' },
    { when: g => g.hands[0].some(n => n > 0), text: 'A piece you capture joins your hand, at the right of the board. On any later turn you may drop it on an empty square instead of moving: pick it from your hand, then a ring.' },
  ],
  go: [
    { when: (g, c) => c.turn === 1, text: 'Place a stone on any point where the lines cross; stones never move. The aim is territory: empty points that only your stones surround count for you at the end.' },
    { when: (g, c) => c.turn >= 4, text: 'A stone or a chain of joined stones is captured when every empty point next to it is filled by the other side. Keep your chains connected, and give them room to breathe.' },
    { when: (g, c) => c.turn >= 12, text: 'When nothing useful is left to play, press Pass. Two passes in a row end the game, and the Scribe counts each side\'s stones and surrounded points; white adds 7 for moving second.' },
  ],
  patolli: [
    { when: (g, c) => c.turn === 1, text: 'Each throw of five beans counts the marked sides: 1 to 4 move that many houses, all five move 10, and none costs you a treasure. A throw of 1 can bring a new marker onto your starting house, in the centre.' },
    { when: (g, c) => c.turn >= 3, text: 'Markers cannot share a house, except in the four centre houses, where landing on an enemy sends it home and earns you a treasure. Dark houses cost a treasure; the red tips at the ends of the arms give you another throw.' },
    { when: (g, c) => c.turn >= 6, text: 'Each marker that goes all the way round earns a treasure. When one side has brought all six home, the fuller purse of treasures wins, and a player who cannot pay loses at once.' },
  ],
  piquet: [
    { when: g => g.stage === 'exchange', text: 'First the exchange: click the cards you want to discard, then exchange them for cards from the talon. Keep long suits, runs in one suit, and aces, kings, queens, jacks and tens in fours or threes: they score before play begins.' },
    { when: g => g.stage === 'play', text: 'Now twelve tricks, with no trumps: follow suit if you can. Each card you lead scores 1, as does each trick you win against the other\'s lead, and taking more tricks than the Scribe is worth 10.' },
  ],
  mahjong: [
    { when: (g) => g.need.type === 'discard' && g.need.seat === 0, text: 'You hold fourteen tiles: click one to discard it. You are building four sets and a pair. A set is three alike (a pung) or a run of three in one suit (a chow).' },
    { when: (g) => g.need.type === 'claim', text: 'Someone has discarded a tile you can use. The buttons show your claims: a pung or kong from anyone, a chow only from North, the player on your left. Or press Pass to let it go.' },
    { when: (g, c) => c.turn >= 3, text: 'Winds and dragons can make pungs and pairs but never runs, so a lone one is often a good early discard.' },
    { when: (g) => g.need.type === 'discard' && g.shanten(g.hands[0], g.open(0)) === 0, text: 'Your hand is ready: one tile from going out. When that tile comes, from the wall or from anyone\'s discard, a Mahjong button appears.' },
  ],
};
function coachOn(g) {
  if (!COACH[g.id] || play.hotseat) return false;
  const pref = (store.guide || {})[g.id];
  if (pref !== undefined) return pref;
  const rec = store.record[g.id]; return !rec || !rec.some(Boolean); // on for a first game, unless set
}
function coachCheck() {
  const g = play.game, box = $('#lm-coach');
  if (!g || !coachOn(g) || play.phase !== 'choose' || play.cur !== 0) return;
  const ctx = { turn: play.turnNo || 0, moves: play.moves };
  play.coachSeen = play.coachSeen || new Set();
  const tips = COACH[g.id];
  for (let k = 0; k < tips.length; k++) {
    if (play.coachSeen.has(k)) continue;
    let fire = false; try { fire = tips[k].when(g, ctx); } catch (e) { fire = false; }
    if (!fire) continue;
    play.coachSeen.add(k); $('#lm-coachText').textContent = tips[k].text; box.hidden = false; placeCoach(); return;
  }
}
// On a wide screen the card sits at the top left, beside the table. Where there is no room beside it, the card
// lies over the message bar instead, so it covers the panel and not the rows you play from.
function placeCoach() {
  const box = $('#lm-coach'); if (box.hidden) return;
  const app = root.getBoundingClientRect(), bar = $('#lm-hud .hudbottom').getBoundingClientRect();
  const hudTop = $('#lm-hud .hudtop').getBoundingClientRect().bottom - app.top;
  if (app.width >= 1000 && !root.classList.contains('lm-compact')) {
    const top = hudTop + 10;
    Object.assign(box.style, { top: top + 'px', bottom: '', left: '', width: '', transform: '', maxHeight: Math.max(120, bar.top - app.top - top - 12) + 'px' });
  } else {
    Object.assign(box.style, { top: 'auto', bottom: (app.bottom - bar.top + 8) + 'px', left: (bar.left - app.left) + 'px', width: bar.width + 'px', transform: 'none', maxHeight: Math.max(110, bar.top - app.top - hudTop - 16) + 'px' });
  }
}
addEventListener('resize', placeCoach);
$('#lm-coachOk').addEventListener('click', () => { $('#lm-coach').hidden = true; });
$('#lm-coachOff').addEventListener('click', () => {
  store.guide = Object.assign(store.guide || {}, { [play.game.id]: false }); save();
  $('#lm-coach').hidden = true; renderRules(play.game);
});
function renderRules(g) {
  const r = $('#lm-rules'); r.innerHTML = ''; r.classList.remove('cp');
  const x = document.createElement('button'); x.className = 'panelclose'; x.id = 'lm-rulesClose'; x.setAttribute('aria-label', 'Close the rules'); x.textContent = '×';
  x.addEventListener('click', () => { r.hidden = true; $('#lm-rulesBtn').focus({ preventScroll: true }); }); r.appendChild(x);
  const h = document.createElement('h3'); h.textContent = 'How to play ' + g.name; r.appendChild(h);
  const ul = document.createElement('ul'); g.rules.forEach(t => { const li = document.createElement('li'); li.textContent = asPack(t); ul.appendChild(li); }); r.appendChild(ul);
  if (PACK_TABLES[g.id]) { const pk = document.createElement('p'); pk.className = 'src'; pk.textContent = `Pack: ${PACK_LABEL[packNow]}. The Pack switch redraws the cards in another country's suits and court figures; the game itself does not change.`; r.appendChild(pk); }
  const p = document.createElement('p'); p.className = 'src'; p.textContent = g.source; r.appendChild(p);
  const k = document.createElement('p'); k.className = 'src'; k.textContent = 'Keyboard: the arrow keys step through the pieces you can move, then the places they can go; Enter plays, Escape steps back, and M turns the hints on or off.'; r.appendChild(k);
  if (COACH[g.id] && !play.hotseat) {
    const on = coachOn(g), gb = document.createElement('button'); gb.className = 'hudbtn'; gb.textContent = on ? 'Guide: on' : 'Guide: off'; gb.setAttribute('aria-pressed', String(on));
    gb.addEventListener('click', () => { store.guide = Object.assign(store.guide || {}, { [g.id]: !on }); save(); if (on) $('#lm-coach').hidden = true; else coachCheck(); renderRules(g); });
    r.appendChild(gb); r.appendChild(document.createTextNode(' '));
  }
  if (COMPONENTS[g.id]) { // the pieces, cards or tiles, by name
    const cb = document.createElement('button'); cb.className = 'hudbtn'; cb.id = 'lm-componentsBtn'; cb.textContent = 'Components';
    cb.addEventListener('click', () => { renderComponents(g); r.scrollTop = 0; r.querySelector('h3').focus({ preventScroll: true }); }); r.appendChild(cb); r.appendChild(document.createTextNode(' '));
  }
  const close = document.createElement('button'); close.className = 'hudbtn'; close.textContent = 'Got it';
  close.addEventListener('click', () => { r.hidden = true; }); r.appendChild(close);
}
function leaveGame() {
  if (mode !== 'play') return;
  if (play.online && !net.switching) { if (net.lobby) onlineToDesk(); else onlineLeave(); } // a desk room stays open: back to the desk
  play.token++; clearHighlights(); clearLastMove(); $('#lm-choices').hidden = true; releaseNext();
  if (play.P && play.P.leave) play.P.leave(play.ex);
  $('#lm-coach').hidden = true; $('#lm-moves').hidden = true; showScoring(false); $('#lm-choices').classList.remove('replaybar'); hudMenu(false);
  if (labelsNow) { labelsNow = null; relabel(play.ex.group); } // the exhibit on display goes back to its own default
  mode = 'gallery'; packNow = 'french'; chatSeat();
  $('#lm-hud').hidden = true; rail.hidden = false; $('#lm-hint').style.opacity = 1;
  root.classList.remove('playing');
  resetView(false); updateJoy();
  goStop(STOPS.indexOf(play.ex));
}
$('#lm-leaveBtn').addEventListener('click', leaveGame);
$('#lm-winLeave').addEventListener('click', leaveGame);
$('#lm-againBtn').addEventListener('click', () => (play.online ? onlineAgain() : restartTable()));
$('#lm-rulesBtn').addEventListener('click', () => { hudMenu(false); $('#lm-rules').hidden = !$('#lm-rules').hidden; if (!$('#lm-rules').hidden) { $('#lm-moves').hidden = true; showScoring(false); $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); chatShow(false); } });
// The Rules button shows whether the panel is open, however it was opened (the first visit, the help button, Escape).
new MutationObserver(() => { $('#lm-rulesBtn').setAttribute('aria-expanded', String(!$('#lm-rules').hidden)); if (!$('#lm-rules').hidden && !$('#lm-chat').hidden) chatShow(false); if (typeof coachAside === 'function') coachAside(); }).observe($('#lm-rules'), { attributes: true, attributeFilter: ['hidden'] });
$('#lm-movesClose').addEventListener('click', () => { $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); $('#lm-movesBtn').focus({ preventScroll: true }); });

/* The play screen's layout. Compact (a phone, or a window too short for the full bar) folds the secondary
 * controls into the Options sheet; the bars' measured heights fit the rules, moves and guide panels between them. */
const hudMore = $('#lm-hudMore'), hudMenuBtn = $('#lm-hudMenuBtn');
function hudMenu(on) {
  if (hudMore.classList.contains('open') === on) return;
  hudMore.classList.toggle('open', on); hudMenuBtn.setAttribute('aria-expanded', String(on));
  if (on) { $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; showScoring(false); $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); chatShow(false); }
  coachAside();
}
// While the rules, the moves or the Options sheet are open, the guide's card waits out of the way.
function coachAside() {
  const busy = hudMore.classList.contains('open') || !$('#lm-rules').hidden || !$('#lm-moves').hidden || !$('#lm-chat').hidden;
  $('#lm-coach').classList.toggle('aside', busy);
}
new MutationObserver(coachAside).observe($('#lm-moves'), { attributes: true, attributeFilter: ['hidden'] });
hudMenuBtn.addEventListener('click', () => hudMenu(!hudMore.classList.contains('open')));
hudMore.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hudMenu(false); hudMenuBtn.focus({ preventScroll: true }); } });
$('#lm-scene').addEventListener('pointerdown', () => hudMenu(false)); // a touch on the board puts the sheet away
function layoutHud() {
  const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight, compact = w <= 720 || h <= 500;
  if (root.classList.contains('lm-compact') !== compact) { root.classList.toggle('lm-compact', compact); if (!compact) hudMenu(false); }
  root.classList.toggle('lm-race', mode === 'play' && !!play.game.race && w > h); // the words of the poem in one wide, low panel
  root.classList.toggle('lm-flickside', mode === 'play' && !!play.game.flick && w > h * 1.2); // the aiming panel stands beside the board, not over your own disc
  // The bar of wings and exhibits along the bottom: the placard, the index, the passport and the walking pad sit above it.
  if (!rail.hidden) { const app = root.getBoundingClientRect(); root.style.setProperty('--rail-h', Math.round(app.bottom - rail.getBoundingClientRect().top) + 'px'); }
  if (mode !== 'play') return;
  const app = root.getBoundingClientRect(), top = $('#lm-hud .hudtop').getBoundingClientRect(), bot = $('#lm-hud .hudbottom').getBoundingClientRect();
  root.style.setProperty('--hud-top', Math.round(top.bottom - app.top) + 'px');
  root.style.setProperty('--hud-bot', Math.round(app.bottom - bot.top) + 'px');
  root.style.setProperty('--hud-free', Math.max(120, Math.round(bot.top - top.bottom - 24)) + 'px'); // room for the Options sheet
  placeCoach();
}
if (window.ResizeObserver) { const ro = new ResizeObserver(() => layoutHud()); ro.observe(root); ro.observe(rail); ro.observe($('#lm-hud .hudtop')); ro.observe($('#lm-hud .hudbottom')); }
addEventListener('resize', layoutHud);
layoutHud();
$('#lm-throwBtn').addEventListener('click', humanThrow);
$('#lm-passBtn').addEventListener('click', () => {
  if (play.phase !== 'choose') return;
  const m = play.moves.find(x => x.pass) || (play.game.canPass ? { pl: play.cur || 0, pass: true } : null);
  if (m) choose(m);
});

const asFriend = t => (play.hotseat && !play.seats && mode === 'play' && t ? String(t).replace(/The Scribe/g, 'Your friend').replace(/the Scribe/g, 'your friend').replace(/\bScribe\b/g, 'Friend') : t);
function setMsg(who, text, raw) { // raw: already worded for this player (online messages)
  if (!raw) { who = asFriend(who); text = forSeat(text); }
  text = asPack(text);
  const m = $('#lm-msg'); m.innerHTML = '';
  const w = document.createElement('span'); w.className = 'who'; w.textContent = who; m.appendChild(w);
  m.appendChild(document.createTextNode(text));
}
function updateScore() {
  const s = $('#lm-score'); s.innerHTML = '';
  const add = ([label, val]) => { const el = document.createElement('b'); el.textContent = val; s.append(forSeat(label) + ' ', el); };
  // More than two players: a table's own list (scores), or a score line naming every seat.
  const own = play.P.scores && play.P.scores(), line = own ? null : play.P.score();
  const list = own || (line.filter(Array.isArray).length > 2 ? line.slice() : null);
  if (list) {
    const tail = typeof list[list.length - 1] === 'string' ? list.pop() : '';
    list.forEach((x, k) => { if (k) s.append('  ·  '); add(x); });
    if (tail) s.append('  ·  ' + tail); return;
  }
  const [a, b, suffix] = line;
  add(a); s.append('  ·  '); add(b); if (suffix) s.append('  ' + suffix);
}
// Games with several Scribes name the one at play, and decide whose turn comes next.
const scribeName = (g, pl) => (g.names && pl !== undefined ? g.names[pl] : g.scribeName || 'The Scribe');
const nextPl = (g, other) => (g.passTurn ? g.passTurn() : other);
/* A table for more than two at one screen (play.seats: who sits in each seat, 'you', 'friend' or 'scribe'): pl is
 * the seat, the next is the engine's (its nextSeat skips a player out of the game), and the Scribe plays every
 * seat marked for it, each with its own name. At two, seat 0 is you and seat 1 the Scribe or a friend. */
const personAt = pl => (play.seats ? play.seats[pl] !== 'scribe' : pl === 0 || !!play.hotseat);
const after = (g, pl) => (play.seats ? (g.nextSeat ? g.nextSeat(pl) : (pl + 1) % play.seats.length) : 1 - pl); // (a board for four passes the turn itself)
// The seats by name, for the score line: You, a colour, or a colour's Scribe.
const seatTag = s => {
  const g = play.game; if (!g.names) return s ? 'Scribe' : 'You';
  if (play.online) return g.colours[s] + (s === play.online.seat ? ' (you)' : (play.online.people || []).includes(s) ? '' : ' Scribe');
  return g.names[s] === 'You' ? 'You' : g.colours[s] + (play.seats[s] === 'scribe' ? ' Scribe' : '');
};
// The score line at a table for more than two (null at two, where the table's own two-sided line stands).
const multiScores = (val, tail) => (play.game.names ? [...play.game.seatList().map(s => [seatTag(s), val(s)]), ...(tail ? [tail] : [])] : null);
function renderDice(g, r, shaking = false) {
  const d = $('#lm-dice'); d.innerHTML = ''; d.classList.toggle('shake', shaking);
  d.classList.toggle('rows2', g.id === 'bellhammer'); // eight dice: two rows of four, so the message keeps its room
  const faces = r ? r.faces : g.pipDice ? (g.oneDie ? [1] : [1, 1]) : g.id === 'sahkku' ? [0, 0, 0] : g.sticks ? Array(g.sticks).fill(0) : g.id === 'patolli' ? [0, 0, 0, 0, 0] : g.id === 'bellhammer' ? [0, 0, 0, 0, 0, 0, 0, 0] : [0, 0, 0, 0]; // (g.sticks: how many a table throws, where not four)
  faces.forEach((f, i) => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 30 30');
    if (g.id === 'bellhammer') { // eight dice, each blank but for one side: its pips, the bell or the hammer
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '3'); p.setAttribute('y', '3'); p.setAttribute('width', '24'); p.setAttribute('height', '24'); p.setAttribute('rx', '5');
      p.setAttribute('fill', '#ecdfc3'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      const mk = BH_MARKS[i], ink = r && f ? '#1d140c' : 'none';
      if (typeof mk === 'number') {
        const pips = { 1: [[15, 15]], 2: [[9, 9], [21, 21]], 3: [[9, 9], [15, 15], [21, 21]], 4: [[9, 9], [21, 9], [9, 21], [21, 21]], 5: [[9, 9], [21, 9], [15, 15], [9, 21], [21, 21]], 6: [[9, 8], [21, 8], [9, 15], [21, 15], [9, 22], [21, 22]] }[mk];
        for (const [x, y] of pips) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', '2.6'); c.setAttribute('fill', ink); svg.appendChild(c); }
      } else {
        const p2 = document.createElementNS(ns, 'path'); p2.setAttribute('fill', ink);
        p2.setAttribute('d', mk === 'bell' ? 'M15 7 C11 7 10 11 10 15 L8 20 L22 20 L20 15 C20 11 19 7 15 7 Z M13 21 A2 2 0 0 0 17 21 Z' : 'M8 8 H22 V13 H17 V23 H13 V13 H8 Z');
        svg.appendChild(p2);
      }
    } else if (g.pipDice && g.id !== 'mansion' && g.id !== 'lifegame') {
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '3'); p.setAttribute('y', '3'); p.setAttribute('width', '24'); p.setAttribute('height', '24'); p.setAttribute('rx', '5');
      p.setAttribute('fill', '#ecdfc3'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      const pips = { 1: [[15, 15]], 2: [[9, 9], [21, 21]], 3: [[9, 9], [15, 15], [21, 21]], 4: [[9, 9], [21, 9], [9, 21], [21, 21]], 5: [[9, 9], [21, 9], [15, 15], [9, 21], [21, 21]], 6: [[9, 8], [21, 8], [9, 15], [21, 15], [9, 22], [21, 22]] }[r ? f : 1];
      for (const [x, y] of pips) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', '2.6'); c.setAttribute('fill', r ? '#1d140c' : '#c9b79a'); svg.appendChild(c); }
    } else if (g.id === 'pachisi') { // a cowrie: mouth up shows its slit
      const e = document.createElementNS(ns, 'ellipse'); e.setAttribute('cx', '15'); e.setAttribute('cy', '15'); e.setAttribute('rx', '9'); e.setAttribute('ry', '13');
      e.setAttribute('fill', r && f ? '#f2ead8' : '#c9b79a'); e.setAttribute('stroke', '#a8977a'); e.setAttribute('stroke-width', '1.2'); svg.appendChild(e);
      if (r && f) { const l = document.createElementNS(ns, 'path'); l.setAttribute('d', 'M15 5 Q12 15 15 25'); l.setAttribute('stroke', '#5a4a3a'); l.setAttribute('stroke-width', '2'); l.setAttribute('fill', 'none'); svg.appendChild(l); }
    } else if (g.id === 'mansion' || g.id === 'lifegame') { // a teetotum seen from above: a hexagon with the number it fell on
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', 'M15 2 L27 9 L27 21 L15 28 L3 21 L3 9 Z');
      p.setAttribute('fill', '#ecdfc3'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      const t = document.createElementNS(ns, 'text'); t.setAttribute('x', '15'); t.setAttribute('y', '20'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '13'); t.setAttribute('font-family', 'Georgia, serif');
      t.setAttribute('fill', r ? '#1d140c' : '#c9b79a'); t.textContent = r ? f : '?'; svg.appendChild(t);
    } else if (g.id === 'patolli') { // a black bean, its marked side a white dot
      const e = document.createElementNS(ns, 'ellipse'); e.setAttribute('cx', '15'); e.setAttribute('cy', '15'); e.setAttribute('rx', '8'); e.setAttribute('ry', '12');
      e.setAttribute('fill', '#1d140c'); e.setAttribute('stroke', '#a8977a'); e.setAttribute('stroke-width', '1.2'); svg.appendChild(e);
      if (r && f) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', '15'); c.setAttribute('cy', '15'); c.setAttribute('r', '4'); c.setAttribute('fill', '#f2ead8'); svg.appendChild(c); }
    } else if (g.id === 'zohnahl') { // a stave: the flat side up shows its groove, red, or green on the sahe (the fourth)
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '7.5'); p.setAttribute('y', '2'); p.setAttribute('width', '15'); p.setAttribute('height', '26'); p.setAttribute('rx', '5'); // half as wide again, so the colour shows
      p.setAttribute('fill', r && f ? '#e2c48a' : '#6a4422'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      if (r && f) { const l = document.createElementNS(ns, 'rect'); l.setAttribute('x', '12.6'); l.setAttribute('y', '5'); l.setAttribute('width', '4.8'); l.setAttribute('height', '20'); l.setAttribute('fill', d.children.length === 3 ? '#2a7a4a' : '#b0281a'); svg.appendChild(l); }
    } else if (g.id === 'puluc') { // a maize kernel, blackened on one side: black up counts
      const e = document.createElementNS(ns, 'path'); e.setAttribute('d', 'M15 4 C22 4 24 12 22 19 C20 25 17 27 15 27 C13 27 10 25 8 19 C6 12 8 4 15 4 Z');
      e.setAttribute('fill', r && f ? '#1a1410' : '#e8b830'); e.setAttribute('stroke', '#a8977a'); e.setAttribute('stroke-width', '1.2'); svg.appendChild(e);
      if (!(r && f)) { const l = document.createElementNS(ns, 'path'); l.setAttribute('d', 'M15 8 Q13 15 15 23'); l.setAttribute('stroke', '#c8962a'); l.setAttribute('stroke-width', '1.4'); l.setAttribute('fill', 'none'); svg.appendChild(l); }
    } else if (g.id === 'sahkku') { // a stick die: X, II, III or a blank
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', 'M15 1 L21 6 L21 24 L15 29 L9 24 L9 6 Z'); p.setAttribute('fill', '#ecdfc3'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      const l = document.createElementNS(ns, 'path'); l.setAttribute('d', !r || !f ? '' : f === 1 ? 'M11.5 11 L18.5 19 M18.5 11 L11.5 19' : f === 2 ? 'M11 13 H19 M11 17 H19' : 'M11 11 H19 M11 15 H19 M11 19 H19'); l.setAttribute('stroke', '#1d140c'); l.setAttribute('stroke-width', '1.8'); l.setAttribute('fill', 'none'); svg.appendChild(l);
    } else if (g.id === 'ur') {
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', 'M15 3 L27 26 L3 26 Z');
      p.setAttribute('fill', '#2a2018'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.4'); svg.appendChild(p);
      const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', '15'); c.setAttribute('cy', '8'); c.setAttribute('r', '3.4');
      c.setAttribute('fill', r && f ? '#f6a01a' : '#3d3126'); svg.appendChild(c);
    } else {
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '10'); p.setAttribute('y', '2'); p.setAttribute('width', '10'); p.setAttribute('height', '26'); p.setAttribute('rx', '4');
      p.setAttribute('fill', r && f ? '#ecdfc3' : '#2a1d14'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
    }
    d.appendChild(svg);
  });
}
const readTime = note => Math.min(2800, 700 + note.length * 22);
/* Pacing. Messages that come one after another (the Scribe's moves, an auction, a deal) each stay long enough to
 * read and then make way for the next: Messages: auto, the default. Messages: step holds each until Next (or
 * Enter). One setting for every table, kept between visits. Online play always runs on auto, so a room never waits
 * on one player's reading. */
const stepping = () => store.stepMsgs === true;
let nextWaiter = null;
function showPacing() { const on = stepping(), b = $('#lm-pacingBtn'); b.textContent = on ? 'Pace: step' : 'Pace: auto'; b.setAttribute('aria-pressed', String(on)); }
function releaseNext() { const r = nextWaiter; nextWaiter = null; $('#lm-nextBtn').hidden = true; if (r) r(); }
function readPause(ms) {
  if (!stepping() || play.online) return wait(ms);
  return new Promise(r => { releaseNext(); nextWaiter = r; const b = $('#lm-nextBtn'); b.hidden = false; b.focus({ preventScroll: true }); });
}
$('#lm-nextBtn').addEventListener('click', releaseNext);
$('#lm-pacingBtn').addEventListener('click', () => {
  store.stepMsgs = !stepping(); save(); showPacing(); if (!stepping()) releaseNext();
  srBox.textContent = stepping() ? 'Messages wait for Next.' : 'Messages go on by themselves.';
});
showPacing();
function rollText(g, r) { return g.rollName ? g.rollName(r) : g.pipDice && r.faces.length === 1 ? String(r.faces[0]) : g.pipDice ? (r.faces[0] === r.faces[1] ? `double ${r.faces[0]}s` : `${r.faces[0]} and ${r.faces[1]}`) : String(r.value); }
// A throw is shown in the bar beside the message: the dice shaken there, then the throw. A table whose own pieces
// lie in view (Zohn Ahl's staves) turns them in place to show it too (P.showThrow). Hazard is all dice, so there the
// two bones are thrown across the cloth (P.throwDice), and the bar shows the throw once they have come to rest.
async function shakeDice(g, random) {
  const tok = play.token;
  sfx.roll(g);
  for (let k = 0; k < (reduceMotion ? 1 : 5); k++) { renderDice(g, random(), true); await wait(90); if (tok !== play.token) return false; }
  return true;
}
async function showRoll(r) {
  const g = play.game;
  const tok = play.token, landed = play.P.throwDice ? play.P.throwDice(r) : null;
  if (!(await shakeDice(g, () => g.roll()))) return false;
  if (landed) { await landed; if (tok !== play.token) return false; }
  renderDice(g, r, false);
  if (play.P.showThrow) play.P.showThrow(r);
  return true;
}
function beginTurn(pl, first) {
  if (mode !== 'play') return;
  const g = play.game, P = play.P;
  play.cur = pl;
  updateScore();
  if (!g.dice) { const r = g.result(pl); if (r) return finish(r); }
  if (g.ended && g.ended()) return finish(g.final());
  if (g.skipTurn) {
    const why = g.skipTurn(pl);
    if (why) {
      play.phase = 'skip'; $('#lm-throwBtn').disabled = true;
      setMsg(pl === 0 && !play.seats ? 'Your turn' : play.seats ? g.names[pl] : 'The Scribe', why);
      const tok = play.token;
      setTimeout(() => { if (tok === play.token) beginTurn(nextPl(g, after(g, pl))); }, 1800);
      return;
    }
  }
  if (pl === 0) play.turnNo = (play.turnNo || 0) + 1;
  if (SEAT_LAID_HERE(g) && personAt(pl) && pl !== (play.view || 0)) return handOff(pl, () => beginTurn(pl, first));
  if (pl === 0 || (personAt(pl) && g.dice)) { // at a dice table a friend throws for themselves
    const say = first && pl === 0 ? P.intro() : P.prompt();
    const pre = g.dice && g.preThrow ? g.preThrow(pl) : null;
    if (pre) { $('#lm-throwBtn').disabled = true; offer(pre, say); }
    else if (g.dice) {
      play.phase = 'throw'; $('#lm-throwBtn').disabled = false;
      setMsg(turnName(), pl === 1 && first && !play.seats ? 'Your friend throws first, in the Scribe\'s seat. ' + say : say);
      $('#lm-throwBtn').focus({ preventScroll: true });
    } else offer(g.legal(pl), say);
    if (pl === 0) { saveGame(); rememberTurn(); }
  } else if (SEAT_LAID_HERE(g) && personAt(pl)) { // a card table here: the prompt is written for the seat holding the device, as online
    offer(g.legal(pl), asFriend(P.prompt()), true);
  } else if (personAt(pl)) {
    offer(g.legal(pl), first && !play.seats ? 'Your friend moves first, in the Scribe\'s seat. ' + P.prompt() : P.prompt());
  } else {
    play.phase = 'ai'; $('#lm-throwBtn').disabled = true;
    const who = scribeName(g, pl);
    setMsg(who, g.dice ? `${who} is throwing…` : `${who} is thinking…`);
    aiTurn(pl);
  }
}
function renderChoices(moves) {
  const box = $('#lm-choices'); box.innerHTML = '';
  const list = moves.filter(m => m.label && !(play.P.meshesFor(m) || []).some(Boolean));
  box.hidden = !list.length;
  for (const m of list) { const b = document.createElement('button'); b.className = 'btn' + (/^Mahjong/.test(m.label) ? ' primary' : ''); b.textContent = asPack(m.label); b.addEventListener('click', () => choose(m)); box.appendChild(b); }
}
// Whose turn the message names: you, or in pass-and-play the friend in the Scribe's seat.
const turnName = () => (play.online ? (play.cur === play.online.seat ? 'Your turn' : 'Your friend\'s turn')
  : play.seats ? (play.game.names[play.cur] === 'You' ? 'Your turn' : `${play.game.names[play.cur]}'s turn`)
  : play.cur === (play.view || 0) ? 'Your turn' : 'Your friend\'s turn'); // (at a card table the friend holds the device on their turn)
/* A card table with friends at this screen: before a person's turn the device changes hands. A screen covers the
 * table until the next player says they hold it; only then is their hand laid face up. */
const SEAT_LAID_HERE = g => SEAT_LAID.has(g.id) && !play.online && play.hotseat;
function handOff(pl, go) {
  const g = play.game, tok = play.token, two = !play.seats, hand = g.handWord || 'hand'; // (L'Attaque hides an army)
  const name = two ? 'your friend' : g.names[pl];
  play.phase = 'handoff'; $('#lm-choices').hidden = true; clearHighlights();
  $('#lm-handoffTitle').textContent = two && pl === 0 ? 'Pass the device back' : `Pass to ${name}`;
  $('#lm-handoffText').textContent = two ? (pl === 1 ? `Hand the device to your friend. Their ${hand} is shown on the next screen, so look away.` : `Hand the device back. Your ${hand} is shown on the next screen.`)
    : `Hand the device to ${name}. The next screen shows ${name}'s ${hand}, so everyone else looks away.`;
  $('#lm-handoffBtn').textContent = two ? `Show my ${hand}` : `I am ${name}: show my ${hand}`;
  const box = $('#lm-handoff'); box.hidden = false; $('#lm-handoffBtn').focus({ preventScroll: true });
  $('#lm-handoffBtn').onclick = () => {
    box.hidden = true; if (tok !== play.token) return;
    play.view = pl; play.P.setup(play.ex); updateScore(); go();
  };
}
function offer(moves, text, raw) {
  play.moves = moves; play.phase = 'choose'; play.kb = -1;
  renderChoices(moves);
  $('#lm-passBtn').disabled = !(play.game.canPass || moves.some(m => m.pass));
  highlight(moves);
  if (play.game.flick && moves[0]) flickStart(moves[0]);
  if (play.game.race) raceStart();
  setMsg(turnName(), text, raw);
  refreshAids();
  coachCheck();
}
async function humanThrow() {
  if (play.phase !== 'throw') return;
  if (play.online) return onlineThrow();
  play.phase = 'rolling'; $('#lm-throwBtn').disabled = true;
  const g = play.game, tok = play.token, pl = play.cur || 0, you = play.seats ? g.names[pl] : pl ? 'Your friend' : 'You';
  const r = g.roll();
  if (!(await showRoll(r))) return;
  play.roll = r;
  const moves = g.legal(pl, r.value, r);
  if (!moves.length) {
    setMsg(turnName(), `${you} threw ${rollText(g, r)}. No piece can move, so the turn passes.`);
    await wait(1500); if (tok !== play.token) return;
    beginTurn(nextPl(g, after(g, pl))); return;
  }
  if (g.autoMove && moves.length === 1) {
    setMsg(turnName(), `${you} threw ${rollText(g, r)}.`);
    play.moves = moves; play.phase = 'choose';
    await wait(400); if (tok !== play.token) return;
    return choose(moves[0]);
  }
  offer(moves, `${you} threw ${rollText(g, r)}. ` + (play.P.choosePrompt ? play.P.choosePrompt(moves) : `Choose a glowing piece${moves.length === 1 ? ' (only one can move)' : ''}.`));
}
async function choose(m) {
  if (play.phase !== 'choose') return;
  if (play.online) return onlineChoose(m);
  play.phase = 'anim'; clearHighlights(); clearLastMove();
  $('#lm-choices').hidden = true;
  $('#lm-passBtn').disabled = true; refreshAids();
  const g = play.game, tok = play.token, mover = play.cur || 0, text = moveText(g, m);
  $('#lm-coach').hidden = true;
  const res = await play.P.play(m);
  if (tok !== play.token) return;
  recordMove(mover, m, text, res);
  sfx.move(g, m, res);
  updateScore();
  if (res.followUp && res.followUp.length && SEAT_LAID_HERE(g)) { offer(res.followUp, mergeText(forSeat(res.note || ''), asFriend(play.P.prompt ? play.P.prompt() : g.followPrompt)), true); return; }
  if (res.followUp && res.followUp.length) { offer(res.followUp, (res.note ? res.note + ' ' : '') + g.followPrompt); return; }
  if (m.pre && res.thenThrow) { // a choice made before throwing, such as paying a fine
    play.phase = 'throw'; $('#lm-throwBtn').disabled = false;
    setMsg(turnName(), (res.note ? res.note + ' ' : '') + 'Now throw the dice.');
    $('#lm-throwBtn').focus({ preventScroll: true }); return;
  }
  if (g.dice) {
    const pl = play.cur || 0;
    if (g.done(pl)) return finish(g.final ? g.final() : { winner: pl, text: g.winText ? g.winText(pl) : '' });
    if (g.extra(m, play.roll.value)) {
      setMsg(turnName(), (res.note ? res.note + ' ' : '') + g.extraNote);
      play.phase = 'throw'; $('#lm-throwBtn').disabled = false; return;
    }
  }
  if (res.note) { setMsg(turnName(), res.note); await readPause(readTime(res.note)); if (tok !== play.token) return; }
  beginTurn(nextPl(g, after(g, play.cur || 0)));
}
async function aiTurn(pl = 1) {
  const g = play.game, P = play.P, tok = play.token;
  await wait(650); if (tok !== play.token) return;
  const who = scribeName(g, play.seats ? pl : undefined);
  if (g.dice) {
    if (g.aiPre && g.preThrow(pl)) { // choices before the throw: lot tickets, or the way out of jail
      for (const step of g.aiPre(pl)) {
        const res = await P.play(step);
        if (tok !== play.token) return;
        updateScore();
        if (res.note) { setMsg(play.seats ? who : 'The Scribe', res.note); await readPause(Math.min(1600, readTime(res.note))); if (tok !== play.token) return; }
      }
    }
    const r = g.roll();
    if (!(await showRoll(r))) return;
    const moves = g.legal(pl, r.value, r);
    if (!moves.length) {
      setMsg(who, `${who} threw ${rollText(g, r)} and cannot move.`);
      await readPause(1300); if (tok !== play.token) return;
      beginTurn(nextPl(g, after(g, pl))); return;
    }
    setMsg(who, `${who} threw ${rollText(g, r)}.`);
    const plan = g.aiPlan(pl, moves);
    await wait(500); if (tok !== play.token) return;
    let res = {};
    const m = plan[plan.length - 1];
    clearLastMove();
    for (const step of plan) {
      const from = P.fromFor ? P.fromFor(step) : null, to = P.ringFor(step);
      res = await P.play(step);
      sfx.move(g, step, res);
      markLastMove(from, to);
      if (tok !== play.token) return;
      updateScore();
      if (res.note) { setMsg(who, res.note); if (stepping() && step !== m) { await readPause(0); if (tok !== play.token) return; } }
    }
    if (g.done(pl)) return finish(g.final ? g.final() : { winner: pl, text: g.winText ? g.winText(pl) : '' });
    if (g.extra(m, r.value)) { setMsg(who, (res.note ? res.note + ' ' : '') + `${who} throws again.`); await wait(900); if (tok !== play.token) return; aiTurn(pl); return; }
    if (res.note) { setMsg(who, res.note); await readPause(readTime(res.note) + 250); if (tok !== play.token) return; }
    beginTurn(nextPl(g, after(g, pl)));
    return;
  }
  // Let the 'thinking' message paint first, without depending on animation frames (paused in background tabs).
  await new Promise(r => { requestAnimationFrame(() => setTimeout(r, 30)); setTimeout(r, 120); });
  const plan = await scribe.plan(g, pl, R.level());
  if (tok !== play.token || !plan) return;
  let said = false;
  clearLastMove();
  for (const m of plan) {
    const from = P.fromFor ? P.fromFor(m) : null, to = P.ringFor(m), text = moveText(g, m);
    const res = await P.play(m);
    markLastMove(from, to);
    if (tok !== play.token) return;
    recordMove(pl, m, text, res);
    sfx.move(g, m, res);
    updateScore();
    if (res.note) { setMsg(who, res.note); said = true; if (stepping()) { await readPause(0); if (tok !== play.token) return; said = false; } }
  }
  if (said) { await wait(1000); if (tok !== play.token) return; }
  beginTurn(nextPl(g, after(g, pl)));
}
/* The Scribe thinks in a worker of its own, so the hall keeps moving while it looks ahead. The worker loads
 * the same rules as the page, is given the game's state, and sends back its plan as plain moves, which the
 * page then plays. If a worker cannot start (an old browser, a blocked page), or answers nothing in time,
 * the Scribe thinks on the page as before. Dice tables plan in an instant and stay on the page. */
const scribe = (() => {
  let w = null, failed = false, next = 1; const waiting = new Map();
  const glue = `self.onmessage = function (e) {
    var d = e.data, R = self.LibrariumRules, plan = null, err = null;
    try { var g = R[d.game]; if (g.setVariant && d.variant != null) g.setVariant(d.variant); g.init();
      Object.assign(g, R.unpackState(d.state)); R.setLevel(d.level); plan = g.aiPlan(d.pl); }
    catch (x) { err = String(x && x.message || x); }
    self.postMessage({ id: d.id, plan: plan, err: err });
  };`;
  function start() {
    if (w || failed) return w;
    try {
      const src = R.source; if (!src || typeof Worker === 'undefined') throw new Error('no worker');
      const head = src.text ? src.text : `importScripts(${JSON.stringify(new URL(src.url, location.href).href)});`;
      const url = URL.createObjectURL(new Blob([head, '\n', glue], { type: 'text/javascript' }));
      w = new Worker(url);
      w.onmessage = e => { const job = waiting.get(e.data.id); if (job) { waiting.delete(e.data.id); job(e.data); } };
      w.onerror = () => { failed = true; stop(); };
    } catch (e) { failed = true; w = null; }
    return w;
  }
  function stop() { if (w) w.terminate(); w = null; for (const job of waiting.values()) job({ err: 'stopped' }); waiting.clear(); }
  // Ask for a plan; resolves to the plan, or to the page's own answer if the worker cannot give one.
  function plan(g, pl, level) {
    const local = () => { const was = R.level(); try { R.setLevel(level); return g.aiPlan(pl); } finally { R.setLevel(was); } };
    if (g.dice || !start()) return Promise.resolve(local());
    const id = next++, msg = { id, game: g.id, variant: g.variant != null ? g.variant : null, state: engineState(g), pl, level };
    return new Promise(resolve => {
      const late = setTimeout(() => { if (waiting.delete(id)) { failed = true; stop(); resolve(local()); } }, 20000);
      waiting.set(id, d => { clearTimeout(late); if (d.err || !d.plan) resolve(d.err === 'stopped' ? null : local()); else resolve(d.plan); });
      try { w.postMessage(msg); } catch (e) { waiting.delete(id); clearTimeout(late); resolve(local()); }
    });
  }
  return { plan, stop, get on() { return !!w && !failed; } };
})();
function finish(res) {
  play.phase = 'over'; clearHighlights();
  // Online at a table for three or four, the result names the winning seats: "you" is whoever reads it.
  if (play.online && res.seats && play.game.people) {
    const won = res.seats.includes(ME());
    res = Object.assign({}, res, { winner: won ? 0 : res.seats.length ? 1 : -1, title: won ? 'You win' : res.title, text: won ? `${res.title}. ${res.text}` : res.text });
  }
  const g = play.game, P = play.P;
  if (play.seats && !play.online && !res.seats) { // a table for more than two: the result names the winning seat (a board for four names its own)
    const seat = res.winner, name = seat >= 0 ? g.names[seat] : '';
    res = Object.assign({}, res, { seat, winner: seat === 0 ? 0 : seat > 0 ? 1 : -1, title: res.title || (name === 'You' ? 'You win' : name ? `${name} wins` : 'No winner') });
  }
  sfx.end(res.winner);
  if (P.onFinish) P.onFinish(res);
  updateScore();
  clearSave(g.id);
  $('#lm-coach').hidden = true;
  $('#lm-replayBtn').hidden = !(play.history && play.history.length > 1);
  $('#lm-winTitle').textContent = forSeat(res.title || (res.winner === 0 ? 'You win' : res.winner === 1 ? 'The Scribe wins' : 'A draw'));
  $('#lm-winText').textContent = forSeat(res.text || (res.winner === 0
    ? `All ${g.N} of your pieces are home. The Scribe bows and resets the board.`
    : `The Scribe brought all ${g.N} pieces home first. You bore off ${g.home(0)}.`));
  if (!play.hotseat) {
    const rec = store.record[g.id] || (store.record[g.id] = [0, 0, 0]); rec[res.winner === 0 ? 0 : res.winner === 1 ? 1 : 2]++;
    if (res.winner === 0) { store.best = store.best || {}; const lv = R.LEVELS.indexOf(R.level()); store.best[g.id] = Math.max(store.best[g.id] ?? -1, lv); } // the passport's seal
    save();
  }
  $('#lm-winRecord').textContent = play.online ? (net.friend ? 'A game online: it does not count toward your record against the Scribe. Play again starts a new game for you both.' : 'Your friend has left the room.') : play.hotseat ? (play.seats ? 'A game between friends at one screen' : 'A game between two visitors') + ': it does not count toward your record against the Scribe.' : recordText(g.id).replace('Your record against the Scribe here', 'Your record at this table') + ` The Scribe was playing ${R.level()}.`;
  setTimeout(() => { if (play.phase === 'over') { hudMenu(false); $('#lm-win').hidden = false; $('#lm-againBtn').focus({ preventScroll: true }); } }, res.sweep ? 900 : 300);
}
// Ember marks show where the Scribe's last move went from and to.
const lastMarks = [];
const markFromGeo = new THREE.CircleGeometry(0.026, 20);
function clearLastMove() { lastMarks.splice(0).forEach(o => { o.parent && o.parent.remove(o); o.material.dispose(); }); }
function markLastMove(from, to) {
  const P = play.P; if (P.lastSpot) to = P.lastSpot(); // a table whose pieces shift after a move marks where it ended up
  const add = (geo, v, opacity) => {
    if (!v) return;
    const mat = new THREE.MeshBasicMaterial({ color: RING_COLOR.ember, transparent: true, opacity, depthWrite: false });
    const o = geo === ringGeo ? markMesh(geo, mat) : new THREE.Mesh(geo, mat);
    o.rotation.x = -Math.PI / 2; o.position.copy(v); o.position.y += 0.003; o.scale.setScalar(P.markScale || 0.9);
    play.ex.group.add(o); lastMarks.push(o);
  };
  add(markFromGeo, from, 0.45); add(ringGeo, to, 0.85);
}
function addRing(m) {
  const P = play.P, at = P.ringFor(m);
  if (!at) return; // a move with no spot of its own, such as a card played from the hand
  // Where nearly every point is a move (Go, Gomoku, Hex) the marks stay lighter, so the board still shows;
  // the one under the pointer comes up in full.
  const tone = P.ringTone ? P.ringTone(m) : 'gold', soft = !!P.ringOpacity;
  const mat = new THREE.MeshBasicMaterial({ color: RING_COLOR[tone], transparent: true, opacity: soft ? P.ringOpacity + 0.2 : 0.95, depthWrite: false });
  const ring = markMesh(ringGeo, mat, soft ? null : tone, soft);
  ring.userData.op = soft ? P.ringOpacity + 0.2 : 0.85;
  ring.position.copy(at); ring.position.y += 0.004;
  ring.userData.move = m; ring.userData.base = P.ringScale || 1;
  ring.add(new THREE.Mesh(ringHitGeo, MAT.hit));
  play.ex.group.add(ring); play.rings.push(ring);
  if (P.ringExtra) { ring.userData.extra = P.ringExtra(m); play.ex.group.add(ring.userData.extra); } // something shown with the ring: the line a Sprouts move would draw
}
function highlight(moves) {
  clearHighlights();
  const P = play.P;
  play.byMesh = new Map();
  for (const m of moves) for (const ms of P.meshesFor(m)) {
    if (!ms) continue;
    if (!play.byMesh.has(ms)) play.byMesh.set(ms, []);
    play.byMesh.get(ms).push(m);
  }
  play.twoStep = [...play.byMesh.values()].some(a => a.length > 1);
  play.byMesh.forEach((_, ms) => { play.glowing.add(ms); addHalo(ms); });
  for (const m of moves) if (!play.twoStep || !P.meshesFor(m).some(Boolean)) addRing(m);
  if (play.twoStep && play.byMesh.size === 1) select([...play.byMesh.keys()][0]);
}
function dropRings(keep) {
  play.rings = play.rings.filter(r => { if (keep(r)) return true; r.parent && r.parent.remove(r); r.material.dispose(); const x = r.userData.extra; if (x) { x.parent && x.parent.remove(x); x.geometry.dispose(); x.material.dispose(); } return false; });
}
function select(mesh) {
  const P = play.P;
  dropRings(r => !P.meshesFor(r.userData.move).some(Boolean));
  if (play.selected === mesh) { play.selected = null; return; }
  play.selected = mesh;
  play.byMesh.get(mesh).forEach(addRing);
}
// Hints on (the default): every piece you can move glows and has a ring at its foot, and every place it can go is
// ringed. Hints off: the board stays bare, and only the ring under the pointer, the keyboard's choice or the Hint
// button's pick lights up. Rings stay in place either way, so a click on a bare square still plays.
const marksOn = () => store.marks !== false;
function showMarks() {
  const on = marksOn(), b = $('#lm-marksBtn');
  b.textContent = on ? 'Hints: on' : 'Hints: off'; b.setAttribute('aria-pressed', String(on));
}
function setMarks(on) {
  store.marks = on; save(); showMarks();
  if (mode !== 'play') return;
  if (on) play.byMesh.forEach((_, ms) => addHalo(ms));
  else { play.halos.forEach(h => { h.parent && h.parent.remove(h); h.material.dispose(); }); play.halos.clear(); }
  srBox.textContent = on ? 'Hints on: the moves you can make are ringed.' : 'Hints off: the arrow keys still step through your moves, and Hint still suggests one.';
}
$('#lm-marksBtn').addEventListener('click', () => setMarks(!marksOn()));
showMarks();
// A ring at the foot of every piece you can move: the warm glow alone hardly shows on a pale piece.
function addHalo(ms) {
  if (!play.ex || play.halos.has(ms) || !marksOn()) return;
  const box = new THREE.Box3().setFromObject(ms); if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  if (size.y > Math.max(size.x, size.z) * 1.6 && size.y > 0.08) return; // a card or tile held upright: its glow and lift say enough
  const foot = play.ex.group.worldToLocal(new THREE.Vector3(mid.x, box.min.y, mid.z));
  if (size.y < 0.012 && ms.geometry && ms.parent === play.ex.group) { // a card or tile lying flat: a frame round its edge, not a ring over its face
    if (!ms.geometry.boundingBox) ms.geometry.computeBoundingBox();
    const bb = ms.geometry.boundingBox, w = (bb.max.x - bb.min.x) * ms.scale.x, d = (bb.max.z - bb.min.z) * ms.scale.z;
    const frame = cardFrame(w, d);
    frame.position.copy(foot); frame.position.y = ms.position.y + 0.0012; frame.rotation.y = ms.rotation.y;
    frame.userData.base = 1; play.ex.group.add(frame); play.halos.set(ms, frame); return;
  }
  const halo = markMesh(ringGeo, new THREE.MeshBasicMaterial({ color: RING_COLOR.gold, transparent: true, opacity: 0.9, depthWrite: false }));
  halo.position.copy(foot); halo.position.y += 0.002;
  const r = Math.min(0.09, Math.max(0.022, Math.max(size.x, size.z) / 2 * 1.12));
  halo.userData.base = r / 0.05; halo.scale.setScalar(halo.userData.base);
  play.ex.group.add(halo); play.halos.set(ms, halo);
}
// A gold frame with a dark edge, lying flat round a card: it reads on pale and dark cloth alike.
function cardFrame(w, d) {
  const rect = (x, z) => { const s = new THREE.Shape(); s.moveTo(-x / 2, -z / 2); s.lineTo(x / 2, -z / 2); s.lineTo(x / 2, z / 2); s.lineTo(-x / 2, z / 2); s.closePath(); return s; };
  const band = (out, inn) => { const s = rect(w + out, d + out); s.holes.push(rect(w + inn, d + inn)); return new THREE.ShapeGeometry(s); };
  const gold = new THREE.Mesh(band(0.013, 0.004), new THREE.MeshBasicMaterial({ color: RING_COLOR.gold, transparent: true, opacity: 0.9, depthWrite: false }));
  gold.rotation.x = -Math.PI / 2;
  const edge = new THREE.Mesh(band(0.018, 0.0), RING_EDGE); edge.position.z = -0.0004; edge.renderOrder = -1; gold.add(edge);
  const holder = new THREE.Group(); holder.add(gold); holder.material = gold.material; // the loop pulses holder.material like a ring's
  return holder;
}
function clearHighlights() {
  dropRings(() => false);
  play.halos.forEach(h => { h.parent && h.parent.remove(h); h.material.dispose(); }); play.halos.clear();
  play.glowing.forEach(ms => glowMats(ms).forEach(x => x.emissive.setRGB(0, 0, 0)));
  play.glowing.clear(); play.byMesh = new Map(); play.selected = null; play.hover = null; play.hintMove = null;
}

