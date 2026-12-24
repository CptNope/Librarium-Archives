/* Presenters for Noughts and Crosses, Shut the Box, Roulette and Lotto (the tables are in build-classics.js). */
const clsShow = (ex, on) => ex.group.userData.display.forEach(m => { m.visible = on; });
const clsClear = ex => { (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; };

const NOUGHTS_P = {
  camW: 0.5, camD: 0.4, camElev: 68, ringScale: 0.8, oneClick: true,
  intro() { return 'You play crosses and go first. ' + this.prompt(); },
  prompt() { const G = GAMES.noughts; return G.sliding(play.cur || 0) ? 'Pick one of your marks, then the ring to slide it to.' : 'Choose an empty square to mark.'; },
  choosePrompt() { return this.prompt(); },
  at(i) { const v = nxAt(i); v.y = GAMES.noughts.surface + 0.002; return v; },
  add(m) { this.ex.group.add(m); this.ex.pieces.push(m); return m; },
  setup(ex) {
    const G = GAMES.noughts; clsShow(ex, false); clsClear(ex); this.ex = ex; this.mark = {};
    G.b.forEach((pl, i) => { if (pl >= 0) { const m = this.add(nxMark(pl)); m.position.copy(this.at(i)); this.mark[i] = m; } });
    if (G.won) this.strike(G.won, true);
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  strike(won, instant) { // a line of chalk through the row of three
    const a = this.at(won.line[0]), b = this.at(won.line[2]), len = a.distanceTo(b) + 0.09, m = this.add(new THREE.Mesh(new THREE.BoxGeometry(len, 0.003, 0.008), new THREE.MeshStandardMaterial({ color: 0xd9583f, roughness: 0.95 })));
    m.position.copy(a).add(b).multiplyScalar(0.5); m.position.y += 0.005; m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    return instant ? null : tween(0.35, k => { m.scale.x = Math.max(0.01, k); });
  },
  meshesFor(m) { return m.from !== undefined ? [this.mark[m.from]] : []; },
  ringFor(m) { return this.at(m.to); },
  fromFor(m) { return m.from !== undefined ? this.at(m.from) : null; },
  async play(m) {
    const G = GAMES.noughts, res = G.apply(m);
    if (m.from !== undefined) { const p = this.mark[m.from]; delete this.mark[m.from]; this.mark[m.to] = p; await hop(p, this.at(m.to), 0.35, 0.004); }
    else { const p = this.add(nxMark(m.pl)); p.position.copy(this.at(m.to)); this.mark[m.to] = p; await tween(0.22, k => { const s = Math.max(0.01, k); p.scale.set(s, 1, s); }); }
    if (G.won) await this.strike(G.won);
    return res;
  },
  score() { const G = GAMES.noughts; return [['You', '✕'], ['Scribe', '○'], G.variant === 'three' ? `turn ${Math.min(40, G.turns + 1)} of 40` : 'three in a row']; },
};

const SHUTBOX_P = {
  camW: 0.9, camD: 0.45, camElev: 58, oneClick: true,
  intro() { return 'You go first. ' + this.prompt(); },
  prompt: () => GAMES.shutbox.prompt0(),
  choosePrompt: () => GAMES.shutbox.prompt0(),
  setup(ex) {
    const G = GAMES.shutbox, y = G.surface; clsShow(ex, false); clsClear(ex); this.ex = ex; this.tiles = {};
    for (let t = 1; t <= G.N; t++) { const m = shbTile(t, G.N); shbLayTile(m, y, G.isOpen(t)); ex.group.add(m); ex.pieces.push(m); this.tiles[t] = m; }
    this.dice = [0, 1].map(k => { const d = cubeDie(0.042, '#efe6d2', '#2a1a10'); ex.group.add(d); ex.pieces.push(d); d.visible = k < G.faces.length; dieFaceUp(d, G.faces[k] || 1, 0.3 - k * 0.7); d.position.set(-0.04 + k * 0.1, y + 0.021, 0.12 - k * 0.02); return d; });
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  meshesFor(m) { return m.kind === 'shut' ? [this.tiles[m.t]] : []; },
  ringFor: () => null,
  fromFor: () => null,
  turn(t, open) { const m = this.tiles[t], a = m.rotation.x, b = open ? SHB_UP : SHB_SHUT; return tween(0.28, k => { m.rotation.x = a + (b - a) * k * k; }); },
  // The dice are thrown from the thrower's side of the box and tumble to rest on the baize.
  throwDice(pl, faces) {
    const y = GAMES.shutbox.surface + 0.021, side = pl ? -1 : 1, spin = new THREE.Quaternion();
    return Promise.all(this.dice.map((d, k) => {
      d.visible = k < faces.length; if (!d.visible) return null;
      dieFaceUp(d, faces[k], rand(-0.8, 0.8)); const rest = d.quaternion.clone(), to = V3(-0.05 + k * 0.11 + rand(-0.015, 0.015), y, 0.1 + rand(-0.03, 0.03)), from = V3(side * 0.3, y, 0.19 - k * 0.05), axis = new THREE.Vector3(rand(-0.4, 0.4), 0, side).normalize();
      return tween(0.8 + k * 0.1, u => { const left = (1 - u) * (1 - u); d.position.lerpVectors(from, to, 1 - left); d.position.y = y + 0.09 * left * Math.abs(Math.cos(u * 8)) + 0.0155 * Math.min(1, left * 6); d.quaternion.copy(spin.setFromAxisAngle(axis, TAU * 1.6 * left)).multiply(rest); }, u => u);
    }));
  },
  async play(m) {
    const G = GAMES.shutbox, tok = play.token, res = G.apply(m);
    if (m.kind === 'roll') { sfx.roll(G); await this.throwDice(m.pl, res.moveFacts.faces); } else await this.turn(m.t, false);
    if (res.ended && tok === play.token) { await wait(700); if (tok !== play.token) return res; if (!G.over) await Promise.all(Object.keys(this.tiles).map(t => this.turn(t, true))); }
    return res;
  },
  score() { const G = GAMES.shutbox; return [['You', G.score[0]], ['Scribe', G.score[1]], `lowest wins · round ${Math.min(G.ROUNDS, G.rounds[1].length + 1)} of ${G.ROUNDS}`]; },
};

const ROULETTE_P = {
  camW: 1.55, camD: 0.6, camElev: 66, markScale: 0.32, ringScale: 0.34, ringOpacity: 0.12,
  intro() { return 'You and the Scribe have twenty counters each. ' + this.prompt(); },
  prompt() { return GAMES.roulette.prompt0(); },
  choosePrompt() { return GAMES.roulette.prompt0(); },
  setup(ex) {
    const G = GAMES.roulette, two = G.variant === 'two', kit = ex.group.userData.roulette; clsShow(ex, false); this.ex = ex; this.kit = kit; ex.pieces = ex.pieces || [];
    kit.cloths.forEach((m, k) => { m.visible = !!k === two; }); kit.wheels.forEach((m, k) => { m.visible = !!k === two; }); this.wheel = kit.wheels[two ? 1 : 0];
    this.rest(G.pocket < 0 ? 0 : G.pocket); this.lay(G.bets);
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); const k = ex.group.userData.roulette; k.cloths.forEach((m, i) => { m.visible = !i; }); k.wheels.forEach((m, i) => { m.visible = !i; }); this.rest(0, k.wheels[0]); },
  // The ball's place in a pocket, as the wheel now stands.
  inPocket(p, wheel = this.wheel) { const o = wheel.userData.order, a = o.indexOf(p) / o.length * TAU - wheel.rotation.y; return V3(RLT_W.x + Math.cos(a) * RLT_W.r * 0.67, GAMES.roulette.surface + 0.0165, RLT_W.z + Math.sin(a) * RLT_W.r * 0.67); },
  rest(p, wheel) { this.kit.ball.position.copy(this.inPocket(p, wheel)); },
  // Every counter on the table: each purse in stacks at its owner's edge, and each bet where it lies.
  lay(bets) {
    const G = GAMES.roulette, y = G.surface + 0.0035, two = G.variant === 'two'; clsClear(this.ex);
    const put = (pl, x, z, k) => { const c = rltCounter(pl); c.position.set(x, y + k * 0.0058, z); this.ex.group.add(c); this.ex.pieces.push(c); };
    [0, 1].forEach(pl => { const h = G.purse[pl] > 80 ? 20 : 10; for (let k = 0; k < Math.min(G.purse[pl], 240); k++) put(pl, -0.12 + ((k / h) | 0) * 0.033, pl ? -0.335 : 0.352, k % h); });
    for (const b of bets) { const s = rltSpot(b.spot, two); for (let k = 0; k < Math.min(b.n, 20); k++) put(b.pl, s.x + (b.pl ? 0.0135 : -0.0135), s.z + (b.pl ? -0.012 : 0.012), k); }
  },
  meshesFor: () => [],
  ringFor(m) { if (m.kind !== 'bet') return null; const s = rltSpot(m.spot, GAMES.roulette.variant === 'two'); return V3(s.x, GAMES.roulette.surface, s.z); },
  fromFor: () => null,
  async spin(pocket) { // the wheel turns one way and the ball runs round the track the other, drops, and rides home in its pocket
    const w = this.wheel, ball = this.kit.ball, o = w.userData.order, y0 = GAMES.roulette.surface, tok = play.token, from = w.rotation.y, turn = TAU * 1.4, end = from + turn;
    const home = o.indexOf(pocket) / o.length * TAU - end, start = home + TAU * 5, T = reduceMotion ? 0.6 : 3.4;
    await tween(T, u => {
      if (tok !== play.token) return;
      const e = 1 - (1 - u) * (1 - u); w.rotation.y = from + turn * e;
      const a = u < 0.8 ? start + (home + (end - w.rotation.y) - start) * (1 - (1 - u / 0.8) * (1 - u / 0.8)) : home + end - w.rotation.y;
      const q = Math.min(1, Math.max(0, (u - 0.55) / 0.25)), r = RLT_W.r * (1.13 - 0.46 * q); // off the track and down among the frets
      ball.position.set(RLT_W.x + Math.cos(a) * r, y0 + 0.041 - 0.0245 * q + (q > 0 && q < 1 ? Math.abs(Math.sin(q * 9)) * 0.014 * (1 - q) : 0), RLT_W.z + Math.sin(a) * r);
    }, u => u);
    if (tok === play.token) this.rest(pocket);
  },
  async play(m) {
    const G = GAMES.roulette, tok = play.token, res = G.apply(m);
    if (!res.spun) { this.lay(G.bets); return res; }
    const purse = G.purse; // the purses stay as they were until the ball has fallen
    G.purse = purse.map((p, k) => p - res.spun.paid.filter(b => b.pl === k).reduce((a, b) => a + b.n * (G.pays(b.spot) + 1), 0)); this.lay(res.spun.lay); G.purse = purse;
    sfx.roll(G); await this.spin(res.spun.pocket);
    if (tok !== play.token) return res;
    this.lay(res.spun.paid); await wait(700); if (tok === play.token) this.lay(G.bets);
    return res;
  },
  score() { const G = GAMES.roulette, p = G.past.slice(-4).map(n => G.label(n)).join(' '); return [['You', G.purse[0] + G.staked(0)], ['Scribe', G.purse[1] + G.staked(1)], `counters · spin ${Math.min(G.SPINS, G.spin + 1)} of ${G.SPINS}${p ? ' · last ' + p : ''}`]; },
};

const LOTTO_P = {
  camW: 1.0, camD: 0.62, camElev: 66, oneClick: true,
  intro() { return 'Your ticket is the red one. ' + this.prompt(); },
  prompt: () => GAMES.lotto.prompt0(),
  choosePrompt: () => GAMES.lotto.prompt0(),
  y: () => GAMES.lotto.surface,
  setup(ex) {
    const G = GAMES.lotto; clsShow(ex, false); clsClear(ex); this.ex = ex; this.cell = [{}, {}]; this.drawn = [];
    [0, 1].forEach(pl => {
      const c = ltoCard(pl); c.userData.write(G.ticket[pl]); c.position.y = this.y() + 0.001; this.add(c);
      G.ticket[pl].forEach((row, r) => row.forEach((n, k) => { if (!n) return; const m = this.add(new THREE.Mesh(new THREE.BoxGeometry(LTC.w / 9.3 - 0.018, 0.002, LTC.d / 3.3 - 0.018), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))); m.position.copy(this.spot(pl, n)); this.cell[pl][n] = m; }));
      G.covered[pl].forEach(n => { this.add(ltoCounter(pl)).position.copy(this.spot(pl, n, 0.003)); });
    });
    G.drawn.slice(-6).forEach(n => this.drawn.push(this.add(ltoBarrel(n)))); this.drawn.forEach((b, k) => b.position.copy(this.rack(this.drawn.length - 1 - k)));
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  add(m) { this.ex.group.add(m); this.ex.pieces.push(m); return m; },
  spot(pl, n, up = 0) { const [r, c] = GAMES.lotto.at(pl, n), v = ltoCell(pl, r, c); v.y = this.y() + 0.002 + up; return v; },
  rack(k) { return k ? V3(0.27 + k * 0.045, this.y() + 0.012, 0.27) : V3(0.4, this.y() + 0.012, 0.15); }, // the newest number on its own, the five before it in a row
  meshesFor(m) { return m.kind === 'cover' ? [this.cell[m.pl][m.n]] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.lotto, tok = play.token, res = G.apply(m);
    if (m.kind === 'cover') { const c = this.add(ltoCounter(m.pl)), to = this.spot(m.pl, m.n, 0.003); c.position.set(to.x, to.y + 0.06, to.z); await hop(c, to, 0.25, 0.01); return res; }
    for (const n of res.balls) {
      const b = this.add(ltoBarrel(n)); this.drawn.push(b); b.position.set(LTO_BAG.x, this.y() + 0.14, LTO_BAG.z); b.scale.setScalar(1);
      while (this.drawn.length > 6) { const x = this.drawn.shift(); this.ex.group.remove(x); this.ex.pieces = this.ex.pieces.filter(p => p !== x); }
      sfx.move && sfx.move(G, m, res);
      await Promise.all(this.drawn.map((d, k) => { const j = this.drawn.length - 1 - k; return hop(d, this.rack(j), j ? 0.22 : 0.4, j ? 0.004 : 0.05); }));
      if (tok !== play.token) return res;
      this.drawn.forEach((d, k) => { d.scale.setScalar(k === this.drawn.length - 1 ? 1.9 : 1); d.position.y = this.y() + (k === this.drawn.length - 1 ? 0.023 : 0.012); });
      if (n !== res.balls[res.balls.length - 1]) await wait(350);
      if (tok !== play.token) return res;
    }
    return res;
  },
  score() { const G = GAMES.lotto; return [['You', G.toGo(0)], ['Scribe', G.toGo(1)], `to go · ${G.drawn.length} drawn`]; },
};
