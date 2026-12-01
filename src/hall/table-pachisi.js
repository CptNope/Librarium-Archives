/* A race table played by four in two teams (Pachisi, Yut Nori): the rules keep the pieces by team, while a move's pl
 * is its seat. The race presenter finds a piece by pl, so each move is handed to it with the team as pl and the
 * seat kept as seat (the rules name the seat in their notes). */
function teamPresenter(P, G) {
  const T = m => (m && G.team ? Object.assign({}, m, { pl: G.team(m.pl), seat: m.seat ?? m.pl }) : m);
  for (const k of ['meshesFor', 'ringFor', 'fromFor', 'play']) { const f = P[k]; if (f) P[k] = function (m) { return f.call(this, T(m)); }; }
  return P;
}
const PACHISI_P = teamPresenter(Object.assign(racePresenter(PACHISI), {
  intro: () => (GAMES.pachisi.n === 4 ? `Four players in two teams: yellow and blue, from the near and far arms, against cream and green. ${GAMES.pachisi.names ? GAMES.pachisi.names[0] : 'You'} throw${GAMES.pachisi.names && GAMES.pachisi.names[0] !== 'You' ? 's' : ''} first.` : 'You play yellow, from the near arm, and blue, from the far one. Throw to begin.'),
  seatYaw: s => (GAMES.pachisi.n === 4 ? (s * Math.PI) / 2 : Math.PI), // online, each sits at their own arm
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(m => { m.visible = false; }); },
  scores() { const G = GAMES.pachisi; return G.n === 4 && G.names ? [[`${seatTag(0)} & ${seatTag(2)}`, `${G.home(0)}/${G.N}`], [`${seatTag(1)} & ${seatTag(3)}`, `${G.home(1)}/${G.N}`], 'home'] : null; },
}), GAMES.pachisi);
