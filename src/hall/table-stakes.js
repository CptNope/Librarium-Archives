/* Presenters for the dice-and-stakes tables (Craps, Crown and Anchor, Sic Bo), Pig and Baccarat (build-stakes.js). */
// Dice thrown from pl's side of the table: they bounce, tumble and come to rest at `to(k)` showing `faces`.
function tumbleDice(dice, faces, to, pl, y) {
  const side = pl % 2 ? -1 : 1, spin = new THREE.Quaternion();
  return Promise.all(dice.map((d, k) => {
    dieFaceUp(d, faces[k], rand(-0.8, 0.8)); const rest = d.quaternion.clone(), end = to(k), from = V3(end.x + rand(0.05, 0.12), y, end.z + side * 0.3), axis = new THREE.Vector3(-side, 0, rand(-0.5, 0.5)).normalize(), h = d.geometry.parameters.width / 2;
    return tween(0.85 + k * 0.1, u => { const left = (1 - u) * (1 - u); d.position.lerpVectors(from, end, 1 - left); d.position.y = y + h + 0.12 * left * Math.abs(Math.cos(u * 8)) + h * 0.73 * Math.min(1, left * 6); d.quaternion.copy(spin.setFromAxisAngle(axis, TAU * 1.7 * left)).multiply(rest); }, u => u);
  }));
}
const clsPurses = (G, y, add, x0, z) => [0, 1].forEach(pl => { const h = G.purse[pl] > 80 ? 20 : 10; for (let k = 0; k < Math.min(G.purse[pl], 240); k++) { const c = rltCounter(pl); c.position.set(x0 + ((k / h) | 0) * 0.033, y + 0.0035 + (k % h) * 0.0058, pl ? -z : z); add(c); } });
const stkPresenter = id => ({
  camW: 1.4, camD: 0.6, camElev: 66, markScale: 0.4, ringScale: STK_CLOTH[id].ring, ringOpacity: id === 'sicbo' ? 0.12 : 0.22,
  intro() { return 'You and the Scribe have twenty counters each. ' + this.prompt(); },
  prompt: () => GAMES[id].prompt0(),
  choosePrompt: () => GAMES[id].prompt0(),
  y: () => GAMES[id].surface,
  setup(ex) {
    const G = GAMES[id], y = this.y(); clsShow(ex, false); clsClear(ex); this.ex = ex;
    if (!ex.stkDice) { ex.stkDice = Array.from({ length: G.NDICE }, () => { const d = stkDie(id); ex.group.add(d); return d; }); if (id === 'craps') { ex.puck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 30), [new THREE.MeshStandardMaterial({ color: 0xf4efe2 }), new THREE.MeshStandardMaterial({ map: tex(128, 128, (g, w) => { g.fillStyle = '#f7f2e4'; g.fillRect(0, 0, w, w); g.fillStyle = '#1c1612'; g.font = '700 58px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(64, 64); g.rotate(-Math.PI / 2); g.fillText('ON', 0, 4); g.restore(); }) }), new THREE.MeshStandardMaterial({ color: 0xf4efe2 })]); ex.group.add(ex.puck); } }
    ex.stkDice.forEach((d, k) => { const p = stkDieAt(k, G.NDICE); d.visible = true; dieFaceUp(d, G.faces[k], 0.3 - k * 0.5); d.position.set(p.x, y + d.geometry.parameters.width / 2, p.z); });
    this.lay(G.bets); this.showPoint();
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); (ex.stkDice || []).forEach(d => { d.visible = false; }); if (ex.puck) ex.puck.visible = false; },
  showPoint() { const G = GAMES[id], p = this.ex.puck; if (!p) return; p.visible = G.point > 0; if (!p.visible) return; const at = STK_CLOTH.craps.point(G.point); p.position.set(STK_CLOTH.craps.x + at.x + 0.034, this.y() + 0.0035, at.z - 0.022); },
  lay(bets, purse) {
    const G = GAMES[id], y = this.y(), add = c => { this.ex.group.add(c); this.ex.pieces.push(c); }; clsClear(this.ex);
    clsPurses(purse ? { purse } : G, y, add, 0.0, 0.345);
    for (const b of bets) { const s = stkSpot(id, b.spot), q = Math.min(0.018, s.w * 0.25); for (let k = 0; k < Math.min(b.n, 20); k++) { const c = rltCounter(b.pl); c.position.set(s.x + (b.pl ? q : -q), y + 0.0035 + k * 0.0058, s.z + (b.pl ? -0.008 : 0.012)); add(c); } }
  },
  meshesFor: () => [],
  ringFor(m) { if (m.kind !== 'bet') return null; const s = stkSpot(id, m.spot); return V3(s.x, this.y(), s.z); },
  fromFor: () => null,
  async play(m) {
    const G = GAMES[id], tok = play.token, was = G.bets.slice(), purse = G.purse.slice(), res = G.apply(m);
    if (!res.thrown) { this.lay(G.bets); return res; }
    this.lay(was, purse); sfx.roll(G);
    await tumbleDice(this.ex.stkDice, res.thrown.faces, k => { const p = stkDieAt(k, G.NDICE); return V3(p.x + rand(-0.012, 0.012), 0, p.z + rand(-0.012, 0.012)); }, m.pl, this.y());
    if (tok !== play.token) return res;
    this.showPoint(); const won = res.thrown.paid;
    if (won.length || res.thrown.lost.length) { await wait(350); if (tok !== play.token) return res; this.lay(won.map(b => ({ ...b, n: b.n * (b.p + 1) })).concat(G.bets), purse); await wait(650); if (tok !== play.token) return res; }
    this.lay(G.bets);
    return res;
  },
  score() { const G = GAMES[id]; return [['You', G.purse[0] + G.staked(0)], ['Scribe', G.purse[1] + G.staked(1)], `counters · ${G.rounds.replace(/s$/, '')} ${Math.min(G.ROUNDS, G.round + 1)} of ${G.ROUNDS}${G.point ? ` · point ${G.point}` : ''}`]; },
});
const CROWN_P = stkPresenter('crown'), SICBO_P = stkPresenter('sicbo'), CRAPS_P = stkPresenter('craps');

const PIG_P = {
  camW: 1.12, camD: 0.62, camElev: 66,
  intro() { return 'You throw first. ' + this.prompt(); },
  prompt: () => GAMES.pig.prompt0(),
  choosePrompt: () => GAMES.pig.prompt0(),
  y: () => GAMES.pig.surface,
  spot(pl, s) { const v = pigAt(Math.min(s, GAMES.pig.T), pl); v.y = this.y(); return v; },
  face(m, s) { m.rotation.y = s > 0 && ((s - 1) / 10 | 0) % 2 ? Math.PI : 0; }, // each pig looks the way it is going
  setup(ex) {
    const G = GAMES.pig; clsShow(ex, false); clsClear(ex); this.ex = ex; ex.group.userData.pigBoards.forEach((m, k) => { m.visible = !!k === (G.T === 50); });
    const add = m => { ex.group.add(m); ex.pieces.push(m); return m; };
    this.pigs = [0, 1].map(pl => { const m = add(pigMesh(pl)); m.position.copy(this.spot(pl, G.score[pl])); this.face(m, G.score[pl]); return m; }); this.ghosts = [0, 1].map(pl => add(pigMesh(pl, true)));
    this.die = add(cubeDie(0.052, '#f4eddc', '#1c1612')); dieFaceUp(this.die, G.face, 0.4); this.die.position.set(0.4, this.y() + 0.026, 0); this.ghost();
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); ex.group.userData.pigBoards.forEach((m, k) => { m.visible = !k; }); },
  ghost() { const G = GAMES.pig; this.ghosts.forEach((m, pl) => { m.visible = pl === G.toMove && G.turn > 0; if (m.visible) { const s = G.score[pl] + G.turn; m.position.copy(this.spot(pl, s)); this.face(m, s); } }); }, // where the turn's points would put the pig
  meshesFor: () => [], ringFor: () => null, fromFor: () => null,
  async play(m) {
    const G = GAMES.pig, tok = play.token, was = G.score[m.pl], res = G.apply(m);
    if (m.kind === 'roll') { sfx.roll(G); await tumbleDice([this.die], [G.face], () => V3(0.4 + rand(-0.02, 0.02), 0, rand(-0.02, 0.02)), m.pl, this.y()); if (tok === play.token) this.ghost(); return res; }
    const pig = this.pigs[m.pl], to = Math.min(G.T, G.score[m.pl]); let s = was; // it trots along its own path, a row at a time
    while (s < to) { const row = s ? Math.ceil(s / 10) * 10 : 10, n = Math.min(to, row === s ? s + 1 : row), p = this.spot(m.pl, n); this.face(pig, n); await tween(0.12 + Math.abs(n - s) * 0.035, k => { pig.position.lerpVectors(pig.userData.a || (pig.userData.a = pig.position.clone()), p, k); pig.position.y = this.y() + Math.abs(Math.sin(k * (n - s) * Math.PI)) * 0.006; }); pig.userData.a = null; if (tok !== play.token) return res; s = n; }
    pig.position.copy(this.spot(m.pl, to)); this.ghost();
    return res;
  },
  score() { const G = GAMES.pig; return [['You', G.score[0]], ['Scribe', G.score[1]], `${G.turn ? `${G.turn} this turn · ` : ''}to ${G.T}`]; },
};

const BACCARAT_P = {
  camW: 1.06, camD: 0.6,
  intro() { return 'Chemin de fer, twenty counters each. ' + this.prompt(); },
  prompt() { const G = GAMES.baccarat; return G.toMove === ME() ? G.prompt0(ME()) : ''; },
  choosePrompt() { return GAMES.baccarat.prompt0(ME()); },
  y: () => GAMES.baccarat.surface + 0.001,
  setup(ex) { clsShow(ex, false); this.ex = ex; ex.pieces = ex.pieces || []; this.lay(GAMES.baccarat.shown); },
  leave(ex) { clsClear(ex); clsShow(ex, true); if (this.marker) { ex.group.remove(this.marker); this.marker = null; } },
  // SEAT_LAID: the table is laid from this screen's seat, so your own hand is always the near one.
  near: pl => (pl === ME() ? 1 : -1),
  spot(pl, k) { const s = this.near(pl); return V3(s * (k === 2 ? 0.185 : k ? 0.055 : -0.055), this.y() + 0.001, s * 0.25); },
  // The whole table afresh: two cards a hand (yours face up, the other's once shown), any third card, the pack and the counters.
  lay(shown, live = !GAMES.baccarat.shown, upTo = 2) {
    const G = GAMES.baccarat, y = this.y(), add = m => { this.ex.group.add(m); this.ex.pieces.push(m); return m; }; clsClear(this.ex); this.card = {};
    const put = (c, pl, k, up) => { const m = add(crCard(c)); m.scale.set(1.3, 1, 1.3); m.position.copy(this.spot(pl, k)); m.rotation.set(0, (this.near(pl) < 0 ? Math.PI : 0) + (k === 2 ? Math.PI / 2 : 0), up && c >= 0 ? 0 : Math.PI); this.card[pl + ':' + k] = m; };
    [0, 1].forEach(pl => { G.hands[pl].forEach((c, k) => put(c, pl, k, shown || pl === ME())); if (G.third[pl] !== -1 && upTo) put(G.third[pl], pl, 2, true); });
    for (let k = 0; k < Math.min(26, G.stock.length / 2); k++) { const m = add(crCard(-1)); m.rotation.set(0, Math.PI / 2, Math.PI); m.position.set(-0.44, y + 0.001 + k * 0.0017, 0); }
    const at = live ? G.stake : 0; clsPurses({ purse: G.purse.map(p => p - at) }, y, add, 0.34, 0.2 * this.near(0));
    for (const pl of [0, 1]) for (let k = 0; k < at; k++) { const c = add(rltCounter(pl)); c.position.set(pl ? 0.02 : -0.02, y + 0.0035 + k * 0.0058, 0); }
    if (!this.marker) { this.marker = vtBankMarker(); this.ex.group.add(this.marker); } this.marker.position.set(-0.27, y + 0.003, 0.2 * this.near(G.bank));
  },
  meshesFor: () => [], ringFor: () => null, fromFor: () => null,
  async play(m) {
    const G = GAMES.baccarat, tok = play.token, purse = G.purse.slice(), bank = G.bank, res = G.apply(m), end = [G.purse, G.bank];
    const before = fn => { G.purse = purse; G.bank = bank; fn(); [G.purse, G.bank] = end; }; // the counters stay put until the hands are down
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { before(() => this.lay(false, true)); sfx.card(); for (const [pl, k] of [[1 - bank, 0], [bank, 0], [1 - bank, 1], [bank, 1]]) { const c = this.card[pl + ':' + k], to = c.position.clone(); c.position.set(-0.44, this.y() + 0.03, 0); hop(c, to, 0.3 + k * 0.12, 0.03); } await wait(500); }
      if (e.type === 'third') { before(() => this.lay(false, true)); const c = this.card[e.pl + ':2']; if (c) { sfx.card(); const to = c.position.clone(); c.position.set(-0.44, this.y() + 0.03, 0); await hop(c, to, 0.35, 0.04); } }
      if (e.type === 'show') { await wait(450); if (tok !== play.token) return res; sfx.card(); before(() => this.lay(true, true)); await wait(900); if (tok !== play.token) return res; this.lay(true, false); }
    }
    return res;
  },
  score() { const G = GAMES.baccarat, n = s => (s === G.bank ? ' (bank)' : ''); return [['You' + n(0), G.purse[0]], ['Scribe' + n(1), G.purse[1]], `counters · deal ${Math.max(1, G.coup)} of ${G.COUPS}`]; },
};
