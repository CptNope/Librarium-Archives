/* --- Crokinole and Carrom (0.97.0): the two boards, their discs, and the presenter the flicking games share.
 * The engines work in millimetres; each board has its scale (S). */
const CK = { S: 0.00136, y: TOP + 0.034, h: 0.0095 }, CR = { S: 0.00122, y: TOP + 0.022, h: 0.0085 };
const flickDisc = (r, h, color, ring, rough = 0.38) => {
  const o = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color, roughness: rough }), e = Math.min(0.0016, h / 3);
  o.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r - e, 0], [r, e], [r, h - e], [r - e, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 34), mat));
  if (ring) { const t = new THREE.Mesh(new THREE.RingGeometry(r * 0.48, r * 0.6, 34), new THREE.MeshStandardMaterial({ color: ring, roughness: 0.5 })); t.rotation.x = -Math.PI / 2; t.position.y = h + 0.0004; o.add(t); }
  o.userData.mats = [mat]; return o;
};
function crokinoleTop(g, n) { // the round field, painted: three rings, four quarters, the hole
  const D = window.LibrariumRules.crokinole.DIM, k = n / 2 / D.edge, c = n / 2, ring = (r, w, col = '#2a1609') => { g.beginPath(); g.arc(c, c, r * k, 0, Math.PI * 2); g.lineWidth = w * k; g.strokeStyle = col; g.stroke(); };
  g.clearRect(0, 0, n, n); g.save(); g.beginPath(); g.arc(c, c, c - 1, 0, Math.PI * 2); g.clip(); woodGrain(g, n, n, '#c99a5a', 'rgba(110,60,20,.4)');
  g.beginPath(); g.arc(c, c, D.R15 * k, 0, Math.PI * 2); g.fillStyle = 'rgba(120,58,20,.28)'; g.fill();
  ring(D.R5, 3); ring(D.R10, 2.4); ring(D.R15, 2.4);
  g.strokeStyle = '#2a1609'; g.lineWidth = 2.2 * k; for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2; g.beginPath(); g.moveTo(c + Math.cos(a) * D.R10 * k, c + Math.sin(a) * D.R10 * k); g.lineTo(c + Math.cos(a) * D.R5 * k, c + Math.sin(a) * D.R5 * k); g.stroke(); }
  g.fillStyle = '#2a1609'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${15 * k}px Georgia, serif`; for (const [r, t] of [[84, '15'], [152, '10'], [254, '5']]) for (const s of [1, -1]) { g.save(); g.translate(c, c); if (s < 0) g.rotate(Math.PI); g.fillText(t, 0, r * k); g.restore(); }
  const h = g.createRadialGradient(c, c, 0, c, c, D.hole * k); h.addColorStop(0, '#3a1f0c'); h.addColorStop(0.8, '#1c0d04'); h.addColorStop(1, '#0c0502'); g.beginPath(); g.arc(c, c, D.hole * k, 0, Math.PI * 2); g.fillStyle = h; g.fill(); g.restore();
}
function buildCrokinole(group) {
  const D = window.LibrariumRules.crokinole.DIM, S = CK.S, wood = new THREE.MeshStandardMaterial({ color: 0x5a3017, roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: 0x2c160a, roughness: 0.7 }), out = 0.5;
  const cyl = (r, h, y, m, seg = 72) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.y = y; group.add(o); return o; };
  cyl(out, 0.014, TOP + 0.007, dark); cyl(D.edge * S, 0.02, CK.y - 0.0105, wood); // the ditch, and the raised field in it
  const rim = new THREE.Mesh(new THREE.LatheGeometry([[out - 0.004, 0], [out + 0.018, 0], [out + 0.018, 0.034], [out + 0.007, 0.04], [out - 0.004, 0.034], [out - 0.004, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 72), wood); rim.position.y = TOP; group.add(rim);
  topPlane(group, D.edge * 2 * S, D.edge * 2 * S, CK.y + 0.0004, tex(1500, 1500, g => crokinoleTop(g, 1500)), { roughness: 0.4, transparent: true, color: 0xcbb596 });
  for (const [x, z, r] of D.pegs) { const p = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, 0.017, 14), new THREE.MeshStandardMaterial({ color: 0x1e0f07, roughness: 0.4 })); p.position.set(x * S, CK.y + 0.0085, z * S); group.add(p); }
  const shown = []; [[0, 20, 40], [1, -48, 62], [0, 120, 90], [1, -150, -80], [1, 60, -190], [0, -90, 230], [0, 235, -60]].forEach(([o, x, z]) => { const m = crokinoleDisc(o); m.position.set(x * S, CK.y + 0.0006, z * S); group.add(m); shown.push(m); });
  for (let k = 0; k < 5; k++) for (const o of [0, 1]) { const m = crokinoleDisc(o), a = (o ? -Math.PI / 2 : Math.PI / 2) + (k - 2) * 0.105; m.position.set(Math.cos(a) * 0.474, TOP + 0.0145, Math.sin(a) * 0.474); group.add(m); shown.push(m); }
  group.userData.display = shown; return CK.y;
}
const crokinoleDisc = o => flickDisc(15.9 * CK.S, CK.h, o ? 0x0d0503 : 0xcfa860, o ? 0x5a3214 : 0x6e4418);
function carromTop(g, n) { // the plywood field: base lines with their red ends, arrows, and the rose at the centre
  const D = window.LibrariumRules.carrom.DIM, k = n / 740, c = n / 2, ink = '#1f120a', red = '#a12a1c';
  woodGrain(g, n, n, '#dcb678', 'rgba(150,95,40,.35)'); g.save(); g.translate(c, c); g.scale(k, k); g.lineCap = 'butt';
  const circ = (x, y, r, fill, w) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = ink; g.stroke(); } };
  for (let q = 0; q < 4; q++) {
    g.save(); g.rotate(q * Math.PI / 2); g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-219, 268.5); g.lineTo(219, 268.5); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-219, 236.7); g.lineTo(219, 236.7); g.stroke();
    for (const s of [-1, 1]) { circ(s * 219, 252.6, 15.9, '#dcb678', 1.6); circ(s * 219, 252.6, 12.7, red, 0); }
    g.rotate(Math.PI / 4); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 175); g.lineTo(0, 415); g.stroke(); g.beginPath(); g.moveTo(-6, 403); g.lineTo(0, 417); g.lineTo(6, 403); g.fillStyle = ink; g.fill(); g.beginPath(); g.arc(0, 175, 30, Math.PI * 0.62, Math.PI * 2.38); g.stroke(); g.restore();
  }
  circ(0, 0, 85, 'rgba(161,42,28,.14)', 1.6); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(13, -38, 0, -80); g.quadraticCurveTo(-13, -38, 0, 0); g.fillStyle = i % 2 ? red : ink; g.globalAlpha = 0.75; g.fill(); g.restore(); } g.globalAlpha = 1; circ(0, 0, 15.9, red, 1.6); g.restore();
}
function buildCarrom(group) {
  const D = window.LibrariumRules.carrom.DIM, S = CR.S, H = D.half * S, F = 0.062, wood = new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => woodGrain(g, w, h, '#4a2412', 'rgba(20,6,0,.5)')), roughness: 0.42 }), black = new THREE.MeshBasicMaterial({ color: 0x080402 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(H * 2 + F * 2, 0.02, H * 2 + F * 2), wood); base.position.y = TOP + 0.0105; group.add(base);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(H * 2 + F * 2, 0.04, F), wood); a.position.set(0, TOP + 0.0215, s * (H + F / 2)); group.add(a); const b = new THREE.Mesh(new THREE.BoxGeometry(F, 0.04, H * 2), wood); b.position.set(s * (H + F / 2), TOP + 0.0215, 0); group.add(b); }
  topPlane(group, H * 2, H * 2, CR.y, tex(1500, 1500, g => carromTop(g, 1500)), { roughness: 0.45, color: 0xcbb596 });
  for (const [x, z] of D.pockets) { const p = new THREE.Mesh(new THREE.CircleGeometry(D.pocket * S, 36), black); p.rotation.x = -Math.PI / 2; p.position.set(x * S, CR.y + 0.0005, z * S); group.add(p); }
  const shown = window.LibrariumRules.carrom.START.map(([c, x, z]) => { const m = carromMan(c); m.position.set(x * S, CR.y + 0.0008, z * S); group.add(m); return m; }), st = carromMan(3); st.position.set(-60 * S, CR.y + 0.0008, D.base * S); group.add(st); shown.push(st);
  group.userData.display = shown; return CR.y;
}
const carromMan = c => (c === 3 ? flickDisc(20.65 * CR.S, CR.h * 1.1, 0xd8d4c8, 0x1c4470, 0.18) : flickDisc(15.5 * CR.S, CR.h, [0xd6b878, 0x0d0604, 0x8c0c08][c], [0x7e5a26, 0x4a2c18, 0xc87868][c]));
