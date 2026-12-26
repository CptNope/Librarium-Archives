// Print and play: the games played on points and lines (Morris and its cousins, alquerque, fanorona, bagh-chal,
// Fox and Geese, mū tōrere, Chinese checkers) and on rows of pits (the mancala games).
import * as B from './boards.mjs';
import { disc, repeat, text, f, INK, RED, WASH } from './draw.mjs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = createRequire(import.meta.url)(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'rules.js'));
const start = id => { const g = Object.create(R[id]); g.init(); return g; };
const ghost = (x, y, r, col) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${col}" opacity="0.18"/>`;

// Nine Men's Morris and Morabaraba: three squares, joined at their midpoints (and corners, with diagonals).
function morrisBoard(diagonals) {
  const u = 27, m = 14, c = m + 3 * u, w = 2 * c, P = (x, y) => [c + x * u, c + y * u], segs = [], dots = [];
  for (const k of [1, 2, 3]) {
    const pts = [[-k, -k], [k, -k], [k, k], [-k, k]];
    pts.forEach((p, i) => segs.push([P(...p), P(...pts[(i + 1) % 4])]));
    for (const [x, y] of [[-k, -k], [0, -k], [k, -k], [k, 0], [k, k], [0, k], [-k, k], [-k, 0]]) dots.push(P(x, y));
  }
  segs.push([P(0, -3), P(0, -1)], [P(0, 1), P(0, 3)], [P(-3, 0), P(-1, 0)], [P(1, 0), P(3, 0)]);
  if (diagonals) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) segs.push([P(sx * 3, sy * 3), P(sx, sy)]);
  return B.lines({ w, h: w, segs, dots, r: 2.2 });
}

// Fox and Geese: the cross of 33 points, joined across and up and down; the geese start at the top.
function foxBoard() {
  const sp = 25, m = 15, w = 6 * sp + 2 * m, on = (c, r) => (c >= 2 && c <= 4) || (r >= 2 && r <= 4), P = (c, r) => [m + c * sp, m + r * sp], segs = [], dots = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
    if (!on(c, r)) continue; dots.push(P(c, r));
    if (c < 6 && on(c + 1, r)) segs.push([P(c, r), P(c + 1, r)]);
    if (r < 6 && on(c, r + 1)) segs.push([P(c, r), P(c, r + 1)]);
  }
  const g = start('foxgeese'), ghosts = g.b.map((v, i) => (v ? ghost(...P(i % 7, Math.floor(i / 7)), 8, v === 1 ? RED : INK) : '')).join('');
  return B.lines({ w, h: w, segs, dots, r: 2, extra: ghosts });
}

// Mū tōrere: an eight-pointed star, its points (kewai) joined round the rim and each to the centre (pūtahi).
function mutorereBoard() {
  const c = 90, R0 = 70, P = k => [c + R0 * Math.sin(k * Math.PI / 4), c - R0 * Math.cos(k * Math.PI / 4)], segs = [], o = [];
  for (let k = 0; k < 8; k++) { segs.push([[c, c], P(k)], [P(k), P(k + 1)]); }
  const g = start('mutorere');
  g.b.slice(0, 8).forEach((v, k) => { if (v) o.push(ghost(...P(k), 9, v === 1 ? '#8a6a40' : INK)); });
  return B.lines({ w: 2 * c, h: 2 * c, segs, dots: [...Array.from({ length: 8 }, (_, k) => P(k)), [c, c]], r: 3, extra: o.join('') });
}

