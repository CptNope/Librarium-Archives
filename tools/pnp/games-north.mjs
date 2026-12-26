// Print and play: Hare and Hounds, Dablot prejjesne and Sáhkku. The boards come from the rules' own points and lines.
import { createRequire } from 'node:module';
import * as B from './boards.mjs';
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';
const R = createRequire(import.meta.url)('../../js/rules.js');
const ghost = (x, y, r, col) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${col}" opacity="0.18"/>`;
const joins = (ADJ, at) => ADJ.flatMap((a, i) => a.filter(j => j > i).map(j => [at(i), at(j)]));
const YELLOW = { fill: '#f0cf5a', ink: INK, ring: '#8a6a1c' }, REDS = { fill: '#b5402c', ink: '#fbeee0', ring: '#6a1c10' }, PALE = { fill: '#f1e4c8', ink: INK, ring: '#8a6a40' }, BROWN = { fill: '#5a3a22', ink: '#f6e8d0', ring: '#b5402c' };
function haresBoard() {
  const sp = 48, m = 22, w = 2 * sp + 2 * m, h = 4 * sp + 2 * m, at = i => { const c = R.hares.COL[i], r = i === 0 || i === 10 ? 1 : (i - 1) % 3; return [m + r * sp, m + (4 - c) * sp]; };
  return B.lines({ w, h, segs: joins(R.hares.ADJ, at), dots: Array.from({ length: 11 }, (_, i) => at(i)), r: 2.6, extra: [0, 1, 3].map(i => ghost(...at(i), 14, INK)).join('') + ghost(...at(10), 14, RED) + text(w / 2, h - 5, 'the hounds', 4.2) + text(w / 2, 6, 'the hare', 4.2) });
}
function dablotBoard() {
  const sp = 17, m = 9, w = 10 * sp + 2 * m, h = 12 * sp + 2 * m, AT = R.dablot.AT, at = i => [m + AT[i][1] * sp, m + (12 - AT[i][0]) * sp], G = Object.create(R.dablot); G.init();
  const start = AT.map((_, i) => { const v = G.b[i], [x, y] = at(i); return !v ? '' : ghost(x, y, 6, v > 0 ? '#b98a10' : RED) + (Math.abs(v) > 1 ? text(x + (AT[i][1] > 5 ? -5.5 : 5.5), y + (AT[i][0] === 6 ? 4.6 : 0), Math.abs(v) === 3 ? 'K' : 'P', 4, { weight: 700 }) : ''); }).join('');
  return B.lines({ w, h, segs: joins(R.dablot.ADJ, at), dots: AT.map((_, i) => at(i)), r: 1.1, extra: start });
}
function sahkkuBoard() { // the long way up the page: row 0 on the left, your column 0 at the foot
  const sx = 46, sy = 15.6, m = 12, w = 2 * sx + 2 * 30, h = 14 * sy + 2 * m, o = [`<rect x="1" y="1" width="${f(w - 2)}" height="${f(h - 2)}" rx="8" fill="${WASH}" stroke="${INK}" stroke-width="0.6"/>`];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 15; c++) { const x = 30 + r * sx, y = h - m - c * sy; o.push(`<line x1="${f(x - 15)}" y1="${f(y)}" x2="${f(x + 15)}" y2="${f(y)}" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`); if (r === 1 && c === 7) { o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="${RED}"/>`); for (let a = 0; a < 8; a++) { const u = a * Math.PI / 4 + 0.39; o.push(`<line x1="${f(x + Math.cos(u) * 6)}" y1="${f(y + Math.sin(u) * 6)}" x2="${f(x + Math.cos(u) * 7.4)}" y2="${f(y + Math.sin(u) * 7.4)}" stroke="${RED}" stroke-width="1"/>`); } } }
  for (const r of [0.5, 1.5]) o.push(`<line x1="${f(30 + r * sx)}" y1="5" x2="${f(30 + r * sx)}" y2="${f(h - 5)}" stroke="#a08a68" stroke-width="0.35" stroke-dasharray="2 1.6"/>`);
  const arrow = (r, up) => { const x = 30 + r * sx + 19, a = up ? h - 14 : 14, b = up ? a - 26 : a + 26, d = up ? 3 : -3; return `<path d="M${f(x)} ${f(a)}V${f(b)}M${f(x - 1.8)} ${f(b + d)}L${f(x)} ${f(b)}L${f(x + 1.8)} ${f(b + d)}" fill="none" stroke="${RED}" stroke-width="0.7"/>`; };
  o.push(arrow(0, true), arrow(1, false), arrow(2, true)); return { w, h, body: o.join('') };
}
export const GAMES = {
  hares: {
    players: 'For two players', board: haresBoard,
    boardNote: 'The three hounds start on the grey points, the hare on the red one.',
    pieces: () => [{ label: 'Three hounds and the hare', d: 28, items: [...repeat(3, disc(28, 'light', 'H', { size: 12, dy: -1.5, weight: 700, sub: 'hound' })), disc(28, 'dark', 'h', { size: 14, dy: -1.5, weight: 700, sub: 'hare' })] }],
    needs: ['Nothing else (or three pale counters and a dark one)'],
    rules: [
      'One player runs the three hounds and the other is the hare. The hounds move first. On a turn, move one piece along a line to the next empty point. Nothing is ever taken.',
      'The hounds go forwards, slanting or straight, or sideways, but never back. The hare goes any way.',
      'The hounds win by hemming the hare in, so that it cannot move.',
      'The hare wins by getting level with the last of the hounds, or past it, so that none is left behind it. It also wins if the hounds make ten moves in a row without one going forwards.',
      'Then change sides. With the best play the hounds always win, in twelve moves or fewer.',
    ],
  },
  dablot: {
    players: 'For two players', board: dablotBoard,
    boardNote: 'The Sámi start on the yellow points and the farmers on the red ones. P marks each prince and K each king.',
    pieces: () => [{ label: 'The Sámi: 28 soldiers', d: 13, items: repeat(28, disc(13, YELLOW, '')) }, { label: 'The Sámi prince (two rings) and king (three)', d: 15, items: [disc(15, PALE, 'P', { size: 7, dy: -1, weight: 700, sub: 'II' }), disc(15, PALE, 'K', { size: 7, dy: -1, weight: 700, sub: 'III' })] }, { label: 'The farmers: 28 tenants', d: 13, items: repeat(28, disc(13, REDS, '')) }, { label: 'The landowner\'s son and the landowner', d: 15, items: [disc(15, BROWN, 'P', { size: 7, dy: -1, weight: 700, sub: 'II' }), disc(15, BROWN, 'K', { size: 7, dy: -1, weight: 700, sub: 'III' })] }],
    needs: ['Nothing else'],
    rules: [
      'The Sámi move first. Every piece moves alike: one step along a line to the next empty point, in any direction.',
      'Take an enemy next to you by jumping over it, along a line, to the empty point just beyond. You may go on jumping with the same piece, in any direction, and stop when you like.',
      'A piece can take only its equals and those below it: a king takes anything, a prince takes princes and soldiers, a soldier takes only soldiers. Nobody is promoted.',
      'If you can take, you must, but you may choose which piece takes and how far it goes. (In the rules of 1921 taking is a choice.)',
      'Take the enemy king to win. For the long game, agree to play until one side has nothing left. A side with no move loses.',
      'Fifty moves each without a capture are a draw.',
    ],
  },
  sahkku: {
    players: 'For two players', board: sahkkuBoard,
    boardNote: 'Stand fifteen men on the lines of the left-hand row and fifteen women on the right. The king stands on the red castle. The arrows are for the player on the left.',
    pieces: () => [{ label: 'Fifteen men (lay a piece face down while it sleeps)', d: 14, items: repeat(15, disc(14, 'light', '')) }, { label: 'Fifteen women', d: 14, items: repeat(15, disc(14, 'dark', '')) }, { label: 'The king', d: 18, items: [disc(18, 'yellow', 'K', { size: 9, weight: 700 })] }],
    needs: ['Three six-sided dice: read 1 as X, 2 as II, 3 as III, 4 as blank, and throw a 5 or 6 again'],
    rules: [
      'Throw three dice and use each on one piece, in any order. X counts one, II two and III three; a blank counts nothing. A die you can use, you must.',
      'A soldier sleeps until an X wakes it and moves it one place. Until then it cannot be moved, or taken.',
      'All soldiers start face down, asleep. They follow the arrows: along their own row, back along the middle, along the enemy\'s row, back along the middle, and so home, round and round. The other player\'s arrows point the opposite way in every row. Soldiers may pass over others.',
      'Land on a woken enemy and you take it. You may not land on a sleeping soldier, or on your own.',
      'Reach the king with a soldier and he serves you, until an enemy soldier reaches him. He moves by the dice, straight in any direction along or across the rows. He takes enemies he lands on, and is never taken.',
      'Take all the enemy\'s soldiers to win. Every district had rules of its own, so agree on yours.',
    ],
  },
};
