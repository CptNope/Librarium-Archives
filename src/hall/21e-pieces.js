/* ------------------------------------------------------------- how the pieces move
 * At the chess and tafl tables, a Pieces button beside Scoring opens a chart of how each piece moves: its picture
 * (from the Components list), and beside it a small board with the piece in the middle and every place it can go
 * marked. Forward is up the chart. A line through the dots is a move of any distance, stopped by the first piece in
 * the way. Asked for in Librarium Games' Version 2 notes.
 *
 * PIECE_MOVES[id] = { board: 'squares' | 'points', cond?: legend words for the dashed mark, own?, enemy?: legend words
 *   for the example pieces, items: [{ name, pics?,
 *   n?, step?, slide?, move?, take?, cond?, block?, screen?, water?, own?, enemy?, centre?, glyph?, role? }] }.
 *   Places are [across, forward] from the piece. step: moves or takes there. slide: directions it runs in. move: moves
 *   only. take: takes only. cond: only sometimes (cond names when). block: a piece there stops the move. screen: the
 *   piece a cannon jumps. water, own, enemy: drawn on the board for the example. palace: the palace's cross round
 *   the piece. river: the row the river runs along, as a band of water
 *   (-0.5: between the piece's row and the one behind it). pics: names in COMPONENTS (the
 *   item's own name if left out). role: the words under it (else the Components role).
 * The moves follow each engine's rules text (src/rules), which is the authority. */
