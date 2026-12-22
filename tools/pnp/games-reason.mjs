// Print and play: Wing VII, the games of reason (the Fifteen Puzzle, the Tower of Hanoi, Nim, Kayles and Sim).
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';
// A square of card to cut out, with a numeral (the Fifteen Puzzle's blocks) or a word.
const block = (d, s) => `<rect x="0.3" y="0.3" width="${d - 0.6}" height="${d - 0.6}" rx="0.8" fill="none" stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"/>
  <rect x="1" y="1" width="${d - 2}" height="${d - 2}" rx="1.2" fill="#f4ecdc" stroke="#8a6a40" stroke-width="0.5"/>${text(d / 2, d / 2 + 0.4, s, d * 0.46, { family: 'Georgia, serif' })}`;
// A disc to cut out for the Tower of Hanoi, seen from the side: its width grows with its number. Each is drawn
// centred in a cell as wide as the largest, so they all print in one group.
const RING_W = 88;
const ring = k => { const w = 16 + k * 9, h = 12, x = (RING_W - w) / 2;
  return `<rect x="${x + 0.3}" y="0.3" width="${w - 0.6}" height="${h - 0.6}" rx="5" fill="none" stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"/>
  <rect x="${x + 1}" y="1" width="${w - 2}" height="${h - 2}" rx="4.5" fill="${k % 2 ? '#7a5232' : '#e8cf9e'}" stroke="${INK}" stroke-width="0.4"/>${text(RING_W / 2, h / 2 + 0.3, String(k), 5, { fill: k % 2 ? '#f4ecdc' : INK, weight: 600 })}`; };

