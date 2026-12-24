// Print and play: the games everybody knows (Noughts and Crosses, Shut the Box, Roulette and Lotto).
import { createRequire } from 'node:module';
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';
const RULES = createRequire(import.meta.url)('../../js/rules.js');
const rect = (x, y, w, h, fill = 'none', sw = 0.4) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const line = (a, b, c, d, w = 0.5) => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" stroke="${INK}" stroke-width="${w}"/>`;
// A dot after a number that could be read upside down on a loose counter.
const upright = n => ([6, 9, 66, 68, 86, 89].includes(n) ? `${n}.` : String(n));
const BLUE = '#24407e', INKS = { red: RED, black: '#1c1814', green: '#2f6b2a' };

// Six lotto tickets, always the same six: the hall's own dealing, with the shuffle's luck fixed.
function tickets(n) {
  const was = Math.random; let s = 20261224; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  try { const G = RULES.lotto, out = []; while (out.length < n) { G.init(); out.push(...G.ticket); } return out.slice(0, n); } finally { Math.random = was; }
}
export const GAMES = {
  noughts: {
    players: 'For two players',
    board: () => { // the pencil grid above, three men's morris below
      const W = 150, H = 200, o = [rect(1, 1, W - 2, H - 2, WASH, 0.5), text(W / 2, 10, 'Noughts and Crosses', 5), text(W / 2, 103, 'Three men\'s morris', 5)], x0 = 36, u = 26;
      for (const k of [1, 2]) o.push(line(x0 + k * u, 17, x0 + k * u, 17 + 3 * u, 0.9), line(x0, 17 + k * u, x0 + 3 * u, 17 + k * u, 0.9));
      const y0 = 115, v = 36, P = i => [39 + (i % 3) * v, y0 + ((i / 3) | 0) * v];
      for (const [a, , c] of RULES.noughts.LINES) o.push(line(...P(a), ...P(c), 0.6));
      for (let i = 0; i < 9; i++) o.push(`<circle cx="${P(i)[0]}" cy="${P(i)[1]}" r="6" fill="${WASH}" stroke="${INK}" stroke-width="0.6"/>`);
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The grid at the top is for pencils, or for ten counters. The board below is for the older game with three counters each.',
    pieces: () => [{ label: 'Crosses: 5', d: 14, items: repeat(5, disc(14, 'light', '✕', { size: 8 })) }, { label: 'Noughts: 5', d: 14, items: repeat(5, disc(14, 'dark', '○', { size: 8 })) }],
    needs: ['Or two pencils and any scrap of paper'],
    rules: [
      'Crosses go first. Take turns marking an empty square. The first with three in a row, across, down or corner to corner, wins; if the grid fills with no row, the game is drawn.',
      'Played with care it is always a draw. Take the centre or a corner, and never leave the other player two ways to finish a row at once.',
      'Three men\'s morris: use three counters each on the lower board. Take turns laying them on empty points. Once all six are down, a turn slides one of your counters along a line to the next empty point. The first with three in a row wins.',
      'Whoever starts in the centre can force a win at three men\'s morris, so take turns to start, or agree that the first counter may not go in the centre.',
    ],
  },
  shutbox: {
    players: 'For any number of players, or alone',
    board: () => {
      const W = 180, H = 118, o = [rect(1, 1, W - 2, H - 2, WASH, 0.6)], u = 168 / 12;
      for (let t = 1; t <= 12; t++) { const x = 6 + (t - 1) * u; o.push(rect(x, 10, u, 30, t > 9 ? '#efe2c4' : '#fbf6ea', 0.5), text(x + u / 2, 25, String(t), 8, { weight: 700, fill: t > 9 ? '#8a7a64' : INK })); }
      o.push(rect(10, 52, W - 20, 56, '#dfe8d8', 0.5), text(W / 2, 80, 'throw the dice here', 5, { fill: '#6b7a62' }));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The numbers 10 to 12 (shaded) are for the longer game; cover them before you start the usual one.',
    pieces: () => [{ label: 'Covers for shut tiles: 12', d: 13, items: repeat(12, disc(13, 'green', '')) }],
    needs: ['Two ordinary dice, and paper for the scores'],
    rules: [
      'On your turn all the tiles 1 to 9 are open. Throw both dice, then shut (cover) open tiles that add up to your throw: for a 9, the 9, or 4 and 5, or 1, 2 and 6, and so on.',
      'Keep throwing and shutting tiles. When 7, 8 and 9 are all shut you may throw one die instead of two.',
      'When no open tiles add up to your throw, your turn is over. Add up the tiles still open: that is your score. Open the box again for the next player.',
      'Shut every tile and you have shut the box, and score nothing. After three rounds the lowest total wins.',
      'For a longer game use the tiles 1 to 12; then one die may be thrown once 7 to 12 are all shut.',
    ],
  },
  roulette: {
    players: 'For two or more players',
    board: () => { // the cloth, upright on the page: 0 at the top, dozens and even chances down the left
      const G = RULES.roulette, cw = 26, ch = 15.5, x0 = 66, y0 = 24, W = 152, H = y0 + 13 * ch + 6, o = [rect(1, 1, W - 2, H - 2, '#e4ecdf', 0.6)];
      o.push(rect(x0, y0 - 16, 3 * cw, 16, '#cfe0c6'), text(x0 + 1.5 * cw, y0 - 8, '0', 8, { weight: 700, fill: INKS.green }));
      for (let n = 1; n <= 36; n++) { const x = x0 + ((n - 1) % 3) * cw, y = y0 + (((n - 1) / 3) | 0) * ch; o.push(rect(x, y, cw, ch, '#f6efe2', 0.4), `<ellipse cx="${f(x + cw / 2)}" cy="${f(y + ch / 2)}" rx="9" ry="6.2" fill="${INKS[G.colour(n)]}"/>`, text(x + cw / 2, y + ch / 2, String(n), 6.5, { weight: 700, fill: '#fff6e8' })); }
      for (let c = 0; c < 3; c++) o.push(rect(x0 + c * cw, y0 + 12 * ch, cw, ch, '#efe2c4'), text(x0 + (c + 0.5) * cw, y0 + 12.5 * ch, '2 to 1', 4.4));
      ['1st 12', '2nd 12', '3rd 12'].forEach((s, k) => o.push(rect(x0 - 24, y0 + k * 4 * ch, 24, 4 * ch, '#efe2c4'), text(x0 - 12, y0 + (k * 4 + 2) * ch, s, 5)));
      ['1 to 18', 'Even', 'Red', 'Black', 'Odd', '19 to 36'].forEach((s, k) => o.push(rect(x0 - 56, y0 + k * 2 * ch, 32, 2 * ch, '#f6efe2'), text(x0 - 40, y0 + (k * 2 + 1) * ch, s, 5, { fill: s === 'Red' ? RED : INK, weight: 600 })));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The cloth. There is no wheel to print: the thirty-seven numbers are drawn from a bag instead, which gives exactly the same chances.',
    pieces: () => [{ label: 'Numbers for the bag: 37', d: 14, items: Array.from({ length: 37 }, (_, n) => disc(14, 'light', upright(n), { size: 6, weight: 700 })) },
      { label: 'Gold counters: 20', d: 11, items: repeat(20, disc(11, 'yellow', '')) }, { label: 'Blue counters: 20', d: 11, items: repeat(20, disc(11, 'blue', '')) }],
    needs: ['A bag or a hat, and beans or coins for the bank to pay with'],
    rules: [
      'Each player has twenty counters. One more heap is the bank\'s; nobody plays for the bank.',
      'Everyone puts counters on the cloth, on numbers or on the boxes round them. When all are done, say "No more bets", shake the bag and draw one number. Put it back afterwards.',
      'The bank pays 35 to 1 on a single number; 2 to 1 on a dozen or a column; 1 to 1 on red or black, odd or even, 1 to 18 or 19 to 36. A winning bet also comes back. The bank takes every losing bet.',
      'On 0 every bet loses except one on the 0 itself.',
      'After twelve draws, whoever has the most counters wins. A player with none is out.',
    ],
  },
  lotto: {
    players: 'For two to six players',
    board: () => {
      const W = 180, u = 18.4, h = 11.6, o = [], T = tickets(6), step = 3 * h + 5;
      T.forEach((t, k) => { const y0 = 3 + k * step, x0 = (W - 9 * u) / 2, ink = k % 2 ? BLUE : RED;
        t.forEach((row, r) => row.forEach((n, c) => { const x = x0 + c * u, y = y0 + r * h; o.push(rect(x, y, u, h, n ? '#fbf6ea' : k % 2 ? '#c5cde0' : '#e3c2b8', 0.3)); if (n) o.push(text(x + u / 2, y + h / 2, String(n), 6.6, { weight: 700 })); }));
        o.push(`<rect x="${f(x0)}" y="${f(y0)}" width="${f(9 * u)}" height="${f(3 * h)}" fill="none" stroke="${ink}" stroke-width="1"/>`); });
      return { w: W, h: 3 + 6 * step, body: o.join('') };
    },
    boardNote: 'Six tickets. Cut them apart and deal one or more to each player.',
    pieces: () => [{ label: 'Numbers for the bag: 90', d: 12, items: Array.from({ length: 90 }, (_, n) => disc(12, 'light', upright(n + 1), { size: 5.4, weight: 700 })) }],
    needs: ['A bag or a hat, and dried beans to cover the numbers'],
    rules: [
      'Give every player a ticket. Put the ninety numbers in the bag and shake it.',
      'One player draws the numbers, one at a time, and calls them out. If a number is on your ticket, cover it with a bean.',
      'The first to cover all five numbers of a row calls out and wins. Check the row against the numbers drawn.',
      'For a longer game play on for two rows, and then for the full ticket of fifteen.',
      'If two players finish on the same number, they share the win.',
    ],
  },
};
