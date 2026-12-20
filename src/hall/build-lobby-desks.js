/* --- Hall L's other three desks (the Augur's Desk is build-games-desk.js)
 * Each stands against a wall of the lobby at its place in LOBBY_DESKS (05-hall.js), local +z toward the aisle, with
 * a brass plaque on its front like a plinth's, and opens its panel from its placard (17-passport.js):
 *   The Auracle: a gramophone with a brass horn on a cabinet of records. The music (19b-music.js).
 *   The Merchanary: a merchant's stall under a striped awning, stacked with papers and tied folders. Print and play.
 *   The Cardinal: a desk of rubber stamps, an ink pad and an open passport, a red cardinal on a perch above it.
 *   The passport (17-passport.js). */
function lobbyDesk(st) {
  const g = new THREE.Group(), side = st.side;
  g.position.set(side * 3.05, 0, st.z);
  g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; // local +z faces the aisle
  return g;
}
function lobbyDone(g, st, hitSize, hitY) {
  const hit = new THREE.Mesh(new THREE.BoxGeometry(...hitSize), MAT.hit); hit.position.y = hitY; g.add(hit); g.userData.hit = hit;
  const sh = contactShadow(hitSize[0] + 0.7, hitSize[2] + 0.7); sh.position.y = 0.004; g.add(sh);
  scene.add(g); g.updateMatrixWorld(true);
  spotSources.push({ pos: g.localToWorld(V3(0, 0.95, 0)), lightPos: g.localToWorld(V3(0, 3.6, 1.0)) });
  return g;
}
const lobbyPlaque = (g, title, sub, y, z) => {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), new THREE.MeshStandardMaterial({ map: plaqueTex(title, sub), metalness: 0.6, roughness: 0.4 }));
  p.position.set(0, y, z); g.add(p); return p;
};

// The Auracle: a cabinet of records, a turntable with a record on it, the tone arm, and a brass horn.
function buildAuracle(st) {
  const g = lobbyDesk(st);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.86, 0.6), MAT.woodDark); body.position.y = 0.43; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.05, 0.68), MAT.wood); top.position.set(0, 0.885, 0.02); g.add(top);
  // Two doors on the front, and the records behind the open one: a row of sleeves in the cabinet's colours.
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.02), MAT.wood); door.position.set(-0.24, 0.4, 0.31); g.add(door);
  const sleeves = ['#7a2a1c', '#2c3f5a', '#6b5a2a', '#3a2a1c', '#5a2a3a', '#2f4a32', '#8a6a2a'];
  sleeves.forEach((c, i) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.32, 0.32), new THREE.MeshLambertMaterial({ color: c })); s.position.set(0.06 + i * 0.045, 0.3, 0.12); g.add(s); });
  lobbyPlaque(g, 'Auracle', 'The music', 0.78, 0.307);
  // The turntable: a felt platter, a black record with a red label, the spindle.
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 40), new THREE.MeshLambertMaterial({ color: 0x3a1c12 })); plat.position.set(-0.12, 0.92, 0.02); g.add(plat);
  const recT = tex(256, 256, (c, w) => {
    c.fillStyle = '#121010'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1; for (let r = 50; r < w / 2 - 4; r += 5) { c.beginPath(); c.arc(w / 2, w / 2, r, 0, TAU); c.stroke(); }
    c.fillStyle = '#a3261f'; c.beginPath(); c.arc(w / 2, w / 2, 40, 0, TAU); c.fill();
    c.fillStyle = '#e8c27a'; c.textAlign = 'center'; c.font = '15px "Almendra SC", serif'; c.fillText('LIBRARIUM', w / 2, w / 2 - 6); c.font = '11px "Almendra SC", serif'; c.fillText('Archives', w / 2, w / 2 + 12);
  });
  const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.006, 48), [new THREE.MeshLambertMaterial({ color: 0x121010 }), new THREE.MeshLambertMaterial({ map: recT }), new THREE.MeshLambertMaterial({ color: 0x121010 })]);
  rec.position.set(-0.12, 0.933, 0.02); g.add(rec); g.userData.record = rec;
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), MAT.brass); spindle.position.set(-0.12, 0.945, 0.02); g.add(spindle);
  // The tone arm: a pivot at the back right and an arm across to the record's edge.
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.05, 16), MAT.brass); pivot.position.set(0.2, 0.935, -0.18); g.add(pivot);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.3, 8), MAT.brass); arm.rotation.z = Math.PI / 2; arm.rotation.y = -0.5; arm.position.set(0.07, 0.965, -0.1); g.add(arm);
  // The horn: a brass neck rising from the back, then a bell flaring toward the aisle.
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.025 + 0.3 * Math.pow(t, 2.6), t * 0.62)); }
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xc99a3e, metalness: 0.75, roughness: 0.3, side: THREE.DoubleSide });
  const horn = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), hornMat);
  horn.position.set(0.25, 1.12, -0.12); horn.rotation.x = 1.05; horn.rotation.z = 0.35; g.add(horn);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.24, 12), hornMat); neck.position.set(0.24, 1.02, -0.2); g.add(neck);
  // The crank on the right side.
  const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), MAT.brass); crank.rotation.x = Math.PI / 2; crank.position.set(0.56, 0.6, 0.02); g.add(crank);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.05, 10), MAT.woodDark); knob.position.set(0.6, 0.6, 0.08); g.add(knob);
  return lobbyDone(g, st, [1.2, 1.7, 0.85], 0.85);
}

