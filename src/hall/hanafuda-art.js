/* Hanafuda, drawn for the hall after the traditional designs of the Edo-period packs: each month's plant in its
 * customary colours (black, red, yellow, blue, white), and the brights, animals and ribbons in their usual places.
 * Drawn from scratch with canvas paths, after the old public-domain designs, not traced from any printed pack.
 * hfArt(g, c) paints card c (month c >> 2, its four cards in the order of the rules' HF_CARDS) on a 128 x 206 grid. */
const HFA = { ink: '#16110d', red: '#c3261c', sky: '#b8261c', yel: '#e8b42a', blue: '#253f98', cream: '#f2e9d0', green: '#3d7a3a', dgreen: '#245a2a', purple: '#6c3d92', pink: '#ee9fb8', brown: '#7a3e1c', white: '#fbf7ec', grey: '#8a8478' };
function hfPath(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }
function hfBlob(g, x, y, r, fill, stroke = HFA.ink, lw = 1.6) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function hfStroke(g, col, lw, fn) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); fn(); g.stroke(); }
// A poem or plain ribbon (tanzaku), slanting across the card; text in black, top to bottom.
function hfRibbon(g, col, text) {
  g.save(); g.translate(70, 78); g.rotate(-0.32);
  g.fillStyle = col; g.strokeStyle = HFA.ink; g.lineWidth = 2;
  g.beginPath(); g.rect(-11, -46, 22, 92); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7, -42); g.lineTo(-7, 42); g.stroke();
  if (text) { g.fillStyle = HFA.ink; g.font = 'bold 13px "Noto Serif CJK JP","Yu Mincho","MS Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...text].forEach((ch, k) => g.fillText(ch, 1, -34 + k * 15)); }
  g.restore();
}
// The pine: a black trunk and fans of needles, in green outlined black.
function hfPine(g, x, y, s = 1) {
  hfStroke(g, HFA.ink, 7 * s, () => { g.moveTo(x - 30 * s, y + 70 * s); g.bezierCurveTo(x - 10 * s, y + 40 * s, x - 34 * s, y + 10 * s, x - 6 * s, y - 20 * s); });
  hfStroke(g, HFA.ink, 4 * s, () => { g.moveTo(x - 14 * s, y + 20 * s); g.quadraticCurveTo(x + 20 * s, y + 10 * s, x + 40 * s, y + 18 * s); });
  for (const [dx, dy, r] of [[-6, -26, 24], [30, 10, 22], [-36, 4, 18], [10, -50, 16], [44, -14, 14]]) {
    const cx = x + dx * s, cy = y + dy * s, R = r * s;
    g.fillStyle = HFA.green; g.strokeStyle = HFA.ink; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(cx - R, cy + R * 0.35); g.quadraticCurveTo(cx, cy - R * 0.9, cx + R, cy + R * 0.35); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = HFA.dgreen; g.lineWidth = 1; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx, cy + R * 0.3); g.lineTo(cx + k * R * 0.28, cy - R * 0.4 + Math.abs(k) * R * 0.12); g.stroke(); }
  }
}
// Plum: a gnarled black branch with five-petalled red blossoms.
function hfPlum(g, flowers = 9) {
  hfStroke(g, HFA.ink, 7, () => { g.moveTo(8, 200); g.bezierCurveTo(30, 150, 10, 110, 50, 80); g.bezierCurveTo(80, 60, 90, 40, 120, 20); });
  hfStroke(g, HFA.ink, 4, () => { g.moveTo(46, 84); g.quadraticCurveTo(70, 100, 110, 96); g.moveTo(28, 140); g.quadraticCurveTo(60, 150, 96, 168); });
  const at = [[52, 76], [82, 54], [108, 30], [70, 100], [100, 94], [40, 120], [62, 150], [90, 164], [118, 70], [24, 168]].slice(0, flowers);
  for (const [x, y] of at) { for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; hfBlob(g, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.6, HFA.red, HFA.ink, 1); } hfBlob(g, x, y, 2.4, HFA.yel, null); }
}
// Cherry: clouds of pink blossom on black branches.
function hfCherry(g, low = false) {
  hfStroke(g, HFA.ink, 6, () => { g.moveTo(0, 60); g.bezierCurveTo(40, 70, 70, 40, 128, 50); g.moveTo(40, 64); g.quadraticCurveTo(60, 100, 100, 110); });
  const at = low ? [[18, 54], [44, 40], [76, 36], [104, 44], [60, 86], [92, 104]] : [[18, 54], [44, 40], [76, 36], [104, 44], [60, 86], [92, 104], [24, 90], [114, 80]];
  for (const [x, y] of at) for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; hfBlob(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, k % 2 ? HFA.pink : HFA.white, HFA.ink, 1); }
}
// Wisteria: purple clusters hanging from black vines.
function hfWisteria(g) {
  hfStroke(g, HFA.ink, 4, () => { g.moveTo(0, 14); g.quadraticCurveTo(64, 30, 128, 10); });
  for (const x of [14, 40, 66, 92, 116]) {
    hfStroke(g, HFA.ink, 1.5, () => { g.moveTo(x, 22); g.lineTo(x + 2, 150); });
    for (let k = 0; k < 11; k++) { const y = 28 + k * 11, r = 6.2 - k * 0.35; hfBlob(g, x + (k % 2 ? 4 : -2), y, r, k % 3 ? HFA.purple : '#9a6ac0', HFA.ink, 0.9); }
  }
}
// Iris: tall green blades with purple flowers.
function hfIris(g) {
  for (const [x, lean] of [[24, -0.2], [52, 0.1], [84, -0.1], [110, 0.2]]) {
    g.fillStyle = HFA.green; g.strokeStyle = HFA.ink; g.lineWidth = 1.2;
    for (const d of [-8, 0, 8]) { g.beginPath(); g.moveTo(x + d, 206); g.quadraticCurveTo(x + d + lean * 60, 130, x + d * 0.4 + lean * 80, 70); g.quadraticCurveTo(x + d + lean * 60 + 4, 130, x + d + 5, 206); g.fill(); g.stroke(); }
    const fx = x + lean * 70, fy = 62;
    for (const a of [-0.9, 0, 0.9]) { g.save(); g.translate(fx, fy); g.rotate(a); g.fillStyle = HFA.purple; g.beginPath(); g.ellipse(0, -9, 6, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
    hfBlob(g, fx, fy, 3, HFA.yel, null);
  }
}
// Peony: a great red flower among green leaves.
function hfPeony(g, x = 64, y = 120, s = 1) {
  for (const [dx, dy, a] of [[-36, 30, -0.6], [34, 34, 0.6], [-28, -26, -2.4], [32, -24, 2.4], [0, 46, 0]]) {
    g.save(); g.translate(x + dx * s, y + dy * s); g.rotate(a); g.fillStyle = HFA.green; g.strokeStyle = HFA.ink; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(0, 18 * s); g.quadraticCurveTo(-16 * s, 0, 0, -20 * s); g.quadraticCurveTo(16 * s, 0, 0, 18 * s); g.fill(); g.stroke(); g.restore();
  }
  for (let ring = 3; ring >= 1; ring--) for (let k = 0; k < 7; k++) { const a = k * 0.8976 + ring; hfBlob(g, x + Math.cos(a) * ring * 9 * s, y + Math.sin(a) * ring * 7 * s, (8 + ring * 3) * s, ring === 3 ? HFA.red : ring === 2 ? '#d8402e' : '#e86a50', HFA.ink, 1); }
  hfBlob(g, x, y, 5 * s, HFA.yel, null);
}
// Bush clover: drooping black stems with small red and purple leaves.
function hfClover(g) {
  for (const [x0, bend] of [[0, 1], [40, 0.6], [128, -1]]) {
    const pts = []; for (let t = 0; t <= 1; t += 0.1) pts.push([x0 + bend * 90 * t, 10 + t * 150 + Math.sin(t * 3) * 10]);
    hfStroke(g, HFA.ink, 2.2, () => { g.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => g.lineTo(p[0], p[1])); });
    pts.forEach(([x, y], k) => { if (!k) return; for (const d of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(d * 0.9); g.fillStyle = k % 3 ? HFA.red : HFA.purple; g.beginPath(); g.ellipse(d * 6, 0, 6, 3, 0, 0, Math.PI * 2); g.fill(); g.restore(); } });
  }
}
// Pampas: a black hill of grass against a red (or white) sky.
function hfPampas(g, sky = HFA.sky) {
  g.fillStyle = sky; g.fillRect(0, 0, 128, 206);
  g.fillStyle = HFA.ink; g.beginPath(); g.moveTo(0, 206); g.lineTo(0, 120); g.quadraticCurveTo(64, 70, 128, 120); g.lineTo(128, 206); g.fill();
  hfStroke(g, sky === HFA.sky ? '#3a2a20' : HFA.grey, 1, () => { for (let x = 6; x < 128; x += 7) { g.moveTo(x, 206); g.quadraticCurveTo(x + 4, 150, x + 10, 104 + Math.abs(64 - x) * 0.4); } });
}
// Chrysanthemum: round yellow and red flowers of many petals.
function hfChrys(g) {
  hfStroke(g, HFA.dgreen, 3, () => { g.moveTo(40, 206); g.quadraticCurveTo(50, 140, 44, 90); g.moveTo(90, 206); g.quadraticCurveTo(84, 150, 92, 120); });
  for (const [x, y, r, col] of [[44, 78, 26, HFA.yel], [94, 112, 20, HFA.red], [100, 46, 16, HFA.yel]]) {
    for (let k = 0; k < 16; k++) { const a = k * 0.3927; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = HFA.ink; g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, -r * 0.55, r * 0.18, r * 0.5, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
    hfBlob(g, x, y, r * 0.25, col === HFA.yel ? '#c8901e' : '#8a1a12', HFA.ink, 1);
  }
}
// Maple: red star-shaped leaves on black twigs.
function hfMaple(g) {
  hfStroke(g, HFA.ink, 3, () => { g.moveTo(0, 30); g.quadraticCurveTo(60, 50, 128, 20); g.moveTo(50, 42); g.quadraticCurveTo(70, 90, 120, 100); });
  for (const [x, y, a] of [[16, 40, 0.2], [44, 30, -0.3], [76, 44, 0.4], [104, 24, 0], [64, 76, -0.2], [96, 92, 0.3], [116, 64, 0.1]]) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = HFA.red; g.strokeStyle = HFA.ink; g.lineWidth = 1;
    g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 13, b = k * 0.6283 - 1.57; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
}
// Willow: long hanging green fronds.
function hfWillow(g) {
  for (let x = 10; x < 128; x += 14) hfStroke(g, HFA.green, 3, () => { g.moveTo(x, 0); g.bezierCurveTo(x + 10, 50, x - 8, 100, x + 4, 150); });
}
// Paulownia: three broad leaves and a stalk of purple flowers.
function hfPaulownia(g, tint) {
  for (const [x, y, a] of [[34, 160, -0.5], [94, 160, 0.5], [64, 150, 0]]) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = tint || HFA.green; g.strokeStyle = HFA.ink; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-34, 20, -30, -28, 0, -36); g.bezierCurveTo(30, -28, 34, 20, 0, 40); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 38); g.lineTo(0, -30); g.stroke(); g.restore();
  }
  for (const x of [40, 64, 88]) { hfStroke(g, HFA.ink, 1.6, () => { g.moveTo(x, 120); g.lineTo(x, 40); }); for (let k = 0; k < 6; k++) hfBlob(g, x + (k % 2 ? 5 : -5), 46 + k * 12, 5, HFA.purple, HFA.ink, 0.8); }
}
// The brights and animals.
function hfCrane(g) {
  hfBlob(g, 64, 50, 34, HFA.red, null); // the rising sun
  g.fillStyle = HFA.white; g.strokeStyle = HFA.ink; g.lineWidth = 1.8;
  g.beginPath(); g.ellipse(62, 150, 30, 18, -0.3, 0, Math.PI * 2); g.fill(); g.stroke(); // body
  g.fillStyle = HFA.ink; g.beginPath(); g.moveTo(34, 150); g.quadraticCurveTo(20, 170, 30, 176); g.quadraticCurveTo(40, 168, 46, 160); g.fill(); // tail
  hfStroke(g, HFA.ink, 5, () => { g.moveTo(82, 140); g.bezierCurveTo(96, 120, 84, 104, 92, 92); }); // neck
  hfBlob(g, 94, 90, 6, HFA.white, HFA.ink, 1.4); hfBlob(g, 94, 85, 3, HFA.red, null); // head and red crown
  hfStroke(g, HFA.ink, 2, () => { g.moveTo(99, 91); g.lineTo(114, 98); g.moveTo(56, 166); g.lineTo(52, 200); g.moveTo(66, 164); g.lineTo(68, 200); });
}
function hfWarbler(g) {
  g.fillStyle = '#7a8a2a'; g.strokeStyle = HFA.ink; g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(64, 112, 20, 13, -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
  hfBlob(g, 82, 100, 9, '#7a8a2a', HFA.ink, 1.5); hfBlob(g, 85, 98, 1.6, HFA.ink, null);
  g.fillStyle = HFA.ink; g.beginPath(); g.moveTo(90, 100); g.lineTo(98, 102); g.lineTo(90, 104); g.fill();
  g.fillStyle = '#5a6a1a'; g.beginPath(); g.moveTo(46, 118); g.lineTo(24, 132); g.lineTo(44, 124); g.fill(); g.stroke();
}
function hfCurtain(g) {
  g.fillStyle = HFA.white; g.fillRect(4, 118, 120, 70);
  for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? HFA.red : '#e8dcc0'; g.fillRect(4, 118 + k * 17.5, 120, 17.5); }
  g.strokeStyle = HFA.ink; g.lineWidth = 2; g.strokeRect(4, 118, 120, 70);
  for (let x = 4; x <= 124; x += 30) { g.beginPath(); g.moveTo(x, 118); g.lineTo(x, 188); g.stroke(); }
  hfBlob(g, 64, 153, 15, HFA.white, HFA.ink, 1.6); // a crest on the curtain
  for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; hfBlob(g, 64 + Math.cos(a) * 6, 153 + Math.sin(a) * 6, 4, HFA.pink, HFA.ink, 0.8); }
}
function hfCuckoo(g) {
  g.fillStyle = HFA.sky; g.fillRect(0, 140, 128, 66);
  g.fillStyle = HFA.yel; g.beginPath(); g.arc(96, 168, 16, 0, Math.PI * 2); g.fill(); g.fillStyle = HFA.sky; g.beginPath(); g.arc(102, 162, 14, 0, Math.PI * 2); g.fill(); // a crescent moon
  g.fillStyle = HFA.ink; g.beginPath(); g.moveTo(20, 174); g.quadraticCurveTo(46, 150, 70, 164); g.lineTo(90, 150); g.lineTo(78, 170); g.quadraticCurveTo(50, 184, 20, 174); g.fill(); // a bird in flight
  hfBlob(g, 72, 164, 5, HFA.ink, null); hfBlob(g, 73, 163, 1.4, HFA.red, null);
}
function hfBridge(g) {
  g.fillStyle = HFA.brown; g.strokeStyle = HFA.ink; g.lineWidth = 1.5;
  for (const [x, y, a] of [[10, 160, -0.5], [44, 150, 0.4], [78, 162, -0.4], [108, 150, 0.4]]) { g.save(); g.translate(x + 14, y); g.rotate(a); g.fillRect(-18, -6, 36, 12); g.strokeRect(-18, -6, 36, 12); g.restore(); }
}
function hfButterflies(g) {
  for (const [x, y, s, col] of [[34, 50, 1, HFA.blue], [96, 40, 0.85, HFA.yel]]) {
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = HFA.ink; g.lineWidth = 1.4;
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 11, -6, 11, 9, d * 0.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.ellipse(d * 8, 8, 7, 6, d * -0.4, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.fillStyle = HFA.ink; g.fillRect(-1.5, -12, 3, 24); g.restore();
  }
}
function hfBoar(g) {
  g.fillStyle = HFA.brown; g.strokeStyle = HFA.ink; g.lineWidth = 2;
  g.beginPath(); g.moveTo(18, 140); g.quadraticCurveTo(30, 108, 70, 110); g.quadraticCurveTo(100, 108, 112, 130); g.lineTo(122, 134); g.lineTo(112, 144); g.quadraticCurveTo(80, 158, 30, 154); g.closePath(); g.fill(); g.stroke();
  hfStroke(g, HFA.ink, 4, () => { g.moveTo(36, 152); g.lineTo(28, 176); g.moveTo(54, 154); g.lineTo(60, 178); g.moveTo(88, 150); g.lineTo(84, 176); g.moveTo(102, 146); g.lineTo(110, 172); });
  hfStroke(g, HFA.white, 2, () => { g.moveTo(116, 138); g.lineTo(124, 128); }); hfBlob(g, 104, 126, 2, HFA.ink, null);
  hfStroke(g, '#3a1a08', 1, () => { for (let x = 36; x < 100; x += 6) { g.moveTo(x, 114); g.lineTo(x - 3, 106); } });
}
function hfMoon(g) { hfBlob(g, 64, 62, 34, HFA.white, null); }
function hfGeese(g) {
  for (const [x, y] of [[36, 44], [64, 30], [94, 50]]) { g.fillStyle = HFA.ink; g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x, y - 12, x + 4, y); g.quadraticCurveTo(x + 8, y - 12, x + 20, y - 2); g.quadraticCurveTo(x + 6, y + 6, x - 14, y); g.fill(); }
}
function hfSake(g) {
  g.fillStyle = HFA.red; g.strokeStyle = HFA.ink; g.lineWidth = 2;
  g.beginPath(); g.ellipse(64, 150, 34, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(30, 150); g.quadraticCurveTo(64, 196, 98, 150); g.fill(); g.stroke();
  g.fillStyle = HFA.yel; g.font = 'bold 18px "Noto Serif CJK JP","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('寿', 64, 166);
}
function hfDeer(g) {
  g.fillStyle = '#a8662a'; g.strokeStyle = HFA.ink; g.lineWidth = 1.8;
  g.beginPath(); g.ellipse(58, 150, 30, 14, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  hfStroke(g, HFA.ink, 3, () => { g.moveTo(36, 158); g.lineTo(32, 190); g.moveTo(48, 160); g.lineTo(50, 192); g.moveTo(70, 160); g.lineTo(68, 192); g.moveTo(82, 156); g.lineTo(86, 190); });
  g.beginPath(); g.moveTo(80, 144); g.quadraticCurveTo(92, 126, 100, 116); g.lineTo(108, 122); g.quadraticCurveTo(96, 136, 88, 150); g.closePath(); g.fillStyle = '#a8662a'; g.fill(); g.stroke(); // the neck, turned to look back
  hfStroke(g, HFA.ink, 2, () => { g.moveTo(102, 116); g.lineTo(96, 100); g.lineTo(90, 96); g.moveTo(96, 104); g.lineTo(104, 96); }); // antlers
  for (const [x, y] of [[46, 146], [60, 142], [70, 152], [52, 156]]) hfBlob(g, x, y, 2, HFA.white, null);
}
function hfRainMan(g) {
  g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, 128, 206);
  hfStroke(g, '#5a5a5a', 1, () => { for (let x = -40; x < 128; x += 9) { g.moveTo(x, 0); g.lineTo(x + 40, 206); } }); // rain
  hfWillow(g);
  g.fillStyle = HFA.yel; g.strokeStyle = HFA.ink; g.lineWidth = 1.6; // the umbrella
  g.beginPath(); g.moveTo(30, 112); g.quadraticCurveTo(54, 86, 82, 104); g.lineTo(56, 110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = HFA.red; g.beginPath(); g.moveTo(46, 112); g.lineTo(70, 108); g.lineTo(80, 176); g.lineTo(40, 176); g.closePath(); g.fill(); g.stroke(); // the robe
  g.fillStyle = HFA.blue; g.fillRect(48, 140, 26, 36); g.strokeRect(48, 140, 26, 36);
  hfBlob(g, 62, 118, 7, '#e8c8a0', HFA.ink, 1.4);
  g.fillStyle = HFA.ink; g.fillRect(56, 106, 12, 6); // the court cap
  hfBlob(g, 100, 188, 8, HFA.green, HFA.ink, 1.4); hfBlob(g, 97, 184, 1.5, HFA.ink, null); // the frog
}
function hfSwallow(g) {
  g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, 128, 206); hfWillow(g);
  g.fillStyle = HFA.ink; g.beginPath(); g.moveTo(20, 140); g.lineTo(60, 128); g.lineTo(90, 100); g.lineTo(74, 132); g.lineTo(110, 150); g.lineTo(66, 140); g.lineTo(50, 170); g.lineTo(54, 140); g.closePath(); g.fill();
  hfBlob(g, 62, 134, 5, HFA.red, null);
}
function hfLightning(g) {
  g.fillStyle = HFA.red; g.fillRect(0, 0, 128, 206);
  g.fillStyle = HFA.ink; g.beginPath(); g.ellipse(64, 70, 34, 26, 0, 0, Math.PI * 2); g.fill(); // the thunder god's drum
  hfStroke(g, HFA.yel, 3, () => { for (let k = 0; k < 6; k++) { const a = k * 1.047; g.moveTo(64 + Math.cos(a) * 12, 70 + Math.sin(a) * 9); g.lineTo(64 + Math.cos(a) * 26, 70 + Math.sin(a) * 20); } });
  hfStroke(g, HFA.ink, 4, () => { g.moveTo(20, 120); g.lineTo(44, 150); g.lineTo(30, 156); g.lineTo(60, 196); g.moveTo(100, 116); g.lineTo(84, 146); g.lineTo(98, 150); g.lineTo(80, 192); });
}
function hfPhoenix(g) {
  g.fillStyle = HFA.yel; g.fillRect(0, 0, 128, 100);
  const col = [HFA.red, HFA.green, HFA.blue, HFA.yel, HFA.purple];
  for (let k = 0; k < 7; k++) { g.save(); g.translate(64, 70); g.rotate(-1.2 + k * 0.4); g.fillStyle = col[k % 5]; g.strokeStyle = HFA.ink; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -38, 7, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); } // the tail
  g.fillStyle = HFA.red; g.beginPath(); g.ellipse(64, 84, 18, 24, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  hfBlob(g, 64, 56, 10, HFA.green, HFA.ink, 1.4); hfBlob(g, 66, 54, 2, HFA.ink, null);
  g.fillStyle = HFA.yel; g.beginPath(); g.moveTo(72, 56); g.lineTo(82, 60); g.lineTo(72, 62); g.fill();
}
// One card: the month's ground and plant, then what makes the card what it is.
function hfArt(g, c) {
  const mo = c >> 2, k = c & 3, R = '#c3261c';
  g.fillStyle = HFA.cream; g.fillRect(0, 0, 128, 206);
  const red = () => hfRibbon(g, R), poem = t => hfRibbon(g, R, t), blue = () => hfRibbon(g, HFA.blue);
  switch (mo) {
    case 0: g.fillStyle = HFA.sky; if (k !== 0) g.fillRect(0, 130, 128, 76); hfPine(g, 70, 110); if (k === 0) hfCrane(g); if (k === 1) poem('あかよろし'); break;
    case 1: if (k >= 2) { g.fillStyle = HFA.sky; g.fillRect(0, 150, 128, 56); } hfPlum(g); if (k === 0) hfWarbler(g); if (k === 1) poem('あかよろし'); break;
    case 2: if (k >= 2) { g.fillStyle = HFA.sky; g.fillRect(0, 140, 128, 66); } hfCherry(g, k === 0); if (k === 0) hfCurtain(g); if (k === 1) poem('みよしの'); break;
    case 3: hfWisteria(g); if (k === 0) hfCuckoo(g); if (k === 1) red(); break;
    case 4: hfIris(g); if (k === 0) hfBridge(g); if (k === 1) red(); break;
    case 5: hfPeony(g, 64, k === 0 ? 140 : 120); if (k === 0) hfButterflies(g); if (k === 1) blue(); break;
    case 6: hfClover(g); if (k === 0) hfBoar(g); if (k === 1) red(); break;
    case 7: hfPampas(g, k === 1 ? HFA.cream : HFA.sky); if (k === 0) hfMoon(g); if (k === 1) hfGeese(g); if (k === 3) { g.fillStyle = HFA.cream; g.fillRect(0, 0, 128, 40); } break;
    case 8: hfChrys(g); if (k === 0) hfSake(g); if (k === 1) blue(); break;
    case 9: hfMaple(g); if (k === 0) hfDeer(g); if (k === 1) blue(); break;
    case 10: if (k === 0) hfRainMan(g); else if (k === 1) hfSwallow(g); else if (k === 2) { g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, 128, 206); hfWillow(g); red(); } else hfLightning(g); break;
    case 11: hfPaulownia(g, k === 3 ? HFA.yel : null); if (k === 0) hfPhoenix(g); break;
  }
  g.strokeStyle = HFA.ink; g.lineWidth = 6; g.strokeRect(3, 3, 122, 200);
}