const PM_ORTH = [[0, 1], [1, 0], [0, -1], [-1, 0]], PM_DIAG = [[1, 1], [1, -1], [-1, -1], [-1, 1]], PM_K8 = PM_ORTH.concat(PM_DIAG);
const PM_KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], PM_AL = [[2, 2], [2, -2], [-2, -2], [-2, 2]];
const PM_FWD_TAKE = [[1, 1], [-1, 1]];
// The leg a Chinese horse can be stopped on, for each of its eight landings: the point next to it in the long direction.
const PM_LEGS = PM_KN.map(([x, y]) => (Math.abs(y) === 2 ? [0, Math.sign(y)] : [Math.sign(x), 0]));
const PM_OLD = { // the old moves, shared by the tables that came from shatranj
  king: { step: PM_K8 }, fers: { step: PM_DIAG, n: 5 }, alfil: { step: PM_AL, n: 5 }, knight: { step: PM_KN, n: 5 },
  rook: { slide: PM_ORTH }, pawn: { move: [[0, 1]], take: PM_FWD_TAKE, n: 5 },
};
const pmOld = (names) => names.map(([name, kind, more]) => Object.assign({ name }, PM_OLD[kind], more));
const PM_TAFL = (king, defender, attacker, kingTaken, kingNote) => ({ board: 'squares', own: 'the side taking', enemy: 'the piece taken', items: [
  { name: 'Every piece', pics: [king, defender, attacker], slide: PM_ORTH, role: 'The king, the defenders and the attackers all move like a chess rook: any distance in a straight line, without jumping.' },
  { name: 'Taking a piece', pics: [attacker], n: 5, centre: false, enemy: [[0, 0]], own: [[-1, 0]], step: [[1, 0]], take: [[0, 0]], role: 'Move a piece to the far side of an enemy, so that it stands between two of yours in a row or a column, and it is taken. A corner or the empty throne can stand in for one of yours.' },
  { name: 'Taking the king', pics: [king], n: 5, centre: false, enemy: [[0, 0]], own: kingTaken, take: [[0, 0]], role: kingNote },
] });
const PIECE_MOVES = {
  chess: { board: 'squares', cond: 'only from its first square', items: [
    { name: 'King', step: PM_K8, role: 'One square any way. Castling, once, moves it two squares toward a rook that has not moved.' },
    { name: 'Queen', slide: PM_K8 }, { name: 'Rook', slide: PM_ORTH }, { name: 'Bishop', slide: PM_DIAG },
    { name: 'Knight', step: PM_KN, n: 5, role: 'Jumps in an L, over anything between.' },
    { name: 'Pawn', move: [[0, 1]], cond: [[0, 2]], take: PM_FWD_TAKE, n: 5, role: 'Moves one square forward, two from its first square; takes one square diagonally forward, and a pawn that has just passed it (en passant). Becomes a queen on the far rank.' }] },
  chaturanga: { board: 'squares', items: pmOld([['King', 'king'], ['Counsellor', 'fers'], ['Elephant', 'alfil', { role: 'Jumps exactly two squares diagonally, over anything between (the shatranj move: its true one is unknown).' }], ['Horse', 'knight'], ['Chariot', 'rook'], ['Foot soldier', 'pawn']]) },
  shatranj: { board: 'squares', items: pmOld([['King', 'king'], ['Counsellor', 'fers'], ['Elephant', 'alfil', { role: 'Jumps exactly two squares diagonally, over anything between.' }], ['Horse', 'knight'], ['Rook', 'rook'], ['Pawn', 'pawn']]) },
  lewischess: { board: 'squares', items: pmOld([['King', 'king'], ['Queen (fers)', 'fers'], ['Bishop (alfin)', 'alfil'], ['Knight', 'knight'], ['Rook (warder)', 'rook'], ['Pawn', 'pawn']]) },
  courier: { board: 'squares', items: pmOld([['King', 'king'], ['Queen (fers)', 'fers'], ['Bishop (alfil)', 'alfil'], ['Courier', 'rook', { slide: PM_DIAG }], ['Fool', 'fers', { step: PM_ORTH }], ['Sage', 'king'], ['Knight', 'knight'], ['Rook', 'rook'], ['Pawn', 'pawn']]) },
  makruk: { board: 'squares', items: pmOld([['King', 'king'], ['Seed', 'fers'], ['Nobleman', 'fers', { step: PM_DIAG.concat([[0, 1]]) }], ['Horse', 'knight'], ['Boat', 'rook'], ['Cowrie', 'pawn'], ['Turned cowrie', 'fers']]) },
  chaturaji: { board: 'squares', items: pmOld([['King', 'king'], ['Elephant', 'rook'], ['Horse', 'knight'], ['Boat', 'alfil'], ['Pawn', 'pawn']]) },
  fourseasons: { board: 'squares', items: pmOld([['King', 'king'], ['Rook', 'rook'], ['Knight', 'knight'], ['Alfil', 'alfil'], ['Pawn', 'pawn', { role: 'One square straight ahead, never two; takes one square diagonally ahead. Two of your pawns march up the board and two across it. At the edge it becomes a general.' }], ['General', 'fers']]) },
  xiangqi: { board: 'points', cond: 'only across the river', items: [
    { name: 'General', step: PM_ORTH, n: 5, palace: true, role: 'One point along a line, inside the palace. The two generals may never face each other on an open file.' },
    { name: 'Advisor', step: PM_DIAG, n: 5, palace: true },
    { name: 'Elephant', step: PM_AL, block: PM_DIAG, n: 5, role: 'Exactly two points diagonally, stopped by a piece in between. It never crosses the river.' },
    { name: 'Horse', step: PM_KN, block: PM_ORTH, n: 5, role: 'One point straight, then one diagonally outward; stopped by a piece on the first point.' },
    { name: 'Chariot', slide: PM_ORTH },
    { name: 'Cannon', move: [[0, 1], [1, 0], [2, 0], [3, 0], [-1, 0], [-2, 0], [-3, 0], [0, -1], [0, -2], [0, -3]], screen: [[0, 2]], take: [[0, 3]], role: 'Moves like a chariot. To take, it jumps exactly one piece of either colour, here the grey one, and takes the first piece beyond it.' },
    { name: 'Soldier', step: [[0, 1]], cond: [[1, 0], [-1, 0]], n: 5, river: -0.5, role: 'One point forward. Here it has crossed the river (blue), so it may also step one point sideways. It never goes back.' }] },
  janggi: { board: 'points', cond: 'only inside the enemy palace', items: [
    { name: 'General', title: 'General and guards', pics: ['General', 'Guard'], step: PM_K8, n: 5, palace: true, role: 'The general and the guards: one step along the palace lines, the diagonals included where the palace draws them. They never leave it.' },
    { name: 'Elephant', step: [[2, 3], [3, 2], [3, -2], [2, -3], [-2, -3], [-3, -2], [-3, 2], [-2, 3]], block: [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], role: 'One point straight, then two diagonally outward; stopped by a piece anywhere on the way.' },
    { name: 'Horse', step: PM_KN, block: PM_ORTH, n: 5, role: 'One point straight, then one diagonally outward; stopped by a piece on the first point.' },
    { name: 'Chariot', slide: PM_ORTH, role: 'Any distance in a straight line, and along the palace diagonals.' },
    { name: 'Cannon', screen: [[0, 1], [1, 0]], step: [[0, 2], [0, 3], [2, 0], [3, 0]], role: 'Must jump exactly one piece, here the grey ones, to move or to take, landing anywhere beyond. It may not jump or take another cannon.' },
    { name: 'Soldier', step: [[0, 1], [1, 0], [-1, 0]], cond: PM_FWD_TAKE, n: 5, role: 'One point forward or sideways, and diagonally forward inside the enemy palace.' }] },
  shogi: { board: 'squares', cond: 'once promoted', items: [
    { name: 'King', step: PM_K8, n: 5 },
    { name: 'Rook', slide: PM_ORTH, cond: PM_DIAG, role: 'As in chess. Promoted, the dragon also steps one square diagonally.' },
    { name: 'Bishop', slide: PM_DIAG, cond: PM_ORTH, role: 'As in chess. Promoted, the horse also steps one square straight.' },
    { name: 'Gold general', step: [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1]], n: 5, role: 'One step any way but diagonally back. Promoted silvers, knights, lances and pawns move the same way.' },
    { name: 'Silver general', step: [[0, 1]].concat(PM_DIAG), n: 5 },
    { name: 'Knight', step: [[1, 2], [-1, 2]], n: 5, role: 'Two forward and one across, jumping: the only piece that jumps.' },
    { name: 'Lance', slide: [[0, 1]] },
    { name: 'Pawn', step: [[0, 1]], n: 5, role: 'One step forward, and it takes the same way.' }] },
  jungle: { board: 'squares', items: [
    { name: 'Every animal', pics: ['Elephant', 'Wolf', 'Cat'], n: 5, step: [[0, 1], [0, -1], [-1, 0]], water: [[1, -1], [1, 0], [1, 1], [2, -1], [2, 0], [2, 1]], role: 'One square forward, back or sideways; never into the river (blue). It takes an enemy of the same rank or lower; the rat takes the elephant, and the elephant never takes the rat.' },
    { name: 'Rat', n: 5, step: PM_ORTH, water: [[1, -1], [1, 0], [1, 1], [2, -1], [2, 0], [2, 1]], role: 'The only swimmer: it steps into the river too. It cannot take anything as it goes in or comes out.' },
    { name: 'Lion and tiger', pics: ['Lion', 'Tiger'], step: [[0, 1], [0, -1], [-1, 0], [3, 0]], water: [[1, -1], [1, 0], [1, 1], [2, -1], [2, 0], [2, 1]], role: 'They step like the others, and leap straight across the river along a row or a column, taking what they land on. A rat in the water on the way blocks the leap.' }] },
  rithmo: { board: 'squares', items: [
    { name: 'Round', glyph: 'round', step: PM_ORTH, n: 5, role: 'Exactly one square along a row or a column.' },
    { name: 'Triangle', glyph: 'triangle', step: PM_ORTH.map(([x, y]) => [2 * x, 2 * y]), block: PM_ORTH, n: 5, role: 'Exactly two squares along a row or a column, never over another piece.' },
    { name: 'Square', glyph: 'square', step: PM_ORTH.map(([x, y]) => [3 * x, 3 * y]), block: PM_ORTH.flatMap(([x, y]) => [[x, y], [2 * x, 2 * y]]), role: 'Exactly three squares along a row or a column, never over another piece.' },
    { name: 'Pyramid', glyph: 'pyramid', step: PM_ORTH.flatMap(([x, y]) => [[x, y], [2 * x, 2 * y], [3 * x, 3 * y]]), role: 'One, two or three squares along a row or a column, never over another piece. Every piece takes by meeting an enemy of exactly its own value; the other captures (assault, ambuscade, siege) are in the rules.' }] },
  brandubh: PM_TAFL('King', 'Defender', 'Attacker', [[-1, 0], [1, 0]], 'Two attackers on opposite sides take him; beside the throne it takes three, and on it four.'),
  hnefatafl: PM_TAFL('King', 'Defender', 'Attacker', PM_ORTH, 'Attackers on all four sides take him, or three beside the throne. He cannot be taken on the edge of the board.'),
  tablut: PM_TAFL('King', 'Swede', 'Muscovite', [[-1, 0], [1, 0]], 'Two Muscovites on opposite sides take him, like any other piece; on the throne it takes four, and beside it three.'),
};
PIECE_MOVES.kriegspiel = PIECE_MOVES.chess; // its own pieces are chess's, unseen by the other side
const PM_PICS = { kriegspiel: 'chess' };

