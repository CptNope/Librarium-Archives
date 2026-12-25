// Print and play: the Game of Hope. The pictures are the hall's own, read from src/hall/hope-art.js.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { disc, text, f, INK, RED, WASH } from './draw.mjs';
const R = createRequire(import.meta.url)('../../js/rules.js');
const ART = new Function(readFileSync(new URL('../../src/hall/hope-art.js', import.meta.url), 'utf8') + ';return HOPE_ART;')();
const FR = ['♠', '♥', '♦', '♣'], GREEN = '#2f6b45', SAY = { 3: 'to 12', 4: 'pay 2', 6: 'back to 2', 7: 'pay 3', 8: 'held', 11: 'pay 2, or 13', 14: 'back to 5', 16: 'take 6', 19: 'pay 2', 21: 'held', 22: 'back to 20', 24: '28 or 29', 25: 'take 3', 26: 'back to 20', 27: 'pay 2', 28: 'to 31', 29: 'to 32', 33: 'take 2', 34: 'pay 2', 35: 'wins the box', 36: 'held' };
function card(n, x, y, w, h) {
  const G = R.hope, [rank, suit] = G.CARDS[n].split(':'), s = G.SPECIAL[n], red = +suit === 1 || +suit === 2, pw = w - 2, top = y + 6, good = n === 35 || n === 24 || (s && (s.win || (s.to || 0) > n)), id = `h${n}`;
  return `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" fill="${WASH}" stroke="${INK}" stroke-width="0.4"/>${text(x + 4, y + 3.4, String(n), 4.4, { weight: 700 })}${text(x + w - 5, y + 3.4, rank + FR[suit], 3.4, { fill: red ? RED : INK })}`
    + `<svg x="${f(x + 1)}" y="${f(top)}" width="${pw}" height="${pw}" viewBox="0 0 100 100" id="${id}"><g stroke-linejoin="round" stroke-linecap="round">${ART[n].map(([fill, d, lw = 1.2, col = '#2a1d12']) => `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${lw ? col : 'none'}" stroke-width="${lw}"/>`).join('')}</g></svg>`
    + text(x + w / 2, y + h - 2.6, SAY[n] ? `${G.NAMES[n]}: ${SAY[n]}` : G.NAMES[n], SAY[n] && (G.NAMES[n] + SAY[n]).length > 20 ? 2.05 : SAY[n] && (G.NAMES[n] + SAY[n]).length > 17 ? 2.35 : 2.7, { fill: SAY[n] ? (good ? GREEN : RED) : INK, weight: SAY[n] ? 600 : 400 });
}
function board() { const w = 29, h = 38.4, o = []; for (let n = 1; n <= 36; n++) o.push(card(n, ((n - 1) % 6) * (w + 0.6), (((n - 1) / 6) | 0) * (h + 0.6), w, h)); return { w: 6 * 29.6, h: 6 * 39, body: o.join('') }; }
export const GAMES = {
  hope: {
    players: 'For two or more players', board,
    boardNote: 'Leave the sheet whole to race on it, or cut out the thirty-six cards and lay them six by six, as the game was sold. The playing card at the head of each lets you use them as a pack of thirty-six, sixes to aces.',
    pieces: () => [{ label: 'Pawns, one each', d: 14, items: ['red', 'blue', 'green', 'yellow', 'dark', 'light'].map(s => disc(14, s, '')) }], needs: ['Two six-sided dice', 'Twenty-eight coins or beans for each player'],
    rules: [
      'Everyone puts eight marks in the box and keeps twenty. Throw two dice and move that many cards along the rows. The first to land exactly on the Anchor of Hope (35) wins, and takes the box.',
      'The Ship (3) sails to 12. The Thundercloud (6) sends you back to 2, the Fox (14) to the Wood on 5, the Path (22) and the Book (26) to the Garden on 20. The Youth (28) leads to 31 and the Girl (29) to 32.',
      'Pay the box two marks at 4, 19, 27 and 34, and three at the Snake (7). Take six from it at the Star (16), three at the Ring (25) and two at the Key (33).',
      'In the Coffin (8), in the Alps (21) and at the Cross (36) you are held until another player lands there, or until you throw a double, which you then move.',
      'At the Rod (11), pay two marks or go on to 13. At the Heart (24), offer it to the Youth on 28 or the Girl on 29 and wait there; this time they do not lead you on. (The leaflet sends a woman to 28 and a man to 29.)',
      'If a throw would take you past 36, go back by what is left over: from 32, a throw of 8 takes you to 28.',
      'The leaflet also asks for a song or a forfeit at some of the cards. Choose your own.',
    ],
  },
};
