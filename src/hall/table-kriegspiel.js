// Kriegspiel on your own board: only your army stands on it (both, once the game is over). The enemy moves behind
// the screen; the umpire's words come in the message line, a capture is marked on its square, and a piece of
// yours taken goes to the table's edge. Pick a piece, then a ring: a move the umpire refuses is answered "No",
// and you try again. Online, and with a friend at this screen, the board is laid out from the seat at it.
const KRIEGSPIEL_P = {
  camW: 0.94, camD: 0.82, camElev: 62,
  intro() { const G = GAMES.kriegspiel; return `${G.people ? `You play ${G.COLS[ME()]}.` : 'You play White and move first.'} You see only your own pieces. ` + this.prompt(); },
  prompt() { return GAMES.kriegspiel.prompt0(ME()); },
  choosePrompt() { return GAMES.kriegspiel.prompt0(ME()); },
  y: () => GAMES.kriegspiel.surface,
  // Square i on the board, turned so the seat at this screen sits at the near edge.
  pos(i) { const f = ME() === 1, c = f ? 7 - (i & 7) : i & 7, r = f ? 7 - (i >> 3) : i >> 3; return V3((c - 3.5) * KG_S, this.y(), (3.5 - r) * KG_S); },
  lostSpot(k) { return V3(0.47, TOP + 0.03, 0.3 - (k % 8) * 0.075); },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; (this.pieces || []).forEach(m => ex.group.remove(m));
    this.pieces = []; this.cell = Array(64).fill(null); this.lost = 0;
    if (!this.mark || this.mark.parent !== ex.group) {
      this.mark = new THREE.Mesh(new THREE.RingGeometry(0.024, 0.033, 28), new THREE.MeshBasicMaterial({ color: 0xc0392b, transparent: true, opacity: 0.85, depthWrite: false }));
      this.mark.rotation.x = -Math.PI / 2; ex.group.add(this.mark);
    }
    this.mark.visible = false;
    this.sync(true);
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.pieces || []).forEach(m => ex.group.remove(m)); this.pieces = [];
    if (this.mark) ex.group.remove(this.mark); this.mark = null;
  },
  make(t, pl, i) {
    const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x241810 : 0xeee0c0, roughness: pl ? 0.35 : 0.4 });
    const o = CHESS_SHAPES['xkqbnrp'[t]](mat); o.userData.mats = [mat]; o.userData.t = t; o.userData.pl = pl;
    o.rotation.y = (pl ? -1 : 1) * (ME() === 1 ? -1 : 1) * Math.PI / 2;
    o.position.copy(this.pos(i)); this.ex.group.add(o); this.pieces.push(o); return o;
  },
  // Every piece this seat may see, where the state says: its own army, and both armies at the end.
  sync(instant) {
    const G = GAMES.kriegspiel, jobs = [], want = Array(64).fill(null);
    for (const pl of G.over ? [0, 1] : [ME()]) { const sd = G.side[pl]; if (sd) for (let i = 0; i < 64; i++) if (sd.b[i]) want[i] = [sd.b[i], pl]; }
    for (let i = 0; i < 64; i++) {
      const m = this.cell[i], w = want[i];
      if (m && (!w || m.userData.t !== w[0] || m.userData.pl !== w[1])) {
        this.cell[i] = null;
        if (!w && m.userData.pl === ME() && !G.over) jobs.push(hop(m, this.lostSpot(this.lost++), 0.4, 0.1)); else { this.ex.group.remove(m); this.pieces = this.pieces.filter(p => p !== m); }
      }
      if (w && !this.cell[i]) this.cell[i] = this.make(w[0], w[1], i);
    }
    return instant ? null : Promise.all(jobs);
  },
  meshesFor(m) { return m.pl === ME() && m.from !== undefined ? [this.cell[m.from]] : []; },
  ringFor(m) { return m.pl === ME() && m.to !== undefined && !m.hidden ? this.pos(m.to) : null; },
  fromFor(m) { return m.pl === ME() && m.from !== undefined && !m.hidden ? this.pos(m.from) : null; },
  async play(m) {
    const G = GAMES.kriegspiel, tok = play.token, mine = m.pl === ME() && !m.hidden, mesh = mine ? this.cell[m.from] : null;
    const res = G.apply(m);
    const ok = res.moveFacts ? res.moveFacts.ok : m.ok !== undefined ? m.ok : true;
    if (mine && ok && mesh && G.side[m.pl] && G.side[m.pl].b[m.to]) {
      // One's own move: the piece goes, and a castling rook after it; a pawn on the last rank becomes a queen.
      this.cell[m.from] = null; const was = this.cell[m.to]; if (was) { this.ex.group.remove(was); this.pieces = this.pieces.filter(p => p !== was); }
      this.cell[m.to] = mesh;
      await hop(mesh, this.pos(m.to), 0.32, mesh.userData.t === 4 ? 0.08 : 0.03);
      if (tok !== play.token) return res;
    } else if (mine && !ok && mesh) {
      // "No": the piece twitches where it stands.
      const p = mesh.position.clone(); await tween(0.3, t => { mesh.position.x = p.x + Math.sin(t * 30) * 0.004 * (1 - t); }); mesh.position.copy(p);
      sfx.notify && sfx.notify();
    }
    const cap = res.caps && res.caps.length ? res.caps[0] : null;
    if (cap !== null && cap !== undefined) { this.mark.position.copy(this.pos(cap)); this.mark.position.y = this.y() + 0.002; this.mark.visible = true; }
    else if (ok) this.mark.visible = false;
    await this.sync(false);
    return res;
  },
  score() {
    const G = GAMES.kriegspiel, n = s => (G.side[s] ? G.side[s].b.filter(Boolean).length : 16 - G.log.filter(a => a.kind === 'move' && a.pl !== s && a.cap !== null).length);
    const me = ME(), them = 1 - me;
    return [[G.people ? G.COLS[me] : 'You', n(me)], [G.people ? G.COLS[them] : 'Scribe', n(them)], `pieces · move ${(G.ply >> 1) + 1}`];
  },
};
