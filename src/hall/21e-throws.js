/* Thrown dice. At every table that throws (cube dice, Ur's pyramids, throwing sticks and staves, cowries, beans,
 * a teetotum), the throw is played out on the cloth: the dice leave the thrower's side of the table, tumble, bounce,
 * knock into each other and come to rest in a clear spot beside the board. The game has already decided the
 * throw (g.roll(), or the referee online); the tumble is simulated first, from a random start, and then each die
 * is relabelled so that what lands on top is what was thrown. A cube looks the same after any of its 24 turns,
 * a pyramid after any of its 12, a stick after half a turn about its length, so the relabelling never shows: the
 * motion is the simulation's and the result is the game's.
 *
 * The simulation (thSimulate) is a small rigid-body one: gravity, the cloth (the table top, or the ahl stone at
 * Zohn Ahl) with bounce and friction at each corner that touches it, an invisible ring that keeps the throw in its
 * landing spot, and dice pushing each other apart. It runs at 240 steps a second ahead of time, and is played
 * back at 60 frames. Each die's shape is its corners: a box (cube, stick, stave, cowrie, bean) or a pyramid. */
const TH_DT = 1 / 240, TH_G = 9.8, TH_E = 0.32, TH_MU = 0.45;
const TH_UP = new THREE.Vector3(0, 1, 0);
// A cube's faces, as cubeDie numbers them (+x, -x, +y, -y, +z, -z): the local direction of each number.
const TH_PIP = { 1: [1, 0, 0], 6: [-1, 0, 0], 2: [0, 1, 0], 5: [0, -1, 0], 3: [0, 0, 1], 4: [0, 0, -1] };
// The regular pyramid (tetrahedron) of Ur's dice: four corners, two of them marked (0 and 1).
const TH_TETRA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => new THREE.Vector3(...v).normalize());
// The twelve turns that bring the pyramid onto itself: none, a third and two thirds about each corner, a half
// about the line through the middles of two opposite edges.
const TH_TETRA_TURNS = (() => {
  const out = [new THREE.Quaternion()];
  for (const v of TH_TETRA) for (const a of [TAU / 3, 2 * TAU / 3]) out.push(new THREE.Quaternion().setFromAxisAngle(v, a));
  for (const [i, j] of [[0, 1], [0, 2], [0, 3]]) out.push(new THREE.Quaternion().setFromAxisAngle(TH_TETRA[i].clone().add(TH_TETRA[j]).normalize(), Math.PI));
  return out;
})();
function thBoxCorners(sx, sy, sz) { const out = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) out.push(new THREE.Vector3(x * sx / 2, y * sy / 2, z * sz / 2)); return out; }
// A body for the simulation: its shape, size and how it starts.
function thBody(shape, size, p, v, w) {
  const [sx, sy, sz] = size, b = { shape, size, p: p.clone(), v: v.clone(), w: w.clone(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * TAU, Math.random() * TAU, Math.random() * TAU)) };
  // Against each other, a die is a ball (balls, in a row along a long stick); see thSimulate.
  if (shape === 'tetra') { b.corners = TH_TETRA.map(c => c.clone().multiplyScalar(sx * 0.612)); b.r = sx * 0.45; b.invI = new THREE.Vector3(1, 1, 1).multiplyScalar(1 / (sx * sx / 20)); }
  else { b.corners = thBoxCorners(sx, sy, sz); b.r = Math.min(Math.max(sx, sz) / 2, Math.max(sx, sy, sz) * 0.42); b.invI = new THREE.Vector3(12 / (sy * sy + sz * sz), 12 / (sx * sx + sz * sz), 12 / (sx * sx + sy * sy)); }
  const long = Math.max(sx, sz), thick = Math.min(sx, sz);
  const nb = shape === 'slab' && long > thick * 2 ? Math.ceil((long - thick) / (thick * 0.9)) + 1 : 1;
  b.balls = Array.from({ length: nb }, (_, k) => { const u = nb > 1 ? (k / (nb - 1) - 0.5) * (long - thick) : 0; return sz >= sx ? V3(0, 0, u) : V3(u, 0, 0); });
  b.br = b.balls.length > 1 ? thick * 0.55 : b.r;
  return b;
}
// The inverse of the body's inertia, turned into the world, applied to a vector.
function thIinv(b, x) { const qi = b.q.clone().invert(), l = x.clone().applyQuaternion(qi); l.multiply(b.invI); return l.applyQuaternion(b.q); }
function thImpulse(b, r, n, j) { b.v.addScaledVector(n, j); b.w.add(thIinv(b, r.clone().cross(n).multiplyScalar(j))); }
function thEffMass(b, r, n) { const rn = r.clone().cross(n); return 1 + thIinv(b, rn).cross(r).dot(n); }
/* Simulate bodies over the floor y = zone.y, inside the ring zone.r about (zone.x, zone.z). Returns the frames,
 * 60 a second: for each, every body's position and turn. The last frame has each body lying exactly flat. */
