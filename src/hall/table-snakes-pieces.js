// Up to four pawns share a square, each in its own corner of it: red, blue, green, yellow.
const SEAT_OFF = [[-1, -1], [1, 1], [1, -1], [-1, 1]];
const SNAKES = Object.assign(R.snakes, {
  camW: 1.08, pieceH: 0, sides: ['red pawn', 'blue pawn'],
  makePieces(group) { return [0xb0302a, 0x2a4a8a, 0x2f7a3a, 0xd9a520].map(c => [goosePawn(c)]).map(a => { a.forEach(m => group.add(m)); return a; }); },
  local(pl, sq) { const c = slCell(sq), [ox, oz] = SEAT_OFF[pl]; return V3(c.x + ox * 0.016, this.surface, c.z + oz * 0.012); },
  bigHop: (m, s) => s === m.to && m.path.length > 1 && Math.abs(m.path[m.path.length - 1] - m.path[m.path.length - 2]) > 1,
  score() { return [['You', 'square ' + this.pos[0][0]], ['Scribe', 'square ' + this.pos[1][0]], '· land on 100 to win']; },
  scores() { return multiScores(s => this.pos[s][0], 'squares of 100'); },
  winText(pl) { return pl === 0 && !this.names ? 'You reached 100, liberation, first.' : `${this.who(pl)} reached 100 first.`; },
});
