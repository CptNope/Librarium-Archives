// L'Attaque: the pieces stand on their squares facing their owners. The seat at this screen (ME()) always has
// its army on the near side and sees its own ranks; the other army shows its backs until a fight shows a piece.
// Taken pieces lie face up beside the board, on the side of the army that lost them.
const LATTAQUE_P = {
  camW: 0.95, camD: 0.7, camElev: 60,
  intro() {
    const G = GAMES.lattaque;
    return (G.stage === 'setup' ? `You command ${ME() ? 'blue' : 'red'}, at the near side. Your army is set out at random: swap pieces until you like it, then press Ready. ` : '') + this.prompt();
  },
  prompt() { return GAMES.lattaque.prompt0(); },
  setup(ex) {
    const G = GAMES.lattaque;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(90).fill(null); this.lost = [0, 0];
    G.board.forEach((id, q) => { if (id === null) return; const p = this.make(id); p.position.copy(this.pos(q)); p.rotation.y = this.yaw(id); atLean(p, this.ownerOf(id) === ME()); this.cell[q] = p; });
    for (const id of G.dead) { const o = G.owner(id), p = this.make(id); this.layLost(p, o, this.lost[o]++); }
    this.paint();
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; this.cell = null; },
  make(id) { const p = atPiece(this.ownerOf(id)); p.userData.id = id; this.ex.group.add(p); this.ex.pieces.push(p); return p; },
  // A back (a negative id) is always the other army's.
  ownerOf(id) { return id < 0 ? 1 - ME() : GAMES.lattaque.owner(id); },
  yaw(id) { return this.ownerOf(id) === ME() ? 0 : Math.PI; },
  pos(q) { const c = atCell(q, ME()); return V3(c.x, GAMES.lattaque.surface, c.z); },
  lostSpot(owner, k) { const s = owner === ME() ? 1 : -1; return V3(s * (0.4 + (k % 4) * 0.056), GAMES.lattaque.surface + 0.0035, s * (0.3 - ((k / 4) | 0) * 0.068)); },
  // A taken piece lies face up, out of its stand, reading the right way up from this seat.
  layLost(p, owner, k) { p.position.copy(this.lostSpot(owner, k)); p.rotation.set(-Math.PI / 2, 0, 0); const t = p.userData.tile; t.position.set(0, 0, 0); t.rotation.x = 0; p.children[0].visible = false; },
  // Faces: a piece's own side sees its rank; anyone sees it once it has fought, or when the game is over.
  paint() {
    const G = GAMES.lattaque;
    for (const p of this.ex.pieces) {
      const id = p.userData.id, rank = id >= 0 ? G.rank(id) : -1, dead = G.dead.includes(id);
      const mine = this.ownerOf(id) === ME(), shown = dead || G.known.includes(id) || !!G.over;
      atPaint(p, mine || shown ? rank : -1, shown);
    }
  },
  meshesFor(m) { return m.from !== undefined && this.cell ? [this.cell[m.from]] : []; },
  ringFor(m) { return m.to !== undefined ? this.pos(m.to) : null; },
  fromFor(m) { return m.from !== undefined ? this.pos(m.from) : null; },
  ringTone: m => (m.kind === 'attack' ? 'ember' : 'gold'),
  // While setting out, a click on the second piece swaps it with the first (its ring stands under it).
  ringOnMesh(m, mesh) { return m.kind === 'swap' && this.cell[m.to] === mesh; },
  async play(m) {
    const G = GAMES.lattaque, tok = play.token;
    if (m.kind === 'swap') {
      const a = this.cell[m.from], b = this.cell[m.to];
      const res = G.apply(m);
      this.cell[m.from] = b; this.cell[m.to] = a;
      await Promise.all([hop(a, this.pos(m.to), 0.3, 0.06), b && hop(b, this.pos(m.from), 0.3, 0.06)]);
      return res;
    }
    if (m.kind !== 'move' && m.kind !== 'attack') { const res = G.apply(m); this.setup(this.ex); return res; }
    const mesh = this.cell[m.from], victim = this.cell[m.to];
    const res = G.apply(m), ev = (res.events || []).find(e => e.type === 'attack');
    if (!ev) { this.cell[m.from] = null; this.cell[m.to] = mesh; await hop(mesh, this.pos(m.to), 0.3, 0.03); return res; }
    // An attack: the attacker steps up to the defender, both are shown, and the loser leaves the board.
    const half = this.pos(m.from).lerp(this.pos(m.to), 0.45);
    await hop(mesh, half, 0.25, 0.02); if (tok !== play.token) return res;
    // The real ids, now known to both sides (online the page's backs became ranks in the state before the move).
    mesh.userData.id = ev.a; victim.userData.id = ev.d; this.paint();
    await wait(800); if (tok !== play.token) return res;
    const out = p => { const o = this.ownerOf(p.userData.id); this.layLost(p, o, this.lost[o]++); };
    this.cell[m.from] = null; this.cell[m.to] = null;
    if (ev.res === 'att' || ev.res === 'both') out(victim);
    if (ev.res === 'def' || ev.res === 'both') out(mesh);
    if (ev.res === 'att' && !ev.scout) { this.cell[m.to] = mesh; await hop(mesh, this.pos(m.to), 0.2, 0.02); }
    else if (ev.res !== 'def' && ev.res !== 'both') { this.cell[m.from] = mesh; await hop(mesh, this.pos(m.from), 0.2, 0.02); }
    if (ev.res === 'def' || ev.res === 'none') this.cell[m.to] = victim;
    if (tok !== play.token) return res;
    this.paint();
    return res;
  },
  onFinish() { if (this.ex) this.setup(this.ex); }, // every piece shown (online, the referee shows the other army at the end)
  count(pl) { const G = GAMES.lattaque; return G.board.filter(id => id !== null && this.ownerOf(id) === pl).length; },
  score() { return [['You', this.count(0)], ['Scribe', this.count(1)], 'pieces standing']; },
};
