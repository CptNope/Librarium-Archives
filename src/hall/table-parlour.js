/* Presenters for Old Maid, Crazy Eights, Briscola and Truco. As at Durak, the state says where every card lies
 * (layout), and sync() moves each card there. A hand is a fan round the table, near for the seat at this screen.
 * pfFan: card i of `count` in the hand of `seat` at a table of n, drawn in towards the middle by `pull`. */
function pfFan(seat, n, i, count, y, pull = 0) {
  const p = rtSeat(seat, n), near = p.rel === 0, gap = near ? Math.min(0.082, 0.84 / Math.max(1, count - 1)) : pull ? Math.min(n > 4 ? 0.055 : 0.066, 0.46 / Math.max(1, count - 1)) : Math.min(0.036, 0.3 / Math.max(1, count - 1));
  return rtAt(p, near ? 0 : 0.43 - pull, 0.335 - pull, (i - (count - 1) / 2) * gap, y + i * 0.0005);
}
const pfYaw = (seat, n) => rtSeat(seat, n).yaw;
// Where pair k lies: a loose heap in the middle, the second card a little across the first.
function pfPair(k, j) { const a = k * 2.4, r = 0.02 + 0.017 * Math.sqrt(k) * 1.6; return [Math.cos(a) * r * 1.3 + j * 0.022, Math.sin(a) * r * 0.8 + j * 0.006, Math.sin(k * 5.1) * 0.5 + j * 0.14]; }
const pfSheet = (id, cfg) => ({
  markScale: 0.6, ...cfg.view,
  intro() { return cfg.intro.call(this, GAMES[id]) + this.prompt(); },
  prompt: () => GAMES[id].prompt0(ME()), choosePrompt: () => GAMES[id].prompt0(ME()),
  y: () => GAMES[id].surface + 0.001,
  setup(ex) { clsShow(ex, false); this.wipe(); this.ex = ex; ex.pieces = ex.pieces || []; this.meshes = new Map(); this.backs = []; this.sync(true); },
  wipe() { if (!this.ex) return; for (const m of [...(this.meshes || new Map()).values(), ...(this.backs || [])]) this.ex.group.remove(m); clsClear(this.ex); this.meshes = new Map(); this.backs = []; },
  leave(ex) { this.wipe(); clsShow(ex, true); },
  card(c) { let m = this.meshes.get(c); if (!m) { m = crCard(cfg.face && c >= 0 ? cfg.face(c) : c, c); const s = cfg.scale || 1; m.scale.set(s, 1, s); m.position.copy(cfg.from(this.y())); m.rotation.z = Math.PI; this.ex.group.add(m); this.meshes.set(c, m); } m.visible = true; return m; },
  turn(m, ry, up, instant) { const to = up ? 0 : Math.PI, was = m.rotation.z; m.rotation.y = ry; if (instant || Math.abs(was - to) < 0.01) { m.rotation.z = to; return; } tween(0.28, k => { m.rotation.z = was + (to - was) * k; }); },
  sync(instant) {
    const G = GAMES[id], y = this.y(), jobs = [], seen = new Set(), L = cfg.layout(G, y);
    for (const [c, at, ry, up] of L.cards) { const m = this.card(c), still = instant || m.position.distanceTo(at) < 1e-4; seen.add(c); this.turn(m, ry, up && c >= 0, instant); if (still) m.position.copy(at); else jobs.push(hop(m, at, 0.3, 0.03)); }
    for (const [c, m] of this.meshes) if (!seen.has(c) && m.visible) { if (instant) m.visible = false; else jobs.push(hop(m, cfg.away(G, y), 0.3, 0.02).then(() => { m.visible = false; })); }
    const B = L.backs || []; while (this.backs.length < B.length) { const b = crCard(-1), s = cfg.scale || 1; b.scale.set(s, 1, s); this.ex.group.add(b); this.backs.push(b); }
    this.backs.forEach((b, k) => { b.visible = !!B[k]; if (B[k]) { b.position.copy(B[k][0]); b.rotation.set(0, B[k][1], Math.PI); } });
    clsClear(this.ex); if (cfg.extras) cfg.extras(G, y, m => { this.ex.group.add(m); this.ex.pieces.push(m); });
    return Promise.all(jobs);
  },
  meshesFor(m) { const G = GAMES[id], c = cfg.card ? cfg.card(G, m) : m.card !== undefined && (m.seat ?? m.pl) === ME() ? m.card : undefined; return c === undefined ? [] : [this.meshes.get(c)]; },
  ringFor: () => null, fromFor: () => null,
  async play(m) {
    const G = GAMES[id], tok = play.token, before = cfg.before && cfg.before(G, m), res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'lay') { const [at, ry] = cfg.lay(G, e, this.y()), c = this.card(e.card); sfx.card(); this.turn(c, ry, true); await hop(c, at, 0.3, 0.04); }
      else if (e.type === 'lays') { sfx.card(); await Promise.all(e.cards.map((x, i) => { const [at, ry] = cfg.lay(G, e, this.y(), i), c = this.card(x); this.turn(c, ry, true); return hop(c, at, 0.32, 0.05); })); if (e.bomb) await wait(500); }
      else if (e.type === 'drawn') { sfx.card(); // the card that comes away is chance: it changes places, unseen, with the one pointed at
        const a = this.meshes.get(e.card), b = this.meshes.get(before); if (a && b && a !== b && e.from !== ME()) { const p = a.position.clone(); a.position.copy(b.position); b.position.copy(p); }
        if (a) { const c = this.card(e.card), to = c.position.clone().multiplyScalar(0.55); to.y = this.y() + 0.05; await hop(c, to, 0.25, 0.02); } }
      else if (e.type === 'pair') { for (const c of e.cards) this.turn(this.card(c), 0, true); await wait(350); }
      else if (e.type === 'take') await wait(850);
      else if (e.type === 'pause') await wait(650);
      else if (e.type === 'draw') sfx.card();
      else if (e.type === 'show') { await wait(300); sfx.card(); }
    }
    if (tok === play.token) await this.sync(false);
    return res;
  },
  score() { return cfg.score(GAMES[id]); },
});
const pfNames = G => { const n = G.seatList().slice(1).map(s => G.who(s)); return n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`; };
const pfHands = (G, y, pull, open) => G.hands.flatMap((h, s) => h.map((c, i) => [c, pfFan(s, G.n, i, h.length, y, pull(s)), pfYaw(s, G.n), s === ME() || !!open]));

const OLDMAID_P = pfSheet('oldmaid', {
  view: { camW: 1.08, camD: 0.88, camElev: 64, oneClick: true }, scale: 1.22,
  intro: G => `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][G.n]} players: you, ${pfNames(G)}. The pairs are down already. Don't be left with ${G.oddName}. `,
  from: y => V3(0, y, 0), away: (G, y) => V3(0, y, 0),
  // The hand to draw from is held out towards the middle, its cards spread.
  layout: (G, y) => ({ cards: [...G.pairs.flatMap((p, k) => p.map((c, j) => { const [x, z, ry] = pfPair(k, j); return [c, V3(x, y + 0.0012 + (k * 2 + j) * 0.0005, z), ry, true]; })), ...pfHands(G, y, s => (!G.over && s === G.from && G.toMove === ME() && s !== ME() ? 0.05 : 0), !!G.over)] }),
  card: (G, m) => (m.seat === ME() ? G.hands[m.from][m.i] : undefined), before: (G, m) => G.hands[m.from][m.i],
  score(G) { const n = seatLabels(G, G.SEATS.slice(0, G.n)); return G.hands.map((h, s) => [n[s], h.length || 'safe']).concat([`cards · ${G.pairs.length} pairs down`]); },
});

