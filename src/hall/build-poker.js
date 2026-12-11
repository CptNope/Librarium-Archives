/* --- Poker (Wing V): draw poker at a green-baize table, as on a Mississippi steamboat or in a back room of the
 * 1870s. On display: a hand of four laid out face down, a pot of chips in the middle, a full house turned up at the
 * near side beside its owner's chips, and the dealer's button. The cards are the hall's French pack. */
function buildPoker(group) {
  const y = cardTable(group, ['#1f4a2c', '#1a4226', '#245232', '#173a22'], 1.2, 0.9), shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(at.x, y + 0.001 + shown.length * 0.0002, at.z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // You: kings full of fours. The others' hands face down round the table.
  [12, 13 + 12, 26 + 12, 3, 39 + 3].forEach((c, i) => put(c, V3((i - 2) * 0.062, 0, 0.36), 0));
  for (const [x, z, ry] of [[-0.44, 0, Math.PI / 2], [0, -0.36, Math.PI], [0.44, 0, -Math.PI / 2]]) for (let i = 0; i < 5; i++) {
    const t = (i - 2) * 0.034; put(0, V3(x ? x : t, 0, z ? z : t), ry, true);
  }
  const chips = chipSet(group, 160);
  chips.userData.lay([{ x: -0.03, z: 0, n: 7, col: 1 }, { x: 0.01, z: 0.02, n: 5, col: 2 }, { x: 0.035, z: -0.015, n: 9, col: 4 }, ...chipStacks(0.26, 0.3, 42, 2, 0.031), ...chipStacks(-0.4, -0.25, 31, 1, 0.031), ...chipStacks(0.3, -0.26, 50, 3, 0.031)], y);
  shown.push(chips);
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.004, 24), new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.4 }));
  button.position.set(0.18, y + 0.002, 0.24); group.add(button); shown.push(button);
  group.userData.display = shown;
  return y;
}