function thSimulate(bodies, zone) {
  const frames = [], snap = () => frames.push(bodies.map(b => ({ p: b.p.clone(), q: b.q.clone() })));
  let still = 0, t = 0, lastHit = -1;
  frames.hits = []; // [time, strength]: each knock worth a sound
  const hit = s => { if (s > 0.25 && t - lastHit > 0.035) { frames.hits.push([t, Math.min(1, s / 2)]); lastHit = t; } };
  snap();
  while (t < 2.8) {
    for (const b of bodies) {
      b.v.y -= TH_G * TH_DT;
      b.v.multiplyScalar(1 - 0.15 * TH_DT); b.w.multiplyScalar(1 - 0.6 * TH_DT);
      b.p.addScaledVector(b.v, TH_DT);
      const dq = new THREE.Quaternion(b.w.x * TH_DT / 2, b.w.y * TH_DT / 2, b.w.z * TH_DT / 2, 0).multiply(b.q);
      b.q.set(b.q.x + dq.x, b.q.y + dq.y, b.q.z + dq.z, b.q.w + dq.w).normalize();
      // The floor: each corner below it bounces and rubs.
      for (let it = 0; it < 3; it++) for (const c of b.corners) {
        const r = c.clone().applyQuaternion(b.q); if (b.p.y + r.y > zone.y) continue;
        const vel = b.v.clone().add(b.w.clone().cross(r)), vn = vel.y;
        if (vn < 0) {
          if (it === 0) hit(-vn);
          const j = -(1 + (vn < -0.25 ? TH_E : 0)) * vn / thEffMass(b, r, TH_UP); thImpulse(b, r, TH_UP, j);
          const vt = vel.clone().setY(0), s = vt.length();
          if (s > 1e-5) { const tn = vt.divideScalar(s), jt = Math.min(s / thEffMass(b, r, tn), TH_MU * j); thImpulse(b, r, tn, -jt); }
        }
      }
      let low = Infinity; for (const c of b.corners) low = Math.min(low, c.clone().applyQuaternion(b.q).y); if (b.p.y + low < zone.y) b.p.y = zone.y - low;
      // The ring: a die reaching its edge rebounds inward.
      const dx = b.p.x - zone.x, dz = b.p.z - zone.z, d = Math.hypot(dx, dz), lim = zone.r - b.r - 0.01;
      if (d > lim && t > 0.12) { const nx = dx / d, nz = dz / d, vr = b.v.x * nx + b.v.z * nz; b.p.x -= nx * (d - lim); b.p.z -= nz * (d - lim); if (vr > 0) { b.v.x -= (1.4) * vr * nx; b.v.z -= (1.4) * vr * nz; b.w.multiplyScalar(0.8); } }
    }
    // Dice against each other: each a ball, or a row of balls along a stick. They are pushed apart sideways only, so
    // nothing ends up stacked, and the closing speed is taken out.
    for (let i = 0; i < bodies.length; i++) for (let k = i + 1; k < bodies.length; k++) {
      const a = bodies[i], b = bodies[k];
      if (a.p.distanceTo(b.p) > a.r + b.r + 0.12) continue;
      for (const ca of a.balls) for (const cb of b.balls) {
        const pa = ca.clone().applyQuaternion(a.q).add(a.p), pb = cb.clone().applyQuaternion(b.q).add(b.p), d = pb.sub(pa).setY(0), dist = d.length(), min = a.br + b.br;
        if (dist >= min || dist < 1e-6) continue;
        const n = d.divideScalar(dist), push = (min - dist) / 2; a.p.addScaledVector(n, -push); b.p.addScaledVector(n, push);
        const vr = b.v.clone().sub(a.v).dot(n); if (vr < 0) { hit(-vr); const j = -(1 + TH_E) * vr / 2; a.v.addScaledVector(n, -j); b.v.addScaledVector(n, j); a.w.multiplyScalar(0.92); b.w.multiplyScalar(0.92); }
      }
    }
    t += TH_DT;
    if (Math.round(t / TH_DT) % 4 === 0) snap();
    const calm = bodies.every(b => b.v.length() < 0.03 && b.w.length() < 1 && b.p.y < zone.y + Math.max(...b.size));
    still = calm ? still + TH_DT : 0;
    if (still > 0.25 && t > 0.6) break;
  }
  // Lie each body exactly flat on the face nearest the floor, over a few frames.
  const last = frames[frames.length - 1], flat = bodies.map((b, i) => thFlat(b, last[i]));
  frames.end = t;
  for (let k = 1; k <= 8; k++) frames.push(bodies.map((b, i) => ({ p: last[i].p.clone().lerp(flat[i].p, k / 8), q: last[i].q.clone().slerp(flat[i].q, k / 8) })));
  return frames;
}
// The pose of a body lying flat: the face whose outward direction is nearest straight down, turned exactly down.
function thFlat(b, f) {
  let best = null, dot = 2;
  const dirs = b.shape === 'tetra' ? TH_TETRA.map(v => v.clone().negate()) : b.shape === 'slab' ? [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0)] : Object.values(TH_PIP).map(a => new THREE.Vector3(...a));
  for (const d of dirs) { const w = d.clone().applyQuaternion(f.q).y; if (w < dot) { dot = w; best = d; } }
  const q = new THREE.Quaternion().setFromUnitVectors(best.clone().applyQuaternion(f.q), new THREE.Vector3(0, -1, 0)).multiply(f.q);
  let low = Infinity; for (const c of b.corners) low = Math.min(low, c.clone().applyQuaternion(q).y);
  return { p: new THREE.Vector3(f.p.x, b.floorY - low, f.p.z), q };
}
/* The relabelling: the turn C (a turn that brings the die's shape onto itself) such that, drawn at q·C, the die
 * shows the wanted result on top where the simulation left it at q. want is, for a cube, the local direction of
 * the face that should be up; for a stick, true for its marked (+y) side; for a pyramid, true for a marked corner. */
