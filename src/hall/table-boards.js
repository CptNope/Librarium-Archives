/* Presenters for Asalto, Agon, Four in a Row, Bulls and Cows and Sugoroku (the tables are in build-boards.js). */
const ASALTO_P = {
  camW: 0.96, camElev: 62,
  intro() { return ME() === 1 ? 'You have the two officers in the fortress. The soldiers move first.' : 'Your soldiers move first. ' + this.prompt(); },
  prompt: () => (ME() === 1 ? 'Choose an officer, then a ring. A ring beyond a soldier takes it.' : 'Choose a soldier, then a ring nearer the fortress.'),
  setup(ex) {
    const G = GAMES.asalto; clsShow(ex, false); clsClear(ex); this.ex = ex; this.cell = Array(49).fill(null); this.lost = 0;
    for (let i = 0; i < 49; i++) if (G.b[i]) { const m = this.cell[i] = astMan(G.b[i] === 2); ex.group.add(m); ex.pieces.push(m); m.position.copy(this.pos(i)); }
    for (let k = G.soldiers; k < 24; k++) { const m = astMan(false); ex.group.add(m); ex.pieces.push(m); m.position.copy(this.lostSpot(this.lost++)); }
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  pos(i) { const p = astAt(i); return V3(p.x, GAMES.asalto.surface, p.z); },
  lostSpot(k) { return V3(0.56 + (k % 2) * 0.055, TOP, -0.36 + ((k / 2) | 0) * 0.06); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.asalto, tok = play.token, man = this.cell[m.from], gone = m.caps.map(c => this.cell[c]);
    this.cell[m.from] = null; m.caps.forEach(c => { this.cell[c] = null; }); this.cell[m.to] = man;
    const res = G.apply(m); let k = 0;
    for (const sq of m.path) { if (tok !== play.token) return res; await hop(man, this.pos(sq), m.caps.length ? 0.3 : 0.24, m.caps.length ? 0.1 : 0.02); const v = gone[k++]; if (v) hop(v, this.lostSpot(this.lost++), 0.4, 0.14); }
    for (const i of res.huffed || []) { const o = this.cell[i]; this.cell[i] = null; if (o) { await wait(200); await hop(o, V3(-0.58, TOP, -0.3 + (G.officers ? 0 : 0.08)), 0.5, 0.18); } }
    await wait(120); return res;
  },
  score: () => { const G = GAMES.asalto; return [['Soldiers', G.soldiers], ['In the fortress', G.held() + ' of 9'], '']; },
};

const AGON_P = {
  camW: 1.12, camD: 0.76, camZ: 0.05, camElev: 64, ringScale: 0.95,
  intro() { return (ME() === 1 ? 'You have the red queen, at the far corner. ' : 'You have the white queen, at the corner nearest you, and go first. ') + this.prompt(); },
  prompt() {
    const G = GAMES.agon, s = ME();
    if (G.hand[s]) return `Place a guard: ${G.hand[s]} to go.`;
    if (G.out[s].length) { const q = G.out[s].some(i => i >= 0 && (G.b[i] === 2 || G.b[i] === 4)); return q ? 'Your queen is captured. Put her back on any ring.' : `${G.out[s].length > 1 ? `${G.out[s].length} of your guards are` : 'Your guard is'} captured. Put ${G.out[s].length > 1 ? 'one' : 'it'} back on the outer ring.`; }
    if (play.moves && play.moves.length === 1 && play.moves[0].pass) return 'You are shut in, with no move: press Pass.';
    return 'Choose a piece, then a ring: one step inwards or round.';
  },
  choosePrompt() { return this.prompt(); },
  setup(ex) {
    const G = GAMES.agon; clsShow(ex, false); clsClear(ex); this.ex = ex; this.cell = Array(91).fill(null);
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.add(v > 2 ? 1 : 0, v === 2 || v === 4, this.pos(i)); });
    this.spare = [0, 1].map(pl => Array.from({ length: G.hand[pl] }, (_, k) => this.add(pl, false, this.spareAt(pl, k)))); this.tip(true);
  },
  add(pl, queen, at) { const m = agnPiece(pl, queen); m.position.copy(at); this.ex.group.add(m); this.ex.pieces.push(m); return m; },
  spareAt(pl, k) { return V3((pl ? -1 : 1) * 0.57, TOP, (pl ? -1 : 1) * (0.1 + k * 0.066)); },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  pos(i) { const p = agnXZ(i); return V3(p.x, GAMES.agon.surface, p.z); },
  tip(now) { // a captured piece leans until it is put back
    const G = GAMES.agon; this.cell.forEach((m, i) => { if (!m) return; const lean = G.out[0].includes(i) || G.out[1].includes(i) ? 0.62 : 0, a = m.rotation.z; if (Math.abs(a - lean) < 0.01) return; const lift = x => { m.rotation.z = x; m.position.y = G.surface + Math.sin(x) * 0.022; }; if (now) lift(lean); else tween(0.3, k => lift(a + (lean - a) * k)); });
  },
  meshesFor(m) { return m.from !== undefined ? [this.cell[m.from]] : []; },
  ringFor(m) { return m.pass ? null : this.pos(m.to); },
  fromFor(m) { return m.from !== undefined ? this.pos(m.from) : null; },
  async play(m) {
    if (m.pass) return GAMES.agon.apply(m);
    const G = GAMES.agon, res = G.apply(m), man = m.kind === 'place' ? this.spare[m.pl].pop() : this.cell[m.from];
    if (m.from !== undefined) this.cell[m.from] = null; this.cell[m.to] = man; man.rotation.z = 0;
    await hop(man, this.pos(m.to), m.kind ? 0.5 : 0.28, m.kind ? 0.16 : 0.025); this.tip(); if (res.caps.length) await wait(300);
    return res;
  },
  score: () => { const G = GAMES.agon, home = pl => G.INNER.filter(i => G.b[i] === pl * 2 + 1).length; return [['You', home(0) + ' of 6'], ['Scribe', home(1) + ' of 6'], 'guards round the throne']; },
};

