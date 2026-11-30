/* --- Wing IV: Whist, four hands round a baize card table */
// Seats clockwise from you: 0 South (near), 1 West (left), 2 North (far), 3 East (right). Online, the table turns
// so that the seat at this screen (ME()) is the near one: every place below is laid out from that seat.
const WS_YAW = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
const wsRel = seat => (seat - ME() + 4) % 4;
const wsYaw = seat => WS_YAW[wsRel(seat)];
function wsHandSpot(seat, i, n, y) {
  seat = wsRel(seat);
  if (seat === 0) return V3((i - (n - 1) / 2) * 0.058, y + i * 0.0004, 0.36);
  const t = (i - (n - 1) / 2) * 0.036;
  if (seat === 2) return V3(-t, y + i * 0.0004, -0.36);
  return seat === 1 ? V3(-0.44, y + i * 0.0004, t) : V3(0.44, y + i * 0.0004, -t);
}
/* A card table whose seats are chosen (Hearts, Pope Joan): n seats evenly round the table, by angle from the near
 * one (rtSeat), clockwise as play goes to the left; a place toward a seat (rtAt): out to (rx, rz) on the ellipse,
 * t along that seat's edge. A hand: the near one spread wide, the others closer (rtHand). At four, the places
 * are Whist's own. */
function rtSeat(seat, n) { const rel = (seat - ME() + n) % n, a = (rel * 2 * Math.PI) / n; return { rel, a, s: Math.sin(a), c: Math.cos(a), yaw: -a, n }; }
const rtAt = (p, rx, rz, t, y) => V3(-p.s * rx + t * p.c, y, p.c * rz + t * p.s);
const rtGap = (p, count) => (p.rel === 0 ? Math.min(0.058, 0.9 / Math.max(1, count - 1)) : p.n > 4 ? 0.028 : 0.032);
function rtHand(seat, n, i, count, y) {
  if (n === 4) return wsHandSpot(seat, i, count, y);
  const p = rtSeat(seat, n);
  return rtAt(p, p.rel === 0 ? 0 : 0.42, 0.36, (i - (count - 1) / 2) * rtGap(p, count), y + i * 0.0004);
}
const rtYaw = (seat, n) => (n === 4 ? wsYaw(seat) : rtSeat(seat, n).yaw);
function wsTrickSpot(seat, y) { return [V3(0, y, 0.1), V3(-0.1, y, 0), V3(0, y, -0.1), V3(0.1, y, 0)][wsRel(seat)]; }
function buildWhist(group) {
  const W = 1.1, D = 0.96;
  const table = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x4a2a16, roughness: 0.5 }));
  table.position.y = TOP + 0.015; group.add(table);
  topPlane(group, W - 0.06, D - 0.06, TOP + 0.0305, tex(512, 448, (g, w, h) => {
    g.fillStyle = '#1d4a2a'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 5000, ['#163d22', '#245834', '#12351d'], 1.2);
    g.strokeStyle = 'rgba(220,200,140,.35)'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
  }), { roughness: 0.95 });
  const y = TOP + 0.031, shown = [];
  // Display: four hands dealt face down, and a trick of four cards in the middle.
  for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) {
    const m = crCard(s * 13 + i), at = wsHandSpot(s, i, 12, y + 0.001);
    m.position.copy(at); m.rotation.set(0, wsYaw(s), Math.PI); group.add(m); shown.push(m);
  }
  [26 + 12, 26 + 0, 26 + 10, 13 + 4].forEach((c, s) => { const m = crCard(c); m.position.copy(wsTrickSpot(s, y + 0.001 + s * 0.0004)); m.rotation.set(0, wsYaw(s) + (s - 1.5) * 0.12, 0); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}

