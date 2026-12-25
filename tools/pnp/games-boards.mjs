// Print and play: boards and pencils (Asalto, Agon, Four in a Row, Bulls and Cows and the Tōkaidō sugoroku).
import { createRequire } from 'node:module';
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';
const R = createRequire(import.meta.url)('../../js/rules.js');
const rect = (x, y, w, h, fill = 'none', sw = 0.4) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const line = (a, b, c, d, w = 0.6, col = INK) => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" stroke="${col}" stroke-width="${w}"/>`;
const poly = (pts, fill, sw = 0.5) => `<polygon points="${pts.map(p => p.map(f).join(',')).join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const GREEN = '#2f6b45';

function asaltoBoard() {
  const u = 27, m = 14, W = 6 * u + 2 * m, P = i => [m + (i % 7) * u, m + ((i / 7) | 0) * u], G = R.asalto, o = [`<rect width="${W}" height="${W}" fill="${WASH}"/>`], a = P(2), h = 9;
  o.push(rect(a[0] - h, a[1] - h, 2 * u + 2 * h, 2 * u + 2 * h, '#ecd9ae', 1.2));
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) o.push(rect(a[0] + u + dx * (u + h) - 4, a[1] + u + dy * (u + h) - 4, 8, 8, '#d8bd84', 0.8)); // the corner towers
  G.STEPS.forEach((to, i) => to.forEach(j => { if (j < i) return; const row = (i / 7) | 0, flat = row === ((j / 7) | 0), top = row === 2 && (i % 7 < 2 || i % 7 > 3); o.push(line(...P(i), ...P(j), flat && !top ? 0.9 : 0.7, flat && !top ? RED : INK)); }));
  G.STEPS.forEach((to, i) => { if (to.length) o.push(`<circle cx="${P(i)[0]}" cy="${P(i)[1]}" r="2.6" fill="${i === 9 || i === 11 ? RED : INK}"/>`); });
  return { w: W, h: W, body: o.join('') };
}
function agonBoard() {
  const G = R.agon, s = 10.4, W = 17 * s + 8, H = Math.sqrt(3) * s * 11 + 8, at = i => { const [q, r] = G.CELLS[i]; return [W / 2 + 1.5 * s * q, H / 2 + Math.sqrt(3) * s * (r + q / 2)]; }, col = ['#e2b75a', '#f6efe2', '#c99a6c', '#f6efe2', '#c99a6c', '#f6efe2'], o = [];
  G.init(); G.CELLS.forEach((_, i) => { const [x, y] = at(i), v = G.b[i]; o.push(poly(Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * Math.PI / 3) * s * 0.98, y + Math.sin(k * Math.PI / 3) * s * 0.98]), col[G.RING[i]], 0.4)); if (v) { const q = v === 2 || v === 4; o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${q ? 6 : 4}" fill="${v > 2 ? RED : '#fff'}" opacity="${v > 2 ? 0.3 : 0.9}" stroke="${INK}" stroke-width="0.4"/>`, q ? text(x, y, 'Q', 6, { weight: 700 }) : ''); } });
  const [x, y] = at(G.THRONE); o.push(text(x, y, '★', 9, { fill: RED })); return { w: W, h: H, body: o.join('') };
}
function fourBoard() {
  const u = 24, W = 7 * u + 8, H = 6 * u + 18, o = [rect(1, 1, W - 2, H - 2, WASH, 0.6)];
  for (let c = 0; c < 7; c++) { o.push(text(4 + (c + 0.5) * u, 8, '↓', 7)); for (let r = 0; r < 6; r++) o.push(rect(4 + c * u, 14 + r * u, u, u, c % 2 ? '#efe2c4' : '#fbf6ea', 0.4), `<circle cx="${f(4 + (c + 0.5) * u)}" cy="${f(14 + (r + 0.5) * u)}" r="9.5" fill="none" stroke="${INK}" stroke-width="0.35" stroke-dasharray="1.2 1.4"/>`); }
  o.push(line(3, H - 4, W - 3, H - 4, 1.6)); return { w: W, h: H, body: o.join('') };
}
function bullsPad() { // two sheets, one for each player: cut along the dotted line
  const W = 180, h = 112, o = [];
  for (const k of [0, 1]) { const y0 = k * (h + 8); o.push(rect(1, y0 + 1, W - 2, h - 2, WASH, 0.6), line(W / 2, y0 + 5, W / 2, y0 + h - 5, 0.5, RED), text(46, y0 + 9, 'My guesses', 5), text(W / 2 + 46, y0 + 9, 'My number', 5));
    for (let i = 0; i < 4; i++) o.push(rect(W / 2 + 14 + i * 16, y0 + 15, 14, 16, '#fff', 0.6));
    for (const [x, first] of [[6, 16], [W / 2 + 4, 40]]) for (let y = first; y < h - 6; y += 8.4) { for (let i = 0; i < 4; i++) o.push(rect(x + i * 9, y0 + y, 8.2, 7.4, '#fff', 0.3)); o.push(text(x + 47, y0 + y + 3.9, 'bulls', 3, { fill: RED }), rect(x + 53, y0 + y, 9, 7.4, '#fff', 0.3), text(x + 68, y0 + y + 3.9, 'cows', 3), rect(x + 73, y0 + y, 7.4, 7.4, '#fff', 0.3)); } }
  o.push(`<line x1="0" y1="${h + 4}" x2="${W}" y2="${h + 4}" stroke="${INK}" stroke-width="0.3" stroke-dasharray="2 2"/>`); return { w: W, h: 2 * h + 8, body: o.join('') };
}
// The road, as the hall lays it: from the bottom right corner round and in to Kyoto.
export const ROAD = (() => { const out = [[8, 6]], seen = new Set(['8,6']), D = [[-1, 0], [0, -1], [1, 0], [0, 1]]; let c = 8, r = 6, d = 0; while (out.length < 48) { let a = c + D[d][0], b = r + D[d][1]; if (a < 0 || a > 8 || b < 0 || b > 6 || seen.has(a + ',' + b)) { d = (d + 1) % 4; a = c + D[d][0]; b = r + D[d][1]; } c = a; r = b; out.push([c, r]); seen.add(c + ',' + r); } return out.concat([[6, 4], [6, 3], [6, 2], [5, 2], [5, 3], [5, 4]]); })();
function roadBoard() { // the long way up the page: each square with its number, its name and what happens there
  const G = R.sugoroku, u = 26, W = 7 * u + 6, H = 9 * u + 6, o = [rect(1, 1, W - 2, H - 2, WASH, 0.6)], at = ([c, r]) => [3 + (6 - r) * u, 3 + c * u], say = { 2: 'ferry: on to 3', 10: 'miss a turn', 20: 'throw again', 23: 'miss a turn', 31: 'back to 30', 41: 'ship: on to 42', 47: 'miss a turn', 52: 'back to 50' };
  ROAD.forEach((p, n) => { const [x, y] = at(p), s = G.SPECIAL[n], good = s && (s.again || s.to > n); o.push(rect(x, y, u, u, s ? (good ? '#d7e6d2' : '#f0d3c6') : n % 2 ? '#fbf6ea' : '#f1e6cc', 0.4), text(x + 5.5, y + 5, String(n), 5, { weight: 700 }), text(x + u / 2, y + u * 0.56, G.NAMES[n], G.NAMES[n].length > 9 ? 3.7 : G.NAMES[n].length > 8 ? 3.8 : G.NAMES[n].length > 7 ? 4 : 4.3, { weight: 600 }));
    if (s) o.push(text(x + u / 2, y + u * 0.8, say[n], 3.1, { fill: good ? GREEN : RED })); else if (!n) o.push(text(x + u / 2, y + u * 0.8, 'start here', 3.1)); });
  const [x, y] = [3 + 2 * u, 3 + 2 * u]; o.push(rect(x, y, 3 * u, 3 * u, '#ecd3a4', 1), text(x + 1.5 * u, y + 1.2 * u, 'Kyoto', 14, { weight: 700, fill: RED }), text(x + 1.5 * u, y + 1.75 * u, '54 · agari', 6));
  return { w: W, h: H, body: o.join('') };
}
export const GAMES = {
  asalto: {
    players: 'For two players', board: asaltoBoard,
    boardNote: 'The fortress is at the top. The officers begin on the two red points; the soldiers fill every point outside the fortress. Soldiers may not use the red lines.',
    pieces: () => [{ label: 'Officers: 2', d: 20, items: repeat(2, disc(20, 'blue', '', { sub: 'officer' })) }, { label: 'Soldiers: 24', d: 16, items: repeat(24, disc(16, 'red', '')) }], needs: ['Nothing else'],
    rules: [
      'One player has twenty-four soldiers and moves first. The other has two officers, in the fortress.',
      'Each turn, move one piece along a line to the next empty point. A soldier may only move towards the fortress, straight or slantwise, never along a red line; on the top line of the two side arms it may move sideways, inwards.',
      'An officer may move any way. It takes a soldier by jumping it, in a straight line, to the empty point just beyond, and may go on jumping in the same turn. Soldiers cannot take.',
      'If an officer can take, one of them must. In the old rule an officer that missed a capture was huffed: removed from the board.',
      'The soldiers win by filling all nine points of the fortress, or by shutting the officers in so that neither can move. The officers win when fewer than nine soldiers are left, or when no soldier can move.',
    ],
  },
  agon: {
    players: 'For two players', board: agonBoard,
    boardNote: 'The queens begin in opposite corners and the guards on the marked places round the edge: white the pale circles, red the dark ones. The star is the throne.',
    pieces: () => [{ label: 'White queen', d: 17, items: [disc(17, 'light', 'Q', { size: 8, weight: 700 })] }, { label: 'White guards: 6', d: 14, items: repeat(6, disc(14, 'light', '')) }, { label: 'Red queen', d: 17, items: [disc(17, 'red', 'Q', { size: 8, weight: 700 })] }, { label: 'Red guards: 6', d: 14, items: repeat(6, disc(14, 'red', '')) }], needs: ['Nothing else'],
    rules: [
      'White goes first. Each turn, move one piece one step to an empty hexagon, inwards or sideways round its ring, never outwards. Only a queen may step onto the throne.',
      'A piece is captured when two enemy pieces stand on opposite sides of it, all three in a straight line. You may not move a piece of your own into such a place.',
      'The owner of a captured piece must spend the next turn putting it back: a guard on any empty hexagon of the outer ring, a queen on any empty hexagon. If several are captured they come back one a turn, the queen first.',
      'Stand your queen on the throne with all six guards round her, and you win. If your six guards surround the throne without your queen on it, you lose at once.',
      'Another way to begin: set out only the queens, and place the guards by turns on any empty hexagon but the throne.',
      'House rule: after a hundred and twenty turns each, the game is drawn.',
    ],
  },
  fourrow: {
    players: 'For two players', board: fourBoard,
    boardNote: 'Played flat, a counter must go on the lowest empty place of its column, as if it had fallen there.',
    pieces: () => [{ label: 'Dark: 21', d: 19, items: repeat(21, disc(19, 'dark', '')) }, { label: 'Light: 21', d: 19, items: repeat(21, disc(19, 'light', '')) }], needs: ['Nothing else'],
    rules: [
      'Dark goes first. Take turns to choose a column and put a counter on its lowest empty place.',
      'The first to have four of their own in an unbroken line, across, upright or slanting, wins. If the board fills without one, the game is drawn.',
      'Whoever goes first can always win by starting in the middle and never slipping, so take turns to start.',
    ],
  },
  bulls: {
    players: 'For two players', board: bullsPad,
    boardNote: 'One sheet for each player: cut along the dotted line, and keep yours hidden.',
    pieces: () => [], needs: ['Two pencils', 'More copies of the sheet, or any paper'],
    rules: [
      'Each player writes down a secret number of four digits, all different. It may begin with 0.',
      'Take turns to guess the other player\'s number, also with four different digits.',
      'Answer in bulls and cows. A bull is a right digit in the right place; a cow is a right digit in the wrong place. If the number is 4271 and the guess 1234, the answer is one bull (the 2) and two cows (the 4 and the 1).',
      'Whoever finds the number in fewer guesses wins. If the first player finds it, the second still has the last guess of the round; if that is right too, the game is drawn.',
      'For a shorter game use three digits.',
    ],
  },
  sugoroku: {
    players: 'For two or more players', board: roadBoard,
    boardNote: 'The road starts at Nihonbashi, in the bottom left corner, and winds inwards to Kyoto. Green stations help, red ones hinder.',
    pieces: () => [{ label: 'Pawns, one each', d: 14, items: ['red', 'blue', 'green', 'yellow', 'dark', 'light'].map(s => disc(14, s, '')) }], needs: ['One six-sided die'],
    rules: [
      'Everyone starts at Nihonbashi, in Edo. Throw the die and move your piece that many stations along the road.',
      'The ferries at Kawasaki (2) and Miya (41) carry you on to the next station. At Mariko (20) you stop for yam soup and throw again.',
      'Miss a turn at the Hakone barrier (10), at the Ōi river (23) and at Seki (47), where you go aside to the shrines at Ise. The Arai barrier (31) turns you back to 30, and at the Kusatsu crossroads (52) you take the wrong road, back to 50.',
      'The first to reach Kyoto by an exact throw wins: agari! Throw too many and you go back by what is left over.',
    ],
  },
};
