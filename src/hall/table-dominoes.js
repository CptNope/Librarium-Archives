// Online, the table is laid out from the local player's seat (ME()): their tiles stand facing them, near. A tile
// the other player holds, or one still in the boneyard, comes as a back (a negative number): a blank tile.
const DOMINOES_P = {
  camW: 1.2, ringScale: 0.55,
  intro() { return (GAMES.dominoes.n > 2 ? `${GAMES.dominoes.n} play, five tiles each, in turn to the left. ` : '') + 'You lead first, with any tile. ' + this.prompt(); },
  prompt() {
    const G = GAMES.dominoes;
    if (!G.ends) return 'Click any tile in your hand to lead.';
    const ms = G.legal(ME());
    if (ms[0] && ms[0].kind === 'draw') return `Open ends: ${G.ends[0]} and ${G.ends[1]}. Nothing in your hand fits, so draw from the boneyard.`;
    if (ms[0] && ms[0].kind === 'pass') return `Open ends: ${G.ends[0]} and ${G.ends[1]}. Nothing fits and only two tiles are left in the boneyard, so you pass.`;
    return `Open ends: ${G.ends[0]} and ${G.ends[1]}. Click a glowing tile to play it; if it fits both ends, pick the ring.`;
  },
  SP: DM_L + 0.004, ROW: 0.07,
  // Where the k-th tile out from the first one sits: rows of six, snaking back and forth.
  arm(k) {
    if (k === 0) return { x: 0, z: 0, dir: 1 };
    const sg = k > 0 ? 1 : -1, j = Math.abs(k), SP = this.SP;
    if (j <= 6) return { x: sg * j * SP, z: 0, dir: sg };
    if (j <= 12) return { x: sg * (6.5 - (j - 6)) * SP, z: -sg * this.ROW, dir: -sg };
    return { x: sg * (0.5 + (j - 12)) * SP, z: -sg * 2 * this.ROW, dir: sg };
  },
  setup(ex) {
    const G = GAMES.dominoes;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.tiles) ex.tiles = Array.from({ length: 28 }, (_, t) => { const m = dmTile(t); ex.group.add(m); return m; });
    if (!ex.backs) ex.backs = new Map();
    this.ex = ex; this.left = G.lead || 0;
    ex.tiles.forEach(m => { m.visible = false; m.rotation.order = 'XYZ'; m.rotation.set(0, 0, 0); });
    ex.backs.forEach(m => { m.visible = false; });
    G.yard.forEach((t, k) => { const m = this.tile(t); m.rotation.set(Math.PI, Math.PI / 2, 0); m.position.copy(this.yardPos(k)); });
    G.line.forEach((p, i) => { const k = i - this.left, m = this.tile(p.t); m.position.copy(this.linePos(k)); m.rotation.set(0, this.turn(k, p, p.t), 0); }); // a game picked up part way
    this.layHands(false);
  },
  // The mesh for a tile: its own, or for a back, a blank tile of its own.
  tile(t) {
    const ex = this.ex;
    if (t >= 0) { ex.tiles[t].visible = true; return ex.tiles[t]; }
    let m = ex.backs.get(t); if (!m) { m = dmTile(0); ex.group.add(m); ex.backs.set(t, m); }
    m.visible = true; return m;
  },
  // Which way round a tile lies in the line at place k, so the half that joins it faces back along the line.
  turn(k, p, t) {
    const a = this.arm(k), [lo] = GAMES.dominoes.TILES[t];
    const inner = k === 0 ? p.l : k > 0 ? p.l : p.r, outer = k === 0 ? p.r : k > 0 ? p.r : p.l;
    return (a.dir > 0 ? inner : outer) === lo ? 0 : Math.PI;
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.tiles || []).forEach(m => { m.visible = false; }); (ex.backs || new Map()).forEach(m => { m.visible = false; }); },
  // The boneyard: beside the line on the right at two; at three or four (a hand on each side) in the far right corner.
  yardPos(k) {
    const G = GAMES.dominoes;
    if (G.n > 2) return V3(0.34 + (k % 4) * (DM_Wd + 0.008), G.surface + DM_H / 2, -0.44 + ((k / 4) | 0) * (DM_L + 0.006));
    return V3(0.49 + (k % 2) * (DM_Wd + 0.008), G.surface + DM_H / 2, -0.25 + ((k / 2) | 0) * (DM_L + 0.006));
  },
  // Where a seat's hand stands, from this screen's seat: near, then round to the left (left, far, right at four;
  // left and right at three).
  side(pl) { const n = GAMES.dominoes.n || 2, rel = (pl - ME() + n) % n; return n === 2 ? ['near', 'far'][rel] : n === 3 ? ['near', 'left', 'right'][rel] : ['near', 'left', 'far', 'right'][rel]; },
  handPos(pl, k, n) {
    const side = this.side(pl), y = GAMES.dominoes.surface + DM_Wd / 2, sp = DM_L + 0.005;
    if (side === 'left' || side === 'right') {
      const per = 7, row = (k / per) | 0, kk = k % per, m = Math.min(n - row * per, per), along = (kk - (m - 1) / 2) * sp;
      return side === 'left' ? V3(-(0.54 - row * 0.055), y, along) : V3(0.54 - row * 0.055, y, -along);
    }
    const per = 13, row = (k / per) | 0, kk = k % per, m = Math.min(n - row * per, per);
    return V3(-0.04 + (kk - (m - 1) / 2) * sp, y, (side === 'near' ? 1 : -1) * (0.36 - row * 0.055));
  },
  // A tile in a hand leans toward its owner: face up to this screen's own hand, its back to the rest of the table.
  standIn(m, pl) {
    const side = this.side(pl), tilt = side === 'near' ? Math.PI / 2 - 0.35 : -Math.PI / 2 + 0.35;
    m.rotation.order = 'YXZ'; m.rotation.set(tilt, side === 'left' ? Math.PI / 2 : side === 'right' ? -Math.PI / 2 : 0, 0);
  },
  async layHands(animate) {
    const G = GAMES.dominoes, jobs = [];
    for (const pl of G.hands.keys()) {
      const h = G.hands[pl].slice().sort((x, y) => x - y);
      h.forEach((t, k) => {
        const m = this.tile(t), to = this.handPos(pl, k, h.length);
        this.standIn(m, pl);
        if (animate) jobs.push(hop(m, to, 0.25, 0.02)); else m.position.copy(to);
      });
    }
    await Promise.all(jobs);
  },
  linePos(k) { const a = this.arm(k); return V3(a.x, GAMES.dominoes.surface + DM_H / 2, a.z); },
  meshesFor(m) { return m.kind === 'play' ? [this.tile(m.t)] : []; },
  ringFor(m) {
    if (m.kind !== 'play') return null;
    const G = GAMES.dominoes;
    if (!G.ends) return this.linePos(0).setY(GAMES.dominoes.surface);
    const k = m.side === 0 ? -(this.left + 1) : G.line.length - this.left;
    return this.linePos(k).setY(GAMES.dominoes.surface);
  },
  async play(m) {
    const G = GAMES.dominoes, tok = play.token;
    const k = m.kind === 'play' ? (!G.ends ? 0 : m.side === 0 ? -(this.left + 1) : G.line.length - this.left) : null;
    const res = G.apply(m);
    if (m.kind === 'draw') {
      const tile = this.tile(res.drew);
      this.standIn(tile, m.pl);
      await this.layHands(true);
      return res;
    }
    if (m.kind !== 'play') return res;
    if (m.side === 0 && k !== 0) this.left++;
    const tile = this.tile(m.t), rotY = this.turn(k, res.placed, m.t); // the half that joins the line faces back along it
    tile.rotation.order = 'XYZ'; // (from a hand at the side, it turned first; on the line it lies flat)
    const from = tile.rotation.clone(), to = this.linePos(k);
    const p0 = tile.position.clone();
    await tween(0.35, e => {
      tile.position.lerpVectors(p0, to, e); tile.position.y += Math.sin(e * Math.PI) * 0.05;
      tile.rotation.set(from.x * (1 - e), from.y + (rotY - from.y) * e, 0);
    }, e => e);
    if (tok !== play.token) return res;
    await this.layHands(true);
    return res;
  },
  score: () => { const G = GAMES.dominoes; return [['You', G.hands[0].length], ['Scribe', G.hands[1].length], `tiles · ${G.yard.length} in the boneyard`]; },
  scores: () => { const G = GAMES.dominoes; return multiScores(s => G.hands[s].length, `tiles · ${G.yard.length} in the boneyard`); },
};