const FOURROW_P = {
  camW: 1.14, camD: 0.66, camY: 0.2, camElev: 36, ringScale: 0.62, oneClick: true, oneSide: true, // both players sit at the front of it
  intro() { return ME() === 1 ? 'You have the light balls. The dark balls go first.' : 'You have the dark balls and go first. ' + this.prompt(); },
  prompt: () => 'Choose a chute to drop a ball down.',
  choosePrompt: () => 'Choose a chute to drop a ball down.',
  setup(ex) {
    const G = GAMES.fourrow; clsShow(ex, false); clsClear(ex); this.ex = ex; this.at = Array(42).fill(null); this.tray = [[], []];
    const add = (pl, p) => { const b = firBall(pl); b.position.copy(p); b.rotation.set(rand(0, 6), rand(0, 6), 0); ex.group.add(b); ex.pieces.push(b); return b; };
    const side = pl => (ME() === 1 ? 1 - pl : pl); this.used = [0, 0];
    G.b.forEach((v, q) => { if (v) { this.at[q] = add(v - 1, firAt((q / 6) | 0, q % 6)); this.used[v - 1]++; } });
    for (const pl of [0, 1]) for (let k = 0; k < 21 - this.used[pl]; k++) this.tray[pl].push(add(pl, firTray(side(pl), k)));
    if (G.line) this.light(G.line);
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  meshesFor: () => [],
  ringFor(m) { return V3((m.col - 3) * FIR.u, GAMES.fourrow.surface + 0.002, FIR.z + 0.115); },
  fromFor: () => null,
  light(line) { line.forEach(q => { const b = this.at[q]; if (!b) return; b.material = b.material.clone(); b.material.emissive = new THREE.Color(0xf6a01a); b.material.emissiveIntensity = 0.45; }); },
  async play(m) {
    const G = GAMES.fourrow, res = G.apply(m), b = this.tray[m.pl].pop(), q = res.cell !== undefined ? res.cell : G.last, to = firAt((q / 6) | 0, q % 6), top = firAt(m.col, 6).setY(firAt(m.col, 6).y + 0.02), h = top.y - to.y;
    this.at[q] = b; await hop(b, top, 0.42, 0.12);
    await tween(0.16 + Math.sqrt(h) * 0.42, k => { const f = k / 0.72, y = f < 1 ? 1 - f * f : 0.055 * Math.sin((k - 0.72) / 0.28 * Math.PI) * Math.min(1, h * 4); b.position.y = to.y + h * Math.max(0, y); b.rotation.x += 0.03; }, k => k); // it falls, and knocks once
    b.position.copy(to); if (G.line) this.light(G.line); return res;
  },
  score: () => { const G = GAMES.fourrow; return [['Balls', G.ply], ['Places left', 42 - G.ply], 'four in a row wins']; },
};

/* Bulls and Cows: the sheet of the seat at this screen, with its guesses on the left and its own number, and the guesses
 * at it, on the right. The other side's number is never drawn before the end, and online never reaches the page. */
const BULLS_P = {
  camW: 0.88, camD: 0.6, camElev: 68, oneClick: true,
  intro() { return this.prompt(); },
  prompt() { return GAMES.bulls.prompt0(ME()); },
  choosePrompt() { return GAMES.bulls.prompt0(ME()); },
  setup(ex) {
    clsShow(ex, false); clsClear(ex); this.ex = ex;
    if (!this.canvas) { this.canvas = document.createElement('canvas'); this.canvas.width = BUL.px; this.canvas.height = BUL.py; this.map = new THREE.CanvasTexture(this.canvas); this.map.encoding = THREE.sRGBEncoding; this.map.anisotropy = MAX_ANISO; }
    const sheet = topPlane(ex.group, BUL.w, BUL.d, GAMES.bulls.surface + 0.0015, this.map, { roughness: 0.88 }); sheet.position.z = BUL.z; ex.pieces.push(sheet);
    this.tiles = Array.from({ length: 10 }, (_, d) => { const m = bulTile(d); ex.group.add(m); ex.pieces.push(m); return m; }); this.draw(true);
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  taken() { const G = GAMES.bulls, s = ME(); return G.over ? [] : G.stage === 'hide' ? (G.ready[s] ? [] : G.digits(s)) : G.toMove === s ? G.guess : []; },
  draw(now) {
    const G = GAMES.bulls, s = ME(), o = 1 - s, used = this.taken(), them = play.online ? 'Your friend\'s' : asFriend('The Scribe\'s');
    bulPaper(this.canvas.getContext('2d'), BUL.px, BUL.py, { n: G.n, leftTitle: G.over ? `${them} number` : 'Your guesses', rightTitle: 'Your number, and the guesses at it', left: G.tries[s], right: G.tries[o], top: G.over ? G.digits(o) : G.stage === 'guess' && G.toMove === s ? G.guess : [], mine: G.digits(s) });
    this.map.needsUpdate = true;
    this.tiles.forEach((m, d) => { const p = bulTileAt(d), up = used.includes(d), z = p.z - (up ? 0.045 : 0), y = TOP + 0.009; if (now) m.position.set(p.x, y, z); else if (Math.abs(m.position.z - z) > 0.001) { const a = m.position.z; tween(0.14, k => { m.position.z = a + (z - a) * k; }); } });
  },
  meshesFor(m) { return m.kind === 'hide' ? [this.tiles[m.card % 10]] : m.kind === 'digit' ? [this.tiles[m.d]] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) { const G = GAMES.bulls, res = G.apply(m); this.draw(); await wait(m.kind === 'ask' ? 420 : m.pl === ME() ? 130 : 90); return res; },
  onFinish() { this.draw(); },
  score: () => { const G = GAMES.bulls; return [['You', G.tries[0].length], ['Scribe', G.tries[1].length], G.tries[0].length === 1 && G.tries[1].length === 1 ? 'guess each' : 'guesses']; },
};

// Sugoroku is a race game: it borrows the race presenter, with the Goose's pawns and its own sheet.
const SUGOROKU = Object.assign(window.LibrariumRules.sugoroku, {
  sides: ['red pawn', 'blue pawn'],
  camW: 1.2, pieceH: 0,
  makePieces(group) { return [0xb0302a, 0x2a4a8a, 0x2f7a3a, 0xd9a520].map(c => [goosePawn(c)]).map(a => { a.forEach(m => group.add(m)); return a; }); },
  local(pl, sq) { const c = sgkXZ(sq), [ox, oz] = SEAT_OFF[pl], k = sq === 54 ? 2.4 : 1; return V3(c.x + ox * 0.024 * k, this.surface, c.z + oz * 0.014 * k); },
  bigHop: (m, s) => s === m.to && m.path.length > 1 && Math.abs(m.path[m.path.length - 1] - m.path[m.path.length - 2]) > 1,
  score() { return [['You', this.NAMES[this.pos[0][0]]], ['Scribe', this.NAMES[this.pos[1][0]]], '· Kyoto is 54']; },
  scores() { return multiScores(s => this.pos[s][0], 'stations of 54'); },
  winText(pl) { return pl === 0 && !this.names ? 'You came to Kyoto first.' : `${this.who(pl)} came to Kyoto first.`; },
});
