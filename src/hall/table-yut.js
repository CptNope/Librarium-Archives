const YUT_P = teamPresenter(Object.assign(racePresenter(YUT), {
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(m => { m.visible = false; }); },
  intro: () => (GAMES.yut.n === 4 ? 'Four players in two teams, red against blue, taking turns from one team to the other. Each team shares its four pieces. Throw to begin.' : `You play the ${GAMES.yut.sides[0]}, nearest to you. Throw to begin.`),
  seatYaw: s => (GAMES.yut.n === 4 && s % 2 === 0 ? 0 : Math.PI), // online, the red team sits on the near side, the blue on the far
  scores() { const G = GAMES.yut; return G.n === 4 && G.names ? [[`${seatTag(0)} & ${seatTag(2)}`, `${G.home(0)}/4`], [`${seatTag(1)} & ${seatTag(3)}`, `${G.home(1)}/4`], 'home'] : null; },
}), GAMES.yut);