// The seven tangram pieces as the square they are cut from, and the figures to fill, from the hall's own rules.
import { createRequire } from 'node:module';
const RULES = createRequire(import.meta.url)('../../js/rules.js');
const tanFig = (fig, u, fill, stroke) => {
  const a = (fig.tilt || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), rot = ([x, y]) => [x * c - y * s, x * s + y * c];
  const pts = fig.sol.flatMap(([, q]) => q).map(rot), mx = Math.min(...pts.map(p => p[0])), Mx = Math.max(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1])), My = Math.max(...pts.map(p => p[1]));
  const w = (Mx - mx) * u + 4, h = (My - my) * u + 4;
  const body = fig.sol.map(([, q]) => `<polygon points="${q.map(rot).map(([x, y]) => `${f(2 + (x - mx) * u)},${f(2 + (My - y) * u)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${stroke === 'none' ? 0 : 0.4}" stroke-linejoin="round"/>`).join('');
  return { w, h, body };
};

export const GAMES = {
  tangram: {
    players: 'For one player',
    board: () => {
      const figs = RULES.tangram.FIGS, u = 9, cells = figs.map(fg => ({ fg, ...tanFig(fg, u, '#2b1b12', 'none') })), colW = 92, rowH = 66, W = colW * 2 + 6, H = rowH * 4 + 6, o = [];
      cells.forEach((c, n) => { const x = 3 + (n % 2) * colW, y = 3 + (n >> 1) * rowH, sc = Math.min(1, (colW - 8) / c.w, (rowH - 14) / c.h); o.push(`<g transform="translate(${f(x + (colW - c.w * sc) / 2)} ${f(y + 2)}) scale(${f(sc)})">${c.body}</g>`, text(x + colW / 2, y + c.h * sc + 8, c.fg.label.toUpperCase(), 3.2)); });
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'Eight figures to fill, drawn at the size of the pieces on the next page. Lay the pieces on a figure, or beside it if you would rather not cover the answer\'s shape.',
    pieces: () => { const sq = RULES.tangram.FIGS[0], t = tanFig(sq, 9, '#f2e4c4', INK); return [{ label: 'The seven pieces, as the square they are cut from: cut along the lines', w: t.w, h: t.h, items: [t.body] }]; },
    needs: ['Card, to glue the pieces to before cutting them out'],
    rules: [
      'A puzzle for one. Cut out the seven pieces: two large triangles, a medium one, two small ones, a square and a parallelogram.',
      'Choose a figure and fill it with all seven pieces. Every piece must be used, none may lie over another, and none may stick out of the figure. The parallelogram may be turned over.',
      'The square, the triangle, the rectangle, the parallelogram and the trapezoid are five of the thirteen convex figures the pieces can make: try to find the other eight.',
    ],
  },
  icosian: {
    players: 'For one player, or two',
    board: () => {
      const XY = RULES.icosian.XY, E = RULES.icosian.EDGES, R = 70, c = 82, W = 164, o = [`<circle cx="${c}" cy="${c}" r="${c - 2}" fill="#e9d6b4" stroke="${INK}" stroke-width="0.6"/>`];
      const at = v => [c + XY[v][0] * R, c - XY[v][1] * R];
      for (const [a, b] of E) { const [x1, y1] = at(a), [x2, y2] = at(b); o.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#8a6a30" stroke-width="0.8"/>`); }
      for (let v = 0; v < 20; v++) { const [x, y] = at(v); o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="4.2" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`); }
      o.push(text(c, W - 5, 'THE ICOSIAN GAME · 1859', 3.2));
      return { w: W, h: W, body: o.join('') };
    },
    boardNote: 'Hamilton\'s board: the twenty corners of a dodecahedron, pressed flat, with the thirty lines between them.',
    pieces: () => [{ label: 'Counters numbered 1 to 20', d: 12, items: Array.from({ length: 20 }, (_, i) => disc(12, 'light', String(i + 1))) }],
    needs: ['A length of thread, if you want to wind the voyage round the counters'],
    rules: [
      'Lay the counters in order, 1 to 20, one on each circle. Each counter after the first must go on a circle joined by a line to the one before it.',
      'Finish with 20 on a circle joined to 1: you have made a voyage round the world, through every circle once and home again.',
      'For two: one player lays counters 1 to 5 in a row, and the other must finish the voyage. If they cannot, the first player wins.',
      'There are thirty different voyages on the board. Hamilton found them with his icosian calculus; most players find them by trying.',
    ],
  },
  fifteen: {
    players: 'For one player',
    board: () => {
      const sq = 30, m = 8, W = 4 * sq + 2 * m, o = [`<rect x="1" y="1" width="${W - 2}" height="${W - 2}" rx="3" fill="#e2c799" stroke="${INK}" stroke-width="0.6"/>`, `<rect x="${m}" y="${m}" width="${4 * sq}" height="${4 * sq}" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`];
      for (let i = 1; i < 4; i++) o.push(`<line x1="${m + i * sq}" y1="${m}" x2="${m + i * sq}" y2="${m + 4 * sq}" stroke="${INK}" stroke-width="0.25" stroke-dasharray="1.2 1"/>`, `<line x1="${m}" y1="${m + i * sq}" x2="${m + 4 * sq}" y2="${m + i * sq}" stroke="${INK}" stroke-width="0.25" stroke-dasharray="1.2 1"/>`);
      for (let v = 1; v < 16; v++) o.push(text(m + ((v - 1) % 4) * sq + sq / 2, m + ((v - 1) >> 2) * sq + sq / 2, String(v), 7, { fill: '#c9b48e', family: 'Georgia, serif' }));
      o.push(text(W / 2, W - m / 2, 'THE GEM PUZZLE', 3.2, { fill: INK }));
      return { w: W, h: W, body: o.join('') };
    },
    boardNote: 'The tray, with the finished order printed faintly in it. For a real puzzle, glue the blocks to card and make a frame of card strips round four by four of them, with no room to spare, so they can only slide.',
    pieces: () => [{ label: 'Blocks: 15', d: 30, items: Array.from({ length: 15 }, (_, i) => block(30, String(i + 1))) }],
    needs: ['Card and glue for a frame, if you want the blocks to slide rather than be lifted'],
    rules: [
      'A puzzle for one. Put the fifteen blocks in the tray in any order, leaving one square empty.',
      'A move slides one block next to the empty square into it, up, down or sideways. Never lift a block out.',
      'Solve it by putting the blocks in order, 1 to 15 along the rows, with the empty square in the bottom right-hand corner.',
      'Beware: if you put the blocks in at random, half the time the puzzle cannot be solved. To be sure of a puzzle that can, start from the finished order and slide the blocks about for a while, then hand it to someone else.',
    ],
  },
  hanoi: {
    players: 'For one player',
    board: () => {
      const W = 296, H = 64, o = [`<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="3" fill="#e8cf9e" stroke="${INK}" stroke-width="0.6"/>`];
      ['START', '', 'FINISH'].forEach((lab, i) => { const x = 52 + i * 96; o.push(`<line x1="${x - 44}" y1="34" x2="${x + 44}" y2="34" stroke="${INK}" stroke-width="0.25" stroke-dasharray="1.5 1.2"/>`, `<circle cx="${x}" cy="34" r="3.5" fill="#7a5232" stroke="${INK}" stroke-width="0.4"/>`, text(x, 50, lab, 3.2)); });
      o.push(text(W / 2, 10, "LA TOUR D'HANOÏ · N. CLAUS (DE SIAM) · 1883", 3.4));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'Three places for the pegs: pencils stood in lumps of clay, or no pegs at all, stacking the cut-out discs flat on each place.',
    pieces: () => [{ label: 'Discs: 8, numbered from the smallest', w: RING_W, h: 12, items: Array.from({ length: 8 }, (_, i) => ring(i + 1)) }],
    needs: ['Three pegs (pencils), if you want them'],
    rules: [
      'A puzzle for one. Stack the discs on the left-hand place, the largest at the bottom and each on the next larger. Start with three or four discs; Lucas sold the puzzle with eight.',
      'A move takes the top disc from one place and puts it on another, either on an empty place or on a larger disc. A disc may never go on a smaller one.',
      'Solve it by moving the whole tower to the right-hand place. With n discs it can be done in 2ⁿ − 1 moves and no fewer: 7 for three, 15 for four, 255 for eight.',
      'The way to do it: to move a tower, move all of it but its largest disc out of the way, move the largest, then move the rest back on top. Moving the smallest disc every other move, always round the places in the same direction, does the same.',
    ],
  },
  nim: {
    players: 'For two players',
    board: () => {
      const W = 200, rows = [3, 4, 5, 7], o = [`<rect x="1" y="1" width="${W - 2}" height="102" rx="3" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`];
      rows.forEach((n, r) => { o.push(text(14, 20 + r * 22, ['I', 'II', 'III', 'IV'][r], 4.4, { fill: RED, family: 'Georgia, serif' })); for (let k = 0; k < 11; k++) o.push(`<circle cx="${32 + k * 15}" cy="${20 + r * 22}" r="5.5" fill="none" stroke="#c9b48e" stroke-width="0.35" stroke-dasharray="1.2 1"/>`); });
      return { w: W, h: 104, body: o.join('') };
    },
    boardNote: 'Four rows to lay heaps out in, each with room for up to eleven counters. Any counters will do: coins, beans, matches.',
    pieces: () => [{ label: 'Counters: 32', d: 14, items: repeat(32, disc(14, 'light', '')) }],
    needs: ['Nothing else (or 32 coins, beans or matches)'],
    rules: [
      'Lay out the heaps: three heaps of 3, 4 and 5 counters; or, as in the film Last Year at Marienbad, four rows of 1, 3, 5 and 7; or four of 5, 7, 9 and 11.',
      'Take turns. On your turn take as many counters as you like from one heap: one, several or the whole heap, but from one heap only.',
      'Whoever takes the last counter wins. Agree first if you are playing the misère game, where whoever takes the last counter loses.',
      'Bouton\'s secret: write each heap\'s size in binary (as fours, twos and ones) and count each column. If every column comes out even, the player who has just moved is winning. Try to leave it so.',
    ],
  },
  kayles: {
    players: 'For two players',
    board: () => {
      const W = 228, o = [`<rect x="1" y="1" width="${W - 2}" height="40" rx="3" fill="#d7e3cf" stroke="${INK}" stroke-width="0.5"/>`];
      for (let i = 0; i < 13; i++) { const x = 18 + i * 16; o.push(`<circle cx="${x}" cy="21" r="6" fill="${i === 1 ? 'none' : '#fff'}" stroke="${INK}" stroke-width="0.4"${i === 1 ? ' stroke-dasharray="1.2 1"' : ''}/>`, text(x, 34.5, String(i + 1), 3)); }
      o.push(text(18 + 16, 13, 'down', 2.8, { fill: RED }));
      return { w: W, h: 42, body: o.join('') };
    },
    boardNote: 'Thirteen places in a row. In Dudeney\'s game the second pin is already down at the start (the dashed place).',
    pieces: () => [{ label: 'Pins: 13 (or coins)', d: 14, items: repeat(13, disc(14, { fill: '#e0c08a', ink: INK, ring: '#8c2a1c' }, '')) }],
    needs: ['Nothing else (or thirteen coins)'],
    rules: [
      'Stand a pin on every place but the second, as Dudeney set the game in 1907. (You can also play with all thirteen standing.)',
      'Take turns. On your turn knock down one pin, or two pins that stand side by side with no gap between them. Take the pins away.',
      'Whoever knocks down the last pin wins.',
      'The first player can always win Dudeney\'s game. To find out how, try knocking down the sixth pin first.',
    ],
  },
  sprouts: {
    players: 'For two players',
    board: () => {
      const W = 180, H = 236, o = [], sets = [[2, [[-20, 0], [20, 0]]], [3, [[0, -20], [-20, 16], [20, 16]]], [4, [[-20, -20], [20, -20], [-20, 20], [20, 20]]], [5, [[0, -26], [-27, -6], [27, -6], [-17, 24], [17, 24]]]];
      sets.forEach(([n, pts], k) => { const x = 2 + (k % 2) * 90, y = 2 + (k >> 1) * 118, cx = x + 43, cy = y + 60; o.push(`<rect x="${x}" y="${y}" width="86" height="114" rx="3" fill="${WASH}" stroke="${INK}" stroke-width="0.4"/>`, text(cx, y + 7, `${n} SPOTS`, 3.4)); pts.forEach(([a, b]) => o.push(`<circle cx="${cx + a}" cy="${cy + b}" r="1.5" fill="${INK}"/>`)); });
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'Four games to draw on, from two spots to five. Any scrap of paper will do as well.',
    pieces: () => [],
    needs: ['A pencil'],
    rules: [
      'Choose a sheet: two spots make a game of four or five moves, five spots one of up to fourteen.',
      'Take turns. Draw a line from one spot to another, or from a spot round and back to itself, and put a new spot somewhere on it. The line may bend as you like, but it may not cross itself or any other line, or pass through a spot.',
      'No spot may have more than three lines at it. A line that starts and ends at the same spot counts as two, and a new spot already has two, so one more line can reach it.',
      'Whoever draws the last line wins: if you cannot move, you lose.',
      'With perfect play the second player wins from two spots, and the first from three, four or five.',
    ],
  },
  sim: {
    players: 'For two players',
    board: () => {
      const W = 150, c = W / 2, R = 58, o = [`<rect x="1" y="1" width="${W - 2}" height="${W - 2}" rx="3" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`], P = [];
      for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + i * Math.PI / 3; P.push([c + R * Math.cos(a), c + R * Math.sin(a)]); }
      for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) o.push(`<line x1="${f(P[a][0])}" y1="${f(P[a][1])}" x2="${f(P[b][0])}" y2="${f(P[b][1])}" stroke="#c9b48e" stroke-width="0.3" stroke-dasharray="1.2 1.4"/>`);
      P.forEach(([x, y], i) => o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="2.4" fill="${INK}"/>`, text(x + (x - c) * 0.12, y + (y - c) * 0.12, String(i + 1), 4)));
      return { w: W, h: W, body: o.join('') };
    },
    boardNote: 'Six dots with the fifteen lines between them marked faintly. Print several, or copy the dots onto scrap paper: a game uses up a sheet.',
    pieces: () => [],
    needs: ['A red pencil and a blue one'],
    rules: [
      'Each player takes a pencil: red or blue. Red goes first.',
      'Take turns drawing one of the fifteen lines between two dots in your own colour. A line may not be drawn twice.',
      'If you complete a triangle of three lines in your own colour, with its corners on dots, you lose. Triangles of the other colour, or of mixed colours, do not count.',
      'There can never be a draw: by the time all fifteen lines are drawn, someone must have made a triangle of their own colour. With perfect play the second player wins.',
    ],
  },
};
