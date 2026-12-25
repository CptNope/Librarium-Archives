// Print and play: the games on boards of squares or points (the chess family, draughts, tafl, go and the rest).
import * as B from './boards.mjs';
import { disc, tile, repeat, text, f, INK, RED, SIDE } from './draw.mjs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = createRequire(import.meta.url)(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'rules.js'));
const start = id => { const g = Object.create(R[id]); g.init(); return g; };
const CJK = '"Noto Serif CJK TC", "Noto Serif CJK SC", "Noto Serif CJK JP", "IPAGothic", serif';
const CJK_KR = '"Noto Serif CJK KR", "Noto Serif CJK SC", serif';
const CJK_JP = '"Noto Serif CJK JP", "IPAGothic", "Noto Serif CJK SC", serif';

// The chess glyphs, by the engines' piece numbers (1 king, 2 queen or its ancestor, 3 bishop or alfil, 4 knight, 5 rook, 6 pawn).
const GLYPH = ['', '♚', '♛', '♝', '♞', '♜', '♟'];
// A chess-family board's ghosts, from an engine whose b runs a1, b1 ... upwards (row 0 at the bottom).
const ghostsOf = (b, cols, rows, sign) => {
  const out = [];
  for (let i = 0; i < cols * rows; i++) { const v = b[i]; if (!v) continue; const g = sign(v); if (g) out.push([i % cols, rows - 1 - Math.floor(i / cols), ...g]); }
  return out;
};
const sideCol = { light: '#6b5a48', dark: INK, red: RED, blue: '#24407e', green: '#2f6b2a', yellow: '#9a7a10' };
// An army of counters: [glyph, name, count] each.
const army = (d, side, label, list, opts = {}) => ({
  label: `${label}: ${list.map(([, n, k]) => `${k} ${n}`).join(', ')}`, d,
  items: list.flatMap(([g, n, k]) => repeat(k, disc(d, side, g, { size: d * (opts.size || 0.55), dy: d * 0.02, sub: opts.names ? n.replace(/s$/, '') : null, family: opts.family }))),
});
const two = (d, list, names = ['White', 'Black'], sides = ['light', 'dark'], opts) => sides.map((s, k) => army(d, s, names[k], list, opts));

const CHESS_NOTE = 'Set the board with a light square in each player\'s right-hand corner. The pale signs show where each piece starts.';
const chessGhosts = id => ghostsOf(start(id).b, 8, 8, v => [GLYPH[v & 7], v >= 8 ? INK : '#8a6a40']);

