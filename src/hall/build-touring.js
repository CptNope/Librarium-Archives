/* --- Wing V: Touring (1906), the motoring card game. The faces are the hall's own drawing in the manner of an
 * Edwardian motoring card, cream card stock with a printer's rule, not copies of the Wallie Dorr or Parker Brothers
 * cards: mileage on a roadside milestone, Go in green, the delays in red, their remedies in blue, and the speed
 * limits as road signs. Cards are numbered as in src/rules/touring.js (the kind of each from TR_TYPE). */
const TR_INK = '#2a2118', TR_CREAM = '#f1e6cc', TR_RED = '#a3261f', TR_GREEN = '#2f6b3a', TR_BLUE = '#26467a', TR_GOLD = '#b8892e';
// Where things lie on the cloth, from the player's side (z positive is near).
const TR_HAND_Z = 0.34, TR_ROW_Z = 0.165, TR_BATTLE_X = -0.48, TR_TRIP_X0 = -0.37, TR_TRIP_DX = 0.072, TR_STOCK_X = -0.14, TR_PILE_X = -0.02, TR_ROAD_X = 0.3;
const TR_SERIF = '"Amethysta",Georgia,serif', TR_SANS = '"Montserrat",sans-serif';
// A touring car of about 1906, side on, facing right: s is its length.
function trCar(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-48, 6); g.lineTo(-46, -14); g.lineTo(-20, -14); g.lineTo(-14, -30); g.lineTo(2, -30); g.lineTo(6, -14); g.lineTo(34, -12); g.lineTo(46, -4); g.lineTo(48, 6); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-14, -30); g.lineTo(-22, -44); g.stroke(); // the hood folded back
  g.fillStyle = TR_CREAM; g.beginPath(); g.arc(-9, -36, 5, 0, TAU); g.fill(); // the driver's cap
  for (const wx of [-30, 30]) { g.fillStyle = col; g.beginPath(); g.arc(wx, 8, 13, 0, TAU); g.fill(); g.fillStyle = TR_CREAM; g.beginPath(); g.arc(wx, 8, 6, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(wx, 8, 2.5, 0, TAU); g.fill(); }
  g.restore();
}
// The card stock, its double rule and the name along the top.
function trFrame(g, w, h, band, title, sub) {
  g.fillStyle = TR_CREAM; g.fillRect(0, 0, w, h);
  g.strokeStyle = TR_INK; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 1.5; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = band; g.fillRect(16, 16, w - 32, 54);
  g.fillStyle = TR_CREAM; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${title.length > 11 ? 17 : title.length > 8 ? 20 : 24}px ${TR_SANS}`; g.fillText(title.toUpperCase(), w / 2, sub ? 36 : 43, w - 44);
  if (sub) { g.font = `600 13px ${TR_SANS}`; g.fillText(sub, w / 2, 56, w - 44); }
}
const trFaceCache = new Map();
function trFace(c) {
  if (trFaceCache.has(c)) return trFaceCache.get(c);
  const R = window.LibrariumRules.touring, k = R.kind(c), name = R.NAMES[k];
  const map = cardTex((g, w, h) => {
    const mid = w / 2;
    if (R.miles(c)) {
      const n = R.miles(c);
      trFrame(g, w, h, TR_INK, n === 1 ? '1 Mile' : `${n} Miles`);
      // A milestone: a stone with a rounded head, the miles cut into it, on a strip of road.
      g.fillStyle = '#c9c0ae'; g.strokeStyle = TR_INK; g.lineWidth = 3;
      g.beginPath(); g.moveTo(mid - 52, 262); g.lineTo(mid - 52, 140); g.arc(mid, 140, 52, Math.PI, 0); g.lineTo(mid + 52, 262); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = TR_INK; g.font = `${n >= 10 ? 66 : 76}px ${TR_SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), mid, 172);
      g.font = `600 14px ${TR_SANS}`; g.fillText(n === 1 ? 'MILE' : 'MILES', mid, 222);
      g.fillStyle = '#8d7a5c'; g.fillRect(24, 262, w - 48, 14); g.fillStyle = TR_CREAM; for (let x = 30; x < w - 30; x += 26) g.fillRect(x, 268, 12, 2);
      g.fillStyle = TR_INK; g.font = `22px ${TR_SERIF}`; g.textAlign = 'left'; g.fillText(String(n), 24, 296); g.textAlign = 'right'; g.fillText(String(n), w - 24, 296);
    } else if (k === 'go') {
      trFrame(g, w, h, TR_GREEN, 'Go');
      g.fillStyle = TR_GREEN; g.beginPath(); g.arc(mid, 136, 50, 0, TAU); g.fill();
      g.fillStyle = TR_CREAM; g.font = `52px ${TR_SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GO', mid, 140);
      trCar(g, mid, 262, 112, TR_GREEN);
    } else if (R.HOURS[k]) {
      const hrs = R.HOURS[k];
      trFrame(g, w, h, TR_RED, name, `DELAY! ${hrs} HOUR${hrs > 1 ? 'S' : ''}`);
      g.save(); g.translate(mid, 170);
      if (k === 'collision') { // two cars meeting, and the crash between them
        g.fillStyle = TR_RED; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 22 : 48, a = (i / 16) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r - 6); } g.closePath(); g.fill();
        g.restore(); trCar(g, mid - 42, 236, 70, TR_INK); g.save(); g.translate(mid + 42, 236); g.scale(-1, 1); trCar(g, 0, 0, 70, TR_INK); g.restore(); g.save(); g.translate(mid, 170);
      } else if (k === 'puncture') { // a tyre with a nail through it, and the air going out
        g.strokeStyle = TR_INK; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.stroke();
        g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); g.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); g.stroke(); }
        g.fillStyle = TR_INK; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill();
        g.strokeStyle = TR_RED; g.lineWidth = 5; g.beginPath(); g.moveTo(30, -62); g.lineTo(44, -34); g.stroke();
        g.lineWidth = 2.5; for (const [a, b] of [[58, -46], [64, -32], [60, -18]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + 18, b - 4); g.stroke(); }
      } else { // an empty can of motor spirit, upside down
        g.rotate(Math.PI * 0.9); g.fillStyle = TR_INK; g.fillRect(-30, -42, 60, 84); g.fillRect(-12, -54, 16, 14);
        g.strokeStyle = TR_CREAM; g.lineWidth = 3; g.strokeRect(-22, -32, 44, 64); g.rotate(-Math.PI * 0.9);
        g.fillStyle = TR_RED; g.beginPath(); g.arc(46, 52, 6, 0, TAU); g.fill();
      }
      g.restore();
      g.fillStyle = TR_RED; g.font = `600 13px ${TR_SANS}`; g.textAlign = 'center'; g.fillText(k === 'puncture' ? 'A GO TO START AGAIN' : `${k === 'collision' ? 'HAULED IN' : 'GASOLINE'}, THEN GO`, mid, 292);
    } else if (k === 'hauled' || k === 'gasoline') {
      trFrame(g, w, h, TR_BLUE, name);
      if (k === 'hauled') { // a car on a tow rope behind a horse, as many a motorist was hauled home
        g.fillStyle = TR_BLUE; g.save(); g.translate(mid + 40, 200);
        g.beginPath(); g.ellipse(0, 0, 28, 14, 0, 0, TAU); g.fill(); g.fillRect(-24, 6, 6, 32); g.fillRect(18, 6, 6, 32); g.fillRect(-12, 8, 5, 30); g.fillRect(8, 8, 5, 30);
        g.beginPath(); g.moveTo(20, -6); g.lineTo(40, -34); g.lineTo(50, -28); g.lineTo(32, 0); g.closePath(); g.fill(); g.restore();
        g.strokeStyle = TR_INK; g.lineWidth = 2; g.beginPath(); g.moveTo(mid + 12, 202); g.lineTo(mid - 30, 228); g.stroke();
        trCar(g, mid - 52, 238, 64, TR_INK);
      } else { // a full can, and a drop
        g.fillStyle = TR_BLUE; g.fillRect(mid - 34, 140, 68, 96); g.fillRect(mid - 14, 124, 18, 18);
        g.strokeStyle = TR_CREAM; g.lineWidth = 3; g.strokeRect(mid - 25, 150, 50, 76); g.beginPath(); g.moveTo(mid - 25, 150); g.lineTo(mid + 25, 226); g.moveTo(mid + 25, 150); g.lineTo(mid - 25, 226); g.stroke();
        g.fillStyle = TR_BLUE; g.beginPath(); g.moveTo(mid + 54, 132); g.quadraticCurveTo(mid + 66, 156, mid + 54, 162); g.quadraticCurveTo(mid + 42, 156, mid + 54, 132); g.fill();
      }
      g.fillStyle = TR_BLUE; g.font = `600 13px ${TR_SANS}`; g.textAlign = 'center'; g.fillText(k === 'hauled' ? 'AFTER A COLLISION' : 'WHEN OUT OF GASOLINE', mid, 292);
    } else { // City Limits and Country: a road sign on a post
      const city = k === 'city';
      trFrame(g, w, h, TR_GOLD, name);
      g.fillStyle = '#6b5a40'; g.fillRect(mid - 4, 190, 8, 92);
      g.fillStyle = city ? TR_CREAM : '#e8d8a8'; g.strokeStyle = TR_INK; g.lineWidth = 4; g.fillRect(mid - 66, 104, 132, 92); g.strokeRect(mid - 66, 104, 132, 92);
      g.fillStyle = TR_INK; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `600 12px ${TR_SANS}`; g.fillText('SPEED LIMIT', mid, 122);
      g.font = `44px ${TR_SERIF}`; g.fillText(city ? '5' : '10', mid, 156);
      g.font = `600 11px ${TR_SANS}`; g.fillText('MILES PER HOUR', mid, 184);
      if (!city) { g.fillStyle = TR_GREEN; for (const [x, y, r] of [[34, 250, 16], [w - 36, 244, 20], [w - 60, 262, 12]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
      else { g.fillStyle = '#8d7a5c'; for (const [x, hh] of [[22, 60], [w - 50, 74]]) g.fillRect(x, 284 - hh, 28, hh); }
      g.fillStyle = TR_INK; g.font = `600 12px ${TR_SANS}`; g.fillText(city ? 'NO 10-MILE CARDS' : 'FOR BOTH CARS', mid, 296);
    }
  });
  trFaceCache.set(c, map);
  return map;
}
const trBackMat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cardTex((g, w, h) => {
  g.fillStyle = '#5e1a1c'; g.fillRect(0, 0, w, h); g.strokeStyle = TR_GOLD; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.5; g.strokeRect(17, 17, w - 34, h - 34);
  // A wheel: rim, twelve spokes and the hub.
  g.save(); g.translate(w / 2, h / 2 - 12); g.strokeStyle = TR_GOLD; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 52, 0, TAU); g.stroke();
  g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 48, Math.sin(a) * 48); g.stroke(); }
  g.fillStyle = TR_GOLD; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.restore();
  g.fillStyle = TR_GOLD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `30px ${TR_SERIF}`; g.fillText('TOURING', w / 2, h - 54);
}) });
// A card: c its number; a negative c is a back with no face (online, a card this player may not see).
function trCard(c) {
  if (c < 0) { const m = new THREE.Mesh(crGeo, [tcEdgeMat, tcEdgeMat, trBackMat, trBackMat, tcEdgeMat, tcEdgeMat]); m.userData.mats = []; m.userData.c = c; return m; }
  const face = new THREE.MeshStandardMaterial({ map: trFace(c), roughness: 0.55 });
  const m = new THREE.Mesh(crGeo, [tcEdgeMat, tcEdgeMat, face, trBackMat, tcEdgeMat, tcEdgeMat]); m.userData.mats = [face]; m.userData.c = c; return m;
}
// On display: a race under way. Your car (near) has driven 18 miles and is on the road; the Scribe's (far) has
// just taken a Puncture; the road is open country; the pack and a card thrown away lie in the middle.
function buildTouring(group) {
  const y = cardTable(group, ['#3a4a2a', '#334224', '#425434', '#2c3a20'], 1.2, 0.86), shown = [];
  const R = window.LibrariumRules.touring, one = k => [...Array(100).keys()].find(c => R.kind(c) === k);
  const of = (k, i) => [...Array(100).keys()].filter(c => R.kind(c) === k)[i];
  const put = (c, x, z, ry, down) => { const m = trCard(c); m.scale.set(1.1, 1, 1.1); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [of('m10', 0), of('m5', 0), of('m3', 0)].forEach((c, i) => put(c, TR_TRIP_X0 + i * TR_TRIP_DX, TR_ROW_Z, 0, false));
  put(one('go'), TR_BATTLE_X, TR_ROW_Z, 0, false);
  [of('m5', 1), of('m5', 2)].forEach((c, i) => put(c, TR_TRIP_X0 + i * TR_TRIP_DX, -TR_ROW_Z, 0, false));
  put(of('go', 1), TR_BATTLE_X, -TR_ROW_Z, 0, false); put(one('puncture'), TR_BATTLE_X, -TR_ROW_Z, 0.12, false);
  put(one('country'), TR_ROAD_X, 0, 0, false);
  for (let k = 0; k < 14; k++) put(0, TR_STOCK_X, 0, 0, true);
  put(one('city'), TR_PILE_X, 0, 0.08, false);
  for (let i = 0; i < 5; i++) put(0, (i - 2) * 0.06, -TR_HAND_Z, Math.PI, true);
  group.userData.display = shown;
  return y;
}
