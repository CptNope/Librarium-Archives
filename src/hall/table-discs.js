/* The presenter for Crokinole and Carrom. The rules work a shot out once with its path (run), the discs are moved along
 * it, and then the rules play it (apply): the same sums, so they land in the same places. The aiming itself is in 23d-flick.js. */
function flickPresenter(G, o) {
  const at = (x, z, y = 0.0008) => V3(x * o.S, o.y + y, z * o.S);
  return {
    camW: o.camW, camD: o.camD, camElev: 64, get camZ() { return camera.aspect < 0.95 ? 0.2 : 0.05; }, // on a phone the board stands higher, clear of the sliders
    get camX() { return camera.aspect > 1.2 ? 0.14 : 0; }, // and on a wide screen a little to the left, clear of the panel
    scale: o.S, surface: o.y, G,
    intro() { return (o.intro ? o.intro() + ' ' : '') + this.prompt(); },
    // How to flick, for the first two shots; after that, what the shot has to do.
    prompt: () => { const how = (touchUI ? 'Pull back from your disc and let go to flick it.' : 'Pull back from your disc with the mouse and let go to flick it, or use the sliders.') + ' Drag it along the line to move it.', want = o.want(); return (play.turnNo || 0) < 3 ? `${want} ${how}` : want; },
    setup(ex) { clsShow(ex, false); clsClear(ex); this.ex = ex; this.shooter = null; this.list = []; this.tray = []; this.lay(); },
    leave(ex) { flickStop(); clsClear(ex); clsShow(ex, true); },
    add(mesh, v) { mesh.position.copy(v); this.ex.group.add(mesh); this.ex.pieces.push(mesh); return mesh; },
    drop(mesh) { if (!mesh) return; mesh.parent && mesh.parent.remove(mesh); const i = this.ex.pieces.indexOf(mesh); if (i >= 0) this.ex.pieces.splice(i, 1); },
    // Everything as the rules have it.
    lay() { for (const m of this.list.concat(this.tray)) this.drop(m); this.list = o.discs().map(([k, x, z]) => this.add(o.make(k), at(x, z))); this.tray = o.tray().map(([k, v]) => this.add(o.make(k), v)); },
    // The disc about to be flicked, at p along its player's line.
    set(pl, p) { const [x, z] = G.spot(pl, p); if (!this.shooter) this.shooter = this.add(o.make(o.shot(pl)), at(x, z)); this.shooter.position.copy(at(x, z)); return this.shooter; },
    meshesFor: () => [], ringFor: () => null,
    async play(m) {
      const tok = play.token, frames = [], me = this.set(m.pl, m.p), all = this.list.concat([me]), R = G.run(m, frames), n = frames.length; let last = frames[0], lost = new Set();
      if (m.pl !== ME() || play.replaying) await wait(260); if (tok !== play.token) return {};
      const sink = i => { lost.add(i); const mesh = all[i], y = mesh.position.y; if (R.D[i].out === 'ditch') { const q = Math.hypot(mesh.position.x, mesh.position.z) || 1, k = 0.476 / q; hop(mesh, V3(mesh.position.x * k, TOP + 0.0145, mesh.position.z * k), 0.22, 0.012); } else tween(0.2, k => { mesh.position.y = y - k * 0.02; mesh.scale.setScalar(1 - k * 0.25); }).then(() => { mesh.visible = false; }); };
      const put = f => { const i = Math.min(n - 1, f | 0), a = frames[i], b = frames[Math.min(n - 1, i + 1)], u = f - i; a.forEach((p, k) => { if (!p) { if (!lost.has(k)) { const v = last[k]; if (v) all[k].position.copy(at(v[0], v[1])); sink(k); } return; } const q = b[k] || p; all[k].position.copy(at(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)); }); last = a.map((p, k) => p || last[k]); };
      if (sfx.flick) sfx.flick(m.v / G.VMAX);
      await tween(Math.max(0.1, n / 60), k => { if (tok === play.token) put(k * (n - 1)); }, k => k); if (tok !== play.token) return {};
      const res = G.apply(m); this.shooter = null; await wait(R.D.some(d => d.out === 'foul' || d.out === 'line') ? 420 : 200); if (tok !== play.token) return res;
      this.drop(me); this.lay(); return res;
    },
    score: o.score,
  };
}
const CROKINOLE_P = flickPresenter(window.LibrariumRules.crokinole, {
  S: CK.S, y: CK.y, camW: 1.06, camD: 0.6, make: crokinoleDisc, shot: pl => pl, discs: () => GAMES.crokinole.discs,
  // Discs still to play lie in the ditch before each player; twenties stand in a row beside the board.
  tray() { const G = GAMES.crokinole, out = []; for (const pl of [0, 1]) { const n = G.left[pl] - (G.toMove === pl && !G.over ? 1 : 0); for (let k = 0; k < n; k++) { const a = (pl ? -Math.PI / 2 : Math.PI / 2) + (k - (n - 1) / 2) * 0.098; out.push([pl, V3(Math.cos(a) * 0.476, TOP + 0.0145, Math.sin(a) * 0.476)]); } for (let k = 0; k < G.twenties[pl]; k++) out.push([pl, V3((pl ? 1 : -1) * 0.56, TOP + (k % 4) * (CK.h + 0.0006), (pl ? -1 : 1) * (0.32 - ((k / 4) | 0) * 0.055))]); } return out; },
  want() { const G = GAMES.crokinole, foe = 1 - G.toMove; return G.discs.some(d => d[0] === foe) ? 'Hit a disc of the other side.' : 'Stop in the middle circle, or drop into the hole for twenty.'; },
  score: () => { const G = GAMES.crokinole, v = G.variant !== 'one' ? G.score : null, t = pl => `${G.sum(pl)}${v ? ` (${v[pl]})` : ''}`; return [['You', t(0)], ['Scribe', t(1)], v ? `round ${G.round}` : 'on the board']; },
});
const CARROM_P = flickPresenter(window.LibrariumRules.carrom, {
  S: CR.S, y: CR.y, camW: 1.1, camD: 0.62, make: carromMan, shot: () => 3, discs: () => GAMES.carrom.men,
  want() { const G = GAMES.carrom, c = G.col(G.toMove) ? 'black' : 'white'; return !G.broken ? `Break the men. Yours are the ${c} ones.` : G.queen === 'wait' ? `Cover the queen: pocket a ${c} man.` : `Pocket the ${c} men.`; },
  tray() { const G = GAMES.carrom, out = []; for (const pl of [0, 1]) { const s = pl ? 1 : -1; for (let k = 0; k < G.pot[pl]; k++) out.push([G.col(pl), V3(s * (0.56 + ((k / 5) | 0) * 0.043), TOP + 0.0005, -s * (0.36 - (k % 5) * 0.043))]); if (G.queen === pl || (G.queen === 'wait' && G.toMove === pl)) out.push([2, V3(s * 0.56, TOP + 0.0005, -s * 0.12)]); } return out; },
  score: () => { const G = GAMES.carrom, long = G.variant === 'game', t = pl => `${G.onBoard(pl)} left${G.queen === pl ? ' + queen' : ''}${long ? ` (${G.score[pl]})` : ''}`; return [['You', t(0)], ['Scribe', t(1)], long ? `board ${G.boardNo}` : '']; },
});