export const GAMES = {
  shatranj: {
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, ghosts: chessGhosts('shatranj') }),
    boardNote: 'Shatranj boards were not chequered: every square is the same. The pale signs show where each piece starts.',
    pieces: () => two(18, [['♚', 'shah (king)', 1], ['♛', 'firzan', 1], ['♜', 'rukhs', 2], ['♝', 'alfils', 2], ['♞', 'faras (knights)', 2], ['♟', 'baidaqs (pawns)', 8]], ['White', 'Black'], ['light', 'dark'], { names: false }),
    needs: ['Nothing else'],
    rules: [
      'Set up as for modern chess: rukhs in the corners, then the faras, then the alfils; the firzan beside the shah, White\'s firzan on d1 and shah on e1, Black\'s facing them. White moves first.',
      'The shah (king) moves one square any way. The rukh moves any distance along a row or column, and the faras jumps in an L, as the rook and knight do today.',
      'The firzan, ancestor of the queen, steps one square diagonally. The alfil, ancestor of the bishop, jumps exactly two squares diagonally, over anything between.',
      'The baidaq (pawn) steps one square forward and takes one square diagonally forward. It never moves two at once. On the far row it becomes a firzan.',
      'Take a piece by moving onto it. A shah under attack must be saved at once. Win by checkmate (shah mat), by stalemating the other side, or by taking everything but its shah, unless it can strip yours bare on the very next move.',
      'There is no castling. A long stretch with no capture or pawn move is a draw.',
    ],
  },
  chaturanga: {
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, ghosts: chessGhosts('chaturanga'), marks: (c, r, x, y, s) => ([0, 3, 4, 7].includes(c) && [0, 3, 4, 7].includes(r) ? B.cross(x, y, s) : '') }),
    boardNote: 'The ashtapada, the old Indian board of eight by eight with its marked squares. The marks play no part in the game. The pale signs show where each piece starts.',
    pieces: () => two(18, [['♚', 'raja (king)', 1], ['♛', 'mantri (counsellor)', 1], ['♜', 'rathas (chariots)', 2], ['♝', 'gajas (elephants)', 2], ['♞', 'ashvas (horses)', 2], ['♟', 'padatis (foot soldiers)', 8]], ['White', 'Black']),
    needs: ['Nothing else'],
    rules: [
      'A modern reconstruction: no rules survive from chaturanga\'s own time, so it is played as H. J. R. Murray did, with the rules of its Persian successor, shatranj.',
      'Set up as for chess, rathas in the corners, then ashvas, then gajas, with the mantri and the raja in the middle, as the pale signs show. White moves first.',
      'The raja moves one square any way, the ratha like a rook, the ashva like a knight. The mantri steps one square diagonally. The gaja jumps exactly two squares diagonally, over anything between.',
      'The padati steps one square forward and takes one square diagonally forward, never two at once. On the far row it becomes a mantri.',
      'Win by checkmate, by stalemating the other side, or by taking everything but its raja, unless it can strip yours bare on the very next move. There is no castling. A long stretch with no capture or padati move is a draw.',
    ],
  },
  lewis: {
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, color: B.chequer(), ghosts: chessGhosts('lewischess') }),
    boardNote: CHESS_NOTE,
    pieces: () => two(18, [['♚', 'king', 1], ['♛', 'queen (fers)', 1], ['♜', 'rooks', 2], ['♝', 'bishops (alfins)', 2], ['♞', 'knights', 2], ['♟', 'pawns', 8]]),
    needs: ['Nothing else'],
    rules: [
      'A modern reconstruction of chess as Europe played it around 1200, when the Lewis chessmen were carved, after H. J. R. Murray. Set up as for modern chess. White moves first.',
      'The king moves one square any way. The rook and the knight move as they do today.',
      'The queen, still the old fers or counsellor, steps one square diagonally. The bishop, the alfin, jumps exactly two squares diagonally, over anything between.',
      'The pawn steps one square forward and takes one square diagonally forward, never two at once. On the far row it becomes a queen.',
      'Only checkmate wins. Stalemate, a long stretch with no capture or pawn move, or two bare kings is a draw. There is no castling.',
    ],
  },
  makruk: {
    source: 'Makruk as played in Thailand today, with its counting rules.',
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, ghosts: ghostsOf(start('makruk').b, 8, 8, v => [GLYPH[v & 7], v >= 8 ? INK : '#8a6a40']) }),
    boardNote: 'Makruk boards are not chequered. The pale signs show the start: note the bia (pawns) on the third row, and the khun (king) to the left of the met.',
    pieces: () => two(18, [['♚', 'khun (king)', 1], ['♛', 'met', 1], ['♜', 'rueas (boats)', 2], ['♝', 'khons', 2], ['♞', 'mas (horses)', 2], ['♟', 'bias (cowries)', 8]]),
    needs: ['Nothing else'],
    rules: [
      'Set up as the pale signs show: rueas in the corners, mas, khons, and the khun and met in the middle (each khun facing the other\'s met), with the bias on the third row. White moves first.',
      'Khun: one square any way. Ruea: any distance along a row or column, like a rook. Ma: like a knight. Khon: one square diagonally, or one straight forward. Met: one square diagonally.',
      'Bia: one square forward, taking one square diagonally forward, with no double step. A bia reaching the sixth row turns over (flip the counter, or mark it) and moves like a met.',
      'Checkmate wins. There is no castling, and stalemate is a draw.',
      'Counting: when no unpromoted bia is left, the side behind may count, and mate must come within 64 moves. When a side is down to its khun alone, the other must mate within a limit set by its pieces (8 moves with two rueas, 16 with one, 22 with two khons, 32 with two mas, 44 with one khon, 64 otherwise), counting on from the number of pieces on the board. Otherwise the game is drawn.',
    ],
  },
  courier: {
    players: 'For two players',
    board: () => {
      const g = start('courier'), N = R.courier.NAME, sign = { king: '♚', queen: '♛', bishop: '♝', courier: 'C', schleich: 'S', sage: 'M', knight: '♞', rook: '♜', pawn: '♟' };
      return B.grid({ cols: 12, rows: 8, sq: 15, color: B.chequer(), ghostSize: 0.6, ghosts: ghostsOf(g.b, 12, 8, v => [sign[N[v & 15]], v >= 16 ? INK : '#8a6a40']) });
    },
    boardNote: 'Twelve files: a light square in each player\'s right-hand corner. The pale signs show the start, with the old opening leaps already made (the rook pawns, the queen\'s pawn and the queen two squares forward). C is the courier, M the sage (Mann) and S the schleich.',
    pieces: () => two(15, [['♚', 'king', 1], ['♛', 'queen (fers)', 1], ['C', 'couriers', 2], ['♝', 'bishops (alfils)', 2], ['M', 'sage (Mann)', 1], ['S', 'schleich (fool)', 1], ['♞', 'knights', 2], ['♜', 'rooks', 2], ['♟', 'pawns', 12]], ['White', 'Black'], ['light', 'dark'], { size: 0.55 }),
    needs: ['Nothing else'],
    rules: [
      'Set up as the pale signs show, on a board of twelve files. White moves first.',
      'The king moves one square any way; the rook and knight as in modern chess. The courier, the piece the game is named for, runs any distance diagonally, like a modern bishop.',
      'The queen (fers) steps one square diagonally. The bishop (alfil) jumps exactly two squares diagonally. The sage (Mann) moves like a king but is not royal. The schleich (fool) steps one square straight.',
      'Pawns step one square forward and take one square diagonally forward, never two at once. On the far row a pawn becomes a queen.',
      'Checkmate wins. There is no castling. Stalemate, two bare kings, or a long stretch with no capture or pawn move is a draw.',
    ],
  },
  fourseasons: {
    players: 'For four players (or two, each with two armies)',
    board: () => {
      const g = start('fourseasons'), side = ['red', 'dark', 'light', 'green'], sign = ['', '♚', '♜', '♞', '♝', '♟', 'G'];
      return B.grid({ cols: 8, rows: 8, sq: 22, color: B.chequer('#f3ead8', '#d8c3a0'), ghosts: ghostsOf(Object.values(g.b), 8, 8, v => [sign[v & 7], sideCol[side[v >> 5]]]) });
    },
    boardNote: 'An army in each corner: Red (summer) at a1, Black (autumn) at h1, White (winter) at h8, Green (spring) at a8. The pale signs show the start.',
    pieces: () => [['red', 'Red, summer'], ['dark', 'Black, autumn'], ['light', 'White, winter'], ['green', 'Green, spring']].map(([s, n]) => army(16, s, n, [['♚', 'king', 1], ['♜', 'rook', 1], ['♞', 'knight', 1], ['♝', 'alfil', 1], ['♟', 'pawns', 4], ['G', 'generals (for promoted pawns)', 2]])),
    needs: ['Nothing else'],
    rules: [
      'Four armies, one in each corner, each playing for itself. Green (spring) moves first, then play goes round: Red (summer), Black (autumn), White (winter).',
      'The king, rook and knight move as in chess. The alfil jumps exactly two squares diagonally, over anything between. Pawns step one square straight ahead, never two, and take one square diagonally ahead. Two of each army\'s pawns march up or down the board, two across it, away from their corner.',
      'A pawn that reaches the edge of the board becomes a general (swap in a G counter), which moves one square diagonally.',
      'You may not leave your king in check from any army.',
      'A player who is checkmated is out: the king is removed and the whole army passes to the player who gave the mate. A player who is not in check but cannot move is stalemated, and the whole army is removed. Taking a king counts as a mate.',
      'The last player left wins. After 60 rounds, the strongest army still in play wins: rook 5, knight 3, general 2, alfil 1½, pawn 1.',
    ],
  },
  chaturaji: {
    players: 'For four players (or two, each with two armies)',
    board: () => {
      const g = start('chaturaji'), side = ['yellow', 'dark', 'red', 'green'], sign = ['', '♚', '♜', '♞', '♝', '♟'];
      return B.grid({ cols: 8, rows: 8, sq: 22, color: B.chequer('#f3ead8', '#d8c3a0'), ghosts: ghostsOf(Object.values(g.b), 8, 8, v => [sign[v & 7], sideCol[side[v >> 3]]]) });
    },
    boardNote: 'Four armies of eight. The pale signs show where each starts: ♜ is the elephant (it moves like a rook), ♝ the boat.',
    pieces: () => [['yellow', 'Yellow'], ['dark', 'Black'], ['red', 'Red'], ['green', 'Green']].map(([s, n]) => army(16, s, n, [['♚', 'king', 1], ['♜', 'elephant', 1], ['♞', 'horse', 1], ['♝', 'boat', 1], ['♟', 'pawns', 4]], { names: true })),
    needs: ['Two six-sided dice', 'A pencil and paper for the score'],
    rules: [
      'Four armies, each for itself; with two players, each takes two armies sitting opposite. Play passes clockwise.',
      'Throw two dice. Each die lets one piece of its kind move once: 1 or 5 the king or a pawn, 2 the boat, 3 the horse, 4 or 6 the elephant. Use the dice in either order, use one, or use neither.',
      'The king moves one square any way, the elephant like a rook, the horse like a knight, and the boat jumps exactly two squares diagonally. Pawns step one square forward, away from their own side, and take one square diagonally forward. There is no check: kings are taken like any other piece.',
      'A pawn that reaches the far edge becomes the piece that began on its line (boat, horse or elephant), but only if that army has lost one. Otherwise it stays a pawn.',
      'If a boat\'s move makes a square of four boats, its owner takes the other three.',
      'Every capture scores: king 5, elephant 4, horse 3, boat 2, pawn 1. A player who loses the king is out, and the rest of that army stays on the board to be taken.',
      'Take all three other kings to win: that is chaturaji. After 30 rounds, the highest score among the kings still standing wins.',
    ],
  },
  draughts: {
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, color: B.chequer('#f3ead8', '#7a4a2a'), labels: false }),
    boardNote: 'Set the board with a dark square in each player\'s left-hand corner. Pieces stand on the dark squares only, filling the three rows nearest each player.',
    pieces: () => [{ label: 'Dark: 12 men', d: 18, items: repeat(12, disc(18, 'dark', '')) }, { label: 'Light: 12 men', d: 18, items: repeat(12, disc(18, 'light', '')) },
      { label: 'Crowns: 4 each, to stack on a man that becomes a king', d: 18, items: [...repeat(4, disc(18, 'dark', '♛', { size: 9 })), ...repeat(4, disc(18, 'light', '♛', { size: 9 }))] }],
    needs: ['Nothing else'],
    rules: [
      'Each player sets twelve men on the dark squares of the three rows nearest them. Dark moves first.',
      'A man moves one square diagonally forward, onto an empty dark square.',
      'Capture by jumping an enemy piece diagonally into the empty square just beyond it; the jumped piece is removed. If you can capture, you must, and you keep jumping with the same piece while you can.',
      'A man that reaches the far row is crowned a king: put a crown on it. Kings move and capture diagonally backwards as well as forwards, one square at a time.',
      'You win when the other side has no pieces left, or no legal move. A long stretch with no capture and no move by an uncrowned man is a draw.',
    ],
  },
  idraughts: {
    players: 'For two players',
    board: () => {
      let n = 0;
      return B.grid({ cols: 10, rows: 10, sq: 18, color: B.chequer('#f3ead8', '#7a4a2a'), labels: false,
        marks: (c, r, x, y, s) => ((c + r) % 2 ? text(x + s * 0.2, y + s * 0.18, String(++n), 2.6, { fill: '#e8d6b4', anchor: 'start' }) : '') });
    },
    boardNote: 'The squares are numbered 1 to 50 as players record games. Square 1 is in the corner of the row farthest from White.',
    pieces: () => [{ label: 'White: 20 men', d: 15, items: repeat(20, disc(15, 'light', '')) }, { label: 'Black: 20 men', d: 15, items: repeat(20, disc(15, 'dark', '')) },
      { label: 'Crowns: 4 each, to stack on a man that becomes a king', d: 15, items: [...repeat(4, disc(15, 'light', '♛', { size: 8 })), ...repeat(4, disc(15, 'dark', '♛', { size: 8 }))] }],
    needs: ['Nothing else'],
    rules: [
      'Each side sets its twenty men on the dark squares of the four rows nearest it (White on 31 to 50, Black on 1 to 20). White moves first.',
      'A man steps one square diagonally forward. It captures by jumping an enemy piece next to it into the empty square beyond, forwards or backwards, and keeps jumping while it can.',
      'Capturing is compulsory, and you must take the largest number of pieces you can. Pieces taken are lifted only when the move is over, and none may be jumped twice.',
      'A man that ends its move on the far row becomes a king: crown it. Kings fly: they move any distance diagonally, and capture an enemy piece at any distance along a diagonal, landing on any empty square beyond it.',
      'You win when the other side has no pieces or no legal move. Twenty-five moves each with only kings moving and nothing taken is a draw.',
    ],
  },
  reversi: {
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, color: () => '#3f7a4a', line: '#1f3a24',
      marks: (c, r, x, y, s) => ([2, 6].includes(c) && [2, 6].includes(r) ? `<circle cx="${x}" cy="${y}" r="1.2" fill="#1f3a24"/>` : '') }),
    boardNote: 'Start with four discs in the middle: two of each colour, set diagonally.',
    pieces: () => [{ label: '64 two-sided discs: cut out each pair, fold along the middle line and glue the halves together', w: 40, h: 20, items: repeat(64, `<g>${disc(20, 'dark', '')}<g transform="translate(20 0)">${disc(20, 'light', '')}</g><line x1="20" y1="3" x2="20" y2="17" stroke="#9a8a76" stroke-width="0.2"/></g>`) }],
    needs: ['Glue or tape for the discs; or 64 coins, heads for dark and tails for light'],
    rules: [
      'Start with two dark and two light discs on the four middle squares, each colour on a diagonal. Dark moves first.',
      'Place a disc so that it traps a straight line of the other colour\'s discs, across, up or down, or diagonally, between your new disc and one of yours already on the board. Every trapped disc is turned over to your colour.',
      'A move must turn at least one disc. If you cannot move, you pass.',
      'The game ends when neither player can move. Whoever has more discs showing wins.',
    ],
  },
  latrunculi: {
    players: 'For two players',
    board: () => B.grid({ cols: 8, rows: 8, sq: 22, color: () => '#efe4cc', labels: false }),
    boardNote: 'Roman boards were simply ruled grids, scratched into stone. This one is eight by eight.',
    pieces: () => [{ label: 'Blue glass: 20 counters', d: 17, items: repeat(20, disc(17, 'blue', '')) }, { label: 'White glass: 20 counters', d: 17, items: repeat(20, disc(17, 'light', '')) }],
    needs: ['Nothing else'],
    rules: [
      'A modern reconstruction: Roman writers describe the board and the trapping of counters but not the full rules. These are the "Piso" rules of the Locus Ludi project at the University of Fribourg.',
      'Each player has twenty counters. Take turns placing them one at a time on any empty square, Blue first. Nothing is captured while placing.',
      'Then take turns moving one counter one square up, down or sideways onto an empty square. A counter may not step straight back to the square it just left.',
      'Trap an enemy counter between the counter you move and another of yours, along a row or column, and it is taken. A counter in a corner is trapped by counters on the two squares beside it. One move can take several. You may move between two enemy counters safely.',
      'The game ends when a player is down to one counter or cannot move; whoever has taken more counters wins. If 30 moves each go by with no capture, the game ends there.',
    ],
  },
  konane: {
    players: 'For two players',
    board: () => B.lattice({ cols: 8, rows: 8, sp: 22, m: 13, dotR: 4.4 }),
    boardNote: 'Play on the points. At the start every point is filled, black and white in turn, like a chequerboard.',
    pieces: () => [{ label: 'Lava (black): 32 stones', d: 17, items: repeat(32, disc(17, 'dark', '')) }, { label: 'Coral (white): 32 stones', d: 17, items: repeat(32, disc(17, 'light', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Fill every point, black and white alternating like a chequerboard. Black (lava) begins by lifting one of its stones from the centre or a corner; White (coral) then lifts one of its stones next to the gap.',
      'After that every move is a capture: jump one of your stones over a neighbouring enemy stone, along a row or column, into the empty point beyond. The jumped stone is removed. There are no diagonal moves.',
      'You may keep jumping in the same direction while there is a stone to jump and an empty point beyond, and stop whenever you like.',
      'The first player who cannot capture loses. There are no draws.',
    ],
  },
  surakarta: {
    players: 'For two players',
    board: () => {
      // The grid of 6 by 6 points, and the two circuits: the inner lines and their small corner loops in red, the
      // outer lines and their large loops in green.
      const sp = 22, m = 2 * sp + 10, n = 6, W = (n - 1) * sp + 2 * m, P = (c, r) => [m + c * sp, m + r * sp], o = [];
      o.push(`<rect x="1" y="1" width="${f(W - 2)}" height="${f(W - 2)}" rx="2" fill="#f3e6cc" stroke="${INK}" stroke-width="0.5"/>`);
      for (let k = 0; k < n; k++) o.push(`<line x1="${f(P(0, k)[0])}" y1="${f(P(0, k)[1])}" x2="${f(P(5, k)[0])}" y2="${f(P(5, k)[1])}" stroke="${INK}" stroke-width="0.5"/>`, `<line x1="${f(P(k, 0)[0])}" y1="${f(P(k, 0)[1])}" x2="${f(P(k, 5)[0])}" y2="${f(P(k, 5)[1])}" stroke="${INK}" stroke-width="0.5"/>`);
      [[1, '#b0302a'], [2, '#2f7a4c']].forEach(([a, col]) => {
        const z = 5 - a, st = `fill="none" stroke="${col}" stroke-width="1.6"`;
        for (const k of [a, z]) o.push(`<line x1="${f(P(0, k)[0])}" y1="${f(P(0, k)[1])}" x2="${f(P(5, k)[0])}" y2="${f(P(5, k)[1])}" ${st}/>`, `<line x1="${f(P(k, 0)[0])}" y1="${f(P(k, 0)[1])}" x2="${f(P(k, 5)[0])}" y2="${f(P(k, 5)[1])}" ${st}/>`);
        const R = a * sp;
        for (const [cx, cy] of [[0, 0], [5, 0], [0, 5], [5, 5]]) { // three quarters of a circle round each corner, outside the grid
          const [x, y] = P(cx, cy), sx = cx ? 1 : -1, sy = cy ? 1 : -1;
          o.push(`<path d="M${f(x - sx * R)} ${f(y)} A${f(R)} ${f(R)} 0 1 ${sx * sy > 0 ? 0 : 1} ${f(x)} ${f(y - sy * R)}" ${st}/>`);
        }
      });
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) o.push(`<circle cx="${f(P(c, r)[0])}" cy="${f(P(c, r)[1])}" r="2" fill="${INK}"/>`);
      return { w: W, h: W, body: o.join('') };
    },
    boardNote: 'Play on the 36 points. The red lines and small loops make the inner circuit; the green lines and large loops the outer.',
    pieces: () => [{ label: 'Light (shells): 12', d: 16, items: repeat(12, disc(16, 'light', '')) }, { label: 'Dark (pebbles): 12', d: 16, items: repeat(12, disc(16, 'dark', '')) }],
    needs: ['Nothing else (or twelve shells and twelve pebbles)'],
    rules: [
      'Each player puts twelve pieces on the two rows nearest them. Light moves first.',
      'A move is one step in any of the eight directions, along a line or diagonally, to an empty neighbouring point.',
      'To capture, run a piece along a circuit through its point, either way: along the coloured lines and round the corner loops of that colour, over empty points (even its own starting point, and the same point twice), until it meets a piece. If that piece is an enemy and the run went round at least one loop, take it and put your piece in its place. A run may not jump over a piece, and you never have to capture.',
      'Take all twelve enemy pieces to win. If a game stalls, call it by agreement: whoever has more pieces left wins.',
    ],
  },
  pegs: {
    players: 'For one player',
    board: () => {
      // Both boards at once: the English 33 holes, and the French board's four more (dashed), in a round board.
      const sp = 20, W = 7 * sp + 24, c = W / 2, o = [`<circle cx="${f(c)}" cy="${f(c)}" r="${f(W / 2 - 1)}" fill="#e9d4ad" stroke="${INK}" stroke-width="0.6"/>`];
      for (let r = 0; r < 7; r++) for (let q = 0; q < 7; q++) {
        const eng = (r >= 2 && r <= 4) || (q >= 2 && q <= 4), fr = (r === 1 || r === 5) && (q === 1 || q === 5);
        if (!eng && !fr) continue;
        const x = c + (q - 3) * sp, y = c + (r - 3) * sp;
        o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="${eng ? '#fff' : 'none'}" stroke="${INK}" stroke-width="${eng ? 0.7 : 0.6}"${eng ? '' : ' stroke-dasharray="1.5 1.2"'}/>`);
        if (r === 3 && q === 3) o.push(text(x, y + 1.3, 'centre', 3.2));
      }
      return { w: W, h: W, body: o.join('') };
    },
    boardNote: 'The English board is the 33 solid holes. For the French board of 37, use the four dashed holes too.',
    pieces: () => [{ label: 'Pegs: 36 (marbles, coins or beans will do)', d: 12, items: repeat(36, disc(12, 'yellow', '')) }],
    needs: ['Nothing else'],
    rules: [
      'A puzzle for one. Put a peg in every hole but one: on the English board leave the centre empty; on the French board leave the hole in the middle of the second row empty (the French board cannot be solved from an empty centre).',
      'A move jumps one peg over a peg next to it, along a row or a column, never diagonally, into an empty hole just beyond. Take the peg jumped over off the board.',
      'Go on until no peg can jump. One peg left is a solution; on the English board, one peg in the centre is the classic finish.',
    ],
  },
  dara: {
    players: 'For two players',
    board: () => B.grid({ cols: 6, rows: 5, sq: 28, labels: false }),
    boardNote: 'Five rows of six squares (in Niger, thirty hollows scooped in the sand).',
    pieces: () => [{ label: 'Nuts: 12', d: 22, items: repeat(12, disc(22, 'red', '')) }, { label: 'Sticks: 12', d: 22, items: repeat(12, disc(22, 'light', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player has twelve pieces. Take turns placing one at a time on any empty square until all twenty-four are down. Rows of three made while placing take nothing (in Niger they are not allowed at all).',
      'Then take turns moving one piece one square up, down or sideways onto an empty square.',
      'A move that makes exactly three of your pieces in a row, along a row or column, takes one enemy piece that is not itself in a row of three (if all are, any). Two rows made at once still take one.',
      'No placing or move may make four or more of your pieces in a row.',
      'A player left with two pieces cannot make three again, and loses; so does a player with no move.',
    ],
  },
  seega: {
    players: 'For two players',
    board: () => B.grid({ cols: 5, rows: 5, sq: 30, labels: false, marks: (c, r, x, y, s) => (c === 2 && r === 2 ? B.cross(x, y, s, RED, 0.3) : '') }),
    boardNote: 'The marked square in the centre stays empty while the pieces are placed.',
    pieces: () => [{ label: 'Dark stones: 12', d: 24, items: repeat(12, disc(24, 'dark', '')) }, { label: 'Red clay: 12', d: 24, items: repeat(12, disc(24, 'red', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player has twelve pieces. Take turns placing two at a time on any empty square except the centre, Dark first.',
      'When all are placed, Dark moves first, and the first move must go into the empty centre. After that, move one piece one square up, down or sideways onto an empty square.',
      'Trap an enemy piece between the piece you move and another of yours, along a row or column, and it is taken. One move can take up to three. You may move between two enemy pieces safely.',
      'After a capture, keep moving the same way as long as you can capture again.',
      'If your move leaves the other player with no move, you must lift one of your own pieces to open a way.',
      'Take every enemy piece to win. If 20 moves each go by with no capture, whoever has more pieces wins.',
    ],
  },
  halma: {
    players: 'For two players',
    board: () => {
      const [a, b] = R.halma.CAMP, camp = new Map([...a.map(i => [i, '#f0d0c4']), ...b.map(i => [i, '#cfdcef'])]);
      return B.grid({ cols: 16, rows: 16, sq: 11.4, labels: false, color: (c, r) => camp.get((15 - r) * 16 + c) || ((c + r) % 2 ? '#efe4cc' : '#fbf7ee') });
    },
    boardNote: 'The two shaded camps of nineteen squares, in opposite corners, are where each side starts and where the other side must go.',
    pieces: () => [{ label: 'Red: 19 men', d: 10, items: repeat(19, disc(10, 'red', '')) }, { label: 'Blue: 19 men', d: 10, items: repeat(19, disc(10, 'blue', '')) }],
    needs: ['Nothing else'],
    rules: [
      'Each player fills the camp in their own corner with nineteen men. Red moves first. Move all your men into the other camp, in the far corner, before the other side fills yours.',
      'A man steps to any empty square next to it, across, up or down, or diagonally.',
      'Or it leaps: over one piece next to it, of either colour, onto the empty square just beyond. Nothing is captured, and a man may keep leaping in the same turn as far as the chain goes.',
      'A man that reaches the far camp may move inside it but may not leave it again.',
      'You win when all your men are in the far camp. If the far camp is full and at least one man in it is yours, you win too, so no one can block a camp by staying at home.',
    ],
  },
  jungle: {
    players: 'For two players',
    board: () => {
      const T = new Set([2, 4, 10, 58, 60, 52]), D = new Set([3, 59]), W = new Set(); for (let r = 3; r <= 5; r++) for (const c of [1, 2, 4, 5]) W.add(r * 7 + c);
      const at = (c, r) => (8 - r) * 7 + c;
      const N = R.jungle.NAME, CH = [null, '鼠', '貓', '狗', '狼', '豹', '虎', '獅', '象'];
      const ghosts = ghostsOf(start('jungle').b, 7, 9, v => [CH[v % 10], v > 10 ? RED : '#1f4f9a']);
      return B.grid({ cols: 7, rows: 9, sq: 24, labels: false, family: CJK, ghostSize: 0.5, ghosts,
        color: (c, r) => (W.has(at(c, r)) ? '#9cc3df' : D.has(at(c, r)) ? '#e8cf96' : T.has(at(c, r)) ? '#e7c9bd' : '#f4efdc'),
        marks: (c, r, x, y, s) => (D.has(at(c, r)) ? text(x + s / 2, y + s * 0.82, 'DEN', 3, { fill: RED, weight: 600 }) : T.has(at(c, r)) ? text(x + s / 2, y + s * 0.84, 'trap', 2.8, { fill: RED }) : '') });
    },
    boardNote: 'Blue sits at the bottom, red at the top. The blue squares are the rivers; each den is guarded by three traps. The pale signs show the start.',
    pieces: () => {
      const CH = [null, '鼠', '貓', '狗', '狼', '豹', '虎', '獅', '象'], N = R.jungle.NAME;
      return [['blue', 'Blue'], ['red', 'Red']].map(([s, n]) => ({ label: `${n}: eight animals, 1 the weakest to 8 the strongest`, d: 22,
        items: [1, 2, 3, 4, 5, 6, 7, 8].map(k => disc(22, s, CH[k], { size: 9, dy: -1.5, family: CJK, sub: `${k} ${N[k]}` })) }));
    },
    needs: ['Nothing else'],
    rules: [
      'Each side has eight animals, strongest first: elephant (8), lion (7), tiger (6), leopard (5), wolf (4), dog (3), cat (2) and rat (1). Set them as the pale signs show. Blue moves first.',
      'An animal moves one square forward, back or sideways, and takes an enemy of the same rank or lower by moving onto it. The one exception runs both ways: the rat can take the elephant, and the elephant cannot take the rat.',
      'Only the rat may swim. A rat in a river can be taken only by the other rat, also in the water, and a rat cannot take anything as it enters or leaves the water.',
      'The lion and the tiger leap straight across a river, along a row or a column, and may take what they land on. A rat in the water on the way blocks the leap.',
      'An animal standing in one of its enemy\'s traps loses all its rank, and any enemy animal may take it.',
      'Walk any animal into the enemy den, or take all its animals, to win. You may never enter your own den.',
    ],
  },
  lattaque: {
    players: 'For two players',
    board: () => {
      const L = R.lattaque.LAKE;
      return B.grid({ cols: 9, rows: 10, sq: 19, labels: false, color: (c, r) => (L.has(r * 9 + c) ? '#9cc3df' : r < 4 || r > 5 ? '#efe6cc' : '#f7f2e4') });
    },
    boardNote: 'Each side sets out its army on the four shaded rows nearest it. The blue squares are the three lakes.',
    pieces: () => {
      const L = [['10', 'Commander', 1], ['9', 'General', 1], ['8', 'Colonel', 2], ['7', 'Commandant', 2], ['6', 'Captain', 4], ['5', 'Lieutenant', 4], ['4', 'Sergeant', 4], ['3', 'Sapper', 4], ['2', 'Scout', 8], ['Spy', 'Spy', 1], ['⚑', 'Flag', 1], ['✹', 'Mine', 4]];
      return [['red', 'Red'], ['blue', 'Blue']].map(([s, n]) => ({ label: `${n}: 36 pieces, ${L.map(([, nm, k]) => `${k} ${nm}`).join(', ')}`, d: 17,
        items: L.flatMap(([g, nm, k]) => repeat(k, tile(17, s, g, { size: g.length > 2 ? 5.5 : 7.5, dy: -1.5, sub: nm }))) }));
    },
    needs: ['Something to stand each piece in, rank towards its owner: a folded strip of card, a bulldog clip or a lump of putty'],
    rules: [
      'Each side has 36 pieces, and only its owner may see their ranks. Set them out in secret on your four rows, ranks facing you. Red moves first.',
      'On your turn move one piece one square forward, back or sideways, never into a lake. Scouts may run any distance forward or sideways over empty squares. The Flag and the Mines never move.',
      'To attack, move onto an enemy piece directly in front of yours or beside it. Both are shown: the lower rank is taken, and equal ranks are both taken. A Scout that wins stays where it stood.',
      'The Spy takes the Commander-in-chief, but only when the Spy attacks. A Mine takes any piece that attacks it, except a Sapper, who clears it. Scouts cannot take each other.',
      'Take the enemy Flag, or leave the enemy no piece that can move, to win.',
    ],
  },
  shogi: {
    players: 'For two players',
    board: () => B.grid({ cols: 9, rows: 9, sq: 20, color: () => '#ecd9a8', labels: true, files: ['9', '8', '7', '6', '5', '4', '3', '2', '1'], ranks: ['一', '二', '三', '四', '五', '六', '七', '八', '九'],
      marks: (c, r, x, y, s) => ([3, 6].includes(c) && [3, 6].includes(r) ? `<circle cx="${x}" cy="${y}" r="1.1" fill="${INK}"/>` : '') }),
    boardNote: 'The dots mark off each side\'s three far rows, where pieces promote.',
    pieces: () => {
      const P = [['王', '玉', 'king', 1, ''], ['飛', '龍', 'rook', 1, 'dragon'], ['角', '馬', 'bishop', 1, 'horse'], ['金', '', 'gold', 2, ''], ['銀', '全', 'silver', 2, '+silver'], ['桂', '圭', 'knight', 2, '+knight'], ['香', '杏', 'lance', 2, '+lance'], ['歩', 'と', 'pawn', 9, 'tokin']];
      const piece = (ch, name, red, w = 17, h = 19) => `<path d="M${w / 2} 0.6L${w - 2} ${h * 0.22}L${w - 0.6} ${h - 0.6}H0.6L2 ${h * 0.22}Z" fill="#ead2a0" stroke="#5a3a18" stroke-width="0.45"/>${text(w / 2, h * 0.52, ch, 8.6, { fill: red ? '#b0201a' : INK, family: CJK_JP })}${text(w / 2, h * 0.86, name, 2.3, { fill: red ? '#b0201a' : '#5a4a38', weight: 600 })}`;
      const pair = ([a, b, name, , pname], who) => {
        const front = name === 'king' ? (who ? '玉' : '王') : a, back = name === 'king' ? '' : b;
        return piece(front, name, false) + (back ? `<g transform="translate(17 0)">${piece(back, pname, true)}</g><line x1="17" y1="2" x2="17" y2="17" stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"/>` : '');
      };
      return [0, 1].map(who => ({ label: `${who ? 'Second player (gote)' : 'First player (sente)'}: 20 pieces. Fold the pairs: the red side is the promoted piece`, w: 34, h: 19,
        items: P.flatMap(p => repeat(p[3], pair(p, who))) }));
    },
    needs: ['Glue for the folded pieces (or play the promoted sides by turning a piece round to point sideways)'],
    rules: [
      'Both sides have the same pieces; ownership shows by which way a piece points. Set up, from the near row: lance, knight, silver, gold, king, gold, silver, knight, lance; on the second row the bishop in front of your left-hand knight and the rook in front of your right-hand knight; nine pawns on the third row. The first player (sente) moves first.',
      'King: one step any way. Gold: one step any way but diagonally back. Silver: one step forward or diagonally. Knight: two forward and one across, jumping. Lance: any distance straight forward. Bishop and rook: as in chess. Pawn: one step forward, and it takes the same way.',
      'A piece that moves into, out of or within the far three rows may promote (turn it over to its red side): pawns, lances, knights and silvers then move like golds; the bishop and rook gain the king\'s step as well. Golds and the king never promote. A pawn or lance on the last row, or a knight on the last two, must promote.',
      'Drops: a piece you capture becomes yours, unpromoted. On a later turn, instead of moving, you may put it on any empty square. You may not drop a pawn on a file where you already have an unpromoted pawn, drop a piece where it could never move, or give checkmate by dropping a pawn.',
      'Checkmate the other king to win.',
    ],
  },
  xiangqi: {
    players: 'For two players',
    board: () => xqBoard(true),
    boardNote: 'Pieces stand on the points where the lines cross. The river splits the board; the palaces are marked with diagonals. Red sits at the bottom.',
    pieces: () => {
      const C = [[null, '帥', '仕', '相', '傌', '俥', '炮', '兵'], [null, '將', '士', '象', '馬', '車', '砲', '卒']], N = [null, 'general', 'advisor', 'elephant', 'horse', 'chariot', 'cannon', 'soldier'], K = [0, 1, 2, 2, 2, 2, 2, 5];
      return [0, 1].map(pl => ({ label: `${pl ? 'Black' : 'Red'}: 16 pieces`, d: 19, items: [1, 2, 3, 4, 5, 6, 7].flatMap(t => repeat(K[t], disc(19, { fill: '#efe2c2', ink: pl ? INK : '#b0201a', ring: pl ? INK : '#b0201a' }, C[pl][t], { size: 9.5, dy: -1, family: CJK, sub: N[t] }))) }));
    },
    needs: ['Nothing else'],
    rules: [
      'Set up on the points as the pale signs show: chariots, horses, elephants, advisors and the general along the back line; the cannons on the third line; five soldiers on the fourth. Red moves first.',
      'The general and his two advisors stay inside the palace. The general steps one point along a line; an advisor one point diagonally. The two generals may never face each other on an open file.',
      'Elephants move exactly two points diagonally, never across the river, and are stopped by a piece in between. Horses move one point straight and one diagonally outward, and are stopped by a piece next to them in the straight direction.',
      'Chariots move any distance in a straight line. Cannons move the same way, but capture only by jumping exactly one piece, of either colour, on the way.',
      'Soldiers step one point forward; once across the river they may also step sideways. They never retreat.',
      'Checkmate the other general to win. A player with no legal move also loses.',
    ],
  },
  janggi: {
    players: 'For two players',
    board: () => xqBoard(false),
    boardNote: 'Pieces stand on the points. There is no river. Cho (blue) sits at the bottom. Each side may swap its horse and elephant on either wing before play.',
    pieces: () => {
      const C = [[null, '楚', '士', '象', '馬', '車', '包', '卒'], [null, '漢', '士', '象', '馬', '車', '包', '兵']], N = [null, 'general', 'guard', 'elephant', 'horse', 'chariot', 'cannon', 'soldier'], K = [0, 1, 2, 2, 2, 2, 2, 5];
      return [0, 1].map(pl => ({ label: `${pl ? 'Han (red)' : 'Cho (blue)'}: 16 pieces`, d: 19, items: [1, 2, 3, 4, 5, 6, 7].flatMap(t => repeat(K[t], tile(19, { fill: '#f0e6cc', ink: pl ? '#b0201a' : '#14506a', ring: pl ? '#b0201a' : '#14506a' }, C[pl][t], { size: 9.5, dy: -1, family: CJK_KR, sub: N[t] }))) }));
    },
    needs: ['Nothing else'],
    rules: [
      'Set up on the points as the pale signs show, with the general in the middle of the palace. Cho (blue) moves first.',
      'General and guards: one step along the lines of their palace, diagonals included, never leaving it. Chariot: any distance in a straight line, and along the palace diagonals. Horse: one step straight then one diagonal, blocked by a piece on the first step. Elephant: one step straight then two diagonal, blocked by any piece on the way.',
      'Cannon: must jump over exactly one piece to move or to capture, landing anywhere beyond. It can neither jump over nor take another cannon. In a palace it may jump along a diagonal over the centre.',
      'Soldier: one step forward or sideways, and diagonally forward inside the enemy palace.',
      'You may pass instead of moving, unless you are in check. Checkmate wins. If the generals face each other on an open file and the next player does not block it, or after two passes in a row, the game is decided on points: chariot 13, cannon 7, horse 5, elephant 3, guard 3, soldier 2, and 1½ to Han for moving second.',
    ],
  },
  brandubh: tafl('brandubh', 7, 26, 'the king and four defenders', 'eight attackers', [
    'The attackers move first. Every piece moves like a chess rook: any distance in a straight line, without jumping.',
    'Only the king may stop on the central throne or the four corners. Other pieces may pass over the empty throne.',
    'Trap an enemy piece between two of yours, in a row or a column, with the move you make, to capture it. The corners and the empty throne count as an enemy to both sides, and the king can help capture.',
    'The king is caught by two attackers on opposite sides, by three when he stands beside the throne (the throne as the fourth), and by four on the throne.',
    'The defenders win when the king reaches a corner. The attackers win by capturing him.',
  ]),
  tablut: tafl('tablut', 9, 20, 'the king and eight Swedes', 'sixteen Muscovites', [
    'The Muscovites move first. Every piece moves like a chess rook: any distance in a straight line, without jumping. Only the king may stop on the throne in the centre; others may pass over it when it is empty.',
    'Trap an enemy piece between two of yours, in a row or a column, with the move you make, to capture it. The empty throne counts as an enemy to both sides, and the king helps the Swedes capture.',
    'The king is captured like any other piece, by two Muscovites on opposite sides, except on the throne, where it takes four, and beside it, where it takes three with the throne as the fourth.',
    'The Swedes win when the king reaches any square on the edge of the board. The Muscovites win by capturing him.',
  ], false),
  hnefatafl: tafl('hnefatafl', 11, 16.5, 'the king and twelve defenders', 'twenty-four attackers', [
    'The attackers move first. Every piece moves like a chess rook, any distance in a straight line without jumping. Only the king may stop on the throne in the centre or on the four corners; any piece may pass over the empty throne.',
    'Capture an enemy by trapping it between two of your pieces, in a row or a column, with the move you make. A corner can stand in for one of your pieces, and so can the throne: always against attackers, and against defenders when it is empty. The king may help capture.',
    'The king is taken only when attackers surround him on all four sides, or on three beside the throne. He cannot be taken on the edge of the board.',
    'The defenders win when the king reaches a corner. The attackers win by taking the king, or by closing an unbroken ring around him and all his defenders. A side with no move loses.',
    'These are the Copenhagen rules of 2012, simplified: the shieldwall capture and the exit fort are left out.',
  ]),
  go: {
    players: 'For two players',
    board: () => B.lattice({ cols: 9, rows: 9, sp: 20, m: 12, dotR: 0, star: [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]] }),
    boardNote: 'Play on the points where the lines cross. A nine by nine board, for a quick game.',
    pieces: () => [{ label: 'Black: 41 stones', d: 17, items: repeat(41, disc(17, 'dark', '')) }, { label: 'White: 40 stones', d: 17, items: repeat(40, disc(17, 'light', '')) }],
    needs: ['Nothing else (pencils work too: play in pencil on a copy of the board)'],
    rules: [
      'Black moves first. Take turns placing a stone on an empty point where the lines cross. Stones never move.',
      'A stone, or a chain of stones joined along the lines, is captured and removed when the other side fills every empty point next to it.',
      'You may not play a stone that would have no empty point next to it, unless it captures. Ko: you may not take back a single stone straight away if that would repeat the board.',
      'Pass when there is nothing useful left to play. When both players pass in a row, the game ends.',
      'Each side scores its stones on the board plus the empty points it alone surrounds; stones that could not escape capture count as captured. White adds 7 points (komi) for moving second. The higher total wins.',
    ],
  },
  gomoku: {
    players: 'For two players',
    board: () => B.lattice({ cols: 15, rows: 15, sp: 12, m: 9, dotR: 0, star: [[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]] }),
    boardNote: 'Play on the points. Or play in pencil, with crosses and noughts, on a copy of this page.',
    pieces: () => [{ label: 'Black: 60 stones', d: 11, items: repeat(60, disc(11, 'dark', '')) }, { label: 'White: 60 stones', d: 11, items: repeat(60, disc(11, 'light', '')) }],
    needs: ['Nothing else (or two pencils)'],
    rules: [
      'Black moves first. Take turns placing one stone on any empty point where the lines cross.',
      'Make an unbroken line of five or more of your stones, across, up and down, or diagonally, and you win.',
      'Stones never move and are never taken. If the board fills with no line of five, the game is drawn.',
      'For the serious game, renju, black must make exactly five, and may not make a line of six or more, two fours at once, or two open threes at once, unless the same stone makes five. White may do as it likes.',
    ],
  },
  hex: {
    players: 'For two players',
    board: () => hexBoard(11),
    boardNote: 'Eleven by eleven, the traditional size. Mark your hexagons in red or blue pencil, or with counters.',
    extraBoards: () => [['A smaller board: nine by nine', hexBoard(9)], ['The smallest: seven by seven', hexBoard(7)]],
    needs: ['A red and a blue pencil (or 61 counters of each colour)'],
    rules: [
      'Red joins the two red edges, Blue the two blue edges. Red moves first.',
      'On your turn, claim one empty hexagon: colour it, or put a counter on it. Hexagons never change hands.',
      'The first to join their two edges with an unbroken chain of their own hexagons wins. A full board always holds exactly one winning chain, so Hex cannot be drawn.',
      'The swap rule, for an even game: after Red\'s first move, Blue may take that hexagon as Blue\'s own instead of moving.',
    ],
  },
  dotsboxes: {
    players: 'For two players',
    board: () => dotsPage(),
    boardNote: 'Four grids of 4 by 4 boxes and two of 5 by 5. Copy the page for more games.',
    needs: ['Two pencils of different colours'],
    rules: [
      'Take turns drawing a line between two neighbouring dots, across or up and down.',
      'Close the fourth side of a box and it is yours: put your initial in it, and draw again.',
      'When every line is drawn, the player with more boxes wins.',
      'A tip: try not to draw the third side of a box, unless you have to.',
    ],
  },
  salvo: {
    players: 'For two players',
    board: () => salvoPage(),
    boardNote: 'One sheet for each player, two games to a page: your fleet on the left grid, your shots on the right. Copy the page for more games.',
    needs: ['A pencil each, and something to hide your sheet behind'],
    rules: [
      'Each player secretly draws a fleet on the left grid of their sheet: a battleship of 4 squares, two cruisers of 3, four destroyers of 2 and two submarines of 1. Ships lie straight along a row or a column, and no two may touch, not even at a corner.',
      'Take turns to fire a salvo: one shot for every ship you had afloat when the round began, so nine at first. Call each shot as its row and column, such as G6, and mark it on your right grid.',
      'The other player answers each shot at once: a miss, or a hit, naming the ship struck. Mark the hits; when every square of a ship has been hit, it is sunk, and its owner says so.',
      'Sink the whole fleet to win. If the first player sinks the last ship, the second still fires the rest of the round: sinking the first player\'s last ship then makes it a draw.',
    ],
  },
  rithmo: {
    players: 'For two players',
    board: () => {
      const g = start('rithmo'), ghosts = [];
      g.b.forEach((p, i) => { if (p) ghosts.push([i % 8, 15 - Math.floor(i / 8), String(p.v), p.pl ? INK : '#8a6a40']); });
      return B.grid({ cols: 8, rows: 16, sq: 15, labels: false, ghostSize: 0.34, ghosts });
    },
    boardNote: 'The board is eight by sixteen. The pale numbers show the start: the Evens (white) at the bottom, the Odds (black) at the top.',
    pieces: () => {
      const g = start('rithmo'), shape = { c: 'circle', t: 'triangle', s: 'square', p: 'pyramid' };
      const draw = (p, d) => {
        const col = p.pl ? { fill: '#2a1d14', ink: '#f4ecdc' } : { fill: '#f4ecdc', ink: '#2a1d14' }, c = d / 2, cut = `stroke="#9a8a76" stroke-width="0.2" stroke-dasharray="1 0.8"`;
        const body = p.shape === 'c' ? `<circle cx="${c}" cy="${c}" r="${c - 1}" fill="${col.fill}" stroke="#8a6a40" stroke-width="0.5"/><circle cx="${c}" cy="${c}" r="${c - 0.3}" fill="none" ${cut}/>`
          : p.shape === 't' ? `<path d="M${c} 1.2L${d - 1} ${d - 1.5}H1Z" fill="${col.fill}" stroke="#8a6a40" stroke-width="0.5"/>`
          : p.shape === 's' ? `<rect x="1" y="1" width="${d - 2}" height="${d - 2}" fill="${col.fill}" stroke="#8a6a40" stroke-width="0.5"/>`
          : `<path d="M${c} 1L${d - 1} ${c}L${c} ${d - 1}L1 ${c}Z" fill="${col.fill}" stroke="${RED}" stroke-width="0.7"/>`;
        return body + text(c, p.shape === 't' ? c + 2 : c, String(p.v), p.v > 99 ? 4.2 : 5, { fill: col.ink, weight: 600 });
      };
      return [0, 1].map(pl => ({ label: `${pl ? 'Odds (black)' : 'Evens (white)'}: rounds, triangles, squares and the pyramid (a diamond here)`, d: 15,
        items: g.b.filter(p => p && p.pl === pl).map(p => draw(p, 15)) }));
    },
    needs: ['A pencil and paper for sums'],
    rules: [
      'A modern reconstruction: the medieval rules were never fixed. Set the pieces on the numbers shown on the board. The Evens (white) move first. Every piece carries a number.',
      'Pieces move straight along a row or a column, never diagonally and never over another piece. Rounds move exactly one square, triangles exactly two and squares exactly three. The pyramid may move one, two or three.',
      'Meeting: move onto an enemy piece of exactly your piece\'s value to take it.',
      'After your move, any enemy piece caught in these ways is taken as well. Assault: one of your pieces, times the number of empty squares between it and the enemy along a row or column, makes the enemy\'s value. Ambuscade: two of your pieces on either side of it, in a row or column, add up to its value. Siege: your pieces or the board\'s edge close it in on all four sides.',
      'The pyramid counts as one piece of its full value: 91 for the Evens, 190 for the Odds. Take the other side\'s pyramid, or any 5 of its pieces, to win. A side with no move loses.',
    ],
  },
};

