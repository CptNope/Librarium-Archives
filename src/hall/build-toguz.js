/* --- Toguz Korgool (Wing VI): the Kyrgyz board of nine holes a side, carved from one long plank, with the two kazans
 * (where taken stones are kept) in the middle, the visitor's nearer them. Holes 0-8 the visitor's row, left to
 * right; 9-17 the Scribe's, from the visitor's right to left. The stones are small river pebbles. */
const TG_DX = 0.098, TG_ROW = 0.145;
function tgHole(i) { return i < 9 ? { x: (i - 4) * TG_DX, z: TG_ROW } : { x: (4 - (i - 9)) * TG_DX, z: -TG_ROW }; }
function tgKazan(pl) { return { x: 0, z: pl === 0 ? 0.045 : -0.045 }; }
const tgStoneGeo = new THREE.SphereGeometry(0.0085, 9, 7);
let tgStoneMats = null;
const tgStoneMat = k => { if (!tgStoneMats) tgStoneMats = [0xd8d2c4, 0xb8b0a2, 0x9a948a, 0xe6dccb].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 })); return tgStoneMats[k % 4]; };
function tgStone(k) { const m = new THREE.Mesh(tgStoneGeo, tgStoneMat(k)); m.scale.set(1, 0.7, 1.15); m.rotation.y = k * 1.7; return m; }
// The tuzdyk marker: a felt ring in its owner's colour, laid round the hole.
function tgTuzMark(pl) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.006, 8, 28), new THREE.MeshStandardMaterial({ color: pl === 0 ? 0xd9a441 : 0x9a2a22, roughness: 0.8 })); m.rotation.x = -Math.PI / 2; return m; }
function buildToguz(group) {
  const W = 9 * TG_DX + 0.1, D = 2 * TG_ROW + 0.19;
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a3e1e, roughness: 0.55 });
  const plank = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, D), wood); plank.position.y = TOP + 0.03; group.add(plank);
  const px = 1280, sc = px / W, ph = Math.round(D * sc);
  topPlane(group, W, D, TOP + 0.0605, tex(px, ph, (g, w, h) => {
    woodGrain(g, w, h, '#8e5a2c', '#3e2210');
    // A carved border of the ram's-horn pattern (kochkor muiuz) along each long edge, burnt in.
    g.strokeStyle = 'rgba(40,20,8,.6)'; g.lineWidth = 3;
    for (const y0 of [12, h - 12]) for (let x = 30; x < w - 30; x += 46) { g.beginPath(); g.arc(x, y0, 8, Math.PI * 0.2, Math.PI * 1.7); g.stroke(); g.beginPath(); g.arc(x + 23, y0, 8, Math.PI * 1.2, Math.PI * 2.7); g.stroke(); }
    g.fillStyle = 'rgba(30,14,6,.5)'; g.font = '600 26px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 18; i++) { const p = tgHole(i), x = w / 2 + p.x * sc, y = h / 2 + (i < 9 ? 1 : -1) * 0.212 * sc; g.save(); g.translate(x, y); if (i >= 9) g.rotate(Math.PI); g.fillText(String(i % 9 + 1), 0, 0); g.restore(); }
  }), { roughness: 0.55 });
  const y = TOP + 0.062, pits = [], dark = new THREE.MeshStandardMaterial({ color: 0x24120a, roughness: 0.9 });
  for (let i = 0; i < 18; i++) {
    const p = tgHole(i), mat = new THREE.MeshStandardMaterial({ color: 0x24120a, roughness: 0.9 });
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.004, 28), mat); d.scale.z = 1.25; d.position.set(p.x, y, p.z); d.userData.mats = [mat]; group.add(d); pits[i] = d;
  }
  for (const pl of [0, 1]) { const k = tgKazan(pl), t = new THREE.Mesh(new THREE.BoxGeometry(8 * TG_DX, 0.004, 0.06), dark); t.position.set(k.x, y, k.z); group.add(t); }
  group.userData.pits = pits;
  // On display: nine stones to a hole, ready to begin.
  const shown = [];
  for (let i = 0; i < 18; i++) { const p = tgHole(i); for (let k = 0; k < 9; k++) { const s = tgStone(i + k), a = k * 2.4; const r = k ? 0.012 + (k % 3) * 0.006 : 0; s.position.set(p.x + Math.cos(a) * r, y + 0.006 + (k > 6 ? 0.008 : 0), p.z + Math.sin(a) * r * 1.2); group.add(s); shown.push(s); } }
  group.userData.display = shown;
  return y + 0.002;
}