function thRelabel(b, q, want) {
  const inv = q.clone().invert(), up = TH_UP.clone().applyQuaternion(inv); // world up, in the die's own frame
  if (b.shape === 'tetra') {
    // The corner on top, in the die's frame; a turn that brings a marked (or plain) corner there.
    let top = 0; TH_TETRA.forEach((v, i) => { if (v.dot(up) > TH_TETRA[top].dot(up)) top = i; });
    const ok = want ? [0, 1] : [2, 3];
    return TH_TETRA_TURNS.find(C => ok.some(i => TH_TETRA[i].clone().applyQuaternion(C).distanceTo(TH_TETRA[top]) < 1e-3)) || new THREE.Quaternion();
  }
  const axis = b.shape === 'slab' ? new THREE.Vector3(0, Math.sign(up.y) || 1, 0) : (() => { let a = null; for (const d of Object.values(TH_PIP)) { const v = new THREE.Vector3(...d); if (!a || v.dot(up) > a.dot(up)) a = v; } return a; })();
  const goal = b.shape === 'slab' ? new THREE.Vector3(0, want ? 1 : -1, 0) : new THREE.Vector3(...want);
  return new THREE.Quaternion().setFromUnitVectors(goal, axis);
}
/* Throw meshes onto the table. specs: [{ mesh, shape: 'cube'|'slab'|'tetra', size: [x, y, z], want }], zone: the
 * landing spot in the table's own frame ({ x, z, y: the floor, r }), near: thrown from the near side or the far. */
