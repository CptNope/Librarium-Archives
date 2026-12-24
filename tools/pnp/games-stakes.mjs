// Print and play: the dice-and-stakes games (Craps, Crown and Anchor, Sic Bo), Pig, and Baccarat.
import { createRequire } from 'node:module';
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';
const RULES = createRequire(import.meta.url)('../../js/rules.js');
const rect = (x, y, w, h, fill = 'none', sw = 0.4) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const SERIF = { family: 'Georgia, serif' }, SIGN = { heart: ['♥', RED], crown: ['♛', '#9a6608'], diamond: ['♦', RED], spade: ['♠', INK], anchor: ['⚓', '#24407e'], club: ['♣', INK] };
const sign = (x, y, s, size) => text(x, y, SIGN[s][0], size, { fill: SIGN[s][1], family: '"DejaVu Sans", sans-serif' });
const counters = () => [{ label: 'Gold counters: 20', d: 11, items: repeat(20, disc(11, 'yellow', '')) }, { label: 'Blue counters: 20', d: 11, items: repeat(20, disc(11, 'blue', '')) }];
const BANK = 'Beans or coins for the bank to pay with';
const die = (n, x, y, s) => { const q = s * 0.27, P = { 1: [[0, 0]], 2: [[-q, -q], [q, q]], 3: [[-q, -q], [0, 0], [q, q]], 4: [[-q, -q], [q, -q], [-q, q], [q, q]], 5: [[-q, -q], [q, -q], [0, 0], [-q, q], [q, q]], 6: [[-q, -q], [q, -q], [-q, 0], [q, 0], [-q, q], [q, q]] }[n];
  return `<rect x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.12)}" fill="#fffaf0" stroke="${INK}" stroke-width="0.3"/>` + P.map(([a, b]) => `<circle cx="${f(x + a)}" cy="${f(y + b)}" r="${f(s * 0.1)}" fill="${INK}"/>`).join(''); };