// Chinese checkers: the star of 121 holes, its six points tinted; red starts in the near point, blue the far.
function starBoard() {
  const sp = 11.6, cx = 98, cy = 106, o = [];
  const pos = ([x, y, z]) => [cx + (x - y) * sp / 2, cy + z * sp * Math.sqrt(3) / 2];
  const tint = ([x, y, z]) => (z > 4 ? '#e9b9ad' : z < -4 ? '#b9c9e6' : x > 4 || x < -4 || y > 4 || y < -4 ? '#efe2c2' : '#fbf7ee');
  // The two great triangles whose union is the star, a little larger than their corner holes.
  const tri = cs => cs.map(c => { const [x, y] = pos(c); return `${f(cx + (x - cx) * 1.1)},${f(cy + (y - cy) * 1.1)}`; }).join(' ');
  o.push(`<rect x="1" y="1" width="194" height="210" rx="2" fill="${WASH}" stroke="${INK}" stroke-width="0.5"/>`);
  for (const t of [[[-8, 4, 4], [4, -8, 4], [4, 4, -8]], [[8, -4, -4], [-4, 8, -4], [-4, -4, 8]]]) o.push(`<polygon points="${tri(t)}" fill="#f3e6cc" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/>`);
  for (const cell of R.chinese.CELLS) { const [x, y] = pos(cell); o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3.6" fill="${tint(cell)}" stroke="${INK}" stroke-width="0.4"/>`); }
  return { w: 196, h: 212, body: o.join('') };
}

// Rows of pits, with a store at each end when the game keeps one.
function pitBoard({ rows, cols, pit = 22, stores = false, labels }) {
  const m = 10, sw = stores ? pit * 1.1 : 0, w = cols * (pit + 3) + 2 * m + (stores ? 2 * (sw + 4) : 0), h = rows * (pit + 3) + 2 * m, o = [];
  o.push(`<rect x="1" y="1" width="${f(w - 2)}" height="${f(h - 2)}" rx="8" fill="#e8d3ac" stroke="${INK}" stroke-width="0.6"/>`);
  const x0 = m + (stores ? sw + 4 : 0);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) o.push(`<circle cx="${f(x0 + c * (pit + 3) + pit / 2)}" cy="${f(m + r * (pit + 3) + pit / 2)}" r="${pit / 2}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`);
  if (rows === 4) o.push(`<line x1="${m}" y1="${f(h / 2)}" x2="${f(w - m)}" y2="${f(h / 2)}" stroke="#7a5a30" stroke-width="0.5" stroke-dasharray="2 1.5"/>`);
  if (stores) for (const x of [m, w - m - sw]) o.push(`<rect x="${f(x)}" y="${m}" width="${f(sw)}" height="${f(h - 2 * m)}" rx="${f(sw / 2)}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`);
  if (labels) o.push(labels(w, h));
  return { w, h, body: o.join('') };
}


// Adugo: the alquerque square and the jaguar's den, from the rules' own lines (row 0 the dogs' side, at the bottom).
function adugoBoard() {
  const sp = 34, m = 16, w = 4 * sp + 2 * m, h = 6 * sp + 2 * m;
  const at = i => { if (i < 25) { const r = (i / 5) | 0, c = i % 5; return [m + c * sp, m + (6 - r) * sp]; } const [r, c] = [[5, 1], [5, 2], [5, 3], [6, 0], [6, 2], [6, 4]][i - 25]; return [m + c * sp, m + (6 - r) * sp]; };
  const segs = []; for (const l of R.adugo.LINES) for (let k = 0; k + 1 < l.length; k++) segs.push([at(l[k]), at(l[k + 1])]);
  const dots = Array.from({ length: 31 }, (_, i) => at(i));
  const extra = [...Array(15).keys()].filter(i => i !== 12).map(i => ghost(...at(i), 10, '#8a8a8a')).join('') + ghost(...at(12), 13, RED) + text(at(17)[0] + 6, at(17)[1] - 6, 'P', 5) + text(m + 2 * sp, m - 7, 'the den', 4.2);
  return B.lines({ w, h, segs, dots, extra, r: 2.2 });
}
// Toguz Korgool: two rows of nine holes, numbered from each player's left, and the two kazans between them.
function toguzBoard() {
  const pit = 19, gap = 3, m = 10, kz = 13, w = 9 * (pit + gap) + 2 * m, h = 2 * (pit + gap) + 2 * kz + 3 * m + 8, o = [];
  o.push(`<rect x="1" y="1" width="${f(w - 2)}" height="${f(h - 2)}" rx="8" fill="#e8d3ac" stroke="${INK}" stroke-width="0.6"/>`);
  const yTop = m + pit / 2 + 4, yBot = h - m - pit / 2 - 4;
  for (let k = 0; k < 9; k++) {
    const xb = m + k * (pit + gap) + pit / 2, xt = m + (8 - k) * (pit + gap) + pit / 2;
    o.push(`<ellipse cx="${f(xb)}" cy="${f(yBot)}" rx="${pit / 2}" ry="${f(pit / 2 * 1.15)}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`, text(xb, yBot + pit / 2 + 6, String(k + 1), 3.6));
    o.push(`<ellipse cx="${f(xt)}" cy="${f(yTop)}" rx="${pit / 2}" ry="${f(pit / 2 * 1.15)}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`, text(xt, yTop - pit / 2 - 5, String(k + 1), 3.6, { rotate: 180 }));
  }
  for (const [y, who] of [[h / 2 - kz / 2 - 2, 'kazan (top player)'], [h / 2 + kz / 2 + 2, 'kazan (bottom player)']]) o.push(`<rect x="${m + 14}" y="${f(y - kz / 2)}" width="${f(w - 2 * m - 28)}" height="${kz}" rx="${kz / 2}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`, text(w / 2, y, who, 3.4, { fill: '#8a6a40' }));
  return { w, h, body: o.join('') };
}