async function thThrow(specs, zone, near) {
  const tok = play.token, side = near ? 1 : -1, n = zone.n || V3(0, 0, 1), across = V3(-n.z, 0, n.x);
  const bodies = specs.map((s, i) => {
    // From the thrower's side of the table (n is towards the player), a hand's width apart.
    const out = 0.42 + Math.random() * 0.05, spread = (i - (specs.length - 1) / 2) * 0.03;
    const from = V3(zone.x + n.x * side * out + across.x * spread, zone.y + 0.16 + Math.random() * 0.03, zone.z + n.z * side * out + across.z * spread);
    const T = 0.3 + Math.random() * 0.08, to = V3(zone.x + (Math.random() - 0.5) * zone.r * 0.6, zone.y + 0.02, zone.z + (Math.random() - 0.5) * zone.r * 0.6);
    const v = V3((to.x - from.x) / T, (to.y - from.y + 0.5 * TH_G * T * T) / T, (to.z - from.z) / T);
    const w = V3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(18 + Math.random() * 14);
    const b = thBody(s.shape, s.size, from, v, w); b.floorY = zone.y; return b;
  });
  const frames = reduceMotion ? null : thSimulate(bodies, zone);
  // Without motion: each piece simply lies in the spot, at a random turn.
  const end = frames ? frames[frames.length - 1] : bodies.map((b, i) => thFlat(b, { p: V3(zone.x + (i - (bodies.length - 1) / 2) * 0.04, zone.y, zone.z + (Math.random() - 0.5) * zone.r * 0.5), q: b.q }));
  const C = specs.map((s, i) => thRelabel(bodies[i], end[i].q, s.want));
  const pose = f => specs.forEach((s, i) => { s.mesh.visible = true; s.mesh.position.copy(f[i].p); s.mesh.quaternion.copy(f[i].q).multiply(C[i]); });
  if (!frames) { pose(end); return true; }
  const dur = (frames.length - 1) / 60, kind = specs[0].shape === 'cube' || specs[0].shape === 'tetra' ? 'die' : 'wood'; let h = 0;
  await tween(dur, t => {
    if (tok !== play.token) return;
    const k = Math.min(frames.length - 1, Math.floor(t * (frames.length - 1)));
    pose(frames[k]);
    while (h < frames.hits.length && frames.hits[h][0] <= t * dur) sfx.knock(kind, frames.hits[h++][1]);
  });
  if (tok !== play.token) return false;
  pose(end);
  return true;
}
/* Where a table's throws land: a clear patch of cloth beside the board. Looking straight down on a grid of points
 * over the table, a patch is clear when every point on two rings round it meets a surface at the same height:
 * the table's own top (the lowest surface under the table, above the floor of the room) first, or failing that
 * the board's playing surface (backgammon's dice are thrown into its tables). Anything standing there, a board,
 * a drawer, a piece, meets the ray higher up. Heights, not meshes, because the hall merges an exhibit's meshes
 * that share a material (04b-merge.js), so one mesh can be both table and board. Nearer the player and to the
 * right is better. Kept for the table once found. */