// Tafl: the start from the engine, the throne and corners marked; 1 attackers, 2 defenders, 3 the king.
function tafl(id, n, sq, defenders, attackers, rules, corners = true) {
  const g = start(id), k = (n - 1) / 2, sign = ['', '●', '○', '♚'];
  const nA = g.b.filter(v => v === 1).length, nD = g.b.filter(v => v === 2).length;
  return {
    players: 'For two players',
    board: () => B.grid({ cols: n, rows: n, sq, labels: false, ghostSize: 0.5,
      color: (c, r) => ((corners && (c === 0 || c === n - 1) && (r === 0 || r === n - 1)) || (c === k && r === k) ? '#e8cf96' : g.b[r * n + c] === 1 ? '#e7d6c0' : '#f4efdc'),
      marks: (c, r, x, y, s) => (((corners && (c === 0 || c === n - 1) && (r === 0 || r === n - 1)) || (c === k && r === k)) ? B.cross(x, y, s, '#9a6e2a') : ''),
      ghosts: g.b.map((v, i) => (v ? [i % n, Math.floor(i / n), sign[v], INK] : null)).filter(Boolean) }),
    boardNote: `The king starts on the throne in the centre${corners ? '; the four corners are his refuges' : ''}. The shaded squares are where the attackers start; the pale signs show every piece.`,
    pieces: () => [{ label: `Attackers: ${nA}`, d: Math.min(18, sq - 2), items: repeat(nA, disc(Math.min(18, sq - 2), 'dark', '')) },
      { label: `Defenders: ${nD}, and the king`, d: Math.min(18, sq - 2), items: [...repeat(nD, disc(Math.min(18, sq - 2), 'light', '')), disc(Math.min(18, sq - 2), 'light', '♚', { size: Math.min(18, sq - 2) * 0.6 })] }],
    needs: ['Nothing else'],
    rules: [`One player commands ${defenders}, in the centre; the other ${attackers}, round the edges. Set them as the board shows.`, ...rules],
  };
}