const SVGNS = 'http://www.w3.org/2000/svg';
function pmSvg(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
// The little board: n by n, the piece in the middle, forward up. One unit a square.
function pmBoard(spec, it) {
  const n = it.n || 7, h = (n - 1) / 2, pts = spec.board === 'points', u = 10;
  const svg = pmSvg('svg', { viewBox: `0 0 ${n * u} ${n * u}`, class: 'pmboard', role: 'img', 'aria-label': `How the ${it.name.toLowerCase()} moves` });
  const at = ([x, y]) => [(x + h + 0.5) * u, (h - y + 0.5) * u];
  const inside = ([x, y]) => Math.abs(x) <= h && Math.abs(y) <= h;
  pmSvg('rect', { x: 0, y: 0, width: n * u, height: n * u, class: 'pmground' }, svg);
  if (pts) { // lines through the points
    for (let i = 0; i < n; i++) { pmSvg('line', { x1: u / 2, y1: (i + 0.5) * u, x2: (n - 0.5) * u, y2: (i + 0.5) * u, class: 'pmline' }, svg); pmSvg('line', { x1: (i + 0.5) * u, y1: u / 2, x2: (i + 0.5) * u, y2: (n - 0.5) * u, class: 'pmline' }, svg); }
  } else for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if ((r + c) % 2) pmSvg('rect', { x: c * u, y: r * u, width: u, height: u, class: 'pmdark' }, svg);
  if (it.river != null) { const y = (h - it.river + 0.5) * u; pmSvg('rect', { x: 0, y: y - 0.3 * u, width: n * u, height: 0.6 * u, class: 'pmriver' }, svg); } // a band of water between two rows of points
  if (it.palace) { const [a1, b1] = at([-1, 1]), [a2, b2] = at([1, -1]); pmSvg('path', { d: `M${a1} ${b1}L${a2} ${b2}M${a2} ${b1}L${a1} ${b2}`, class: 'pmline' }, svg); } // the palace's cross
  for (const w of it.water || []) { const [cx, cy] = at(w); pmSvg('rect', { x: cx - u / 2, y: cy - u / 2, width: u, height: u, class: 'pmwater' }, svg); }
  const centre = it.centre !== false;
  for (const d of it.slide || []) { // a line out to the edge, a dot on every square of it
    let k = 1; while (inside([d[0] * (k + 1), d[1] * (k + 1)])) k++;
    const [x1, y1] = at([0, 0]), [x2, y2] = at([d[0] * k, d[1] * k]);
    pmSvg('line', { x1, y1, x2, y2, class: 'pmray' }, svg);
    for (let j = 1; j <= k; j++) { const [cx, cy] = at([d[0] * j, d[1] * j]); pmSvg('circle', { cx, cy, r: 1.9, class: 'pmdot' }, svg); }
  }
  const disc = (p, cls) => { const [cx, cy] = at(p); pmSvg('circle', { cx, cy, r: 3.6, class: cls }, svg); };
  for (const p of it.own || []) disc(p, 'pmown');
  for (const p of it.enemy || []) disc(p, 'pmenemy');
  for (const p of it.screen || []) disc(p, 'pmscreen');
  for (const p of it.block || []) { const [cx, cy] = at(p); pmSvg('rect', { x: cx - 1.5, y: cy - 1.5, width: 3, height: 3, transform: `rotate(45 ${cx} ${cy})`, class: 'pmblock' }, svg); }
  for (const p of it.step || []) if (inside(p)) { const [cx, cy] = at(p); pmSvg('circle', { cx, cy, r: 2.4, class: 'pmdot' }, svg); }
  for (const p of it.move || []) if (inside(p)) { const [cx, cy] = at(p); pmSvg('circle', { cx, cy, r: 2.1, class: 'pmmove' }, svg); }
  for (const p of it.cond || []) if (inside(p)) { const [cx, cy] = at(p); pmSvg('circle', { cx, cy, r: 2.4, class: 'pmcond' }, svg); }
  for (const p of it.take || []) { const [cx, cy] = at(p), s = 2.4; pmSvg('path', { d: `M${cx - s} ${cy - s}L${cx + s} ${cy + s}M${cx + s} ${cy - s}L${cx - s} ${cy + s}`, class: 'pmtake' }, svg); }
  if (centre) { // the piece itself
    const [cx, cy] = at([0, 0]), g = it.glyph;
    if (g === 'triangle') pmSvg('path', { d: `M${cx} ${cy - 3.6}L${cx + 3.6} ${cy + 2.8}L${cx - 3.6} ${cy + 2.8}Z`, class: 'pmpiece' }, svg);
    else if (g === 'square') pmSvg('rect', { x: cx - 3.2, y: cy - 3.2, width: 6.4, height: 6.4, class: 'pmpiece' }, svg);
    else if (g === 'pyramid') { pmSvg('path', { d: `M${cx} ${cy - 4}L${cx + 4} ${cy + 3.2}L${cx - 4} ${cy + 3.2}Z`, class: 'pmpiece' }, svg); pmSvg('path', { d: `M${cx} ${cy - 4}L${cx} ${cy + 3.2}`, class: 'pmpieceline' }, svg); }
    else pmSvg('circle', { cx, cy, r: 3.6, class: 'pmpiece' }, svg);
  }
  return svg;
}
// The marks a game's chart uses, each drawn as it is on the boards.
function pmLegend(spec) {
  const used = k => spec.items.some(it => it[k] && it[k].length), wrap = document.createElement('div'); wrap.className = 'pmlegend';
  const add = (draw, words) => { const s = document.createElement('span'), svg = pmSvg('svg', { viewBox: '0 0 10 10', class: 'pmkey', 'aria-hidden': 'true' }); draw(svg); s.append(svg, document.createTextNode(words)); wrap.appendChild(s); };
  if (used('step') || used('slide')) add(s => pmSvg('circle', { cx: 5, cy: 5, r: 2.4, class: 'pmdot' }, s), 'moves or takes');
  if (used('slide')) add(s => { pmSvg('line', { x1: 0, y1: 5, x2: 10, y2: 5, class: 'pmray' }, s); pmSvg('circle', { cx: 5, cy: 5, r: 1.9, class: 'pmdot' }, s); }, 'any distance, stopped by the first piece');
  if (used('move')) add(s => pmSvg('circle', { cx: 5, cy: 5, r: 2.1, class: 'pmmove' }, s), 'moves only');
  if (used('take')) add(s => pmSvg('path', { d: 'M2.6 2.6L7.4 7.4M7.4 2.6L2.6 7.4', class: 'pmtake' }, s), 'takes');
  if (used('cond')) add(s => pmSvg('circle', { cx: 5, cy: 5, r: 2.4, class: 'pmcond' }, s), spec.cond);
  if (used('block')) add(s => pmSvg('rect', { x: 3.5, y: 3.5, width: 3, height: 3, transform: 'rotate(45 5 5)', class: 'pmblock' }, s), 'a piece here stops it');
  if (used('own')) add(s => pmSvg('circle', { cx: 5, cy: 5, r: 3.6, class: 'pmown' }, s), spec.own || 'yours');
  if (used('enemy')) add(s => pmSvg('circle', { cx: 5, cy: 5, r: 3.6, class: 'pmenemy' }, s), spec.enemy || 'the enemy');
  if (used('screen')) add(s => pmSvg('circle', { cx: 5, cy: 5, r: 3.6, class: 'pmscreen' }, s), 'the piece it jumps');
  return wrap;
}
function pmPics(gid, it) {
  const C = COMPONENTS[PM_PICS[gid] || gid], box = document.createElement('div'); box.className = 'cppics pmpics';
  if (!C) return box;
  for (const name of it.pics || [it.name]) {
    const c = C.items.find(x => x.name === name); if (!c) continue;
    try { box.appendChild(c.make ? cpPhoto(c.make()) : cpFace(c.faces[0])); } catch (e) { console.warn('No picture for', name, e); } // the chart stands without it
  }
  if (!box.childElementCount) box.classList.add('none'); // a piece with no picture (Rithmomachia's) keeps its column, blank
  return box;
}
function renderPieces() {
  const g = play.game, spec = PIECE_MOVES[g.id], box = $('#lm-pieces'); box.innerHTML = '';
  if (!spec) return;
  const x = document.createElement('button'); x.className = 'panelclose'; x.setAttribute('aria-label', 'Close the chart of moves'); x.textContent = '×';
  x.addEventListener('click', () => { showPieces(false); $('#lm-piecesBtn').focus({ preventScroll: true }); }); box.appendChild(x);
  const h = document.createElement('h3'); h.textContent = 'How the pieces move'; box.appendChild(h);
  const p = document.createElement('p'); p.className = 'scintro'; p.textContent = spec.items.some(it => it.centre === false) ? 'Each piece stands in the middle of its board, moving up toward the other side.' : 'Each piece stands in the middle of its board, moving up toward the other side, and every place it can reach is marked.'; box.appendChild(p);
  box.appendChild(pmLegend(spec));
  const C = COMPONENTS[PM_PICS[g.id] || g.id], ul = document.createElement('ul'); ul.className = 'pmlist';
  for (const it of spec.items) {
    const li = document.createElement('li'), t = document.createElement('div'); t.className = 'pmtext';
    const c = C && C.items.find(x => x.name === it.name);
    const b = document.createElement('b'); b.textContent = it.title || it.name; t.appendChild(b);
    if (c && c.native) { const nn = document.createElement('span'); nn.className = 'cpnative'; nn.textContent = c.native; t.appendChild(nn); }
    const r = document.createElement('span'); r.className = 'cprole'; r.textContent = it.role || (c && c.role) || ''; t.appendChild(r);
    li.append(pmPics(g.id, it), pmBoard(spec, it), t); ul.appendChild(li);
  }
  box.appendChild(ul);
}
function showPieces(on) {
  const box = $('#lm-pieces');
  if (on) { showScoring(false); renderPieces(); $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); if (typeof chatShow === 'function') chatShow(false); }
  box.hidden = !on; $('#lm-piecesBtn').setAttribute('aria-expanded', String(on));
}
function piecesFor(g) { $('#lm-piecesBtn').hidden = !PIECE_MOVES[g.id]; showPieces(false); }
$('#lm-piecesBtn').addEventListener('click', () => { hudMenu(false); showPieces($('#lm-pieces').hidden); });
