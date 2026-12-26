// Hare and Hounds: one piece a turn along the lines, nothing taken.
const HARES_P = {
  camW: 0.56, camD: 0.5, camElev: 60, ringScale: 0.95,
  intro() { return (GAMES.hares.harePl ? 'You run the three pale hounds, and move first. Hem the hare in.' : 'You are the hare, at the far end. The hounds move first. Get past them.') + ' ' + this.prompt(); },
  prompt() { return GAMES.hares.side(ME()) === 'hare' ? 'Pick the hare, then a ring.' : 'Pick a hound, then a ring. Hounds never go back.'; },
  setup(ex) {
    const G = GAMES.hares; clsShow(ex, false); clsClear(ex); this.ex = ex; this.cell = Array(11).fill(null); const flip = G.harePl === 0 ? Math.PI : 0;
    const put = (hare, i) => { const m = harePiece(hare); m.position.copy(this.pos(i)); m.rotation.y = flip; ex.group.add(m); ex.pieces.push(m); this.cell[i] = m; }; G.hounds.forEach(i => put(false, i)); put(true, G.hare);
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  pos(i) { const p = harePt(i), s = GAMES.hares.harePl === 0 ? -1 : 1; return V3(p.x, HREB.y, p.z * s); }, // the hare's player sits at the hare's end
  meshesFor(m) { return [this.cell[m.from]]; }, ringFor(m) { return this.pos(m.to); }, fromFor(m) { return this.pos(m.from); },
  async play(m) { const o = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = o; const res = GAMES.hares.apply(m); await hop(o, this.pos(m.to), 0.28, 0.03); return res; },
  score: () => { const G = GAMES.hares; return [['Hounds', G.harePl ? 'you' : 'the Scribe'], ['Hare', G.harePl ? 'the Scribe' : 'you'], `${G.still} of 10 without an advance`]; },
};
// Dablot: steps and chains of jumps, those taken set down beside the plank on their owner's side.
const DABLOT_P = {
  camW: 0.66, camD: 0.52, camElev: 62, ringScale: 0.66,
  intro() { return 'You lead the Sámi, in yellow, with the king and prince in front. The Scribe leads the farmers. ' + (GAMES.dablot.variant === 'king' ? 'Take the landowner, who has three rings, to win. ' : 'Take them all to win. ') + this.prompt(); },
  prompt: () => (GAMES.dablot.variant !== 'free' && GAMES.dablot.takes(play.cur || 0).length ? 'You can take, so you must: pick a lit piece, then a ring.' : 'Pick a piece, then a ring. A piece takes only its equals and those below it.'),
  setup(ex) {
    const G = GAMES.dablot; clsShow(ex, false); clsClear(ex); this.ex = ex; this.cell = Array(G.AT.length).fill(null); this.lost = [0, 0];
    const have = {}; G.b.forEach((v, i) => { if (!v) return; have[v] = (have[v] || 0) + 1; const m = dabPiece(v); m.position.copy(this.pos(i)); ex.group.add(m); ex.pieces.push(m); this.cell[i] = m; });
    for (const s of [1, -1]) for (const k of [3, 2, 1]) for (let n = (k === 1 ? 28 : 1) - (have[s * k] || 0); n > 0; n--) { const m = dabPiece(s * k); m.position.copy(this.lostAt(s > 0 ? 0 : 1)); ex.group.add(m); ex.pieces.push(m); }
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  pos(i) { const p = dabPt(i); return V3(p.x, DBLB.y, p.z); },
  lostAt(owner) { const k = this.lost[owner]++, s = owner ? -1 : 1; return V3(s * (0.31 + ((k / 10) | 0) * 0.036), TOP, s * (0.27 - (k % 10) * 0.04)); },
  meshesFor(m) { return [this.cell[m.from]]; }, ringFor(m) { return this.pos(m.to); }, fromFor(m) { return this.pos(m.from); }, ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.dablot, tok = play.token, o = this.cell[m.from], gone = (m.caps || []).map(c => { const v = this.cell[c]; this.cell[c] = null; return v; }); this.cell[m.from] = null; this.cell[m.to] = o; const res = G.apply(m);
    if (!m.path) { await hop(o, this.pos(m.to), 0.26, 0.025); return res; }
    for (let k = 0; k < m.path.length; k++) { await hop(o, this.pos(m.path[k]), 0.3, 0.085); if (tok !== play.token) return res; if (gone[k]) hop(gone[k], this.lostAt(1 - m.pl), 0.4, 0.12); } return res;
  },
  score: () => { const G = GAMES.dablot, t = pl => `${G.count(pl)}${G.b.includes(pl ? -3 : 3) ? '' : ', no king'}`; return [['You', t(0)], ['Scribe', t(1)], 'left']; },
};
// Sáhkku: three dice, each spent on one piece; sleeping soldiers lie on their lines until an X wakes them.
const SAHKKU_P = {
  camW: 1.18, camD: 0.36, camElev: 56, ringScale: 0.72,
  intro() { return 'Your men, nearest you, are all asleep: an X wakes one. ' + this.prompt(); },
  prompt: () => 'Throw the three stick dice.', choosePrompt: () => GAMES.sahkku.followPrompt + ' Pick a piece, then a ring.',
  setup(ex) {
    const G = GAMES.sahkku; clsShow(ex, false); clsClear(ex); this.ex = ex; const add = k => { const m = sahPiece(k); ex.group.add(m); ex.pieces.push(m); return m; }; this.lost = [0, 0];
    this.men = G.pc.map(p => { const m = add(p.pl); if (p.alive) { m.position.copy(this.pos(G.cell(p))); this.pose(m, p); } else m.position.copy(this.lostAt(p.pl)); return m; }); this.king = add(2); this.king.position.copy(this.kingAt());
  },
  leave(ex) { clsClear(ex); clsShow(ex, true); },
  pose(m, p) { m.rotation.x = p.on || !p.alive ? 0 : (p.pl ? 1 : -1) * Math.PI / 2; if (!p.on) { m.position.y += 0.0155; m.position.z += (p.pl ? -1 : 1) * 0.027; } }, // asleep: lying down along the line
  pos(c) { const p = sahPt(c); return V3(p.x, SHKB.y, p.z); },
  kingAt() { const G = GAMES.sahkku, v = this.pos(G.king), shared = G.pc.some(p => p.alive && G.cell(p) === G.king); if (shared) v.x += 0.024; return v; },
  lostAt(owner) { const k = this.lost[owner]++; return V3((owner ? 1 : -1) * (0.52 - k * 0.032), TOP, (owner ? -1 : 1) * 0.215); },
  meshesFor(m) { return [m.king ? this.king : this.men[m.i]]; }, ringFor(m) { return this.pos(m.to); }, fromFor(m) { return this.pos(m.from); }, ringTone: m => (m.cap ? 'ember' : 'gold'),
  showThrow(r) { const D = this.ex && this.ex.group.userData.dice; if (D) D.forEach((d, k) => { d.rotation.x = SAH_TURN[r.faces[k]]; }); },
  async play(m) {
    const G = GAMES.sahkku, tok = play.token, o = m.king ? this.king : this.men[m.i], res = G.apply(m), v = this.pos(m.to); if (!m.king) this.pose(o, G.pc[m.i]);
    await hop(o, v, 0.26 + 0.05 * m.die, 0.05); if (tok !== play.token) return res; if (res.taken >= 0) { const t = this.men[res.taken]; t.rotation.x = 0; hop(t, this.lostAt(1 - m.pl), 0.4, 0.12); }
    const k = this.kingAt(); if (k.distanceTo(this.king.position) > 0.003) await hop(this.king, k, 0.15, 0.01); return res;
  },
  score: () => { const G = GAMES.sahkku, t = pl => `${G.count(pl)}${G.kingOf === pl ? ' and the king' : ''}`; return [['You', t(0)], ['Scribe', t(1)], G.kingOf < 0 ? 'the king is free' : 'soldiers left']; },
};
