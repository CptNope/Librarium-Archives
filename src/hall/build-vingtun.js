/* --- Vingt-et-un (Wing IV): twenty-one at a card table of the 18th century, a green cloth as at a French salon or
 * a London club. On display: the banker's hand turned up, an ace and a king, a natural; three punters' two cards
 * face down, each with a stake beside them; the bank's chips before the banker, and its marker. The cards are the
 * hall's French pack. */
function vtBankMarker() {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.005, 28), new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.4, map: tex(64, 64, (g, w, h) => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a10'; g.font = '700 22px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BANK', w / 2, h / 2 + 1); }) }));
  return m;
}
function buildVingtun(group) {
  const y = cardTable(group, ['#24503a', '#1f4733', '#2a5a40', '#1a3e2c'], 1.2, 0.9), shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(at.x, y + 0.001 + shown.length * 0.0002, at.z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // The banker, at the near side: an ace and a king of hearts, a natural.
  put(13, V3(-0.032, 0, 0.36), 0); put(13 + 12, V3(0.032, 0, 0.36), 0);
  for (const [x, z, ry] of [[-0.44, 0, Math.PI / 2], [0, -0.36, Math.PI], [0.44, 0, -Math.PI / 2]]) for (let i = 0; i < 2; i++) {
    const t = (i - 0.5) * 0.04; put(0, V3(x ? x : t, 0, z ? z : t), ry, true);
  }
  const chips = chipSet(group, 160);
  chips.userData.lay([{ x: -0.3, z: 0.04, n: 3, col: 1 }, { x: 0.04, z: -0.24, n: 2, col: 3 }, { x: 0.3, z: -0.04, n: 5, col: 4 }, ...chipStacks(0.2, 0.3, 46, 2, 0.031)], y);
  shown.push(chips);
  const mark = vtBankMarker(); mark.position.set(-0.17, y + 0.003, 0.3); group.add(mark); shown.push(mark);
  group.userData.display = shown;
  return y;
}
