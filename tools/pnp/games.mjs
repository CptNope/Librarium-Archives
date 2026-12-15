// Print and play, game by game: what each file holds and the rules written for a real table (the hall's own
// rules text speaks of clicks and the Scribe). Keyed by the exhibit's id, as the game pages are.
import * as B from './boards.mjs';
import { disc, repeat } from './draw.mjs';

const CHESS = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
const chessSet = (d, names, counts) => ['light', 'dark'].map(side => ({
  label: `${side === 'light' ? 'White' : 'Black'}: ${counts.map(([k, n]) => `${n} ${names[k]}`).join(', ')}`, d,
  items: counts.flatMap(([k, n]) => repeat(n, disc(d, side, CHESS[k], { size: d * 0.62, dy: d * 0.02 }))),
}));

export const GAMES = {
  newqueen: {
    source: 'The rules of modern chess, the game that the new queen and bishop of the 1470s made.',
    players: 'For two players',
    board: () => B.checker({ cols: 8, rows: 8, sq: 22 }),
    boardNote: 'Set the board with a light square in each player\'s right-hand corner.',
    pieces: () => chessSet(18, { K: 'king', Q: 'queen', R: 'rooks', B: 'bishops', N: 'knights', P: 'pawns' }, [['K', 1], ['Q', 1], ['R', 2], ['B', 2], ['N', 2], ['P', 8]]),
    needs: ['Nothing else'],
    rules: [
      'Set up: rooks in the corners, then knights, then bishops; the queen on her own colour (the white queen on a light square), the king beside her. Pawns fill the second row. White moves first.',
      'The king moves one square any way. The queen moves any distance in a straight line, along a row, a column or a diagonal; the rook along rows and columns; the bishop along diagonals. None of these may jump over a piece.',
      'The knight jumps in an L: two squares one way and one at right angles. It is the only piece that leaps over others.',
      'A pawn moves one square straight forward, or two from its starting square, and takes one square diagonally forward. A pawn that has just moved two may be taken <i>en passant</i> by an enemy pawn beside it, as if it had moved one. A pawn reaching the far row becomes a queen, rook, bishop or knight.',
      'Castling: once a game, if neither the king nor that rook has moved, no piece stands between them, and the king is not in check and does not pass through or land on an attacked square, the king moves two squares towards the rook and the rook jumps to its other side.',
      'Take a piece by moving onto its square. A king that is attacked is in check, and must get out of it at once. Checkmate, a check with no way out, wins. A player who is not in check but has no legal move is stalemated, and the game is drawn.',
    ],
  },
  kriegspiel: {
    source: 'Kriegspiel as the Chess Variant Pages give it, with the umpire answering "Any?" every turn.',
    players: 'For two players and an umpire',
    board: () => B.checker({ cols: 8, rows: 8, sq: 22 }),
    boardNote: 'Print three boards: one for each player and one for the umpire, who keeps both armies on it. The players sit back to back, or with a screen between them, so neither sees the other\'s board.',
    pieces: () => chessSet(18, { K: 'king', Q: 'queen', R: 'rooks', B: 'bishops', N: 'knights', P: 'pawns' }, [['K', 1], ['Q', 1], ['R', 2], ['B', 2], ['N', 2], ['P', 8]]),
    needs: ['Three chess sets, or this sheet printed three times (one army each, both for the umpire)'],
    rules: [
      'Chess, but each player sees only their own pieces. Each sets up their own army on their own board; the umpire sets up both on a third. White moves first.',
      'Say a move to the umpire, quietly. If it is legal on the umpire\'s board, the umpire makes it there and announces "White has moved". If not, the umpire says "No", and you try another. Everyone hears the "No", but not the move.',
      'The umpire also announces a capture, by its square only ("Capture on e5"), and a check, by its line: on the file, on the rank, on the long or the short diagonal (of the two through the king\'s square), or by a knight.',
      'Before a move you may ask "Any?": the umpire says whether you have a pawn capture ("Try!"), and if so you must try at least one. (At the hall\'s table the umpire answers for you every turn, and nothing is owed.)',
      'Promotion is not announced. Everything else is chess: castling, en passant, checkmate to win, stalemate and the fifty-move rule to draw.',
    ],
  },
  ur: {
    players: 'For two players',
    art: [['ur-rosette', 'ur', ['rosette']], ['ur-eyes', 'ur', ['eyes']], ['ur-five', 'ur', ['five']], ['ur-grid', 'ur', ['grid']], ['ur-zig', 'ur', ['zig']]],
    board: art => B.ur(art),
    boardNote: 'Each player takes a long side. Your own row is the one nearest you; the middle row is shared.',
    pieces: () => [
      { label: 'Shell: 7 pieces', d: 22, items: repeat(7, disc(22, 'light', '⁘', { size: 12 })) },
      { label: 'Lapis: 7 pieces', d: 22, items: repeat(7, disc(22, 'blue', '⁘', { size: 12 })) },
    ],
    needs: ['Four coins, for the four-sided dice of the original: each coin showing heads counts 1'],
    rules: [
      'Each player has seven pieces, off the board to start. Take turns. Shell goes first.',
      'Throw the four coins and count the heads: from 0 to 4. That is how many squares you move. A throw of 0 moves nothing.',
      'Enter a new piece, or move one already on the board, by the whole throw. Your route has fourteen squares. Squares 1 to 4 are in your own row, starting beside the gap and running to the rosette in the corner. Squares 5 to 12 run the length of the middle row. Squares 13 and 14 are back in your own row, ending on its far rosette. A throw of 1 to 4 puts a new piece on that square of your route.',
      'You may not land on your own piece. Land on an opponent\'s piece in the middle row to send it back off the board, to start again. The middle row\'s rosette is safe: no piece there can be taken.',
      'Landing on any rosette gives you another throw.',
      'Bear a piece off with the exact throw that takes it one square past square 14. The first to bear off all seven pieces wins.',
    ],
  },
};