function thZone(ex, g, r) {
  const y0 = g.surface, meshes = [];
  ex.group.updateMatrixWorld(true);
  const shown = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  ex.group.traverse(o => { if (o.isMesh && shown(o)) meshes.push(o); });
  const ray = new THREE.Raycaster(), down = V3(0, -1, 0), inv = new THREE.Matrix4().copy(ex.group.matrixWorld).invert();
  // The height met looking down at (x, z), in the table's frame, and what was met; null below the table (the floor
  // of the room).
  let met = null;
  const height = (x, z) => {
    // From a little above the board, under the lamp that hangs over every table.
    ray.set(V3(x, y0 + 0.15, z).applyMatrix4(ex.group.matrixWorld), down);
    const hit = ray.intersectObjects(meshes, false)[0];
    const y = hit ? hit.point.clone().applyMatrix4(inv).y : null;
    met = hit && hit.object;
    return y !== null && y > y0 - 0.12 ? y : null;
  };
  // One look down every 2 cm over the table, kept: heights and what was met, read back by the tests below.
  const STEP = 0.02, N = 121, H = new Float32Array(N * N).fill(NaN), MET = new Array(N * N);
  for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const y = height(-1.2 + i * STEP, -1.2 + k * STEP); if (y !== null) { H[i * N + k] = y; MET[i * N + k] = met; } }
  const cell = (x, z) => { const i = Math.round((x + 1.2) / STEP), k = Math.round((z + 1.2) / STEP); return i < 0 || k < 0 || i >= N || k >= N ? -1 : i * N + k; };
  // How far the table reaches, and its own height: the height met most often (a rim or a bench is lower, a board
  // higher, and both are smaller).
  const grid = [], count = new Map();
  for (let x = -1.2; x <= 1.2 + 1e-6; x += 0.04) for (let z = -1.2; z <= 1.2 + 1e-6; z += 0.04) { const c = cell(x, z); if (c >= 0 && !isNaN(H[c])) { grid.push([x, z, H[c], MET[c]]); const kk = Math.round(H[c] / 0.002); count.set(kk, (count.get(kk) || 0) + 1); } }
  if (!grid.length) return { x: 0.4, z: 0, y: y0, r };
  const mode = [...count].sort((a, b) => b[1] - a[1])[0][0], tops = grid.filter(p => Math.round(p[2] / 0.002) === mode), table = tops.reduce((t, p) => t + p[2], 0) / tops.length;
  // The table top itself: what most of those points met. A board printed on a sheet or a cloth lies within a
  // millimetre or two of it, but is drawn in another material, so is another mesh even when merged.
  const metBy = new Map(); tops.forEach(p => metBy.set(p[3], (metBy.get(p[3]) || 0) + 1));
  const top = [...metBy].sort((a, b) => b[1] - a[1])[0][0];
  // Which way the player looks: n, level, from the table towards the camera; and their right hand, right.
  const cam = camera.position.clone().applyMatrix4(inv), n = V3(cam.x, 0, cam.z).normalize(), right = V3(-n.z, 0, n.x).negate();
  const u = (x, z) => x * right.x + z * right.z, v = (x, z) => x * n.x + z * n.z; // across, and towards the player
  const minU = Math.min(...tops.map(p => u(p[0], p[1]))), maxU = Math.max(...tops.map(p => u(p[0], p[1]))), minV = Math.min(...tops.map(p => v(p[0], p[1]))), maxV = Math.max(...tops.map(p => v(p[0], p[1])));
  // In the picture, with room to spare: the spot's edges, left and right, well inside the camera's frame.
  const seen = (x, z) => [-1, 1].every(s => { const p = V3(x + right.x * s * r, table, z + right.z * s * r).applyMatrix4(ex.group.matrixWorld).project(camera); return Math.abs(p.x) < 0.82 && p.y > -0.7 && p.y < 0.75 && p.z < 1; });
  // Best to the right of the board, halfway back: nearer the camera a throw looks outsized.
  const cand = grid.map(([x, z]) => [u(x, z), v(x, z), x, z]).filter(([a, b, x, z]) => b < 0.25 && a > minU + r + 0.05 && a < maxU - r - 0.05 && b > minV + r + 0.05 && b < maxV - r - 0.05 && seen(x, z))
    .map(([a, b, x, z]) => [Math.abs(a - 0.4) + 1.5 * Math.abs(b - 0.02), x, z]).sort((a, b) => a[0] - b[0]);
  for (const [want, on] of [[table, top], [y0, null]]) {
    const at = (x, z) => { const c = cell(x, z); return c >= 0 && !isNaN(H[c]) && Math.abs(H[c] - want) < 0.002 && (!on || MET[c] === on); };
    // Clear: the same surface at the middle and all over the spot, a little beyond its edge.
    const clear = (x, z) => { for (let dx = -r - 0.02; dx <= r + 0.02 + 1e-6; dx += STEP) for (let dz = -r - 0.02; dz <= r + 0.02 + 1e-6; dz += STEP) if (dx * dx + dz * dz <= (r + 0.02) * (r + 0.02) && !at(x + dx, z + dz)) return false; return true; };
    const found = cand.find(([, x, z]) => clear(x, z));
    if (found) return { x: found[1], z: found[2], y: want, r, n };
  }
  const at = right.clone().multiplyScalar(0.35);
  return { x: at.x, z: at.z, y: table, r, n };
}
/* What each table throws, and how it is drawn. kit(g, r) gives the pieces for a throw r ({ faces }): mesh maker,
 * shape, size and the wanted result for each. Tables with their own dice (Hazard, Zohn Ahl) lend them
 * (P.throwMeshes) and say where they fall (P.throwZone). */