// Xiangqi's board (with its river) or janggi's (without), with the palaces' diagonals and the start in pale signs.
function xqBoard(river) {
  const sp = 19, m = 12, w = 8 * sp + 2 * m, h = 9 * sp + 2 * m, P = (c, r) => [m + c * sp, m + r * sp], segs = [];
  for (let r = 0; r < 10; r++) segs.push([P(0, r), P(8, r)]);
  for (let c = 0; c < 9; c++) {
    if (river && c > 0 && c < 8) { segs.push([P(c, 0), P(c, 4)], [P(c, 5), P(c, 9)]); } else segs.push([P(c, 0), P(c, 9)]);
  }
  for (const r0 of [0, 7]) segs.push([P(3, r0), P(5, r0 + 2)], [P(5, r0), P(3, r0 + 2)]);
  const g = start(river ? 'xiangqi' : 'janggi'), CH = river ? [[null, '帥', '仕', '相', '傌', '俥', '炮', '兵'], [null, '將', '士', '象', '馬', '車', '砲', '卒']] : [[null, '楚', '士', '象', '馬', '車', '包', '卒'], [null, '漢', '士', '象', '馬', '車', '包', '兵']];
  const ghosts = g.b.map((v, i) => {
    if (!v) return '';
    const [x, y] = P(i % 9, 9 - Math.floor(i / 9)), pl = v >= 8 ? 1 : 0, col = river ? (pl ? INK : '#b0201a') : (pl ? '#b0201a' : '#14506a');
    return text(x, y, CH[pl][v & 7], 9, { fill: col, family: river ? CJK : CJK_KR }).replace('<text ', '<text opacity="0.2" ');
  }).join('');
  const riverText = river ? text(m + 2 * sp, m + 4.5 * sp, '楚 河', 8, { family: CJK, fill: '#6b5a48' }) + text(m + 6 * sp, m + 4.5 * sp, '漢 界', 8, { family: CJK, fill: '#6b5a48' }) : '';
  return B.lines({ w, h, segs, dots: [], extra: riverText + ghosts, bg: '#f6ecd2' });
}