export const GAMES = {
  crown: {
    players: 'For two or more players',
    board: () => {
      const W = 180, H = 158, o = [rect(1, 1, W - 2, H - 2, '#dfe6f2', 0.6)];
      ['spade', 'anchor', 'club', 'heart', 'crown', 'diamond'].forEach((s, k) => { const x = 6 + (k % 3) * 56, y = 6 + ((k / 3) | 0) * 56; o.push(rect(x, y, 56, 56, WASH, 0.6), sign(x + 28, y + 27, s, 38)); });
      o.push(text(W / 2, 125, 'With ordinary dice, read the numbers as signs:', 4.2));
      RULES.crown.SIGN.slice(1).forEach((s, k) => o.push(die(k + 1, 22 + k * 26, 141, 10), sign(32 + k * 26, 141, s, 9)));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The cloth. The strip at the foot turns three ordinary dice into crown and anchor dice.',
    pieces: counters, needs: ['Three dice', BANK],
    rules: [
      'Each player has twenty counters. One more heap is the bank\'s; nobody plays for the bank.',
      'Everyone puts counters on the cloth, on as many signs as they like. When all are done, throw the three dice. Take turns to throw.',
      'If your sign comes up once, the bank pays what you staked; twice, double; three times, treble. Your stake comes back too. If it does not come up, the bank takes the stake.',
      'After twelve throws, whoever has the most counters wins. A player with none is out.',
      'It is not an even game: out of every 216 counters staked the bank keeps 17 on average.',
    ],
  },
  sicbo: {
    players: 'For two or more players',
    board: () => { // upright on the page: big and small, triples, pairs, totals and single numbers
      const G = RULES.sicbo, W = 180, H = 236, o = [rect(1, 1, W - 2, H - 2, '#f0dcd6', 0.6)], x0 = 6, w = 168;
      [['SMALL', '4 to 10 · pays 1 to 1'], ['BIG', '11 to 17 · pays 1 to 1']].forEach(([a, b], k) => o.push(rect(x0 + k * w / 2, 6, w / 2, 30, WASH), text(x0 + (k + 0.5) * w / 2, 18, a, 11, { weight: 700, fill: RED, ...SERIF }), text(x0 + (k + 0.5) * w / 2, 29, b, 4.4)));
      o.push(text(W / 2, 40.5, 'Big and Small both lose when all three dice match', 3.4), rect(x0, 44, w, 16, '#efe2c4'), text(W / 2, 52, 'ANY TRIPLE · 30 to 1', 6, { weight: 700 }));
      for (let n = 1; n <= 6; n++) { const u = w / 6, x = x0 + (n - 1) * u; o.push(rect(x, 60, u, 32, WASH), ...[0, 1, 2].map(k => die(n, x + u / 2 + (k - 1) * 8.6, 71, 7.6)), text(x + u / 2, 84, '180 to 1', 4.2), rect(x, 92, u, 32, WASH), ...[0, 1].map(k => die(n, x + u / 2 + (k - 0.5) * 10, 103, 8.6)), text(x + u / 2, 116, '10 to 1', 4.2), rect(x, 188, u, 38, WASH), die(n, x + u / 2, 201, 14), text(x + u / 2, 215, '1, 2 or 3 to 1', 3.6)); }
      for (let n = 4; n <= 17; n++) { const k = n - 4, u = w / 7, x = x0 + (k % 7) * u, y = 128 + ((k / 7) | 0) * 28; o.push(rect(x, y, u, 28, '#fbf6ea'), text(x + u / 2, y + 11, String(n), 10, { weight: 700, ...SERIF }), text(x + u / 2, y + 22, `${G.TOTAL[n]} to 1`, 4)); }
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The cloth, with the odds the bank pays on every bet.',
    pieces: counters, needs: ['Three dice and a cup or bowl to shake them under', BANK],
    rules: [
      'Each player has twenty counters. One more heap is the bank\'s; nobody plays for the bank.',
      'Shake the dice under the cup. While they are hidden, everyone puts counters on the cloth. Then lift the cup.',
      'The bank pays each winning bet at the odds printed on it, and the stake comes back too. It takes every losing bet.',
      'Small wins on a total of 4 to 10 and Big on 11 to 17, but both lose when all three dice match. A single number pays 1, 2 or 3 to 1 for coming up once, twice or three times.',
      'After twelve throws, whoever has the most counters wins. A player with none is out.',
    ],
  },
  craps: {
    players: 'For two or more players',
    board: () => {
      const W = 180, H = 172, o = [rect(1, 1, W - 2, H - 2, '#dce9dd', 0.6)], x0 = 6, w = 168, cell = (x, y, a, b, t, sub, size) => o.push(rect(x, y, a, b, WASH), text(x + a / 2, y + b * 0.4, t, size, { weight: 700, ...SERIF }), text(x + a / 2, y + b * 0.76, sub, 4));
      [4, 5, 6, 8, 9, 10].forEach((n, k) => o.push(rect(x0 + k * 28, 6, 28, 26, '#efe2c4'), text(x0 + (k + 0.5) * 28, 19, String(n), 11, { weight: 700, fill: RED, ...SERIF })));
      cell(x0, 36, w / 2, 26, 'Any seven', 'first throw only · 4 to 1', 8); cell(x0 + w / 2, 36, w / 2, 26, 'Any craps (2, 3, 12)', 'first throw only · 7 to 1', 8);
      cell(x0, 66, w, 30, 'Field: 2 3 4 9 10 11 12', 'first throw only · 1 to 1, and 2 to 1 on 2 or 12', 9); cell(x0, 100, w, 28, 'Don\'t Pass', '1 to 1 · 12 on the first throw gives the bet back', 9); cell(x0, 132, w, 34, 'Pass Line', '1 to 1', 13);
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'The cloth. Put the marker on the row at the top to show the point.',
    pieces: () => [...counters(), { label: 'Marker for the point: 1', d: 16, items: [disc(16, 'light', 'ON', { size: 6, weight: 700 })] }],
    needs: ['Two dice', BANK],
    rules: [
      'Each player has twenty counters. One more heap is the bank\'s; nobody plays for the bank. Everyone bets before the first throw.',
      'The first throw: on 7 or 11 Pass wins. On 2, 3 or 12 Pass loses and Don\'t Pass wins, except that 12 only gives Don\'t Pass its bet back. Any other total is the point: mark it.',
      'Then throw until the point comes again (Pass wins) or a seven comes first (Don\'t Pass wins). Both pay 1 to 1.',
      'The Field, any seven and any craps are settled by the first throw, at the odds on the cloth.',
      'You keep the dice until a seven beats your point; then they pass to the left. After ten games, whoever has the most counters wins.',
    ],
  },
  pig: {
    players: 'For two or more players',
    board: () => {
      const W = 180, u = 17, o = [rect(1, 1, W - 2, W - 2, '#dfe8d0', 0.6)], x0 = 5;
      for (let n = 1; n <= 100; n++) { const k = n - 1, r = (k / 10) | 0, c = r % 2 ? 9 - k % 10 : k % 10, x = x0 + c * u, y = x0 + (9 - r) * u; o.push(rect(x, y, u, u, n === 100 ? '#e9c25a' : n % 10 === 0 ? '#ead2a8' : WASH, 0.25), text(x + 4.4, y + 4, String(n), 4, { weight: 700 })); }
      for (let r = 0; r < 9; r++) { const y = x0 + (9 - r) * u, a = r % 2 ? 1 : 0; o.push(`<line x1="${x0 + a * u}" y1="${y}" x2="${x0 + (a + 9) * u}" y2="${y}" stroke="${INK}" stroke-width="1"/>`); }
      return { w: W, h: W, body: o.join('') };
    },
    boardNote: 'A hundred pens. The path runs to and fro, from the bottom left; the thick lines are fences.',
    pieces: () => [{ label: 'Pigs: 4', d: 13, items: [['red', 'P'], ['dark', 'P'], ['blue', 'P'], ['green', 'P']].map(([c, s]) => disc(13, c, s, { size: 7, weight: 700 })) }],
    needs: ['One die'],
    rules: [
      'Be the first to reach 100. On your turn throw the die as often as you like, and add up what you throw.',
      'Hold whenever you want to stop, and move your pig on by that many pens. The next player throws.',
      'But if you throw a one, your turn is over at once and your pig does not move. What you had before is safe.',
      'Holding at twenty or so is a good rule of thumb. Late in the race, go on for longer if you are behind.',
    ],
  },
  baccarat: {
    players: 'For two players (more can bet against the bank together)',
    cards: { pack: 'french', ids: Array.from({ length: 52 }, (_, i) => i) },
    board: () => { // the banker's best play: which of the other hand's third cards to draw against
      const W = 170, H = 117, rows = [['0, 1, 2', () => 1], ['3', c => c !== 8], ['4', c => c >= 2 && c <= 7], ['5', c => c >= 4 && c <= 7], ['6', c => c === 6 || c === 7], ['7', () => 0]], o = [rect(1, 1, W - 2, H - 2, WASH, 0.5), text(W / 2, 9, 'When should the banker take a card?', 6, { weight: 700, ...SERIF })], u = 11.2, x0 = 46, y0 = 32, rh = 11;
      o.push(text(x0 + 5 * u, 19, 'The other hand took', 4), text(24, y0 - 5.5, 'The bank has', 3.6)); ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach((c, k) => o.push(text(x0 + (k + 0.5) * u, y0 - 5.5, c, 4.6, { weight: 700 })));
      rows.forEach(([n, yes], r) => { o.push(text(24, y0 + (r + 0.5) * rh, n, 5, { weight: 700 })); for (let c = 0; c < 10; c++) o.push(rect(x0 + c * u, y0 + r * rh, u, rh, yes(c) ? '#cfe0c6' : '#efdcd0', 0.25), text(x0 + (c + 0.5) * u, y0 + (r + 0.5) * rh, yes(c) ? 'card' : 'stand', 3)); });
      o.push(text(W / 2, H - 11, 'If the other hand stood: take a card on 5 or less, and stand on 6 or 7.', 3.8), text(W / 2, H - 5.5, '0 is a ten or a court card.', 3.4));
      return { w: W, h: H, body: o.join('') };
    },
    boardNote: 'A card to keep by you: the fixed rules a casino banker follows today at punto banco, which are very nearly the best play at chemin de fer too.',
    pieces: counters, needs: ['A pack of cards, if you would rather not print one'],
    rules: [
      'Each player has twenty counters. One holds the bank and stakes 1, 2 or 5; the other puts up as much. Deal two cards each, face down.',
      'Aces count one, tens and court cards nothing, the rest their number, and only the last figure of the total matters: a seven and an eight are 5. Nine is best.',
      'If either hand is 8 or 9, lay both down at once.',
      'Otherwise the player against the bank goes first: on 0 to 4 take a card, on 6 or 7 stand, on 5 do as you like. The card is dealt face up. Then the banker takes a card or stands, as they like.',
      'The higher hand takes the stakes; equal hands take nothing. The bank passes when the banker loses. Deal on through the pack, and shuffle when fewer than twelve cards are left. After sixteen deals the fuller purse wins.',
    ],
  },
};
