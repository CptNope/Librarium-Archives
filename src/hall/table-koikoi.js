
// Hanafuda cards, painted after the traditional designs (hanafuda-art.js), with a small caption along the foot:
// the month, what the card shows, and its worth (bright 20, animal 10, ribbon 5, plain 1). The caption is in English
// unless the Labels switch asks for Japanese: the month and its plant, and the kind of card with its reading.
const HF_W = 0.056, HF_H = 0.09;
const HF_MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const hfFaceCache = new Map();
function hfCaption(c) {
  const R = window.LibrariumRules.koikoi, mo = c >> 2, kind = R.kind(c), name = R.cardName(c).slice(R.MONTH[mo].length + 1);
  const what = kind === 'k' ? (name === 'lightning' ? 'lightning' : 'plain') : kind === 'rp' ? 'poem ribbon' : name;
  return { top: `${HF_MONTH_SHORT[mo]} · ${R.MONTH[mo]}`, low: what, pts: kind === 'b' ? '20' : kind === 'a' ? '10' : kind[0] === 'r' ? '5' : '1', bright: kind === 'b' };
}
const HF_MONTH_JA = ['一月 · 松', '二月 · 梅', '三月 · 桜', '四月 · 藤', '五月 · 菖蒲', '六月 · 牡丹', '七月 · 萩', '八月 · 芒', '九月 · 菊', '十月 · 紅葉', '十一月 · 柳', '十二月 · 桐'];
const HF_KIND_JA = { b: '光 hikari', a: '種 tane', rp: '赤短 akatan', rb: '青短 aotan', rr: '短冊 tanzaku', k: 'カス kasu' };
const HF_CJK = '"Noto Serif CJK JP","Noto Sans CJK JP","Hiragino Mincho ProN","Yu Mincho","SimSun",serif';
function hfFace(c) {
  const en = labelsEn('en'), key = en ? c : 'j' + c;
  if (hfFaceCache.has(key)) return hfFaceCache.get(key);
  const map = cardTex((g, w, h) => {
    g.save(); g.scale(w / 128, h / 206); hfArt(g, c); g.restore();
    const cap = hfCaption(c), s = w / 128;
    if (!en) { const K = window.LibrariumRules.koikoi; cap.top = HF_MONTH_JA[c >> 2]; cap.low = HF_KIND_JA[K.kind(c)] || ''; }
    g.save(); g.scale(s, s);
    g.fillStyle = 'rgba(246,240,222,.92)'; g.fillRect(7, 172, 114, 27); g.strokeStyle = HFA.ink; g.lineWidth = 1; g.strokeRect(7, 172, 114, 27);
    g.fillStyle = HFA.ink; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.font = en ? '600 9.5px "Montserrat",sans-serif' : `600 9.5px ${HF_CJK}`; g.fillText(cap.top, 11, 180);
    g.font = en ? '700 10px "Montserrat",sans-serif' : `700 10px ${HF_CJK}`; g.fillText(cap.low, 11, 191.5);
    g.textAlign = 'right'; g.fillStyle = cap.bright ? HFA.red : HFA.ink; g.font = '700 13px "Montserrat",sans-serif'; g.fillText(cap.pts, 117, 186);
    g.restore();
  }, 192, 309);
  hfFaceCache.set(key, labelled(map, () => hfFace(c))); return map;
}
const hfGeo = new THREE.BoxGeometry(HF_W, 0.0016, HF_H);
const hfBackMat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cardTex((g, w, h) => { g.fillStyle = '#1a1210'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a1a12'; g.fillRect(12, 12, w - 24, h - 24); }, 64, 104) });
const hfEdgeMat = new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.6 });
// A card the player may not see (online, a negative number): the back on both sides.
function hfCard(c) {
  if (c < 0) { const m = new THREE.Mesh(hfGeo, [hfEdgeMat, hfEdgeMat, hfBackMat, hfBackMat, hfEdgeMat, hfEdgeMat]); m.userData.mats = []; m.userData.c = c; return m; }
  const face = new THREE.MeshStandardMaterial({ map: hfFace(c), roughness: 0.55 }); const m = new THREE.Mesh(hfGeo, [hfEdgeMat, hfEdgeMat, face, hfBackMat, hfEdgeMat, hfEdgeMat]); m.userData.mats = [face]; m.userData.c = c; return m; }
