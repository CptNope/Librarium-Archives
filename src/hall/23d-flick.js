/* ------------------------------------------------------------- aiming a flick
 * Crokinole and Carrom have no list of moves to choose from: a shot is a place on the line, a direction and a strength.
 * Pull back from the disc and let go (mouse or finger), or use the three sliders, or the keyboard: left and right to
 * aim, up and down for strength, Shift with left and right to move the disc, Enter to flick. */
const flick = { on: false, a: null, pl: 0, drag: null, line: null, ghost: null, stub: null };
const flickBox = $('#lm-flick'), flickIn = { p: $('#lm-flickPlace'), d: $('#lm-flickAim'), v: $('#lm-flickPower') }, FLICK_PULL = 230; // millimetres of pull for a full-strength shot
const flickSide = () => (flick.pl !== (play.online ? play.online.seat : 0) ? -1 : 1); // a friend at this screen plays from the far side: right is still right
function flickStart(m) {
  const G = play.game, was = G.last && flick.last && flick.last.id === G.id && flick.last.pl === m.pl ? flick.last : null; // (the first shot of a game starts from the middle)
  flick.on = true; flick.pl = m.pl; flick.drag = null; flick.a = { p: m.p, d: m.d, v: m.v };
  if (was && !G.blocked(m.pl, was.p)) flick.a = { p: was.p, d: G.id === 'crokinole' ? G.aimAt(m.pl, was.p, 0, 0) : was.d, v: G.id === 'carrom' ? Math.min(was.v, 2600) : was.v }; // (a break is not repeated)
  flickIn.v.min = G.VMIN; flickIn.v.max = G.id === 'crokinole' ? 2600 : G.VMAX; flickBox.hidden = false; flickShow();
}
function flickStop() { flick.on = false; flick.drag = null; flickBox.hidden = true; for (const k of ['line', 'ghost', 'stub']) if (flick[k]) flick[k].visible = false; }
// How far a disc set at a goes before it meets something, and which disc it meets.
function flickPath(G, pl, a) {
  const D = G.DIM, [x, z] = G.spot(pl, a.p), [sx, cx] = G.dir(a.d), s = pl ? -1 : 1, ux = s * sx, uz = -s * cx, r = D.R || D.r; let far = D.half ? 2000 : 640, hit = null;
  const meet = (px, pz, R, o) => { const dx = px - x, dz = pz - z, t = dx * ux + dz * uz, q = dx * dx + dz * dz - t * t; if (t > 0 && q < R * R) { const l = t - Math.sqrt(R * R - q); if (l > 0 && l < far) { far = l; hit = o; } } };
  for (const o of G.discs || G.men) meet(o[1], o[2], r + D.r, o); for (const [px, pz, pr] of D.pegs || []) meet(px, pz, r + pr, null);
  if (D.half) for (const [p, u] of [[x, ux], [z, uz]]) if (Math.abs(u) > 1e-6) { const l = ((u > 0 ? D.half - r : r - D.half) - p) / u; if (l < far) { far = l; hit = null; } }
  return { x, z, ux, uz, far, hit, r };
}
const flickMat = () => new THREE.MeshBasicMaterial({ color: 0x7a1206, transparent: true, opacity: 0.85, depthWrite: false });
function flickShow() {
  const P = play.P, G = play.game, a = flick.a, S = P.scale; if (!flick.on) return; P.set(flick.pl, a.p);
  const g = play.ex.group, bar = k => { let m = flick[k]; if (!m) { m = flick[k] = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flickMat()); m.renderOrder = 3; } if (m.parent !== g) g.add(m); m.visible = true; return m; };
  const lay = (m, x, z, ux, uz, len, w) => { m.scale.set(w * S, Math.max(1, len) * S, 1); m.rotation.set(-Math.PI / 2, 0, Math.atan2(-ux, -uz)); m.position.set((x + ux * len / 2) * S, P.surface + 0.0024, (z + uz * len / 2) * S); };
  const w = flickPath(G, flick.pl, a), full = marksOn(), len = full ? w.far : Math.min(110, w.far), top = +flickIn.v.max, k = (a.v - G.VMIN) / (top - G.VMIN);
  lay(bar('line'), w.x + w.ux * w.r, w.z + w.uz * w.r, w.ux, w.uz, Math.max(2, len - w.r), 4 + 7 * k); // thicker: harder
  if (!flick.ghost) { flick.ghost = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 40), flickMat()); flick.ghost.rotation.x = -Math.PI / 2; flick.ghost.renderOrder = 3; } if (flick.ghost.parent !== g) g.add(flick.ghost);
  flick.ghost.visible = full; flick.ghost.scale.setScalar(w.r * S); flick.ghost.position.set((w.x + w.ux * w.far) * S, P.surface + 0.0026, (w.z + w.uz * w.far) * S);
  const st = bar('stub'); st.visible = full && !!w.hit; if (st.visible) { const dx = w.hit[1] - (w.x + w.ux * w.far), dz = w.hit[2] - (w.z + w.uz * w.far), l = Math.hypot(dx, dz) || 1; lay(st, w.hit[1], w.hit[2], dx / l, dz / l, 62, 4); }
  const side = flickSide(); flickIn.p.value = a.p * side; flickIn.d.value = a.d; flickIn.v.value = a.v; const pc = Math.round(k * 100), deg = Math.round(Math.atan(a.d / 2000) * 360 / Math.PI);
  flickIn.p.setAttribute('aria-valuetext', a.p ? `${Math.abs(Math.round(a.p / 10))} percent ${a.p * side > 0 ? 'right' : 'left'} of the middle` : 'the middle'); flickIn.d.setAttribute('aria-valuetext', deg ? `${Math.abs(deg)} degrees ${deg > 0 ? 'right' : 'left'}` : 'straight ahead'); flickIn.v.setAttribute('aria-valuetext', `${pc} percent`); $('#lm-flickPc').textContent = `${pc}%`;
}
function flickFire() {
  if (!flick.on || play.phase !== 'choose') return; const G = play.game, a = flick.a, pl = flick.pl;
  if (G.blocked(pl, a.p)) { setMsg(turnName(), 'Another disc is in the way there. Move yours along the line.'); return; }
  flick.last = Object.assign({ id: G.id, pl }, a); const m = play.online ? G.shot(pl, a.p, a.d, a.v) : G.aimed(pl, a); flickStop(); choose(m); // online, the server shakes the finger
}
// The pointer, on the board, in the rules' millimetres.
const flickPlane = new THREE.Plane(), flickPt = new THREE.Vector3();
function flickAt(e) {
  const r = canvas.getBoundingClientRect(), P = play.P, g = play.ex.group; ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  flickPlane.set(new THREE.Vector3(0, 1, 0), -g.localToWorld(V3(0, P.surface, 0)).y); if (!ray.ray.intersectPlane(flickPlane, flickPt)) return null; const v = g.worldToLocal(flickPt.clone()); return [v.x / P.scale, v.z / P.scale];
}
function flickDown(e) {
  if (!flick.on || mode !== 'play' || play.phase !== 'choose') return false; const q = flickAt(e); if (!q) return false; const G = play.game, [x, z] = G.spot(flick.pl, flick.a.p), near = Math.hypot(q[0] - x, q[1] - z), r = G.DIM.R || G.DIM.r;
  if (near < Math.max(r * 1.5, e.pointerType === 'touch' ? 34 : 0)) flick.drag = { kind: 'pull', was: Object.assign({}, flick.a), far: 0 };
  else if (Math.abs(flickNear(q).away) < 34) { flick.drag = { kind: 'slide' }; flickDrag(e); } else return false;
  return true;
}
// The place on the player's line nearest to a point, and how far off it lies.
function flickNear([x, z]) { const G = play.game; let p = 0, best = 1e9; for (let k = -1000; k <= 1000; k += 10) { const [a, b] = G.spot(flick.pl, k), l = Math.hypot(a - x, b - z); if (l < best) { best = l; p = k; } } return { p, away: best }; }
function flickDrag(e) {
  const q = flickAt(e), G = play.game, d = flick.drag; if (!q) return;
  if (d.kind === 'slide') { const { p } = flickNear(q); if (!G.blocked(flick.pl, p)) flick.a.p = p; return flickShow(); }
  const [x, z] = G.spot(flick.pl, flick.a.p), l = Math.hypot(q[0] - x, q[1] - z); d.far = l; if (l < 12) return; // pulled back this far: aim the other way
  flick.a.d = G.aimAt(flick.pl, flick.a.p, 2 * x - q[0], 2 * z - q[1]); flick.a.v = Math.round(G.VMIN + (+flickIn.v.max - G.VMIN) * Math.min(1, Math.max(0, l - 12) / FLICK_PULL)); flickShow();
}
function flickUp(e, cancel) {
  const d = flick.drag; flick.drag = null; if (!d || d.kind !== 'pull') return;
  if (cancel || d.far < 16) { flick.a = d.was; flickShow(); return; } // let go on the disc: no shot
  flickFire();
}
function flickKey(e) {
  if (!flick.on || play.phase !== 'choose') return false; const G = play.game, a = flick.a, side = flickSide(), step = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : 0;
  if (step && e.shiftKey) { let p = a.p; do p += step * side * 20; while (Math.abs(p) <= 1000 && G.blocked(flick.pl, p)); if (Math.abs(p) <= 1000) a.p = p; }
  else if (step) a.d = Math.max(-2000, Math.min(2000, a.d + step * (e.repeat ? 20 : 6)));
  else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') a.v = Math.max(G.VMIN, Math.min(+flickIn.v.max, a.v + (e.code === 'ArrowUp' ? 1 : -1) * Math.round(G.VMAX / (e.repeat ? 100 : 260))));
  else if (e.code === 'Enter' || e.code === 'Space') { flickFire(); return true; } else return false;
  flickShow(); return true;
}
flickIn.p.addEventListener('input', () => { if (!flick.on) return; const p = +flickIn.p.value * flickSide(); if (!play.game.blocked(flick.pl, p)) flick.a.p = p; flickShow(); });
flickIn.d.addEventListener('input', () => { if (flick.on) { flick.a.d = +flickIn.d.value; flickShow(); } });
flickIn.v.addEventListener('input', () => { if (flick.on) { flick.a.v = +flickIn.v.value; flickShow(); } });
$('#lm-flickGo').addEventListener('click', flickFire);
// Where a point of the board (the rules' millimetres) is on the screen (for the tests).
function flickXY(x, z) { const P = play.P, r = canvas.getBoundingClientRect(), v = play.ex.group.localToWorld(V3(x * P.scale, P.surface, z * P.scale)).project(camera); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
