/* --- The Game of Hope (0.96.0, Wing IV): thirty-six picture cards laid six by six, a pawn for each player and a tin box
 * of marks. The pictures are in hope-art.js. */
const HP = { w: 0.101, h: 0.128, dx: 0.107, dz: 0.1335, x: -0.06 };
const hpAt = n => ({ x: HP.x + ((n - 1) % 6 - 2.5) * HP.dx, z: ((((n - 1) / 6) | 0) - 2.5) * HP.dz });
const HP_FRENCH = ['spade', 'heart', 'diamond', 'club'], HP_GERMAN = ['leaf', 'gheart', 'bell', 'acorn'], HP_RANK = { J: 'U', Q: 'O', K: 'K', A: 'D' };
function hopeCard(g, n, x, y, w, h) { // one card, painted at x, y on a larger sheet or alone
  const G = window.LibrariumRules.hope, [rank, suit] = G.CARDS[n].split(':'), k = w / 256, s = G.SPECIAL[n];
  g.save(); g.translate(x, y); g.fillStyle = '#e6d8b4'; g.beginPath(); g.rect(0, 0, w, h); g.fill(); g.strokeStyle = '#4a3522'; g.lineWidth = 3 * k; g.strokeRect(5 * k, 5 * k, w - 10 * k, h - 10 * k);
  const head = 62 * k, pw = w - 26 * k, ph = h - head - 13 * k, sc = pw / 100;
  g.fillStyle = '#22170d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${46 * k}px Georgia, serif`; g.fillText(String(n), w / 2, head / 2 + 5 * k);
  g.font = `700 ${27 * k}px Georgia, serif`; g.fillText(HP_RANK[rank] || rank, 26 * k, head / 2 + 6 * k); packMark(g, HP_GERMAN[suit], 54 * k, head / 2 + 5 * k, 30 * k);
  g.fillStyle = +suit === 1 || +suit === 2 ? '#a02a1c' : '#22170d'; g.fillText(rank, w - 28 * k, head / 2 + 6 * k); packMark(g, HP_FRENCH[suit], w - 58 * k, head / 2 + 5 * k, 30 * k);
  g.beginPath(); g.rect(13 * k, head, pw, ph); g.clip(); g.translate(13 * k, head + (ph - pw) / 2); g.fillStyle = HOPE_ART[n][0][0]; g.fillRect(0, -pw, pw, pw * 3); g.scale(sc, sc); g.lineJoin = g.lineCap = 'round';
  for (const [fill, d, lw = 1.2, col = '#2a1d12'] of HOPE_ART[n]) { const p = new Path2D(d); if (fill !== 'none') { g.fillStyle = fill; g.fill(p, 'evenodd'); } if (lw) { g.strokeStyle = col; g.lineWidth = lw; g.stroke(p); } }
  g.restore();
  if (s || n === 11 || n === 24 || n === 35) { g.save(); g.strokeStyle = n === 35 ? '#b8860b' : s && (s.win || (s.to || 0) > n) || n === 24 ? '#2f6b45' : '#a02a1c'; g.lineWidth = 6 * k; g.strokeRect(x + 13 * k, y + head, pw, ph); g.restore(); } // green helps, red hinders
}
const HP_FACES = new Map();
function hopeFace(n) { if (!HP_FACES.has(n)) HP_FACES.set(n, cardTex((g, w, h) => hopeCard(g, +n, 0, 0, w, h))); return HP_FACES.get(n); }
function buildHope(group) {
  const y = cardTable(group, ['#3a2a3c', '#322434', '#44324a', '#2a1e2e']), W = 6 * HP.dx + 0.004, D = 6 * HP.dz + 0.004, PX = 1536;
  const sheet = topPlane(group, W, D, y + 0.0012, tex(PX, Math.round(PX * D / W), (g, w) => { const sc = w / W; g.clearRect(0, 0, w, D * sc); for (let n = 1; n <= 36; n++) { const p = hpAt(n); hopeCard(g, n, (p.x - HP.x - HP.w / 2) * sc + w / 2, (p.z - HP.h / 2) * sc + D * sc / 2, HP.w * sc, HP.h * sc); } }), { roughness: 0.75, transparent: true, color: 0xcfc4b0 }); sheet.position.x = HP.x;
  // The box: painted tin, with its lid leaning beside it.
  const tin = new THREE.MeshStandardMaterial({ color: 0x1f4a52, roughness: 0.45, metalness: 0.35 }), rim = new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: 0.35, metalness: 0.75 });
  const box = (w, h, d, x, yy, z, m = tin) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, yy, z); group.add(o); return o; }, bx = HP_BOX.x, bz = HP_BOX.z;
  box(0.15, 0.004, 0.19, bx, y + 0.002, bz); for (const s of [-1, 1]) { box(0.004, 0.034, 0.19, bx + s * 0.075, y + 0.017, bz); box(0.15, 0.034, 0.004, bx, y + 0.017, bz + s * 0.095); box(0.008, 0.004, 0.198, bx + s * 0.075, y + 0.035, bz, rim); box(0.158, 0.004, 0.008, bx, y + 0.035, bz + s * 0.095, rim); }
  return y;
}
const HP_BOX = { x: 0.4, z: -0.12 };
// Up to sixty marks in the box, in short piles; the rest are out of sight beneath.
const hopeCoinAt = k => { const pile = k % 12, up = (k / 12) | 0; return V3(HP_BOX.x - 0.048 + (pile % 3) * 0.048, 0.007 + up * 0.0052, HP_BOX.z - 0.068 + ((pile / 3) | 0) * 0.045); };
