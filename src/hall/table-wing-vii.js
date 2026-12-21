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