const TH_STICK = { senet: ['#efe4c8', '#2a1d14'], yut: ['#e8d8b0', '#5a3a1c'], tab: ['#d9c78f', '#3e5a2a'], hounds: ['#e6d3a8', '#3a2414'] };
function thStick(light, dark, len = 0.1) {
  const top = new THREE.MeshStandardMaterial({ color: new THREE.Color(light), roughness: 0.6 }), side = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark), roughness: 0.7 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.007, len), [side, side, top, side, side, side]); m.userData.size = [0.016, 0.007, len]; return m;
}
function thCowrie() { // a cowrie shell: a pale dome, its mouth (a dark slit) on the side that counts
  const g = new THREE.Group(), shell = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.35 }));
  shell.scale.set(0.011, 0.006, 0.016); g.add(shell);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.0024, 0.0012, 0.022), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.8 })); slit.position.y = 0.0055; g.add(slit);
  g.userData.size = [0.022, 0.012, 0.032]; return g;
}
function thBean() { // a black bean, a white dot burned into one side
  const g = new THREE.Group(), bean = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: 0x1d140c, roughness: 0.4 }));
  bean.scale.set(0.011, 0.006, 0.017); g.add(bean);
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.001, 12), new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.6 })); dot.position.y = 0.0058; g.add(dot);
  g.userData.size = [0.022, 0.012, 0.034]; return g;
}
function thPyramid() { // Ur's die: a dark pyramid, two of its four tips inlaid
  const e = 0.044, s = e * 0.612, v = TH_TETRA.map(c => c.clone().multiplyScalar(s)), idx = [0, 1, 2, 0, 3, 1, 0, 2, 3, 1, 3, 2], pos = [];
  for (const i of idx) pos.push(v[i].x, v[i].y, v[i].z);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.5, flatShading: true })));
  for (const i of [0, 1]) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf6c45a, roughness: 0.4, metalness: 0.3 })); dot.position.copy(v[i]).multiplyScalar(0.86); g.add(dot); }
  g.userData.size = [e, e, e]; return g;
}
function thKit(g, r) {
  const P = play.P;
  if (P.throwMeshes) return P.throwMeshes(r);
  const n = r.faces.length, id = g.id;
  if (g.pipDice) return r.faces.map((f, i) => ({ make: () => { const m = cubeDie(0.03, id === 'xii' ? '#e9dcc0' : '#efe6d2', '#2a1a10'); m.userData.size = [0.03, 0.03, 0.03]; return m; }, shape: 'cube', want: TH_PIP[f] }));
  if (id === 'ur') return r.faces.map(f => ({ make: thPyramid, shape: 'tetra', want: !!f }));
  if (id === 'pachisi') return r.faces.map(f => ({ make: thCowrie, shape: 'slab', want: !!f }));
  if (id === 'patolli') return r.faces.map(f => ({ make: thBean, shape: 'slab', want: !!f }));
  const [light, dark] = TH_STICK[id] || TH_STICK.senet;
  return Array.from({ length: n }, (_, i) => ({ make: () => thStick(light, dark, id === 'yut' ? 0.12 : 0.1), shape: 'slab', want: !!r.faces[i] }));
}
// The pieces thrown at the table now, kept from throw to throw, and where they fall.
const TH = { ex: null, meshes: [], zone: null };
function thClear() { TH.meshes.forEach(m => m.parent && m.parent.remove(m)); TH.meshes = []; TH.ex = null; TH.zone = null; }
async function throwOnTable(g, r) {
  const ex = play.ex; if (!ex || !r || !r.faces) return true;
  if (g.id === 'mansion' || g.id === 'lifegame') return thSpinTop(g, r);
  const kit = thKit(g, r);
  if (TH.ex !== ex) { thClear(); TH.ex = ex; }
  // The same pieces each throw, as many as the throw needs.
  const own = !!play.P.throwMeshes;
  if (!own) { while (TH.meshes.length < kit.length) { const m = kit[TH.meshes.length].make(); ex.group.add(m); TH.meshes.push(m); } TH.meshes.forEach((m, i) => { m.visible = i < kit.length; }); }
  const meshes = own ? kit.map(k => k.mesh) : TH.meshes.slice(0, kit.length);
  // The landing spot: room for the longest piece to lie any way round.
  if (!TH.zone) { const long = Math.max(...kit.map((k, i) => Math.max(...(k.size || meshes[i].userData.size)))); TH.zone = play.P.throwZone ? play.P.throwZone() : thZone(ex, g, Math.max(0.11, long * 1.05)); }
  const near = play.online ? play.cur === ME() : !(play.seats ? play.seats[play.cur] === 'scribe' : play.cur === 1);
  return thThrow(kit.map((k, i) => ({ mesh: meshes[i], shape: k.shape, size: k.size || meshes[i].userData.size, want: k.want })), TH.zone, near);
}
/* The teetotum of the Mansion of Happiness and the Game of Life: a six-sided top, spun on its point. It spins,
 * slows, wobbles and falls on one of its six edges, and the number by that edge is the throw. Number k lies on
 * the top at the local angle TH_TOP_ANG(k). */
