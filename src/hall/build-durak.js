/* --- Durak (Wing IV): the Russian card game at a kitchen table with a worn oilcloth. On display, three hands face
 * down, an attack beaten on the table (a seven of hearts by the nine), the talon laid across its turned-up trump,
 * and the discards face down at the side. */
const DK_TALON = { x: -0.2, z: -0.06 }, DK_DISCARD = { x: 0.24, z: -0.06 };
function buildDurak(group) {
  const y = cardTable(group, ['#2a3c4a', '#24343f', '#304554', '#1f2d37'], 1.16, 0.92), shown = [];
  const put = (c, x, z, ry, down, dy = 0) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002 + dy, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  for (let s = 0; s < 3; s++) { const n = 6; for (let i = 0; i < n; i++) { const p = rtHand(s, 3, i, n, 0); put(0, p.x, p.z, rtYaw(s, 3), true); } }
  put(13 + 6, -0.02, 0.06, 0.05, false); put(13 + 8, 0.0, 0.085, -0.12, false, 0.002);
  put(39 + 9, DK_TALON.x + 0.03, DK_TALON.z, 0, false); // the trump: the ten of clubs
  for (let k = 0; k < 8; k++) put(0, DK_TALON.x, DK_TALON.z, Math.PI / 2, true, 0.003 + k * 0.0006);
  for (let k = 0; k < 5; k++) put(0, DK_DISCARD.x, DK_DISCARD.z, 0.3 + k * 0.2, true, k * 0.0006);
  group.userData.display = shown;
  return y;
}
