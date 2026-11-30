
// The Goose is a race game: it borrows the race presenter, with its own pieces and spiral.
// Up to four pieces share a square, each in its own corner of it (SEAT_OFF, table-snakes-pieces.js).
const GOOSE = Object.assign(R.goose, {
  camW: 1.12, pieceH: 0,
  makePieces(group) { return [0xd4a23a, 0xc8ccd2, 0xb0302a, 0x2f7a3a].map(c => [goosePawn(c)]).map(a => { a.forEach(m => group.add(m)); return a; }); },
  local(pl, sq) { const c = gsCell(sq), [ox, oz] = SEAT_OFF[pl]; return V3(c.x + ox * 0.022, this.surface, c.z + oz * 0.016); },
  score() { return [['You', 'square ' + this.pos[0][0]], ['Scribe', 'square ' + this.pos[1][0]], '· land on 63 to win']; },
  scores() { return multiScores(s => this.pos[s][0], 'squares of 63'); },
  winText(pl) { return this.who(pl) === 'You' ? 'You reached the garden at 63 first.' : `${this.who(pl)} reached the garden at 63 first.`; },
});