// Online, the table is laid out from the local player's seat (ME()): their hand and takings are the near ones.
const KOIKOI_P = {
  camW: 1.1,
  intro() { return 'You deal the first month and play first. ' + this.prompt(); },
  prompt() {
    const G = GAMES.koikoi;
    if (G.need === 'next') return G.notes.join(' ') + ' Press the button when you are ready.';
    if (G.need === 'koi') return G.followPrompt;
    if (G.need === 'draw') return G.followPrompt;
    return 'Play a card from your hand. A ring shows the card it takes; with no match it stays on the table.';
  },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.koikoi.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = hfCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.036 : 0.062), this.y() + i * 0.0003, far ? -0.31 : 0.31); },
  fieldSpot(i) { return V3(-0.2 + (i % 8) * 0.062, this.y() + ((i / 16) | 0) * 0.002, (i % 16) < 8 ? -0.07 : 0.045); },
  pileSpot: k => V3(-0.45, GAMES.koikoi.surface + 0.001 + k * 0.0012, -0.01),
  // Captured cards lie in four small fans by kind: brights, animals, ribbons, chaff.
  wonSpot(pl, c, k) { const g = 'barkk'.indexOf(window.LibrariumRules.koikoi.kind(c)[0]); return V3(0.3 + g * 0.05 + Math.min(k, 10) * 0.007, this.y() + k * 0.0004, pl !== ME() ? -0.17 : 0.18); },
  redeal() {
    const G = GAMES.koikoi;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    G.pile.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, Math.PI); m.position.copy(this.pileSpot(G.pile.length - 1 - k)); });
    this.layField(true); this.layHand(0, true); this.layHand(1, true); this.layWon(true);
  },
  layHand(pl, instant) {
    const G = GAMES.koikoi, h = G.hands[pl], jobs = [];
    const far = pl !== ME();
    h.forEach((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.01)); });
    return Promise.all(jobs);
  },
  layField(instant) {
    const G = GAMES.koikoi, jobs = [];
    G.field.forEach((c, i) => { const m = this.card(c), to = this.fieldSpot(i); m.rotation.set(0, 0, 0); if (instant) m.position.copy(to); else if (m.position.distanceTo(to) > 0.002) jobs.push(hop(m, to, 0.25, 0.02)); });
    return Promise.all(jobs);
  },
  layWon(instant) {
    const G = GAMES.koikoi, jobs = [];
    for (const pl of [0, 1]) {
      const n = {}; G.won[pl].slice().sort((a, b) => a - b).forEach(c => { const g = G.kind(c)[0]; n[g] = (n[g] || 0) + 1; const m = this.card(c), to = this.wonSpot(pl, c, n[g] - 1); m.rotation.set(0, 0, 0); if (instant) m.position.copy(to); else if (m.position.distanceTo(to) > 0.002) jobs.push(hop(m, to, 0.3, 0.03)); });
    }
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'play' && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor(m) {
    if (m.kind === 'draw') return this.mesh.get(m.take).position.clone();
    if (m.kind !== 'play' || m.pl !== ME()) return null;
    return m.take !== null && m.take !== undefined ? this.mesh.get(m.take).position.clone() : this.fieldSpot(GAMES.koikoi.field.length);
  },
  ringScale: 0.55,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.koikoi, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'drawn') { const mc = this.card(e.c); sfx.card(); tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); await hop(mc, V3(-0.36, this.y() + 0.01, -0.01), 0.3, 0.04); await wait(250); continue; }
      if (e.type === 'toField' || e.type === 'capture') {
        const mc = this.card(e.type === 'capture' ? e.cards[0] : e.c); sfx.card();
        if (mc.rotation.z) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await this.layField(); await this.layWon(); await this.layHand(e.pl);
      }
    }
    await this.layField(); await this.layWon();
    return res;
  },
  score() { const G = GAMES.koikoi; return [['You', G.total[0]], ['Scribe', G.total[1]], `month ${Math.min(G.month, G.rounds)} of ${G.rounds}${G.koi[0] ? ' · you called koi-koi' : ''}${G.koi[1] ? ' · the Scribe called koi-koi' : ''}`]; },
};

