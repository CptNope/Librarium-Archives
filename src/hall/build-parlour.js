/* --- Card tables of the world: Old Maid and Briscola (Wing IV), Crazy Eights (Wing V), Truco (Wing VI).
 * Each stands as a game in progress; the presenters, and where every card lies, are in table-parlour.js. */
function parlourShow(group, y, style, scale = 1) {
  const shown = []; group.userData.display = shown;
  return (c, x, z, ry = 0, down = false, dy = 0) => { const m = crCard(c, c, style); m.scale.set(scale, 1, scale); m.position.set(x, y + 0.001 + shown.length * 0.0002 + dy, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
}
function buildOldMaid(group) {
  const y = cardTable(group, ['#5a3448', '#4e2c3e', '#663c52', '#442636'], 1.16, 0.92), put = parlourShow(group, y, 'french', 1.22);
  for (let s = 1; s < 3; s++) for (let i = 0; i < 6; i++) { const p = pfFan(s, 3, i, 6, 0, 0); put(0, p.x, p.z, pfYaw(s, 3), true); }
  [13 + 4, 26 + 7, 11, 39 + 1].forEach((c, i) => { const p = pfFan(0, 3, i, 4, 0, 0); put(c, p.x, p.z); });
  [[4, 30], [22, 48], [12, 25], [9, 35]].forEach((pr, k) => pr.forEach((c, j) => { const [x, z, ry] = pfPair(k, j); put(c, x, z, ry); }));
  return y;
}
function buildEights(group) {
  const y = cardTable(group, ['#1f5a5a', '#1a4d4d', '#266868', '#153f3f'], 1.16, 0.92), put = parlourShow(group, y, 'french', 1.22);
  for (let s = 1; s < 3; s++) for (let i = 0; i < 5; i++) { const p = pfFan(s, 3, i, 5, 0, 0); put(0, p.x, p.z, pfYaw(s, 3), true); }
  [2, 13 + 9, 13 + 11, 26 + 4, 39 + 7].forEach((c, i) => { const p = pfFan(0, 3, i, 5, 0, 0); put(c, p.x, p.z); });
  for (let k = 0; k < 12; k++) put(0, -0.07, 0, 0, true, k * 0.001);
  put(26 + 8, 0.06, 0.004, -0.14); put(39 + 8, 0.075, -0.004, 0.1); put(7, 0.066, 0, 0.02);
  return y;
}
function buildBriscola(group) {
  const y = cardTable(group, ['#6a4a2a', '#5e4124', '#765432', '#4f361d'], 1.1, 0.9), put = parlourShow(group, y, 'latin', 1.25);
  [26 + 2, 13 + 12, 5].forEach((c, i) => put(c, (i - 1) * 0.1, 0.3)); for (let i = 0; i < 3; i++) put(0, (i - 1) * 0.07, -0.3, Math.PI, true);
  put(39 + 6, -0.34, 0, Math.PI / 2); for (let k = 0; k < 12; k++) put(0, -0.4, 0, 0, true, 0.002 + k * 0.0012);
  put(13 + 0, -0.02, 0.05, 0.06); put(39 + 3, 0.08, -0.04, -0.1);
  return y;
}
function buildTruco(group) {
  const y = cardTable(group, ['#3a5230', '#324828', '#445f39', '#2a3c21'], 1.1, 0.9), put = parlourShow(group, y, 'latin', 1.25);
  [32, 13 + 1].forEach((c, i) => put(c, (i - 0.5) * 0.1, 0.32)); for (let i = 0; i < 2; i++) put(0, (i - 0.5) * 0.07, -0.33, Math.PI, true);
  put(39 + 2, -0.13, 0.075, 0.05); put(26 + 12, -0.13, -0.075, -0.06); for (let k = 0; k < 12; k++) put(0, -0.42, 0, 0.1, true, k * 0.0012);
  [[0.36, 0.3, 7], [0.36, -0.3, 9]].forEach(([x, z, n]) => trBeans(n).forEach(([a, b]) => { const m = trBean(); m.position.set(x + a, y + 0.006, z + b); m.rotation.y = a * 90; group.add(m); group.userData.display.push(m); }));
  return y;
}
// Truco is scored in dried beans: fives, laid four round one.
const TR_BEAN = new THREE.SphereGeometry(0.0085, 14, 10), TR_BEAN_MAT = new THREE.MeshStandardMaterial({ color: 0x5e0f0a, roughness: 0.4 });
function trBean() { const m = new THREE.Mesh(TR_BEAN, TR_BEAN_MAT); m.scale.set(1.35, 0.75, 0.85); return m; }
function trBeans(n) { return Array.from({ length: n }, (_, k) => { const f = (k / 5) | 0, [a, b] = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]][k % 5]; return [(f % 3) * 0.062 + a * 0.016, ((f / 3) | 0) * 0.06 + b * 0.014]; }); }