const EIGHTS_P = pfSheet('eights', {
  view: { camW: 1.08, camD: 0.88, camElev: 64 }, scale: 1.22,
  intro: G => `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][G.n]} players: you, ${pfNames(G)}. Get rid of your cards. `,
  from: y => V3(-0.075, y + 0.02, 0), away: (G, y) => V3(-0.075, y + 0.01, 0),
  lay: (G, e, y) => [V3(0.065, y + 0.004 + Math.min(14, G.pile.length) * 0.0006, 0), Math.sin(e.card * 3.7) * 0.22],
  layout(G, y) {
    const top = G.pile.slice(-14); // the pile is squared up now and then: only its last cards need lying loose
    return { cards: [...top.map((c, k) => [c, V3(0.065 + Math.sin(c * 2.3) * 0.006, y + 0.001 + k * 0.0006, Math.cos(c * 1.7) * 0.006), Math.sin(c * 3.7) * 0.22, true]), ...pfHands(G, y, () => 0, G.stage === 'next' || !!G.over)],
      backs: Array.from({ length: Math.min(30, G.stock.length) }, (_, k) => [V3(-0.075, y + 0.001 + k * 0.0009, 0), 0]) };
  },
  // After an eight, a counter beside the pile shows the suit that was named; an arrow shows which way the play goes.
  extras(G, y, add) {
    if (c8RankOf(G.top) === 8 && G.stage === 'play') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.006, 40), [C8_EDGE, c8Disc(G.suit), C8_EDGE]); m.position.set(0.18, y + 0.004, 0); m.rotation.y = Math.PI / 2; add(m); }
    if (G.variant === 'action' && G.n > 2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.05), c8Arrow(G.dir)); m.rotation.x = -Math.PI / 2; m.position.set(0, y + 0.0015, -0.1); add(m); }
  },
  score(G) { const n = seatLabels(G, G.SEATS.slice(0, G.n)); return G.total.map((t, s) => [n[s], `${t}${G.stage === 'next' ? '' : ` (${G.hands[s].length})`}`]).concat([`points (cards) · to ${G.LIMIT}, lowest wins`]); },
});
const c8RankOf = c => c % 13 + 1, C8_EDGE = new THREE.MeshStandardMaterial({ color: 0xd8c9a2, roughness: 0.6 }), c8Memo = {};
const c8Disc = k => c8Memo['d' + k + packNow] || (c8Memo['d' + k + packNow] = new THREE.MeshStandardMaterial({ roughness: 0.6, map: tex(160, 160, g => { g.fillStyle = '#f5edd8'; g.fillRect(0, 0, 160, 160); g.strokeStyle = '#8a6a40'; g.lineWidth = 6; g.beginPath(); g.arc(80, 80, 72, 0, TAU); g.stroke(); packMark(g, PACK_SUITS[packNow][k], 80, 80, 86); }) }));
const c8Arrow = dir => c8Memo['a' + dir] || (c8Memo['a' + dir] = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(200, 100, g => { g.clearRect(0, 0, 200, 100); g.strokeStyle = g.fillStyle = 'rgba(240,225,180,.75)'; g.lineWidth = 9; g.lineCap = 'round'; if (dir < 0) { g.translate(200, 0); g.scale(-1, 1); } g.beginPath(); g.arc(100, 118, 80, Math.PI * 1.2, Math.PI * 1.72); g.stroke(); g.beginPath(); g.moveTo(172, 74); g.lineTo(136, 62); g.lineTo(160, 36); g.closePath(); g.fill(); }) })); // (seen from above, play to the left runs clockwise)

