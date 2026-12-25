/* --- Four national games: Belote and Canasta (Wing V), Teen Patti and Dou Dizhu (Wing VI). Each stands as a game in
 * progress; the presenters are in table-national.js. */
function buildBelote(group) {
  const y = cardTable(group, ['#1f4a34', '#1a402c', '#26563d', '#143425'], 1.16, 0.94), put = parlourShow(group, y, 'french', 1.2);
  for (const s of [1, 2, 3]) for (let i = 0; i < 7; i++) { const p = pfFan(s, 4, i, 7, 0, 0); put(0, p.x, p.z, pfYaw(s, 4), true); }
  [6, 11, 12, 26, 13 + 9, 39 + 8, 39 + 10].forEach((c, i) => { const p = pfFan(0, 4, i, 7, 0, 0); put(c, p.x, p.z); });
  [[39 + 0, 0, 0.1, 0], [39 + 7, 0.1, 0, Math.PI / 2], [39 + 9, 0, -0.1, Math.PI]].forEach(([c, x, z, ry]) => put(c, x, z, ry + 0.05));
  return y;
}
function buildCanasta(group) {
  const y = cardTable(group, ['#4f1f2a', '#461b25', '#5a2631', '#38151d'], 1.24, 1.0), put = parlourShow(group, y, 'french');
  for (let i = 0; i < 9; i++) { const p = pfFan(1, 2, i, 9, 0, 0); put(0, p.x, p.z - 0.06, Math.PI, true); }
  [3, 16, 7, 20, 13 + 10, 0, 13, 1, 52].forEach((c, i) => { const p = pfFan(0, 2, i, 9, 0, 0); put(c, p.x, p.z + 0.06); });
  for (let k = 0; k < 14; k++) put(0, -0.05, 0, 0, true, k * 0.001);
  [5, 21, 39 + 8].forEach((c, k) => put(c, 0.05, 0, k * 0.05 - 0.05));
  [[12, 25, 38, 51, 1], [11, 24, 37], [4, 17, 30, 43]].forEach((m, k) => m.forEach((c, i) => put(c, -0.12 + k * 0.1, 0.13 + i * 0.018)));
  [[9, 22, 35], [6, 19, 32, 54]].forEach((m, k) => m.forEach((c, i) => put(c, -0.05 + k * 0.1, -0.13 - i * 0.018, Math.PI)));
  put(13 + 2, 0.48, 0.17); put(26 + 2, 0.48, -0.17, Math.PI);
  return y;
}
function buildTeenPatti(group) {
  const y = cardTable(group, ['#5a2e14', '#502811', '#653619', '#42200c'], 1.16, 0.94), put = parlourShow(group, y, 'french', 1.25);
  for (const s of [1, 2, 3]) for (let i = 0; i < 3; i++) { const p = pfFan(s, 4, i, 3, 0, 0); put(0, p.x, p.z, pfYaw(s, 4), true); }
  [13 + 0, 13 + 1, 13 + 2].forEach((c, i) => put(c, (i - 1) * 0.09, 0.32, (1 - i) * 0.08));
  const chips = chipSet(group, 200); chips.userData.lay([{ x: 0, z: 0, n: 9, col: 1 }, { x: 0.036, z: 0.012, n: 7, col: 2 }, { x: -0.03, z: 0.026, n: 5, col: 3 }, { x: 0.012, z: 0.04, n: 6, col: 4 }, ...chipStacks(0.27, 0.27, 34, 2, 0.031)], y); group.userData.display.push(chips);
  return y;
}
function buildDouDizhu(group) {
  const y = cardTable(group, ['#5c1a18', '#521614', '#68201d', '#43110f'], 1.16, 0.94), put = parlourShow(group, y, 'french', 1.15);
  for (const s of [1, 2]) for (let i = 0; i < 10; i++) { const p = pfFan(s, 3, i, 10, 0, 0); put(0, p.x, p.z, pfYaw(s, 3), true); }
  [2, 15, 5, 7, 20, 10, 11, 24, 0, 1, 54, 52].forEach((c, i) => { const p = pfFan(0, 3, i, 12, 0, 0); put(c, p.x, p.z); });
  [8, 21, 34, 47].forEach((c, i) => put(c, (i - 1.5) * 0.05, 0));
  const m = ddzHat(); m.position.set(0.4, y + 0.004, 0.33); group.add(m); group.userData.display.push(m);
  return y;
}
// The landlord's counter: 地主 on red.
const DDZ_EDGE = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.45, metalness: 0.4 }); let ddzTop = null;
function ddzHat() {
  if (!ddzTop) ddzTop = new THREE.MeshStandardMaterial({ roughness: 0.55, map: tex(160, 160, g => { g.fillStyle = '#a3201a'; g.fillRect(0, 0, 160, 160); g.strokeStyle = '#e8c46a'; g.lineWidth = 7; g.beginPath(); g.arc(80, 80, 70, 0, TAU); g.stroke(); g.fillStyle = '#f4dc9a'; g.font = '700 54px "Noto Serif CJK SC","Songti SC","SimSun","Noto Sans CJK SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('地主', 80, 84); }) });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.007, 40), [DDZ_EDGE, ddzTop, DDZ_EDGE]); m.rotation.y = Math.PI / 2; return m;
}
