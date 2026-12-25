// Print and play: Crokinole and Carrom, as small boards to flick on, with the measures of the real ones for anyone with a saw.
import { createRequire } from 'node:module';
import { disc, f, text, repeat, INK, RED, WASH } from './draw.mjs';
const R = createRequire(import.meta.url)('../../js/rules.js'), C = R.crokinole.DIM, M = R.carrom.DIM;
const circle = (x, y, r, fill = 'none', w = 0.5, col = INK) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${w ? col : 'none'}" stroke-width="${w}"/>`;
const line = (a, b, c, d, w = 0.5) => `<path d="M${f(a)},${f(b)}L${f(c)},${f(d)}" stroke="${INK}" stroke-width="${w}" fill="none"/>`;
function crokinole() {
  const c = 90, k = 88 / C.edge, o = [circle(c, c, 88, WASH, 0.9), circle(c, c, C.R5 * k, 'none', 0.7), circle(c, c, C.R10 * k), circle(c, c, C.R15 * k, '#ead9b4', 0.5), circle(c, c, 6.6, INK, 0)];
  for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2, x = Math.cos(a) * k, y = Math.sin(a) * k; o.push(line(c + x * C.R10, c + y * C.R10, c + x * C.R5, c + y * C.R5)); }
  for (const [x, z] of C.pegs) o.push(circle(c + x * k, c + z * k, 1.5, RED, 0.3)); for (const [r, t] of [[21, '15'], [41, '10'], [68, '5']]) o.push(text(c, c + r, t, 4.6, { weight: 600 }));
  return { w: 180, h: 180, body: o.join('') };
}
function carrom() {
  const c = 90, k = 86 / M.half, at = (x, z) => [c + x * k, c + z * k], o = [`<rect x="1" y="1" width="178" height="178" fill="#e2cfa4" stroke="${INK}" stroke-width="0.9"/>`, `<rect x="4" y="4" width="172" height="172" fill="${WASH}" stroke="${INK}" stroke-width="0.6"/>`];
  for (let q = 0; q < 4; q++) o.push(`<g transform="rotate(${q * 90} ${c} ${c})">${line(...at(-M.reach, 268), ...at(M.reach, 268), 1)}${line(...at(-M.reach, 237), ...at(M.reach, 237), 0.4)}${[-1, 1].map(s => circle(...at(s * M.reach, M.base), 3.7, RED, 0.4)).join('')}${line(...at(125, 125), ...at(290, 290), 0.35)}</g>`);
  for (const [x, z] of M.pockets) o.push(circle(...at(x * 0.985, z * 0.985), 8, INK, 0)); o.push(circle(c, c, 21, 'none', 0.5), circle(c, c, 5.2, RED, 0.4));
  return { w: 180, h: 180, body: o.join('') };
}
export const GAMES = {
  crokinole: {
    players: 'For two players, or four as partners', board: crokinole,
    boardNote: 'Glue the sheet to thick card or a tray and rub it with wax or a dry cloth, so that the discs slide. Push eight map pins in at the red dots for the pegs. The black spot is the hole: a disc that stops covering its centre is in.',
    pieces: () => [{ label: 'Discs, twelve a side: glue them to small coins or buttons', d: 12, items: [...repeat(12, disc(12, 'light', '')), ...repeat(12, disc(12, 'dark', ''))] }], needs: ['Eight map pins', 'A flat, smooth surface underneath'],
    rules: [
      'Each side has twelve discs. In turn, set one on the outer line in your own quarter and flick it with a finger.',
      'If the other side has a disc on the board, your shot must hit one, directly or by way of another disc. If not, your disc comes off, with any other of yours that it struck.',
      'If the other side has none, your disc must stop in the middle circle, or touching its line, or it comes off.',
      'A disc in the hole is taken out and is worth twenty at the end. A disc touching the outer line when it stops is out.',
      'When all the discs are played, count 15, 10 and 5 for the rings, the lower where a disc lies on a line. The better total scores the difference. Play to 100.',
      'With four, partners sit opposite each other, share a colour and have six discs each.',
      `To make a full-size board, draw circles of ${C.R5 * 2}, ${C.R10 * 2} and ${C.R15 * 2} mm across on a round of smooth plywood ${C.edge * 2} mm wide, drill a shallow hole of 35 mm at the centre, and set eight pegs on the smallest circle. The discs are 32 mm across.`,
    ],
  },
  carrom: {
    players: 'For two players, or four as partners', board: carrom,
    boardNote: 'Glue the sheet to thick card or a tray, and put four rulers or strips of wood round it for cushions. A little cornflour lets the men slide. The black corners are the pockets: a man that stops with its centre on one is in.',
    pieces: () => [{ label: 'Nine white men, nine black, the red queen: glue them to small coins', d: 10, items: [...repeat(9, disc(10, 'light', '')), ...repeat(9, disc(10, 'dark', '')), disc(10, 'red', '')] }, { label: 'The striker: glue it to a heavier coin', d: 14, items: [disc(14, 'blue', '')] }], needs: ['Four rulers or strips of wood', 'A pinch of cornflour'],
    rules: [
      'Put the queen in the centre, six men round her, white and black in turn, and the other twelve round those. White breaks.',
      'Set the striker between your two base lines, touching both, and flick it. Pocket a man of your own and you play again. A man of the other side\'s that you pocket counts for them.',
      'Once you have a man in, you may pocket the queen, but you must cover her: pocket one of your own in the same stroke or the next, or she goes back to the centre.',
      'If the striker goes in, put back a man you have pocketed, with any that went in on that stroke. If you have none, you owe one.',
      'Whoever has all nine in first wins the board, once the queen has been covered, and scores one for each man the other side has left, with three for the queen. Pocket your last man while she is on the board, and you lose three.',
      'Play to 25 points, or eight boards.',
      'A full-size board is 740 mm square inside its frame, with pockets of 44.5 mm. The men are 31 mm across and weigh about 5 g, the striker 41 mm and 15 g.',
    ],
  },
};