// Hex: a rhombus of n by n hexagons, red edges at the top and bottom, blue at the sides.
function hexBoard(n) {
  const R0 = n > 9 ? 6.4 : n > 7 ? 7.8 : 9.6, dx = R0 * Math.sqrt(3), dy = R0 * 1.5, o = [];
  const cx = (c, r) => 10 + dx / 2 + c * dx + r * dx / 2, cy = r => 12 + R0 + r * dy;
  const hex = (x, y) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + k * Math.PI / 3; return `${f(x + R0 * Math.cos(a))},${f(y + R0 * Math.sin(a))}`; }).join(' ');
  const w = cx(n - 1, n - 1) + dx / 2 + 10, h = cy(n - 1) + R0 + 12;
  o.push(`<rect x="1" y="1" width="${f(w - 2)}" height="${f(h - 2)}" rx="2" fill="#fbf7ee" stroke="${INK}" stroke-width="0.5"/>`);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) o.push(`<polygon points="${hex(cx(c, r), cy(r))}" fill="#fbf7ee" stroke="${INK}" stroke-width="0.35"/>`);
  // The edges: red along the top and bottom rows, blue down the sides.
  const edge = (pts, col) => `<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`;
  o.push(edge(Array.from({ length: n }, (_, c) => [cx(c, 0), cy(0) - R0 - 1.8]), '#b3261e'), edge(Array.from({ length: n }, (_, c) => [cx(c, n - 1), cy(n - 1) + R0 + 1.8]), '#b3261e'));
  o.push(edge(Array.from({ length: n }, (_, r) => [cx(0, r) - dx / 2 - 1.8, cy(r)]), '#2a4a9a'), edge(Array.from({ length: n }, (_, r) => [cx(n - 1, r) + dx / 2 + 1.8, cy(r)]), '#2a4a9a'));
  return { w, h, body: o.join('') };
}