// The Merchanary: a counter under a striped awning on four posts, with stacks of papers, tied folders and a sign.
function buildMerchanary(st) {
  const g = lobbyDesk(st);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.88, 0.6), MAT.woodDark); body.position.y = 0.44; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, 0.74), MAT.wood); top.position.set(0, 0.905, 0.03); g.add(top);
  for (const x of [-0.58, 0, 0.58]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.02), MAT.wood); p.position.set(x, 0.42, 0.305); g.add(p); }
  lobbyPlaque(g, 'Merchanary', 'Print and play', 0.78, 0.317);
  // Four posts and a striped awning sloping toward the aisle, with a scalloped edge.
  for (const [x, z] of [[-0.9, -0.3], [0.9, -0.3], [-0.9, 0.4], [0.9, 0.4]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, z < 0 ? 2.3 : 2.05, 8), MAT.woodDark); p.position.set(x, z < 0 ? 1.15 : 1.025, z); g.add(p); }
  const stripes = tex(512, 256, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#efe2c4' : '#8c2a1c'; c.fillRect(i * w / 12, 0, w / 12 + 1, h); } });
  const awnMat = new THREE.MeshLambertMaterial({ map: stripes, side: THREE.DoubleSide });
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 0.86), awnMat); awn.position.set(0, 2.17, 0.05); awn.rotation.x = -Math.PI / 2 + 0.32; g.add(awn);
  for (let i = 0; i < 12; i++) { const sc = new THREE.Mesh(new THREE.CircleGeometry(0.082, 12, Math.PI, Math.PI), new THREE.MeshLambertMaterial({ color: i % 2 ? 0xefe2c4 : 0x8c2a1c, side: THREE.DoubleSide })); sc.position.set(-0.9 + (i + 0.5) * 1.96 / 12 - 0.08, 2.03, 0.46); g.add(sc); }
  // On the counter: stacks of printed sheets, folders tied with red tape, and a pair of scissors' worth of brass.
  const paperT = tex(256, 256, (c, w) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, w); c.strokeStyle = '#3b2a18'; c.lineWidth = 3; c.strokeRect(30, 30, w - 60, w - 60); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30, 60 + i * 34); c.lineTo(w - 30, 60 + i * 34); c.stroke(); } c.fillStyle = '#7a4a10'; c.font = '28px "Almendra SC", serif'; c.textAlign = 'center'; c.fillText('Print & Play', w / 2, w - 44); });
  const sheetSide = new THREE.MeshLambertMaterial({ color: 0xf4ecd8 });
  [[-0.6, 0.05, 9], [-0.3, -0.08, 14], [0.0, 0.08, 6]].forEach(([x, z, n], k) => {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.21, n * 0.004, 0.3), [sheetSide, sheetSide, new THREE.MeshLambertMaterial({ map: paperT }), sheetSide, sheetSide, sheetSide]);
    stack.position.set(x, 0.93 + n * 0.002, z); stack.rotation.y = (k - 1) * 0.12; g.add(stack);
  });
  const folderMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a }), tape = new THREE.MeshLambertMaterial({ color: 0xa3261f });
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.32), folderMat); f.position.set(0.48, 0.948 + i * 0.037, 0.0); f.rotation.y = (i % 2 ? 0.06 : -0.05); g.add(f);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.037, 0.02), tape); t.position.copy(f.position); t.rotation.y = f.rotation.y; g.add(t);
  }
  // A hanging sign under the awning's front edge.
  const signT = tex(512, 160, (c, w, h) => { c.fillStyle = '#1a120c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a3782c'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#e8c27a'; c.textAlign = 'center'; c.font = '56px "Almendra SC", serif'; c.fillText('The Merchanary', w / 2, 82); c.fillStyle = '#a8977a'; c.font = '24px "Montserrat", sans-serif'; c.fillText('EVERY TABLE TO PRINT · PAID IN WINS', w / 2, 128); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(0, 1.78, 0.42); g.add(sign);
  for (const x of [-0.3, 0.3]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 4), MAT.brass); ch.position.set(x, 1.99, 0.43); g.add(ch); }
  return lobbyDone(g, st, [2.0, 2.3, 0.95], 1.15);
}