// Sixteen Soldiers: the square and its two triangles, from the rules' lines (your side at the bottom).
function sholoBoard() {
  const sp = 30, m = 14, w = 4 * sp + 2 * m, h = 8 * sp + 2 * m;
  const den = [[-1, 1], [-1, 2], [-1, 3], [-2, 0], [-2, 2], [-2, 4], [5, 1], [5, 2], [5, 3], [6, 0], [6, 2], [6, 4]];
  const at = i => { const [r, c] = i < 25 ? [(i / 5) | 0, i % 5] : den[i - 25]; return [m + c * sp, m + (6 - r) * sp]; };
  const segs = []; for (const l of R.sholo.LINES) for (let k = 0; k + 1 < l.length; k++) segs.push([at(l[k]), at(l[k + 1])]);
  const dots = Array.from({ length: 37 }, (_, i) => at(i));
  const mine = i => i < 10 || (i >= 25 && i < 31), theirs = i => (i >= 15 && i < 25) || i >= 31;
  const extra = dots.map((d, i) => (mine(i) ? ghost(...d, 9, RED) : theirs(i) ? ghost(...d, 9, '#8a8a8a') : '')).join('');
  return B.lines({ w, h, segs, dots, extra, r: 2 });
}
// Sungka: the boat, seven holes a side and a store at each end.
function sungkaBoard() {
  const pit = 18, gap = 4, m = 8, st = 30, w = 7 * (pit + gap) + 2 * st + 2 * m + 8, h = 2 * (pit + gap) + 2 * m + 10, o = [];
  o.push(`<path d="M ${m} ${h / 2} Q ${m + 10} 2 ${m + 40} 2 L ${w - m - 40} 2 Q ${w - m - 10} 2 ${w - m} ${h / 2} Q ${w - m - 10} ${h - 2} ${w - m - 40} ${h - 2} L ${m + 40} ${h - 2} Q ${m + 10} ${h - 2} ${m} ${h / 2} Z" fill="#e8d3ac" stroke="${INK}" stroke-width="0.6"/>`);
  const x0 = m + st + 6;
  for (let k = 0; k < 7; k++) for (const y of [h / 2 - (pit + gap) / 2, h / 2 + (pit + gap) / 2]) o.push(`<circle cx="${f(x0 + k * (pit + gap) + pit / 2)}" cy="${f(y)}" r="${pit / 2}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`);
  for (const [x, who] of [[m + st / 2 + 4, 'bottom player\'s store'], [w - m - st / 2 - 4, 'top player\'s store']]) o.push(`<ellipse cx="${f(x)}" cy="${f(h / 2)}" rx="${st / 2 - 2}" ry="${f(h / 2 - 8)}" fill="#fbf2de" stroke="#7a5a30" stroke-width="0.6"/>`, text(x, h / 2, who, 2.8, { fill: '#8a6a40' }));
  return { w, h, body: o.join('') };
}