const TH_TOP_ANG = k => (k - 1) * TAU / 6 + TAU / 12;
const thAngleOf = v => Math.atan2(-v.z, v.x); // the turn about the upright that brings +x to v
function thTop() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0xd8c49a, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 6), wood); body.rotation.y = TAU / 12; g.add(body);
  for (let k = 1; k <= 6; k++) {
    const a = TH_TOP_ANG(k), m = new THREE.Mesh(new THREE.PlaneGeometry(0.011, 0.011), new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, map: tex(64, 64, (c, w) => { c.fillStyle = '#2a1a10'; c.font = 'bold 46px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k), w / 2, w / 2 + 3); }) }));
    m.position.set(Math.cos(a) * 0.017, 0.0042, Math.sin(a) * 0.017); m.rotation.set(-Math.PI / 2, 0, thAngleOf(V3(Math.cos(a), 0, Math.sin(a))) - Math.PI / 2); g.add(m);
  }
  const dark = new THREE.MeshStandardMaterial({ color: 0x6a4422, roughness: 0.5 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.026, 8), dark); stem.position.y = 0.017; g.add(stem);
  const point = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.012, 8), dark); point.rotation.x = Math.PI; point.position.y = -0.01; g.add(point);
  return g;
}
async function thSpinTop(g, r) {
  const ex = play.ex, tok = play.token, n = r.faces[0];
  if (TH.ex !== ex) { thClear(); TH.ex = ex; }
  if (!TH.zone) TH.zone = thZone(ex, g, 0.08);
  if (!TH.meshes.length) { const m = thTop(); ex.group.add(m); TH.meshes.push(m); }
  const top = TH.meshes[0], z = TH.zone, at = V3(z.x, z.y + 0.016, z.z), T = reduceMotion ? 0 : 2.4;
  // It falls toward fall; spun so that, as it stops, number n faces that way: psi(T) brings n's direction to fall.
  const fallA = Math.random() * TAU, fall = V3(Math.cos(fallA), 0, Math.sin(fallA)), nA = TH_TOP_ANG(n);
  const psiT = thAngleOf(fall) - thAngleOf(V3(Math.cos(nA), 0, Math.sin(nA))), w0 = 38, psi = t => psiT - w0 * (T - t) * (T - t) / (2 * Math.max(T, 1e-3));
  const tilt = 0.52;
  const pose = t => {
    const k = T ? t / T : 1, lean = k < 0.75 ? 0.04 * k : 0.03 + (tilt - 0.03) * Math.pow((k - 0.75) / 0.25, 2);
    const wobA = fallA + (1 - k) * 9, wob = V3(Math.cos(wobA), 0, Math.sin(wobA)), axis = TH_UP.clone().cross(wob).normalize();
    top.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(axis, lean).multiply(new THREE.Quaternion().setFromAxisAngle(TH_UP, psi(T * k))));
    top.position.copy(at).addScaledVector(wob, lean * 0.012); top.position.y = at.y - lean * 0.013;
  };
  top.visible = true;
  if (T) await tween(T, t => { if (tok === play.token) pose(t * T); });
  if (tok !== play.token) return false;
  pose(T);
  return true;
}