// The Cardinal: a writing desk with a rack of rubber stamps, an ink pad and an open passport, and a cardinal (the
// bird) on a brass perch at its back corner.
function buildCardinal(st) {
  const g = lobbyDesk(st);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.82, 0.62), MAT.woodDark); body.position.y = 0.41; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.74), MAT.wood); top.position.set(0, 0.845, 0.03); g.add(top);
  for (const x of [-0.45, 0.45]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.02), MAT.wood); p.position.set(x, 0.4, 0.315); g.add(p); }
  lobbyPlaque(g, 'Cardinal', 'Your passport', 0.72, 0.327);
  // The open passport: two pages of stamps and a seal.
  const passT = tex(512, 320, (c, w, h) => {
    c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h); speckle(c, w, h, 600, ['#c9b68e', '#fff8e6'], 1.1); c.fillStyle = '#d8c59c'; c.fillRect(w / 2 - 4, 0, 8, h);
    const stamp = (x, y, r, col, txt) => { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r - 7, 0, TAU); c.stroke(); c.fillStyle = col; c.font = `${r * 0.6}px "Almendra SC", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y); };
    stamp(70, 80, 42, '#7a2a1c', 'SE'); stamp(170, 92, 40, '#2c3f5a', 'UR'); stamp(90, 200, 44, '#2f4a32', 'GO'); stamp(190, 236, 38, '#7a2a1c', 'HJ');
    stamp(330, 86, 42, '#5a2a3a', 'CH'); stamp(420, 180, 40, '#2c3f5a', 'MA');
    c.fillStyle = '#b8862a'; c.beginPath(); c.arc(340, 240, 30, 0, TAU); c.fill(); c.fillStyle = '#7a5218'; c.font = '16px "Montserrat", sans-serif'; c.fillText('WON', 340, 241);
  });
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.31), [MAT.woodDark, MAT.woodDark, new THREE.MeshLambertMaterial({ map: passT }), MAT.woodDark, MAT.woodDark, MAT.woodDark]);
  book.position.set(-0.2, 0.877, 0.08); book.rotation.y = 0.08; g.add(book);
  // The stamp rack: a little stand with five stamps, a knob on each, and the ink pad before it.
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.1), MAT.wood); rack.position.set(0.38, 0.89, -0.16); g.add(rack);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.08, 10), MAT.woodDark); s.position.set(0.22 + i * 0.08, 0.95, -0.16); g.add(s);
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), MAT.brass); k.position.set(0.22 + i * 0.08, 1.0, -0.16); g.add(k);
  }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.1), new THREE.MeshLambertMaterial({ color: 0x5a1a14 })); pad.position.set(0.38, 0.88, 0.02); g.add(pad);
  // The perch, and the cardinal: a red body, a crested head, a black mask and an orange beak, its tail down.
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.6, 10), MAT.brass); post.position.set(0.66, 1.17, -0.22); g.add(post);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), MAT.brass); bar.rotation.z = Math.PI / 2; bar.position.set(0.66, 1.46, -0.22); g.add(bar);
  const red = new THREE.MeshStandardMaterial({ color: 0xb3121c, roughness: 0.65 }), dark = new THREE.MeshLambertMaterial({ color: 0x1a0d0b });
  const bird = new THREE.Group(); bird.position.set(0.66, 1.5, -0.22); bird.rotation.y = 0.5; bird.scale.setScalar(1.7); g.add(bird);
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), red); torso.scale.set(0.85, 1.15, 1.25); torso.position.y = 0.035; bird.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), red); head.position.set(0, 0.1, 0.03); bird.add(head);
  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 10), red); crest.position.set(0, 0.14, 0.012); crest.rotation.x = -0.5; bird.add(crest);
  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), dark); mask.scale.set(1.3, 0.8, 0.6); mask.position.set(0, 0.094, 0.055); bird.add(mask);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 10), new THREE.MeshLambertMaterial({ color: 0xe07a2a })); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.094, 0.075); bird.add(beak);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.11), red); tail.position.set(0, -0.01, -0.09); tail.rotation.x = 0.7; bird.add(tail);
  return lobbyDone(g, st, [1.7, 1.75, 0.9], 0.85);
}