export const GAMES = {
  morris: {
    players: 'For two players',
    board: () => morrisBoard(false),
    boardNote: 'Play on the 24 points. Three in a row along a line is a mill.',
    pieces: () => [{ label: 'Light: 9 men', d: 18, items: repeat(9, disc(18, 'light', '')) }, { label: 'Dark: 9 men', d: 18, items: repeat(9, disc(18, 'dark', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player has nine men, off the board to start. Take turns placing one on any empty point. Light goes first.',
      'Three of your men in a row along a drawn line make a mill. Each new mill lets you remove one of the other player\'s men. Men in a mill are safe unless every one of them is in a mill.',
      'When all the men are placed, take turns moving one of yours along a line to the next empty point. A mill you open and close again counts as new.',
      'When you are down to three men, you may fly: move a man to any empty point.',
      'You lose when you have two men left, or cannot move. A long stretch with no captures is a draw.',
    ],
  },
  morabaraba: {
    players: 'For two players',
    board: () => morrisBoard(true),
    boardNote: 'Twenty-four points, with diagonals joining the corners of the three squares.',
    pieces: () => [{ label: 'Pale cows: 12', d: 17, items: repeat(12, disc(17, 'light', '')) }, { label: 'Dark cows: 12', d: 17, items: repeat(12, disc(17, 'dark', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player has twelve cows. Take turns placing them on empty points, the pale cows first.',
      'Three of your cows in a row along any line, the diagonals included, make a mill. Each new mill lets you shoot one of the other player\'s cows. Cows in a mill are safe unless every one of them is in a mill.',
      'Once every cow is placed, take turns moving one cow along a line to a neighbouring empty point.',
      'A player down to three cows may fly them to any empty point.',
      'You lose when you have two cows left or cannot move. If both sides are down to three and no cow is shot in ten moves each, the game is drawn.',
    ],
  },
  alquerque: {
    players: 'For two players',
    board: () => { const L = B.lattice({ cols: 5, rows: 5, sp: 40, m: 14, diag: (c, r) => (c + r) % 2 === 0, dotR: 2.2 }), g = start('alquerque'); return { ...L, body: L.body + g.b.map((v, i) => (v ? ghost(...L.P(i % 5, 4 - Math.floor(i / 5)), 12, v === 1 ? INK : '#8a6a40') : '')).join('') }; },
    boardNote: 'Twelve each, as the pale circles show; the centre point starts empty.',
    pieces: () => [{ label: 'Dark: 12', d: 22, items: repeat(12, disc(22, 'dark', '')) }, { label: 'Light: 12', d: 22, items: repeat(12, disc(22, 'light', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player sets twelve pieces as the board shows: the two rows nearest them and the two points to their right of the centre. The centre is empty. Dark moves first.',
      'A piece moves along a line to the next point, if it is empty. Pieces never move backwards, and a piece that reaches the far row may only move again to capture.',
      'Capture by jumping along a line over an enemy piece to the empty point beyond, in any direction. Keep jumping while you can. If you can capture, you must.',
      'You win when the other side has no pieces left, or none that can move.',
    ],
  },
  fanorona: {
    players: 'For two players',
    board: () => { const L = B.lattice({ cols: 9, rows: 5, sp: 22, m: 12, diag: (c, r) => (c + r) % 2 === 0, dotR: 1.8 }), g = start('fanorona'); return { ...L, body: L.body + g.b.map((v, i) => (v ? ghost(...L.P(i % 9, 4 - Math.floor(i / 9)), 7.5, v === 1 ? '#8a6a40' : INK) : '')).join('') }; },
    boardNote: 'Twenty-two stones each fill the board but for the centre point, as the pale circles show.',
    pieces: () => [{ label: 'White: 22 stones', d: 16, items: repeat(22, disc(16, 'light', '')) }, { label: 'Black: 22 stones', d: 16, items: repeat(22, disc(16, 'dark', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Fill every point but the centre: each player\'s two near rows, and the middle row alternating as the board shows. White moves first.',
      'A stone moves one step along a line to an empty point.',
      'Capture by approach: step up to an enemy stone in the direction you are moving. Or by withdrawal: step directly away from an enemy stone next to you. Either way the whole unbroken line of enemy stones beyond is taken. When one step could do either, choose which line to take.',
      'Capturing is compulsory. After a capture the same stone may capture again, but never back onto a point it visited this turn, and never twice in the same direction. You may stop whenever you like.',
      'Take every enemy stone to win. Twenty moves each with no capture is a draw.',
    ],
  },
  baghchal: {
    players: 'For two players',
    board: () => { const L = B.lattice({ cols: 5, rows: 5, sp: 40, m: 14, diag: (c, r) => (c + r) % 2 === 0, dotR: 2.2 }); return { ...L, body: L.body + [[0, 0], [4, 0], [0, 4], [4, 4]].map(p => ghost(...L.P(...p), 12, RED)).join('') }; },
    boardNote: 'The tigers start on the four corners; the goats wait off the board.',
    pieces: () => [{ label: 'Tigers: 4', d: 24, items: repeat(4, disc(24, 'yellow', 'T', { size: 11, dy: -1.5, weight: 700, sub: 'tiger' })) }, { label: 'Goats: 20', d: 20, items: repeat(20, disc(20, 'light', '', { sub: 'goat' })) }],
    needs: ['Nothing else'],
    rules: [
      'One player leads the four tigers, set on the corners; the other the twenty goats, off the board. The goats move first.',
      'Pieces move along a line to the next empty point. Diagonal lines run only through some points.',
      'While goats remain off the board, each goat turn places one on any empty point; goats may not move until all twenty are down. Tigers move from the start.',
      'A tiger captures by jumping along a line over a goat next to it, to the empty point beyond. Capturing is never compulsory, and only one goat is taken a turn. Goats never capture.',
      'The tigers win by taking five goats. The goats win by leaving no tiger a move. Once all goats are placed, no move may bring back a position seen before.',
    ],
  },
  foxgeese: {
    players: 'For two players',
    board: foxBoard,
    boardNote: 'Thirteen geese start at the top, as the pale circles show; the fox in the centre.',
    pieces: () => [{ label: 'The fox', d: 20, items: [disc(20, 'red', '', { sub: 'fox' })] }, { label: 'Geese: 13', d: 20, items: repeat(13, disc(20, 'light', '', { sub: 'goose' })) }],
    needs: ['Nothing else'],
    rules: [
      'One player is the fox, the other has thirteen geese, set as the board shows. The geese move first.',
      'Each turn, move one piece along a line, across or up and down, to the next empty point. The fox may go any way; geese may go forward (towards the far side) or sideways, never back.',
      'The fox captures by jumping a goose to the empty point just beyond it, and may keep jumping in one turn. Geese cannot capture.',
      'The geese win by penning the fox in so it cannot move. The fox wins by thinning the flock to six geese or fewer, or by leaving the geese with no move.',
      'House rule: if the geese go twenty moves without moving forward or losing a goose, the fox slips away and wins.',
    ],
  },
  mutorere: {
    players: 'For two players',
    board: mutorereBoard,
    boardNote: 'Eight points on the star (kewai) and the centre (pūtahi). Each side starts on four neighbouring points; the centre is empty.',
    pieces: () => [{ label: 'Light: 4 men', d: 24, items: repeat(4, disc(24, 'light', '')) }, { label: 'Dark: 4 men', d: 24, items: repeat(4, disc(24, 'dark', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player sets four men on four neighbouring points of the star. The centre starts empty. Light moves first.',
      'There is always exactly one empty point, and every move fills it. A man on a point may move to the next point round the rim, or into the centre. A man in the centre may move out to the empty point.',
      'A man may move into the centre only if it stands next to one of the other side\'s men.',
      'Block the other side so it has no move, and you win. With perfect play mū tōrere is a draw: thirty moves each without a result is a draw.',
    ],
  },
  chinese: {
    players: 'For two players (or up to six)',
    board: starBoard,
    boardNote: 'Two players start in opposite points of the star: red in the one nearest them, blue across. Three, four or six players use the other points too.',
    pieces: () => ['red', 'blue', 'green', 'yellow', 'dark', 'light'].map(s => ({ label: `${s[0].toUpperCase() + s.slice(1)}: 10 marbles`, d: 9, items: repeat(10, disc(9, s, '')) })),
    needs: ['Nothing else (six sets are printed, for up to six players)'],
    rules: [
      'Each player fills one point of the star with ten marbles; with two players, opposite points. Red moves first.',
      'A marble steps to an empty hole next to it, in any of six directions.',
      'Or it hops: over one marble next to it, of either colour, into the empty hole just beyond. Nothing is captured, and it may keep hopping in the same turn, as far as the chain goes. A move is a step or a chain of hops, never both.',
      'Move all ten marbles into the point opposite your own. If the far point is full and at least one marble in it is yours, you win too, so no one can block by staying at home.',
    ],
  },
  oware: {
    players: 'For two players',
    board: () => pitBoard({ rows: 2, cols: 6, pit: 26, stores: true }),
    boardNote: 'Each player owns the row of six pits nearest them. The end pits hold each player\'s captured seeds.',
    needs: ['48 seeds, beans or pebbles'],
    rules: [
      'Put four seeds in each of the twelve pits. Each player owns the six pits nearest them.',
      'On your turn, take every seed from one of your pits and sow them one at a time into the following pits, counterclockwise, round both rows. If a pit holds 12 or more seeds, skip the pit you emptied as you go round.',
      'If your last seed lands in one of the other player\'s pits and makes 2 or 3, capture them, along with any unbroken run of 2s and 3s just before it on that side.',
      'A move that would capture every seed on the other side captures nothing.',
      'If the other side is empty you must sow into it if you can. If you cannot, the game ends and you keep the seeds on your side.',
      'The first to capture 25 seeds wins.',
    ],
  },
  kalah: {
    players: 'For two players',
    board: () => pitBoard({ rows: 2, cols: 6, pit: 24, stores: true }),
    boardNote: 'Each player owns the six pits nearest them and the store (kalah) on their right.',
    needs: ['48 seeds, beans or pebbles (72 for six a pit)'],
    rules: [
      'Put four seeds in each pit (three or six for a shorter or longer game). Your store is the one on your right.',
      'Take all the seeds from one of your pits and sow them one by one, counterclockwise, into the following pits and your own store, but never the other player\'s store.',
      'If your last seed falls in your store, you move again.',
      'If it falls in an empty pit on your side and the pit opposite has seeds, you capture both: that seed and everything opposite go into your store.',
      'When one side\'s pits are all empty, the game ends and the other side puts its remaining seeds in its own store. The fuller store wins.',
    ],
  },
  adugo: {
    players: 'For two players',
    board: adugoBoard,
    boardNote: 'The dogs start on the fourteen grey points, the jaguar on the red one; the den is the triangle at the top. The point marked P is for the puma of Komikan.',
    pieces: () => [{ label: 'The jaguar', d: 24, items: [disc(24, 'yellow', 'J', { size: 11, dy: -1.5, weight: 700, sub: 'jaguar' })] }, { label: 'Dogs: 14', d: 20, items: repeat(14, disc(20, 'light', '', { sub: 'dog' })) }],
    needs: ['Nothing else (or fourteen pale pebbles and one dark stone)'],
    rules: [
      'One player has the jaguar, in the middle of the square; the other the fourteen dogs, on the half of the square away from the den. The jaguar moves first.',
      'Pieces move along a line to the next empty point, the den\'s lines included. Diagonals run only through some points.',
      'The jaguar takes a dog by jumping over it along a line to the empty point just beyond, and may go on jumping, taking a dog each time, as long as it can. Taking is never compulsory. Dogs never take.',
      'The jaguar wins by taking five dogs. The dogs win by hemming the jaguar in so it cannot move.',
      'Komikan, the Mapuche game: use the jaguar as a puma, starting on P, and twelve dogs, leaving the two points on either side of the middle empty. The rest is the same.',
    ],
  },
  sholo: {
    players: 'For two players',
    board: sholoBoard,
    boardNote: 'Each player\'s sixteen soldiers start on the marked points of their own half and triangle (red for the bottom player, grey for the top); the middle row starts empty.',
    pieces: () => [{ label: 'Soldiers: 16', d: 18, items: repeat(16, disc(18, 'red', '')) }, { label: 'Soldiers: 16', d: 18, items: repeat(16, disc(18, 'light', '')) }],
    needs: ['Nothing else (or sixteen stones of each of two kinds)'],
    rules: [
      'Each player sets out sixteen soldiers on the two rows of the square nearest them and on their triangle. The middle row starts empty. Decide who moves first.',
      'On your turn, move one soldier along a line to the next empty point, in any direction.',
      'Or take: jump an enemy soldier next to yours, along a line, to the empty point just beyond, and remove it. You may go on jumping with the same soldier, taking another each time, and stop when you like. Taking is never compulsory. A turn is a move or a take, not both.',
      'Take all of the other player\'s soldiers to win.',
    ],
  },
  sungka: {
    players: 'For two players',
    board: sungkaBoard,
    boardNote: 'Each player owns the seven holes nearest them and the store at their left.',
    needs: ['98 small shells, pebbles or seeds'],
    rules: [
      'Put seven shells in each of the fourteen holes. Each player owns the seven holes nearest them and the store at their left. Both players begin at once: each scoops a hole of their own and you sow together, and whoever finishes first moves next. Then take turns.',
      'Take all the shells from one of your holes and sow them one at a time clockwise: along your row toward your store, into your store, along the other player\'s row, and round again, skipping their store.',
      'If the last shell falls in your store, move again. If it falls in a hole that already held shells, on either side, pick them all up and sow on. If it falls in an empty hole of yours, take it and the shells in the hole opposite into your store; your turn ends. If it falls in an empty hole of the other player\'s, your turn ends.',
      'When either player has no shells left in their holes, the round ends, and the shells still in holes go to the store of the side they are on. The most shells wins.',
      'For a longer game, refill your holes from your store, seven to a hole from your left; a hole you cannot fill is burnt and skipped from then on. Play rounds until one player cannot fill a single hole.',
    ],
  },
  toguz: {
    players: 'For two players',
    board: toguzBoard,
    boardNote: 'Each player owns the row of nine holes nearest them, numbered from their own left, and the nearer kazan.',
    needs: ['162 small stones, beans or seeds', 'A marker for each player, to show a tuzdyk'],
    rules: [
      'Put nine stones in each of the eighteen holes. Each player owns the nine holes nearest them, numbered 1 to 9 from their own left, and the nearer kazan, where taken stones are kept.',
      'On your turn take all the stones from one of your holes and sow them one at a time, anticlockwise, round both rows. The first stone goes back into the hole you emptied; if it held a single stone, that stone goes into the next hole.',
      'If your last stone lands in one of the other player\'s holes and makes an even number there, take them all into your kazan.',
      'If it lands in one of the other player\'s holes and makes exactly three, you may make it your tuzdyk: take the three and mark the hole. Every stone sown into it from then on is yours. Each player makes only one; never in the other player\'s ninth hole, nor in the hole numbered the same as the other player\'s tuzdyk.',
      'When the player to move has no stones to sow, the game ends and the stones left go to the side they are on. More than 81 stones wins; 81 each is a draw.',
    ],
  },
  bao: {
    players: 'For two players',
    board: () => pitBoard({ rows: 4, cols: 8, pit: 21 }),
    boardNote: 'Each player owns the two rows nearest them. The inner rows face each other across the dashed line; the end pits of your inner row are its kichwa.',
    needs: ['64 seeds, beans or pebbles'],
    rules: [
      'Bao la kujifunza, the learners\' bao. Each player owns the sixteen pits of the two rows nearest them, sown round as a loop, never into the other side. Every pit starts with two seeds.',
      'On your turn pick up all the seeds of one of your pits holding two or more, and sow them one by one into the following pits of your loop, in either direction.',
      'Capture: if your last seed lands in an occupied pit of your inner row, and the other player\'s pit opposite has seeds, take them. Sow them into your own pits starting from an end of your inner row (a kichwa): the nearer end if the capture was in one of the two pits at either end, otherwise the end that keeps your direction. If you can capture, you must.',
      'If your last seed lands in any other occupied pit, pick up everything there and keep sowing. The turn ends when a last seed falls into an empty pit. A turn that does not start with a capture captures nothing, and must start from your inner row if it can.',
      'You lose if your inner row is empty, or if you cannot move.',
    ],
  },
};
