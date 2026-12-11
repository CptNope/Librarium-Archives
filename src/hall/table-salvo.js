// Salvo at the table: the sheet of the seat at this screen (ME()) lies in front, its own fleet on the left with the
// other side's shots, and the enemy's waters on the right with its own shots; the other player's sheet lies face
// down across the table. Choose a square of the enemy's waters to fire. The sheet is redrawn after every shot.
const SALVO_P = {
  camW: 0.8, camD: 0.5, camElev: 72, ringScale: 0.16, ringOpacity: 0.12,
  intro() { const G = GAMES.salvo; return (G.stage === 'setup' ? 'Your fleet is drawn on the left of your sheet. ' : '') + this.prompt(); },
  prompt() { return GAMES.salvo.prompt0(ME()); },
  choosePrompt() { return GAMES.salvo.prompt0(ME()); },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.sheet || this.sheet.parent !== ex.group) {
      this.canvas = document.createElement('canvas'); this.canvas.width = SV_PX; this.canvas.height = SV_PY;
      this.map = new THREE.CanvasTexture(this.canvas); this.map.encoding = THREE.sRGBEncoding; this.map.anisotropy = MAX_ANISO;
      this.sheet = topPlane(ex.group, SV_W, SV_D, GAMES.salvo.surface + 0.0015, this.map, { roughness: 0.85 });
      this.sheet.position.z = SV_NEAR;
      this.other = topPlane(ex.group, SV_W, SV_D, GAMES.salvo.surface + 0.0015, tex(260, 140, (g, w, h) => { g.fillStyle = '#e8dfc8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, ['#d4c8ac'], 1.2); }), { roughness: 0.9 });
      this.other.position.z = SV_FAR; this.other.scale.set(0.8, 0.8, 1);
    }
    this.sheet.visible = this.other.visible = true;
    this.draw();
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (this.sheet) { this.sheet.visible = false; this.other.visible = false; } },
  // The sheet as this seat keeps it.
  draw(fresh) {
    const G = GAMES.salvo, me = ME(), opp = 1 - me, g = this.canvas.getContext('2d');
    svPaper(g, SV_PX, SV_PY);
    // Your fleet, ship by ship (a fleet of backs, online, is the other side's and never drawn here).
    for (let k = 0; k < G.FLEET.length; k++) svShipMark(g, 0, G.fleet[me].slice(G.START[k], G.START[k + 1]).map(G.cellOf), G.stage === 'setup' && !G.ready[me] ? 0.85 : 1);
    G.shots[opp].forEach(s => svShot(g, 0, s.q, s.hit));
    // The enemy's waters: the ships you have sunk drawn in, and at the end the whole fleet faintly.
    if (G.over) for (let k = 0; k < G.FLEET.length; k++) { const c = G.fleet[opp].slice(G.START[k], G.START[k + 1]).map(G.cellOf); if (c.every(q => q >= 0)) svShipMark(g, 1, c, 0.35); }
    for (const w of G.wrecks[opp]) svShipMark(g, 1, w.cells);
    G.shots[me].forEach(s => svShot(g, 1, s.q, s.hit));
    if (fresh != null) { const p = SV_GX[1] + (fresh % 10 + 0.5) * SV_CELL, q = SV_GY + ((fresh / 10 | 0) + 0.5) * SV_CELL; g.strokeStyle = 'rgba(246,160,26,.9)'; g.lineWidth = 3; g.strokeRect(p - SV_CELL / 2 + 2, q - SV_CELL / 2 + 2, SV_CELL - 4, SV_CELL - 4); }
    // How many shots are left in this salvo, pencilled in the margin.
    if (G.stage === 'fire' && !G.over) { g.fillStyle = SV_LEAD; g.font = 'italic 18px Georgia, serif'; g.textAlign = 'right'; g.fillText(`${G.toMove === me ? 'Your' : 'Their'} salvo: ${G.left} left`, SV_PX - 30, 40); }
    this.map.needsUpdate = true;
  },
  pos(grid, q) { const p = svPoint(grid, q); return V3(p.x, GAMES.salvo.surface + 0.002, p.z + SV_NEAR); },
  meshesFor: () => [],
  ringFor(m) { return m.kind === 'shot' ? this.pos(1, m.q) : null; },
  fromFor: () => null,
  async play(m) {
    const G = GAMES.salvo, res = G.apply(m);
    if (m.kind !== 'shot') { this.draw(); return res; }
    this.draw(m.pl === ME() ? m.q : null);
    await wait(m.pl === ME() ? 260 : 420);
    return res;
  },
  onFinish() { this.draw(); },
  score: () => { const G = GAMES.salvo; return [['You', G.afloat(0)], ['Scribe', G.afloat(1)], 'ships afloat']; },
};
