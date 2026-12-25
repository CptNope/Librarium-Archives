// The Game of Hope borrows the race presenter, with its own cards, the box of marks, and buttons for its two choices.
const HOPE = Object.assign(window.LibrariumRules.hope, {
  camW: 0.98, pieceH: 0, sides: ['red pawn', 'blue pawn'],
  makePieces(group) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xb87a3a, roughness: 0.35, metalness: 0.75 }), geo = new THREE.CylinderGeometry(0.0185, 0.0185, 0.0046, 22);
    this.coins = Array.from({ length: 60 }, (_, k) => { const m = new THREE.Mesh(geo, mat), p = hopeCoinAt(k); m.position.set(p.x, this.surface + p.y, p.z); group.add(m); return m; });
    return [0xb0302a, 0x2a4a8a, 0x2f7a3a, 0xd9a520].map(c => { const m = goosePawn(c); m.scale.setScalar(0.8); group.add(m); return [m]; });
  },
  sync() { if (this.coins) this.coins.forEach((m, k) => { m.visible = k < this.pot; }); },
  local(pl, sq) { const [ox, oz] = SEAT_OFF[pl]; if (!sq) return V3(HP.x - 3 * HP.dx - 0.06 - (pl % 2) * 0.05, this.surface, -2.5 * HP.dz + (pl >> 1) * 0.07); const c = hpAt(sq); return V3(c.x + ox * 0.027, this.surface, c.z + 0.016 + oz * 0.029); },
  bigHop: (m, s) => m.path.length > 1 && s === m.to && Math.abs(m.path[m.path.length - 1] - m.path[m.path.length - 2]) > 1,
  score() { this.sync(); const at = s => `${this.pos[s][0] || 'start'} · ${this.purse[s]} marks`; return [['You', at(0)], ['Scribe', at(1)], `${this.pot} in the box`]; },
  scores() { this.sync(); return multiScores(s => `${this.pos[s][0] || 'start'} · ${this.purse[s]}`, `card · marks; ${this.pot} in the box`); },
  winText(pl) { return pl === 0 && !this.names ? 'You reached the Anchor of Hope and take the box.' : `${this.who(pl)} reached the Anchor of Hope and takes the box.`; },
});
const HOPE_P = (() => { const P = racePresenter(HOPE), pawn = P.meshesFor; return { ...P, meshesFor(m) { return m.label ? [] : pawn.call(this, m); }, prompt: () => 'Throw when you are ready.', choosePrompt: () => 'The throw offers a choice: which will it be?' }; })();
