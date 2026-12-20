/* --- Bell and Hammer (Wing IV): the Viennese dice game of the early 1800s. A baize table with the five picture
 * cards in a row, a turned wooden bowl for the pot, the auctioneer's little hammer, and the eight dice, each
 * blank on five faces. The pictures are our own, painted in the manner of the hand-coloured sets, not copied. */
const BH_CARD_W = 0.11, BH_CARD_H = 0.15;
const BH_ORDER = ['bell', 'hammer', 'both', 'schimmel', 'inn']; // left to right along the far side
const bhCardSpot = card => V3(-0.32 + BH_ORDER.indexOf(card) * 0.16, 0, -0.26);
// The seat colours as counters: Red, Blue, Green, Yellow, White, Black (CHIP_COLS indices).
const BH_CHIP = [1, 2, 3, 4, 0, 5];
function bhPaintBell(g, cx, cy, s, col = '#d8a628') {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = '#4a3010'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-34, 30); g.quadraticCurveTo(-30, -36, 0, -40); g.quadraticCurveTo(30, -36, 34, 30); g.quadraticCurveTo(0, 40, -34, 30); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 30, 34, 8, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#4a3010'; g.beginPath(); g.arc(0, 42, 7, 0, TAU); g.fill(); // the clapper
  g.beginPath(); g.arc(0, -44, 6, 0, TAU); g.lineWidth = 4; g.stroke(); // the loop
  g.restore();
}
function bhPaintHammer(g, cx, cy, s, a = -0.6) {
  g.save(); g.translate(cx, cy); g.rotate(a); g.scale(s, s);
  g.fillStyle = '#8a5a2a'; g.strokeStyle = '#3a2008'; g.lineWidth = 3;
  g.fillRect(-5, -10, 10, 70); g.strokeRect(-5, -10, 10, 70); // the handle
  g.fillStyle = '#5a3a1a'; g.fillRect(-26, -30, 52, 22); g.strokeRect(-26, -30, 52, 22); // the head
  g.restore();
}
function bhPaintHorse(g, cx, cy, s) {
  // A white horse standing, in profile: our own outline.
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = '#f6f2ea'; g.strokeStyle = '#3a3a3a'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-50, -2); g.quadraticCurveTo(-46, -22, -20, -20); g.lineTo(26, -20); g.lineTo(40, -46); g.quadraticCurveTo(52, -56, 62, -44); g.lineTo(66, -30);
  g.quadraticCurveTo(60, -26, 54, -30); g.lineTo(46, -8); g.quadraticCurveTo(44, 6, 36, 8);
  g.lineTo(38, 44); g.lineTo(30, 44); g.lineTo(26, 10); g.lineTo(-24, 10); g.lineTo(-28, 44); g.lineTo(-36, 44); g.lineTo(-40, 8); g.quadraticCurveTo(-52, 6, -50, -2);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a8a8a'; g.beginPath(); g.moveTo(-50, -4); g.quadraticCurveTo(-66, 6, -60, 26); g.stroke(); // the tail
  g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(52, -42, 2.5, 0, TAU); g.fill();
  g.restore();
}
function bhPaintInn(g, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = '#c89a6a'; g.strokeStyle = '#3a2008'; g.lineWidth = 3;
  g.fillRect(-46, -10, 92, 56); g.strokeRect(-46, -10, 92, 56); // the house
  g.fillStyle = '#8a2a1a'; g.beginPath(); g.moveTo(-56, -8); g.lineTo(0, -52); g.lineTo(56, -8); g.closePath(); g.fill(); g.stroke(); // the roof
  g.fillStyle = '#4a2a10'; g.fillRect(-10, 16, 20, 30); // the door
  g.fillStyle = '#f0d070'; g.fillRect(-36, 4, 16, 14); g.fillRect(20, 4, 16, 14); // lit windows
  g.strokeStyle = '#3a2008'; g.beginPath(); g.moveTo(46, 0); g.lineTo(66, 0); g.stroke(); // the sign's bracket
  g.fillStyle = '#e8d8a8'; g.fillRect(56, 2, 18, 14); g.strokeRect(56, 2, 18, 14);
  g.restore();
}
const BH_TITLE = { bell: 'Die Glocke', hammer: 'Der Hammer', both: 'Glocke und Hammer', schimmel: 'Der Schimmel', inn: 'Das Wirtshaus' };
function bhCardTexture(card) {
  return tex(256, 350, (g, w, h) => {
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6a4a20'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = card === 'schimmel' ? '#7aa06a' : card === 'inn' ? '#8ab0d0' : '#d8c8a0'; g.fillRect(22, 46, w - 44, h - 110);
    const cx = w / 2, cy = 46 + (h - 110) / 2;
    if (card === 'bell') bhPaintBell(g, cx, cy, 1.6);
    if (card === 'hammer') bhPaintHammer(g, cx, cy + 6, 1.7);
    if (card === 'both') { bhPaintBell(g, cx - 22, cy + 6, 1.1); bhPaintHammer(g, cx + 30, cy, 1.15, 0.5); }
    if (card === 'schimmel') bhPaintHorse(g, cx - 6, cy + 4, 1.45);
    if (card === 'inn') bhPaintInn(g, cx - 8, cy + 10, 1.5);
    g.fillStyle = '#3a2008'; g.font = '600 26px "Almendra SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(BH_TITLE[card], cx, h - 38);
  });
}
// A die blank on five faces and marked on the top one (+y): 1 to 6 pips, or a bell, or a hammer.
const BH_DIE = 0.03, bhBlank = '#efe6d2';
let bhBlankTex = null;
function bhDieFace(mark) {
  if (typeof mark === 'number') return pipFace(mark, bhBlank, '#2a1a10');
  return tex(128, 128, (g, w) => {
    g.fillStyle = bhBlank; g.fillRect(0, 0, w, w);
    if (mark === 'bell') bhPaintBell(g, w / 2, w / 2, 0.95, '#c8901e');
    else bhPaintHammer(g, w / 2 + 6, w / 2 + 2, 0.95);
  });
}
function bhDie(mark) {
  if (!bhBlankTex) bhBlankTex = tex(32, 32, (g, w) => { g.fillStyle = bhBlank; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, w); });
  const blank = new THREE.MeshStandardMaterial({ map: bhBlankTex, roughness: 0.7 });
  const mats = [blank, blank, new THREE.MeshStandardMaterial({ map: bhDieFace(mark), roughness: 0.7 }), blank, blank, blank];
  return new THREE.Mesh(new THREE.BoxGeometry(BH_DIE, BH_DIE, BH_DIE), mats);
}
const BH_MARKS = [1, 2, 3, 4, 5, 6, 'bell', 'hammer'];
function bhBowl() {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a3a1a, roughness: 0.4 });
  const pts = [[0.0, 0], [0.07, 0], [0.085, 0.01], [0.09, 0.035], [0.084, 0.036], [0.076, 0.012], [0.0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 40), wood);
}
function bhGavel() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.45 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, 0.13, 10), wood); handle.rotation.z = Math.PI / 2; handle.position.set(0.05, 0.012, 0); g.add(handle);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 16), wood); head.position.set(-0.02, 0.014, 0); g.add(head);
  return g;
}
function buildBellhammer(group) {
  const y = cardTable(group, ['#2c5a34', '#27512f', '#33653c', '#224a2a'], 1.12, 0.9), shown = [];
  group.userData.bhCards = {}; // the table moves each card to its owner once sold
  for (const card of BH_ORDER) {
    const edge = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(BH_CARD_W, 0.002, BH_CARD_H), [edge, edge, new THREE.MeshStandardMaterial({ map: bhCardTexture(card), roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: 0x6a4a20 }), edge, edge]);
    const at = bhCardSpot(card); m.position.set(at.x, y + 0.001, at.z); group.add(m);
    group.userData.bhCards[card] = m;
  }
  const bowl = bhBowl(); bowl.position.set(-0.08, y, -0.07); group.add(bowl); group.userData.bowl = bowl;
  const gavel = bhGavel(); gavel.position.set(0.12, y, -0.08); gavel.rotation.y = 0.4; group.add(gavel); group.userData.gavel = gavel;
  // On display: the dice as just thrown (a three, a five and the bell up, the rest blank), and counters in the bowl.
  BH_MARKS.forEach((mk, k) => {
    const d = bhDie(mk), up = mk === 3 || mk === 5 || mk === 'bell';
    d.position.set(-0.1 + (k % 4) * 0.055, y + BH_DIE / 2, 0.035 + ((k / 4) | 0) * 0.06);
    d.rotation.set(up ? 0 : Math.PI / 2, k * 0.7, 0);
    group.add(d); shown.push(d);
  });
  const chips = chipSet(group, 40); chips.userData.lay([{ x: -0.1, z: -0.08, n: 8, col: 4 }, { x: -0.07, z: -0.05, n: 7, col: 1 }, { x: -0.06, z: -0.09, n: 6, col: 2 }], y + 0.008);
  shown.push(chips);
  group.userData.display = shown;
  return y;
}
