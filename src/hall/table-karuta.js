// Karuta: two sides of cards on a mat. The touches, the clock and the words as they are read are in 23e-race.js.
const KARUTA_P = {
  get wide() { return camera.aspect > 0.95; },
  get camW() { return this.wide ? (GAMES.karuta.size === 25 ? 1.5 : 1.16) : GAMES.karuta.size === 25 ? 0.82 : 0.6; }, get camD() { return this.wide ? 0.38 : 0.5; }, camElev: 74, get camZ() { return this.wide ? 0.12 : 0.21; }, ringScale: 0.8,
  intro() { return this.prompt(); },
  prompt() {
    const G = GAMES.karuta;
    if (G.stage === 'study') return 'Your cards are the near ones. Look them over first: ' + (touchUI ? 'tap' : 'click') + ' any card to see its poem.' + (G.online ? ' The reading begins when you have both pressed Ready.' : '');
    if (G.online && G.stage === 'after') return 'Press Next poem when you are ready.';
    return G.stage !== 'read' ? G.followPrompt : G.at < 2 ? 'Touch the card with this poem\'s closing words, on either side. They are read last.' : 'Listen…';
  },
  waiting() { const G = GAMES.karuta; return G.stage === 'send' ? 'Your friend is choosing a card to send you.' : G.stage === 'read' ? 'Your hands are still. The reader goes on…' : 'Waiting for your friend to be ready…'; }, // online
  cols() { const n = GAMES.karuta.size; return this.wide ? (n === 25 ? 13 : 10) : n === 25 ? 7 : 5; },
  scale() { return !this.wide && GAMES.karuta.size === 25 ? 0.98 : 1; },
  setup(ex) {
    clsShow(ex, false); clsClear(ex); this.ex = ex; this.card = new Map(); this.lay = { cols: this.cols() }; this.piles = [0, 0]; const G = GAMES.karuta, rows = Math.ceil(G.size / this.lay.cols) + 1;
    const mat = kaMat(ex.group, this.lay.cols * (KA_W + 0.007) + 0.1, 2 * rows * (KA_H + 0.008) + 0.06); ex.group.remove(mat); ex.group.add(mat); ex.pieces.push(mat);
    for (const pl of [0, 1]) G.mat[pl].forEach((c, k) => { if (c === null) return; const m = kaCard(c); m.position.copy(this.place(pl, k)); ex.group.add(m); ex.pieces.push(m); this.card.set(c, m); });
  },
  leave(ex) { raceStop(true); clsClear(ex); clsShow(ex, true); },
  // Places run in rows out from the middle of the mat, a side to each player.
  place(pl, k) { const n = this.lay.cols, r = (k / n) | 0, s = pl === ME() ? 1 : -1; return V3((k % n - (n - 1) / 2) * (KA_W + 0.007), KA_Y, s * (0.013 + KA_H / 2 + r * (KA_H + 0.008))); },
  pileAt(pl) { const k = this.piles[pl]++, x = this.lay.cols * (KA_W + 0.007) / 2 + 0.12; return V3(x + (k % 3) * 0.004, TOP + 0.003 + k * 0.0028, (pl === ME() ? 1 : -1) * 0.2); },
  meshesFor(m) { return m.kind === 'send' ? [this.card.get(m.card)] : []; }, ringFor: () => null,
  // A frame round a card for a moment: gold for you, red for the Scribe or a fault.
  flash(c, tone, ms = 420) { const m = this.card.get(c); if (!m) return; const f = cardFrame(KA_W, KA_H); f.material.color.set(RING_COLOR[tone]); f.position.copy(m.position); f.position.y += 0.004; this.ex.group.add(f); setTimeout(() => { f.parent && f.parent.remove(f); f.material.dispose(); }, ms); },
  async play(m) {
    const G = GAMES.karuta, tok = play.token, res = G.apply(m), end = res.end, L = G.last; if (m.kind === 'begin' || m.kind === 'next' || m.kind === 'ready') return res;
    for (const a of res.acts || []) { const right = L && end && a.card === L.p; this.flash(a.card, a.pl === ME() ? 'gold' : 'ember', right ? 700 : 520); if (sfx.slap && !(play.online && a.pl === ME())) sfx.slap(right); }
    if (end) { raceStop(); raceVerse(L.p, true); if (L.who >= 0) { const o = this.card.get(L.p); await wait(260); if (tok !== play.token) return res; await hop(o, this.pileAt(L.who), 0.4, 0.12); if (tok !== play.token) return res; } }
    for (const s of res.sent || []) { const k = G.mat[1 - s.pl].indexOf(s.card), o = this.card.get(s.card); if (o && k >= 0) { this.flash(s.card, s.pl === ME() ? 'gold' : 'ember', 700); await hop(o, this.place(1 - s.pl, k), 0.5, 0.09); if (tok !== play.token) return res; } }
    return res;
  },
  score: () => { const G = GAMES.karuta; return [['You', G.count(0)], ['Scribe', G.count(1)], 'cards left']; },
};