// Dots and Boxes: a page of grids, four of 4 by 4 boxes and two of 5 by 5.
// Salvo: two players' sheets, each with a grid for its fleet and a grid for its shots, lettered A to J and 1 to 10.
function salvoPage() {
  const sq = 7, n = 10 * sq, o = [], grid = (x0, y0, label) => {
    for (let i = 0; i <= 10; i++) o.push(`<line x1="${f(x0 + i * sq)}" y1="${f(y0)}" x2="${f(x0 + i * sq)}" y2="${f(y0 + n)}" stroke="#7f9cc4" stroke-width="${i % 10 ? 0.25 : 0.6}"/>`, `<line x1="${f(x0)}" y1="${f(y0 + i * sq)}" x2="${f(x0 + n)}" y2="${f(y0 + i * sq)}" stroke="#7f9cc4" stroke-width="${i % 10 ? 0.25 : 0.6}"/>`);
    for (let i = 0; i < 10; i++) o.push(text(x0 + (i + 0.5) * sq, y0 - 2.6, String(i + 1), 2.6), text(x0 - 3, y0 + (i + 0.5) * sq, 'ABCDEFGHIJ'[i], 2.6));
    o.push(text(x0 + n / 2, y0 + n + 5, label, 3.2, { weight: 700 }));
  };
  for (let k = 0; k < 2; k++) {
    const y0 = 16 + k * (n + 30);
    o.push(text(10 + n + 9, y0 - 9, 'SALVO', 5, { fill: RED, weight: 700 }));
    grid(10, y0, 'YOUR FLEET'); grid(10 + n + 18, y0, 'ENEMY WATERS');
  }
  return { w: 20 + 2 * n + 18, h: 16 + 2 * (n + 30), body: o.join('') };
}
function dotsPage() {
  const o = [], one = (x0, y0, n, sp) => { for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) o.push(`<circle cx="${f(x0 + c * sp)}" cy="${f(y0 + r * sp)}" r="1.1" fill="${INK}"/>`); };
  const sp4 = 15, s4 = 4 * sp4, sp5 = 14, s5 = 5 * sp5, gap = 18;
  for (let k = 0; k < 4; k++) one(10 + (k % 2) * (s4 + gap), 10 + Math.floor(k / 2) * (s4 + gap), 4, sp4);
  for (let k = 0; k < 2; k++) one(10 + k * (s5 + gap - 8), 10 + 2 * (s4 + gap), 5, sp5);
  const w = 20 + 2 * s4 + gap, h = 20 + 2 * (s4 + gap) + s5;
  return { w, h, body: o.join('') };
}
