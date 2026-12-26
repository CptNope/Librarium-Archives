/* --- Karuta (Wing VI, 0.99.0): the hundred poems on two packs of cards. A torifuda, the card that is taken, bears only a
 * poem's closing words: in kana, as printed, or (the usual setting here) with how they are read above them. A yomifuda, the
 * reader's card, has the whole poem and its poet. They lie on a tatami mat, green-backed as the competition's cards are. */
const KA_CJK = '"Noto Serif CJK JP","Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","MS Mincho","Noto Sans CJK JP",serif', KA_W = 0.104, KA_H = 0.146, KA_Y = TOP + 0.0125;
const kaFaces = new Map(), kaPoem = c => window.LibrariumRules.karuta.POEMS[c];
// Kana in columns, from the right, as the cards have them.
function kaColumns(g, text, right, top, per, size, gap, lead) {
  g.font = `600 ${size}px ${KA_CJK}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  [...text].forEach((ch, k) => g.fillText(ch, right - size / 2 - ((k / per) | 0) * gap, top + size / 2 + (k % per) * lead));
}
// Words set in lines no wider than w: the last phrase begins a line of its own, and a word too long for a line is parted after a syllable.
function kaLines(g, phrases, w) {
  const out = [], fits = t => g.measureText(t).width <= w;
  phrases.forEach((ph, i) => { let line = ''; for (let word of ph.split(' ')) { if (line && fits(line + ' ' + word)) { line += ' ' + word; continue; } if (line) out.push([line, i]); while (!fits(word)) { let k = word.length - 1; while (k > 2 && !(/[aiueoāīūēō]/.test(word[k - 1]) && fits(word.slice(0, k) + '-'))) k--; out.push([word.slice(0, k) + '-', i]); word = word.slice(k); } line = word; } out.push([line, i]); });
  return out;
}
function kaFace(c) {
  const en = labelsEn('en'), key = (en ? 'e' : 'j') + c; if (kaFaces.has(key)) return kaFaces.get(key);
  const p = kaPoem(c), map = cardTex((g, w, h) => {
    g.fillStyle = '#cdbf9e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f5238'; g.lineWidth = 9; g.strokeRect(4.5, 4.5, w - 9, h - 9); g.fillStyle = '#1b130c';
    if (!en) { kaColumns(g, p.low, w - 20, 26, 5, 48, 60, 51); return; }
    let size = 40, L; const face = n => `700 ${n}px "EB Garamond","Alegreya",Georgia,serif`, room = w - 30; g.textAlign = 'left'; g.textBaseline = 'middle';
    do { g.font = face(size); L = kaLines(g, p.read.slice(3), room); size--; } while ((L.length * size > 172 || (size > 31 && L.some(l => l[0].endsWith('-')))) && size > 20); size++;
    const lead = Math.min(43, 172 / L.length), top = 12 + (172 - L.length * lead) / 2; g.font = face(size); L.forEach(([t, i], k) => { g.fillStyle = i ? '#5a2410' : '#1b130c'; g.fillText(t, 16, top + lead * (k + 0.5)); });
    g.fillStyle = '#3c4a3c'; g.fillRect(16, 181, w - 32, 1.5); g.fillStyle = '#1b130c'; kaColumns(g, p.low, w - 38, 190, 5, 19, 40, 19.4);
  }, 210, 295);
  kaFaces.set(key, labelled(map, () => kaFace(c))); return map;
}
const kaGeo = new THREE.BoxGeometry(KA_W, 0.0026, KA_H), kaEdge = new THREE.MeshStandardMaterial({ color: 0x244a30, roughness: 0.8 });
function kaCard(c) { const face = new THREE.MeshStandardMaterial({ map: kaFace(c), roughness: 0.62 }), m = new THREE.Mesh(kaGeo, [kaEdge, kaEdge, face, kaEdge, kaEdge, kaEdge]); m.userData.mats = [face]; m.userData.c = c; return m; }
// The reader's card: the poet, the whole poem in kana, and a band of cloud, as old sets have.
function kaReading(c) {
  const p = kaPoem(c); return new THREE.MeshStandardMaterial({ roughness: 0.6, map: tex(210, 295, (g, w, h) => {
    g.fillStyle = '#d6c08a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a22'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = 'rgba(178,132,40,.35)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(40 + k * 48, 224 + (k % 2) * 12, 46, 17, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#1b130c'; kaColumns(g, p.up, w - 22, 22, 9, 21, 30, 22); kaColumns(g, p.low, w - 104, 34, 8, 21, 30, 22); g.textAlign = 'center'; g.font = `700 15px "Montserrat",sans-serif`; kaLines(g, [p.poet], w - 40).forEach(([t], k, a) => g.fillText(t, w / 2, 262 + (k - (a.length - 1) / 2) * 17));
  }) });
}
function kaMat(group, W, D) { // a tatami: rush, woven across, with cloth along its long edges
  const m = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.01, D), new THREE.MeshStandardMaterial({ color: 0x3d4022, roughness: 0.95 })); slab.position.y = TOP + 0.0055; m.add(slab);
  topPlane(m, W, D, TOP + 0.0108, tex(1200, Math.round(1200 * D / W), (g, w, h) => {
    g.fillStyle = '#4a4d28'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(${y % 2 ? '40,42,16' : '112,112,66'},${0.08 + Math.random() * 0.12})`; g.fillRect(0, y, w, 1.6); } for (let x = 0; x < w; x += 24) { g.fillStyle = 'rgba(30,32,10,.12)'; g.fillRect(x, 0, 1.5, h); }
    for (const y of [0, h - 20]) { g.fillStyle = '#1d2a22'; g.fillRect(0, y, w, 20); g.fillStyle = 'rgba(190,160,80,.4)'; for (let x = 6; x < w; x += 22) { g.beginPath(); g.arc(x, y + 10, 3, 0, TAU); g.fill(); } }
  }), { roughness: 0.95 }); group.add(m); return m;
}
function buildKaruta(group) {
  const shown = [], put = m => { group.add(m); shown.push(m); return m; }; shown.push(kaMat(group, 1.24, 0.78));
  const some = [16, 1, 8, 34, 66, 21, 98, 56, 80, 4, 86, 32]; some.forEach((c, k) => { const m = put(kaCard(c)), far = k >= 6; m.position.set((k % 6 - 2.5) * 0.112 - 0.17, KA_Y, far ? -0.165 : 0.165); });
  const box = new THREE.MeshStandardMaterial({ color: 0x24110a, roughness: 0.35 }), tray = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.03, 0.24), box); tray.position.set(0.44, TOP + 0.026, 0.13); put(tray);
  const pack = put(new THREE.Mesh(new THREE.BoxGeometry(KA_W, 0.05, KA_H), kaEdge)); pack.position.set(0.44, TOP + 0.062, 0.13);
  [0, 9, 16].forEach((c, k) => { const m = put(new THREE.Mesh(kaGeo, [kaEdge, kaEdge, kaReading(c), kaEdge, kaEdge, kaEdge])); m.position.set(0.36 + k * 0.075, KA_Y + k * 0.003, -0.17); m.rotation.y = 0.24 - k * 0.24; });
  group.userData.display = shown; return KA_Y;
}
