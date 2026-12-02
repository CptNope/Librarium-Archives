/* --- Zohn Ahl (Wing VI): the Kiowa stave game, as Stewart Culin recorded it. A blanket with forty stones laid in a
 * circle in four tens; a creek drawn across two opposite gaps and a dry branch at the other two; the flat ahl
 * stone in the middle, which the staves are thrown against; the two awls; and the counting sticks. Drawn for the
 * hall after Culin's description, not copied from any one board. */
const ZA_R = 0.34, ZA_STEP = 360 / 44.8, ZA_GAP = ZA_STEP * 2.2; // degrees: 36 steps within the tens and 4 gaps make the circle
// Where a side's stone k (1-40) lies: side 0 counts to the left from the near creek, side 1 to the right.
function zaStoneAngle(k) { return (ZA_GAP / 2 + (k - 1) * ZA_STEP + Math.floor((k - 1) / 10) * (ZA_GAP - ZA_STEP)) * Math.PI / 180; }
function zaAt(pl, k, r = ZA_R) { const a = zaStoneAngle(k) * (pl ? 1 : -1); return V3(Math.sin(a) * r, 0, Math.cos(a) * r); }
const ZA_AWL = [0xb8321e, 0x2a5a9a];
function zaAwl(pl) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: ZA_AWL[pl], roughness: 0.5 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.08, 10), mat); shaft.position.y = 0.04; g.add(shaft);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe8d8b0, roughness: 0.6 })); head.position.y = 0.084; g.add(head);
  g.userData.mats = [mat];
  return g;
}
// A stave: a split stick, round on one side and flat on the other, the flat side marked with a groove (red, or
// green on the sahe). Up: the flat side.
const ZA_STAVE_L = 0.13;
function zaStave(sahe) {
  const flat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: tex(32, 256, (g, w, h) => {
    g.fillStyle = '#d8b880'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,60,20,.25)'; for (let y = 0; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 4); g.stroke(); }
    g.fillStyle = sahe ? '#2a7a4a' : '#b0281a'; g.fillRect(w / 2 - 4, 12, 8, h - 24);
  }) });
  const round = new THREE.MeshStandardMaterial({ color: 0x7a5228, roughness: 0.7 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.008, ZA_STAVE_L), [round, round, flat, round, round, round]);
  m.userData.mats = [flat];
  return m;
}
// Counting sticks: thin peeled twigs, laid side by side.
const zaStickGeo = new THREE.CylinderGeometry(0.0025, 0.0025, 0.11, 6), zaStickMat = new THREE.MeshStandardMaterial({ color: 0xd8c49a, roughness: 0.7 });
function zaStickSpot(pl, k) { return V3((pl ? 0.5 : -0.5) + (k % 8) * 0.011 * (pl ? -1 : 1), 0.0025 + Math.floor(k / 8) * 0.005, pl ? -0.3 : 0.3); }
function buildZohnahl(group) {
  const W = 1.3, D = 0.95;
  // The blanket: dark wool with a woven border.
  topPlane(group, W, D, TOP + 0.003, tex(640, 468, (g, w, h) => {
    g.fillStyle = '#5a2a1a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['#4e2416', '#663222', '#542818'], 1.3);
    for (const [i, c] of [[0, '#c89a4a'], [1, '#2a3a5a'], [2, '#c89a4a']]) { g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(12 + i * 9, 12 + i * 9, w - 24 - i * 18, h - 24 - i * 18); }
    // The two creeks and the two dry branches, across the gaps between the tens.
    const cx = w / 2, cy = h / 2, s = w / W, r1 = (ZA_R - 0.06) * s, r2 = (ZA_R + 0.07) * s;
    for (const a of [0, Math.PI]) { // creeks: near and far
      g.strokeStyle = '#3a6a9a'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath();
      for (let k = 0; k <= 12; k++) { const r = r1 + (r2 - r1) * k / 12, wob = Math.sin(k * 1.3) * 6; g.lineTo(cx + Math.sin(a) * r + Math.cos(a) * wob, cy + Math.cos(a) * r - Math.sin(a) * wob); }
      g.stroke(); g.strokeStyle = 'rgba(200,225,250,.5)'; g.lineWidth = 3; g.stroke();
    }
    for (const a of [Math.PI / 2, -Math.PI / 2]) { // dry branches: a forked twig
      g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.lineCap = 'round';
      const p = r => [cx + Math.sin(a) * r, cy + Math.cos(a) * r];
      g.beginPath(); g.moveTo(...p(r1)); g.lineTo(...p(r2)); g.stroke();
      const [mx, my] = p((r1 + r2) / 2); g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + 14, my - 14); g.moveTo(mx, my); g.lineTo(mx - 12, my - 16); g.stroke();
    }
  }), { roughness: 0.98 });
  const y = TOP + 0.004, stoneGeo = new THREE.SphereGeometry(0.014, 12, 8), shown = [];
  const stoneMats = [0x2a2622, 0x35302b, 0x403a33].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.9 })); // river stones, dark under the light
  for (let k = 1; k <= 40; k++) {
    const st = new THREE.Mesh(stoneGeo, stoneMats[k % 3]);
    const at = zaAt(0, k); st.scale.set(1, 0.45, 1 + Math.random() * 0.2); st.rotation.y = Math.random() * 3; st.position.set(at.x, y + 0.005, at.z); group.add(st);
  }
  const ahl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.022, 20), new THREE.MeshStandardMaterial({ color: 0x4a443c, roughness: 0.95 }));
  ahl.scale.z = 0.8; ahl.position.y = y + 0.011; group.add(ahl); group.userData.ahlTop = y + 0.022;
  // On display: the staves as just thrown against the ahl stone, the awls part way round, and the counters.
  [1, 0, 1, 1].forEach((up, k) => { const s = zaStave(k === 3); s.position.set(-0.04 + k * 0.026, y + 0.026, 0.01 * (k % 2)); s.rotation.set(0, 0.2 - k * 0.08, up ? 0 : Math.PI); group.add(s); shown.push(s); });
  [[0, 7], [1, 13]].forEach(([pl, k]) => { const a = zaAwl(pl), at = zaAt(pl, k, ZA_R - 0.035 + pl * 0.07); a.position.set(at.x, y, at.z); group.add(a); shown.push(a); });
  for (const pl of [0, 1]) for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(zaStickGeo, zaStickMat); st.rotation.x = Math.PI / 2; const at = zaStickSpot(pl, k); st.position.set(at.x, y + at.y, at.z); group.add(st); shown.push(st); }
  group.userData.display = shown;
  return y;
}