// The two Italian and Spanish games are for two: the hands face each other across the table, and the cards are drawn larger.
const pfTwo = (pl, i, n, y, gap = 0.1) => { const near = pl === ME(); return V3((i - (n - 1) / 2) * (near ? gap : gap * 0.72), y + i * 0.0005, near ? 0.32 : -0.32); };
const pfTwoHands = (G, y, open) => G.hands.flatMap((h, pl) => h.map((c, i) => [c, pfTwo(pl, i, h.length, y), pl === ME() ? 0 : Math.PI, pl === ME() || open]));
const BRISCOLA_P = pfSheet('briscola', {
  view: { camW: 1.02, camD: 0.84, camElev: 62 }, scale: 1.25,
  intro: G => `${G.dealer ? 'The Scribe deals' : 'You deal'}. The ${G.cardName(G.turnUp)} is turned up. `,
  from: y => V3(-0.42, y + 0.03, 0), away: (G, y) => V3(0.4, y, 0),
  lay: (G, e, y) => [V3(e.k ? 0.07 : -0.03, y + 0.003 + e.k * 0.002, e.seat === ME() ? 0.05 : -0.05), e.k ? -0.1 : 0.06],
  layout(G, y) {
    const cards = [...G.trick.map((t, k) => [t.c, V3(k ? 0.07 : -0.03, y + 0.003 + k * 0.002, t.pl === ME() ? 0.05 : -0.05), k ? -0.1 : 0.06, true]), ...pfTwoHands(G, y, false)];
    if (G.turnUp !== null) cards.push([G.turnUp, V3(-0.35, y + 0.0005, 0), Math.PI / 2, true]);
    return { cards, backs: [...Array.from({ length: Math.min(34, G.stock.length) }, (_, k) => [V3(-0.42, y + 0.003 + k * 0.0011, 0), 0]), ...G.piles.flatMap((p, pl) => p.map((_, k) => [V3(0.42, y + 0.001 + k * 0.0011, pl === ME() ? 0.28 : -0.28), Math.PI / 2 + Math.sin(k * 7) * 0.05]))] };
  },
  score(G) { const p = G.piles.map(G.pts); return [['You', p[0]], ['Scribe', p[1]], `points · stock ${G.stock.length + (G.turnUp !== null ? 1 : 0)}${G.variant === 'three' ? ` · deals ${G.wins[0]}–${G.wins[1]}` : ''}`]; },
});
const TRUCO_P = pfSheet('truco', {
  view: { camW: 1.04, camD: 0.88, camElev: 62 }, scale: 1.25,
  intro: G => `To ${G.T} points. ${G.dealer ? 'The Scribe deals, and you lead' : 'You deal, and the Scribe leads'}. `,
  from: y => V3(-0.42, y + 0.02, 0), away: (G, y) => V3(-0.42, y + 0.01, 0),
  lay: (G, e, y) => [V3((e.k - 1) * 0.13, y + 0.002, e.seat === ME() ? 0.075 : -0.075), Math.sin(e.card * 2.1) * 0.08],
  layout: (G, y) => ({ cards: [...G.played.flatMap((p, pl) => p.map((c, k) => [c, V3((k - 1) * 0.13, y + 0.002, pl === ME() ? 0.075 : -0.075), Math.sin(c * 2.1) * 0.08, true])), ...pfTwoHands(G, y, G.shown)], backs: Array.from({ length: 16 }, (_, k) => [V3(-0.42, y + 0.001 + k * 0.0012, 0), 0.1]) }),
  extras(G, y, add) { G.score.forEach((n, pl) => { const near = pl === ME(); trBeans(n).forEach(([a, b]) => { const m = trBean(); m.position.set(0.34 + a, y + 0.006, near ? 0.26 + b : -0.36 + b); m.rotation.y = a * 90; add(m); }); }); },
  score(G) { return [['You', G.score[0]], ['Scribe', G.score[1]], `to ${G.T} · this hand is worth ${G.truco}`]; },
});
