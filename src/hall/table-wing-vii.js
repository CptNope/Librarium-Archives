/* Wing VII at the table: Nim, Kayles, Sim, the Tower of Hanoi and the Fifteen Puzzle. Each lays its pieces out from
 * the engine's state (setup), so a game taken back with Undo or carried on from a file is set out as it stands. */
const NIM_P = {
  camW: 0.62, camD: 0.42, camElev: 62,
  intro() { return 'You move first. ' + GAMES.nim.prompt0(); },
  prompt: () => GAMES.nim.prompt0(),
  setup(ex) {
    const G = GAMES.nim, rows = G.heaps.length, start = G.heaps.map((n, k) => n); // counters still in the heaps
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    this.ex = ex; this.rows = rows; this.cells = G.heaps.map(() => []); this.dish = 0; ex.pieces = [];
    G.heaps.forEach((n, heap) => { for (let k = 0; k < n; k++) { const m = nmCounter(); m.position.copy(nmAt(heap, k, rows)); ex.group.add(m); ex.pieces.push(m); this.cells[heap].push(m); } });
    // The counters already taken, in the dish.
    const taken = ({ bouton: 12, marienbad: 16, big: 32 }[G.variant] || 0) - G.total;
    for (let k = 0; k < taken; k++) { const m = nmCounter(); m.position.copy(nmDish(this.dish++)); ex.group.add(m); ex.pieces.push(m); }
    void start;
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  // A move is the counter clicked: it and every counter to its right in its heap.
  meshesFor(m) { const row = this.cells[m.heap]; return [row[row.length - m.take]]; },
  ringFor: () => null,
  async play(m) {
    const G = GAMES.nim, tok = play.token, row = this.cells[m.heap], gone = row.splice(row.length - m.take, m.take);
    const res = G.apply(m);
    for (const c of gone.reverse()) { if (tok !== play.token) break; sfx.place && sfx.place(); await hop(c, nmDish(this.dish++), 0.22, 0.05); }
    return res;
  },
  score: () => { const G = GAMES.nim; return [['Left', G.total], ['Heaps', G.heaps.join(' · ')], G.misere ? 'the last counter loses' : 'the last counter wins']; },
};

const KAYLES_P = {
  camW: 1.02, camD: 0.3, camElev: 48, ringScale: 0.55, oneClick: true,
  intro() { return 'You move first. ' + GAMES.kayles.prompt0(); },
  prompt: () => GAMES.kayles.prompt0(),
  setup(ex) {
    const G = GAMES.kayles;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    this.ex = ex; ex.pieces = [];
    this.pins = G.up.map((u, i) => { const p = kyPin(); p.position.copy(kyAt(i, G.n)); if (!u) this.fell(p, i); ex.group.add(p); ex.pieces.push(p); return p; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  fell(p, i) { kyDown(p, i); p.position.copy(kyDownAt(i, GAMES.kayles.n)); },
  meshesFor(m) { return m.two ? [this.pins[m.at], this.pins[m.at + 1]] : [this.pins[m.at]]; },
  // Rings at the pin for one, between the two for a pair.
  ringFor(m) { const n = GAMES.kayles.n, a = kyAt(m.at, n); if (m.two) a.x += KY_S / 2; a.y = GAMES.kayles.surface; a.z += 0.05; return a; },
  async play(m) {
    const G = GAMES.kayles, res = G.apply(m), hit = m.two ? [m.at, m.at + 1] : [m.at];
    await Promise.all(hit.map(i => { const p = this.pins[i]; return Promise.all([tween(0.35, k => { p.rotation.x = -Math.PI / 2 * k * k; p.rotation.z = KY_TILT(i) * k; }), hop(p, kyDownAt(i, G.n), 0.35, 0.01)]); }));
    return res;
  },
  score: () => { const G = GAMES.kayles; return [['Standing', G.standing], ['Runs', (G.up.map(u => (u ? '|' : ' ')).join('').trim().split(/\s+/).filter(Boolean).map(r => r.length).join(' · ')) || '0'], 'the last pin wins']; },
};

const SIM_P = {
  camW: 0.62, camElev: 74, ringScale: 0.6,
  intro() { return 'You draw in red and go first. ' + this.prompt(); },
  prompt: () => 'Choose a ring to draw that line in your colour. Do not close a triangle of your own.',
  y: () => GAMES.sim.surface + 0.001,
  lineMesh(e, pl) {
    const [a, b] = GAMES.sim.EDGES[e], A = smDot(a), B = smDot(b), len = A.distanceTo(B);
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.002, 0.006), new THREE.MeshBasicMaterial({ color: SM_COL[pl] }));
    m.position.set((A.x + B.x) / 2, this.y() + pl * 0.0004, (A.z + B.z) / 2); m.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); return m;
  },
  setup(ex) {
    const G = GAMES.sim;
    (ex.pieces || []).forEach(m => { ex.group.remove(m); m.geometry.dispose(); });
    this.ex = ex; ex.pieces = [];
    G.by.forEach((pl, e) => { if (pl < 0) return; const m = this.lineMesh(e, pl); ex.group.add(m); ex.pieces.push(m); });
  },
  leave(ex) { (ex.pieces || []).forEach(m => { ex.group.remove(m); m.geometry.dispose(); }); ex.pieces = []; },
  meshesFor: () => [],
  // A ring on the line: at its middle, or a third of the way along for the three long diagonals, which cross at the centre.
  ringFor(m) { const [a, b] = GAMES.sim.EDGES[m.e], t = b - a === 3 ? 0.32 : 0.5, A = smDot(a), B = smDot(b); return V3(A.x + (B.x - A.x) * t, this.y(), A.z + (B.z - A.z) * t); },
  async play(m) {
    const G = GAMES.sim, res = G.apply(m), line = this.lineMesh(m.e, m.pl);
    this.ex.group.add(line); this.ex.pieces.push(line);
    await tween(0.25, k => { line.scale.set(Math.max(0.01, k), 1, 1); });
    if (G.tri) for (const e of G.tri) { const t = this.lineMesh(e, m.pl); t.scale.set(1, 1, 2.4); t.position.y += 0.0008; this.ex.group.add(t); this.ex.pieces.push(t); }
    return res;
  },
  score: () => { const G = GAMES.sim; return [['You', G.by.filter(p => p === 0).length], ['Scribe', G.by.filter(p => p === 1).length], 'lines of 15']; },
};

const HANOI_P = {
  camW: 0.72, camD: 0.34, camElev: 34, ringScale: 0.7, oneClick: true,
  intro() { return GAMES.hanoi.prompt0(); },
  prompt: () => GAMES.hanoi.prompt0(),
  choosePrompt: () => GAMES.hanoi.prompt0(),
  setup(ex) {
    const G = GAMES.hanoi;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    this.ex = ex; ex.pieces = []; this.disc = [];
    G.pegs.forEach((p, peg) => p.forEach((d, level) => { const m = hnDisc(d); m.position.copy(hnAt(peg, level)); ex.group.add(m); ex.pieces.push(m); this.disc[d] = m; }));
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  meshesFor(m) { return m.disc ? [this.disc[m.disc]] : []; },
  ringFor(m) { if (m.disc === undefined) return null; const G = GAMES.hanoi, at = hnAt(m.to, G.pegs[m.to].length); at.y = G.surface + 0.002; at.z += 0.07; return at; },
  async play(m) {
    const G = GAMES.hanoi;
    if (m.disc === undefined) return G.apply(m);
    const d = this.disc[m.disc], to = hnAt(m.to, G.pegs[m.to].length), res = G.apply(m);
    await hop(d, to, 0.32, 0.2);
    return res;
  },
  score: () => { const G = GAMES.hanoi; return [['Moves', G.moves], ['Fewest', G.least], `${G.pegs[2].length} of ${G.n} discs home`]; },
};

const FIFTEEN_P = {
  camW: 0.36, camD: 0.3, camElev: 70,
  intro() { return GAMES.fifteen.prompt0(); },
  prompt: () => GAMES.fifteen.prompt0(),
  choosePrompt: () => GAMES.fifteen.prompt0(),
  setup(ex) {
    const G = GAMES.fifteen;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    this.ex = ex; ex.pieces = []; this.at = Array(16).fill(null);
    G.t.forEach((v, i) => { if (!v) return; const m = ffBlock(v); m.position.copy(ffAt(i)); ex.group.add(m); ex.pieces.push(m); this.at[i] = m; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  meshesFor(m) { return m.from === undefined ? [] : [this.at[m.from]]; },
  ringFor: () => null,
  async play(m) {
    const G = GAMES.fifteen;
    if (m.from === undefined) return G.apply(m);
    const b = this.at[m.from]; this.at[m.to] = b; this.at[m.from] = null;
    const res = G.apply(m);
    await hop(b, ffAt(m.to), 0.14, 0.004);
    return res;
  },
  score: () => { const G = GAMES.fifteen; return [['In place', `${G.placed} of 15`], ['Slides', G.moves], G.variant === 'easy' ? 'a light scramble' : 'a full scramble']; },
};

const TANGRAM_P = {
  camW: 0.8, camD: 0.46, camElev: 70, ringScale: 0.32,
  intro() { return `${GAMES.tangram.fig.label}. ` + GAMES.tangram.prompt0(); },
  prompt: () => GAMES.tangram.prompt0(),
  choosePrompt: () => GAMES.tangram.prompt0(),
  setup(ex) {
    const G = GAMES.tangram;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.clear(ex);
    this.ex = ex; ex.pieces = []; this.f = tgFrame(G.fig); this.bf = tgBoxFrame(); this.home = tgHome();
    this.inlay = tgFigure(ex.group, G.fig); ex.pieces.push(...this.inlay);
    this.mesh = G.PIECES.map((t, i) => { const m = this.make(i); ex.group.add(m); ex.pieces.push(m); return m; });
  },
  clear(ex) { (ex.pieces || []).forEach(m => { ex.group.remove(m); m.geometry.dispose(); }); ex.pieces = []; },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); this.clear(ex); },
  // A piece's slab where the engine has it: on the figure, held above the box turned as it is, or in the box.
  make(i, mat) {
    const G = GAMES.tangram, t = G.PIECES[i], p = G.placed[i];
    let pts, y = TOP + 0.0215;
    if (p) pts = G.poly(t, p.k, p.f, p.x, p.y).map(this.f);
    else {
      const home = this.home[i].map(this.bf), hx = home.reduce((a, q) => a + q[0], 0) / home.length, hz = home.reduce((a, q) => a + q[1], 0) / home.length;
      y = TOP + 0.028;
      if (G.hold === i) { const o = G.or[i], q = G.poly(t, o.k, o.f).map(this.f), cx = q.reduce((a, r) => a + r[0], 0) / q.length, cz = q.reduce((a, r) => a + r[1], 0) / q.length; pts = q.map(([x, z]) => [x - cx + TG_HAND.x, z - cz + TG_HAND.z]); y = TOP + 0.034; }
      else pts = home;
    }
    const m = tgSlab(pts, TGM_H, mat || tgPieceMat()); m.position.y = y; m.userData.mats = [m.material]; m.userData.i = i; return m;
  },
  redo(i) { const old = this.mesh[i], m = this.make(i, old.material); this.ex.group.remove(old); old.geometry.dispose(); this.ex.group.add(m); this.ex.pieces[this.ex.pieces.indexOf(old)] = m; this.mesh[i] = m; return { old, m }; },
  meshesFor(m) { return m.piece !== undefined && m.kind !== 'place' ? [this.mesh[m.piece]] : []; },
  ringFor(m) {
    if (m.kind !== 'place') return null;
    const G = GAMES.tangram, o = G.or[m.piece], q = G.poly(G.PIECES[m.piece], o.k, o.f, m.x, m.y).map(this.f);
    return V3(q.reduce((a, r) => a + r[0], 0) / q.length, TOP + 0.022, q.reduce((a, r) => a + r[1], 0) / q.length);
  },
  async play(m) {
    const G = GAMES.tangram, prev = G.hold, from = m.piece !== undefined ? this.mesh[m.piece].position.clone() : null;
    const res = G.apply(m);
    if (m.kind === 'giveup') return res;
    if (prev >= 0 && prev !== G.hold && m.kind !== 'place') this.redo(prev); // the piece held before goes back to the box
    const i = m.piece !== undefined ? m.piece : G.hold;
    const { m: mesh } = this.redo(i);
    if (from && (m.kind === 'place' || m.kind === 'hold' || m.kind === 'lift')) { const to = mesh.position.clone(); mesh.position.copy(from); sfx.place && sfx.place(); await hop(mesh, to, 0.25, 0.04); }
    return res;
  },
  score: () => { const G = GAMES.tangram; return [['Down', `${G.down} of 7`], ['Placings', G.moves], G.fig.label]; },
};

const ICOSIAN_P = {
  camW: 0.62, camD: 0.46, camElev: 70, ringScale: 0.38,
  intro() { const G = GAMES.icosian; return (G.fixed ? 'The Scribe has laid pegs 1 to 5. ' : '') + G.prompt0(); },
  prompt: () => GAMES.icosian.prompt0(),
  choosePrompt: () => GAMES.icosian.prompt0(),
  top: v => { const p = icAt(v); p.y = TOP + 0.036; return p; },
  setup(ex) {
    const G = GAMES.icosian;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    this.ex = ex; ex.pieces = []; this.pegs = []; this.cords = [];
    for (let n = 1; n <= 20; n++) { const p = icPeg(n); p.position.copy(icRack(n)); ex.group.add(p); ex.pieces.push(p); this.pegs.push(p); }
    G.path.forEach((v, k) => { this.pegs[k].position.copy(icAt(v)); if (k) this.cord(G.path[k - 1], v); });
    if (G.path.length === 20) this.cord(G.path[19], G.path[0]);
  },
  cord(a, b) { const c = icCord(this.top(a), this.top(b)); this.ex.group.add(c); this.ex.pieces.push(c); this.cords.push(c); return c; },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  meshesFor: () => [],
  ringFor(m) { if (m.v === undefined) return null; const p = icAt(m.v); p.y = TOP + 0.023; return p; },
  async play(m) {
    const G = GAMES.icosian, n = G.path.length, res = G.apply(m);
    if (m.kind === 'giveup') return res;
    if (m.kind === 'lift') { const peg = this.pegs[n - 1]; const c = this.cords.pop(); if (c) this.ex.group.remove(c); await hop(peg, icRack(n), 0.25, 0.06); return res; }
    const peg = this.pegs[n]; sfx.place && sfx.place(); await hop(peg, icAt(m.v), 0.3, 0.06);
    if (n) this.cord(G.path[n - 1], m.v);
    if (G.path.length === 20) this.cord(m.v, G.path[0]);
    return res;
  },
  score: () => { const G = GAMES.icosian; return [['Pegs', `${G.path.length} of 20`], ['Taken back', G.lifts], G.fixed ? 'the Scribe laid 1 to 5' : 'started anywhere']; },
};

const SPROUTS_P = {
  camW: 0.6, camD: 0.5, camElev: 74, ringScale: 0.3, markScale: 0.34,
  lastSpot() { const G = GAMES.sprouts, s = G.spots[G.newest]; return s ? sprtAt(s.x, s.y) : null; },
  intro() { return 'You move first. ' + this.prompt(); },
  prompt: () => 'Click a spot to see the lines you could draw from it. Whoever draws the last line wins.',
  choosePrompt: () => 'Click a ring to draw that line, with a new spot there; or click another spot.',
  setup(ex) {
    const G = GAMES.sprouts;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.clear(ex); this.ex = ex; this.spot = []; this.line = [];
    G.lines.forEach(l => this.addLine(sprtEven(l.pts)));
    G.spots.forEach(s => this.addSpot(s)); this.tint();
  },
  clear(ex) { (ex.pieces || []).forEach(m => { ex.group.remove(m); m.geometry.dispose(); }); ex.pieces = []; },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); this.clear(ex); },
  addLine(even) { const m = sprtLay(sprtRibbon(SPRT_INK), even); m.userData.even = even; this.ex.group.add(m); this.ex.pieces.push(m); this.line.push(m); return m; },
  addSpot(s) { const m = sprtSpot(); m.position.copy(sprtAt(s.x, s.y)); this.ex.group.add(m); this.ex.pieces.push(m); this.spot.push(m); return m; },
  tint() { const G = GAMES.sprouts; this.spot.forEach((m, v) => m.material.color.setHex(G.ends(v) > 2 ? 0x3f372e : 0x0c0a08)); }, // a spot with three lines is spent
  meshesFor(m) { return m.a === m.b ? [this.spot[m.a]] : [this.spot[m.a], this.spot[m.b]]; },
  ringFor(m) { const r = GAMES.sprouts.route(m.id); return sprtAt(r.x, r.y); },
  // The way each line would go, faint, for as long as its ring is up.
  ringExtra(m) { const r = GAMES.sprouts.route(m.id); return sprtLay(sprtRibbon(new THREE.MeshBasicMaterial({ color: 0x9a4a00, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), 0.0026), sprtEven(r.pts), 0.0008); },
  async play(m) {
    const G = GAMES.sprouts, r = G.route(m.id), d = G.drawn(m.id), whole = sprtEven(r.pts), pen = sprtLay(sprtRibbon(SPRT_INK), whole), n = pen.geometry.index.count;
    const res = G.apply(m);
    pen.geometry.setDrawRange(0, 0); this.ex.group.add(pen); this.ex.pieces.push(pen);
    await tween(0.55, k => pen.geometry.setDrawRange(0, Math.ceil(k * n / 6) * 6));
    this.ex.group.remove(pen); this.ex.pieces.splice(this.ex.pieces.indexOf(pen), 1); pen.geometry.dispose();
    d.lines.slice(-2).forEach(l => this.addLine(sprtEven(l.pts))); this.addSpot(d.spots[d.spots.length - 1]); this.tint();
    sfx.place && sfx.place();
    // The drawing moves over to leave room for the next line.
    const from = this.line.map(x => x.userData.even), to = G.lines.map(l => sprtEven(l.pts)), s0 = this.spot.map(x => x.position.clone()), s1 = G.spots.map(s => sprtAt(s.x, s.y));
    await tween(0.5, k => {
      this.line.forEach((x, i) => sprtLay(x, from[i].map((p, q) => [p[0] + (to[i][q][0] - p[0]) * k, p[1] + (to[i][q][1] - p[1]) * k])));
      this.spot.forEach((x, i) => x.position.lerpVectors(s0[i], s1[i], k));
    });
    this.line.forEach((x, i) => { x.userData.even = to[i]; sprtLay(x, to[i]); }); this.spot.forEach((x, i) => x.position.copy(s1[i]));
    return res;
  },
  score: () => { const G = GAMES.sprouts; return [['Lines drawn', G.turns], ['Live spots', G.spots.filter((_, v) => G.ends(v) < 3).length], `at most ${3 * +G.variant - 1} moves`]; },
};
