/*
 * Librarium Archives: the 3D hall, exhibits, camera and play table.
 * Needs three.js r128 (global THREE) and js/rules.js (global LibrariumRules).
 */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const wait = ms => new Promise(r => setTimeout(r, reduceMotion ? ms * 0.5 : ms));

/* ------------------------------------------------------------------ host
 * The Archives fill the window on its own page, or a box when embedded in
 * another page (the WordPress plugin wraps it in .lm-embed). Settings come
 * from data attributes on #lm-app: data-start (an exhibit id to open on) and
 * data-shop (where the closing "Visit Librarium Games" link points). */
const root = $('#lm-app');
if (!root) return; // no Archives markup on this page
const embedded = !!root.closest('.lm-embed');
const hostSize = () => ({ w: root.clientWidth || window.innerWidth, h: root.clientHeight || window.innerHeight });
const narrowHost = () => (root.clientWidth || window.innerWidth) <= 720;

// Touch and zoom state (the handlers live in the input section).
const joyEl = $('#lm-joy');
const joy = { id: null, x: 0, y: 0 };
let touchUI = coarse;                       // show touch controls; turns on at the first touch too
const view = { zoom: 1, zoomTo: 1, panX: 0, panY: 0 };

/* ------------------------------------------------------------------ renderer */
const canvas = $('#lm-scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.4 : 1.75));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0807);
scene.fog = new THREE.FogExp2(0x0a0807, 0.042);
const camera = new THREE.PerspectiveCamera(58, 1, 0.03, 60); // the fog is total by 60 m
camera.rotation.order = 'YXZ';

function resize() {
  const { w, h } = hostSize();
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect < 0.8 ? 72 : 58;
  camera.updateProjectionMatrix();
  if (mode === 'play' && play.ex) flyToPlay(play.ex, 0.4);
  updateJoy();
}

/* ------------------------------------------------------------- textures */
// Drawn TEX_SCALE times larger than asked, on the same w by h grid: 1 in the hall, more for print and play.
let TEX_SCALE = 1;
function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = Math.round(w * TEX_SCALE); c.height = Math.round(h * TEX_SCALE);
  const g = c.getContext('2d'); if (TEX_SCALE !== 1) g.scale(TEX_SCALE, TEX_SCALE); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding; t.anisotropy = MAX_ANISO;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function speckle(g, w, h, n, colors, rMax = 1.6) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(Math.random() * colors.length) | 0];
    g.globalAlpha = rand(0.05, 0.22);
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rand(0.4, rMax), 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
const floorTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#17110d'; g.fillRect(0, 0, w, h);
  const rows = 4; let y = 0;
  for (let r = 0; r < rows; r++) {
    const rh = h / rows; let x = r % 2 ? -w / 6 : 0;
    while (x < w) {
      const sw = rand(w / 3.2, w / 2.2);
      const v = rand(36, 52) | 0;
      g.fillStyle = `rgb(${v + 6},${v},${v - 6})`;
      g.fillRect(x + 3, y + 3, sw - 6, rh - 6);
      x += sw;
    }
    y += rh;
  }
  speckle(g, w, h, 5000, ['#000', '#5a4c40', '#2a2018'], 2.2);
}, [5, 24]);
const stoneTex = () => tex(256, 256, (g, w, h) => {
  g.fillStyle = '#4a4036'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 3000, ['#2b241e', '#6b5e50', '#3a3129'], 1.8);
});
const runnerTex = () => tex(256, 1024, (g, w, h) => {
  g.fillStyle = '#3a1410'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a0742c'; g.lineWidth = 6; g.strokeRect(14, -10, w - 28, h + 20);
  g.strokeStyle = '#1a0806'; g.lineWidth = 10; g.strokeRect(30, -10, w - 60, h + 20);
  for (let y = 60; y < h; y += 128) {
    g.save(); g.translate(w / 2, y); g.rotate(Math.PI / 4);
    g.strokeStyle = '#8a5a26'; g.lineWidth = 4; g.strokeRect(-26, -26, 52, 52);
    g.fillStyle = '#5c1f16'; g.fillRect(-14, -14, 28, 28); g.restore();
  }
  speckle(g, w, h, 4000, ['#000', '#6a2a1e'], 1.4);
}, [1, 8]);

/* -------------------------------------------------------------- materials */
const MAT = {
  floor: new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.85, metalness: 0 }),
  wall: new THREE.MeshLambertMaterial({ color: 0x140e0a }),
  wood: new THREE.MeshLambertMaterial({ color: 0x2e1d12 }),
  woodDark: new THREE.MeshLambertMaterial({ color: 0x1b120c }),
  stone: new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.95, color: 0xb8a894 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xb98a30, metalness: 0.85, roughness: 0.35 }),
  ceiling: new THREE.MeshLambertMaterial({ color: 0x0c0907 }),
  runner: new THREE.MeshLambertMaterial({ map: runnerTex() }),
  hit: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, visible: false }), // never drawn: the raycaster still finds it
};

/* ------------------------------------------------------------- merging
 * Draw calls are the hall's main cost: every visible mesh is one, and the hall had well over a thousand in
 * view at the entrance. Static meshes that share a look are merged into one mesh per look (the threejs-
 * performance skill's "merge static geometry, per cluster"): each exhibit separately, so frustum culling
 * still works exhibit by exhibit, and the hall's own shelves and sconces in short stretches of the hall.
 *
 * Only what nothing can reach again is merged. Inside an exhibit that means every mesh except those the
 * build keeps a handle on in group.userData (pits, pegs, the board and so on, with all they contain), cards
 * (which carry a face the Pack switch repaints) and anything with userData of its own, transparent meshes,
 * meshes with an array of materials, and meshes with a custom onBeforeRender. The display set (hidden while a game is
 * played) is merged separately, and the display list is replaced by the merged meshes. A merged mesh gets a
 * copy of the material, so a piece that shares the original and glows when selectable never lights it up.
 * ?nomerge in the address turns all this off, to compare. */
const MERGE_OFF = /[?&]nomerge\b/.test(location.search);
const mergeStats = { meshes: 0, merged: 0 };
const ownRender = THREE.Object3D.prototype.onBeforeRender;

// The look of a material, as a key: meshes with the same key can share one merged mesh.
function matKey(m) {
  const c = x => (x ? x.getHexString() : '');
  return [m.type, c(m.color), c(m.emissive), m.roughness, m.metalness, m.opacity, m.side, m.vertexColors, m.flatShading, m.emissiveIntensity,
    m.map && m.map.uuid, m.normalMap && m.normalMap.uuid, m.roughnessMap && m.roughnessMap.uuid, m.emissiveMap && m.emissiveMap.uuid, m.alphaMap && m.alphaMap.uuid,
    m.depthWrite, m.depthTest, m.blending, m.fog, m.wireframe, m.alphaTest, m.polygonOffset].join('|');
}
const mergedMats = new Map();
function mergedMat(m) { const k = matKey(m); if (!mergedMats.has(k)) mergedMats.set(k, m.clone()); return mergedMats.get(k); }

// One geometry from many, each placed by its matrix (relative to where the merged mesh will sit).
function bakeGeometries(parts) {
  const names = Object.keys(parts[0].geo.attributes);
  let nv = 0, ni = 0;
  for (const p of parts) { const n = p.geo.attributes.position.count; nv += n; ni += p.geo.index ? p.geo.index.count : n; }
  const out = new THREE.BufferGeometry(), arrays = {};
  for (const a of names) arrays[a] = new Float32Array(nv * parts[0].geo.attributes[a].itemSize);
  const index = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const nm = new THREE.Matrix3();
  let vo = 0, io = 0;
  // Plain arithmetic on the arrays: this runs over every vertex of the hall while it loads.
  for (const p of parts) {
    const g = p.geo, n = g.attributes.position.count, flip = p.matrix.determinant() < 0, e = p.matrix.elements;
    const q = nm.getNormalMatrix(p.matrix).elements;
    for (const a of names) {
      const s = g.attributes[a].array, size = g.attributes[a].itemSize, dst = arrays[a];
      if (a === 'position') for (let i = 0, j = vo * 3; i < n * 3; i += 3, j += 3) {
        const x = s[i], y = s[i + 1], z = s[i + 2];
        dst[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; dst[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; dst[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      } else if (a === 'normal') for (let i = 0, j = vo * 3; i < n * 3; i += 3, j += 3) {
        const x = s[i], y = s[i + 1], z = s[i + 2];
        const nx = q[0] * x + q[3] * y + q[6] * z, ny = q[1] * x + q[4] * y + q[7] * z, nz = q[2] * x + q[5] * y + q[8] * z, l = Math.hypot(nx, ny, nz) || 1;
        dst[j] = nx / l; dst[j + 1] = ny / l; dst[j + 2] = nz / l;
      } else dst.set(s.subarray(0, n * size), vo * size);
    }
    const ix = g.index && g.index.array, tri = ix ? ix.length : n;
    for (let i = 0; i < tri; i += 3) {
      // A mirrored placement turns the triangles inside out; swap two corners to put them right.
      const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2;
      index[io + i] = vo + a; index[io + i + 1] = vo + (flip ? c : b); index[io + i + 2] = vo + (flip ? b : c);
    }
    vo += n; io += tri;
  }
  for (const a of names) out.setAttribute(a, new THREE.BufferAttribute(arrays[a], parts[0].geo.attributes[a].itemSize));
  out.setIndex(new THREE.BufferAttribute(index, 1));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}

// Everything reachable from a value (an object, array or Map), for the meshes a build keeps a handle on.
function reachable(value, into, seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return into;
  seen.add(value);
  if (value.isObject3D) { value.traverse(o => into.add(o)); return into; }
  if (value instanceof Map) value.forEach(x => reachable(x, into, seen));
  else if (Array.isArray(value)) value.forEach(x => reachable(x, into, seen));
  else if (Object.getPrototypeOf(value) === Object.prototype) Object.values(value).forEach(x => reachable(x, into, seen));
  return into;
}

/* Merge the static meshes under root. opts.protect: objects (with all they contain) to leave alone;
 * opts.display: a display list to merge separately and rewrite; opts.only(obj): for the hall, which of
 * root's children to look inside; opts.cell(worldPos): a key that splits merging into stretches. */
function mergeStatic(root, opts = {}) {
  if (MERGE_OFF) return opts.display;
  root.updateMatrixWorld(true);
  const keep = new Set(); (opts.protect || []).forEach(o => reachable(o, keep));
  const shown = new Set(); (opts.display || []).forEach(o => o && o.isObject3D && o.traverse(x => shown.add(x)));
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), buckets = new Map(), wp = new THREE.Vector3();
  const visit = (o, top) => {
    if (keep.has(o) || !o.visible) return;
    for (const c of o.children.slice()) visit(c, top);
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.material.visible || o.material.transparent) return;
    if (Object.keys(o.userData).length || o.onBeforeRender !== ownRender || o.renderOrder || o.morphTargetInfluences) return;
    const g = o.geometry; if (!g || !g.isBufferGeometry || !g.attributes.position) return; // groups are ignored with a single material, as here
    if (Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute || a.normalized)) return;
    mergeStats.meshes++;
    const cell = opts.cell ? opts.cell(o.getWorldPosition(wp)) : '';
    const key = [shown.has(o) ? 'D' : 'S', cell, matKey(o.material), Object.keys(g.attributes).sort().join(','), o.castShadow, o.receiveShadow, o.frustumCulled].join('#');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(o);
  };
  for (const c of root.children.slice()) if (!opts.only || opts.only(c)) visit(c);
  const newDisplay = (opts.display || []).slice();
  for (const [key, ms] of buckets) {
    if (ms.length < 2) continue;
    // Attribute order and item sizes must agree to share buffers.
    const sig = m => Object.keys(m.geometry.attributes).sort().map(a => a + m.geometry.attributes[a].itemSize).join(',');
    const s0 = sig(ms[0]), same = ms.filter(m => sig(m) === s0); if (same.length < 2) continue;
    const parts = same.map(m => ({ geo: m.geometry, matrix: new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld) }));
    const merged = new THREE.Mesh(bakeGeometries(parts), mergedMat(same[0].material));
    merged.castShadow = same[0].castShadow; merged.receiveShadow = same[0].receiveShadow; merged.frustumCulled = same[0].frustumCulled;
    merged.matrixAutoUpdate = false; merged.updateMatrix();
    root.add(merged); merged.updateMatrixWorld(true);
    same.forEach(m => m.parent.remove(m));
    mergeStats.merged += same.length - 1;
    if (key[0] === 'D') {
      for (let i = newDisplay.length - 1; i >= 0; i--) if (same.includes(newDisplay[i])) newDisplay.splice(i, 1);
      newDisplay.push(merged);
    }
  }
  return newDisplay;
}

// An exhibit, once built: protect what its build keeps handles on, merge the rest.
function mergeExhibit(s) {
  const ud = s.group.userData, protect = [];
  for (const [k, v] of Object.entries(ud)) if (k !== 'display') protect.push(v);
  const display = mergeStatic(s.group, { protect, display: ud.display });
  if (ud.display) ud.display = display;
}
/* ------------------------------------------------------------------ hall
 * One long gallery split into wings by open arches: Wing I runs from the
 * entrance to z = -41, Wing II to z = -86, Wing III to the closed arch at
 * the far end. */
// zFar and the dividers between wings are worked out from the exhibits by layoutHall().
const HALL = { half: 5, zNear: 4, zFar: -221, h: 5, dividers: [] };
const LAYOUT = { first: 12, step: 5.5, toArch: 10.5, afterArch: 7 };
/* Exhibits stand in STOPS order down the hall, alternating sides LAYOUT.step
 * apart. Each wing's arch comes LAYOUT.toArch after its last exhibit, and the
 * next wing starts LAYOUT.afterArch beyond it, so adding a game is one entry. */
function layoutHall() {
  let z = HALL.zNear - LAYOUT.first + LAYOUT.step, wing = 1, k = 0;
  HALL.dividers = [];
  for (const s of STOPS) {
    if (!s.build) continue;
    if (s.wing !== wing) {
      const arch = z - LAYOUT.toArch;
      for (let w = wing; w < s.wing; w++) HALL.dividers.push(arch);
      z = arch - LAYOUT.afterArch + LAYOUT.step; wing = s.wing; k = 0;
    }
    z -= LAYOUT.step; s.z = z; s.side = k++ % 2 ? 1 : -1;
  }
  HALL.zFar = z - LAYOUT.toArch;
}
let floorMesh = null;
const wingOf = z => HALL.dividers.filter(d => z < d).length; // 0-based wing index
function buildHall() {
  const len = HALL.zNear - HALL.zFar, midZ = (HALL.zNear + HALL.zFar) / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.half * 2, len), MAT.floor);
  floor.rotation.x = -Math.PI / 2; floor.position.z = midZ; scene.add(floor); floorMesh = floor;
  MAT.runner.map.repeat.set(1, 8 * len / 45);
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(1.6, len - 6), MAT.runner);
  runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.005, midZ - 1); scene.add(runner);
  MAT.floor.map.repeat.set(5, 24 * len / 45);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALL.half * 2, len), MAT.ceiling);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, HALL.h, midZ); scene.add(ceil);
  for (let z = HALL.zNear - 1; z > HALL.zFar; z -= 3.2) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(HALL.half * 2, 0.28, 0.3), MAT.woodDark);
    beam.position.set(0, HALL.h - 0.14, z); scene.add(beam);
  }
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(len, HALL.h), MAT.wall);
    wall.rotation.y = -s * Math.PI / 2; wall.position.set(s * HALL.half, HALL.h / 2, midZ); scene.add(wall);
  }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(HALL.half * 2, HALL.h), MAT.wall);
  back.rotation.y = Math.PI; back.position.set(0, HALL.h / 2, HALL.zNear); scene.add(back);
  const end = new THREE.Mesh(new THREE.PlaneGeometry(HALL.half * 2, HALL.h), MAT.wall);
  end.position.set(0, HALL.h / 2, HALL.zFar); scene.add(end);
  buildShelves(len, midZ);
  buildDivider(HALL.dividers[0], 'Wing II', 'STRATEGY TAKES THE TABLE');
  buildDivider(HALL.dividers[1], 'Wing III', 'KINGS, CARDS AND COURTS');
  buildDivider(HALL.dividers[2], 'Wing IV', 'PRINTED BOARDS AND PARLOUR TABLES');
  buildDivider(HALL.dividers[3], 'Wing V', 'THE MODERN BOARD GAME');
  buildDivider(HALL.dividers[4], 'Wing VI', 'GAMES OF THE WORLD');
  buildEndArch();
  buildBanner(-2.6, 'The Dawn of Play', 'Wing I  ·  c. 3100 – 2000 BCE');
  buildBanner(HALL.dividers[0] - 3.6, 'Strategy Takes the Table', 'Wing II  ·  c. 500 BCE – 1000 CE');
  buildBanner(HALL.dividers[1] - 3.6, 'Kings, Cards and Courts', 'Wing III  ·  c. 480 – 1450 CE');
  buildBanner(HALL.dividers[2] - 3.6, 'Printed Boards and Parlour Tables', 'Wing IV  ·  c. 1300 – 1900 CE');
  buildBanner(HALL.dividers[3] - 3.6, 'The Modern Board Game', 'Wing V  ·  c. 1840 CE – today');
  buildBanner(HALL.dividers[4] - 3.6, 'Games of the World', 'Wing VI  ·  across the oceans');
}

function buildShelves(len, midZ) {
  const rows = [0.32, 0.98, 1.64, 2.3, 2.96, 3.62];
  const shelfGeo = new THREE.BoxGeometry(0.34, 0.035, len);
  const upGeo = new THREE.BoxGeometry(0.36, 4.0, 0.05);
  for (const s of [-1, 1]) {
    const x = s * (HALL.half - 0.17);
    for (const y of [...rows, 4.28]) {
      const sh = new THREE.Mesh(shelfGeo, MAT.wood); sh.position.set(x, y - 0.02, midZ); scene.add(sh);
    }
    for (let z = HALL.zNear; z >= HALL.zFar; z -= 1.6) {
      const up = new THREE.Mesh(upGeo, MAT.woodDark); up.position.set(x, 2.3, z); scene.add(up);
    }
  }
  const colors = ['#5a2a1c', '#3f1d16', '#2f3a2a', '#253042', '#6b4a2a', '#4a2f1d', '#7a5a2c', '#211b17', '#6e2f22', '#3d3324', '#542a33'].map(c => new THREE.Color(c));
  const buckets = HALL.dividers.concat([0]).map(() => ({ mats: [], cols: [] }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  for (const s of [-1, 1]) {
    for (const y of rows) {
      let z = HALL.zNear - 0.05;
      while (z > HALL.zFar + 0.05) {
        // Leave the divider walls clear of books.
        if (HALL.dividers.some(d => z < d + 0.3 && z > d - 0.3)) { z -= 0.05; continue; }
        const t = rand(0.03, 0.075), h = rand(0.34, 0.54), d = rand(0.19, 0.25);
        if (Math.random() < 0.035) { z -= rand(0.08, 0.3); continue; }
        const lean = Math.random() < 0.06 ? rand(-0.25, 0.25) : 0;
        p.set(s * (HALL.half - 0.05 - d / 2), y + h / 2 + 0.002, z - t / 2);
        e.set(lean, 0, 0); q.setFromEuler(e); sc.set(d, h, t);
        m4.compose(p, q, sc);
        const bk = buckets[wingOf(z)];
        bk.mats.push(m4.clone());
        bk.cols.push(colors[(Math.random() * colors.length) | 0].clone().multiplyScalar(rand(0.7, 1.15)));
        z -= t + 0.002;
      }
    }
  }
  // One instanced mesh per wing, each with a bounding sphere around its own
  // stretch of shelves, so wings out of view are skipped entirely.
  const bookMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const edges = [HALL.zNear, ...HALL.dividers, HALL.zFar];
  buckets.forEach((bk, w) => {
    if (!bk.mats.length) return;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const half = (edges[w] - edges[w + 1]) / 2;
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2.2, (edges[w] + edges[w + 1]) / 2), Math.hypot(half, HALL.half, 2.5) + 0.5);
    const books = new THREE.InstancedMesh(geo, bookMat, bk.mats.length);
    bk.mats.forEach((m, i) => { books.setMatrixAt(i, m); books.setColorAt(i, bk.cols[i]); });
    books.instanceMatrix.needsUpdate = true; books.instanceColor.needsUpdate = true;
    books.frustumCulled = true; // three.js leaves instanced meshes unculled; without this every wing's books were drawn every frame
    scene.add(books);
  });
}

function archFrame(z) {
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.09, 8, 40, Math.PI), MAT.stone);
  frame.position.set(0, 3.2, z); scene.add(frame);
  for (const s of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 0.2), MAT.stone);
    col.position.set(s * 1.3, 1.6, z); scene.add(col);
  }
}
function signTex(title, sub) {
  return tex(720, 180, (g, w, h) => {
    g.fillStyle = '#1a120c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a3782c'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#e8c27a'; g.textAlign = 'center';
    g.font = '54px "Almendra SC", serif'; g.fillText(title, w / 2, 90, w - 40);
    g.font = '28px "Montserrat", sans-serif'; g.fillStyle = '#a8977a'; g.fillText(sub, w / 2, 140);
  });
}
// An open arch between two wings.
function buildDivider(z, title, sub) {
  const wallMat = MAT.woodDark;
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(3.5, HALL.h, 0.4), wallMat);
    w.position.set(s * 3.25, HALL.h / 2, z); scene.add(w);
  }
  const shape = new THREE.Shape();
  shape.moveTo(-1.5, 3.2); shape.lineTo(1.5, 3.2); shape.lineTo(1.5, HALL.h); shape.lineTo(-1.5, HALL.h); shape.lineTo(-1.5, 3.2);
  const hole = new THREE.Path();
  hole.moveTo(1.3, 3.2); hole.absarc(0, 3.2, 1.3, 0, Math.PI, false); hole.lineTo(1.3, 3.2);
  shape.holes.push(hole);
  const span = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false, curveSegments: 24 }), wallMat);
  span.position.z = z - 0.2; scene.add(span);
  archFrame(z + 0.22); archFrame(z - 0.22);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: signTex(title, sub) }));
  sign.position.set(0, 4.62, z + 0.21); scene.add(sign);
}
// The closed arch at the far end, waiting for the next wing.
function buildEndArch() {
  const z = HALL.zFar + 0.02;
  const recess = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshBasicMaterial({ color: 0x050403 }));
  recess.position.set(0, 1.6, z); scene.add(recess);
  const top = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32, 0, Math.PI), recess.material);
  top.position.set(0, 3.2, z); scene.add(top);
  archFrame(z + 0.05);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 8), new THREE.MeshLambertMaterial({ color: 0x6a1a12 }));
  rope.rotation.z = Math.PI / 2; rope.position.set(0, 0.95, z + 0.6); scene.add(rope);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: signTex('Librarium Games', 'DIFFERENT FABLES FOR DIFFERENT TABLES') }));
  sign.position.set(0, 1.55, z + 0.3); scene.add(sign);
}

function buildBanner(z, title, sub) {
  const t = tex(1400, 300, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a0f0b'); gr.addColorStop(1, '#170806');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c38a2a'; g.lineWidth = 5; g.strokeRect(18, 18, w - 36, h - 36);
    g.lineWidth = 1.5; g.strokeRect(30, 30, w - 60, h - 60);
    g.fillStyle = '#f6a01a'; g.textAlign = 'center';
    g.font = '112px "Almendra SC", serif'; g.fillText(title, w / 2, 160, w - 90);
    g.fillStyle = '#d9c7a2'; g.font = '40px "Almendra SC", serif';
    g.fillText(sub, w / 2, 232);
  });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.2), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  banner.position.set(0, 3.75, z); scene.add(banner);
  for (const s of [-1, 1]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 4), MAT.brass);
    chain.position.set(s * 2.5, 4.68, z); scene.add(chain);
  }
}

/* --------------------------------------------------------------- lights
 * The hall has dozens of candles and spotlights, but the renderer only
 * gets a small, fixed pool of real lights. Each pool light follows one of
 * the nearest sources, so the shader never recompiles as you walk. */
scene.add(new THREE.HemisphereLight(0x5a4535, 0x0b0806, 0.55));
scene.add(new THREE.AmbientLight(0x2a1d14, 0.45));
const glowTex = tex(64, 64, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,220,160,.7)'); r.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const candles = [];      // { pos, lightPos, flame, halo, seed }
const spotSources = [];  // { pos, lightPos }
const POOL = { point: [], spot: [] };
function addCandle(x, z) {
  const s = Math.sign(x);
  const g = new THREE.Group(); g.position.set(x, 2.15, z);
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.1), MAT.brass); bracket.position.x = -s * 0.08; g.add(bracket);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.025, 16), MAT.brass); dish.position.set(-s * 0.2, 0.02, 0); g.add(dish);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.2, 12), new THREE.MeshLambertMaterial({ color: 0xe8dcc0, emissive: 0x3a2410 })); wax.position.set(-s * 0.2, 0.13, 0); g.add(wax);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb060, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  flame.scale.set(0.16, 0.26, 1); flame.position.set(-s * 0.2, 0.3, 0); g.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff7a2a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }));
  halo.scale.set(0.9, 0.9, 1); halo.position.copy(flame.position); g.add(halo);
  scene.add(g);
  candles.push({ pos: new THREE.Vector3(x - s * 0.2, 2.45, z), lightPos: new THREE.Vector3(x - s * 0.35, 2.5, z), flame, halo, seed: Math.random() * 100 });
}
// The table lamp: when you sit at a game, a warm light comes up over that board and the
// hall's own lights ease back, so pieces and move marks read clearly. It is always in the
// scene (at nought when you are walking), so sitting down never recompiles a shader.
const lamp = { light: null, k: 0, at: null };
function buildLightPools() {
  lamp.light = new THREE.SpotLight(0xfff0d8, 0, 4.2, 0.62, 0.55, 1.1);
  scene.add(lamp.light); scene.add(lamp.light.target);
  const nP = coarse ? 3 : 5, nS = coarse ? 3 : 4;
  for (let i = 0; i < nP; i++) { const l = new THREE.PointLight(0xff9a4a, 0, 9, 1.6); scene.add(l); POOL.point.push({ light: l, src: null }); }
  for (let i = 0; i < nS; i++) { const l = new THREE.SpotLight(0xffdcae, 0, 7.5, 0.5, 0.65, 1.3); scene.add(l); scene.add(l.target); POOL.spot.push({ light: l, src: null }); }
}
function assignPool(pool, sources, at) {
  const ranked = sources.map(s => ({ s, d: s.pos.distanceTo(at) })).sort((a, b) => a.d - b.d).slice(0, pool.length);
  const want = new Set(ranked.map(r => r.s));
  pool.forEach(slot => { if (slot.src && !want.has(slot.src)) slot.src = null; });
  for (const r of ranked) {
    if (pool.some(sl => sl.src === r.s)) continue;
    const free = pool.find(sl => !sl.src);
    if (!free) break;
    free.src = r.s; free.light.position.copy(r.s.lightPos);
    if (free.light.target) { free.light.target.position.copy(r.s.pos); free.light.target.updateMatrixWorld(); }
  }
}
const fade = d => Math.max(0, Math.min(1, (22 - d) / 8));
let poolClock = 0;
function aimLamp(group) {
  if (!lamp.light) return;
  lamp.light.position.copy(group.localToWorld(V3(0, TOP + 1.55, 0.35)));
  lamp.light.target.position.copy(group.localToWorld(V3(0, TOP, 0)));
  lamp.light.target.updateMatrixWorld();
}
function updateLights(dt, time) {
  const seated = mode === 'play' && play.ex;
  if (seated && lamp.at !== play.ex) { lamp.at = play.ex; lamp.k = 0; aimLamp(play.ex.group); }
  lamp.k = reduceMotion ? +!!seated : Math.max(0, Math.min(1, lamp.k + (seated ? dt : -dt) * 1.6));
  if (lamp.light) lamp.light.intensity = 0.8 * lamp.k;
  const hallDim = 1 - 0.35 * lamp.k;
  poolClock -= dt;
  if (poolClock <= 0) { poolClock = 0.25; assignPool(POOL.point, candles, cam.pos); assignPool(POOL.spot, spotSources, cam.pos); }
  for (const slot of POOL.point) {
    if (!slot.src) { slot.light.intensity = 0; continue; }
    const c = slot.src;
    const f = reduceMotion ? 0.9 : 0.82 + 0.1 * Math.sin(time * 11 + c.seed) + 0.08 * Math.sin(time * 23.7 + c.seed * 2);
    slot.light.intensity = 1.25 * f * fade(c.pos.distanceTo(cam.pos)) * hallDim;
  }
  for (const slot of POOL.spot) slot.light.intensity = slot.src ? 2.6 * fade(slot.src.pos.distanceTo(cam.pos)) * hallDim : 0;
  if (!reduceMotion) for (const c of candles) {
    const f = 0.82 + 0.1 * Math.sin(time * 11 + c.seed) + 0.08 * Math.sin(time * 23.7 + c.seed * 2);
    c.flame.scale.set(0.15 * f, 0.26 * (0.9 + 0.2 * f), 1); c.halo.material.opacity = 0.3 * f;
  }
}

/* ---------------------------------------------------------------- dust */
let dust;
function buildDust() {
  const n = coarse ? 320 : 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = rand(-4.5, 4.5); pos[i * 3 + 1] = rand(0.2, 4.6); pos[i * 3 + 2] = rand(HALL.zFar, HALL.zNear); }
  const seed = new Float32Array(n); for (let i = 0; i < n; i++) seed[i] = i;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  // The motes drift in the vertex shader, from a time uniform: nothing is moved or re-uploaded on the CPU each frame.
  const mat = new THREE.PointsMaterial({ map: glowTex, size: 0.035, color: 0xffd8a0, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  const uTime = { value: 0 };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = 'uniform float uTime;\nattribute float seed;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntransformed.x += sin(uTime * 0.15 + seed) * 0.25;\ntransformed.y += sin(uTime * 0.1 + seed * 1.7) * 0.3;');
  };
  dust = new THREE.Points(geo, mat);
  dust.userData.time = uTime;
  dust.frustumCulled = false; // the drift happens on the GPU, past the CPU's bounding sphere; the motes fill the hall anyway
  scene.add(dust);
}

/* ------------------------------------------------------------- exhibits */
function plaqueTex(title, date) {
  return tex(512, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c99a3e'); gr.addColorStop(0.5, '#a87a2a'); gr.addColorStop(1, '#8a6220');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(60,35,8,.8)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#2b1a06'; g.textAlign = 'center';
    g.font = '50px "Almendra SC", serif'; g.fillText(title, w / 2, 76, w - 40);
    g.font = '30px "Almendra SC", serif'; g.fillText(date, w / 2, 122, w - 40);
  });
}
function contactShadow(w, d) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 }));
  m.rotation.x = -Math.PI / 2; return m;
}
const shadowTex = tex(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const TOP = 1.0; // plinth top height
function makePlinth(ex) {
  const g = new THREE.Group();
  const side = ex.side;
  g.position.set(side * 2.55, 0, ex.z);
  g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; // local +z faces the aisle
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.3), MAT.stone); base.position.y = 0.06; g.add(base);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, TOP - 0.16, 1.15), MAT.stone); body.position.y = 0.12 + (TOP - 0.16) / 2; g.add(body);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 1.3), MAT.stone); cap.position.y = TOP - 0.025; g.add(cap);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.19), new THREE.MeshStandardMaterial({ map: plaqueTex(ex.short || ex.title, ex.date), metalness: 0.6, roughness: 0.4 }));
  plaque.position.set(0, 0.68, 0.578); g.add(plaque);
  const sh = contactShadow(2.6, 2.0); sh.position.y = 0.004; g.add(sh);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.7, 1.35), MAT.hit); hit.position.y = 0.85; g.add(hit);
  g.userData.hit = hit;
  scene.add(g);
  g.updateMatrixWorld(true);
  spotSources.push({ pos: g.localToWorld(new THREE.Vector3(0, TOP, 0)), lightPos: g.localToWorld(new THREE.Vector3(0, 3.9, 0.9)) });
  return g;
}

/* --- Royal Game of Ur board */
const UR_S = 0.17;
const urTiles = {};
function buildUrTextures() {
  const shell = '#eadcbc', lapis = '#24407e', red = '#a8392a', dark = '#1a1410';
  const base = (g, w) => { g.fillStyle = shell; g.fillRect(0, 0, w, w); speckle(g, w, w, 500, ['#b8a782', '#fff7e6'], 1.4); g.strokeStyle = 'rgba(40,25,10,.55)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, w - 6); };
  urTiles.rosette = tex(256, 256, (g, w) => {
    base(g, w); const c = w / 2;
    g.fillStyle = red; g.beginPath(); g.arc(c, c, 96, 0, TAU); g.fill();
    g.fillStyle = shell; g.beginPath(); g.arc(c, c, 84, 0, TAU); g.fill();
    for (let i = 0; i < 8; i++) { g.save(); g.translate(c, c); g.rotate(i * TAU / 8); g.fillStyle = lapis; g.beginPath(); g.ellipse(0, -44, 17, 36, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = red; g.beginPath(); g.arc(c, c, 18, 0, TAU); g.fill();
  });
  urTiles.eyes = tex(256, 256, (g, w) => {
    base(g, w);
    for (const [x, y] of [[70, 70], [186, 70], [70, 186], [186, 186], [128, 128]]) {
      g.fillStyle = dark; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill();
      g.fillStyle = shell; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill();
      g.fillStyle = lapis; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill();
    }
  });
  urTiles.five = tex(256, 256, (g, w) => {
    base(g, w);
    for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192], [128, 128]]) {
      g.fillStyle = red; g.beginPath(); g.arc(x, y, 26, 0, TAU); g.fill();
      g.fillStyle = lapis; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill();
    }
  });
  urTiles.grid = tex(256, 256, (g, w) => {
    base(g, w);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? lapis : red; g.beginPath(); g.arc(50 + i * 52, 50 + j * 52, 13, 0, TAU); g.fill(); }
  });
  urTiles.zig = tex(256, 256, (g, w) => {
    base(g, w); g.strokeStyle = lapis; g.lineWidth = 12;
    for (let r = 0; r < 4; r++) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(28 + i * 25, 52 + r * 50 + (i % 2 ? -14 : 14)); g.stroke(); }
  });
}
const UR_ROS = new Set(['0,0', '2,0', '1,3', '0,6', '2,6']);
function urCellX(c) { return (c - 3.5) * UR_S; }
function urCellZ(r) { return (r - 1) * UR_S; }
function buildUrBoard(group) {
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.7 });
  const y0 = TOP;
  const blocks = [[0, 3, 0, 2], [4, 5, 1, 1], [6, 7, 0, 2]];
  for (const [c0, c1, r0, r1] of blocks) {
    const w = (c1 - c0 + 1) * UR_S + 0.03, d = (r1 - r0 + 1) * UR_S + 0.03;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), boardMat);
    b.position.set((urCellX(c0) + urCellX(c1)) / 2, y0 + 0.025, (urCellZ(r0) + urCellZ(r1)) / 2); group.add(b);
  }
  const mid = ['eyes', 'five', 'grid', null, 'eyes', 'five', 'zig', 'eyes'];
  const outer = ['rosette', 'eyes', 'grid', 'five', null, null, 'rosette', 'grid'];
  const tileGeo = new THREE.BoxGeometry(UR_S * 0.93, 0.012, UR_S * 0.93);
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xcdbd99, roughness: 0.6 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
    if (r !== 1 && (c === 4 || c === 5)) continue;
    let k = UR_ROS.has(r + ',' + c) ? 'rosette' : (r === 1 ? mid[c] : outer[c]);
    if (r === 2 && k === 'eyes') k = 'zig';
    const top = new THREE.MeshStandardMaterial({ map: urTiles[k], roughness: 0.55 });
    const t = new THREE.Mesh(tileGeo, [sideMat, sideMat, top, sideMat, sideMat, sideMat]);
    t.position.set(urCellX(c), y0 + 0.056, urCellZ(r)); group.add(t);
  }
  return y0 + 0.062;
}
function urPieceTop(light) {
  return tex(128, 128, (g, w) => {
    g.fillStyle = light ? '#efe4c8' : '#1c2a52'; g.fillRect(0, 0, w, w);
    g.fillStyle = light ? '#24407e' : '#efe4c8';
    for (const [x, y] of [[64, 64], [64, 30], [64, 98], [30, 64], [98, 64]]) { g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); }
  });
}

/* --- Senet board */
const SE_S = 0.132;
function seCell(n) { const row = Math.floor((n - 1) / 10), idx = (n - 1) % 10; const col = row === 1 ? 9 - idx : idx; return { x: (col - 4.5) * SE_S, z: (row - 1) * SE_S }; }
function senetSquareTex(n) {
  return tex(160, 160, (g, w) => {
    g.fillStyle = '#e4d3ac'; g.fillRect(0, 0, w, w);
    speckle(g, w, w, 260, ['#b9a57c', '#fff4dc'], 1.2);
    g.strokeStyle = '#2a1a0c'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    const c = w / 2;
    if (n === 15) { // ankh
      g.beginPath(); g.ellipse(c, 52, 17, 24, 0, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(c, 76); g.lineTo(c, 128); g.moveTo(c - 30, 84); g.lineTo(c + 30, 84); g.stroke();
    } else if (n === 26) { // nefer: good, beautiful
      g.beginPath(); g.arc(c, 106, 24, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(c, 82); g.lineTo(c, 26); g.moveTo(c - 14, 40); g.lineTo(c + 14, 40); g.moveTo(c - 10, 54); g.lineTo(c + 10, 54); g.stroke();
    } else if (n === 27) { // water
      g.strokeStyle = '#1f4c86';
      for (let r = 0; r < 3; r++) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(26 + i * 13.5, 52 + r * 30 + (i % 2 ? -9 : 9)); g.stroke(); }
    } else if (n >= 28 && n <= 30) {
      const k = 31 - n;
      for (let i = 0; i < k; i++) { const x = c + (i - (k - 1) / 2) * 30; g.beginPath(); g.moveTo(x, 52); g.lineTo(x, 118); g.stroke(); }
      if (n === 30) { g.beginPath(); g.arc(c, 34, 12, 0, TAU); g.stroke(); }
    }
    g.fillStyle = 'rgba(60,40,20,.42)'; g.font = '22px "Montserrat", sans-serif'; g.textAlign = 'left'; g.fillText(String(n), 10, 28);
  });
}
function buildSenetBoard(group) {
  const ebony = new THREE.MeshStandardMaterial({ color: 0x17100b, roughness: 0.45, metalness: 0.05 });
  const w = 10 * SE_S + 0.07, d = 3 * SE_S + 0.07;
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, d), ebony); box.position.y = TOP + 0.055; group.add(box);
  const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.02), new THREE.MeshStandardMaterial({ color: 0xd8c6a0, roughness: 0.5 }));
  drawer.position.set(0.42, TOP + 0.055, d / 2 + 0.005); group.add(drawer);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), MAT.brass); knob.position.set(0.42, TOP + 0.055, d / 2 + 0.02); group.add(knob);
  const geo = new THREE.BoxGeometry(SE_S * 0.9, 0.008, SE_S * 0.9);
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xc9b68e });
  for (let n = 1; n <= 30; n++) {
    const { x, z } = seCell(n);
    const t = new THREE.Mesh(geo, [sideMat, sideMat, new THREE.MeshStandardMaterial({ map: senetSquareTex(n), roughness: 0.55 }), sideMat, sideMat, sideMat]);
    t.position.set(x, TOP + 0.112, z); group.add(t);
  }
  return TOP + 0.116;
}
function spoolGeo() { // Tutankhamun-style reel piece
  const pts = [[0, 0], [0.032, 0], [0.034, 0.008], [0.02, 0.018], [0.016, 0.036], [0.02, 0.054], [0.03, 0.062], [0.03, 0.068], [0, 0.068]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 24);
}
function coneGeo() {
  const pts = [[0, 0], [0.032, 0], [0.033, 0.01], [0.022, 0.03], [0.012, 0.062], [0.016, 0.07], [0.008, 0.08], [0, 0.082]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 24);
}

/* --- Mehen */
function buildMehen(group) {
  const lime = new THREE.MeshStandardMaterial({ color: 0xcfbf9c, roughness: 0.85 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.05, 64), lime); disc.position.y = TOP + 0.025; group.add(disc);
  const segMat = new THREE.MeshStandardMaterial({ color: 0xb59f74, roughness: 0.8 });
  const segMat2 = new THREE.MeshStandardMaterial({ color: 0x8f7a54, roughness: 0.8 });
  let th = 2.2, i = 0;
  while (true) {
    const r = 0.055 + 0.052 * (th / TAU);
    if (r > 0.47) break;
    const step = 0.045 / r;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.022, 0.034), i % 2 ? segMat : segMat2);
    seg.position.set(Math.cos(th) * r, TOP + 0.06, Math.sin(th) * r);
    seg.rotation.y = -th; group.add(seg);
    th += step; i++;
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), segMat2); head.scale.set(1.3, 0.5, 0.85); head.position.set(0, TOP + 0.07, 0); group.add(head);
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x111111 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), eyeM); e.position.set(0.035, TOP + 0.085, s * 0.022); group.add(e); }
  const lionMat = new THREE.MeshStandardMaterial({ color: 0xcaa25a, roughness: 0.5, metalness: 0.15 });
  const lionMat2 = new THREE.MeshStandardMaterial({ color: 0x6e7f8e, roughness: 0.5 });
  [[0.66, 0.26, lionMat], [0.74, 0.02, lionMat2], [0.66, -0.22, lionMat]].forEach(([x, z, m], k) => {
    const L = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), m); body.scale.set(1.5, 0.75, 0.75); body.position.y = 0.022; L.add(body);
    const mane = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), m); mane.position.set(0.042, 0.04, 0); L.add(mane);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), m); snout.position.set(0.062, 0.036, 0); L.add(snout);
    L.position.set(x, TOP, z); L.rotation.y = rand(-0.6, 0.6) + Math.PI / 2 * (k % 2 ? 1 : -1);
    group.add(L);
  });
  const marbleMats = [0xe9e2d0, 0x3b2a20, 0xb8432e].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3 }));
  for (let k = 0; k < 6; k++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), marbleMats[k % 3]);
    m.position.set(-0.7 + (k % 3) * 0.05, TOP + 0.016, 0.35 + Math.floor(k / 3) * 0.06); group.add(m);
  }
}

/* --- Başur Höyük pieces */
function buildTokens(group) {
  const velvet = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.75), new THREE.MeshLambertMaterial({ color: 0x2b0f0c }));
  velvet.position.y = TOP + 0.02; group.add(velvet);
  const colors = [0xb14a32, 0xe3d8c2, 0x2a2622, 0x6b7a5a, 0xc88f3c];
  const mats = colors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }));
  const items = [];
  for (let i = 0; i < 7; i++) items.push(['pyr', i]);
  for (let i = 0; i < 6; i++) items.push(['disc', i]);
  for (let i = 0; i < 4; i++) items.push(['ball', i]);
  for (let i = 0; i < 4; i++) items.push(['pig', i]);
  for (let i = 0; i < 3; i++) items.push(['dog', i]);
  items.forEach(([k, i], n) => {
    const m = mats[(n * 7 + i) % mats.length];
    let o;
    if (k === 'pyr') { o = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), m); o.position.y = 0.03; o.rotation.y = rand(0, 1); }
    else if (k === 'disc') { o = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.016, 18), m); o.position.y = 0.008; }
    else if (k === 'ball') { o = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 10), m); o.position.y = 0.02; }
    else {
      o = new THREE.Group();
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), m); b.scale.set(1.5, 0.9, 0.9); b.position.y = 0.02; o.add(b);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), m); h.position.set(0.034, 0.026, 0); o.add(h);
      if (k === 'dog') { const e = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 6), m); e.position.set(0.034, 0.045, 0); o.add(e); }
      o.rotation.y = rand(0, TAU);
    }
    const col = n % 6, row = Math.floor(n / 6);
    const holder = new THREE.Group(); holder.add(o);
    holder.position.set(-0.45 + col * 0.18 + rand(-0.03, 0.03), TOP + 0.04, -0.22 + row * 0.15 + rand(-0.02, 0.02));
    group.add(holder);
  });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.85), new THREE.MeshStandardMaterial({ color: 0x9fc4c8, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  glass.position.y = TOP + 0.25; group.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: 0xb98a30 }));
  edges.position.copy(glass.position); group.add(edges);
}

/* --- Hounds and Jackals */
// A hound or jackal pin: s < 0 the gold hounds (the visitor's), s > 0 the dark jackals.
const hjMats = { '-1': new THREE.MeshStandardMaterial({ color: 0xcaa24e, metalness: 0.5, roughness: 0.35 }), '1': new THREE.MeshStandardMaterial({ color: 0x2b211a, roughness: 0.45 }) };
function hjPin(s) {
  const m = hjMats[s].clone(), pin = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.12, 8), m); stick.position.y = 0.06; pin.add(stick);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), m); head.scale.set(1.5, 0.9, 0.9); head.position.set(0.006, 0.124, 0); pin.add(head);
  if (s < 0) { for (const e of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), m); ear.scale.set(0.6, 1.4, 0.6); ear.position.set(-0.004, 0.132, e * 0.008); pin.add(ear); } }
  else { for (const e of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.026, 6), m); ear.position.set(-0.004, 0.145, e * 0.006); pin.add(ear); } }
  pin.rotation.y = s < 0 ? 0 : Math.PI; pin.userData.mats = [m];
  return pin;
}
function buildHounds(group) {
  const ivory = new THREE.MeshStandardMaterial({ color: 0xe0d0aa, roughness: 0.55 });
  const ebony = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.5 });
  const W = 0.44, H = 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, 0); shape.lineTo(W / 2, 0); shape.lineTo(W / 2, H); shape.absarc(0, H, W / 2, 0, Math.PI, false); shape.lineTo(-W / 2, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  const board = new THREE.Mesh(geo, ivory);
  board.rotation.x = -Math.PI / 2; board.position.set(0, TOP, (H + W / 2) / 2); group.add(board);
  const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.03, 0.06), ebony); base.position.set(0, TOP + 0.015, (H + W / 2) / 2 + 0.01); group.add(base);
  const topY = TOP + 0.079;
  const hz = z => (H + W / 2) / 2 - z; // board-local y → group z
  const holeGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.004, 10);
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x1a120c });
  const holes = { '-1': [], '1': [] };
  for (const s of [-1, 1]) {
    const track = [];
    for (let i = 0; i < 18; i++) track.push([s * (W / 2 - 0.035), 0.04 + i * (H - 0.04) / 17]);
    for (let i = 1; i <= 11; i++) { const a = Math.PI / 2 - s * (Math.PI / 2) * (1 - i / 12); track.push([Math.cos(a) * (W / 2 - 0.035), H + Math.sin(a) * (W / 2 - 0.035)]); }
    track.forEach(([x, y], i) => {
      const h = new THREE.Mesh(i === 28 ? new THREE.CylinderGeometry(0.013, 0.013, 0.004, 14) : holeGeo, holeMat);
      h.position.set(x, topY, hz(y)); group.add(h); holes[s].push(V3(x, topY, hz(y)));
    });
    // The lines joining holes 6 and 20, and 8 and 10, and the "good" signs by holes 15 and 25.
    for (const [a, b] of [[5, 19], [7, 9]]) {
      const p = holes[s][a], q = holes[s][b], mid = p.clone().add(q).multiplyScalar(0.5), len = p.distanceTo(q);
      const bow = V3(-s * (a === 5 ? 0.07 : 0.03), 0, 0);
      const curve = new THREE.QuadraticBezierCurve3(p.clone().setY(topY + 0.001), mid.clone().add(bow).setY(topY + 0.001), q.clone().setY(topY + 0.001));
      const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0025, 6, false), holeMat); group.add(line); void len;
    }
    for (const k of [14, 24]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0025, 6, 18), new THREE.MeshStandardMaterial({ color: 0xc9962e, metalness: 0.4, roughness: 0.4 })); ring.rotation.x = -Math.PI / 2; ring.position.copy(holes[s][k]).add(V3(-s * 0.024, 0.001, 0)); group.add(ring); }
  }
  group.userData.holes = holes;
  const palmM = new THREE.MeshStandardMaterial({ color: 0x5a3a1c, roughness: 0.6 });
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.36), palmM); trunk.position.set(0, topY, hz(0.26)); group.add(trunk);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.42;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 6), new THREE.MeshStandardMaterial({ color: 0x3d5a32, roughness: 0.6 }));
    leaf.scale.set(1, 0.06, 0.28); leaf.rotation.y = -a; leaf.position.set(Math.cos(a) * 0.05, topY, hz(0.46) + Math.sin(a) * 0.05); group.add(leaf);
  }
  const shown = [];
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const pin = hjPin(s); pin.position.copy(holes[s][k * 2 + 1]); group.add(pin); shown.push(pin); }
  group.userData.display = shown;
  return topY;
}

/* --- Wing II: shared helpers */
function seeded(seed) { // mulberry32, so display boards look the same on every visit
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function topPlane(group, w, d, y, map, opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial(Object.assign({ map, roughness: 0.6 }, opts)));
  m.rotation.x = -Math.PI / 2; m.position.y = y; group.add(m); return m;
}
function woodGrain(g, w, h, base, line) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = line; g.globalAlpha = rand(0.04, 0.14); g.lineWidth = rand(1, 3);
    const y = rand(0, h); g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= w; x += w / 8) g.lineTo(x, y + Math.sin(x / w * 6 + i) * rand(2, 9));
    g.stroke();
  }
  g.globalAlpha = 1;
}

/* --- Weiqi (Go): a 17 x 17 board like the Eastern Han stone board */
const GO9_S = 0.08; // the 9 x 9 grid fills the same block as the 17 x 17 one
function goCell(p) { const r = (p / 9) | 0, c = p % 9; return { x: (c - 4) * GO9_S, z: (4 - r) * GO9_S }; }
const go9StoneGeo = new THREE.SphereGeometry(0.036, 24, 12);
const GO9_MATS = [new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.32 }), new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.28 })];
function buildGo(group) {
  const N = 17, S = 0.04, W = (N - 1) * S + 0.08;
  const kaya = new THREE.MeshStandardMaterial({ color: 0xc79a5c, roughness: 0.55 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, W), kaya); block.position.y = TOP + 0.06; group.add(block);
  const px = 1024, cell = px * S / W, off = px * 0.04 / W;
  const map = tex(px, px, (g) => {
    woodGrain(g, px, px, '#d2a565', '#7a5226');
    g.strokeStyle = '#1d140c'; g.lineWidth = 2.2;
    for (let i = 0; i < N; i++) {
      g.beginPath(); g.moveTo(off, off + i * cell); g.lineTo(off + (N - 1) * cell, off + i * cell); g.stroke();
      g.beginPath(); g.moveTo(off + i * cell, off); g.lineTo(off + i * cell, off + (N - 1) * cell); g.stroke();
    }
    g.fillStyle = '#1d140c';
    for (const a of [3, 8, 13]) for (const b of [3, 8, 13]) { g.beginPath(); g.arc(off + a * cell, off + b * cell, 6, 0, TAU); g.fill(); }
  });
  const face17 = topPlane(group, W, W, TOP + 0.1205, map);
  // The playing face: a 9 x 9 grid on the same block, shown only while a game is on.
  const map9 = tex(px, px, (g) => {
    woodGrain(g, px, px, '#d2a565', '#7a5226');
    const c9 = px * GO9_S / W, o9 = px * 0.04 / W;
    g.strokeStyle = '#1d140c'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      g.beginPath(); g.moveTo(o9, o9 + i * c9); g.lineTo(o9 + 8 * c9, o9 + i * c9); g.stroke();
      g.beginPath(); g.moveTo(o9 + i * c9, o9); g.lineTo(o9 + i * c9, o9 + 8 * c9); g.stroke();
    }
    g.fillStyle = '#1d140c';
    for (const [a, b] of [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]]) { g.beginPath(); g.arc(o9 + a * c9, o9 + b * c9, 8, 0, TAU); g.fill(); }
  });
  const face9 = topPlane(group, W, W, TOP + 0.1206, map9); face9.visible = false;
  const display = [];
  group.userData.go = { face17, face9, display };
  const stoneGeo = new THREE.SphereGeometry(0.0185, 18, 10);
  const black = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.32 });
  const white = new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.28 });
  const R = seeded(548), board = new Map();
  const put = (x, y, c) => {
    if (x < 0 || y < 0 || x >= N || y >= N || board.has(x + ',' + y)) return false;
    board.set(x + ',' + y, c);
    const s = new THREE.Mesh(stoneGeo, c ? white : black); s.scale.y = 0.42;
    s.position.set((x - (N - 1) / 2) * S + (R() - 0.5) * 0.004, TOP + 0.128, (y - (N - 1) / 2) * S + (R() - 0.5) * 0.004);
    group.add(s); display.push(s); return true;
  };
  [[3, 3, 0], [13, 13, 1], [13, 3, 0], [3, 13, 1], [8, 8, 0]].forEach(([x, y, c]) => put(x, y, c));
  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [2, 0], [0, 2], [1, -1], [-2, 1]];
  let color = 1, guard = 0;
  while (board.size < 62 && guard++ < 2000) {
    const mine = [...board].filter(([, c]) => c === color);
    const [k] = mine[(R() * mine.length) | 0];
    const [x, y] = k.split(',').map(Number);
    const [dx, dy] = steps[(R() * steps.length) | 0];
    if (put(x + dx, y + dy, color)) color = 1 - color;
  }
  const bowlGeo = new THREE.LatheGeometry([[0, 0], [0.05, 0.004], [0.072, 0.03], [0.07, 0.07], [0.06, 0.085], [0, 0.085]].map(([a, b]) => new THREE.Vector2(a, b)), 28);
  const bowlMat = new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(bowlGeo, bowlMat); b.position.set(s * (W / 2 + 0.14), TOP, s * 0.2); group.add(b);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.066, 0.012, 28), bowlMat); lid.position.set(s * (W / 2 + 0.14), TOP + 0.006, s * 0.2 - s * 0.17); lid.rotation.x = 0.08; group.add(lid);
  }
  return TOP + 0.1206;
}

/* --- Ludus latrunculorum: an incised stone board with glass counters */
const LT_CS = 0.085;
const ltGlass = [0x2f5fb3, 0xe6eef2];
const ltCounterGeo = new THREE.SphereGeometry(0.03, 20, 12); // squashed into a bun-shaped counter
function ltCounter(pl) { const m = new THREE.MeshStandardMaterial({ color: ltGlass[pl], roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.9 }); const c = new THREE.Mesh(ltCounterGeo, m); c.scale.set(1, 0.42, 1); c.userData.mats = [m]; return c; }
function ltCell(i) { const x = i & 7, y = i >> 3; return { x: (x - 3.5) * LT_CS, z: (3.5 - y) * LT_CS }; }
function buildLatrunculi(group) {
  const W = 0.84, D = 0.74, n = 8, cs = LT_CS;
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xb3a68f, roughness: 0.9, map: stoneTex() });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, D), slabMat); slab.position.y = TOP + 0.03; group.add(slab);
  const px = 1024;
  const map = tex(px, Math.round(px * D / W), (g, w, h) => {
    g.fillStyle = '#b8ab93'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 4000, ['#857a68', '#d8ccb4', '#6f6555'], 2.2);
    const sx = w / W, x0 = w / 2 - (n / 2) * cs * sx, y0 = h / 2 - (n / 2) * cs * sx;
    g.strokeStyle = 'rgba(60,50,38,.75)'; g.lineCap = 'round';
    for (let i = 0; i <= n; i++) {
      for (const pass of [0, 1]) {
        g.lineWidth = pass ? 1.5 : 4.5; g.strokeStyle = pass ? 'rgba(220,210,190,.35)' : 'rgba(55,46,35,.7)';
        g.beginPath(); g.moveTo(x0 + rand(-3, 3), y0 + i * cs * sx + rand(-2, 2)); g.lineTo(x0 + n * cs * sx + rand(-3, 3), y0 + i * cs * sx + rand(-2, 2)); g.stroke();
        g.beginPath(); g.moveTo(x0 + i * cs * sx + rand(-2, 2), y0 + rand(-3, 3)); g.lineTo(x0 + i * cs * sx + rand(-2, 2), y0 + n * cs * sx + rand(-3, 3)); g.stroke();
      }
    }
  });
  topPlane(group, W, D, TOP + 0.0605, map, { roughness: 0.9 });
  const R = seeded(116), taken = new Set(), shown = [];
  const place = (c, r, side) => {
    if (taken.has(c + ',' + r)) return; taken.add(c + ',' + r);
    const m = ltCounter(side); m.position.set((c - 3.5) * cs, TOP + 0.072, (r - 3.5) * cs); group.add(m); shown.push(m);
  };
  for (let c = 0; c < 8; c++) { if (R() > 0.3) place(c, 0, 0); if (R() > 0.5) place(c, 1, 0); if (R() > 0.3) place(c, 7, 1); if (R() > 0.5) place(c, 6, 1); }
  for (let k = 0; k < 6; k++) place((R() * 8) | 0, 2 + ((R() * 4) | 0), k % 2);
  for (let k = 0; k < 5; k++) { const m = ltCounter(k % 2); m.position.set(W / 2 + 0.1 + (k % 2) * 0.07, TOP + 0.013, -0.2 + k * 0.08); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return TOP + 0.072;
}

/* --- Nine Men's Morris board */
const MO_S = [0.36, 0.24, 0.12];
const MO_DIR = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
function moPoint(p) { const r = (p / 8) | 0, k = p % 8, s = MO_S[r]; return { x: MO_DIR[k][0] * s, z: MO_DIR[k][1] * s }; }
function buildMorrisBoard(group) {
  const W = 0.86;
  const block = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, W), new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.55 }));
  block.position.y = TOP + 0.025; group.add(block);
  const px = 1024, sc = px / W, c = px / 2;
  const map = tex(px, px, (g) => {
    woodGrain(g, px, px, '#6e4728', '#2a170a');
    g.strokeStyle = '#e7d7b0'; g.lineWidth = 9; g.lineCap = 'square';
    for (const s of MO_S) g.strokeRect(c - s * sc, c - s * sc, 2 * s * sc, 2 * s * sc);
    g.beginPath();
    g.moveTo(c, c - MO_S[0] * sc); g.lineTo(c, c - MO_S[2] * sc); g.moveTo(c, c + MO_S[2] * sc); g.lineTo(c, c + MO_S[0] * sc);
    g.moveTo(c - MO_S[0] * sc, c); g.lineTo(c - MO_S[2] * sc, c); g.moveTo(c + MO_S[2] * sc, c); g.lineTo(c + MO_S[0] * sc, c);
    g.stroke();
    g.fillStyle = '#e7d7b0';
    for (let p = 0; p < 24; p++) { const q = moPoint(p); g.beginPath(); g.arc(c + q.x * sc, c + q.z * sc, 17, 0, TAU); g.fill(); }
    g.fillStyle = '#3a2412';
    for (let p = 0; p < 24; p++) { const q = moPoint(p); g.beginPath(); g.arc(c + q.x * sc, c + q.z * sc, 8, 0, TAU); g.fill(); }
  });
  topPlane(group, W, W, TOP + 0.0505, map, { roughness: 0.5 });
  return TOP + 0.051;
}
const morrisPieceGeo = new THREE.LatheGeometry([[0, 0], [0.034, 0], [0.036, 0.006], [0.034, 0.014], [0.024, 0.02], [0, 0.022]].map(([a, b]) => new THREE.Vector2(a, b)), 28);

/* --- Oware board: two rows of six pits and a store at each end */
const OW_DX = 0.145;
function owPit(i) { const near = i < 6, col = near ? i : 11 - i; return { x: (col - 2.5) * OW_DX, z: near ? 0.078 : -0.078 }; }
function owStore(pl) { return { x: pl === 0 ? 0.5 : -0.5, z: 0 }; }
function buildOwareBoard(group) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x3b2110, roughness: 0.6 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.075, 0.36), wood); block.position.y = TOP + 0.05; group.add(block);
  topPlane(group, 1.16, 0.36, TOP + 0.0876, tex(1024, 320, (g, w, h) => woodGrain(g, w, h, '#4a2a14', '#120803')), { roughness: 0.6 });
  for (const s of [-1, 1]) { const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.3), wood); foot.position.set(s * 0.42, TOP + 0.01, 0); group.add(foot); }
  const y = TOP + 0.089;
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x5e3619, roughness: 0.5 });
  const rimGeo = new THREE.TorusGeometry(0.058, 0.007, 8, 32);
  const pits = [];
  for (let i = 0; i < 12; i++) {
    const p = owPit(i);
    const mat = new THREE.MeshStandardMaterial({ color: 0x140a04, roughness: 0.85 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.004, 28), mat);
    disc.position.set(p.x, y, p.z); disc.userData.mats = [mat]; group.add(disc); pits.push(disc);
    const rim = new THREE.Mesh(rimGeo, rimMat); rim.rotation.x = -Math.PI / 2; rim.position.set(p.x, y + 0.002, p.z); group.add(rim);
  }
  for (const pl of [0, 1]) {
    const p = owStore(pl);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.004, 28), new THREE.MeshStandardMaterial({ color: 0x140a04, roughness: 0.85 }));
    st.scale.z = 1.9; st.position.set(p.x, y, p.z); group.add(st);
  }
  group.userData.pits = pits;
  return y + 0.003;
}
const seedGeo = new THREE.SphereGeometry(0.0105, 10, 8);

/* --- Brandubh board, after the yew board from Ballinderry */
const BR_S = 0.118;
function brCell(i) { const r = (i / 7) | 0, c = i % 7; return { x: (c - 3) * BR_S, z: (r - 3) * BR_S }; }
function buildBrandubhBoard(group) {
  const W = 0.92;
  const yew = new THREE.MeshStandardMaterial({ color: 0x8a5228, roughness: 0.55 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, W), yew); block.position.y = TOP + 0.025; group.add(block);
  const px = 1024, sc = px / W, c = px / 2;
  const map = tex(px, px, (g) => {
    woodGrain(g, px, px, '#94592b', '#3a1d08');
    // Interlace border
    g.strokeStyle = 'rgba(40,20,6,.75)'; g.lineWidth = 7;
    const inset = 46;
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      for (let x = inset; x <= px - inset; x += 4) g.lineTo(x, inset + Math.sin(x / 26 + k * Math.PI) * 14);
      g.stroke(); g.beginPath();
      for (let x = inset; x <= px - inset; x += 4) g.lineTo(x, px - inset + Math.sin(x / 26 + k * Math.PI) * 14);
      g.stroke(); g.beginPath();
      for (let y = inset; y <= px - inset; y += 4) g.lineTo(inset + Math.sin(y / 26 + k * Math.PI) * 14, y);
      g.stroke(); g.beginPath();
      for (let y = inset; y <= px - inset; y += 4) g.lineTo(px - inset + Math.sin(y / 26 + k * Math.PI) * 14, y);
      g.stroke();
    }
    for (let i = 0; i < 49; i++) {
      const q = brCell(i), x = c + q.x * sc, y = c + q.z * sc;
      g.fillStyle = '#1a0d04'; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
      if (i === 24 || [0, 6, 42, 48].includes(i)) { g.strokeStyle = 'rgba(30,15,4,.85)'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 40, 0, TAU); g.stroke(); }
    }
  });
  topPlane(group, W, W, TOP + 0.0505, map, { roughness: 0.5 });
  for (const [x, z] of [[0, -W / 2 - 0.03], [0, W / 2 + 0.03], [-W / 2 - 0.03, 0], [W / 2 + 0.03, 0]]) {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), yew); head.scale.set(1, 0.7, 1); head.position.set(x, TOP + 0.025, z); group.add(head);
  }
  return TOP + 0.051;
}
const brPawnGeo = new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.032, 0.008], [0.018, 0.02], [0.014, 0.04], [0.022, 0.05], [0.02, 0.058], [0, 0.064]].map(([a, b]) => new THREE.Vector2(a, b)), 24);
const brKingGeo = new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.038, 0.01], [0.022, 0.026], [0.017, 0.06], [0.028, 0.072], [0.026, 0.084], [0.012, 0.092], [0.016, 0.1], [0, 0.104]].map(([a, b]) => new THREE.Vector2(a, b)), 28);

/* --- Wing III: Tables board (backgammon layout) */
const TB_W = 0.0967, TB_HALF = 0.62, TB_BAR = 0.04;
function tbPointX(abs) {
  if (abs <= 6) return TB_HALF - (abs - 0.5) * TB_W;
  if (abs <= 12) return -TB_BAR - (abs - 6 - 0.5) * TB_W;
  if (abs <= 18) return -TB_HALF + (abs - 12 - 0.5) * TB_W;
  return TB_BAR + (abs - 18 - 0.5) * TB_W;
}
function buildTablesBoard(group, look = {}) {
  const W = 1.42, D = 0.98;
  const wood = new THREE.MeshStandardMaterial({ color: 0x3a2312, roughness: 0.5 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, D), wood); box.position.y = TOP + 0.025; group.add(box);
  const px = 1420, py = 980, sc = px / W;
  const map = tex(px, py, (g) => {
    woodGrain(g, px, py, '#5a3a1e', '#1e1006');
    // Felt fields either side of the bar
    for (const s of [-1, 1]) {
      const x0 = px / 2 + s * TB_BAR * sc, x1 = px / 2 + s * (TB_HALF + 0.02) * sc;
      g.fillStyle = look.felt || '#21402e'; g.fillRect(Math.min(x0, x1), 0.05 * sc, Math.abs(x1 - x0), py - 0.1 * sc);
    }
    for (let abs = 1; abs <= 24; abs++) {
      const x = px / 2 + tbPointX(abs) * sc, top = abs > 12;
      const yBase = top ? 0.05 * sc : py - 0.05 * sc, yTip = top ? yBase + 0.36 * sc : yBase - 0.36 * sc;
      g.fillStyle = abs % 2 ? (look.light || '#e7d6b0') : (look.dark || '#7a2a1c');
      g.beginPath(); g.moveTo(x - TB_W / 2 * sc + 3, yBase); g.lineTo(x + TB_W / 2 * sc - 3, yBase); g.lineTo(x, yTip); g.closePath(); g.fill();
    }
    g.fillStyle = '#2a170a'; g.fillRect(px / 2 - TB_BAR * sc, 0, 2 * TB_BAR * sc, py);
  });
  topPlane(group, W, D, TOP + 0.0505, map, { roughness: 0.6 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x2a170a, roughness: 0.45 });
  for (const [x, z, w, d] of [[0, -D / 2, W, 0.03], [0, D / 2, W, 0.03], [-W / 2, 0, 0.03, D], [W / 2, 0, 0.03, D], [0, 0, 0.06, D]]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, d), rimMat); r.position.set(x, TOP + 0.062, z); group.add(r);
  }
  return TOP + 0.052;
}
const tbCheckerGeo = new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.042, 0.005], [0.042, 0.011], [0.038, 0.015], [0, 0.015]].map(([a, b]) => new THREE.Vector2(a, b)), 28);

/* --- Wing III: Chaturanga on an ashtapada board */
const CR_MAKE = {
  raja(m) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.06, 14), m); b.position.y = 0.03; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), m); h.position.y = 0.068; g.add(h); const u = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.014, 16), m); u.position.y = 0.088; g.add(u); return g; },
  mantri(m) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.05, 14), m); b.position.y = 0.025; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), m); h.scale.y = 1.2; h.position.y = 0.062; g.add(h); return g; },
  gaja(m) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.032), m); b.position.y = 0.04; g.add(b); for (const [x, z] of [[-0.016, -0.011], [-0.016, 0.011], [0.016, -0.011], [0.016, 0.011]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.026, 8), m); l.position.set(x, 0.013, z); g.add(l); } const h = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), m); h.position.set(0.03, 0.05, 0); g.add(h); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.035, 8), m); t.position.set(0.04, 0.032, 0); t.rotation.z = 0.25; g.add(t); return g; },
  ashva(m) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 0.018), m); b.position.y = 0.036; g.add(b); for (const [x, z] of [[-0.016, -0.006], [-0.016, 0.006], [0.016, -0.006], [0.016, 0.006]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.027, 6), m); l.position.set(x, 0.013, z); g.add(l); } const n = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.012), m); n.position.set(0.022, 0.054, 0); n.rotation.z = -0.4; g.add(n); const h = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.01, 0.01), m); h.position.set(0.032, 0.068, 0); g.add(h); return g; },
  ratha(m) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.03), m); b.position.y = 0.03; g.add(b); for (const z of [-0.018, 0.018]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 6, 16), m); w.position.set(-0.004, 0.017, z); g.add(w); } const p = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.04, 6), m); p.position.set(0.012, 0.06, 0); g.add(p); return g; },
  padati(m) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.04, 10), m); b.position.y = 0.02; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), m); h.position.y = 0.045; g.add(h); return g; },
  // A boat for chaturaji: a hull with a raised prow and stern, and a short mast.
  nauka(m) { const g = new THREE.Group(); const keel = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.008, 0.016), m); keel.position.y = 0.004; g.add(keel); const hull = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.014, 0.026), m); hull.position.y = 0.015; g.add(hull); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.03, 8), m); p.position.set(s * 0.027, 0.026, 0); p.rotation.z = -s * 0.6; g.add(p); } const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 6), m); mast.position.y = 0.045; g.add(mast); const sail = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.026, 0.028), m); sail.position.set(0.003, 0.05, 0); g.add(sail); return g; },
};
function buildChaturanga(group) {
  const S = 0.088, W = 8 * S + 0.06;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, W), new THREE.MeshStandardMaterial({ color: 0x7a3b1c, roughness: 0.9 }));
  cloth.position.y = TOP + 0.01; group.add(cloth);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * S * sc;
  const map = tex(px, px, (g) => {
    g.fillStyle = '#9a4a22'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 6000, ['#6e2f12', '#b9643a', '#5a240c'], 1.6);
    g.strokeStyle = '#f0d58a'; g.lineWidth = 5;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo(c0, c0 + i * S * sc); g.lineTo(c0 + 8 * S * sc, c0 + i * S * sc); g.stroke();
      g.beginPath(); g.moveTo(c0 + i * S * sc, c0); g.lineTo(c0 + i * S * sc, c0 + 8 * S * sc); g.stroke();
    }
    g.lineWidth = 4;
    for (const [r, c] of [[0, 0], [0, 7], [7, 0], [7, 7], [3, 3], [3, 4], [4, 3], [4, 4]]) {
      const x = c0 + c * S * sc, y = c0 + r * S * sc, d = S * sc;
      g.beginPath(); g.moveTo(x + 10, y + 10); g.lineTo(x + d - 10, y + d - 10); g.moveTo(x + d - 10, y + 10); g.lineTo(x + 10, y + d - 10); g.stroke();
    }
  });
  topPlane(group, W, W, TOP + 0.0205, map, { roughness: 0.9 });
  const y0 = TOP + 0.021;
  const cell = (r, c) => V3((c - 3.5) * S, y0, (r - 3.5) * S);
  const mats = [new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0x8e2a1e, roughness: 0.45 })];
  const back = ['ratha', 'ashva', 'gaja', 'raja', 'mantri', 'gaja', 'ashva', 'ratha'], shown = [];
  for (const side of [0, 1]) {
    const m = mats[side], r0 = side ? 7 : 0, r1 = side ? 6 : 1, face = side ? Math.PI / 2 : -Math.PI / 2;
    back.forEach((k, c) => { const o = CR_MAKE[k](m); o.position.copy(cell(r0, c)); o.rotation.y = face; group.add(o); shown.push(o); });
    for (let c = 0; c < 8; c++) { const o = CR_MAKE.padati(m); o.position.copy(cell(r1, c)); group.add(o); shown.push(o); }
  }
  group.userData.display = shown;
  return y0;
}
const CRG_S = 0.088;
const CRG_KIND = [null, 'raja', 'mantri', 'gaja', 'ashva', 'ratha', 'padati']; // in the shatranj engine's order
const CRG_MATS = [new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0x8e2a1e, roughness: 0.45 })];

/* --- Wing III: Rithmomachia, the philosophers' game, on a board of 8 x 16 */
const RM_S = 0.054;
function rmCell(i) { const r = i >> 3, c = i & 7; return { x: (c - 3.5) * RM_S, z: (7.5 - r) * RM_S }; }
const rmTexCache = {};
function rmFace(pl, v) {
  const key = pl + ':' + v;
  if (!rmTexCache[key]) rmTexCache[key] = tex(128, 128, (g, w) => {
    g.fillStyle = pl ? '#1c1814' : '#efe6d2'; g.fillRect(0, 0, w, w);
    g.fillStyle = pl ? '#efe6d2' : '#1c1814'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${v >= 100 ? 50 : 60}px "Amethysta",Georgia,serif`; g.fillText(String(v), 64, 66);
  });
  return rmTexCache[key];
}
const rmGeo = {
  c: new THREE.CylinderGeometry(0.021, 0.021, 0.014, 28),
  t: new THREE.CylinderGeometry(0.027, 0.027, 0.014, 3),
  s: new THREE.CylinderGeometry(0.026, 0.026, 0.014, 4),
};
const rmSideMat = [new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0x2a221b, roughness: 0.4 })];
function rmPiece(p) {
  const top = new THREE.MeshStandardMaterial({ map: rmFace(p.pl, p.v), roughness: 0.45 });
  let o;
  if (p.shape === 'p') { // the pyramid: a stepped stack of square, triangle and round, its total on a plaque at the top
    o = new THREE.Group();
    [[0.026, 4, 0], [0.022, 3, 0.012], [0.017, 28, 0.024]].forEach(([rad, seg, y]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.012, seg), [rmSideMat[p.pl], seg === 28 ? top : rmSideMat[p.pl], rmSideMat[p.pl]]);
      m.position.y = y + 0.006; if (seg === 4) m.rotation.y = Math.PI / 4; if (seg === 3) m.rotation.y = p.pl ? Math.PI : 0; o.add(m);
    });
  } else {
    o = new THREE.Mesh(rmGeo[p.shape], [rmSideMat[p.pl], top, rmSideMat[p.pl]]);
    o.position.y = 0.007;
    const pivot = new THREE.Group(); pivot.add(o);
    if (p.shape === 's') o.rotation.y = Math.PI / 4;
    if (p.shape === 't') o.rotation.y = p.pl ? Math.PI : 0; // triangles point at the enemy
    o = pivot;
  }
  o.userData.mats = [top];
  return o;
}
function buildRithmo(group) {
  const W = 8 * RM_S + 0.08, D = 16 * RM_S + 0.08;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x3e2614, roughness: 0.55 }));
  board.position.y = TOP + 0.015; group.add(board);
  const pw = 512, ph = 1024, sx = RM_S * pw / W, sy = RM_S * ph / D, ox = pw / 2 - 4 * sx, oy = ph / 2 - 8 * sy;
  topPlane(group, W, D, TOP + 0.0305, tex(pw, ph, (g) => {
    g.fillStyle = '#3e2614'; g.fillRect(0, 0, pw, ph);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#d9c39a' : '#8c6a42'; g.fillRect(ox + c * sx, oy + r * sy, sx, sy); }
    g.strokeStyle = '#1e1208'; g.lineWidth = 4; g.strokeRect(ox, oy, 8 * sx, 16 * sy);
    g.strokeStyle = 'rgba(30,18,8,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(ox, oy + 8 * sy); g.lineTo(ox + 8 * sx, oy + 8 * sy); g.stroke(); // the line between the two halves
  }), { roughness: 0.55 });
  const y = TOP + 0.031, shown = [], R = window.LibrariumRules.rithmo;
  R.init(); R.b.forEach((p, i) => { if (!p) return; const o = rmPiece(p), c = rmCell(i); o.position.set(c.x, y, c.z); group.add(o); shown.push(o); });
  group.userData.display = shown;
  return y;
}

/* --- Wing III: Courier chess, on a board of twelve files, after Selenus (1616) */
const CO_S = 0.068;
function coCell(i) { const r = (i / 12) | 0, c = i % 12; return { x: (c - 5.5) * CO_S, z: (3.5 - r) * CO_S }; }
// Shatranj's turned pieces serve for the king, queen, bishop, knight, rook and pawn; the courier, sage and schleich are new.
const CO_SJ = [0, 1, 2, 3, 0, 0, 0, 4, 5, 6];
function coPiece(t, mat) {
  if (CO_SJ[t]) { const g = sjPiece(CO_SJ[t], mat); g.scale.setScalar(0.85); return g; }
  const g = new THREE.Group();
  const lathe = pts => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 20), mat); g.add(m); return m; };
  const base = [[0, 0], [0.026, 0], [0.027, 0.006], [0.02, 0.012]];
  if (t === 4) { // courier: a tall runner with his horn
    lathe([...base, [0.014, 0.05], [0.018, 0.056], [0.01, 0.064], [0, 0.066]]);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.03, 10), mat); horn.position.set(0.008, 0.07, 0); horn.rotation.z = -0.9; g.add(horn);
  } else if (t === 5) { // schleich, the fool: a cap with two drooping points and bells
    lathe([...base, [0.016, 0.034], [0.018, 0.04], [0.012, 0.046], [0, 0.048]]);
    for (const sd of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.026, 8), mat); p.position.set(sd * 0.012, 0.052, 0); p.rotation.z = sd * 1.1; g.add(p);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), mat); bell.position.set(sd * 0.024, 0.046, 0); g.add(bell);
    }
  } else { // sage: a hooded counsellor
    lathe([...base, [0.017, 0.042], [0.02, 0.046], [0.014, 0.05], [0, 0.052]]);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10), mat); head.position.y = 0.06; g.add(head);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.02, 14), mat); hood.position.y = 0.074; g.add(hood);
  }
  g.userData.mats = [mat];
  return g;
}
const CO_MATS = [0xe2cfa2, 0x2a1c12];
function buildCourier(group) {
  const W = 12 * CO_S + 0.07, D = 8 * CO_S + 0.07;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.55 }));
  board.position.y = TOP + 0.015; group.add(board);
  const pw = 1024, ph = Math.round(pw * D / W), sx = CO_S * pw / W, ox = pw / 2 - 6 * sx, oy = ph / 2 - 4 * sx;
  topPlane(group, W, D, TOP + 0.0305, tex(pw, ph, (g) => {
    g.fillStyle = '#5a3418'; g.fillRect(0, 0, pw, ph);
    woodGrain(g, pw, ph, '#6a3e1e', '#4a2a12');
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) { g.fillStyle = (r + c) % 2 ? '#e8d6a8' : '#8e2a1e'; g.fillRect(ox + c * sx, oy + r * sx, sx, sx); } // red and white, as in Lucas van Leyden's painting
    g.strokeStyle = '#2a170b'; g.lineWidth = 6; g.strokeRect(ox, oy, 12 * sx, 8 * sx);
  }), { roughness: 0.55 });
  const y = TOP + 0.031, shown = [], R = window.LibrariumRules.courier;
  R.init(); R.b.forEach((v, i) => { if (!v) return; const pl = v >> 4, o = coPiece(v & 15, new THREE.MeshStandardMaterial({ color: CO_MATS[pl], roughness: pl ? 0.35 : 0.5 })), c = coCell(i); o.position.set(c.x, y, c.z); o.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2; group.add(o); shown.push(o); });
  group.userData.display = shown;
  return y;
}

/* --- Wing III: Chaturaji, four-handed chaturanga with dice */
const CJ_S = 0.09;
const CJ_COL = [0xa06c06, 0x1a1714, 0x6e140a, 0x1d4a1c]; // yellow (you), black, red, green
const CJ_KIND = [null, 'raja', 'gaja', 'ashva', 'nauka', 'padati'];
const CJ_DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
function cjCell(i) { const x = i & 7, y = i >> 3; return { x: (x - 3.5) * CJ_S, z: (3.5 - y) * CJ_S }; }
function cjPiece(v) {
  const seat = v >> 3, mat = new THREE.MeshStandardMaterial({ color: CJ_COL[seat], roughness: seat === 1 ? 0.35 : 0.45, metalness: seat === 0 ? 0.15 : 0 });
  const o = CR_MAKE[CJ_KIND[v & 7]](mat); o.userData.mats = [mat]; o.userData.seat = seat;
  const [dx, dy] = CJ_DIRS[seat]; o.rotation.y = Math.atan2(dy, dx); o.scale.setScalar(1.2);
  return o;
}
function buildChaturaji(group) {
  const W = 8 * CJ_S + 0.07;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, W), new THREE.MeshStandardMaterial({ color: 0x2c3854, roughness: 0.9 }));
  cloth.position.y = TOP + 0.01; group.add(cloth);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * CJ_S * sc, d = CJ_S * sc;
  topPlane(group, W, W, TOP + 0.0205, tex(px, px, (g) => {
    g.fillStyle = '#3c4a6a'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 6000, ['#33405e', '#47567a', '#2c3854'], 1.6);
    g.strokeStyle = '#e8dcbc'; g.lineWidth = 4;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo(c0, c0 + i * d); g.lineTo(c0 + 8 * d, c0 + i * d); g.stroke();
      g.beginPath(); g.moveTo(c0 + i * d, c0); g.lineTo(c0 + i * d, c0 + 8 * d); g.stroke();
    }
    g.lineWidth = 3; // the ashtapada's marked squares
    for (const [r, c] of [[0, 0], [0, 7], [7, 0], [7, 7], [3, 3], [3, 4], [4, 3], [4, 4]]) {
      const x = c0 + c * d, y = c0 + r * d;
      g.beginPath(); g.moveTo(x + 12, y + 12); g.lineTo(x + d - 12, y + d - 12); g.moveTo(x + d - 12, y + 12); g.lineTo(x + 12, y + d - 12); g.stroke();
    }
    g.strokeStyle = 'rgba(232,220,188,.5)'; g.lineWidth = 2; g.strokeRect(c0 - 14, c0 - 14, 8 * d + 28, 8 * d + 28);
  }), { roughness: 0.9 });
  const y = TOP + 0.021, shown = [], G = window.LibrariumRules.chaturaji;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const o = cjPiece(v), c = cjCell(i); o.position.set(c.x, y, c.z); group.add(o); shown.push(o); });
  group.userData.display = shown;
  return y;
}

/* --- Wing VI: Seega, on a slab of Egyptian limestone with twenty-five cups */
const SG_S = 0.1;
function sgCell(i) { const x = i % 5, y = (i / 5) | 0; return { x: (x - 2) * SG_S, z: (2 - y) * SG_S }; }
const sgStoneGeo = new THREE.SphereGeometry(0.032, 20, 12);
function sgStone(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x9c3e1c : 0x121010, roughness: pl ? 0.75 : 0.4 });
  const m = new THREE.Mesh(sgStoneGeo, mat); m.scale.set(1, 0.5, 0.88); m.userData.mats = [mat]; return m;
}
function buildSeega(group) {
  const W = 5 * SG_S + 0.08;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0xcdb894, roughness: 0.95 }));
  slab.position.y = TOP + 0.02; group.add(slab);
  const px = 1024, sc = px / W, d = SG_S * sc, c0 = px / 2 - 2.5 * d;
  topPlane(group, W, W, TOP + 0.0405, tex(px, px, (g) => {
    g.fillStyle = '#d6c39e'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 9000, ['#c4ae86', '#e2d2b0', '#b9a37c', '#cdb894'], 2.2);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const cx = c0 + (x + 0.5) * d, cy = c0 + (y + 0.5) * d, r = d * 0.36;
      const grd = g.createRadialGradient(cx, cy - r * 0.2, r * 0.2, cx, cy, r);
      grd.addColorStop(0, '#8a7656'); grd.addColorStop(0.75, '#a48e68'); grd.addColorStop(1, '#c2ab84');
      g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    }
    const cx = c0 + 2.5 * d, cy = cx, k = d * 0.42; // the centre cup is marked
    g.strokeStyle = '#6e5a3e'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - k, cy - k); g.lineTo(cx + k, cy + k); g.moveTo(cx + k, cy - k); g.lineTo(cx - k, cy + k); g.stroke();
  }), { roughness: 0.95 });
  const y = TOP + 0.041, shown = [];
  [[0, 1], [3, 1], [6, 0], [8, 0], [16, 1], [18, 0], [21, 1], [23, 1], [11, 0], [13, 1]].forEach(([i, pl]) => { const s = sgStone(pl), c = sgCell(i); s.position.set(c.x, y + 0.012, c.z); group.add(s); shown.push(s); });
  group.userData.display = shown;
  return y;
}

/* --- Wing VI: Tâb, four rows of squares scratched in a plank, stone and tile pieces */
const TAB_S = 0.088;
function tabCell(i) { const W = 9, r = (i / W) | 0, c = i % W; return { x: (c - 4) * TAB_S, z: (1.5 - r) * TAB_S }; }
const tabPieceGeo = new THREE.CylinderGeometry(0.03, 0.032, 0.016, 20);
function tabPiece(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x9c3e1c : 0x121010, roughness: pl ? 0.8 : 0.4 });
  const m = new THREE.Mesh(tabPieceGeo, mat); m.userData.mats = [mat];
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.003, 6, 20), new THREE.MeshStandardMaterial({ color: 0xf1e3bf, roughness: 0.5 }));
  band.rotation.x = -Math.PI / 2; band.position.y = 0.0075; band.visible = false; m.add(band); m.userData.band = band;
  return m;
}
function buildTab(group) {
  const W = 9 * TAB_S + 0.08, D = 4 * TAB_S + 0.08;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x7a5530, roughness: 0.7 }));
  board.position.y = TOP + 0.015; group.add(board);
  const px = 1536, py = Math.round(px * D / W), sc = px / W, d = TAB_S * sc, x0 = px / 2 - 4.5 * d, y0 = py / 2 - 2 * d;
  topPlane(group, W, D, TOP + 0.0305, tex(px, py, (g) => {
    woodGrain(g, px, py, '#a87c4c', '#6e4a28');
    g.strokeStyle = '#3a2412'; g.lineWidth = 5;
    for (let r = 0; r <= 4; r++) { g.beginPath(); g.moveTo(x0, y0 + r * d); g.lineTo(x0 + 9 * d, y0 + r * d); g.stroke(); }
    for (let c = 0; c <= 9; c++) { g.beginPath(); g.moveTo(x0 + c * d, y0); g.lineTo(x0 + c * d, y0 + 4 * d); g.stroke(); }
    // Arrows: each row runs one way for both players (row 0 is nearest the visitor, drawn at the bottom)
    g.fillStyle = 'rgba(58,36,18,.55)';
    for (let r = 0; r < 4; r++) {
      const dir = [1, -1, 1, -1][r], cy = y0 + (3 - r + 0.5) * d;
      for (let c = 0; c < 9; c += 2) {
        const cx = x0 + (c + 0.5) * d + dir * d * 0.36;
        g.beginPath(); g.moveTo(cx + dir * 9, cy); g.lineTo(cx - dir * 7, cy - 8); g.lineTo(cx - dir * 7, cy + 8); g.closePath(); g.fill();
      }
    }
  }), { roughness: 0.75 });
  const y = TOP + 0.031, shown = [];
  for (let c = 0; c < 9; c++) for (const pl of [0, 1]) { const p = tabPiece(pl), at = tabCell(pl ? 27 + c : c); p.position.set(at.x, y + 0.007, at.z); group.add(p); shown.push(p); }
  group.userData.display = shown;
  return y;
}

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

/* --- Wing VI: Jungle (dou shou qi), on a 7 x 9 board with two rivers */
const JU_S = 0.078;
function juCell(i) { const r = (i / 7) | 0, c = i % 7; return { x: (c - 3) * JU_S, z: (4 - r) * JU_S }; }
const JU_CHARS = [null, '鼠', '貓', '狗', '狼', '豹', '虎', '獅', '象'];
const JU_LATIN = [null, 'RAT', 'CAT', 'DOG', 'WOLF', 'LEOPARD', 'TIGER', 'LION', 'ELEPHANT'];
const juTexCache = {};
function juFace(pl, k) {
  const key = pl * 10 + k;
  if (!juTexCache[key]) juTexCache[key] = tex(128, 128, (g, w) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, w);
    const ink = pl ? '#a8231b' : '#1f4f9a';
    g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.stroke();
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 58px "Noto Serif CJK TC","Noto Serif CJK SC","Noto Sans CJK TC","Songti TC","PMingLiU","Microsoft JhengHei",serif';
    g.fillText(JU_CHARS[k], 64, 54);
    g.font = '700 13px "Montserrat",sans-serif'; g.fillText(`${k} ${JU_LATIN[k]}`, 64, 101); // rank and name for readers without Chinese fonts
  });
  return juTexCache[key];
}
const juDiscGeo = new THREE.CylinderGeometry(0.03, 0.031, 0.016, 32);
const juSideMat = [new THREE.MeshStandardMaterial({ color: 0x2c5aa0, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0xa8281e, roughness: 0.45 })];
function juPiece(v) {
  const pl = v > 10 ? 1 : 0, k = v % 10;
  const top = new THREE.MeshStandardMaterial({ map: juFace(pl, k), roughness: 0.45 });
  const m = new THREE.Mesh(juDiscGeo, [juSideMat[pl], top, juSideMat[pl]]);
  m.rotation.y = pl ? Math.PI : 0; // each side reads its own pieces
  m.userData.mats = [top];
  return m;
}
function buildJungle(group) {
  const W = 7 * JU_S + 0.1, D = 9 * JU_S + 0.1;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x3c2a18, roughness: 0.6 }));
  board.position.y = TOP + 0.015; group.add(board);
  const pw = 896, ph = Math.round(pw * D / W), sc = pw / W, st = JU_S * sc, ox = pw / 2 - 3.5 * st, oy = ph / 2 - 4.5 * st;
  const R = window.LibrariumRules.jungle;
  topPlane(group, W, D, TOP + 0.0305, tex(pw, ph, (g) => {
    g.fillStyle = '#3c2a18'; g.fillRect(0, 0, pw, ph);
    for (let i = 0; i < 63; i++) {
      const r = (i / 7) | 0, c = i % 7, x = ox + c * st, y = oy + (8 - r) * st; // canvas y runs down, so row 0 is at the bottom
      g.fillStyle = R.WATER[i] ? '#3f7fae' : (r + c) % 2 ? '#8fae5a' : '#9cba66';
      g.fillRect(x, y, st, st);
      if (R.WATER[i]) { // ripples
        g.strokeStyle = 'rgba(220,240,255,.5)'; g.lineWidth = 3;
        for (const f of [0.35, 0.65]) { g.beginPath(); for (let k = 0; k <= 8; k++) { const xx = x + 8 + k * (st - 16) / 8, yy = y + f * st + Math.sin(k * 1.6) * 4; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
      }
      if (R.TRAP[i] >= 0) { // a pit of crossed stakes
        g.strokeStyle = '#5a3a1c'; g.lineWidth = 5;
        for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + k * st / 4, y + 10); g.lineTo(x + k * st / 4, y + st - 10); g.moveTo(x + 10, y + k * st / 4); g.lineTo(x + st - 10, y + k * st / 4); g.stroke(); }
      }
      if (R.DEN.includes(i)) {
        g.fillStyle = '#4a2c14'; g.beginPath(); g.ellipse(x + st / 2, y + st * 0.6, st * 0.36, st * 0.28, 0, Math.PI, 0); g.lineTo(x + st * 0.86, y + st * 0.84); g.lineTo(x + st * 0.14, y + st * 0.84); g.closePath(); g.fill();
        g.fillStyle = '#f2ead6'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = `bold ${(st * 0.3) | 0}px "Noto Serif CJK TC","Noto Serif CJK SC",serif`; g.fillText('獸穴', x + st / 2, y + st * 0.68);
      }
      g.strokeStyle = 'rgba(40,30,12,.55)'; g.lineWidth = 2; g.strokeRect(x, y, st, st);
    }
    g.strokeStyle = '#21160b'; g.lineWidth = 6; g.strokeRect(ox, oy, 7 * st, 9 * st);
  }), { roughness: 0.65 });
  const y = TOP + 0.031, shown = [];
  R.init(); R.b.forEach((v, i) => { if (!v) return; const p = juPiece(v), c = juCell(i); p.position.set(c.x, y + 0.008, c.z); group.add(p); shown.push(p); });
  group.userData.display = shown;
  return y;
}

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
/* --- Wing VI: Bagh-chal, the tiger game of Nepal, on a lined board */
const BC_S = 0.11;
function bcCell(i) { const r = (i / 5) | 0, c = i % 5; return { x: (c - 2) * BC_S, z: (2 - r) * BC_S }; }
const bcStripe = tex(128, 64, (g, w, h) => { g.fillStyle = '#d9822b'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e1208'; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 + 7, 0); g.lineTo(k * 16 + 3, h); g.lineTo(k * 16 - 3, h); g.fill(); } });
function bcTiger() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ map: bcStripe, roughness: 0.55 }), plain = new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.05, 20), mat); body.position.y = 0.025; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), plain); head.position.y = 0.064; g.add(head);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.014, 8), plain); e.position.set(s * 0.013, 0.081, 0); g.add(e); }
  g.userData.mats = [mat, plain]; return g;
}
function bcGoat() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xf0e9da, roughness: 0.7 }), horn = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.021, 0.03, 16), mat); body.position.y = 0.015; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.013, 14, 10), mat); head.position.y = 0.04; g.add(head);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.0035, 0.016, 6), horn); h.position.set(s * 0.007, 0.054, 0); h.rotation.z = -s * 0.35; g.add(h); }
  g.userData.mats = [mat]; return g;
}
function buildBaghchal(group) {
  const W = 4 * BC_S + 0.14;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.035, W), new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.6 }));
  board.position.y = TOP + 0.0175; group.add(board);
  const px = 1024, sc = px / W, o = px / 2 - 2 * BC_S * sc, st = BC_S * sc;
  topPlane(group, W, W, TOP + 0.0355, tex(px, px, (g) => {
    g.fillStyle = '#9c6b3c'; g.fillRect(0, 0, px, px);
    woodGrain(g, px, px, '#a8743f', '#7a4f2a');
    g.strokeStyle = '#8a1e14'; g.lineWidth = 16; g.strokeRect(10, 10, px - 20, px - 20); // a red painted border, as on Nepali brass boards
    g.strokeStyle = '#2a170b'; g.lineWidth = 7; g.lineCap = 'round';
    const P = (r, c) => [o + c * st, o + (4 - r) * st];
    const line = (a, b) => { g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); };
    for (let k = 0; k < 5; k++) { line([k, 0], [k, 4]); line([0, k], [4, k]); }
    line([0, 0], [4, 4]); line([0, 4], [4, 0]); line([2, 0], [0, 2]); line([0, 2], [2, 4]); line([2, 4], [4, 2]); line([4, 2], [2, 0]);
    g.fillStyle = '#2a170b';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const [x, y] = P(r, c); g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); }
  }), { roughness: 0.6 });
  const y = TOP + 0.036, shown = [];
  for (const i of [0, 4, 20, 24]) { const t = bcTiger(), c = bcCell(i); t.position.set(c.x, y, c.z); group.add(t); shown.push(t); }
  for (const i of [7, 11, 12, 13, 17]) { const t = bcGoat(), c = bcCell(i); t.position.set(c.x, y, c.z); group.add(t); shown.push(t); }
  group.userData.display = shown;
  return y;
}

/* --- Wing III: Four Seasons chess, after Alfonso X's book of games */
const FS_S = 0.085;
const FS_COL = [0x5e0c06, 0x161210, 0xd8cdb4, 0x163d16]; // red (you), black, white, green
const FS_KIND = [null, 'raja', 'ratha', 'ashva', 'gaja', 'padati', 'mantri'];
function fsCell(i) { const x = i & 7, y = i >> 3; return { x: (x - 3.5) * FS_S, z: (3.5 - y) * FS_S }; }
function fsPiece(v) {
  const s = v >> 5, mat = new THREE.MeshStandardMaterial({ color: FS_COL[s], roughness: s === 2 ? 0.5 : 0.4 });
  const o = CR_MAKE[FS_KIND[v & 7]](mat); o.userData.mats = [mat]; o.userData.seat = s;
  o.rotation.y = [Math.PI / 4, 3 * Math.PI / 4, -3 * Math.PI / 4, -Math.PI / 4][s]; // facing the centre from each corner
  o.scale.setScalar(0.92);
  return o;
}
function buildFourSeasons(group) {
  const W = 8 * FS_S + 0.08;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, W), new THREE.MeshStandardMaterial({ color: 0x4a2e1a, roughness: 0.6 }));
  board.position.y = TOP + 0.015; group.add(board);
  const px = 1024, sc = px / W, d = FS_S * sc, c0 = px / 2 - 4 * d;
  topPlane(group, W, W, TOP + 0.0305, tex(px, px, (g) => {
    g.fillStyle = '#4a2e1a'; g.fillRect(0, 0, px, px);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#c9a46a' : '#7a5232'; g.fillRect(c0 + c * d, c0 + r * d, d, d); }
    // The four seasons' corners: summer (red), autumn (black), winter (white), spring (green). Canvas y runs down, so rank 1 is at the bottom.
    const tint = [['rgba(170,40,25,.28)', 0, 6], ['rgba(10,10,10,.30)', 6, 6], ['rgba(250,245,230,.30)', 6, 0], ['rgba(40,110,40,.30)', 0, 0]];
    for (const [col, cx, cy] of tint) { g.fillStyle = col; g.fillRect(c0 + cx * d, c0 + cy * d, 2 * d, 2 * d); }
    g.strokeStyle = 'rgba(40,22,10,.75)'; g.lineWidth = 4; // the two diagonals across the centre
    g.beginPath(); g.moveTo(c0 + 2 * d, c0 + 6 * d); g.lineTo(c0 + 6 * d, c0 + 2 * d); g.moveTo(c0 + 2 * d, c0 + 2 * d); g.lineTo(c0 + 6 * d, c0 + 6 * d); g.stroke();
    g.strokeStyle = '#2a170b'; g.lineWidth = 5; g.strokeRect(c0, c0, 8 * d, 8 * d);
  }), { roughness: 0.55 });
  const y = TOP + 0.031, shown = [], G = window.LibrariumRules.fourseasons;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const o = fsPiece(v), c = fsCell(i); o.position.set(c.x, y, c.z); group.add(o); shown.push(o); });
  group.userData.display = shown;
  return y;
}

/* --- Wing III: Shatranj board and pieces */
const SJ_S = 0.09;
function sjCell(i) { const r = i >> 3, c = i & 7; return { x: (c - 3.5) * SJ_S, z: (3.5 - r) * SJ_S }; }
function buildShatranjBoard(group) {
  const W = 8 * SJ_S + 0.08;
  const base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, W), new THREE.MeshStandardMaterial({ color: 0x3a120c, roughness: 0.8 }));
  base.position.y = TOP + 0.015; group.add(base);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * SJ_S * sc;
  const map = tex(px, px, (g) => {
    g.fillStyle = '#6a1c14'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 5000, ['#4a100a', '#8a2e1e'], 1.4);
    g.strokeStyle = '#d8b25a'; g.lineWidth = 4;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo(c0, c0 + i * SJ_S * sc); g.lineTo(c0 + 8 * SJ_S * sc, c0 + i * SJ_S * sc); g.stroke();
      g.beginPath(); g.moveTo(c0 + i * SJ_S * sc, c0); g.lineTo(c0 + i * SJ_S * sc, c0 + 8 * SJ_S * sc); g.stroke();
    }
    g.lineWidth = 2; g.strokeStyle = 'rgba(216,178,90,.6)';
    g.strokeRect(c0 - 16, c0 - 16, 8 * SJ_S * sc + 32, 8 * SJ_S * sc + 32);
    for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; g.beginPath(); g.arc(px / 2 + Math.cos(a) * (px * 0.47), px / 2 + Math.sin(a) * (px * 0.47), 3, 0, TAU); }
  });
  topPlane(group, W, W, TOP + 0.0305, map, { roughness: 0.85 });
  return TOP + 0.031;
}
// Aniconic piece shapes in the style of early Islamic chessmen.
function sjPiece(type, mat) {
  const g = new THREE.Group();
  const lathe = (pts, y = 0) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 20), mat); m.position.y = y; g.add(m); return m; };
  const base = [[0, 0], [0.026, 0], [0.027, 0.006], [0.02, 0.012]];
  if (type === 1) { lathe([...base, [0.019, 0.045], [0.024, 0.05], [0.016, 0.066], [0.005, 0.074], [0, 0.075]]); }
  else if (type === 2) { lathe([...base, [0.017, 0.034], [0.019, 0.04], [0.011, 0.052], [0, 0.056]]); }
  else if (type === 3) { lathe([...base, [0.018, 0.032], [0.016, 0.04], [0, 0.042]]); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.022, 8), mat); t.position.set(0, 0.048, s * 0.008); t.rotation.x = s * 0.35; g.add(t); } }
  else if (type === 4) { lathe([...base, [0.018, 0.03], [0.014, 0.036], [0, 0.038]]); const w = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.012), mat); w.position.set(0.006, 0.046, 0); w.rotation.z = 0.5; g.add(w); }
  else if (type === 5) { lathe([...base, [0.02, 0.036], [0.024, 0.04], [0, 0.04]]); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.016, 0.03), mat); h.position.set(s * 0.01, 0.047, 0); h.rotation.z = -s * 0.25; g.add(h); } }
  else { lathe([[0, 0], [0.02, 0], [0.021, 0.005], [0.015, 0.01], [0.014, 0.024], [0.008, 0.032], [0, 0.034]]); }
  g.userData.mats = [mat];
  return g;
}

/* --- Wing III: the Lewis chessmen (simplified figures, not copies) */
// Simplified Lewis-style figures (our own carving, not copies), each built round its base at y = 0.
const LW_S = 0.088;
const lwSeated = (m, opts) => {
  const g = new THREE.Group();
  const throne = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.06), m); throne.position.y = 0.04; g.add(throne);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.012), m); back.position.set(0, 0.11, -0.026); g.add(back);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.07, 14), m); body.position.set(0, 0.115, 0.004); g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 12), m); head.scale.y = 1.15; head.position.set(0, 0.168, 0.006); g.add(head);
  if (opts.crown) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.017, 0.012, 14, 1, true), m); c.position.set(0, 0.188, 0.006); g.add(c); }
  if (opts.mitre) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.03, 4), m); c.position.set(0, 0.198, 0.006); c.rotation.y = Math.PI / 4; g.add(c); }
  if (opts.sword) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.004, 0.07), m); s.position.set(0, 0.09, 0.04); s.rotation.y = 0.9; g.add(s); }
  if (opts.cheek) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 8), m); a.position.set(0.016, 0.145, 0.022); a.rotation.x = -0.6; g.add(a); }
  if (opts.crozier) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.17, 6), m); c.position.set(0.03, 0.1, 0.03); g.add(c); const t = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.003, 6, 12, Math.PI * 1.5), m); t.position.set(0.03, 0.19, 0.03); g.add(t); }
  return g;
};
const lwWarder = (m, biting) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.12, 14), m); body.position.y = 0.06; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 12), m); head.position.y = biting ? 0.128 : 0.135; g.add(head);
  const helm = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.024, 14), m); helm.position.y = 0.155; g.add(helm);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.008, 3), m); shield.rotation.x = Math.PI / 2; shield.rotation.z = Math.PI; shield.position.set(0, biting ? 0.1 : 0.075, 0.026); g.add(shield);
  return g;
};
const lwKnight = m => {
  const g = new THREE.Group();
  const horse = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.035, 0.03), m); horse.position.y = 0.05; g.add(horse);
  for (const [x, z] of [[-0.026, -0.01], [-0.026, 0.01], [0.026, -0.01], [0.026, 0.01]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.034, 6), m); l.position.set(x, 0.017, z); g.add(l); }
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.04, 0.018), m); neck.position.set(0.04, 0.075, 0); neck.rotation.z = -0.3; g.add(neck);
  const rider = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.06, 12), m); rider.position.set(-0.004, 0.098, 0); g.add(rider);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), m); head.position.set(-0.004, 0.137, 0); g.add(head);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.006, 3), m); shield.rotation.x = Math.PI / 2; shield.position.set(-0.004, 0.09, -0.024); g.add(shield);
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.13, 6), m); spear.position.set(0.012, 0.13, 0.018); g.add(spear);
  return g;
};
const lwPawn = m => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.06, 8), m); p.position.y = 0.03; const g = new THREE.Group(); g.add(p); return g; };
function buildLewis(group) {
  const velvet = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.78), new THREE.MeshLambertMaterial({ color: 0x1d2a3a }));
  velvet.position.y = TOP + 0.02; group.add(velvet);
  const ivory = new THREE.MeshStandardMaterial({ color: 0xe6d9bd, roughness: 0.5 });
  const red = new THREE.MeshStandardMaterial({ color: 0x9a4b3a, roughness: 0.55 });
  const y0 = TOP + 0.04;
  const set = [
    [lwSeated(ivory, { crown: true, sword: true }), -0.45, -0.14], [lwSeated(red, { crown: true, cheek: true }), -0.3, -0.16],
    [lwSeated(ivory, { mitre: true, crozier: true }), -0.14, -0.15], [lwKnight(ivory), 0.03, -0.16],
    [lwWarder(ivory, true), 0.2, -0.15], [lwWarder(red, false), 0.33, -0.15], [lwSeated(red, { crown: true, sword: true }), 0.48, -0.15],
    [lwPawn(ivory), -0.36, 0.17], [lwPawn(red), -0.24, 0.18], [lwPawn(ivory), -0.12, 0.17],
  ];
  for (const [o, x, z] of set) { o.position.set(x, y0, z); o.rotation.y = rand(-0.2, 0.2); group.add(o); }
  for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), ivory); d.position.set(0.12 + (k % 3) * 0.055, y0 + 0.006 + Math.floor(k / 3) * 0.012, 0.18); group.add(d); }
  glassCase(group, 1.3, 0.48, 0.85);
  // Everything but the velvet is the display; a checkered board waits, hidden, for a game.
  group.userData.display = group.children.slice(group.children.indexOf(velvet) + 1);
  const S = LW_S, W = 8 * S + 0.05;
  const board = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, W), new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.6 }));
  slab.position.y = y0 + 0.01; board.add(slab);
  topPlane(board, W, W, y0 + 0.0205, tex(512, 512, (g, w) => {
    const d = w * S / W, o = (w - 8 * d) / 2;
    g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, w);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#e3d3b0' : '#6e4a2c'; g.fillRect(o + c * d, o + r * d, d, d); }
    speckle(g, w, w, 2500, ['#3a2414', '#f2e6cc'], 1.1);
  }), { roughness: 0.6 });
  board.visible = false; group.add(board);
  group.userData.board = board;
  return y0 + 0.021;
}
function glassCase(group, w, h, d) {
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0x9fc4c8, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  glass.position.y = TOP + h / 2 + 0.02; group.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: 0xb98a30 }));
  edges.position.copy(glass.position); group.add(edges);
}

/* --- Wing III: cards. Every face here is an original design in an old style. */
function cardTex(draw, w = 200, h = 320) {
  return tex(w, h, (g) => { draw(g, w, h); });
}
function suitMark(g, suit, x, y, s, col) {
  g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * 0.12;
  if (suit === 'coin') { g.beginPath(); g.arc(0, 0, s * 0.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(0, 0, s * 0.22, 0, TAU); g.fill(); }
  else if (suit === 'cup') { g.beginPath(); g.moveTo(-s * 0.4, -s * 0.4); g.quadraticCurveTo(0, s * 0.35, s * 0.4, -s * 0.4); g.closePath(); g.fill(); g.fillRect(-s * 0.06, -s * 0.05, s * 0.12, s * 0.4); g.fillRect(-s * 0.25, s * 0.35, s * 0.5, s * 0.1); }
  else if (suit === 'sword') { g.beginPath(); g.moveTo(-s * 0.55, s * 0.55); g.lineTo(s * 0.5, -s * 0.5); g.stroke(); g.beginPath(); g.moveTo(-s * 0.45, s * 0.2); g.lineTo(-s * 0.2, s * 0.45); g.stroke(); }
  else { g.beginPath(); g.moveTo(-s * 0.5, s * 0.5); g.lineTo(s * 0.45, -s * 0.45); g.stroke(); g.beginPath(); g.arc(s * 0.45, -s * 0.45, s * 0.12, 0, TAU); g.fill(); }
  g.restore();
}
function buildCards(group) {
  const velvet = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.78), new THREE.MeshLambertMaterial({ color: 0x2a0f0c }));
  velvet.position.y = TOP + 0.02; group.add(velvet);
  const y0 = TOP + 0.042;
  const card = (map, w, h, x, z, rot, back) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.002, h), [back, back, new THREE.MeshStandardMaterial({ map, roughness: 0.6 }), back, back, back]);
    m.position.set(x, y0 + Math.random() * 0.002, z); m.rotation.y = rot; group.add(m); return m;
  };
  const backMat = new THREE.MeshStandardMaterial({ color: 0x5a2a1a, roughness: 0.7 });
  // Mamluk-style: tall, gold and blue, ornament instead of figures.
  ['coin', 'cup', 'sword', 'stick'].forEach((suit, k) => {
    const map = cardTex((g, w, h) => {
      g.fillStyle = '#1d3a6e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d9b04a'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
      g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
      for (let i = 0; i < 3; i++) suitMark(g, suit, w / 2, 80 + i * 80, 52, '#e2bd5a');
      g.strokeStyle = 'rgba(226,189,90,.5)'; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w / 2, h / 2, 30 + i * 18, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
    }, 180, 420);
    card(map, 0.085, 0.2, -0.47 + k * 0.1, -0.12, -0.15 + k * 0.1, backMat);
  });
  // A Chinese-style narrow money card.
  [3, 7].forEach((n, k) => {
    const map = cardTex((g, w, h) => {
      g.fillStyle = '#efe3c5'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
      for (let i = 0; i < n; i++) { const y = 40 + i * ((h - 80) / Math.max(1, n - 1)); g.strokeStyle = '#7a2a1c'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, y, 16, 0, TAU); g.stroke(); g.strokeRect(w / 2 - 5, y - 5, 10, 10); }
    }, 120, 420);
    card(map, 0.05, 0.17, 0.0 + k * 0.065, -0.14, 0.05 - k * 0.12, backMat);
  });
  // Early European Latin-suited pip cards.
  [['coin', 3], ['cup', 4], ['sword', 2], ['stick', 5], ['coin', 6]].forEach(([suit, n], k) => {
    const map = cardTex((g, w, h) => {
      g.fillStyle = '#f2e8cf'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, ['#c9b68e'], 1.2);
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
      const col = { coin: '#c48a1e', cup: '#a3301e', sword: '#2a4a7a', stick: '#3a6a2a' }[suit];
      for (let i = 0; i < n; i++) { const cols = n > 3 ? 2 : 1, cx = cols === 2 ? w / 2 + (i % 2 ? 40 : -40) : w / 2, rows = Math.ceil(n / cols), ry = Math.floor(i / cols); suitMark(g, suit, cx, (h / (rows + 1)) * (ry + 1), 54, col); }
    }, 200, 320);
    card(map, 0.11, 0.17, 0.2 + k * 0.075, 0.12, -0.25 + k * 0.12, backMat);
  });
  glassCase(group, 1.3, 0.3, 0.85);
  group.userData.display = group.children.slice(group.children.indexOf(velvet) + 1); // a game of piquet clears the velvet
  return y0;
}
function buildTarot(group) {
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), new THREE.MeshLambertMaterial({ color: 0x1d2a1a }));
  stand.position.y = TOP + 0.02; group.add(stand);
  const before = group.children.length;
  const easel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 0.02), MAT.woodDark); easel.position.set(0, TOP + 0.13, -0.1); easel.rotation.x = -0.25; group.add(easel);
  const designs = [
    (g, w, h) => { g.fillStyle = '#c0392b'; g.beginPath(); g.arc(w / 2, h * 0.38, 46, 0, TAU); g.fill(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.strokeStyle = '#c0392b'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 56, h * 0.38 + Math.sin(a) * 56); g.lineTo(w / 2 + Math.cos(a) * 80, h * 0.38 + Math.sin(a) * 80); g.stroke(); } },
    (g, w, h) => { g.fillStyle = '#e8e2d0'; g.beginPath(); g.arc(w / 2, h * 0.38, 52, 0, TAU); g.fill(); g.fillStyle = '#d9b04a'; g.beginPath(); g.arc(w / 2 + 22, h * 0.36, 50, 0, TAU); g.fill(); },
    (g, w, h) => { g.fillStyle = '#2a5aa0'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, r = i % 2 ? 22 : 58; g.lineTo(w / 2 + Math.cos(a) * r, h * 0.38 + Math.sin(a) * r); } g.closePath(); g.fill(); },
    (g, w, h) => { g.strokeStyle = '#6a3a1a'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h * 0.4, 62, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(w / 2, h * 0.4); g.lineTo(w / 2 + Math.cos(a) * 62, h * 0.4 + Math.sin(a) * 62); g.stroke(); } },
    (g, w, h) => { g.fillStyle = '#7a6a5a'; g.fillRect(w / 2 - 34, h * 0.22, 68, 150); for (let i = 0; i < 4; i++) g.fillRect(w / 2 - 34 + i * 20, h * 0.18, 12, 20); g.fillStyle = '#e8a33a'; g.beginPath(); g.moveTo(w / 2 + 20, h * 0.1); g.lineTo(w / 2 + 6, h * 0.2); g.lineTo(w / 2 + 18, h * 0.2); g.lineTo(w / 2 + 2, h * 0.3); g.lineTo(w / 2 + 34, h * 0.16); g.lineTo(w / 2 + 22, h * 0.16); g.closePath(); g.fill(); },
    (g, w, h) => { g.fillStyle = '#3a6a2a'; g.beginPath(); g.arc(w / 2, h * 0.26, 18, 0, TAU); g.fill(); g.fillRect(w / 2 - 16, h * 0.31, 32, 90); g.strokeStyle = '#3a6a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 + 16, h * 0.36); g.lineTo(w / 2 + 52, h * 0.24); g.stroke(); g.fillStyle = '#c48a1e'; g.beginPath(); g.arc(w / 2 + 56, h * 0.22, 12, 0, TAU); g.fill(); },
  ];
  designs.forEach((draw, k) => {
    const map = cardTex((g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e9c766'); gr.addColorStop(0.5, '#c79a34'); gr.addColorStop(1, '#e2bb5a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(120,80,20,.35)';
      for (let x = 14; x < w; x += 14) for (let y = 14; y < h; y += 14) { g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
      g.strokeStyle = '#6a4a14'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
      draw(g, w, h);
      g.fillStyle = 'rgba(90,60,20,.5)'; g.fillRect(24, h * 0.78, w - 48, 6);
    }, 200, 400);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.003), [MAT.woodDark, MAT.woodDark, MAT.woodDark, MAT.woodDark, new THREE.MeshStandardMaterial({ map, roughness: 0.35, metalness: 0.35 }), MAT.woodDark]);
    m.position.set(-0.45 + k * 0.18, TOP + 0.16, -0.08); m.rotation.x = -0.25; m.rotation.z = rand(-0.03, 0.03); group.add(m);
  });
  glassCase(group, 1.25, 0.42, 0.7);
  // The easel and its case are put away while a game of tarocchi is played on the stand.
  group.userData.display = group.children.slice(before);
  const baize = topPlane(group, 1.16, 0.56, TOP + 0.0405, tex(256, 128, (g, w, h) => {
    g.fillStyle = '#1f3a24'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.03, 0.1)})`; g.fillRect(rand(0, w), rand(0, h), 1, 1); }
  }), { roughness: 0.95 });
  baize.visible = false; group.userData.baize = baize;
  return TOP + 0.041;
}
/* --- Pack styles. Every card table numbers its cards the same way (suit * 13 + rank, rank 0 the ace), so one
 * painter can draw any card in any of the four suit systems that spread across Europe: French (spades, hearts,
 * diamonds, clubs), German (leaves, hearts, bells, acorns), Swiss (shields, roses, bells, acorns) and Latin
 * (swords, cups, coins, batons). Suit k of one system stands for suit k of every other, as players matched them.
 * All the faces are our own drawings in the old styles. */
const PACK_STYLES = ['french', 'german', 'swiss', 'latin'];
const PACK_LABEL = { french: 'French', german: 'German', swiss: 'Swiss', latin: 'Latin' };
const PACK_SUITS = { french: ['spade', 'heart', 'diamond', 'club'], german: ['leaf', 'gheart', 'bell', 'acorn'], swiss: ['shield', 'rose', 'bell', 'acorn'], latin: ['sword', 'cup', 'coin', 'baton'] };
// The court cards' letters: French jack, queen, king; German and Swiss Unter, Ober, king; Italian fante, cavallo, re.
const PACK_COURT = { french: ['J', 'Q', 'K'], german: ['U', 'O', 'K'], swiss: ['U', 'O', 'K'], latin: ['F', 'C', 'R'] };
// The words a game's messages use, so a change of pack changes the names too.
const PACK_WORDS = {
  french: { suits: ['spades', 'hearts', 'diamonds', 'clubs'], courts: [['jack', 'jacks'], ['queen', 'queens'], ['king', 'kings']] },
  german: { suits: ['leaves', 'hearts', 'bells', 'acorns'], courts: [['Unter', 'Unters'], ['Ober', 'Obers'], ['king', 'kings']] },
  swiss: { suits: ['shields', 'roses', 'bells', 'acorns'], courts: [['Under', 'Unders'], ['Ober', 'Obers'], ['king', 'kings']] },
  latin: { suits: ['swords', 'cups', 'coins', 'batons'], courts: [['knave', 'knaves'], ['knight', 'knights'], ['king', 'kings']] },
};
// The tables that offer the switch, and the pack each game is played with by default.
const PACK_TABLES = { piquet: 'french', whist: 'french', cribbage: 'french', bezique: 'french', scopa: 'latin', euchre: 'french', karnoffel: 'german', ombre: 'french', conquian: 'french', cassino: 'french', hearts: 'french', pinochle: 'french', skat: 'french', primero: 'french', popejoan: 'french', nainjaune: 'french', ecarte: 'french', gin: 'french' };
let packNow = 'french';
const packFor = g => (PACK_TABLES[g.id] ? ((store.packs || {})[g.id] || PACK_TABLES[g.id]) : 'french');
function packText(text, from, to) {
  if (!text || from === to) return text;
  const A = PACK_WORDS[from], B = PACK_WORDS[to], map = new Map();
  A.suits.forEach((w, k) => map.set(w, B.suits[k]));
  A.courts.forEach((pair, k) => pair.forEach((w, j) => map.set(w.toLowerCase(), B.courts[k][j])));
  const re = new RegExp('\\b(' + [...map.keys()].join('|') + ')\\b', 'gi');
  return text.replace(re, w => { const out = map.get(w.toLowerCase()); return /^[A-Z]/.test(w) && /^[a-z]/.test(out) ? out[0].toUpperCase() + out.slice(1) : out; });
}
// A message from the game in hand, in the words of the pack on the table.
const asPack = t => (mode === 'play' && play.game && PACK_TABLES[play.game.id] ? packText(t, PACK_TABLES[play.game.id], packNow) : t);

const PACK_COL = { spade: '#1c1c1c', club: '#1c1c1c', heart: '#b3261e', diamond: '#b3261e', leaf: '#2f6b2a', gheart: '#b3261e', bell: '#c8901e', acorn: '#7a4a1e', shield: '#b3261e', rose: '#b3261e', sword: '#2a4a7a', cup: '#a3301e', coin: '#c48a1e', baton: '#3a6a2a' };
function packMark(g, kind, x, y, s) {
  const col = PACK_COL[kind], ink = 'rgba(30,18,8,.85)';
  g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = Math.max(1, s * 0.06); g.lineJoin = 'round';
  const heart = () => { g.beginPath(); g.moveTo(0, s * 0.42); g.bezierCurveTo(-s * 0.62, -s * 0.02, -s * 0.36, -s * 0.52, 0, -s * 0.2); g.bezierCurveTo(s * 0.36, -s * 0.52, s * 0.62, -s * 0.02, 0, s * 0.42); g.closePath(); };
  switch (kind) {
    case 'spade': case 'heart': case 'diamond': case 'club':
      g.font = `${Math.round(s * 1.1)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText({ spade: '♠', heart: '♥', diamond: '♦', club: '♣' }[kind], 0, s * 0.05); break;
    case 'leaf': // a linden leaf, stalk down
      g.beginPath(); g.moveTo(0, s * 0.3); g.bezierCurveTo(-s * 0.62, s * 0.05, -s * 0.4, -s * 0.5, 0, -s * 0.5); g.bezierCurveTo(s * 0.4, -s * 0.5, s * 0.62, s * 0.05, 0, s * 0.3); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, s * 0.3); g.lineTo(0, s * 0.52); g.moveTo(0, s * 0.2); g.lineTo(0, -s * 0.36); g.stroke(); break;
    case 'gheart': heart(); g.fill(); g.stroke(); break; // the German heart, drawn rather than printed
    case 'bell': // a sleigh bell: a ball with a slot and a loop
      g.beginPath(); g.arc(0, s * 0.04, s * 0.38, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-s * 0.3, s * 0.06); g.lineTo(s * 0.3, s * 0.06); g.stroke();
      g.beginPath(); g.arc(0, s * 0.24, s * 0.06, 0, TAU); g.fillStyle = ink; g.fill();
      g.beginPath(); g.arc(0, -s * 0.4, s * 0.09, 0, TAU); g.stroke(); break;
    case 'acorn':
      g.beginPath(); g.ellipse(0, s * 0.1, s * 0.24, s * 0.34, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#4a2a10'; g.beginPath(); g.ellipse(0, -s * 0.16, s * 0.3, s * 0.16, 0, Math.PI, TAU); g.lineTo(s * 0.3, -s * 0.12); g.lineTo(-s * 0.3, -s * 0.12); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, -s * 0.3); g.lineTo(s * 0.06, -s * 0.48); g.stroke(); break;
    case 'shield': // a heater shield, quartered
      g.beginPath(); g.moveTo(-s * 0.36, -s * 0.42); g.lineTo(s * 0.36, -s * 0.42); g.lineTo(s * 0.36, 0); g.quadraticCurveTo(s * 0.32, s * 0.36, 0, s * 0.5); g.quadraticCurveTo(-s * 0.32, s * 0.36, -s * 0.36, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#e8c45a'; g.fillRect(-s * 0.36, -s * 0.12, s * 0.72, s * 0.14); g.strokeRect(-s * 0.36, -s * 0.12, s * 0.72, s * 0.14); break;
    case 'rose':
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * s * 0.22, Math.sin(a) * s * 0.22, s * 0.2, 0, TAU); g.fill(); g.stroke(); }
      g.fillStyle = '#e8c45a'; g.beginPath(); g.arc(0, 0, s * 0.13, 0, TAU); g.fill(); g.stroke(); break;
    case 'sword':
      g.strokeStyle = col; g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(0, -s * 0.52); g.lineTo(0, s * 0.3); g.stroke();
      g.strokeStyle = '#c8901e'; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(-s * 0.24, s * 0.26); g.lineTo(s * 0.24, s * 0.26); g.moveTo(0, s * 0.3); g.lineTo(0, s * 0.48); g.stroke(); break;
    case 'cup':
      g.beginPath(); g.moveTo(-s * 0.34, -s * 0.4); g.quadraticCurveTo(-s * 0.3, s * 0.06, 0, s * 0.08); g.quadraticCurveTo(s * 0.3, s * 0.06, s * 0.34, -s * 0.4); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c8901e'; g.fillRect(-s * 0.05, s * 0.08, s * 0.1, s * 0.28); g.beginPath(); g.ellipse(0, s * 0.4, s * 0.24, s * 0.07, 0, 0, TAU); g.fill(); g.stroke(); break;
    case 'coin':
      g.beginPath(); g.arc(0, 0, s * 0.42, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(90,50,10,.8)'; g.beginPath(); g.arc(0, 0, s * 0.26, 0, TAU); g.stroke();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.1, Math.sin(a) * s * 0.1); g.lineTo(Math.cos(a) * s * 0.24, Math.sin(a) * s * 0.24); g.stroke(); } break;
    case 'baton':
      g.rotate(-0.5); g.beginPath(); g.moveTo(-s * 0.08, s * 0.5); g.lineTo(s * 0.08, s * 0.5); g.lineTo(s * 0.13, -s * 0.5); g.lineTo(-s * 0.13, -s * 0.5); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c8901e'; for (const t of [-0.25, 0.05, 0.32]) { g.beginPath(); g.ellipse(0, s * t, s * 0.12, s * 0.04, 0, 0, TAU); g.fill(); } break;
  }
  g.restore();
}
// A court figure, shoulders up: the crown, hat or cap tells king, queen or Ober, and jack, Unter or fante apart.
function packCourt(g, w, h, kind, k, style) {
  const col = PACK_COL[kind], cx = w / 2, cy = h * 0.54;
  g.save();
  g.fillStyle = col; g.strokeStyle = 'rgba(30,18,8,.85)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(cx - 40, cy + 62); g.quadraticCurveTo(cx - 38, cy + 6, cx, cy + 4); g.quadraticCurveTo(cx + 38, cy + 6, cx + 40, cy + 62); g.closePath(); g.fill(); g.stroke(); // robe
  g.fillStyle = '#e8c45a'; g.fillRect(cx - 4, cy + 8, 8, 52); // its border
  g.fillStyle = '#ecd2ae'; g.beginPath(); g.arc(cx, cy - 16, 18, 0, TAU); g.fill(); g.stroke(); // face
  g.fillStyle = '#1c1c1c'; g.beginPath(); g.arc(cx - 6, cy - 18, 1.8, 0, TAU); g.arc(cx + 6, cy - 18, 1.8, 0, TAU); g.fill();
  if (k === 2 || (k === 1 && style === 'latin')) { g.fillStyle = '#5a3a1a'; g.beginPath(); g.moveTo(cx - 12, cy - 4); g.quadraticCurveTo(cx, cy + 14, cx + 12, cy - 4); g.fill(); } // a beard for kings and the cavallo
  if (k === 2) { // a crown
    g.fillStyle = '#e8b83a'; g.beginPath(); g.moveTo(cx - 19, cy - 30); for (let i = 0; i <= 4; i++) { g.lineTo(cx - 19 + i * 9.5, cy - (i % 2 ? 40 : 52)); } g.lineTo(cx + 19, cy - 30); g.closePath(); g.fill(); g.stroke();
  } else if (k === 1 && style === 'french') { // a queen's veil and circlet
    g.fillStyle = 'rgba(240,232,214,.95)'; g.beginPath(); g.moveTo(cx - 22, cy - 22); g.quadraticCurveTo(cx, cy - 50, cx + 22, cy - 22); g.lineTo(cx + 26, cy + 8); g.lineTo(cx + 18, cy - 14); g.quadraticCurveTo(cx, cy - 38, cx - 18, cy - 14); g.lineTo(cx - 26, cy + 8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8b83a'; g.fillRect(cx - 14, cy - 36, 28, 5);
  } else if (k === 1) { // the Ober or the cavallo: a broad hat with a feather
    g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy - 32, 28, 7, 0, 0, TAU); g.fill(); g.stroke(); g.fillRect(cx - 14, cy - 46, 28, 14);
    g.strokeStyle = '#e8e0c8'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 10, cy - 44); g.quadraticCurveTo(cx + 30, cy - 66, cx + 40, cy - 46); g.stroke();
  } else { // the jack, Unter or fante: a soft cap
    g.fillStyle = col; g.beginPath(); g.moveTo(cx - 20, cy - 26); g.quadraticCurveTo(cx - 6, cy - 54, cx + 24, cy - 36); g.lineTo(cx + 18, cy - 26); g.closePath(); g.fill(); g.stroke();
  }
  g.restore();
  packMark(g, kind, cx + 30, cy + 24, 26); // the suit sign held at the shoulder
}
const crFaceCache = new Map();
// The Joker (card 52), the Best Bower of 1860s American euchre packs: a jester, the same in every pack.
function jokerFace() {
  return cardTex((g, w, h) => {
    g.fillStyle = '#f7f2e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#8a1e14'; g.font = '700 15px "Montserrat",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [...'JOKER'].forEach((ch, i) => { g.fillText(ch, 18, 22 + i * 16); g.save(); g.translate(w - 18, h - 22 - i * 16); g.rotate(Math.PI); g.fillText(ch, 0, 0); g.restore(); });
    const cx = w / 2, cy = h * 0.56;
    g.save(); g.strokeStyle = 'rgba(30,18,8,.85)'; g.lineWidth = 2;
    g.fillStyle = '#2a4a7a'; g.beginPath(); g.moveTo(cx - 38, cy + 64); g.quadraticCurveTo(cx - 36, cy + 4, cx, cy + 2); g.quadraticCurveTo(cx + 36, cy + 4, cx + 38, cy + 64); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c8901e'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx - 26 + k * 13, cy + 8 + (k % 2) * 6, 6, 0, TAU); g.fill(); g.stroke(); } // the ruff
    g.fillStyle = '#ecd2ae'; g.beginPath(); g.arc(cx, cy - 16, 17, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#1c1c1c'; g.beginPath(); g.arc(cx - 6, cy - 18, 1.8, 0, TAU); g.arc(cx + 6, cy - 18, 1.8, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx, cy - 12, 7, 0.2, Math.PI - 0.2); g.stroke(); // a grin
    // the fool's cap: two horns with bells
    g.fillStyle = '#b3261e'; g.beginPath(); g.moveTo(cx - 16, cy - 28); g.quadraticCurveTo(cx - 34, cy - 58, cx - 46, cy - 40); g.quadraticCurveTo(cx - 26, cy - 44, cx, cy - 34); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2f6b2a'; g.beginPath(); g.moveTo(cx + 16, cy - 28); g.quadraticCurveTo(cx + 34, cy - 58, cx + 46, cy - 40); g.quadraticCurveTo(cx + 26, cy - 44, cx, cy - 34); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8b83a'; for (const x of [-46, 46]) { g.beginPath(); g.arc(cx + x, cy - 40, 5, 0, TAU); g.fill(); g.stroke(); }
    g.restore();
  }, 140, 210);
}
// Where the pips go on the French number cards, as on a real pack: x in columns (-1 left, 0 middle, 1 right),
// y from the top of the pip field (0) to the bottom (1).
const FRENCH_PIPS = (() => {
  const side = ys => ys.flatMap(y => [[-1, y], [1, y]]), mid = ys => ys.map(y => [0, y]);
  return { 2: mid([0, 1]), 3: mid([0, 0.5, 1]), 4: side([0, 1]), 5: [...side([0, 1]), ...mid([0.5])], 6: side([0, 0.5, 1]),
    7: [...side([0, 0.5, 1]), ...mid([0.25])], 8: [...side([0, 0.5, 1]), ...mid([0.25, 0.75])],
    9: [...side([0, 1 / 3, 2 / 3, 1]), ...mid([0.5])], 10: [...side([0, 1 / 3, 2 / 3, 1]), ...mid([1 / 6, 5 / 6])] };
})();
function crFace(c, style = packNow) {
  const key = style + c;
  if (crFaceCache.has(key)) return crFaceCache.get(key);
  if (c === 52) { const j = jokerFace(); for (const st of PACK_STYLES) crFaceCache.set(st + c, j); return j; }
  const rk = c % 13, su = (c / 13) | 0, kind = PACK_SUITS[style][su], court = rk >= 10 ? rk - 10 : -1;
  const french = style === 'french', col = french ? (su === 1 || su === 2 ? '#b3261e' : '#1c1c1c') : '#2a1a0c';
  const label = court >= 0 ? PACK_COURT[style][court] : rk === 0 ? 'A' : String(rk + 1);
  // Drawn on a 140 by 210 grid, at one and a half times that, so the faces stay sharp when the view is close.
  const map = cardTex((g, W, H) => {
    g.scale(W / 140, H / 210); const w = 140, h = 210;
    g.fillStyle = french ? '#f7f2e6' : '#f2e8cf'; g.fillRect(0, 0, w, h);
    if (!french) speckle(g, w, h, 160, ['#d9c89e'], 1);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10);
    // The corner index: large, so a card can be read across the table without zooming in.
    const corner = () => {
      g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `700 ${label.length > 1 ? 29 : 36}px "Montserrat",sans-serif`;
      if (label.length > 1) { g.save(); g.translate(22, 28); g.scale(0.86, 1); g.fillText(label, 0, 0); g.restore(); } else g.fillText(label, 22, 28);
      packMark(g, kind, 22, 60, 24);
    };
    corner(); g.save(); g.translate(w, h); g.rotate(Math.PI); corner(); g.restore();
    if (court >= 0) packCourt(g, w, h, kind, court, style);
    else if (rk === 0) packMark(g, kind, w / 2, h / 2, french ? 84 : 70);
    else if (french) { // the pips as on a real card: the six of spades has six spades, the lower ones upside down
      for (const [cx, cy] of FRENCH_PIPS[rk + 1]) {
        const x = w / 2 + cx * 25, y = 36 + cy * (h - 72);
        if (cy > 0.5) { g.save(); g.translate(x, y); g.rotate(Math.PI); packMark(g, kind, 0, 0, 25); g.restore(); } else packMark(g, kind, x, y, 25);
      }
    } else { // the old pip cards: the suit sign repeated, in two columns
      const n = rk + 1, cols = n > 3 ? 2 : 1, rows = Math.ceil(n / cols), s = n > 8 ? 26 : n > 5 ? 30 : 36;
      for (let i = 0; i < n; i++) {
        const lastOdd = cols === 2 && n % 2 && i === n - 1, x = cols === 1 || lastOdd ? w / 2 : w / 2 + (i % 2 ? 24 : -24);
        const r = cols === 1 ? i : Math.floor(i / 2), y = 48 + (h - 96) * (rows === 1 ? 0.5 : r / (rows - 1));
        packMark(g, kind, x, y, s);
      }
    }
  }, 210, 315);
  crFaceCache.set(key, map); return map;
}
// Redraw every card on a table in another pack, in place.
function reskinCards(group, style) {
  group.traverse(o => { if (o.userData.face !== undefined && o.userData.mats && o.userData.mats[0]) { o.userData.mats[0].map = crFace(o.userData.face, style); o.userData.mats[0].needsUpdate = true; } });
}
/* --- Wing IV: the card room. Two tables (Scopa and Bézique) and two displays (court cards, and cards put to
 * other uses). Every face is our own drawing in an old style, not a copy of a real pack. */
function cardTable(group, cloth, W = 1.2, D = 0.86) {
  const table = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, D), new THREE.MeshStandardMaterial({ color: 0x4a2a16, roughness: 0.5 }));
  table.position.y = TOP + 0.015; group.add(table);
  topPlane(group, W - 0.06, D - 0.06, TOP + 0.0305, tex(512, 384, (g, w, h) => {
    g.fillStyle = cloth[0]; g.fillRect(0, 0, w, h); speckle(g, w, h, 4500, cloth.slice(1), 1.2);
    g.strokeStyle = 'rgba(220,200,140,.35)'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
  }), { roughness: 0.95 });
  return TOP + 0.031;
}
function buildScopa(group) {
  const y = cardTable(group, ['#24426a', '#1d3858', '#2c4c78', '#1a3352']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'latin'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // Four open cards, with the settebello among them; three cards to each hand; the stock; a scopa across a pile.
  [2 * 13 + 6, 0 * 13 + 3, 1 * 13 + 11, 3 * 13 + 1].forEach((c, i) => put(c, (i - 1.5) * 0.08, 0, (i - 1.5) * 0.04));
  for (let i = 0; i < 3; i++) { put(1 * 13 + i, (i - 1) * 0.075, 0.29, 0); put(0, (i - 1) * 0.05, -0.29, Math.PI, true); }
  for (let k = 0; k < 8; k++) put(3 * 13 + 2, -0.5, 0, Math.PI / 2, true);
  for (let k = 0; k < 5; k++) put(0 * 13 + 2, 0.46, 0.16, Math.PI / 2, true);
  put(1 * 13 + 4, 0.49, 0.18, Math.PI / 2 + 0.1);
  group.userData.display = shown;
  return y;
}
// A bézique marker: a little box with two dials, the way scores were kept.
function bzMarker(group, x, z, y) {
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.09), MAT.woodDark); box.position.set(x, y + 0.0125, z); group.add(box);
  const face = topPlane(group, 0.15, 0.08, y + 0.0255, tex(300, 160, (g, w, h) => {
    g.fillStyle = '#efe3c5'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a1a'; g.lineWidth = 3;
    for (const cx of [w * 0.27, w * 0.73]) {
      g.beginPath(); g.arc(cx, h / 2, 58, 0, TAU); g.stroke();
      g.fillStyle = '#3a2a1a'; g.font = '16px "Amethysta",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2; g.fillText(String(k), cx + Math.cos(a) * 44, h / 2 + Math.sin(a) * 44); }
      g.strokeStyle = '#8a1e14'; g.beginPath(); g.moveTo(cx, h / 2); g.lineTo(cx + Math.cos(k0(cx)) * 34, h / 2 + Math.sin(k0(cx)) * 34); g.stroke(); g.strokeStyle = '#3a2a1a';
    }
    function k0(cx) { return cx < w / 2 ? -1.1 : 0.7; }
  }), { roughness: 0.6 });
  return [box, face];
}
const BEZIQUE_FACE = b => window.LibrariumRules.bezique.face(b);
function buildBezique(group) {
  const y = cardTable(group, ['#6a1e1a', '#5a1814', '#7a2620', '#4e1410']), shown = [];
  const put = (b, x, z, ry, down) => { const m = crCard(BEZIQUE_FACE(b), b, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // On display: bézique (queen of spades, jack of diamonds) and a royal marriage laid down, the stock with hearts turned up.
  [0 * 8 + 4, 2 * 8 + 3].forEach((b, i) => put(b, -0.1 + i * 0.062, 0.14, 0));
  [1 * 8 + 5, 1 * 8 + 4].forEach((b, i) => put(b, 0.1 + i * 0.062, 0.14, 0));
  for (let i = 0; i < 6; i++) put(3 * 8 + i, (i - 2.5) * 0.065, 0.3, 0);
  for (let i = 0; i < 8; i++) put(0, (i - 3.5) * 0.045, -0.3, Math.PI, true);
  for (let k = 0; k < 10; k++) put(0, -0.52, -0.02, Math.PI / 2, true);
  put(1 * 8 + 6, -0.47, 0.02, Math.PI / 2);
  shown.push(...bzMarker(group, 0.4, -0.15, y));
  group.userData.display = shown;
  return y;
}
// The court card easel: one figure from each tradition, and how they changed.
function buildCourtCards(group) {
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.62), new THREE.MeshLambertMaterial({ color: 0x2a1a10 }));
  stand.position.y = TOP + 0.02; group.add(stand);
  const easel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.02), MAT.woodDark); easel.position.set(0, TOP + 0.15, -0.1); easel.rotation.x = -0.25; group.add(easel);
  const big = (draw, under) => cardTex((g, w, h) => {
    g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, ['#dccca4'], 1.2);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    draw(g, w, h);
    if (under) { g.fillStyle = '#2a1a0c'; g.font = '600 22px "Almendra SC",Georgia,serif'; g.textAlign = 'center'; g.fillText(under, w / 2, h - 24); }
  }, 200, 320);
  const figure = (g, w, h, kind, k, style, dy = 0) => { g.save(); g.translate(w / 2, h / 2 + dy); g.scale(1.45, 1.45); g.translate(-70, -105); packCourt(g, 140, 210, kind, k, style); g.restore(); };
  const cards = [
    big((g, w, h) => { figure(g, w, h, 'spade', 2, 'french', 6); g.fillStyle = '#1c1c1c'; g.font = '600 24px "Almendra SC",Georgia,serif'; g.textAlign = 'center'; g.fillText('DAVID', w / 2, 40); }, 'Rouen, c. 1565'),
    big((g, w, h) => { // the king of hearts with his sword behind his head
      g.save(); g.strokeStyle = '#8a8a90'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.22, h * 0.68); g.lineTo(w * 0.72, h * 0.16); g.stroke();
      g.strokeStyle = '#c8901e'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.18, h * 0.6); g.lineTo(w * 0.3, h * 0.74); g.stroke(); g.restore();
      figure(g, w, h, 'heart', 2, 'french', 10);
    }, 'English, 18th c.'),
    big((g, w, h) => figure(g, w, h, 'acorn', 1, 'german', 4), 'German Ober'),
    big((g, w, h) => figure(g, w, h, 'coin', 2, 'latin', 4), 'Italian re'),
    big((g, w, h) => { // a double-ended queen: the figure cut at the waist and mirrored
      g.save(); g.beginPath(); g.rect(0, 0, w, h / 2); g.clip(); figure(g, w, h, 'diamond', 1, 'french', -46); g.restore();
      g.save(); g.translate(w, h); g.rotate(Math.PI); g.beginPath(); g.rect(0, 0, w, h / 2); g.clip(); figure(g, w, h, 'diamond', 1, 'french', -46); g.restore();
      g.strokeStyle = 'rgba(58,42,26,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, h / 2); g.lineTo(w - 30, h / 2); g.stroke();
    }, ''),
  ];
  cards.forEach((map, k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.208, 0.003), [MAT.woodDark, MAT.woodDark, MAT.woodDark, MAT.woodDark, new THREE.MeshStandardMaterial({ map, roughness: 0.55 }), MAT.woodDark]);
    m.position.set(-0.46 + k * 0.23, TOP + 0.17, -0.08); m.rotation.x = -0.25; m.rotation.z = rand(-0.03, 0.03); group.add(m);
  });
  // A small fan of ordinary courts in front, in all four packs.
  ['french', 'german', 'swiss', 'latin'].forEach((st, k) => { const m = crCard(12 + k * 13 - 1, 0, st); m.position.set(-0.27 + k * 0.18, TOP + 0.042, 0.17); m.rotation.y = (k - 1.5) * 0.08; group.add(m); });
  glassCase(group, 1.3, 0.42, 0.72);
  return TOP + 0.041;
}
// Cards that were never played with: money, a reply, an admission ticket, a note, an invitation.
function buildNotForPlay(group) {
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.78), new THREE.MeshLambertMaterial({ color: 0x2a0c10 }));
  base.position.y = TOP + 0.02; group.add(base);
  const y0 = TOP + 0.042;
  // A sloped board covered in dark cloth, so the cards stand up to be read.
  const board = new THREE.Group(); board.position.set(0, TOP + 0.2, -0.05); board.rotation.x = -0.5; group.add(board);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.34, 0.02), new THREE.MeshStandardMaterial({ color: 0x3a0f14, roughness: 0.95 })); board.add(cloth);
  const back = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.8 });
  let slot = 0;
  const lay = (map, _x, _z, rot) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.235, 0.002), [back, back, back, back, new THREE.MeshStandardMaterial({ map, roughness: 0.75 }), back]); m.position.set(-0.46 + slot++ * 0.23, 0, 0.012); m.rotation.z = rot * 0.4; board.add(m); return m; };
  const paper = (g, w, h, tint = '#efe3c5', dirt = 0) => { g.fillStyle = tint; g.fillRect(0, 0, w, h); speckle(g, w, h, 500 + dirt * 1500, ['#cdb98c', '#bba67a'], 1.4); if (dirt) { g.fillStyle = 'rgba(90,70,40,.18)'; g.beginPath(); g.ellipse(w * 0.7, h * 0.3, 60, 40, 0.5, 0, TAU); g.fill(); } };
  const hand = (g, lines, x, y, size = 20, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#2a1e14'; g.font = `italic ${size}px Georgia,serif`; g.textAlign = 'center'; lines.forEach((t, i) => g.fillText(t, 0, i * size * 1.3)); g.restore(); };
  // Card money, New France: the blank back of a playing card, a value, a stamp and three signatures.
  lay(cardTex((g, w, h) => {
    paper(g, w, h);
    hand(g, ['Quatre', 'Livres'], w / 2, 90, 28);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 190, 26, 0, TAU); g.stroke();
    g.fillStyle = '#3a2a1a'; g.font = '34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⚜', w / 2, 192);
    hand(g, ['de Meulles'], w / 2, 260, 18, -0.08); hand(g, ['~ ~ ~'], w * 0.3, 290, 16); hand(g, ['~ ~'], w * 0.72, 292, 16);
    g.fillStyle = '#1e2a3a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(26, 0); g.lineTo(0, 26); g.fill(); g.beginPath(); g.moveTo(w, h); g.lineTo(w - 26, h); g.lineTo(w, h - 26); g.fill(); // clipped corners
  }), -0.44, -0.1, 0.12, 1.05);
  // Grace's card: a six of hearts carrying the reply to an ultimatum.
  lay(cardTex((g, w, h) => {
    paper(g, w, h, '#f4ecd8', 1);
    g.fillStyle = '#b3261e'; g.font = '44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) g.fillText('♥', w / 2 + (i % 2 ? 40 : -40), 70 + Math.floor(i / 2) * 90);
    hand(g, ['Tell your master', 'I despise', 'his offer'], w / 2, 130, 19, -0.12);
  }), -0.2, 0.14, -0.1);
  // A ticket to lectures in Philadelphia, written on the back of a card.
  lay(cardTex((g, w, h) => { paper(g, w, h); hand(g, ['Admit', 'Mr. ——', 'to the', 'Lectures', '1765'], w / 2, 70, 21); }), 0.04, -0.12, 0.06);
  // Voltaire's calling note on a soiled card.
  lay(cardTex((g, w, h) => { paper(g, w, h, '#e9dcbc', 2); hand(g, ['M. de Voltaire', 'est venu', 'quatre fois'], w / 2, 120, 21, -0.05); }), 0.27, 0.13, -0.16);
  // An invitation to a ball, on the plain back of another.
  lay(cardTex((g, w, h) => { paper(g, w, h, '#f2e8d2'); g.strokeStyle = '#8a6a2a'; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, h - 40); hand(g, ['The favour of', 'your Company', 'is desired', 'at a Ball'], w / 2, 100, 20); }), 0.47, -0.1, 0.18);
  glassCase(group, 1.3, 0.42, 0.85);
  return y0;
}

// Euchre: on display, the Joker (the Best Bower) with the right and left bowers, and a hand laid out.
function buildEuchre(group) {
  const y = cardTable(group, ['#2a4a2c', '#244024', '#305434', '#1f3a20']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [52, 1 * 13 + 10, 2 * 13 + 10].forEach((c, i) => put(c, (i - 1) * 0.085, 0.02, (i - 1) * -0.12)); // Joker, jack of hearts, jack of diamonds
  [1 * 13 + 0, 1 * 13 + 12, 3 * 13 + 0, 0 * 13 + 9, 1 * 13 + 8].forEach((c, i) => put(c, (i - 2) * 0.07, 0.29, 0));
  for (let s = 1; s < 4; s++) for (let i = 0; i < 5; i++) { const at = wsHandSpot(s, i, 5, y); put(0, at.x, at.z, wsYaw(s), true); }
  for (let k = 0; k < 3; k++) put(0, -0.3, -0.02, Math.PI / 2, true);
  group.userData.display = shown;
  return y;
}
// Patience: a Klondike game in progress, laid out on green baize.
function buildPatience(group) {
  const y = cardTable(group, ['#1f4a32', '#1a422c', '#24523a', '#173a26']), shown = [];
  const put = (c, x, z, down) => { const m = crCard(c, c, 'french'); m.scale.set(1.22, 1, 1.22); m.position.set(x, y + 0.001 + shown.length * 0.0001, z); m.rotation.set(0, 0, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  const cols = [[39 + 12], [0, 1 * 13 + 11], [0, 0, 2 * 13 + 6, 3 * 13 + 5], [0, 0, 0, 13 + 9], [0, 0, 0, 0, 12], [0, 0, 0, 0, 0, 26 + 3, 2], [0, 0, 0, 0, 0, 0, 13 + 7, 6]];
  cols.forEach((col, i) => col.forEach((c, j) => { const down = c === 0 && j < col.length - 1; put(down ? 0 : c, (i - 3) * 0.1, -0.17 + j * 0.026, down); }));
  for (let k = 0; k < 8; k++) put(0, -0.3, -0.31, true);
  put(3 * 13 + 3, -0.2, -0.31, false);
  [0, 13, 26 + 1].forEach((c, s) => put(c, s * 0.1, -0.31, false));
  group.userData.display = shown;
  return y;
}
/* Ganjifa: round, hand-painted cards. A Mughal pack's eight suits, each with its own ground colour, shown with
 * numerals and its two court cards, the mir (king) and the wazir (minister); and two Dashavatara cards, on display
 * only. Our own paintings after the style, not copies of any pack. */
const GJ_SUITS = [
  { name: 'Slaves', ground: '#c9a33a', ink: '#3a1e0a' }, { name: 'Crowns', ground: '#7a2a1e', ink: '#f2d27a' },
  { name: 'Swords', ground: '#2a3a5a', ink: '#e8e0c8' }, { name: 'Red gold', ground: '#9a1e1a', ink: '#f6c04a' },
  { name: 'Harps', ground: '#2f5a3a', ink: '#f2e2b0' }, { name: 'Bills', ground: '#d9c79a', ink: '#5a2a10' },
  { name: 'White gold', ground: '#5a4a6a', ink: '#ece8f2' }, { name: 'Cloth', ground: '#a8501e', ink: '#fbe7c0' },
];
function gjSign(g, k, x, y, s, ink) {
  g.save(); g.translate(x, y); g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = Math.max(1.5, s * 0.08);
  switch (k) {
    case 0: g.beginPath(); g.arc(0, -s * 0.28, s * 0.16, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-s * 0.26, s * 0.4); g.lineTo(0, -s * 0.1); g.lineTo(s * 0.26, s * 0.4); g.closePath(); g.fill(); break; // a figure
    case 1: g.beginPath(); g.moveTo(-s * 0.36, s * 0.24); g.lineTo(-s * 0.36, -s * 0.12); g.lineTo(-s * 0.18, s * 0.04); g.lineTo(0, -s * 0.32); g.lineTo(s * 0.18, s * 0.04); g.lineTo(s * 0.36, -s * 0.12); g.lineTo(s * 0.36, s * 0.24); g.closePath(); g.fill(); break; // a crown
    case 2: g.beginPath(); g.moveTo(-s * 0.3, s * 0.36); g.quadraticCurveTo(s * 0.1, s * 0.1, s * 0.34, -s * 0.38); g.stroke(); g.beginPath(); g.moveTo(-s * 0.36, s * 0.18); g.lineTo(-s * 0.1, s * 0.44); g.stroke(); break; // a curved sword
    case 3: case 6: g.beginPath(); g.arc(0, 0, s * 0.34, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(0, 0, s * 0.2, 0, TAU); g.stroke(); break; // a coin
    case 4: g.beginPath(); g.moveTo(-s * 0.26, s * 0.36); g.quadraticCurveTo(-s * 0.36, -s * 0.36, s * 0.26, -s * 0.36); g.lineTo(s * 0.26, s * 0.36); g.closePath(); g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-s * 0.2 + i * 0.1 * s, -s * 0.2); g.lineTo(-s * 0.2 + i * 0.1 * s, s * 0.36); g.stroke(); } break; // a harp
    case 5: g.fillRect(-s * 0.26, -s * 0.34, s * 0.52, s * 0.62); g.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 4; i++) g.fillRect(-s * 0.18, -s * 0.22 + i * s * 0.13, s * 0.36, s * 0.04); break; // a written bill
    case 7: g.beginPath(); g.ellipse(0, 0, s * 0.36, s * 0.2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(-s * 0.22, 0, s * 0.08, s * 0.18, 0, 0, TAU); g.fill(); break; // a bolt of cloth
  }
  g.restore();
}
function gjFace(k, n) { // n: 1-10, or 11 the wazir, 12 the mir
  const S = GJ_SUITS[k];
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = '#1a120a'; g.fillRect(0, 0, w, h);
    g.fillStyle = S.ground; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, TAU); g.fill();
    g.strokeStyle = '#e8c45a'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 12, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 20, 0, TAU); g.stroke();
    if (n <= 10) {
      for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, r = n === 1 ? 0 : 70; gjSign(g, k, w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, n === 1 ? 110 : 44, S.ink); }
    } else { // a court card: a seated figure under a canopy, the suit's sign beside him
      g.fillStyle = S.ink; g.beginPath(); g.moveTo(w * 0.28, h * 0.36); g.quadraticCurveTo(w / 2, h * 0.16, w * 0.72, h * 0.36); g.lineTo(w * 0.72, h * 0.4); g.lineTo(w * 0.28, h * 0.4); g.fill();
      g.fillStyle = '#ecd2ae'; g.beginPath(); g.arc(w / 2, h * 0.5, 20, 0, TAU); g.fill();
      g.fillStyle = n === 12 ? '#e8c45a' : '#f2f0e6'; g.beginPath(); g.ellipse(w / 2, h * 0.43, 22, 12, 0, Math.PI, TAU); g.fill(); // turban
      g.fillStyle = S.ink; g.beginPath(); g.moveTo(w * 0.36, h * 0.78); g.quadraticCurveTo(w / 2, h * 0.52, w * 0.64, h * 0.78); g.closePath(); g.fill();
      gjSign(g, k, w * 0.74, h * 0.62, 48, S.ink);
      if (n === 12) { g.fillStyle = '#e8c45a'; g.beginPath(); g.arc(w / 2, h * 0.5, 34, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 4; g.strokeStyle = '#e8c45a'; g.stroke(); } // the mir's halo
    }
  });
}
function gjAvatar(kind) { // two Dashavatara suits: the fish (Matsya) and the tortoise (Kurma)
  return tex(256, 256, (g, w, h) => {
    g.fillStyle = '#1a120a'; g.fillRect(0, 0, w, h);
    g.fillStyle = kind ? '#2a5a6a' : '#1e3a6a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, TAU); g.fill();
    g.strokeStyle = '#e8c45a'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 12, 0, TAU); g.stroke();
    g.fillStyle = '#e8b83a'; g.strokeStyle = '#3a1e0a'; g.lineWidth = 3;
    if (!kind) { g.beginPath(); g.ellipse(w / 2 - 10, h / 2, 70, 34, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w / 2 + 56, h / 2); g.lineTo(w / 2 + 96, h / 2 - 34); g.lineTo(w / 2 + 96, h / 2 + 34); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1a120a'; g.beginPath(); g.arc(w / 2 - 50, h / 2 - 8, 6, 0, TAU); g.fill(); }
    else { g.beginPath(); g.ellipse(w / 2, h / 2, 64, 48, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = 'rgba(58,30,10,.6)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(w / 2 + i * 30, h / 2 - 44); g.lineTo(w / 2 + i * 30, h / 2 + 44); g.stroke(); } g.fillStyle = '#e8b83a'; g.beginPath(); g.arc(w / 2 + 80, h / 2, 16, 0, TAU); g.fill(); }
  });
}
// A round card to play with: lacquered, its face painted, its back a gold rosette on dark red. c < 0 is a back
// (online, a card this screen may not see).
const GJ_R = 0.045, gjGeo = new THREE.CylinderGeometry(GJ_R, GJ_R, 0.0016, 36);
const gjEdgeMat = new THREE.MeshStandardMaterial({ color: 0x2a1a0c, roughness: 0.4 });
let gjBackMat = null; const gjFaceMats = {};
function gjBack() {
  if (!gjBackMat) gjBackMat = new THREE.MeshStandardMaterial({ roughness: 0.35, map: tex(128, 128, (g, w, h) => {
    g.fillStyle = '#1a120a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6a1a12'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, TAU); g.fill();
    g.strokeStyle = '#d8b04a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 7, 0, TAU); g.stroke();
    g.fillStyle = '#d8b04a'; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 20, h / 2 + Math.sin(a) * 20, 14, 6, a, 0, TAU); g.fill(); }
    g.fillStyle = '#6a1a12'; g.beginPath(); g.arc(w / 2, h / 2, 9, 0, TAU); g.fill();
  }) });
  return gjBackMat;
}
function gjCard(c) {
  if (c >= 0 && !gjFaceMats[c]) { const su = (c / 12) | 0, r = c % 12; gjFaceMats[c] = new THREE.MeshStandardMaterial({ map: gjFace(su, r === 11 ? 12 : r === 10 ? 11 : r + 1), roughness: 0.35 }); }
  const m = new THREE.Mesh(gjGeo, [gjEdgeMat, c >= 0 ? gjFaceMats[c] : gjBack(), gjBack()]);
  m.userData.c = c; m.userData.mats = c >= 0 ? [gjFaceMats[c]] : [];
  return m;
}
function buildGanjifa(group) {
  // A low table spread with a dark cloth, as the game was played sitting round a cloth.
  const y = cardTable(group, ['#1e2c3e', '#1a2636', '#24344a', '#16202e'], 1.3, 1.0), shown = [];
  // On display: each suit's mir, wazir and a numeral, in three rows, and a lacquered box for the pack.
  const faces = [];
  GJ_SUITS.forEach((S, k) => { faces.push(gjFace(k, 12), gjFace(k, 11), gjFace(k, [1, 3, 5, 7, 9, 4, 6, 10][k])); });
  faces.push(gjAvatar(0), gjAvatar(1), gjFace(3, 10));
  faces.forEach((map, i) => {
    const r = 0.045, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.003, 40), [gjEdgeMat, new THREE.MeshStandardMaterial({ map, roughness: 0.35, metalness: 0.05 }), gjEdgeMat]);
    m.rotation.y = rand(-0.3, 0.3);
    m.position.set(-0.44 + (i % 9) * 0.11, y + 0.0015, -0.2 + Math.floor(i / 9) * 0.11); group.add(m); shown.push(m);
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.14), new THREE.MeshStandardMaterial({ color: 0x6a1a10, roughness: 0.35 })); box.position.set(0.4, y + 0.025, 0.3); group.add(box); shown.push(box);
  group.userData.display = shown;
  return y;
}

/* --- Card batch three. Karnöffel (Wing III), Ombre and Cassino (Wing IV), Conquian (Wing V). */
// Karnöffel: on display, the chosen suit's powers in a German pack (hearts chosen): the Karnöffel (Unter), the
// Devil (seven), the Pope (six) and the Emperor (two), with four hands of five dealt round.
function buildKarnoffel(group) {
  const y = cardTable(group, ['#3a2a1c', '#33241a', '#43301f', '#2c2016']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'german'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [13 + 10, 13 + 6, 13 + 5, 13 + 1].forEach((c, i) => put(c, (i - 1.5) * 0.11, 0.02, (i - 1.5) * -0.06));
  for (let s = 0; s < 4; s++) for (let i = 0; i < 5; i++) { const at = wsHandSpot(s, i, 5, y); put(s === 0 && i === 0 ? 26 + 2 : 0, at.x, at.z, wsYaw(s), !(s === 0 && i === 0)); }
  group.userData.display = shown;
  return y;
}
// Ombre: three players round a three-cornered table, one at each side. Seat 0 is the visitor's side, nearest;
// seats 1 and 2 follow to the right, a third of a turn apart.
const OM_YAW = [0, (2 * Math.PI) / 3, -(2 * Math.PI) / 3];
function omHandSpot(seat, i, n, y) {
  const a = OM_YAW[seat], r = seat ? 0.4 : 0.38, t = (i - (n - 1) / 2) * (seat ? 0.036 : 0.056);
  return V3(r * Math.sin(a) + t * Math.cos(a), y + i * 0.0004, r * Math.cos(a) - t * Math.sin(a));
}
function omTrickSpot(seat, y) { const a = OM_YAW[seat]; return V3(0.1 * Math.sin(a), y, 0.1 * Math.cos(a)); }
function omSpot(seat, along, out, y) { const a = OM_YAW[seat]; return V3(out * Math.sin(a) + along * Math.cos(a), y, out * Math.cos(a) - along * Math.sin(a)); }
function buildOmbre(group) {
  const R = 0.92, top = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.03, 3), new THREE.MeshStandardMaterial({ color: 0x4a2a16, roughness: 0.5 }));
  top.rotation.y = Math.PI; top.position.y = TOP + 0.015; group.add(top); // a corner away from you, a side toward you
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.07, R - 0.07, 0.002, 3), new THREE.MeshStandardMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = '#5a1e22'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2500, ['#4c181c', '#66262a', '#43151a'], 1.2); }), roughness: 0.95 }));
  cloth.rotation.y = Math.PI; cloth.position.y = TOP + 0.0305; group.add(cloth);
  const y = TOP + 0.032, shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // The three matadors with spades trumps, spadille, manille and basta, face up in the middle; nine cards to each player; the talon.
  [0, 1, 39].forEach((c, i) => put(c, V3((i - 1) * 0.085, y + 0.001, 0.02), (i - 1) * -0.1, false));
  for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) put(0, omHandSpot(s, i, 9, y + 0.001), OM_YAW[s], true);
  for (let k = 0; k < 13; k++) put(0, V3(0, y + 0.001 + k * 0.0014, -0.22), Math.PI / 2, true);
  // Counters in a dish at each side.
  const disc = new THREE.CylinderGeometry(0.011, 0.011, 0.003, 14), cols = [0xe8dcc0, 0xb84a2a, 0x2a4a7a];
  for (let s = 0; s < 3; s++) for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(disc, new THREE.MeshStandardMaterial({ color: cols[k % 3], roughness: 0.4 })); m.position.copy(omSpot(s, 0.24 + (k % 3) * 0.024, 0.3, y + 0.0016 + ((k / 3) | 0) * 0.003)); group.add(m); shown.push(m); }
  group.userData.display = shown;
  return y;
}
// Conquian: a hand in progress, three melds down for each player (one a run from six over the gap to the jack)
// and the centre card.
function buildConquian(group) {
  const y = cardTable(group, ['#2a5a3a', '#244e32', '#326642', '#1f4a2c']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.scale.set(1.1, 1, 1.1); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  const melds = [[[13 + 5, 13 + 6, 13 + 10], [3, 16, 42]], [[2 * 13 + 0, 2 * 13 + 1, 2 * 13 + 2, 2 * 13 + 3], [11, 24, 50]]];
  melds.forEach((ms, pl) => ms.forEach((m, mi) => m.forEach((c, j) => put(c, (mi ? 0.06 : -0.26) + j * 0.03, pl ? -0.14 : 0.14, 0, false))));
  put(26 + 12, 0.02, 0, 0.08, false);
  for (let k = 0; k < 8; k++) put(0, 0.5, 0, Math.PI / 2, true);
  for (let i = 0; i < 4; i++) { put(0, (i - 1.5) * 0.042, -0.34, Math.PI, true); put(0, (i - 1.5) * 0.064, 0.34, 0, true); }
  group.userData.display = shown;
  return y;
}
// Cassino: the table during a deal, with a build of seven owned by somebody, and the two cassinos face up.
function buildCassino(group) {
  const y = cardTable(group, ['#3a3a5a', '#33334f', '#424268', '#2c2c46']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.scale.set(1.15, 1, 1.15); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  put(2 * 13 + 9, -0.2, 0, 0, false); put(1, -0.1, 0, 0, false); // big and little cassino
  put(13 + 3, 0.02, -0.01, 0, false); put(3 * 13 + 2, 0.034, 0.006, -0.06, false); // a build of seven: the four and the three
  put(26 + 11, 0.14, 0, 0, false);
  for (let i = 0; i < 4; i++) { put(0, (i - 1.5) * 0.06, -0.3, Math.PI, true); put(0, (i - 1.5) * 0.1, 0.3, 0, true); }
  for (let k = 0; k < 10; k++) put(0, -0.5, 0, Math.PI / 2, true);
  group.userData.display = shown;
  return y;
}
// Skat: three hands of ten round a card table, the two cards of the skat face down, and the four jacks, the top
// trumps, face up in their order: clubs, spades, hearts, diamonds.
function buildSkat(group) {
  const y = cardTable(group, ['#2c4a3a', '#264232', '#325444', '#203a2c']), shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [3 * 13 + 10, 10, 13 + 10, 2 * 13 + 10].forEach((c, i) => put(c, V3((i - 1.5) * 0.085, y + 0.001, 0.04), (i - 1.5) * -0.06, false));
  for (const [seat, side] of [[0, 0], [1, 2], [2, 1]]) for (let i = 0; i < 10; i++) put(0, omHandSpot(side, i, 10, y + 0.001), OM_YAW[side], true);
  for (let k = 0; k < 2; k++) put(0, V3(k * 0.006, y + 0.001 + k * 0.0014, -0.2), Math.PI / 2 + k * 0.2, true);
  group.userData.display = shown;
  return y;
}
// Pinochle: a two-handed game in progress, a pinochle (queen of spades, jack of diamonds) and a royal marriage
// melded, the dix exchanged for the turned-up trump.
function buildPinochle(group) {
  const y = cardTable(group, ['#3a2a48', '#33243f', '#433052', '#2c1f38']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [11, 2 * 13 + 10].forEach((c, i) => put(c, -0.2 + i * 0.06, 0.15, 0, false)); // the pinochle
  [13 + 12, 13 + 11].forEach((c, i) => put(c, 0.05 + i * 0.06, 0.15, 0, false)); // a royal marriage, hearts trumps
  put(13 + 8, -0.47, 0.02, Math.PI / 2, false); // the dix, under the stock
  for (let k = 0; k < 14; k++) put(0, -0.52, -0.02 + k * 0.0002, 0, true);
  for (let i = 0; i < 10; i++) { put(0, (i - 4.5) * 0.04, -0.31, Math.PI, true); put(0, (i - 4.5) * 0.058, 0.31, 0, true); }
  group.userData.display = shown;
  return y;
}
// Hearts: four hands round a whist table, the queen of spades taken in a trick of hearts.
function buildHearts(group) {
  const y = cardTable(group, ['#5a1e2a', '#4c1824', '#662632', '#42141e'], 1.1, 0.96), shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) put(0, wsHandSpot(s, i, 9, y + 0.001), wsYaw(s), true);
  [13 + 9, 11, 13 + 4, 13 + 12].forEach((c, s) => put(c, wsTrickSpot(s, y + 0.001 + s * 0.0004), wsYaw(s) + (s - 1.5) * 0.12, false));
  group.userData.display = shown;
  return y;
}
/* --- Card batch five: Primero (Wing IV), Faro (Wing IV), Pope Joan (Wing IV) and Ma Diao (Wing VI). */

/* Counters, checks and stakes. Every chip on a table is one instance of a single mesh, so a table full of them
 * is one draw call (the threejs-performance skill's instancing). A ChipSet is laid out from a list of stacks:
 * { x, z, n, col } with col an index into CHIP_COLS; y is the table top. */
const CHIP_COLS = [0xe8dcc0, 0xb84a2a, 0x2a4a7a, 0x2f6b2a, 0xc8901e, 0x1c1c1c, 0x6a3a8a];
const CHIP_H = 0.0032, chipGeo = new THREE.CylinderGeometry(0.015, 0.015, CHIP_H - 0.0002, 18);
const chipMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
// A table's counters, made again when its presenter lays the table out again (online, the page does so whenever
// its copy of the game has drifted from the server's): the old set goes first, or every re-lay would leave
// another full set of chips in the scene, and a long online game would slow to a crawl.
function chipsAgain(group, old, max) { if (old) { group.remove(old); if (old.dispose) old.dispose(); } return chipSet(group, max); }
function chipSet(group, max = 240) {
  const m = new THREE.InstancedMesh(chipGeo, chipMat, max);
  // The colour buffer is made at full size before the count drops to nothing (setColorAt sizes it by count).
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  m.count = 0; m.frustumCulled = false; group.add(m);
  const mat = new THREE.Matrix4(), col = new THREE.Color();
  m.userData.lay = (stacks, y) => {
    let i = 0;
    for (const s of stacks) for (let k = 0; k < s.n && i < max; k++, i++) {
      // A little wobble, so a stack looks counted out by hand.
      const j = ((i * 7919) % 13) / 13 - 0.5;
      mat.makeTranslation(s.x + j * 0.0015, y + CHIP_H / 2 + k * CHIP_H, s.z + ((i * 104729) % 11 / 11 - 0.5) * 0.0015);
      m.setMatrixAt(i, mat); m.setColorAt(i, col.setHex(CHIP_COLS[s.col || 0]));
    }
    m.count = i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
  return m;
}
// A pile of n counters as stacks of up to ten, side by side.
function chipStacks(x, z, n, col, dx = 0.033) {
  const out = []; for (let k = 0; n > 0; k++) { out.push({ x: x + (k % 4) * dx, z: z + Math.floor(k / 4) * dx, n: Math.min(10, n), col }); n -= 10; }
  return out;
}

// Primero: an Elizabethan card party for two. On display, a prime (one card of each suit) beside a fifty-five,
// the pot between them, and each player's counters.
function buildPrimero(group) {
  const y = cardTable(group, ['#24452c', '#1f3c26', '#2c5034', '#1a3420']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [6, 13 + 5, 26 + 0, 39 + 6].forEach((c, i) => put(c, -0.12 + i * 0.07, 0.3, 0, false)); // a prime: seven, six, ace, seven
  [0, 5, 6, 13 + 11].forEach((c, i) => put(c, -0.12 + i * 0.07, -0.3, Math.PI, i === 3)); // a fifty-five in spades
  for (let k = 0; k < 10; k++) put(0, -0.46, 0.0 + k * 0.0002, Math.PI / 2, true);
  const chips = chipSet(group, 80); chips.userData.lay([...chipStacks(-0.03, -0.02, 9, 4), ...chipStacks(0.3, 0.18, 26, 0), ...chipStacks(-0.36, -0.2, 22, 1)], y);
  shown.push(chips);
  group.userData.display = shown;
  return y;
}

/* Ma Diao: the forty money cards of late Ming China. Long, narrow cards, as the real ones were. The faces are
 * our own drawings: a coin with a square hole for Cash, a string of coins for Strings, the character for ten
 * thousand for Myriads and Tens, and a figure for the high cards, which on real packs show the heroes of the
 * Water Margin. The ten cards that score bonuses carry red. Where the visitor's computer has no Chinese font,
 * the numbers are written in Western figures instead. */
const MD_W = 0.036, MD_H = 0.104;
const mdGeo = new THREE.BoxGeometry(MD_W, 0.0016, MD_H);
const mdBackMat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cardTex((g, w, h) => {
  g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8901e'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  g.strokeStyle = 'rgba(200,144,30,.5)'; g.lineWidth = 2; for (let y = 24; y < h - 12; y += 22) { g.beginPath(); g.arc(w / 2, y, 7, 0, TAU); g.stroke(); }
}, 90, 260) });
const MD_RED = new Set([39, 38, 37, 29, 28, 20, 19, 11, 10, 0]);
let mdCJK = null;
function mdHasCJK() { // does a Chinese font exist here? Draw 萬 and an unassigned code point; if they match, no.
  if (mdCJK !== null) return mdCJK;
  try {
    const c = document.createElement('canvas'); c.width = 40; c.height = 40; const g = c.getContext('2d');
    const draw = ch => { g.clearRect(0, 0, 40, 40); g.font = '32px serif'; g.fillStyle = '#000'; g.fillText(ch, 2, 32); return g.getImageData(0, 0, 40, 40).data.join(','); };
    mdCJK = draw('萬') !== draw('￿') && draw('萬') !== draw('͸');
  } catch (e) { mdCJK = false; }
  return mdCJK;
}
const MD_DIGIT = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function mdCoin(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(30,18,8,.8)'; g.lineWidth = Math.max(1, r * 0.12); g.stroke();
  g.fillStyle = '#f2e8cf'; g.fillRect(x - r * 0.32, y - r * 0.32, r * 0.64, r * 0.64);
}
function mdFigure(g, x, y, s, col) { // a hero, our own simple figure: head, topknot, robe, a staff
  g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = 'rgba(30,18,8,.85)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-s * 0.42, s * 0.6); g.quadraticCurveTo(-s * 0.4, -s * 0.05, 0, -s * 0.08); g.quadraticCurveTo(s * 0.4, -s * 0.05, s * 0.42, s * 0.6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ecd2ae'; g.beginPath(); g.arc(0, -s * 0.26, s * 0.17, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#1c1c1c'; g.beginPath(); g.arc(0, -s * 0.46, s * 0.07, 0, TAU); g.fill();
  g.strokeStyle = '#5a3a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 0.5, -s * 0.5); g.lineTo(s * 0.3, s * 0.6); g.stroke();
  g.restore();
}
const mdFaceCache = new Map();
function mdFace(c) {
  if (mdFaceCache.has(c)) return mdFaceCache.get(c);
  const R = window.LibrariumRules.madiao, su = R.suit(c), p = R.power(c), red = MD_RED.has(c), cjk = mdHasCJK();
  const ink = '#1c120a', hi = red ? '#a3261e' : ink;
  const map = cardTex((g, w, h) => {
    g.fillStyle = '#f2e8cf'; g.fillRect(0, 0, w, h); speckle(g, w, h, 90, ['#d9c89e'], 1);
    g.strokeStyle = red ? '#a3261e' : '#3a2a1a'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
    const word = (txt, y, size, col = hi) => { g.fillStyle = col; g.font = `700 ${size}px ${cjk ? '"Noto Serif SC","Songti SC","SimSun","Noto Sans CJK SC",serif' : '"Montserrat",sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, y); };
    if (su === 0) { // Cash
      const n = [9, 8, 7, 6, 5, 4, 3, 2, 1][p];
      if (p === 10) { word(cjk ? '空' : '0', 40, 30); mdFigure(g, w / 2, 160, 70, '#a3261e'); word(cjk ? '空湯' : 'ZERO', 238, 18); }
      else if (p === 9) { word(cjk ? '半' : '½', 40, 30); g.strokeStyle = '#2f6b2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 220); g.quadraticCurveTo(w / 2 - 20, 150, w / 2 + 6, 90); g.stroke(); g.fillStyle = '#b3261e'; for (const [dx, dy] of [[-12, 110], [14, 130], [-8, 160], [10, 185]]) { g.beginPath(); g.arc(w / 2 + dx, dy, 7, 0, TAU); g.fill(); } }
      else {
        word(cjk ? MD_DIGIT[n] + '文' : n + ' cash', 30, cjk ? 22 : 15);
        for (let i = 0; i < n; i++) { const col = n > 4 ? 2 : 1, row = Math.floor(i / col), k = i % col; mdCoin(g, n > 4 ? w / 2 + (k ? 16 : -16) : w / 2, 70 + row * (n > 4 ? 40 : 46), 14, red ? '#c8901e' : '#b88a3a'); }
      }
    } else if (su === 1) { // Strings: a cord of coins
      const n = p + 1;
      word(cjk ? MD_DIGIT[n] + '索' : n + ' strings', 30, cjk ? 22 : 15);
      const cols = n > 5 ? 2 : 1;
      for (let k = 0; k < cols; k++) {
        const x = cols > 1 ? w / 2 + (k ? 16 : -16) : w / 2, cnt = cols > 1 ? (k ? Math.floor(n / 2) : Math.ceil(n / 2)) : n;
        g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 236); g.stroke();
        for (let i = 0; i < cnt; i++) mdCoin(g, x, 66 + i * (166 / Math.max(cnt, 1)), 9, red ? '#c8901e' : '#a87a3a');
      }
    } else if (su === 2) { // Myriads: the numeral over 萬, with a figure
      const n = p + 1;
      word(cjk ? MD_DIGIT[n] : String(n), 34, 28);
      mdFigure(g, w / 2, 140, 64, red ? '#a3261e' : '#2a4a7a');
      word(cjk ? '萬' : '×10,000', 230, cjk ? 30 : 13);
    } else { // Tens of myriads
      const lab = cjk ? [...'二三四五六七八九'].map(d => d + '十')[p] || ['百', '千', '萬'][p - 8] : ['20', '30', '40', '50', '60', '70', '80', '90', 'Hundred', 'Thousand', 'Myriad'][p];
      word(lab, 34, cjk ? 24 : (p >= 8 ? 13 : 24));
      mdFigure(g, w / 2, 140, 70, red ? '#a3261e' : '#2f6b2a');
      word(cjk ? '萬' : 'myriads', 230, cjk ? 30 : 14);
    }
  }, 90, 260);
  mdFaceCache.set(c, map);
  return map;
}
function mdCard(c) { const face = new THREE.MeshStandardMaterial({ map: mdFace(c), roughness: 0.55 }); const m = new THREE.Mesh(mdGeo, [tcEdgeMat, tcEdgeMat, face, mdBackMat, tcEdgeMat, tcEdgeMat]); m.userData.mats = [face]; m.userData.c = c; return m; }
function mdHandSpot(seat, i, n, y) {
  if (seat === 0) return V3((i - (n - 1) / 2) * 0.042, y + i * 0.0004, 0.36);
  const t = (i - (n - 1) / 2) * 0.026;
  if (seat === 2) return V3(-t, y + i * 0.0004, -0.36);
  return seat === 1 ? V3(-0.44, y + i * 0.0004, t) : V3(0.44, y + i * 0.0004, -t);
}
function mdTrickSpot(seat, y) { return [V3(0, y, 0.12), V3(-0.12, y, 0), V3(0, y, -0.12), V3(0.12, y, 0)][seat]; }
// A banker's token: a lacquered disc with a gold rim, in front of the banker.
function mdBankerToken() {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 24), new THREE.MeshStandardMaterial({ color: 0x8a1e14, roughness: 0.3 }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0025, 6, 24), new THREE.MeshStandardMaterial({ color: 0xc8901e, roughness: 0.35, metalness: 0.4 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.003; g.add(disc, rim); return g;
}
function mdBankerSpot(seat, y) { return [V3(-0.24, y, 0.26), V3(-0.3, y, -0.24), V3(0.24, y, -0.26), V3(0.3, y, 0.24)][seat]; }
function buildMadiao(group) {
  // A square table in red-brown lacquer, without a cloth.
  const W = 1.08, top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, W * 0.92), new THREE.MeshStandardMaterial({ color: 0x1c0604, roughness: 0.3, metalness: 0.05 }));
  top.position.y = TOP + 0.015; group.add(top);
  const inlay = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, 0.002, W * 0.92 - 0.08), new THREE.MeshStandardMaterial({ color: 0x120304, roughness: 0.4 }));
  inlay.position.y = TOP + 0.0305; group.add(inlay);
  const y = TOP + 0.032, shown = [];
  const put = (c, at, ry, down) => { const m = mdCard(c); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // The four top cards face up: Zero Cash, 9 Strings, 9 Myriads, Myriad Myriads; and the Hundred Myriads.
  [10, 19, 28, 39, 37].forEach((c, i) => put(c, V3((i - 2) * 0.05, y + 0.001, 0.02), (i - 2) * -0.05, false));
  for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) put(0, mdHandSpot(s, i, 8, y + 0.001), wsYaw(s), true);
  for (let k = 0; k < 8; k++) put(0, V3(0.4, y + 0.001 + k * 0.0016, -0.34), 0.3, true);
  const tok = mdBankerToken(); tok.position.copy(mdBankerSpot(0, y + 0.003)); group.add(tok); shown.push(tok);
  group.userData.display = shown;
  return y;
}

/* Pope Joan: the board. Victorian boards were round, turned and lacquered, often revolving, with eight wells
 * round a centre. Ours is our own: a lacquered tray with eight compartments, each painted with its name. */
const PJ_BOARD_R = 0.17;
function buildPjBoard(group, y) {
  const R = PJ_BOARD_R, wood = new THREE.MeshStandardMaterial({ color: 0x2a0e08, roughness: 0.25, metalness: 0.05 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 0.006, 0.014, 48), wood); base.position.y = y + 0.007; group.add(base);
  const names = ['Pope', 'Matrimony', 'Intrigue', 'Ace', 'King', 'Queen', 'Jack', 'Game'];
  const face = new THREE.Mesh(new THREE.CircleGeometry(R - 0.008, 48), new THREE.MeshStandardMaterial({ roughness: 0.4, map: tex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2, r = w / 2;
    g.fillStyle = '#1a0a06'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) {
      // Each well: a sector in its own colour, the name painted along it in gold.
      const a0 = (k / 8) * TAU, a1 = ((k + 1) / 8) * TAU;
      g.fillStyle = k % 2 ? '#5a1a14' : '#1e3a2a'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r - 6, a0 - Math.PI / 2, a1 - Math.PI / 2); g.closePath(); g.fill();
      g.strokeStyle = '#c8901e'; g.lineWidth = 6; g.stroke();
      const am = (a0 + a1) / 2 - Math.PI / 2;
      g.save(); g.translate(cx + Math.cos(am) * r * 0.82, cy + Math.sin(am) * r * 0.82); g.rotate(am + Math.PI / 2);
      g.fillStyle = '#e8c45a'; g.font = '600 34px "Almendra SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(names[k], 0, 0); g.restore();
    }
    g.fillStyle = '#2a0e08'; g.beginPath(); g.arc(cx, cy, r * 0.2, 0, TAU); g.fill(); g.strokeStyle = '#c8901e'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#e8c45a'; g.font = '600 26px "Almendra SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Pope Joan', cx, cy);
  }) }));
  // The canvas runs clockwise from the top; lying flat and seen from above, the board must too.
  face.rotation.x = -Math.PI / 2; face.position.y = y + 0.0145; group.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.002, 0.005, 8, 48), new THREE.MeshStandardMaterial({ color: 0xc8901e, roughness: 0.35, metalness: 0.4 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = y + 0.015; group.add(rim);
  return y + 0.015;
}
// The board's compartments in the engine's order (pope, matrimony, intrigue, ace, king, queen, jack, game) are
// painted in that order clockwise from the top; the spot for compartment k is in the middle of its well.
function pjWell(k, y) { const a = (k + 0.5) / 8 * TAU; return V3(Math.sin(a) * PJ_BOARD_R * 0.5, y, -Math.cos(a) * PJ_BOARD_R * 0.5); }
function buildPopejoan(group) {
  const y = cardTable(group, ['#3a2a48', '#33243f', '#433052', '#2c1f38'], 1.1, 0.96), shown = [];
  const by = buildPjBoard(group, y); group.userData.boardY = by;
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) put(0, wsHandSpot(s, i, 8, y + 0.001), wsYaw(s), true);
  put(2 * 13 + 8, V3(-0.4, y + 0.003, -0.36), 0.2, false); // the Pope, turned up
  for (let k = 0; k < 6; k++) put(0, V3(-0.46, y + 0.001 + k * 0.0016, -0.36), 0.1, true);
  const chips = chipSet(group, 60), dress = [6, 2, 2, 1, 1, 1, 1, 1];
  chips.userData.lay(dress.map((n, k) => { const p = pjWell(k, 0); return { x: p.x, z: p.z, n: n + (k === 1 ? 3 : 0), col: k % 3 }; }), by);
  shown.push(chips);
  group.userData.display = shown;
  return y;
}

/* Faro: the layout, a suit of spades enamelled on the cloth (ace to six in one row, eight to king in the other,
 * the seven at the end), the dealing box, and the case keeper, an abacus with a wire for each rank. */
function faLayoutSpot(r) {
  if (r === 6) return V3(0.29, 0, 0.07);
  return r < 6 ? V3(-0.22 + r * 0.084, 0, 0.13) : V3(-0.22 + (12 - r) * 0.084, 0, 0.01);
}
const FA_HIGH = new THREE.Vector3(0.03, 0, -0.08); // the high card bar
function faBox() { // a dealing box of German silver, open at the top so the next card shows
  const g = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xc8c4b8, roughness: 0.3, metalness: 0.7 });
  const W = CR_W + 0.012, D = CR_H + 0.012, H = 0.03;
  for (const [w, d, x, z] of [[W, 0.004, 0, D / 2], [W, 0.004, 0, -D / 2], [0.004, D, W / 2, 0], [0.004, D, -W / 2, 0]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), metal); s.position.set(x, H / 2, z); g.add(s); }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.003, D), metal); floor.position.y = 0.0015; g.add(floor);
  return g;
}
function faCaseKeeper(group, x, z, y) {
  const g = new THREE.Group(); g.position.set(x, y, z); group.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.4 }), wire = new THREE.MeshStandardMaterial({ color: 0xb8b0a0, metalness: 0.6, roughness: 0.35 });
  const L = 0.2, Dp = 0.3;
  for (const s of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, Dp), wood); rail.position.set(s * L / 2, 0.009, 0); g.add(rail); }
  for (const s of [-1, 1]) { const end = new THREE.Mesh(new THREE.BoxGeometry(L, 0.018, 0.012), wood); end.position.set(0, 0.009, s * Dp / 2); g.add(end); }
  const beadGeo = new THREE.SphereGeometry(0.0062, 10, 8), beadMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.4 });
  const beads = new THREE.InstancedMesh(beadGeo, beadMat, 52); beads.frustumCulled = false; g.add(beads);
  const labels = new THREE.Mesh(new THREE.PlaneGeometry(0.03, Dp - 0.02), new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, map: tex(64, 640, (c, w, h) => {
    c.fillStyle = '#e8dcc0'; c.font = '700 26px "Montserrat",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    window.LibrariumRules.faro.SHORT.forEach((t, r) => c.fillText(t, w / 2, (r + 0.5) * h / 13));
  }) }));
  labels.rotation.x = -Math.PI / 2; labels.position.set(-L / 2 - 0.024, 0.002, 0); g.add(labels);
  const rowZ = r => -Dp / 2 + 0.01 + (r + 0.5) * (Dp - 0.02) / 13;
  for (let r = 0; r < 13; r++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, L, 5), wire); w.rotation.z = Math.PI / 2; w.position.set(0, 0.012, rowZ(r)); g.add(w); }
  const m4 = new THREE.Matrix4();
  // Beads still to come sit at the left; one moves right for each card of that rank out of the box.
  g.userData.show = left => {
    let i = 0;
    for (let r = 0; r < 13; r++) for (let k = 0; k < 4; k++, i++) {
      const out = k >= left[r], x = out ? L / 2 - 0.012 - (3 - k) * 0.0128 : -L / 2 + 0.012 + k * 0.0128;
      m4.makeTranslation(x, 0.012, rowZ(r)); beads.setMatrixAt(i, m4);
    }
    beads.instanceMatrix.needsUpdate = true;
  };
  g.userData.show([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
  return g;
}
function buildFaro(group) {
  const y = cardTable(group, ['#1f4a32', '#1a422c', '#24523a', '#173a26'], 1.2, 0.86), shown = [];
  // The layout cards are part of the table, played on, so they are kept (and not merged away).
  const layout = [];
  for (let r = 0; r < 13; r++) { const m = crCard(r, r, 'french'); const at = faLayoutSpot(r); m.position.set(at.x, y + 0.0009, at.z); group.add(m); layout.push(m); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.002, 0.026), new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.6, map: tex(512, 32, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3a2a'; g.font = '700 20px "Montserrat",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HIGH CARD', w / 2, h / 2 + 1); }) }));
  bar.position.set(FA_HIGH.x, y + 0.001, FA_HIGH.z); group.add(bar);
  const box = faBox(); box.position.set(0, y, -0.3); group.add(box);
  const keeper = faCaseKeeper(group, 0.44, -0.14, y);
  group.userData.layout = layout; group.userData.keeper = keeper; group.userData.box = box;
  // On display: checks on the layout, one bet coppered, a turn showing.
  const chips = chipSet(group, 60); chips.userData.lay([{ x: faLayoutSpot(2).x, z: faLayoutSpot(2).z, n: 3 }, { x: faLayoutSpot(10).x, z: faLayoutSpot(10).z, n: 5, col: 1 }, ...chipStacks(0.3, 0.33, 30, 2)], y + 0.002);
  shown.push(chips);
  const copper = faCopper(); copper.position.set(faLayoutSpot(10).x, y + 0.002 + 5 * CHIP_H + 0.001, faLayoutSpot(10).z); group.add(copper); shown.push(copper);
  const put = (c, x, z) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.002 + shown.length * 0.0002, z); group.add(m); shown.push(m); return m; };
  put(13 + 9, -0.12, -0.3); put(39 + 4, 0.12, -0.3);
  group.userData.display = shown;
  return y;
}
// The copper: a hexagonal token laid on a bet to reverse it.
function faCopper() { return new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.002, 6), new THREE.MeshStandardMaterial({ color: 0xb06a3a, roughness: 0.35, metalness: 0.6 })); }
/* --- Card batch six: Écarté (Wing IV), Gin Rummy, Contract Bridge and Spades (Wing V). */

// Écarté: a hand of five each, the turned-up trump beside the talon, and the king of trumps held and shown.
function buildEcarte(group) {
  const y = cardTable(group, ['#2a2a4a', '#242442', '#323256', '#1f1f3a']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  [13 + 12, 13 + 0, 13 + 9, 39 + 12, 26 + 11].forEach((c, i) => put(c, (i - 2) * 0.075, 0.3, 0, false)); // the king of trumps, hearts
  for (let i = 0; i < 5; i++) put(0, (i - 2) * 0.06, -0.3, Math.PI, true);
  for (let k = 0; k < 12; k++) put(0, -0.42, 0.0, Math.PI / 2, true);
  put(13 + 7, -0.32, 0.0, 0.15, false); // the turned card: the eight of hearts
  group.userData.display = shown;
  return y;
}

// Gin Rummy: a gin hand laid down, three melds and nothing over, beside the stock and the discard pile.
function buildGin(group) {
  const y = cardTable(group, ['#1e4a44', '#1a423c', '#24524c', '#163a34']), shown = [];
  const put = (c, x, z, ry, down) => { const m = crCard(c, c, 'french'); m.position.set(x, y + 0.001 + shown.length * 0.0002, z); m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  const melds = [[1, 14, 40], [13 + 5, 13 + 6, 13 + 7, 13 + 8], [26 + 10, 26 + 11, 26 + 12]];
  let x = -0.34; melds.forEach(m => { m.forEach((c, j) => put(c, x + j * 0.03, 0.26, 0, false)); x += m.length * 0.03 + 0.07; });
  for (let i = 0; i < 10; i++) put(0, (i - 4.5) * 0.04, -0.3, Math.PI, true);
  for (let k = 0; k < 20; k++) put(0, -0.1, -0.02 + k * 0.0002, 0, true);
  put(39 + 9, 0.08, -0.02, 0.06, false);
  group.userData.display = shown;
  return y;
}

// Spades and Bridge sit four round a whist table. Spades on display: the ace of spades on a trick it has just
// trumped. Bridge on display: dummy's hand face up in North's place, and the opening lead.
function buildSpades(group) {
  const y = cardTable(group, ['#24243a', '#1f1f33', '#2c2c46', '#1a1a2c'], 1.1, 0.96), shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  for (let s = 0; s < 4; s++) for (let i = 0; i < 10; i++) put(0, wsHandSpot(s, i, 10, y + 0.001), wsYaw(s), true);
  [13 + 12, 13 + 4, 0, 13 + 9].forEach((c, s) => put(c, wsTrickSpot(s, y + 0.001 + s * 0.0004), wsYaw(s) + (s - 1.5) * 0.1, false));
  group.userData.display = shown;
  return y;
}
function bridgeDummySpot(seat, i, n, y) { // dummy laid out face up, a little nearer the middle than a hand
  const p = wsHandSpot(seat, i, n, y), r = wsRel(seat); // laid out from the seat at this screen (online)
  if (r === 2) p.z += 0.05; else if (r === 0) p.z -= 0.05; else p.x += r === 1 ? 0.05 : -0.05;
  return p;
}
function buildBridge(group) {
  const y = cardTable(group, ['#1f3a2a', '#1a3424', '#264232', '#162e20'], 1.1, 0.96), shown = [];
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  const dummy = [0, 12, 11, 4, 13 + 12, 13 + 3, 26 + 0, 26 + 10, 26 + 6, 39 + 11, 39 + 8, 39 + 2, 39 + 1];
  dummy.forEach((c, i) => put(c, bridgeDummySpot(2, i, 13, y + 0.001), 0, false));
  for (const s of [0, 1, 3]) for (let i = 0; i < (s === 1 ? 12 : 13); i++) put(0, wsHandSpot(s, i, s === 1 ? 12 : 13, y + 0.001), wsYaw(s), true);
  put(13 + 10, wsTrickSpot(1, y + 0.002), wsYaw(1), false); // West's opening lead
  group.userData.display = shown;
  return y;
}
/* --- Card batch seven: Nain Jaune (Wing IV), beside Pope Joan. */

/* Nain Jaune: the board. French boards of the 1800s were square trays, often of painted tin or wood, with a
 * compartment in each corner for the four honours and a round one in the middle for the Yellow Dwarf himself,
 * the seven of diamonds. Ours is our own: a lacquered tray in yellow and black, each well marked with its card
 * in the French way (V for valet, D for dame, R for roi), and a little dwarf in a yellow coat in the middle. */
const NJ_BOARD = 0.28; // the side of the tray
// The wells in the engine's order (ten, jack, queen, king, dwarf): the corners clockwise from the far left, then
// the middle.
const NJ_WELLS = [[-0.083, -0.083], [0.083, -0.083], [0.083, 0.083], [-0.083, 0.083], [0, 0]];
function njWell(k, y) { const [x, z] = NJ_WELLS[k]; return V3(x, y, z); }
function njPaintDwarf(g, cx, cy, s) {
  // A small dwarf in a yellow coat and a red cap, with a stick: drawn, not copied from any board.
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = '#f0c419'; g.beginPath(); g.moveTo(-26, 40); g.lineTo(-18, -6); g.lineTo(18, -6); g.lineTo(26, 40); g.closePath(); g.fill(); // coat
  g.strokeStyle = '#3a2208'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#e8c9a0'; g.beginPath(); g.arc(0, -18, 13, 0, TAU); g.fill(); g.stroke(); // face
  g.fillStyle = '#c8321e'; g.beginPath(); g.moveTo(-14, -26); g.quadraticCurveTo(0, -60, 22, -44); g.lineTo(12, -28); g.closePath(); g.fill(); g.stroke(); // cap
  g.fillStyle = '#f4f0e6'; g.beginPath(); g.moveTo(-11, -12); g.quadraticCurveTo(0, 14, 11, -12); g.closePath(); g.fill(); // beard
  g.strokeStyle = '#5a3a18'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, -10); g.lineTo(36, 44); g.stroke(); // stick
  g.restore();
}
function buildNjBoard(group, y) {
  const S = NJ_BOARD, wood = new THREE.MeshStandardMaterial({ color: 0x1a1208, roughness: 0.25, metalness: 0.05 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(S, 0.014, S), wood); base.position.y = y + 0.007; group.add(base);
  const labels = [['10', '♦', '#b8231a'], ['V', '♣', '#1a1a1a'], ['D', '♠', '#1a1a1a'], ['R', '♥', '#b8231a']];
  const face = topPlane(group, S - 0.012, S - 0.012, y + 0.0142, tex(512, 512, (g, w, h) => {
    g.fillStyle = '#1a1208'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e3b02a'; g.fillRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#1a1208'; g.lineWidth = 5; g.strokeRect(26, 26, w - 52, h - 52);
    const px = v => w / 2 + (v / (S - 0.012)) * w; // a place on the tray, in metres from its centre, to pixels
    NJ_WELLS.slice(0, 4).forEach(([x, z], k) => {
      const cx = px(x), cy = px(z), r = 70;
      g.fillStyle = '#2a1a0a'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      g.strokeStyle = '#c8901e'; g.lineWidth = 6; g.stroke();
      const [t, su, col] = labels[k];
      g.fillStyle = '#f4ead2'; g.fillRect(cx - 26, cy - 36, 52, 72); g.strokeStyle = '#3a2208'; g.lineWidth = 2; g.strokeRect(cx - 26, cy - 36, 52, 72);
      g.fillStyle = col; g.font = '700 30px "Amethysta",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, cx, cy - 12); g.font = '30px "Amethysta",Georgia,serif'; g.fillText(su, cx, cy + 18);
    });
    const cx = w / 2, cy = h / 2;
    g.fillStyle = '#2a1a0a'; g.beginPath(); g.arc(cx, cy, 92, 0, TAU); g.fill(); g.strokeStyle = '#c8901e'; g.lineWidth = 7; g.stroke();
    njPaintDwarf(g, cx, cy + 4, 1.1);
    g.fillStyle = '#1a1208'; g.font = '600 30px "Almendra SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Le Nain Jaune', cx, 52); g.fillText('7 ♦', cx, h - 50);
  }), { roughness: 0.35 });
  return [base, face, y + 0.015];
}
function buildNainjaune(group) {
  const y = cardTable(group, ['#3a1e14', '#331a10', '#43241a', '#2c160c'], 1.1, 0.96), shown = [];
  const [, , by] = buildNjBoard(group, y); group.userData.boardY = by;
  const put = (c, at, ry, down) => { const m = crCard(c, c, 'french'); m.position.copy(at); m.position.y += shown.length * 0.0002; m.rotation.set(0, ry, down ? Math.PI : 0); group.add(m); shown.push(m); return m; };
  // On display: four hands of twelve face down, a run being played (a four, a five, a six and the Dwarf), and
  // the talon of four in the far corner.
  for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) put(0, wsHandSpot(s, i, 12, y + 0.001), wsYaw(s), true);
  [0 * 13 + 3, 3 * 13 + 4, 1 * 13 + 5, 2 * 13 + 6].forEach((c, k) => put(c, V3(-0.12 + k * 0.024, y + 0.002, 0.15), 0, false));
  for (let k = 0; k < 4; k++) put(0, V3(-0.46, y + 0.001 + k * 0.0016, -0.36), 0.1, true);
  const chips = chipSet(group, 60);
  chips.userData.lay([1, 2, 3, 4, 5].map((n, k) => { const p = njWell(k, 0); return { x: p.x, z: p.z, n: n * 4, col: k % 3 + 2 }; }), by);
  shown.push(chips);
  group.userData.display = shown;
  return y;
}
/* --- Bell and Hammer (Wing IV): the Viennese dice game of the early 1800s. A baize table with the five picture
 * cards in a row, a turned wooden bowl for the pot, the auctioneer's little hammer, and the eight dice, each
 * blank on five faces. The pictures are our own, painted in the manner of the hand-coloured sets, not copied. */
const BH_CARD_W = 0.11, BH_CARD_H = 0.15;
const BH_ORDER = ['bell', 'hammer', 'both', 'schimmel', 'inn']; // left to right along the far side
const bhCardSpot = card => V3(-0.32 + BH_ORDER.indexOf(card) * 0.16, 0, -0.26);
// The seat colours as counters: Red, Blue, Green, Yellow, White, Black (CHIP_COLS indices).
const BH_CHIP = [1, 2, 3, 4, 0, 5];
function bhPaintBell(g, cx, cy, s, col = '#d8a628') {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = '#4a3010'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-34, 30); g.quadraticCurveTo(-30, -36, 0, -40); g.quadraticCurveTo(30, -36, 34, 30); g.quadraticCurveTo(0, 40, -34, 30); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 30, 34, 8, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#4a3010'; g.beginPath(); g.arc(0, 42, 7, 0, TAU); g.fill(); // the clapper
  g.beginPath(); g.arc(0, -44, 6, 0, TAU); g.lineWidth = 4; g.stroke(); // the loop
  g.restore();
}
function bhPaintHammer(g, cx, cy, s, a = -0.6) {
  g.save(); g.translate(cx, cy); g.rotate(a); g.scale(s, s);
  g.fillStyle = '#8a5a2a'; g.strokeStyle = '#3a2008'; g.lineWidth = 3;
  g.fillRect(-5, -10, 10, 70); g.strokeRect(-5, -10, 10, 70); // the handle
  g.fillStyle = '#5a3a1a'; g.fillRect(-26, -30, 52, 22); g.strokeRect(-26, -30, 52, 22); // the head
  g.restore();
}
function bhPaintHorse(g, cx, cy, s) {
  // A white horse standing, in profile: our own outline.
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = '#f6f2ea'; g.strokeStyle = '#3a3a3a'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-50, -2); g.quadraticCurveTo(-46, -22, -20, -20); g.lineTo(26, -20); g.lineTo(40, -46); g.quadraticCurveTo(52, -56, 62, -44); g.lineTo(66, -30);
  g.quadraticCurveTo(60, -26, 54, -30); g.lineTo(46, -8); g.quadraticCurveTo(44, 6, 36, 8);
  g.lineTo(38, 44); g.lineTo(30, 44); g.lineTo(26, 10); g.lineTo(-24, 10); g.lineTo(-28, 44); g.lineTo(-36, 44); g.lineTo(-40, 8); g.quadraticCurveTo(-52, 6, -50, -2);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a8a8a'; g.beginPath(); g.moveTo(-50, -4); g.quadraticCurveTo(-66, 6, -60, 26); g.stroke(); // the tail
  g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(52, -42, 2.5, 0, TAU); g.fill();
  g.restore();
}
function bhPaintInn(g, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = '#c89a6a'; g.strokeStyle = '#3a2008'; g.lineWidth = 3;
  g.fillRect(-46, -10, 92, 56); g.strokeRect(-46, -10, 92, 56); // the house
  g.fillStyle = '#8a2a1a'; g.beginPath(); g.moveTo(-56, -8); g.lineTo(0, -52); g.lineTo(56, -8); g.closePath(); g.fill(); g.stroke(); // the roof
  g.fillStyle = '#4a2a10'; g.fillRect(-10, 16, 20, 30); // the door
  g.fillStyle = '#f0d070'; g.fillRect(-36, 4, 16, 14); g.fillRect(20, 4, 16, 14); // lit windows
  g.strokeStyle = '#3a2008'; g.beginPath(); g.moveTo(46, 0); g.lineTo(66, 0); g.stroke(); // the sign's bracket
  g.fillStyle = '#e8d8a8'; g.fillRect(56, 2, 18, 14); g.strokeRect(56, 2, 18, 14);
  g.restore();
}
const BH_TITLE = { bell: 'Die Glocke', hammer: 'Der Hammer', both: 'Glocke und Hammer', schimmel: 'Der Schimmel', inn: 'Das Wirtshaus' };
function bhCardTexture(card) {
  return tex(256, 350, (g, w, h) => {
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6a4a20'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = card === 'schimmel' ? '#7aa06a' : card === 'inn' ? '#8ab0d0' : '#d8c8a0'; g.fillRect(22, 46, w - 44, h - 110);
    const cx = w / 2, cy = 46 + (h - 110) / 2;
    if (card === 'bell') bhPaintBell(g, cx, cy, 1.6);
    if (card === 'hammer') bhPaintHammer(g, cx, cy + 6, 1.7);
    if (card === 'both') { bhPaintBell(g, cx - 22, cy + 6, 1.1); bhPaintHammer(g, cx + 30, cy, 1.15, 0.5); }
    if (card === 'schimmel') bhPaintHorse(g, cx - 6, cy + 4, 1.45);
    if (card === 'inn') bhPaintInn(g, cx - 8, cy + 10, 1.5);
    g.fillStyle = '#3a2008'; g.font = '600 26px "Almendra SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(BH_TITLE[card], cx, h - 38);
  });
}
// A die blank on five faces and marked on the top one (+y): 1 to 6 pips, or a bell, or a hammer.
const BH_DIE = 0.03, bhBlank = '#efe6d2';
let bhBlankTex = null;
function bhDieFace(mark) {
  if (typeof mark === 'number') return pipFace(mark, bhBlank, '#2a1a10');
  return tex(128, 128, (g, w) => {
    g.fillStyle = bhBlank; g.fillRect(0, 0, w, w);
    if (mark === 'bell') bhPaintBell(g, w / 2, w / 2, 0.95, '#c8901e');
    else bhPaintHammer(g, w / 2 + 6, w / 2 + 2, 0.95);
  });
}
function bhDie(mark) {
  if (!bhBlankTex) bhBlankTex = tex(32, 32, (g, w) => { g.fillStyle = bhBlank; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, w); });
  const blank = new THREE.MeshStandardMaterial({ map: bhBlankTex, roughness: 0.7 });
  const mats = [blank, blank, new THREE.MeshStandardMaterial({ map: bhDieFace(mark), roughness: 0.7 }), blank, blank, blank];
  return new THREE.Mesh(new THREE.BoxGeometry(BH_DIE, BH_DIE, BH_DIE), mats);
}
const BH_MARKS = [1, 2, 3, 4, 5, 6, 'bell', 'hammer'];
function bhBowl() {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a3a1a, roughness: 0.4 });
  const pts = [[0.0, 0], [0.07, 0], [0.085, 0.01], [0.09, 0.035], [0.084, 0.036], [0.076, 0.012], [0.0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 40), wood);
}
function bhGavel() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.45 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, 0.13, 10), wood); handle.rotation.z = Math.PI / 2; handle.position.set(0.05, 0.012, 0); g.add(handle);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 16), wood); head.position.set(-0.02, 0.014, 0); g.add(head);
  return g;
}
function buildBellhammer(group) {
  const y = cardTable(group, ['#2c5a34', '#27512f', '#33653c', '#224a2a'], 1.12, 0.9), shown = [];
  for (const card of BH_ORDER) {
    const edge = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(BH_CARD_W, 0.002, BH_CARD_H), [edge, edge, new THREE.MeshStandardMaterial({ map: bhCardTexture(card), roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: 0x6a4a20 }), edge, edge]);
    const at = bhCardSpot(card); m.position.set(at.x, y + 0.001, at.z); group.add(m);
  }
  const bowl = bhBowl(); bowl.position.set(-0.08, y, -0.07); group.add(bowl); group.userData.bowl = bowl;
  const gavel = bhGavel(); gavel.position.set(0.12, y, -0.08); gavel.rotation.y = 0.4; group.add(gavel); group.userData.gavel = gavel;
  // On display: the dice as just thrown (a three, a five and the bell up, the rest blank), and counters in the bowl.
  BH_MARKS.forEach((mk, k) => {
    const d = bhDie(mk), up = mk === 3 || mk === 5 || mk === 'bell';
    d.position.set(-0.1 + (k % 4) * 0.055, y + BH_DIE / 2, 0.08 + ((k / 4) | 0) * 0.06);
    d.rotation.set(up ? 0 : Math.PI / 2, k * 0.7, 0);
    group.add(d); shown.push(d);
  });
  const chips = chipSet(group, 40); chips.userData.lay([{ x: -0.1, z: -0.08, n: 8, col: 4 }, { x: -0.07, z: -0.05, n: 7, col: 1 }, { x: -0.06, z: -0.09, n: 6, col: 2 }], y + 0.008);
  shown.push(chips);
  group.userData.display = shown;
  return y;
}
/* --- Tarocchi cards for the table: original faces in an old Italian manner */
const TC_W = 0.07, TC_H = 0.11;
const tcGeo = new THREE.BoxGeometry(TC_W, 0.0016, TC_H);
const tcEdgeMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
const TC_SUITS = ['coin', 'cup', 'sword', 'stick'];
const TC_SUIT_COL = { coin: '#c48a1e', cup: '#a3301e', sword: '#2a4a7a', stick: '#3a6a2a' };
const TC_TRUMPS = ['Il Bagatto', 'La Papessa', 'L\'Imperatrice', 'L\'Imperatore', 'Il Papa', 'Gli Amanti', 'Il Carro', 'La Giustizia', 'L\'Eremita', 'La Ruota', 'La Forza', 'L\'Appeso', 'La Morte', 'La Temperanza', 'Il Diavolo', 'La Torre', 'La Stella', 'La Luna', 'Il Sole', 'Il Giudizio', 'Il Mondo'];
const ROMAN = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][n];
const tcBackMat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cardTex((g, w, h) => {
  g.fillStyle = '#6a1e14'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9b04a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.lineWidth = 2; g.strokeStyle = 'rgba(217,176,74,.6)';
  for (let k = -h; k < w + h; k += 22) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
}, 140, 220) });
const tcFaceCache = new Map();
function tcFace(c) {
  if (tcFaceCache.has(c)) return tcFaceCache.get(c);
  const T = window.LibrariumRules.tarocchi, su = T.suit(c), rk = T.rank(c);
  const map = cardTex((g, w, h) => {
    if (su === 4 || c === T.FOOL) {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ecd08a'); gr.addColorStop(1, '#c99a3e');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#6a4a14'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '600 40px "Amethysta",Georgia,serif'; g.fillText(c === T.FOOL ? '0' : ROMAN(rk), w / 2, 42);
      // A simple emblem: a sun, a star or a circle, not a copy of any painted trump.
      g.strokeStyle = '#7a2a1c'; g.fillStyle = 'rgba(122,42,28,.15)'; g.lineWidth = 4;
      g.beginPath(); g.arc(w / 2, h * 0.52, 34, 0, TAU); g.fill(); g.stroke();
      for (let i = 0; i < (rk % 8) + 4; i++) { const a = i / ((rk % 8) + 4) * TAU; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 40, h * 0.52 + Math.sin(a) * 40); g.lineTo(w / 2 + Math.cos(a) * 52, h * 0.52 + Math.sin(a) * 52); g.stroke(); }
      g.font = '17px "Amethysta",Georgia,serif'; g.fillStyle = '#3a2410';
      g.fillText(c === T.FOOL ? 'Il Matto' : TC_TRUMPS[rk - 1], w / 2, h - 30, w - 20);
      return;
    }
    const suit = TC_SUITS[su], col = TC_SUIT_COL[suit];
    g.fillStyle = '#f2e8cf'; g.fillRect(0, 0, w, h); speckle(g, w, h, 200, ['#c9b68e'], 1.2);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'top';
    const label = rk > 10 ? ['F', 'C', 'D', 'R'][rk - 11] : String(rk); // fante, cavallo, donna, re
    g.font = '700 30px "Montserrat",sans-serif'; g.fillText(label, 16, 14);
    if (rk > 10) {
      g.textAlign = 'center'; g.font = '600 26px "Amethysta",Georgia,serif';
      g.fillText(['Fante', 'Cavallo', 'Regina', 'Re'][rk - 11], w / 2, h - 52);
      suitMark(g, suit, w / 2, h * 0.45, 70, col);
      g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2 - 40, h * 0.2); g.lineTo(w / 2 - 22, h * 0.13); g.lineTo(w / 2, h * 0.19); g.lineTo(w / 2 + 22, h * 0.13); g.lineTo(w / 2 + 40, h * 0.2); g.stroke();
    } else {
      const cols = rk > 3 ? 2 : 1, rows = Math.ceil(rk / cols);
      for (let i = 0; i < rk; i++) {
        const cx = cols === 2 ? w / 2 + (i % 2 ? 30 : -30) : w / 2, ry = cols === 2 ? (i / 2) | 0 : i;
        suitMark(g, suit, cx, 70 + (ry + 0.5) * ((h - 100) / rows), Math.min(44, (h - 120) / rows), col);
      }
    }
  }, 140, 220);
  tcFaceCache.set(c, map); return map;
}
function tcCard(c) {
  // A card the player may not see (online, a negative number): the back on both sides.
  if (c < 0) { const m = new THREE.Mesh(tcGeo, [tcEdgeMat, tcEdgeMat, tcBackMat, tcBackMat, tcEdgeMat, tcEdgeMat]); m.userData.mats = []; return m; }
  const face = new THREE.MeshStandardMaterial({ map: tcFace(c), roughness: 0.55 });
  const m = new THREE.Mesh(tcGeo, [tcEdgeMat, tcEdgeMat, face, tcBackMat, tcEdgeMat, tcEdgeMat]);
  m.userData.mats = [face]; // only this card's face glows, not the backs it shares with others
  return m;
}

/* --- Wing IV: Fox and Geese, a pegged cross board */
const FG_S = 0.118;
function fgCell(i) { const r = (i / 7) | 0, c = i % 7; return { x: (c - 3) * FG_S, z: (r - 3) * FG_S }; }
const fgOnBoard = (r, c) => r >= 0 && r < 7 && c >= 0 && c < 7 && ((r >= 2 && r <= 4) || (c >= 2 && c <= 4));
function buildFoxGeeseBoard(group) {
  const arm = 3 * FG_S + 0.07, len = 7 * FG_S + 0.05;
  const oak = new THREE.MeshStandardMaterial({ color: 0x6a4424, roughness: 0.6 });
  for (const [w, d] of [[len, arm], [arm, len]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), oak); b.position.y = TOP + 0.025; group.add(b);
  }
  const px = 1024, W = len, sc = px / W, c0 = px / 2;
  const map = tex(px, px, (g) => {
    g.fillStyle = '#0000'; g.clearRect(0, 0, px, px);
    // Only the cross is drawn; the corners stay transparent over the plinth.
    g.save(); g.beginPath();
    const a = arm / 2 * sc, l = len / 2 * sc;
    g.rect(c0 - l, c0 - a, 2 * l, 2 * a); g.rect(c0 - a, c0 - l, 2 * a, 2 * l); g.clip();
    woodGrain(g, px, px, '#7a5030', '#2a1508');
    g.strokeStyle = '#e8d6ac'; g.lineWidth = 6; g.lineCap = 'round';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      if (!fgOnBoard(r, c)) continue;
      const x = c0 + (c - 3) * FG_S * sc, y = c0 + (r - 3) * FG_S * sc;
      if (fgOnBoard(r, c + 1)) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + FG_S * sc, y); g.stroke(); }
      if (fgOnBoard(r + 1, c)) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + FG_S * sc); g.stroke(); }
    }
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
      if (!fgOnBoard(r, c)) continue;
      const x = c0 + (c - 3) * FG_S * sc, y = c0 + (r - 3) * FG_S * sc;
      g.fillStyle = '#e8d6ac'; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
      g.fillStyle = '#2a1508'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
    }
    g.restore();
  });
  topPlane(group, W, W, TOP + 0.0505, map, { roughness: 0.55, transparent: true });
  return TOP + 0.051;
}
function foxPiece() {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: 0xb4521e, roughness: 0.55 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf0e6d2, roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), fur); body.scale.set(1.25, 0.85, 0.9); body.position.y = 0.03; g.add(body);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 12), fur); head.rotation.z = -Math.PI / 2; head.position.set(0.045, 0.045, 0); g.add(head);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.022, 8), fur); ear.position.set(0.03, 0.068, s * 0.01); g.add(ear); }
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), fur); tail.scale.set(1.8, 0.8, 0.8); tail.position.set(-0.045, 0.035, 0); g.add(tail);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 8), white); tip.position.set(-0.07, 0.038, 0); g.add(tip);
  g.userData.mats = [fur];
  return g;
}
function goosePiece() {
  const g = new THREE.Group();
  const feather = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.45 });
  const beak = new THREE.MeshStandardMaterial({ color: 0xe08a1e, roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), feather); body.scale.set(1.3, 0.85, 0.9); body.position.y = 0.026; g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.038, 8), feather); neck.position.set(0.024, 0.05, 0); neck.rotation.z = -0.35; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 8), feather); head.position.set(0.032, 0.07, 0); g.add(head);
  const bill = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.016, 8), beak); bill.rotation.z = -Math.PI / 2; bill.position.set(0.046, 0.069, 0); g.add(bill);
  g.userData.mats = [feather];
  return g;
}

/* --- Wing IV: Draughts */
const DR_S = 0.094;
function drCell(i) { const r = i >> 3, c = i & 7; return { x: (c - 3.5) * DR_S, z: (3.5 - r) * DR_S }; }
function buildDraughtsBoard(group) {
  const W = 8 * DR_S + 0.08;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x2a170b, roughness: 0.5 }));
  frame.position.y = TOP + 0.02; group.add(frame);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * DR_S * sc;
  const map = tex(px, px, (g) => {
    g.fillStyle = '#2a170b'; g.fillRect(0, 0, px, px);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 1; // dark squares match the rules' (r + c) odd, seen from the visitor's side
      const x = c0 + c * DR_S * sc, y = c0 + (7 - r) * DR_S * sc;
      g.fillStyle = dark ? '#3d5a3a' : '#e6d4ac'; g.fillRect(x, y, DR_S * sc, DR_S * sc);
    }
    g.strokeStyle = '#c9a24e'; g.lineWidth = 5; g.strokeRect(c0 - 4, c0 - 4, 8 * DR_S * sc + 8, 8 * DR_S * sc + 8);
  });
  topPlane(group, W, W, TOP + 0.0405, map, { roughness: 0.5 });
  return TOP + 0.041;
}
const drManGeo = new THREE.LatheGeometry([[0, 0], [0.038, 0], [0.04, 0.004], [0.04, 0.012], [0.035, 0.016], [0.02, 0.016], [0.018, 0.014], [0, 0.014]].map(([a, b]) => new THREE.Vector2(a, b)), 30);

/* --- Wing IV: the Game of the Goose, a printed spiral */
const GS_S = 0.104;
// Squares 0 (the start) to 63 follow a clockwise spiral of an 8 x 8 grid, from the
// visitor's near-left corner inward, so 63 lands near the middle.
const GOOSE_CELLS = (() => {
  const cells = []; let top = 0, left = 0, bottom = 7, right = 7;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) cells.push([bottom, c]); bottom--;
    for (let r = bottom; r >= top; r--) cells.push([r, right]); right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) cells.push([top, c]); top++; }
    if (left <= right) { for (let r = top; r <= bottom; r++) cells.push([r, left]); left++; }
  }
  return cells;
})();
function gsCell(n) { const [r, c] = GOOSE_CELLS[n]; return { x: (c - 3.5) * GS_S, z: (r - 3.5) * GS_S }; }
const GOOSE_MARKS = { 6: 'bridge', 19: 'inn', 31: 'well', 42: 'maze', 52: 'prison', 58: 'death', 63: 'garden' };
function drawGooseIcon(g, kind, x, y, s) {
  g.save(); g.translate(x, y); g.lineWidth = s * 0.07; g.strokeStyle = '#3a2412'; g.fillStyle = '#3a2412';
  if (kind === 'goose' || kind === 'garden') {
    g.fillStyle = kind === 'garden' ? '#fffaf0' : '#ffffff'; g.strokeStyle = '#3a2412';
    g.beginPath(); g.ellipse(-s * 0.05, s * 0.12, s * 0.28, s * 0.17, 0, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(s * 0.15, s * 0.05); g.quadraticCurveTo(s * 0.26, -s * 0.18, s * 0.16, -s * 0.28); g.stroke();
    g.beginPath(); g.arc(s * 0.16, -s * 0.3, s * 0.07, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#e08a1e'; g.beginPath(); g.moveTo(s * 0.22, -s * 0.31); g.lineTo(s * 0.34, -s * 0.28); g.lineTo(s * 0.22, -s * 0.26); g.fill();
  } else if (kind === 'bridge') {
    g.beginPath(); g.arc(0, s * 0.2, s * 0.32, Math.PI, 0); g.stroke(); g.fillRect(-s * 0.36, s * 0.2, s * 0.72, s * 0.06);
  } else if (kind === 'inn') {
    g.fillStyle = '#8a3a22'; g.beginPath(); g.moveTo(-s * 0.3, 0); g.lineTo(0, -s * 0.3); g.lineTo(s * 0.3, 0); g.fill();
    g.fillStyle = '#c9a26e'; g.fillRect(-s * 0.24, 0, s * 0.48, s * 0.3); g.fillStyle = '#3a2412'; g.fillRect(-s * 0.06, s * 0.1, s * 0.12, s * 0.2);
  } else if (kind === 'well') {
    g.beginPath(); g.ellipse(0, s * 0.1, s * 0.3, s * 0.12, 0, 0, TAU); g.stroke(); g.fillStyle = '#2a4a7a'; g.fill();
    g.beginPath(); g.moveTo(-s * 0.28, s * 0.08); g.lineTo(-s * 0.28, -s * 0.28); g.lineTo(s * 0.28, -s * 0.28); g.lineTo(s * 0.28, s * 0.08); g.stroke();
  } else if (kind === 'maze') {
    for (let k = 1; k <= 3; k++) { const d = s * 0.11 * k; g.strokeRect(-d, -d, 2 * d, 2 * d); }
  } else if (kind === 'prison') {
    g.strokeRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56);
    for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * s * 0.13, -s * 0.28); g.lineTo(k * s * 0.13, s * 0.28); g.stroke(); }
  } else if (kind === 'death') {
    g.fillStyle = '#f0e6d2'; g.beginPath(); g.arc(0, -s * 0.06, s * 0.22, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#3a2412'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * s * 0.08, -s * 0.08, s * 0.05, 0, TAU); g.fill(); }
    g.fillRect(-s * 0.12, s * 0.12, s * 0.24, s * 0.1);
  }
  g.restore();
}
function buildGooseBoard(group) {
  const W = 8 * GS_S + 0.08;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, W), new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.55 }));
  panel.position.y = TOP + 0.015; group.add(panel);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * GS_S * sc, cs = GS_S * sc;
  const geese = new Set([5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59]);
  const map = tex(px, px, (g) => {
    g.fillStyle = '#efe1bd'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 2500, ['#c9b383', '#fff8e4'], 1.4);
    for (let n = 0; n <= 63; n++) {
      const [r, c] = GOOSE_CELLS[n], x = c0 + c * cs, y = c0 + r * cs;
      const special = GOOSE_MARKS[n];
      g.fillStyle = n === 0 ? '#d9c08a' : special === 'death' ? '#bfa88a' : special ? '#e8cf9a' : (n % 2 ? '#f4e8c8' : '#ead9b0');
      if (n === 63) g.fillStyle = '#e6c25e';
      g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
      g.strokeStyle = '#7a5a30'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, cs - 4, cs - 4);
      if (geese.has(n)) drawGooseIcon(g, 'goose', x + cs / 2, y + cs / 2 + 6, cs * 0.8);
      else if (special) drawGooseIcon(g, special, x + cs / 2, y + cs / 2 + 6, cs * 0.75);
      g.fillStyle = '#3a2412'; g.font = `${Math.round(cs * 0.24)}px "Almendra SC", Georgia, serif`; g.textAlign = 'left';
      g.fillText(n === 0 ? 'Start' : String(n), x + 7, y + cs * 0.26);
    }
    g.strokeStyle = '#7a5a30'; g.lineWidth = 6; g.strokeRect(c0 - 8, c0 - 8, 8 * cs + 16, 8 * cs + 16);
  });
  topPlane(group, W, W, TOP + 0.0305, map, { roughness: 0.75 });
  return TOP + 0.031;
}
function goosePawn(color) {
  const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.3 });
  const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.024, 0], [0.025, 0.006], [0.014, 0.012], [0.011, 0.04], [0.017, 0.046], [0.012, 0.058], [0, 0.062]].map(([a, b]) => new THREE.Vector2(a, b)), 24), mat);
  m.userData.mats = [mat];
  return m;
}

/* --- Wing IV: chess with the new queen (display) */
/* Chess pieces in the Staunton manner, shared by the display and the table. */
const chessLathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 22), m);
const CHESS_BASE = [[0, 0], [0.024, 0], [0.025, 0.006], [0.017, 0.012]];
const CHESS_SHAPES = {
    p: m => chessLathe([...CHESS_BASE, [0.009, 0.028], [0.013, 0.032], [0.012, 0.042], [0, 0.046]], m),
    r: m => chessLathe([...CHESS_BASE, [0.015, 0.05], [0.019, 0.054], [0.019, 0.064], [0.014, 0.064], [0, 0.062]], m),
    b: m => { const g = new THREE.Group(); g.add(chessLathe([...CHESS_BASE, [0.01, 0.045], [0.015, 0.052], [0.012, 0.068], [0.004, 0.076], [0, 0.078]], m)); return g; },
    n: m => { const g = new THREE.Group(); g.add(chessLathe([...CHESS_BASE, [0.014, 0.022], [0, 0.024]], m)); const h = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.045, 0.016), m); h.position.set(0.004, 0.044, 0); h.rotation.z = -0.25; g.add(h); const sn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.014, 0.014), m); sn.position.set(0.016, 0.06, 0); g.add(sn); return g; },
    q: m => { const g = new THREE.Group(); g.add(chessLathe([...CHESS_BASE, [0.01, 0.06], [0.018, 0.07], [0.016, 0.084], [0, 0.084]], m)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, ball = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), m); ball.position.set(Math.cos(a) * 0.015, 0.088, Math.sin(a) * 0.015); g.add(ball); } return g; },
    k: m => { const g = new THREE.Group(); g.add(chessLathe([...CHESS_BASE, [0.011, 0.064], [0.018, 0.074], [0.014, 0.088], [0, 0.088]], m)); const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.026, 0.005), m); c1.position.y = 0.1; g.add(c1); const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.005, 0.005), m); c2.position.y = 0.104; g.add(c2); return g; },
  };
function buildNewChess(group) {
  const S = 0.085, W = 8 * S + 0.07;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x2a170b, roughness: 0.5 }));
  frame.position.y = TOP + 0.02; group.add(frame);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * S * sc;
  topPlane(group, W, W, TOP + 0.0405, tex(px, px, (g) => {
    g.fillStyle = '#2a170b'; g.fillRect(0, 0, px, px);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#6b3f24' : '#e3cfa2'; g.fillRect(c0 + c * S * sc, c0 + r * S * sc, S * sc, S * sc); }
  }), { roughness: 0.5 });
  const y0 = TOP + 0.041;
  const mats = [new THREE.MeshStandardMaterial({ color: 0xeee0c0, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: 0x241810, roughness: 0.35 })];
  const shapes = CHESS_SHAPES;
  // A position from a fast attacking game: the queen has swept out early.
  const layout = [
    [0, 0, 'r', 0], [0, 4, 'k', 0], [0, 5, 'b', 0], [0, 7, 'r', 0], [1, 0, 'p', 0], [1, 1, 'p', 0], [1, 5, 'p', 0], [1, 6, 'p', 0], [1, 7, 'p', 0], [2, 2, 'n', 0], [3, 3, 'p', 0], [3, 4, 'p', 0], [2, 5, 'n', 0],
    [4, 7, 'q', 0], [3, 2, 'b', 0],
    [7, 0, 'r', 1], [7, 2, 'b', 1], [7, 3, 'q', 1], [7, 4, 'k', 1], [7, 7, 'r', 1], [6, 0, 'p', 1], [6, 1, 'p', 1], [6, 2, 'p', 1], [6, 3, 'p', 1], [5, 5, 'n', 1], [6, 6, 'p', 1], [6, 7, 'p', 1], [4, 4, 'p', 1], [5, 2, 'n', 1], [4, 1, 'b', 1],
  ];
  const display = [];
  for (const [r, c, t, side] of layout) {
    const o = shapes[t](mats[side]); o.position.set((c - 3.5) * S, y0, (3.5 - r) * S); o.rotation.y = side ? -Math.PI / 2 : Math.PI / 2; group.add(o); display.push(o);
  }
  group.userData.display = display; // put away while a game is played on this board
  // A small gilded crown beside the board marks the piece that changed.
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4a23a, metalness: 0.8, roughness: 0.3 });
  const q = shapes.q(gold); q.scale.setScalar(1.6); q.position.set(W / 2 + 0.11, TOP, -0.12); group.add(q);
  const old = sjPiece(2, new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.5 })); old.scale.setScalar(1.6); old.position.set(W / 2 + 0.11, TOP, 0.12); group.add(old);
  return y0;
}

/* --- Wing IV: Pachisi (display) */
function buildPachisi(group) {
  const sq = 0.046, armLen = 8 * sq, armW = 3 * sq, ctr = 3 * sq;
  const total = ctr + 2 * armLen;
  const px = 1024, sc = px / total, c0 = px / 2;
  const map = tex(px, px, (g) => {
    g.clearRect(0, 0, px, px);
    const a = armW / 2 * sc, l = total / 2 * sc;
    g.save(); g.beginPath(); g.rect(c0 - l, c0 - a, 2 * l, 2 * a); g.rect(c0 - a, c0 - l, 2 * a, 2 * l); g.clip();
    g.fillStyle = '#8a1e1e'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 6000, ['#5a0e0e', '#b23a2a'], 1.4);
    const s = sq * sc, colours = ['#e8b23a', '#2a6a4a', '#1e3a7a', '#e8e0c8'];
    for (let arm = 0; arm < 4; arm++) {
      g.save(); g.translate(c0, c0); g.rotate(arm * Math.PI / 2);
      for (let k = 0; k < 8; k++) for (let j = -1; j <= 1; j++) {
        const x = j * s - s / 2, y = ctr / 2 * sc + k * s;
        g.strokeStyle = '#f0d58a'; g.lineWidth = 2.5; g.strokeRect(x + 2, y + 2, s - 4, s - 4);
        if ((k === 4 && j !== 0) || (k === 7 && j === 0)) { g.strokeStyle = '#f0d58a'; g.beginPath(); g.moveTo(x + 8, y + 8); g.lineTo(x + s - 8, y + s - 8); g.moveTo(x + s - 8, y + 8); g.lineTo(x + 8, y + s - 8); g.stroke(); }
      }
      g.fillStyle = colours[arm]; g.globalAlpha = 0.55; g.fillRect(-s * 1.5, ctr / 2 * sc + 8 * s - 10, s * 3, 10); g.globalAlpha = 1;
      g.restore();
    }
    g.fillStyle = '#5a0e0e'; g.fillRect(c0 - ctr / 2 * sc, c0 - ctr / 2 * sc, ctr * sc, ctr * sc);
    g.strokeStyle = '#f0d58a'; g.lineWidth = 4; g.strokeRect(c0 - ctr / 2 * sc + 6, c0 - ctr / 2 * sc + 6, ctr * sc - 12, ctr * sc - 12);
    g.restore();
  });
  topPlane(group, total, total, TOP + 0.004, map, { roughness: 0.95, transparent: true });
  // Cowrie shells, a few mouth up, and beehive-shaped pawns in four colours.
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.35 });
  const slit = new THREE.MeshStandardMaterial({ color: 0x5a4a3a });
  const R = seeded(25), display = [];
  for (let k = 0; k < 7; k++) {
    const sh = new THREE.Group(); display.push(sh);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), shellMat); b.scale.set(1.4, 0.7, 1); sh.add(b);
    if (k % 2) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.002, 0.002), slit); l.position.y = 0.0085; sh.add(l); }
    sh.position.set(0.1 + R() * 0.12, TOP + 0.012, 0.1 + R() * 0.12); sh.rotation.y = R() * TAU; group.add(sh);
  }
  const pawn = new THREE.LatheGeometry([[0, 0], [0.016, 0], [0.017, 0.004], [0.015, 0.016], [0.01, 0.028], [0.004, 0.034], [0, 0.035]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  [0xe8b23a, 0x2a6a4a, 0x1e3a7a, 0xe8e0c8].forEach((col, arm) => {
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 });
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Mesh(pawn, m);
      const along = ctr / 2 + (k === 3 ? 5.5 : 0.5 + k) * sq, across = (k % 2 ? 1 : -1) * sq;
      const ang = arm * Math.PI / 2, x = Math.sin(ang) * along + Math.cos(ang) * across, z = Math.cos(ang) * along - Math.sin(ang) * across;
      p.position.set(x, TOP + 0.005, z); group.add(p); display.push(p);
    }
  });
  group.userData.display = display;
  return TOP + 0.005;
}

/* --- Wing IV: Mahjong (display) */
function mjFace(kind, n) {
  return tex(128, 172, (g, w, h) => {
    g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8cfb8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    const cols = ['#1e5a8a', '#2a7a3a', '#b23a2a'];
    if (kind === 'dots') {
      const grid = { 1: [[0.5, 0.5]], 2: [[0.5, 0.3], [0.5, 0.7]], 3: [[0.3, 0.25], [0.5, 0.5], [0.7, 0.75]], 4: [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]], 5: [[0.3, 0.27], [0.7, 0.27], [0.5, 0.5], [0.3, 0.73], [0.7, 0.73]], 6: [[0.3, 0.22], [0.7, 0.22], [0.3, 0.5], [0.7, 0.5], [0.3, 0.78], [0.7, 0.78]] }[n];
      grid.forEach(([x, y], k) => { const r = n === 1 ? 38 : 16; g.fillStyle = cols[k % 3]; g.beginPath(); g.arc(x * w, y * h, r, 0, TAU); g.fill(); g.fillStyle = '#f6f1e4'; g.beginPath(); g.arc(x * w, y * h, r * 0.45, 0, TAU); g.fill(); });
    } else if (kind === 'bamboo') {
      for (let k = 0; k < n; k++) {
        const col = k % 3, row = (k / 3) | 0, x = w * (0.28 + 0.22 * col), y = h * (0.2 + 0.3 * row);
        g.fillStyle = k === 0 && n === 1 ? '#b23a2a' : '#2a7a3a'; g.fillRect(x - 7, y, 14, h * 0.24);
        g.fillStyle = '#f6f1e4'; g.fillRect(x - 7, y + h * 0.11, 14, 3);
      }
    } else if (kind === 'white') {
      g.strokeStyle = '#1e5a8a'; g.lineWidth = 7; g.strokeRect(w * 0.2, h * 0.18, w * 0.6, h * 0.64);
    } else if (kind === 'flower') {
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.fillStyle = '#b23a2a'; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 20, h / 2 + Math.sin(a) * 20, 16, 10, a, 0, TAU); g.fill(); }
      g.fillStyle = '#e8b23a'; g.beginPath(); g.arc(w / 2, h / 2, 12, 0, TAU); g.fill();
      g.strokeStyle = '#2a7a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h / 2 + 18); g.lineTo(w / 2 - 10, h * 0.9); g.stroke();
    }
  });
}
function buildMahjong(group) {
  const felt = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.8), new THREE.MeshLambertMaterial({ color: 0x1e4a32 }));
  felt.position.y = TOP + 0.01; group.add(felt);
  const before = group.children.length;
  const tw = 0.034, th = 0.046, td = 0.024;
  const bone = new THREE.MeshStandardMaterial({ color: 0xf2ecdc, roughness: 0.3 });
  const back = new THREE.MeshStandardMaterial({ color: 0x2a7a5a, roughness: 0.35 });
  const geo = new THREE.BoxGeometry(tw, td, th);
  // The wall: two layers of face-down tiles along the back.
  for (let layer = 0; layer < 2; layer++) for (let k = 0; k < 17; k++) {
    const t = new THREE.Mesh(geo, [bone, bone, back, bone, bone, bone]);
    t.position.set((k - 8) * (tw + 0.002), TOP + 0.02 + td / 2 + layer * td, -0.26); group.add(t);
  }
  // A hand of fourteen face-up tiles at the front, standing on edge.
  const hand = [['dots', 1], ['dots', 2], ['dots', 3], ['bamboo', 4], ['bamboo', 5], ['bamboo', 6], ['dots', 5], ['dots', 5], ['dots', 5], ['white', 0], ['white', 0], ['white', 0], ['bamboo', 1], ['bamboo', 1]];
  hand.forEach(([kind, n], k) => {
    const face = new THREE.MeshStandardMaterial({ map: mjFace(kind, n), roughness: 0.3 });
    const t = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), [bone, bone, bone, bone, face, back]);
    t.position.set((k - 6.5) * (tw + 0.003), TOP + 0.02 + th / 2, 0.2); t.rotation.x = -0.12; group.add(t);
  });
  const flower = new THREE.Mesh(new THREE.BoxGeometry(tw, td, th), [bone, bone, new THREE.MeshStandardMaterial({ map: mjFace('flower', 0), roughness: 0.3 }), bone, bone, bone]);
  flower.position.set(0.42, TOP + 0.02 + td / 2, 0.05); flower.rotation.y = 0.3; group.add(flower);
  for (let k = 0; k < 2; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.3 })); d.position.set(-0.4 + k * 0.035, TOP + 0.029, 0.04); d.rotation.y = k * 0.6; group.add(d); }
  glassCase(group, 1.25, 0.3, 0.85);
  group.userData.display = group.children.slice(before); // put away while a hand is played
  return TOP + 0.02;
}
/* Mahjong tiles for the table: every face, with a small corner index for readers of either script. */
const MJ_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const mjTileCache = {};
function mjTile(t) {
  if (mjTileCache[t]) return mjTileCache[t];
  const map = tex(128, 172, (g, w, h) => {
    g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8cfb8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    const suit = (t / 9) | 0, n = (t % 9) + 1, cols = ['#1e5a8a', '#2a7a3a', '#b23a2a'];
    let idx = '';
    if (t < 9) {
      const grid = { 1: [[0.5, 0.5]], 2: [[0.5, 0.3], [0.5, 0.7]], 3: [[0.3, 0.25], [0.5, 0.5], [0.7, 0.75]], 4: [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]], 5: [[0.3, 0.27], [0.7, 0.27], [0.5, 0.5], [0.3, 0.73], [0.7, 0.73]], 6: [[0.3, 0.22], [0.7, 0.22], [0.3, 0.5], [0.7, 0.5], [0.3, 0.78], [0.7, 0.78]], 7: [[0.25, 0.18], [0.5, 0.25], [0.75, 0.32], [0.3, 0.6], [0.7, 0.6], [0.3, 0.82], [0.7, 0.82]], 8: [[0.3, 0.16], [0.7, 0.16], [0.3, 0.39], [0.7, 0.39], [0.3, 0.62], [0.7, 0.62], [0.3, 0.85], [0.7, 0.85]], 9: [[0.22, 0.2], [0.5, 0.2], [0.78, 0.2], [0.22, 0.5], [0.5, 0.5], [0.78, 0.5], [0.22, 0.8], [0.5, 0.8], [0.78, 0.8]] }[n];
      const r = n === 1 ? 38 : n <= 6 ? 16 : 12;
      grid.forEach(([x, y], k) => { g.fillStyle = cols[k % 3]; g.beginPath(); g.arc(x * w, y * h, r, 0, TAU); g.fill(); g.fillStyle = '#f6f1e4'; g.beginPath(); g.arc(x * w, y * h, r * 0.45, 0, TAU); g.fill(); });
      idx = String(n);
    } else if (t < 18) {
      if (n === 1) { g.fillStyle = '#2a7a3a'; g.beginPath(); g.ellipse(w / 2, h / 2, 26, 40, 0, 0, TAU); g.fill(); g.fillStyle = '#b23a2a'; g.beginPath(); g.arc(w / 2, h / 2 - 30, 12, 0, TAU); g.fill(); }
      else for (let k = 0; k < n; k++) {
        const per = n <= 3 ? n : n <= 6 ? 3 : 3, rows = Math.ceil(n / per), col = k % per, row = (k / per) | 0;
        const x = w * (0.5 + (col - (Math.min(per, n - row * per) - 1) / 2) * 0.24), y = h * (0.12 + row * (0.76 / rows));
        g.fillStyle = k === 0 && n % 2 ? '#b23a2a' : '#2a7a3a'; g.fillRect(x - 6, y, 12, h * 0.76 / rows - 8);
        g.fillStyle = '#f6f1e4'; g.fillRect(x - 6, y + (h * 0.76 / rows - 8) / 2 - 1, 12, 3);
      }
      idx = String(n);
    } else if (t < 27) {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#1a1a1a'; g.font = `600 52px ${W6_CJK}`; g.fillText(MJ_NUM[n - 1], w / 2, h * 0.32);
      g.fillStyle = '#b23a2a'; g.font = `600 56px ${W6_CJK}`; g.fillText('萬', w / 2, h * 0.7);
      idx = String(n);
    } else if (t < 31) {
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a1a1a'; g.font = `600 78px ${W6_CJK}`;
      g.fillText('東南西北'[t - 27], w / 2, h / 2 + 4); idx = 'ESWN'[t - 27];
    } else if (t === 31) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b23a2a'; g.font = `700 80px ${W6_CJK}`; g.fillText('中', w / 2, h / 2 + 4); idx = 'R'; }
    else if (t === 32) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a7a3a'; g.font = `700 76px ${W6_CJK}`; g.fillText('發', w / 2, h / 2 + 4); idx = 'G'; }
    else { g.strokeStyle = '#1e5a8a'; g.lineWidth = 7; g.strokeRect(w * 0.2, h * 0.18, w * 0.6, h * 0.64); idx = 'W'; }
    g.fillStyle = 'rgba(40,30,20,.75)'; g.font = '700 20px "Montserrat",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(idx, 9, 8);
  });
  mjTileCache[t] = map; return map;
}

/* --- Wing V: shared pieces */
// A teetotum: the numbered spinning top that moral games used instead of gambling dice.
function teetotum(color = 0xd8c49a) {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 8), [wood, wood, new THREE.MeshStandardMaterial({ map: tex(128, 128, (c, w) => {
    c.fillStyle = '#e8d6ac'; c.fillRect(0, 0, w, w);
    c.fillStyle = '#3a2412'; c.font = '20px Georgia, serif'; c.textAlign = 'center';
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; c.fillText(String(k + 1), w / 2 + Math.cos(a) * 44, w / 2 + Math.sin(a) * 44 + 7); }
    c.strokeStyle = '#3a2412'; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + Math.cos(a) * 62, w / 2 + Math.sin(a) * 62); c.stroke(); }
  }) })]);
  top.rotation.y = Math.PI / 8; top.position.y = 0.03; g.add(top);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8), wood); spindle.position.y = 0.05; g.add(spindle);
  const point = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.024, 8), wood); point.rotation.x = Math.PI; point.position.y = 0.012; g.add(point);
  g.rotation.z = 0.35; // resting on its side, as it fell
  return g;
}
function paperSheet(group, w, d, map, y = TOP + 0.003) {
  const m = topPlane(group, w, d, y, map, { roughness: 0.9 });
  return m;
}
function agedPaper(g, w, h) {
  g.fillStyle = '#ecdcb4'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 3000, ['#c9b07c', '#f8ecd0', '#b89a68'], 1.6);
  const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(110,70,20,.35)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}

/* --- Wing V: The Mansion of Happiness (display) */
// The 67 squares of the 1843 board on a spiral running clockwise and inward from the top left,
// with the Mansion of Happiness in the middle. Positions are in canvas pixels of the board texture.
const MH_W = 0.92, MH_D = 0.74, MH_PX = 2048, MH_PY = Math.round(2048 * 0.74 / 0.92);
const mhLayout = (() => {
  // Sample the spiral finely, then space the squares evenly along it, as on the printed board.
  const cx = MH_PX / 2, cy = MH_PY / 2 + 20, rx = MH_PX * 0.46, ry = MH_PY * 0.43, turns = 3, a0 = -Math.PI * 0.78, inner = 0.3;
  const at = t => { const a = a0 + t * turns * TAU, sc = 1 - t * (1 - inner); return [cx + Math.cos(a) * rx * sc, cy + Math.sin(a) * ry * sc]; };
  const N = 6000, pts = [], len = [0];
  for (let i = 0; i <= N; i++) { pts.push(at(i / N)); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
  const out = [null], total = len[N];
  for (let k = 0, i = 0; k < 66; k++) { const want = total * k / 65; while (i < N && len[i] < want) i++; out.push(pts[i]); }
  out.push([cx, cy]);
  return out;
})();
function mhSquare(n) { const [x, y] = mhLayout[n]; return { x: (x / MH_PX - 0.5) * MH_W, z: (y / MH_PY - 0.5) * MH_D }; }
const MH_FILL = { virtue: '#d4e3b4', vice: '#f1cfa9', crime: '#e8a99a', place: '#cdbfa6', jail: '#bba489', water: '#b2d0e2', inn: '#e8d59f', plain: '#f0e4c6', goal: '#f4e7c4' };
function buildMansion(group) {
  const W = MH_W, D = MH_D, G = window.LibrariumRules.mansion;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.02, D + 0.04), new THREE.MeshStandardMaterial({ color: 0x3a2312, roughness: 0.6 }));
  board.position.y = TOP + 0.01; group.add(board);
  topPlane(group, W, D, TOP + 0.0205, tex(MH_PX, MH_PY, (g) => {
    agedPaper(g, MH_PX, MH_PY);
    // The track: a band joining the squares in order.
    g.strokeStyle = 'rgba(110,120,60,.35)'; g.lineWidth = 190; g.lineJoin = 'round'; g.beginPath();
    for (let k = 1; k <= 66; k++) { const [x, y] = mhLayout[k]; if (k === 1) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
    const oct = (x, y, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); };
    for (let k = 1; k <= 66; k++) {
      const [x, y] = mhLayout[k], nx = mhLayout[k + 1] || mhLayout[k - 1], gap = Math.hypot(nx[0] - x, nx[1] - y);
      const r = Math.min(86, gap * 0.5), sq = G.SQ[k];
      oct(x, y, r); g.fillStyle = sq ? MH_FILL[sq[1]] : '#9c9a62'; g.fill();
      g.lineWidth = 4; g.strokeStyle = '#4a3a1c'; g.stroke();
      g.fillStyle = '#2a1c0c'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `bold ${Math.round(r * 0.46)}px Georgia, serif`; g.fillText(String(k), x, sq ? y + r * 0.52 : y);
      if (sq) {
        const words = sq[0].replace(/^(The|A) /, '').split(' '), fs = Math.round(r * (words.length > 1 ? 0.27 : 0.31));
        g.font = `${fs}px Georgia, serif`;
        const lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : words.length === 2 && sq[0].length > 11 ? words : [words.join(' ')];
        lines.forEach((ln, i) => g.fillText(ln.toUpperCase(), x, y - r * 0.18 + (i - (lines.length - 1) / 2) * fs * 1.1, r * 1.7));
      }
    }
    // The Mansion of Happiness at the centre.
    const [mx, my] = mhLayout[67];
    g.fillStyle = '#f4e7c4'; g.strokeStyle = '#4a3a1c'; g.lineWidth = 6; g.fillRect(mx - 150, my - 120, 300, 240); g.strokeRect(mx - 150, my - 120, 300, 240);
    g.fillStyle = '#d9c08a'; g.fillRect(mx - 80, my - 30, 160, 90);
    g.fillStyle = '#8a3a22'; g.beginPath(); g.moveTo(mx - 96, my - 30); g.lineTo(mx, my - 92); g.lineTo(mx + 96, my - 30); g.fill();
    g.fillStyle = '#4a2c14'; g.fillRect(mx - 14, my + 14, 28, 46); for (const dx of [-60, 34]) g.fillRect(mx + dx, my - 14, 26, 22);
    g.fillStyle = '#2a1c0c'; g.font = 'italic 30px Georgia, serif'; g.fillText('The Mansion of Happiness', mx, my + 92); g.font = 'bold 30px Georgia, serif'; g.fillText('67', mx, my - 104 + 10);
    g.fillStyle = '#3a2412'; g.font = 'italic 44px Georgia, serif';
    g.fillText('The Mansion of Happiness: An Instructive, Moral and Entertaining Amusement', MH_PX / 2, 46, MH_PX - 120);
  }), { roughness: 0.85 });
  const tt = teetotum(); tt.position.set(W / 2 + 0.1, TOP, 0.12); group.add(tt);
  const shown = [];
  [0, 1].forEach(pl => { const p = mhPawn(pl); p.position.copy(mhStart(pl)); group.add(p); shown.push(p); });
  group.userData.display = shown;
  return TOP + 0.021;
}
function mhPawn(pl) { const mat = new THREE.MeshStandardMaterial({ color: [0x8a1e1e, 0x1e3a7a, 0x2a6a34, 0xc9971e][pl], roughness: 0.5 }); const m = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.046, 14), mat); m.position.y = 0.023; const g = new THREE.Group(); g.add(m); const head = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), mat); head.position.y = 0.05; g.add(head); g.userData.mats = [mat]; return g; }
function mhStart(pl) { return V3(-MH_W / 2 - 0.06, TOP, -0.18 + pl * 0.06); }

/* --- Wing V: The Checkered Game of Life (display) */
// The board of about 1911: an 8 x 8 checkerboard whose pale squares carry the course of a life,
// newly drawn with names and numbers in place of the engravings. Row 0 is the far side.
const CL_S = 0.095;
function clCell(i) { const r = i >> 3, c = i & 7; return { x: (c - 3.5) * CL_S, z: (r - 3.5) * CL_S }; }
function buildCheckeredLife(group) {
  const W = 8 * CL_S + 0.06, G = window.LibrariumRules.lifegame;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, W), new THREE.MeshStandardMaterial({ color: 0x2a3a34, roughness: 0.6 }));
  board.position.y = TOP + 0.01; group.add(board);
  const px = 2048, d = (8 * CL_S) / W * px / 8, o = (px - 8 * d) / 2;
  topPlane(group, W, W, TOP + 0.0205, tex(px, px, (g) => {
    g.fillStyle = '#e8dfc8'; g.fillRect(0, 0, px, px);
    // A border of small checks, as printed round the board.
    for (let k = 0; k < px / 24; k++) { g.fillStyle = k % 2 ? '#2a3a34' : '#e8dfc8'; g.fillRect(k * 24, 0, 24, o * 0.45); g.fillRect(k * 24, px - o * 0.45, 24, o * 0.45); g.fillRect(0, k * 24, o * 0.45, 24); g.fillRect(px - o * 0.45, k * 24, o * 0.45, 24); }
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const x = o + c * d, y = o + r * d, i = r * 8 + c, sq = G.SQ[i];
      if ((r + c) % 2 === 0) { // the red squares are only ornament: an eight-pointed star of our own
        g.fillStyle = '#c4382a'; g.fillRect(x, y, d, d);
        g.strokeStyle = '#f3e3c0'; g.lineWidth = 6; g.strokeRect(x + 12, y + 12, d - 24, d - 24);
        g.fillStyle = '#f3e3c0'; g.beginPath();
        for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? d * 0.13 : d * 0.3; g.lineTo(x + d / 2 + Math.cos(a) * rr, y + d / 2 + Math.sin(a) * rr); }
        g.closePath(); g.fill();
        continue;
      }
      g.fillStyle = '#9fc7bd'; g.fillRect(x, y, d, d); g.strokeStyle = '#2a3a34'; g.lineWidth = 3; g.strokeRect(x, y, d, d);
      g.fillStyle = '#16302a'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const name = sq[0].toUpperCase();
      g.font = `bold ${name.length > 11 ? 26 : 32}px Georgia, serif`; g.fillText(name, x + d / 2, y + d * 0.2, d - 16);
      if (sq[1]) { g.font = 'bold 84px Georgia, serif'; g.fillText(String(sq[1]), x + d / 2, y + d * 0.58); }
      else if (sq[2] !== undefined) { // a pointing hand: drawn here as an arrow, with where it leads
        g.font = '58px Georgia, serif'; g.fillText('➜', x + d / 2, y + d * 0.52);
        g.font = 'italic 24px Georgia, serif'; g.fillText('to ' + G.SQ[sq[2]][0], x + d / 2, y + d * 0.8, d - 16);
      } else if (i === 62) { g.font = 'italic 22px Georgia, serif'; g.fillText('where you must', x + d / 2, y + d * 0.52); g.fillText('lose one move', x + d / 2, y + d * 0.68); }
      else if (i === 30) { g.font = 'italic 24px Georgia, serif'; g.fillText('3 or 6: Wealth', x + d / 2, y + d * 0.52); g.fillText('else: Ruin', x + d / 2, y + d * 0.68); }
    }
  }), { roughness: 0.75 });
  const tt = teetotum(); tt.position.set(W / 2 + 0.1, TOP, 0.18); group.add(tt);
  const shown = [];
  [0, 1].forEach(pl => { const p = mhPawn(pl); const c = clCell(56); p.position.set(c.x + (pl ? 0.016 : -0.016), TOP + 0.021, c.z); group.add(p); shown.push(p); });
  group.userData.display = shown;
  return TOP + 0.021;
}

/* --- Wing V: Reversi */
const RV_S = 0.09;
function rvCell(i) { const r = i >> 3, c = i & 7; return { x: (c - 3.5) * RV_S, z: (3.5 - r) * RV_S }; }
function buildReversiBoard(group) {
  const W = 8 * RV_S + 0.07;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x1e140c, roughness: 0.5 }));
  frame.position.y = TOP + 0.02; group.add(frame);
  const px = 1024, sc = px / W, c0 = px / 2 - 4 * RV_S * sc;
  topPlane(group, W, W, TOP + 0.0405, tex(px, px, (g) => {
    g.fillStyle = '#1e140c'; g.fillRect(0, 0, px, px);
    g.fillStyle = '#2f6a3e'; g.fillRect(c0, c0, 8 * RV_S * sc, 8 * RV_S * sc);
    speckle(g, px, px, 3000, ['#24563a', '#3a7a4a'], 1.2);
    g.strokeStyle = '#173a22'; g.lineWidth = 4;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo(c0, c0 + i * RV_S * sc); g.lineTo(c0 + 8 * RV_S * sc, c0 + i * RV_S * sc); g.stroke();
      g.beginPath(); g.moveTo(c0 + i * RV_S * sc, c0); g.lineTo(c0 + i * RV_S * sc, c0 + 8 * RV_S * sc); g.stroke();
    }
    g.fillStyle = '#173a22'; for (const a of [2, 6]) for (const b of [2, 6]) { g.beginPath(); g.arc(c0 + a * RV_S * sc, c0 + b * RV_S * sc, 7, 0, TAU); g.fill(); }
  }), { roughness: 0.8 });
  return TOP + 0.041;
}
// A two-coloured disc: dark on top for the visitor, flipped over for the Scribe.
const rvDiscGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.012, 32);
const RV_MATS = [new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.35 }), new THREE.MeshStandardMaterial({ color: 0xeee6d6, roughness: 0.35 })];
function rvDisc() { const m = new THREE.Mesh(rvDiscGeo, [new THREE.MeshStandardMaterial({ color: 0x7a6a5a, roughness: 0.5 }), RV_MATS[0], RV_MATS[1]]); return m; }

/* --- Wing V: Halma (display) */
const HM_S = 0.05;
// Row 0 is nearest the visitor; the visitor's camp is the near-left corner.
function hmCell(i) { const r = i >> 4, c = i & 15; return { x: (c - 7.5) * HM_S, z: (7.5 - r) * HM_S }; }
const hmManGeo = new THREE.LatheGeometry([[0, 0], [0.015, 0], [0.016, 0.004], [0.008, 0.012], [0.006, 0.026], [0.011, 0.032], [0.007, 0.04], [0, 0.042]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
const hmHitGeo = new THREE.CylinderGeometry(0.023, 0.023, 0.046, 10);
// A man in the colour of its corner: red (near left), gold (far left), blue (far right), green (near right).
function halmaMan(k) {
  const mat = new THREE.MeshStandardMaterial({ color: [0x8a1e1e, 0xb08a20, 0x1e3a6a, 0x2a6a34][k], roughness: 0.4 });
  const m = new THREE.Mesh(hmManGeo, mat); m.userData.mats = [mat];
  const hit = new THREE.Mesh(hmHitGeo, MAT.hit); hit.position.y = 0.023; m.add(hit); // small men are easy to miss
  return m;
}
function buildHalma(group) {
  const S = HM_S, W = 16 * S + 0.05;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.03, W), new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.55 }));
  frame.position.y = TOP + 0.015; group.add(frame);
  const px = 1024, sc = px / W, c0 = px / 2 - 8 * S * sc, cs = S * sc;
  const G = window.LibrariumRules.halma;
  // Every corner's camp is marked: the 19 squares the game for two uses, and within them the 13 of the game for four.
  const big = [0, 1, 2, 3].map(k => new Set(G.campOf(k, 19))), small = [0, 1, 2, 3].map(k => new Set(G.campOf(k, 13)));
  const camp = i => { const k = big.findIndex(c => c.has(i)); return k < 0 ? 0 : k + 1; };
  topPlane(group, W, W, TOP + 0.0305, tex(px, px, (g) => {
    g.fillStyle = '#2a1a10'; g.fillRect(0, 0, px, px);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
      const k = camp(r * 16 + c), odd = (r + c) % 2;
      g.fillStyle = [odd ? '#c9b38a' : '#e9dcbc', odd ? '#b07a5a' : '#cf9c7a', odd ? '#c0a462' : '#dcc48a', odd ? '#7f8ea4' : '#a3b0c2', odd ? '#8aa07e' : '#aec2a0'][k];
      g.fillRect(c0 + c * cs, c0 + (15 - r) * cs, cs, cs);
    }
    g.strokeStyle = '#2a1a10'; g.lineWidth = 3;
    const inSet = set => (rr, cc) => rr >= 0 && rr < 16 && cc >= 0 && cc < 16 && set.has(rr * 16 + cc);
    for (const set of [...big, ...small]) for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
      if (!set.has(r * 16 + c)) continue;
      g.lineWidth = small.includes(set) ? 2 : 3;
      const x = c0 + c * cs, y = c0 + (15 - r) * cs, nb = inSet(set);
      g.beginPath();
      if (!nb(r + 1, c)) { g.moveTo(x, y); g.lineTo(x + cs, y); }
      if (!nb(r - 1, c)) { g.moveTo(x, y + cs); g.lineTo(x + cs, y + cs); }
      if (!nb(r, c - 1)) { g.moveTo(x, y); g.lineTo(x, y + cs); }
      if (!nb(r, c + 1)) { g.moveTo(x + cs, y); g.lineTo(x + cs, y + cs); }
      g.stroke();
    }
    g.strokeStyle = '#7a2a1c'; g.lineWidth = 4;
    g.strokeRect(c0, c0, 16 * cs, 16 * cs);
  }), { roughness: 0.6 });
  // On display: a game a few moves in. The table replaces these men when play starts.
  const R = seeded(1883), display = [], placed = new Set();
  for (const pl of [0, 1]) for (const i of G.CAMP[pl]) {
    let r = i >> 4, c = i & 15;
    if (R() < 0.18) { const d = pl ? -1 : 1; r += d * (2 + ((R() * 3) | 0)); c += d * (2 + ((R() * 3) | 0)); }
    const key = r * 16 + c; if (placed.has(key) || r < 0 || r > 15 || c < 0 || c > 15) continue; placed.add(key);
    const m = halmaMan(pl ? 2 : 0), p = hmCell(key); m.position.set(p.x, TOP + 0.031, p.z); group.add(m); display.push(m);
  }
  group.userData.display = display;
  return TOP + 0.031;
}

/* --- Wing V: Dots and Boxes, on a writing slope */
// The dots span the same 0.62 m whatever the grid size; DB_S is the gap for the current size.
const DB_SPAN = 0.62;
let DB_S = DB_SPAN / 4;
function dbN() { return window.LibrariumRules.dotsboxes.N; }
function dbDot(r, c) { const h = dbN() / 2; return V3((c - h) * DB_S, 0, (r - h) * DB_S); }
function dbPaper(n) {
  const W = 0.86, px = 1024, sc = px / W, s = DB_SPAN / n;
  return tex(px, px, (g) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, px, px);
    speckle(g, px, px, 1500, ['#d8ccb0'], 1.2);
    g.strokeStyle = 'rgba(70,110,170,.25)'; g.lineWidth = 2;
    for (let y = 40; y < px; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(px, y); g.stroke(); }
    g.strokeStyle = 'rgba(190,60,60,.35)'; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, px); g.stroke();
    g.fillStyle = '#1d1a16';
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) { g.beginPath(); g.arc(px / 2 + (c - n / 2) * s * sc, px / 2 + (r - n / 2) * s * sc, 9, 0, TAU); g.fill(); }
  });
}
function dbEdgeMid(e) {
  const N = dbN();
  if (e < N * (N + 1)) { const r = (e / N) | 0, c = e % N; const a = dbDot(r, c), b = dbDot(r, c + 1); return { pos: a.add(b).multiplyScalar(0.5), horiz: true }; }
  const k = e - N * (N + 1), r = (k / (N + 1)) | 0, c = k % (N + 1); const a = dbDot(r, c), b = dbDot(r + 1, c); return { pos: a.add(b).multiplyScalar(0.5), horiz: false };
}
function buildDotsBoard(group) {
  const W = 0.86;
  const desk = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.03, W + 0.06), new THREE.MeshStandardMaterial({ color: 0x3a2312, roughness: 0.55 }));
  desk.position.y = TOP + 0.015; group.add(desk);
  const paper = topPlane(group, W, W, TOP + 0.0305, dbPaper(4), { roughness: 0.9 });
  group.userData.dots = { paper, maps: { 4: paper.material.map } };
  // An inkwell and a pencil beside the sheet.
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.045, 18), new THREE.MeshStandardMaterial({ color: 0x1a2a3a, roughness: 0.15, metalness: 0.2 }));
  glass.position.set(W / 2 + 0.1, TOP + 0.0225, -0.22); group.add(glass);
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0xd4a23a, roughness: 0.5 }));
  pencil.rotation.z = Math.PI / 2; pencil.rotation.y = 0.4; pencil.position.set(W / 2 + 0.1, TOP + 0.005, 0.15); group.add(pencil);
  return TOP + 0.031;
}
const dbLineMats = [0x8a5a12, 0x2a3a5a, 0x8a2a22, 0x2a6a34].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.6 })); // gold, blue, red, green: a colour for each seat
const DB_BOX_COL = [0xd4a23a, 0x5a7aaa, 0xc0584c, 0x5a9a62];

/* --- Wing V: The Landlord's Game, as its patent drawing (display) */
// The Landlord's Game board, laid out as in the drawing of U.S. Patent 748,626 (1904).
const LL_B = 0.86, LL_C = 0.13, LL_W = (LL_B - 2 * LL_C) / 9;
function llSpace(k) { // centre of space k, and the unit vector pointing from it to the board's edge
  const h = LL_B / 2, c = LL_C / 2;
  if (k === 0) return { x: h - c, z: -h + c, ox: 0.7, oz: -0.7 };
  if (k < 10) return { x: h - c, z: -h + LL_C + (k - 0.5) * LL_W, ox: 1, oz: 0 };
  if (k === 10) return { x: h - c, z: h - c, ox: 0.7, oz: 0.7 };
  if (k < 20) return { x: h - LL_C - (k - 10.5) * LL_W, z: h - c, ox: 0, oz: 1 };
  if (k === 20) return { x: -h + c, z: h - c, ox: -0.7, oz: 0.7 };
  if (k < 30) return { x: -h + c, z: h - LL_C - (k - 20.5) * LL_W, ox: -1, oz: 0 };
  if (k === 30) return { x: -h + c, z: -h + c, ox: -0.7, oz: -0.7 };
  return { x: -h + LL_C + (k - 30.5) * LL_W, z: -h + c, ox: 0, oz: -1 };
}
function buildLandlord(group) {
  const B = LL_B, base = new THREE.Mesh(new THREE.BoxGeometry(B + 0.03, 0.02, B + 0.03), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.7 }));
  base.position.y = TOP + 0.01; group.add(base);
  const N = 1280, sc = N / B, SP = window.LibrariumRules.landlord.SPACES;
  const FILL = { lot: '#a9cf9d', need: '#a9c3e0', lux: '#c4abd8', franchise: '#ecd77e' };
  topPlane(group, B, B, TOP + 0.0205, tex(N, N, (g) => {
    g.fillStyle = '#efe7d2'; g.fillRect(0, 0, N, N); speckle(g, N, N, 2600, ['#d9cdb0'], 1.3);
    g.strokeStyle = '#1f1d1a'; g.fillStyle = '#1f1d1a'; g.lineWidth = 3; g.textAlign = 'center'; g.textBaseline = 'middle';
    const C = LL_C * sc, Wd = LL_W * sc;
    g.strokeRect(6, 6, N - 12, N - 12); g.strokeRect(C, C, N - 2 * C, N - 2 * C);
    const font = (px, it) => { g.font = `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`; };
    for (let k = 0; k < 40; k++) {
      if (k % 10 === 0) continue;
      const sp = SP[k], p = llSpace(k), cx = N / 2 + p.x * sc, cy = N / 2 + p.z * sc;
      const ang = p.oz === 1 ? 0 : p.oz === -1 ? Math.PI : p.ox === -1 ? Math.PI / 2 : -Math.PI / 2;
      g.save(); g.translate(cx, cy); g.rotate(ang);
      // In the rotated frame the space is Wd wide and C deep, with the board's edge at +C/2.
      if (FILL[sp.t]) { g.fillStyle = FILL[sp.t]; g.globalAlpha = 0.55; g.fillRect(-Wd / 2, -C / 2, Wd, C); g.globalAlpha = 1; }
      g.strokeStyle = '#1f1d1a'; g.lineWidth = 2.5; g.strokeRect(-Wd / 2, -C / 2, Wd, C);
      g.fillStyle = '#1f1d1a';
      const lines = sp.t === 'lot' ? [['LOT ' + sp.n, 16], ['FOR SALE', 12], ['$' + sp.price, 22], ['FOR RENT', 12], ['$' + sp.rent, 20]]
        : sp.t === 'need' ? [['ABSOLUTE', 11], ['NECESSITY', 11], [sp.name.toUpperCase(), 15], ['TAXES $5', 13]]
        : sp.t === 'rr' ? [['R. R.', 24], ['$5', 22]]
        : sp.t === 'lux' ? [['LUXURY', 15], ['$50', 22]]
        : sp.t === 'franchise' ? [[sp.key === 'light' ? 'LIGHT' : 'WATER', 15], ['FRANCHISE', 11], ['$5', 20]]
        : sp.t === 'legacy' ? [['LEGACY', 15], ['$100', 22]]
        : sp.t === 'trespass' ? [['NO', 13], ['TRES-', 13], ['PASSING', 13], ['GO TO', 11], ['JAIL', 15]] : [[sp.name, 13]];
      const total = lines.reduce((a, [, px]) => a + px * 1.25, 0); let y = -total / 2;
      for (const [t, px] of lines) { font(px); y += px * 0.625; g.fillText(t, 0, y, Wd - 8); y += px * 0.625; }
      g.restore();
    }
    // The corners, as the patent draws them.
    const corner = (k, draw) => { const p = llSpace(k), cx = N / 2 + p.x * sc, cy = N / 2 + p.z * sc; g.save(); g.translate(cx, cy); draw(); g.restore(); };
    corner(0, () => { // Mother Earth
      g.fillStyle = '#c9dcc0'; g.beginPath(); g.arc(0, 0, C * 0.3, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#86a676'; for (const [x, y, r] of [[-10, -9, 12], [9, 5, 14], [-3, 15, 7]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      g.fillStyle = '#1f1d1a'; font(15); g.fillText('MOTHER EARTH', 0, 0, C * 0.8);
      font(10); g.fillText('LABOR UPON MOTHER EARTH', 0, -C * 0.39, C * 0.95); g.fillText('PRODUCES WAGES', 0, C * 0.39, C * 0.95);
    });
    corner(10, () => { // Coal, with the jail
      g.save(); g.beginPath(); g.arc(C * 0.18, C * 0.18, C * 0.36, 0, TAU); g.clip();
      g.fillStyle = '#d8d0bc'; g.fillRect(-C, -C, 2 * C, 2 * C); g.lineWidth = 5; for (let x = -C / 2; x < C; x += 14) { g.beginPath(); g.moveTo(x, -C); g.lineTo(x, C); g.stroke(); }
      g.restore(); g.lineWidth = 2.5; g.beginPath(); g.arc(C * 0.18, C * 0.18, C * 0.36, 0, TAU); g.stroke();
      g.fillStyle = '#efe7d2'; g.fillRect(C * 0.18 - 30, C * 0.18 - 13, 60, 26); g.fillStyle = '#1f1d1a'; font(20); g.fillText('JAIL', C * 0.18, C * 0.18);
      font(10); g.fillText('ABSOLUTE NECESSITY', -C * 0.12, -C * 0.36); font(14); g.fillText('COAL  $5', -C * 0.12, -C * 0.24);
    });
    corner(20, () => { // Public Park and the poorhouse
      g.fillStyle = '#b9d3a8'; g.beginPath(); g.arc(0, 0, C * 0.2, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#1f1d1a'; font(14); g.fillText('PUBLIC PARK', 0, -C * 0.3); font(12); g.fillText('POOR HOUSE', 0, C * 0.32);
    });
    corner(30, () => { // Lord Blueblood's estate
      g.fillStyle = '#1f1d1a'; font(12); g.fillText('NO TRESPASSING', 0, -C * 0.22); g.fillText('GO TO JAIL', 0, -C * 0.1);
      font(9, true); g.fillText('Owner Lord Blueblood,', 0, C * 0.1); g.fillText('London, England', 0, C * 0.2);
    });
    // The centre: the four boxes of the patent.
    const m = C + 40, cw = (N - 2 * m - 30) / 2;
    [['R. R.', 0, 0], ['WAGES', 1, 0], ['BANK', 0, 1], ['PUBLIC TREASURY', 1, 1]].forEach(([t, cxi, cyi]) => {
      const x = m + cxi * (cw + 30), y = m + cyi * (cw + 30);
      g.lineWidth = 2.5; g.strokeRect(x, y, cw, cw); font(t.length > 8 ? 30 : 40); g.fillText(t, x + cw / 2, y + cw / 2, cw - 20);
    });
    font(16, true); g.fillText('THE LANDLORD\'S GAME · L. J. MAGIE · PAT. No. 748,626, 1904', N / 2, N / 2);
  }), { roughness: 0.8 });
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3 }));
  pen.rotation.z = Math.PI / 2; pen.rotation.y = -0.5; pen.position.set(B / 2 + 0.09, TOP + 0.006, 0.3); group.add(pen);
  group.userData.display = [];
  return TOP + 0.021;
}

/* --- L'Attaque (Wing V): Hermance Edan's battle game of 1909. A board of 9 x 10 squares with three lakes across
 * the middle, and two armies of 36 cardboard pieces standing upright in tin stands, each showing its rank to its
 * owner only. The pieces here are our own: a rank and a plain emblem on the face, the army's colour on the back. */
const AT_S = 0.07; // one square
// Where square q stands, seen from the seat at this screen (view): that seat's own rows are always the near ones.
function atCell(q, view = 0) { const r = (q / 9) | 0, c = q % 9, k = view ? -1 : 1; return { x: k * (c - 4) * AT_S, z: k * (r - 4.5) * AT_S }; }
const AT_ARMY_COL = ['#a8281e', '#24508e'];
const AT_SHORT = ['Flag', 'Spy', 'Scout', 'Sapper', 'Sergeant', 'Lieutenant', 'Captain', 'Commandant', 'Colonel', 'General', 'Commander', 'Mine'];
const atTexCache = {};
function atEmblem(g, rank, cx, cy, ink) {
  g.save(); g.translate(cx, cy); g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 4; g.lineJoin = 'round';
  if (rank === 0) { // a flag on its staff
    g.fillRect(-22, -30, 4, 62);
    g.beginPath(); g.moveTo(-18, -30); g.quadraticCurveTo(4, -40, 26, -28); g.lineTo(26, 0); g.quadraticCurveTo(4, -10, -18, -2); g.closePath(); g.fill();
  } else if (rank === 11) { // a mine: a ball with its fuse and horns
    g.beginPath(); g.arc(0, 4, 22, 0, TAU); g.fill();
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.fillRect(Math.cos(a) * 24 - 3, 4 + Math.sin(a) * 24 - 3, 6, 6); }
    g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(10, -32, 20, -30); g.stroke();
  } else if (rank === 1) { // the spy's eye
    g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(0, -24, 28, 0); g.quadraticCurveTo(0, 24, -28, 0); g.closePath(); g.stroke();
    g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill();
  } else { // the rank, large
    g.font = `700 ${rank === 10 ? 50 : 58}px "Almendra SC",Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(rank), 0, 4);
  }
  g.restore();
}
function atFace(owner, rank) {
  const key = owner * 20 + rank;
  if (!atTexCache[key]) atTexCache[key] = tex(128, 148, (g, w, h) => {
    g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, w, h);
    g.strokeStyle = AT_ARMY_COL[owner]; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    atEmblem(g, rank, w / 2, 64, rank === 11 ? '#2a2420' : AT_ARMY_COL[owner]);
    g.fillStyle = '#2a2420'; g.font = `700 ${AT_SHORT[rank].length > 8 ? 15 : 18}px "Montserrat",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(AT_SHORT[rank].toUpperCase(), w / 2, h - 26);
  });
  return atTexCache[key];
}
function atBack(owner) {
  const key = 'b' + owner;
  if (!atTexCache[key]) atTexCache[key] = tex(128, 148, (g, w, h) => {
    g.fillStyle = AT_ARMY_COL[owner]; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,240,210,.22)'; g.lineWidth = 3;
    for (let k = -h; k < w + h; k += 18) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
    g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = AT_ARMY_COL[owner]; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 4; g.stroke();
    g.fillStyle = 'rgba(255,240,210,.9)'; g.font = '700 24px "Almendra SC",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('L\'A', w / 2, h / 2 + 1);
  });
  return atTexCache[key];
}
const AT_TILE_W = 0.05, AT_TILE_H = 0.058, AT_TILE_D = 0.006;
const atTileGeo = new THREE.BoxGeometry(AT_TILE_W, AT_TILE_H, AT_TILE_D), atStandGeo = new THREE.BoxGeometry(0.054, 0.007, 0.02);
const atEdge = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.8 }), atTin = new THREE.MeshStandardMaterial({ color: 0x8a8c90, metalness: 0.6, roughness: 0.4 });
/* One piece: a card in a tin stand. Its front (+z) faces its owner. owner is the army; rank is -1 when this screen
 * may not know it (online, the other army's pieces come as backs). */
function atPiece(owner) {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(atStandGeo, atTin); stand.position.y = 0.0035; g.add(stand);
  const tile = new THREE.Mesh(atTileGeo, [atEdge, atEdge, atEdge, atEdge, null, null]); g.add(tile);
  g.userData.tile = tile; g.userData.owner = owner; atLean(g, true);
  return g;
}
// A piece leans a little in its stand, toward the far side of the board as this screen sees it, so the side that
// faces the visitor (a face, or the other army's backs) tilts up to be read. near: its front faces the visitor.
function atLean(p, near) {
  const t = p.userData.tile, a = near ? -0.4 : 0.4;
  t.rotation.set(a, 0, 0); t.position.set(0, 0.006 + AT_TILE_H / 2 * Math.cos(a), AT_TILE_H / 2 * Math.sin(a) * 0.6);
}
// Paint a piece: its front shows the rank to its owner (when this screen knows it); its back shows the rank too
// once a fight has shown it, or else the army's colour.
function atPaint(p, rank, shown) {
  const t = p.userData.tile, o = p.userData.owner, face = rank >= 0 ? atFace(o, rank) : null;
  const key = `${rank}:${shown}`; if (p.userData.painted === key) return; p.userData.painted = key;
  t.material[4] = new THREE.MeshStandardMaterial({ map: face || atBack(o), roughness: 0.7 });
  t.material[5] = new THREE.MeshStandardMaterial({ map: shown && face ? face : atBack(o), roughness: 0.7 });
}
function buildLattaque(group) {
  const W = 9 * AT_S + 0.08, D = 10 * AT_S + 0.08;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), new THREE.MeshStandardMaterial({ color: 0x4a3a22, roughness: 0.6 }));
  board.position.y = TOP + 0.01; group.add(board);
  const pw = 900, ph = Math.round(pw * D / W), sc = pw / W, st = AT_S * sc, ox = pw / 2 - 4.5 * st, oy = ph / 2 - 5 * st;
  const R = window.LibrariumRules.lattaque;
  topPlane(group, W, D, TOP + 0.0205, tex(pw, ph, g => {
    g.fillStyle = '#4a3a22'; g.fillRect(0, 0, pw, ph);
    for (let q = 0; q < 90; q++) {
      const r = (q / 9) | 0, c = q % 9, x = ox + c * st, y = oy + r * st; // row 0 at the top of the canvas: the far side
      g.fillStyle = R.LAKE.has(q) ? '#4a86b4' : (r + c) % 2 ? '#c9c08e' : '#d3cb9a';
      g.fillRect(x, y, st, st);
      if (R.LAKE.has(q)) {
        g.strokeStyle = 'rgba(225,240,255,.55)'; g.lineWidth = 3;
        for (const f of [0.3, 0.55, 0.8]) { g.beginPath(); for (let k = 0; k <= 8; k++) { const xx = x + 6 + k * (st - 12) / 8, yy = y + f * st + Math.sin(k * 1.7 + r) * 4; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
      }
      g.strokeStyle = 'rgba(60,44,20,.45)'; g.lineWidth = 2; g.strokeRect(x, y, st, st);
    }
    // The no man's land of the two middle rows, between the lakes.
    g.strokeStyle = '#3a2c18'; g.lineWidth = 4; g.setLineDash([12, 8]);
    for (const r of [4, 6]) { g.beginPath(); g.moveTo(ox, oy + r * st); g.lineTo(ox + 9 * st, oy + r * st); g.stroke(); }
    g.setLineDash([]); g.lineWidth = 6; g.strokeRect(ox, oy, 9 * st, 10 * st);
  }), { roughness: 0.75 });
  const y = TOP + 0.021, shown = [];
  // On display: both armies set out, the near one's ranks to the visitor.
  R.init();
  R.board.forEach((id, q) => {
    if (id === null) return;
    const o = R.owner(id), p = atPiece(o), c = atCell(q);
    atPaint(p, R.rank(id), false); atLean(p, !o); p.position.set(c.x, y, c.z); p.rotation.y = o ? Math.PI : 0;
    group.add(p); shown.push(p);
  });
  group.userData.display = shown;
  return y;
}
/* --- New tables: Chinese checkers, Hex, Gomoku and Dominoes */
const CC_D = 0.058;
function ccCell(i) { const [x, , z] = window.LibrariumRules.chinese.CELLS[i]; return { x: CC_D * (x + z / 2), z: CC_D * z * 0.866 }; }
const ccMarbleGeo = new THREE.SphereGeometry(0.019, 18, 12);
const CC_COLS = [0xb3261e, 0x1f4f9a, 0x2f8a3a, 0xd9a520, 0x6b2f8a, 0xf2efe6];
function ccMarble(col) { const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.12, clearcoat: 0.8, transparent: true, opacity: 0.92 }); const m = new THREE.Mesh(ccMarbleGeo, mat); m.userData.mats = [mat]; return m; }
function buildChinese(group) {
  const R = 0.47, board = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 0.01, 0.03, 6), new THREE.MeshStandardMaterial({ color: 0x8a5a2e, roughness: 0.5 }));
  board.position.y = TOP + 0.015; group.add(board); // corners point at the six points of the star
  const N = 1024, sc = N / (2 * R), CELLS = window.LibrariumRules.chinese.CELLS;
  // The six points are tinted the colours of the marbles that start in them.
  const tip = ([x, y, z]) => (z > 4 ? 0 : z < -4 ? 1 : x > 4 ? 2 : x < -4 ? 3 : y > 4 ? 4 : y < -4 ? 5 : -1);
  const top = topPlane(group, 2 * R, 2 * R, TOP + 0.0305, tex(N, N, (g) => {
    g.clearRect(0, 0, N, N);
    g.save(); g.beginPath();
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(N / 2 + Math.sin(a) * (R - 0.003) * sc, N / 2 + Math.cos(a) * (R - 0.003) * sc); }
    g.closePath(); g.clip(); woodGrain(g, N, N, '#b07a44', '#6a4422'); g.restore();
    CELLS.forEach((cell, i) => {
      const p = ccCell(i), x = N / 2 + p.x * sc, y = N / 2 + p.z * sc, t = tip(cell);
      if (t >= 0) { g.fillStyle = '#' + CC_COLS[t].toString(16).padStart(6, '0'); g.globalAlpha = 0.4; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill(); g.globalAlpha = 1; }
      const gr = g.createRadialGradient(x, y, 2, x, y, 13); gr.addColorStop(0, '#2a160a'); gr.addColorStop(1, '#5a3418');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill();
    });
  }), { roughness: 0.55, transparent: true });
  top.renderOrder = 1;
  // On display: all six points filled, as for a six-player game.
  const shown = [];
  CELLS.forEach((cell, i) => { const t = tip(cell); if (t < 0) return; const m = ccMarble(CC_COLS[t]); const p = ccCell(i); m.position.set(p.x, TOP + 0.045, p.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return TOP + 0.031;
}

const hxStoneGeo = new THREE.CylinderGeometry(1, 1, 0.3, 6);
const HX_MATS = [new THREE.MeshStandardMaterial({ color: 0x9e1b14, roughness: 0.3 }), new THREE.MeshStandardMaterial({ color: 0x15397a, roughness: 0.3 })];
function hxD(n) { return Math.min(0.075, 0.84 / (1.5 * (n - 1) + 1.3)); }
function hxCell(n, i) { const r = (i / n) | 0, c = i % n, d = hxD(n), h = (n - 1) / 2; return { x: (c - h) * d + (r - h) * d / 2, z: (h - r) * d * 0.866 }; }
function hxFace(n) { // the rhombus of hexagons for an n x n board, with red near and far edges and blue sides
  const W = 0.92, D = 0.62, N = 1280, sc = N / W, Nh = Math.round(N * D / W), d = hxD(n), rr = d / Math.sqrt(3) * 1.0;
  return topPlane(new THREE.Group(), W, D, 0, tex(N, Nh, (g) => {
    woodGrain(g, N, Nh, '#5a3a20', '#2e1c0e');
    const hexPath = (x, y, R) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.closePath(); };
    for (let i = 0; i < n * n; i++) {
      const p = hxCell(n, i), x = N / 2 + p.x * sc, y = Nh / 2 + p.z * sc, r = (i / n) | 0, c = i % n;
      const edge = r === 0 || r === n - 1 ? '#b3261e' : c === 0 || c === n - 1 ? '#1f4f9a' : null;
      hexPath(x, y, rr * sc * 1.02); g.fillStyle = edge ? edge : '#e9dcc0'; g.fill();
      if ((r === 0 || r === n - 1) && (c === 0 || c === n - 1)) { g.fillStyle = '#6a3a7a'; g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1; }
      hexPath(x, y, rr * sc * 0.86); g.fillStyle = edge === '#b3261e' ? '#e9b4a6' : edge ? '#adc2e4' : '#f3ead6'; g.fill();
      hexPath(x, y, rr * sc * 1.02); g.strokeStyle = '#3a2a1c'; g.lineWidth = 2; g.stroke();
    }
  }), { roughness: 0.7, transparent: true });
}
function buildHex(group) {
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.025, 0.66), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.6 }));
  base.position.y = TOP + 0.0125; group.add(base);
  const faces = {}, y = TOP + 0.0255;
  const face = n => { if (!faces[n]) { const f = hxFace(n); f.position.y = y; group.add(f); faces[n] = f; } Object.entries(faces).forEach(([k, f]) => { f.visible = +k === n; }); };
  face(11);
  // On display: the end of an 11 x 11 game, with red's winning chain.
  const R = seeded(1942), shown = [], d = hxD(11);
  const chain = [5, 16, 26, 37, 48, 58, 69, 79, 90, 101, 111];
  for (let i = 0; i < 121; i++) {
    const inChain = chain.includes(i), v = inChain ? 0 : R() < 0.38 ? (R() < 0.45 ? 0 : 1) : -1;
    if (v < 0) continue;
    const m = new THREE.Mesh(hxStoneGeo, HX_MATS[v]); const p = hxCell(11, i);
    m.scale.set(d * 0.42, 0.03, d * 0.42); m.position.set(p.x, y + 0.006, p.z); group.add(m); shown.push(m);
  }
  group.userData.hex = { face, display: shown };
  return y;
}

const GM_S = 0.052;
function gmCell(i) { const r = (i / 15) | 0, c = i % 15; return { x: (c - 7) * GM_S, z: (7 - r) * GM_S }; }
const gmStoneGeo = new THREE.SphereGeometry(0.0235, 22, 10);
function buildGomoku(group) {
  const W = 14 * GM_S + 0.07, ban = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, W), new THREE.MeshStandardMaterial({ color: 0xd2a868, roughness: 0.5 }));
  ban.position.y = TOP + 0.025; group.add(ban);
  const N = 1024, sc = N / W;
  topPlane(group, W, W, TOP + 0.0505, tex(N, N, (g) => {
    woodGrain(g, N, N, '#d9b273', '#9a7038');
    g.strokeStyle = '#2a1a0a'; g.lineWidth = 2;
    for (let k = 0; k < 15; k++) {
      const a = N / 2 + (k - 7) * GM_S * sc, lo = N / 2 - 7 * GM_S * sc, hi = N / 2 + 7 * GM_S * sc;
      g.beginPath(); g.moveTo(lo, a); g.lineTo(hi, a); g.stroke(); g.beginPath(); g.moveTo(a, lo); g.lineTo(a, hi); g.stroke();
    }
    g.fillStyle = '#2a1a0a';
    for (const [r, c] of [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]]) { g.beginPath(); g.arc(N / 2 + (c - 7) * GM_S * sc, N / 2 + (r - 7) * GM_S * sc, 6, 0, TAU); g.fill(); }
  }), { roughness: 0.5 });
  // On display: a game just won by black on the diagonal.
  const shown = [], put = (r, c, pl) => { const m = new THREE.Mesh(gmStoneGeo, GO9_MATS[pl]); m.scale.y = 0.42; const p = gmCell(r * 15 + c); m.position.set(p.x, TOP + 0.06, p.z); group.add(m); shown.push(m); };
  [[5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [7, 8], [6, 8], [8, 6], [10, 7]].forEach(([r, c]) => put(r, c, 0));
  [[4, 4], [10, 10], [7, 6], [6, 7], [8, 7], [5, 8], [9, 8], [6, 5]].forEach(([r, c]) => put(r, c, 1));
  group.userData.display = shown;
  return TOP + 0.0505;
}

// Domino tiles: ebony backs, ivory faces with the two halves' pips.
const DM_L = 0.066, DM_Wd = 0.033, DM_H = 0.01;
const dmGeo = new THREE.BoxGeometry(DM_L, DM_H, DM_Wd);
const dmSide = new THREE.MeshStandardMaterial({ color: 0xe9e1cc, roughness: 0.4 }), dmBack = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.35 });
const DM_FACE = [];
function dmFace(t) {
  if (DM_FACE[t]) return DM_FACE[t];
  const [a, b] = window.LibrariumRules.dominoes.TILES[t];
  const P = { 0: [], 1: [[0.5, 0.5]], 2: [[0.25, 0.25], [0.75, 0.75]], 3: [[0.22, 0.22], [0.5, 0.5], [0.78, 0.78]], 4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], 6: [[0.27, 0.2], [0.73, 0.2], [0.27, 0.5], [0.73, 0.5], [0.27, 0.8], [0.73, 0.8]] };
  const map = tex(256, 128, (g) => {
    g.fillStyle = '#efe7d2'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#1c1410'; g.fillRect(126, 14, 4, 100);
    [[a, 0], [b, 128]].forEach(([n, ox]) => { for (const [px, py] of P[n]) { g.beginPath(); g.arc(ox + 14 + px * 100, 14 + py * 100, 11, 0, TAU); g.fill(); } });
  });
  return (DM_FACE[t] = new THREE.MeshStandardMaterial({ map, roughness: 0.4 }));
}
function dmTile(t) { const m = new THREE.Mesh(dmGeo, [dmSide, dmSide, dmFace(t), dmBack, dmSide, dmSide]); m.userData.mats = [dmSide]; m.userData.t = t; return m; }
function buildDominoes(group) {
  const W = 1.12, D = 0.88;
  const top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), new THREE.MeshStandardMaterial({ color: 0x0b2214, roughness: 1 }));
  top.position.y = TOP + 0.01; group.add(top);
  const rim = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.5 });
  for (const [x, z, w, d] of [[0, D / 2, W + 0.04, 0.02], [0, -D / 2, W + 0.04, 0.02], [W / 2, 0, 0.02, D], [-W / 2, 0, 0.02, D]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), rim); b.position.set(x, TOP + 0.015, z); group.add(b); }
  // On display: a short line of play and the box the set came in.
  const shown = [], T = window.LibrariumRules.dominoes.TILES, id = (a, b) => T.findIndex(([x, y]) => x === a && y === b);
  [[2, 5], [5, 5], [5, 1], [1, 6], [6, 6], [6, 3]].forEach(([a, b], k) => {
    const m = dmTile(id(Math.min(a, b), Math.max(a, b))); m.position.set(-0.17 + k * (DM_L + 0.004), TOP + 0.02 + DM_H / 2, 0); if (a > b) m.rotation.y = Math.PI; group.add(m); shown.push(m);
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.07), new THREE.MeshStandardMaterial({ color: 0x5a3418, roughness: 0.5 }));
  box.position.set(0.3, TOP + 0.0375, -0.22); box.rotation.y = 0.3; group.add(box); shown.push(box);
  group.userData.display = shown;
  return TOP + 0.02;
}

/* --- More tables: Tablut, Makruk, Kalah and Cribbage */
const TB_S = 0.088;
function tbCell(i) { const r = (i / 9) | 0, c = i % 9; return { x: (c - 4) * TB_S, z: (4 - r) * TB_S }; }
function tbPiece(v) {
  const mat = new THREE.MeshStandardMaterial({ color: v === 1 ? 0x2a1d14 : 0xe6d8b6, roughness: 0.4 });
  const m = new THREE.Mesh(v === 3 ? brKingGeo : brPawnGeo, mat); m.scale.setScalar(v === 3 ? 0.8 : 0.78); m.userData.mats = [mat];
  if (v === 1) { // Linnaeus drew the Muscovites notched, not coloured; ours are dark with a notched collar
    const notch = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 6), mat); notch.rotation.x = Math.PI / 2; notch.position.y = 0.05; m.add(notch);
  }
  if (v === 3) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 24), MAT.brass); band.rotation.x = Math.PI / 2; band.position.y = 0.074; m.add(band); }
  return m;
}
function buildTablut(group) {
  const W = 9 * TB_S + 0.06;
  const hide = new THREE.Mesh(new THREE.BoxGeometry(W, 0.012, W), new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.95 }));
  hide.position.y = TOP + 0.006; group.add(hide);
  const N = 1024, sc = N / W;
  topPlane(group, W, W, TOP + 0.0125, tex(N, N, (g) => {
    // Reindeer hide, with the grid embroidered in thread as Linnaeus saw it.
    g.fillStyle = '#9a7650'; g.fillRect(0, 0, N, N); speckle(g, N, N, 5000, ['#8a6640', '#a8845c', '#7a5634'], 1.6);
    const o = N / 2 - 4.5 * TB_S * sc, step = TB_S * sc;
    g.strokeStyle = '#efe2c4'; g.lineWidth = 3; g.setLineDash([9, 6]);
    for (let k = 0; k <= 9; k++) { g.beginPath(); g.moveTo(o, o + k * step); g.lineTo(o + 9 * step, o + k * step); g.stroke(); g.beginPath(); g.moveTo(o + k * step, o); g.lineTo(o + k * step, o + 9 * step); g.stroke(); }
    g.setLineDash([]);
    // The throne (konakis) and the Muscovites' squares are stitched with crosses.
    const cross = (r, c, col) => { const x = o + (c + 0.5) * step, y = o + (r + 0.5) * step; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 18, y - 18); g.lineTo(x + 18, y + 18); g.moveTo(x + 18, y - 18); g.lineTo(x - 18, y + 18); g.stroke(); };
    cross(4, 4, '#b8402a');
    [3, 4, 5, 13, 27, 36, 45, 37, 35, 44, 53, 43, 75, 76, 77, 67].forEach(i => { const x = o + ((i % 9) + 0.5) * step, y = o + (((i / 9) | 0) + 0.5) * step; g.fillStyle = 'rgba(60,30,15,.25)'; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill(); });
  }), { roughness: 0.95 });
  const shown = [], y = TOP + 0.013, G = window.LibrariumRules.tablut;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const m = tbPiece(v), c = tbCell(i); m.position.set(c.x, y, c.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}

/* --- Wing IV: International draughts, a 10 x 10 board numbered 1 to 50 */
const ID_S = 0.076;
function idCell(i) { const r = (i / 10) | 0, c = i % 10; return { x: (c - 4.5) * ID_S, z: (4.5 - r) * ID_S }; }
// The FMJD numbers the 50 dark squares from Black's side, left to right as White sees them: 1 is far left, 46 near left.
function idNumber(i) { const r = (i / 10) | 0, c = i % 10; return (9 - r) * 5 + ((c / 2) | 0) + 1; }
function idPiece(pl) {
  const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x24160e : 0xeee4cc, roughness: 0.38 });
  const m = new THREE.Mesh(drManGeo, mat); m.scale.set(0.86, 1, 0.86); m.userData.mats = [mat];
  const crown = new THREE.Mesh(drManGeo, mat); crown.position.y = 0.016; crown.visible = false; m.add(crown); m.userData.crown = crown;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 6, 24), MAT.brass); band.rotation.x = Math.PI / 2; band.position.y = 0.024; band.visible = false; m.add(band); m.userData.band = band;
  return m;
}
function buildIDraughts(group) {
  const W = 10 * ID_S + 0.08;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x2b1a0e, roughness: 0.5 }));
  frame.position.y = TOP + 0.02; group.add(frame);
  const px = 1024, sc = px / W, c0 = px / 2 - 5 * ID_S * sc, s = ID_S * sc;
  topPlane(group, W, W, TOP + 0.0405, tex(px, px, (g) => {
    g.fillStyle = '#2b1a0e'; g.fillRect(0, 0, px, px);
    g.font = `600 ${Math.round(s * 0.2)}px Georgia, serif`; g.textAlign = 'right'; g.textBaseline = 'top';
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
      const dark = (r + c) % 2 === 0, x = c0 + c * s, y = c0 + (9 - r) * s; // the visitor's near-left corner is dark, as the rules ask
      g.fillStyle = dark ? '#6b4426' : '#ead7ae'; g.fillRect(x, y, s, s);
      if (dark) { g.fillStyle = 'rgba(240,220,180,.55)'; g.fillText(String(idNumber(r * 10 + c)), x + s - 5, y + 4); }
    }
    g.strokeStyle = '#c9a24e'; g.lineWidth = 5; g.strokeRect(c0 - 4, c0 - 4, 10 * s + 8, 10 * s + 8);
  }), { roughness: 0.5 });
  const y = TOP + 0.041, shown = [], G = window.LibrariumRules.idraughts;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const m = idPiece(G.owner(v)), c = idCell(i); m.position.set(c.x, y, c.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}

/* --- Wing II: Hnefatafl, 11 x 11, after the Copenhagen rules */
const HN_S = 0.072;
function hnCell(i) { const r = (i / 11) | 0, c = i % 11; return { x: (c - 5) * HN_S, z: (5 - r) * HN_S }; }
function hnPiece(v) { const m = tbPiece(v); m.scale.multiplyScalar(0.84); return m; }
function buildHnefatafl(group) {
  const W = 11 * HN_S + 0.07;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.036, W), new THREE.MeshStandardMaterial({ color: 0x4a3018, roughness: 0.7 }));
  slab.position.y = TOP + 0.018; group.add(slab);
  const N = 1024, sc = N / W, o = N / 2 - 5.5 * HN_S * sc, s = HN_S * sc;
  topPlane(group, W, W, TOP + 0.0365, tex(N, N, (g) => {
    // Oak, with the grid cut into it like the 11 x 11 board fragment from Trondheim.
    woodGrain(g, N, N, '#9c7446', '#6a4a26');
    g.strokeStyle = 'rgba(40,22,8,.85)'; g.lineWidth = 4;
    for (let k = 0; k <= 11; k++) { g.beginPath(); g.moveTo(o, o + k * s); g.lineTo(o + 11 * s, o + k * s); g.stroke(); g.beginPath(); g.moveTo(o + k * s, o); g.lineTo(o + k * s, o + 11 * s); g.stroke(); }
    const knot = (r, c) => { // the throne and the four corners are cut with a cross in a ring
      const x = o + (c + 0.5) * s, y = o + (r + 0.5) * s;
      g.fillStyle = 'rgba(40,22,8,.35)'; g.fillRect(x - s / 2 + 3, y - s / 2 + 3, s - 6, s - 6);
      g.strokeStyle = 'rgba(30,16,6,.9)'; g.lineWidth = 4;
      g.beginPath(); g.arc(x, y, s * 0.3, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(x - s * 0.36, y); g.lineTo(x + s * 0.36, y); g.moveTo(x, y - s * 0.36); g.lineTo(x, y + s * 0.36); g.stroke();
    };
    [[0, 0], [0, 10], [10, 0], [10, 10], [5, 5]].forEach(([r, c]) => knot(r, c));
  }), { roughness: 0.75 });
  const y = TOP + 0.037, shown = [], G = window.LibrariumRules.hnefatafl;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const m = hnPiece(v), c = hnCell(i); m.position.set(c.x, y, c.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}

const MK_S = 0.088;
function mkCell(i) { return { x: ((i & 7) - 3.5) * MK_S, z: (3.5 - (i >> 3)) * MK_S }; }
const mkLathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 22), m);
const MK_BASE = [[0, 0], [0.026, 0], [0.027, 0.006], [0.02, 0.012]];
const MK_SHAPES = { // Thai pieces: a tall khun, a small met, a domed khon, a boat-like ruea, a horse, and cowrie shells
  1: m => { const g = new THREE.Group(); g.add(mkLathe([...MK_BASE, [0.014, 0.05], [0.02, 0.062], [0.016, 0.074], [0.008, 0.086], [0.003, 0.094], [0, 0.096]], m)); return g; },
  2: m => mkLathe([...MK_BASE, [0.013, 0.034], [0.017, 0.042], [0.009, 0.054], [0, 0.058]], m),
  3: m => mkLathe([...MK_BASE, [0.014, 0.04], [0.019, 0.05], [0.017, 0.062], [0.008, 0.072], [0, 0.074]], m),
  4: m => CHESS_SHAPES.n(m),
  5: m => { const g = new THREE.Group(); g.add(mkLathe([...MK_BASE, [0.017, 0.04], [0.021, 0.046], [0.021, 0.054], [0, 0.054]], m)); return g; },
  6: m => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.019, 18, 10), m); c.scale.set(0.8, 0.55, 1.15); c.position.y = 0.01; const g = new THREE.Group(); g.add(c); return g; },
  7: m => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.019, 18, 10), m); c.scale.set(0.8, 0.55, 1.15); c.position.y = 0.01; c.rotation.z = Math.PI; const g = new THREE.Group(); g.add(c); const r = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 16), MAT.brass); r.rotation.x = Math.PI / 2; r.position.y = 0.021; g.add(r); return g; },
};
function mkPiece(v) {
  const pl = v > 8 ? 1 : 0, mat = new THREE.MeshStandardMaterial({ color: pl ? 0x8a2a1a : 0xe9dcbc, roughness: 0.4 });
  const o = MK_SHAPES[v & 7](mat); o.userData.mats = [mat]; o.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2; return o;
}
function buildMakruk(group) {
  const W = 8 * MK_S + 0.07, frame = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.5 }));
  frame.position.y = TOP + 0.02; group.add(frame);
  const N = 1024, sc = N / W;
  topPlane(group, W, W, TOP + 0.0405, tex(N, N, (g) => {
    woodGrain(g, N, N, '#c8a064', '#7a5428');
    const o = N / 2 - 4 * MK_S * sc, step = MK_S * sc;
    g.strokeStyle = '#2a1608'; g.lineWidth = 3; // a makruk board is not checkered: only lines
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(o, o + k * step); g.lineTo(o + 8 * step, o + k * step); g.stroke(); g.beginPath(); g.moveTo(o + k * step, o); g.lineTo(o + k * step, o + 8 * step); g.stroke(); }
  }), { roughness: 0.55 });
  const y = TOP + 0.041, shown = [], G = window.LibrariumRules.makruk;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const m = mkPiece(v), c = mkCell(i); m.position.set(c.x, y, c.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}

const KL_DX = 0.118;
function klPit(i) { // 0-5 the visitor's row left to right, 7-12 the Scribe's row right to left
  if (i < 6) return { x: (i - 2.5) * KL_DX, z: 0.075 };
  return { x: (12 - i - 2.5) * KL_DX, z: -0.075 };
}
function klStore(pl) { return { x: pl === 0 ? 0.47 : -0.47, z: 0 }; }
function buildKalah(group) {
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4222, roughness: 0.55 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 0.34), wood); block.position.y = TOP + 0.03; group.add(block);
  topPlane(group, 1.08, 0.34, TOP + 0.0605, tex(1024, 320, (g, w, h) => woodGrain(g, w, h, '#8a5a2e', '#3a2210')), { roughness: 0.55 });
  const y = TOP + 0.062, rimMat = new THREE.MeshStandardMaterial({ color: 0x4a2c14, roughness: 0.5 }), pits = [];
  for (let i = 0; i < 14; i++) {
    if (i === 6 || i === 13) continue;
    const p = klPit(i), mat = new THREE.MeshStandardMaterial({ color: 0x1e0f06, roughness: 0.85 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.004, 28), mat); disc.position.set(p.x, y, p.z); disc.userData.mats = [mat]; group.add(disc); pits[i] = disc;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 8, 32), rimMat); rim.rotation.x = -Math.PI / 2; rim.position.set(p.x, y + 0.002, p.z); group.add(rim);
  }
  for (const pl of [0, 1]) { const p = klStore(pl); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.004, 28), new THREE.MeshStandardMaterial({ color: 0x1e0f06, roughness: 0.85 })); st.scale.z = 2.3; st.position.set(p.x, y, p.z); group.add(st); }
  group.userData.pits = pits;
  // On display: four seeds to a pit, ready to play.
  const shown = [], cols = [0x6a8aa8, 0x8aa86a, 0xa86a6a, 0xa8986a];
  for (let i = 0; i < 14; i++) { if (i === 6 || i === 13) continue; const p = klPit(i); for (let k = 0; k < 4; k++) { const sd = new THREE.Mesh(seedGeo, new THREE.MeshStandardMaterial({ color: cols[(i + k) % 4], roughness: 0.25 })); const a = k * 1.6 + i; sd.position.set(p.x + Math.cos(a) * 0.018, y + 0.009, p.z + Math.sin(a) * 0.018); group.add(sd); shown.push(sd); } }
  group.userData.display = shown;
  return y + 0.002;
}

// Cribbage: French-suited cards and a pegging board.
const CR_W = 0.062, CR_H = 0.092;
const crGeo = new THREE.BoxGeometry(CR_W, 0.0016, CR_H);
const crBackMat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cardTex((g, w, h) => {
  g.fillStyle = '#1f3a6a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8dcc0'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.lineWidth = 2; g.strokeStyle = 'rgba(232,220,192,.5)';
  for (let k = -h; k < w + h; k += 18) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
}, 140, 210) });
// A card: c is its face (suit * 13 + rank, see card-packs.js), id what the game calls it if that differs (Bézique's
// two packs), and style the pack it is drawn in, the table's own unless said.
// A negative c is a card back with no face: online, a card the player may not see (server/referee.mjs).
function crCard(c, id = c, style = packNow) {
  if (c < 0) { const m = new THREE.Mesh(crGeo, [tcEdgeMat, tcEdgeMat, crBackMat, crBackMat, tcEdgeMat, tcEdgeMat]); m.userData.mats = []; m.userData.c = id; m.userData.face = null; return m; }
  const face = new THREE.MeshStandardMaterial({ map: crFace(c, style), roughness: 0.55 }); const m = new THREE.Mesh(crGeo, [tcEdgeMat, tcEdgeMat, face, crBackMat, tcEdgeMat, tcEdgeMat]); m.userData.mats = [face]; m.userData.c = id; m.userData.face = c; return m; }
// Pegging holes: a three-track board, each player (or partnership) with a lane of sixty, thirty up the board and
// thirty back; at two the third lane stands empty.
const CRB_X0 = -0.5, CRB_Z0 = 0.3, CRB_DZ = 0.0205, CRB_MID = 0.06;
function crHole(pl, s) {
  if (s <= 0) return { x: CRB_X0 + pl * 0.05 + 0.01, z: CRB_Z0 + 0.035 };
  if (s >= 61) return { x: CRB_X0 + CRB_MID, z: CRB_Z0 - 30 * CRB_DZ - 0.03 };
  const k = (s - 1) % 60, back = k >= 30, x = CRB_X0 + pl * 0.05 + (back ? 0.02 : 0);
  return { x, z: back ? CRB_Z0 - (59 - k) * CRB_DZ : CRB_Z0 - k * CRB_DZ };
}
function buildCribbage(group) {
  const W = 1.12, D = 0.86;
  const baize = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), new THREE.MeshStandardMaterial({ color: 0x0b2214, roughness: 1 }));
  baize.position.y = TOP + 0.01; group.add(baize);
  // The board: a long plank of light wood with three lanes of holes.
  const L = 31 * CRB_DZ + 0.09, bw = 0.15, board = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.022, L), new THREE.MeshStandardMaterial({ color: 0xc89a5a, roughness: 0.5 }));
  const cz = CRB_Z0 - 15 * CRB_DZ;
  board.position.set(CRB_X0 + CRB_MID, TOP + 0.031, cz); group.add(board);
  const N = 256, Nz = Math.round(256 * L / bw), sc = N / bw;
  const face = topPlane(group, bw, L, TOP + 0.0422, tex(N, Nz, (g) => {
    woodGrain(g, N, Nz, '#d4a868', '#8a6030');
    const hole = (x, z, col) => { const px = N / 2 + (x - (CRB_X0 + CRB_MID)) * sc, pz = Nz / 2 + (z - cz) * sc; g.fillStyle = col; g.beginPath(); g.arc(px, pz, 4.5, 0, TAU); g.fill(); };
    for (const pl of [0, 1, 2]) for (let s = 0; s <= 60; s++) { const h = crHole(pl, s); hole(h.x, h.z, s % 5 === 0 && s ? '#3a1a08' : '#5a3418'); }
    const gh = crHole(0, 61); hole(gh.x, gh.z, '#1a0a02');
    g.strokeStyle = 'rgba(58,26,8,.6)'; g.lineWidth = 2; for (let k = 5; k < 30; k += 5) { const z = Nz / 2 + (CRB_Z0 - (k - 0.5) * CRB_DZ - cz) * sc; g.beginPath(); g.moveTo(8, z); g.lineTo(N - 8, z); g.stroke(); }
  }), { roughness: 0.5 });
  face.position.x = CRB_X0 + CRB_MID; face.position.z = cz;
  const pegs = [0, 1, 2].map(pl => [0, 1].map(k => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.028, 10), new THREE.MeshStandardMaterial({ color: [0xb3261e, 0x1f3a6a, 0x2f7a3a][pl], roughness: 0.3, metalness: 0.3 })); const h = crHole(pl, 0); m.position.set(h.x + (k ? 0.006 : -0.006), TOP + 0.052, h.z); group.add(m); return m; }));
  group.userData.pegs = pegs; group.userData.pegY = TOP + 0.052;
  // On display: a hand of 29, the best there is, fanned beside the board.
  const R = window.LibrariumRules.cribbage, shown = [], cd = (r, su) => su * 13 + r;
  [cd(4, 0), cd(4, 1), cd(4, 2), cd(10, 3), cd(4, 3)].forEach((c, k) => { const m = crCard(c); m.position.set(-0.12 + k * 0.07, TOP + 0.021 + k * 0.0003, 0.05); m.rotation.y = (k - 2) * -0.06; group.add(m); shown.push(m); });
  group.userData.display = shown;
  return TOP + 0.021;
}

/* --- Round five: Morabaraba, Ludo and Janggi */
function buildMorabaraba(group) {
  const W = 0.86;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, W), new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.95 }));
  slab.position.y = TOP + 0.02; group.add(slab);
  const px = 1024, sc = px / W, c = px / 2;
  // Scratched into hard earth and chalked, as herders draw it.
  topPlane(group, W, W, TOP + 0.0405, tex(px, px, (g) => {
    g.fillStyle = '#5a3e2a'; g.fillRect(0, 0, px, px); speckle(g, px, px, 9000, ['#4e3422', '#6a4c36', '#43301f', '#725640'], 2.2);
    g.strokeStyle = '#efe6d2'; g.lineWidth = 8; g.lineCap = 'round';
    for (const sz of MO_S) g.strokeRect(c - sz * sc, c - sz * sc, 2 * sz * sc, 2 * sz * sc);
    g.beginPath();
    g.moveTo(c, c - MO_S[0] * sc); g.lineTo(c, c - MO_S[2] * sc); g.moveTo(c, c + MO_S[2] * sc); g.lineTo(c, c + MO_S[0] * sc);
    g.moveTo(c - MO_S[0] * sc, c); g.lineTo(c - MO_S[2] * sc, c); g.moveTo(c + MO_S[2] * sc, c); g.lineTo(c + MO_S[0] * sc, c);
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(c + dx * MO_S[0] * sc, c + dz * MO_S[0] * sc); g.lineTo(c + dx * MO_S[2] * sc, c + dz * MO_S[2] * sc); }
    g.stroke();
    g.fillStyle = '#efe6d2';
    for (let p = 0; p < 24; p++) { const q = moPoint(p); g.beginPath(); g.arc(c + q.x * sc, c + q.z * sc, 15, 0, TAU); g.fill(); }
  }), { roughness: 0.95 });
  return TOP + 0.041;
}

const LD_C = 0.056;
function ldXZ(gx, gy) { return { x: (gx - 7) * LD_C, z: (7 - gy) * LD_C }; }
const LD_COL = { red: 0xb3261e, green: 0x2f7a3a, yellow: 0xd9a520, blue: 0x1f4f9a };
// Where a token stands: in its yard (rel -1), on the track, up its home column, or home in the centre. Each seat
// plays from a corner (R.quad): red, green, yellow, blue, clockwise from the visitor's.
function ldSpot(pl, rel, k) {
  const R = window.LibrariumRules.ludo, q = R.quad ? R.quad[pl] : pl ? 2 : 0;
  if (rel < 0) { const base = [[1.5, 1.5], [10.5, 1.5], [10.5, 10.5], [1.5, 10.5]][q], o = [[0, 0], [2, 0], [0, 2], [2, 2]][k]; return ldXZ(base[0] + o[0], base[1] + o[1]); }
  if (rel <= 50) { const [gx, gy] = R.TRACK[(rel + R.start(pl)) % 52]; return ldXZ(gx, gy); }
  if (rel <= 55) { const d = rel - 50; return [ldXZ(d, 7), ldXZ(7, d), ldXZ(14 - d, 7), ldXZ(7, 14 - d)][q]; }
  const o = (k - 1.5) * 0.3; return [ldXZ(6.1, 7 + o), ldXZ(7 + o, 6.1), ldXZ(7.9, 7 + o), ldXZ(7 + o, 7.9)][q];
}
function buildLudo(group) {
  const W = 15 * LD_C + 0.04;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.025, W), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.6 }));
  board.position.y = TOP + 0.0125; group.add(board);
  const N = 1080, sc = N / W, R = window.LibrariumRules.ludo, hex = v => '#' + v.toString(16).padStart(6, '0');
  topPlane(group, W, W, TOP + 0.0255, tex(N, N, (g) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, N, N);
    const cell = (gx, gy, fill) => { const p = ldXZ(gx, gy), x = N / 2 + (p.x - LD_C / 2) * sc, y = N / 2 + (p.z - LD_C / 2) * sc, w = LD_C * sc; g.fillStyle = fill; g.fillRect(x, y, w, w); g.strokeStyle = '#3a2a1c'; g.lineWidth = 2; g.strokeRect(x, y, w, w); };
    // Yards in the four corners: red near left, green near right, yellow far right, blue far left.
    const yard = (gx, gy, col) => { const p = ldXZ(gx + 2.5, gy + 2.5), w = 6 * LD_C * sc; g.fillStyle = hex(col); g.fillRect(N / 2 + p.x * sc - w / 2, N / 2 + p.z * sc - w / 2, w, w); g.fillStyle = '#f2ead6'; g.fillRect(N / 2 + p.x * sc - w * 0.36, N / 2 + p.z * sc - w * 0.36, w * 0.72, w * 0.72);
      g.fillStyle = hex(col); for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(N / 2 + (p.x + ox * LD_C) * sc, N / 2 + (p.z - oy * LD_C) * sc, LD_C * sc * 0.38, 0, TAU); g.fill(); } };
    yard(0, 0, LD_COL.red); yard(9, 0, LD_COL.green); yard(9, 9, LD_COL.yellow); yard(0, 9, LD_COL.blue);
    R.TRACK.forEach(([gx, gy], k) => cell(gx, gy, k === 0 ? hex(LD_COL.red) : k === 13 ? hex(LD_COL.green) : k === 26 ? hex(LD_COL.yellow) : k === 39 ? hex(LD_COL.blue) : '#fbf7ec'));
    for (let d = 1; d <= 5; d++) { cell(d, 7, hex(LD_COL.red)); cell(14 - d, 7, hex(LD_COL.yellow)); cell(7, d, hex(LD_COL.green)); cell(7, 14 - d, hex(LD_COL.blue)); }
    // The centre: four triangles pointing home.
    const ctr = ldXZ(7, 7), cx = N / 2 + ctr.x * sc, cy = N / 2 + ctr.z * sc, h = 1.5 * LD_C * sc;
    [[LD_COL.red, [-1, -1], [-1, 1]], [LD_COL.green, [-1, 1], [1, 1]], [LD_COL.yellow, [1, 1], [1, -1]], [LD_COL.blue, [1, -1], [-1, -1]]].forEach(([col, a, b]) => {
      g.fillStyle = hex(col); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + a[0] * h, cy + a[1] * h); g.lineTo(cx + b[0] * h, cy + b[1] * h); g.closePath(); g.fill();
    });
  }), { roughness: 0.6 });
  // On display: four tokens of each colour in their yards.
  const shown = [], y = TOP + 0.026;
  [[LD_COL.red, 0, [1.5, 1.5]], [LD_COL.green, 0, [10.5, 1.5]], [LD_COL.yellow, 1, [10.5, 10.5]], [LD_COL.blue, 1, [1.5, 10.5]]].forEach(([col, , base]) => {
    [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([ox, oy]) => { const m = goosePawn(col), p = ldXZ(base[0] + ox, base[1] + oy); m.scale.setScalar(0.8); m.position.set(p.x, y, p.z); group.add(m); shown.push(m); });
  });
  group.userData.display = shown;
  return y;
}

const JG_CHARS = [[null, '楚', '士', '象', '馬', '車', '包', '卒'], [null, '漢', '士', '象', '馬', '車', '包', '兵']];
const JG_R = [0, 0.036, 0.024, 0.03, 0.03, 0.031, 0.03, 0.024];
const jgTex = {};
function jgFace(pl, t) {
  const key = pl * 8 + t;
  if (!jgTex[key]) jgTex[key] = tex(128, 128, (g, w) => {
    g.fillStyle = '#f0e6cc'; g.fillRect(0, 0, w, w);
    const ink = pl ? '#b0201a' : '#14506a';
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${t === 1 ? 'bold 74px' : '62px'} "Noto Serif CJK KR","Noto Serif CJK SC","Batang","SimSun",serif`;
    g.fillText(JG_CHARS[pl][t], 64, 60);
    g.font = '600 15px "Montserrat",sans-serif'; g.fillText(XQ_LATIN[t], 64, 108);
  });
  return jgTex[key];
}
const jgSideMat = new THREE.MeshStandardMaterial({ color: 0xd9c9a0, roughness: 0.5 });
function jgPiece(pl, t) {
  const r = JG_R[t], top = new THREE.MeshStandardMaterial({ map: jgFace(pl, t), roughness: 0.45 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 0.018, 8), [jgSideMat, top, jgSideMat]);
  m.rotation.y = Math.PI / 8; m.userData.mats = [top]; m.userData.pl = pl; m.userData.t = t; return m;
}
function buildJanggi(group) {
  const W = 8 * XQ_S + 0.12, D = 9 * XQ_S + 0.12;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.035, D), new THREE.MeshStandardMaterial({ color: 0x9a6a32, roughness: 0.5 }));
  board.position.y = TOP + 0.0175; group.add(board);
  const pw = 1024, ph = Math.round(pw * D / W), sc = pw / W, ox = pw / 2 - 4 * XQ_S * sc, oy = ph / 2 - 4.5 * XQ_S * sc, st = XQ_S * sc;
  topPlane(group, W, D, TOP + 0.0355, tex(pw, ph, (g) => {
    woodGrain(g, pw, ph, '#e8c488', '#9a6a32');
    g.strokeStyle = '#3a1a0a'; g.lineWidth = 4;
    const P = (r, c) => [ox + c * st, oy + (9 - r) * st];
    const line = (a, b) => { g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); };
    for (let r = 0; r < 10; r++) line([r, 0], [r, 8]);
    for (let c = 0; c < 9; c++) line([0, c], [9, c]); // no river: the files run the whole way
    line([0, 3], [2, 5]); line([0, 5], [2, 3]); line([7, 3], [9, 5]); line([7, 5], [9, 3]);
    g.lineWidth = 8; g.strokeRect(ox - 10, oy - 10, 8 * st + 20, 9 * st + 20);
  }), { roughness: 0.5 });
  const y = TOP + 0.036, shown = [], G = window.LibrariumRules.janggi;
  G.init(); G.b.forEach((v, i) => { if (!v) return; const m = jgPiece(v > 8 ? 1 : 0, v & 7), c = xqCell(i); m.position.set(c.x, y + 0.009, c.z); group.add(m); shown.push(m); });
  group.userData.display = shown;
  return y;
}

/* --- Backfill displays: early dice, petteia, liubo and patolli */
function pipFace(n, base, dot) {
  return tex(128, 128, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, w);
    const P = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[32, 32], [96, 32], [64, 64], [32, 96], [96, 96]], 6: [[36, 28], [92, 28], [36, 64], [92, 64], [36, 100], [92, 100]] }[n];
    g.fillStyle = dot;
    for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); }
  });
}
function cubeDie(size, base, dot) {
  // Faces in BoxGeometry order (+x, -x, +y, -y, +z, -z), opposite faces adding to seven.
  const mats = [1, 6, 2, 5, 3, 4].map(n => new THREE.MeshStandardMaterial({ map: pipFace(n, base, dot), roughness: 0.75 }));
  return new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mats);
}
function buildDice(group) {
  const n0 = group.children.length;
  topPlane(group, 0.86, 0.6, TOP + 0.002, tex(512, 360, (g, w, h) => {
    g.fillStyle = '#5a3a24'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${rand(20, 60) | 0},${rand(10, 30) | 0},5,.25)`; g.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 3)); }
  }), { roughness: 0.95 });
  // Terracotta dice in the Indus manner, and darker ones like those from the Burnt City.
  const R = seeded(2500);
  const put = (d, x, z) => { d.position.set(x, TOP + d.geometry.parameters.height / 2 + 0.002, z); d.rotation.y = R() * TAU; group.add(d); };
  put(cubeDie(0.06, '#b8693a', '#3a1a0a'), -0.24, 0.06);
  put(cubeDie(0.052, '#a95e33', '#2e1408'), -0.12, -0.08);
  put(cubeDie(0.056, '#c27a48', '#3a1a0a'), -0.02, 0.1);
  put(cubeDie(0.045, '#3c2a1c', '#e8d8b0'), 0.16, -0.06);
  put(cubeDie(0.045, '#45301f', '#e8d8b0'), 0.25, 0.07);
  const counter = new THREE.ConeGeometry(0.018, 0.04, 14);
  const cm = new THREE.MeshStandardMaterial({ color: 0x2a201a, roughness: 0.5 });
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(counter, cm); c.position.set(0.12 + (i % 3) * 0.05, TOP + 0.022, 0.18 + ((i / 3) | 0) * 0.05); group.add(c); }
  group.userData.display = group.children.slice(n0 + 1); // the dice and counters, not the cloth
  return TOP + 0.002;
}
function buildPetteia(group) {
  // The board's size is unknown: this is a guess, a stone slab cut into an 8 x 8 grid.
  const W = 0.62;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, W), new THREE.MeshStandardMaterial({ color: 0xb8ad98, roughness: 0.9 }));
  slab.position.y = TOP + 0.025; group.add(slab);
  topPlane(group, W, W, TOP + 0.0505, tex(512, 512, (g, w) => {
    g.fillStyle = '#bdb29c'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,70,55,${rand(0.03, 0.12)})`; g.fillRect(rand(0, w), rand(0, w), rand(1, 6), rand(1, 6)); }
    g.strokeStyle = 'rgba(60,50,38,.75)'; g.lineWidth = 3;
    const m = 36, c = (w - 2 * m) / 8;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(m, m + i * c); g.lineTo(w - m, m + i * c); g.stroke(); g.beginPath(); g.moveTo(m + i * c, m); g.lineTo(m + i * c, w - m); g.stroke(); }
  }), { roughness: 0.9 });
  const peb = new THREE.SphereGeometry(0.022, 14, 10);
  const mats = [new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 0.45 })];
  const R = seeded(442);
  const at = (r, cc) => [(cc - 3.5) * (W - 0.088) / 8, (r - 3.5) * (W - 0.088) / 8];
  const taken = new Set();
  for (const [pl, rows] of [[0, [6, 7]], [1, [0, 1]]]) for (const r of rows) for (let k = 0; k < 8; k++) {
    let rr = r, cc = k;
    if (R() < 0.22) { rr += pl ? 2 + ((R() * 2) | 0) : -2 - ((R() * 2) | 0); }
    if (taken.has(rr * 8 + cc) || R() < 0.12) continue; taken.add(rr * 8 + cc);
    const m = new THREE.Mesh(peb, mats[pl]); m.scale.y = 0.55; const [x, z] = at(rr, cc);
    m.position.set(x + (R() - 0.5) * 0.008, TOP + 0.062, z + (R() - 0.5) * 0.008); group.add(m);
  }
}
function buildLiubo(group) {
  const W = 0.56;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, W), new THREE.MeshStandardMaterial({ color: 0x1c100c, roughness: 0.35 }));
  board.position.y = TOP + 0.03; group.add(board);
  topPlane(group, W, W, TOP + 0.0605, tex(512, 512, (g, w) => {
    g.fillStyle = '#1c100c'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#b8402a'; g.lineWidth = 7; g.lineCap = 'square';
    const m = 40, inner = 150;
    g.strokeRect(m, m, w - 2 * m, w - 2 * m);
    g.strokeRect(inner, inner, w - 2 * inner, w - 2 * inner);
    const c = w / 2;
    // T marks on the central square, L marks on the edges, V marks at the corners.
    for (let k = 0; k < 4; k++) {
      g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2);
      g.beginPath(); g.moveTo(0, -(c - inner)); g.lineTo(0, -(c - inner) - 34); g.moveTo(-24, -(c - inner) - 34); g.lineTo(24, -(c - inner) - 34); g.stroke();
      g.beginPath(); g.moveTo(-26, -(c - m)); g.lineTo(-26, -(c - m) + 34); g.lineTo(8, -(c - m) + 34); g.stroke();
      g.beginPath(); g.moveTo(-(c - m) + 30, -(c - m) + 74); g.lineTo(-(c - m) + 30, -(c - m) + 30); g.lineTo(-(c - m) + 74, -(c - m) + 30); g.stroke();
      g.restore();
    }
    g.fillStyle = '#b8402a'; for (const [x, y] of [[c - 60, c - 60], [c + 60, c - 60], [c - 60, c + 60], [c + 60, c + 60]]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
  }), { roughness: 0.3 });
  const piece = new THREE.BoxGeometry(0.03, 0.026, 0.022);
  const mats = [new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: 0x141010, roughness: 0.35 })];
  for (const [pl, z] of [[0, 0.2], [1, -0.2]]) for (let k = 0; k < 6; k++) {
    const m = new THREE.Mesh(piece, mats[pl]); m.position.set((k - 2.5) * 0.06, TOP + 0.074, z + (k % 2 ? 0.012 : -0.012)); group.add(m);
  }
  // One piece stood on end: an 'owl'.
  const owl = new THREE.Mesh(piece, mats[0]); owl.rotation.z = Math.PI / 2; owl.position.set(0.05, TOP + 0.076, 0.06); group.add(owl);
  const stick = new THREE.CylinderGeometry(0.008, 0.008, 0.16, 10, 1, false, 0, Math.PI);
  const sm = new THREE.MeshStandardMaterial({ color: 0x8a6030, roughness: 0.6, side: THREE.DoubleSide });
  // Six throwing sticks laid side by side, flat face down.
  for (let k = 0; k < 6; k++) { const st = new THREE.Mesh(stick, sm); st.rotation.set(-Math.PI / 2, 0, 0); st.position.set(W / 2 + 0.06 + k * 0.022, TOP, 0); group.add(st); }
}
// The 52 houses of the patolli mat in circuit order, clockwise, starting at the visitor's centre house.
// The mat is drawn rotated 45 degrees; each arm is two lanes of six houses.
const PT_W = 0.84;
const ptHouses = (() => {
  const px = 1024, c = px / 2, sq = 50, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const at = (k, j, i) => { let [x, y] = [j * sq + sq / 2, i * sq + sq / 2]; if (k >= 0) [x, y] = rot(x, y, k * Math.PI / 2); [x, y] = rot(x, y, Math.PI / 4); return [(c + x) / px * PT_W - PT_W / 2, (c + y) / px * PT_W - PT_W / 2]; };
  const centres = [[-1, -1], [-1, 0], [0, -1], [0, 0]].map(([j, i]) => at(-1, j, i));
  const cells = [];
  for (let k = 0; k < 4; k++) {
    for (let i = 1; i <= 6; i++) cells.push(at(k, 0, i));
    for (let i = 6; i >= 1; i--) cells.push(at(k, -1, i));
    cells.push(null);
  }
  for (let n = 0; n < cells.length; n++) if (!cells[n]) {
    const a = cells[n - 1], b = cells[(n + 1) % cells.length];
    cells[n] = centres.reduce((best, ce) => { const d = Math.hypot(ce[0] - a[0], ce[1] - a[1]) + Math.hypot(ce[0] - b[0], ce[1] - b[1]); return d < best[0] ? [d, ce] : best; }, [1e9, null])[1];
  }
  return [cells[51], ...cells.slice(0, 51)];
})();
const ptStoneGeo = new THREE.SphereGeometry(0.017, 14, 10);
function ptStone(pl) { const m = new THREE.MeshStandardMaterial({ color: [0xa8322a, 0x2a4a8a, 0x2f7a3a, 0xd9a520][pl], roughness: 0.45 }); const o = new THREE.Mesh(ptStoneGeo, m); o.scale.y = 0.6; o.userData.mats = [m]; return o; }
function buildPatolli(group) {
  const W = PT_W;
  const px = 1024;
  topPlane(group, W, W, TOP + 0.004, tex(px, px, (g, w) => {
    // A reed mat, with the X-shaped track of 52 houses painted on it.
    g.fillStyle = '#c8a86a'; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w; y += 10) { g.fillStyle = y % 20 ? 'rgba(120,85,40,.25)' : 'rgba(255,240,200,.12)'; g.fillRect(0, y, w, 5); }
    for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(90,60,25,.25)'; g.fillRect(x, 0, 3, w); }
    const c = w / 2, sq = 50;
    g.save(); g.translate(c, c); g.rotate(Math.PI / 4);
    g.strokeStyle = '#2a1a0a'; g.lineWidth = 7;
    const cell = (x, y, fill) => { g.fillStyle = fill || '#ead6a4'; g.fillRect(x, y, sq, sq); g.strokeRect(x, y, sq, sq); };
    for (let k = 0; k < 4; k++) {
      g.save(); g.rotate(k * Math.PI / 2);
      for (let i = 1; i <= 6; i++) for (const j of [-1, 0]) {
        const fill = i === 6 ? '#8a2a1c' : i === 4 ? '#2a1a0a' : null;
        cell(j * sq, i * sq, fill);
      }
      g.restore();
    }
    for (const j of [-1, 0]) for (const i of [-1, 0]) cell(j * sq, i * sq, '#d8b878');
    g.restore();
  }), { roughness: 0.95 });
  const shown = [];
  const bean = new THREE.SphereGeometry(0.014, 12, 8);
  const bm = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.5 }), wm = new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.5 });
  const R = seeded(1521);
  for (let k = 0; k < 5; k++) {
    const b = new THREE.Mesh(bean, bm); b.scale.set(1.3, 0.6, 0.9); b.position.set(-0.06 + k * 0.03, TOP + 0.013, 0.33 + R() * 0.04); // in a row between the two near arms, clear of every seat's corner b.rotation.y = R() * TAU; group.add(b);
    if (R() < 0.5) { const dot = new THREE.Mesh(new THREE.CircleGeometry(0.005, 10), wm); dot.rotation.x = -Math.PI / 2; dot.position.set(b.position.x, TOP + 0.022, b.position.z); group.add(dot); }
  }
  for (let pl = 0; pl < 2; pl++) for (let k = 0; k < 6; k++) {
    const m = ptStone(pl); m.position.set((pl ? 0.33 : -0.33) + (k % 2) * 0.035, TOP + 0.014, -0.3 + ((k / 2) | 0) * 0.035); group.add(m); shown.push(m);
  }
  group.userData.display = shown;
  return TOP + 0.014;
}

/* --- Backfill tables: Alquerque, Xiangqi, Snakes and Ladders */
const AQ_S = 0.15;
function aqCell(i) { const r = (i / 5) | 0, c = i % 5; return { x: (c - 2) * AQ_S, z: (2 - r) * AQ_S }; }
function buildAlquerque(group) {
  const W = 4 * AQ_S + 0.16;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.035, W), new THREE.MeshStandardMaterial({ color: 0x6a4424, roughness: 0.55 }));
  board.position.y = TOP + 0.0175; group.add(board);
  const px = 1024, sc = px / W, o = px / 2 - 2 * AQ_S * sc, st = AQ_S * sc;
  topPlane(group, W, W, TOP + 0.0355, tex(px, px, (g) => {
    woodGrain(g, px, px, '#b98a52', '#6a4424');
    g.strokeStyle = '#2a170b'; g.lineWidth = 6; g.lineCap = 'round';
    const P = (r, c) => [o + c * st, o + (4 - r) * st];
    const line = (a, b) => { g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); };
    for (let k = 0; k < 5; k++) { line([k, 0], [k, 4]); line([0, k], [4, k]); }
    line([0, 0], [4, 4]); line([0, 4], [4, 0]); line([2, 0], [0, 2]); line([0, 2], [2, 4]); line([2, 4], [4, 2]); line([4, 2], [2, 0]);
    g.fillStyle = '#2a170b';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const [x, y] = P(r, c); g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); }
  }), { roughness: 0.55 });
  return TOP + 0.036;
}
const XQ_S = 0.068;
function xqCell(i) { const r = (i / 9) | 0, c = i % 9; return { x: (c - 4) * XQ_S, z: (4.5 - r) * XQ_S }; }
const XQ_CHARS = [[null, '帥', '仕', '相', '傌', '俥', '炮', '兵'], [null, '將', '士', '象', '馬', '車', '砲', '卒']];
const XQ_LATIN = [null, 'G', 'A', 'E', 'H', 'R', 'C', 'S'];
const xqTexCache = {};
function xqFace(pl, t) {
  const key = pl * 8 + t;
  if (!xqTexCache[key]) xqTexCache[key] = tex(128, 128, (g, w) => {
    g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, w);
    const ink = pl ? '#1a1a1a' : '#b0201a';
    g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 52, 0, TAU); g.stroke();
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 64px "Noto Serif CJK SC","Noto Sans CJK SC","Songti SC","SimSun","PingFang SC","Microsoft YaHei",serif';
    g.fillText(XQ_CHARS[pl][t], 64, 62);
    g.font = '600 15px "Montserrat",sans-serif'; g.fillText(XQ_LATIN[t], 64, 106); // a small letter for readers without Chinese fonts
  });
  return xqTexCache[key];
}
const xqDiscGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.016, 32);
const xqSideMat = new THREE.MeshStandardMaterial({ color: 0xd8c49a, roughness: 0.5 });
function xqPiece(pl, t) {
  const top = new THREE.MeshStandardMaterial({ map: xqFace(pl, t), roughness: 0.45 });
  const m = new THREE.Mesh(xqDiscGeo, [xqSideMat, top, xqSideMat]);
  m.userData.mats = [top]; m.userData.pl = pl; m.userData.t = t;
  return m;
}
function buildXiangqi(group) {
  const W = 8 * XQ_S + 0.12, D = 9 * XQ_S + 0.12;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.035, D), new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.5 }));
  board.position.y = TOP + 0.0175; group.add(board);
  const pw = 1024, ph = Math.round(pw * D / W), sc = pw / W, ox = pw / 2 - 4 * XQ_S * sc, oy = ph / 2 - 4.5 * XQ_S * sc, st = XQ_S * sc;
  topPlane(group, W, D, TOP + 0.0355, tex(pw, ph, (g) => {
    woodGrain(g, pw, ph, '#e0b878', '#8a5a2a');
    g.strokeStyle = '#3a1a0a'; g.lineWidth = 4;
    const P = (r, c) => [ox + c * st, oy + (9 - r) * st];
    const line = (a, b) => { g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); };
    for (let r = 0; r < 10; r++) line([r, 0], [r, 8]);
    for (let c = 0; c < 9; c++) { if (c === 0 || c === 8) line([0, c], [9, c]); else { line([0, c], [4, c]); line([5, c], [9, c]); } }
    line([0, 3], [2, 5]); line([0, 5], [2, 3]); line([7, 3], [9, 5]); line([7, 5], [9, 3]);
    g.lineWidth = 8; g.strokeRect(ox - 10, oy - 10, 8 * st + 20, 9 * st + 20);
    g.fillStyle = '#3a1a0a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${(st * 0.55) | 0}px "Noto Serif CJK SC","Songti SC","SimSun",serif`;
    const [, ry] = P(4.5, 0);
    g.fillText('楚 河', ox + 2 * st, ry); g.fillText('漢 界', ox + 6 * st, ry);
  }), { roughness: 0.5 });
  return TOP + 0.036;
}
const SL_S = 0.074;
function slCell(n) { // squares 1-100 in rows of ten, turning at each end; 0 is the start, off the near-left corner
  if (n === 0) return { x: -5.2 * SL_S, z: 5.0 * SL_S };
  const r = ((n - 1) / 10) | 0, k = (n - 1) % 10, c = r % 2 ? 9 - k : k;
  return { x: (c - 4.5) * SL_S, z: (4.5 - r) * SL_S };
}
function buildSnakesBoard(group) {
  const W = 10 * SL_S + 0.06;
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(W, 0.012, W), new THREE.MeshStandardMaterial({ color: 0x7a2a1c, roughness: 0.85 }));
  cloth.position.y = TOP + 0.006; group.add(cloth);
  const G = window.LibrariumRules.snakes, px = 1024, sc = px / W, o = px / 2 - 5 * SL_S * sc, cs = SL_S * sc;
  const P = n => { const c = slCell(n); return [px / 2 + c.x * sc, px / 2 + c.z * sc]; };
  topPlane(group, W, W, TOP + 0.0125, tex(px, px, (g) => {
    g.fillStyle = '#7a2a1c'; g.fillRect(0, 0, px, px);
    const tones = ['#f1dfae', '#e8c98a', '#f3d9a0', '#e2bd7c'];
    for (let n = 1; n <= 100; n++) {
      const [x, y] = P(n);
      g.fillStyle = n === 100 ? '#f7efd8' : tones[(n * 7) % 4]; g.fillRect(x - cs / 2, y - cs / 2, cs, cs);
      g.strokeStyle = 'rgba(90,40,20,.6)'; g.lineWidth = 1.5; g.strokeRect(x - cs / 2, y - cs / 2, cs, cs);
      g.fillStyle = '#5a2a14'; g.font = `600 ${(cs * 0.22) | 0}px "Montserrat",sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
      g.fillText(String(n), x - cs / 2 + 4, y - cs / 2 + 3);
      const label = (G.LADDERS[n] || G.SNAKES[n] || [])[1];
      if (label) { g.font = `${(cs * 0.16) | 0}px "Amethysta",serif`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillStyle = G.LADDERS[n] ? '#2a5a2a' : '#7a1a1a'; g.fillText(label, x, y + cs / 2 - 3, cs - 6); }
      if (n === 100) { g.font = `${(cs * 0.17) | 0}px "Amethysta",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a4a10'; g.fillText('Liberation', x, y + 6, cs - 6); }
    }
    // Ladders: two rails and rungs. Snakes: a curving body with a head.
    for (const [a, [b]] of Object.entries(G.LADDERS)) {
      const [x1, y1] = P(+a), [x2, y2] = P(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * 11, ny = dx / L * 11;
      g.strokeStyle = '#6a4220'; g.lineWidth = 5;
      for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(x1 + nx * sgn, y1 + ny * sgn); g.lineTo(x2 + nx * sgn, y2 + ny * sgn); g.stroke(); }
      g.lineWidth = 4; for (let t = 0.08; t < 1; t += 22 / L) { g.beginPath(); g.moveTo(x1 + dx * t - nx, y1 + dy * t - ny); g.lineTo(x1 + dx * t + nx, y1 + dy * t + ny); g.stroke(); }
    }
    for (const [a, [b]] of Object.entries(G.SNAKES)) {
      const [x1, y1] = P(+a), [x2, y2] = P(b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
      const c1 = [mx - dy * 0.25 + dx * -0.15, my + dx * 0.25 + dy * -0.15], c2 = [mx + dy * 0.25 + dx * 0.15, my - dx * 0.25 + dy * 0.15];
      g.lineCap = 'round';
      for (const [w, col] of [[16, '#1e3a1a'], [11, '#4a8a3a']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], x2, y2); g.stroke(); }
      g.fillStyle = '#1e3a1a'; g.beginPath(); g.ellipse(x1, y1, 13, 10, Math.atan2(dy, dx), 0, TAU); g.fill();
      g.fillStyle = '#e8d070'; g.beginPath(); g.arc(x1 - 3, y1 - 3, 2.5, 0, TAU); g.fill();
    }
  }), { roughness: 0.85 });
  // A die on the cloth beside the board.
  const d = cubeDie(0.03, '#efe6d2', '#2a1a10'); d.position.set(W / 2 + 0.08, TOP + 0.015, -0.1); d.rotation.y = 0.4; group.add(d);
  return TOP + 0.013;
}

/* --- Wing VI: Games of the World */
const W6_CJK = '"Noto Serif CJK JP","Noto Serif CJK SC","Hiragino Mincho ProN","Yu Mincho","SimSun",serif';
function stoneMesh(color, r, flat, rough) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshStandardMaterial({ color, roughness: rough == null ? 0.5 : rough }));
  m.scale.y = flat; m.userData.mats = [m.material]; return m;
}
const MT_R = 0.3;
function mtPos(i) { if (i === 8) return { x: 0, z: 0 }; const a = Math.PI + (i + 0.5) * Math.PI / 4; return { x: MT_R * Math.cos(a), z: -MT_R * Math.sin(a) }; }
function buildMuTorere(group) {
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.44, 0.035, 48), new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.6 }));
  disc.position.y = TOP + 0.0175; group.add(disc);
  const px = 1024, W = 0.86, sc = px / W, c = px / 2;
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.43, 48), new THREE.MeshStandardMaterial({ roughness: 0.6, map: tex(px, px, (g) => {
    woodGrain(g, px, px, '#a9763e', '#5a3a20');
    // The star: eight arms (kewai) from the centre (pūtahi), like an octopus.
    g.fillStyle = 'rgba(40,22,10,.82)';
    for (let i = 0; i < 8; i++) {
      const p = mtPos(i), x = c + p.x * sc, y = c + p.z * sc, a = Math.atan2(y - c, x - c);
      g.beginPath(); g.moveTo(c + Math.cos(a - 0.32) * 46, c + Math.sin(a - 0.32) * 46);
      g.quadraticCurveTo(c + Math.cos(a - 0.12) * 220, c + Math.sin(a - 0.12) * 220, x + Math.cos(a - 1.4) * 40, y + Math.sin(a - 1.4) * 40);
      g.arc(x, y, 40, a - 1.4, a + 1.4);
      g.quadraticCurveTo(c + Math.cos(a + 0.12) * 220, c + Math.sin(a + 0.12) * 220, c + Math.cos(a + 0.32) * 46, c + Math.sin(a + 0.32) * 46);
      g.closePath(); g.fill();
    }
    g.beginPath(); g.arc(c, c, 58, 0, TAU); g.fill();
    g.strokeStyle = '#e8c890'; g.lineWidth = 4;
    for (let i = 0; i <= 8; i++) { const p = mtPos(i); g.beginPath(); g.arc(c + p.x * sc, c + p.z * sc, i === 8 ? 44 : 30, 0, TAU); g.stroke(); }
  }) }));
  top.rotation.x = -Math.PI / 2; top.position.y = TOP + 0.0355; group.add(top);
  return TOP + 0.036;
}
const KN_S = 0.084;
function knCell(i) { const r = (i / 8) | 0, c = i % 8; return { x: (c - 3.5) * KN_S, z: (3.5 - r) * KN_S }; }
function buildKonane(group) {
  // A papamū: a flat stone with rows of small hollows.
  const W = 8 * KN_S + 0.08;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, W), new THREE.MeshStandardMaterial({ color: 0x5c5650, roughness: 0.95 }));
  slab.position.y = TOP + 0.03; group.add(slab);
  const px = 1024, sc = px / W;
  topPlane(group, W, W, TOP + 0.0605, tex(px, px, (g) => {
    g.fillStyle = '#6a645c'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rand(20, 60) | 0},${rand(20, 55) | 0},${rand(20, 50) | 0},${rand(0.05, 0.25)})`; g.fillRect(rand(0, px), rand(0, px), rand(1, 5), rand(1, 5)); }
    for (let i = 0; i < 64; i++) {
      const p = knCell(i), x = px / 2 + p.x * sc, y = px / 2 + p.z * sc;
      const gr = g.createRadialGradient(x - 4, y - 4, 2, x, y, 26); gr.addColorStop(0, '#2a2622'); gr.addColorStop(1, '#58524b');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill();
    }
  }), { roughness: 0.95 });
  return TOP + 0.061;
}
const FN_S = 0.098;
function fnCell(i) { const r = (i / 9) | 0, c = i % 9; return { x: (c - 4) * FN_S, z: (2 - r) * FN_S }; }
function buildFanorona(group) {
  const W = 8 * FN_S + 0.12, D = 4 * FN_S + 0.12;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, D), new THREE.MeshStandardMaterial({ color: 0x7a4a24, roughness: 0.55 }));
  board.position.y = TOP + 0.02; group.add(board);
  const pw = 1024, ph = Math.round(pw * D / W), sc = pw / W;
  topPlane(group, W, D, TOP + 0.0405, tex(pw, ph, (g) => {
    woodGrain(g, pw, ph, '#c08a50', '#7a4a24');
    const P = (r, c) => { const p = fnCell(r * 9 + c); return [pw / 2 + p.x * sc, ph / 2 + p.z * sc]; };
    const line = (a, b) => { g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); };
    g.strokeStyle = '#2a170b'; g.lineWidth = 4; g.lineCap = 'round';
    for (let r = 0; r < 5; r++) line([r, 0], [r, 8]);
    for (let c = 0; c < 9; c++) line([0, c], [4, c]);
    // Diagonals through the strong points.
    for (let k = -8; k <= 8; k += 2) {
      const a = [], b = [];
      for (let r = 0; r < 5; r++) { const c1 = r + k, c2 = k - r + 4; if (c1 >= 0 && c1 < 9) a.push([r, c1]); if (c2 >= 0 && c2 < 9) b.push([r, c2]); }
      if (a.length > 1) line(a[0], a[a.length - 1]); if (b.length > 1) line(b[0], b[b.length - 1]);
    }
  }), { roughness: 0.55 });
  return TOP + 0.041;
}
const SHOGI_S = 0.072;
// Pentagonal pieces, all one colour: the way a piece points shows whose it is.
const shogiShape = new THREE.Shape(); shogiShape.moveTo(-0.022, -0.026); shogiShape.lineTo(0.022, -0.026); shogiShape.lineTo(0.026, 0.012); shogiShape.lineTo(0, 0.028); shogiShape.lineTo(-0.026, 0.012); shogiShape.closePath();
const shogiGeo = new THREE.ExtrudeGeometry(shogiShape, { depth: 0.01, bevelEnabled: false });
const shogiLabelGeo = new THREE.PlaneGeometry(0.03, 0.03);
const shogiKanji = {};
function shogiFace(ch, red) {
  const key = ch + (red ? 'r' : '');
  return shogiKanji[key] || (shogiKanji[key] = tex(64, 64, (g) => { g.fillStyle = '#ead2a0'; g.fillRect(0, 0, 64, 64); g.fillStyle = red ? '#b0201a' : '#1a1008'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 40px ${W6_CJK}`; g.fillText(ch, 32, 34); }));
}
function shogiPiece(ch, far, red) {
  const wood = new THREE.MeshStandardMaterial({ color: 0xead2a0, roughness: 0.5 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(shogiGeo, wood); body.rotation.x = -Math.PI / 2; g.add(body);
  const label = new THREE.Mesh(shogiLabelGeo, new THREE.MeshStandardMaterial({ map: shogiFace(ch, red), roughness: 0.5 }));
  label.rotation.x = -Math.PI / 2; label.position.set(0, 0.0105, -0.002); g.add(label);
  g.rotation.y = far ? Math.PI : 0; g.userData.mats = [wood, label.material]; g.userData.label = label;
  return g;
}
function buildShogi(group) {
  const S = SHOGI_S, W = 9 * S + 0.05;
  const block = new THREE.Mesh(new THREE.BoxGeometry(W, 0.11, W + 0.04), new THREE.MeshStandardMaterial({ color: 0xc9a060, roughness: 0.5 }));
  block.position.y = TOP + 0.055; group.add(block);
  const px = 1024, sc = px / W;
  topPlane(group, W, W + 0.04, TOP + 0.1105, tex(px, Math.round(px * (W + 0.04) / W), (g, w, h) => {
    woodGrain(g, w, h, '#e0bc7a', '#b08848');
    g.strokeStyle = '#2a1a0a'; g.lineWidth = 3;
    const o = (w - 9 * S * sc) / 2, oy = (h - 9 * S * sc) / 2;
    for (let i = 0; i <= 9; i++) { g.beginPath(); g.moveTo(o + i * S * sc, oy); g.lineTo(o + i * S * sc, oy + 9 * S * sc); g.stroke(); g.beginPath(); g.moveTo(o, oy + i * S * sc); g.lineTo(o + 9 * S * sc, oy + i * S * sc); g.stroke(); }
    g.fillStyle = '#2a1a0a'; for (const [a, b] of [[3, 3], [3, 6], [6, 3], [6, 6]]) { g.beginPath(); g.arc(o + a * S * sc, oy + b * S * sc, 6, 0, TAU); g.fill(); }
  }), { roughness: 0.5 });
  const back = ['香', '桂', '銀', '金', '王', '金', '銀', '桂', '香'], display = [];
  const put = (ch, r, c, far) => { const p = shogiPiece(ch, far); p.position.set((c - 4) * SHOGI_S, TOP + 0.111, (r - 4) * SHOGI_S); group.add(p); display.push(p); };
  back.forEach((ch, c) => { put(ch, 4 + 4, c, false); put(ch === '王' ? '玉' : ch, 0, c, true); });
  put('角', 7, 1, false); put('飛', 7, 7, false); put('飛', 1, 1, true); put('角', 1, 7, true);
  for (let c = 0; c < 9; c++) { put('歩', 6, c, false); put('歩', 2, c, true); }
  group.userData.display = display; // put away while a game is played
  return TOP + 0.111;
}
function buildYut(group) {
  // A cloth board of 29 stations: twenty round the square, nine on the two diagonals.
  const W = 0.62, px = 1024, sc = px / W;
  topPlane(group, W + 0.08, W + 0.08, TOP + 0.003, tex(px, px, (g) => {
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, px, px);
    g.strokeStyle = '#7a2a1c'; g.lineWidth = 10; g.strokeRect(14, 14, px - 28, px - 28);
    const h = W / 2 * sc * 0.86, c = px / 2, P = [];
    for (let k = 0; k < 20; k++) { const side = (k / 5) | 0, t = (k % 5) / 5; const pts = [[h, h], [h, -h], [-h, -h], [-h, h], [h, h]]; const [a, b] = [pts[side], pts[side + 1]]; P.push([c + a[0] + (b[0] - a[0]) * t, c + a[1] + (b[1] - a[1]) * t]); }
    for (const t of [1 / 3, 2 / 3]) for (const [x, y] of [[h, h], [h, -h], [-h, -h], [-h, h]]) P.push([c + x * (1 - t), c + y * (1 - t)]);
    P.push([c, c]);
    g.strokeStyle = 'rgba(90,40,20,.6)'; g.lineWidth = 4;
    g.strokeRect(c - h, c - h, 2 * h, 2 * h);
    g.beginPath(); g.moveTo(c - h, c - h); g.lineTo(c + h, c + h); g.moveTo(c + h, c - h); g.lineTo(c - h, c + h); g.stroke();
    P.forEach(([x, y], k) => { const big = k % 5 === 0 || k === P.length - 1; g.fillStyle = big ? '#7a2a1c' : '#2a3a5a'; g.beginPath(); g.arc(x, y, big ? 26 : 18, 0, TAU); g.fill(); });
  }), { roughness: 0.9 });
  // Four sticks, flat on one side and round on the other.
  const stick = new THREE.CylinderGeometry(0.014, 0.014, 0.16, 14, 1, false, 0, Math.PI);
  const sm = new THREE.MeshStandardMaterial({ color: 0xc89a5a, roughness: 0.6, side: THREE.DoubleSide });
  const R = seeded(57), display = [];
  for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(stick, sm); display.push(st); st.rotation.set(-Math.PI / 2, 0, R() < 0.5 ? 0 : Math.PI); st.rotation.order = 'XZY'; st.rotation.y = (R() - 0.5) * 0.6; st.position.set(0.42 + (R() - 0.5) * 0.06, TOP + 0.01, -0.15 + k * 0.08); group.add(st); }
  // Four pieces each, two of them riding stacked.
  const mats = [new THREE.MeshStandardMaterial({ color: 0xa8322a, roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: 0x2a3a6a, roughness: 0.4 })];
  const pg = new THREE.CylinderGeometry(0.018, 0.02, 0.022, 16);
  [[0, -0.27, 0.27], [0, -0.27, 0.27, 1], [0, 0.0, 0.0], [1, 0.27, -0.27], [1, -0.27, -0.09], [1, -0.4, 0.4]].forEach(([pl, x, z, up]) => { const m = new THREE.Mesh(pg, mats[pl]); m.position.set(x, TOP + 0.014 + (up ? 0.023 : 0), z); group.add(m); display.push(m); });
  group.userData.display = display;
  return TOP + 0.004;
}
// Where each of the 29 stations sits on the cloth (see the drawing above).
const YT_H = 0.301;
function ytPos(st) {
  const C = { x: 0, z: 0 }, corner = k => [{ x: YT_H, z: YT_H }, { x: YT_H, z: -YT_H }, { x: -YT_H, z: -YT_H }, { x: -YT_H, z: YT_H }][k];
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
  if (st < 20) { const side = (st / 5) | 0, t = (st % 5) / 5; return lerp(corner(side), corner((side + 1) % 4), t); }
  if (st === 22) return C;
  if (st === 20 || st === 21) return lerp(corner(1), C, (st - 19) / 3);
  if (st === 23 || st === 24) return lerp(C, corner(3), (st - 22) / 3);
  if (st === 25 || st === 26) return lerp(corner(2), C, (st - 24) / 3);
  return lerp(C, corner(0), (st - 26) / 3); // 27, 28
}
const BAO_DX = 0.098;
function baoPos(pit) { // pit = player*16 + L, as in the rules
  const pl = pit >> 4, inner = (pit & 15) >= 8, c = window.LibrariumRules.bao.col(pit);
  const r = pl === 0 ? (inner ? 2 : 3) : (inner ? 1 : 0);
  return { x: (c - 3.5) * BAO_DX, z: (r - 1.5) * BAO_DX };
}
function buildBao(group) {
  const W = 0.86, D = 0.46;
  const board = new THREE.Mesh(new THREE.BoxGeometry(W, 0.07, D), new THREE.MeshStandardMaterial({ color: 0x6a3e1c, roughness: 0.55 }));
  board.position.y = TOP + 0.035; group.add(board);
  const pw = 1024, ph = Math.round(pw * D / W), sc = pw / W;
  const pit = (x, z) => [pw / 2 + x * sc, ph / 2 + z * sc];
  const PX = c => (c - 3.5) * BAO_DX, PZ = r => (r - 1.5) * BAO_DX;
  topPlane(group, W, D, TOP + 0.0705, tex(pw, ph, (g) => {
    woodGrain(g, pw, ph, '#9a6430', '#5a3416');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
      const [x, y] = pit(PX(c), PZ(r)), house = (r === 1 && c === 4) || (r === 2 && c === 3);
      const gr = g.createRadialGradient(x, y, 4, x, y, 40); gr.addColorStop(0, '#2a1608'); gr.addColorStop(1, '#5a3416');
      g.fillStyle = gr;
      if (house) { g.fillRect(x - 38, y - 38, 76, 76); } else { g.beginPath(); g.arc(x, y, 38, 0, TAU); g.fill(); }
    }
    g.strokeStyle = 'rgba(30,15,5,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, ph / 2); g.lineTo(pw - 16, ph / 2); g.stroke();
  }), { roughness: 0.55 });
  // Click targets for play: a thin dark disc in each pit, which glows when it can be sown.
  const y = TOP + 0.0712, pits = [], discGeo = new THREE.CylinderGeometry(0.031, 0.031, 0.002, 24);
  for (let k = 0; k < 32; k++) {
    const p = baoPos(k), mat = new THREE.MeshStandardMaterial({ color: 0x2a1608, roughness: 0.9, transparent: true, opacity: 0.55 });
    const disc = new THREE.Mesh(discGeo, mat); disc.position.set(p.x, y, p.z); disc.userData.mats = [mat]; group.add(disc); pits.push(disc);
  }
  group.userData.pits = pits;
  // Seeds on display: a few in most pits, a heap in each house. Put away while a game is played.
  const before = group.children.length;
  const seed = new THREE.SphereGeometry(0.009, 8, 6), sm = new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 0.4 });
  const Rn = seeded(1820);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
    const house = (r === 1 && c === 4) || (r === 2 && c === 3), n = house ? 9 : (Rn() * 4) | 0;
    for (let k = 0; k < n; k++) { const s = new THREE.Mesh(seed, sm); s.position.set(PX(c) + (Rn() - 0.5) * 0.04, TOP + 0.064 + (k > 4 ? 0.012 : 0), PZ(r) + (Rn() - 0.5) * 0.04); group.add(s); }
  }
  group.userData.display = group.children.slice(before);
  return y + 0.001;
}

/* --- Finale lectern */
let lectern;
function buildLectern(z) {
  const g = new THREE.Group(); g.position.set(0, 0, z);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.22), MAT.wood); post.position.y = 0.5; g.add(post);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), MAT.wood); foot.position.y = 0.03; g.add(foot);
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.56), MAT.woodDark); top.position.y = 1.08; top.rotation.x = 0.35; g.add(top);
  const pageT = tex(512, 340, (c, w, h) => {
    c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h); speckle(c, w, h, 900, ['#c9b68e', '#fff8e6'], 1.3);
    c.fillStyle = '#e6d6b2'; c.fillRect(w / 2 - 6, 0, 12, h);
    c.fillStyle = '#7a4a10'; c.textAlign = 'center';
    c.font = '40px "Almendra SC", serif'; c.fillText('Librarium', w / 4, 70);
    c.fillStyle = '#3b2a18'; c.font = '20px "Amethysta", serif';
    ['Different fables', 'for different tables'].forEach((t, i) => c.fillText(t, w / 4, 110 + i * 26));
    c.font = '28px "Almendra SC", serif'; c.fillStyle = '#7a4a10';
    ['Calendra', 'Phoenix Farm', 'Royal Threadcount', 'The Great Chase'].forEach((t, i) => c.fillText(t, w * 0.75, 80 + i * 56));
  });
  const page = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.44), [MAT.woodDark, MAT.woodDark, new THREE.MeshLambertMaterial({ map: pageT }), MAT.woodDark, MAT.woodDark, MAT.woodDark]);
  page.position.y = 1.115; page.rotation.x = 0.35; g.add(page);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1.4, 0.8), MAT.hit); hit.position.y = 0.7; g.add(hit); g.userData.hit = hit;
  const sh = contactShadow(1.5, 1.2); sh.position.y = 0.004; g.add(sh);
  scene.add(g); lectern = g;
  spotSources.push({ pos: new THREE.Vector3(0, 1.1, z), lightPos: new THREE.Vector3(0, 3.6, z + 0.9) });
}

/* --- The Games Desk, at the entrance
 * A librarian's counter on the left as you come in, where online rooms are opened and saved games brought
 * back. A notice board hangs behind it with the four steps of playing online; on the counter lie an open
 * register of rooms and a brass bell. It is the 'lobby' stop: clicking it opens its placard, whose button
 * opens the Games Desk panel (23b-online.js). */
let gamesDesk;
function buildGamesDesk() {
  const g = new THREE.Group();
  g.position.set(-3.05, 0, -1.7);
  g.rotation.y = Math.PI / 2; // local +z faces the aisle
  // The counter: a dark case with a lighter top and a plinth's brass plaque on its front.
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 0.62), MAT.woodDark); body.position.y = 0.45; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.05, 0.76), MAT.wood); top.position.set(0, 0.925, 0.03); g.add(top);
  const kick = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.66), MAT.wood); kick.position.y = 0.04; g.add(kick);
  for (const x of [-0.62, 0, 0.62]) { // panelled front
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.02), MAT.wood); p.position.set(x, 0.42, 0.315); g.add(p);
  }
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14), new THREE.MeshStandardMaterial({ map: plaqueTex('Games Desk', 'Play online'), metalness: 0.6, roughness: 0.4 }));
  plaque.position.set(0, 0.78, 0.327); g.add(plaque);
  // The register: two pages, the rooms of the day on the left, a game in progress sketched on the right.
  const regT = tex(512, 320, (c, w, h) => {
    c.fillStyle = '#efe2c4'; c.fillRect(0, 0, w, h); speckle(c, w, h, 700, ['#c9b68e', '#fff8e6'], 1.2);
    c.fillStyle = '#e2d1aa'; c.fillRect(w / 2 - 5, 0, 10, h);
    c.fillStyle = '#7a4a10'; c.textAlign = 'center'; c.font = '30px "Almendra SC", serif'; c.fillText('Rooms', w / 4, 46);
    c.fillStyle = '#3b2a18'; c.font = '19px "Amethysta", serif'; c.textAlign = 'left';
    ['K7MXQ2 · Chess', 'R4TNW8 · Ur', 'HB3ZP6 · Go', 'Q9DLC5 · Gin'].forEach((t, i) => { c.fillText(t, 28, 92 + i * 44); c.fillRect(28, 100 + i * 44, w / 2 - 60, 1); });
    c.strokeStyle = '#5a3b1c'; c.lineWidth = 2; // a little board on the right-hand page
    const x0 = w * 0.58, y0 = 60, s = 26;
    for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(x0, y0 + i * s); c.lineTo(x0 + 8 * s, y0 + i * s); c.stroke(); c.beginPath(); c.moveTo(x0 + i * s, y0); c.lineTo(x0 + i * s, y0 + 8 * s); c.stroke(); }
    for (const [i, j, col] of [[3, 3, '#1b120c'], [4, 4, '#1b120c'], [3, 4, '#f4ead4'], [4, 3, '#f4ead4'], [2, 4, '#1b120c']]) { c.fillStyle = col; c.beginPath(); c.arc(x0 + (i + 0.5) * s, y0 + (j + 0.5) * s, s * 0.38, 0, TAU); c.fill(); c.stroke(); }
  });
  const reg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.36), [MAT.woodDark, MAT.woodDark, new THREE.MeshLambertMaterial({ map: regT }), MAT.woodDark, MAT.woodDark, MAT.woodDark]);
  reg.position.set(-0.3, 0.963, 0.06); reg.rotation.y = 0.12; g.add(reg);
  // The bell: a brass dome on a small foot, and a lamp at the other end.
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.02, 24), MAT.woodDark); bellBase.position.set(0.55, 0.96, 0.12); g.add(bellBase);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 10, 0, TAU, 0, Math.PI / 2), MAT.brass); bell.position.set(0.55, 0.97, 0.12); g.add(bell);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), MAT.brass); knob.position.set(0.55, 1.025, 0.12); g.add(knob);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 10), MAT.brass); lampPost.position.set(0.82, 1.12, -0.18); g.add(lampPost);
  const lampFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 18), MAT.brass); lampFoot.position.set(0.82, 0.965, -0.18); g.add(lampFoot);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.1, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0x3f6b4a, side: THREE.DoubleSide })); shade.position.set(0.82, 1.3, -0.18); g.add(shade);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), new THREE.MeshBasicMaterial({ color: 0xffd68a })); glow.rotation.x = Math.PI / 2; glow.position.set(0.82, 1.252, -0.18); g.add(glow);
  // The notice board, hung on the shelves behind: how to play online, in four steps.
  const boardT = tex(768, 512, (c, w, h) => {
    c.fillStyle = '#e9dcbc'; c.fillRect(0, 0, w, h); speckle(c, w, h, 1400, ['#c4ad80', '#fbf2dc'], 1.4);
    c.strokeStyle = '#7a4a10'; c.lineWidth = 3; c.strokeRect(22, 22, w - 44, h - 44);
    c.textAlign = 'center'; c.fillStyle = '#7a4a10'; c.font = '56px "Almendra SC", serif'; c.fillText('Play Online', w / 2, 96);
    c.fillStyle = '#3b2a18'; c.font = '22px "Amethysta", serif'; c.fillText('with a friend on another phone or computer', w / 2, 132);
    c.textAlign = 'left';
    [['I', 'Open a room at this desk'], ['II', 'Send your friend its code or link'], ['III', 'Suggest a game, or accept one'], ['IV', 'Save to a file, and carry on later']].forEach(([n, t], i) => {
      const y = 208 + i * 72;
      c.fillStyle = '#7a4a10'; c.font = '34px "Almendra SC", serif'; c.fillText(n, 92, y);
      c.fillStyle = '#2b1a0c'; c.font = '30px "Amethysta", serif'; c.fillText(t, 176, y);
    });
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.1, 0.05), MAT.woodDark); frame.position.set(0, 1.82, -1.56); g.add(frame);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshLambertMaterial({ map: boardT })); board.position.set(0, 1.82, -1.53); g.add(board);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 0.9), MAT.hit); hit.position.y = 0.75; g.add(hit); g.userData.hit = hit;
  const sh = contactShadow(2.8, 1.6); sh.position.y = 0.004; g.add(sh);
  scene.add(g); g.updateMatrixWorld(true); gamesDesk = g;
  spotSources.push({ pos: g.localToWorld(V3(0, 0.95, 0)), lightPos: g.localToWorld(V3(0, 3.6, 1.0)) });
  return g;
}
/* ---------------------------------------------------------- exhibit data */
// Stops that are places in the hall rather than exhibits: the entrance, the Games Desk, each wing's arch and the
// lectern at the end. They carry no passport stamp and are not listed among the exhibits.
const isExhibit = s => s.id !== 'hall' && s.id !== 'lobby' && s.id !== 'next' && !/^wing\d$/.test(s.id);
const STOPS = [
  { id: 'hall', wing: 1, title: 'The Dawn of Play', short: 'Welcome', date: 'Wing I', rail: 'Entrance',
    eyebrow: 'Wing I · Librarium Archives', status: null, begin: 'senet',
    body: [
      'Long before anyone wrote rules down, people were already sitting across a board from each other, moving pieces and trusting their luck. This wing gathers the oldest board games we know of, from the Nile valley to the city of Ur.',
      'Four tables are ready to play: Senet, the Royal Game of Ur, Hounds and Jackals, and Hazard at the first dice. Walk up to a plinth, read its story, and take a seat at the table. Where the old rules are lost, the placard says what we play instead, or shows the game as it was found. Beyond the arch, Wing II turns from luck to strategy.'
    ],
    facts: [['Look', 'Drag the view'], ['Walk', 'WASD or arrow keys'], ['Visit', 'Click an exhibit or use the timeline']],
  },
  { id: 'lobby', wing: 1, title: 'The Games Desk', short: 'Games Desk', date: 'Play online', rail: 'Games Desk', desk: true,
    eyebrow: 'Entrance · Online play and saved games', status: null,
    body: [
      'Play any table but Patience with friends on their own phones or computers. A room opened here is for two: one of you opens it and sends the other its six-letter code, or a link. For three or more people, open a room at the table itself, with Online in its Opponent row. Once you are both in a room here, either of you suggests a game, with its size and rules, and the other accepts or declines. Whoever suggests a game moves first, and when it ends, either of you suggests the next.',
      'The game is kept on the Archives\' server, which throws the dice and deals the cards, so neither of you ever sees the other\'s hand. If a connection drops, the player comes back to the same seat.',
      'Any game can be saved to a file with the table\'s Save button: an online game, a game against the Scribe, or a game played at one screen with a friend. Bring the file back here, or to the Games Desk button at the top of the screen, to carry on. An online game\'s file is sealed, so only the server can read it and the hidden cards stay hidden. Your friend accepts it before the game goes on.'
    ],
    facts: [['Open', 'A room, then send the code'], ['Suggest', 'Either player picks the game'], ['Save', 'To a file, from the table'], ['Carry on', 'Bring the file back here']],
  },
  { id: 'senet', wing: 1, title: 'Senet', date: 'c. 3100 BCE', rail: 'Senet',
    eyebrow: 'Egypt · Early Dynastic period', status: ['recon', 'Rules reconstructed'], game: 'senet',
    body: [
      'Pieces of what may be Senet boards turn up in First Dynasty burials around 3100 BCE, and the first unmistakable painting of the game appears in the tomb of Hesy-Re, about 2620 BCE. It is one of the oldest board games we know by name.',
      'The board has 30 squares, called houses, in three rows of ten. Players threw four flat sticks instead of dice. Over the centuries the game took on religious meaning: its name means "passing", and by the New Kingdom a match stood for the soul\'s journey through the underworld. Tutankhamun was buried with several sets.',
      'No rulebook survives. We play a popular modern reconstruction that follows Timothy Kendall\'s, first published in 1978 and revised since.'
    ],
    facts: [['Board', '30 houses, 3 rows of 10'], ['Pieces', '5 each, spools and cones'], ['Moves', '4 throw sticks, 1 to 5'], ['Goal', 'Bear every piece off the board']],
    build: buildSenetBoard },
  { id: 'mehen', wing: 1, title: 'Mehen', date: 'c. 3100–2300 BCE', rail: 'Mehen',
    eyebrow: 'Egypt · Early Dynastic to Old Kingdom', status: ['lost', 'Rules lost'],
    body: [
      'The Mehen board is a snake coiled around itself, with its head at the center and its tail at the rim. It shares its name with a serpent god who wrapped around the sun god Ra to protect him on his night journey.',
      'Up to six players moved small lion figures and marbles along the coils. The game faded after the Old Kingdom, and no text explains how it worked. Scholars have suggested the lions raced toward the snake\'s head, but every version played today is a guess.'
    ],
    facts: [['Board', 'Coiled serpent, segmented'], ['Pieces', 'Lions and marbles'], ['Players', 'Up to six'], ['Rules', 'Unknown']],
    build: buildMehen },
  { id: 'basur', wing: 1, title: 'The Başur Höyük Pieces', short: 'Başur Höyük Pieces', date: 'c. 3000 BCE', rail: 'Başur Höyük',
    eyebrow: 'Southeast Turkey · Early Bronze Age', status: ['lost', 'Game unknown'],
    note: 'On display. No board survives to play on.',
    body: [
      'In 2013, archaeologists excavating a Bronze Age burial mound at Başur Höyük found a set of small carved and painted stones: pyramids, round tokens and little animal figures. At around 5,000 years old, they are often called the oldest gaming pieces yet found.',
      'Nobody knows the game they belonged to. Their different shapes and colors may have marked opposing sides or kept score. They are a reminder that the oldest boards we know are only the ones that happened to survive.'
    ],
    facts: [['Found', '2013, in a burial mound'], ['Pieces', 'Pyramids, tokens, animals'], ['Board', 'None survives']],
    build: buildTokens },
  { id: 'ur', wing: 1, title: 'The Royal Game of Ur', short: 'Royal Game of Ur', date: 'c. 2600–2400 BCE', rail: 'Royal Game of Ur',
    eyebrow: 'Mesopotamia · Sumer', status: ['known', 'Rules survive in writing'], game: 'ur',
    body: [
      'Sir Leonard Woolley found five of these boards while excavating the Royal Cemetery at Ur between 1922 and 1934. The finest are inlaid with shell, red limestone and lapis lazuli. The game, also called Twenty Squares, spread across the ancient Near East, and more than a hundred boards have been found since.',
      'It is the oldest board game whose rules survive in writing. A Babylonian scribe, Itti-Marduk-balāṭu, copied them onto a clay tablet around 177 BCE, and British Museum curator Irving Finkel translated it in the early 1980s. The game outlived its empires: Jewish families in Kochi, India, played a descendant until the 1950s.',
      'We play Finkel\'s widely used reconstruction.'
    ],
    facts: [['Board', '20 squares, 5 rosettes'], ['Pieces', '7 each'], ['Moves', '4 four-sided dice, 0 to 4'], ['Goal', 'Race every piece home']],
    build: buildUrBoard },
  { id: 'dice', wing: 1, title: 'The First Dice', short: 'The First Dice', date: 'c. 2800–1900 BCE', rail: 'The First Dice',
    eyebrow: 'Iran and the Indus Valley', status: ['known', 'Still rolled today'], game: 'hazard',
    note: 'The dice are new, made in the old manner. No rules survive for the Bronze Age games, so this table plays Hazard, the medieval dice game Chaucer knew, as it was written down in the 1700s.',
    body: [
      'Cubic dice are nearly as old as board games. Possibly the oldest yet found come from the Burnt City, Shahr-e Sukhteh in eastern Iran, buried with a set for a race game that has been dated to between 2800 and 2500 BCE.',
      'Graves at Mohenjo-daro in the Indus Valley held terracotta dice from 2500 to 1900 BCE. Most were numbered one opposite two, three opposite four and five opposite six, but on at least one the opposite faces add up to seven, as they do on dice today. Players elsewhere threw other things: Senet\'s sticks and Ur\'s four-sided pyramids are on the tables in this wing.',
      'The table here plays Hazard, a two-dice game named in Chaucer\'s Canterbury Tales in the 14th century. Its rules were set down in Hoyle\'s Games by 1790, and a simplified form of it became American craps.'
    ],
    facts: [['Oldest', 'Burnt City, Iran, c. 2800–2500 BCE'], ['Indus', 'Mohenjo-daro, 2500–1900 BCE'], ['Faces', 'Mostly 1–2, 3–4, 5–6 opposite; at least one adds to seven']],
    build: buildDice },
  { id: 'hounds', wing: 1, title: 'Hounds and Jackals', date: 'c. 2000 BCE', rail: 'Hounds and Jackals',
    eyebrow: 'Egypt · Middle Kingdom', status: ['recon', 'Modern reconstruction'], game: 'hounds',
    note: 'The ancient rules are lost. This table plays a modern reconstruction: Howard Carter\'s, of 1912.',
    body: [
      'Howard Carter, later famous for Tutankhamun\'s tomb, found a complete set of this game in a Theban tomb in 1910. It is now at the Metropolitan Museum of Art in New York. Ten slender pins fit its holes: five topped with hound heads and five with jackals.',
      'The board has 58 holes in two tracks, which is why archaeologists also call it 58 Holes. Boards like it turn up from Egypt to Mesopotamia, Anatolia and the Levant. The larger hole near the top looks like the finish, but the rules themselves are lost.',
      'The table plays a modern reconstruction, not the ancient rules. It follows the route Carter himself proposed in 1912, which most scholars still think the likeliest: each side races up its own track to the goal, the lines joining holes 6 and 20, and 8 and 10, send a pin back, and the holes marked "good" give another throw. The stick dice are our choice.'
    ],
    facts: [['Board', '58 holes, palm tree inlay'], ['Pieces', '5 hounds, 5 jackals'], ['Spread', 'Egypt to Anatolia'], ['Rules', 'Lost; modern reconstruction (Carter, 1912)']],
    build: buildHounds },

  { id: 'wing2', wing: 2, title: 'Strategy Takes the Table', short: 'Wing II', date: 'c. 500 BCE – 1000 CE', rail: 'Wing II',
    eyebrow: 'Wing II · Librarium Archives', status: null, begin: 'go',
    body: [
      'The games in the first wing were races, and the dice or sticks had the final word. Here the luck drains away. These are games of position, where you win by surrounding, trapping or outthinking the person across from you.',
      'Nine tables are open: Go on a small board; the Roman games Ludus latrunculorum and Duodecim scripta, both modern reconstructions; Patolli from Mesoamerica, also reconstructed; Nine Men\'s Morris; the mancala game Oware; Alquerque; and two games of the tafl family, the Irish Brandubh and the Norse Hnefatafl. Petteia and Liubo are on display. The Scribe is waiting at each table.'
    ],
    facts: [['Tables', 'Go, Latrunculi, Duodecim scripta, Patolli, Morris, Oware, Alquerque, Brandubh, Hnefatafl'], ['Display', 'Petteia, Liubo']],
  },
  { id: 'petteia', wing: 2, title: 'Petteia', date: 'by 443 BCE', rail: 'Petteia',
    eyebrow: 'Classical Greece', status: ['recon', 'Rules mostly lost'],
    note: 'On display. The 8 × 8 slab is our guess: no petteia board has been securely identified.',
    body: [
      'Petteia, "pebbles", was the board game of classical Greece. The comic poet Cratinus mentions it in 443 or 442 BCE, and Plato and Aristotle both use it to make a point. The board, Julius Pollux wrote much later, was called the polis, the city, and the pieces were called dogs.',
      'Each player had pieces of one colour, and a piece was captured by enclosing it between two enemies, so the art was never to leave a piece alone. Beyond that, the size of the board, the opening position and most of the rules are lost. The Roman game of soldiers, further down this wing, may descend from it.'
    ],
    facts: [['Board', 'The polis, or city'], ['Capture', 'Enclose a piece between two'], ['Rules', 'Mostly lost']],
    build: buildPetteia },
  { id: 'liubo', wing: 2, title: 'Liubo', date: 'by the 4th century BCE', rail: 'Liubo',
    eyebrow: 'China · Warring States to Han', status: ['lost', 'Rules lost'],
    note: 'On display. The board, pieces and sticks are new, after the Mawangdui set.',
    body: [
      'Liubo, "six sticks", was the great board game of Han dynasty China, played by emperors and buried with nobles. The oldest boards come from a 4th-century BCE tomb at Pingshan in Hebei, and a complete set in a lacquer box was found in 1973 in a 2nd-century BCE tomb at Mawangdui.',
      'Each player had six pieces, moved by throws of six sticks, and a piece that reached a certain place was stood on end and became an "owl". The board\'s T, L and V marks also appear on bronze mirrors of the time. After the Han the game faded, perhaps losing out to weiqi, and by the 14th century no one knew how to play it. More than a thousand bamboo slips with its rules from the tomb of the Marquis of Haihun, opened in 2015, were reported in 2019; until they are fully read, every modern version is a reconstruction.'
    ],
    facts: [['Pieces', 'Six a side'], ['Moves', 'Six throwing sticks'], ['Rules', 'Lost; reconstructions only']],
    build: buildLiubo },
  { id: 'go', wing: 2, title: 'Weiqi (Go)', date: 'by the 4th century BCE', rail: 'Weiqi (Go)',
    eyebrow: 'China · Zhou dynasty to Han', status: ['known', 'Still played today'],
    game: 'go',
    body: [
      'Weiqi, known in the West by its Japanese name Go, is the oldest board game still played in much the same form. The Zuo Zhuan, a history compiled around the 4th century BCE, mentions it in a story set in 548 BCE, and both Confucius\'s Analects and the book of Mencius refer to it. Legend credits the sage-emperor Yao with inventing it to teach his son discipline.',
      'The oldest complete board, carved in stone during the Eastern Han dynasty (25–220 CE) and found in Hebei province in 1954, has a 17 × 17 grid like this one. The 19 × 19 board was standard by the Tang dynasty. Go reached Korea and Japan by the 7th century, and it became one of the four arts expected of a cultivated scholar, alongside calligraphy, painting and the zither-like guqin.',
      'At this table you play on the 9 × 9 board used today for quick games and teaching, with modern Chinese scoring. The Scribe plays Go differently from the other games: before each move it plays thousands of quick random games from the position and picks the move that wins most often.'
    ],
    facts: [['Board', '17 × 17 on display; 9 × 9 at the table'], ['Pieces', 'Black and white stones'], ['Goal', 'Surround more territory']],
    build: buildGo },
  { id: 'latrunculi', wing: 2, title: 'Ludus Latrunculorum', date: 'by the 1st century BCE', rail: 'Latrunculi',
    eyebrow: 'Rome · Late Republic to Empire', status: ['recon', 'Modern reconstruction'], game: 'latrunculi',
    note: 'The full Roman rules are lost. This table plays a modern reconstruction: the "Piso" rules of the Locus Ludi project.',
    body: [
      'The "game of soldiers", or of brigands, was Rome\'s war game. The scholar Varro mentions it in the 1st century BCE, Ovid alludes to it, and a 1st-century CE poem, the Laus Pisonis, praises a player commanding an army of glass pieces.',
      'Boards scratched into stone turn up wherever the legions went. Sixteen have been found at the fort of Vindolanda on Hadrian\'s Wall alone, and sizes vary from 7 × 8 to 9 × 10 squares. A piece seems to have been captured by trapping it between two enemies, but how pieces moved is still debated, and every modern version is a reconstruction.',
      'The table plays one such modern reconstruction, not a rulebook from Rome: the "Piso" rules of Locus Ludi, a research project on ancient games at the University of Fribourg. Counters are placed one at a time on the empty board, as the Laus Pisonis suggests, then step one square at a time, and a counter trapped between two enemies is taken.'
    ],
    facts: [['Board', '7 × 8 to 9 × 10 (8 × 8 here)'], ['Pieces', 'Glass counters, 20 a side here'], ['Capture', 'Trap between two'], ['Rules', 'Lost; modern reconstruction (Locus Ludi)']],
    build: buildLatrunculi },
  { id: 'xii', wing: 2, title: 'Ludus Duodecim Scriptorum', short: 'Duodecim Scripta (Twelve Lines)', date: '1st century BCE onward', rail: 'Twelve Lines',
    eyebrow: 'Roman Empire', status: ['recon', 'Modern reconstruction'], game: 'xii',
    note: 'No Roman account of the rules survives. This table plays a modern reconstruction, after the basics worked out by Roland Austin and H. J. R. Murray, in the version the J. Paul Getty Museum gives.',
    body: [
      'The game of twelve lines, ludus duodecim scriptorum, was played on boards of three rows of twelve, each row split in half. Ovid mentions it in his Art of Love, early in the 1st century CE, and boards survive across the Empire from Egypt to Britain, many from army camps.',
      'Many boards spell out six six-letter words instead of plain marks. The one on this table reads LEVATE DALOCV, LVDERE NESCIS, IDIOTA RECEDE: "Get up, make way! You don\'t know how to play: fool, go away!"',
      'Fifteen pieces a side and three dice raced around the board. The game is the ancestor of tabula, and so of backgammon, but how it was played was never written down.'
    ],
    facts: [['Board', 'Three rows of twelve'], ['Pieces', '15 each, three dice'], ['Mentioned', 'Ovid, Art of Love'], ['Descendant', 'Tabula, then backgammon']],
    build: buildXii },
  { id: 'patolli', wing: 2, title: 'Patolli', date: 'by c. 300 CE', rail: 'Patolli',
    eyebrow: 'Mesoamerica', status: ['recon', 'Modern reconstruction'], game: 'patolli',
    note: 'Only parts of the rules were written down. This table plays a modern reconstruction.',
    body: [
      'Patolli was played across Mesoamerica for more than a thousand years: by the Maya from around 300 CE, and later by the Toltecs and the Aztecs. Its track of 52 houses ran in an X across a reed mat, and each player raced six markers by throwing black beans marked on one side.',
      'It was a gambler\'s game. Players staked blankets, precious stones, gold and food, and sometimes their homes or their freedom. The Dominican friar Diego Durán, writing in the 16th century, described players who carried the mat under an arm the way gamblers of his day carried cards. Moctezuma liked to watch his nobles play; the Spanish suppressed the game.',
      'Durán and others recorded the mat, the beans, the markers and the stakes, but not a full set of rules. The table plays a modern reconstruction built on those accounts, the version most often given today: a 1 to enter, captures only in the centre, a treasure paid on the dark houses and another throw on the red tips. The mat, beans and stones are new.'
    ],
    facts: [['Track', '52 houses in an X'], ['Moves', 'Five beans, marked on one side'], ['Markers', 'Six a side'], ['Rules', 'Partly recorded; modern reconstruction']],
    build: buildPatolli },
  { id: 'morris', wing: 2, title: "Nine Men's Morris", date: 'Roman era onward', rail: "Nine Men's Morris",
    eyebrow: 'The Roman world to medieval Europe', status: ['known', 'Rules survive in tradition'], game: 'morris',
    body: [
      'Boards for Nine Men\'s Morris and its smaller cousin, Three Men\'s Morris, are cut into stone across the Roman world. Carvings at the temple of Kurna in Egypt are often dated to about 1400 BCE, but boards scratched into old buildings are notoriously hard to date and may be far younger.',
      'Under names like merels, mill and Mühle, the game became a European favorite. Alfonso X of Castile pictured it in his Book of Games in the 1280s, monks carved boards into the cloister benches of English cathedrals, villagers cut them into the turf of village greens, and Shakespeare mentions a flooded morris board in A Midsummer Night\'s Dream.'
    ],
    facts: [['Board', '24 points on three squares'], ['Pieces', '9 each'], ['Mill', 'Three in a row takes a piece'], ['Win', 'Leave the Scribe two pieces or no moves']],
    build: buildMorrisBoard },
  { id: 'oware', wing: 2, title: 'Mancala (Oware)', date: 'c. 6th–7th century CE', rail: 'Oware',
    eyebrow: 'Africa · Aksum to the Akan', status: ['known', 'Rules survive in tradition'], game: 'oware',
    body: [
      'Mancala is a family of hundreds of games played by sowing seeds around rows of pits. The oldest securely dated evidence comes from the Kingdom of Aksum, in today\'s Ethiopia and Eritrea, where rows of pits were cut into rock and shaped in pottery in the 6th and 7th centuries CE. Hollows in far older stone slabs in Jordan may be boards too, but that is debated.',
      'The name comes from the Arabic naqala, "to move". Traders carried the game across the Islamic world and the Indian Ocean, and enslaved West Africans carried it to the Caribbean and the Americas. Our table plays Oware, the game of the Akan peoples of Ghana and Côte d\'Ivoire, with two rows of six pits and 48 seeds.'
    ],
    facts: [['Board', '2 rows of 6 pits'], ['Pieces', '48 seeds'], ['Capture', 'Make 2 or 3 in a Scribe pit'], ['Win', 'Capture 25 seeds']],
    build: buildOwareBoard },
  { id: 'alquerque', wing: 2, title: 'Alquerque', date: 'by the 10th century CE', rail: 'Alquerque',
    eyebrow: 'The Islamic world and Spain', status: ['recon', 'Rules reconstructed'], game: 'alquerque',
    body: [
      'Alquerque, from the Arabic al-qirkat, is first named late in the 10th century, in Abu al-Faraj al-Isfahani\'s Book of Songs, which does not bother to give the rules: everyone knew them. The game crossed into Spain, and in 1283 Alfonso X of Castile had it described in his Book of Games.',
      'Its board of lines and diagonals, with twelve pieces a side that capture by jumping, made it the parent of draughts, which moved the idea onto a chessboard, and of the Malagasy game fanorona. Alfonso\'s book leaves gaps, so the rules played here are R. C. Bell\'s widely used reconstruction.'
    ],
    facts: [['Board', '5 × 5 points, with diagonals'], ['Pieces', '12 a side'], ['Descendants', 'Draughts, fanorona']],
    build: buildAlquerque },
  { id: 'brandubh', wing: 2, title: 'Brandubh', date: 'c. 900–1000 CE', rail: 'Brandubh',
    eyebrow: 'Ireland · Early Middle Ages', status: ['recon', 'Rules reconstructed'], game: 'brandubh',
    body: [
      'Brandubh, usually translated "black raven", was the Irish member of the tafl family: Norse and Celtic games in which a king tries to escape while a larger army closes in. Irish poems describe it played with five pieces against eight, one of the five being a chief.',
      'The most famous board was found in 1932 at the Ballinderry crannog in County Westmeath, a lake dwelling lived in from the late 9th to the 11th century. It is carved from yew, has 49 peg holes and carved heads for handles, and may have been made in Viking Dublin. No rules survive. Ours follow modern reconstructions built from the poems, the 7 × 7 boards and Linnaeus\'s 1732 notes on the related Sámi game tablut.',
      'Librarium\'s own Calendra comes from the same Celtic world.'
    ],
    facts: [['Board', '7 × 7, a throne and four corners'], ['Pieces', 'King and 4 defenders vs 8'], ['You play', 'The king\'s side'], ['Win', 'Bring the king to a corner']],
    build: buildBrandubhBoard },
  { id: 'hnefatafl', wing: 2, title: 'Hnefatafl', date: 'c. 400 – 1200 CE', rail: 'Hnefatafl',
    eyebrow: 'Scandinavia · the Viking Age', status: ['recon', 'Rules reconstructed'], game: 'hnefatafl',
    body: [
      'Tafl means "table", and for a long time that was all the game needed to be called. When chess and other board games reached the north, it became hnefatafl, the king\'s table, to tell it apart from skáktafl, chess. Its pieces turn up across the Viking world: 24 walrus-ivory men and a whalebone king in a 10th-century grave at Baldursheimur in Iceland, bone pieces at Birka in Sweden, and part of an 11 × 11 board from the early 12th century at Trondheim in Norway.',
      'The sagas mention the game often, but they were written down long after the Viking Age, and nobody recorded its rules before chess pushed it aside. What you play here is a modern reconstruction: the Copenhagen rules, worked out in 2012 by Aage Nielsen, Adam Bartley and Tim Millar from the Fetlar rules of 2007. We leave out two of their finer points, the shieldwall capture and the exit fort, and call a very long game a draw.'
    ],
    facts: [['Board', '11 × 11, a throne and four corners'], ['Pieces', 'King and 12 defenders vs 24'], ['You play', 'The king\'s side'], ['Rules', 'Copenhagen (2012), simplified']],
    build: buildHnefatafl },
  { id: 'wing3', wing: 3, title: 'Kings, Cards and Courts', short: 'Wing III', date: 'c. 480 – 1450 CE', rail: 'Wing III',
    eyebrow: 'Wing III · Librarium Archives', status: null, begin: 'tables',
    body: [
      'Board games became courtly pastimes. In this wing chess travels from India through Persia to the far North, the dice games of Rome and Persia settle into tables, and paper cards arrive from the East and change how Europe plays.',
      'All twelve tables are open: Tables, the family of games that became backgammon; Chaturanga, in a modern reconstruction; Shatranj, the chess of the caliphs\' courts; Xiangqi, the chess of China; Chaturaji, chess for four with dice; Rithmomachia, the scholars\' battle of numbers, also reconstructed; medieval chess on the Lewis chessmen; Courier chess, on twelve files; Four Seasons chess, from Alfonso X\'s Book of Games; Piquet, at the playing cards; Karnöffel, the oldest card game whose rules we can piece together; and a game of tarocchi, the card game that tarot was made for.'
    ],
    facts: [['Tables', 'Tables, Chaturanga, Shatranj, Xiangqi, Chaturaji, Rithmomachia, medieval chess, Courier chess, Four Seasons chess, Piquet, Karnöffel, Tarocchi']],
  },
  { id: 'tables', wing: 3, title: 'Tables', short: 'Tables (Backgammon)', date: 'c. 480 CE onward', rail: 'Tables',
    eyebrow: 'Rome, Persia and medieval Europe', status: ['known', 'Rules survive in modern backgammon'], game: 'tables',
    body: [
      'Tables is the family of games that backgammon belongs to. The Byzantine poet Agathias recorded a disastrous throw by the emperor Zeno, who reigned from 474 to 491, in a game of tabula: 24 points, 15 pieces a side and three dice. It descended from the Roman game of twelve lines. In Persia a close relative, nard, appears between the 3rd and 6th centuries, and one legend credits it to a vizier of Khosrow I.',
      'Medieval Europe played tables everywhere. Louis IX banned it from his court in 1254, Alfonso X\'s Book of Games of 1283 describes several versions, and the name backgammon first appears in English in 1647. The doubling cube is a 1920s addition from New York.',
      'We play modern backgammon, without the cube.'
    ],
    facts: [['Board', '24 points in four quarters'], ['Pieces', '15 each'], ['Moves', 'Two dice, doubles count twice'], ['Goal', 'Bear all fifteen off']],
    build: buildTablesBoard },
  { id: 'chaturanga', wing: 3, title: 'Chaturanga', date: 'by c. 600 CE', rail: 'Chaturanga',
    eyebrow: 'India · Gupta period', status: ['recon', 'Modern reconstruction'], game: 'chaturanga',
    note: 'No rules survive from chaturanga\'s own time. This table plays a modern reconstruction, after H. J. R. Murray: shatranj\'s rules with the Sanskrit pieces, the elephant leaping two squares diagonally.',
    body: [
      'Chaturanga means "four limbs", the four arms of an ancient Indian army: elephants, chariots, cavalry and infantry. It is the oldest known ancestor of chess. The earliest clear references come from north India in the 6th century CE, and the name itself appears in Banabhatta\'s Harsha Charita, written around 625.',
      'It was played on the ashtapada, an uncheckered 8 × 8 board whose marked squares may come from an older race game. The raja, the ratha (chariot) and the ashva (horse) moved like today\'s king, rook and knight, and the mantri stepped one square diagonally. How the gaja, the elephant, moved is still uncertain.'
    ],
    facts: [['Board', '8 × 8 ashtapada'], ['Pieces', 'Raja, mantri, gaja, ashva, ratha, padati'], ['Goal', 'Checkmate, or leave the king bare']],
    build: buildChaturanga },
  { id: 'shatranj', wing: 3, title: 'Shatranj', date: 'c. 600–1200 CE', rail: 'Shatranj',
    eyebrow: 'Persia and the Islamic world', status: ['known', 'Rules survive in writing'], game: 'shatranj',
    body: [
      'Chaturanga reached Sasanian Persia as chatrang, and after the Islamic conquest it became shatranj, the chess of the caliphs\' courts. Masters such as al-Adli and as-Suli wrote about openings and endgames in the 9th and 10th centuries, ranked players into classes, and composed mansubat: chess problems built from chains of checks.',
      'The pieces were slower than ours. The firzan, ancestor of the queen, stepped a single square diagonally, and the alfil, ancestor of the bishop, hopped two. Through Muslim Spain and Sicily the game reached Europe in the 10th century, where, one explanation goes, the elephant\'s tusks were read as a bishop\'s mitre.'
    ],
    facts: [['Board', '8 × 8, unchequered'], ['Firzan', 'One square diagonally'], ['Alfil', 'Jumps two diagonally'], ['Win', 'Checkmate, stalemate or a bare king']],
    build: buildShatranjBoard },
  { id: 'xiangqi', wing: 3, title: 'Xiangqi', short: 'Xiangqi (Chinese Chess)', date: 'c. 800 CE', rail: 'Xiangqi',
    eyebrow: 'China · Tang to Song', status: ['known', 'Still played today'], game: 'xiangqi',
    body: [
      'Xiangqi, the "elephant game" or Chinese chess, is still played by millions. The earliest description of its rules is in a Tang dynasty story collection, the Xuanguai lu of Niu Sengru (779–847), and by the Southern Song dynasty (1127–1279) the game was the same as it is today.',
      'Most historians think it grew, like shatranj, from the Indian chaturanga; some Chinese historians argue that it began in China and spread west. Its pieces are discs that stand on the points, not in the squares. A river divides the board, elephants may not cross it, the general never leaves his palace, and the cannon, which leaps to capture, has no counterpart in chess.'
    ],
    facts: [['Board', '9 × 10 points, split by a river'], ['Pieces', '16 a side'], ['Win', 'Checkmate, or leave the other side no move']],
    build: buildXiangqi },
  { id: 'chaturaji', wing: 3, title: 'Chaturaji', short: 'Chaturaji (Chess for Four)', date: 'described c. 1030 CE', rail: 'Chaturaji',
    eyebrow: 'India · recorded by al-Biruni', status: ['recon', 'Partly reconstructed'], game: 'chaturaji',
    body: [
      'Chaturaji, "four kings", was chess for four players, played with dice. The scholar al-Biruni, who came to India with the armies of Mahmud of Ghazni, described it in his book on India of about 1030: four small armies in the corners of one board, a throw of the dice deciding which kind of piece may move, and stakes paid for every piece taken.',
      'The Bengali scholar Raghunandana described it again around 1500, and a version without dice was still played in parts of India in the 19th century. Hiram Cox in 1801 and Duncan Forbes in 1860 argued that it was older than two-handed chaturanga and the true ancestor of chess. Chess historians since H. J. R. Murray have rejected that idea.',
      'We play al-Biruni\'s game as Murray read it, each army for itself, with ordinary cubic dice. Accounts differ on the dice (Murray thought the first were long four-sided ones), on whether opposite players were partners, and on the rule of the throne, so the table leaves those out.'
    ],
    facts: [['Board', '8 × 8, four armies of eight'], ['Dice', '1 or 5 king or pawn · 2 boat · 3 horse · 4 or 6 elephant'], ['Scores', 'King 5, elephant 4, horse 3, boat 2, pawn 1'], ['Goal', 'Take all three kings']],
    build: buildChaturaji },
  { id: 'rithmo', wing: 3, title: 'Rithmomachia', short: 'Rithmomachia (The Philosophers\' Game)', date: 'c. 1030 CE', rail: 'Rithmomachia',
    eyebrow: 'Southern Germany · monastery schools', status: ['recon', 'Modern reconstruction'], game: 'rithmo',
    note: 'Its rules were never standardised. This table plays a modern reconstruction: Claude de Boissière\'s array and moves of 1556, with the four classic captures.',
    body: [
      'Rithmomachia, "the battle of numbers", was a game for scholars. The first written evidence dates from around 1030, when a monk named Asilo, probably the later Bishop Adalbero of Würzburg, devised it to illustrate the number theory of Boethius\' De institutione arithmetica, the standard arithmetic textbook of the day.',
      'It spread through the schools and monasteries of southern Germany and France. Roger Bacon recommended it to his students, and Thomas More let the citizens of his Utopia play it. Printed books on it appeared in the 16th century, but the rules were never settled, and it faded in the 17th century along with Boethian arithmetic.',
      'Every piece carries a number drawn from Boethius\' ratios. The Evens and the Odds each field rounds, triangles, squares and a pyramid whose value is the sum of a stack of square numbers.'
    ],
    facts: [['Board', '8 × 16'], ['Pieces', '24 a side, each with a number'], ['First record', 'c. 1030, Asilo of Würzburg'], ['Rules', 'Never standardised']],
    build: buildRithmo },
  { id: 'lewis', wing: 3, title: 'The Lewis Chessmen', short: 'Lewis Chessmen', date: 'c. 1150–1200 CE', rail: 'Lewis Chessmen',
    eyebrow: 'Norway and the Hebrides · 12th century', status: ['recon', 'Modern reconstruction'], game: 'lewischess',
    note: 'The figures are our own simplified carvings, not copies. The table plays a modern reconstruction of chess as Europe played it around 1200, after H. J. R. Murray: shatranj\'s moves under European names.',
    body: [
      'Around 1831 a hoard of more than ninety game pieces came to light on the Isle of Lewis in the Outer Hebrides. Most are carved from walrus ivory and a few from whale teeth, probably in Trondheim, Norway, in the later 12th century. The British Museum holds 82 of them and National Museums Scotland 11.',
      'They show chess as medieval Europe played it: kings and queens on thrones, bishops in mitres, knights on ponies, and warders standing in for rooks. Four warders bite the tops of their shields like the berserkers of the Norse sagas. The hoard also held fourteen tablemen, mostly plain discs, for playing tables, and a buckle, perhaps from the bag that carried them.'
    ],
    facts: [['Found', 'Isle of Lewis, about 1831'], ['Material', 'Walrus ivory, whale tooth'], ['Pieces', '79 chessmen, 14 tables discs'], ['Held', 'British Museum, National Museums Scotland']],
    build: buildLewis },
  { id: 'courier', wing: 3, title: 'Courier Chess', short: 'Courier Chess', date: 'by 1202 CE', rail: 'Courier Chess',
    eyebrow: 'Germany · from Wigalois to Ströbeck', status: ['known', 'Rules in print, 1616'], game: 'courier',
    body: [
      'Courier chess is a German chess on a board of twelve files. The poet Wirnt von Gravenberg mentioned it in his romance Wigalois, written around 1202–1205, and expected his readers to know it. Its namesake, the courier, ran any distance diagonally, centuries before the bishop could; after about 1475 that power passed to the bishop of ordinary chess.',
      'Beside the king stand a sage who moves like a king without being one, and a schleich, a fool or jester, who steps one square straight. The old queen and bishop keep their short medieval moves. In the early 1500s Lucas van Leyden painted a woman who seems to be beating a man at courier chess.',
      'In 1616 Gustavus Selenus described the game in detail as one of three forms of chess played in the village of Ströbeck, where it lasted into the 1800s.'
    ],
    facts: [['Board', '12 × 8'], ['New pieces', 'Courier, sage, schleich'], ['First mention', 'Wigalois, c. 1202–1205'], ['Rules', 'Selenus, 1616']],
    build: buildCourier },
  { id: 'fourseasons', wing: 3, title: 'Four Seasons Chess', short: 'Four Seasons Chess', date: '1283 CE', rail: 'Four Seasons',
    eyebrow: 'Castile · Alfonso X\'s Book of Games', status: ['recon', 'Partly reconstructed'], game: 'fourseasons',
    body: [
      'In 1283 King Alfonso X of Castile finished his Libro de los juegos, the Book of Games: an illustrated manuscript of chess problems, dice games and table games. Among them is a chess for four players, the acedrex de los quatro tiempos, the chess of the four seasons.',
      'Each army is a season, a colour, an element and one of the four humours of the body: green for spring, air and blood; red for summer, fire and choler; black for autumn, earth and melancholy; white for winter, water and phlegm. The armies start in the four corners, and play goes round the board as the seasons turn, beginning with spring.',
      'Alfonso\'s text leaves gaps, so the table follows the reading of H. J. R. Murray and Hans Bodlaender: an alfil that leaps two squares, and a mated army that passes to the player who mated it. The book allows dice; we play without, and the diagonals drawn across the centre are only decoration.'
    ],
    facts: [['Board', '8 × 8, an army in each corner'], ['Armies', 'King, rook, knight, alfil, four pawns'], ['Seasons', 'Spring, summer, autumn, winter'], ['Goal', 'Be the last army left']],
    build: buildFourSeasons },
  { id: 'cards', wing: 3, title: 'Playing Cards', date: 'c. 900–1400 CE', rail: 'Playing Cards',
    eyebrow: 'China, Mamluk Egypt and Europe', status: ['lost', 'Earliest games lost'], game: 'piquet',
    note: 'These cards are new designs in the old styles. The first card games are lost, so this table plays Piquet, recorded by 1535 and one of the oldest card games still played.',
    body: [
      'Cards began in China, and a later writer dated them to the Tang dynasty. The earliest certain record is from 969, when an emperor of the Liao dynasty played cards on New Year\'s Eve. They travelled west through Persia to Mamluk Egypt, where packs of four suits showed no human figures: rank was marked with ornament and inscriptions. A Mamluk pack identified in Istanbul\'s Topkapı Palace in the 1930s has suits of coins, cups, swords and sticks.',
      'Cards reached Europe around the 1370s. A Catalan rhyming dictionary names them in 1371, Florence banned a new game called naibbe in 1376, and in 1377 a Dominican friar in Basel described a pack of 52 with kings and marshals. Coins, cups, swords and batons survive today in Italian and Spanish packs.',
      'Piquet, the game at this table, is a two-handed game for a 32-card pack. Rabelais named it in 1535; by the 1650s it was played much as it is now, and Cavendish set its rules down in 1882. Its terms (pique, repique, capot, carte blanche) are French.'
    ],
    facts: [['China', 'Recorded by 969 CE'], ['Egypt', 'Mamluk packs, 15th century'], ['Europe', 'From the 1370s'], ['Suits', 'Coins, cups, swords, batons']],
    build: buildCards },
  { id: 'karnoffel', wing: 3, title: 'Karnöffel', date: '1426 CE', rail: 'Karnöffel',
    eyebrow: 'Southern Germany · The oldest card game with rules', status: ['recon', 'Rules partly reconstructed'], game: 'karnoffel',
    note: 'No full account survives from the 1400s. The table follows the Swiss Kaiserspiel and the old descriptions, and every deal is worth a point.',
    body: [
      'Karnöffel is the oldest European card game whose rules can be pieced together. It first appears in 1426, in an ordinance of Nördlingen in Bavaria listing the games allowed at the town\'s annual fair, and a poem by Meissner from around 1450 praises it.',
      'Its cards turn the order of the world upside down. In the chosen suit a lowly Unter, the Karnöffel, beats everything, and the Devil, the Pope and the Emperor come next, above every king. A sermon of 1496 attacked the game for it, and a satire of 1546 set the Pope and the Devil arguing over their places in the pack.',
      'It was played in Switzerland by about 1500 and spread north to Berlin and Lübeck. Its descendants include the Swiss Kaiserspiel, found again in the 1970s, Bräus on Gotland and Brús in Iceland. Partners were free to talk and signal, so at this table you see your partner\'s cards.'
    ],
    facts: [['First record', 'Nördlingen, 1426'], ['Pack', '48 German-suited cards, no aces'], ['Top card', 'The chosen suit\'s Unter'], ['Win', 'Three tricks of five']],
    build: buildKarnoffel },
  { id: 'tarot', wing: 3, title: 'Tarot (Tarocchi)', date: 'c. 1440 CE', rail: 'Tarot',
    eyebrow: 'Northern Italy · 15th century', status: ['known', 'Still played as a card game'], game: 'tarocchi',
    note: 'The trumps on the easel are new paintings in the style of the gilded Milan decks. At the table you can play a simplified game of tarocchi for two: the first rules were never written down.',
    body: [
      'Tarot began as a card game, not a way of telling fortunes. Around 1440 Italian courts added a fifth suit of picture cards, called trionfi or triumphs, that beat the ordinary suits as trumps. A Ferrara account book of 1442 records painted packs of trionfi, and the gilded decks made for the Visconti and Sforza dukes of Milan in the 1440s and 1450s are the oldest that survive.',
      'The game spread to France and Switzerland, where it is still played. Reading the cards came centuries later: Etteilla published a way of reading ordinary cards in 1770 and turned to the tarot in 1783, Antoine Court de Gébelin claimed an ancient Egyptian origin in 1781, and the Rider-Waite deck followed in 1909.'
    ],
    facts: [['Pack', 'Four suits, 21 trumps and the Fool'], ['Played', 'Trick-taking games'], ['Fortune-telling', 'From about 1770']],
    build: buildTarot },
  { id: 'wing4', wing: 4, title: 'Printed Boards and Parlour Tables', short: 'Wing IV', date: 'c. 1300 – 1900 CE', rail: 'Wing IV',
    eyebrow: 'Wing IV · Librarium Archives', status: null, begin: 'foxgeese',
    body: [
      'Printing changed how people played. Rules were set down in books, boards were sold as printed sheets, and court games became family games at the kitchen table. This wing follows chess\'s new queen and the rise of draughts, and games that travelled from India and China into parlours around the world.',
      'Twenty-five tables are open: Fox and Geese, where you play the fox; modern chess, at the New Queen; Draughts; Primero, the ancestor of poker; International draughts on its board of a hundred squares; Pachisi; the Game of the Goose; Ombre, at its three-cornered table; Cribbage; Faro, against the bank; Dominoes; Scopa; Tablut; Pope Joan, on its board of eight compartments; Whist, with a Scribe as your partner; Nain Jaune, the yellow dwarf; Patience, played alone; Cassino; Skat; Bell and Hammer, with its auction of five cards; Écarté; Snakes and Ladders; Bézique; Ludo; and Mahjong, with three Scribes.'
    ],
    facts: [['Tables', 'Fox and Geese, Chess, Draughts, Primero, International draughts, Pachisi, the Goose, Ombre, Cribbage, Faro, Dominoes, Scopa, Tablut, Pope Joan, Whist, Nain Jaune, Patience, Cassino, Skat, Bell and Hammer, Écarté, Snakes and Ladders, Bézique, Ludo, Mahjong']],
  },
  { id: 'foxgeese', wing: 4, title: 'Fox and Geese', date: 'by c. 1300 CE', rail: 'Fox and Geese',
    eyebrow: 'Northern Europe · Middle Ages', status: ['known', 'Rules survive in tradition'], game: 'foxgeese',
    body: [
      'Fox and Geese is a hunt: one fox against a whole flock. Its likely ancestor is halatafl, the "tail board" game named in the Icelandic Grettis saga, which was written down in the 14th century. It is a cousin of the tafl games in Wing II.',
      'The household accounts of Edward IV of England, who reigned from 1461 to 1483, record silver-gilt pieces for the game: two foxes and 26 hounds, enough for two sets. Boards scratched into cloister benches show that monks played it too, and Queen Victoria is said to have enjoyed it.',
      'Rules varied from place to place. We play a common English form, with one house rule added so that every game ends.'
    ],
    facts: [['Board', '33 points on a cross'], ['Pieces', '1 fox, 13 geese'], ['You play', 'The fox'], ['Win', 'Thin the flock, or slip away']],
    build: buildFoxGeeseBoard },
  { id: 'newqueen', wing: 4, title: 'The New Queen', date: 'c. 1475 CE', rail: 'The New Queen',
    eyebrow: 'Valencia · late 15th century', status: ['known', 'Rules survive in writing'], game: 'chess',
    note: 'Play modern chess here, then shatranj in Wing III to feel how slow the old queen was.',
    body: [
      'For six centuries the piece beside the king was the firzan, a counsellor who stepped a single square diagonally. Then, in late 15th-century Spain, she became the strongest piece on the board, free to sweep any distance in any direction. The bishop gained its long diagonal move at the same time.',
      'The earliest record of the new rules is Scachs d\'amor, a Catalan poem written in Valencia around 1475 by Francí de Castellví, Narcís Vinyoles and Bernat Fenollar, which plays out a game of chess as a courtship. Luis de Lucena\'s book on the game, printed in Salamanca around 1497, spread the new rules further, and the faster game soon replaced the old one across Europe.',
      'On the case: the old firzan, left, and the new queen, right.'
    ],
    facts: [['Queen', 'Any distance, any direction'], ['Bishop', 'Any distance diagonally'], ['First record', 'Scachs d\'amor, c. 1475']],
    build: buildNewChess },
  { id: 'draughts', wing: 4, title: 'Draughts', date: 'c. 1100s – 1500s CE', rail: 'Draughts',
    eyebrow: 'France, Spain and England', status: ['known', 'Rules survive in tradition'], game: 'draughts',
    body: [
      'Draughts was born when someone moved the pieces of alquerque, an Arabic game played on a grid of lines, onto a chessboard. When is disputed: the historian H. J. R. Murray thought the 12th century, while David Parlett finds the first possible reference in England in 1380. Early players called it fierges or ferses, after the medieval chess queen, and later dames.',
      'Around 1535 the French made capturing compulsory, which turned a pleasant pastime into a sharp game of forced sacrifices. The first book on it was printed in Valencia in 1547, and in 1756 the London mathematician William Payne wrote the first in English. In America it is called checkers.'
    ],
    facts: [['Board', '8 × 8, dark squares only'], ['Pieces', '12 each'], ['Capture', 'Compulsory, by jumping'], ['Win', 'Take or block every enemy piece']],
    build: buildDraughtsBoard },
  { id: 'primero', wing: 4, title: 'Primero', date: '1526 CE', rail: 'Primero',
    eyebrow: 'Italy, Spain and England', status: ['recon', 'Rules reconstructed'], game: 'primero',
    note: 'The table plays the English game for two, as John Florio gives it, with one exchange of cards.',
    body: [
      'Primero, primiera in Italy, was the great gambling game of the 16th century. Each player holds four cards and vies, or bets, on them: the best hand takes the pot, unless a bold vie has made the others give up first. The earliest known account is Francesco Berni\'s mock-serious poem on the game, printed in Rome in 1526, and Girolamo Cardano called it the noblest card game of all.',
      'It was played at the English court by Henry VIII\'s time. In Shakespeare\'s Henry VIII the king is left at primero with the Duke of Suffolk, and Falstaff, in The Merry Wives of Windsor, has never prospered since he forswore himself at primero. John Florio set out a game for two, at a shilling a stake, in 1591.',
      'Its hands (a prime of all four suits, a flush, four of a kind) and its betting and bluffing make it the best-known forerunner of poker. By the later 1600s it had split into many local games and gone out of fashion.'
    ],
    facts: [['Pack', '40 cards'], ['Players', 'Two here, as Florio gives it'], ['Hands', 'Chorus, fluxus, supremus, primero, numerus'], ['Values', 'Seven 21, six 18, ace 16']],
    build: buildPrimero },
  { id: 'idraughts', wing: 4, title: 'International Draughts', date: 'c. 1550 – 1700 CE', rail: 'International Draughts',
    eyebrow: 'The Netherlands · the ten-square board', status: ['known', 'Rules survive in writing'], game: 'idraughts',
    body: [
      'The bigger board grew up in the Netherlands. The Dutch historian Arie van der Stoep found that a board of ten squares by ten was probably in use there from about 1550, and that the armies grew to twenty a side between 1650 and 1700. Kings that fly the length of a diagonal, and the rule that you must take as many pieces as you can, make it a deeper game than its cousin on the chessboard.',
      'The Dutch call it Pools, "Polish", probably after an old Dutch habit of calling any odd new idea Polish. The first world championship was played in 1894 and won by the Frenchman Isidore Weiss, and the World Draughts Federation, the FMJD, has run the title since 1948. The squares are numbered 1 to 50, so that games can be written down.'
    ],
    facts: [['Board', '10 × 10, squares numbered 1–50'], ['Pieces', '20 each'], ['Kings', 'Fly any distance'], ['Capture', 'Compulsory: take the most you can']],
    build: buildIDraughts },
  { id: 'pachisi', wing: 4, title: 'Pachisi (Chaupar)', date: '16th century CE', rail: 'Pachisi',
    eyebrow: 'India · Mughal court', status: ['known', 'Still played, and the ancestor of Ludo'], game: 'pachisi',
    note: 'Pachisi is played by four in two partnerships, so here you play two colours against the Scribe\'s two. The short game takes about a hundred throws; the full game, more than twice as many.',
    body: [
      'Pachisi and its close relative chaupar are race games played on a cross of cloth with four arms of squares. Instead of dice, players throw cowrie shells and count how many land mouth up; the name comes from the Hindi for twenty-five, the highest throw.',
      'How old it is is hard to pin down. A relief in the Ellora caves, carved between the 6th and 8th centuries, is often read as a game of this kind. The most famous board is a courtyard at Fatehpur Sikri, the city the Mughal emperor Akbar built in the 1570s, laid out in red and white stone; accounts say people stood in as the pieces.',
      'British players took the game home. Simplified, with a single die and a square board, it was sold in England as Ludo from 1896, and in America as Parcheesi.'
    ],
    facts: [['Board', 'A cross of four arms'], ['Throws', 'Cowrie shells'], ['Pieces', '4 each, in four colours'], ['Descendants', 'Ludo, Parcheesi']],
    build: buildPachisi },
  { id: 'courtcards', wing: 4, title: 'Court Cards', date: 'c. 1565 CE', rail: 'Court Cards',
    eyebrow: 'Rouen, Paris and London', status: ['known', 'Packs survive'],
    note: 'The figures on the easel are our own drawings after the old patterns, not copies of any pack.',
    body: [
      'The kings, queens and knaves of the English pack descend from a Rouen pack of about 1565 by Pierre Marechal, which survives in the museum at Rouen. Its kings wear a crown over a flat cap and long fur-lined cloaks, and its queens Tudor headdresses. Copyists and woodcutters repeated the figures for centuries, and hands, sceptres and symbols drifted or lost their meaning on the way: the king of hearts, nicknamed the suicide king, seems to hold his sword behind his head.',
      'From the late 1500s French makers named their court cards after heroes of epic, chronicle and legend, and by the 1600s the names were fixed: the kings became David, Charles, Caesar and Alexander. English makers never took the names up.',
      'Not every pack has a queen. German and Swiss packs have a king, an Ober and an Unter; Italian and Spanish packs a king, a mounted knight and a knave. Double-ended courts, which read the same either way up, came in the mid-1800s, at the cost of cutting each figure off at the waist.'
    ],
    facts: [['English courts', 'From Rouen, c. 1565'], ['French names', 'Fixed by the 1600s'], ['Double-ended', 'From the mid-1800s'], ['Other packs', 'Ober and Unter; knight and knave']],
    build: buildCourtCards },
  { id: 'goose', wing: 4, title: 'The Game of the Goose', short: 'Game of the Goose', date: 'c. 1575 CE', rail: 'The Goose',
    eyebrow: 'Italy and Europe · 16th century', status: ['known', 'Rules survive in print'], game: 'goose',
    body: [
      'The Game of the Goose is often called the first board game made to be sold. Francesco I de\' Medici, Grand Duke of Tuscany, sent one to Philip II of Spain sometime between 1574 and 1587, and in June 1597 the London printer John Wolfe registered "the newe and most pleasant game of the goose".',
      'It is pure luck: two dice, a spiral of 63 squares, and geese every four or five squares that send you flying on. Printed sheets made it cheap, and from a French game of chronology in 1638 onwards, publishers borrowed its spiral to teach history and geography.'
    ],
    facts: [['Board', '63 squares in a spiral'], ['Dice', 'Two'], ['Skill', 'None at all'], ['Win', 'Land exactly on 63']],
    build: buildGooseBoard },
  { id: 'ombre', wing: 4, title: 'Ombre', date: 'early 1600s CE', rail: 'Ombre',
    eyebrow: 'Spain, then every court in Europe', status: ['known', 'Rules survive in print'], game: 'ombre',
    note: 'The table plays two of the old bids, Entrada and Solo, and keeps score in counters.',
    body: [
      'Ombre began in Spain around 1600. Its name is the Spanish hombre, the man: the player who took on the other two said "I am the man". It was the first card game in which trumps were bid for instead of turned up, an idea that passed on to Skat, the tarot games and in the end to bridge.',
      'English rules were printed in 1660, and the game was said to have come over with Catherine of Braganza, Charles II\'s queen. By 1700 it was so fashionable that it had a three-cornered card table of its own, and in Alexander Pope\'s The Rape of the Lock (1714) Belinda plays a hand of ombre in such detail that the deal can be worked out.',
      'Quadrille and then whist overtook it in the 1700s, but its descendants are still played: l\'Hombre in Denmark, the Faroes and Iceland, Tresillo in Spain, and Rocambor in South America.'
    ],
    facts: [['Pack', '40 cards'], ['Players', 'Three: the Ombre against two'], ['Matadors', 'Spadille, manille, basta'], ['Bids', 'Entrada and Solo here']],
    build: buildOmbre },
  { id: 'cribbage', wing: 4, title: 'Cribbage', date: '1630s CE', rail: 'Cribbage',
    eyebrow: 'England · the Stuart court', status: ['known', 'Still played'], game: 'cribbage',
    body: [
      'Cribbage is said to have been devised in the 1630s by the poet and courtier Sir John Suckling, who added new rules to an older card game called noddy. John Aubrey, writing later in the century, credited Suckling with it; Suckling was also famous as a gambler.',
      'It is one of very few card games scored on a board. Each player moves two pegs, the back one leapfrogging the front, so a miscount is easy to see. Fifteens, pairs and runs are scored twice over: once as the cards are played, and again when the hands are shown.'
    ],
    facts: [['Inventor', 'Sir John Suckling, 1630s, by tradition'], ['From', 'Noddy, an older card game'], ['Score', 'Pegged on a board, to 121']],
    build: buildCribbage },
  { id: 'notforplay', wing: 4, title: 'Cards Not for Playing', date: '1685 – 1805 CE', rail: 'Not for Playing',
    eyebrow: 'Money, letters and tickets', status: ['known', 'Examples survive'],
    note: 'These are our own reproductions, made to show the kinds of use; the wording follows the stories, not any one surviving card.',
    body: [
      'For centuries a playing card was the handiest piece of stiff paper in the house, and most packs had plain backs until the 1800s. Cards took notes, IOUs, addresses and love letters, and spoiled sheets from the card-makers stiffened book covers.',
      'In 1685 the intendant of New France, Jacques de Meulles, had no coin to pay the soldiers, so he wrote values on playing cards, had them signed and sealed, and issued them as money. Playing-card money was withdrawn in 1717.',
      'When William of Orange offered Baron Grace of Courtstown, in Kilkenny, high honours to change sides, Grace wrote his refusal on a six of hearts, remembered as Grace\'s Card: "Tell your master I despise his offer." In 1765 the University of Pennsylvania admitted students to classes on cards. Voltaire, finding a friend out, left a dirty card saying he had called four times, and invitations to balls went out on the backs of cards into the 1800s.'
    ],
    facts: [['Card money', 'New France, 1685–1717'], ['Grace\'s Card', 'Ireland, c. 1689'], ['Admission cards', 'Philadelphia, 1765'], ['Why cards', 'Stiff, plain-backed, in every house']],
    build: buildNotForPlay },
  { id: 'faro', wing: 4, title: 'Faro', date: '1688 CE', rail: 'Faro',
    eyebrow: 'France, then the American West', status: ['known', 'Rules survive in print'], game: 'faro',
    note: 'The bank only deals, so there is no Scribe to set here. Bets split between two ranks are left out.',
    body: [
      'Faro grew out of basset, a Venetian game brought to Paris in the 1670s. As pharaon it was first recorded in 1688; both games were soon banned in France and played anyway. In 18th-century England, where it was pharo, it was thought to give the punter the best odds of any banking game, so long as the bank was honest.',
      'In America it became the gambling game of the 19th century, dealt in nearly every saloon of the West, where playing it was called bucking the tiger, after the tiger on the backs of early faro cards. A study of 1882 found more money bet on faro than on every other kind of gambling together.',
      'The dealing box was meant to keep the dealer honest, and the case keeper let everyone see which ranks were still to come. Poker took its place in the early 20th century, and a few Nevada casinos kept a faro bank until 1985.'
    ],
    facts: [['Pack', '52 cards, in a dealing box'], ['Bets', 'On ranks, open or coppered, and high card'], ['Pays', 'Even money; the turn four for one'], ['Against', 'The bank']],
    build: buildFaro },
  { id: 'dominoes', wing: 4, title: 'Dominoes', date: '18th century CE', rail: 'Dominoes',
    eyebrow: 'China, then Italy and France', status: ['known', 'Still played'], game: 'dominoes',
    body: [
      'A domino is a pair of dice in one tile. A double-six set holds one tile for each throw of two dice, with a blank suit added, 28 in all. The earliest written mention of dominoes comes from Song-dynasty China, in Zhou Mi\'s Former Events in Wulin, written in the 13th century, and Chinese sets are still made without the blanks.',
      'The European game appeared in Italy in the 18th century, perhaps first in Venice and Naples, became a fashion in France, and reached Britain late in the century, possibly with French prisoners of war. The name probably comes from a hooded carnival costume. The oldest European games block the line or draw from the boneyard, like the one at this table.'
    ],
    facts: [['Set', '28 tiles, double-six'], ['First record', 'Song China, 13th century'], ['Europe', 'Italy, 18th century']],
    build: buildDominoes },
  { id: 'scopa', wing: 4, title: 'Scopa', date: '18th century CE', rail: 'Scopa',
    eyebrow: 'Naples and all Italy', status: ['known', 'Still played across Italy'], game: 'scopa',
    note: 'The cards are our own, drawn in the Italian style. The Pack switch at the table redraws them in French, German or Swiss suits.',
    body: [
      'Scopa means broom: the best play sweeps the table clean. It is a fishing game, where cards are won by matching them rather than in tricks, and it was especially popular in Naples in the 1700s, though it was played all over Italy.',
      'It uses a 40-card Italian pack of coins, cups, swords and batons, the Latin suits that came into Europe with the first cards in the 1370s. They descend from the coins, cups, swords and polo sticks of the Mamluk packs, the polo sticks turned into batons by European makers.',
      'Scopa travelled with Italian emigrants: in Tunisia it is played as chkobba. Scopone, its four-player form, is played in two partnerships.'
    ],
    facts: [['Pack', '40 Italian cards'], ['Players', 'Two, or four as scopone'], ['Game', 'First to 11 points'], ['Scopa', 'A point for each sweep']],
    build: buildScopa },
  { id: 'tablut', wing: 4, title: 'Tablut', date: '1732 CE', rail: 'Tablut',
    eyebrow: 'Lapland · recorded by Linnaeus', status: ['recon', 'Rules partly read'], game: 'tablut',
    body: [
      'In the summer of 1732 the young Swedish naturalist Carl Linnaeus travelled through Lapland and wrote down a board game the Sámi played, Tablut, with a sketch of the board: a 9 × 9 mat of embroidered reindeer hide. A king and eight Swedes stand in the middle; sixteen Muscovites wait at the edges.',
      'It is the last of the tafl games, the "table" games of northern Europe before chess, to be recorded while still in use. Linnaeus wrote in Latin and Swedish, and an English translation of 1811 garbled several rules, so players still argue over details. This table follows the reading most use today: the king escapes to any edge, and helps to capture.'
    ],
    facts: [['Recorded', 'Carl Linnaeus, Lapland, 1732'], ['Board', '9 × 9, of reindeer hide'], ['Sides', 'King and 8 Swedes against 16 Muscovites']],
    build: buildTablut },
  { id: 'popejoan', wing: 4, title: 'Pope Joan', date: '1732 CE', rail: 'Pope Joan',
    eyebrow: 'England · on its own board', status: ['known', 'Rules survive in print'], game: 'popejoan',
    note: 'Ten cards to each of four players and to the dead hand, with the turn-up added to it.',
    body: [
      'Pope Joan is the English cousin of the French nain jaune, the yellow dwarf, named after its seven of diamonds. Both are played for counters on a board of compartments. The earliest English mention, in 1732, calls the game Pope Julius; Pope Joan may come from the legend of a woman pope, or from nain jaune misheard. Its Pope is the nine of diamonds, a card also called the Curse of Scotland.',
      'It was a family game of the 18th and 19th centuries, played on a round board with eight wells; some Victorian boards were lacquered wood and turned on a stand. It is played in Dickens\'s The Pickwick Papers (1836–37), and Hoyle\'s books printed its rules through the 1800s.',
      'There is little skill in it: the cards run in sequences by themselves, and the only choice is which suit to start. The fun is in the board, where unclaimed stakes pile up from deal to deal until somebody plays the right card.'
    ],
    facts: [['Pack', '51 cards, no eight of diamonds'], ['Players', 'Four, and a dead hand'], ['Board', 'Pope, Matrimony, Intrigue, Ace, King, Queen, Jack, Game'], ['Win', 'Most counters after four deals']],
    build: buildPopejoan },
  { id: 'whist', wing: 4, title: 'Whist', date: '1742 CE', rail: 'Whist',
    eyebrow: 'England · Hoyle\'s treatise', status: ['known', 'Rules in print since 1742'], game: 'whist',
    body: [
      'Whist grew out of ruff and honours, one of the English trick-taking games descended from triumph, and the name itself dates from the 1600s. Daines Barrington wrote that gentlemen first played it seriously at the Crown Coffee House in Bedford Row, London, around 1728.',
      'In 1742 Edmond Hoyle published A Short Treatise on the Game of Whist. It set the standard rules for the next hundred years and made his name a byword: "according to Hoyle" still means "by the rules". Long whist was played to 10 points; short whist, to 5, later replaced it in Britain.',
      'Whist is a partnership game, and its descendants include bridge. You play with the Scribe as your partner, North, against two more Scribes.'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Deck', '52 cards, thirteen each'], ['Trumps', 'The dealer\'s last card, turned up'], ['Game', '5 points, short whist']],
    build: buildWhist },
  { id: 'nainjaune', wing: 4, title: 'Nain Jaune', date: '1760 CE', rail: 'Nain Jaune',
    eyebrow: 'France · the Yellow Dwarf', status: ['known', 'Rules in print since 1760'], game: 'nainjaune',
    note: 'The rules played in France since 1789. Runs go up the ranks in any suit; the 1760 game, with runs in suit, is told here but not played.',
    body: [
      'Nain jaune, the yellow dwarf, takes its name from Madame d\'Aulnoy\'s fairy tale Le Nain jaune (1698), and its Dwarf is the seven of diamonds in the middle of the board. Its rules were first printed in the periodical L\'Avantcoureur in October and November 1760, as a game from Lorraine; a story ties it to Nicolas Ferry, called Bébé, the dwarf at the court of Stanislas, Duke of Lorraine.',
      'It is a cousin of the English Pope Joan, just back along this wing: both are games of stops, played on a board of compartments, where the cards run in sequence until nobody can go on. Pope Joan is the older on record (it is mentioned in English in 1732), and it grew three more wells, Matrimony, Intrigue and Game. Which game borrowed from which, nobody knows.',
      'The first rules had runs in suit and permanent stops called hocs. The simpler game in the Encyclopédie méthodique of 1789 is the one still played. It went out of fashion under the Second Empire, came back between the wars, and is a classic French family game today.'
    ],
    facts: [['Pack', '52 cards, aces low'], ['Players', 'Three to eight, four here'], ['Board', 'Ten ♦, Jack ♣, Queen ♠, King ♥, and the Dwarf, 7 ♦'], ['Win', 'Most counters after a deal each']],
    build: buildNainjaune },
  { id: 'patience', wing: 4, title: 'Patience', date: '1788 CE', rail: 'Patience',
    eyebrow: 'Germany, France, England', status: ['known', 'Still played'], game: 'patience',
    note: 'The one table with no Scribe: you play alone. Undo and Hint are there if you want them.',
    body: [
      'Games of patience, for one player, first appear in print in 1788, in a German anthology of card games, Das neue Königliche L\'Hombre-Spiel. They came soon after the layouts for reading fortunes in cards, in the 1760s; the Danish and Norwegian name, kabal, still recalls the cabbala.',
      'Patience was fashionable in France early in the 1800s and reached Britain and America later in the century. Lady Adelaide Cadogan\'s Illustrated Games of Patience, of about 1870, was the first collection in English.',
      'Klondike, the game at this table, is the best known of hundreds. From 1990 it came with Microsoft Windows, and put a game of patience in front of millions.'
    ],
    facts: [['First in print', 'Germany, 1788'], ['First in English', 'Lady Cadogan, c. 1870'], ['Players', 'One'], ['This table', 'Klondike']],
    build: buildPatience },
  { id: 'cassino', wing: 4, title: 'Cassino', date: '1792 CE', rail: 'Cassino',
    eyebrow: 'England', status: ['known', 'Rules survive in print'], game: 'cassino',
    note: 'Sweeps, a later addition, can be switched on at the table.',
    body: [
      'Cassino is first recorded in England in 1792, in Robert Long\'s Short Rules for Playing the Game of Casino. It is often called Italian, but no sign has been found of it being played in Italy, and its Italian cousins, scopa and scopone, are first mentioned later.',
      'Rules were printed in Austria in 1795, keeping English words such as sweep and lurch. In America the game was taken up again in the later 1800s, and gin rummy eclipsed it in the 1900s. Americans spell it with two s\'s; in Britain it is casino.',
      'Like scopa it is a fishing game: a card from your hand takes cards from the table. Cassino adds building, laying a card on another to make a total you mean to take next turn, and the two cards it is named for, big cassino, the ten of diamonds, and little cassino, the two of spades.'
    ],
    facts: [['First in print', 'London, 1792'], ['Pack', '52 cards'], ['Each deal', '11 points'], ['Game', '21']],
    build: buildCassino },
  { id: 'skat', wing: 4, title: 'Skat', date: 'c. 1810 CE', rail: 'Skat',
    eyebrow: 'Altenburg, Saxony', status: ['known', 'Still played'], game: 'skat',
    note: 'The table plays the international rules of 1999, without the announced and open games.',
    body: [
      'Skat was invented around 1810 by the members of a card club in Altenburg, south of Leipzig, led by the lawyer Friedrich Ferdinand Hempel. It grew out of Schafkopf, with bidding from l\'Hombre and Tarock; its name means the discard, the two cards laid away.',
      'Grand and null joined it in 1848. The first national Skat congress met at Altenburg in 1886 and set out the first general rules, and a fountain topped by the four jacks was put up in the town in 1903. Melted down in 1942, it was recast in 1954.',
      'German emigrants took the game to America, where an American Skat League was founded in 1898. In 1999 the German and international associations agreed one set of rules, which this table follows.'
    ],
    facts: [['Pack', '32 cards'], ['Players', 'Three: a declarer against two'], ['Trumps', 'The four jacks, then the suit'], ['To win', '61 of 120 card points']],
    build: buildSkat },
  { id: 'bellhammer', wing: 4, title: 'Bell and Hammer', short: 'Bell and Hammer', date: 'early 1800s CE', rail: 'Bell & Hammer',
    eyebrow: 'Vienna, then all Europe · Glocke und Hammer', status: ['known', 'Rules survive in print'], game: 'bellhammer',
    note: 'Ravensburger\'s rules of 1974, the last of its printings. Choose how many play in Options, two to six.',
    body: [
      'Glocke und Hammer, bell and hammer, began in Vienna at the start of the 19th century; the art dealer Heinrich Friedrich Müller did much to spread it, though nothing shows he invented it. Within a few decades it was played across Europe as Klok en Hamer, Cloche et Marteau or le jeu du cheval blanc, and in England as Bell and Hammer, or Schimmel. J. Buckland published an English set in 1816.',
      'Its eight dice are blank on five faces each: six carry 1 to 6 pips on the sixth, one a bell and one a hammer. Five picture cards, the Bell, the Hammer, the Bell and Hammer, the Schimmel (the white horse) and the Inn, are auctioned at the start, and then collect from the pot, or pay one another, on every throw.',
      'In Jewish families it was a favourite at Hanukkah, beside the dreidel. It nearly disappeared after the Second World War; Ravensburger\'s edition of 1974 was the last, and it is played today from old sets and home-made ones.'
    ],
    facts: [['Dice', 'Eight, each marked on one face'], ['Cards', 'Bell, Hammer, Bell and Hammer, Schimmel, Inn'], ['Players', 'Two to six'], ['Win', 'Most counters when the pot is emptied exactly']],
    build: buildBellhammer },
  { id: 'ecarte', wing: 4, title: 'Écarté', date: '19th century CE', rail: 'Écarté',
    eyebrow: 'France, the salons and the clubs', status: ['known', 'Rules survive in print'], game: 'ecarte',
    note: 'Holding the king of trumps is announced for you.',
    body: [
      'Écarté is a French game for two, a sharp, quick descendant of the old trick-taking game of triomphe. Its name means discarded: before play, either player may ask to throw away cards and draw new ones, and the other may agree or refuse, and refusing is a risk. In every suit the king ranks highest and the ace sits between the ten and the jack.',
      'It was a great gambling game of 19th-century Paris, where onlookers might advise the players, and it crossed to the London clubs, which forbade that: Cavendish described the rules played there in 1886. It turns up in fiction from Poe\'s "William Wilson" (1839), whose hero cheats at it, to Dumas\'s The Count of Monte Cristo and Conan Doyle\'s Brigadier Gerard.',
      'It survived in Germany into the 1960s, and in a few French cercles de jeu into this century.'
    ],
    facts: [['Pack', '32 cards; king high, ace below the jack'], ['Players', 'Two'], ['Score', 'The point 1, the vole 2'], ['Game', '5 points']],
    build: buildEcarte },
  { id: 'snakes', wing: 4, title: 'Snakes and Ladders', date: '18th–19th century CE', rail: 'Snakes and Ladders',
    eyebrow: 'India, then England', status: ['known', 'Still played today'], game: 'snakes',
    body: [
      'Long before it was a children\'s game, snakes and ladders was a lesson. In India it was gyan chaupar, the game of knowledge, or moksha patam, played by Jains, Hindus and Sufis on boards of their own. Ladders were virtues such as faith, generosity and knowledge; snakes were vices such as theft, debt and lust; and square 100 was liberation. Boards survive from 18th- and 19th-century western India.',
      'The snakes outnumbered the ladders, because the way down is easier than the way up. F. H. Ayres registered an English version in 1892, with Victorian virtues and as many ladders as snakes, and in 1943 Milton Bradley turned the snakes into playground chutes.'
    ],
    facts: [['Squares', '100'], ['Moves', 'One die'], ['Goal', 'Square 100: liberation']],
    build: buildSnakesBoard },
  { id: 'bezique', wing: 4, title: 'Bézique', date: '1847 CE', rail: 'Bézique',
    eyebrow: 'Paris and London · 19th century', status: ['known', 'Still played'], game: 'bezique',
    note: 'The cards are our own, in the French style. The little box on the display is a bézique marker, which kept the score on two dials.',
    body: [
      'Bézique is a French game of tricks and melds for two, descended from piquet. The word bésigue is older, but the first printed rules, for a single 32-card pack, appeared in Paris in 1847, and the game was at its most fashionable there around 1860.',
      'It reached England in 1861, played with two packs shuffled together, which made room for double bézique and large scores: a game ran to 1,000 points. Winston Churchill was its most famous player, an expert at the six-pack form.',
      'The melds reached America by another road. The German game binokel, played with German-suited cards, became pinochle, and two-handed pinochle is nearly the same game as two-handed bézique.'
    ],
    facts: [['Pack', 'Two piquet packs, 64 cards'], ['Players', 'Two'], ['Bézique', 'Queen of spades and jack of diamonds'], ['Game', '1,000 points']],
    build: buildBezique },
  { id: 'ludo', wing: 4, title: 'Ludo', date: '1896 CE', rail: 'Ludo',
    eyebrow: 'England, from India', status: ['known', 'Still played'], game: 'ludo',
    body: [
      'Ludo is Pachisi made simple for the Victorian nursery. The royal game of India, played with cowrie shells on a cloth cross, reached Britain through trade and empire, and in 1896 a version with a single die and a square board was patented in England as Ludo, Latin for "I play".',
      'It travelled the world from there. The Royal Navy turned it into a rougher game called uckers, and it is still one of the first board games many children learn. The race, the six to come out and the token sent home all come straight from Pachisi, two tables away.'
    ],
    facts: [['Patented', 'England, 1896'], ['From', 'Pachisi'], ['Name', 'Latin ludo, "I play"']],
    build: buildLudo },
  { id: 'mahjong', wing: 4, title: 'Mahjong', date: 'mid-1800s CE', rail: 'Mahjong',
    eyebrow: 'China · Qing dynasty', status: ['known', 'Still played today'], game: 'mahjong',
    note: 'A table needs four, so three Scribes join you. Scoring is left out: whoever goes out first wins the hand.',
    body: [
      'Mahjong took shape in the Shanghai region in the middle or later years of the 19th century, during the Qing dynasty. It grew out of older Chinese card games and keeps their money suits: circles, bamboo and characters, joined by winds and dragons. A full set has 136 tiles, or 144 with the flowers and seasons.',
      'After the First World War an American living in Shanghai, Joseph P. Babcock, simplified the rules, added English labels and coined the name mah-jongg. In the mid-1920s it became a craze in the United States, Britain and Australia, and in 1937 players in New York founded the National Mah Jongg League.'
    ],
    facts: [['Tiles', '136, or 144 with flowers'], ['Suits', 'Circles, bamboo, characters'], ['Players', 'Four: you and three Scribes']],
    build: buildMahjong },
  { id: 'wing5', wing: 5, title: 'The Modern Board Game', short: 'Wing V', date: 'c. 1840 CE – today', rail: 'Wing V',
    eyebrow: 'Wing V · Librarium Archives', status: null, begin: 'mansion',
    body: [
      'With cheap colour printing, board games became products. Publishers in Salem, Springfield, London and Ravensburg sold games about virtue, money and getting ahead, and inventors patented their ideas. This wing runs from the first American board games to the ancestors of games still on the shelf, and ends with Librarium\'s own.',
      'All seventeen tables are open: the Mansion of Happiness, Euchre, Conquian, the Checkered Game of Life, Pinochle, Reversi, Halma, Hearts, Dots and Boxes, Chinese checkers, the Landlord\'s Game, L\'Attaque, Gin Rummy, Contract Bridge, Spades, Kalah and Hex.'
    ],
    facts: [['Tables', 'Mansion of Happiness, Euchre, Conquian, Checkered Game of Life, Pinochle, Reversi, Halma, Hearts, Dots and Boxes, Chinese checkers, the Landlord\'s Game, L\'Attaque, Gin Rummy, Contract Bridge, Spades, Kalah, Hex']],
  },
  { id: 'mansion', wing: 5, title: 'The Mansion of Happiness', date: '1843 CE', rail: 'Mansion of Happiness',
    eyebrow: 'Salem, Massachusetts', status: ['known', 'Rules survive in print'], game: 'mansion',
    note: 'Note the teetotum: dice were thought too close to gambling.',
    body: [
      'In 1843 W. & S. B. Ives of Salem, Massachusetts, published The Mansion of Happiness, "an instructive, moral and entertaining amusement". The Library of Congress calls it possibly the first board game published in the United States. It was close to a copy of an English game of 1800, and who adapted it is uncertain: Anne Abbott, who designed other games for the same publisher, has often been credited.',
      'Players spun a numbered top called a teetotum and moved along a spiral. Virtues such as temperance and generosity carried them toward the mansion at the centre; vices such as idleness sent them back toward the pillory.',
      'The table follows the original: all 67 squares in their places on the 1843 board, and the rules printed with the game. A Cheat spends a month in the House of Correction and a Robber two in Prison, a Drunkard goes to the Stocks and a Sabbath Breaker to the Whipping Post, and the Mansion must be reached by an exact spin. The board here is newly drawn, and the squares carry their names instead of the original engravings.'
    ],
    facts: [['Publisher', 'W. & S. B. Ives, Salem'], ['Board', '67 squares on a spiral'], ['Moves', 'A spinning teetotum'], ['Goal', 'Reach the mansion at the centre']],
    build: buildMansion },
  { id: 'euchre', wing: 5, title: 'Euchre', date: '1850s–60s CE', rail: 'Euchre',
    eyebrow: 'America, and the Joker', status: ['known', 'Still played'], game: 'euchre',
    note: 'The cards are our own. The Pack switch at the table redraws them in other suits; the Joker stays a joker.',
    body: [
      'Euchre most likely came from Jucker, an old game of Alsace. Its name turns up in America in 1810, it was played with bowers on a Midwest steamboat in 1829, and its first surviving rules were printed in 1844. By the late 1800s it was called the national card game of the United States. The bowers, the two top jacks, are the German Bauer: the farmer, and the jack.',
      'Euchre gave the pack its fifty-third card. In the 1850s or 1860s American players added an extra top trump, first called the Best Bower; jokers were printed in American packs by about 1863 and reached English packs around 1880. Many early jokers are jesters, some of them sinister, and makers used them to show off their names. From euchre the joker went on to poker, and to every wild card since.',
      'Bridge and spades drew players away in the 20th century, but euchre is still played in the American Midwest and upstate New York, in Canada, Australia and New Zealand, and in Cornwall and Devon.'
    ],
    facts: [['Pack', '24 cards, or 25 with the Joker'], ['Players', 'Four, in two partnerships'], ['Trumps', 'Joker, right bower, left bower'], ['Game', '10 points']],
    build: buildEuchre },
  { id: 'conquian', wing: 5, title: 'Conquian', date: '1857 CE', rail: 'Conquian',
    eyebrow: 'Mexico, and the first rummy', status: ['known', 'Rules survive in print'], game: 'conquian',
    note: 'The cards are French-suited here. The Pack switch at the table can redraw them in Latin suits, like the Spanish packs played in Mexico.',
    body: [
      'Conquian is the oldest game of the rummy family, in which players collect sets of a rank and runs in a suit. Its first known mention comes from Mexico City in 1857, where it was played with a 40-card Spanish pack.',
      'It reached Texas by the 1860s and was popular across the neighbouring states by the end of the century. English speakers made the name coon-can. R. F. Foster gave the first full description in English in his Complete Hoyle of 1897, and his 1913 book on the game is subtitled "also called Rum".',
      'The western rummies, gin rummy among them, grew from it. Conquian is stricter than they are: you can meld only with the single card face up in the centre, and must use it or turn it down, and you go out by melding eleven cards, all ten of yours and the last centre card.'
    ],
    facts: [['First record', 'Mexico City, 1857'], ['Pack', '40 cards'], ['Hand', '10 cards'], ['Win', 'Meld all eleven']],
    build: buildConquian },
  { id: 'lifegame', wing: 5, title: 'The Checkered Game of Life', short: 'Checkered Game of Life', date: '1860 CE', rail: 'Game of Life',
    eyebrow: 'Springfield, Massachusetts', status: ['known', 'Rules survive in print'], game: 'lifegame',
    note: 'The table follows Bradley\'s rules; what each spin allows comes from a modern reproduction.',
    body: [
      'Milton Bradley had just set up a colour lithography shop in Springfield, Massachusetts, when he printed The Checkered Game of Life in the winter of 1860. He sold the first few hundred copies himself on a two-day trip to New York, and by 1861 buyers had taken more than 45,000.',
      'Like the Mansion of Happiness it was a moral journey, played with a teetotum. Its squares held the virtues and dangers of a life, from Influence and Fat Office to Poverty, Prison and Ruin. The company Bradley founded later grew it into The Game of Life.',
      'Unlike the Mansion, it let players choose their road: each spin offered moves up, down, across or diagonally, and the first to 100 points won. The board here is laid out as on the company\'s edition of about 1911, newly drawn, with names and numbers in place of the engravings. Bradley\'s patent of 1866 gives the rules; what each number of the teetotum allows follows a modern reproduction. Its darkest square, a stark mark of the moralising of its day, puts a player out of the game.'
    ],
    facts: [['Maker', 'Milton Bradley'], ['Board', '8 × 8, 32 squares in play'], ['Moves', 'A teetotum: up, across or diagonally'], ['Goal', 'First to 100 points'], ['Sold', 'Over 45,000 by 1861']],
    build: buildCheckeredLife },
  { id: 'pinochle', wing: 5, title: 'Pinochle', date: 'late 1800s CE', rail: 'Pinochle',
    eyebrow: 'America, from Binokel', status: ['known', 'Still played'], game: 'pinochle',
    body: [
      'Pinochle is bézique\'s American branch. German immigrants brought the Swiss and Swabian game of Binokel to America in the last quarter of the 1800s, and the name was misheard and misspelled into pinochle. By 1889 a St. Louis paper was reporting its popularity in New York.',
      'Early players made up their 48-card packs from other packs; boxed pinochle packs were sold once the game was popular in the early 1900s. It was a favourite of Jewish and Irish immigrants, while most Germans in America kept to Skat. During the First World War Syracuse, New York, banned it as German.',
      'The name may come from the French binocle, eyeglasses. Today the standard form is partnership auction pinochle for four, played in clubs and tournaments. This table plays the two-handed game.'
    ],
    facts: [['Pack', '48 cards: two of each, nine to ace'], ['Players', 'Two here'], ['Melds', 'Pinochle: Q♠ and J♦'], ['Game', '1,000 points']],
    build: buildPinochle },
  { id: 'reversi', wing: 5, title: 'Reversi', date: '1883 CE', rail: 'Reversi',
    eyebrow: 'Victorian England', status: ['known', 'Rules survive in print'], game: 'reversi',
    body: [
      'Two Englishmen, Lewis Waterman and John W. Mollett, each claimed to have invented reversi in 1883, and each called the other a fraud. Whoever was first, the game of flipping discs caught on: the Saturday Review mentioned it in 1886, and the German publisher Ravensburger was making it by 1893.',
      'In 1971 the Japanese salesman Goro Hasegawa patented Othello, which starts from four discs in the centre instead of an empty board. Othello is the version played in tournaments today, and its opening is the one we use here.'
    ],
    facts: [['Board', '8 × 8'], ['Pieces', '64 two-sided discs'], ['Win', 'Most discs showing']],
    build: buildReversiBoard },
  { id: 'halma', wing: 5, title: 'Halma', date: '1883–84 CE', rail: 'Halma',
    eyebrow: 'Massachusetts and Germany', status: ['known', 'Still played, as Chinese checkers'], game: 'halma',
    body: [
      'Halma, from the Greek for "leap", was invented in 1883 or 1884 by George Howard Monks, a surgeon at Harvard Medical School, who drew on an English game called Hoppity. Each player starts with a camp of men in one corner of a 16 × 16 board and races to move them all into the opposite corner, stepping, or leaping over any piece in chains of jumps.',
      'In 1892 a version on a six-pointed star was published as Stern-Halma, "star Halma". Sold in America under a more exotic name, it became Chinese checkers: a game with no link to China, and none to checkers.',
      'At this table you play the two-player game, 19 men a side. Long chains of leaps are the whole art: build ladders of your own men, and borrow the Scribe\'s.'
    ],
    facts: [['Board', '16 × 16'], ['Players', 'Two or four'], ['Moves', 'A step, or chains of leaps'], ['Descendant', 'Chinese checkers']],
    build: buildHalma },
  { id: 'hearts', wing: 5, title: 'Hearts', date: '1880s CE', rail: 'Hearts',
    eyebrow: 'America, and the Black Lady', status: ['known', 'Still played'], game: 'hearts',
    body: [
      'Hearts turned the trick-taking game inside out: you try not to win the cards that count. Its likely ancestor is Reversis, popular in Spain around 1750. Hearts itself appears in the United States in the 1880s: the Standard Hoyle of 1887 says it had been played there for "the last five years".',
      'Black Lady, from 1909, added the queen of spades as a penalty of thirteen and the passing of cards before each hand, and became the American favourite. Shooting the moon, taking every penalty card to turn them on the others, is first recorded in Britain in 1939, where the game is also called Black Maria.',
      'Microsoft Windows shipped a game of Hearts, in fact Black Lady, with every version from Windows 3.1 to Windows 7.'
    ],
    facts: [['Players', 'Four, each for themselves'], ['Pass', 'Three cards: left, right, across, none'], ['Penalties', 'Hearts 1, queen of spades 13'], ['Game', '100: lowest wins']],
    build: buildHearts },
  { id: 'dotsboxes', wing: 5, title: 'Dots and Boxes', date: 'late 19th century CE', rail: 'Dots and Boxes',
    eyebrow: 'France', status: ['known', 'Rules survive in print'], game: 'dotsboxes',
    body: [
      'Dots and Boxes needs only a pencil and paper. The French mathematician Édouard Lucas, best known for the Tower of Hanoi puzzle, published it in the late 19th century as la pipopipette, and it has gone by many names since, from boxes to pigs in a pen.',
      'It looks simple, but it hides deep strategy. Strong players count the chains of boxes forming on the board and give a few boxes away on purpose, to force their opponent to open the long chains. The mathematician Elwyn Berlekamp wrote a whole book about it in 2000.'
    ],
    facts: [['Grid', '4 × 4 boxes'], ['Score', 'Close a box, draw again'], ['Win', 'Most boxes']],
    build: buildDotsBoard },
  { id: 'chinese', wing: 5, title: 'Chinese Checkers', short: 'Chinese Checkers', date: '1892 CE', rail: 'Chinese Checkers',
    eyebrow: 'Germany and the United States', status: ['known', 'Rules survive in print'], game: 'chinese',
    body: [
      'Chinese checkers is neither Chinese nor checkers. It began as Stern-Halma, "star Halma", which the German publisher Ravensburger brought out in 1892: Halma\'s race moved onto a six-pointed star, so that two, three, four or six players could each race their marbles into the opposite point.',
      'In 1928 the American firm J. Pressman & Co. sold the game as Hop Ching Checkers, and the brothers Bill and Jack Pressman soon renamed it Chinese checkers, to suit the fashion of the time for anything from the East. The name stuck, though the game has no Chinese origin.'
    ],
    facts: [['First published', 'Ravensburger, 1892, as Stern-Halma'], ['Renamed', 'J. Pressman & Co., USA, 1928'], ['Board', 'A star of 121 holes']],
    build: buildChinese },
  { id: 'landlord', wing: 5, title: 'The Landlord\'s Game', date: '1904 CE', rail: 'Landlord\'s Game',
    eyebrow: 'United States', status: ['known', 'Rules survive in the patent'], game: 'landlord',
    note: 'The board follows the drawing in Magie\'s patent, space for space. At the table you play the patent\'s rules against the Scribe, three times round by default or five as the patent has it.',
    body: [
      'Lizzie Magie was granted U.S. Patent 748,626 for The Landlord\'s Game on January 5, 1904. She meant it as a lesson. A follower of the economist Henry George, she wanted players to feel how land monopoly enriches landlords and ruins everyone else, and she gave the game two sets of rules: one that rewarded monopoly, and one that rewarded shared prosperity.',
      'For years players made their own boards, adding the streets of their own towns; Quakers in Atlantic City gave it theirs. In 1935 Parker Brothers bought a version from Charles Darrow, published it as Monopoly and credited him as its inventor. Magie\'s part came back to light in the 1970s, when Ralph Anspach dug up her patents while fighting Parker Brothers in court over his game Anti-Monopoly.'
    ],
    facts: [['Patent', 'U.S. 748,626, 1904'], ['Inventor', 'Lizzie Magie'], ['Descendant', 'Monopoly (1935)']],
    build: buildLandlord },
  { id: 'lattaque', wing: 5, title: 'L\'Attaque', date: '1909 CE', rail: 'L\'Attaque',
    eyebrow: 'France, then Britain', status: ['known', 'Rules survive in print'], game: 'lattaque',
    note: 'The pieces are painted for the hall, not copied from the printed figures, and where the lakes lie and the draw after 200 quiet moves are the hall\'s rules. With a friend at this screen, each army is shown only behind a hand-off screen.',
    body: [
      'Hermance Edan filed a French patent on 26 November 1908 for a "jeu de bataille avec pièces mobiles sur damier", a battle game with moving pieces on a chequered board, and it was granted in 1909. The historian Thierry Depaulis traces it to a game Edan had worked out in the 1880s. From 1910 the firm Au Jeu Retrouvé sold it as L\'Attaque, and it reached Britain before the First World War.',
      'Its idea was new to Western board games: each side sees only its own ranks. A piece is shown only when it fights, so a player bluffs, probes with Scouts and remembers what every fight revealed. The armies are those of the Belle Époque, from a Commander-in-chief down to sergeants, with sappers who clear mines and a spy who alone can take the commander.',
      'In 1925 H. P. Gibson & Sons of London bought the rights and sold it for some fifty years, first as L\'Attaque and later as The Attack; their Tri-tactics of 1932 joined it to its sea and air cousins, Dover Patrol and Aviation. Stratego, first published in the Netherlands in 1946, is very nearly the same game with more pieces. L\'Attaque has been called a descendant of the Chinese animal game Jungle, in Wing VI, but R. C. Bell pointed out that Jungle was first published in the twentieth century, too late to be its parent.'
    ],
    facts: [['Patent', 'France, filed 1908, granted 1909'], ['Inventor', 'Hermance Edan'], ['Board', '9 × 10 squares, with three lakes'], ['Descendant', 'Stratego (1946)']],
    build: buildLattaque },
  { id: 'gin', wing: 5, title: 'Gin Rummy', date: '1909 CE', rail: 'Gin Rummy',
    eyebrow: 'New York, then Hollywood', status: ['known', 'Still played'], game: 'gin',
    body: [
      'Gin rummy was worked out in New York in 1909, or a year or two later, by Elwood T. Baker, a whist and bridge player, and his son C. Graham Baker, who named it gin, after the drink. It came from the older rummies: pagat.com names Conquian and the American game of rum, and David Parlett sees Conquian as its forerunner.',
      'For thirty years it stayed a New York game. Then in 1941 it became a Hollywood craze, and from there it spread across the country; the next year The Bridge World published laws for it. A survey of 1947 found that as many people had learned gin during the Second World War as had learned pinochle, cribbage, poker and bridge put together.',
      'Ten cards, one draw and one discard a turn, and the knock: stop the hand whenever your unmatched cards come to ten or less, and hope the other player cannot undercut you.'
    ],
    facts: [['Players', 'Two'], ['Deal', 'Ten cards each'], ['Knock', 'Deadwood 10 or less; gin with none'], ['Game', '100 points']],
    build: buildGin },
  { id: 'bridge', wing: 5, title: 'Contract Bridge', date: '1925 CE', rail: 'Contract Bridge',
    eyebrow: 'From whist, by way of London and New York', status: ['known', 'Still played'], game: 'bridge',
    note: 'The Scribes bid a simple natural system of their own: points, five-card majors, 1NT on 15 to 17.',
    body: [
      'Bridge grew out of whist. Biritch, or Russian whist, brought in the dummy hand, no-trump play and the score kept above and below the line; John Collinson printed its rules in London in 1886. Bridge whist was the rage of Britain and America in the 1890s, and London\'s Portland Club took it up in 1894. Auction bridge, from 1904, let the players bid against each other for the right to name trumps.',
      'Contract bridge added one idea: only the tricks you bid count towards a game, so the auction became the heart of the game. Players had tried it before, but in 1925, on a cruise, Harold Vanderbilt rewrote the scoring and added vulnerability, and his rules swept the world. By 1941 a survey found bridge played in 44 per cent of American households.',
      'The first official world championship was held in Budapest in 1937, and the World Bridge Federation was founded in 1958. Today bridge is a mind sport, played in clubs, at tournaments and online.'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Auction', 'One to seven, clubs to no trumps'], ['Dummy', 'Declarer\'s partner, face up'], ['Game here', 'Chicago (four deals) or a rubber']],
    build: buildBridge },
  { id: 'spades', wing: 5, title: 'Spades', date: 'late 1930s CE', rail: 'Spades',
    eyebrow: 'Cincinnati, then the world', status: ['known', 'Still played'], game: 'spades',
    body: [
      'Spades is a whist game with a bridge-like bid, simplified: spades are always trumps, and each player says how many tricks they will take. The bridge writer George Coffin traced it to Cincinnati, Ohio, between 1937 and 1939.',
      'American soldiers carried it round the world in the Second World War, and veterans brought it home, where with the GI Bill it took hold in colleges and home games. It stayed popular wherever American troops were stationed.',
      'Its scoring punishes greed as well as failure: every trick over the bid is a bag, and ten bags cost a hundred points. The nil bid, promising to take nothing, turns a hopeless hand into a hundred.'
    ],
    facts: [['Players', 'Four, in two partnerships'], ['Trumps', 'Always spades'], ['Score', '10 a trick bid; bags cost 100 at ten'], ['Game', '500 points']],
    build: buildSpades },
  { id: 'kalah', wing: 5, title: 'Kalah', date: '1940 CE', rail: 'Kalah',
    eyebrow: 'United States', status: ['known', 'Rules survive in print'], game: 'kalah',
    body: [
      'Kalah is mancala made for the modern West. William Julius Champion Jr., a Yale graduate, devised it in 1940 from the African and Asian sowing games he had read about, began selling it in 1944, and patented it in the 1950s. His Kalah Game Company, founded in 1958 in Holbrook, Massachusetts, made sets into the 1970s.',
      'Champion sold it as an educational game, and towns and schools held Kalah tournaments in the early 1960s. It became a favourite of computer scientists too: programs could play some sizes perfectly by 2001, and later analysis shows that with perfect play the first player usually wins.'
    ],
    facts: [['Inventor', 'William Julius Champion Jr., 1940'], ['Made in', 'Holbrook, Massachusetts'], ['Family', 'Mancala']],
    build: buildKalah },
  { id: 'hex', wing: 5, title: 'Hex', date: '1942 CE', rail: 'Hex',
    eyebrow: 'Copenhagen and Princeton', status: ['known', 'Rules survive in print'], game: 'hex',
    body: [
      'The Danish poet and mathematician Piet Hein invented Hex at the Niels Bohr Institute in Copenhagen and published it in the newspaper Politiken on 26 December 1942, under the name Polygon. In 1948 or 1949 John Nash came up with the same game at Princeton, where his fellow students called it Nash, or John. Parker Brothers sold it as Hex in 1952, and Martin Gardner wrote it up in Scientific American in 1957.',
      'Hex has two remarkable properties. It can never be drawn, because a full board always holds exactly one winning chain. And Nash proved that the first player can always win with perfect play, without showing how: the argument is called strategy stealing. That is why players today often use the swap rule. Here you always move first, and you can turn the swap rule on for an even game.'
    ],
    facts: [['Invented', 'Piet Hein, 1942; John Nash, 1948–49'], ['Board', 'A rhombus of hexagons, 11 × 11 by tradition'], ['Draws', 'Impossible']],
    build: buildHex },
  { id: 'wing6', wing: 6, title: 'Games of the World', short: 'Wing VI', date: 'Across the oceans', rail: 'Wing VI',
    eyebrow: 'Wing VI · Librarium Archives', status: null, begin: 'mutorere',
    body: [
      'The other wings follow one long road, from Egypt and Mesopotamia through Europe to the shop shelf. But play has many homelands. This wing gathers games from the Pacific, Africa, Asia and the Great Plains: some ancient, some first written down by visitors, most still played today.',
      'All nineteen tables are open: Mū tōrere from Aotearoa New Zealand, Shogi, Gomoku and Hanafuda from Japan, Ganjifa from Mughal India, Ma Diao and Jungle from China, Zohn Ahl from the Kiowa, Nard from Iran and the Caucasus, Makruk from Thailand, Bagh-chal from Nepal, Kōnane from Hawaiʻi, Yut Nori and Janggi from Korea, Fanorona from Madagascar, Bao from the Swahili coast, Morabaraba from southern Africa, and Seega and Tâb from Egypt.'
    ],
    facts: [['Tables', 'Mū tōrere, Shogi, Gomoku, Hanafuda, Ganjifa, Ma Diao, Jungle, Zohn Ahl, Nard, Makruk, Bagh-chal, Kōnane, Yut Nori, Janggi, Fanorona, Bao, Morabaraba, Seega, Tâb']],
  },
  { id: 'mutorere', wing: 6, title: 'Mū tōrere', date: 'first described in 1917', rail: 'Mū tōrere',
    eyebrow: 'Aotearoa New Zealand · Māori', status: ['known', 'Still played'], game: 'mutorere',
    body: [
      'Mū tōrere is a Māori game for two, played on a star of eight arms, the kewai, round a centre, the pūtahi, drawn on the ground or carved in wood. The board has been likened to an octopus. Each player has four men, and the aim is to leave the other player no move at all.',
      'It was first described in print by Elsdon Best in 1917. Scholars still debate whether it is wholly Māori or partly an answer to the draughts that settlers brought, and accounts of its rules differ. It looks simple, but settlers who thought so are said to have lost to it again and again. Played perfectly, it is a draw.'
    ],
    facts: [['Board', 'Eight arms and a centre'], ['Men', 'Four each'], ['Win', 'Leave the other side no move']],
    build: buildMuTorere },
  { id: 'shogi', wing: 6, title: 'Shogi', short: 'Shogi (Japanese Chess)', date: 'oldest pieces c. 1058 CE', rail: 'Shogi',
    eyebrow: 'Japan', status: ['known', 'Still played'], game: 'shogi',
    body: [
      'Shogi, Japanese chess, belongs to the same family as chaturanga and xiangqi. The oldest pieces yet found, sixteen of them, were dug up at Kōfuku-ji in Nara beside a wooden plaque dated 1058, and they already have the five-sided shape of modern pieces.',
      'Both sides\' pieces are the same colour: only the way a piece points shows whose it is. That made possible shogi\'s great invention of the 16th century, the drop. A captured piece changes sides, and its captor can put it back on the board later, so the game never thins out. Ōhashi Sōko set down the standard rules in 1636.'
    ],
    facts: [['Board', '9 × 9'], ['Pieces', 'One colour, pointing at the enemy'], ['Drops', 'Captured pieces come back into play']],
    build: buildShogi },
  { id: 'gomoku', wing: 6, title: 'Gomoku', date: 'named renju in 1899', rail: 'Gomoku',
    eyebrow: 'Japan', status: ['known', 'Still played'], game: 'gomoku',
    body: [
      'Gomoku narabe, "five pieces in a row", is played with the stones and board of Go: whoever first sets five stones in an unbroken line wins. Games of getting five in a row are played across East Asia, as wuziqi in China, omok in Korea and caro in Vietnam.',
      'On 6 December 1899 the Japanese journalist Kuroiwa Ruikō gave the serious game the name renju, "connected pearls", in his newspaper Yorozu Chōhō. Renju later put restrictions on black, the first player, and with good reason: in 1994 Victor Allis showed by computer that in freestyle gomoku on a 15 × 15 board, black can always win.'
    ],
    facts: [['Board', '15 × 15, or a Go board'], ['Renju', 'Named by Kuroiwa Ruikō, 1899'], ['Solved', 'A first-player win (Allis, 1994)']],
    build: buildGomoku },
  { id: 'koikoi', wing: 6, title: 'Hanafuda', short: 'Hanafuda (Koi-koi)', date: 'Edo period onward', rail: 'Hanafuda',
    eyebrow: 'Japan', status: ['known', 'Still played'], game: 'koikoi',
    body: [
      'Hanafuda, "flower cards", emerged in Edo-period Japan after repeated bans on Western-style playing cards. There are no numbers and no suits as Europe knew them: forty-eight small cards in twelve suits, one for each month, each shown by its plant, from the pine of January to the paulownia of December. By the 19th century the twelve-month pack was standard.',
      'Each month has four cards, some worth more than others: brights such as the crane and the moon, animals such as the boar and the deer, poem ribbons, and plain cards. In 1889 a small company in Kyoto was founded to make hanafuda packs. It was called Nintendo.',
      'Koi-koi, the game at this table, is a two-player matching game: collect combinations, then decide whether to stop or to call "koi-koi" and push your luck. These cards are drawn in our own simple style, not copied from a printed pack.'
    ],
    facts: [['Cards', '48, four for each month'], ['Kinds', 'Brights, animals, ribbons, plain'], ['Maker', 'Nintendo, founded 1889 for hanafuda'], ['Game here', 'Koi-koi, for two']],
    build: buildKoikoi },
  { id: 'ganjifa', wing: 6, title: 'Ganjifa', date: '16th century CE', rail: 'Ganjifa',
    eyebrow: 'Persia and Mughal India', status: ['recon', 'Rules partly reconstructed'], game: 'ganjifa',
    note: 'Our own paintings after the style of Mughal packs. The game at this table is a modern reconstruction from English and Indian accounts of the 19th to the 21st centuries: the order of the cards, the opening by the mir, the hukm and the rule of following are theirs, but how they scored and some of the leads are not recorded well, and the hall fills those gaps.',
    body: [
      'Ganjifa are round cards, painted by hand and lacquered. They came to India from Persia and were popular at the Mughal court in the 16th century: in 1527 the emperor Babur sent a pack as a gift. Court packs were made of ivory inlaid with stones, or of tortoiseshell; bazaar packs of wood, palm leaf, stiffened cloth or pasteboard.',
      'A Mughal pack has 96 cards in eight suits of twelve: ten numerals and two court cards, the mir (king) and the wazir (minister). The suits are slaves, crowns, swords, red gold coins, harps, bills of exchange, white gold coins and cloth. In Dashavatara packs the ten suits are the ten avatars of Vishnu, from the fish and the tortoise onwards.',
      'The game is for three or more players, each for themselves, taking tricks without trumps. In half the suits the numerals rank backwards, the ace highest, and which suit leads depends on whether the game is played by day or by night. Western cards and their games pushed ganjifa aside in the 20th century, but it is still painted in Sawantwadi, Odisha and Bishnupur, among other places.'
    ],
    facts: [['Mughal pack', '96 cards, eight suits'], ['Court cards', 'Mir and wazir'], ['Dashavatara', 'Ten suits, the avatars of Vishnu'], ['Game here', 'Three players, by day or by night']],
    build: buildGanjifa },
  { id: 'madiao', wing: 6, title: 'Ma Diao', date: 'by c. 1600 CE', rail: 'Ma Diao',
    eyebrow: 'China · the late Ming', status: ['recon', 'Rules partly reconstructed'], game: 'madiao',
    note: 'The table plays the heart of the game, eight tricks with the banker needing two, and its main payments. The faces are our own drawings, not copies of a pack.',
    body: [
      'Ma diao was the great card game of late Ming China. It was played with forty money cards in four suits, Cash, Strings of cash, Myriads and Tens of Myriads, the units a merchant counted in. The pack was recorded in the 15th century, and the writers Pan Zhiheng and Feng Menglong set down the rules in the early 17th.',
      'Three players stand together against the banker, who has to take two of the eight tricks; the name is often read as a horse with one leg lifted. The high cards showed heroes of the novel Water Margin. The Kangxi Emperor banned the making and selling of the cards in 1691, but officials and even the imperial family went on playing.',
      'Under the Qing the rules grew ever more elaborate. Later games dropped the Tens suit, and games of drawing and discarding with several three-suited packs led, in the 19th century, to mahjong, whose circles, bamboo and characters still echo the coins, strings and myriads.'
    ],
    facts: [['Pack', '40 money cards, four suits'], ['Players', 'Four: a banker against three'], ['Banker', 'Must take two of eight tricks'], ['Descendant', 'Mahjong']],
    build: buildMadiao },
  { id: 'makruk', wing: 6, title: 'Makruk', date: 'traditional', rail: 'Makruk',
    eyebrow: 'Thailand', status: ['known', 'Still played'], game: 'makruk',
    body: [
      'Makruk, Thai chess, is a cousin of chess from the same Indian ancestor, chaturanga. Its pieces keep moves that European chess gave up: the met, the counsellor beside the king, steps only one square diagonally, like the Persian firzan, and the khon moves like a shogi silver general. Cambodia plays nearly the same game as ouk chaktrang.',
      'The pawns are cowrie shells, set out on the third rank, and a pawn that reaches the sixth rank is turned over to show its promotion. Endgames are timed by counting: the side behind counts its moves, and if the count runs out before mate, the game is drawn. It is still played across Thailand today.'
    ],
    facts: [['Ancestor', 'Chaturanga'], ['Pawns', 'Cowrie shells, promoted on the sixth rank'], ['Cousin', 'Ouk chaktrang, Cambodia']],
    build: buildMakruk },
  { id: 'baghchal', wing: 6, title: 'Bagh-chal', short: 'Bagh-chal (Tigers and Goats)', date: 'traditional', rail: 'Bagh-chal',
    eyebrow: 'Nepal', status: ['known', 'Still played'], game: 'baghchal',
    body: [
      'Bagh-chal, "the tigers\' move", is the hunt game of Nepal. Four tigers face twenty goats on a board of lines like alquerque\'s: the tigers try to eat five goats, and the goats try to hem every tiger in so that none can move.',
      'Hunt games that pit a few strong pieces against many weak ones are played all over South Asia, from the lambs and tigers of southern India to the tiger games of Bengal. In Nepal, Bagh-chal is played on boards scratched on the ground as well as on cast brass sets with tiger and goat pieces.',
      'You may lead either side. The goats are the harder, more patient role. Once all twenty are down, no position may repeat, so the goats cannot simply wait.'
    ],
    facts: [['Board', '5 × 5 points with diagonals'], ['Sides', '4 tigers, 20 goats'], ['Tigers win', 'By taking five goats'], ['Goats win', 'By leaving no tiger a move']],
    build: buildBaghchal },
  { id: 'jungle', wing: 6, title: 'Jungle', short: 'Jungle (Dou Shou Qi)', date: '20th century', rail: 'Jungle',
    eyebrow: 'China', status: ['known', 'Still played'], game: 'jungle',
    body: [
      'Dou shou qi, "the game of fighting animals", is a Chinese board game known in English as Jungle. Its history is obscure: it is a modern game, played in China in the 20th century, and it reached Britain in printed sets such as Waddington\'s Jungle King in the 1950s.',
      'Each side has eight animals, ranked from the elephant down to the rat, and a stronger animal eats a weaker one. The rat is the exception: it alone can kill the elephant, by creeping into its ear, so the story goes. The rat can also swim, while the lion and the tiger leap the rivers in one bound.',
      'The aim is not to take every animal but to walk one into the enemy\'s den, past the three traps that guard it, where even an elephant is helpless.'
    ],
    facts: [['Board', '7 × 9, with two rivers'], ['Animals', 'Eight each, elephant down to rat'], ['Win', 'Enter the enemy den']],
    build: buildJungle },
  { id: 'zohnahl', wing: 6, title: 'Zohn Ahl', date: 'recorded in the 1890s', rail: 'Zohn Ahl',
    eyebrow: 'The Kiowa, on the southern Great Plains', status: ['known', 'Rules recorded by Culin'], game: 'zohnahl',
    note: 'The blanket, stones and staves are drawn for the hall from Culin\'s description, not copied from a Kiowa board. The game as the Kiowa play and remember it may differ from Culin\'s account; the Kiowa Tribe is the authority on its own games.',
    body: [
      'Zohn Ahl (in Kiowa, tsòñ:áugyà) was played by the Kiowa people on a blanket or a cotton cloth. Forty stones were laid in a circle, in four tens, and a flat stone, the ahl stone, was set in the middle: each player threw a handful of four staves down hard against it, and counted how they fell.',
      'The staves were split sticks of willow or elm, round on one side and flat on the other; three were marked on the flat side in red, and the fourth, the sahe, in blue, black or green. Two gaps across the circle were creeks, and a marker that landed at the near bank fell in and went back to the start; the other two gaps were dry branches, and meant nothing. The two sides\' awls ran round in opposite ways, and an awl that landed on the other side\'s whipped it back. Counters changed hands with every fall and every whipping, and a side that won them all won the game.',
      'Stewart Culin, of the University of Pennsylvania\'s museum and later the Brooklyn Museum, described the game in Chess and Playing-Cards (1898) and in Games of the North American Indians (1907), his survey of games across the continent. Games of this kind, a circle of counting places and thrown staves, were played by many peoples of the Plains and the Southwest, and Zohn Ahl is often given as the example of them all.'
    ],
    facts: [['People', 'Kiowa'], ['Board', 'Forty stones round the ahl stone, with two creeks'], ['Throws', 'Four staves, one marked as the sahe'], ['Recorded by', 'Stewart Culin, 1898 and 1907']],
    build: buildZohnahl },
  { id: 'konane', wing: 6, title: 'Kōnane', date: 'by 1778–79', rail: 'Kōnane',
    eyebrow: 'Hawaiʻi', status: ['known', 'Still played'], game: 'konane',
    body: [
      'Kōnane is a Hawaiian game of capture. Old boards, papamū, were cut into large flat stones as rows of small hollows, and the pieces were black lava and white coral; one such stone survives at Puʻuhonua o Hōnaunau. Captain James Cook\'s expedition saw the game played during its visit in 1778–79.',
      'The board starts full. Two stones are lifted to open it, and from then on every move is a jump that takes a stone, so the board empties as the game goes on. The first player who cannot jump loses, and a draw is impossible. Mathematicians have shown that judging a large board is extremely hard.'
    ],
    facts: [['Board', '8 × 8 here; old boards came in many sizes'], ['Stones', 'Black lava and white coral'], ['Win', 'Be the last able to capture']],
    build: buildKonane },
  { id: 'yut', wing: 6, title: 'Yut Nori', date: 'traditional', rail: 'Yut Nori',
    eyebrow: 'Korea', status: ['known', 'Still played'], game: 'yut',
    body: [
      'Yut nori is the Korean family game of the New Year, played at Seollal and at the first full moon. Instead of dice, players throw four sticks, flat on one side and round on the other, and count the flat sides that land up: do (a pig, one step), gae (a dog, two), geol (a sheep, three), yut (a cow, four) and mo (a horse, five).',
      'Each side races four pieces round a board of 29 stations, taking shortcuts across the middle from the corners. Pieces of one side can travel stacked, landing on an enemy sends it home, and a yut or a mo earns another throw. Its origin is uncertain; it is often traced to the Three Kingdoms period.'
    ],
    facts: [['Sticks', 'Four, flat on one side'], ['Board', '29 stations'], ['Pieces', 'Four each, which can travel stacked']],
    build: buildYut },
  { id: 'janggi', wing: 6, title: 'Janggi', date: 'traditional', rail: 'Janggi',
    eyebrow: 'Korea', status: ['known', 'Still played'], game: 'janggi',
    body: [
      'Janggi, Korean chess, grew from Chinese xiangqi and keeps its board of nine files and ten rows, its palaces and most of its pieces, but drops the river, so elephants and soldiers range freely. Its cannon must jump to move at all, and its eight-sided pieces come in three sizes, the generals largest.',
      'The sides are named Cho and Han, after the rival states of the Chu–Han contention that followed the fall of the Qin dynasty in China. Older men still play it in Korean city parks, and the first world tournament was held in 2009. A game can be won on points: when neither side can force mate, the material left on the board decides.'
    ],
    facts: [['Board', '9 × 10 points, no river'], ['Sides', 'Cho (blue) and Han (red)'], ['Unusual', 'Passing is allowed']],
    build: buildJanggi },
  { id: 'fanorona', wing: 6, title: 'Fanorona', date: 'traditional', rail: 'Fanorona',
    eyebrow: 'Madagascar', status: ['known', 'Still played'], game: 'fanorona',
    body: [
      'Fanorona is a game of Madagascar, widely played there, and the full game, fanoron-tsivy, is played on five rows of nine points joined by lines and diagonals. It looks like alquerque, but its captures are its own: a stone takes by moving up to an enemy line or by moving away from one, and the whole unbroken line falls at once.',
      'A Malagasy legend tells how King Ralambo chose his heir by summoning his sons while pretending to be ill. The elder was so absorbed in a fanorona problem that the younger, Andrianjaka, arrived first and became king. In 2007 computer scientists showed that, played perfectly, the game is a draw.'
    ],
    facts: [['Board', '5 × 9 points'], ['Stones', '22 each'], ['Capture', 'By approach or withdrawal']],
    build: buildFanorona },
  { id: 'bao', wing: 6, title: 'Bao', date: 'in verse by the 1820s', rail: 'Bao',
    eyebrow: 'East Africa · the Swahili coast', status: ['known', 'Still played'], game: 'bao',
    body: [
      'Bao, Swahili for "board", is the mancala of East Africa, most popular among the Swahili of Tanzania and Kenya, and one of the most complex of all mancala games. The board has four rows of eight pits, two for each player, and a larger square pit, the nyumba or house, with powers of its own.',
      'The poet Muyaka bin Haji of Mombasa praised the game in verse in the 1820s. In Bao la Kiswahili, the masters\' version, players start with most of their 32 seeds in hand and sow them in one by one. Zanzibar\'s bao masters are held in high respect, and tournaments are held in Tanzania, Zanzibar, Kenya and Malawi.',
      'This table plays Bao la Kujifunza, the learners\' game: every seed starts on the board, two to a pit, and the house is an ordinary pit. Captures still fly from one end of the row to the other.'
    ],
    facts: [['Board', 'Four rows of eight pits'], ['Seeds', '64'], ['Win', 'Empty the other inner row']],
    build: buildBao },
  { id: 'morabaraba', wing: 6, title: 'Morabaraba', date: 'traditional', rail: 'Morabaraba',
    eyebrow: 'South Africa, Botswana and Lesotho', status: ['known', 'Still played'], game: 'morabaraba',
    body: [
      'Morabaraba is the mill game of southern Africa, known as mlabalaba, umlabalaba and mmela among other names. Its own name comes from the Southern Sotho moraba-raba, "to mill" or "to go round in a circle". The pieces are called cows, and it is a favourite of young herders, who scratch the board into the ground.',
      'Some have said British settlers brought it, but rock engravings said to be about 800 years old point to an older African history. Today it is a recognised sport: Mind Sports South Africa runs leagues, and world championships have been held since 1997.'
    ],
    facts: [['Pieces', '12 cows each'], ['Board', '24 points, with diagonals'], ['Championships', 'Since 1997']],
    build: buildMorabaraba },
  { id: 'seega', wing: 6, title: 'Seega', date: 'recorded in the 1820s', rail: 'Seega',
    eyebrow: 'Egypt · recorded by Edward Lane', status: ['known', 'Rules survive in writing'], game: 'seega',
    body: [
      'Seega is a game of the Nile valley, played on rows of cups scooped in the ground or cut in stone. Edward William Lane, an English scholar who lived in Cairo in the 1820s and 1830s, described it in his Manners and Customs of the Modern Egyptians (1836): boards of five, seven or nine rows, with twelve pieces each on the five-row board, the khamsáwee seega.',
      'The pieces, called kelbs or "dogs", go down two at a time until only the centre is empty. Then the game becomes a fight of pincers: a piece trapped between two enemies along a line is lifted off, and a player keeps capturing for as long as they can.',
      'Versions of it are still played in North Africa and the Middle East. Lane gives no rule for a game that stalls behind walls of pieces, so the table settles that by count after twenty quiet moves each.'
    ],
    facts: [['Board', '5 × 5 cups'], ['Pieces', '12 each, placed two at a time'], ['Capture', 'Trap a piece between two of yours'], ['Source', 'Edward Lane, 1836']],
    build: buildSeega },
  { id: 'tab', wing: 6, title: 'Tâb', date: 'recorded in the 1820s', rail: 'Tâb',
    eyebrow: 'Egypt · recorded by Edward Lane', status: ['known', 'Rules survive in writing'], game: 'tab',
    body: [
      'Tâb is a race and a battle at once. In Egypt it was played on four rows of squares drawn in the dust or cut in a plank, with pieces of stone on one side and red brick or tile on the other. Edward Lane recorded it in 1836, beside seega.',
      'The dice are four slips of palm stick, white on one face. One white face is a tâb, and a piece cannot leave home until its owner throws one. After that, pieces chase each other round the middle rows, knock out any enemy they land on, and may make one raid through the enemy\'s home row.',
      'Lane also describes pieces joining into stacks that split again on a tâb. The table leaves stacking out and moves each throw as it is made, to keep the game easy to follow.'
    ],
    facts: [['Board', '4 rows of 9 squares'], ['Dice', 'Four palm sticks: 1, 2, 3, 4 or 6'], ['Goal', 'Take every enemy piece'], ['Source', 'Edward Lane, 1836']],
    build: buildTab },
  { id: 'nard', wing: 6, title: 'Nard', short: 'Nard (Long Nardy)', date: 'traditional', rail: 'Nard',
    eyebrow: 'Iran, the Caucasus and Russia', status: ['known', 'Still played'], game: 'nard',
    body: [
      'Nard is the Persian branch of the tables family, and long nard, played today from Iran and Azerbaijan to Georgia, Armenia and Russia, is its most popular form. It is likely descended from nardshir, the ancient Persian game that the Tables exhibit in Wing III describes.',
      'It is played on a backgammon board, but everything else is different. All fifteen checkers start on one point, the head, and both sides run the same way round the board. Nobody hits: a single checker holds its point, so the game is about building blocks in the other player\'s path, short of a full wall of six.'
    ],
    facts: [['Board', '24 points, as backgammon'], ['Start', 'All fifteen on the head'], ['Hitting', 'None: one checker holds a point'], ['Played', 'Iran, the Caucasus, Russia']],
    build: buildNard },
  { id: 'next', wing: 6, title: 'From These Tables to Yours', short: 'Librarium', date: 'Today', rail: 'Today',
    eyebrow: 'Librarium Games', status: null,
    body: [
      'From Senet to the Landlord\'s Game, every table in this hall began with someone deciding how a game should feel. Five thousand years on, people still gather to throw dice, shuffle tiles and corner each other\'s kings, and Librarium Games carries the tradition on with tables of its own.'
    ],
    games: [
      { name: 'Phoenix Farm', url: 'https://librarium.games/phoenix-farm/', text: 'Raise magical firebirds and harvest their feathers for gold. For 1 to 6 players.' },
      { name: 'Calendra', url: 'https://librarium.games/calendra/', text: 'A Celtic game of runes, about controlling the seasons through deception.' },
      { name: 'The Great Chase', url: 'https://librarium.games/the-great-chase/', text: 'A cooperative game for 1 to 6 players that tests your teamwork.' },
      { name: 'Royal Threadcount', url: 'https://librarium.games/royal-threadcount/', text: 'Also playable online on Tabletopia.' },
    ],
    facts: [],
    link: ['Visit Librarium Games', 'https://librarium.games/'] },
];

/* ------------------------------------------------------------ games */
// Rules live in js/rules.js; this adds where pieces sit in 3D and how they look.
const { ur: UR_RULES, senet: SENET_RULES } = window.LibrariumRules;
const UR = Object.assign(UR_RULES, {
  local(pl, pos, i) {
    if (pos === 0 || pos === 15) {
      const z = pl === 0 ? 0.36 : -0.36;
      return new THREE.Vector3(pos === 0 ? -0.78 + i * 0.075 : 0.78 - i * 0.075, TOP, z);
    }
    let r, c;
    if (pos <= 4) { r = pl === 0 ? 2 : 0; c = 4 - pos; }
    else if (pos <= 12) { r = 1; c = pos - 5; }
    else { r = pl === 0 ? 2 : 0; c = pos === 13 ? 7 : 6; }
    return new THREE.Vector3(urCellX(c), this.surface, urCellZ(r));
  },
  makePieces(group) {
    const side = new THREE.MeshStandardMaterial({ color: 0xd8c9a6, roughness: 0.5 });
    const sideD = new THREE.MeshStandardMaterial({ color: 0x18213e, roughness: 0.45 });
    const geo = new THREE.CylinderGeometry(0.058, 0.062, 0.03, 28);
    const tops = [urPieceTop(true), urPieceTop(false)];
    return [0, 1].map(pl => Array.from({ length: 7 }, () => {
      const top = new THREE.MeshStandardMaterial({ map: tops[pl], roughness: 0.45, emissive: 0x000000 });
      const s = (pl ? sideD : side).clone();
      const m = new THREE.Mesh(geo, [s, top, s]); m.userData.mats = [s, top];
      group.add(m); return m;
    }));
  },
  pieceH: 0.015,
});
const SENET = Object.assign(SENET_RULES, {
  local(pl, sq, i) {
    if (sq === 31) return new THREE.Vector3(0.32 + i * 0.09, TOP, pl === 0 ? 0.37 : -0.37);
    const { x, z } = seCell(sq); return new THREE.Vector3(x, this.surface, z);
  },
  makePieces(group) {
    const geos = [spoolGeo(), coneGeo()];
    const cols = [0xe7d9b8, 0x22324f];
    return [0, 1].map(pl => Array.from({ length: 5 }, () => {
      const mat = new THREE.MeshStandardMaterial({ color: cols[pl], roughness: 0.4, metalness: pl ? 0.1 : 0 });
      const m = new THREE.Mesh(geos[pl], mat); m.userData.mats = [mat];
      group.add(m); return m;
    }));
  },
  pieceH: 0,
});
const R = window.LibrariumRules;
const GAMES = { ur: UR, senet: SENET, morris: R.morris, oware: R.oware, brandubh: R.brandubh, tables: R.tables, shatranj: R.shatranj, foxgeese: R.foxgeese, draughts: R.draughts, goose: R.goose, reversi: R.reversi, dotsboxes: R.dotsboxes, halma: R.halma, go: R.go, alquerque: R.alquerque, xiangqi: R.xiangqi, snakes: R.snakes, tarocchi: R.tarocchi, mutorere: R.mutorere, konane: R.konane, fanorona: R.fanorona, chess: R.chess, shogi: R.shogi, yut: R.yut, pachisi: R.pachisi, mahjong: R.mahjong, bao: R.bao, landlord: R.landlord, chinese: R.chinese, hex: R.hex, gomoku: R.gomoku, dominoes: R.dominoes, tablut: R.tablut, makruk: R.makruk, kalah: R.kalah, cribbage: R.cribbage, morabaraba: R.morabaraba, ludo: R.ludo, janggi: R.janggi, chaturaji: R.chaturaji, seega: R.seega, tab: R.tab, baghchal: R.baghchal, fourseasons: R.fourseasons, hounds: R.hounds, latrunculi: R.latrunculi, patolli: R.patolli, mansion: R.mansion, lifegame: R.lifegame, jungle: R.jungle, chaturanga: R.chaturanga, whist: R.whist, rithmo: R.rithmo, lewischess: R.lewischess, courier: R.courier, hazard: R.hazard, piquet: R.piquet, bezique: R.bezique, scopa: R.scopa, euchre: R.euchre, patience: R.patience, karnoffel: R.karnoffel, ombre: R.ombre, conquian: R.conquian, cassino: R.cassino, hearts: R.hearts, pinochle: R.pinochle, skat: R.skat, nard: R.nard, xii: R.xii, koikoi: R.koikoi, idraughts: R.idraughts, hnefatafl: R.hnefatafl, primero: R.primero, madiao: R.madiao, popejoan: R.popejoan, nainjaune: R.nainjaune, bellhammer: R.bellhammer, lattaque: R.lattaque, ganjifa: R.ganjifa, zohnahl: R.zohnahl, faro: R.faro, ecarte: R.ecarte, gin: R.gin, spades: R.spades, bridge: R.bridge };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* --------------------------------------------------------- tweens */
const tweens = [];
const ease = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
function tween(dur, fn, e = ease) {
  return new Promise(res => tweens.push({ t: 0, dur: reduceMotion ? dur * 0.35 : dur, fn, e, res }));
}
// Finish every running animation at once, so a table rebuilt from its state is not pulled about afterwards.
function settleTweens() { for (const tw of tweens.splice(0)) { try { tw.fn(tw.e(1)); } catch (e) { /* a mesh already gone */ } tw.res(); } }
async function hop(mesh, to, dur = 0.17, h = 0.05) {
  const from = mesh.position.clone();
  await tween(dur, k => { mesh.position.lerpVectors(from, to, k); mesh.position.y += Math.sin(k * Math.PI) * h; }, k => k);
}

/* ----------------------------------------------------- presenters
 * Each game's presenter turns rule moves into meshes on the board:
 *   setup(ex)       place pieces for a fresh game
 *   meshesFor(m)    what the visitor clicks to make move m (may be empty)
 *   ringFor(m)      where to draw the destination ring for m
 *   play(m)         apply m to the rules and animate it; resolves to the rules' result
 *   score()         [[label, value], [label, value], suffix] for the HUD
 *   prompt()        what to tell the visitor on their turn */
function racePresenter(G) {
  return {
    camW: G.camW || (G.id === 'senet' ? 1.62 : 1.78),
    intro: () => `You play the ${G.sides[0]}, nearest to you. Throw to begin.`,
    setup(ex) {
      if (!ex.pieces) ex.pieces = G.makePieces(ex.group);
      this.meshes = ex.pieces;
      // A table for more than two has a set of pieces for every seat it can hold; those of empty seats are put away.
      this.meshes.forEach((list, pl) => list.forEach((m, i) => {
        m.visible = pl < G.pos.length; if (!m.visible) return;
        const v = G.local(pl, G.pos[pl][i], i); v.y += G.pieceH; m.position.copy(v);
      }));
    },
    meshesFor(m) {
      const a = [this.meshes[m.pl][m.i]];
      if (G.id === 'ur' && m.from === 0) G.pos[m.pl].forEach((p, i) => { if (p === 0 && i !== m.i) a.push(this.meshes[m.pl][i]); });
      return a;
    },
    ringFor(m) { if (m.water) { const c = seCell(27); return V3(c.x, G.surface, c.z); } return G.local(m.pl, m.to, m.i); },
    fromFor(m) { return G.local(m.pl, m.from, m.i); },
    async play(m) {
      const tok = play.token, mesh = this.meshes[m.pl][m.i];
      for (const s of G.steps(m)) {
        if (tok !== play.token) return {};
        const p = s === 27 && G.id === 'senet' ? (() => { const c = seCell(27); return V3(c.x, G.surface, c.z); })() : G.local(m.pl, s, m.i);
        p.y += G.pieceH;
        const off = (G.id === 'ur' && s === 15) || s === 31 || (G.bigHop && G.bigHop(m, s));
        await hop(mesh, p, off ? 0.32 : 0.17, off ? 0.12 : 0.05);
      }
      const res = G.apply(m);
      for (const o of res.moved) {
        if (tok !== play.token) return res;
        const v = G.local(o.pl, G.pos[o.pl][o.i], o.i); v.y += G.pieceH;
        await hop(this.meshes[o.pl][o.i], v, 0.45, 0.16);
      }
      return res;
    },
    score: () => (G.score ? G.score() : [['You', G.home(0) + '/' + G.N], ['Scribe', G.home(1) + '/' + G.N], 'borne off']),
    scores: () => (G.scores ? G.scores() : null),
    prompt: () => 'Throw when you are ready.',
  };
}

const MORRIS_P = {
  camW: 1.6, gid: 'morris', word: 'piece',
  intro() { return 'You play the pale pieces. ' + this.prompt(); },
  setup(ex) {
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: GAMES[this.gid].N }, () => {
      const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x1c1916 : 0xe8dcc0, roughness: pl ? 0.3 : 0.45 });
      const m = new THREE.Mesh(morrisPieceGeo, mat); m.userData.mats = [mat]; ex.group.add(m); return m;
    }));
    const G = GAMES[this.gid];
    this.hand = [ex.pieces[0].slice(), ex.pieces[1].slice()];
    this.at = Array(24).fill(null); this.lost = [0, 0];
    [0, 1].forEach(pl => ex.pieces[pl].forEach((m, k) => m.position.copy(this.handSpot(pl, k))));
    // Rebuilt from the engine, for a game taken back or resumed: placed pieces first, then those taken.
    for (const pl of [0, 1]) {
      const placed = G.N - G.hand[pl], mine = this.hand[pl].splice(0, placed);
      for (let p = 0; p < 24; p++) if (G.board[p] === pl) { const m = mine.shift(); this.at[p] = m; m.position.copy(this.pt(p)); }
      mine.forEach(m => m.position.copy(this.lostSpot(pl, this.lost[pl]++)));
      this.hand[pl].forEach((m, k) => m.position.copy(this.handSpot(pl, k + placed)));
    }
  },
  handSpot: (pl, k) => V3(-0.4 + k * 0.1, TOP, pl === 0 ? 0.54 : -0.54),
  lostSpot: (owner, k) => V3(owner === 0 ? -0.8 : 0.8, TOP, -0.32 + k * 0.08),
  pt(p) { const q = moPoint(p); return V3(q.x, GAMES[this.gid].surface, q.z); },
  meshesFor(m) { return m.type === 'place' ? [] : [this.at[m.type === 'move' ? m.from : m.at]]; },
  ringFor(m) { return this.pt(m.type === 'remove' ? m.at : m.to); },
  fromFor(m) { return m.type === 'move' ? this.pt(m.from) : null; },
  ringTone: m => (m.type === 'remove' ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES[this.gid]; let mesh, res;
    if (m.type === 'place') { mesh = this.hand[m.pl].shift(); res = G.apply(m); this.at[m.to] = mesh; await hop(mesh, this.pt(m.to), 0.38, 0.12); }
    else if (m.type === 'move') { mesh = this.at[m.from]; this.at[m.from] = null; this.at[m.to] = mesh; res = G.apply(m); await hop(mesh, this.pt(m.to), m.fly ? 0.45 : 0.3, m.fly ? 0.14 : 0.03); }
    else { mesh = this.at[m.at]; this.at[m.at] = null; res = G.apply(m); const owner = 1 - m.pl; await hop(mesh, this.lostSpot(owner, this.lost[owner]++), 0.45, 0.16); }
    return res;
  },
  score() { return [['You', GAMES[this.gid].count(0)], ['Scribe', GAMES[this.gid].count(1)], this.word + 's left']; },
  prompt() {
    const G = GAMES[this.gid];
    if (G.hand[0] > 0) return `Place a ${this.word} on a glowing point. ${G.hand[0]} left in your hand.`;
    return G.onBoard(0) === 3 ? `Three ${this.word}s left, so yours can fly. Pick one, then any empty point.` : `Pick a ${this.word}, then a glowing point next to it.`;
  },
};

const OWARE_P = {
  camW: 1.34, ringScale: 1.4,
  intro() { return 'Your six pits are the row nearest you. ' + this.prompt(); },
  setup(ex) {
    this.ex = ex; this.pitMeshes = ex.group.userData.pits;
    if (!ex.seeds) {
      const cols = [0x7d6a52, 0x5f5040, 0x93826a, 0x4e4236, 0xa8977c];
      ex.seeds = Array.from({ length: 48 }, (_, i) => {
        const s = new THREE.Mesh(seedGeo, new THREE.MeshStandardMaterial({ color: cols[i % 5], roughness: 0.45 }));
        s.scale.set(1, 0.8, 1.15); s.rotation.y = rand(0, TAU); ex.group.add(s); return s;
      });
    }
    this.sync(true);
  },
  slot(kind, idx, k) {
    const base = kind === 'pit' ? owPit(idx) : owStore(idx), y = GAMES.oware.surface;
    const per = kind === 'pit' ? 11 : 20, layer = Math.floor(k / per), j = k % per;
    const a = j * 2.39996 + layer * 1.3, rr = Math.min(kind === 'pit' ? 0.04 : 0.055, 0.0115 * Math.sqrt(j + 0.6));
    return V3(base.x + Math.cos(a) * rr * (kind === 'store' ? 0.85 : 1), y + 0.008 + layer * 0.013, base.z + Math.sin(a) * rr * (kind === 'store' ? 1.7 : 1));
  },
  sync(instant) {
    const G = GAMES.oware, all = this.ex.seeds.slice();
    this.pit = Array.from({ length: 12 }, () => []); this.store = [[], []];
    let k = 0;
    for (let i = 0; i < 12; i++) for (let n = 0; n < G.pits[i]; n++) this.pit[i].push(all[k++]);
    for (const pl of [0, 1]) for (let n = 0; n < G.store[pl]; n++) this.store[pl].push(all[k++]);
    const jobs = [];
    this.pit.forEach((arr, i) => arr.forEach((s, j) => jobs.push([s, this.slot('pit', i, j)])));
    this.store.forEach((arr, pl) => arr.forEach((s, j) => jobs.push([s, this.slot('store', pl, j)])));
    if (instant) { jobs.forEach(([s, v]) => s.position.copy(v)); return Promise.resolve(); }
    return Promise.all(jobs.map(([s, v]) => (s.position.distanceTo(v) > 0.001 ? hop(s, v, 0.6, 0.08) : null)));
  },
  meshesFor(m) { return [this.pitMeshes[m.pit]]; },
  ringFor(m) { const p = owPit(m.pit); return V3(p.x, GAMES.oware.surface, p.z); },
  async play(m) {
    const G = GAMES.oware, tok = play.token;
    const res = G.apply(m), hand = this.pit[m.pit].splice(0);
    for (const q of res.path) {
      if (tok !== play.token) return res;
      const s = hand.shift(), v = this.slot('pit', q, this.pit[q].length);
      this.pit[q].push(s); await hop(s, v, 0.13, 0.05);
    }
    if (res.caps.length) {
      await wait(280);
      const jobs = [];
      for (const c of res.caps) for (const s of this.pit[c].splice(0)) {
        const v = this.slot('store', m.pl, this.store[m.pl].length); this.store[m.pl].push(s); jobs.push(hop(s, v, 0.5, 0.1));
      }
      await Promise.all(jobs);
    }
    return res;
  },
  score: () => [['You', GAMES.oware.store[0]], ['Scribe', GAMES.oware.store[1]], 'seeds · 25 wins'],
  prompt: () => 'Choose one of your six pits to sow.',
  onFinish(res) { if (res.sweep) this.sync(false); },
};

const BRANDUBH_P = {
  camW: 1.36,
  intro() { return this.prompt(); },
  setup(ex) {
    const G = GAMES.brandubh;
    if (!ex.pieces) {
      const mk = (geo, color) => { const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 }); const m = new THREE.Mesh(geo, mat); m.userData.mats = [mat]; ex.group.add(m); return m; };
      ex.pieces = { att: Array.from({ length: 8 }, () => mk(brPawnGeo, 0x231a14)), def: Array.from({ length: 4 }, () => mk(brPawnGeo, 0xe6d8b6)), king: mk(brKingGeo, 0xf0e2bd) };
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 24), MAT.brass); band.rotation.x = Math.PI / 2; band.position.y = 0.074; ex.pieces.king.add(band);
    }
    this.ex = ex; this.cell = Array(49).fill(null); this.lost = [0, 0];
    let a = 0, d = 0;
    for (let i = 0; i < 49; i++) {
      const v = G.b[i]; const m = v === 1 ? ex.pieces.att[a++] : v === 2 ? ex.pieces.def[d++] : v === 3 ? ex.pieces.king : null;
      if (m) { this.cell[i] = m; m.position.copy(this.pos(i)); m.rotation.set(0, 0, 0); }
    }
    // Pieces already taken, in a game taken back or resumed, wait beside the board.
    ex.pieces.att.slice(a).forEach(m => m.position.copy(this.lostSpot(1, this.lost[1]++)));
    ex.pieces.def.slice(d).forEach(m => m.position.copy(this.lostSpot(0, this.lost[0]++)));
  },
  pos(i) { const c = brCell(i); return V3(c.x, GAMES.brandubh.surface, c.z); },
  lostSpot: (owner, k) => V3(owner === 1 ? 0.64 : -0.64, TOP, -0.36 + k * 0.09),
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.brandubh, P = this.ex.pieces;
    const mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    const from = mesh.position.clone(), to = this.pos(m.to);
    await tween(0.2 + from.distanceTo(to) * 0.5, k => { mesh.position.lerpVectors(from, to, k); mesh.position.y += Math.sin(k * Math.PI) * 0.025; });
    for (const c of res.caps) {
      const cm = this.cell[c]; this.cell[c] = null;
      if (cm === P.king) { await tween(0.6, k => { cm.rotation.z = k * 1.45; }); continue; }
      const owner = P.att.includes(cm) ? 1 : 0;
      await hop(cm, this.lostSpot(owner, this.lost[owner]++), 0.42, 0.14);
    }
    return res;
  },
  score: () => [['Your side', GAMES.brandubh.count(0)], ['Attackers', GAMES.brandubh.count(1)], 'pieces'],
  prompt: () => 'Pick one of your pieces, then where it should go. Get the king to a corner.',
};
const TABLES_P = {
  camW: 1.6,
  intro: () => 'You play the pale checkers, racing counterclockwise to your home board at the near right. Throw to begin.',
  prompt: () => 'Throw when you are ready.',
  setup(ex) {
    const G = GAMES.tables;
    if (!ex.pieces) {
      const cols = [0xe8dcc0, 0x2a1c14];
      ex.pieces = [0, 1].map(pl => Array.from({ length: 15 }, () => {
        const mat = new THREE.MeshStandardMaterial({ color: cols[pl], roughness: pl ? 0.35 : 0.45 });
        const m = new THREE.Mesh(tbCheckerGeo, mat); m.userData.mats = [mat]; ex.group.add(m); return m;
      }));
    }
    this.stacks = [0, 1].map(() => Array.from({ length: 26 }, () => []));
    for (const pl of [0, 1]) {
      let k = 0;
      for (let rel = 0; rel <= 25; rel++) for (let n = 0; n < G.c[pl][rel]; n++) this.stacks[pl][rel].push(ex.pieces[pl][k++]);
      for (let rel = 0; rel <= 25; rel++) this.layout(pl, rel).forEach(([m, v]) => m.position.copy(v));
    }
  },
  slot(pl, rel, k, n) {
    const y = GAMES.tables.surface;
    if (rel === 25) return V3(0, y + 0.01 + k * 0.016, pl === 0 ? 0.1 + 0 : -0.1);
    if (rel === 0) return V3(0.76, TOP + k * 0.0152, pl === 0 ? 0.3 : -0.3);
    const abs = pl === 0 ? rel : 25 - rel;
    const sp = n > 5 ? 0.34 / (n - 1) : 0.084;
    const bottom = abs <= 12;
    return V3(tbPointX(abs), y + k * 0.0009, bottom ? 0.4 - k * sp : -0.4 + k * sp);
  },
  layout(pl, rel) { const st = this.stacks[pl][rel]; return st.map((m, k) => [m, this.slot(pl, rel, k, st.length)]); },
  meshesFor(m) { const st = this.stacks[m.pl][m.from]; return [st[st.length - 1]]; },
  fromFor(m) { const st = this.stacks[m.pl][m.from]; return this.slot(m.pl, m.from, st.length - 1, st.length); },
  ringFor(m) {
    if (m.to === 0) return this.slot(m.pl, 0, this.stacks[m.pl][0].length, 0);
    const n = this.stacks[m.pl][m.to].length;
    return this.slot(m.pl, m.to, n, n + 1);
  },
  async play(m) {
    const G = GAMES.tables, opp = 1 - m.pl;
    const mesh = this.stacks[m.pl][m.from].pop();
    let hitMesh = null;
    if (m.hit) { hitMesh = this.stacks[opp][25 - m.to].pop(); this.stacks[opp][25].push(hitMesh); }
    this.stacks[m.pl][m.to].push(mesh);
    const res = G.apply(m);
    const st = this.stacks[m.pl][m.to];
    await hop(mesh, this.slot(m.pl, m.to, st.length - 1, st.length), m.to === 0 ? 0.36 : 0.3, 0.1);
    if (hitMesh) { const b = this.stacks[opp][25]; await hop(hitMesh, this.slot(opp, 25, b.length - 1, b.length), 0.4, 0.14); }
    // Re-space any stacks whose spacing changed.
    const jobs = [];
    for (const [pl, rel] of [[m.pl, m.from], [m.pl, m.to]]) for (const [mm, v] of this.layout(pl, rel)) if (mm.position.distanceTo(v) > 0.002) jobs.push(tween(0.2, k => mm.position.lerp(v, k)));
    await Promise.all(jobs);
    return res;
  },
  score: () => { const G = GAMES.tables; return [['You', G.home(0) + '/15'], ['Scribe', G.home(1) + '/15'], `borne off · pips ${G.pip(0)} to ${G.pip(1)}`]; },
};

// Nard is played on a tables board; both sides run counterclockwise, so the Scribe's points sit twelve along.
const NARD_P = Object.assign({}, TABLES_P, {
  intro: () => 'All fifteen of your pale checkers start on your head, the far right point, and race counterclockwise to the near right. Nobody hits. Throw to begin.',
  setup(ex) {
    const G = GAMES.nard;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) {
      const cols = [0xe8dcc0, 0x2a1c14];
      ex.pieces = [0, 1].map(pl => Array.from({ length: 15 }, () => {
        const mat = new THREE.MeshStandardMaterial({ color: cols[pl], roughness: pl ? 0.35 : 0.45 });
        const m = new THREE.Mesh(tbCheckerGeo, mat); m.userData.mats = [mat]; ex.group.add(m); return m;
      }));
    }
    ex.pieces.flat().forEach(m => { m.visible = true; });
    this.stacks = [0, 1].map(() => Array.from({ length: 26 }, () => []));
    for (const pl of [0, 1]) {
      let k = 0;
      for (let rel = 0; rel <= 24; rel++) for (let n = 0; n < G.c[pl][rel]; n++) this.stacks[pl][rel].push(ex.pieces[pl][k++]);
      for (let rel = 0; rel <= 24; rel++) this.layout(pl, rel).forEach(([m, v]) => m.position.copy(v));
    }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) ex.pieces.flat().forEach(m => { m.visible = false; }); },
  slot(pl, rel, k, n) {
    const y = GAMES.nard.surface;
    if (rel === 0) return V3(0.76, TOP + k * 0.0152, pl === 0 ? 0.3 : -0.3);
    const abs = pl === 0 ? rel : (rel > 12 ? rel - 12 : rel + 12);
    const sp = n > 5 ? 0.34 / (n - 1) : 0.084;
    const bottom = abs <= 12;
    return V3(tbPointX(abs), y + k * 0.0009, bottom ? 0.4 - k * sp : -0.4 + k * sp);
  },
  async play(m) {
    const G = GAMES.nard;
    const mesh = this.stacks[m.pl][m.from].pop();
    this.stacks[m.pl][m.to].push(mesh);
    const res = G.apply(m);
    const st = this.stacks[m.pl][m.to];
    await hop(mesh, this.slot(m.pl, m.to, st.length - 1, st.length), m.to === 0 ? 0.36 : 0.3, 0.1);
    const jobs = [];
    for (const rel of [m.from, m.to]) for (const [mm, v] of this.layout(m.pl, rel)) if (mm.position.distanceTo(v) > 0.002) jobs.push(tween(0.2, k => mm.position.lerp(v, k)));
    await Promise.all(jobs);
    return res;
  },
  score: () => { const G = GAMES.nard; return [['You', G.home(0) + '/15'], ['Scribe', G.home(1) + '/15'], `borne off · pips ${G.pip(0)} to ${G.pip(1)}`]; },
});

// Duodecim scripta: route positions to cells on the three rows. Row 0 is nearest you.
const XII_S = 0.068, XII_GAP = 0.05;
function xiiCell(row, col) { return { x: (col - 5.5) * XII_S + (col >= 6 ? XII_GAP / 2 : -XII_GAP / 2), z: (1 - row) * XII_S * 1.15 }; }
function xiiRoute(pl, p) {
  if (p <= 6) return xiiCell(1, pl === 0 ? 5 + p : p - 1); // each side's own half of the middle row
  if (p <= 18) return xiiCell(2, 18 - p); // the far row, right to left
  return xiiCell(0, p - 19); // the near row, left to right, to the finish
}
const xiiPieceGeo = new THREE.CylinderGeometry(0.024, 0.026, 0.011, 24);
const XII_P = {
  camW: 1.15,
  intro: () => 'A modern reconstruction. Bring your fifteen white pieces onto the right half of the middle row, then race along the far row and back along the near row. Throw to begin.',
  prompt: () => 'Throw when you are ready.',
  choosePrompt: moves => (moves.length > 1 ? 'Pick a glowing piece (or a waiting one beside the board), then a ring.' : 'Pick the glowing piece to move it.'),
  setup(ex) {
    const G = GAMES.xii;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 15 }, () => { const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x23201c : 0xeee6d2, roughness: 0.35 }); const m = new THREE.Mesh(xiiPieceGeo, mat); m.userData.mats = [mat]; ex.group.add(m); return m; }));
    ex.pieces.flat().forEach(m => { m.visible = true; });
    this.ex = ex; this.stacks = [0, 1].map(() => Array.from({ length: 32 }, () => []));
    for (const pl of [0, 1]) { let k = 0; for (let p = 0; p <= 31; p++) for (let n = 0; n < G.p[pl][p]; n++) this.stacks[pl][p].push(ex.pieces[pl][k++]); for (let p = 0; p <= 31; p++) this.relay(pl, p, true); }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) ex.pieces.flat().forEach(m => { m.visible = false; }); },
  slot(pl, p, k) {
    const y = GAMES.xii.surface + 0.0055;
    if (p === 0) return V3((pl ? -1 : 1) * (0.56 + (k % 3) * 0.055), TOP + 0.0055 + ((k / 3) | 0) * 0.012, 0.1 - (pl ? 1 : 0) * 0.2); // waiting beside the board
    if (p === 31) return V3(0.56 + (k % 3) * 0.055, TOP + 0.0055 + ((k / 3) | 0) * 0.012, pl ? -0.22 : 0.26); // finished
    const c = xiiRoute(pl, p);
    return V3(c.x, y + k * 0.0115, c.z);
  },
  relay(pl, p, instant) { const jobs = []; this.stacks[pl][p].forEach((m, k) => { const v = this.slot(pl, p, k); if (instant) m.position.copy(v); else if (m.position.distanceTo(v) > 0.002) jobs.push(tween(0.2, t => m.position.lerp(v, t))); }); return Promise.all(jobs); },
  meshesFor(m) { const st = this.stacks[m.pl][m.from]; return [st[st.length - 1]]; },
  fromFor(m) { const st = this.stacks[m.pl][m.from]; return this.slot(m.pl, m.from, st.length - 1); },
  ringFor(m) { return this.slot(m.pl, m.to, this.stacks[m.pl][m.to].length); },
  async play(m) {
    const G = GAMES.xii, opp = 1 - m.pl;
    const mesh = this.stacks[m.pl][m.from].pop(); this.stacks[m.pl][m.to].push(mesh);
    let victim = null; if (m.hit) { victim = this.stacks[opp][m.to].pop(); this.stacks[opp][0].push(victim); }
    const res = G.apply(m);
    await hop(mesh, this.slot(m.pl, m.to, this.stacks[m.pl][m.to].length - 1), 0.3, 0.06);
    if (victim) await hop(victim, this.slot(opp, 0, this.stacks[opp][0].length - 1), 0.4, 0.12);
    await this.relay(m.pl, m.from);
    return res;
  },
  score: () => { const G = GAMES.xii; return [['You', G.home(0) + '/15'], ['Scribe', G.home(1) + '/15'], 'borne off']; },
};

// Hanafuda cards, drawn here in our own simple style: the month's plant, its emblem and a label.
const HF_W = 0.056, HF_H = 0.09;
const HF_PLANT = ['松', '梅', '桜', '藤', '菖', '牡丹', '萩', '芒', '菊', '紅葉', '柳', '桐'];
const HF_COLOR = ['#2f6b3a', '#b0305a', '#e58aa8', '#7a5aa8', '#4a5ab0', '#c0304a', '#a05a8a', '#c8b070', '#d8a020', '#c8401a', '#5a8a3a', '#7a4a9a'];
const HF_EMBLEM = { crane: '鶴', curtain: '幕', moon: '月', 'rain man': '雨', phoenix: '鳳凰', 'bush warbler': '鶯', cuckoo: '時鳥', 'eight-plank bridge': '八橋', butterflies: '蝶', boar: '猪', geese: '雁', 'sake cup': '盃', deer: '鹿', swallow: '燕' };
const hfFaceCache = new Map();
function hfFace(c) {
  if (hfFaceCache.has(c)) return hfFaceCache.get(c);
  const R = window.LibrariumRules.koikoi, mo = c >> 2, kind = R.kind(c), name = R.cardName(c).slice(R.MONTH[mo].length + 1);
  const map = cardTex((g, w, h) => {
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1410'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = HF_COLOR[mo]; g.globalAlpha = 0.85; g.fillRect(10, h * 0.62, w - 20, h * 0.3); g.globalAlpha = 1; // the month's colour, low on the card
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a1410';
    g.font = `bold ${HF_PLANT[mo].length > 1 ? 46 : 64}px "Noto Serif CJK JP","Noto Serif CJK SC","Yu Mincho","MS Mincho",serif`; g.fillText(HF_PLANT[mo], w / 2, h * 0.17);
    if (kind === 'b') { g.fillStyle = '#c8281e'; g.beginPath(); g.arc(w / 2, h * 0.42, 34, 0, TAU); g.fill(); g.fillStyle = '#f3ead2'; g.font = `bold ${HF_EMBLEM[name].length > 1 ? 26 : 40}px "Noto Serif CJK JP","Noto Serif CJK SC",serif`; g.fillText(HF_EMBLEM[name], w / 2, h * 0.42); }
    else if (kind === 'a') { g.fillStyle = '#1a1410'; g.font = `bold ${HF_EMBLEM[name].length > 1 ? 34 : 50}px "Noto Serif CJK JP","Noto Serif CJK SC",serif`; g.fillText(HF_EMBLEM[name], w / 2, h * 0.42); }
    else if (kind[0] === 'r') {
      g.fillStyle = kind === 'rb' ? '#2a46a0' : '#c8281e'; g.fillRect(w / 2 - 17, h * 0.27, 34, h * 0.34);
      if (kind === 'rp') { g.fillStyle = '#1a1410'; g.font = 'bold 18px "Noto Serif CJK JP","Noto Serif CJK SC",serif'; [...(mo === 2 ? 'みよしの' : 'あかよろし')].forEach((ch, k) => g.fillText(ch, w / 2, h * 0.3 + k * 17)); }
    } else if (name === 'lightning') { g.strokeStyle = '#c8281e'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.6, h * 0.28); g.lineTo(w * 0.42, h * 0.42); g.lineTo(w * 0.56, h * 0.44); g.lineTo(w * 0.38, h * 0.58); g.stroke(); }
    g.fillStyle = '#f3ead2'; g.font = '600 15px "Montserrat",sans-serif'; g.fillText(R.MONTH[mo], w / 2, h * 0.71);
    g.font = '600 13px "Montserrat",sans-serif'; g.fillText(name, w / 2, h * 0.82);
    g.fillStyle = '#1a1410'; g.font = '700 14px "Montserrat",sans-serif'; g.fillText(kind === 'b' ? '20' : kind === 'a' ? '10' : kind[0] === 'r' ? '5' : '1', w - 22, h - 22);
  }, 128, 206);
  hfFaceCache.set(c, map); return map;
}
const hfGeo = new THREE.BoxGeometry(HF_W, 0.0016, HF_H);
const hfBackMat = new THREE.MeshStandardMaterial({ roughness: 0.6, map: cardTex((g, w, h) => { g.fillStyle = '#1a1210'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a1a12'; g.fillRect(12, 12, w - 24, h - 24); }, 64, 104) });
const hfEdgeMat = new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.6 });
// A card the player may not see (online, a negative number): the back on both sides.
function hfCard(c) {
  if (c < 0) { const m = new THREE.Mesh(hfGeo, [hfEdgeMat, hfEdgeMat, hfBackMat, hfBackMat, hfEdgeMat, hfEdgeMat]); m.userData.mats = []; m.userData.c = c; return m; }
  const face = new THREE.MeshStandardMaterial({ map: hfFace(c), roughness: 0.55 }); const m = new THREE.Mesh(hfGeo, [hfEdgeMat, hfEdgeMat, face, hfBackMat, hfEdgeMat, hfEdgeMat]); m.userData.mats = [face]; m.userData.c = c; return m; }
// Online, the table is laid out from the local player's seat (ME()): their hand and takings are the near ones.
const KOIKOI_P = {
  camW: 1.1,
  intro() { return 'You deal the first month and play first. ' + this.prompt(); },
  prompt() {
    const G = GAMES.koikoi;
    if (G.need === 'next') return G.notes.join(' ') + ' Press the button when you are ready.';
    if (G.need === 'koi') return G.followPrompt;
    if (G.need === 'draw') return G.followPrompt;
    return 'Play a card from your hand. A ring shows the card it takes; with no match it stays on the table.';
  },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.koikoi.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = hfCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.036 : 0.062), this.y() + i * 0.0003, far ? -0.31 : 0.31); },
  fieldSpot(i) { return V3(-0.2 + (i % 8) * 0.062, this.y() + ((i / 16) | 0) * 0.002, (i % 16) < 8 ? -0.07 : 0.045); },
  pileSpot: k => V3(-0.45, GAMES.koikoi.surface + 0.001 + k * 0.0012, -0.01),
  // Captured cards lie in four small fans by kind: brights, animals, ribbons, chaff.
  wonSpot(pl, c, k) { const g = 'barkk'.indexOf(window.LibrariumRules.koikoi.kind(c)[0]); return V3(0.3 + g * 0.05 + Math.min(k, 10) * 0.007, this.y() + k * 0.0004, pl !== ME() ? -0.17 : 0.18); },
  redeal() {
    const G = GAMES.koikoi;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    G.pile.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, Math.PI); m.position.copy(this.pileSpot(G.pile.length - 1 - k)); });
    this.layField(true); this.layHand(0, true); this.layHand(1, true); this.layWon(true);
  },
  layHand(pl, instant) {
    const G = GAMES.koikoi, h = G.hands[pl], jobs = [];
    const far = pl !== ME();
    h.forEach((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.01)); });
    return Promise.all(jobs);
  },
  layField(instant) {
    const G = GAMES.koikoi, jobs = [];
    G.field.forEach((c, i) => { const m = this.card(c), to = this.fieldSpot(i); m.rotation.set(0, 0, 0); if (instant) m.position.copy(to); else if (m.position.distanceTo(to) > 0.002) jobs.push(hop(m, to, 0.25, 0.02)); });
    return Promise.all(jobs);
  },
  layWon(instant) {
    const G = GAMES.koikoi, jobs = [];
    for (const pl of [0, 1]) {
      const n = {}; G.won[pl].slice().sort((a, b) => a - b).forEach(c => { const g = G.kind(c)[0]; n[g] = (n[g] || 0) + 1; const m = this.card(c), to = this.wonSpot(pl, c, n[g] - 1); m.rotation.set(0, 0, 0); if (instant) m.position.copy(to); else if (m.position.distanceTo(to) > 0.002) jobs.push(hop(m, to, 0.3, 0.03)); });
    }
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'play' && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor(m) {
    if (m.kind === 'draw') return this.mesh.get(m.take).position.clone();
    if (m.kind !== 'play' || m.pl !== ME()) return null;
    return m.take !== null && m.take !== undefined ? this.mesh.get(m.take).position.clone() : this.fieldSpot(GAMES.koikoi.field.length);
  },
  ringScale: 0.55,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.koikoi, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'drawn') { const mc = this.card(e.c); sfx.card(); tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); await hop(mc, V3(-0.36, this.y() + 0.01, -0.01), 0.3, 0.04); await wait(250); continue; }
      if (e.type === 'toField' || e.type === 'capture') {
        const mc = this.card(e.type === 'capture' ? e.cards[0] : e.c); sfx.card();
        if (mc.rotation.z) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await this.layField(); await this.layWon(); await this.layHand(e.pl);
      }
    }
    await this.layField(); await this.layWon();
    return res;
  },
  score() { const G = GAMES.koikoi; return [['You', G.total[0]], ['Scribe', G.total[1]], `month ${Math.min(G.month, G.rounds)} of ${G.rounds}${G.koi[0] ? ' · you called koi-koi' : ''}${G.koi[1] ? ' · the Scribe called koi-koi' : ''}`]; },
};

/* --- Wing VI: Nard, on a tables board with every checker on its head */
function buildNard(group) {
  const y = buildTablesBoard(group, { felt: '#4a1a16', light: '#e7d6b0', dark: '#1d3550' });
  const shown = [], cols = [0xe8dcc0, 0x2a1c14];
  for (const pl of [0, 1]) for (let k = 0; k < 15; k++) {
    const m = new THREE.Mesh(tbCheckerGeo, new THREE.MeshStandardMaterial({ color: cols[pl], roughness: 0.4 }));
    const abs = pl ? 12 : 24, sp = 0.34 / 14;
    m.position.set(tbPointX(abs), y + k * 0.0009, abs <= 12 ? 0.4 - k * sp : -0.4 + k * sp); group.add(m); shown.push(m);
  }
  group.userData.display = shown;
  return y;
}

/* --- Wing II: Ludus duodecim scriptorum, three rows of twelve, with a board's famous taunt */
function buildXii(group) {
  const W = 12 * XII_S + XII_GAP + 0.1, D = 3 * XII_S * 1.15 + 0.1;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, D), new THREE.MeshStandardMaterial({ color: 0xbdb3a0, roughness: 0.9 }));
  slab.position.y = TOP + 0.02; group.add(slab);
  // LEVATE DALOCV / LVDERE NESCIS / IDIOTA RECEDE: "Get up, make way! You don't know how to play: fool, go away!"
  const words = [['IDIOTA', 'RECEDE'], ['LVDERE', 'NESCIS'], ['LEVATE', 'DALOCV']];
  const pw = 1024, ph = Math.round(pw * D / W), sc = pw / W;
  topPlane(group, W, D, TOP + 0.0405, tex(pw, ph, (g) => {
    g.fillStyle = '#c4baa6'; g.fillRect(0, 0, pw, ph);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(70,60,48,${rand(0.03, 0.12)})`; g.fillRect(rand(0, pw), rand(0, ph), rand(1, 5), rand(1, 4)); }
    g.fillStyle = 'rgba(60,48,36,.85)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${(XII_S * sc * 0.6) | 0}px "Cinzel","Trajan Pro","Times New Roman",serif`;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 12; col++) {
      const c = xiiCell(row, col), x = pw / 2 + c.x * sc, yy = ph / 2 + c.z * sc;
      g.fillText(words[row][col < 6 ? 0 : 1][col % 6], x, yy);
    }
    g.strokeStyle = 'rgba(60,48,36,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(pw / 2, 14); g.lineTo(pw / 2, ph - 14); g.stroke();
  }), { roughness: 0.9 });
  const y = TOP + 0.041, shown = [];
  for (const pl of [0, 1]) for (let k = 0; k < 6; k++) {
    const m = new THREE.Mesh(xiiPieceGeo, new THREE.MeshStandardMaterial({ color: pl ? 0x23201c : 0xeee6d2, roughness: 0.35 }));
    m.position.set((pl ? -1 : 1) * (0.56 + (k % 3) * 0.055), TOP + 0.0055 + ((k / 3) | 0) * 0.012, pl ? -0.1 : 0.1); group.add(m); shown.push(m);
  }
  group.userData.display = shown;
  return y;
}

/* --- Wing VI: Hanafuda, a game of koi-koi laid out on a low lacquered table */
function buildKoikoi(group) {
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.03, 0.82), new THREE.MeshStandardMaterial({ color: 0x2a0e0a, roughness: 0.35 }));
  table.position.y = TOP + 0.015; group.add(table);
  topPlane(group, 1.08, 0.76, TOP + 0.0305, tex(512, 384, (g, w, h) => { g.fillStyle = '#3a120c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,160,80,.45)'; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); }), { roughness: 0.35 });
  const y = TOP + 0.031, shown = [];
  // On display: one card of each month, fanned.
  for (let mo = 0; mo < 12; mo++) { const m = hfCard(mo * 4); m.position.set((mo - 5.5) * 0.06, y + mo * 0.0004, 0.02 + Math.abs(mo - 5.5) * 0.01); m.rotation.y = (mo - 5.5) * -0.05; group.add(m); shown.push(m); }
  group.userData.display = shown;
  return y;
}

const SHATRANJ_P = {
  camW: 1.24,
  intro() { return 'You play the pale pieces and move first. ' + this.prompt(); },
  prompt: () => 'Pick one of your pieces, then where it should go.',
  setup(ex) {
    const G = GAMES.shatranj;
    if (ex.pieces) ex.pieces.forEach(p => ex.group.remove(p));
    ex.pieces = [];
    this.ex = ex; this.cell = Array(64).fill(null); this.lost = [0, 0];
    this.mats = [0xe8dcc0, 0x24180f];
    for (let i = 0; i < 64; i++) {
      const v = G.b[i]; if (!v) continue;
      this.cell[i] = this.spawn(G.type(v), G.owner(v), i);
    }
  },
  spawn(type, pl, i) {
    const mat = new THREE.MeshStandardMaterial({ color: this.mats[pl], roughness: pl ? 0.35 : 0.45 });
    const p = sjPiece(type, mat);
    p.position.copy(this.pos(i)); p.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2;
    this.ex.group.add(p); this.ex.pieces.push(p);
    return p;
  },
  pos(i) { const c = sjCell(i); return V3(c.x, GAMES.shatranj.surface, c.z); },
  lostSpot(owner, k) { const col = k % 2, row = (k / 2) | 0; return V3((owner === 1 ? 0.48 : -0.48) + (owner === 1 ? 1 : -1) * col * 0.065, TOP, -0.3 + row * 0.075); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.shatranj;
    const mesh = this.cell[m.from], victim = this.cell[m.to];
    const type = G.type(G.b[m.from]);
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    const from = mesh.position.clone(), to = this.pos(m.to);
    const leaps = type === G.SH.N || type === G.SH.E;
    await tween(0.22 + from.distanceTo(to) * 0.5, k => { mesh.position.lerpVectors(from, to, k); mesh.position.y += Math.sin(k * Math.PI) * (leaps ? 0.06 : 0.015); });
    if (victim) { const owner = 1 - m.pl; await hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.14); }
    if (m.promo) {
      const p = this.spawn(G.SH.F, m.pl, m.to);
      p.scale.setScalar(0.01); mesh.visible = false; this.cell[m.to] = p;
      await tween(0.35, k => { p.scale.setScalar(Math.max(0.01, k)); });
    }
    return res;
  },
  score: () => { const G = GAMES.shatranj; return [['You', G.material(0) + 1], ['Scribe', G.material(1) + 1], 'pieces']; },
};
const FOXGEESE_P = {
  camW: 1.0,
  intro() { return 'You are the fox, in the centre. The geese move first.'; },
  // Online, the second player has the geese (ME() is 1).
  prompt: () => (ME() === 1 ? 'Choose a goose, then a ring to move it: forward or sideways, never back.' : 'Choose a ring to move the fox. A ring beyond a goose is a jump.'),
  setup(ex) {
    const G = GAMES.foxgeese;
    if (!ex.pieces) ex.pieces = { fox: foxPiece(), geese: Array.from({ length: G.GEESE }, () => goosePiece()) };
    ex.pieces.fox.parent || ex.group.add(ex.pieces.fox);
    ex.pieces.geese.forEach(g => { g.parent || ex.group.add(g); g.visible = true; g.rotation.set(0, Math.PI / 2, 0); });
    this.ex = ex; this.cell = Array(49).fill(null); this.lost = 0;
    let k = 0;
    for (let i = 0; i < 49; i++) {
      const v = G.b[i]; if (!v) continue;
      const m = v === 1 ? ex.pieces.fox : ex.pieces.geese[k++];
      this.cell[i] = m; m.position.copy(this.pos(i));
    }
    ex.pieces.geese.slice(k).forEach(g => g.position.copy(this.lostSpot(this.lost++)));
    ex.pieces.fox.rotation.set(0, Math.PI / 2, 0);
  },
  pos(i) { const c = fgCell(i); return V3(c.x, GAMES.foxgeese.surface, c.z); },
  lostSpot(k) { return V3(0.5 + (k % 2) * 0.07, TOP, -0.34 + ((k / 2) | 0) * 0.07); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.foxgeese, tok = play.token;
    const mesh = this.cell[m.from]; this.cell[m.from] = null;
    const victims = m.caps.map(c => this.cell[c]);
    m.caps.forEach(c => { this.cell[c] = null; });
    this.cell[m.to] = mesh;
    const res = G.apply(m);
    let k = 0;
    for (const sq of m.path) {
      if (tok !== play.token) return res;
      const to = this.pos(sq), from = mesh.position.clone();
      mesh.rotation.y = Math.atan2(-(to.z - from.z), to.x - from.x);
      await hop(mesh, to, m.caps.length ? 0.3 : 0.24, m.caps.length ? 0.09 : 0.03);
      const v = victims[k++];
      if (v) hop(v, this.lostSpot(this.lost++), 0.4, 0.14);
    }
    await wait(150);
    return res;
  },
  score: () => { const G = GAMES.foxgeese; return [['Geese left', G.geese()], ['Fox wins at', G.FOX_WINS_AT], '']; },
};

const DRAUGHTS_P = {
  camW: 1.1,
  intro() { return 'You play the dark pieces and move first. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring. If a capture is possible, you must take it.',
  setup(ex) {
    const G = GAMES.draughts;
    if (!ex.pieces) {
      ex.pieces = [0, 1].map(pl => Array.from({ length: 12 }, () => {
        const mat = new THREE.MeshStandardMaterial({ color: pl ? 0xe8dcc0 : 0x3a1f12, roughness: 0.4 });
        const m = new THREE.Mesh(drManGeo, mat); m.userData.mats = [mat];
        const crown = new THREE.Mesh(drManGeo, mat); crown.position.y = 0.016; crown.visible = false; m.add(crown); m.userData.crown = crown;
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 6, 24), MAT.brass); band.rotation.x = Math.PI / 2; band.position.y = 0.024; band.visible = false; m.add(band); m.userData.band = band;
        ex.group.add(m); return m;
      }));
    }
    this.ex = ex; this.cell = Array(64).fill(null); this.lost = [0, 0];
    const k = [0, 0];
    ex.pieces.flat().forEach(m => { m.visible = true; this.crown(m, false); });
    for (let i = 0; i < 64; i++) {
      const v = G.b[i]; if (!v) continue;
      const pl = G.owner(v), m = ex.pieces[pl][k[pl]++];
      this.cell[i] = m; m.position.copy(this.pos(i)); this.crown(m, G.king(v));
    }
    // A resumed or taken-back game: pieces no longer on the board wait beside it.
    for (const pl of [0, 1]) for (let j = k[pl]; j < 12; j++) ex.pieces[pl][j].position.copy(this.lostSpot(pl, this.lost[pl]++));
  },
  crown(m, on) { m.userData.crown.visible = on; m.userData.band.visible = on; },
  pos(i) { const c = drCell(i); return V3(c.x, GAMES.draughts.surface, c.z); },
  lostSpot(owner, k) { return V3((owner === 1 ? 0.5 : -0.5), TOP + (k % 6) * 0.0165, -0.3 + ((k / 6) | 0) * 0.09); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.draughts, tok = play.token;
    const mesh = this.cell[m.from]; this.cell[m.from] = null;
    const victims = m.caps.map(c => this.cell[c]);
    m.caps.forEach(c => { this.cell[c] = null; });
    this.cell[m.to] = mesh;
    const res = G.apply(m);
    let k = 0;
    for (const sq of m.path) {
      if (tok !== play.token) return res;
      await hop(mesh, this.pos(sq), m.caps.length ? 0.3 : 0.26, m.caps.length ? 0.08 : 0.025);
      const v = victims[k++];
      if (v) { const owner = 1 - m.pl; hop(v, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.14); }
    }
    if (m.crown) { this.crown(mesh, true); await tween(0.3, q => { mesh.userData.crown.scale.setScalar(Math.max(0.01, q)); }); }
    return res;
  },
  score: () => { const G = GAMES.draughts; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces']; },
};

// The Goose is a race game: it borrows the race presenter, with its own pieces and spiral.
// Up to four pieces share a square, each in its own corner of it (SEAT_OFF, table-snakes-pieces.js).
const GOOSE = Object.assign(R.goose, {
  camW: 1.12, pieceH: 0,
  makePieces(group) { return [0xd4a23a, 0xc8ccd2, 0xb0302a, 0x2f7a3a].map(c => [goosePawn(c)]).map(a => { a.forEach(m => group.add(m)); return a; }); },
  local(pl, sq) { const c = gsCell(sq), [ox, oz] = SEAT_OFF[pl]; return V3(c.x + ox * 0.022, this.surface, c.z + oz * 0.016); },
  score() { return [['You', 'square ' + this.pos[0][0]], ['Scribe', 'square ' + this.pos[1][0]], '· land on 63 to win']; },
  scores() { return multiScores(s => this.pos[s][0], 'squares of 63'); },
  winText(pl) { return this.who(pl) === 'You' ? 'You reached the garden at 63 first.' : `${this.who(pl)} reached the garden at 63 first.`; },
});
const ALQUERQUE_P = {
  camW: 1.0,
  intro() { return 'You play the dark pieces and move first. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring. Pieces never move backwards, and if you can capture, you must.',
  setup(ex) {
    const G = GAMES.alquerque;
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 12 }, () => {
      const mat = new THREE.MeshStandardMaterial({ color: pl ? 0xe8dcc0 : 0x3a1f12, roughness: 0.4 });
      const m = new THREE.Mesh(drManGeo, mat); m.userData.mats = [mat]; ex.group.add(m); return m;
    }));
    this.cell = Array(25).fill(null); this.lost = [0, 0];
    const k = [0, 0];
    ex.pieces.flat().forEach(m => { m.visible = true; });
    for (let i = 0; i < 25; i++) { const v = G.b[i]; if (!v) continue; const m = ex.pieces[v - 1][k[v - 1]++]; this.cell[i] = m; m.position.copy(this.pos(i)); }
    for (const pl of [0, 1]) ex.pieces[pl].slice(k[pl]).forEach(m => m.position.copy(this.lostSpot(pl, this.lost[pl]++)));
  },
  pos(i) { const c = aqCell(i); return V3(c.x, GAMES.alquerque.surface, c.z); },
  lostSpot(owner, k) { return V3(owner === 1 ? 0.5 : -0.5, TOP + (k % 6) * 0.0165, -0.25 + ((k / 6) | 0) * 0.09); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.alquerque, tok = play.token;
    const mesh = this.cell[m.from]; this.cell[m.from] = null;
    const victims = m.caps.map(c => this.cell[c]); m.caps.forEach(c => { this.cell[c] = null; });
    this.cell[m.to] = mesh;
    const res = G.apply(m);
    let k = 0;
    for (const sq of m.path) {
      if (tok !== play.token) return res;
      await hop(mesh, this.pos(sq), m.caps.length ? 0.3 : 0.24, m.caps.length ? 0.08 : 0.025);
      const v = victims[k++];
      if (v) { const owner = 1 - m.pl; hop(v, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.14); }
    }
    return res;
  },
  score: () => { const G = GAMES.alquerque; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces']; },
};
const XIANGQI_P = {
  camW: 0.9, ringScale: 0.62,
  intro() { return 'You play red and move first. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring. Protect your general: checkmate wins.',
  setup(ex) {
    const G = GAMES.xiangqi;
    if (!ex.pieces) { ex.pieces = []; for (let i = 0; i < 90; i++) { const v = G.b[i]; if (v) { const m = xqPiece(v >= 8 ? 1 : 0, v & 7); ex.group.add(m); ex.pieces.push(m); } } }
    this.cell = Array(90).fill(null); this.lost = [0, 0];
    const pool = ex.pieces.slice();
    ex.pieces.forEach(m => { m.visible = true; });
    for (let i = 0; i < 90; i++) {
      const v = G.b[i]; if (!v) continue;
      const k = pool.findIndex(m => m.userData.pl === (v >= 8 ? 1 : 0) && m.userData.t === (v & 7));
      const m = pool.splice(k, 1)[0]; this.cell[i] = m; m.position.copy(this.pos(i));
    }
  },
  pos(i) { const c = xqCell(i); return V3(c.x, GAMES.xiangqi.surface + 0.008, c.z); },
  lostSpot(owner, k) { return V3(owner === 1 ? 0.44 : -0.44, TOP + 0.008 + (k % 8) * 0.0165, -0.28 + ((k / 8) | 0) * 0.07); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.xiangqi, tok = play.token;
    const mesh = this.cell[m.from], victim = this.cell[m.to];
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.3, 0.06);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.14); }
    return res;
  },
  score: () => { const G = GAMES.xiangqi; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces']; },
};
// Up to four pawns share a square, each in its own corner of it: red, blue, green, yellow.
const SEAT_OFF = [[-1, -1], [1, 1], [1, -1], [-1, 1]];
const SNAKES = Object.assign(R.snakes, {
  camW: 1.08, pieceH: 0, sides: ['red pawn', 'blue pawn'],
  makePieces(group) { return [0xb0302a, 0x2a4a8a, 0x2f7a3a, 0xd9a520].map(c => [goosePawn(c)]).map(a => { a.forEach(m => group.add(m)); return a; }); },
  local(pl, sq) { const c = slCell(sq), [ox, oz] = SEAT_OFF[pl]; return V3(c.x + ox * 0.016, this.surface, c.z + oz * 0.012); },
  bigHop: (m, s) => s === m.to && m.path.length > 1 && Math.abs(m.path[m.path.length - 1] - m.path[m.path.length - 2]) > 1,
  score() { return [['You', 'square ' + this.pos[0][0]], ['Scribe', 'square ' + this.pos[1][0]], '· land on 100 to win']; },
  scores() { return multiScores(s => this.pos[s][0], 'squares of 100'); },
  winText(pl) { return pl === 0 && !this.names ? 'You reached 100, liberation, first.' : `${this.who(pl)} reached 100 first.`; },
});
// Online, the table is laid out from the local player's seat (ME()): their hand and pile are the near ones. A
// game picked up part way (a lost connection) lays out the trick on the table and the piles as well.
const TAROCCHI_P = {
  camW: 1.18,
  intro() { return 'You lead the first trick. ' + this.prompt(); },
  prompt: () => (GAMES.tarocchi.trick.length ? 'Follow suit if you can, otherwise play a trump. The Fool may always be played.' : 'Choose a card to lead.'),
  setup(ex) {
    const G = GAMES.tarocchi, d = ex.group.userData;
    d.display.forEach(m => { m.visible = false; }); d.baize.visible = true;
    (ex.pieces || []).forEach(m => { ex.group.remove(m); });
    ex.pieces = [];
    this.ex = ex; this.mesh = new Map(); this.trick = []; this.pile = [0, 0];
    const add = c => { const m = tcCard(c); ex.group.add(m); ex.pieces.push(m); this.mesh.set(c, m); return m; };
    for (const pl of [0, 1]) for (const c of G.hands[pl]) add(c);
    for (const t of G.trick) { const m = add(t.card); m.position.copy(this.trickSpot(t.pl)); this.trick.push({ pl: t.pl, card: t.card }); }
    for (const pl of [0, 1]) for (const c of G.won[pl]) { const m = add(c); m.rotation.set(0, 0, Math.PI); m.position.copy(this.pileSpot(pl, this.pile[pl]++)); }
    this.layout(0, true); this.layout(1, true);
  },
  leave(ex) {
    const d = ex.group.userData;
    d.display.forEach(m => { m.visible = true; }); d.baize.visible = false;
    (ex.pieces || []).forEach(m => { m.visible = false; });
  },
  handSpot(pl, i, n) { return V3((i - (n - 1) / 2) * 0.074, GAMES.tarocchi.surface + 0.001 + i * 0.0002, pl !== ME() ? -0.205 : 0.205); },
  trickSpot(pl) { const far = pl !== ME(); return V3(far ? 0.045 : -0.045, GAMES.tarocchi.surface + 0.004, far ? -0.035 : 0.035); },
  pileSpot(pl, k) { return V3(0.5, GAMES.tarocchi.surface + 0.002 + k * 0.0017, pl !== ME() ? -0.16 : 0.16); },
  layout(pl, instant) {
    const hand = GAMES.tarocchi.hands[pl];
    hand.forEach((c, i) => {
      const m = this.mesh.get(c), to = this.handSpot(pl, i, hand.length);
      m.rotation.set(0, 0, pl !== ME() ? Math.PI : 0); // the other player's cards lie face down
      if (instant) m.position.copy(to); else hop(m, to, 0.25, 0.01);
    });
  },
  meshesFor(m) { return m.pl === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.tarocchi, tok = play.token, mesh = this.mesh.get(m.card);
    const res = G.apply(m);
    this.trick.push({ pl: m.pl, card: m.card });
    sfx.card();
    if (m.pl !== ME()) tween(0.3, k => { mesh.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
    await hop(mesh, this.trickSpot(m.pl), 0.32, 0.06);
    if (tok !== play.token) return res;
    this.layout(m.pl, false);
    if (res.trick) {
      await wait(900); if (tok !== play.token) return res;
      // Both cards go face down to the winner's pile; the Fool goes back to whoever played it.
      for (const t of this.trick) {
        const to = t.card === G.FOOL ? t.pl : res.winner, cm = this.mesh.get(t.card);
        tween(0.25, k => { cm.rotation.z = Math.PI * k; });
        hop(cm, this.pileSpot(to, this.pile[to]++), 0.35, 0.05);
      }
      this.trick = [];
      await wait(380);
    }
    return res;
  },
  score: () => { const G = GAMES.tarocchi; return [['You', G.score(0)], ['Scribe', G.score(1)], 'points']; },
};
const MUTORERE_P = {
  camW: 1.0,
  intro() { return 'You play the light stones and move first. ' + this.prompt(); },
  prompt: () => 'Pick a stone that can move into the empty point. A stone may enter the centre only beside one of the Scribe\'s.',
  setup(ex) {
    const G = GAMES.mutorere;
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 4 }, () => { const m = stoneMesh(pl ? 0x100c0a : 0xe8e0cc, 0.04, 0.5, 0.4); ex.group.add(m); return m; }));
    this.cell = Array(9).fill(null); const k = [0, 0];
    for (let i = 0; i < 9; i++) { const v = G.b[i]; if (!v) continue; const m = ex.pieces[v - 1][k[v - 1]++]; this.cell[i] = m; m.position.copy(this.pos(i)); }
  },
  pos(i) { const p = mtPos(i); return V3(p.x, GAMES.mutorere.surface + 0.02, p.z); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.mutorere, mesh = this.cell[m.from];
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.3, 0.04);
    return res;
  },
  score: () => { const G = GAMES.mutorere; return [['You', G.legal(0).length], ['Scribe', G.legal(1).length], 'moves open']; },
};
const KONANE_P = {
  camW: 0.98, ringScale: 0.7,
  intro() { return 'You play black. Begin by lifting one of your stones from the centre or a corner. ' ; },
  prompt: () => { const G = GAMES.konane; return G.ply === 0 ? 'Lift one of your stones from the centre or a corner.' : 'Pick a stone, then a ring: jump a white stone into the gap beyond. You may run on in a straight line.'; },
  setup(ex) {
    const G = GAMES.konane;
    if (!ex.pieces) ex.pieces = Array.from({ length: 64 }, (_, i) => { const pl = G.b[i] - 1; const m = stoneMesh(pl ? 0xe8e4da : 0x0e0c0b, 0.03, 0.62, pl ? 0.35 : 0.7); ex.group.add(m); return m; });
    this.cell = Array(64).fill(null); this.lost = [0, 0];
    const pools = [ex.pieces.filter((_, i) => (((i / 8) | 0) + (i % 8)) % 2 === 0), ex.pieces.filter((_, i) => (((i / 8) | 0) + (i % 8)) % 2 === 1)], k = [0, 0];
    for (let i = 0; i < 64; i++) { const v = G.b[i]; if (!v) continue; const m = pools[v - 1][k[v - 1]++]; m.visible = true; m.scale.set(1, 0.62, 1); this.cell[i] = m; m.position.copy(this.pos(i)); }
    for (const pl of [0, 1]) pools[pl].slice(k[pl]).forEach(m => { m.visible = true; m.position.copy(this.lostSpot(pl, this.lost[pl]++)); });
  },
  pos(i) { const p = knCell(i); return V3(p.x, GAMES.konane.surface + 0.012, p.z); },
  lostSpot(owner, k) { return V3(owner ? 0.46 : -0.46, TOP + 0.015 + ((k / 16) | 0) * 0.02, -0.3 + (k % 16) * 0.04); },
  meshesFor(m) { return [this.cell[m.remove !== undefined ? m.remove : m.from]]; },
  ringFor(m) { return m.remove !== undefined ? null : this.pos(m.to); },
  fromFor(m) { return m.remove !== undefined ? null : this.pos(m.from); },
  async play(m) {
    const G = GAMES.konane, tok = play.token;
    if (m.remove !== undefined) {
      const v = this.cell[m.remove]; this.cell[m.remove] = null; const owner = m.pl;
      const res = G.apply(m); await hop(v, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); return res;
    }
    const mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const victims = m.caps.map(c => { const v = this.cell[c]; this.cell[c] = null; return v; });
    const res = G.apply(m);
    for (let k = 0; k < m.path.length; k++) {
      if (tok !== play.token) return res;
      await hop(mesh, this.pos(m.path[k]), 0.28, 0.07);
      const owner = 1 - m.pl; hop(victims[k], this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12);
    }
    return res;
  },
  score: () => { const G = GAMES.konane; return [['You', G.count(0)], ['Scribe', G.count(1)], 'stones']; },
};
const FANORONA_P = {
  camW: 1.06, ringScale: 0.62,
  intro() { return 'You play white and move first. ' + this.prompt(); },
  prompt: () => (GAMES.fanorona.chain ? 'Capture again with the same stone, or choose Stop.' : 'Pick a stone, then the ring on the enemy stone you want to capture, or a ring on an empty point to move.'),
  setup(ex) {
    const G = GAMES.fanorona;
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 22 }, () => { const m = stoneMesh(pl ? 0x100c0a : 0xeee6d2, 0.03, 0.55, 0.4); ex.group.add(m); return m; }));
    this.cell = Array(45).fill(null); this.lost = [0, 0]; const k = [0, 0];
    ex.pieces.flat().forEach(m => { m.visible = true; });
    for (let i = 0; i < 45; i++) { const v = G.b[i]; if (!v) continue; const m = ex.pieces[v - 1][k[v - 1]++]; this.cell[i] = m; m.position.copy(this.pos(i)); }
    for (const pl of [0, 1]) ex.pieces[pl].slice(k[pl]).forEach(m => m.position.copy(this.lostSpot(pl, this.lost[pl]++)));
  },
  pos(i) { const p = fnCell(i); return V3(p.x, GAMES.fanorona.surface + 0.016, p.z); },
  lostSpot(owner, k) { return V3(-0.4 + (k % 11) * 0.08, TOP + 0.017, owner ? -0.34 - ((k / 11) | 0) * 0.07 : 0.34 + ((k / 11) | 0) * 0.07); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  meshesFor(m) { return m.pass ? [] : [this.cell[m.from]]; },
  // A capture is chosen by the stone it takes first, which tells approach from withdrawal.
  ringFor(m) { return m.pass ? null : this.pos(m.caps.length ? m.caps[0] : m.to); },
  fromFor(m) { return m.pass ? null : this.pos(m.from); },
  ringTone: m => (m.caps && m.caps.length ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.fanorona, tok = play.token;
    if (m.pass) return G.apply(m);
    const mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const victims = m.caps.map(c => { const v = this.cell[c]; this.cell[c] = null; return v; });
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.26, 0.03);
    if (tok !== play.token) return res;
    victims.forEach((v, k) => { const owner = 1 - m.pl; setTimeout(() => hop(v, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12), k * 70); });
    if (victims.length) await wait(200 + victims.length * 70);
    return res;
  },
  score: () => { const G = GAMES.fanorona; return [['You', G.count(0)], ['Scribe', G.count(1)], 'stones']; },
};
const CHESS_P = {
  camW: 1.0,
  intro() { return 'You play white and move first. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring. To castle, pick the king and the ring two squares over.',
  setup(ex) {
    const G = GAMES.chess, d = ex.group.userData;
    d.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    ex.pieces = []; this.ex = ex;
    this.cell = Array(64).fill(null); this.lost = [0, 0];
    for (let i = 0; i < 64; i++) { const v = G.b[i]; if (v) this.cell[i] = this.make(v, i); }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => { m.visible = false; }); },
  make(v, i) {
    const pl = v > 8 ? 1 : 0, t = 'xkqbnrp'[v & 7];
    const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x241810 : 0xeee0c0, roughness: pl ? 0.35 : 0.4 });
    const o = CHESS_SHAPES[t](mat); o.userData.mats = [mat]; o.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2;
    if (i !== undefined) o.position.copy(this.pos(i));
    this.ex.group.add(o); this.ex.pieces.push(o); return o;
  },
  pos(i) { return V3(((i & 7) - 3.5) * 0.085, GAMES.chess.surface, (3.5 - (i >> 3)) * 0.085); },
  lostSpot(owner, k) { return V3(owner ? -0.47 : 0.47, TOP, (owner ? -0.3 : 0.3) * (1 - (k % 8) / 8 * 2) * 0.9); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.chess, tok = play.token;
    const mesh = this.cell[m.from], vSq = m.epTake !== undefined ? m.epTake : m.to, victim = m.cap ? this.cell[vSq] : null;
    this.cell[m.from] = null; if (victim) this.cell[vSq] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.32, (G.b[m.to] & 7) === 4 ? 0.08 : 0.03);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    if (m.castle) { const rook = this.cell[m.castle[0]]; this.cell[m.castle[0]] = null; this.cell[m.castle[1]] = rook; await hop(rook, this.pos(m.castle[1]), 0.3, 0.06); }
    if (m.promo) { mesh.visible = false; this.cell[m.to] = this.make(G.b[m.to], m.to); }
    return res;
  },
  score: () => { const G = GAMES.chess; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces']; },
};
const SHOGI_CH = [null, '歩', '香', '桂', '銀', '金', '角', '飛', '王'], SHOGI_PRO = [null, 'と', '杏', '圭', '全', null, '馬', '龍', null];
const SHOGI_P = {
  camW: 1.12, ringScale: 0.6,
  intro() { return 'You move first; your pieces point away from you. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring. Pieces you capture wait in your hand at the right: pick one there to drop it.',
  setup(ex) {
    const G = GAMES.shogi, d = ex.group.userData;
    d.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m));
    ex.pieces = []; this.ex = ex; this.cell = Array(81).fill(null); this.hand = [[], []];
    for (let i = 0; i < 81; i++) { const v = G.b[i]; if (v) { const p = this.make(v); p.position.copy(this.pos(i)); this.cell[i] = p; } }
    // Pieces in hand, for a game taken back or resumed.
    for (const pl of [0, 1]) for (let t = 1; t <= 7; t++) for (let n = 0; n < G.hands[pl][t - 1]; n++) {
      const p = this.make(t + (pl ? 32 : 0)); this.hand[pl].push(p); p.position.copy(this.handSpot(pl, t, n));
    }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => { m.visible = false; }); },
  make(v) {
    const t = v & 15, pro = (v & 16) !== 0, pl = v & 32 ? 1 : 0;
    const ch = pro ? SHOGI_PRO[t] : t === 8 && pl ? '玉' : SHOGI_CH[t];
    const p = shogiPiece(ch, pl === 1, pro); p.userData.v = v;
    this.ex.group.add(p); this.ex.pieces.push(p); return p;
  },
  relabel(p, v) {
    const t = v & 15, pro = (v & 16) !== 0, pl = v & 32 ? 1 : 0;
    p.userData.v = v; p.userData.label.material.map = shogiFace(pro ? SHOGI_PRO[t] : t === 8 && pl ? '玉' : SHOGI_CH[t], pro); p.userData.label.material.needsUpdate = true;
    p.rotation.y = pl ? Math.PI : 0;
  },
  pos(i) { return V3(((i % 9) - 4) * SHOGI_S, GAMES.shogi.surface, (4 - ((i / 9) | 0)) * SHOGI_S); },
  // Hands: the visitor's beside the board at the near right, the Scribe's at the far left, one row per kind.
  handSpot(pl, t, k) { const x = (pl ? -1 : 1) * (0.43 + (k % 3) * 0.05), z = (pl ? -1 : 1) * (0.32 - (t - 1) * 0.06) ; return V3(x, GAMES.shogi.surface - 0.11 + 0.006 + ((k / 3) | 0) * 0.011, z); },
  layoutHand(pl) {
    for (let t = 1; t <= 7; t++) this.hand[pl].filter(p => (p.userData.v & 15) === t).forEach((p, k) => hop(p, this.handSpot(pl, t, k), 0.25, 0.03));
  },
  meshesFor(m) { if (m.drop) { const h = this.hand[m.pl].filter(p => (p.userData.v & 15) === m.drop); return [h[h.length - 1]]; } return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return m.drop ? null : this.pos(m.from); },
  async play(m) {
    const G = GAMES.shogi, tok = play.token;
    if (m.drop) {
      const p = this.meshesFor(m)[0]; this.hand[m.pl].splice(this.hand[m.pl].indexOf(p), 1);
      const res = G.apply(m); this.cell[m.to] = p;
      await hop(p, this.pos(m.to), 0.32, 0.05); this.layoutHand(m.pl); return res;
    }
    const p = this.cell[m.from], victim = m.cap ? this.cell[m.to] : null;
    this.cell[m.from] = null; this.cell[m.to] = p;
    const res = G.apply(m);
    await hop(p, this.pos(m.to), 0.3, (G.b[m.to] & 15) === 3 ? 0.07 : 0.03);
    if (tok !== play.token) return res;
    if (m.promo) this.relabel(p, G.b[m.to]);
    if (victim) { // it changes sides and joins the captor's hand, unpromoted
      this.relabel(victim, (victim.userData.v & 15) + (m.pl ? 32 : 0));
      this.hand[m.pl].push(victim); this.layoutHand(m.pl);
    }
    return res;
  },
  score: () => { const G = GAMES.shogi; return [['You', G.hands[0].reduce((a, b) => a + b, 0)], ['Scribe', G.hands[1].reduce((a, b) => a + b, 0)], 'in hand']; },
};
const YUT = Object.assign(R.yut, {
  camW: 1.12, pieceH: 0.011,
  makePieces(group) {
    return [0x8a2a22, 0x22346a].map(col => Array.from({ length: 4 }, () => {
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.022, 18), mat); m.userData.mats = [mat]; group.add(m); return m;
    }));
  },
  local(pl, sq, i) {
    const y = this.surface;
    if (sq === -1) return V3(pl ? -0.45 : 0.45, y, (pl ? -1 : 1) * (0.2 - i * 0.05));
    if (sq === this.HOME) return V3((pl ? -1 : 1) * (0.14 + i * 0.045), y, pl ? -0.42 : 0.42);
    const p = ytPos(sq), k = this.pos[pl].filter((q, j) => q === sq && j < i).length; // stacked pieces sit on top of each other
    return V3(p.x + (pl ? -0.008 : 0.008), y + k * 0.023, p.z);
  },
  bigHop: (m, s) => s === m.to && m.cap.length > 0,
  score() { return [['You', this.home(0) + '/4'], ['Scribe', this.home(1) + '/4'], 'home']; },
  winText: pl => (pl === 0 ? 'All four of your pieces are home.' : 'The Scribe brought all four home first.'),
});
const YUT_P = teamPresenter(Object.assign(racePresenter(YUT), {
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(m => { m.visible = false; }); },
  intro: () => (GAMES.yut.n === 4 ? 'Four players in two teams, red against blue, taking turns from one team to the other. Each team shares its four pieces. Throw to begin.' : `You play the ${GAMES.yut.sides[0]}, nearest to you. Throw to begin.`),
  seatYaw: s => (GAMES.yut.n === 4 && s % 2 === 0 ? 0 : Math.PI), // online, the red team sits on the near side, the blue on the far
  scores() { const G = GAMES.yut; return G.n === 4 && G.names ? [[`${seatTag(0)} & ${seatTag(2)}`, `${G.home(0)}/4`], [`${seatTag(1)} & ${seatTag(3)}`, `${G.home(1)}/4`], 'home'] : null; },
}), GAMES.yut);
{ const setup = YUT_P.setup; YUT_P.setup = function (ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); (ex.pieces || []).flat().forEach(m => { m.visible = true; }); setup.call(this, ex); }; }
// Pachisi: cell positions on the cross. Arms 0 near, 1 right, 2 far, 3 left.
const PC_SQ = 0.046, PC_D = [{ x: 0, z: 1 }, { x: 1, z: 0 }, { x: 0, z: -1 }, { x: -1, z: 0 }];
function pcPos(cell) {
  const a = (cell / 24) | 0, k = ((cell % 24) / 3) | 0, j = (cell % 3) - 1, d = PC_D[a], n = PC_D[(a + 1) % 4], along = 1.5 * PC_SQ + (k + 0.5) * PC_SQ;
  return { x: d.x * along + n.x * j * PC_SQ, z: d.z * along + n.z * j * PC_SQ };
}
const PC_COL = [[0xe8b23a, 0x1e3a7a], [0xe8e0c8, 0x2a6a4a]];
const PACHISI = Object.assign(R.pachisi, {
  camW: 1.05, pieceH: 0,
  makePieces(group) {
    const geo = new THREE.LatheGeometry([[0, 0], [0.016, 0], [0.017, 0.004], [0.015, 0.016], [0.01, 0.028], [0.004, 0.034], [0, 0.035]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
    return [0, 1].map(pl => Array.from({ length: this.N }, (_, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: PC_COL[pl][i < this.per ? 0 : 1], roughness: 0.4 });
      const m = new THREE.Mesh(geo, mat); m.userData.mats = [mat]; group.add(m); return m;
    }));
  },
  local(pl, idx, i) {
    const y = this.surface, a = this.arm(pl, i), d = PC_D[a], n = PC_D[(a + 1) % 4];
    const k = i % this.per;
    if (idx === 0) return V3(d.x * 0.05 + n.x * (k - (this.per - 1) / 2) * 0.03, y, d.z * 0.05 + n.z * (k - (this.per - 1) / 2) * 0.03);
    if (idx === this.HOME) return V3(d.x * 0.018 + n.x * (k - (this.per - 1) / 2) * 0.026, y, d.z * 0.018 + n.z * (k - (this.per - 1) / 2) * 0.026);
    const cell = this.cellOf(pl, i, idx), p = pcPos(cell);
    // Pieces sharing a square sit side by side.
    let under = 0; for (const q of [0, 1]) this.pos[q].forEach((v, j) => { if ((q < pl || (q === pl && j < i)) && this.cellOf(q, j, v) === cell) under++; });
    return V3(p.x + (under % 2 ? 0.012 : under ? -0.012 : 0), y, p.z + (under > 1 ? 0.012 : 0));
  },
  bigHop: (m, s) => s === m.to && m.cap.length > 0,
  score() { return [['You', this.home(0) + '/' + this.N], ['Scribe', this.home(1) + '/' + this.N], 'home']; },
  winText: pl => (pl === 0 ? 'All your pieces are home in the Charkoni.' : 'The Scribe brought all its pieces home first.'),
});
/* A race table played by four in two teams (Pachisi, Yut Nori): the rules keep the pieces by team, while a move's pl
 * is its seat. The race presenter finds a piece by pl, so each move is handed to it with the team as pl and the
 * seat kept as seat (the rules name the seat in their notes). */
function teamPresenter(P, G) {
  const T = m => (m && G.team ? Object.assign({}, m, { pl: G.team(m.pl), seat: m.seat ?? m.pl }) : m);
  for (const k of ['meshesFor', 'ringFor', 'fromFor', 'play']) { const f = P[k]; if (f) P[k] = function (m) { return f.call(this, T(m)); }; }
  return P;
}
const PACHISI_P = teamPresenter(Object.assign(racePresenter(PACHISI), {
  intro: () => (GAMES.pachisi.n === 4 ? `Four players in two teams: yellow and blue, from the near and far arms, against cream and green. ${GAMES.pachisi.names ? GAMES.pachisi.names[0] : 'You'} throw${GAMES.pachisi.names && GAMES.pachisi.names[0] !== 'You' ? 's' : ''} first.` : 'You play yellow, from the near arm, and blue, from the far one. Throw to begin.'),
  seatYaw: s => (GAMES.pachisi.n === 4 ? (s * Math.PI) / 2 : Math.PI), // online, each sits at their own arm
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(m => { m.visible = false; }); },
  scores() { const G = GAMES.pachisi; return G.n === 4 && G.names ? [[`${seatTag(0)} & ${seatTag(2)}`, `${G.home(0)}/${G.N}`], [`${seatTag(1)} & ${seatTag(3)}`, `${G.home(1)}/${G.N}`], 'home'] : null; },
}), GAMES.pachisi);
{ const setup = PACHISI_P.setup; PACHISI_P.setup = function (ex) {
  ex.group.userData.display.forEach(m => { m.visible = false; });
  if (ex.pieces && ex.pieces[0].length !== PACHISI.N) { ex.pieces.flat().forEach(m => ex.group.remove(m)); ex.pieces = null; } // the other game size
  (ex.pieces || []).flat().forEach(m => { m.visible = true; });
  setup.call(this, ex);
}; }
// Mahjong: seat 0 sits at the front, 1 to the right, 2 at the back, 3 to the left. Online, the table turns so
// that the player's own seat is at the front (mjRel).
const MJ_TW = 0.034, MJ_TH = 0.046, MJ_TD = 0.024;
const mjBone = new THREE.MeshStandardMaterial({ color: 0xf2ecdc, roughness: 0.3 }), mjBack = new THREE.MeshStandardMaterial({ color: 0x2a7a5a, roughness: 0.35 });
const mjGeo = new THREE.BoxGeometry(MJ_TW, MJ_TH, MJ_TD);
const MJ_SEAT = [ // the edge each seat sits at, the way it faces, its right hand, and which way its tiles turn
  { e: { x: 0, z: 0.335 }, f: { x: 0, z: -1 }, r: { x: 1, z: 0 }, rot: 0 },
  { e: { x: 0.53, z: 0 }, f: { x: -1, z: 0 }, r: { x: 0, z: -1 }, rot: Math.PI / 2 },
  { e: { x: 0, z: -0.335 }, f: { x: 0, z: 1 }, r: { x: -1, z: 0 }, rot: Math.PI },
  { e: { x: -0.53, z: 0 }, f: { x: 1, z: 0 }, r: { x: 0, z: 1 }, rot: -Math.PI / 2 },
];
const mjRel = s => (s - ME() + 4) % 4;
// A tile's mesh: by its number, or (online) by its back's, a tile this page may not see, with a plain face.
function mjMesh(ex, id) {
  if (id >= 0) return ex.pieces[id];
  if (!ex.backs.has(id)) { const m = new THREE.Mesh(mjGeo, [mjBone, mjBone, mjBone, mjBone, mjBone, mjBack]); m.rotation.order = 'YXZ'; m.visible = false; ex.group.add(m); ex.backs.set(id, m); }
  return ex.backs.get(id);
}
const MAHJONG_P = {
  camW: 1.3,
  intro() { return (GAMES.mahjong.people ? '' : 'You sit at East, the front of the table, with three Scribes. ') + this.prompt(); },
  prompt: () => (GAMES.mahjong.need.type === 'claim' ? 'A tile you can claim was discarded. Choose a button, or Pass.' : 'Click a tile in your hand to discard it.'),
  setup(ex) {
    const G = GAMES.mahjong, d = ex.group.userData;
    d.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) {
      ex.pieces = Array.from({ length: 136 }, (_, id) => {
        const face = new THREE.MeshStandardMaterial({ map: mjTile(id >> 2), roughness: 0.3 });
        const m = new THREE.Mesh(mjGeo, [mjBone, mjBone, mjBone, mjBone, face, mjBack]); m.rotation.order = 'YXZ'; m.userData.mats = [face]; m.visible = false; ex.group.add(m); return m;
      });
      ex.backs = new Map();
    }
    // Seat names on the felt, each at its seat as the table now turns.
    const names = [0, 1, 2, 3].map(s => GAMES.mahjong.SEATS[s] + (s === ME() ? ' · you' : '')), key = names.join('|');
    if (d.plateKey !== key) {
      (d.plates || []).forEach(p => { ex.group.remove(p); p.geometry.dispose(); });
      d.plates = []; d.plateKey = key;
      names.forEach((name, seat) => {
        const s = mjRel(seat), S = MJ_SEAT[s], plate = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.035), new THREE.MeshBasicMaterial({ transparent: true, map: tex(256, 64, (g, w, h) => { g.fillStyle = 'rgba(236,223,195,.8)'; g.font = '600 26px "Montserrat",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.toUpperCase(), w / 2, h / 2); }) }));
        plate.rotation.order = 'YXZ'; plate.rotation.set(-Math.PI / 2, S.rot, 0);
        plate.position.set(S.e.x + S.f.x * (s % 2 ? 0.0 : 0.0) - S.r.x * 0.33, TOP + 0.021, S.e.z - S.r.z * 0.33 + (s === 0 ? 0.03 : 0));
        ex.group.add(plate); d.plates.push(plate);
      });
    }
    (d.plates || []).forEach(p => { p.visible = true; });
    this.ex = ex; this.layout(true);
  },
  leave(ex) { const d = ex.group.userData; d.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => { m.visible = false; }); if (ex.backs) ex.backs.forEach(m => { m.visible = false; }); (d.plates || []).forEach(p => { p.visible = false; }); },
  // Where every tile belongs now: hands standing, melds and discards lying face up, the wall hidden.
  targets() {
    const G = GAMES.mahjong, out = new Map(), y = G.surface, me = ME();
    for (let s = 0; s < 4; s++) {
      const S = MJ_SEAT[mjRel(s)], hand = G.hands[s], n = hand.length;
      hand.forEach((id, k) => {
        const o = (k - (n - 1) / 2) * (MJ_TW + 0.002) + (s === me && k === n - 1 && G.need.type === 'discard' && G.need.seat === me && n % 3 === 2 ? 0.012 : 0);
        out.set(id, { x: S.e.x + S.r.x * o, y: y + MJ_TH / 2, z: S.e.z + S.r.z * o, ry: S.rot, rx: s === me ? -0.18 : 0 });
      });
      let j = 0;
      for (const m of G.melds[s]) for (const id of m.tiles) {
        const o = 0.27 - j * (MJ_TW + 0.001) - Math.floor(j / 4) * 0.0; j++;
        out.set(id, { x: S.e.x + S.f.x * 0.068 + S.r.x * o, y: y + MJ_TD / 2, z: S.e.z + S.f.z * 0.068 + S.r.z * o, ry: S.rot, rx: -Math.PI / 2 });
      }
      G.discards[s].forEach((id, k) => {
        const col = k % 6, row = (k / 6) | 0, o = (col - 2.5) * (MJ_TW + 0.002), a = 0.125 + row * (MJ_TH + 0.003);
        out.set(id, { x: S.e.x + S.f.x * a + S.r.x * o, y: y + MJ_TD / 2, z: S.e.z + S.f.z * a + S.r.z * o, ry: S.rot, rx: -Math.PI / 2 });
      });
    }
    return out;
  },
  async layout(instant) {
    const want = this.targets(), moves = [];
    for (const id of want.keys()) mjMesh(this.ex, id); // a back this page has not drawn yet
    const each = f => { this.ex.pieces.forEach(f); this.ex.backs.forEach(f); };
    each((m, id) => {
      const t = want.get(id);
      if (!t) { m.visible = false; return; }
      if (instant || !m.visible) { m.visible = true; m.position.set(t.x, t.y, t.z); m.rotation.set(t.rx, t.ry, 0); return; }
      const dx = t.x - m.position.x, dz = t.z - m.position.z, dy = t.y - m.position.y, drx = t.rx - m.rotation.x;
      if (Math.abs(dx) + Math.abs(dz) + Math.abs(dy) + Math.abs(drx) < 1e-4) return;
      moves.push({ m, from: { x: m.position.x, y: m.position.y, z: m.position.z, rx: m.rotation.x, ry: m.rotation.y }, t });
    });
    if (!moves.length) return;
    await tween(0.22, k => { for (const { m, from, t } of moves) { m.position.set(from.x + (t.x - from.x) * k, from.y + (t.y - from.y) * k + Math.sin(k * Math.PI) * 0.03, from.z + (t.z - from.z) * k); m.rotation.set(from.rx + (t.rx - from.rx) * k, from.ry + (t.ry - from.ry) * k, 0); } });
  },
  meshesFor(m) { return m.kind === 'discard' ? [mjMesh(this.ex, m.tile)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.mahjong, res = G.apply(m);
    if (m.kind === 'discard' || m.kind === 'draw') sfx.card();
    await this.layout(false);
    if ((G.people ? m.seat !== ME() : m.pl === 1) && m.kind === 'discard') await wait(120);
    return res;
  },
  score: () => { const G = GAMES.mahjong, me = ME(), sh = G.shanten(G.hands[me], G.open(me)); return [['Wall', String(G.wall.length)], ['Your hand', sh < 0 ? 'complete' : sh === 0 ? 'ready' : `${sh} from ready`], '']; },
};
const BAO_P = {
  camW: 1.0, ringScale: 0.75,
  intro() { return 'Your sixteen pits are the two rows nearest you, and you move first. ' + this.prompt(); },
  prompt: () => {
    const ms = GAMES.bao.legal(0);
    return ms.length && ms[0].mtaji ? 'You can capture, so you must: pick a pit, then the ring on the side to sow toward.' : 'No capture is open. Pick a pit (from your inner row if you can), then the ring on the side to sow toward.';
  },
  setup(ex) {
    const G = GAMES.bao;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.pitMeshes = ex.group.userData.pits;
    if (!ex.seeds) {
      const cols = [0x8a8070, 0x6f6658, 0x9d9482, 0x7c705e];
      ex.seeds = Array.from({ length: 64 }, (_, i) => {
        const m = new THREE.Mesh(seedGeo, new THREE.MeshStandardMaterial({ color: cols[i % 4], roughness: 0.4 }));
        m.scale.set(0.85, 0.75, 1); m.rotation.y = rand(0, TAU); ex.group.add(m); return m;
      });
    }
    ex.seeds.forEach(m => { m.visible = true; });
    this.pit = Array.from({ length: 32 }, () => []);
    let k = 0;
    for (let i = 0; i < 32; i++) for (let n = 0; n < G.p[i]; n++) { const m = ex.seeds[k++]; this.pit[i].push(m); m.position.copy(this.slot(i, n)); }
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (ex.seeds || []).forEach(m => { m.visible = false; });
  },
  slot(i, k) {
    const b = baoPos(i), per = 9, layer = Math.floor(k / per), j = k % per;
    const a = j * 2.39996 + layer * 1.3, rr = Math.min(0.024, 0.0085 * Math.sqrt(j + 0.6));
    return V3(b.x + Math.cos(a) * rr, GAMES.bao.surface + 0.007 + layer * 0.011, b.z + Math.sin(a) * rr);
  },
  meshesFor(m) { return [this.pitMeshes[m.pit]]; },
  ringFor(m) { const p = baoPos(GAMES.bao.next(m.pit, m.dir)); return V3(p.x, GAMES.bao.surface, p.z); },
  async play(m) {
    const G = GAMES.bao, tok = play.token, res = G.apply(m);
    const dur = res.trace.length > 70 ? 0.055 : 0.1;
    let hand = [];
    for (const [i, n] of res.trace) {
      if (tok !== play.token) return res;
      if (n === 0) { // everything in this pit is lifted into the hand
        const b = baoPos(i), up = this.pit[i].splice(0);
        await Promise.all(up.map((s, k) => hop(s, V3(b.x + (k % 5 - 2) * 0.006, G.surface + 0.05 + Math.floor(k / 5) * 0.012, b.z), 0.14, 0.02)));
        hand = hand.concat(up);
      } else {
        const s = hand.shift(); if (!s) continue;
        const v = this.slot(i, this.pit[i].length); this.pit[i].push(s);
        // the rest of the hand travels along above the pit being sown
        hand.forEach((h, k) => { h.position.x = v.x + (k % 5 - 2) * 0.006; h.position.z = v.z; });
        await hop(s, v, dur, 0.03);
      }
    }
    return res;
  },
  score: () => { const G = GAMES.bao; return [['You', G.count(0)], ['Scribe', G.count(1)], 'seeds']; },
};
const LL_SEAT_COL = [0xe9dfc6, 0x1d1a17, 0x9a2a22, 0x2a4a8a], LL_DEED_COL = [0xf4ecd6, 0x2b2622, 0xb0483e, 0x3f5f9a];
const LANDLORD_P = {
  camW: 1.32, ringScale: 0.8,
  intro() { return 'You play the pale checker and throw first. ' + this.prompt(); },
  prompt() {
    const G = GAMES.landlord;
    const me = play.cur || 0;
    if (G.ticketsOpen[me]) return `Your lot tickets: ${G.tickets[me].join(', ')}. Buy any of those lots now if you like, then start.`;
    if (G.jailed[me]) return 'You are in jail. Pay the $50 fine, or throw for a double.';
    const debt = G.notes[me] ? `, notes owed $${100 * G.notes[me]}` : '';
    return G.laps[me] >= G.ROUNDS ? `You have been round ${G.ROUNDS} times${debt}. Throw when you are ready.` : `Round ${G.laps[me] + 1} of ${G.ROUNDS}. Cash $${G.cash[me]}${debt}. Throw when you are ready.`;
  },
  choosePrompt: () => 'Pick your checker, then the glowing space to go to.',
  // Checkers sharing a space stand side by side; at three or four, a second pair stands a little further in.
  spot(pl, k) {
    const p = llSpace(k), side = Math.abs(p.ox) === 1 ? [0, 1] : Math.abs(p.oz) === 1 ? [1, 0] : [0.7, -0.7];
    const o = (pl % 2 ? 1 : -1) * 0.016, d = pl > 1 ? -0.036 : 0;
    return V3(p.x + p.ox * (0.025 + d) + side[0] * o, GAMES.landlord.surface + 0.007, p.z + p.oz * (0.025 + d) + side[1] * o);
  },
  deedSpot(k) { const p = llSpace(k); return V3(p.x - p.ox * 0.03, GAMES.landlord.surface + 0.0015, p.z - p.oz * 0.03); },
  setup(ex) {
    const G = GAMES.landlord;
    if (!ex.tokens) ex.tokens = [0, 1, 2, 3].map(pl => { // a checker for every seat: white, black, red, blue
      const mat = new THREE.MeshStandardMaterial({ color: LL_SEAT_COL[pl], roughness: pl === 1 ? 0.3 : 0.45 });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.012, 24), mat); m.userData.mats = [mat]; ex.group.add(m); return m;
    });
    (ex.deeds || []).forEach(d => ex.group.remove(d)); ex.deeds = [];
    this.ex = ex; this.deedAt = {};
    ex.tokens.forEach((t, pl) => { t.visible = pl < G.n; if (t.visible) t.position.copy(this.spot(pl, G.pos[pl])); });
  },
  leave(ex) { (ex.tokens || []).forEach(t => { t.visible = false; }); (ex.deeds || []).forEach(d => ex.group.remove(d)); ex.deeds = []; },
  async syncDeeds() { // a deed on every bought lot, a charter on every taken franchise
    const G = GAMES.landlord, jobs = [];
    const add = (k, pl, w, d) => {
      const mat = new THREE.MeshStandardMaterial({ color: LL_DEED_COL[pl], roughness: 0.8 });
      const card = new THREE.Mesh(new THREE.BoxGeometry(w, 0.002, d), mat);
      const p = llSpace(k); card.rotation.y = Math.abs(p.ox) === 1 ? Math.PI / 2 : 0;
      card.position.copy(this.spot(pl, G.pos[pl])); card.position.y += 0.03; this.ex.group.add(card); this.ex.deeds.push(card); this.deedAt[k] = card;
      jobs.push(hop(card, this.deedSpot(k), 0.4, 0.06));
    };
    for (let n = 1; n <= 22; n++) { const k = G.lotAt(n); if (G.owner[n] >= 0 && !this.deedAt[k]) add(k, G.owner[n], 0.05, 0.034); }
    for (const k of [13, 27]) if (G.fran[k] >= 0 && !this.deedAt[k]) add(k, G.fran[k], 0.046, 0.03);
    await Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'move' ? [this.ex.tokens[m.pl]] : []; },
  ringFor(m) { if (m.kind !== 'move') return null; const p = llSpace(m.to); return V3(p.x, GAMES.landlord.surface, p.z); },
  fromFor(m) { if (m.kind !== 'move') return null; const p = llSpace(m.from); return V3(p.x, GAMES.landlord.surface, p.z); },
  async play(m) {
    const G = GAMES.landlord, tok = play.token, t = this.ex.tokens[m.pl];
    if (m.kind === 'move') for (const k of G.steps(m)) { if (tok !== play.token) return {}; await hop(t, this.spot(m.pl, k), 0.15, 0.04); }
    const res = G.apply(m);
    if (tok !== play.token) return res;
    const at = this.spot(m.pl, G.pos[m.pl]);
    if (t.position.distanceTo(at) > 0.01) await hop(t, at, 0.5, 0.1);
    await this.syncDeeds();
    return res;
  },
  score: () => { const G = GAMES.landlord; return [['You', '$' + G.worth(0)], ['Scribe', '$' + G.worth(1)], 'worth']; },
  scores: () => { const G = GAMES.landlord; return multiScores(s => '$' + G.worth(s), 'worth'); },
};
// L'Attaque: the pieces stand on their squares facing their owners. The seat at this screen (ME()) always has
// its army on the near side and sees its own ranks; the other army shows its backs until a fight shows a piece.
// Taken pieces lie face up beside the board, on the side of the army that lost them.
const LATTAQUE_P = {
  camW: 0.95, camD: 0.7, camElev: 60,
  intro() {
    const G = GAMES.lattaque;
    return (G.stage === 'setup' ? `You command ${ME() ? 'blue' : 'red'}, at the near side. Your army is set out at random: swap pieces until you like it, then press Ready. ` : '') + this.prompt();
  },
  prompt() { return GAMES.lattaque.prompt0(); },
  setup(ex) {
    const G = GAMES.lattaque;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(90).fill(null); this.lost = [0, 0];
    G.board.forEach((id, q) => { if (id === null) return; const p = this.make(id); p.position.copy(this.pos(q)); p.rotation.y = this.yaw(id); atLean(p, this.ownerOf(id) === ME()); this.cell[q] = p; });
    for (const id of G.dead) { const o = G.owner(id), p = this.make(id); this.layLost(p, o, this.lost[o]++); }
    this.paint();
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; this.cell = null; },
  make(id) { const p = atPiece(this.ownerOf(id)); p.userData.id = id; this.ex.group.add(p); this.ex.pieces.push(p); return p; },
  // A back (a negative id) is always the other army's.
  ownerOf(id) { return id < 0 ? 1 - ME() : GAMES.lattaque.owner(id); },
  yaw(id) { return this.ownerOf(id) === ME() ? 0 : Math.PI; },
  pos(q) { const c = atCell(q, ME()); return V3(c.x, GAMES.lattaque.surface, c.z); },
  lostSpot(owner, k) { const s = owner === ME() ? 1 : -1; return V3(s * (0.4 + (k % 4) * 0.056), GAMES.lattaque.surface + 0.0035, s * (0.3 - ((k / 4) | 0) * 0.068)); },
  // A taken piece lies face up, out of its stand, reading the right way up from this seat.
  layLost(p, owner, k) { p.position.copy(this.lostSpot(owner, k)); p.rotation.set(-Math.PI / 2, 0, 0); const t = p.userData.tile; t.position.set(0, 0, 0); t.rotation.x = 0; p.children[0].visible = false; },
  // Faces: a piece's own side sees its rank; anyone sees it once it has fought, or when the game is over.
  paint() {
    const G = GAMES.lattaque;
    for (const p of this.ex.pieces) {
      const id = p.userData.id, rank = id >= 0 ? G.rank(id) : -1, dead = G.dead.includes(id);
      const mine = this.ownerOf(id) === ME(), shown = dead || G.known.includes(id) || !!G.over;
      atPaint(p, mine || shown ? rank : -1, shown);
    }
  },
  meshesFor(m) { return m.from !== undefined && this.cell ? [this.cell[m.from]] : []; },
  ringFor(m) { return m.to !== undefined ? this.pos(m.to) : null; },
  fromFor(m) { return m.from !== undefined ? this.pos(m.from) : null; },
  ringTone: m => (m.kind === 'attack' ? 'ember' : 'gold'),
  // While setting out, a click on the second piece swaps it with the first (its ring stands under it).
  ringOnMesh(m, mesh) { return m.kind === 'swap' && this.cell[m.to] === mesh; },
  async play(m) {
    const G = GAMES.lattaque, tok = play.token;
    if (m.kind === 'swap') {
      const a = this.cell[m.from], b = this.cell[m.to];
      const res = G.apply(m);
      this.cell[m.from] = b; this.cell[m.to] = a;
      await Promise.all([hop(a, this.pos(m.to), 0.3, 0.06), b && hop(b, this.pos(m.from), 0.3, 0.06)]);
      return res;
    }
    if (m.kind !== 'move' && m.kind !== 'attack') { const res = G.apply(m); this.setup(this.ex); return res; }
    const mesh = this.cell[m.from], victim = this.cell[m.to];
    const res = G.apply(m), ev = (res.events || []).find(e => e.type === 'attack');
    if (!ev) { this.cell[m.from] = null; this.cell[m.to] = mesh; await hop(mesh, this.pos(m.to), 0.3, 0.03); return res; }
    // An attack: the attacker steps up to the defender, both are shown, and the loser leaves the board.
    const half = this.pos(m.from).lerp(this.pos(m.to), 0.45);
    await hop(mesh, half, 0.25, 0.02); if (tok !== play.token) return res;
    // The real ids, now known to both sides (online the page's backs became ranks in the state before the move).
    mesh.userData.id = ev.a; victim.userData.id = ev.d; this.paint();
    await wait(800); if (tok !== play.token) return res;
    const out = p => { const o = this.ownerOf(p.userData.id); this.layLost(p, o, this.lost[o]++); };
    this.cell[m.from] = null; this.cell[m.to] = null;
    if (ev.res === 'att' || ev.res === 'both') out(victim);
    if (ev.res === 'def' || ev.res === 'both') out(mesh);
    if (ev.res === 'att' && !ev.scout) { this.cell[m.to] = mesh; await hop(mesh, this.pos(m.to), 0.2, 0.02); }
    else if (ev.res !== 'def' && ev.res !== 'both') { this.cell[m.from] = mesh; await hop(mesh, this.pos(m.from), 0.2, 0.02); }
    if (ev.res === 'def' || ev.res === 'none') this.cell[m.to] = victim;
    if (tok !== play.token) return res;
    this.paint();
    return res;
  },
  onFinish() { if (this.ex) this.setup(this.ex); }, // every piece shown (online, the referee shows the other army at the end)
  count(pl) { const G = GAMES.lattaque; return G.board.filter(id => id !== null && this.ownerOf(id) === pl).length; },
  score() { return [['You', this.count(0)], ['Scribe', this.count(1)], 'pieces standing']; },
};
const CHINESE_P = {
  camW: 1.08, ringScale: 0.45,
  intro() { return `You play red, from the point of the star nearest you, and move first${GAMES.chinese.n > 2 ? `; the others follow clockwise round the star` : ''}. ` + this.prompt(); },
  prompt: () => 'Pick a marble, then a ring. Rings beyond a neighbouring marble are hops, and a chain of hops is one move.',
  setup(ex) {
    const G = GAMES.chinese;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    // Ten marbles in the colour of each point of the star; each seat takes the set of its own point.
    if (!ex.pieces || ex.pieces.length < 6) ex.pieces = [0, 1, 2, 3, 4, 5].map(t => (ex.pieces && ex.pieces[t]) || Array.from({ length: 10 }, () => { const m = ccMarble(CC_COLS[t]); ex.group.add(m); return m; }));
    ex.pieces.flat().forEach(m => { m.visible = false; });
    this.cell = Array(G.N).fill(null); const k = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < G.N; i++) { if (!G.b[i]) continue; const t = G.tip[G.b[i] - 1], m = ex.pieces[t][k[t]++]; this.cell[i] = m; m.visible = true; m.position.copy(this.pos(i)); }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(m => { m.visible = false; }); },
  pos(i) { const c = ccCell(i); return V3(c.x, GAMES.chinese.surface + 0.016, c.z); },
  meshesFor(m) { return m.pass ? [] : [this.cell[m.from]]; },
  ringFor(m) { return m.pass ? null : V3(ccCell(m.to).x, GAMES.chinese.surface, ccCell(m.to).z); },
  fromFor(m) { return m.pass ? null : V3(ccCell(m.from).x, GAMES.chinese.surface, ccCell(m.from).z); },
  async play(m) {
    const G = GAMES.chinese, tok = play.token;
    if (m.pass) return G.apply(m);
    const mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    for (const sq of m.path) { if (tok !== play.token) return res; await hop(mesh, this.pos(sq), m.hop ? 0.22 : 0.18, m.hop ? 0.05 : 0.02); }
    return res;
  },
  score: () => { const G = GAMES.chinese; return [['You', G.home(0)], ['Scribe', G.home(1)], 'marbles home of 10']; },
  scores: () => { const G = GAMES.chinese; return multiScores(s => G.home(s), 'marbles home of 10'); },
};
const HEX_P = {
  camW: 1.0, ringOpacity: 0.45,
  get ringScale() { return GAMES.hex.n > 9 ? 0.5 : GAMES.hex.n > 7 ? 0.6 : 0.75; },
  intro() { return 'You play red: join the red edges nearest and farthest from you. The Scribe joins the blue sides. ' + this.prompt(); },
  prompt: () => 'Choose a ring to place a stone.',
  setup(ex) {
    const G = GAMES.hex, h = ex.group.userData.hex;
    h.display.forEach(m => { m.visible = false; }); h.face(G.n);
    if (!ex.pieces) ex.pieces = [];
    ex.pieces.forEach(m => { ex.group.remove(m); }); ex.pieces = [];
    this.ex = ex; this.cell = Array(G.n * G.n).fill(null);
    for (let i = 0; i < G.n * G.n; i++) if (G.b[i]) { const s = this.stone(G.b[i] - 1, i); s.position.y = G.surface + 0.006; }
  },
  leave(ex) { const h = ex.group.userData.hex; h.display.forEach(m => { m.visible = true; }); h.face(11); (ex.pieces || []).forEach(m => { ex.group.remove(m); }); ex.pieces = []; },
  pos(i) { const c = hxCell(GAMES.hex.n, i); return V3(c.x, GAMES.hex.surface, c.z); },
  meshesFor: () => [],
  ringFor(m) { return m.swap ? null : this.pos(m.at); },
  fromFor: () => null,
  stone(pl, i) {
    const d = hxD(GAMES.hex.n), m = new THREE.Mesh(hxStoneGeo, HX_MATS[pl]); m.scale.set(d * 0.42, 0.03, d * 0.42);
    const p = this.pos(i); m.position.set(p.x, p.y + 0.06, p.z); this.ex.group.add(m); this.ex.pieces.push(m); this.cell[i] = m; return m;
  },
  async play(m) {
    const G = GAMES.hex, res = G.apply(m);
    if (res.swap) {
      const s = this.cell[res.swap.from]; this.cell[res.swap.from] = null; this.cell[res.swap.to] = s;
      s.material = HX_MATS[1]; await hop(s, V3(this.pos(res.swap.to).x, G.surface + 0.006, this.pos(res.swap.to).z), 0.5, 0.08);
      return res;
    }
    const s = this.stone(m.pl, m.at), y = G.surface + 0.006;
    await tween(0.18, k => { s.position.y = y + 0.06 * (1 - k); }, k => k * k);
    return res;
  },
  score: () => { const G = GAMES.hex; let a = 0, b = 0; G.b.forEach(v => { if (v === 1) a++; else if (v === 2) b++; }); return [['You', a], ['Scribe', b], `stones · ${G.n} × ${G.n}`]; },
};
const GOMOKU_P = {
  camW: 0.98, ringScale: 0.4, ringOpacity: 0.3,
  intro() { return 'You play black and move first. ' + this.prompt(); },
  prompt: () => 'Choose a ring to place a stone. Five in a row wins.',
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [];
    ex.pieces.forEach(m => { ex.group.remove(m); }); ex.pieces = []; this.ex = ex; this.cell = Array(225).fill(null);
    const G = GAMES.gomoku;
    for (let i = 0; i < 225; i++) if (G.b[i]) this.stone(G.b[i] - 1, i);
  },
  stone(pl, i) {
    const s = new THREE.Mesh(gmStoneGeo, GO9_MATS[pl]); s.scale.y = 0.42; this.ex.group.add(s); this.ex.pieces.push(s); this.cell[i] = s;
    const to = this.pos(i); s.position.set(to.x, to.y + 0.0095, to.z); return s;
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => { ex.group.remove(m); }); ex.pieces = []; },
  pos(i) { const c = gmCell(i); return V3(c.x, GAMES.gomoku.surface, c.z); },
  meshesFor: () => [],
  ringFor(m) { return this.pos(m.at); },
  fromFor: () => null,
  async play(m) {
    const G = GAMES.gomoku, res = G.apply(m);
    const s = this.stone(m.pl, m.at), to = s.position.clone(); s.position.y = to.y + 0.07;
    await tween(0.16, k => { s.position.y = to.y + 0.07 * (1 - k); }, k => k * k);
    return res;
  },
  onFinish() { // lift the winning line a little
    const G = GAMES.gomoku; if (!G.line) return;
    G.line.forEach(i => { const s = this.cell[i]; if (s) hop(s, V3(s.position.x, s.position.y + 0.012, s.position.z), 0.4, 0.02); });
  },
  score: () => { const G = GAMES.gomoku; return [['Stones', G.ply], ['Points left', 225 - G.ply], '']; },
};
// Online, the table is laid out from the local player's seat (ME()): their tiles stand facing them, near. A tile
// the other player holds, or one still in the boneyard, comes as a back (a negative number): a blank tile.
const DOMINOES_P = {
  camW: 1.2, ringScale: 0.55,
  intro() { return (GAMES.dominoes.n > 2 ? `${GAMES.dominoes.n} play, five tiles each, in turn to the left. ` : '') + 'You lead first, with any tile. ' + this.prompt(); },
  prompt() {
    const G = GAMES.dominoes;
    if (!G.ends) return 'Click any tile in your hand to lead.';
    const ms = G.legal(ME());
    if (ms[0] && ms[0].kind === 'draw') return `Open ends: ${G.ends[0]} and ${G.ends[1]}. Nothing in your hand fits, so draw from the boneyard.`;
    if (ms[0] && ms[0].kind === 'pass') return `Open ends: ${G.ends[0]} and ${G.ends[1]}. Nothing fits and only two tiles are left in the boneyard, so you pass.`;
    return `Open ends: ${G.ends[0]} and ${G.ends[1]}. Click a glowing tile to play it; if it fits both ends, pick the ring.`;
  },
  SP: DM_L + 0.004, ROW: 0.07,
  // Where the k-th tile out from the first one sits: rows of six, snaking back and forth.
  arm(k) {
    if (k === 0) return { x: 0, z: 0, dir: 1 };
    const sg = k > 0 ? 1 : -1, j = Math.abs(k), SP = this.SP;
    if (j <= 6) return { x: sg * j * SP, z: 0, dir: sg };
    if (j <= 12) return { x: sg * (6.5 - (j - 6)) * SP, z: -sg * this.ROW, dir: -sg };
    return { x: sg * (0.5 + (j - 12)) * SP, z: -sg * 2 * this.ROW, dir: sg };
  },
  setup(ex) {
    const G = GAMES.dominoes;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.tiles) ex.tiles = Array.from({ length: 28 }, (_, t) => { const m = dmTile(t); ex.group.add(m); return m; });
    if (!ex.backs) ex.backs = new Map();
    this.ex = ex; this.left = G.lead || 0;
    ex.tiles.forEach(m => { m.visible = false; m.rotation.order = 'XYZ'; m.rotation.set(0, 0, 0); });
    ex.backs.forEach(m => { m.visible = false; });
    G.yard.forEach((t, k) => { const m = this.tile(t); m.rotation.set(Math.PI, Math.PI / 2, 0); m.position.copy(this.yardPos(k)); });
    G.line.forEach((p, i) => { const k = i - this.left, m = this.tile(p.t); m.position.copy(this.linePos(k)); m.rotation.set(0, this.turn(k, p, p.t), 0); }); // a game picked up part way
    this.layHands(false);
  },
  // The mesh for a tile: its own, or for a back, a blank tile of its own.
  tile(t) {
    const ex = this.ex;
    if (t >= 0) { ex.tiles[t].visible = true; return ex.tiles[t]; }
    let m = ex.backs.get(t); if (!m) { m = dmTile(0); ex.group.add(m); ex.backs.set(t, m); }
    m.visible = true; return m;
  },
  // Which way round a tile lies in the line at place k, so the half that joins it faces back along the line.
  turn(k, p, t) {
    const a = this.arm(k), [lo] = GAMES.dominoes.TILES[t];
    const inner = k === 0 ? p.l : k > 0 ? p.l : p.r, outer = k === 0 ? p.r : k > 0 ? p.r : p.l;
    return (a.dir > 0 ? inner : outer) === lo ? 0 : Math.PI;
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.tiles || []).forEach(m => { m.visible = false; }); (ex.backs || new Map()).forEach(m => { m.visible = false; }); },
  // The boneyard: beside the line on the right at two; at three or four (a hand on each side) in the far right corner.
  yardPos(k) {
    const G = GAMES.dominoes;
    if (G.n > 2) return V3(0.34 + (k % 4) * (DM_Wd + 0.008), G.surface + DM_H / 2, -0.44 + ((k / 4) | 0) * (DM_L + 0.006));
    return V3(0.49 + (k % 2) * (DM_Wd + 0.008), G.surface + DM_H / 2, -0.25 + ((k / 2) | 0) * (DM_L + 0.006));
  },
  // Where a seat's hand stands, from this screen's seat: near, then round to the left (left, far, right at four;
  // left and right at three).
  side(pl) { const n = GAMES.dominoes.n || 2, rel = (pl - ME() + n) % n; return n === 2 ? ['near', 'far'][rel] : n === 3 ? ['near', 'left', 'right'][rel] : ['near', 'left', 'far', 'right'][rel]; },
  handPos(pl, k, n) {
    const side = this.side(pl), y = GAMES.dominoes.surface + DM_Wd / 2, sp = DM_L + 0.005;
    if (side === 'left' || side === 'right') {
      const per = 7, row = (k / per) | 0, kk = k % per, m = Math.min(n - row * per, per), along = (kk - (m - 1) / 2) * sp;
      return side === 'left' ? V3(-(0.54 - row * 0.055), y, along) : V3(0.54 - row * 0.055, y, -along);
    }
    const per = 13, row = (k / per) | 0, kk = k % per, m = Math.min(n - row * per, per);
    return V3(-0.04 + (kk - (m - 1) / 2) * sp, y, (side === 'near' ? 1 : -1) * (0.36 - row * 0.055));
  },
  // A tile in a hand leans toward its owner: face up to this screen's own hand, its back to the rest of the table.
  standIn(m, pl) {
    const side = this.side(pl), tilt = side === 'near' ? Math.PI / 2 - 0.35 : -Math.PI / 2 + 0.35;
    m.rotation.order = 'YXZ'; m.rotation.set(tilt, side === 'left' ? Math.PI / 2 : side === 'right' ? -Math.PI / 2 : 0, 0);
  },
  async layHands(animate) {
    const G = GAMES.dominoes, jobs = [];
    for (const pl of G.hands.keys()) {
      const h = G.hands[pl].slice().sort((x, y) => x - y);
      h.forEach((t, k) => {
        const m = this.tile(t), to = this.handPos(pl, k, h.length);
        this.standIn(m, pl);
        if (animate) jobs.push(hop(m, to, 0.25, 0.02)); else m.position.copy(to);
      });
    }
    await Promise.all(jobs);
  },
  linePos(k) { const a = this.arm(k); return V3(a.x, GAMES.dominoes.surface + DM_H / 2, a.z); },
  meshesFor(m) { return m.kind === 'play' ? [this.tile(m.t)] : []; },
  ringFor(m) {
    if (m.kind !== 'play') return null;
    const G = GAMES.dominoes;
    if (!G.ends) return this.linePos(0).setY(GAMES.dominoes.surface);
    const k = m.side === 0 ? -(this.left + 1) : G.line.length - this.left;
    return this.linePos(k).setY(GAMES.dominoes.surface);
  },
  async play(m) {
    const G = GAMES.dominoes, tok = play.token;
    const k = m.kind === 'play' ? (!G.ends ? 0 : m.side === 0 ? -(this.left + 1) : G.line.length - this.left) : null;
    const res = G.apply(m);
    if (m.kind === 'draw') {
      const tile = this.tile(res.drew);
      this.standIn(tile, m.pl);
      await this.layHands(true);
      return res;
    }
    if (m.kind !== 'play') return res;
    if (m.side === 0 && k !== 0) this.left++;
    const tile = this.tile(m.t), rotY = this.turn(k, res.placed, m.t); // the half that joins the line faces back along it
    tile.rotation.order = 'XYZ'; // (from a hand at the side, it turned first; on the line it lies flat)
    const from = tile.rotation.clone(), to = this.linePos(k);
    const p0 = tile.position.clone();
    await tween(0.35, e => {
      tile.position.lerpVectors(p0, to, e); tile.position.y += Math.sin(e * Math.PI) * 0.05;
      tile.rotation.set(from.x * (1 - e), from.y + (rotY - from.y) * e, 0);
    }, e => e);
    if (tok !== play.token) return res;
    await this.layHands(true);
    return res;
  },
  score: () => { const G = GAMES.dominoes; return [['You', G.hands[0].length], ['Scribe', G.hands[1].length], `tiles · ${G.yard.length} in the boneyard`]; },
  scores: () => { const G = GAMES.dominoes; return multiScores(s => G.hands[s].length, `tiles · ${G.yard.length} in the boneyard`); },
};
const TABLUT_P = {
  camW: 1.12, ringScale: 0.7,
  intro() { return 'The Scribe\'s Muscovites move first. ' + this.prompt(); },
  prompt: () => 'Pick one of your pieces, then where it should go. Get the king to any edge square.',
  setup(ex) {
    const G = GAMES.tablut;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(81).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (!v) return; const m = tbPiece(v); m.position.copy(this.pos(i)); ex.group.add(m); ex.pieces.push(m); this.cell[i] = m; m.userData.v = v; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  pos(i) { const c = tbCell(i); return V3(c.x, GAMES.tablut.surface, c.z); },
  lostSpot: (owner, k) => V3(owner === 1 ? 0.5 : -0.5, TOP, -0.36 + (k % 9) * 0.08),
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.tablut, mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m), from = mesh.position.clone(), to = this.pos(m.to);
    await tween(0.2 + from.distanceTo(to) * 0.5, k => { mesh.position.lerpVectors(from, to, k); mesh.position.y += Math.sin(k * Math.PI) * 0.025; });
    for (const c of res.caps) {
      const cm = this.cell[c]; this.cell[c] = null;
      if (cm.userData.v === 3) { await tween(0.6, k => { cm.rotation.z = k * 1.45; }); continue; }
      const owner = cm.userData.v === 1 ? 1 : 0;
      await hop(cm, this.lostSpot(owner, this.lost[owner]++), 0.42, 0.14);
    }
    return res;
  },
  score: () => [['Your side', GAMES.tablut.count(0)], ['Muscovites', GAMES.tablut.count(1)], 'pieces'],
};
const IDRAUGHTS_P = {
  camW: 1.12,
  intro() { return 'You play white and move first. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring. You must capture when you can, and take as many pieces as possible.',
  setup(ex) {
    const G = GAMES.idraughts;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(100).fill(null); this.lost = [0, 0];
    const left = [20, 20];
    G.b.forEach((v, i) => {
      if (!v) return; const pl = G.owner(v), m = idPiece(pl);
      m.position.copy(this.pos(i)); this.crown(m, G.king(v)); ex.group.add(m); ex.pieces.push(m); this.cell[i] = m; left[pl]--;
    });
    // A resumed or taken-back game: the pieces already taken wait beside the board.
    for (const pl of [0, 1]) for (let j = 0; j < left[pl]; j++) { const m = idPiece(pl); m.position.copy(this.lostSpot(pl, this.lost[pl]++)); ex.group.add(m); ex.pieces.push(m); }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  crown(m, on) { m.userData.crown.visible = on; m.userData.band.visible = on; },
  pos(i) { const c = idCell(i); return V3(c.x, GAMES.idraughts.surface, c.z); },
  lostSpot(owner, k) { return V3(owner === 1 ? 0.53 : -0.53, TOP + (k % 7) * 0.0165, -0.33 + ((k / 7) | 0) * 0.085); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.idraughts, tok = play.token;
    const mesh = this.cell[m.from]; this.cell[m.from] = null;
    const victims = m.caps.map(c => this.cell[c]);
    m.caps.forEach(c => { this.cell[c] = null; });
    this.cell[m.to] = mesh;
    const res = G.apply(m);
    const jump = m.caps.length > 0;
    for (const sq of m.path) {
      if (tok !== play.token) return res;
      const d = mesh.position.distanceTo(this.pos(sq));
      await hop(mesh, this.pos(sq), 0.2 + d * 0.6, jump ? 0.07 : 0.025);
    }
    // Taken pieces are lifted only when the whole move is over.
    for (const v of victims) { if (tok !== play.token) return res; const owner = 1 - m.pl; await hop(v, this.lostSpot(owner, this.lost[owner]++), 0.26, 0.12); }
    if (m.crown) { this.crown(mesh, true); await tween(0.3, q => { mesh.userData.crown.scale.setScalar(Math.max(0.01, q)); }); }
    return res;
  },
  score: () => { const G = GAMES.idraughts; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces']; },
};
const HNEFATAFL_P = {
  camW: 1.15, ringScale: 0.62,
  intro() { return 'The Scribe\'s attackers move first. ' + this.prompt(); },
  prompt: () => 'Pick one of your pieces, then where it should go. Bring the king to a corner.',
  setup(ex) {
    const G = GAMES.hnefatafl;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(121).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (!v) return; const m = hnPiece(v); m.position.copy(this.pos(i)); ex.group.add(m); ex.pieces.push(m); this.cell[i] = m; m.userData.v = v; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  pos(i) { const c = hnCell(i); return V3(c.x, GAMES.hnefatafl.surface, c.z); },
  lostSpot: (owner, k) => V3(owner === 1 ? 0.52 : -0.52, TOP, -0.38 + (k % 12) * 0.068),
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.hnefatafl, mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m), from = mesh.position.clone(), to = this.pos(m.to);
    await tween(0.2 + from.distanceTo(to) * 0.5, k => { mesh.position.lerpVectors(from, to, k); mesh.position.y += Math.sin(k * Math.PI) * 0.025; });
    for (const c of res.caps) {
      const cm = this.cell[c]; this.cell[c] = null;
      if (cm.userData.v === 3) { await tween(0.6, k => { cm.rotation.z = k * 1.45; }); continue; }
      const owner = cm.userData.v === 1 ? 1 : 0;
      await hop(cm, this.lostSpot(owner, this.lost[owner]++), 0.42, 0.14);
    }
    return res;
  },
  score: () => [['Your side', GAMES.hnefatafl.count(0)], ['Attackers', GAMES.hnefatafl.count(1)], 'pieces'],
};
const MAKRUK_P = {
  camW: 1.0,
  intro() { return 'You play white and move first. ' + this.prompt(); },
  prompt() {
    const c = GAMES.makruk.count;
    const counting = c ? ` The count is ${c.n} of ${c.lim}.` : '';
    return 'Pick a piece, then a ring.' + counting;
  },
  setup(ex) {
    const G = GAMES.makruk;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(64).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.make(v, i); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  make(v, i) { const o = mkPiece(v); o.position.copy(this.pos(i)); this.ex.group.add(o); this.ex.pieces.push(o); return o; },
  pos(i) { const c = mkCell(i); return V3(c.x, GAMES.makruk.surface, c.z); },
  lostSpot(owner, k) { return V3(owner ? -0.45 : 0.45, TOP, (owner ? -0.3 : 0.3) * (1 - (k % 8) / 8 * 2) * 0.9); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.makruk, tok = play.token, mesh = this.cell[m.from], victim = this.cell[m.to];
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.32, (G.b[m.to] & 7) === 4 ? 0.08 : 0.03);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    if (m.promo) { mesh.visible = false; this.cell[m.to] = this.make(G.b[m.to], m.to); }
    return res;
  },
  score: () => { const G = GAMES.makruk; return [['You', G.pieces(0)], ['Scribe', G.pieces(1)], 'pieces']; },
};
const CHATURAJI_P = {
  camW: 1.25,
  // Online, each player looks from their own army's side: seats go round clockwise, Black on Yellow's left.
  seatYaw: s => -s * Math.PI / 2,
  intro() { return 'You are yellow, nearest you. Black sits on your left, Red across, Green on your right, and play goes to your left. Throw the dice.'; },
  prompt() { return `Round ${GAMES.chaturaji.round} of ${GAMES.chaturaji.ROUNDS}. Throw the dice.`; },
  choosePrompt: moves => `Pick a glowing piece, then its ring${moves.some(m => m.pass) ? ', or press Skip' : ''}.`,
  setup(ex) {
    const G = GAMES.chaturaji;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(64).fill(null); this.won = [0, 0, 0, 0]; this.dimmed = [false, false, false, false];
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.make(v, i); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  make(v, i) { const o = cjPiece(v); o.position.copy(this.pos(i)); this.ex.group.add(o); this.ex.pieces.push(o); return o; },
  pos(i) { const c = cjCell(i); return V3(c.x, GAMES.chaturaji.surface, c.z); },
  // Pieces taken go to the edge of the board in front of whoever took them.
  wonSpot(seat, k) {
    const t = (k % 9 - 4) * 0.075, row = 0.44 + Math.floor(k / 9) * 0.06, y = TOP;
    return [V3(t, y, row), V3(-row, y, -t), V3(-t, y, -row), V3(row, y, t)][seat];
  },
  meshesFor(m) { return m.pass ? [] : [this.cell[m.from]]; },
  ringFor(m) { return m.pass ? null : this.pos(m.to); },
  fromFor(m) { return m.pass ? null : this.pos(m.from); },
  async play(m) {
    const G = GAMES.chaturaji, tok = play.token;
    if (m.pass) return G.apply(m);
    const mesh = this.cell[m.from], victims = [];
    const res = G.apply(m);
    for (const j of res.captured) { victims.push(this.cell[j]); this.cell[j] = null; }
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const t = G.b[m.to] & 7;
    await hop(mesh, this.pos(m.to), 0.3, t === 3 || t === 4 ? 0.07 : 0.03);
    if (tok !== play.token) return res;
    for (const v of victims) if (v) hop(v, this.wonSpot(m.seat, this.won[m.seat]++), 0.4, 0.12);
    if (res.promo) { mesh.visible = false; this.cell[m.to] = this.make(G.b[m.to], m.to); }
    // An army whose king has fallen fades, but stays to be taken.
    for (let s = 1; s < 4; s++) if (!G.alive[s] && !this.dimmed[s]) {
      this.dimmed[s] = true;
      this.cell.forEach(o => { if (o && o.userData.seat === s) o.userData.mats.forEach(mt => { mt.color.multiplyScalar(0.55); mt.transparent = true; mt.opacity = 0.75; }); });
    }
    return res;
  },
  scores() {
    const G = GAMES.chaturaji;
    const n = s => (G.people ? G.SEATS[s] + (play.online ? (s === ME() ? ' (you)' : '') : play.seats && play.seats[s] === 'scribe' ? ' Scribe' : '') : s ? G.SEATS[s] : 'You') + (G.alive[s] ? '' : ' (out)');
    const order = [0, 1, 2, 3].map(k => (k + ME()) % 4); // your own army first
    return [...order.map(s => [n(s), G.score[s]]), `round ${Math.min(G.round, G.ROUNDS)}/${G.ROUNDS}`];
  },
  score() { const L = this.scores(); return [L[0], L[1], L.slice(2).map(x => Array.isArray(x) ? x.join(' ') : x).join(' · ')]; },
};
const SEEGA_P = {
  camW: 0.95,
  intro() { return 'You have the dark stones, the Scribe the red clay. Place two stones at a time on empty cups, never the centre.'; },
  prompt() { const G = GAMES.seega; return G.placing() ? 'Place two stones on empty cups.' : !G.started ? 'Your first move must go into the centre.' : 'Pick a stone, then a ring. Trap a piece between two of yours to take it.'; },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 12 }, () => { const s = sgStone(pl); ex.group.add(s); return s; }));
    this.cell = Array(25).fill(null); this.used = [0, 0]; this.lost = [0, 0];
    ex.pieces.forEach((list, pl) => list.forEach((s, k) => { s.visible = true; s.position.copy(this.handSpot(pl, k)); }));
    // Rebuilt from the engine: stones on the board, those lost, the rest still in hand.
    const G = GAMES.seega;
    for (const pl of [0, 1]) {
      const placed = ex.pieces[pl].slice(0, G.placed[pl]); this.used[pl] = G.placed[pl];
      for (let i = 0; i < 25; i++) if (G.b[i] === pl + 1) { const s = placed.shift(); this.cell[i] = s; s.position.copy(this.pos(i)); }
      placed.forEach(s => s.position.copy(this.lostSpot(pl, this.lost[pl]++)));
    }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(s => { s.visible = false; }); },
  pos(i) { const c = sgCell(i); return V3(c.x, GAMES.seega.surface + 0.012, c.z); },
  // Stones wait in two rows on their owner's side of the slab; lost stones go to the side.
  handSpot(pl, k) { return V3((pl ? 1 : -1) * (0.2 - ((k / 2) | 0) * 0.075), TOP + 0.012, (pl ? -1 : 1) * (0.34 + (k % 2) * 0.065)); },
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.36 + ((k / 6) | 0) * 0.065), TOP + 0.012, (owner ? -1 : 1) * (0.2 - (k % 6) * 0.07)); },
  meshesFor(m) { return m.place !== undefined ? [] : [this.cell[m.lift !== undefined ? m.lift : m.from]]; },
  ringFor(m) { return m.place !== undefined ? this.pos(m.place) : m.lift !== undefined ? null : this.pos(m.to); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  fromFor(m) { return m.from !== undefined ? this.pos(m.from) : null; },
  async play(m) {
    const G = GAMES.seega, tok = play.token, ex = play.ex;
    if (m.place !== undefined) {
      const s = ex.pieces[m.pl][this.used[m.pl]++]; this.cell[m.place] = s;
      const res = G.apply(m); await hop(s, this.pos(m.place), 0.35, 0.08); return res;
    }
    if (m.lift !== undefined) {
      const s = this.cell[m.lift]; this.cell[m.lift] = null; const res = G.apply(m);
      await hop(s, this.lostSpot(m.pl, this.lost[m.pl]++), 0.4, 0.1); return res;
    }
    const s = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = s;
    const res = G.apply(m);
    await hop(s, this.pos(m.to), 0.26, 0.03);
    if (tok !== play.token) return res;
    for (const j of res.taken) { const v = this.cell[j]; this.cell[j] = null; if (v) hop(v, this.lostSpot(1 - m.pl, this.lost[1 - m.pl]++), 0.4, 0.12); }
    return res;
  },
  score: () => { const G = GAMES.seega; return [['You', G.count(0) + 12 - G.placed[0]], ['Scribe', G.count(1) + 12 - G.placed[1]], 'stones']; },
};

const TAB_P = {
  camW: 0.95,
  intro() { return 'You have the dark stones nearest you. Throw the sticks: you need a tâb (one white side) to start a piece.'; },
  prompt() { return 'Throw the sticks.'; },
  choosePrompt: moves => (moves.length > 1 ? 'Pick a glowing piece, then its ring.' : 'Pick the glowing piece to move it.'),
  setup(ex) {
    const G = GAMES.tab;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = G.pc.map(p => { const m = tabPiece(p.pl); ex.group.add(m); return m; });
    this.lost = [0, 0];
    ex.pieces.forEach((m, k) => { m.visible = true; m.userData.band.visible = false; m.position.copy(this.pos(G.pc[k].cell)); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => { m.visible = false; }); },
  pos(i) { const c = tabCell(i); return V3(c.x, GAMES.tab.surface + 0.007, c.z); },
  lostSpot(owner, k) { return V3(-0.32 + (k % 9) * 0.08, TOP + 0.008, owner ? -0.28 : 0.28); },
  meshesFor(m) { return [play.ex.pieces[m.piece]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.tab, tok = play.token, mesh = play.ex.pieces[m.piece];
    const victim = G.at[m.to] >= 0 ? play.ex.pieces[G.at[m.to]] : null;
    const res = G.apply(m);
    for (const sq of m.path) { if (tok !== play.token) return res; await hop(mesh, this.pos(sq), 0.16, 0.03); }
    mesh.userData.band.visible = true; // a piece that has set out wears a pale ring
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    return res;
  },
  score: () => { const G = GAMES.tab; return [['You', G.count(0)], ['Scribe', G.count(1)], 'pieces']; },
};

const BAGHCHAL_P = {
  camW: 1.0,
  intro() { const G = GAMES.baghchal; return G.goatPl === 0 ? 'You lead the goats and move first: place a goat on any empty point. Trap all four tigers to win.' : 'You lead the tigers; the Scribe\'s goats move first. Take five goats to win.'; },
  prompt() { const G = GAMES.baghchal; return G.goatPl === 0 ? (G.inHand ? `Place a goat (${G.inHand} left to place).` : 'Pick a goat, then a ring.') : 'Pick a tiger, then a ring. Jump a goat to take it.'; },
  setup(ex) {
    const G = GAMES.baghchal;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) { ex.pieces = { tigers: [0, 1, 2, 3].map(() => { const t = bcTiger(); ex.group.add(t); return t; }), goats: Array.from({ length: 20 }, () => { const t = bcGoat(); ex.group.add(t); return t; }) }; }
    this.cell = Array(25).fill(null); this.used = 0; this.lost = 0;
    ex.pieces.goats.forEach((t, k) => { t.visible = true; t.position.copy(this.handSpot(k)); });
    // Rebuilt from the engine: tigers and goats where they stand, taken goats aside, the rest waiting.
    const tigers = ex.pieces.tigers.slice(), goats = ex.pieces.goats.slice(0, 20 - G.inHand);
    this.used = 20 - G.inHand;
    for (let i = 0; i < 25; i++) {
      if (G.b[i] === 2) { const t = tigers.shift(); t.visible = true; t.position.copy(this.pos(i)); this.cell[i] = t; }
      else if (G.b[i] === 1) { const t = goats.shift(); t.position.copy(this.pos(i)); this.cell[i] = t; }
    }
    goats.forEach(t => t.position.copy(this.lostSpot(this.lost++)));
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) [...ex.pieces.tigers, ...ex.pieces.goats].forEach(m => { m.visible = false; }); },
  pos(i) { const c = bcCell(i); return V3(c.x, GAMES.baghchal.surface, c.z); },
  // Goats wait beside the board on the goat player's side; taken goats go to the other side.
  handSpot(k) { const near = GAMES.baghchal.goatPl === 0; return V3(-0.33 + (k % 10) * 0.073, TOP, (near ? 1 : -1) * (0.36 + ((k / 10) | 0) * 0.06)); },
  lostSpot(k) { const near = GAMES.baghchal.goatPl === 0; return V3(0.4, TOP, (near ? -1 : 1) * (0.25 - k * 0.07)); },
  meshesFor(m) { return m.place !== undefined ? [] : [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.place !== undefined ? m.place : m.to); },
  fromFor(m) { return m.from !== undefined ? this.pos(m.from) : null; },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.baghchal, tok = play.token;
    if (m.place !== undefined) {
      const goat = play.ex.pieces.goats[this.used++]; this.cell[m.place] = goat;
      const res = G.apply(m); await hop(goat, this.pos(m.place), 0.35, 0.08); return res;
    }
    const mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const victim = m.over !== undefined ? this.cell[m.over] : null; if (victim) this.cell[m.over] = null;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), victim ? 0.34 : 0.26, victim ? 0.09 : 0.03);
    if (tok !== play.token) return res;
    if (victim) hop(victim, this.lostSpot(this.lost++), 0.4, 0.12);
    return res;
  },
  score: () => { const G = GAMES.baghchal; return [['Goats taken', `${G.taken} of 5`], ['Goats to place', G.inHand], '']; },
};

const FOURSEASONS_P = {
  camW: 1.15, ringScale: 0.78,
  // Online, each player looks from their own corner's side, with that corner by their left hand.
  seatYaw: s => s * Math.PI / 2,
  intro() { return 'You are Red, summer, in the corner by your left hand. Green moves first; then you, Black and White, each for itself.'; },
  prompt() { return 'Pick a piece, then a ring.'; },
  setup(ex) {
    const G = GAMES.fourseasons;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(64).fill(null); this.won = [0, 0, 0, 0];
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.make(v, i); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  make(v, i) { const o = fsPiece(v); o.userData.v = v; o.position.copy(this.pos(i)); this.ex.group.add(o); this.ex.pieces.push(o); return o; },
  pos(i) { const c = fsCell(i); return V3(c.x, GAMES.fourseasons.surface, c.z); },
  // Pieces taken line up in front of the taker's corner.
  wonSpot(seat, k) { const x = (seat === 0 || seat === 3 ? -0.2 : 0.2) + ((k % 6) - 2.5) * 0.06, z = (seat < 2 ? 1 : -1) * (0.42 + ((k / 6) | 0) * 0.06); return V3(x, TOP, z); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  // Bring every mesh into line with the board: armies that change hands take their new owner's colour.
  sync() {
    const G = GAMES.fourseasons;
    for (let i = 0; i < 64; i++) {
      const v = G.b[i], o = this.cell[i];
      if (!v && o) { o.visible = false; this.cell[i] = null; continue; }
      if (v && (!o || o.userData.v !== v)) { if (o) o.visible = false; this.cell[i] = this.make(v, i); }
    }
  },
  async play(m) {
    const G = GAMES.fourseasons, tok = play.token;
    const mesh = this.cell[m.from], victim = this.cell[m.to];
    const res = G.apply(m);
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    await hop(mesh, this.pos(m.to), 0.3, (G.b[m.to] & 7) === 3 || (G.b[m.to] & 7) === 4 ? 0.07 : 0.03);
    if (tok !== play.token) return res;
    if (victim) hop(victim, this.wonSpot(m.seat, this.won[m.seat]++), 0.4, 0.12);
    this.sync();
    return res;
  },
  scores() {
    const G = GAMES.fourseasons;
    const n = s => (G.people ? G.SEATS[s] + (play.online ? (s === ME() ? ' (you)' : '') : play.seats && play.seats[s] === 'scribe' ? ' Scribe' : '') : s ? G.SEATS[s] : 'You');
    const order = [0, 1, 2, 3].map(k => (k + ME()) % 4); // your own army first
    return [...order.map(s => [n(s), G.alive[s] ? G.material(s) : 'out']), `round ${Math.min(G.round, G.ROUNDS)}/${G.ROUNDS}`];
  },
  score() { const L = this.scores(); return [L[0], L[1], L.slice(2).map(x => Array.isArray(x) ? x.join(' ') : x).join(' · ')]; },
};
const HOUNDS_P = {
  camW: 0.9,
  intro() { return 'This table plays Howard Carter\'s 1912 reconstruction. Your hounds race up the left track; throw the sticks to begin.'; },
  prompt() { return 'Throw the sticks.'; },
  choosePrompt: moves => (moves.length > 1 ? 'Pick a glowing pin, then its ring.' : 'Pick the glowing pin to move it.'),
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [-1, 1].map(s => Array.from({ length: 5 }, () => { const p = hjPin(s); ex.group.add(p); return p; }));
    ex.pieces.forEach((list, pl) => list.forEach((p, k) => { p.visible = true; p.position.copy(this.waitSpot(pl, k)); }));
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(p => { p.visible = false; }); },
  side: pl => (pl ? 1 : -1),
  hole(pl, h) { return play.ex.group.userData.holes[this.side(pl)][h - 1].clone(); },
  waitSpot(pl, k) { return V3((pl ? 1 : -1) * (0.3 + (k % 2) * 0.05), TOP, 0.28 - k * 0.06); }, // beside the foot of the board
  pos(pl, h, k) {
    if (h === 0) return this.waitSpot(pl, k);
    const p = this.hole(pl, h);
    if (h === 29) { const n = GAMES.hounds.pos[pl].slice(0, k).filter(x => x === 29).length; p.x += (n - 2) * 0.012 * (pl ? -1 : 1); } // pins in the goal stand side by side
    return p;
  },
  meshesFor(m) { return [play.ex.pieces[m.pl][m.k]]; },
  ringFor(m) { return this.pos(m.pl, m.end, m.k); },
  fromFor(m) { return m.from ? this.hole(m.pl, m.from) : null; },
  async play(m) {
    const G = GAMES.hounds, tok = play.token, pin = play.ex.pieces[m.pl][m.k];
    const res = G.apply(m);
    for (const h of G.steps(m)) { if (tok !== play.token) return res; await hop(pin, this.pos(m.pl, h, m.k), 0.13, 0.03); }
    return res;
  },
  score: () => { const G = GAMES.hounds; return [['You', G.home(0)], ['Scribe', G.home(1)], 'home of 5']; },
};

const LATRUNCULI_P = {
  camW: 1.0,
  intro() { return 'This table plays a modern reconstruction. You have the blue glass; place your counters one at a time.'; },
  prompt() { const G = GAMES.latrunculi; return G.placing() ? `Place a counter (${20 - G.placed[0]} left).` : 'Pick a counter, then a ring. Trap a counter between two of yours to take it.'; },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 20 }, () => { const c = ltCounter(pl); ex.group.add(c); return c; }));
    this.cell = Array(64).fill(null); this.used = [0, 0]; this.lost = [0, 0];
    ex.pieces.forEach((list, pl) => list.forEach((c, k) => { c.visible = true; c.position.copy(this.handSpot(pl, k)); }));
    // Rebuilt from the engine: counters on the board, those taken, the rest still to place.
    const G = GAMES.latrunculi;
    for (const pl of [0, 1]) {
      const placed = ex.pieces[pl].slice(0, G.placed[pl]); this.used[pl] = G.placed[pl];
      for (let i = 0; i < 64; i++) if (G.b[i] === pl + 1) { const c = placed.shift(); this.cell[i] = c; c.position.copy(this.pos(i)); }
      placed.forEach(c => c.position.copy(this.lostSpot(pl, this.lost[pl]++)));
    }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(c => { c.visible = false; }); },
  pos(i) { const c = ltCell(i); return V3(c.x, GAMES.latrunculi.surface, c.z); },
  // Counters wait in a column beside the slab, the visitor's on the left; taken counters go to the taker's side.
  handSpot(pl, k) { return V3((pl ? 1 : -1) * (0.5 + (k % 2) * 0.065), TOP + 0.013, -0.3 + ((k / 2) | 0) * 0.065); },
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.63 + ((k / 10) | 0) * 0.065), TOP + 0.013, -0.3 + (k % 10) * 0.065); },
  meshesFor(m) { return m.place !== undefined ? [] : [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.place !== undefined ? m.place : m.to); },
  fromFor(m) { return m.from !== undefined ? this.pos(m.from) : null; },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.latrunculi, tok = play.token, ex = play.ex;
    if (m.place !== undefined) { const c = ex.pieces[m.pl][this.used[m.pl]++]; this.cell[m.place] = c; const res = G.apply(m); await hop(c, this.pos(m.place), 0.3, 0.07); return res; }
    const c = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = c;
    const res = G.apply(m);
    await hop(c, this.pos(m.to), 0.24, 0.025);
    if (tok !== play.token) return res;
    for (const j of res.taken) { const v = this.cell[j]; this.cell[j] = null; if (v) hop(v, this.lostSpot(1 - m.pl, this.lost[1 - m.pl]++), 0.4, 0.12); }
    return res;
  },
  score: () => { const G = GAMES.latrunculi; return [['You took', G.taken[0]], ['Scribe took', G.taken[1]], G.placing() ? '' : `· ${G.count(0)} v ${G.count(1)} on the board`]; },
};

const PATOLLI_P = {
  camW: 0.95,
  intro() { return `This table plays a modern reconstruction. You have the red markers and six treasures${GAMES.patolli.names ? `, as does each of the ${GAMES.patolli.n - 1} others` : ''}. Throw the beans: a 1 brings a marker onto the mat.`; },
  prompt() { return 'Throw the beans.'; },
  choosePrompt: moves => (moves[0] && moves[0].offering ? 'No marked beans: press the button to pay your offering.' : moves.length > 1 ? 'Pick a glowing marker, then its ring.' : 'Pick the glowing marker to move it.'),
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    const G = GAMES.patolli;
    if (!ex.pieces) ex.pieces = [0, 1, 2, 3].map(pl => Array.from({ length: 6 }, () => { const o = ptStone(pl); ex.group.add(o); return o; })); // markers for every seat
    this.homeN = G.seatList().map(() => 0);
    ex.pieces.forEach((list, pl) => list.forEach((o, k) => { o.visible = pl < G.n && !G.isOut(pl); if (o.visible) o.position.copy(this.spotFor(pl, k)); }));
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).flat().forEach(o => { o.visible = false; }); },
  house(h) { const [x, z] = ptHouses[h]; return V3(x, GAMES.patolli.surface, z); },
  // Each seat's markers wait in the corner its first arm points to; at two, those that finish wait in the corner
  // beside it, and at three or four (when every corner is someone's) a little further out in their own.
  corner(pl) { const [x, z] = ptHouses[GAMES.patolli.house(pl, 3)]; return [Math.sign(x), Math.sign(z)]; },
  waitSpot(pl, k) { const [sx, sz] = this.corner(pl); return V3(sx * (0.36 + (k % 2) * 0.04), TOP + 0.014, sz * (0.26 + ((k / 2) | 0) * 0.04)); },
  homeSpot(pl, k) {
    const [sx, sz] = this.corner(pl);
    if (GAMES.patolli.n > 2) return V3(sx * (0.44 + (k % 2) * 0.04), TOP + 0.014, sz * (0.26 + ((k / 2) | 0) * 0.04));
    return V3(-sx * (0.36 + (k % 2) * 0.04), TOP + 0.014, sz * (0.26 + ((k / 2) | 0) * 0.04));
  },
  spotFor(pl, k) { // where a marker stands as the rules have it (a saved game, or a replay)
    const G = GAMES.patolli, r = G.pos[pl][k];
    if (r < 0) return this.waitSpot(pl, k);
    if (r >= 51) return this.homeSpot(pl, this.homeN[pl]++);
    return this.house(G.house(pl, r));
  },
  meshesFor(m) { return m.offering ? [] : [play.ex.pieces[m.pl][m.k]]; },
  ringFor(m) { return m.offering ? null : m.off ? this.homeSpot(m.pl, this.homeN[m.pl]) : this.house(m.house); },
  fromFor(m) { return m.offering || m.from < 0 ? null : this.house(GAMES.patolli.house(m.pl, m.from)); },
  ringTone: m => (m.cap ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.patolli, tok = play.token;
    if (m.offering) return G.apply(m);
    const o = play.ex.pieces[m.pl][m.k];
    const res = G.apply(m);
    const path = G.steps(m);
    if (m.off) path.pop();
    for (const h of path) { if (tok !== play.token) return res; await hop(o, this.house(h), 0.11, 0.025); }
    if (m.off) await hop(o, this.homeSpot(m.pl, this.homeN[m.pl]++), 0.3, 0.06);
    if (res.sent) { const [p, k] = res.sent; hop(play.ex.pieces[p][k], this.waitSpot(p, k), 0.45, 0.12); }
    for (const p of res.broke || []) play.ex.pieces[p].forEach(x => { x.visible = false; }); // out of the game
    return res;
  },
  score: () => { const G = GAMES.patolli; return [['Your treasures', G.treasure[0]], ['Scribe\'s', G.treasure[1]], `· offerings ${G.pot} · home ${G.home(0)} v ${G.home(1)}`]; },
  scores: () => { const G = GAMES.patolli; return multiScores(s => (G.isOut(s) ? 'out' : `${G.treasure[s]} (${G.home(s)} home)`), `treasures · offerings ${G.pot}`); },
};
const MANSION_P = {
  camW: 1.0,
  intro() { return (GAMES.mansion.names ? 'You have the red counter.' : 'You have the red counter, the Scribe the blue.') + ' Spin the teetotum and follow the spiral to the Mansion of Happiness.'; },
  prompt() { return 'Spin the teetotum.'; },
  choosePrompt: () => 'Pick your counter to move it.',
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1, 2, 3].map(pl => { const p = mhPawn(pl); ex.group.add(p); return p; }); // a counter for every seat
    ex.pieces.forEach((p, pl) => { p.visible = pl < GAMES.mansion.n; p.position.copy(this.pos(pl, GAMES.mansion.pos[pl] || 0)); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(p => { p.visible = false; }); },
  pos(pl, n) { if (!n) return mhStart(pl); const c = mhSquare(n), [ox, oz] = SEAT_OFF[pl]; return V3(c.x + ox * 0.012, GAMES.mansion.surface, c.z + (pl > 1 ? oz * 0.01 : 0)); },
  meshesFor(m) { return [play.ex.pieces[m.pl]]; },
  ringFor(m) { return this.pos(m.pl, m.to); },
  fromFor(m) { return m.from ? this.pos(m.pl, m.from) : null; },
  async play(m) {
    const G = GAMES.mansion, tok = play.token, pawn = play.ex.pieces[m.pl];
    const res = G.apply(m);
    for (const n of m.path) { if (tok !== play.token) return res; await hop(pawn, this.pos(m.pl, n), 0.14, 0.03); }
    if (res.bumped !== null) await hop(play.ex.pieces[res.bumped], this.pos(res.bumped, G.pos[res.bumped]), 0.35, 0.08);
    if (res.freed !== null) await hop(play.ex.pieces[res.freed], this.pos(res.freed, 0), 0.4, 0.1);
    return res;
  },
  // Keep the counters where the rules put them (a served sentence sends one back to the start between moves).
  sync() { const G = GAMES.mansion, ex = play.ex; if (!ex || !ex.pieces || play.game !== G) return; ex.pieces.forEach((p, pl) => { if (pl >= G.n) return; const to = this.pos(pl, G.pos[pl]); if (p.position.distanceTo(to) > 0.03 && play.phase !== 'anim' && play.phase !== 'ai') p.position.copy(to); }); },
  score() { this.sync(); const G = GAMES.mansion; return [['You', G.pos[0]], ['Scribe', G.pos[1]], 'of 67']; },
  scores() { if (!GAMES.mansion.names) return null; this.sync(); return multiScores(s => GAMES.mansion.pos[s], 'squares of 67'); },
};
const LIFEGAME_P = {
  camW: 1.0,
  intro() { return (GAMES.lifegame.names ? 'You have the red counter, and everyone starts at Infancy.' : 'You have the red counter, the Scribe the blue; both start at Infancy.') + ' Spin the teetotum: its number says how you may move.'; },
  prompt() { return 'Spin the teetotum.'; },
  choosePrompt: moves => (moves.length > 1 ? 'Pick your counter, then one of the rings.' : 'Pick your counter to move it.'),
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) ex.pieces = [0, 1, 2, 3].map(pl => { const p = mhPawn(pl); ex.group.add(p); return p; }); // a counter for every seat
    const G = GAMES.lifegame;
    ex.pieces.forEach((p, pl) => { p.visible = pl < G.n; if (p.visible) p.position.copy(this.pos(pl, G.pos[pl])); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(p => { p.visible = false; }); },
  // Counters sharing a square (Infancy, at the start) stand in its corners.
  pos(pl, i) { const c = clCell(i), G = GAMES.lifegame, shared = G.seatList().some(s => s !== pl && G.pos[s] === i), [ox, oz] = SEAT_OFF[pl]; return V3(c.x + (shared ? ox * 0.016 : 0), G.surface, c.z + (shared && G.n > 2 ? oz * 0.014 : 0)); },
  meshesFor(m) { return [play.ex.pieces[m.pl]]; },
  ringFor(m) { const c = clCell(m.via !== undefined ? m.via : m.to); return V3(c.x, GAMES.lifegame.surface, c.z); },
  fromFor(m) { const c = clCell(m.from); return V3(c.x, GAMES.lifegame.surface, c.z); },
  ringTone: m => (m.hand ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.lifegame, tok = play.token, pawn = play.ex.pieces[m.pl];
    const res = G.apply(m);
    for (const i of G.steps(m)) { if (tok !== play.token) return res; await hop(pawn, this.pos(m.pl, i), 0.32, 0.05); }
    if (res.bumped !== null) await hop(play.ex.pieces[res.bumped], this.pos(res.bumped, G.pos[res.bumped]), 0.45, 0.1);
    play.ex.pieces.forEach((p, pl) => { if (pl < G.n) p.position.copy(this.pos(pl, G.pos[pl])); }); // side by side when sharing Infancy
    return res;
  },
  score: () => { const G = GAMES.lifegame; return [['You', G.score[0]], ['Scribe', G.score[1]], 'points of 100']; },
  scores: () => { const G = GAMES.lifegame; return multiScores(s => (G.isOut(s) ? 'out' : G.score[s]), 'points of 100'); },
};
const JUNGLE_P = {
  camW: 0.95,
  intro() { return 'You play blue and move first. Walk any animal into the Scribe\'s den, at the far end, to win. ' + this.prompt(); },
  prompt: () => 'Pick an animal, then a ring.',
  setup(ex) {
    const G = GAMES.jungle;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(63).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (!v) return; const p = juPiece(v); p.position.copy(this.pos(i)); ex.group.add(p); ex.pieces.push(p); this.cell[i] = p; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  pos(i) { const c = juCell(i); return V3(c.x, GAMES.jungle.surface + 0.008, c.z); },
  // Taken animals line up beside the board, on the side of the player who lost them.
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.37 + ((k / 4) | 0) * 0.07), TOP + 0.008, (owner ? -1 : 1) * (0.22 - (k % 4) * 0.075)); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.cap || m.to === GAMES.jungle.DEN[1 - m.pl] ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.jungle, tok = play.token, mesh = this.cell[m.from], victim = this.cell[m.to];
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), m.leap ? 0.5 : 0.28, m.leap ? 0.1 : 0.03);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    return res;
  },
  score: () => { const G = GAMES.jungle; return [['You', G.count(0)], ['Scribe', G.count(1)], 'animals']; },
};
// Zohn Ahl: each awl stands beside its stone (yours on the inside of the circle, the Scribe's on the outside, so
// both show on one stone); the staves fall on the ahl stone; each side's counting sticks lie at its own corner.
const ZOHNAHL_P = {
  camW: 1.2, camD: 0.72,
  intro() { return `You play red. Both awls start beside the creek nearest you: yours goes round to the left, the Scribe's to the right. Each side has ${GAMES.zohnahl.cnt[0]} counters. ` + this.prompt(); },
  prompt: () => 'Throw the staves when you are ready.',
  setup(ex) {
    const G = GAMES.zohnahl, y = G.surface;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.awls || this.awls[0].parent !== ex.group) {
      this.awls = [0, 1].map(pl => { const a = zaAwl(pl); ex.group.add(a); return a; });
      this.staves = [0, 1, 2, 3].map(k => { const s = zaStave(k === 3); ex.group.add(s); return s; });
      this.sticks = Array.from({ length: 16 }, () => { const s = new THREE.Mesh(zaStickGeo, zaStickMat); s.rotation.x = Math.PI / 2; ex.group.add(s); return s; });
    }
    [...this.awls, ...this.staves].forEach(m => { m.visible = true; });
    G.seatList().forEach(pl => this.awls[pl].position.copy(this.local(pl, G.pos[pl][0])));
    this.layStaves([0, 0, 0, 0], true);
    this.laySticks();
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    [...(this.awls || []), ...(this.staves || []), ...(this.sticks || [])].forEach(m => { m.visible = false; });
  },
  local(pl, k) { const at = zaAt(pl, k, ZA_R - 0.035 + pl * 0.07); at.y = GAMES.zohnahl.surface; return at; },
  staveSpot(k) { return V3(-0.04 + k * 0.026, this.ex.group.userData.ahlTop + 0.004, (k % 2) * 0.012 - 0.006); },
  layStaves(faces, instant) {
    this.staves.forEach((s, k) => { s.position.copy(this.staveSpot(k)); s.rotation.set(0, 0.25 - k * 0.09 + (instant ? 0 : (Math.random() - 0.5) * 0.3), faces[k] ? 0 : Math.PI); });
  },
  async throwStaves(faces) {
    const tok = play.token;
    await Promise.all(this.staves.map((s, k) => {
      const to = this.staveSpot(k), spin = (Math.random() - 0.5) * 4, from = V3(0.1 - k * 0.02, to.y + 0.15, 0.3);
      return tween(0.55 + k * 0.04, t => {
        s.position.lerpVectors(from, to, t); s.position.y = to.y + Math.sin(t * Math.PI) * 0.06 * (1 - t) + (1 - t) * 0.12;
        s.rotation.set(0, spin * (1 - t) + 0.25 - k * 0.09, (faces[k] ? 0 : Math.PI) + (1 - t) * 8);
      });
    }));
    if (tok === play.token) this.layStaves(faces);
  },
  laySticks() {
    const G = GAMES.zohnahl; let i = 0;
    for (const pl of [0, 1]) for (let k = 0; k < G.cnt[pl]; k++) { const s = this.sticks[i++], at = zaStickSpot(pl, k); s.visible = true; s.position.set(at.x, G.surface + at.y, at.z); }
    for (; i < this.sticks.length; i++) this.sticks[i].visible = false;
  },
  meshesFor(m) { return [this.awls[m.pl]]; },
  ringFor(m) { return this.local(m.pl, m.to); },
  fromFor(m) { return this.local(m.pl, m.from); },
  async play(m) {
    const G = GAMES.zohnahl, tok = play.token, awl = this.awls[m.pl];
    if (m.faces) await this.throwStaves(m.faces);
    for (const k of G.steps(m)) {
      if (tok !== play.token) return {};
      const back = k === 1 && m.lose;
      await hop(awl, this.local(m.pl, k), back ? 0.45 : 0.13, back ? 0.1 : 0.03);
    }
    const res = G.apply(m);
    for (const o of res.moved) { if (tok !== play.token) return res; await hop(this.awls[o.pl], this.local(o.pl, G.pos[o.pl][0]), 0.45, 0.1); }
    this.laySticks();
    return res;
  },
  score() { const G = GAMES.zohnahl; return [['You', G.cnt[0]], ['Scribe', G.cnt[1]], 'counters']; },
};
const CHATURANGA_P = {
  camW: 1.2,
  intro() { return 'A modern reconstruction, played with shatranj\'s rules. You play the ivory pieces and move first. ' + this.prompt(); },
  prompt: () => 'Pick one of your pieces, then where it should go.',
  setup(ex) {
    const G = GAMES.chaturanga;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(64).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.spawn(G.type(v), G.owner(v), i); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  spawn(type, pl, i) {
    const o = CR_MAKE[CRG_KIND[type]](CRG_MATS[pl]);
    o.position.copy(this.pos(i)); o.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2;
    this.ex.group.add(o); this.ex.pieces.push(o);
    return o;
  },
  pos(i) { const r = i >> 3, c = i & 7; return V3((c - 3.5) * CRG_S, GAMES.chaturanga.surface, (3.5 - r) * CRG_S); },
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.43 + (k % 2) * 0.065), TOP, (owner ? -1 : 1) * (0.3 - ((k / 2) | 0) * 0.075)); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.chaturanga, tok = play.token, mesh = this.cell[m.from], victim = this.cell[m.to];
    const type = G.type(G.b[m.from]);
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.3, type === G.SH.N || type === G.SH.E ? 0.07 : 0.025);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    if (m.promo) { mesh.visible = false; this.cell[m.to] = this.spawn(G.SH.F, m.pl, m.to); }
    return res;
  },
  score: () => { const G = GAMES.chaturanga; return [['You', G.material(0) + 1], ['Scribe', G.material(1) + 1], 'pieces']; },
};
const WHIST_P = {
  camW: 1.25,
  intro() { return 'You sit South, nearest you. North, across the table, is your partner; West and East play against you. ' + this.prompt(); },
  prompt() {
    const G = GAMES.whist, T = G.SUITS[G.trump], me = ME();
    if (G.need === 'next') return (G.notes.length ? G.notes.slice(1).join(' ') + ' ' : '') + 'Press Next deal when you are ready.';
    if (!G.trick.length) return `${T[0].toUpperCase() + T.slice(1)} are trumps. Lead any card.`;
    const led = G.SUITS[G.suit(G.trick[0].card)];
    return G.hands[me].some(c => G.suit(c) === G.suit(G.trick[0].card)) ? `${T[0].toUpperCase() + T.slice(1)} are trumps. Follow with a ${led.slice(0, -1)}.` : `You have no ${led}: play any card. ${T[0].toUpperCase() + T.slice(1)} are trumps.`;
  },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.redeal();
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.whist.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  // Tricks won stack face down on the right: your side's nearer you, theirs further away.
  pileSpot(side, k) { return V3(0.22 + (k % 7) * 0.016, this.y() + 0.001 + k * 0.0018, side !== (ME() & 1) ? -0.25 : 0.25); },
  redeal() {
    const G = GAMES.whist;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0];
    for (let s = 0; s < 4; s++) this.layHand(s, true);
    // A resumed game: the tricks already taken go back on their piles.
    const done = G.played.slice(0, G.played.length - G.trick.length);
    for (let t = 0; t * 4 < done.length; t++) {
      const side = t < G.tricks[0] ? 0 : 1, k = this.piles[side]++, to = this.pileSpot(side, k);
      done.slice(t * 4, t * 4 + 4).forEach((c, j) => { const m = this.card(c); m.position.set(to.x, to.y + j * 0.0004, to.z); m.rotation.set(0, Math.PI / 2, Math.PI); });
    }
  },
  layHand(seat, instant) {
    const G = GAMES.whist, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = wsHandSpot(seat, i, h.length, this.y());
      const up = seat === ME() || (G.upShown && c === G.turnUp); // the turned trump stays face up until the dealer plays
      m.rotation.set(0, wsYaw(seat), up ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'play' && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.whist, tok = play.token, trickBefore = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = wsTrickSpot(e.seat, this.y() + 0.002 + trickBefore * 0.0005);
        sfx.card();
        if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, wsYaw(e.seat) + (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        const side = e.winner & 1, k = this.piles[side]++, to = this.pileSpot(side, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => { mc.rotation.set(0, Math.PI / 2 + (k % 2) * 0.08, Math.PI); });
      }
    }
    return res;
  },
  score() {
    const G = GAMES.whist, T = G.SUITS[G.trump];
    const [a, b] = sideLabels(G, ['You and North', 'West and East']);
    return [[a, G.score[0]], [b, G.score[1]], `of 5 · tricks ${G.tricks[0]}–${G.tricks[1]} · ${T} trumps`];
  },
};
const RITHMO_P = {
  camW: 0.7, camD: 0.8, camElev: 70, ringScale: 0.62,
  intro() { return 'A modern reconstruction. You play the white Evens and move first. ' + this.prompt(); },
  prompt() { const G = GAMES.rithmo; return `Pick a piece, then a ring. Take the Scribe's pyramid (190) or any ${G.WIN} pieces to win.`; },
  setup(ex) {
    const G = GAMES.rithmo;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(128).fill(null); this.lost = [0, 0];
    G.b.forEach((p, i) => { if (!p) return; const o = rmPiece(p); o.position.copy(this.pos(i)); ex.group.add(o); ex.pieces.push(o); this.cell[i] = o; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  pos(i) { const c = rmCell(i); return V3(c.x, GAMES.rithmo.surface, c.z); },
  // Taken pieces line up beside the board, on the side of the player who lost them.
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.33 + (k % 2) * 0.06), TOP, (owner ? -1 : 1) * (0.4 - ((k / 2) | 0) * 0.065)); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringTone: m => (m.meet ? 'ember' : 'gold'),
  async play(m) {
    const G = GAMES.rithmo, tok = play.token, mesh = this.cell[m.from];
    const res = G.apply(m);
    const victims = res.caps.map(i => [i, i === m.to ? this.cell[m.to] : this.cell[i]]);
    this.cell[m.from] = null;
    await hop(mesh, this.pos(m.to), 0.3, 0.025);
    if (tok !== play.token) return res;
    this.cell[m.to] = mesh;
    for (const [i, v] of victims) { if (i !== m.to) this.cell[i] = null; const owner = 1 - m.pl; if (v) hop(v, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    return res;
  },
  score: () => { const G = GAMES.rithmo; return [['You took', G.taken[0]], ['Scribe took', G.taken[1]], `of ${G.WIN}`]; },
};
const LEWIS_P = {
  camW: 1.15,
  intro() { return 'Chess as Europe played it around 1200, a modern reconstruction. You play the walrus-ivory side and move first. ' + this.prompt(); },
  prompt: () => 'Pick one of your pieces, then where it should go. Only checkmate wins.',
  setup(ex) {
    const G = GAMES.lewischess;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    ex.group.userData.board.visible = true;
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(64).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.spawn(G.type(v), G.owner(v), i); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); ex.group.userData.board.visible = false; (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  spawn(type, pl, i) {
    const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x9a4b3a : 0xe6d9bd, roughness: pl ? 0.55 : 0.5 }); // the hoard has pale pieces and pieces once stained red
    const o = [null, () => lwSeated(mat, { crown: true, sword: true }), () => lwSeated(mat, { crown: true, cheek: true }), () => lwSeated(mat, { mitre: true, crozier: true }), () => lwKnight(mat), () => lwWarder(mat, i % 3 === 0), () => lwPawn(mat)][type]();
    o.scale.setScalar(0.68); o.userData.mats = [mat];
    o.position.copy(this.pos(i)); o.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2;
    this.ex.group.add(o); this.ex.pieces.push(o);
    return o;
  },
  pos(i) { const r = i >> 3, c = i & 7; return V3((c - 3.5) * LW_S, GAMES.lewischess.surface, (3.5 - r) * LW_S); },
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.43 + (k % 2) * 0.07), GAMES.lewischess.surface - 0.021, (owner ? -1 : 1) * (0.3 - ((k / 2) | 0) * 0.08)); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  async play(m) {
    const G = GAMES.lewischess, tok = play.token, mesh = this.cell[m.from], victim = this.cell[m.to];
    const type = G.type(G.b[m.from]);
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.32, type === G.SH.N || type === G.SH.E ? 0.08 : 0.025);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    if (m.promo) { mesh.visible = false; this.cell[m.to] = this.spawn(G.SH.F, m.pl, m.to); }
    return res;
  },
  score: () => { const G = GAMES.lewischess; return [['You', G.material(0) + 1], ['Scribe', G.material(1) + 1], 'pieces']; },
};
const COURIER_P = {
  camW: 1.25,
  intro() { return 'You play white and move first. The opening leaps are already made. ' + this.prompt(); },
  prompt: () => 'Pick one of your pieces, then where it should go.',
  setup(ex) {
    const G = GAMES.courier;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(96).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (v) this.cell[i] = this.spawn(v & 15, v >> 4, i); });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  spawn(t, pl, i) {
    const o = coPiece(t, new THREE.MeshStandardMaterial({ color: CO_MATS[pl], roughness: pl ? 0.35 : 0.5 }));
    o.position.copy(this.pos(i)); o.rotation.y = pl ? -Math.PI / 2 : Math.PI / 2;
    this.ex.group.add(o); this.ex.pieces.push(o);
    return o;
  },
  pos(i) { const c = coCell(i); return V3(c.x, GAMES.courier.surface, c.z); },
  lostSpot(owner, k) { return V3((owner ? -1 : 1) * (0.25 - (k % 8) * 0.06), TOP, (owner ? -1 : 1) * (0.36 + ((k / 8) | 0) * 0.06)); },
  meshesFor(m) { return [this.cell[m.from]]; },
  ringFor(m) { return this.pos(m.to); },
  fromFor(m) { return this.pos(m.from); },
  ringScale: 0.8,
  async play(m) {
    const G = GAMES.courier, tok = play.token, mesh = this.cell[m.from], victim = this.cell[m.to];
    const t = G.b[m.from] & 15;
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.3, t === G.CO.N || t === G.CO.E ? 0.07 : 0.02);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.12); }
    if (m.promo) { mesh.visible = false; this.cell[m.to] = this.spawn(G.CO.F, m.pl, m.to); }
    return res;
  },
  score: () => { const G = GAMES.courier; return [['You', G.material(0) + 1], ['Scribe', G.material(1) + 1], 'pieces']; },
};
// Hazard is played at the first dice: two new bone dice and a pile of shillings.
const HZ_UP = { 1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] }; // turns that bring each face to the top
const hzCoinGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.006, 24);
const HAZARD_P = {
  camW: 1.0,
  intro() { return 'You cast first. ' + this.prompt(); },
  prompt() {
    const G = GAMES.hazard;
    const me = play.cur || 0;
    if (G.stage === 'stake' && G.names) return `Choose your stake: every other player covers it. ${G.names[me] === 'You' ? 'You have' : `${G.names[me]} has`} ${G.purse[me]} shillings.`;
    if (G.stage === 'stake') return `Choose your stake. You have ${G.purse[me]} shillings, ${me ? 'the other player' : asFriend('the Scribe')} ${G.purse[1 - me]}.`;
    if (G.stage === 'main') return 'Call your main, 5 to 9. Seven gives the caster the best odds.';
    return G.pending ? `Throw: you need ${G.chance} before ${G.main}.` : `Throw the dice. Your main is ${G.main}.`;
  },
  choosePrompt: () => '',
  setup(ex) {
    const G = GAMES.hazard;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    if (!ex.pieces) {
      ex.pieces = { dice: [cubeDie(0.045, '#efe6d2', '#2a1a10'), cubeDie(0.045, '#efe6d2', '#2a1a10')], coins: [] };
      ex.pieces.dice.forEach(d => ex.group.add(d));
      const mat = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, roughness: 0.3, metalness: 0.75 });
      for (let k = 0; k < 4 * 10; k++) { /* ten shillings for each seat at a table of four */ const c = new THREE.Mesh(hzCoinGeo, mat); ex.group.add(c); ex.pieces.coins.push(c); }
    }
    this.ex = ex;
    ex.pieces.dice.forEach((d, k) => { d.visible = true; d.position.set(-0.05 + k * 0.1, G.surface + 0.0225, 0); d.rotation.set(0, 0.3 * k, 0); });
    ex.pieces.coins.forEach(c => { c.visible = true; });
    this.layCoins(true);
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); if (ex.pieces) { ex.pieces.dice.forEach(d => { d.visible = false; }); ex.pieces.coins.forEach(c => { c.visible = false; }); } },
  // Each purse is a few stacks of shillings in front of its owner; a stake sits in the middle.
  // At three or four, two purses sit on each side, left and right, in taller stacks.
  coinSpot(pl, k) {
    const h = GAMES.hazard.n > 2 ? 10 : 5;
    return V3((pl > 1 ? 0.12 : -0.33) + ((k / h) | 0) * 0.055, GAMES.hazard.surface + 0.003 + (k % h) * 0.0062, pl % 2 ? -0.2 : 0.2);
  },
  potSpot(k) { return V3(0.26 + ((k / 5) | 0) * 0.05, GAMES.hazard.surface + 0.003 + (k % 5) * 0.0062, 0); },
  layCoins(instant) {
    const G = GAMES.hazard, coins = this.ex.pieces.coins, jobs = [];
    const c = G.caster, staked = G.stage === 'main' || G.stage === 'throw' ? G.stake * (G.n > 2 ? G.setters().length : 1) : 0; // the caster's stake, once for each setter
    let k = 0; const spots = [];
    for (const pl of G.seatList()) for (let i = 0; i < G.purse[pl] - (c === pl ? staked : 0); i++) spots.push(this.coinSpot(pl, i));
    for (let i = 0; i < staked; i++) spots.push(this.potSpot(i));
    coins.forEach((m, i) => { const to = spots[i]; if (!to) { m.visible = false; return; } m.visible = true; if (instant || m.position.distanceTo(to) < 0.001) m.position.copy(to); else jobs.push(hop(m, to, 0.35, 0.04)); k++; });
    return Promise.all(jobs);
  },
  meshesFor: () => [],
  ringFor: () => null,
  fromFor: () => null,
  async throwDice(faces) {
    const G = GAMES.hazard, dice = this.ex.pieces.dice;
    await Promise.all(dice.map((d, k) => {
      const to = V3(-0.08 + k * 0.12 + (Math.random() - 0.5) * 0.04, G.surface + 0.0225, (Math.random() - 0.5) * 0.08);
      const [rx, , rz] = HZ_UP[faces[k]], spin = Math.random() * TAU, from = d.position.clone(), r0 = d.rotation.clone();
      return tween(0.55, t => {
        d.position.lerpVectors(from, to, t); d.position.y += Math.sin(t * Math.PI) * 0.06;
        d.rotation.set(r0.x + (rx - r0.x) * t + (1 - t) * 6 * t, spin * t, r0.z + (rz - r0.z) * t);
      });
    }));
    dice.forEach((d, k) => { const [rx, , rz] = HZ_UP[faces[k]]; d.rotation.set(rx, d.rotation.y, rz); });
  },
  async play(m) {
    const G = GAMES.hazard, tok = play.token;
    if (m.kind === 'throw' && m.faces) await this.throwDice(m.faces);
    if (tok !== play.token) return { note: '' };
    const res = G.apply(m);
    await this.layCoins(false);
    return res;
  },
  score: () => { const G = GAMES.hazard; return [['You', G.purse[0]], ['Scribe', G.purse[1]], `shillings · main ${Math.min(G.rounds + 1, G.ROUNDS)} of ${G.ROUNDS}`]; },
  scores: () => { const G = GAMES.hazard; return multiScores(s => G.purse[s] + (s === G.caster ? ' (casts)' : ''), `shillings · main ${Math.min(G.rounds + 1, G.ROUNDS)} of ${G.ROUNDS}`); },
};
// Piquet is played at the playing-cards exhibit, with a 32-card French pack. Online, the table is laid out from
// the local player's seat (ME()): their hand, discards and tricks are the near ones.
const PIQUET_P = {
  camW: 1.2,
  intro() { return 'The Scribe deals first. ' + this.prompt(); },
  prompt() {
    const G = GAMES.piquet, first = G.stage === 'play' && G.tricks[0] + G.tricks[1] === 0 && G.declNote;
    return (first ? G.declNote + ' ' : '') + G.prompt0();  // the prompt is for whoever is to move, either seat
  },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.piquet.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.042 : 0.06), this.y() + i * 0.0004, far ? -0.28 : 0.28); },
  talonSpot: k => V3(-0.5, GAMES.piquet.surface + 0.001 + k * 0.0018, 0),
  discardSpot(pl, k) { return V3(-0.36, this.y() + k * 0.0018, pl !== ME() ? -0.1 : 0.1); },
  pileSpot(pl, k) { return V3(0.44 + (k % 6) * 0.012, this.y() + k * 0.0018, pl !== ME() ? -0.1 : 0.1); },
  redeal() {
    const G = GAMES.piquet;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0]; this.dis = [0, 0];
    G.talon.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, Math.PI / 2, Math.PI); m.position.copy(this.talonSpot(k)); });
    this.layHand(0, true); this.layHand(1, true);
    // A resumed game: discards and the tricks already taken go back where they were.
    for (const pl of [0, 1]) G.discards[pl].forEach(c => { const m = this.card(c); m.rotation.set(0, Math.PI / 2, Math.PI); m.position.copy(this.discardSpot(pl, this.dis[pl]++)); });
    const done = G.played.slice(0, G.played.length - G.trick.length);
    for (let t = 0; t * 2 < done.length; t++) {
      const w = t < G.tricks[0] ? 0 : 1, to = this.pileSpot(w, this.piles[w]++);
      done.slice(t * 2, t * 2 + 2).forEach((c, j) => { const m = this.card(c); m.position.set(to.x, to.y + j * 0.0005, to.z); m.rotation.set(0, Math.PI / 2, Math.PI); });
    }
  },
  layHand(pl, instant) {
    const G = GAMES.piquet, h = G.hands[pl], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = this.handSpot(pl, i, h.length);
      if (pl === ME() && G.marked.includes(c)) { to.z -= 0.035; to.y += 0.006; } // a marked card is lifted toward the discard
      const far = pl !== ME(); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.18, 0.006));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'mark' || m.kind === 'play') && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.piquet, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'mark') { await this.layHand(G.toMove); continue; }
      if (e.type === 'exchange') {
        sfx.card();
        await Promise.all(e.out.map(c => { const mc = this.card(c); mc.rotation.set(0, Math.PI / 2, Math.PI); return hop(mc, this.discardSpot(e.pl, this.dis[e.pl]++), 0.3, 0.03); }));
        await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        await hop(mc, V3(before ? 0.04 : -0.04, this.y() + 0.003 + before * 0.0006, e.pl !== ME() ? -0.07 : 0.07), 0.3, 0.05);
        mc.rotation.set(0, (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.pl);
      }
      if (e.type === 'trick') {
        await wait(650); if (tok !== play.token) return res;
        const k = this.piles[e.winner]++, to = this.pileSpot(e.winner, k);
        await Promise.all(G.lastTrick.cards.map((c, j) => { const mc = this.card(c); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0005, to.z), 0.32, 0.03); }));
        G.lastTrick.cards.forEach(c => this.card(c).rotation.set(0, Math.PI / 2, Math.PI));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.piquet;
    return [['You', G.total[0] + (G.stage === 'next' || G.over ? 0 : G.score[0])], ['Scribe', G.total[1] + (G.stage === 'next' || G.over ? 0 : G.score[1])], `deal ${G.deals} of ${G.limit} · tricks ${G.tricks[0]}–${G.tricks[1]}`];
  },
};
const KALAH_P = {
  camW: 1.2, ringScale: 1.2,
  intro() { return 'Your six pits are the row nearest you, and your store is on your right. ' + this.prompt(); },
  prompt: () => 'Choose one of your glowing pits to sow.',
  setup(ex) {
    const G = GAMES.kalah;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.pitMeshes = ex.group.userData.pits;
    const need = G.seeds * 12;
    if (!ex.seeds) ex.seeds = [];
    const cols = [0x6a8aa8, 0x8aa86a, 0xa86a6a, 0xa8986a, 0x9a7aa8];
    while (ex.seeds.length < need) { const sd = new THREE.Mesh(seedGeo, new THREE.MeshStandardMaterial({ color: cols[ex.seeds.length % 5], roughness: 0.25 })); ex.group.add(sd); ex.seeds.push(sd); }
    ex.seeds.forEach((sd, k) => { sd.visible = k < need; });
    this.at = Array.from({ length: 14 }, () => []);
    let k = 0;
    for (let i = 0; i < 14; i++) for (let n = 0; n < G.p[i]; n++) { const sd = ex.seeds[k++]; this.at[i].push(sd); sd.position.copy(this.slot(i, n)); }
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.seeds || []).forEach(sd => { sd.visible = false; }); },
  slot(i, k) {
    const store = i === 6 || i === 13, b = store ? klStore(i === 6 ? 0 : 1) : klPit(i), per = store ? 18 : 10;
    const layer = Math.floor(k / per), j = k % per, a = j * 2.39996 + layer * 1.3, rr = Math.min(store ? 0.05 : 0.036, 0.0105 * Math.sqrt(j + 0.6));
    return V3(b.x + Math.cos(a) * rr * (store ? 0.8 : 1), GAMES.kalah.surface + 0.008 + layer * 0.012, b.z + Math.sin(a) * rr * (store ? 2.2 : 1));
  },
  meshesFor(m) { return [this.pitMeshes[m.pit]]; },
  ringFor(m) { const p = klPit(m.pit); return V3(p.x, GAMES.kalah.surface, p.z); },
  async play(m) {
    const G = GAMES.kalah, tok = play.token, res = G.apply(m);
    let hand = [];
    for (const [i, n] of res.trace) {
      if (tok !== play.token) return res;
      if (n === 0) { hand = hand.concat(this.at[i].splice(0)); continue; }
      // Seeds arrive one at a time while sowing, or all at once when a capture or the end sweeps them in.
      while (this.at[i].length < n && hand.length) { const sd = hand.shift(); const v = this.slot(i, this.at[i].length); this.at[i].push(sd); await hop(sd, v, hand.length > 12 ? 0.07 : 0.12, 0.04); }
    }
    return res;
  },
  score: () => { const G = GAMES.kalah; return [['You', G.p[6]], ['Scribe', G.p[13]], 'in store']; },
};
// Online, the table is laid out from the local player's seat (ME()): their hand, their cards in play and (when
// they deal) the crib are the near ones. A game picked up part way lays out the cards played, the starter and
// the pegs where they stand. At three or four the hands sit round the table (tableSide), the pack and the crib
// go to the right-hand corners, and each player (or partnership) pegs in a lane of the three-track board.
const CRIBBAGE_P = {
  camW: 1.2,
  intro() {
    const G = GAMES.cribbage;
    if (G.n > 2) return (G.n === 4 ? 'Partners across the table: you and North against West and East, pegging together. ' : 'Three players, each for themselves; one card from the pack joins the crib. ') + `${G.who(G.dealer)} deals. ` + this.prompt();
    return 'The Scribe deals first, so the crib is its. ' + this.prompt();
  },
  side(pl) { return tableSide(GAMES.cribbage.n || 2, pl); },
  many: () => (GAMES.cribbage.n || 2) > 2,
  prompt() {
    const G = GAMES.cribbage, t = G.need.type;
    const me = ME(), two = G.hands[me].length === 6, left = G.quota - G.laid[me].length;
    const whose = G.dealer === me ? 'your' : G.n > 2 || G.names ? G.whose(G.dealer, true) : 'the Scribe\'s';
    if (t === 'discard') return `Lay ${two ? 'two cards' : left > 1 || G.quota === 1 ? 'a card' : 'one more card'} aside for ${whose} crib: click ${two ? 'them' : 'it'}.`;
    if (t === 'next') return (G.lastShow ? G.lastShow.map(x => x.text).join(' ') + ' ' : '') + 'Press Next deal when you are ready.';
    if (G.legal(me).some(m => m.kind === 'go')) return `The count is ${G.count}, and no card of yours keeps it to 31: press Go.`;
    return `The count is ${G.count}. Click a card to play.`;
  },
  setup(ex) {
    const G = GAMES.cribbage;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex; this.pegAt = [[0, 0], [0, 0], [0, 0]];
    ex.group.userData.pegs.forEach((pp, pl) => pp.forEach((pg, k) => { const h = crHole(pl, 0); pg.position.set(h.x + (k ? 0.006 : -0.006), ex.group.userData.pegY, h.z); }));
    this.redeal(true);
    // The pegs where the score stands (a game carried on, or picked up again online).
    for (const pl of G.score.keys()) { const s = G.score[pl]; if (!s) continue; this.pegAt[pl] = [0, s]; const h = crHole(pl, s >= G.target ? 61 : s), pg = ex.group.userData.pegs[pl][1]; pg.position.set(h.x, ex.group.userData.pegY, h.z); }
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = [];
    ex.group.userData.pegs.forEach((pp, pl) => pp.forEach((pg, k) => { const h = crHole(pl, 0); pg.position.set(h.x + (k ? 0.006 : -0.006), ex.group.userData.pegY, h.z); }));
  },
  y: () => GAMES.cribbage.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  handSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0003, k = i - (n - 1) / 2;
    if (side === 'left') return V3(-0.28, y, k * 0.068);
    if (side === 'right') return V3(0.44, y, -k * 0.068);
    return V3(0.06 + k * 0.07, y, side === 'far' ? -0.32 : 0.32);
  },
  handYaw(pl) { return { near: 0, far: 0, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  playSpot(pl, k) {
    const side = this.side(pl), y = this.y() + 0.002 + k * 0.0003;
    if (!this.many()) return V3(-0.17 + k * 0.05, y, side === 'far' ? -0.1 : 0.1);
    if (side === 'left') return V3(-0.17, y, -0.07 + k * 0.045);
    if (side === 'right') return V3(0.22, y, 0.07 - k * 0.045);
    return V3(-0.06 + k * 0.045, y, side === 'far' ? -0.12 : 0.12);
  },
  cribSpot(k) { const G = GAMES.cribbage; return this.many() ? V3(0.42 + k * 0.004, this.y() + 0.003 + k * 0.0016, 0.34) : V3(0.42 + k * 0.004, this.y() + 0.003 + k * 0.0016, G.dealer !== ME() ? -0.2 : 0.2); },
  shownSpot(k) { const G = GAMES.cribbage; return this.many() ? V3(0.26 + k * 0.05, this.y() + 0.002 + k * 0.0003, 0.36) : V3(0.3 + k * 0.05, this.y() + 0.002 + k * 0.0003, G.dealer !== ME() ? -0.2 : 0.2); }, // the crib spread out at the show
  deckSpot() { return this.many() ? V3(0.42, GAMES.cribbage.surface + 0.012, -0.34) : V3(0.42, GAMES.cribbage.surface + 0.012, 0); },
  redeal(instant) {
    const G = GAMES.cribbage;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.inPlay = G.hands.map(() => 0);
    this.deck = new THREE.Mesh(new THREE.BoxGeometry(CR_W, 0.02, CR_H), [tcEdgeMat, tcEdgeMat, crBackMat, crBackMat, tcEdgeMat, tcEdgeMat]);
    this.deck.position.copy(this.deckSpot()); this.ex.group.add(this.deck); this.cards.push(this.deck);
    for (const pl of G.hands.keys()) this.layHand(pl, true);
    G.laid.flat().concat(G.extra || []).forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, Math.PI); m.position.copy(this.cribSpot(k)); });
    G.crib.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, 0); m.position.copy(this.shownSpot(k)); }); // the show: the crib spread out
    // Cards already played this deal (face up while their count is live), and the starter on the deck.
    for (const pl of G.played.keys()) G.played[pl].forEach(c => { const m = this.card(c); m.position.copy(this.playSpot(pl, this.inPlay[pl]++)); m.rotation.set(0, 0, G.seq.includes(c) || G.need.type === 'next' ? 0 : Math.PI); });
    if (G.starter >= 0 || G.starter < -1) { const m = this.card(G.starter); m.rotation.set(0, 0, 0); m.position.copy(this.deckSpot()); m.position.y += 0.012; }
    return instant ? Promise.resolve() : wait(200);
  },
  layHand(pl, instant) {
    const G = GAMES.cribbage, h = G.hands[pl].slice().sort((a, b) => G.rank(a) - G.rank(b) || G.suit(a) - G.suit(b)), jobs = [];
    h.forEach((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, this.handYaw(pl), pl !== ME() ? Math.PI : 0); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.22, 0.01)); });
    return Promise.all(jobs);
  },
  movePegs() { // the back peg leapfrogs the front one to the new score
    const G = GAMES.cribbage, pegs = this.ex.group.userData.pegs, jobs = [];
    for (const pl of G.score.keys()) {
      const [a, b] = this.pegAt[pl], s = G.score[pl];
      if (s === Math.max(a, b)) continue;
      const k = a <= b ? 0 : 1; this.pegAt[pl][k] = s;
      const h = crHole(pl, s >= G.target ? 61 : s);
      jobs.push(hop(pegs[pl][k], V3(h.x, this.ex.group.userData.pegY, h.z), 0.5, 0.05));
    }
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.c !== undefined && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.cribbage, tok = play.token, res = G.apply(m);
    for (const e of res.events) {
      if (tok !== play.token) return res;
      if (e.type === 'crib') { const mc = this.card(e.c), z0 = mc.rotation.z; sfx.card(); mc.rotation.y = 0; tween(0.25, k => { mc.rotation.z = z0 + (Math.PI - z0) * k; }); await hop(mc, this.cribSpot(G.laid.flat().indexOf(e.c)), 0.3, 0.05); await this.layHand(e.pl); }
      else if (e.type === 'starter') { const mc = this.card(e.c); mc.rotation.set(0, 0, Math.PI); mc.position.copy(this.deckSpot()); mc.position.y += 0.012; await tween(0.35, k => { mc.rotation.z = Math.PI * (1 - k); mc.position.y = this.deckSpot().y + 0.012 + Math.sin(k * Math.PI) * 0.04; }); }
      else if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        mc.rotation.y = 0; if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        await hop(mc, this.playSpot(e.pl, this.inPlay[e.pl]++), 0.3, 0.05); await this.layHand(e.pl);
      }
      else if (e.type === 'reset') { await wait(500); const live = this.cards.filter(x => x.userData.c !== undefined && G.played.some(a => a.includes(x.userData.c)) && x.rotation.z === 0 && x.position.y < this.y() + 0.01 && Math.abs(x.position.z) < 0.15); live.forEach(x => tween(0.3, k => { x.rotation.z = Math.PI * k; })); }
      else if (e.type === 'show') {
        // Every played card turns face up again, and the crib is spread out.
        this.cards.forEach(x => { if (x.userData.c !== undefined && G.played.some(a => a.includes(x.userData.c))) x.rotation.z = 0; });
        G.crib.forEach((c, k) => { const mc = this.card(c); mc.rotation.z = 0; hop(mc, this.shownSpot(k), 0.4, 0.04); });
      }
      else if (e.type === 'deal') { await this.redeal(false); }
      await this.movePegs();
    }
    await this.movePegs();
    return res;
  },
  score: () => { const G = GAMES.cribbage; return [['You', G.score[0]], ['Scribe', G.score[1]], `of ${G.target}`]; },
  // Three play each for themselves; four by partnerships.
  scores() {
    const G = GAMES.cribbage; if (!G.names) return null;
    if (G.n === 4) return [[`${seatTag(0)} & ${seatTag(2)}`, G.score[0]], [`${seatTag(1)} & ${seatTag(3)}`, G.score[1]], `of ${G.target}`];
    return multiScores(s => G.score[s], `of ${G.target}`);
  },
};
const MORABARABA_P = Object.assign({}, MORRIS_P, {
  gid: 'morabaraba', word: 'cow', camW: 1.5,
  intro() { return 'You play the pale cows and go first. ' + this.prompt(); },
  setup(ex) {
    if (!ex.pieces) ex.pieces = [0, 1].map(pl => Array.from({ length: 12 }, () => {
      const mat = new THREE.MeshStandardMaterial({ color: pl ? 0x1e120a : 0xf0e6d0, roughness: pl ? 0.35 : 0.5 });
      const m = new THREE.Mesh(morrisPieceGeo, mat); m.userData.mats = [mat]; ex.group.add(m); return m;
    }));
    MORRIS_P.setup.call(this, ex);
  },
  handSpot: (pl, k) => V3(-0.44 + k * 0.08, TOP, pl === 0 ? 0.54 : -0.54),
});
const LUDO_P = {
  camW: 1.05, ringScale: 0.6,
  intro() { return 'You play red, from the yard nearest you on the left. ' + this.prompt(); },
  prompt: () => 'Throw the die. A six brings a token out and earns another throw.',
  choosePrompt: () => 'Pick a glowing token, then its ring.',
  setup(ex) {
    const G = GAMES.ludo;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    // Four tokens for each corner, red, green, yellow and blue; each seat takes the set of its own corner.
    if (!ex.tokenSets) ex.tokenSets = [LD_COL.red, LD_COL.green, LD_COL.yellow, LD_COL.blue].map(col => Array.from({ length: 4 }, () => { const m = goosePawn(col); m.scale.setScalar(0.8); ex.group.add(m); return m; }));
    ex.tokens = G.quad.map(q => ex.tokenSets[q]);
    ex.tokenSets.flat().forEach(m => { m.visible = false; });
    ex.tokens.flat().forEach(m => { m.visible = true; });
    this.ex = ex;
    G.pos.forEach((list, pl) => list.forEach((rel, k) => ex.tokens[pl][k].position.copy(this.spot(pl, rel, k))));
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.tokenSets || []).flat().forEach(m => { m.visible = false; }); },
  spot(pl, rel, k) {
    const p = ldSpot(pl, rel, k), G = GAMES.ludo;
    // Tokens sharing a square stand a little apart.
    let dx = 0; if (rel >= 0 && rel < 56) { const same = G.pos[pl].map((r, j) => (r === rel ? j : -1)).filter(j => j >= 0); if (same.length > 1) dx = (same.indexOf(k) - (same.length - 1) / 2) * 0.016; }
    return V3(p.x + dx, G.surface, p.z + (pl % 2 ? -0.006 : 0.006));
  },
  meshesFor(m) { return [this.ex.tokens[m.pl][m.k]]; },
  ringFor(m) { const p = ldSpot(m.pl, m.to, m.k); return V3(p.x, GAMES.ludo.surface, p.z); },
  fromFor: () => null,
  async play(m) {
    const G = GAMES.ludo, tok = play.token, t = this.ex.tokens[m.pl][m.k];
    for (const rel of G.steps(m)) { if (tok !== play.token) return {}; const p = ldSpot(m.pl, rel, m.k); await hop(t, V3(p.x, G.surface, p.z), 0.14, 0.03); }
    const res = G.apply(m);
    await hop(t, this.spot(m.pl, m.to, m.k), 0.12, 0.01);
    for (const [o, k] of res.hit) hop(this.ex.tokens[o][k], this.spot(o, -1, k), 0.55, 0.12);
    return res;
  },
  score: () => { const G = GAMES.ludo; return [['You', G.home(0)], ['Scribe', G.home(1)], 'tokens home of 4']; },
  scores: () => { const G = GAMES.ludo; return multiScores(s => G.home(s), 'tokens home of 4'); },
};
const JANGGI_P = {
  camW: 0.9, ringScale: 0.6,
  intro() { return 'You play Cho, in blue, and move first. ' + this.prompt(); },
  prompt: () => 'Pick a piece, then a ring, or pass. Checkmate Han\'s general to win.',
  setup(ex) {
    const G = GAMES.janggi;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = [];
    this.ex = ex; this.cell = Array(90).fill(null); this.lost = [0, 0];
    G.b.forEach((v, i) => { if (!v) return; const m = jgPiece(v > 8 ? 1 : 0, v & 7); m.position.copy(this.pos(i)); ex.group.add(m); ex.pieces.push(m); this.cell[i] = m; });
  },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (ex.pieces || []).forEach(m => ex.group.remove(m)); ex.pieces = []; },
  pos(i) { const c = xqCell(i); return V3(c.x, GAMES.janggi.surface + 0.009, c.z); },
  lostSpot(owner, k) { return V3(owner === 1 ? 0.44 : -0.44, TOP + 0.009 + (k % 8) * 0.019, -0.28 + ((k / 8) | 0) * 0.08); },
  meshesFor(m) { return m.pass ? [] : [this.cell[m.from]]; },
  ringFor(m) { return m.pass ? null : this.pos(m.to); },
  fromFor(m) { return m.pass ? null : this.pos(m.from); },
  async play(m) {
    const G = GAMES.janggi, tok = play.token;
    if (m.pass) return G.apply(m);
    const mesh = this.cell[m.from], victim = this.cell[m.to];
    this.cell[m.from] = null; this.cell[m.to] = mesh;
    const res = G.apply(m);
    await hop(mesh, this.pos(m.to), 0.3, (mesh.userData.t === 6 || mesh.userData.t === 3 || mesh.userData.t === 4) ? 0.07 : 0.03);
    if (tok !== play.token) return res;
    if (victim) { const owner = 1 - m.pl; hop(victim, this.lostSpot(owner, this.lost[owner]++), 0.4, 0.14); }
    return res;
  },
  score: () => { const G = GAMES.janggi; return [['You', G.points(0)], ['Scribe', G.points(1)], 'points']; },
};
const GO_P = {
  camW: 0.95, ringScale: 0.6, ringOpacity: 0.4,
  intro() { return 'You play black and move first. ' + this.prompt(); },
  prompt: () => 'Choose a ring to place a stone, or Pass when nothing useful is left.',
  setup(ex) {
    const G = GAMES.go, d = ex.group.userData.go;
    d.face17.visible = false; d.display.forEach(m => { m.visible = false; }); d.face9.visible = true;
    if (!ex.pieces) ex.pieces = [];
    ex.pieces.forEach(m => { m.visible = false; });
    this.ex = ex; this.cell = Array(81).fill(null); this.free = ex.pieces.slice();
    for (let p = 0; p < 81; p++) if (G.b[p]) { const s = this.stone(G.b[p] - 1); s.position.copy(this.pos(p)); s.visible = true; this.cell[p] = s; }
  },
  leave(ex) {
    const d = ex.group.userData.go;
    d.face17.visible = true; d.display.forEach(m => { m.visible = true; }); d.face9.visible = false;
    (ex.pieces || []).forEach(m => { m.visible = false; });
  },
  stone(pl) {
    let m = this.free.findIndex(x => x.userData.pl === pl);
    if (m >= 0) return this.free.splice(m, 1)[0];
    const s = new THREE.Mesh(go9StoneGeo, GO9_MATS[pl]); s.scale.y = 0.42; s.userData.pl = pl;
    this.ex.group.add(s); this.ex.pieces.push(s); return s;
  },
  pos(p) { const c = goCell(p); return V3(c.x, GAMES.go.surface + 0.012, c.z); },
  meshesFor: () => [],
  ringFor(m) { return m.pass ? null : this.pos(m.p); },
  fromFor: () => null,
  async play(m) {
    const G = GAMES.go;
    const res = G.apply(m);
    if (m.pass) return res;
    const s = this.stone(m.pl); this.cell[m.p] = s;
    const to = this.pos(m.p);
    s.position.set(to.x, to.y + 0.08, to.z); s.visible = true;
    await tween(0.18, k => { s.position.y = to.y + 0.08 * (1 - k); }, k => k * k);
    if (res.caps.length) {
      const gone = res.caps.map(p => { const g = this.cell[p]; this.cell[p] = null; return g; }).filter(Boolean);
      await tween(0.3, k => { gone.forEach(g => { g.scale.set(1 - k * 0.9, 0.42 * (1 - k * 0.9), 1 - k * 0.9); }); });
      gone.forEach(g => { g.visible = false; g.scale.set(1, 0.42, 1); this.free.push(g); });
    }
    return res;
  },
  score: () => { const G = GAMES.go; return [['You', G.count(0)], ['Scribe', G.count(1)], 'stones · komi 7']; },
};
const HALMA_P = {
  camW: 1.0, ringScale: 0.42,
  intro() { return `You play red, from the near ${GAMES.halma.n === 4 ? 'left ' : ''}corner, and move first. ` + this.prompt(); },
  prompt: () => 'Pick a man, then a ring. Rings beyond a neighbouring piece are leaps.',
  setup(ex) {
    const G = GAMES.halma;
    (ex.group.userData.display || []).forEach(m => { m.visible = false; });
    // Nineteen men in each corner's colour, of which a game for two uses two sets, and a game for four 13 of each.
    if (!ex.pieces) ex.pieces = [0, 1, 2, 3].map(k => Array.from({ length: 19 }, () => { const m = halmaMan(k); ex.group.add(m); return m; }));
    ex.pieces.flat().forEach(m => { m.visible = false; });
    this.cell = Array(256).fill(null);
    const k = [0, 0, 0, 0];
    for (let i = 0; i < 256; i++) {
      if (!G.b[i]) continue;
      const pl = G.b[i] - 1, set = G.corner[pl], m = ex.pieces[set][k[set]++];
      this.cell[i] = m; m.visible = true; m.position.copy(this.pos(i));
    }
  },
  pos(i) { const c = hmCell(i); return V3(c.x, GAMES.halma.surface, c.z); },
  meshesFor(m) { return m.pass ? [] : [this.cell[m.from]]; },
  ringFor(m) { return m.pass ? null : this.pos(m.to); },
  fromFor(m) { return m.pass ? null : this.pos(m.from); },
  async play(m) {
    const G = GAMES.halma, tok = play.token;
    if (m.pass) return G.apply(m);
    const mesh = this.cell[m.from]; this.cell[m.from] = null; this.cell[m.to] = mesh;
    const leap = Math.abs((m.path[0] >> 4) - (m.from >> 4)) === 2 || Math.abs((m.path[0] & 15) - (m.from & 15)) === 2;
    const res = G.apply(m);
    for (const sq of m.path) {
      if (tok !== play.token) return res;
      await hop(mesh, this.pos(sq), leap ? 0.22 : 0.18, leap ? 0.05 : 0.02);
    }
    return res;
  },
  score: () => { const G = GAMES.halma; return [['You', G.home(0)], ['Scribe', G.home(1)], 'men home of 19']; },
  scores: () => { const G = GAMES.halma; return multiScores(s => G.home(s), `men home of ${G.men0}`); },
  leave(ex) { (ex.pieces || []).flat().forEach(m => { m.visible = false; }); (ex.group.userData.display || []).forEach(m => { m.visible = true; }); },
};
const REVERSI_P = {
  camW: 1.06,
  intro() { return 'You play the dark discs and move first. ' + this.prompt(); },
  prompt: () => 'Choose a ring to place a disc. Every Scribe disc you trap in a line flips to dark.',
  setup(ex) {
    const G = GAMES.reversi;
    if (!ex.pieces) ex.pieces = Array.from({ length: 64 }, () => { const d = rvDisc(); d.visible = false; ex.group.add(d); return d; });
    this.ex = ex; this.cell = Array(64).fill(null); this.free = ex.pieces.slice();
    ex.pieces.forEach(d => { d.visible = false; });
    for (let i = 0; i < 64; i++) if (G.b[i]) this.put(i, G.b[i] - 1, false);
  },
  pos(i) { const c = rvCell(i); return V3(c.x, GAMES.reversi.surface + 0.006, c.z); },
  face: pl => (pl === 0 ? 0 : Math.PI),
  put(i, pl) { const d = this.free.pop(); d.visible = true; d.position.copy(this.pos(i)); d.rotation.set(this.face(pl), 0, 0); this.cell[i] = d; return d; },
  meshesFor() { return []; },
  ringFor(m) { return m.pass ? null : this.pos(m.at); },
  async play(m) {
    const G = GAMES.reversi, tok = play.token;
    if (m.pass) return G.apply(m);
    const res = G.apply(m);
    const d = this.put(m.at, m.pl);
    const to = d.position.clone(); d.position.y += 0.12;
    await tween(0.22, k => { d.position.y = to.y + 0.12 * (1 - k); });
    for (const f of m.flips) {
      if (tok !== play.token) return res;
      const disc = this.cell[f], base = disc.position.y, a0 = disc.rotation.x, a1 = this.face(m.pl);
      await tween(0.16, k => { disc.rotation.x = a0 + (a1 - a0) * k; disc.position.y = base + Math.sin(k * Math.PI) * 0.03; });
    }
    return res;
  },
  score: () => { const G = GAMES.reversi; return [['You', G.count(0)], ['Scribe', G.count(1)], 'discs']; },
};

const DOTS_P = {
  camW: 0.98, get ringScale() { return 0.9 * 4 / dbN(); },
  intro() { return this.prompt(); },
  prompt: () => 'Choose a ring to draw a line between two dots.',
  setup(ex) {
    const G = GAMES.dotsboxes, n = G.N, d = ex.group.userData.dots;
    DB_S = DB_SPAN / n;
    d.maps[n] = d.maps[n] || dbPaper(n); d.paper.material.map = d.maps[n]; d.paper.material.needsUpdate = true;
    if (ex.pieces && ex.pieces.n !== n) { // a new grid size: throw away the old lines and boxes
      [...ex.pieces.lines, ...ex.pieces.boxes].forEach(m => { ex.group.remove(m); m.geometry.dispose(); });
      ex.pieces = null;
    }
    if (!ex.pieces) {
      const lineGeo = new THREE.BoxGeometry(DB_S - 0.02, 0.004, 0.008), boxGeo = new THREE.PlaneGeometry(DB_S - 0.03, DB_S - 0.03);
      ex.pieces = {
        n,
        lines: Array.from({ length: G.EDGES }, (_, e) => {
          const m = new THREE.Mesh(lineGeo, dbLineMats[0]); const mid = dbEdgeMid(e);
          m.position.copy(mid.pos); m.position.y = G.surface + 0.002; if (!mid.horiz) m.rotation.y = Math.PI / 2;
          m.visible = false; ex.group.add(m); return m;
        }),
        boxes: Array.from({ length: G.N * G.N }, (_, b) => {
          const r = (b / G.N) | 0, c = b % G.N;
          const m = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0xd4a23a, transparent: true, opacity: 0, depthWrite: false }));
          m.rotation.x = -Math.PI / 2; m.position.set((c - (n - 1) / 2) * DB_S, G.surface + 0.001, (r - (n - 1) / 2) * DB_S);
          m.visible = false; ex.group.add(m); return m;
        }),
      };
    }
    this.ex = ex;
    ex.pieces.lines.forEach(l => { l.visible = false; l.scale.set(1, 1, 1); });
    ex.pieces.boxes.forEach(b => { b.visible = false; b.material.opacity = 0; });
    // Rebuilt from the engine, for a game taken back or resumed.
    G.drawn.forEach((on, e) => { if (!on) return; const l = ex.pieces.lines[e]; l.material = dbLineMats[Math.max(0, (G.by || [])[e] || 0)]; l.visible = true; });
    G.owner.forEach((pl, b) => { if (pl < 0) return; const f = ex.pieces.boxes[b]; f.visible = true; f.material.color.setHex(DB_BOX_COL[pl]); f.material.opacity = 0.55; });
  },
  meshesFor() { return []; },
  ringFor(m) { const p = dbEdgeMid(m.e).pos; return V3(p.x, GAMES.dotsboxes.surface, p.z); },
  async play(m) {
    const G = GAMES.dotsboxes, P = this.ex.pieces;
    const res = G.apply(m);
    const line = P.lines[m.e]; line.material = dbLineMats[m.pl]; line.visible = true;
    await tween(0.2, k => { line.scale.set(Math.max(0.01, k), 1, 1); });
    for (const b of res.boxes) {
      const f = P.boxes[b]; f.visible = true; f.material.color.setHex(DB_BOX_COL[m.pl]);
      await tween(0.3, k => { f.material.opacity = 0.55 * k; });
    }
    return res;
  },
  score: () => { const G = GAMES.dotsboxes; return [['You', G.score[0]], ['Scribe', G.score[1]], `boxes of ${G.N * G.N}`]; },
  scores: () => { const G = GAMES.dotsboxes; return multiScores(s => G.score[s], `boxes of ${G.N * G.N}`); },
};
// Scopa is played at its own table, with a 40-card Italian pack: three cards in each hand, the open cards
// between, the stock at the side, and each player's takings in a pile on their right, any scope turned across it.
// Online, the table is laid out from the local player's seat (ME()): their hand is the near one, face up.
const SCOPA_P = {
  camW: 1.15,
  intro() {
    const G = GAMES.scopa;
    if (G.n > 2) return (G.n === 4 ? 'Scopone: you and North are partners, against West and East. Nine cards each, four on the table. ' : 'Three players, each for themselves. ') + this.prompt();
    return (G.toMove === 0 ? 'The Scribe deals. You play first. ' : 'You deal. ') + this.prompt();
  },
  // Where a seat sits, from this screen's: near, then round to the left (left, far, right at four; left and right at three).
  side(pl) { const n = GAMES.scopa.n || 2, rel = (pl - ME() + n) % n; return n === 2 ? ['near', 'far'][rel] : n === 3 ? ['near', 'left', 'right'][rel] : ['near', 'left', 'far', 'right'][rel]; },
  prompt() { return GAMES.scopa.prompt0(); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.scopa.surface + 0.001,
  // Scopa never has many cards out, so they are drawn a size larger than at the other tables.
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.3, 1, 1.3); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  handSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0004, k = i - (n - 1) / 2;
    if (side === 'left') return V3(-0.44, y, k * 0.045);
    if (side === 'right') return V3(0.44, y, -k * 0.045);
    const far = side === 'far', big = GAMES.scopa.n === 4 ? 0.08 : 0.11; // nine cards at scopone, laid closer
    return V3(k * (far ? 0.05 : big), y, far ? -0.28 : 0.27);
  },
  handYaw(pl) { return { near: 0, far: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  tableSpot(i, n) { // up to six in a row, then a second row
    const row = n > 6 ? (i < Math.ceil(n / 2) ? 0 : 1) : 0, per = n > 6 ? Math.ceil(n / 2) : n, k = row ? i - per : i, cnt = row ? n - per : per;
    return V3((k - (cnt - 1) / 2) * 0.1, this.y(), n > 6 ? (row ? 0.075 : -0.075) : 0);
  },
  stockSpot: k => V3(-0.5, GAMES.scopa.surface + 0.001 + k * 0.0016, 0),
  // Each player's takings in a pile on their right.
  pileSpot(pl, k) {
    const y = this.y() + k * 0.0016, side = this.side(pl);
    return side === 'near' ? V3(0.46, y, 0.16) : side === 'far' ? V3(GAMES.scopa.n > 2 ? -0.3 : 0.46, y, -0.16) : side === 'left' ? V3(-0.4, y, -0.33) : V3(0.47, y, 0.34);
  },
  faceDown(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.scopa;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piled = G.hands.map(() => 0);
    G.stock.forEach((c, k) => { const m = this.card(c); this.faceDown(m); m.position.copy(this.stockSpot(k)); });
    G.piles.forEach((p, pl) => p.forEach(c => this.toPile(pl, c, true)));
    this.layTable(true); G.hands.forEach((h, pl) => this.layHand(pl, true));
  },
  toPile(pl, c, instant) {
    const G = GAMES.scopa, m = this.card(c), to = this.pileSpot(pl, this.piled[pl]++);
    const sweep = G.sweeps.includes(c) && G.piles[pl].includes(c);
    if (sweep) { to.x += 0.03; to.y += 0.02; } // a scopa is kept face up, across the pile
    const rot = sweep ? [0, Math.PI / 2 + 0.1, 0] : [0, Math.PI / 2, Math.PI];
    if (instant) { m.position.copy(to); m.rotation.set(...rot); return null; }
    return hop(m, to, 0.3, 0.03).then(() => m.rotation.set(...rot));
  },
  layTable(instant) {
    const G = GAMES.scopa, n = G.table.length;
    return Promise.all(G.table.map((c, i) => { const m = this.card(c), to = this.tableSpot(i, n); m.rotation.set(0, 0, 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.01); }));
  },
  layHand(pl, instant) {
    const G = GAMES.scopa, h = G.hands[pl];
    const mine = pl === ME(), yaw = this.handYaw(pl);
    return Promise.all(h.map((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, yaw, mine ? 0 : Math.PI); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.01); }));
  },
  // A card with one way to play is played by clicking it; a card that could take in more than one way is
  // offered as buttons, one for each set it could take.
  meshesFor(m) { return m.kind === 'play' && m.pl === ME() && !m.label ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.scopa, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'take' || e.type === 'lay') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        if (e.type === 'lay') { await this.layTable(); await this.layHand(e.pl); continue; }
        const over = this.card(e.take[0]).position.clone(); over.y += 0.004;
        await hop(mc, over, 0.3, 0.04); mc.rotation.set(0, 0, 0);
        await wait(e.sweep ? 700 : 350); if (tok !== play.token) return res;
        await Promise.all([e.c, ...e.take].map(c => this.toPile(e.pl, c)));
        await this.layTable(); await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'deal3') {
        sfx.card();
        for (let k = 1; k <= G.hands.length; k++) await this.layHand((G.dealer + k) % G.hands.length);
        G.stock.forEach((c, k) => this.card(c).position.copy(this.stockSpot(k)));
        continue;
      }
      if (e.type === 'sweepUp') { await wait(400); await Promise.all(e.cards.map(c => this.toPile(e.pl, c))); }
    }
    return res;
  },
  score() {
    const G = GAMES.scopa;
    return [['You', G.total[0]], ['Scribe', G.total[1]], `to ${G.target} · hand ${G.hands0} · cards ${G.piles[0].length}–${G.piles[1].length} · scope ${G.scope[0]}–${G.scope[1]}`]; // online, the HUD names the seats (seatLabel)
  },
  // Three play each for themselves; at scopone the two sides, each by its partners.
  scores() {
    const G = GAMES.scopa; if (!G.names) return null;
    if (G.n === 4) return [[`${seatTag(0)} & ${seatTag(2)}`, G.total[0]], [`${seatTag(1)} & ${seatTag(3)}`, G.total[1]], `to ${G.target} · hand ${G.hands0}`];
    return multiScores(s => G.total[s], `to ${G.target} · hand ${G.hands0}`);
  },
};
// Euchre sits like Whist: four hands round the table, the trick in the middle. While trumps are being made the
// turned card lies face up beside the undealt cards; the dealer takes it, or it is turned down.
const EUCHRE_P = {
  camW: 1.15,
  intro() { const G = GAMES.euchre; return `You sit South; North, across the table, is your partner. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}. ` + this.prompt(); },
  prompt() { return GAMES.euchre.prompt0(ME()); },
  choosePrompt() { return GAMES.euchre.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.euchre.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  pileSpot(side, k) { return V3(0.24 + (k % 5) * 0.016, this.y() + 0.001 + k * 0.0018, side !== (ME() & 1) ? -0.25 : 0.25); },
  kittySpot(k) { return V3(-0.3, this.y() + k * 0.0016, -0.02); },
  upSpot() { return V3(-0.2, this.y() + 0.002, -0.02); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.euchre;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0];
    G.kitty.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.kittySpot(k)); });
    if (G.buried !== null) { const m = this.card(G.buried); this.down(m); m.position.copy(this.kittySpot(G.kitty.length)); }
    // The turned card is still on the table (face down once turned down), unless the dealer took it up. Online the
    // dealer's hand may be backs here, so this goes by the rules' own record, not by looking for the card.
    if (G.trump < 0 || G.round !== 1 || G.need === 'alone' || G.dealer === G.out) {
      const m = this.card(G.up); m.position.copy(this.upSpot()); m.rotation.set(0, 0, G.need === 'order1' || G.need === 'joker' ? 0 : Math.PI);
    }
    for (let s = 0; s < 4; s++) this.layHand(s, true);
    const done = G.played.slice(0, G.played.length - G.trick.length), per = G.active;
    for (let t = 0; t * per < done.length; t++) {
      const side = t < G.tricks[0] ? 0 : 1, k = this.piles[side]++, to = this.pileSpot(side, k);
      done.slice(t * per, t * per + per).forEach((c, j) => { const m = this.card(c); m.position.set(to.x, to.y + j * 0.0004, to.z); this.down(m); });
    }
    G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(wsTrickSpot(t.seat, this.y() + 0.002 + j * 0.0005)); m.rotation.set(0, wsYaw(t.seat), 0); });
  },
  layHand(seat, instant) {
    const G = GAMES.euchre, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = wsHandSpot(seat, i, h.length, this.y());
      m.rotation.set(0, wsYaw(seat), seat === ME() && G.out !== ME() ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'play' || m.kind === 'discard') && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.euchre, tok = play.token, trickBefore = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'turnDown') { const mc = this.card(G.up); tween(0.3, k => { mc.rotation.z = Math.PI * k; }); await wait(300); continue; }
      if (e.type === 'pickup') { sfx.card(); await this.layHand(e.seat); continue; }
      if (e.type === 'discard') { const mc = this.card(e.card); sfx.card(); this.down(mc); await hop(mc, this.kittySpot(G.kitty.length), 0.3, 0.03); await this.layHand(e.seat); continue; }
      if (e.type === 'alone') { await this.layHand(e.out); continue; } // the partner's hand goes face down
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = wsTrickSpot(e.seat, this.y() + 0.002 + trickBefore * 0.0005);
        sfx.card();
        if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, wsYaw(e.seat) + (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        const side = e.winner & 1, k = this.piles[side]++, to = this.pileSpot(side, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.euchre, T = G.trump >= 0 ? asPack(G.SUITS[G.trump]) + ' trumps' : 'making trumps';
    const [a, b] = sideLabels(G, ['You and North', 'West and East']);
    return [[a, G.score[0]], [b, G.score[1]], `to 10 · tricks ${G.tricks[0]}–${G.tricks[1]} · ${T}`];
  },
};
// Patience: the stock and waste top left, the four foundations top right, the seven columns fanned towards you.
// Cards are drawn a size larger than at the two-player tables, since all fifty-two are out at once.
const PT_SCALE = 1.45;
const PATIENCE_P = {
  camW: 1.0, camElev: 70, oneClick: true,
  intro() { return 'Patience, alone: there is no Scribe at this table. ' + this.prompt(); },
  prompt() { return GAMES.patience.prompt0(); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.patience.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(PT_SCALE, 1, PT_SCALE); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  colX: i => (i - 3) * 0.118,
  stockSpot(k) { return V3(this.colX(0), this.y() + k * 0.0012, -0.32); },
  wasteSpot(k, n) { const fan = GAMES.patience.variant === 'three' ? Math.max(0, k - (n - 3)) : 0; return V3(this.colX(1) + Math.max(0, fan) * 0.026, this.y() + k * 0.0012, -0.32); },
  foundSpot(s, k) { return V3(this.colX(3 + s), this.y() + k * 0.0012, -0.32); },
  // A column fans towards you: face-down cards close together, face-up ones further apart, closer still when the column is long.
  tabSpot(i, j) {
    const G = GAMES.patience, col = G.tab[i], down = G.down[i], up = Math.max(1, col.length - down);
    const gapUp = Math.min(0.044, (0.52 - down * 0.022) / up);
    const z = -0.15 + Math.min(j, down) * 0.022 + Math.max(0, j - down) * gapUp;
    return V3(this.colX(i), this.y() + j * 0.0012, z);
  },
  face(m, up) { m.rotation.set(0, 0, up ? 0 : Math.PI); },
  spotOf(place, k, n) { return place === 'w' ? this.wasteSpot(k, n) : place[0] === 'f' ? this.foundSpot(+place[1], k) : this.tabSpot(+place[1], k); },
  redeal() {
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.marks = null;
    this.layAll(true);
    this.emptySpots();
  },
  // Faint outlines where the foundations and empty columns are, so there is somewhere to aim.
  emptySpots() {
    if (this.marks) return;
    const geo = new THREE.PlaneGeometry(CR_W * PT_SCALE, CR_H * PT_SCALE), mat = new THREE.MeshBasicMaterial({ color: 0xecdfc3, transparent: true, opacity: 0.12, depthWrite: false });
    this.marks = [];
    const at = v => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(v.x, this.y() - 0.0004, v.z); this.ex.group.add(m); this.marks.push(m); this.cards.push(m); };
    for (let s = 0; s < 4; s++) at(this.foundSpot(s, 0));
    for (let i = 0; i < 7; i++) at(V3(this.colX(i), 0, -0.15));
    at(this.stockSpot(0)); at(V3(this.colX(1), 0, -0.32));
  },
  layAll(instant) {
    const G = GAMES.patience, jobs = [];
    const put = (c, to, up) => { const m = this.card(c); this.face(m, up); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.16, 0.012)); };
    G.stock.forEach((c, k) => put(c, this.stockSpot(k), false));
    G.waste.forEach((c, k) => put(c, this.wasteSpot(k, G.waste.length), true));
    G.found.forEach((f, s) => f.forEach((c, k) => put(c, this.foundSpot(s, k), true)));
    G.tab.forEach((col, i) => col.forEach((c, j) => put(c, this.tabSpot(i, j), j >= G.down[i])));
    return Promise.all(jobs);
  },
  meshesFor(m) {
    if (m.kind === 'draw') return [this.mesh.get(m.card)];
    return m.kind === 'move' ? [this.mesh.get(m.card)] : [];
  },
  // Where a picked card can go: on top of a column or foundation, or into an empty column.
  ringFor(m) {
    if (m.kind === 'draw') return V3(this.colX(1), this.y() + 0.004, -0.32);
    if (m.kind !== 'move') return null;
    const G = GAMES.patience, dst = G.pile(m.to), at = m.to[0] === 'f' ? this.foundSpot(+m.to[1], dst.length) : this.tabSpot(+m.to[1], dst.length);
    at.y += 0.004; return at;
  },
  ringScale: 0.8,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.patience, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'draw' || e.type === 'recycle') { sfx.card(); await this.layAll(); continue; }
      if (e.type === 'move') {
        sfx.card();
        const dst = G.pile(e.to), base = dst.length - e.cards.length;
        await Promise.all(e.cards.map((c, j) => { const mc = this.card(c); this.face(mc, true); return hop(mc, this.spotOf(e.to, base + j, dst.length), e.auto ? 0.12 : 0.24, 0.03); }));
        continue;
      }
      if (e.type === 'flip') { const mc = this.card(e.card); tween(0.25, k => { mc.rotation.z = Math.PI * (1 - k); }); await wait(250); await this.layAll(); }
    }
    await this.layAll();
    return res;
  },
  score() {
    const G = GAMES.patience;
    return [['Up', `${G.onFound}/52`], ['Moves', G.moves], `${G.variant === 'three' ? 'draw three' : 'draw one'} · pass ${G.passes + 1}`];
  },
};
// Karnöffel sits like Whist, four hands round the table. Partners play with their hands open to each other, so
// North's cards lie face up across from yours.
const KARNOFFEL_P = {
  camW: 1.15,
  intro() { const G = GAMES.karnoffel; return `You sit South with North, your partner, whose cards you can see. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}; the ${G.cardName(G.lowCard)} was the lowest card turned up, so ${G.SUITS[G.chosen]} are chosen. ` + this.prompt(); },
  prompt() { return GAMES.karnoffel.prompt0(ME()); },
  choosePrompt() { return GAMES.karnoffel.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.karnoffel.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  pileSpot(side, k) { return V3(0.24 + (k % 5) * 0.016, this.y() + 0.001 + k * 0.0018, side !== (ME() & 1) ? -0.25 : 0.25); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.karnoffel;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0];
    for (let s = 0; s < 4; s++) this.layHand(s, true);
    // A resumed game: tricks already taken go back on their piles, in the order they were won.
    const done = G.played.slice(0, G.played.length - G.trick.length);
    let won = [0, 0];
    for (let t = 0; t * 4 < done.length; t++) {
      const side = won[0] < G.tricks[0] ? 0 : 1; won[side]++;
      const k = this.piles[side]++, to = this.pileSpot(side, k);
      done.slice(t * 4, t * 4 + 4).forEach((c, j) => { const m = this.card(c); m.position.set(to.x, to.y + j * 0.0004, to.z); this.down(m); });
    }
    G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(wsTrickSpot(t.seat, this.y() + 0.002 + j * 0.0005)); m.rotation.set(0, wsYaw(t.seat), 0); });
  },
  layHand(seat, instant) {
    const G = GAMES.karnoffel, h = G.hands[seat], jobs = [], open = (seat & 1) === (ME() & 1); // your side's two hands
    h.forEach((c, i) => {
      const m = this.card(c), to = wsHandSpot(seat, i, h.length, this.y());
      // Your partner's cards face you, so they read the right way up from your seat.
      m.rotation.set(0, wsRel(seat) === 2 ? wsYaw(ME()) : wsYaw(seat), open ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'play' && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.karnoffel, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = wsTrickSpot(e.seat, this.y() + 0.002 + before * 0.0005);
        sfx.card();
        if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, wsYaw(e.seat) + (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(750); if (tok !== play.token) return res;
        const side = e.winner & 1, k = this.piles[side]++, to = this.pileSpot(side, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.karnoffel;
    const [a, b] = sideLabels(G, ['You and North', 'West and East']);
    return [[a, G.score[0]], [b, G.score[1]], `to ${G.target} · tricks ${G.tricks[0]}–${G.tricks[1]} · ${asPack(G.SUITS[G.chosen])} chosen`];
  },
};
// Online, the table turns so that the seat at this screen (ME()) sits at the near side.
const omAt = s => (s - ME() + 3) % 3;
// Ombre is played three-handed at a three-cornered table: you at the near side, East at the side on your right
// and West at the side on your left; the thirteen-card talon lies face down toward the far corner.
const OMBRE_P = {
  camW: 1.4,
  intro() { const G = GAMES.ombre; return `You sit South; East is on your right and West on your left, and play goes to the right. ${G.who(G.dealer)} ${G.dealer ? 'deals' : 'deal'}. ` + this.prompt(); },
  prompt() { return GAMES.ombre.prompt0(ME()); },
  choosePrompt() { return GAMES.ombre.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.ombre.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  talonSpot(k) { return V3((k % 2) * 0.004, this.y() + k * 0.0016, -0.24); },
  discardSpot(s, k) { return omSpot(omAt(s), -0.26, 0.27, this.y() + k * 0.0016); },
  pileSpot(s, k) { return omSpot(omAt(s), 0.26, 0.27, this.y() + k * 0.0016); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.ombre;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0, 0]; this.dis = [0, 0, 0];
    G.talon.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.talonSpot(k)); });
    for (let s = 0; s < 3; s++) { G.discards[s].forEach(c => { const m = this.card(c); this.down(m); m.position.copy(this.discardSpot(s, this.dis[s]++)); }); this.layHand(s, true); }
    // A resumed game: each trick goes back to the pile of the seat that won it.
    const done = G.played.slice(0, G.played.length - G.trick.length), left = G.tricks.slice();
    for (let t = 0; t * 3 < done.length; t++) {
      let w = left.findIndex(n => n > 0); if (w < 0) w = 0; left[w]--;
      const to = this.pileSpot(w, this.piles[w]++);
      done.slice(t * 3, t * 3 + 3).forEach((c, j) => { const m = this.card(c); m.position.set(to.x, to.y + j * 0.0004, to.z); this.down(m); });
    }
    G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(omTrickSpot(omAt(t.seat), this.y() + 0.002 + j * 0.0005)); m.rotation.set(0, OM_YAW[omAt(t.seat)], 0); });
  },
  layHand(seat, instant) {
    const G = GAMES.ombre, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = omHandSpot(omAt(seat), i, h.length, this.y());
      if (seat === ME() && G.need === 'exchange' && G.toMove === ME() && G.marked.includes(c)) { to.z -= 0.035; to.y += 0.006; } // marked to throw
      m.rotation.set(0, OM_YAW[omAt(seat)], seat === ME() ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'play' || m.kind === 'mark') && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.ombre, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'mark') { if (e.seat === ME()) await this.layHand(ME()); continue; }
      if (e.type === 'trumps') { await this.layHand(0); continue; }
      if (e.type === 'exchange') {
        sfx.card();
        await Promise.all(e.out.map(c => { const mc = this.card(c); this.down(mc); return hop(mc, this.discardSpot(e.seat, this.dis[e.seat]++), 0.3, 0.03); }));
        await this.layHand(e.seat);
        G.talon.forEach((c, k) => this.card(c).position.copy(this.talonSpot(k)));
        continue;
      }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = omTrickSpot(omAt(e.seat), this.y() + 0.002 + before * 0.0005);
        sfx.card();
        if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, OM_YAW[omAt(e.seat)] + (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        const k = this.piles[e.winner]++, to = this.pileSpot(e.winner, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.ombre, T = G.trump >= 0 ? asPack(G.SUITS[G.trump]) + ' trumps' : 'bidding';
    const who = G.ombre < 0 ? '' : ` · Ombre: ${G.ombre === ME() ? 'you' : G.who(G.ombre)}`, n = seatLabels(G, ['You', 'East', 'West']);
    return [[n[0], G.bank[0]], [n[1], G.bank[1]], [n[2], G.bank[2]], `deal ${Math.min(G.deals + 1, G.limit)} of ${G.limit} · ${T}${who} · tricks ${G.tricks.join('–')}`];
  },
};
// Ganjifa, for three round a cloth: you at the near side, East on your right and West on your left; play goes
// to the right. Online, the table turns so that the seat at this screen (ME()) sits at the near side. Your hand
// lies face up in two rows; the others' face down along their sides; each player's tricks are stacked beside them.
const gjAt = s => (s - ME() + 3) % 3;
const GANJIFA_P = {
  camW: 1.0, camD: 0.74,
  intro() { const G = GAMES.ganjifa; return `You sit South; East is on your right and West on your left, and play goes to the right. It is played by ${G.variant}: the mir of ${G.SUITS[G.leadSuit]} opens. ` + this.prompt(); },
  prompt() { return GAMES.ganjifa.prompt0(ME()); },
  choosePrompt() { return GAMES.ganjifa.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.ganjifa.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = gjCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  // Where a seat's cards lie, by its place at this screen (0 near, 1 right, 2 left).
  handSpot(at, i, n) {
    const y = this.y() + i * 0.0003;
    if (at === 0) { const rows = n > 16 ? 2 : 1, per = Math.ceil(n / rows), row = (i / per) | 0, k = i % per; return V3((k - (per - 1) / 2) * 0.05, y + row * 0.002, 0.4 - (rows - 1 - row) * 0.08); }
    const t = (i - (n - 1) / 2) * 0.017, x = at === 1 ? 0.55 : -0.55;
    return V3(x, y, at === 1 ? -t : t);
  },
  trickSpot(at, j) { const o = [[0, 0.1], [0.17, -0.04], [-0.17, -0.04]][at]; return V3(o[0] + j * 0.034, this.y() + 0.003 + j * 0.0004, o[1] - j * 0.012); },
  pileSpot(at, k) { const o = [[0.44, 0.2], [0.36, -0.36], [-0.36, -0.36]][at]; return V3(o[0], this.y() + k * 0.0005, o[1]); },
  down(m) { m.rotation.set(Math.PI, 0, 0); },
  up(m) { m.rotation.set(0, (Math.random() - 0.5) * 0.4, 0); },
  redeal() {
    const G = GAMES.ganjifa;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0, 0]; this.cardsIn = [0, 0, 0];
    for (let s = 0; s < 3; s++) this.layHand(s, true);
    // A resumed game: the cards played go to the piles of those who won tricks (in order: their exact tricks are not kept).
    const done = G.played.slice(0, G.played.length - G.trick.length), left = G.tricks.slice();
    let k = 0;
    for (let t = 0; k < done.length; t++) {
      let w = left.findIndex(n => n > 0); if (w < 0) w = 0; left[w]--;
      const size = t === 0 ? 6 : 3, to = this.pileSpot(gjAt(w), this.piles[w]++);
      done.slice(k, k + size).forEach((c, j) => { const m = this.card(c); this.down(m); m.position.set(to.x, to.y + j * 0.0004, to.z); });
      k += size;
    }
    G.trick.forEach((t, j) => { const m = this.card(t.card); this.up(m); m.position.copy(this.trickSpot(gjAt(t.seat), j)); });
  },
  layHand(seat, instant) {
    const G = GAMES.ganjifa, h = G.hands[seat], at = gjAt(seat), jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = this.handSpot(at, i, h.length);
      if (seat === ME() && c >= 0) m.rotation.set(0, 0, 0); else this.down(m);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return ['play', 'open', 'throw'].includes(m.kind) && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.ganjifa, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    let j = before;
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), at = this.trickSpot(gjAt(e.seat), j++);
        sfx.card();
        const turn = mc.rotation.x !== 0;
        if (turn) tween(0.3, k => { mc.rotation.x = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        this.up(mc);
        if (G.need !== 'throw' || e.seat !== m.seat) await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(m.kind === 'throw' ? 900 : 700); if (tok !== play.token) return res;
        const to = this.pileSpot(gjAt(e.winner), this.piles[e.winner]++);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, i) => { tween(0.3, t => { mc.rotation.x = Math.PI * t; }); return hop(mc, V3(to.x, to.y + i * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
        await this.layHand(e.winner);
      }
    }
    return res;
  },
  score() {
    const G = GAMES.ganjifa, n = seatLabels(G, ['You', 'East', 'West']);
    return [[n[0], G.bank[0]], [n[1], G.bank[1]], [n[2], G.bank[2]], `deal ${Math.min(G.deals + 1, G.limit)} of ${G.limit} · tricks ${G.tricks.join('–')}`];
  },
};
// Conquian: your hand near you and the Scribe's across the table, each player's melds laid out in front of
// them, the stock on the right, the cards turned down beside it, and the centre card face up in the middle.
// Online, the table is laid out from the local player's seat (ME()): their hand and melds are the near ones.
const CONQUIAN_P = {
  camW: 1.15,
  intro() { const G = GAMES.conquian; return (G.toMove === 0 ? 'The Scribe deals; you see the first card. ' : 'You deal; the Scribe sees the first card. ') + this.prompt(); },
  prompt() { return GAMES.conquian.prompt0(ME()); },
  choosePrompt() { return GAMES.conquian.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.conquian.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.1, 1, 1.1); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.042 : 0.064), this.y() + i * 0.0004, far ? -0.34 : 0.34); },
  // Melds in a row across the table, each a fan of overlapping cards.
  meldSpot(pl, mi, j) {
    const G = GAMES.conquian, ms = G.melds[pl], widths = ms.map(m => 0.09 + (m.length - 1) * 0.03), total = widths.reduce((a, b) => a + b, 0) + (ms.length - 1) * 0.03;
    let x = -total / 2; for (let k = 0; k < mi; k++) x += widths[k] + 0.03;
    return V3(x + 0.045 + j * 0.03, this.y() + j * 0.0005, pl !== ME() ? -0.14 : 0.14);
  },
  centreSpot() { return V3(0, this.y() + 0.004, 0); },
  stockSpot(k) { return V3(0.5, this.y() + k * 0.0014, 0); },
  deadSpot(k) { return V3(-0.5, this.y() + k * 0.0014, 0); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.conquian;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    G.stock.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.stockSpot(k)); });
    G.dead.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.deadSpot(k)); });
    if (G.centre !== null) { const m = this.card(G.centre); m.rotation.set(0, 0.08, 0); m.position.copy(this.centreSpot()); }
    this.layMelds(0, true); this.layMelds(1, true); this.layHand(0, true); this.layHand(1, true);
  },
  layHand(pl, instant) {
    const G = GAMES.conquian, h = G.hands[pl];
    const far = pl !== ME();
    return Promise.all(h.map((c, i) => { const m = this.card(c), to = this.handSpot(pl, i, h.length); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.22, 0.008); }));
  },
  layMelds(pl, instant) {
    const G = GAMES.conquian, jobs = [];
    G.melds[pl].forEach((ms, mi) => ms.forEach((c, j) => { const m = this.card(c), to = this.meldSpot(pl, mi, j); m.rotation.set(0, 0, 0); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.25, 0.02)); }));
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'discard' && m.pl === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.conquian, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'meld' || e.type === 'lay') {
        sfx.card();
        if (e.pl !== ME()) (e.cards || [e.card]).forEach(c => { const mc = this.card(c); tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); });
        await this.layMelds(e.pl); await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'discard') {
        const mc = this.card(e.card); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        await hop(mc, this.centreSpot(), 0.3, 0.04); mc.rotation.set(0, 0.08, 0);
        await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'dead') { const mc = this.card(e.card); sfx.card(); tween(0.3, k => { mc.rotation.z = Math.PI * k; }); await hop(mc, this.deadSpot(G.dead.length - 1), 0.3, 0.03); this.down(mc); continue; }
      if (e.type === 'turnup') { const mc = this.card(e.card); sfx.card(); tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); await hop(mc, this.centreSpot(), 0.3, 0.04); mc.rotation.set(0, 0.08, 0); continue; }
      if (e.type === 'pass') { await wait(250); continue; }
    }
    return res;
  },
  score() {
    const G = GAMES.conquian, melded = pl => G.melds[pl].reduce((t, m) => t + m.length, 0);
    return [['You', G.wins[0]], ['Scribe', G.wins[1]], `hands to win ${G.target} · melded ${melded(0)}–${melded(1)} of 11 · stock ${G.stock.length}`];
  },
};
// Cassino: four cards in each hand, the table's cards and builds between, the rest of the pack at the side,
// and each player's takings in a pile on their right. A build is a little fan of its cards, labelled by a ring.
// Online, the table is laid out from the local player's seat (ME()): their hand is the near one, face up.
const CASSINO_P = {
  camW: 1.15,
  intro() {
    const G = GAMES.cassino;
    if (G.n > 2) return (G.n === 4 ? 'Partners across the table: you and North against West and East. ' : 'Three players, each for themselves. ') + this.prompt();
    return (G.toMove === 0 ? 'The Scribe deals; you play first. ' : 'You deal; the Scribe plays first. ') + this.prompt();
  },
  side(pl) { return tableSide(GAMES.cassino.hands.length, pl); },
  prompt() { return GAMES.cassino.prompt0(ME()); },
  choosePrompt() { return GAMES.cassino.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.cassino.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.15, 1, 1.15); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  handSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0004, k = i - (n - 1) / 2;
    if (side === 'left') return V3(-0.42, y, k * 0.045);
    if (side === 'right') return V3(0.42, y, -k * 0.045);
    const far = side === 'far'; return V3(k * (far ? 0.06 : 0.1), y, far ? -0.3 : 0.3);
  },
  handYaw(pl) { return { near: 0, far: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  itemSpot(i, n) { // up to six to a row, then a second row
    const per = n > 6 ? Math.ceil(n / 2) : n, row = i < per ? 0 : 1, k = row ? i - per : i, cnt = row ? n - per : per;
    return V3((k - (cnt - 1) / 2) * 0.1, this.y(), n > 6 ? (row ? 0.08 : -0.08) : 0);
  },
  packSpot: k => (GAMES.cassino.hands.length > 2 ? V3(0.4, GAMES.cassino.surface + 0.001 + k * 0.0012, -0.36) : V3(-0.5, GAMES.cassino.surface + 0.001 + k * 0.0012, 0)), // (at three or four, a hand sits at the side: the pack goes in the far corner)
  // Each player's takings in a pile on their right.
  pileSpot(pl, k) {
    const y = this.y() + k * 0.0012, side = this.side(pl), many = GAMES.cassino.hands.length > 2;
    return side === 'near' ? V3(0.47, y, 0.16) : side === 'far' ? V3(many ? -0.3 : 0.47, y, -0.16) : side === 'left' ? V3(-0.4, y, -0.33) : V3(0.47, y, 0.34);
  },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.cassino;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piled = G.hands.map(() => 0);
    G.pack.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.packSpot(k)); });
    G.piles.forEach((p, pl) => p.forEach(c => { const m = this.card(c); this.down(m); m.position.copy(this.pileSpot(pl, this.piled[pl]++)); }));
    this.layTable(true); G.hands.forEach((h, pl) => this.layHand(pl, true));
  },
  layTable(instant) {
    const G = GAMES.cassino, n = G.table.length, jobs = [];
    G.table.forEach((t, i) => {
      const at = this.itemSpot(i, n);
      t.cards.forEach((c, j) => { const m = this.card(c), to = V3(at.x + j * 0.012, at.y + j * 0.0012, at.z + j * 0.016); m.rotation.set(0, t.kind === 'card' ? 0 : -0.06 * j, 0); if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.22, 0.01)); });
    });
    return Promise.all(jobs);
  },
  layHand(pl, instant) {
    const G = GAMES.cassino, h = G.hands[pl];
    return Promise.all(h.map((c, i) => {
      const m = this.card(c), to = this.handSpot(pl, i, h.length);
      if (pl === ME() && G.stage === 'how' && G.picked === c) { to.z -= 0.045; to.y += 0.008; } // the card being played, lifted
      m.rotation.set(0, this.handYaw(pl), pl === ME() ? 0 : Math.PI);
      if (instant) { m.position.copy(to); return null; }
      return hop(m, to, 0.22, 0.008);
    }));
  },
  // A card with one play is played by clicking it; a card with several is picked, and its plays offered as buttons.
  meshesFor(m) { return m.pl === ME() && !m.label && m.card !== undefined && ['pick', 'take', 'build', 'multi', 'trail'].includes(m.kind) ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.cassino, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'pick') { await this.layHand(ME()); continue; }
      if (e.type === 'take') {
        const mc = this.card(e.card); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        const over = this.card(e.cards[0]).position.clone(); over.y += 0.006;
        await hop(mc, over, 0.3, 0.04); mc.rotation.set(0, 0, 0);
        await wait(e.sweep ? 700 : 350); if (tok !== play.token) return res;
        await Promise.all([e.card, ...e.cards].map(c => { const x = this.card(c), to = this.pileSpot(e.pl, this.piled[e.pl]++); return hop(x, to, 0.3, 0.03).then(() => this.down(x)); }));
        await this.layTable(); await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'build' || e.type === 'trail') {
        const mc = this.card(e.card); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); // from the hidden hand, turned up
        await this.layTable(); await this.layHand(e.pl);
        continue;
      }
      if (e.type === 'deal4') {
        sfx.card();
        for (const pl of G.hands.keys()) await this.layHand(pl);
        G.pack.forEach((c, k) => this.card(c).position.copy(this.packSpot(k)));
        continue;
      }
      if (e.type === 'sweepUp') { await wait(400); await Promise.all(e.cards.map(c => { const x = this.card(c), to = this.pileSpot(e.pl, this.piled[e.pl]++); return hop(x, to, 0.3, 0.03).then(() => this.down(x)); })); }
    }
    return res;
  },
  score() {
    const G = GAMES.cassino;
    return [['You', G.total[0]], ['Scribe', G.total[1]], `to 21 · deal ${G.deals} · taken ${G.piles[0].length}–${G.piles[1].length} · pack ${G.pack.length}`];
  },
  // Three play each for themselves; four by partnerships.
  scores() {
    const G = GAMES.cassino; if (!G.names) return null;
    if (G.n === 4) return [[`${seatTag(0)} & ${seatTag(2)}`, G.total[0]], [`${seatTag(1)} & ${seatTag(3)}`, G.total[1]], `to 21 · deal ${G.deals} · pack ${G.pack.length}`];
    return multiScores(s => G.total[s], `to 21 · deal ${G.deals} · pack ${G.pack.length}`);
  },
};
// Hearts sits like Whist, four hands round the table, but every player keeps their own tricks, in a pile at
// their right hand. Before a hand, the three cards you mark to pass are lifted out of the hand. With three, five
// or six, the seats go evenly round the table (rtSeat, build-whist.js), each at its own angle from the near one.
const htSeat = seat => rtSeat(seat, GAMES.hearts.n || 4);
const HEARTS_P = {
  camW: 1.15,
  intro() {
    const G = GAMES.hearts, n = G.n || 4;
    if (n === 4) return 'Four players, each for themselves: you, West, North and East. ' + this.prompt();
    const names = G.seatList().slice(1).map(s => G.who(s));
    return `${['', '', '', 'Three', '', 'Five', 'Six'][n]} players, each for themselves: you, ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}, with ${G.per} cards each. ` + this.prompt();
  },
  prompt() { return GAMES.hearts.prompt0(ME()); },
  choosePrompt() { return GAMES.hearts.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.hearts.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  pileSpot(seat, k) {
    const p = htSeat(seat), r = p.n > 4 ? 0.2 : 0.27, t = p.n > 4 ? 0.2 : 0.3;
    return V3(-r * p.s + t * p.c, this.y() + 0.001 + k * 0.0018, r * p.c + t * p.s);
  },
  handSpot(seat, i, n) { return rtHand(seat, GAMES.hearts.n || 4, i, n, this.y()); },
  trickSpot(seat, y) { const p = htSeat(seat); return p.n === 4 ? wsTrickSpot(seat, y) : V3(-p.s * 0.11, y, p.c * 0.11); },
  yaw(seat) { return rtYaw(seat, GAMES.hearts.n || 4); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.hearts;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = G.hands.map(() => 0);
    for (const s of G.hands.keys()) this.layHand(s, true);
    // A resumed game: each player's taken cards go back on their pile.
    G.taken.forEach((cs, s) => cs.forEach(c => { const m = this.card(c), to = this.pileSpot(s, this.piles[s]++ / 4); m.position.copy(to); this.down(m); }));
    G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(this.trickSpot(t.seat, this.y() + 0.002 + j * 0.0005)); m.rotation.set(0, this.yaw(t.seat), 0); });
  },
  layHand(seat, instant) {
    const G = GAMES.hearts, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = this.handSpot(seat, i, h.length);
      if (seat === ME() && G.need === 'pass' && G.toMove === ME() && G.marked.includes(c)) { to.z -= 0.035; to.y += 0.006; } // marked to pass
      m.rotation.set(0, this.yaw(seat), seat === ME() ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'play' || m.kind === 'mark') && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.hearts, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'mark') { await this.layHand(ME()); continue; }
      if (e.type === 'passed') { sfx.card(); await Promise.all(G.hands.map((h, s) => this.layHand(s))); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = this.trickSpot(e.seat, this.y() + 0.002 + before * 0.0005);
        sfx.card();
        if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, this.yaw(e.seat) + (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(750); if (tok !== play.token) return res;
        const k = this.piles[e.winner]++, to = this.pileSpot(e.winner, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.hearts, pts = G.taken.map(cs => cs.reduce((t, c) => t + (c === 11 ? 13 : ((c / 13) | 0) === 1 ? 1 : 0), 0));
    const n = seatLabels(G, G.SEATS.slice(0, G.score.length));
    return G.score.map((x, s) => [n[s], x]).concat([`to ${G.limit}, lowest wins · this hand ${pts.join('–')}${G.broken ? ' · hearts broken' : ''}`]);
  },
};
// At three or four (auction pinochle) the hands sit round the table (tableSide, from this seat), the widow lies
// in the middle until the auction is won, each player's tricks go in a pile before them, and the three the
// bidder buries lie face down beside the bidder's pile.
const PINOCHLE_MANY = {
  side(pl) { return tableSide(GAMES.pinochle.n, pl); },
  yaw(pl) { return { near: 0, far: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[this.side(pl)]; },
  mHandSpot(pl, i, n) {
    const side = this.side(pl), y = this.y() + i * 0.0004, k = i - (n - 1) / 2;
    if (side === 'near') return V3(k * Math.min(0.058, 0.82 / Math.max(1, n - 1)), y, 0.33);
    if (side === 'far') return V3(-k * 0.034, y, -0.33);
    return side === 'left' ? V3(-0.5, y, k * 0.032) : V3(0.5, y, -k * 0.032);
  },
  mTrickSpot(pl, j) { const at = { near: [0, 0.09], far: [0, -0.09], left: [-0.11, 0], right: [0.11, 0] }[this.side(pl)]; return V3(at[0], this.y() + 0.003 + j * 0.0006, at[1]); },
  mPileSpot(pl, k) { const at = { near: [0.22, 0.19], far: [-0.22, -0.19], left: [-0.32, -0.16], right: [0.32, 0.16] }[this.side(pl)]; return V3(at[0], this.y() + k * 0.0012, at[1]); },
  mBuriedSpot(pl, k) { const p = this.mPileSpot(pl, 0); return V3(p.x + (p.x < 0 ? 0.075 : -0.075), this.y() + k * 0.0012, p.z); },
  widowSpot(k) { return V3((k - 1) * 0.07, this.y() + k * 0.0004, -0.02); },
  mRedeal() {
    const G = GAMES.pinochle;
    this.piled = G.hands.map(() => 0);
    G.widow.forEach((b, k) => { const m = this.card(b); m.rotation.set(0, 0, Math.PI); m.position.copy(this.widowSpot(k)); });
    G.seatList().forEach(pl => G.won[pl].forEach(b => { const m = this.card(b); this.down(m); m.position.copy(this.mPileSpot(pl, this.piled[pl]++)); }));
    G.buried.forEach((b, k) => { const m = this.card(b); this.down(m); m.position.copy(this.mBuriedSpot(G.bidder, k)); });
    G.trick.forEach((t, j) => { const m = this.card(t.c); m.rotation.set(0, this.yaw(t.pl), 0); m.position.copy(this.mTrickSpot(t.pl, j)); });
    return this.mLayAll(true);
  },
  mLayAll(instant) { return Promise.all(GAMES.pinochle.seatList().map(pl => this.mLayHand(pl, instant))); },
  mLayHand(pl, instant) {
    const G = GAMES.pinochle, h = G.hands[pl];
    return Promise.all(h.map((b, i) => {
      const m = this.card(b), to = this.mHandSpot(pl, i, h.length);
      m.rotation.set(0, this.yaw(pl), pl === ME() ? 0 : Math.PI);
      if (instant) { m.position.copy(to); return null; }
      return hop(m, to, 0.22, 0.008);
    }));
  },
  async mPlay(m) {
    const G = GAMES.pinochle, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'widow') { // turned up for everyone, then taken into the bidder's hand
        sfx.card();
        await Promise.all(e.cards.map(b => { const mc = this.card(b); return tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); }); }));
        await wait(1400); if (tok !== play.token) return res;
        await this.mLayHand(e.pl); continue;
      }
      if (e.type === 'bury') { const mc = this.card(e.c); sfx.card(); this.down(mc); await hop(mc, this.mBuriedSpot(e.pl, G.buried.indexOf(e.c)), 0.25, 0.03); await this.mLayHand(e.pl); continue; }
      if (e.type === 'trump') { await this.mLayAll(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.mTrickSpot(e.pl, before), 0.3, 0.05);
        mc.rotation.set(0, this.yaw(e.pl) + (Math.random() - 0.5) * 0.2, 0);
        await this.mLayHand(e.pl); continue;
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        await Promise.all(G.lastTrick.cards.map(b => { const mc = this.card(b); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, this.mPileSpot(e.winner, this.piled[e.winner]++), 0.3, 0.03); }));
        G.lastTrick.cards.forEach(b => this.down(this.card(b)));
      }
    }
    return res;
  },
  // Three play each for themselves; four by partnerships. The bar shows the game so far, and the bid once made.
  scores() {
    const G = GAMES.pinochle; if (!G.many) return null;
    const S = G.sides, label = t => (G.n === 4 ? `${seatTag(t)} & ${seatTag(t + 2)}` : seatTag(t));
    const bid = G.bidder >= 0 ? ` · bid ${G.bid} by ${G.whom(G.bidder)}` : G.highBy >= 0 ? ` · bidding: ${G.high}` : '';
    const tr = G.trump >= 0 ? ` · trumps ${asPack(['spades', 'hearts', 'diamonds', 'clubs'][G.trump])}` : '';
    return Array.from({ length: S }, (_, t) => [label(t), G.total[t]]).concat([`${G.variant === 'deal' ? 'one deal' : 'to 1,000'}${bid}${tr}`]);
  },
};
// Pinochle: laid out as Bézique, its parent. Each hand of twelve, the melds laid face up in front of it, the stock with the
// trump card turned across it at the side, the trick in the middle and each player's tricks in a pile on the right.
const PINOCHLE_P = {
  ...PINOCHLE_MANY,
  camW: 1.25, camElev: 62,
  intro() {
    const G = GAMES.pinochle;
    if (G.many) return (G.n === 4 ? 'Partners across the table: you and North against West and East. ' : 'Three players, each for themselves, and a widow of three. ') + `${G.who(G.dealer)} ${G.v(G.dealer, 'deal')}. ` + this.prompt();
    return (G.toMove === 0 ? 'The Scribe deals. You lead. ' : 'You deal. ') + (G.dixNote ? G.dixNote + ' ' : '') + this.prompt(); },
  prompt() { return GAMES.pinochle.prompt0(ME()); },
  choosePrompt() { return GAMES.pinochle.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.pinochle.surface + 0.001,
  // A back (online, a card this seat may not see) stays a back: its number is not a card's.
  card(b) { let m = this.mesh.get(b); if (!m) { m = crCard(b < 0 ? b : GAMES.pinochle.face(b), b); this.ex.group.add(m); this.cards.push(m); this.mesh.set(b, m); } return m; },
  // Online, the table is laid out from the local seat (ME()): its hand and melds are the near ones.
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.04 : 0.058), this.y() + i * 0.0004, far ? -0.31 : 0.31); },
  meldSpot(pl, i, n) { return V3((i - (n - 1) / 2) * Math.min(0.058, 0.62 / Math.max(1, n)) + 0.02, this.y() + i * 0.0004, pl !== ME() ? -0.17 : 0.17); },
  stockSpot: k => V3(-0.52, GAMES.pinochle.surface + 0.001 + k * 0.0012, -0.02),
  turnSpot() { return V3(-0.47, this.y() - 0.0005, 0.02); },
  pileSpot(pl, k) { return V3(0.5, this.y() + k * 0.0012, pl !== ME() ? -0.08 : 0.08); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.pinochle;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piled = [0, 0];
    if (G.many) return this.mRedeal();
    G.stock.forEach((b, k) => { const m = this.card(b); this.down(m); m.position.copy(this.stockSpot(k)); });
    this.layTurnUp();
    for (const pl of [0, 1]) G.won[pl].forEach(b => { const m = this.card(b); this.down(m); m.position.copy(this.pileSpot(pl, this.piled[pl]++)); });
    G.trick.forEach((t, j) => { const m = this.card(t.c); m.rotation.set(0, 0, 0); m.position.copy(this.trickSpot(t.pl, j)); });
    this.layAll(true);
  },
  layTurnUp() {
    const G = GAMES.pinochle; if (G.turnUp === null) return;
    const m = this.card(G.turnUp); m.rotation.set(0, Math.PI / 2, 0); m.position.copy(this.turnSpot());
  },
  trickSpot(pl, j) { return V3(j ? 0.04 : -0.04, this.y() + 0.003 + j * 0.0006, pl !== ME() ? -0.04 : 0.06); },
  layAll(instant) { return Promise.all([this.layHand(0, instant), this.layHand(1, instant), this.layMelds(0, instant), this.layMelds(1, instant)]); },
  layHand(pl, instant) {
    const G = GAMES.pinochle, h = G.hands[pl];
    return Promise.all(h.map((b, i) => { const m = this.card(b), to = this.handSpot(pl, i, h.length), far = pl !== ME(); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.22, 0.008); }));
  },
  layMelds(pl, instant) {
    const G = GAMES.pinochle, h = G.melds[pl];
    return Promise.all(h.map((b, i) => { const m = this.card(b), to = this.meldSpot(pl, i, h.length); m.rotation.set(0, pl !== ME() ? Math.PI : 0, 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.02); }));
  },
  meshesFor(m) { return (m.kind === 'play' || m.kind === 'bury') && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    if (GAMES.pinochle.many) return this.mPlay(m);
    const G = GAMES.pinochle, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME() && !e.fromMeld) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.trickSpot(e.pl, before), 0.3, 0.05);
        mc.rotation.set(0, (Math.random() - 0.5) * 0.2, 0);
        await (e.fromMeld ? this.layMelds(e.pl) : this.layHand(e.pl));
        continue;
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        await Promise.all(G.lastTrick.cards.map(b => { const mc = this.card(b); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, this.pileSpot(e.winner, this.piled[e.winner]++), 0.3, 0.03); }));
        G.lastTrick.cards.forEach(b => this.down(this.card(b)));
        continue;
      }
      if (e.type === 'meld') { sfx.card(); await this.layMelds(e.pl); await this.layHand(e.pl); continue; }
      if (e.type === 'swap') { // the dix (the nine of trumps) goes under the stock; the old turn-up comes into the hand
        const nine = this.card(e.gave); nine.rotation.set(0, Math.PI / 2, 0); await hop(nine, this.turnSpot(), 0.3, 0.03);
        await this.layHand(e.pl); continue;
      }
      if (e.type === 'draw') {
        sfx.card();
        for (const [pl] of e.cards) await this.layHand(pl);
        G.stock.forEach((b, k) => this.card(b).position.copy(this.stockSpot(k)));
        continue;
      }
      if (e.type === 'close') { await this.layAll(); }
    }
    return res;
  },
  score() {
    const G = GAMES.pinochle, live = G.stage === 'next' || G.over ? 0 : 1;
    const trumps = asPack(['spades', 'hearts', 'diamonds', 'clubs'][G.trump]);
    return [['You', G.total[0] + live * G.score[0]], ['Scribe', G.total[1] + live * G.score[1]], `${G.variant === 'deal' ? 'one deal' : 'to 1,000'} · trumps ${trumps} · stock ${G.stock.length + (G.turnUp === null ? 0 : 1)}`];
  },
};
// Skat is played three-handed too, at the same kind of three-cornered table, but play goes to the left: West, on
// your left, sits at the side Ombre gives its West. The skat lies face down toward the far corner.
const SK_AT = [0, 2, 1]; // Skat's seat to the side of the table it sits at
// Online, the table turns so that the seat at this screen (ME()) sits at the near side.
const skAt = s => (SK_AT[s] - SK_AT[ME()] + 3) % 3;
const SKAT_P = {
  camW: 1.4,
  intro() { const G = GAMES.skat; return `You sit South; West is on your left and East on your right, and play goes to the left. ${G.who(G.dealer)} ${G.dealer ? 'deals' : 'deal'}. ` + this.prompt(); },
  prompt() { return GAMES.skat.prompt0(ME()); },
  choosePrompt() { return GAMES.skat.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.skat.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  talonSpot(k) { return V3((k % 2) * 0.004, this.y() + k * 0.0016, -0.24); },
  discardSpot(s, k) { return omSpot(skAt(s), -0.26, 0.27, this.y() + k * 0.0016); },
  pileSpot(s, k) { return omSpot(skAt(s), 0.26, 0.27, this.y() + k * 0.0016); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.skat;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0, 0]; this.dis = [0, 0, 0];
    G.skat.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.talonSpot(k)); });
    if (G.declarer >= 0) G.discards.forEach(c => { const m = this.card(c); this.down(m); m.position.copy(this.discardSpot(G.declarer, this.dis[G.declarer]++)); });
    for (let s = 0; s < 3; s++) this.layHand(s, true);
    // A resumed game: each player's taken cards go back on their pile.
    G.taken.forEach((cs, s) => cs.forEach(c => { const m = this.card(c), to = this.pileSpot(s, this.piles[s]++ / 3); m.position.copy(to); this.down(m); }));
    G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(omTrickSpot(skAt(t.seat), this.y() + 0.002 + j * 0.0005)); m.rotation.set(0, OM_YAW[skAt(t.seat)], 0); });
  },
  layHand(seat, instant) {
    const G = GAMES.skat, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = omHandSpot(skAt(seat), i, h.length, this.y());
      if (seat === ME() && G.need === 'discard' && G.toMove === ME() && G.marked.includes(c)) { to.z -= 0.035; to.y += 0.006; } // marked to lay away
      m.rotation.set(0, OM_YAW[skAt(seat)], seat === ME() ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'play' || m.kind === 'mark') && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.skat, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'mark') { if (e.seat === ME()) await this.layHand(ME()); continue; }
      if (e.type === 'game') { await Promise.all([0, 1, 2].map(s => this.layHand(s))); continue; }
      if (e.type === 'pickup') { sfx.card(); await this.layHand(e.seat); continue; }
      if (e.type === 'discard') {
        sfx.card();
        await Promise.all(e.cards.map(c => { const mc = this.card(c); this.down(mc); return hop(mc, this.discardSpot(e.seat, this.dis[e.seat]++), 0.3, 0.03); }));
        await this.layHand(e.seat);
        continue;
      }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = omTrickSpot(skAt(e.seat), this.y() + 0.002 + before * 0.0005);
        sfx.card();
        if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, OM_YAW[skAt(e.seat)] + (Math.random() - 0.5) * 0.2, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        const k = this.piles[e.winner]++, to = this.pileSpot(e.winner, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.skat, game = G.game === null ? (G.bid ? `bid ${G.bid}` : 'bidding') : asPack(G.gameName(G.game)) + (G.hand ? ' hand' : '');
    const who = G.declarer < 0 ? '' : ` · declarer: ${G.declarer === ME() ? 'you' : G.who(G.declarer)}`;
    const pts = G.declarer < 0 || G.game === 'null' ? '' : ` · ${G.taken[G.declarer].reduce((t, c) => t + ({ 0: 11, 9: 10, 12: 4, 11: 3, 10: 2 }[c % 13] || 0), 0)} taken`;
    const n = seatLabels(G, ['You', 'West', 'East']);
    return [[n[0], G.score[0]], [n[1], G.score[1]], [n[2], G.score[2]], `deal ${Math.min(G.deals + 1, G.limit)} of ${G.limit} · ${game}${who}${pts}`];
  },
};
// Primero: your four cards near you and the Scribe's across the table, face down until the show. The pot sits in
// the middle, each player's counters at their right hand, the stock on the left and the discards on the right.
// At three to six the hands sit evenly round the table (rtSeat, build-whist.js), each purse inward of its hand;
// the stock, the pot and the discards share the middle. A folded hand lies face down, pushed in a little.
const PRIMERO_P = {
  camW: 1.1,
  intro() {
    const G = GAMES.primero;
    if (G.many) return `${G.n} players, each with 30 counters. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal')}, and everyone puts a counter in the pot. ` + this.prompt();
    return `${G.dealer ? 'The Scribe deals' : 'You deal'}; both put a counter in the pot. ` + this.prompt();
  },
  many: () => GAMES.primero.many,
  prompt() { return GAMES.primero.prompt0(ME()); },
  choosePrompt() { return GAMES.primero.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.chips = chipsAgain(ex.group, this.chips, 200); this.redeal(); }, // up to six purses of thirty
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; if (this.chips) ex.group.remove(this.chips); this.chips = null; },
  y: () => GAMES.primero.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.15, 1, 1.15); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  // Online, the table is laid out from the local seat (ME()): its hand and purse are the near ones.
  handSpot(pl, i, n) {
    const G = GAMES.primero;
    if (G.many) {
      const p = rtSeat(pl, G.n), gap = p.rel === 0 ? 0.085 : 0.06, t = (i - (n - 1) / 2) * gap, r = G.folded[pl] ? 0.3 : 0.38;
      return rtAt(p, p.rel === 0 ? 0 : r, p.rel === 0 ? 0.3 : r * 0.86, t, this.y() + i * 0.0004);
    }
    const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.07 : 0.085), this.y() + i * 0.0004, far ? -0.28 : 0.3);
  },
  stockSpot: k => (GAMES.primero.many ? V3(-0.14, GAMES.primero.surface + 0.001 + k * 0.0012, -0.02) : V3(-0.44, GAMES.primero.surface + 0.001 + k * 0.0012, 0)),
  discardSpot(k) { return GAMES.primero.many ? V3(0.15, this.y() + k * 0.0012, -0.04 + k * 0.002) : V3(0.44, this.y() + k * 0.0012, -0.02 + k * 0.004); },
  purseSpot(pl) { const G = GAMES.primero, p = rtSeat(pl, G.n); return p.rel === 0 ? V3(0.26, 0, 0.31) : rtAt(p, 0.24, 0.2, -0.1, 0); }, // yours beside your hand
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  counters() {
    const G = GAMES.primero, y = G.surface + 0.001;
    if (G.many) {
      const purses = G.seatList().flatMap(s => { const p = this.purseSpot(s); return chipStacks(p.x - 0.03, p.z - 0.012, G.purse[s], s === ME() ? 0 : 1, 0.03); });
      this.chips.userData.lay([...chipStacks(-0.03, 0.06, G.pot, 4), ...purses], y); return;
    }
    this.chips.userData.lay([...chipStacks(-0.03, -0.03, G.pot, 4), ...chipStacks(0.3, 0.17, G.purse[ME()], 0), ...chipStacks(-0.38, -0.2, G.purse[1 - ME()], 1)], y);
  },
  redeal() {
    const G = GAMES.primero;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.nDis = 0;
    G.stock.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.stockSpot(k)); });
    G.discards.forEach(ds => ds.forEach(c => { const m = this.card(c); this.down(m); m.position.copy(this.discardSpot(this.nDis++)); }));
    G.hands.forEach((h, p) => this.layHand(p, true)); this.counters();
  },
  layHand(pl, instant) {
    const G = GAMES.primero, h = G.hands[pl], me = ME(), far = pl !== me, folded = G.many && G.folded[pl], open = (!far || G.shown) && !folded;
    const yaw = G.many ? rtSeat(pl, G.n).yaw : far ? Math.PI : 0;
    return Promise.all(h.map((c, i) => {
      const m = this.card(c), to = this.handSpot(pl, i, h.length);
      if (!far && G.stage === 'swap' && G.toMove === me && G.marked.includes(c)) { to.z -= 0.04; to.y += 0.006; } // marked to discard
      m.rotation.set(0, yaw, open ? 0 : Math.PI);
      if (instant) { m.position.copy(to); return null; }
      return hop(m, to, 0.22, 0.01);
    }));
  },
  meshesFor(m) { return m.kind === 'mark' && m.pl === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.primero, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'mark') { if (G.toMove === ME()) await this.layHand(ME()); continue; }
      if (e.type === 'chips') { sfx.card(); this.counters(); continue; }
      if (e.type === 'deal2') { sfx.card(); if (G.many) await Promise.all(G.hands.map((h, p) => this.layHand(p))); else { await this.layHand(G.eldest); await this.layHand(G.dealer); } continue; }
      if (e.type === 'fold') { sfx.card(); await this.layHand(e.seat); continue; }
      if (e.type === 'swap') {
        sfx.card();
        await Promise.all(e.out.map(c => { const mc = this.card(c); this.down(mc); return hop(mc, this.discardSpot(this.nDis++), 0.3, 0.03); }));
        await this.layHand(e.seat);
        continue;
      }
      if (e.type === 'show') {
        const others = G.hands.map((h, p) => p).filter(p => p !== ME() && !(G.many && G.folded[p]));
        await Promise.all(others.flatMap(p => G.hands[p].map(c => { const mc = this.card(c); return tween(0.35, k => { mc.rotation.z = Math.PI * (1 - k); }); })));
        others.forEach(p => this.layHand(p, true)); continue;
      }
      if (e.type === 'pot') { await wait(500); if (tok !== play.token) return res; this.counters(); }
    }
    return res;
  },
  scores() { const G = GAMES.primero; return G.many ? multiScores(s => G.purse[s], `pot ${G.pot} · hand ${G.handNo}${G.variant === 'ten' ? ' of 10' : ''}`) : null; },
  score() {
    const G = GAMES.primero;
    return [['You', G.purse[0]], ['Scribe', G.purse[1]], `pot ${G.pot} · hand ${G.handNo}${G.variant === 'ten' ? ' of 10' : ''} · ${G.dealer ? 'Scribe' : 'you'} dealt`];
  },
};

// Ma Diao sits four round a square lacquer table. Cards played face up are in the trick; cards thrown away lie
// face down beside them. Each player's tricks go to a pile at their right; the banker's token sits before the banker.
const MADIAO_P = {
  camW: 1.15,
  intro() { return GAMES.madiao.cutNote() + ' ' + this.prompt(); },
  prompt() { return GAMES.madiao.prompt0(ME()); },
  choosePrompt() { return GAMES.madiao.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.token = mdBankerToken(); ex.group.add(this.token); this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; if (this.token) ex.group.remove(this.token); this.token = null; },
  y: () => GAMES.madiao.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = mdCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  pileSpot(seat, k) { const a = wsYaw(seat), r = 0.27, t = 0.3; return V3(r * Math.sin(a) + t * Math.cos(a), this.y() + 0.001 + k * 0.0018, r * Math.cos(a) - t * Math.sin(a)); },
  stockSpot: k => V3(0.42, GAMES.madiao.surface + 0.001 + k * 0.0016, -0.36),
  down(m, yaw = 0.3) { m.rotation.set(0, yaw, Math.PI); },
  redeal() {
    const G = GAMES.madiao;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piles = [0, 0, 0, 0];
    G.stock.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.stockSpot(k)); });
    for (let s = 0; s < 4; s++) this.layHand(s, true);
    G.won.forEach((ws, s) => ws.forEach(w => w.cards.forEach(c => { const m = this.card(c); m.position.copy(this.pileSpot(s, this.piles[s]++ / 4)); this.down(m, wsYaw(s)); })));
    G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(this.trickAt(t, j)); m.rotation.set(0, wsYaw(t.seat), t.up ? 0 : Math.PI); });
    this.token.position.copy(mdBankerSpot(wsRel(G.banker), G.surface + 0.004));
  },
  trickAt(t, j) { const p = mdTrickSpot(wsRel(t.seat), this.y() + 0.002 + j * 0.0005); if (!t.up) { const a = wsYaw(t.seat); p.x += 0.05 * Math.cos(a); p.z -= 0.05 * Math.sin(a); } return p; },
  layHand(seat, instant) {
    const G = GAMES.madiao, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = mdHandSpot(wsRel(seat), i, h.length, this.y()); // online, laid out from the seat at this screen
      m.rotation.set(0, wsYaw(seat), seat === ME() ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'play' && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.madiao, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), t = { seat: e.seat, up: e.up }, at = this.trickAt(t, before);
        sfx.card();
        const from = mc.rotation.z, to = e.up ? 0 : Math.PI;
        if (from !== to) tween(0.3, k => { mc.rotation.z = from + (to - from) * k; });
        await hop(mc, at, 0.3, 0.05);
        mc.rotation.set(0, wsYaw(e.seat) + (Math.random() - 0.5) * 0.15, to);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(800); if (tok !== play.token) return res;
        const k = this.piles[e.winner]++, to = this.pileSpot(e.winner, k);
        const cards = G.lastTrick.cards.map(c => this.card(c));
        await Promise.all(cards.map((mc, j) => { const z0 = mc.rotation.z; tween(0.3, t => { mc.rotation.z = z0 + (Math.PI - z0) * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
        cards.forEach(mc => this.down(mc, wsYaw(e.winner)));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.madiao;
    const n = seatLabels(G, ['You', 'West', 'North', 'East']);
    return [[n[0], G.score[0]], [n[3], G.score[3]], [n[2], G.score[2]], [n[1], G.score[1]], `deal ${G.dealNo} of 4 · banker ${G.banker === ME() ? 'you' : G.who(G.banker)} · tricks ${[0, 3, 2, 1].map(s => G.tricks[s]).join('–')}`];
  },
};

// Pope Joan: the board in the middle, four hands round it, the dead hand and the turned-up trump in the far
// corner. Each card played is laid face up in front of its player; each player's counters sit at their left.
const POPEJOAN_P = {
  camW: 1.15,
  intro() { const G = GAMES.popejoan; return (G.n !== 4 ? `${G.n} players, ${G.hands[0].length} cards each; the dead hand has ${G.hands[G.n].length}. ` : '') + `${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')} and dresses the board; ${G.SUITS[G.trump]} are trumps. ${G.turnNote} ` + this.prompt(); },
  prompt() { return GAMES.popejoan.prompt0(ME()); },
  choosePrompt() { return GAMES.popejoan.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.chips = chipsAgain(ex.group, this.chips, 260); this.redeal(); }, // up to eight purses of thirty
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; if (this.chips) ex.group.remove(this.chips); this.chips = null; },
  y: () => GAMES.popejoan.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  // The dead hand and the turn-up in the far left corner (at more than four, tucked further into it).
  deadSpot: k => (GAMES.popejoan.n === 4 ? V3(-0.46, GAMES.popejoan.surface + 0.001 + k * 0.0016, -0.36) : V3(-0.47, GAMES.popejoan.surface + 0.001 + k * 0.0016, -0.4)),
  turnSpot() { return GAMES.popejoan.n === 4 ? V3(-0.38, this.y() + 0.003, -0.36) : V3(-0.47, this.y() + 0.003, -0.29); },
  seatAt: seat => rtSeat(seat, GAMES.popejoan.n),
  yaw: seat => rtYaw(seat, GAMES.popejoan.n),
  // Played cards: a short overlapping row in front of each player, between the hand and the board.
  playedSpot(seat, k) {
    const p = this.seatAt(seat), many = p.n > 4, t = (many ? -0.06 : -0.12) + k * (many ? 0.018 : 0.024);
    return rtAt(p, 0.235, 0.235, t, this.y() + 0.001 + k * 0.0004);
  },
  purseSpot(seat) {
    const p = this.seatAt(seat), G = GAMES.popejoan;
    if (p.n === 4) return rtAt(p, 0.3, 0.3, -0.36, 0);
    const half = ((G.hands[seat].length || 1) - 1) * rtGap(p, G.hands[seat].length) / 2;
    return p.rel === 0 ? rtAt(p, 0, 0.36, -half - 0.08, 0) : rtAt(p, 0.3, 0.26, -0.13, 0); // beside the near hand; inward of the others, to their right
  },
  counters() {
    const G = GAMES.popejoan, y = G.surface + 0.001, by = this.ex.group.userData.boardY;
    const purses = G.seatList().flatMap(s => { const p = this.purseSpot(s); return chipStacks(p.x - 0.03, p.z - 0.012, G.purse[s], s === ME() ? 0 : 1, 0.03).map(st => Object.assign(st, { y })); });
    const wells = G.BOX.map((b, k) => { const p = pjWell(k, 0); return { x: p.x, z: p.z, n: Math.min(G.board[b], 12), col: k % 3 + 2 }; });
    // Two layers: the purses on the cloth, the stakes on the board.
    this.chips.userData.lay(purses, y);
    if (!this.boardChips) { this.boardChips = chipSet(this.ex.group, 100); }
    this.boardChips.userData.lay(wells, by);
  },
  redeal() {
    const G = GAMES.popejoan;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    if (this.boardChips) { this.ex.group.remove(this.boardChips); this.boardChips = null; }
    this.cards = []; this.mesh = new Map(); this.nPlayed = G.purse.map(() => 0);
    G.hands[G.n].filter(c => c !== G.turnUp).forEach((c, k) => { const m = this.card(c); m.position.copy(this.deadSpot(k)); m.rotation.set(0, 0.1, Math.PI); });
    const t = this.card(G.turnUp); t.position.copy(this.turnSpot()); t.rotation.set(0, 0.2, 0);
    for (const s of G.seatList()) this.layHand(s, true);
    // A resumed deal: the played cards go back before their players.
    (G.playedBy || []).forEach(p => { const m = this.card(p.card); m.position.copy(this.playedSpot(p.seat, this.nPlayed[p.seat]++)); m.rotation.set(0, this.yaw(p.seat), 0); });
    this.counters();
  },
  layHand(seat, instant) {
    const G = GAMES.popejoan, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = rtHand(seat, G.n, i, h.length, this.y());
      m.rotation.set(0, this.yaw(seat), seat === ME() ? 0 : Math.PI);
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.18, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return m.kind === 'lead' && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.popejoan, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0;
        sfx.card();
        if (flip) tween(0.25, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.playedSpot(e.seat, this.nPlayed[e.seat]++), 0.26, 0.04);
        mc.rotation.set(0, this.yaw(e.seat), 0);
        await wait(140); if (tok !== play.token) return res;
      }
      if (e.type === 'win' || e.type === 'out') { this.counters(); await wait(350); if (tok !== play.token) return res; }
      if (e.type === 'stop') { for (const s of G.seatList()) this.layHand(s); await wait(300); }
    }
    return res;
  },
  score() {
    const G = GAMES.popejoan, pope = G.board.pope, mat = G.board.matrimony, intr = G.board.intrigue;
    const n = seatLabels(G, G.SEATS.slice(0, G.purse.length));
    return G.purse.map((x, s) => [n[s], x]).concat([`deal ${G.dealNo} of ${G.limit} · ${G.SUITS[G.trump]} trumps · Pope ${pope}, Matrimony ${mat}, Intrigue ${intr}`]);
  },
};

// Faro: you sit at the near side of the layout; the dealer, across the table, draws from the box. The bank's
// cards go on a pile on your left of the box, your winning cards on your right. Checks stand on the layout,
// coppered ones with a copper on top; the case keeper on the right shows what is still to come.
const FARO_P = {
  camW: 1.15, oneSide: true,
  intro() { const G = GAMES.faro; return (G.n > 1 ? `${G.n} punters against the bank, each with 50 checks and a colour on the layout. ` : '') + `The soda, the first card out of the box, is the ${G.cardName(G.soda)}: it counts for nothing. ` + this.prompt(); },
  // The punter this screen shows: online, its own; at one screen, whoever is betting now.
  me() { const G = GAMES.faro; return play.online ? ME() : G.stage === 'done' ? 0 : G.toMove; },
  prompt() { return GAMES.faro.prompt0(this.me()); },
  choosePrompt() { return GAMES.faro.prompt0(this.me()); },
  setup(ex) {
    ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex;
    this.chips = chipsAgain(ex.group, this.chips, 400); this.coppers = []; this.redeal();
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = [];
    (this.coppers || []).forEach(m => ex.group.remove(m)); this.coppers = [];
    if (this.chips) ex.group.remove(this.chips); this.chips = null;
    ex.group.userData.keeper.userData.show(Array(13).fill(4));
  },
  y: () => GAMES.faro.surface + 0.001,
  pileSpot(bank, k) { return V3(bank ? -0.13 : 0.13, this.y() + 0.001 + k * 0.0012, -0.3); },
  boxSpot(k) { return V3(0, this.y() + 0.004 + k * 0.0004, -0.3); },
  card(c) { const m = crCard(c); this.ex.group.add(m); this.cards.push(m); return m; },
  bets() {
    const G = GAMES.faro, y = G.surface + 0.002, stacks = [], n = G.n || 1;
    (this.coppers || []).forEach(m => this.ex.group.remove(m)); this.coppers = [];
    // Alone, your checks are blue on the layout; with others, each punter's are their own colour, side by side.
    const col = s => (n === 1 ? 2 : [1, 2, 3, 4, 6, 0][s]), dx = s => (n === 1 ? 0 : (s - (n - 1) / 2) * 0.011);
    G.seatList().forEach(s => G.bets[s].forEach((b, r) => {
      if (!b.n) return;
      const p = faLayoutSpot(r); stacks.push({ x: p.x + dx(s), z: p.z + 0.012, n: b.n, col: col(s) });
      if (b.copper) { const c = faCopper(); c.position.set(p.x + dx(s), y + b.n * CHIP_H + 0.001, p.z + 0.012); this.ex.group.add(c); this.coppers.push(c); }
    }));
    G.seatList().forEach(s => { if (G.high[s]) stacks.push({ x: FA_HIGH.x + 0.17 + (n === 1 ? 0 : s * 0.022), z: FA_HIGH.z, n: G.high[s], col: n === 1 ? 4 : col(s) }); });
    if (G.stage === 'turn') G.seatList().forEach(s => { if (G.called[s]) stacks.push({ x: -0.3 + s * 0.022, z: -0.12, n: 1, col: n === 1 ? 1 : col(s) }); });
    stacks.push(...chipStacks(0.24, 0.33, G.checks[this.me()], 0, 0.026));
    this.chips.userData.lay(stacks, y);
  },
  redeal() {
    const G = GAMES.faro;
    (this.cards || []).forEach(m => this.ex.group.remove(m)); this.cards = [];
    // The box holds what is left, face down but for the top card; the soda and the drawn cards lie beside it.
    this.boxed = G.box.slice().reverse().map((c, k) => { const m = this.card(c); m.position.copy(this.boxSpot(k)); m.rotation.set(0, 0, k === G.box.length - 1 ? 0 : Math.PI); return m; });
    this.nPile = [0, 0];
    const drawn = G.out.slice(1); // after the soda, in pairs: the bank's card then yours
    const soda = this.card(G.soda); soda.position.copy(V3(-0.27, this.y() + 0.001, -0.3)); soda.rotation.set(0, 0.15, Math.PI);
    drawn.forEach((c, i) => { const m = this.card(c); m.position.copy(this.pileSpot(i % 2 === 0, this.nPile[i % 2]++)); });
    this.ex.group.userData.keeper.userData.show(G.left);
    this.bets();
  },
  meshesFor(m) { return m.kind === 'bet' ? [this.ex.group.userData.layout[m.rank]] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.faro, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'bets') { sfx.card(); this.bets(); continue; }
      if (e.type === 'draw' || e.type === 'hock') {
        const cs = e.type === 'draw' ? [[e.lose, true], [e.win, false]] : [[e.card, null]];
        for (const [c, bank] of cs) {
          const mc = this.boxed.pop(); if (!mc) continue;
          sfx.card();
          if (mc.rotation.z !== 0) mc.rotation.z = 0;
          const to = bank === null ? V3(0, this.y() + 0.04, -0.2) : this.pileSpot(bank, this.nPile[bank ? 0 : 1]++);
          await hop(mc, to, 0.32, 0.06);
          // The next card in the box shows face up.
          const top = this.boxed[this.boxed.length - 1]; if (top) tween(0.2, k => { top.rotation.z = Math.PI * (1 - k); });
          await wait(250); if (tok !== play.token) return res;
        }
        this.ex.group.userData.keeper.userData.show(G.left);
        continue;
      }
      if (e.type === 'win' || e.type === 'lose') { await wait(200); if (tok !== play.token) return res; this.bets(); }
    }
    this.bets();
    return res;
  },
  scores() { const G = GAMES.faro; return G.n > 1 ? multiScores(s => G.checks[s] + G.staked(s), `checks, bets included · turn ${G.turnNo} of 25`) : null; },
  score() {
    const G = GAMES.faro;
    return [['Checks', G.checks[0]], ['On the layout', G.staked(0)], `turn ${G.turnNo} of 25 · won ${G.won[0]}, lost ${G.lost[0]}`];
  },
};
// Écarté: your five cards near you and the Scribe's across the table, the talon on the left with the turned-up
// trump beside it, and the discards on the right. Tricks go to the winner's side.
const ECARTE_P = {
  camW: 1.05,
  intro() { const G = GAMES.ecarte; return `${G.dealer ? 'The Scribe deals' : 'You deal'}; the ${G.cardName(G.turnUp)} is turned up. ${G.dealNote} ` + this.prompt(); },
  prompt() { return GAMES.ecarte.prompt0(ME()); },
  choosePrompt() { return GAMES.ecarte.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.ecarte.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.2, 1, 1.2); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  handSpot(pl, i, n) { return V3((i - (n - 1) / 2) * (pl === ME() ? 0.092 : 0.072), this.y() + i * 0.0004, pl ? -0.28 : 0.3); },
  talonSpot: k => V3(-0.42, GAMES.ecarte.surface + 0.001 + k * 0.0012, 0),
  discardSpot(k) { return V3(0.44, this.y() + k * 0.0012, -0.02 + k * 0.003); },
  pileSpot(pl, k) { return V3(0.22 + k * 0.012, this.y() + 0.001 + k * 0.0016, pl ? -0.13 : 0.13); },
  trickSpot(pl) { return V3(0.02, this.y() + 0.002, pl ? -0.06 : 0.06); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.ecarte;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.nDis = 0; this.piles = [0, 0];
    G.stock.forEach((c, k) => { const m = this.card(c); this.down(m); m.position.copy(this.talonSpot(k)); });
    const up = this.card(G.turnUp); up.position.copy(V3(-0.3, this.y() + 0.001, 0)); up.rotation.set(0, 0.15, 0);
    [0, 1].forEach(p => G.discards[p].forEach(c => { const m = this.card(c); this.down(m); m.position.copy(this.discardSpot(this.nDis++)); }));
    const done = G.played.slice(0, G.played.length - G.trick.length);
    let won = [0, 0]; for (let t = 0; t * 2 < done.length; t++) { const w = won[0] < G.tricks[0] ? 0 : 1; won[w]++; done.slice(t * 2, t * 2 + 2).forEach(c => { const m = this.card(c); m.position.copy(this.pileSpot(w, this.piles[w])); this.down(m); }); this.piles[w]++; }
    G.trick.forEach(t => { const m = this.card(t.card); m.position.copy(this.trickSpot(t.seat)); m.rotation.set(0, 0, 0); });
    this.layHand(0, true); this.layHand(1, true);
  },
  layHand(pl, instant) {
    const G = GAMES.ecarte, h = G.hands[pl];
    return Promise.all(h.map((c, i) => {
      const m = this.card(c), to = this.handSpot(pl, i, h.length);
      if (pl === ME() && G.stage === 'exchange' && G.toMove === pl && G.marked.includes(c)) { to.z += pl ? 0.045 : -0.045; to.y += 0.006; }
      m.rotation.set(0, pl ? Math.PI : 0, pl === ME() ? 0 : Math.PI); // your own hand face up, from either seat
      if (instant) { m.position.copy(to); return null; }
      return hop(m, to, 0.22, 0.01);
    }));
  },
  meshesFor(m) { return (m.kind === 'card' || m.kind === 'mark') && m.pl === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.ecarte, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'mark') { if (G.toMove === ME()) await this.layHand(ME()); continue; }
      if (e.type === 'exchange') {
        sfx.card();
        await Promise.all(e.out.map(c => { const mc = this.card(c); this.down(mc); return hop(mc, this.discardSpot(this.nDis++), 0.3, 0.03); }));
        await this.layHand(e.seat);
        continue;
      }
      if (e.type === 'king') {
        if (!G.hands[e.seat].includes(G.trump * 13 + 12)) continue; // online, the other player's king stays a back here: the note says it
        const k = this.card(G.trump * 13 + 12); await hop(k, k.position.clone().add(V3(0, 0.03, e.seat ? 0.04 : -0.04)), 0.3, 0.02); if (e.seat !== ME()) { tween(0.3, t => { k.rotation.z = Math.PI * (1 - t); }); await wait(900); tween(0.3, t => { k.rotation.z = Math.PI * t; }); } await this.layHand(e.seat); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card); sfx.card();
        if (mc.rotation.z !== 0) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.trickSpot(e.seat), 0.3, 0.05); mc.rotation.set(0, (Math.random() - 0.5) * 0.15, 0);
        await this.layHand(e.seat);
      }
      if (e.type === 'trick') {
        await wait(650); if (tok !== play.token) return res;
        const k = this.piles[e.winner]++;
        await Promise.all(G.lastTrick.cards.map((c, j) => { const mc = this.card(c); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, this.pileSpot(e.winner, k).add(V3(0, j * 0.0004, 0)), 0.32, 0.03); }));
        G.lastTrick.cards.forEach(c => this.down(this.card(c)));
      }
    }
    return res;
  },
  score() {
    const G = GAMES.ecarte, T = G.SUITS[G.trump];
    return [['You', G.score[0]], ['Scribe', G.score[1]], `to 5 · ${T} trumps · tricks ${G.tricks[0]}–${G.tricks[1]}${G.vulnerable >= 0 ? ` · ${G.vulnerable ? 'the Scribe' : 'you'} at risk` : ''}`];
  },
};

// Gin Rummy: your hand near you, sorted melds first then deadwood, the Scribe's across the table, and the stock
// and discard pile between. At a knock both hands are laid out face up, melds apart from deadwood.
const GIN_P = {
  camW: 1.15,
  intro() { const G = GAMES.gin; return `${G.dealer ? 'The Scribe deals' : 'You deal'}. ` + this.prompt(); },
  prompt() { return GAMES.gin.prompt0(ME()); },
  choosePrompt() { return GAMES.gin.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.gin.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); m.scale.set(1.1, 1, 1.1); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
  stockSpot: k => V3(-0.1, GAMES.gin.surface + 0.001 + k * 0.0012, -0.02),
  pileSpot(k) { return V3(0.1, this.y() + k * 0.0009, -0.02); },
  // Your hand in the order the best melds suggest: each meld together, then the deadwood, with gaps between.
  order(p) {
    const G = GAMES.gin, h = G.hands[p], b = G.best(h), groups = b.melds.map(m => m.slice().sort((x, y) => x - y)), dead = b.deadwood.slice().sort((x, y) => (x % 13) - (y % 13) || x - y);
    groups.push(dead); return groups.filter(g => g.length);
  },
  layHand(p, instant) {
    const G = GAMES.gin, me = ME(), open = p === me || (G.stage === 'next' && G.show), jobs = [];
    const groups = open ? this.order(p) : [G.hands[p].slice()], gap = 0.025, w = p === me ? 0.062 : 0.05;
    const n = groups.reduce((t, g) => t + g.length, 0), total = (n - 1) * w + (groups.length - 1) * gap;
    let x = -total / 2, i = 0;
    for (const g of groups) {
      for (const c of g) {
        const m = this.card(c), to = V3(x, this.y() + i * 0.0004, p ? -0.3 : 0.32);
        if (p === me && G.taken === c) to.z += p ? 0.02 : -0.02; // the card just taken
        m.rotation.set(0, p ? Math.PI : 0, open ? 0 : Math.PI);
        if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
        x += w; i++;
      }
      x += gap;
    }
    return Promise.all(jobs);
  },
  redeal() {
    const G = GAMES.gin;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map();
    G.stock.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, 0, Math.PI); m.position.copy(this.stockSpot(k)); });
    G.pile.forEach((c, k) => { const m = this.card(c); m.rotation.set(0, (k % 3 - 1) * 0.05, 0); m.position.copy(this.pileSpot(k)); });
    this.layHand(0, true); this.layHand(1, true);
  },
  meshesFor(m) {
    const G = GAMES.gin;
    if (m.pl !== ME()) return [];
    if (m.kind === 'draw') return [this.mesh.get(G.stock[G.stock.length - 1])];
    if (m.kind === 'take') return [this.mesh.get(G.pile[G.pile.length - 1])];
    if (m.kind === 'discard' || m.kind === 'knock') return [this.mesh.get(m.card)];
    return [];
  },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.gin, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'draw') {
        const mc = this.card(e.card); sfx.card();
        if (e.seat === ME() && !e.fromPile) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        if (e.seat !== ME() && e.fromPile) tween(0.3, k => { mc.rotation.z = Math.PI * k; });
        await this.layHand(e.seat);
        continue;
      }
      if (e.type === 'discard') {
        const mc = this.card(e.card); sfx.card();
        if (e.seat !== ME()) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.pileSpot(G.pile.length - 1), 0.3, 0.04); mc.rotation.set(0, (Math.random() - 0.5) * 0.12, 0);
        await this.layHand(e.seat);
        continue;
      }
      if (e.type === 'knock') { const mc = this.card(e.card); sfx.card(); mc.rotation.set(0, 0.3, Math.PI); await hop(mc, this.pileSpot(G.pile.length).add(V3(0.05, 0, 0.02)), 0.3, 0.04); continue; }
      if (e.type === 'show') { await Promise.all([this.layHand(0), this.layHand(1)]); }
    }
    return res;
  },
  score() {
    const G = GAMES.gin, d = G.best(G.hands[ME()]).dead;
    return [['You', G.score[0]], ['Scribe', G.score[1]], `to ${G.limit} · hand ${G.handNo} · your deadwood ${d} · stock ${G.stock.length}`];
  },
};

// Spades and Bridge: four hands round a whist table, each side's tricks in a pile on the right.
function fourHandsPresenter(id, opts) {
  return Object.assign({
    camW: 1.25,
    prompt() { return GAMES[id].prompt0(ME()); },
    choosePrompt() { return GAMES[id].prompt0(ME()); },
    setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
    leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
    y: () => GAMES[id].surface + 0.001,
    card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } return m; },
    pileSpot(side, k) { return V3(0.22 + (k % 7) * 0.016, this.y() + 0.001 + k * 0.0018, side !== (ME() & 1) ? -0.25 : 0.25); },
    faceUp(seat) { return seat === ME(); },
    handSpot(seat, i, n) { return wsHandSpot(seat, i, n, this.y()); },
    handYaw(seat) { return wsYaw(seat); },
    redeal() {
      const G = GAMES[id];
      (this.cards || []).forEach(m => this.ex.group.remove(m));
      this.cards = []; this.mesh = new Map(); this.piles = [0, 0];
      for (let s = 0; s < 4; s++) this.layHand(s, true);
      const done = G.played.slice(0, G.played.length - G.trick.length);
      const taken = this.sideTricks(G); let won = [0, 0];
      for (let t = 0; t * 4 < done.length; t++) { const side = won[0] < taken[0] ? 0 : 1; won[side]++; const k = this.piles[side]++, to = this.pileSpot(side, k); done.slice(t * 4, t * 4 + 4).forEach((c, j) => { const m = this.card(c); m.position.set(to.x, to.y + j * 0.0004, to.z); m.rotation.set(0, Math.PI / 2, Math.PI); }); }
      G.trick.forEach((t, j) => { const m = this.card(t.card); m.position.copy(wsTrickSpot(t.seat, this.y() + 0.002 + j * 0.0005)); m.rotation.set(0, wsYaw(t.seat), 0); });
    },
    layHand(seat, instant) {
      const G = GAMES[id], h = G.hands[seat], jobs = [];
      h.forEach((c, i) => {
        const m = this.card(c), to = this.handSpot(seat, i, h.length);
        m.rotation.set(0, this.handYaw(seat), this.faceUp(seat) ? 0 : Math.PI);
        if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.2, 0.008));
      });
      return Promise.all(jobs);
    },
    meshesFor(m) { return m.kind === 'play' && m.pl === ME() ? [this.mesh.get(m.card)] : []; },
    ringFor: () => null,
    fromFor: () => null,
    async play(m) {
      const G = GAMES[id], tok = play.token, before = G.trick.length;
      const res = G.apply(m);
      for (const e of res.events || []) {
        if (tok !== play.token) return res;
        if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
        if (e.type === 'contract' || e.type === 'dummy') { sfx.card(); await Promise.all([0, 1, 2, 3].map(s => this.layHand(s))); continue; }
        if (e.type === 'play') {
          const mc = this.card(e.card), flip = mc.rotation.z !== 0, at = wsTrickSpot(e.seat, this.y() + 0.002 + before * 0.0005);
          sfx.card();
          if (flip) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
          await hop(mc, at, 0.3, 0.05);
          mc.rotation.set(0, wsYaw(e.seat) + (Math.random() - 0.5) * 0.2, 0);
          await this.layHand(e.seat);
        }
        if (e.type === 'trick') {
          await wait(700); if (tok !== play.token) return res;
          const side = e.winner & 1, k = this.piles[side]++, to = this.pileSpot(side, k);
          const cards = G.lastTrick.cards.map(c => this.card(c));
          await Promise.all(cards.map((mc, j) => { tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, V3(to.x, to.y + j * 0.0004, to.z), 0.35, 0.03); }));
          cards.forEach(mc => { mc.rotation.set(0, Math.PI / 2 + (k % 2) * 0.08, Math.PI); });
        }
      }
      return res;
    },
  }, opts);
}
const SPADES_P = fourHandsPresenter('spades', {
  intro() { const G = GAMES.spades; return `You sit South with North, your partner. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}. ` + this.prompt(); },
  sideTricks: G => [G.taken[0] + G.taken[2], G.taken[1] + G.taken[3]],
  score() {
    const G = GAMES.spades, b = s => (G.bids[s] === null ? '–' : G.bids[s] === 0 ? 'nil' : G.bids[s]);
    const [l0, l1] = sideLabels(G, ['You and North', 'West and East']);
    return [[l0, G.score[0]], [l1, G.score[1]], `to ${G.limit} · bids ${b(0)}+${b(2)} v ${b(1)}+${b(3)} · tricks ${G.taken[0] + G.taken[2]}–${G.taken[1] + G.taken[3]} · bags ${G.bags[0]}–${G.bags[1]}`];
  },
});
const BRIDGE_P = fourHandsPresenter('bridge', {
  intro() { const G = GAMES.bridge; return `You sit South, with North as your partner. ${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}. ` + this.prompt(); },
  sideTricks: G => G.tricks,
  // Face up: your own hand; North's whenever your side has the contract (against the Scribe, who lets you see the
  // dummy you play from the start; online, the dummy shows when the first card is led, as at a real table); the
  // dummy once the first card is led; and every hand at the end of a deal.
  faceUp(seat) { const G = GAMES.bridge; return seat === ME() || (!G.people && G.need === 'play' && G.declarer >= 0 && (G.declarer & 1) === 0 && seat === 2) || (G.dummyShown && seat === G.dummy) || (G.need === 'next' && G.nTricks === 13); },
  handSpot(seat, i, n) { const G = GAMES.bridge; return G.dummyShown && seat === G.dummy && seat !== ME() ? bridgeDummySpot(seat, i, n, this.y()) : wsHandSpot(seat, i, n, this.y()); },
  handYaw(seat) { return wsRel(seat) === 2 && this.faceUp(seat) ? wsYaw(ME()) : wsYaw(seat); },
  score() {
    const G = GAMES.bridge, f = n => n.toLocaleString('en-GB');
    const c = G.contract ? `${G.bidName(G.contract.bid)}${G.doubled === 2 ? 'XX' : G.doubled === 1 ? 'X' : ''} by ${G.declarer === ME() ? 'you' : G.who(G.declarer)}` : 'the auction';
    const v = G.variant === 'chicago' ? `deal ${G.dealNo} of 4` : `games ${G.games[0]}–${G.games[1]}`;
    const [l0, l1] = sideLabels(G, ['You and North', 'West and East']);
    return [[l0, f(G.total[0])], [l1, f(G.total[1])], `${v} · ${c} · tricks ${G.tricks[0]}–${G.tricks[1]}`];
  },
});
// Nain Jaune: the board in the middle, the hands round it, the talon face down in the far corner. Each card
// played is laid face up in a row in front of its player; each player's counters sit beside them.
const NAINJAUNE_P = {
  camW: 1.15,
  intro() { const G = GAMES.nainjaune; return `${G.n !== 4 ? `${G.n} players, ${G.hands[0].length} cards each, and a talon of ${G.talon.length}. ` : ''}${G.who(G.dealer)} ${G.v(G.dealer, 'deal', 'deals')}; everyone stakes on the board. ` + this.prompt(); },
  prompt() { return GAMES.nainjaune.prompt0(ME()); },
  choosePrompt() { return GAMES.nainjaune.prompt0(ME()); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.chips = chipsAgain(ex.group, this.chips, 400); this.redeal(); }, // up to eight purses
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = [];
    for (const k of ['chips', 'boardChips']) { if (this[k]) ex.group.remove(this[k]); this[k] = null; }
  },
  y: () => GAMES.nainjaune.surface + 0.001,
  card(c) { let m = this.mesh.get(c); if (!m) { m = crCard(c); this.ex.group.add(m); this.cards.push(m); this.mesh.set(c, m); } m.visible = true; return m; },
  talonSpot: k => V3(-0.47, GAMES.nainjaune.surface + 0.001 + k * 0.0016, GAMES.nainjaune.n === 4 ? -0.36 : -0.4),
  seatAt: seat => rtSeat(seat, GAMES.nainjaune.n),
  yaw: seat => rtYaw(seat, GAMES.nainjaune.n),
  // Played cards: an overlapping row in front of each player, between the hand and the board (two rows when long).
  playedSpot(seat, k) {
    const p = this.seatAt(seat), many = p.n > 4, row = k >= 9 ? 1 : 0, i = k % 9;
    const t = (many ? -0.07 : -0.1) + i * (many ? 0.016 : 0.022);
    return rtAt(p, 0.205 + row * 0.04, 0.205 + row * 0.04, t, this.y() + 0.001 + k * 0.0004);
  },
  purseSpot(seat) {
    const p = this.seatAt(seat), G = GAMES.nainjaune;
    if (p.n === 4) return rtAt(p, 0.3, 0.3, -0.36, 0);
    const half = ((G.hands[seat].length || 1) - 1) * rtGap(p, G.hands[seat].length) / 2;
    return p.rel === 0 ? rtAt(p, 0, 0.36, -half - 0.08, 0) : rtAt(p, 0.3, 0.26, -0.13, 0);
  },
  counters() {
    const G = GAMES.nainjaune, y = G.surface + 0.001, by = this.ex.group.userData.boardY;
    // A purse of 120 shows as up to five stacks of ten: one counter on the cloth for every three in the purse.
    const purses = G.seatList().flatMap(s => { const p = this.purseSpot(s); return chipStacks(p.x - 0.03, p.z - 0.012, Math.ceil(G.purse[s] / 3), s === ME() ? 0 : 1, 0.03).map(st => Object.assign(st, { y })); });
    const wells = G.BOX.map((b, k) => { const p = njWell(k, 0); return { x: p.x, z: p.z, n: Math.min(G.board[b], 16), col: k % 3 + 2 }; });
    this.chips.userData.lay(purses, y);
    if (!this.boardChips) this.boardChips = chipSet(this.ex.group, 100);
    this.boardChips.userData.lay(wells, by);
  },
  redeal() {
    const G = GAMES.nainjaune;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    if (this.boardChips) { this.ex.group.remove(this.boardChips); this.boardChips = null; }
    this.cards = []; this.mesh = new Map(); this.nPlayed = G.purse.map(() => 0);
    (G.talon || []).forEach((c, k) => { const m = this.card(c); m.position.copy(this.talonSpot(k)); m.rotation.set(0, 0.1, Math.PI); });
    for (const s of G.seatList()) this.layHand(s, true);
    (G.playedBy || []).forEach(p => { const m = this.card(p.card); m.position.copy(this.playedSpot(p.seat, this.nPlayed[p.seat]++)); m.rotation.set(0, this.yaw(p.seat), 0); });
    this.counters();
  },
  layHand(seat, instant) {
    const G = GAMES.nainjaune, h = G.hands[seat], jobs = [];
    h.forEach((c, i) => {
      const m = this.card(c), to = rtHand(seat, G.n, i, h.length, this.y());
      m.rotation.set(0, this.yaw(seat), seat === ME() || G.need === 'next' ? 0 : Math.PI); // the hands left are shown to be counted
      if (instant) m.position.copy(to); else jobs.push(hop(m, to, 0.18, 0.008));
    });
    return Promise.all(jobs);
  },
  meshesFor(m) { return (m.kind === 'lead' || m.kind === 'follow') && m.seat === ME() ? [this.mesh.get(m.card)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.nainjaune, tok = play.token;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); sfx.card(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.card), flip = mc.rotation.z !== 0;
        sfx.card();
        if (flip) tween(0.25, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.playedSpot(e.seat, this.nPlayed[e.seat]++), 0.26, 0.04);
        mc.rotation.set(0, this.yaw(e.seat), 0);
        this.layHand(e.seat);
        await wait(120); if (tok !== play.token) return res;
      }
      if (e.type === 'out') for (const s of G.seatList()) this.layHand(s);
      if (e.type === 'win' || e.type === 'out' || e.type === 'bete') { this.counters(); await wait(350); if (tok !== play.token) return res; }
      if (e.type === 'stop' || e.type === 'pass') await wait(200);
    }
    return res;
  },
  score() {
    const G = GAMES.nainjaune, n = seatLabels(G, G.SEATS.slice(0, G.purse.length));
    return G.purse.map((x, s) => [n[s], x]).concat([`deal ${G.dealNo} of ${G.limit} · Dwarf ${G.board.dwarf}, King ${G.board.king}, Queen ${G.board.queen}, Jack ${G.board.jack}, Ten ${G.board.ten}`]);
  },
};
// Bell and Hammer: the cards along the far side, each with a counter of its owner's colour on it once sold; the
// pot in the bowl; each player's counters in front of their seat; the eight dice thrown in the middle.
const BELLHAMMER_P = {
  camW: 1.05,
  intro() { const G = GAMES.bellhammer; return G.stage === 'auction' ? `Everyone has put 4 counters into the pot. The five cards are auctioned one by one, ${G.CARD_NAME[G.order[0]]} first. ` + this.prompt() : this.prompt(); },
  prompt() { return GAMES.bellhammer.prompt0(); },
  choosePrompt() { return GAMES.bellhammer.prompt0(); },
  setup(ex) {
    const G = GAMES.bellhammer;
    ex.group.userData.display.forEach(m => { m.visible = false; });
    this.ex = ex;
    if (!this.dice || this.dice[0].parent !== ex.group) { this.dice = BH_MARKS.map(mk => { const d = bhDie(mk); ex.group.add(d); return d; }); }
    this.dice.forEach((d, k) => { d.visible = true; this.restDie(d, k, G.last ? G.last.faces[k] : 0); });
    this.chips = chipsAgain(ex.group, this.chips, 480);
    this.owners = chipsAgain(ex.group, this.owners, 10);
    this.lay();
  },
  leave(ex) {
    ex.group.userData.display.forEach(m => { m.visible = true; });
    (this.dice || []).forEach(d => { d.visible = false; });
    for (const k of ['chips', 'owners']) { if (this[k]) ex.group.remove(this[k]); this[k] = null; }
  },
  y: () => GAMES.bellhammer.surface,
  // Where die k comes to rest: two rows in the middle of the table; up shows its mark, otherwise a blank face.
  dieSpot(k) { return V3(-0.1 + (k % 4) * 0.055, this.y() + BH_DIE / 2, 0.08 + ((k / 4) | 0) * 0.06); },
  restDie(d, k, up) { d.position.copy(this.dieSpot(k)); d.rotation.set(up ? 0 : Math.PI / 2, k * 0.7, 0); },
  // Each purse in front of its seat, clockwise from yours (on your left first); the far side is kept for the cards,
  // so a seat across the table keeps its purse in a far corner.
  PURSES: { 2: [[0, 0.33], [0.44, -0.33]], 3: [[0, 0.33], [-0.45, 0], [0.45, 0]], 4: [[0, 0.33], [-0.45, 0], [-0.44, -0.33], [0.45, 0]],
    5: [[0, 0.33], [-0.45, 0.12], [-0.44, -0.33], [0.44, -0.33], [0.45, 0.12]], 6: [[0, 0.33], [-0.45, 0.2], [-0.45, -0.08], [0.44, -0.33], [0.45, -0.08], [0.45, 0.2]] },
  purseSpot(seat) { const G = GAMES.bellhammer, rel = (seat - ME() + G.n) % G.n, [x, z] = this.PURSES[G.n][rel]; return V3(x, 0, z); },
  lay() {
    const G = GAMES.bellhammer, y = this.y(), stacks = [];
    // Each purse in stacks of ten; the pot in the bowl, a little higher.
    for (const s of G.seatList()) { const p = this.purseSpot(s); stacks.push(...chipStacks(p.x - 0.045, p.z - 0.015, G.purse[s], BH_CHIP[s], 0.03)); }
    this.chips.userData.lay(stacks, y);
    if (!this.potChips || this.potChips.parent !== this.ex.group) this.potChips = chipSet(this.ex.group, 260);
    const bowl = this.ex.group.userData.bowl, pot = [];
    for (let n = G.pot, k = 0; n > 0; k++) { const a = k * 2.4, r = k ? 0.028 + (k % 2) * 0.016 : 0; pot.push({ x: bowl.position.x + Math.cos(a) * r, z: bowl.position.z + Math.sin(a) * r, n: Math.min(10, n), col: 4 }); n -= 10; }
    this.potChips.userData.lay(pot, y + 0.008);
    // A counter of the owner's colour on each card sold.
    this.owners.userData.lay(G.CARDS.filter(c => G.owner[c] >= 0).map(c => { const at = bhCardSpot(c); return { x: at.x + BH_CARD_W / 2 - 0.018, z: at.z + BH_CARD_H / 2 - 0.018, n: 1, col: BH_CHIP[G.owner[c]] }; }), y + 0.002);
  },
  async gavel() {
    const g = this.ex.group.userData.gavel; if (!g) return;
    await tween(0.12, t => { g.rotation.z = -0.5 * t; }); sfx.card && sfx.card(); await tween(0.12, t => { g.rotation.z = -0.5 * (1 - t); });
  },
  async throwDice(faces) {
    const y = this.y();
    sfx.roll(GAMES.bellhammer);
    await Promise.all(this.dice.map((d, k) => {
      const to = this.dieSpot(k).add(V3((Math.random() - 0.5) * 0.02, 0, (Math.random() - 0.5) * 0.02)), from = V3(0.25, y + 0.08, 0.3), spin = Math.random() * TAU;
      const rx = faces[k] ? 0 : Math.PI / 2;
      return tween(0.6 + k * 0.03, t => {
        d.position.lerpVectors(from, to, t); d.position.y = to.y + Math.sin(t * Math.PI) * 0.07 * (1 - t);
        d.rotation.set(rx + (1 - t) * 9, spin * t + k * 0.7, (1 - t) * 5);
      });
    }));
    this.dice.forEach((d, k) => { d.rotation.set(faces[k] ? 0 : Math.PI / 2, d.rotation.y, 0); });
  },
  meshesFor: () => [],
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.bellhammer, tok = play.token;
    if (m.kind === 'throw' && m.faces) await this.throwDice(m.faces);
    if (tok !== play.token) return { note: '' };
    const res = G.apply(m);
    for (const e of res.events || []) if (e.type === 'sold') { await this.gavel(); if (tok !== play.token) return res; }
    this.lay();
    return res;
  },
  score() { const G = GAMES.bellhammer; return [['You', G.purse[0]], ['Scribe', G.purse[1]], `counters · pot ${G.pot}${G.innOpen ? ' · the Inn is open' : ''}`]; },
  scores() { const G = GAMES.bellhammer; return multiScores(s => G.purse[s], `counters · pot ${G.pot}${G.innOpen ? ' · the Inn is open' : ''}`); },
};
// Bézique: two packs on one table. Each hand of eight, the melds laid face up in front of it, the stock with the
// trump card turned across it at the side, the trick in the middle and each player's tricks in a pile on the right.
const BEZIQUE_P = {
  camW: 1.25, camElev: 62,
  intro() { const G = GAMES.bezique; return (G.toMove === 0 ? 'The Scribe deals. You lead. ' : 'You deal. ') + (G.dixNote ? G.dixNote + ' ' : '') + this.prompt(); },
  prompt() { return GAMES.bezique.prompt0(); },
  choosePrompt() { return GAMES.bezique.prompt0(); },
  setup(ex) { ex.group.userData.display.forEach(m => { m.visible = false; }); this.ex = ex; this.redeal(); },
  leave(ex) { ex.group.userData.display.forEach(m => { m.visible = true; }); (this.cards || []).forEach(m => ex.group.remove(m)); this.cards = []; },
  y: () => GAMES.bezique.surface + 0.001,
  // A back (online, a card this seat may not see) stays a back: its number is not a card's.
  card(b) { let m = this.mesh.get(b); if (!m) { m = crCard(b < 0 ? b : GAMES.bezique.face(b), b); this.ex.group.add(m); this.cards.push(m); this.mesh.set(b, m); } return m; },
  // Online, the table is laid out from the local seat (ME()): its hand and melds are the near ones.
  handSpot(pl, i, n) { const far = pl !== ME(); return V3((i - (n - 1) / 2) * (far ? 0.045 : 0.066), this.y() + i * 0.0004, far ? -0.31 : 0.31); },
  meldSpot(pl, i, n) { return V3((i - (n - 1) / 2) * 0.058 + 0.02, this.y() + i * 0.0004, pl !== ME() ? -0.17 : 0.17); },
  stockSpot: k => V3(-0.52, GAMES.bezique.surface + 0.001 + k * 0.0012, -0.02),
  turnSpot() { return V3(-0.47, this.y() - 0.0005, 0.02); },
  pileSpot(pl, k) { return V3(0.5, this.y() + k * 0.0012, pl !== ME() ? -0.08 : 0.08); },
  down(m) { m.rotation.set(0, Math.PI / 2, Math.PI); },
  redeal() {
    const G = GAMES.bezique;
    (this.cards || []).forEach(m => this.ex.group.remove(m));
    this.cards = []; this.mesh = new Map(); this.piled = [0, 0];
    G.stock.forEach((b, k) => { const m = this.card(b); this.down(m); m.position.copy(this.stockSpot(k)); });
    this.layTurnUp();
    for (const pl of [0, 1]) G.won[pl].forEach(b => { const m = this.card(b); this.down(m); m.position.copy(this.pileSpot(pl, this.piled[pl]++)); });
    G.trick.forEach((t, j) => { const m = this.card(t.c); m.rotation.set(0, 0, 0); m.position.copy(this.trickSpot(t.pl, j)); });
    this.layAll(true);
  },
  layTurnUp() {
    const G = GAMES.bezique; if (G.turnUp === null) return;
    const m = this.card(G.turnUp); m.rotation.set(0, Math.PI / 2, 0); m.position.copy(this.turnSpot());
  },
  trickSpot(pl, j) { return V3(j ? 0.04 : -0.04, this.y() + 0.003 + j * 0.0006, pl !== ME() ? -0.04 : 0.06); },
  layAll(instant) { return Promise.all([this.layHand(0, instant), this.layHand(1, instant), this.layMelds(0, instant), this.layMelds(1, instant)]); },
  layHand(pl, instant) {
    const G = GAMES.bezique, h = G.hands[pl];
    return Promise.all(h.map((b, i) => { const m = this.card(b), to = this.handSpot(pl, i, h.length), far = pl !== ME(); m.rotation.set(0, far ? Math.PI : 0, far ? Math.PI : 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.22, 0.008); }));
  },
  layMelds(pl, instant) {
    const G = GAMES.bezique, h = G.melds[pl];
    return Promise.all(h.map((b, i) => { const m = this.card(b), to = this.meldSpot(pl, i, h.length); m.rotation.set(0, pl !== ME() ? Math.PI : 0, 0); if (instant) { m.position.copy(to); return null; } return hop(m, to, 0.25, 0.02); }));
  },
  meshesFor(m) { return m.kind === 'play' && m.pl === ME() ? [this.mesh.get(m.c)] : []; },
  ringFor: () => null,
  fromFor: () => null,
  async play(m) {
    const G = GAMES.bezique, tok = play.token, before = G.trick.length;
    const res = G.apply(m);
    for (const e of res.events || []) {
      if (tok !== play.token) return res;
      if (e.type === 'deal') { this.redeal(); continue; }
      if (e.type === 'play') {
        const mc = this.card(e.c); sfx.card();
        if (e.pl !== ME() && !e.fromMeld) tween(0.3, k => { mc.rotation.z = Math.PI * (1 - k); });
        await hop(mc, this.trickSpot(e.pl, before), 0.3, 0.05);
        mc.rotation.set(0, (Math.random() - 0.5) * 0.2, 0);
        await (e.fromMeld ? this.layMelds(e.pl) : this.layHand(e.pl));
        continue;
      }
      if (e.type === 'trick') {
        await wait(700); if (tok !== play.token) return res;
        await Promise.all(G.lastTrick.cards.map(b => { const mc = this.card(b); tween(0.3, t => { mc.rotation.z = Math.PI * t; }); return hop(mc, this.pileSpot(e.winner, this.piled[e.winner]++), 0.3, 0.03); }));
        G.lastTrick.cards.forEach(b => this.down(this.card(b)));
        continue;
      }
      if (e.type === 'meld') { sfx.card(); await this.layMelds(e.pl); await this.layHand(e.pl); continue; }
      if (e.type === 'swap') { // the seven of trumps goes under the stock; the old turn-up comes into the hand
        const seven = this.card(e.gave); seven.rotation.set(0, Math.PI / 2, 0); await hop(seven, this.turnSpot(), 0.3, 0.03);
        await this.layHand(e.pl); continue;
      }
      if (e.type === 'draw') {
        sfx.card();
        for (const [pl] of e.cards) await this.layHand(pl);
        G.stock.forEach((b, k) => this.card(b).position.copy(this.stockSpot(k)));
        continue;
      }
      if (e.type === 'close') { await this.layAll(); }
    }
    return res;
  },
  score() {
    const G = GAMES.bezique, live = G.stage === 'next' || G.over ? 0 : 1;
    const trumps = asPack(['spades', 'hearts', 'diamonds', 'clubs'][G.trump]);
    return [['You', G.total[0] + live * G.score[0]], ['Scribe', G.total[1] + live * G.score[1]], `${G.variant === 'deal' ? 'one deal' : 'to 1,000'} · trumps ${trumps} · stock ${G.stock.length + (G.turnUp === null ? 0 : 1)}`];
  },
};
const PRES = { ur: racePresenter(UR), senet: racePresenter(SENET), morris: MORRIS_P, oware: OWARE_P, brandubh: BRANDUBH_P, tables: TABLES_P, shatranj: SHATRANJ_P, foxgeese: FOXGEESE_P, draughts: DRAUGHTS_P, goose: racePresenter(GOOSE), reversi: REVERSI_P, dotsboxes: DOTS_P, halma: HALMA_P, go: GO_P, alquerque: ALQUERQUE_P, xiangqi: XIANGQI_P, snakes: racePresenter(SNAKES), tarocchi: TAROCCHI_P, mutorere: MUTORERE_P, konane: KONANE_P, fanorona: FANORONA_P, chess: CHESS_P, shogi: SHOGI_P, yut: YUT_P, pachisi: PACHISI_P, mahjong: MAHJONG_P, bao: BAO_P, landlord: LANDLORD_P, chinese: CHINESE_P, hex: HEX_P, gomoku: GOMOKU_P, dominoes: DOMINOES_P, tablut: TABLUT_P, makruk: MAKRUK_P, kalah: KALAH_P, cribbage: CRIBBAGE_P, morabaraba: MORABARABA_P, ludo: LUDO_P, janggi: JANGGI_P, chaturaji: CHATURAJI_P, seega: SEEGA_P, tab: TAB_P, baghchal: BAGHCHAL_P, fourseasons: FOURSEASONS_P, hounds: HOUNDS_P, latrunculi: LATRUNCULI_P, patolli: PATOLLI_P, mansion: MANSION_P, lifegame: LIFEGAME_P, jungle: JUNGLE_P, chaturanga: CHATURANGA_P, whist: WHIST_P, rithmo: RITHMO_P, lewischess: LEWIS_P, courier: COURIER_P, hazard: HAZARD_P, piquet: PIQUET_P, bezique: BEZIQUE_P, scopa: SCOPA_P, euchre: EUCHRE_P, patience: PATIENCE_P, karnoffel: KARNOFFEL_P, ombre: OMBRE_P, conquian: CONQUIAN_P, cassino: CASSINO_P, hearts: HEARTS_P, pinochle: PINOCHLE_P, skat: SKAT_P, nard: NARD_P, xii: XII_P, koikoi: KOIKOI_P, idraughts: IDRAUGHTS_P, hnefatafl: HNEFATAFL_P, primero: PRIMERO_P, madiao: MADIAO_P, popejoan: POPEJOAN_P, nainjaune: NAINJAUNE_P, bellhammer: BELLHAMMER_P, lattaque: LATTAQUE_P, ganjifa: GANJIFA_P, zohnahl: ZOHNAHL_P, faro: FARO_P, ecarte: ECARTE_P, gin: GIN_P, spades: SPADES_P, bridge: BRIDGE_P };

/* --------------------------------------------------------- camera */
const cam = { pos: new THREE.Vector3(0, 1.62, 2.4), yaw: 0, pitch: -0.02 };
let camTween = null;
function lookAngles(from, to) {
  const d = to.clone().sub(from);
  return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
}
function wrapA(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
function flyTo(pos, target, dur = 1.6) {
  const a = lookAngles(pos, target);
  const p0 = cam.pos.clone(), y0 = cam.yaw, pi0 = cam.pitch, dy = wrapA(a.yaw - y0);
  const token = {};
  camTween = token;
  const dist = p0.distanceTo(pos);
  // With reduced motion asked for, the view cuts to its new place in a blink instead of gliding down the hall.
  const d = reduceMotion ? 0.12 : Math.min(3.2, Math.max(0.6, dur * (0.5 + dist / 18)));
  return tween(d, k => {
    if (camTween !== token) return;
    cam.pos.lerpVectors(p0, pos, k);
    cam.yaw = y0 + dy * k; cam.pitch = pi0 + (a.pitch - pi0) * k;
  }).then(() => { if (camTween === token) camTween = null; });
}
function stopView(stop) {
  if (stop.id === 'hall') return { pos: V3(0, 1.62, 2.4), target: V3(0, 1.75, -12) };
  if (/^wing\d$/.test(stop.id)) {
    const d = HALL.dividers[+stop.id.slice(4) - 2];
    return { pos: V3(0, 1.62, d - 1.2), target: V3(0, 1.85, d - 14) };
  }
  if (stop.id === 'lobby') { const g = stop.group; return { pos: g.localToWorld(V3(0.15, 1.66, 2.35)), target: g.localToWorld(V3(0, 1.25, -0.35)) }; }
  if (stop.id === 'next') return { pos: V3(0, 1.62, lectern.position.z + 3), target: V3(0, 1.15, lectern.position.z) };
  const g = stop.group;
  return { pos: g.localToWorld(V3(0, 1.66, 2.15)), target: g.localToWorld(V3(0, 1.08, 0)) };
}
const CARD_TABLE_FRAME = [0.88, 0.82], CARD_TABLE_TOWARD = 0.07; // how much of the table's width and depth a card table's view takes in, and how far toward the player it is aimed
function flyToPlay(stop, dur = 1.4) {
  const g = stop.group;
  const P = PRES[stop.game];
  // At a card table the cards take far less room than the baize, so the view comes in closer: the cards are
  // readable without zooming, and the cloth's empty margins fall outside.
  if (g.userData.cardTable === undefined) { let c = false; g.traverse(o => { if (o.geometry === crGeo) c = true; }); g.userData.cardTable = c; }
  const near = g.userData.cardTable ? CARD_TABLE_FRAME : [1, 1], W = P.camW * near[0];
  const vf = THREE.MathUtils.degToRad(camera.fov) / 2;
  const hf = Math.atan(Math.tan(vf) * camera.aspect);
  const elev = THREE.MathUtils.degToRad(P.camElev || 58); // a long board is seen from higher up
  let dist = (W / 2) / Math.tan(hf) * 1.06;
  dist = Math.max(dist, (P.camD || 0.62) * near[1] / Math.tan(vf) * 1.1);
  // Online, the second player sits across a board, and at a board for four each player sits at their own side
  // (P.seatYaw); a card table is laid out from each player's own seat, so their view stays on the near side
  // (SEAT_LAID, 23b-online.js).
  const mine = play.online && play.ex === stop && !SEAT_LAID.has(stop.game) && !P.oneSide ? play.online.seat : 0; // (every punter at Faro sits on the layout's near side)
  const yaw = !mine ? 0 : P.seatYaw ? P.seatYaw(mine) : Math.PI, up = V3(0, 1, 0);
  // A card table's view is aimed a little toward the player's own side, so their hand clears the message at
  // the foot of the screen (there is room to spare above the far hand).
  const center = V3(0, TOP + 0.05, 0.02 + (g.userData.cardTable ? CARD_TABLE_TOWARD : 0));
  const pos = center.clone().add(V3(0, Math.sin(elev) * dist, Math.cos(elev) * dist).applyAxisAngle(up, yaw));
  play.camDist = dist;
  return flyTo(g.localToWorld(pos), g.localToWorld(center.clone().add(V3(0, 0, -0.03).applyAxisAngle(up, yaw))), dur);
}

/* ---------------------------------------------------- visitor progress
 * Kept in this browser only: exhibits visited, rules already shown, the
 * Scribe's level and the visitor's record at each table. */
const STORE_KEY = 'librarium.archives.v1';
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { d = {}; }
  d.visited = d.visited || {}; d.record = d.record || {}; d.rulesSeen = d.rulesSeen || {};
  return d;
})();
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* storage blocked: progress lasts for this visit only */ } }
function recordText(id) {
  const r = store.record[id]; if (!r) return '';
  const [w, l, d] = r;
  const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  return `Your record against the Scribe here: ${n(w, 'win', 'wins')}, ${n(l, 'loss', 'losses')}${d ? ', ' + n(d, 'draw', 'draws') : ''}.`;
}

/* ------------------------------------------------------- UI: placard + rail */
let mode = 'gallery', current = 0;
/* ------------------------------------------------------------- navigation
 * The bar along the bottom: wing tabs, the exhibits of the wing you are in,
 * previous and next, and an index of every exhibit with search and filters. */
const rail = $('#lm-rail');
const ROMAN_WINGS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
const WINGS = [1, 2, 3, 4, 5, 6].map(n => {
  const intro = STOPS.findIndex(x => x.wing === n && (x.id === 'hall' || x.id === 'wing' + n));
  return { n, roman: ROMAN_WINGS[n], intro, title: STOPS[intro].title, dates: n === 1 ? 'c. 3100 – 2000 BCE' : STOPS[intro].date };
});
const railButtons = []; // one per stop, in STOPS order
let railWing = 0;
const wingTabs = WINGS.map(w => {
  const b = document.createElement('button');
  b.className = 'wingtab'; b.textContent = w.roman;
  b.setAttribute('aria-label', `Wing ${w.roman}: ${w.title}`); b.title = `Wing ${w.roman} · ${w.title}`;
  b.addEventListener('click', () => goStop(w.intro));
  $('#lm-wings').appendChild(b); return b;
});
STOPS.forEach((s, i) => {
  const isIntro = WINGS.some(w => w.intro === i);
  const b = document.createElement('button');
  b.className = 'stop' + (isIntro ? ' intro' : '') + (s.game ? ' playable' : '');
  b.innerHTML = '<span class="t"></span><span class="d"></span><span class="sr"></span>';
  b.querySelector('.t').textContent = isIntro ? (s.id === 'hall' ? 'Entrance' : s.title) : s.rail;
  b.querySelector('.d').textContent = isIntro ? `Wing ${ROMAN_WINGS[s.wing]}` : s.date;
  b.querySelector('.sr').textContent = (s.game ? ', a table you can play' : '') + ', visited';
  if (store.visited[s.id]) b.classList.add('seen');
  b.dataset.wing = s.wing;
  b.addEventListener('click', () => goStop(i));
  $('#lm-stops').appendChild(b); railButtons.push(b);
});
function showRailWing(n) {
  if (railWing === n) return;
  railWing = n;
  wingTabs.forEach((b, k) => { const on = k + 1 === n; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'true' : 'false'); });
  railButtons.forEach(b => { b.hidden = +b.dataset.wing !== n; });
  $('#lm-stops').scrollLeft = 0;
}
function stepStop(d) { if (mode !== 'gallery') return; const i = Math.max(0, Math.min(STOPS.length - 1, (current < 0 ? 0 : current) + d)); if (i !== current) goStop(i); }
$('#lm-prev').addEventListener('click', () => stepStop(-1));
$('#lm-next').addEventListener('click', () => stepStop(1));

// The index: every exhibit, grouped by wing.
const index = $('#lm-index'), indexBtn = $('#lm-indexBtn'), indexSearch = $('#lm-indexSearch');
let indexFilter = 'all';
function renderIndex() {
  const q = indexSearch.value.trim().toLowerCase(), cols = $('#lm-indexCols');
  cols.innerHTML = '';
  let shown = 0;
  const seenAll = STOPS.filter(s => store.visited[s.id]).length;
  $('#lm-indexCount').textContent = `${seenAll} of ${STOPS.length} visited`;
  for (const w of WINGS) {
    const items = STOPS.map((s, i) => [s, i]).filter(([s]) => s.wing === w.n)
      .filter(([s]) => indexFilter !== 'play' || s.game)
      .filter(([s]) => indexFilter !== 'new' || !store.visited[s.id])
      .filter(([s]) => !q || [s.title, s.short, s.rail, s.eyebrow, s.date, ...s.facts.flat()].join(' ').toLowerCase().includes(q));
    if (!items.length) continue;
    const col = document.createElement('section'); col.className = 'indexwing';
    const seen = STOPS.filter(s => s.wing === w.n && store.visited[s.id]).length, total = STOPS.filter(s => s.wing === w.n).length;
    const h = document.createElement('h3');
    h.innerHTML = '<span class="r"></span><span class="n"></span><span class="dd"></span>';
    h.querySelector('.r').textContent = w.roman; h.querySelector('.n').textContent = w.title;
    h.querySelector('.dd').textContent = `${w.dates} · ${seen} of ${total} visited`;
    col.appendChild(h);
    const ul = document.createElement('ul');
    for (const [s, i] of items) {
      const li = document.createElement('li'), b = document.createElement('button');
      b.className = (store.visited[s.id] ? 'seen' : '') + (i === current ? ' on' : '');
      b.innerHTML = '<span class="t"></span><span class="d"></span>';
      b.querySelector('.t').textContent = s.id === 'hall' ? 'Entrance' : s.title;
      b.querySelector('.d').textContent = (s.id === 'hall' || s.id === 'wing' + s.wing) ? 'Wing introduction' : s.date;
      if (s.game) { const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'Play'; b.appendChild(tag); }
      if (store.visited[s.id]) { const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = ', visited'; b.appendChild(sr); }
      b.addEventListener('click', () => { openIndex(false); goStop(i); });
      li.appendChild(b); ul.appendChild(li); shown++;
    }
    col.appendChild(ul); cols.appendChild(col);
  }
  $('#lm-indexNone').hidden = shown > 0;
}
/* ------------------------------------------------------------- passport */
const passport = $('#lm-passport'), passBtn = $('#lm-passBtnRail');
const SEAL = ['Gentle', 'Fair', 'Sharp'];
function renderPassport() {
  const cols = $('#lm-passCols'); cols.innerHTML = '';
  const exhibits = STOPS.filter(isExhibit); // the entrance, the Games Desk, wing entrances and the lectern carry no stamp
  const tables = STOPS.filter(s => s.game), seen = exhibits.filter(s => store.visited[s.id]).length;
  const played = tables.filter(s => (store.record[s.game] || [0, 0, 0]).some(Boolean)).length;
  const won = tables.filter(s => (store.record[s.game] || [0])[0] > 0).length;
  const golds = tables.filter(s => (store.best || {})[s.game] === 2).length;
  $('#lm-passCount').textContent = `${seen} of ${exhibits.length} exhibits visited · ${played} of ${tables.length} tables played · ${won} won${golds ? ` (${golds} at Sharp)` : ''}`;
  for (const w of WINGS) {
    const col = document.createElement('section'); col.className = 'indexwing';
    const items = STOPS.map((s, i) => [s, i]).filter(([s]) => s.wing === w.n && isExhibit(s));
    if (!items.length) continue;
    const h = document.createElement('h3'); h.innerHTML = '<span class="r"></span><span class="n"></span><span class="dd"></span>';
    h.querySelector('.r').textContent = w.roman; h.querySelector('.n').textContent = w.title;
    h.querySelector('.dd').textContent = `${items.filter(([s]) => store.visited[s.id]).length} of ${items.length} stamped`;
    col.appendChild(h);
    const ul = document.createElement('ul'); ul.className = 'stamps';
    for (const [s, i] of items) {
      const li = document.createElement('li'), b = document.createElement('button'), visited = !!store.visited[s.id];
      const best = s.game && store.best ? store.best[s.game] : undefined, rec = s.game ? store.record[s.game] : null;
      b.className = 'stamp' + (visited ? ' seen' : '');
      b.innerHTML = '<span class="ring"></span><span class="l"></span>';
      b.querySelector('.ring').textContent = (s.rail || s.title).replace(/^The /, '').replace(/\(.*?\)/g, '').split(/[\s-]+/).map(x => x.replace(/[^\p{L}]/gu, '')).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
      if (best !== undefined) { const seal = document.createElement('span'); seal.className = 'seal s' + best; seal.textContent = 'WON'; b.querySelector('.ring').appendChild(seal); }
      b.querySelector('.l').textContent = s.rail || s.title;
      b.setAttribute('aria-label', `${s.title}: ${visited ? 'visited' : 'not visited yet'}${best !== undefined ? `, beaten at ${SEAL[best]}` : ''}${rec && rec.some(Boolean) ? `, record ${rec[0]} won, ${rec[1]} lost, ${rec[2]} drawn` : ''}`);
      b.addEventListener('click', () => { openPassport(false); goStop(i); });
      li.appendChild(b); ul.appendChild(li);
    }
    col.appendChild(ul); cols.appendChild(col);
  }
}
// The index and the passport would sit on top of the placard, so it steps aside while they are open.
let placardAside = false;
function asideFor(on) {
  root.classList.toggle('lm-dialog', !!on || !index.hidden || !passport.hidden);
  if (on && placardOpen) { placardAside = true; showPlacard(false); }
  else if (!on && placardAside && index.hidden && passport.hidden) { placardAside = false; showPlacard(true); }
}
function openPassport(on) {
  if (on && mode !== 'gallery') return;
  if (on) openIndex(false);
  if (on) asideFor(true);
  passport.hidden = !on; passBtn.setAttribute('aria-expanded', String(on));
  if (!on) asideFor(false);
  if (on) { renderPassport(); $('#lm-passClose').focus({ preventScroll: true }); } else if (document.activeElement && passport.contains(document.activeElement)) passBtn.focus({ preventScroll: true });
}
passBtn.addEventListener('click', () => openPassport(passport.hidden));
$('#lm-passClose').addEventListener('click', () => openPassport(false));
passport.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); openPassport(false); } });
function openIndex(on) {
  if (on) openPassport(false);
  if (on && mode !== 'gallery') return;
  if (on) asideFor(true);
  index.hidden = !on; indexBtn.setAttribute('aria-expanded', String(on));
  if (!on) asideFor(false);
  rail.classList.toggle('indexing', on);
  if (on) { renderIndex(); indexSearch.focus({ preventScroll: true }); } else indexBtn.focus({ preventScroll: true });
}
indexBtn.addEventListener('click', () => openIndex(index.hidden));
$('#lm-indexClose').addEventListener('click', () => openIndex(false));
indexSearch.addEventListener('input', renderIndex);
indexSearch.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); const first = $('#lm-indexCols button'); if (first) first.click(); }
  if (e.key === 'Escape') { e.preventDefault(); openIndex(false); }
  e.stopPropagation(); // typing here should not walk around the hall
});
$('#lm-indexChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  indexFilter = b.dataset.f;
  $('#lm-indexChips').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  renderIndex();
});
function renderPlacard(s) {
  if (!tour.on) narrator.stop();
  const body = $('#lm-placardBody'); body.innerHTML = '';
  if (narrator.ok) {
    const rb = document.createElement('button'); rb.className = 'readBtn'; rb.setAttribute('aria-pressed', 'false');
    rb.innerHTML = '<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d="M3 8h3l4-3v10l-4-3H3zM13 7a4 4 0 010 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>Read aloud</span>';
    rb.addEventListener('click', () => { if (narrator.speaking) { narrator.stop(); return; } rb.setAttribute('aria-pressed', 'true'); rb.lastChild.textContent = 'Stop'; narrator.say(placardSpeech(s)).then(() => { rb.setAttribute('aria-pressed', 'false'); rb.lastChild.textContent = 'Read aloud'; }); });
    body.appendChild(rb);
  }
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; body.appendChild(e); return e; };
  el('div', 'eyebrow', s.eyebrow);
  el('h2', '', s.title);
  el('div', 'date', s.date);
  if (s.status) el('div', 'status ' + s.status[0], s.status[1]);
  s.body.forEach(p => el('p', '', p));
  if (s.games) {
    const ul = el('ul', 'gamelist');
    for (const gm of s.games) {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = gm.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = gm.name;
      const p = document.createElement('span'); p.textContent = gm.text;
      li.append(a, p); ul.appendChild(li);
    }
  }
  if (s.facts.length) {
    const dl = el('dl', 'facts');
    s.facts.forEach(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; dl.append(dt, dd); });
  }
  if (s.game) { const rec = recordText(s.game); if (rec) el('p', 'record', rec); }
  body.scrollTop = 0;
  const act = $('#lm-placardActions'); act.innerHTML = '';
  if (s.game) {
    if (s.note) { const n = document.createElement('span'); n.className = 'soon recon'; n.textContent = s.note; act.appendChild(n); } // e.g. that the table plays a modern reconstruction
    const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = 'Take a seat and play';
    b.addEventListener('click', () => startGame(s)); act.appendChild(b);
    act.appendChild(printLinks(s));
  } else if (s.desk) { // the Games Desk: rooms to play online, and saved games to carry on
    const b = document.createElement('button'); b.className = 'btn primary'; b.type = 'button'; b.textContent = 'Open the Games Desk';
    b.addEventListener('click', () => openDesk()); act.appendChild(b);
  } else if (s.link) {
    const a = document.createElement('a'); a.className = 'btn primary'; a.href = s.link[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s.link[0]; act.appendChild(a);
    if (s.id === 'next' && creditsBox) { // the end of the hall: the credits
      const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = 'Roll the credits';
      b.addEventListener('click', () => credits.open(true)); act.appendChild(b);
    }
  } else if (s.begin) {
    const i = STOPS.findIndex(x => x.id === s.begin);
    const b = document.createElement('button'); b.className = 'btn primary'; b.textContent = 'Begin with ' + STOPS[i].rail;
    b.addEventListener('click', () => goStop(i)); act.appendChild(b);
  } else {
    const n = document.createElement('span'); n.className = 'soon'; n.textContent = s.note || 'On display only. The rules did not survive.'; act.appendChild(n);
  }
}
let placardOpen = false;
function showPlacard(on) { placardOpen = on; $('#lm-placard').classList.toggle('away', !on); updateJoy(); if (!on && !tour.on) narrator.stop(); }

/* ------------------------------------------------- read aloud and the tour
 * The browser's own speech synthesis reads placards: no audio files and no
 * outside service. Where it is missing, the button does not appear and the
 * tour simply pauses long enough to read each placard. */
const narrator = (() => {
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let job = 0, speaking = false;
  const voice = () => { const vs = synth.getVoices(); return vs.find(v => /en-GB/i.test(v.lang) && /female|serena|kate|libby|sonia/i.test(v.name)) || vs.find(v => /^en-GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
  return {
    ok: !!synth,
    get speaking() { return speaking; },
    // Long texts are spoken a sentence or two at a time: some browsers cut one long utterance short.
    say(text) {
      if (!synth) return Promise.resolve(false);
      synth.cancel(); const my = ++job; speaking = true;
      const parts = text.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) || [text];
      return new Promise(done => {
        let k = 0;
        const next = () => {
          if (my !== job) { done(false); return; }
          if (k >= parts.length) { speaking = false; done(true); return; }
          const u = new SpeechSynthesisUtterance(parts[k++].trim()); const v = voice(); if (v) u.voice = v;
          u.rate = 0.96; u.onend = next; u.onerror = () => { if (my === job) { speaking = false; done(false); } };
          synth.speak(u);
        };
        next();
      });
    },
    stop() { job++; speaking = false; if (synth) synth.cancel(); document.querySelectorAll('#lm-app .readBtn').forEach(b => { b.setAttribute('aria-pressed', 'false'); if (b.lastChild) b.lastChild.textContent = 'Read aloud'; }); },
  };
})();
function placardSpeech(s) {
  const head = s.id === 'hall' ? s.title : `${s.title}. ${s.eyebrow}, ${s.date}.`;
  return [head, ...s.body, s.game && s.note ? s.note : ''].filter(Boolean).join(' ');
}
// The tour walks the hall from wherever you stand, reading each placard, until you stop it or reach the end.
const tour = { on: false, driving: false, token: 0 };
const tourBtn = $('#lm-tourBtn');
function setTourButton() { tourBtn.setAttribute('aria-pressed', String(tour.on)); tourBtn.lastChild.textContent = tour.on ? 'Stop tour' : 'Tour'; }
async function runTour() {
  const my = ++tour.token;
  tour.on = true; setTourButton();
  let i = current;
  while (tour.on && my === tour.token && i < STOPS.length) {
    tour.driving = true; goStop(i); tour.driving = false;
    await wait(reduceMotion ? 300 : 1800); // let the camera arrive
    if (!tour.on || my !== tour.token) return;
    const text = placardSpeech(STOPS[i]);
    const spoke = narrator.ok && store.sound !== false ? await narrator.say(text) : false;
    if (!tour.on || my !== tour.token) return;
    if (!spoke) await wait(Math.min(26000, Math.max(6000, text.split(/\s+/).length * 240))); // time to read it yourself
    else await wait(900);
    i++;
  }
  if (my === tour.token) stopTour();
}
function stopTour() { if (!tour.on) return; tour.on = false; tour.token++; narrator.stop(); setTourButton(); }
tourBtn.addEventListener('click', () => { if (tour.on) stopTour(); else if (mode === 'gallery') { openIndex(false); openPassport(false); runTour(); } });
// On phones the placard is a bottom sheet, so the picture slides up to stay visible above it.
let viewShift = 0;
function updateViewShift(dt) {
  const { w, h } = hostSize();
  const want = mode === 'gallery' && placardOpen && w <= 720 ? 0.26 : 0;
  viewShift += (want - viewShift) * Math.min(1, dt * 6);
  if (Math.abs(viewShift) < 0.002) { if (camera.view && camera.view.enabled) camera.clearViewOffset(); viewShift = want ? viewShift : 0; return; }
  camera.setViewOffset(w, h, 0, h * viewShift, w, h);
}
function setActive(i) {
  current = i;
  showRailWing(STOPS[i].wing);
  railButtons.forEach((b, k) => { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); });
  $('#lm-prev').disabled = i <= 0; $('#lm-next').disabled = i >= STOPS.length - 1;
  // Scroll the strip sideways only; scrollIntoView would also scroll the host page.
  const strip = $('#lm-stops'), b = railButtons[i], left = b.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2;
  strip.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
}
function goStop(i, fly = true) {
  if (mode !== 'gallery') return;
  buildExhibit(STOPS[i]);
  if (tour.on && !tour.driving) stopTour();
  setActive(i);
  if (!store.visited[STOPS[i].id]) { store.visited[STOPS[i].id] = true; save(); railButtons[i].classList.add('seen'); }
  renderPlacard(STOPS[i]); showPlacard(true);
  if (fly) { const v = stopView(STOPS[i]); view.zoomTo = 1; flyTo(v.pos, v.target); }
}
$('#lm-closeP').addEventListener('click', () => showPlacard(false));

// Full screen, where the browser allows it (a phone or an embedded viewer may not).
/* ------------------------------------------------------------- sound
 * Every sound is made on the spot with the Web Audio API, so there are no
 * audio files to license or load. Nothing plays until the visitor's first
 * click, tap or key, as browsers require; the speaker button mutes it all. The
 * soundtrack is apart from this, with its own button (19b-music.js). */
const sfx = (() => {
  let ctx = null, master = null, noiseBuf = null, room = null, crackle = null;
  let on = store.sound !== false;
  function make() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function ready() { if (!on) return false; if (!ctx && !make()) return false; if (ctx.state === 'suspended') ctx.resume(); return true; }
  // A filtered burst of noise: knocks, clicks and rattles.
  function burst(t, { dur = 0.05, freq = 2000, q = 3, gain = 0.4, type = 'bandpass' } = {}) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); const at = ctx.currentTime + t;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(at, Math.random() * 1.5); src.stop(at + dur + 0.02);
  }
  // A short pitched note with a fast decay: wood, stone, bells.
  function tone(t, { freq = 440, dur = 0.25, gain = 0.2, type = 'sine', bend = 1 } = {}) {
    const o = ctx.createOscillator(); o.type = type;
    const g = ctx.createGain(); const at = ctx.currentTime + t;
    o.frequency.setValueAtTime(freq, at); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(freq * bend, at + dur);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + dur + 0.02);
  }
  // Room tone: a low hush, with now and then a candle crackling.
  function startRoom() {
    if (room || !ready()) return;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2.5);
    src.connect(lp); lp.connect(g); g.connect(master); src.start();
    room = { src, g };
    const tick = () => {
      if (!room) return;
      if (on && !document.hidden) { const n = 1 + ((Math.random() * 3) | 0); for (let k = 0; k < n; k++) burst(k * 0.03 + Math.random() * 0.02, { dur: 0.02, freq: 2500 + Math.random() * 2500, q: 1, gain: 0.025 }); }
      crackle = setTimeout(tick, 900 + Math.random() * 3200);
    };
    tick();
  }
  function stopRoom() { if (!room) return; const r = room; room = null; clearTimeout(crackle); r.g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4); setTimeout(() => { try { r.src.stop(); } catch (e) { /* already stopped */ } }, 500); }
  const api = {
    get on() { return on; },
    unlock() { if (on) startRoom(); },
    set(v) { on = v; store.sound = v; save(); if (v) startRoom(); else stopRoom(); },
    // Senet's throwing sticks clatter; dice rattle and settle.
    roll(g) {
      if (!ready()) return;
      if (g.id === 'senet') { for (let k = 0; k < 4; k++) { burst(k * 0.045 + Math.random() * 0.02, { dur: 0.07, freq: 1500 + Math.random() * 600, q: 6, gain: 0.5 }); tone(k * 0.045, { freq: 380 + Math.random() * 120, dur: 0.06, gain: 0.08, type: 'triangle' }); } return; }
      const n = g.id === 'ur' ? 5 : 8;
      for (let k = 0; k < n; k++) burst(k * 0.035 + Math.random() * 0.02, { dur: 0.03, freq: 2800 + Math.random() * 1600, q: 4, gain: 0.35 });
      burst(n * 0.04, { dur: 0.08, freq: 900, q: 2, gain: 0.35 });
    },
    // A piece set down: wood by default, stone for Go, a pencil stroke for Dots and Boxes.
    move(g, m, res) {
      if (!ready() || !m || m.pass || g.id === 'tarocchi') return;
      const caps = (res && ((res.caps && res.caps.length) || (res.boxes && res.boxes.length))) || 0;
      if (g.id === 'go') { burst(0, { dur: 0.04, freq: 3200, q: 5, gain: 0.45 }); tone(0, { freq: 1900, dur: 0.05, gain: 0.08 }); }
      else if (g.id === 'dotsboxes') burst(0, { dur: 0.16, freq: 5000, q: 0.8, gain: 0.12, type: 'highpass' });
      else if (g.id === 'reversi') { tone(0, { freq: 520, dur: 0.07, gain: 0.12, type: 'triangle' }); burst(0, { dur: 0.03, freq: 2600, q: 3, gain: 0.25 }); }
      else { tone(0, { freq: 210 + Math.random() * 40, dur: 0.12, gain: 0.22, type: 'triangle', bend: 0.8 }); burst(0, { dur: 0.03, freq: 1800, q: 2, gain: 0.25 }); }
      if (caps) for (let k = 0; k < Math.min(caps, 4); k++) { tone(0.14 + k * 0.09, { freq: 300, dur: 0.1, gain: 0.16, type: 'triangle', bend: 0.7 }); burst(0.14 + k * 0.09, { dur: 0.03, freq: 1400, q: 2, gain: 0.2 }); }
    },
    // A small hand bell: two notes for a friend's suggestion, one softer note for a chat message.
    notify(soft) {
      if (!ready()) return;
      const notes = soft ? [880] : [784, 1047];
      notes.forEach((f, k) => { tone(k * 0.12, { freq: f, dur: 0.5, gain: soft ? 0.05 : 0.08 }); tone(k * 0.12, { freq: f * 2.76, dur: 0.18, gain: soft ? 0.012 : 0.02 }); });
    },
    card() { if (ready()) burst(0, { dur: 0.12, freq: 3500, q: 0.7, gain: 0.18, type: 'highpass' }); },
    // Three rising bell notes for a win, two falling for a loss, one for a draw.
    end(winner) {
      if (!ready()) return;
      const notes = winner === 0 ? [523, 659, 784] : winner === 1 ? [392, 330] : [440];
      notes.forEach((f, k) => { tone(k * 0.16, { freq: f, dur: 0.9, gain: 0.12 }); tone(k * 0.16, { freq: f * 2.76, dur: 0.4, gain: 0.03 }); });
    },
  };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  return api;
})();
const soundBtn = $('#lm-soundBtn');
function renderSoundBtn() {
  soundBtn.setAttribute('aria-pressed', String(sfx.on));
  soundBtn.setAttribute('aria-label', sfx.on ? 'Sound effects on. Mute' : 'Sound effects off. Turn on');
  soundBtn.classList.toggle('off', !sfx.on);
}
soundBtn.addEventListener('click', () => { sfx.set(!sfx.on); renderSoundBtn(); });
renderSoundBtn();
// Browsers allow sound only after the visitor does something on the page.
['pointerdown', 'keydown'].forEach(t => root.addEventListener(t, () => sfx.unlock(), { once: true, capture: true }));
const fsBtn = $('#lm-fsBtn');
if (!document.fullscreenEnabled || !root.requestFullscreen) fsBtn.hidden = true;
fsBtn.addEventListener('click', () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
  if (p && p.catch) p.catch(() => {});
});
document.addEventListener('fullscreenchange', () => {
  const on = document.fullscreenElement === root;
  fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
  fsBtn.classList.toggle('on', on);
  setTimeout(resize, 50);
});

// The Scribe's level, chosen at any table and remembered.
const levelButtons = [...document.querySelectorAll('#lm-level button')];
function setScribeLevel(name) {
  name = R.setLevel(name);
  store.level = name; save();
  levelButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.level === name)));
}
levelButtons.forEach(b => b.addEventListener('click', () => setScribeLevel(b.dataset.level)));
setScribeLevel(store.level || 'fair');
// Some tables offer variants (a bigger grid, say). Choosing one restarts the game.
function toggleOn(g, t) { const v = ((store.toggles || {})[g.id] || {})[t.id]; return v === undefined ? !!t.default : !!v; }
// Pass-and-play: two visitors share the screen at a two-player table with nothing hidden.
// (The two-player card tables are here too: each hand shows only on its player's turn, behind a hand-off screen.)
const HOTSEAT = new Set(['gin', 'ecarte', 'scopa', 'cassino', 'conquian', 'piquet', 'dominoes', 'koikoi', 'tarocchi', 'cribbage', 'primero', 'bezique', 'pinochle', 'faro',
  'chinese', 'foxgeese', 'go', 'morris', 'oware', 'brandubh', 'shatranj', 'draughts', 'reversi', 'dotsboxes', 'halma', 'alquerque', 'xiangqi', 'mutorere', 'konane', 'fanorona', 'chess', 'shogi', 'bao', 'hex', 'gomoku', 'tablut', 'makruk', 'kalah', 'morabaraba', 'janggi', 'chaturanga', 'seega', 'baghchal', 'latrunculi', 'rithmo', 'jungle', 'lewischess', 'courier', 'idraughts', 'hnefatafl', 'lattaque',
  // dice games too: each player throws for themselves
  'ur', 'senet', 'tables', 'goose', 'snakes', 'yut', 'pachisi', 'ludo', 'tab', 'hounds', 'patolli', 'mansion', 'lifegame', 'nard', 'xii', 'hazard', 'landlord', 'zohnahl']);
// (At Faro a second punter may be a friend; alone at the table there is nobody to choose.)
const friendOn = g => HOTSEAT.has(g.id) && ((store.opponent || {})[g.id] === 'friend') && !(g.playersDefault && playersChosen(g).n < 2);
/* Tables where the number of players is chosen (an engine with maxPlayers): how many play, and for each seat
 * beyond yours whether the Scribe or a friend at this screen plays it, remembered for each table
 * (store.players[id]: { n, friends: [seats] }). At two the Opponent row decides, as at any table. */
// (A card table for three or more whose number of seats is chosen gives seatCounts, and seatsDefault.)
const playerCounts = g => g.playerCounts || g.seatCounts || Array.from({ length: (g.maxPlayers || 2) - 1 }, (_, k) => k + 2);
const playersChosen = g => { const c = (store.players || {})[g.id] || {}; return { n: playerCounts(g).includes(c.n) ? c.n : g.seatsDefault || g.playersDefault || 2, friends: (c.friends || []).filter(s => !g.seatCounts || s < (playerCounts(g).includes(c.n) ? c.n : g.seatsDefault)) }; };
/* Tables for three or four with fixed seats where any seat beyond yours may go to a friend at this screen: the
 * open boards for four (nothing hidden), and the card tables and Mahjong, where each hand shows only on its
 * player's turn, behind a hand-off screen. With no friend seated, a table plays as it always has. The rules then
 * work by real seat, as online (g.people). */
const PASS_FOUR = new Set(['chaturaji', 'fourseasons']);
const HIDDEN_SEATS = new Set(['hearts', 'spades', 'whist', 'euchre', 'bridge', 'karnoffel', 'madiao', 'popejoan', 'nainjaune', 'skat', 'ombre', 'ganjifa', 'mahjong']);
const seatedHere = g => PASS_FOUR.has(g.id) || HIDDEN_SEATS.has(g.id);
// A seat's name as the rules give it with people seated (South, West… or an army's colour).
const seatColour = (g, s) => { if (g.colours || g.SEATS) return (g.colours || g.SEATS)[s]; const t = Object.create(g); t.people = Array(g.seats).fill(true); return t.who(s); };
function seatsFor(g) { // who sits in each seat: 'you', 'friend' or 'scribe'; null at two
  if (seatedHere(g)) { const f = playersChosen(g).friends; return f.length ? Array.from({ length: g.seats }, (_, s) => (s === 0 ? 'you' : f.includes(s) ? 'friend' : 'scribe')) : null; }
  if (!g.maxPlayers) return null;
  const c = playersChosen(g);
  return c.n > 2 ? Array.from({ length: c.n }, (_, s) => (s === 0 ? 'you' : c.friends.includes(s) ? 'friend' : 'scribe')) : null;
}
function setPlayers(g, change) { store.players = store.players || {}; store.players[g.id] = Object.assign(playersChosen(g), change); save(); restartTable(); }
function restartTable() { const ex = play.ex; clearSave(play.game.id); play.token++; clearHighlights(); clearLastMove(); mode = 'gallery'; return startGame(ex); }
function renderVariants(g) {
  const box = $('#lm-variant'); box.innerHTML = '';
  box.hidden = !g.variants && !g.toggles && !HOTSEAT.has(g.id) && !onlineOk(g) && !play.resumed && !PACK_TABLES[g.id];
  $('#lm-level').hidden = (play.seats ? !play.seats.includes('scribe') : !!play.hotseat) || !!g.solo; // no Scribe to set at a solo table, or against friends only
  if (play.online) { // online: the room, and a way out of it; the host's variant and rules hold for the game
    const label = document.createElement('span'); label.textContent = 'Online'; box.appendChild(label);
    const room = document.createElement('span'); room.className = 'room'; room.textContent = `Room ${play.online.code} · ${net.friend ? 'your friend is here' : 'your friend is away'}`; box.appendChild(room);
    if (net.lobby) { const d = document.createElement('button'); d.textContent = 'Games Desk'; d.title = 'Suggest another game, or answer your friend'; d.addEventListener('click', () => { hudMenu(false); openDesk(); }); box.appendChild(d); }
    const b = document.createElement('button'); b.textContent = 'Leave the room'; b.addEventListener('click', () => { hudMenu(false); onlineLeaveRoom(); }); box.appendChild(b);
    box.hidden = false; return;
  }
  if (g.maxPlayers || g.seatCounts) {
    const label = document.createElement('span'); label.textContent = 'Players'; box.appendChild(label);
    const now = playersChosen(g).n;
    for (const n of playerCounts(g)) {
      const b = document.createElement('button'); b.textContent = String(n); b.setAttribute('aria-pressed', String(n === now));
      b.setAttribute('aria-label', `${n} players`);
      b.addEventListener('click', () => { if (n !== playersChosen(g).n) setPlayers(g, { n }); });
      box.appendChild(b);
    }
  }
  // Where the others play: here, at this screen, or online (each on their own device).
  if (onlineOk(g)) {
    const label = document.createElement('span'); label.textContent = 'Play'; box.appendChild(label);
    const here = document.createElement('button'); here.textContent = 'Here'; here.setAttribute('aria-pressed', 'true');
    here.title = 'Everyone at this screen: the Scribe, or friends passing the device';
    box.appendChild(here);
    const b = document.createElement('button'); b.textContent = 'Online'; b.setAttribute('aria-pressed', 'false'); b.id = 'lm-onlineBtn';
    b.title = 'Play friends on their own phones or computers';
    b.addEventListener('click', () => { hudMenu(false); openOnline(g); }); box.appendChild(b);
  }
  const shown = play.seats || (seatedHere(g) ? Array.from({ length: g.seats }, (_, s) => (s ? 'scribe' : 'you')) : null);
  if (shown) { // each seat beyond yours: the Scribe, or a friend taking a turn at this screen
    const label = document.createElement('span'); label.textContent = 'Seats'; box.appendChild(label);
    shown.forEach((k, s) => {
      if (!s) return;
      const friend = k === 'friend', b = document.createElement('button'), col = seatColour(g, s);
      b.textContent = `${col} · ${friend ? 'friend' : 'Scribe'}`; b.setAttribute('aria-pressed', String(friend));
      b.title = friend ? `A friend plays ${col} at this screen. Press to give the seat to the Scribe.` : `The Scribe plays ${col}. Press to give the seat to a friend at this screen.`;
      b.addEventListener('click', () => { const f = playersChosen(g).friends.filter(x => x !== s); setPlayers(g, { friends: friend ? f : f.concat(s) }); });
      box.appendChild(b);
    });
  } else if (HOTSEAT.has(g.id) && !(g.playersDefault && playersChosen(g).n < 2)) {
    const label = document.createElement('span'); label.textContent = 'Opponent'; box.appendChild(label);
    for (const [id, text] of [['scribe', 'The Scribe'], ['friend', 'A friend']]) {
      const b = document.createElement('button'); b.textContent = text; b.setAttribute('aria-pressed', String((friendOn(g) ? 'friend' : 'scribe') === id));
      b.addEventListener('click', () => { if ((friendOn(g) ? 'friend' : 'scribe') === id) return; store.opponent = Object.assign(store.opponent || {}, { [g.id]: id }); save(); restartTable(); });
      box.appendChild(b);
    }
  } else if (onlineOk(g) && !g.solo) { // a card table: here the Scribe holds the other hands (online, each stays on its own device)
    const label = document.createElement('span'); label.textContent = 'Seats'; box.appendChild(label);
    const b = document.createElement('button'); b.textContent = `The Scribe${(g.seats || 2) > 2 ? ' in the others' : ''}`; b.setAttribute('aria-pressed', 'true');
    b.title = 'Hands are hidden, so friends play this table online'; box.appendChild(b);
  }
  if (PACK_TABLES[g.id]) { // the same game in another country's cards: redrawn in place, nothing restarts
    box.hidden = false;
    const label = document.createElement('span'); label.textContent = 'Pack'; box.appendChild(label);
    for (const st of PACK_STYLES) {
      const b = document.createElement('button'); b.textContent = PACK_LABEL[st]; b.setAttribute('aria-pressed', String(packNow === st));
      b.title = { french: 'Spades, hearts, diamonds, clubs', german: 'Leaves, hearts, bells, acorns', swiss: 'Shields, roses, bells, acorns', latin: 'Swords, cups, coins, batons' }[st];
      b.addEventListener('click', () => {
        if (packNow === st) return;
        store.packs = Object.assign(store.packs || {}, { [g.id]: st }); save();
        packNow = st; reskinCards(play.ex.group, st); renderVariants(g); updateScore();
        renderRules(g); // open or not, so it names the cards as they are now
        if (play.phase === 'choose') { renderChoices(play.moves); setMsg(turnName(), (play.P.prompt ? play.P.prompt() : '')); }
      });
      box.appendChild(b);
    }
  }
  if (play.resumed) { const b = document.createElement('button'); b.textContent = 'New game'; b.addEventListener('click', restartTable); box.appendChild(b); }
  // On-off rules, such as Hex's swap rule. Changing one restarts the game, like a variant.
  for (const t of g.toggles || []) {
    const on = toggleOn(g, t), b = document.createElement('button');
    b.textContent = `${t.label}: ${on ? 'on' : 'off'}`; b.setAttribute('aria-pressed', String(on));
    b.addEventListener('click', () => {
      store.toggles = store.toggles || {}; store.toggles[g.id] = Object.assign(store.toggles[g.id] || {}, { [t.id]: !on }); save();
      restartTable();
    });
    box.appendChild(b);
  }
  if (!g.variants) return;
  const label = document.createElement('span'); label.textContent = g.variantLabel || 'Size'; box.appendChild(label);
  for (const v of g.variants) {
    const b = document.createElement('button'); b.textContent = v.label; b.setAttribute('aria-pressed', String(v.id === g.variant));
    b.addEventListener('click', () => {
      if (v.id === g.variant) return;
      store.variants = Object.assign(store.variants || {}, { [g.id]: v.id }); save();
      restartTable();
    });
    box.appendChild(b);
  }
}
// Help and settings (in the hall): how to explore, and which way dragging turns the view. At a table, the
// button shows the rules instead.
const helpPanel = $('#lm-helpPanel'), helpBtn = $('#lm-helpBtn');
function showHelp(on) {
  helpPanel.hidden = !on; helpBtn.setAttribute('aria-expanded', String(on));
  if (on) { renderLook(); helpPanel.querySelector('[aria-checked="true"]').focus({ preventScroll: true }); }
}
function renderLook() {
  const pull = !!store.lookPull;
  for (const b of helpPanel.querySelectorAll('[data-look]')) b.setAttribute('aria-checked', String((b.dataset.look === 'pull') === pull));
  $('#lm-lookNote').textContent = pull ? 'Like moving a photo: drag right and the view swings left; drag down to look up.' : 'Like turning your head: drag right to look right, drag up to look up.';
}
for (const b of helpPanel.querySelectorAll('[data-look]')) b.addEventListener('click', () => { store.lookPull = b.dataset.look === 'pull'; save(); renderLook(); });
helpPanel.querySelector('.seg').addEventListener('keydown', e => { // arrow keys move between the two choices
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault(); store.lookPull = !store.lookPull; save(); renderLook(); helpPanel.querySelector('[aria-checked="true"]').focus();
});
$('#lm-helpTour').addEventListener('click', () => { showHelp(false); goStop(0); });
$('#lm-helpClose').addEventListener('click', () => { showHelp(false); helpBtn.focus({ preventScroll: true }); });
helpPanel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); showHelp(false); helpBtn.focus({ preventScroll: true }); } e.stopPropagation(); });
helpBtn.addEventListener('click', () => { if (mode === 'gallery') showHelp(helpPanel.hidden); else $('#lm-rules').hidden = !$('#lm-rules').hidden; });

/* ------------------------------------------------------------- music
 * The soundtrack: two pieces for the entrance hall, two for each wing, and the main theme, which plays under
 * the credits, all made for the Archives (docs/soundtrack.md). The entrance hall's music fades in at the
 * visitor's first click, tap or key, as browsers require. Each place's two pieces take turns, and walking into
 * another wing, or back to the entrance, crossfades to its music once the visitor has been there a moment, so
 * passing an arch does not chop and change. That is "Follow the hall". The credits play the main theme, and
 * closing them goes back to the music of where the visitor stands. The music button opens the soundtrack
 * panel, where the visitor can pause, skip, seek, or pick any piece; once they pick, the music plays through
 * the list "In order" until they choose to follow the hall again. It drops while the visitor sits at a table or the tour reads aloud,
 * and pauses with the tab. The files stream from music/ beside the page (data-music on #lm-app points
 * elsewhere, as the WordPress plugin does), so nothing loads until it plays; if they are not there, the
 * button goes away. */
const MUSIC_WINGS = ['The First Boards', 'Strategy Takes the Table', 'Kings, Cards and Courts', 'Printed Boards and Parlour Tables', 'The Modern Board Game', 'Games of the World'];
// Every piece in list order, with its length (seconds) so the list can show it before anything has loaded.
// Each piece's set: 'lobby' (the entrance hall), 'w0' to 'w5' (the wings), or 'credits'.
const MUSIC_TRACKS = [['lobby-a', 215], ['lobby-b', 208], ['wing1-a', 103], ['wing1-b', 139], ['wing2-a', 174], ['wing2-b', 188],
  ['wing3-a', 158], ['wing3-b', 152], ['wing4-a', 135], ['wing4-b', 127], ['wing5-a', 145], ['wing5-b', 149], ['wing6-a', 166], ['wing6-b', 60],
  ['credits-a', 107], ['credits-b', 98]]
  .map(([name, len]) => {
    const kind = name.replace(/-.$/, ''), w = kind.startsWith('wing') ? +kind[4] - 1 : -1;
    return { name, len, set: w >= 0 ? 'w' + w : kind, take: name.endsWith('-a') ? 'First take' : 'Second take',
      title: kind === 'lobby' ? 'The Entrance Hall' : kind === 'credits' ? 'Librarium (Main Theme)' : `Wing ${ROMAN_WINGS[w + 1]}: ${MUSIC_WINGS[w]}` };
  });
const trackOf = name => MUSIC_TRACKS.find(t => t.name === name);
const clockOf = s => { s = Math.max(0, Math.round(s || 0)); return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; };

const music = (() => {
  const BASE = (root.dataset.music || 'music/').replace(/\/?$/, '/');
  const SETS = {};
  for (const t of MUSIC_TRACKS) (SETS[t.set] = SETS[t.set] || []).push(t.name);
  const VOL = 0.5, SEATED = 0.45, READING = 0.35, FADE = 2.5, QUICK = 0.6, SETTLE = 2.5;
  const turn = {}; // the next take to play from each set
  let on = store.music !== false, unlocked = false, broken = false, follow = true, rolling = false, followAfter = true;
  let ctx = null, decks = [], cur = null, playing = null, want = null, wantSince = 0, timer = 0, fade = FADE;
  const listeners = [];
  const changed = () => listeners.forEach(fn => fn());

  // Two decks, so one piece can fade out while the next fades in. Each runs through a gain node where the
  // browser has Web Audio (iOS ignores an audio element's volume), or sets the element's volume where not.
  function deck() {
    const el = new Audio(); el.preload = 'none';
    const d = { el, mix: 0, to: 0, gain: null, name: null };
    if (ctx) { try { const src = ctx.createMediaElementSource(el); d.gain = ctx.createGain(); d.gain.gain.value = 0; src.connect(d.gain); d.gain.connect(ctx.destination); } catch (e) { d.gain = null; } }
    el.addEventListener('ended', () => { if (d === cur) ended(); });
    el.addEventListener('error', () => { if (d.name) fail(); });
    return d;
  }
  function fail() { // no music files here (a build without them, or offline before they were heard)
    broken = true; halt();
    if (musicBtn) { musicBtn.hidden = true; openMusic(false); }
  }
  function make() {
    if (decks.length) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { try { ctx = new AC(); } catch (e) { ctx = null; } }
    decks = [deck(), deck()];
  }
  const entranceZ = () => HALL.zNear - LAYOUT.first / 2; // before the first exhibit
  const zone = () => { const z = cam.pos.z; return z > entranceZ() ? 'lobby' : 'w' + Math.min(5, wingOf(z)); };
  // Start one piece, crossfading from the last.
  function play(name, { quick = false } = {}) {
    if (broken || !on || !unlocked) return;
    const t = trackOf(name), d = decks.find(x => x !== cur) || decks[0];
    if (cur) cur.to = 0;
    fade = quick ? QUICK : FADE;
    d.name = name; d.el.src = BASE + name + '.mp3'; d.el.currentTime = 0;
    d.mix = 0; d.to = 1;
    const p = d.el.play(); if (p && p.catch) p.catch(() => {});
    cur = d; playing = t.set;
    turn[t.set] = (SETS[t.set].indexOf(name) + 1) % SETS[t.set].length;
    mixNow(); changed();
  }
  const fromSet = (set, opts) => play(SETS[set][turn[set] || 0], opts);
  // A piece ended. Under the credits: the main theme's other take. In order: the next in the list. Following
  // the hall: the other take of where the visitor is.
  function ended() {
    if (rolling) fromSet('credits');
    else if (!follow) step(1, false);
    else fromSet(zone());
  }
  function step(by, quick = true) {
    const i = cur ? MUSIC_TRACKS.findIndex(t => t.name === cur.name) : -1;
    play(MUSIC_TRACKS[(i + by + MUSIC_TRACKS.length) % MUSIC_TRACKS.length].name, { quick });
  }
  function level() {
    let v = VOL;
    if (mode === 'play') v *= SEATED;
    if (narrator.speaking) v *= READING;
    return v;
  }
  function mixNow() {
    const v = level(), now = ctx ? ctx.currentTime : 0;
    for (const d of decks) {
      const g = d.mix * v;
      if (d.gain) d.gain.gain.setTargetAtTime(g, now, 0.12); else d.el.volume = Math.max(0, Math.min(1, g));
    }
  }
  function tick() {
    if (!cur || !on || broken) return;
    const dt = 0.25;
    for (const d of decks) {
      if (d.mix < d.to) d.mix = Math.min(d.to, d.mix + dt / fade);
      else if (d.mix > d.to) { d.mix = Math.max(d.to, d.mix - dt / fade); if (d.mix === 0 && d !== cur) { d.el.pause(); d.name = null; } }
    }
    mixNow();
    // Seated, the visitor stays put and the music carries on.
    if (follow && mode !== 'play') {
      const z = zone(), now = performance.now();
      if (z !== want) { want = z; wantSince = now; }
      else if (z !== playing && now - wantSince > SETTLE * 1000) fromSet(z);
    }
  }
  function halt() { // stop everything (the files are missing)
    clearInterval(timer); timer = 0;
    for (const d of decks) { d.el.pause(); d.mix = d.to = 0; d.name = null; }
    cur = null; playing = null; changed();
  }
  function run() {
    wake();
    if (!timer) timer = setInterval(tick, 250);
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  // Make the decks inside a click, tap or key (iOS will only start audio from one), and wake the second deck
  // there too, or iOS refuses it when the first piece ends.
  function wake() {
    if (decks.length) return;
    make();
    const spare = decks[1]; spare.el.src = BASE + 'lobby-b.mp3';
    const p = spare.el.play(); if (p && p.then) p.then(() => { if (spare !== cur) spare.el.pause(); }).catch(() => {});
  }
  const api = {
    get on() { return on; },
    get broken() { return broken; },
    get follow() { return follow; },
    get rolling() { return rolling; },
    get track() { return cur ? cur.name : null; },
    get time() { return cur ? cur.el.currentTime : 0; },
    get length() { return cur ? (isFinite(cur.el.duration) ? cur.el.duration : trackOf(cur.name).len) : 0; },
    get decks() { return decks.map(d => ({ name: d.name, mix: +d.mix.toFixed(2), to: d.to, time: +d.el.currentTime.toFixed(1), paused: d.el.paused, gain: d.gain ? +d.gain.gain.value.toFixed(3) : d.el.volume })); },
    onChange(fn) { listeners.push(fn); },
    skip() { if (cur) cur.el.currentTime = Math.max(0, api.length - 1); }, // the end of the piece playing (for tests)
    // The first click, tap or key: the music of where the visitor is (the entrance hall, unless a link
    // brought them further in).
    unlock() {
      if (unlocked) return; unlocked = true;
      if (!on || broken || rolling) return;
      run(); fromSet(zone());
    },
    // The credits: the main theme from its start, while they roll; then back to what was playing before
    // (the music of where the visitor stands, when following the hall). Paused music stays paused.
    credits(v) {
      if (v === rolling || broken) return;
      rolling = v;
      if (v) {
        followAfter = follow; follow = false; unlocked = true; turn.credits = 0;
        if (on) { run(); fromSet('credits', { quick: true }); } else changed();
      } else if (followAfter) api.setFollow(true);
      else changed();
    },
    // Pause keeps the place; playing again picks up where it left off.
    set(v) {
      on = v; store.music = v; save();
      if (!unlocked || broken) { changed(); return; }
      if (!v) { for (const d of decks) d.el.pause(); changed(); return; }
      run();
      if (cur) { const p = cur.el.play(); if (p && p.catch) p.catch(() => {}); changed(); }
      else fromSet(rolling ? 'credits' : follow ? zone() : 'lobby');
    },
    // The visitor picks a piece: it plays now, and the list plays on in order from it.
    choose(name) {
      if (broken) return;
      unlocked = true; follow = false; followAfter = false;
      if (!on) { on = true; store.music = true; save(); }
      run(); play(name, { quick: true });
    },
    next() { if (broken) return; unlocked = true; follow = false; on = true; store.music = true; save(); run(); step(1); },
    prev() {
      if (broken) return; unlocked = true; follow = false; on = true; store.music = true; save(); run();
      if (cur && cur.el.currentTime > 4) { cur.el.currentTime = 0; const p = cur.el.play(); if (p && p.catch) p.catch(() => {}); changed(); } else step(-1); // as a player does: back to the start first
    },
    seek(frac) { if (cur && isFinite(cur.el.duration)) { cur.el.currentTime = Math.max(0, Math.min(0.999, frac)) * cur.el.duration; changed(); } },
    setFollow(v) {
      follow = v; if (rolling) followAfter = v; changed();
      if (v && on && unlocked && !broken && !rolling) { run(); const z = zone(); if (z !== playing) fromSet(z, { quick: true }); }
    },
  };
  document.addEventListener('visibilitychange', () => {
    if (!cur || !on) return;
    if (document.hidden) { cur.el.pause(); if (ctx) ctx.suspend(); }
    else { if (ctx) ctx.resume(); const p = cur.el.play(); if (p && p.catch) p.catch(() => {}); }
  });
  return api;
})();

/* The soundtrack panel: what is playing, pause, previous and next, a bar to seek with, Follow the hall or In
 * order, and every piece in the list. The music button opens and closes it. */
const musicBtn = $('#lm-musicBtn'), musicPanel = $('#lm-music');
function openMusic(on) {
  if (!musicPanel) return;
  musicPanel.hidden = !on; musicBtn.setAttribute('aria-expanded', String(on));
  if (on) { renderMusic(); const b = $('#lm-musicList [aria-current]') || $('#lm-musicPlay'); b.focus({ preventScroll: true }); if (b.scrollIntoView && b.closest('#lm-musicList')) b.closest('li').scrollIntoView({ block: 'nearest' }); }
  else if (musicPanel.contains(document.activeElement)) musicBtn.focus({ preventScroll: true });
}
function renderMusicBtn() {
  if (!musicBtn) return;
  const t = music.track && trackOf(music.track);
  musicBtn.classList.toggle('off', !music.on);
  musicBtn.setAttribute('aria-label', 'Soundtrack: ' + (!music.on ? 'paused' : t ? t.title : 'on'));
  musicBtn.title = !music.on ? 'Soundtrack (paused)' : t ? `${t.title} · ${t.take.toLowerCase()}` : 'Soundtrack';
}
function renderMusicNow() {
  const t = music.track && trackOf(music.track), len = music.length, at = music.time;
  $('#lm-musicNow').textContent = t ? t.title : 'Nothing playing yet';
  $('#lm-musicTake').textContent = t ? t.take : 'Press play, or pick a piece below';
  const seek = $('#lm-musicSeek');
  if (document.activeElement !== seek || !seek.dataset.drag) seek.value = len ? Math.round(1000 * at / len) : 0;
  seek.disabled = !t;
  seek.setAttribute('aria-valuetext', t ? `${clockOf(at)} of ${clockOf(len)}` : 'Not playing');
  $('#lm-musicAt').textContent = clockOf(at); $('#lm-musicLen').textContent = clockOf(len);
}
function renderMusic() {
  renderMusicBtn();
  if (!musicPanel || musicPanel.hidden) return;
  const playBtn = $('#lm-musicPlay'), playing = music.on && !!music.track;
  playBtn.classList.toggle('pause', playing);
  playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  $('#lm-musicFollow').setAttribute('aria-pressed', String(music.follow));
  $('#lm-musicOrder').setAttribute('aria-pressed', String(!music.follow));
  for (const b of musicPanel.querySelectorAll('#lm-musicList button')) {
    if (b.dataset.track === music.track) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    b.classList.toggle('paused', b.dataset.track === music.track && !music.on);
  }
  renderMusicNow();
}
if (musicBtn && musicPanel) {
  // The list, by wing.
  const list = $('#lm-musicList'), groups = {};
  for (const t of MUSIC_TRACKS) {
    if (!groups[t.set]) {
      const li = document.createElement('li'), h = document.createElement('h3'), r = document.createElement('span'), n = document.createElement('span'), ul = document.createElement('ul');
      const w = t.set[0] === 'w' ? +t.set[1] : -1;
      r.className = 'r'; r.textContent = w >= 0 ? ROMAN_WINGS[w + 1] : t.set === 'lobby' ? '⌂' : '★'; r.setAttribute('aria-hidden', 'true');
      n.textContent = w >= 0 ? `Wing ${ROMAN_WINGS[w + 1]}: ${MUSIC_WINGS[w]}` : t.set === 'lobby' ? 'The Entrance Hall' : 'Credits: Librarium (Main Theme)';
      h.append(r, n); li.append(h, ul); list.appendChild(li); groups[t.set] = ul;
    }
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.track = t.name;
    const eq = document.createElement('span'); eq.className = 'eq'; eq.setAttribute('aria-hidden', 'true'); eq.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
    const name = document.createElement('span'); name.className = 'tk'; name.textContent = t.take;
    const len = document.createElement('span'); len.className = 'len'; len.textContent = clockOf(t.len);
    b.append(eq, name, len);
    b.setAttribute('aria-label', `${t.title}, ${t.take.toLowerCase()}, ${clockOf(t.len)}`);
    b.addEventListener('click', () => music.choose(t.name));
    li.appendChild(b); groups[t.set].appendChild(li);
  }
  musicBtn.addEventListener('click', () => openMusic(musicPanel.hidden));
  $('#lm-musicClose').addEventListener('click', () => openMusic(false));
  $('#lm-musicPlay').addEventListener('click', () => music.set(!(music.on && music.track)));
  $('#lm-musicPrev').addEventListener('click', () => music.prev());
  $('#lm-musicNext').addEventListener('click', () => music.next());
  $('#lm-musicFollow').addEventListener('click', () => music.setFollow(true));
  $('#lm-musicOrder').addEventListener('click', () => { if (music.follow) music.setFollow(false); });
  const seek = $('#lm-musicSeek');
  seek.addEventListener('pointerdown', () => { seek.dataset.drag = '1'; });
  seek.addEventListener('change', () => { delete seek.dataset.drag; music.seek(seek.value / 1000); });
  seek.addEventListener('input', () => { $('#lm-musicAt').textContent = clockOf(seek.value / 1000 * music.length); });
  // Keys stay in the panel (arrows seek rather than walk); Esc closes it.
  musicPanel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); openMusic(false); }
    e.stopPropagation();
  });
  music.onChange(renderMusic);
  setInterval(() => { if (!musicPanel.hidden) renderMusicNow(); }, 500);
  renderMusic();
}
['pointerdown', 'keydown'].forEach(t => root.addEventListener(t, () => music.unlock(), { once: true, capture: true }));
/* ------------------------------------------------------------- credits
 * The credits: a slow roll over the hall, set like the end of a film, while the main theme plays. It lists
 * who the Archives were made for, every exhibit wing by wing, the soundtrack, and what the hall is built
 * with. It rolls up by itself in about the length of the theme. Wheel, drag or keys move it, and it carries
 * on after a moment; Pause holds it. With reduced motion it does not roll at all: it is a page to scroll.
 * Opened from the lectern at the end of the hall and from the soundtrack panel; Esc or × closes it, and the
 * music goes back to where the visitor stands. */
const creditsBox = $('#lm-credits');
const credits = (() => {
  if (!creditsBox) return { open() {}, get on() { return false; } };
  const roll = $('#lm-creditsRoll'), body = $('#lm-creditsBody'), pauseBtn = $('#lm-creditsPause');
  const DURATION = 100; // seconds to roll from the title to the last card, about the main theme's first take
  const HOLD = 3.5;     // seconds a hand on the wheel, finger or key holds the roll before it carries on
  let built = false, on = false, paused = false, hold = 0, pos = 0, set = 0, last = 0, speed = 0, raf = 0, opener = null;

  // The roll's text. Everything listed is read from the hall's own data, so it stays true as exhibits change.
  function build() {
    if (built) return; built = true;
    const el = (tag, cls, text, parent = body) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.appendChild(e); return e; };
    const head = el('header', 'crtitle');
    el('h2', null, 'Librarium', head).id = 'lm-creditsTitle';
    el('p', 'crsub', 'Archives', head);
    el('p', 'crtag', 'A playable history of board and card games', head);

    const block = (label) => { const s = el('section', 'crblock'); el('h3', 'crlabel', label, s); return s; };
    const pair = (s, role, name, href) => {
      const p = el('p', 'crpair', null, s); el('span', 'crrole', role, p);
      if (href) { const a = el('a', 'crname', name, p); a.href = href; a.target = '_blank'; a.rel = 'noopener'; } else el('span', 'crname', name, p);
    };

    const made = block('Made for');
    const next = STOPS.find(s => s.id === 'next');
    const house = el('a', 'crhouse', 'Librarium Games', made); house.href = 'https://librarium.games/'; house.target = '_blank'; house.rel = 'noopener';
    if (next && next.games) {
      const g = el('p', 'crgames', null, made);
      next.games.forEach((x, i) => { if (i) el('span', 'crdot', ' · ', g); el('span', null, x.name, g); });
    }

    const ex = block('The exhibits');
    for (let w = 1; w <= 6; w++) {
      const wing = el('div', 'crwing', null, ex);
      const h = el('h4', null, null, wing); el('span', 'crnum', ROMAN_WINGS[w], h); el('span', null, MUSIC_WINGS[w - 1], h);
      const ul = el('ul', null, null, wing);
      for (const s of STOPS) {
        if (s.wing !== w || !isExhibit(s)) continue;
        const li = el('li', null, null, ul); el('span', 'crex', s.title, li); el('span', 'crdate', s.date, li);
      }
    }

    const mu = block('The soundtrack');
    const pieces = el('ul', 'crpieces', null, mu);
    for (const t of MUSIC_TRACKS) if (t.take === 'First take') el('li', null, t.title, pieces);
    el('p', 'crnote', 'Two takes of each, made with Suno for Librarium Games', mu);

    const tools = block('Built with');
    pair(tools, 'The hall', 'three.js', 'https://threejs.org/');
    pair(tools, 'The lettering', 'Almendra SC, Amethysta and Montserrat');
    pair(tools, 'Online play', 'Cloudflare Workers');

    const by = block('Design and development');
    pair(by, 'Built by', 'Jeremy Anderson Tech', 'https://jeremyanderson.tech/');

    const end = el('section', 'crend');
    el('p', 'crmark', 'Librarium', end);
    el('p', 'crthanks', 'Thank you for visiting', end);
    const back = el('button', 'btn', 'Back to the hall', end); back.type = 'button'; back.id = 'lm-creditsBack';
    back.addEventListener('click', () => open(false));
  }

  // The roll starts with the title low on the screen and ends with the last card in the middle.
  function measure() {
    const h = roll.clientHeight, endCard = body.lastElementChild;
    body.style.paddingTop = Math.round(h * 0.62) + 'px';
    body.style.paddingBottom = Math.max(0, Math.round(h / 2 - (endCard ? endCard.offsetHeight / 2 : 0))) + 'px';
    speed = Math.max(12, (roll.scrollHeight - h) / DURATION);
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t;
    if (paused || reduceMotion) return;
    // Moved some other way (a scrollbar, a screen reader, a script): the roll holds there, then carries on.
    if (Math.abs(roll.scrollTop - set) > 2) { hold = HOLD; set = roll.scrollTop; }
    if (hold > 0) { hold -= dt; pos = set = roll.scrollTop; return; }
    const max = roll.scrollHeight - roll.clientHeight;
    if (pos >= max) return; // the end: the last card stays
    pos = Math.min(max, pos + speed * dt);
    roll.scrollTop = pos; set = roll.scrollTop;
  }
  const nudge = () => { hold = HOLD; };
  function setPaused(v) {
    paused = v; pauseBtn.setAttribute('aria-pressed', String(v));
    pauseBtn.textContent = v ? 'Roll on' : 'Pause';
    if (!v) pos = set = roll.scrollTop;
  }
  function open(v) {
    if (v === on) return;
    on = v;
    if (v) {
      opener = document.activeElement;
      stopTour(); narrator.stop();
      if (typeof openMusic === 'function') openMusic(false);
      build();
      creditsBox.hidden = false; root.classList.add('crediting');
      measure(); roll.scrollTop = pos = set = 0; hold = 0; last = 0;
      setPaused(reduceMotion); pauseBtn.hidden = reduceMotion;
      music.credits(true);
      $('#lm-creditsClose').focus({ preventScroll: true });
      raf = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(raf);
      creditsBox.hidden = true; root.classList.remove('crediting');
      music.credits(false);
      if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
    }
  }
  roll.addEventListener('wheel', nudge, { passive: true });
  roll.addEventListener('touchstart', nudge, { passive: true });
  roll.addEventListener('pointerdown', nudge);
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  $('#lm-creditsClose').addEventListener('click', () => open(false));
  // Keys stay here (arrows move the roll rather than walk the hall); Esc closes.
  creditsBox.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); open(false); return; }
    const step = { ArrowDown: 60, ArrowUp: -60, PageDown: roll.clientHeight * 0.8, PageUp: -roll.clientHeight * 0.8, ' ': roll.clientHeight * 0.8, Home: -1e6, End: 1e6 }[e.key];
    if (step == null || e.target.closest('button,a') && e.key === ' ') return;
    e.preventDefault(); nudge(); roll.scrollTop += step; pos = set = roll.scrollTop;
  });
  window.addEventListener('resize', () => { if (on) { const f = roll.scrollTop / Math.max(1, roll.scrollHeight); measure(); roll.scrollTop = pos = f * roll.scrollHeight; set = roll.scrollTop; } });
  return { open, get on() { return on; } };
})();
const creditsBtn = $('#lm-musicCredits');
if (creditsBtn) creditsBtn.addEventListener('click', () => credits.open(true));
/* ------------------------------------------------------------- play table */
const play = { ex: null, game: null, P: null, token: 0, phase: 'idle', roll: null, moves: [], rings: [], halos: new Map(), byMesh: new Map(), glowing: new Set(), selected: null, hover: null, twoStep: false };
const ringGeo = new THREE.TorusGeometry(0.05, 0.008, 8, 36);
const ringHitGeo = new THREE.CircleGeometry(0.062, 24); // the whole ring face is clickable, not just its outline
const RING_COLOR = { gold: 0xffb21f, ember: 0xff6a1a };
// Every mark sits on a dark band a little wider than itself, so it reads on a pale board as well as a dark one,
// over a faint wash of its own colour that shows which square it means.
const ringEdgeGeo = new THREE.TorusGeometry(0.05, 0.0135, 8, 36), ringFillGeo = new THREE.CircleGeometry(0.043, 28);
const RING_EDGE = new THREE.MeshBasicMaterial({ color: 0x140a03, transparent: true, opacity: 0.78, depthWrite: false });
const RING_FILL = { gold: new THREE.MeshBasicMaterial({ color: RING_COLOR.gold, transparent: true, opacity: 0.2, depthWrite: false }), ember: new THREE.MeshBasicMaterial({ color: RING_COLOR.ember, transparent: true, opacity: 0.22, depthWrite: false }) };
const RING_EDGE_SOFT = new THREE.MeshBasicMaterial({ color: 0x140a03, transparent: true, opacity: 0.3, depthWrite: false });
function markMesh(geo, mat, tone, soft) { // a ring with its dark band and its wash, all lying flat
  const ring = new THREE.Mesh(geo, mat); ring.rotation.x = -Math.PI / 2;
  const edge = new THREE.Mesh(ringEdgeGeo, soft ? RING_EDGE_SOFT : RING_EDGE); edge.position.z = -0.0006; edge.renderOrder = -1; ring.add(edge);
  if (tone) { const fill = new THREE.Mesh(ringFillGeo, RING_FILL[tone]); fill.position.z = -0.0003; ring.add(fill); }
  return ring;
}
function glowMats(obj) {
  if (obj.userData.mats) return obj.userData.mats;
  const a = []; obj.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { if (m.emissive) a.push(m); }); });
  obj.userData.mats = a; return a;
}
async function startGame(ex) {
  stopTour(); narrator.stop();
  if (mode !== 'gallery') return;
  buildExhibit(ex); // in case the visitor got here before it was built
  mode = 'play'; if (!helpPanel.hidden) showHelp(false);
  const g = GAMES[ex.game], P = PRES[ex.game];
  play.ex = ex; play.game = g; play.P = P; play.token++;
  packNow = packFor(g); // the cards are drawn in the pack chosen for this table
  play.phase = 'idle'; play.moves = []; play.selected = null; // nothing from the last table carries over during the glide
  $('#lm-choices').hidden = true;
  g.surface = ex.surface;
  // Online, the table is set as the room's: the host's variant and rules, and the server's game (23b-online.js).
  const on = play.online && play.online.game === g.id ? play.online : null;
  if (!on) play.online = null;
  if (g.variants) g.setVariant(on ? on.settings.variant ?? g.variant : (store.variants || {})[g.id] || g.variant);
  for (const t of g.toggles || []) g.setToggle(t.id, on ? !!(on.settings.toggles || {})[t.id] : toggleOn(g, t));
  if (g.seatCounts) g.seats = on ? on.n : playersChosen(g).n; // a card table whose seats are chosen: how many sit at it
  const seats = play.seats = on ? null : seatsFor(g); // a table for more than two (19-sound.js)
  play.hotseat = on ? true : seats ? seats.includes('friend') : friendOn(g);
  if (!on) delete g.people; // the seats people played online, at a table for three or four, stay online
  if (g.maxPlayers) { g.players = on ? on.n : seats ? seats.length : playersChosen(g).n; g.names = null; } // online, the room's count (its names come with the state)
  if (seatedHere(g) && !on) { g.names = null; if (seats) g.people = seats.map(k => k !== 'scribe'); } // friends here: every seat by its name, as online
  play.view = 0; // the seat whose hand this screen shows (it changes hands at a card table with friends here)
  g.init();
  if (seats && PASS_FOUR.has(g.id)) { // the rules name each army by its colour; the hall names a Scribe's as such
    g.colours = g.SEATS.slice();
    g.names = seats.map((k, s) => (k === 'scribe' ? `The ${g.SEATS[s].toLowerCase()} Scribe` : g.SEATS[s]));
  } else if (seats && HIDDEN_SEATS.has(g.id)) { // a card table: each seat by its place, South, West…
    g.names = seats.map((k, s) => g.who(s));
  } else if (seats) { // the rules name every seat: you (when you are the only person here), a friend by colour, or a Scribe
    const one = seats.filter(k => k !== 'scribe').length === 1;
    g.names = seats.map((k, s) => (k === 'you' && one ? 'You' : k === 'scribe' ? `The ${g.colours[s].toLowerCase()} Scribe` : g.colours[s]));
  }
  if (g.human) g.human = seats ? seats.map(k => k !== 'scribe') : [true, !!play.hotseat]; // engines that ask a person for choices the Scribe makes by itself
  play.resumed = on ? false : loadGame(g);
  if (on) Object.assign(g, R.unpackState(on.snap.state));
  renderVariants(g);
  P.setup(ex);
  play.turnNo = 0; play.coachSeen = new Set(); $('#lm-coach').hidden = true; $('#lm-choices').classList.remove('replaybar');
  $('#lm-replayBtn').hidden = true; startHistory();
  showPlacard(false); $('#lm-hint').style.opacity = 0; rail.hidden = true; index.hidden = true; indexBtn.setAttribute('aria-expanded', 'false');
  root.classList.add('playing');
  resetView(true); updateJoy();
  $('#lm-hud').hidden = false; $('#lm-win').hidden = true; $('#lm-rules').hidden = true;
  $('#lm-hudTitle').textContent = g.name + (on ? ' · online' : '');
  $('#lm-throwBtn').hidden = !g.dice; $('#lm-dice').hidden = !g.dice;
  $('#lm-passBtn').hidden = !(g.canPass || g.stopLabel); $('#lm-passBtn').disabled = true;
  $('#lm-passBtn').textContent = g.stopLabel || 'Pass';
  play.undo = []; play.hintCount = 0;
  $('#lm-hintBtn').hidden = !canHint(g) || !!on; $('#lm-undoBtn').hidden = !UNDO_OK.has(g.id) || !!on; // online, no take-backs and no help from the Scribe
  $('#lm-saveBtn').hidden = !(on ? net.lobby : SAVE_OK.has(g.id) || HOTSEAT.has(g.id)); // online, a desk room's game is saved by the server, sealed
  $('#lm-winLeave').textContent = on && net.lobby ? 'Back to the room' : 'Back to the hall';
  refreshAids();
  renderRules(g);
  if (!store.rulesSeen[g.id]) { $('#lm-rules').hidden = false; store.rulesSeen[g.id] = true; save(); }
  clearLastMove();
  if (g.dice) renderDice(g, null);
  updateScore();
  if (on) setMsg('Online', 'Sitting down…', true);
  else if (g.names) { const f = g.toMove !== undefined ? g.toMove : g.first; setMsg(g.names[f], f === 0 ? '' : `${g.names[f]} ${g.v ? g.v(f, 'move', 'moves') : 'moves'} first.`); } // a table for more than two: by name
  else setMsg(g.first === 0 ? 'Your turn' : scribeName(g), g.first === 0 ? '' : `${scribeName(g)} moves first.`);
  await flyToPlay(ex);
  if (on) { if (play.online === on && mode === 'play') onlineSeated(); return; }
  if (play.resumed) {
    beginTurn(play.resumeTurn || 0);
    if (play.hotseat) toast('Your saved game is back on the table, as you left it.');
    else setMsg('Your turn', 'Your saved game is back on the table, as you left it. ' + P.prompt());
    return;
  }
  beginTurn(g.first, true);
}

/* ---------------------------------------------------- hints and undo
 * Hint asks the Sharp Scribe what it would play in your seat and lights that
 * move. Undo takes the table back to the start of your previous turn. Both copy
 * the engine's data fields first, so nothing the Scribe tries can leak out. */
// Only tables whose pieces are rebuilt entirely from the engine's state can be taken back.
const UNDO_OK = new Set(['patience', 'chess', 'xiangqi', 'janggi', 'makruk', 'shatranj', 'chaturanga', 'lewischess', 'courier', 'rithmo', 'draughts', 'tablut', 'halma', 'reversi', 'jungle', 'mutorere', 'oware', 'kalah', 'idraughts', 'hnefatafl', 'go', 'morris', 'morabaraba', 'brandubh', 'foxgeese', 'dotsboxes', 'alquerque', 'konane', 'fanorona', 'shogi', 'bao', 'chinese', 'hex', 'gomoku', 'seega', 'baghchal', 'latrunculi']);
// At dice tables the Hint weighs the moves this throw allows; where the moves are fixed (the Goose, Snakes and
// Ladders, the Mansion, Hazard's bets) there is nothing to weigh.
const DICE_HINT = new Set(['ur', 'senet', 'tables', 'nard', 'xii', 'yut', 'pachisi', 'ludo', 'patolli', 'tab', 'hounds', 'lifegame']);
const canHint = g => !!g.aiPlan && (g.dice ? DICE_HINT.has(g.id) : !['mahjong', 'landlord', 'cribbage', 'tarocchi', 'dominoes', 'piquet', 'bezique', 'scopa', 'euchre', 'karnoffel', 'ombre', 'ganjifa', 'conquian', 'cassino', 'hearts', 'pinochle', 'skat', 'primero', 'madiao', 'popejoan', 'nainjaune', 'bellhammer', 'faro', 'ecarte', 'gin', 'spades', 'bridge', 'fourseasons', 'chaturaji'].includes(g.id));
function copyState(g) {
  const out = {}, d = Object.getOwnPropertyDescriptors(g);
  for (const k of Object.keys(d)) if ('value' in d[k] && typeof d[k].value !== 'function' && k !== 'rules' && k !== 'source' && k !== 'surface') out[k] = d[k].value;
  return structuredClone(out);
}
function refreshAids() {
  const g = play.game; if (!g) return;
  const mine = play.phase === 'choose' && personAt(play.cur || 0);
  $('#lm-hintBtn').disabled = !mine;
  $('#lm-undoBtn').disabled = !(mine && !play.hotseat && play.undo && play.undo.length > 1);
}
function rememberTurn() {
  if (!UNDO_OK.has(play.game.id) || play.hotseat) return;
  try {
    play.undo.push(copyState(play.game)); play.undoH.push(play.history ? play.history.length : 0); // and where the move list stood
    if (play.undo.length > 60) { play.undo.shift(); play.undoH.shift(); }
  } catch (e) { /* a state that cannot be copied: no undo for it */ }
  refreshAids();
}
$('#lm-undoBtn').addEventListener('click', () => {
  if (play.phase !== 'choose' || play.cur !== 0 || play.undo.length < 2) return;
  const g = play.game, P = play.P;
  play.undo.pop(); const back = play.undo.pop();
  play.undoH.pop(); const h = play.undoH.pop(); if (play.history && h !== undefined) { play.history.length = h; renderMoves(); }
  play.token++; clearHighlights(); clearLastMove(); $('#lm-choices').hidden = true;
  settleTweens();
  Object.assign(g, structuredClone(back));
  P.setup(play.ex);
  updateScore();
  beginTurn(0);
  setMsg('Your turn', 'Taken back: the board is as it was at the start of your last turn. ' + P.prompt());
});
$('#lm-hintBtn').addEventListener('click', async () => {
  if (play.phase !== 'choose') return;
  const g = play.game, tok = play.token, pl = play.hotseat || play.seats ? play.cur : 0, level = R.level();
  const moves = play.moves, before = copyState(g);
  setMsg(turnName(), 'The Scribe looks over your position…');
  $('#lm-hintBtn').disabled = true;
  await new Promise(r => setTimeout(r, 60));
  let plan = null;
  try {
    if (g.dice) { R.setLevel('sharp'); plan = g.aiPlan(pl, moves); } // the best use of this throw: quick, so on the page
    else plan = await scribe.plan(g, pl, 'sharp');
  } catch (e) { plan = null; } finally { R.setLevel(level); Object.assign(g, structuredClone(before)); }
  if (tok !== play.token || play.phase !== 'choose') return;
  const want = plan && plan[0], keys = ['kind', 'from', 'to', 'c', 'card', 'place', 'pit', 'i', 'n', 'line', 'over', 'swap', 'pass', 'label', 'drop', 'promo'];
  const same = (a, b) => keys.every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]));
  const whole = x => JSON.stringify(x, Object.keys(x).sort()); // the plan comes back from the worker as a copy: match it field by field
  const m = want && (moves.find(x => x === want) || moves.find(x => whole(x) === whole(want)) || moves.find(x => same(x, Object.assign({}, x, want)) && same(want, x)) || moves.find(x => same(x, want)));
  refreshAids();
  if (!m) { setMsg(turnName(), 'The Scribe has no clear advice here. ' + play.P.prompt()); return; }
  play.hintCount++;
  const mesh = (play.P.meshesFor(m) || []).find(Boolean);
  if (mesh && play.twoStep) { if (play.selected !== mesh) { if (play.selected) select(play.selected); select(mesh); } }
  play.hintMove = m; play.hover = play.rings.find(r => r.userData.move === m) || mesh || null;
  const why = explainHint(g, pl, m);
  setMsg(turnName(), (m.label ? `The Scribe would choose “${m.label}”. ` : `The Scribe would play the move now lit up${moveText(g, m) ? ` (${moveText(g, m)})` : ''}. `) + why + ' Play it, or choose your own.');
});

/* ---------------------------------------------------- saved games
 * A long game against the Scribe is kept in this browser at the start of each of
 * your turns (between tricks, at card tables), and comes back when you sit down
 * again. Only the engine's own state is kept; the table is rebuilt from it. */
const SAVE_OK = new Set(['ecarte', 'gin', 'spades', 'bridge', 'primero', 'madiao', 'popejoan', 'nainjaune', 'bellhammer', 'lattaque', 'faro', 'hearts', 'pinochle', 'skat', 'karnoffel', 'ombre', 'ganjifa', 'conquian', 'cassino', 'chess', 'xiangqi', 'janggi', 'makruk', 'shatranj', 'chaturanga', 'lewischess', 'courier', 'rithmo', 'whist', 'piquet', 'bezique', 'scopa', 'euchre', 'patience', 'draughts', 'tablut', 'halma', 'reversi', 'idraughts', 'hnefatafl', 'jungle', 'mutorere', 'oware', 'kalah', 'go', 'morris', 'morabaraba', 'brandubh', 'foxgeese', 'dotsboxes', 'alquerque', 'konane', 'fanorona', 'shogi', 'bao', 'chinese', 'hex', 'gomoku', 'seega', 'baghchal', 'latrunculi', 'mahjong']);
const SAVE_VERSION = 1;
// Mahjong is kept only when it is your turn to discard: the table is laid out again from the hands, melds and discards.
GAMES.mahjong.saveable = function () { return this.need.type === 'discard' && this.need.seat === 0 && this.winner === null; };
function engineState(g) { // plain data fields only: no methods, no getters
  const out = {}, d = Object.getOwnPropertyDescriptors(g);
  for (const k of Object.keys(d)) {
    if (!('value' in d[k]) || typeof d[k].value === 'function' || k === 'rules' || k === 'source' || k === 'surface') continue;
    out[k] = d[k].value;
  }
  return R.packState(out); // typed-array boards, Sets and Maps are tagged so they come back as they were
}
function saveGame() {
  const g = play.game;
  if (!g || !SAVE_OK.has(g.id) || play.hotseat || play.phase !== 'choose' || (g.trick && g.trick.length) || (g.stage && g.stage === 'exchange' && g.marked && g.marked.length)) return;
  if (g.ended && g.ended()) return;
  if (g.saveable && !g.saveable()) return;
  store.saves = store.saves || {};
  try { store.saves[g.id] = { v: SAVE_VERSION, variant: g.variant || null, state: JSON.parse(JSON.stringify(engineState(g))) }; save(); } catch (e) { /* too large or blocked: carry on unsaved */ }
}
function loadGame(g) {
  const s = (store.saves || {})[g.id];
  play.resumeTurn = 0;
  if (!s || s.v !== SAVE_VERSION || !(SAVE_OK.has(g.id) || (s.file && HOTSEAT.has(g.id)))) return false;
  if (!!s.hotseat !== !!play.hotseat) return false; // a game at one screen comes back at one screen, and one against the Scribe against the Scribe
  if ((s.variant || null) !== (g.variant || null)) return false;
  try { Object.assign(g, R.unpackState(JSON.parse(JSON.stringify(s.state)))); } catch (e) { clearSave(g.id); g.init(); return false; }
  play.resumeTurn = s.turn | 0;
  if (s.file) clearSave(g.id); // brought from a file: it is back on the table, and the file is still the player's
  return true;
}

/* A game to a file, and a file back to its table (the Save button and the Games Desk, 23b-online.js). Any game
 * the browser keeps between visits can be saved, and any two-player game at one screen, at the start of a
 * player's turn: before a throw at a dice table, or before a move at any other. */
const FILE_VERSION = 1;
function localSaveFile() {
  const g = play.game;
  if (!g || play.online || mode !== 'play' || !(SAVE_OK.has(g.id) || HOTSEAT.has(g.id))) return null;
  if (g.ended && g.ended()) return null;
  const mine = play.hotseat || play.cur === 0;
  if (g.dice ? !(play.phase === 'throw' && mine) : !(play.phase === 'choose' && mine)) return null;
  if ((g.trick && g.trick.length) || (g.stage === 'exchange' && g.marked && g.marked.length) || (g.saveable && !g.saveable())) return null;
  const toggles = {}; for (const t of g.toggles || []) toggles[t.id] = toggleOn(g, t);
  return { librarium: 'game-save', v: FILE_VERSION, game: g.id, name: g.name, saved: new Date().toISOString(), variant: g.variant || null, toggles,
    hotseat: !!play.hotseat, turn: play.hotseat ? play.cur : 0, state: JSON.parse(JSON.stringify(engineState(g))) };
}
// Returns why the file cannot be carried on, or nothing once its table is being laid out.
function loadSaveFile(d) {
  const g = GAMES[d.game], ex = STOPS.find(s => s.game === d.game);
  if (d.v !== FILE_VERSION || !g || !ex || !(SAVE_OK.has(g.id) || HOTSEAT.has(g.id)) || !d.state || typeof d.state !== 'object') return 'That saved game cannot be carried on here.';
  if (d.hotseat && !HOTSEAT.has(g.id)) return 'That saved game cannot be carried on here.';
  if (g.variants && d.variant != null && !g.variants.some(v => v.id === d.variant)) return 'That saved game is of a size or rules these Archives no longer have.';
  if (g.variants && d.variant != null) store.variants = Object.assign(store.variants || {}, { [g.id]: d.variant });
  if (g.toggles && d.toggles) store.toggles = Object.assign(store.toggles || {}, { [g.id]: Object.fromEntries(g.toggles.map(t => [t.id, !!d.toggles[t.id]])) });
  if (HOTSEAT.has(g.id)) store.opponent = Object.assign(store.opponent || {}, { [g.id]: d.hotseat ? 'friend' : 'scribe' });
  store.saves = store.saves || {};
  store.saves[g.id] = { v: SAVE_VERSION, variant: d.variant || null, state: d.state, hotseat: !!d.hotseat, turn: d.turn | 0, file: true };
  save();
  closeOnlinePanel();
  if (mode === 'play') { play.online = null; net.switching = true; leaveGame(); net.switching = false; } // a desk room stays open
  stopTour(); goStop(STOPS.indexOf(ex), false); showPlacard(false);
  startGame(ex);
  return '';
}
function clearSave(id) { if (store.saves && store.saves[id]) { delete store.saves[id]; save(); } }
/* ---------------------------------------------------- learning the game
 * A list of the moves so far, a replay once a game is over, a reason with
 * every hint, and a guide that walks a first game at the hardest tables. */
// Boards laid out on a square grid, where a square can take a name from the visitor's side: files a, b, c… from the
// left, ranks 1, 2, 3… from the near edge. The names come from where each square is drawn, so every board agrees.
const GRID_NAMES = new Set(['chess', 'shatranj', 'chaturanga', 'lewischess', 'makruk', 'courier', 'xiangqi', 'janggi', 'shogi', 'draughts', 'tablut', 'brandubh', 'hnefatafl', 'jungle', 'rithmo', 'reversi', 'halma', 'go', 'gomoku', 'latrunculi', 'seega', 'alquerque', 'konane', 'fanorona', 'baghchal', 'foxgeese', 'morris', 'morabaraba']);
const squareNames = {};
function squareName(g, i) {
  const key = g.id + ':' + (g.variant || '');
  if (!squareNames[key]) {
    const P = PRES[g.id], at = P.pos || P.pt, n = (g.b || g.board || []).length, pts = [];
    for (let k = 0; k < n; k++) { try { const v = at.call(P, k); if (v) pts.push([k, Math.round(v.x * 1000), Math.round(v.z * 1000)]); } catch (e) { /* a square the board does not draw */ } }
    const xs = [...new Set(pts.map(p => p[1]))].sort((a, b) => a - b), zs = [...new Set(pts.map(p => p[2]))].sort((a, b) => b - a);
    const names = {}; for (const [k, x, z] of pts) names[k] = 'abcdefghijklmnopqrstuvwxyz'[xs.indexOf(x)] + (zs.indexOf(z) + 1);
    squareNames[key] = names;
  }
  return squareNames[key][i] || '?';
}
// A short written form of a move, worked out before it is played (a capture shows ×).
function moveText(g, m) {
  if (!m || g.dice) return '';
  if (m.label) return m.label;
  if (m.pass) return 'Pass';
  if (g.id === 'idraughts') return [m.from, ...m.path].map(idNumber).join(m.caps.length ? '×' : '–') + (m.crown ? ', crowned' : ''); // the board's own numbers, as the FMJD writes them
  if (g.id === 'hex') { const n = g.n; return 'abcdefghijk'[m.at % n] + (((m.at / n) | 0) + 1); }
  if (!GRID_NAMES.has(g.id)) {
    if (m.pit !== undefined) return `pit ${(m.pit % 16) + 1}` + (m.dir ? (m.dir > 0 ? ', sowing right' : ', sowing left') : '');
    if (m.e !== undefined) return `line ${m.e + 1}`;
    return '';
  }
  const sq = i => squareName(g, i);
  if (m.type === 'remove') return `takes on ${sq(m.at)}`;
  if (m.drop) return `drop on ${sq(m.to)}`;
  const at = m.place !== undefined ? m.place : m.at !== undefined ? m.at : m.p !== undefined ? m.p : m.type === 'place' ? m.to : m.remove !== undefined ? m.remove : m.lift;
  if (m.from === undefined && at !== undefined) return (m.remove !== undefined || m.lift !== undefined ? 'lifts ' : '') + sq(at);
  if (m.from === undefined || m.to === undefined) return '';
  const cap = (m.caps && m.caps.length) || m.cap || m.meet || (g.b && g.b[m.to] && g.b[m.to] !== 0);
  const via = m.path && m.path.length > 1 ? m.path.slice(0, -1).map(sq) : [];
  return [sq(m.from), ...via, sq(m.to)].join(cap ? '×' : '–') + (m.promo ? ', promoted' : '') + (m.crown ? ', crowned' : '');
}
const canReview = g => UNDO_OK.has(g.id); // tables that rebuild from their state can be replayed
function startHistory() {
  const g = play.game;
  play.history = canReview(g) ? [{ pl: -1, text: play.resumed ? 'The saved game' : 'The start', note: '', state: copyState(g) }] : [];
  play.undoH = [];
  $('#lm-movesBtn').hidden = !canReview(g); $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false');
  $('#lm-movesKey').textContent = g.id === 'idraughts' ? 'Squares carry the board\'s own numbers, 1 to 50, as players write them; × marks a capture.'
    : GRID_NAMES.has(g.id) ? 'Squares are named from your side: files a, b, c… from your left, ranks 1, 2, 3… from the row nearest you. × marks a capture.' : '';
  renderMoves();
}
function recordMove(pl, m, text, res) {
  const g = play.game; if (!play.history || !play.history.length) return;
  const caps = res && res.caps && res.caps.length;
  if (caps && text && !text.includes('×')) text += ` (takes ${caps})`;
  text = asPack(text);
  try { play.history.push({ pl, m, text, note: asPack((res && res.note) || ''), state: copyState(g) }); } catch (e) { return; }
  if (!$('#lm-moves').hidden) renderMoves();
}
function renderMoves(now) {
  const ol = $('#lm-moveList'); ol.innerHTML = '';
  const h = play.history || [];
  if (h.length < 2) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'No moves yet.'; ol.appendChild(li); return; }
  let turn = 0;
  h.forEach((e, k) => {
    if (k === 0) return;
    if (e.pl === 0 && (k === 1 || h[k - 1].pl !== 0)) turn++;
    const li = document.createElement('li'); li.className = (e.pl === 0 ? 'you' : 'scribe') + (k === now ? ' now' : '');
    const n = document.createElement('span'); n.className = 'n'; n.textContent = e.pl === 0 && (k === 1 || h[k - 1].pl !== 0) ? turn + '.' : '';
    const w = document.createElement('span'); w.className = 'w'; w.textContent = seatLabel(e.pl);
    const t = document.createElement('span'); t.className = 't';
    if (e.text) { const b = document.createElement('b'); b.textContent = e.text; t.appendChild(b); }
    if (e.note) { const i = document.createElement('i'); i.textContent = (e.text ? ' · ' : '') + forSeat(e.note); t.appendChild(i); }
    li.append(n, w, t); ol.appendChild(li);
  });
  if (now !== undefined) { const on = ol.querySelector('.now'); if (on) on.scrollIntoView({ block: 'nearest' }); }
  else ol.parentElement.scrollTop = ol.parentElement.scrollHeight;
}
$('#lm-movesBtn').addEventListener('click', () => {
  hudMenu(false);
  const box = $('#lm-moves'), on = box.hidden;
  box.hidden = !on; $('#lm-movesBtn').setAttribute('aria-expanded', String(on));
  if (on) { $('#lm-rules').hidden = true; chatShow(false); renderMoves(play.phase === 'replay' ? play.replayAt : undefined); }
});

/* Replay: once the game is over, step through it position by position. */
function showReplay(k) {
  const g = play.game, P = play.P, h = play.history, e = h[k];
  play.replayAt = k; settleTweens(); clearLastMove();
  Object.assign(g, structuredClone(e.state)); P.setup(play.ex); updateScore();
  if (e.m) { try { markLastMove(P.fromFor ? P.fromFor(e.m) : null, P.ringFor(e.m)); } catch (err) { /* a move with no spot */ } }
  const who = e.pl >= 0 && play.game.names ? play.game.names[e.pl] : e.pl === 0 ? 'You' : e.pl === 1 ? asFriend('The Scribe') : '';
  setMsg('Replay', k === 0 ? `${e.text}. Step through the game with the arrows.` : `Move ${k} of ${h.length - 1}. ${who}${e.text ? ': ' + e.text : ''}.${e.note ? ' ' + asFriend(e.note) : ''}`);
  const box = $('#lm-choices'); box.innerHTML = ''; box.hidden = false; box.classList.add('replaybar');
  const add = (label, aria, to, off) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.setAttribute('aria-label', aria); b.disabled = off; b.addEventListener('click', () => (to === 'done' ? endReplay() : showReplay(to))); box.appendChild(b); };
  add('⏮', 'Back to the start', 0, k === 0); add('◀', 'Previous move', k - 1, k === 0); add('▶', 'Next move', k + 1, k === h.length - 1); add('Done', 'Leave the replay', 'done', false);
  if (!$('#lm-moves').hidden) renderMoves(k);
}
function startReplay() {
  if (!play.history || play.history.length < 2) return;
  play.phase = 'replay'; $('#lm-win').hidden = true; $('#lm-throwBtn').hidden = true; $('#lm-passBtn').hidden = true; $('#lm-hintBtn').hidden = true; $('#lm-undoBtn').hidden = true;
  showReplay(0);
}
function endReplay() {
  showReplay(play.history.length - 1); // the board as the game ended
  const box = $('#lm-choices'); box.innerHTML = ''; box.hidden = true; box.classList.remove('replaybar');
  play.phase = 'over'; clearLastMove();
  $('#lm-win').hidden = false; $('#lm-replayBtn').focus({ preventScroll: true });
}
$('#lm-replayBtn').addEventListener('click', startReplay);
addEventListener('keydown', e => {
  if (mode !== 'play' || play.phase !== 'replay' || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); } // the arrows step the replay, nothing else
  if (e.code === 'ArrowLeft' && play.replayAt > 0) showReplay(play.replayAt - 1);
  else if (e.code === 'ArrowRight' && play.replayAt < play.history.length - 1) showReplay(play.replayAt + 1);
  else if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); endReplay(); }
}, true);

/* Why a hint is good: play it on the side, see what it does, and put everything back. */
const HINT_NOUN = { oware: ['a pit of seeds', 'pits of seeds'], kalah: ['a pit of seeds', 'pits of seeds'], bao: ['seeds', 'lots of seeds'], go: ['a stone', 'stones'], konane: ['a stone', 'stones'], fanorona: ['a stone', 'stones'], seega: ['a stone', 'stones'], latrunculi: ['a counter', 'counters'], gomoku: ['a stone', 'stones'] };
function capturesFor(g, p) { // how many of p's moves take something, where that can be told from the move itself
  if (g.dice || !g.legal) return null;
  let ms; try { ms = g.legal(p); } catch (e) { return null; }
  const telling = ms.some(m => m.caps !== undefined || m.cap !== undefined || m.meet !== undefined) || ['chess', 'shatranj', 'chaturanga', 'lewischess', 'makruk', 'courier', 'xiangqi', 'janggi', 'shogi', 'jungle'].includes(g.id);
  if (!telling) return null;
  return ms.filter(m => (m.caps && m.caps.length) || m.cap || m.meet || (m.from !== undefined && m.to !== undefined && !m.drop && g.b && g.b[m.to])).length;
}
function explainHint(g, pl, m) {
  const before = copyState(g), why = [], opp = 1 - pl;
  const threatsBefore = capturesFor(g, opp);
  const runsBefore = g.kingRuns ? g.kingRuns() : g.kingLines ? g.kingLines().open : 0;
  const countBefore = g.count ? g.count(pl) : null;
  try {
    const res = g.apply(Object.assign({}, m)) || {};
    const r = !g.dice && g.result ? g.result(opp) : null;
    if (r && r.winner === pl) why.push('it wins the game');
    else {
      const noun = HINT_NOUN[g.id] || ['a piece', 'pieces'];
      if (g.dice && pl === 0 && res.note) why.push(res.note.split('. ')[0].replace(/^You /, 'you ').replace(/\.$/, '')); // at dice tables the table's own words say it best
      else if (res.boxes && res.boxes.length) why.push(`it completes ${res.boxes.length > 1 ? res.boxes.length + ' boxes' : 'a box'} and you move again`);
      else if (pl === 0 && res.note && /^You (take|capture|meet)/.test(res.note)) why.push(res.note.split('. ')[0].replace(/^You /, 'you ').replace(/\.$/, '')); // the table's own words
      else if (res.caps && res.caps.length) why.push(`it takes ${res.caps.length > 1 ? res.caps.length + ' ' + noun[1] : noun[0]}`);
      else if (m.flips && m.flips.length) why.push(`it turns ${m.flips.length > 1 ? m.flips.length + ' discs' : 'a disc'}`);
      if (m.promo || m.crown) why.push('it promotes your piece');
      if (res.followUp && res.followUp.length && g.id.match(/morris|morabaraba/)) why.push('it makes a mill, so you take a piece');
      if ((g.inCheck && g.inCheck(opp)) || (g.id === 'janggi' && g.attacked(opp))) why.push(asFriend('it puts the Scribe in check'));
      const runsAfter = g.kingRuns ? g.kingRuns() : g.kingLines ? g.kingLines().open : 0;
      if (pl === 0 && runsAfter > runsBefore) why.push('it opens a road for your king');
      if (pl === 1 && runsAfter < runsBefore) why.push('it closes a road for the king');
      const threatsAfter = threatsBefore === null ? null : capturesFor(g, opp);
      if (threatsBefore && threatsAfter === 0) why.push(asFriend('it leaves the Scribe nothing to take'));
      else if (threatsBefore !== null && threatsAfter < threatsBefore && !why.length) why.push('it takes a piece out of danger');
      if (g.id === 'reversi' && countBefore !== null && !why.length) why.push(`it turns ${g.count(pl) - countBefore - 1} discs`);
    }
  } catch (e) { /* the reason is a courtesy: the hint stands without it */ }
  Object.assign(g, structuredClone(before));
  if (!why.length) return g.id === 'go' || g.id === 'hex' ? 'It is the move that wins most often when the Scribe plays the game out from here many times.'
    : g.dice ? 'Of the moves this throw allows, it leaves your pieces best placed: furthest on, and least exposed.' : 'It is the move the Scribe rates best after looking several moves ahead.';
  const text = why.slice(0, 2).join(', and ');
  return text[0].toUpperCase() + text.slice(1) + '.';
}

/* The guide: a few words at the right moment in a first game at the hardest tables. Each tip shows once a game. */
const COACH = {
  rithmo: [
    { when: (g, c) => c.turn === 1, text: 'Every piece carries its number. Rounds step exactly one square, triangles two and squares three, always straight along a row or a column and never over another piece. Pick a piece to see where it can go.' },
    { when: (g, c) => c.moves.some(m => m.meet), text: 'A ring on an enemy piece is a meeting: that piece has exactly your piece\'s value, so moving onto it takes it.' },
    { when: (g, c) => c.turn >= 3, text: 'Captures also happen after you move. An enemy is taken if one of your pieces, times the empty squares between them, makes its value (assault); if two of yours on either side add up to it (ambuscade); or if it is shut in on all four sides (siege).' },
    { when: (g) => g.taken[0] + g.taken[1] >= 1, text: 'Take five of the Scribe\'s pieces, or its pyramid, to win. The score bar keeps the count. If no one gets there in 150 moves each, whoever has taken more wins.' },
  ],
  bao: [
    { when: (g, c) => c.turn === 1, text: 'A move lifts every seed in one of your pits and drops them one at a time into the pits that follow, round your own two rows and never into the Scribe\'s. The two rings sit on the pits either side of the one you pick: choose the way to sow.' },
    { when: (g, c) => c.turn >= 2 && c.moves.some(m => m.mtaji), text: 'You can capture, so you must. If your last seed lands in an occupied pit of your inner row and the Scribe\'s pit opposite has seeds, you take them and sow them in from an end of your inner row.' },
    { when: (g, c) => c.turn >= 2, text: 'When your last seed lands in a pit that already has seeds, you lift them all and keep sowing. The turn ends only when a last seed falls into an empty pit.' },
    { when: (g, c) => c.turn >= 4 || g.innerCount(0) <= 8, text: 'Watch your inner row, the one nearer the middle: you lose if it is ever empty, or if you cannot move.' },
  ],
  shogi: [
    { when: (g, c) => c.turn === 1, text: 'Your pieces point away from you. Each moves its own way, and none as freely as in chess except the bishop and rook. Pick a piece to see where it can go; the rules panel lists every move.' },
    { when: (g, c) => c.turn >= 4, text: 'A piece that moves into, out of or within the Scribe\'s three back ranks promotes, and here it always does. Most small pieces then step like a gold general; bishop and rook add the king\'s step.' },
    { when: g => g.hands[0].some(n => n > 0), text: 'A piece you capture joins your hand, at the right of the board. On any later turn you may drop it on an empty square instead of moving: pick it from your hand, then a ring.' },
  ],
  go: [
    { when: (g, c) => c.turn === 1, text: 'Place a stone on any point where the lines cross; stones never move. The aim is territory: empty points that only your stones surround count for you at the end.' },
    { when: (g, c) => c.turn >= 4, text: 'A stone or a chain of joined stones is captured when every empty point next to it is filled by the other side. Keep your chains connected, and give them room to breathe.' },
    { when: (g, c) => c.turn >= 12, text: 'When nothing useful is left to play, press Pass. Two passes in a row end the game, and the Scribe counts each side\'s stones and surrounded points; white adds 7 for moving second.' },
  ],
  patolli: [
    { when: (g, c) => c.turn === 1, text: 'Each throw of five beans counts the marked sides: 1 to 4 move that many houses, all five move 10, and none costs you a treasure. A throw of 1 can bring a new marker onto your starting house, in the centre.' },
    { when: (g, c) => c.turn >= 3, text: 'Markers cannot share a house, except in the four centre houses, where landing on an enemy sends it home and earns you a treasure. Dark houses cost a treasure; the red tips at the ends of the arms give you another throw.' },
    { when: (g, c) => c.turn >= 6, text: 'Each marker that goes all the way round earns a treasure. When one side has brought all six home, the fuller purse of treasures wins, and a player who cannot pay loses at once.' },
  ],
  piquet: [
    { when: g => g.stage === 'exchange', text: 'First the exchange: click the cards you want to discard, then exchange them for cards from the talon. Keep long suits, runs in one suit, and aces, kings, queens, jacks and tens in fours or threes: they score before play begins.' },
    { when: g => g.stage === 'play', text: 'Now twelve tricks, with no trumps: follow suit if you can. Each card you lead scores 1, as does each trick you win against the other\'s lead, and taking more tricks than the Scribe is worth 10.' },
  ],
  mahjong: [
    { when: (g) => g.need.type === 'discard' && g.need.seat === 0, text: 'You hold fourteen tiles: click one to discard it. You are building four sets and a pair. A set is three alike (a pung) or a run of three in one suit (a chow).' },
    { when: (g) => g.need.type === 'claim', text: 'Someone has discarded a tile you can use. The buttons show your claims: a pung or kong from anyone, a chow only from North, the player on your left. Or press Pass to let it go.' },
    { when: (g, c) => c.turn >= 3, text: 'Winds and dragons can make pungs and pairs but never runs, so a lone one is often a good early discard.' },
    { when: (g) => g.need.type === 'discard' && g.shanten(g.hands[0], g.open(0)) === 0, text: 'Your hand is ready: one tile from going out. When that tile comes, from the wall or from anyone\'s discard, a Mahjong button appears.' },
  ],
};
function coachOn(g) {
  if (!COACH[g.id] || play.hotseat) return false;
  const pref = (store.guide || {})[g.id];
  if (pref !== undefined) return pref;
  const rec = store.record[g.id]; return !rec || !rec.some(Boolean); // on for a first game, unless set
}
function coachCheck() {
  const g = play.game, box = $('#lm-coach');
  if (!g || !coachOn(g) || play.phase !== 'choose' || play.cur !== 0) return;
  const ctx = { turn: play.turnNo || 0, moves: play.moves };
  play.coachSeen = play.coachSeen || new Set();
  const tips = COACH[g.id];
  for (let k = 0; k < tips.length; k++) {
    if (play.coachSeen.has(k)) continue;
    let fire = false; try { fire = tips[k].when(g, ctx); } catch (e) { fire = false; }
    if (!fire) continue;
    play.coachSeen.add(k); $('#lm-coachText').textContent = tips[k].text; box.hidden = false; placeCoach(); return;
  }
}
// On a wide screen the card sits at the top left, beside the table. Where there is no room beside it, the card
// lies over the message bar instead, so it covers the panel and not the rows you play from.
function placeCoach() {
  const box = $('#lm-coach'); if (box.hidden) return;
  const app = root.getBoundingClientRect(), bar = $('#lm-hud .hudbottom').getBoundingClientRect();
  const hudTop = $('#lm-hud .hudtop').getBoundingClientRect().bottom - app.top;
  if (app.width >= 1000 && !root.classList.contains('lm-compact')) {
    const top = hudTop + 10;
    Object.assign(box.style, { top: top + 'px', bottom: '', left: '', width: '', transform: '', maxHeight: Math.max(120, bar.top - app.top - top - 12) + 'px' });
  } else {
    Object.assign(box.style, { top: 'auto', bottom: (app.bottom - bar.top + 8) + 'px', left: (bar.left - app.left) + 'px', width: bar.width + 'px', transform: 'none', maxHeight: Math.max(110, bar.top - app.top - hudTop - 16) + 'px' });
  }
}
addEventListener('resize', placeCoach);
$('#lm-coachOk').addEventListener('click', () => { $('#lm-coach').hidden = true; });
$('#lm-coachOff').addEventListener('click', () => {
  store.guide = Object.assign(store.guide || {}, { [play.game.id]: false }); save();
  $('#lm-coach').hidden = true; renderRules(play.game);
});
function renderRules(g) {
  const r = $('#lm-rules'); r.innerHTML = '';
  const x = document.createElement('button'); x.className = 'panelclose'; x.id = 'lm-rulesClose'; x.setAttribute('aria-label', 'Close the rules'); x.textContent = '×';
  x.addEventListener('click', () => { r.hidden = true; $('#lm-rulesBtn').focus({ preventScroll: true }); }); r.appendChild(x);
  const h = document.createElement('h3'); h.textContent = 'How to play ' + g.name; r.appendChild(h);
  const ul = document.createElement('ul'); g.rules.forEach(t => { const li = document.createElement('li'); li.textContent = asPack(t); ul.appendChild(li); }); r.appendChild(ul);
  if (PACK_TABLES[g.id]) { const pk = document.createElement('p'); pk.className = 'src'; pk.textContent = `Pack: ${PACK_LABEL[packNow]}. The Pack switch redraws the cards in another country's suits and court figures; the game itself does not change.`; r.appendChild(pk); }
  const p = document.createElement('p'); p.className = 'src'; p.textContent = g.source; r.appendChild(p);
  const k = document.createElement('p'); k.className = 'src'; k.textContent = 'Keyboard: the arrow keys step through the pieces you can move, then the places they can go; Enter plays, Escape steps back, and M turns the hints on or off.'; r.appendChild(k);
  if (COACH[g.id] && !play.hotseat) {
    const on = coachOn(g), gb = document.createElement('button'); gb.className = 'hudbtn'; gb.textContent = on ? 'Guide: on' : 'Guide: off'; gb.setAttribute('aria-pressed', String(on));
    gb.addEventListener('click', () => { store.guide = Object.assign(store.guide || {}, { [g.id]: !on }); save(); if (on) $('#lm-coach').hidden = true; else coachCheck(); renderRules(g); });
    r.appendChild(gb); r.appendChild(document.createTextNode(' '));
  }
  const close = document.createElement('button'); close.className = 'hudbtn'; close.textContent = 'Got it';
  close.addEventListener('click', () => { r.hidden = true; }); r.appendChild(close);
}
function leaveGame() {
  if (mode !== 'play') return;
  if (play.online && !net.switching) { if (net.lobby) onlineToDesk(); else onlineLeave(); } // a desk room stays open: back to the desk
  play.token++; clearHighlights(); clearLastMove(); $('#lm-choices').hidden = true;
  if (play.P && play.P.leave) play.P.leave(play.ex);
  $('#lm-coach').hidden = true; $('#lm-moves').hidden = true; $('#lm-choices').classList.remove('replaybar'); hudMenu(false);
  mode = 'gallery'; packNow = 'french'; chatSeat();
  $('#lm-hud').hidden = true; rail.hidden = false; $('#lm-hint').style.opacity = 1;
  root.classList.remove('playing');
  resetView(false); updateJoy();
  goStop(STOPS.indexOf(play.ex));
}
$('#lm-leaveBtn').addEventListener('click', leaveGame);
$('#lm-winLeave').addEventListener('click', leaveGame);
$('#lm-againBtn').addEventListener('click', () => (play.online ? onlineAgain() : restartTable()));
$('#lm-rulesBtn').addEventListener('click', () => { hudMenu(false); $('#lm-rules').hidden = !$('#lm-rules').hidden; if (!$('#lm-rules').hidden) { $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); chatShow(false); } });
// The Rules button shows whether the panel is open, however it was opened (the first visit, the help button, Escape).
new MutationObserver(() => { $('#lm-rulesBtn').setAttribute('aria-expanded', String(!$('#lm-rules').hidden)); if (!$('#lm-rules').hidden && !$('#lm-chat').hidden) chatShow(false); if (typeof coachAside === 'function') coachAside(); }).observe($('#lm-rules'), { attributes: true, attributeFilter: ['hidden'] });
$('#lm-movesClose').addEventListener('click', () => { $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); $('#lm-movesBtn').focus({ preventScroll: true }); });

/* The play screen's layout. Compact (a phone, or a window too short for the full bar) folds the secondary
 * controls into the Options sheet; the bars' measured heights fit the rules, moves and guide panels between them. */
const hudMore = $('#lm-hudMore'), hudMenuBtn = $('#lm-hudMenuBtn');
function hudMenu(on) {
  if (hudMore.classList.contains('open') === on) return;
  hudMore.classList.toggle('open', on); hudMenuBtn.setAttribute('aria-expanded', String(on));
  if (on) { $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false'); chatShow(false); }
  coachAside();
}
// While the rules, the moves or the Options sheet are open, the guide's card waits out of the way.
function coachAside() {
  const busy = hudMore.classList.contains('open') || !$('#lm-rules').hidden || !$('#lm-moves').hidden || !$('#lm-chat').hidden;
  $('#lm-coach').classList.toggle('aside', busy);
}
new MutationObserver(coachAside).observe($('#lm-moves'), { attributes: true, attributeFilter: ['hidden'] });
hudMenuBtn.addEventListener('click', () => hudMenu(!hudMore.classList.contains('open')));
hudMore.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hudMenu(false); hudMenuBtn.focus({ preventScroll: true }); } });
$('#lm-scene').addEventListener('pointerdown', () => hudMenu(false)); // a touch on the board puts the sheet away
function layoutHud() {
  const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight, compact = w <= 720 || h <= 500;
  if (root.classList.contains('lm-compact') !== compact) { root.classList.toggle('lm-compact', compact); if (!compact) hudMenu(false); }
  // The bar of wings and exhibits along the bottom: the placard, the index, the passport and the walking pad sit above it.
  if (!rail.hidden) { const app = root.getBoundingClientRect(); root.style.setProperty('--rail-h', Math.round(app.bottom - rail.getBoundingClientRect().top) + 'px'); }
  if (mode !== 'play') return;
  const app = root.getBoundingClientRect(), top = $('#lm-hud .hudtop').getBoundingClientRect(), bot = $('#lm-hud .hudbottom').getBoundingClientRect();
  root.style.setProperty('--hud-top', Math.round(top.bottom - app.top) + 'px');
  root.style.setProperty('--hud-bot', Math.round(app.bottom - bot.top) + 'px');
  root.style.setProperty('--hud-free', Math.max(120, Math.round(bot.top - top.bottom - 24)) + 'px'); // room for the Options sheet
  placeCoach();
}
if (window.ResizeObserver) { const ro = new ResizeObserver(() => layoutHud()); ro.observe(root); ro.observe(rail); ro.observe($('#lm-hud .hudtop')); ro.observe($('#lm-hud .hudbottom')); }
addEventListener('resize', layoutHud);
layoutHud();
$('#lm-throwBtn').addEventListener('click', humanThrow);
$('#lm-passBtn').addEventListener('click', () => {
  if (play.phase !== 'choose') return;
  const m = play.moves.find(x => x.pass) || (play.game.canPass ? { pl: play.cur || 0, pass: true } : null);
  if (m) choose(m);
});

const asFriend = t => (play.hotseat && !play.seats && mode === 'play' && t ? String(t).replace(/The Scribe/g, 'Your friend').replace(/the Scribe/g, 'your friend').replace(/\bScribe\b/g, 'Friend') : t);
function setMsg(who, text, raw) { // raw: already worded for this player (online messages)
  if (!raw) { who = asFriend(who); text = forSeat(text); }
  text = asPack(text);
  const m = $('#lm-msg'); m.innerHTML = '';
  const w = document.createElement('span'); w.className = 'who'; w.textContent = who; m.appendChild(w);
  m.appendChild(document.createTextNode(text));
}
function updateScore() {
  const s = $('#lm-score'); s.innerHTML = '';
  const add = ([label, val]) => { const el = document.createElement('b'); el.textContent = val; s.append(forSeat(label) + ' ', el); };
  // More than two players: a table's own list (scores), or a score line naming every seat.
  const own = play.P.scores && play.P.scores(), line = own ? null : play.P.score();
  const list = own || (line.filter(Array.isArray).length > 2 ? line.slice() : null);
  if (list) {
    const tail = typeof list[list.length - 1] === 'string' ? list.pop() : '';
    list.forEach((x, k) => { if (k) s.append('  ·  '); add(x); });
    if (tail) s.append('  ·  ' + tail); return;
  }
  const [a, b, suffix] = line;
  add(a); s.append('  ·  '); add(b); if (suffix) s.append('  ' + suffix);
}
// Games with several Scribes name the one at play, and decide whose turn comes next.
const scribeName = (g, pl) => (g.names && pl !== undefined ? g.names[pl] : g.scribeName || 'The Scribe');
const nextPl = (g, other) => (g.passTurn ? g.passTurn() : other);
/* A table for more than two at one screen (play.seats: who sits in each seat, 'you', 'friend' or 'scribe'): pl is
 * the seat, the next is the engine's (its nextSeat skips a player out of the game), and the Scribe plays every
 * seat marked for it, each with its own name. At two, seat 0 is you and seat 1 the Scribe or a friend. */
const personAt = pl => (play.seats ? play.seats[pl] !== 'scribe' : pl === 0 || !!play.hotseat);
const after = (g, pl) => (play.seats ? (g.nextSeat ? g.nextSeat(pl) : (pl + 1) % play.seats.length) : 1 - pl); // (a board for four passes the turn itself)
// The seats by name, for the score line: You, a colour, or a colour's Scribe.
const seatTag = s => {
  const g = play.game; if (!g.names) return s ? 'Scribe' : 'You';
  if (play.online) return g.colours[s] + (s === play.online.seat ? ' (you)' : (play.online.people || []).includes(s) ? '' : ' Scribe');
  return g.names[s] === 'You' ? 'You' : g.colours[s] + (play.seats[s] === 'scribe' ? ' Scribe' : '');
};
// The score line at a table for more than two (null at two, where the table's own two-sided line stands).
const multiScores = (val, tail) => (play.game.names ? [...play.game.seatList().map(s => [seatTag(s), val(s)]), ...(tail ? [tail] : [])] : null);
function renderDice(g, r, shaking = false) {
  const d = $('#lm-dice'); d.innerHTML = ''; d.classList.toggle('shake', shaking);
  const faces = r ? r.faces : g.pipDice ? (g.oneDie ? [1] : [1, 1]) : g.id === 'patolli' ? [0, 0, 0, 0, 0] : [0, 0, 0, 0];
  faces.forEach(f => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 30 30');
    if (g.pipDice && g.id !== 'mansion' && g.id !== 'lifegame') {
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '3'); p.setAttribute('y', '3'); p.setAttribute('width', '24'); p.setAttribute('height', '24'); p.setAttribute('rx', '5');
      p.setAttribute('fill', '#ecdfc3'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      const pips = { 1: [[15, 15]], 2: [[9, 9], [21, 21]], 3: [[9, 9], [15, 15], [21, 21]], 4: [[9, 9], [21, 9], [9, 21], [21, 21]], 5: [[9, 9], [21, 9], [15, 15], [9, 21], [21, 21]], 6: [[9, 8], [21, 8], [9, 15], [21, 15], [9, 22], [21, 22]] }[r ? f : 1];
      for (const [x, y] of pips) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', '2.6'); c.setAttribute('fill', r ? '#1d140c' : '#c9b79a'); svg.appendChild(c); }
    } else if (g.id === 'pachisi') { // a cowrie: mouth up shows its slit
      const e = document.createElementNS(ns, 'ellipse'); e.setAttribute('cx', '15'); e.setAttribute('cy', '15'); e.setAttribute('rx', '9'); e.setAttribute('ry', '13');
      e.setAttribute('fill', r && f ? '#f2ead8' : '#c9b79a'); e.setAttribute('stroke', '#a8977a'); e.setAttribute('stroke-width', '1.2'); svg.appendChild(e);
      if (r && f) { const l = document.createElementNS(ns, 'path'); l.setAttribute('d', 'M15 5 Q12 15 15 25'); l.setAttribute('stroke', '#5a4a3a'); l.setAttribute('stroke-width', '2'); l.setAttribute('fill', 'none'); svg.appendChild(l); }
    } else if (g.id === 'mansion' || g.id === 'lifegame') { // a teetotum seen from above: a hexagon with the number it fell on
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', 'M15 2 L27 9 L27 21 L15 28 L3 21 L3 9 Z');
      p.setAttribute('fill', '#ecdfc3'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      const t = document.createElementNS(ns, 'text'); t.setAttribute('x', '15'); t.setAttribute('y', '20'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '13'); t.setAttribute('font-family', 'Georgia, serif');
      t.setAttribute('fill', r ? '#1d140c' : '#c9b79a'); t.textContent = r ? f : '?'; svg.appendChild(t);
    } else if (g.id === 'patolli') { // a black bean, its marked side a white dot
      const e = document.createElementNS(ns, 'ellipse'); e.setAttribute('cx', '15'); e.setAttribute('cy', '15'); e.setAttribute('rx', '8'); e.setAttribute('ry', '12');
      e.setAttribute('fill', '#1d140c'); e.setAttribute('stroke', '#a8977a'); e.setAttribute('stroke-width', '1.2'); svg.appendChild(e);
      if (r && f) { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', '15'); c.setAttribute('cy', '15'); c.setAttribute('r', '4'); c.setAttribute('fill', '#f2ead8'); svg.appendChild(c); }
    } else if (g.id === 'zohnahl') { // a stave: the flat side up shows its groove, red, or green on the sahe (the fourth)
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '10'); p.setAttribute('y', '2'); p.setAttribute('width', '10'); p.setAttribute('height', '26'); p.setAttribute('rx', '4');
      p.setAttribute('fill', r && f ? '#e2c48a' : '#6a4422'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
      if (r && f) { const l = document.createElementNS(ns, 'rect'); l.setAttribute('x', '13.6'); l.setAttribute('y', '5'); l.setAttribute('width', '2.8'); l.setAttribute('height', '20'); l.setAttribute('fill', d.children.length === 3 ? '#2a7a4a' : '#b0281a'); svg.appendChild(l); }
    } else if (g.id === 'ur') {
      const p = document.createElementNS(ns, 'path'); p.setAttribute('d', 'M15 3 L27 26 L3 26 Z');
      p.setAttribute('fill', '#2a2018'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.4'); svg.appendChild(p);
      const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', '15'); c.setAttribute('cy', '8'); c.setAttribute('r', '3.4');
      c.setAttribute('fill', r && f ? '#f6a01a' : '#3d3126'); svg.appendChild(c);
    } else {
      const p = document.createElementNS(ns, 'rect'); p.setAttribute('x', '10'); p.setAttribute('y', '2'); p.setAttribute('width', '10'); p.setAttribute('height', '26'); p.setAttribute('rx', '4');
      p.setAttribute('fill', r && f ? '#ecdfc3' : '#2a1d14'); p.setAttribute('stroke', '#a8977a'); p.setAttribute('stroke-width', '1.2'); svg.appendChild(p);
    }
    d.appendChild(svg);
  });
}
const readTime = note => Math.min(2800, 700 + note.length * 22);
function rollText(g, r) { return g.rollName ? g.rollName(r) : g.pipDice && r.faces.length === 1 ? String(r.faces[0]) : g.pipDice ? (r.faces[0] === r.faces[1] ? `double ${r.faces[0]}s` : `${r.faces[0]} and ${r.faces[1]}`) : String(r.value); }
async function showRoll(r) {
  const g = play.game, tok = play.token;
  sfx.roll(g);
  for (let k = 0; k < (reduceMotion ? 1 : 5); k++) { renderDice(g, g.roll(), true); await wait(90); if (tok !== play.token) return false; }
  renderDice(g, r, false);
  return tok === play.token;
}
function beginTurn(pl, first) {
  if (mode !== 'play') return;
  const g = play.game, P = play.P;
  play.cur = pl;
  updateScore();
  if (!g.dice) { const r = g.result(pl); if (r) return finish(r); }
  if (g.ended && g.ended()) return finish(g.final());
  if (g.skipTurn) {
    const why = g.skipTurn(pl);
    if (why) {
      play.phase = 'skip'; $('#lm-throwBtn').disabled = true;
      setMsg(pl === 0 && !play.seats ? 'Your turn' : play.seats ? g.names[pl] : 'The Scribe', why);
      const tok = play.token;
      setTimeout(() => { if (tok === play.token) beginTurn(nextPl(g, after(g, pl))); }, 1800);
      return;
    }
  }
  if (pl === 0) play.turnNo = (play.turnNo || 0) + 1;
  if (SEAT_LAID_HERE(g) && personAt(pl) && pl !== (play.view || 0)) return handOff(pl, () => beginTurn(pl, first));
  if (pl === 0 || (personAt(pl) && g.dice)) { // at a dice table a friend throws for themselves
    const say = first && pl === 0 ? P.intro() : P.prompt();
    const pre = g.dice && g.preThrow ? g.preThrow(pl) : null;
    if (pre) { $('#lm-throwBtn').disabled = true; offer(pre, say); }
    else if (g.dice) {
      play.phase = 'throw'; $('#lm-throwBtn').disabled = false;
      setMsg(turnName(), pl === 1 && first && !play.seats ? 'Your friend throws first, in the Scribe\'s seat. ' + say : say);
      $('#lm-throwBtn').focus({ preventScroll: true });
    } else offer(g.legal(pl), say);
    if (pl === 0) { saveGame(); rememberTurn(); }
  } else if (SEAT_LAID_HERE(g) && personAt(pl)) { // a card table here: the prompt is written for the seat holding the device, as online
    offer(g.legal(pl), asFriend(P.prompt()), true);
  } else if (personAt(pl)) {
    offer(g.legal(pl), first && !play.seats ? 'Your friend moves first, in the Scribe\'s seat. ' + P.prompt() : P.prompt());
  } else {
    play.phase = 'ai'; $('#lm-throwBtn').disabled = true;
    const who = scribeName(g, pl);
    setMsg(who, g.dice ? `${who} is throwing…` : `${who} is thinking…`);
    aiTurn(pl);
  }
}
function renderChoices(moves) {
  const box = $('#lm-choices'); box.innerHTML = '';
  const list = moves.filter(m => m.label && !(play.P.meshesFor(m) || []).some(Boolean));
  box.hidden = !list.length;
  for (const m of list) { const b = document.createElement('button'); b.className = 'btn' + (/^Mahjong/.test(m.label) ? ' primary' : ''); b.textContent = asPack(m.label); b.addEventListener('click', () => choose(m)); box.appendChild(b); }
}
// Whose turn the message names: you, or in pass-and-play the friend in the Scribe's seat.
const turnName = () => (play.online ? (play.cur === play.online.seat ? 'Your turn' : 'Your friend\'s turn')
  : play.seats ? (play.game.names[play.cur] === 'You' ? 'Your turn' : `${play.game.names[play.cur]}'s turn`)
  : play.cur === (play.view || 0) ? 'Your turn' : 'Your friend\'s turn'); // (at a card table the friend holds the device on their turn)
/* A card table with friends at this screen: before a person's turn the device changes hands. A screen covers the
 * table until the next player says they hold it; only then is their hand laid face up. */
const SEAT_LAID_HERE = g => SEAT_LAID.has(g.id) && !play.online && play.hotseat;
function handOff(pl, go) {
  const g = play.game, tok = play.token, two = !play.seats, hand = g.handWord || 'hand'; // (L'Attaque hides an army)
  const name = two ? 'your friend' : g.names[pl];
  play.phase = 'handoff'; $('#lm-choices').hidden = true; clearHighlights();
  $('#lm-handoffTitle').textContent = two && pl === 0 ? 'Pass the device back' : `Pass to ${name}`;
  $('#lm-handoffText').textContent = two ? (pl === 1 ? `Hand the device to your friend. Their ${hand} is shown on the next screen, so look away.` : `Hand the device back. Your ${hand} is shown on the next screen.`)
    : `Hand the device to ${name}. The next screen shows ${name}'s ${hand}, so everyone else looks away.`;
  $('#lm-handoffBtn').textContent = two ? `Show my ${hand}` : `I am ${name}: show my ${hand}`;
  const box = $('#lm-handoff'); box.hidden = false; $('#lm-handoffBtn').focus({ preventScroll: true });
  $('#lm-handoffBtn').onclick = () => {
    box.hidden = true; if (tok !== play.token) return;
    play.view = pl; play.P.setup(play.ex); updateScore(); go();
  };
}
function offer(moves, text, raw) {
  play.moves = moves; play.phase = 'choose'; play.kb = -1;
  renderChoices(moves);
  $('#lm-passBtn').disabled = !(play.game.canPass || moves.some(m => m.pass));
  highlight(moves);
  setMsg(turnName(), text, raw);
  refreshAids();
  coachCheck();
}
async function humanThrow() {
  if (play.phase !== 'throw') return;
  if (play.online) return onlineThrow();
  play.phase = 'rolling'; $('#lm-throwBtn').disabled = true;
  const g = play.game, tok = play.token, pl = play.cur || 0, you = play.seats ? g.names[pl] : pl ? 'Your friend' : 'You';
  const r = g.roll();
  if (!(await showRoll(r))) return;
  play.roll = r;
  const moves = g.legal(pl, r.value, r);
  if (!moves.length) {
    setMsg(turnName(), `${you} threw ${rollText(g, r)}. No piece can move, so the turn passes.`);
    await wait(1500); if (tok !== play.token) return;
    beginTurn(nextPl(g, after(g, pl))); return;
  }
  if (g.autoMove && moves.length === 1) {
    setMsg(turnName(), `${you} threw ${rollText(g, r)}.`);
    play.moves = moves; play.phase = 'choose';
    await wait(400); if (tok !== play.token) return;
    return choose(moves[0]);
  }
  offer(moves, `${you} threw ${rollText(g, r)}. ` + (play.P.choosePrompt ? play.P.choosePrompt(moves) : `Choose a glowing piece${moves.length === 1 ? ' (only one can move)' : ''}.`));
}
async function choose(m) {
  if (play.phase !== 'choose') return;
  if (play.online) return onlineChoose(m);
  play.phase = 'anim'; clearHighlights(); clearLastMove();
  $('#lm-choices').hidden = true;
  $('#lm-passBtn').disabled = true; refreshAids();
  const g = play.game, tok = play.token, mover = play.cur || 0, text = moveText(g, m);
  $('#lm-coach').hidden = true;
  const res = await play.P.play(m);
  if (tok !== play.token) return;
  recordMove(mover, m, text, res);
  sfx.move(g, m, res);
  updateScore();
  if (res.followUp && res.followUp.length && SEAT_LAID_HERE(g)) { offer(res.followUp, mergeText(forSeat(res.note || ''), asFriend(play.P.prompt ? play.P.prompt() : g.followPrompt)), true); return; }
  if (res.followUp && res.followUp.length) { offer(res.followUp, (res.note ? res.note + ' ' : '') + g.followPrompt); return; }
  if (m.pre && res.thenThrow) { // a choice made before throwing, such as paying a fine
    play.phase = 'throw'; $('#lm-throwBtn').disabled = false;
    setMsg(turnName(), (res.note ? res.note + ' ' : '') + 'Now throw the dice.');
    $('#lm-throwBtn').focus({ preventScroll: true }); return;
  }
  if (g.dice) {
    const pl = play.cur || 0;
    if (g.done(pl)) return finish(g.final ? g.final() : { winner: pl, text: g.winText ? g.winText(pl) : '' });
    if (g.extra(m, play.roll.value)) {
      setMsg(turnName(), (res.note ? res.note + ' ' : '') + g.extraNote);
      play.phase = 'throw'; $('#lm-throwBtn').disabled = false; return;
    }
  }
  if (res.note) { setMsg(turnName(), res.note); await wait(readTime(res.note)); if (tok !== play.token) return; }
  beginTurn(nextPl(g, after(g, play.cur || 0)));
}
async function aiTurn(pl = 1) {
  const g = play.game, P = play.P, tok = play.token;
  await wait(650); if (tok !== play.token) return;
  const who = scribeName(g, play.seats ? pl : undefined);
  if (g.dice) {
    if (g.aiPre && g.preThrow(pl)) { // choices before the throw: lot tickets, or the way out of jail
      for (const step of g.aiPre(pl)) {
        const res = await P.play(step);
        if (tok !== play.token) return;
        updateScore();
        if (res.note) { setMsg(play.seats ? who : 'The Scribe', res.note); await wait(Math.min(1600, readTime(res.note))); if (tok !== play.token) return; }
      }
    }
    const r = g.roll();
    if (!(await showRoll(r))) return;
    const moves = g.legal(pl, r.value, r);
    if (!moves.length) {
      setMsg(who, `${who} threw ${rollText(g, r)} and cannot move.`);
      await wait(1300); if (tok !== play.token) return;
      beginTurn(nextPl(g, after(g, pl))); return;
    }
    setMsg(who, `${who} threw ${rollText(g, r)}.`);
    const plan = g.aiPlan(pl, moves);
    await wait(500); if (tok !== play.token) return;
    let res = {};
    const m = plan[plan.length - 1];
    clearLastMove();
    for (const step of plan) {
      const from = P.fromFor ? P.fromFor(step) : null, to = P.ringFor(step);
      res = await P.play(step);
      sfx.move(g, step, res);
      markLastMove(from, to);
      if (tok !== play.token) return;
      updateScore();
      if (res.note) setMsg(who, res.note);
    }
    if (g.done(pl)) return finish(g.final ? g.final() : { winner: pl, text: g.winText ? g.winText(pl) : '' });
    if (g.extra(m, r.value)) { setMsg(who, (res.note ? res.note + ' ' : '') + `${who} throws again.`); await wait(900); if (tok !== play.token) return; aiTurn(pl); return; }
    if (res.note) { setMsg(who, res.note); await wait(readTime(res.note) + 250); if (tok !== play.token) return; }
    beginTurn(nextPl(g, after(g, pl)));
    return;
  }
  // Let the 'thinking' message paint first, without depending on animation frames (paused in background tabs).
  await new Promise(r => { requestAnimationFrame(() => setTimeout(r, 30)); setTimeout(r, 120); });
  const plan = await scribe.plan(g, pl, R.level());
  if (tok !== play.token || !plan) return;
  let said = false;
  clearLastMove();
  for (const m of plan) {
    const from = P.fromFor ? P.fromFor(m) : null, to = P.ringFor(m), text = moveText(g, m);
    const res = await P.play(m);
    markLastMove(from, to);
    if (tok !== play.token) return;
    recordMove(pl, m, text, res);
    sfx.move(g, m, res);
    updateScore();
    if (res.note) { setMsg(who, res.note); said = true; }
  }
  if (said) { await wait(1000); if (tok !== play.token) return; }
  beginTurn(nextPl(g, after(g, pl)));
}
/* The Scribe thinks in a worker of its own, so the hall keeps moving while it looks ahead. The worker loads
 * the same rules as the page, is given the game's state, and sends back its plan as plain moves, which the
 * page then plays. If a worker cannot start (an old browser, a blocked page), or answers nothing in time,
 * the Scribe thinks on the page as before. Dice tables plan in an instant and stay on the page. */
const scribe = (() => {
  let w = null, failed = false, next = 1; const waiting = new Map();
  const glue = `self.onmessage = function (e) {
    var d = e.data, R = self.LibrariumRules, plan = null, err = null;
    try { var g = R[d.game]; if (g.setVariant && d.variant != null) g.setVariant(d.variant); g.init();
      Object.assign(g, R.unpackState(d.state)); R.setLevel(d.level); plan = g.aiPlan(d.pl); }
    catch (x) { err = String(x && x.message || x); }
    self.postMessage({ id: d.id, plan: plan, err: err });
  };`;
  function start() {
    if (w || failed) return w;
    try {
      const src = R.source; if (!src || typeof Worker === 'undefined') throw new Error('no worker');
      const head = src.text ? src.text : `importScripts(${JSON.stringify(new URL(src.url, location.href).href)});`;
      const url = URL.createObjectURL(new Blob([head, '\n', glue], { type: 'text/javascript' }));
      w = new Worker(url);
      w.onmessage = e => { const job = waiting.get(e.data.id); if (job) { waiting.delete(e.data.id); job(e.data); } };
      w.onerror = () => { failed = true; stop(); };
    } catch (e) { failed = true; w = null; }
    return w;
  }
  function stop() { if (w) w.terminate(); w = null; for (const job of waiting.values()) job({ err: 'stopped' }); waiting.clear(); }
  // Ask for a plan; resolves to the plan, or to the page's own answer if the worker cannot give one.
  function plan(g, pl, level) {
    const local = () => { const was = R.level(); try { R.setLevel(level); return g.aiPlan(pl); } finally { R.setLevel(was); } };
    if (g.dice || !start()) return Promise.resolve(local());
    const id = next++, msg = { id, game: g.id, variant: g.variant != null ? g.variant : null, state: engineState(g), pl, level };
    return new Promise(resolve => {
      const late = setTimeout(() => { if (waiting.delete(id)) { failed = true; stop(); resolve(local()); } }, 20000);
      waiting.set(id, d => { clearTimeout(late); if (d.err || !d.plan) resolve(d.err === 'stopped' ? null : local()); else resolve(d.plan); });
      try { w.postMessage(msg); } catch (e) { waiting.delete(id); clearTimeout(late); resolve(local()); }
    });
  }
  return { plan, stop, get on() { return !!w && !failed; } };
})();
function finish(res) {
  play.phase = 'over'; clearHighlights();
  // Online at a table for three or four, the result names the winning seats: "you" is whoever reads it.
  if (play.online && res.seats && play.game.people) {
    const won = res.seats.includes(ME());
    res = Object.assign({}, res, { winner: won ? 0 : res.seats.length ? 1 : -1, title: won ? 'You win' : res.title, text: won ? `${res.title}. ${res.text}` : res.text });
  }
  const g = play.game, P = play.P;
  if (play.seats && !play.online && !res.seats) { // a table for more than two: the result names the winning seat (a board for four names its own)
    const seat = res.winner, name = seat >= 0 ? g.names[seat] : '';
    res = Object.assign({}, res, { seat, winner: seat === 0 ? 0 : seat > 0 ? 1 : -1, title: res.title || (name === 'You' ? 'You win' : name ? `${name} wins` : 'No winner') });
  }
  sfx.end(res.winner);
  if (P.onFinish) P.onFinish(res);
  updateScore();
  clearSave(g.id);
  $('#lm-coach').hidden = true;
  $('#lm-replayBtn').hidden = !(play.history && play.history.length > 1);
  $('#lm-winTitle').textContent = forSeat(res.title || (res.winner === 0 ? 'You win' : res.winner === 1 ? 'The Scribe wins' : 'A draw'));
  $('#lm-winText').textContent = forSeat(res.text || (res.winner === 0
    ? `All ${g.N} of your pieces are home. The Scribe bows and resets the board.`
    : `The Scribe brought all ${g.N} pieces home first. You bore off ${g.home(0)}.`));
  if (!play.hotseat) {
    const rec = store.record[g.id] || (store.record[g.id] = [0, 0, 0]); rec[res.winner === 0 ? 0 : res.winner === 1 ? 1 : 2]++;
    if (res.winner === 0) { store.best = store.best || {}; const lv = R.LEVELS.indexOf(R.level()); store.best[g.id] = Math.max(store.best[g.id] ?? -1, lv); } // the passport's seal
    save();
  }
  $('#lm-winRecord').textContent = play.online ? (net.friend ? 'A game online: it does not count toward your record against the Scribe. Play again starts a new game for you both.' : 'Your friend has left the room.') : play.hotseat ? (play.seats ? 'A game between friends at one screen' : 'A game between two visitors') + ': it does not count toward your record against the Scribe.' : recordText(g.id).replace('Your record against the Scribe here', 'Your record at this table') + ` The Scribe was playing ${R.level()}.`;
  setTimeout(() => { if (play.phase === 'over') { hudMenu(false); $('#lm-win').hidden = false; $('#lm-againBtn').focus({ preventScroll: true }); } }, res.sweep ? 900 : 300);
}
// Ember marks show where the Scribe's last move went from and to.
const lastMarks = [];
const markFromGeo = new THREE.CircleGeometry(0.026, 20);
function clearLastMove() { lastMarks.splice(0).forEach(o => { o.parent && o.parent.remove(o); o.material.dispose(); }); }
function markLastMove(from, to) {
  const add = (geo, v, opacity) => {
    if (!v) return;
    const mat = new THREE.MeshBasicMaterial({ color: RING_COLOR.ember, transparent: true, opacity, depthWrite: false });
    const o = geo === ringGeo ? markMesh(geo, mat) : new THREE.Mesh(geo, mat);
    o.rotation.x = -Math.PI / 2; o.position.copy(v); o.position.y += 0.003; o.scale.setScalar(0.9);
    play.ex.group.add(o); lastMarks.push(o);
  };
  add(markFromGeo, from, 0.45); add(ringGeo, to, 0.85);
}
function addRing(m) {
  const P = play.P, at = P.ringFor(m);
  if (!at) return; // a move with no spot of its own, such as a card played from the hand
  // Where nearly every point is a move (Go, Gomoku, Hex) the marks stay lighter, so the board still shows;
  // the one under the pointer comes up in full.
  const tone = P.ringTone ? P.ringTone(m) : 'gold', soft = !!P.ringOpacity;
  const mat = new THREE.MeshBasicMaterial({ color: RING_COLOR[tone], transparent: true, opacity: soft ? P.ringOpacity + 0.2 : 0.95, depthWrite: false });
  const ring = markMesh(ringGeo, mat, soft ? null : tone, soft);
  ring.userData.op = soft ? P.ringOpacity + 0.2 : 0.85;
  ring.position.copy(at); ring.position.y += 0.004;
  ring.userData.move = m; ring.userData.base = P.ringScale || 1;
  ring.add(new THREE.Mesh(ringHitGeo, MAT.hit));
  play.ex.group.add(ring); play.rings.push(ring);
}
function highlight(moves) {
  clearHighlights();
  const P = play.P;
  play.byMesh = new Map();
  for (const m of moves) for (const ms of P.meshesFor(m)) {
    if (!ms) continue;
    if (!play.byMesh.has(ms)) play.byMesh.set(ms, []);
    play.byMesh.get(ms).push(m);
  }
  play.twoStep = [...play.byMesh.values()].some(a => a.length > 1);
  play.byMesh.forEach((_, ms) => { play.glowing.add(ms); addHalo(ms); });
  for (const m of moves) if (!play.twoStep || !P.meshesFor(m).some(Boolean)) addRing(m);
  if (play.twoStep && play.byMesh.size === 1) select([...play.byMesh.keys()][0]);
}
function dropRings(keep) {
  play.rings = play.rings.filter(r => { if (keep(r)) return true; r.parent && r.parent.remove(r); r.material.dispose(); return false; });
}
function select(mesh) {
  const P = play.P;
  dropRings(r => !P.meshesFor(r.userData.move).some(Boolean));
  if (play.selected === mesh) { play.selected = null; return; }
  play.selected = mesh;
  play.byMesh.get(mesh).forEach(addRing);
}
// Hints on (the default): every piece you can move glows and has a ring at its foot, and every place it can go is
// ringed. Hints off: the board stays bare, and only the ring under the pointer, the keyboard's choice or the Hint
// button's pick lights up. Rings stay in place either way, so a click on a bare square still plays.
const marksOn = () => store.marks !== false;
function showMarks() {
  const on = marksOn(), b = $('#lm-marksBtn');
  b.textContent = on ? 'Hints: on' : 'Hints: off'; b.setAttribute('aria-pressed', String(on));
}
function setMarks(on) {
  store.marks = on; save(); showMarks();
  if (mode !== 'play') return;
  if (on) play.byMesh.forEach((_, ms) => addHalo(ms));
  else { play.halos.forEach(h => { h.parent && h.parent.remove(h); h.material.dispose(); }); play.halos.clear(); }
  srBox.textContent = on ? 'Hints on: the moves you can make are ringed.' : 'Hints off: the arrow keys still step through your moves, and Hint still suggests one.';
}
$('#lm-marksBtn').addEventListener('click', () => setMarks(!marksOn()));
showMarks();
// A ring at the foot of every piece you can move: the warm glow alone hardly shows on a pale piece.
function addHalo(ms) {
  if (!play.ex || play.halos.has(ms) || !marksOn()) return;
  const box = new THREE.Box3().setFromObject(ms); if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  if (size.y > Math.max(size.x, size.z) * 1.6 && size.y > 0.08) return; // a card or tile held upright: its glow and lift say enough
  const foot = play.ex.group.worldToLocal(new THREE.Vector3(mid.x, box.min.y, mid.z));
  if (size.y < 0.012 && ms.geometry && ms.parent === play.ex.group) { // a card or tile lying flat: a frame round its edge, not a ring over its face
    if (!ms.geometry.boundingBox) ms.geometry.computeBoundingBox();
    const bb = ms.geometry.boundingBox, w = (bb.max.x - bb.min.x) * ms.scale.x, d = (bb.max.z - bb.min.z) * ms.scale.z;
    const frame = cardFrame(w, d);
    frame.position.copy(foot); frame.position.y = ms.position.y + 0.0012; frame.rotation.y = ms.rotation.y;
    frame.userData.base = 1; play.ex.group.add(frame); play.halos.set(ms, frame); return;
  }
  const halo = markMesh(ringGeo, new THREE.MeshBasicMaterial({ color: RING_COLOR.gold, transparent: true, opacity: 0.9, depthWrite: false }));
  halo.position.copy(foot); halo.position.y += 0.002;
  const r = Math.min(0.09, Math.max(0.022, Math.max(size.x, size.z) / 2 * 1.12));
  halo.userData.base = r / 0.05; halo.scale.setScalar(halo.userData.base);
  play.ex.group.add(halo); play.halos.set(ms, halo);
}
// A gold frame with a dark edge, lying flat round a card: it reads on pale and dark cloth alike.
function cardFrame(w, d) {
  const rect = (x, z) => { const s = new THREE.Shape(); s.moveTo(-x / 2, -z / 2); s.lineTo(x / 2, -z / 2); s.lineTo(x / 2, z / 2); s.lineTo(-x / 2, z / 2); s.closePath(); return s; };
  const band = (out, inn) => { const s = rect(w + out, d + out); s.holes.push(rect(w + inn, d + inn)); return new THREE.ShapeGeometry(s); };
  const gold = new THREE.Mesh(band(0.013, 0.004), new THREE.MeshBasicMaterial({ color: RING_COLOR.gold, transparent: true, opacity: 0.9, depthWrite: false }));
  gold.rotation.x = -Math.PI / 2;
  const edge = new THREE.Mesh(band(0.018, 0.0), RING_EDGE); edge.position.z = -0.0004; edge.renderOrder = -1; gold.add(edge);
  const holder = new THREE.Group(); holder.add(gold); holder.material = gold.material; // the loop pulses holder.material like a ring's
  return holder;
}
function clearHighlights() {
  dropRings(() => false);
  play.halos.forEach(h => { h.parent && h.parent.remove(h); h.material.dispose(); }); play.halos.clear();
  play.glowing.forEach(ms => glowMats(ms).forEach(x => x.emissive.setRGB(0, 0, 0)));
  play.glowing.clear(); play.byMesh = new Map(); play.selected = null; play.hover = null; play.hintMove = null;
}

/* ------------------------------------------------------------- online play
 * Two people on two devices, at any table that seats two at one screen. The game itself is kept on the
 * Archives' server (server/, a Cloudflare Worker): the server throws the dice, checks every move against the
 * rules, and sends each device the game as that player may see it. This page only shows the table: it plays
 * each move the server reports on its own copy of the game, so the pieces move as they do against the Scribe,
 * and takes the server's state afterwards, so the two copies can never drift apart. See docs/online.md.
 *
 * The server's address is data-online on #lm-app (the WordPress plugin fills it from its settings), or the
 * website's <meta name="librarium-online">. With no
 * address, nothing here shows. A friend joins with the room's six-letter code, or with a link that carries it
 * (?join=CODE). Each seat has a token, kept in this browser, so a dropped connection or a reload comes back to
 * the same seat. */
// The tables the server will play: the same list as server/referee.mjs (a test keeps the two in step).
const ONLINE_GAMES = new Set(['go', 'morris', 'oware', 'brandubh', 'shatranj', 'draughts', 'reversi', 'dotsboxes', 'halma', 'alquerque', 'xiangqi', 'mutorere', 'konane', 'fanorona', 'chess', 'shogi', 'bao', 'hex', 'gomoku', 'tablut', 'makruk', 'kalah', 'morabaraba', 'janggi', 'chaturanga', 'seega', 'baghchal', 'latrunculi', 'rithmo', 'jungle', 'lewischess', 'courier', 'idraughts', 'hnefatafl', 'foxgeese', 'lattaque',
  'ur', 'senet', 'tables', 'goose', 'snakes', 'yut', 'pachisi', 'ludo', 'tab', 'hounds', 'patolli', 'mansion', 'lifegame', 'nard', 'xii', 'hazard', 'landlord', 'chinese', 'bellhammer', 'zohnahl',
  'gin', 'ecarte', 'scopa', 'cassino', 'conquian', 'piquet', 'dominoes', 'koikoi', 'tarocchi', 'cribbage', 'primero', 'bezique', 'pinochle', 'faro',
  'hearts', 'spades', 'whist', 'euchre', 'bridge', 'karnoffel', 'madiao', 'popejoan', 'nainjaune', 'skat', 'ombre', 'ganjifa', 'chaturaji', 'fourseasons', 'mahjong']);
// The tables laid out from the seat at this screen (ME()): each player's own hand is always the near one, so
// the second player's view stays on the near side, where a board game's turns round to the far side.
const SEAT_LAID = new Set(['lattaque', 'gin', 'ecarte', 'scopa', 'cassino', 'conquian', 'piquet', 'dominoes', 'koikoi', 'tarocchi', 'cribbage', 'primero', 'bezique', 'pinochle', 'hearts', 'spades', 'whist', 'euchre', 'bridge', 'karnoffel', 'madiao', 'popejoan', 'nainjaune', 'skat', 'ombre', 'ganjifa', 'mahjong']);
// The seat at this screen: 0 against the Scribe, or online the seat this player took. A card table shows this
// seat's hand face up, and the other face down (online, as card backs: the page is never sent those cards).
// At this screen it is 0, or at a card table with friends here, the seat whose turn it is (play.view, changed
// behind the hand-off screen).
const ME = () => (play.online ? play.online.seat : play.view || 0);
// Where seat pl sits at a table of n, from this screen's seat: near, then round to the left (left, far, right at
// four; left and right at three; far at two).
const tableSide = (n, pl) => { const rel = (pl - ME() + n) % n; return n === 2 ? ['near', 'far'][rel] : n === 3 ? ['near', 'left', 'right'][rel] : ['near', 'left', 'far', 'right'][rel]; };
// A table for three or four played online (the rules then name seats by their places: South, West…).
// (At this screen too, when friends sit at a table for three or four: every seat by its name.)
const MULTI = () => !!(play.game && play.game.people && (play.online || play.seats));
// The two sides at a partnership table, for the score bar: "You and North" against the Scribe; online, by their
// seats, with this player's side marked.
function sideLabels(G, local) { if (!G.people) return local; const my = ME() & 1; return [0, 1].map(t => (t ? 'East–West' : 'North–South') + (t === my ? ' (you)' : '')); }
// Each seat's name for the score bar, online marking this player's own.
function seatLabels(G, local) {
  if (!G.people) return local;
  if (!play.online) return local.map((x, s) => G.who(s) + (play.seats && play.seats[s] === 'scribe' ? ' Scribe' : '')); // friends at this screen
  return local.map((x, s) => G.who(s) + (s === ME() ? ' (you)' : ''));
}
// Where a seat sits, said to the player at this screen, at the start of a game for three or four.
function multiHello(G) {
  const me = ME(), seats = play.online.people || [], n = G.maxPlayers ? play.online.n : G.seats || 4;
  if (G.maxPlayers) { // a race or dice table: every seat by its colour
    const scribes = G.seatList().filter(s => !seats.includes(s)).map(s => G.colours[s].toLowerCase());
    return `You play ${G.colours[me].toLowerCase()}.${scribes.length ? ` The Scribe plays ${scribes.join(' and ')}.` : ' Every seat is a person.'} `;
  }
  const scribes = Array.from({ length: n }, (_, s) => s).filter(s => !seats.includes(s)).map(s => G.who(s));
  const list = a => (a.length > 2 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(' and '));
  const mate = G.partnership ? ` ${G.who((me + 2) % 4)}, across the table, is your partner${seats.includes((me + 2) % 4) ? '' : ' (the Scribe)'}.` : '';
  return `You sit ${G.who(me)}.${mate}${scribes.length ? ` The Scribe plays ${list(scribes)}.` : ' Every seat is a person.'} `;
}
const onlineServer = () => { // data-online on #lm-app (WordPress), or the site's <meta name="librarium-online">
  const meta = document.querySelector('meta[name="librarium-online"]');
  const s = (root.dataset.online || (meta && meta.content) || '').trim().replace(/\/+$/, ''); return /^https?:\/\/[^\s"'<>]+$/.test(s) ? s : ''; };
const onlineOk = g => !!onlineServer() && ONLINE_GAMES.has(g.id) && typeof WebSocket !== 'undefined';
const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;

/* Messages, from the second seat's side. The rules write their notes for the first seat ("You capture…",
 * "The Scribe throws…"); for the player in the second seat each note is turned round: "You" becomes "Your
 * friend", "The Scribe" becomes "You", and the verb after each follows. */
const VERB_TO_3RD = { have: 'has', are: 'is', were: 'was', do: 'does', go: 'goes' };
const VERB_TO_2ND = { has: 'have', is: 'are', was: 'were', does: 'do', goes: 'go' };
// Words after a subject that are not its verb: left as they are.
const NOT_VERB = new Set(['now', 'also', 'still', 'just', 'already', 'then', 'only', 'never', 'both', 'all', 'each', 'again', 'first', 'too', 'instead', 'so',
  'to', 'at', 'in', 'on', 'and', 'or', 'the', 'a', 'an', 'with', 'from', 'by', 'for', 'of', 'if', 'as', 'but', 'it', 'this', 'that', 'when', 'while', 'after', 'before', 'into', 'out', 'off', 'up', 'down', 'back', 'here', 'there', 'can', 'cannot', 'may', 'must', 'will', 'would', 'could', 'should', 'might', 'win', 'lose']);
function third(w) { // take → takes, pass → passes, carry → carries; threw, moved and the like stay
  const lw = w.toLowerCase();
  if (VERB_TO_3RD[lw]) return VERB_TO_3RD[lw];
  if (lw === 'win' || lw === 'lose') return w + 's';
  if (NOT_VERB.has(lw) || /(ed|ew|ok|ost|ought|aught|ung|ank|ame|ore)$/.test(lw) || ['won', 'got', 'had', 'did', 'sent', 'went', 'lost', 'kept', 'left', 'made', 'paid', 'put', 'let', 'set', 'hit', 'cut', 'bore', 'drew'].includes(lw)) return w;
  if (/s$/.test(lw) && !/ss$/.test(lw)) return w;
  if (/(s|sh|ch|x|z|o)$/.test(lw)) return w + 'es';
  if (/[^aeiou]y$/.test(lw)) return w.slice(0, -1) + 'ies';
  return w + 's';
}
function second(w) { // takes → take, passes → pass, carries → carry
  const lw = w.toLowerCase();
  if (VERB_TO_2ND[lw]) return VERB_TO_2ND[lw];
  if (NOT_VERB.has(lw)) return w;
  if (/ies$/.test(lw)) return w.slice(0, -3) + 'y';
  if (/(sses|shes|ches|xes|zes|oes)$/.test(lw)) return w.slice(0, -2);
  if (/[^su]s$/.test(lw)) return w.slice(0, -1);
  return w;
}
const ADV = '((?: (?:now|also|still|just|already|then|only|never|both|all|each|again|first|too|instead))*)';
function asGuest(t) {
  if (!t) return t;
  const A = '\u0001', B = '\u0002';
  let s = String(t)
    .replace(/\bThe Scribe's\b/g, A + 'P').replace(/\bthe Scribe's\b/g, A + 'p')
    .replace(new RegExp('\\b([Tt])he Scribe\\b' + ADV + '(?: ([a-z]+))?', 'g'), (all, T, adv, w) => A + (T === 'T' ? 'S' : 's') + adv + (w ? ' ' + (T === 'T' ? second(w) : w) : ''))
    .replace(/\bScribe\b/g, A + 'N');
  s = s.replace(/\bYours\b/g, B + 'R').replace(/\byours\b/g, B + 'r').replace(/\bYour\b/g, B + 'P').replace(/\byour\b/g, B + 'p')
    .replace(new RegExp('\\b([Yy])ou\\b' + ADV + '(?: ([a-z]+))?', 'g'), (all, Y, adv, w) => B + (Y === 'Y' ? 'S' : 's') + adv + (w ? ' ' + third(w) : ''));
  const swap = { [A + 'P']: 'Your', [A + 'p']: 'your', [A + 'S']: 'You', [A + 's']: 'you', [A + 'N']: 'You',
    [B + 'R']: 'Your friend\'s', [B + 'r']: 'your friend\'s', [B + 'P']: 'Your friend\'s', [B + 'p']: 'your friend\'s', [B + 'S']: 'Your friend', [B + 's']: 'your friend' };
  return s.replace(/[\u0001\u0002][PpSsNRr]/g, k => swap[k] || k);
}
// Any rules text, as the player at this screen should read it.
// At a table for three or four online, the rules already name every seat by its place (South, West…), so their
// words stand as they are for every player.
// The second seat reads every message from its own side: online, or at a card table here when the friend holds the device.
const forSeat = t => (MULTI() || (play.seats && !play.online) ? t : // (a table for more than two here names every seat already)
   (play.online ? play.online.seat === 1 : play.view === 1) && mode === 'play' && t ? asGuest(t) : asFriend(t));
// Who a seat is, to the player at this screen: "Your friend" at a table for two, its place at one for more.
const seatName = s => (MULTI() ? play.game.who(s) : 'Your friend');
const seatLabel = pl => (play.online ? (pl === play.online.seat ? 'You' : 'Friend') : play.seats ? seatTag(pl) : pl === 0 ? 'You' : asFriend('Scribe'));

/* The connection. One room at a time; events from the server are handled in order, each waiting for the last
 * to finish moving its pieces. */
const net = { ws: null, code: null, token: null, seat: 0, game: null, settings: null, players: 2, joined: 1, queue: Promise.resolve(), friend: false, retries: 0, closing: false, ping: 0, pendingGame: null, lastRoll: '', lastNote: '',
  lobby: false, friendJoined: false, playing: false, proposal: null, wantTable: false, pendingSave: null, lastCode: null }; // lobby: a desk room, where the players choose games together
function netSend(msg) { if (net.ws && net.ws.readyState === 1) { net.ws.send(JSON.stringify(msg)); return true; } onlineStatus('Not connected. Trying again…'); return false; }
function rememberRoom(code, d) {
  store.rooms = store.rooms || {};
  store.rooms[code] = Object.assign({ t: Date.now() }, store.rooms[code] || {}, d);
  const keys = Object.keys(store.rooms).sort((a, b) => store.rooms[b].t - store.rooms[a].t);
  for (const k of keys.slice(8)) delete store.rooms[k];
  save();
}
function wsUrl(code, token) { return onlineServer().replace(/^http/, 'ws') + '/rooms/' + code + (token ? '?token=' + encodeURIComponent(token) : ''); }
function netConnect(code, token) {
  netClose(true); net.closing = false;
  net.code = code; net.token = token || ((store.rooms || {})[code] || {}).token || null;
  let ws;
  try { ws = new WebSocket(wsUrl(code, net.token)); } catch (e) { onlineError('Could not reach the game server.'); return; }
  net.ws = ws;
  ws.addEventListener('open', () => { net.retries = 0; clearInterval(net.ping); net.ping = setInterval(() => { try { ws.send('ping'); } catch (e) { /* closed */ } }, 25000); });
  ws.addEventListener('message', e => {
    if (e.data === 'pong') return;
    let msg; try { msg = JSON.parse(e.data); } catch (err) { return; }
    // A message this page could not play out leaves the table between states: say so, and take the game afresh
    // from the server (the page rejoins its seat, and a rejoin is sent the whole game).
    net.queue = net.queue.then(() => onlineMessage(msg)).catch(err => {
      console.error('[online] could not play a message:', err && err.stack ? err.stack : err);
      if (net.ws === ws) try { ws.close(4001, 'resync'); } catch (e) { /* closed */ }
    });
  });
  ws.addEventListener('close', ev => {
    clearInterval(net.ping);
    if (net.ws !== ws || net.closing || [4404, 4409, 4000].includes(ev.code)) return;
    // Lost: try again, a little later each time, while the player is still at the table or waiting.
    if (net.retries > 12) { onlineStatus('The connection to the game server is lost. Leave the table and join the room again with its code.'); return; }
    const delay = Math.min(30000, 1000 * 2 ** net.retries++);
    onlineStatus(play.online ? 'Connection lost. Reconnecting…' : 'Reconnecting…');
    setTimeout(() => { if (net.ws === ws && !net.closing) netConnect(net.code, net.token); }, delay);
  });
}
function netClose(quiet) {
  net.closing = true; clearInterval(net.ping);
  if (net.ws) { try { if (!quiet) net.ws.send(JSON.stringify({ t: 'leave' })); } catch (e) { /* closed */ } try { net.ws.close(1000); } catch (e) { /* closed */ } }
  net.ws = null;
}

/* The Games Desk panel (23b): open a room or join one; in a room, the friend, the game on, the suggestion on
 * the table and a game to suggest; and saved games to carry on. Opened from the desk at the entrance, the
 * people button at the top, and a table's Online button (which opens a room for that table alone). */
const onlinePanel = $('#lm-online'), deskBtn = $('#lm-deskBtn');
function onlineView(which) {
  $('#lm-onStart').hidden = which !== 'start'; $('#lm-onWait').hidden = which !== 'wait';
  $('#lm-onErr').hidden = true;
}
function onlineError(text) { if (onlinePanel.hidden) showDesk(true); const e = $('#lm-onErr'); e.textContent = text; e.hidden = false; }
function onlineStatus(text) {
  $('#lm-onStatus').textContent = text;
  if (play.online && mode === 'play') setMsg(play.cur === play.online.seat ? 'Your turn' : 'Online', text, true);
}
function showDesk(on) {
  onlinePanel.hidden = !on;
  if (deskBtn) deskBtn.setAttribute('aria-expanded', String(on));
  if (on) renderDesk();
}
// From a table (g): a room for that table. From the desk or the top button: a room where you choose together.
function openOnline(g) {
  net.pendingGame = g ? g.id : null;
  if (!net.code) { onlineView('start'); $('#lm-onCode').value = ''; }
  showDesk(true);
  const first = !net.code ? ($('#lm-onOpen').hidden ? $('#lm-onCode') : $('#lm-onOpen')) : ($('#lm-onAccept').offsetParent ? $('#lm-onAccept') : $('#lm-onCancel'));
  first.focus({ preventScroll: true });
}
const openDesk = () => openOnline(null);
function closeOnlinePanel() { showDesk(false); }
const gameName = id => (GAMES[id] ? GAMES[id].name : id);
function variantName(id, settings) {
  const g = GAMES[id], v = g && g.variants && settings && settings.variant != null ? g.variants.find(x => x.id === settings.variant) : null;
  return v ? `${gameName(id)} (${v.label})` : gameName(id);
}
const lastRoom = () => { // a room this browser was in within the day, to go back to after a reload
  const rooms = store.rooms || {}, code = Object.keys(rooms).sort((a, b) => rooms[b].t - rooms[a].t)[0];
  return code && rooms[code].token && Date.now() - rooms[code].t < 20 * 3600 * 1000 ? code : null;
};
// The suggestion list: every table that plays online, by wing, in the hall's order.
function fillPick() {
  const pick = $('#lm-onPick'); if (pick.options.length) return;
  for (let w = 1; w <= 6; w++) {
    const grp = document.createElement('optgroup'); grp.label = `Wing ${ROMAN_WINGS[w]}: ${MUSIC_WINGS[w - 1]}`;
    for (const s of STOPS) if (s.wing === w && s.game && ONLINE_GAMES.has(s.game) && !grp.querySelector(`[value="${s.game}"]`)) {
      const o = document.createElement('option'); o.value = s.game; o.textContent = GAMES[s.game].name; grp.appendChild(o);
    }
    if (grp.children.length) pick.appendChild(grp);
  }
  pick.value = 'chess';
  fillVariant();
}
function fillVariant() {
  const g = GAMES[$('#lm-onPick').value], sel = $('#lm-onVariant'); sel.innerHTML = '';
  $('#lm-onSugPartners').hidden = !(g && g.partnership); // a desk room seats two: at a partnership game, as partners or opponents
  sel.hidden = !g || !g.variants;
  if (!g || !g.variants) return;
  const mine = (store.variants || {})[g.id] || g.variant;
  for (const v of g.variants) { const o = document.createElement('option'); o.value = v.id; o.textContent = v.label; sel.appendChild(o); }
  sel.value = mine; sel.setAttribute('aria-label', g.variantLabel || 'Size');
}
function renderDesk() {
  const inRoom = !!net.code, server = !!onlineServer() && typeof WebSocket !== 'undefined', g = GAMES[net.pendingGame];
  if ($('#lm-onWait').hidden === inRoom) onlineView(inRoom ? 'wait' : 'start'); // a change of view clears the last error
  $('#lm-onStart').hidden = inRoom || !server;
  $('#lm-onIntro').textContent = !server ? 'Online play is not switched on for this copy of the Archives. Saved games still carry on here.'
    : inRoom ? (net.lobby ? 'Suggest a game, or answer your friend\'s suggestion. You can save a game at any time and carry it on later.' : `This room is for ${gameName(net.game)}. The game begins when ${net.players > 2 ? 'everyone has joined' : 'your friend joins'}.`)
    : g ? `Play ${g.name} with a friend on another phone or computer. Open a room for it, or join your friend's.` : 'Play any table but Patience with a friend on another phone or computer. For three or more people, open a room at the table itself.';
  $('#lm-onOpen').textContent = g ? `Open a room for ${g.name}` : 'Open a room';
  renderSeats(g, !inRoom && server);
  const back = lastRoom();
  let rejoin = $('#lm-onRejoin');
  if (!inRoom && server && back) {
    if (!rejoin) { rejoin = document.createElement('button'); rejoin.className = 'btn'; rejoin.id = 'lm-onRejoin'; rejoin.type = 'button'; $('#lm-onOpen').after(rejoin); rejoin.addEventListener('click', () => onlineJoin(rejoin.dataset.code)); }
    rejoin.dataset.code = back; rejoin.textContent = `Back to room ${back}`; rejoin.hidden = false;
  } else if (rejoin) rejoin.hidden = true;
  if (deskBtn) deskBtn.classList.toggle('asking', !!(net.proposal && net.proposal.by !== net.seat) || (chat.unread > 0 && !play.online));
  if (!inRoom) return;
  $('#lm-onCodeShow').textContent = net.code;
  // The game on in this room, when this page is not at its table.
  const away = net.playing && !(play.online && mode === 'play');
  $('#lm-onGame').hidden = !away;
  if (away) { const t = $('#lm-onGameText'); t.innerHTML = ''; t.append('Your game of '); const b = document.createElement('b'); b.textContent = variantName(net.game, net.settings); t.append(b, ' is still on.'); }
  // The suggestion: yours (waiting for your friend), or theirs (to answer).
  const p = net.proposal, box = $('#lm-onProposal');
  box.hidden = !p; box.classList.toggle('theirs', !!p && p.by !== net.seat);
  if (p) {
    const mine = p.by === net.seat, t = $('#lm-onPropText'), b = document.createElement('b');
    b.textContent = variantName(p.game, p.settings); t.innerHTML = '';
    if (p.resume) {
      const when = p.resume.saved ? new Date(p.resume.saved) : null, day = when && !isNaN(when) ? when.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'earlier';
      t.append(mine ? 'You asked to carry on your game of ' : 'Your friend wants to carry on your game of ', b, `, saved ${day}, after ${p.resume.turns} turns. Each of you sits in the seat you had.`);
    } else t.append(mine ? 'You suggested ' : 'Your friend suggests ', b, mine ? '. Waiting for your friend to answer…' : '. They move first if you accept.');
    if (net.playing && !mine) t.append(' Accepting ends the game that is on now.');
    $('#lm-onPropYes').hidden = mine; $('#lm-onPropMine').hidden = !mine;
  }
  $('#lm-onSuggest').hidden = !net.lobby || !!p;
  if (net.lobby) fillPick();
  $('#lm-onLeaveRoom').hidden = false;
}
/* A table for three or four: the host chooses how many people play (the Scribe takes the other seats) and, with
 * two people at a partnership game, whether the friend sits as partner or opponent. */
function renderSeats(g, show) {
  if (g && (g.maxPlayers || g.seatCounts)) return renderTableSize(g, show);
  const box = $('#lm-onSeats'), n = g && g.seats ? g.seats : 2;
  box.hidden = !show || n <= 2;
  if (box.hidden) return;
  const sel = $('#lm-onPlayers'), want = +sel.value || 2;
  if (sel.dataset.game !== g.id) {
    sel.innerHTML = ''; sel.dataset.game = g.id;
    for (let k = 2; k <= n; k++) { const o = document.createElement('option'); o.value = k; o.textContent = k === n ? `${k} people` : `${k} people, the Scribe in ${n - k === 1 ? 'one seat' : `${n - k} seats`}`; sel.appendChild(o); }
    sel.value = String(Math.min(want, n));
  }
  const two = +sel.value === 2, pair = !!g.partnership;
  $('#lm-onPartners').hidden = !(two && pair);
  $('#lm-onSeatsNote').textContent = +sel.value === n ? `Send the code to ${n - 1} friends. The game begins when everyone has joined.`
    : `Send the code to ${+sel.value === 2 ? 'a friend' : `${+sel.value - 1} friends`}. The Scribe plays the other ${n - +sel.value === 1 ? 'seat' : 'seats'}, on the server.`;
}
/* A table where the number of players is chosen (the race and dice games): how many sit at the table, and how
 * many of them are people; the Scribe plays the rest. The choice starts from the table's Players row. */
function renderTableSize(g, show) {
  const box = $('#lm-onSeats'), counts = playerCounts(g);
  box.hidden = !show; if (box.hidden) return;
  const sel = $('#lm-onPlayers');
  if (sel.dataset.game !== g.id) {
    sel.innerHTML = ''; sel.dataset.game = g.id;
    for (const t of counts) for (let k = t; k >= 2; k--) {
      const o = document.createElement('option'); o.value = `${t}:${k}`;
      o.textContent = t === 2 ? 'Two people' : k === t ? `${t} people` : `${t} players: ${k} people, the Scribe in ${t - k === 1 ? 'one seat' : `${t - k} seats`}`;
      sel.appendChild(o);
    }
    sel.value = `${playersChosen(g).n}:2`; // the table as set at home, with one friend
  }
  $('#lm-onPartners').hidden = true;
  const [t, k] = sel.value.split(':').map(Number);
  $('#lm-onSeatsNote').textContent = k === t ? `Send the code to ${k === 2 ? 'a friend' : `${k - 1} friends`}. The game begins when everyone has joined.`
    : `Send the code to ${k === 2 ? 'a friend' : `${k - 1} friends`}. The Scribe plays the other ${t - k === 1 ? 'seat' : `${t - k} seats`}, on the server.`;
}
async function onlineOpenRoom() {
  const g = GAMES[net.pendingGame];
  const btn = $('#lm-onOpen'); btn.disabled = true;
  const body = {};
  if (g) { const toggles = {}; for (const t of g.toggles || []) toggles[t.id] = toggleOn(g, t); Object.assign(body, { game: g.id, variant: g.variant ?? null, toggles }); }
  if (g && g.seats > 2) { body.players = +$('#lm-onPlayers').value || 2; if (g.partnership) body.partners = $('#lm-onPartners').value === '1'; }
  if (g && (g.maxPlayers || g.seatCounts)) { const [t, k] = ($('#lm-onPlayers').value || '2:2').split(':').map(Number); body.seats = t || 2; body.players = k || 2; }
  try {
    const r = await fetch(onlineServer() + '/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    // A server older than this page refuses the tables (or the Games Desk rooms) it was not yet taught: say so,
    // rather than seem to say this table can never be played online.
    if (r.status === 400 && /cannot be played online/.test(d.error || '')) throw new Error(`The game server is older than this page and doesn't offer ${g ? gameName(g.id) : 'Games Desk rooms'} yet. Whoever runs it needs to deploy it again (see docs/online.md); until then, the older tables, such as Chess and Kalah, can be played online.`);
    if (!r.ok) throw new Error(d.error || (r.status === 429 || r.status >= 500 ? 'The game server is busy. Try again in a little while.' : 'Could not open a room.'));
    rememberRoom(d.code, { token: d.token, seat: 0, game: d.game });
    Object.assign(net, { lobby: !!d.lobby, game: d.game, proposal: null, playing: false, friend: false, players: d.players || 2, joined: 1, friendJoined: false });
    netConnect(d.code, d.token);
    renderDesk();
    $('#lm-onStatus').textContent = 'Waiting for your friend to join…';
  } catch (e) { onlineError(e && e.message && !/fetch|network/i.test(e.message) ? e.message : 'Could not reach the game server. Check your connection and try again.'); }
  finally { btn.disabled = false; }
}
function onlineJoin(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!CODE_RE.test(code)) { onlineError('A room code is six letters and numbers, like K7MXQ2.'); return; }
  Object.assign(net, { proposal: null, playing: false });
  netConnect(code);
  showDesk(true);
  $('#lm-onStatus').textContent = 'Joining…';
}
function onlineLeaveRoom() {
  if (play.online && mode === 'play') { onlineLeave(); restartTable(); } else onlineLeave();
  Object.assign(net, { proposal: null, playing: false, lobby: false, game: null, pendingSave: null });
  if (store.rooms) { delete store.rooms[net.lastCode]; save(); }
  renderDesk();
}
function joinLink(code) { const u = new URL(location.href); u.hash = ''; u.searchParams.set('join', code); return u.href; }
function friendStatus() {
  if (net.players > 2) { // a table for three or four: who has joined, and who is still to come
    if (!net.friendJoined) return `${net.joined} of ${net.players} players have joined. The game begins when everyone is here; send the others the code or the link.`;
    return net.friend ? `All ${net.players} players are here.` : 'Someone is away just now. They can come back with the code or the link.';
  }
  if (!net.friendJoined) return net.seat === 0 ? 'Waiting for your friend to join…' : 'Joining…';
  return net.friend ? 'Your friend is here.' : 'Your friend is away just now. They can come back with the code or the link.';
}
// The room's roster, as the server sends it with the welcome and each coming and going.
function takeRoster(msg) { if (msg.players) Object.assign(net, { players: msg.players, joined: msg.joined || net.joined }); if (msg.here) net.friend = msg.here.some((h, i) => h && i !== net.seat); }

async function onlineMessage(msg) {
  switch (msg.t) {
    case 'welcome':
      Object.assign(net, { seat: msg.seat, token: msg.token, game: msg.game, settings: msg.settings, friend: msg.opponent, lobby: !!msg.lobby, friendJoined: !!msg.friendJoined || (msg.seat === 1 && !(msg.players > 2)), playing: !!msg.playing, proposal: msg.proposal || null, lastCode: msg.code });
      takeRoster(msg);
      rememberRoom(msg.code, { token: msg.token, seat: msg.seat, game: msg.game });
      chatHistory(msg.chat);
      if (net.pendingSave && net.lobby) { netSend({ t: 'propose', save: net.pendingSave }); net.pendingSave = null; }
      $('#lm-onStatus').textContent = friendStatus();
      if (!onlinePanel.hidden) renderDesk();
      if (net.proposal && net.proposal.by !== net.seat && !(play.online && mode === 'play')) showDesk(true);
      return;
    case 'snapshot': return onlineSnapshot(msg);
    case 'events':
      for (const e of msg.events) { if (e.type === 'over') net.playing = false; await onlineEvent(e); }
      return;
    case 'presence': {
      net.friend = msg.online; if (msg.online && !(msg.players > 2)) net.friendJoined = true;
      takeRoster(msg); if (msg.players > 2) net.friendJoined = msg.joined >= msg.players;
      $('#lm-onStatus').textContent = friendStatus();
      if (!onlinePanel.hidden) renderDesk();
      const who = msg.gameSeat != null && play.online && mode === 'play' ? seatName(msg.gameSeat) : 'Your friend';
      if (play.online && mode === 'play') { renderVariants(play.game); if (play.phase !== 'over') setMsg('Online', msg.online ? `${who} is back.` : `${who}'s connection dropped. The game waits for them.`, true); }
      return;
    }
    case 'left': {
      net.friend = net.players > 2 && !!(msg.here || []).some((h, i) => h && i !== net.seat && i !== msg.seat);
      const who = msg.gameSeat != null && play.online && mode === 'play' ? seatName(msg.gameSeat) : 'Your friend';
      $('#lm-onStatus').textContent = `${who} has left the room. It stays open for a day if they come back.`;
      if (play.online && mode === 'play') { renderVariants(play.game); setMsg('Online', `${who} has left the table. Leave when you are ready; the room stays open for a day if they come back.`, true); }
      return;
    }
    case 'proposal': {
      const was = net.proposal; net.proposal = msg.proposal || null;
      const theirs = net.proposal && net.proposal.by !== net.seat;
      if (!onlinePanel.hidden || theirs) showDesk(true);
      else renderDesk();
      if (msg.declined !== undefined && msg.declined !== net.seat && was) toast(`Your friend declined ${variantName(was.game, was.settings)}.`);
      if (msg.withdrawn !== undefined && msg.withdrawn !== net.seat) toast('Your friend took back their suggestion.');
      if (theirs && play.online && mode === 'play') setMsg('Online', `Your friend suggests ${variantName(net.proposal.game, net.proposal.settings)}. Answer at the Games Desk.`, true);
      if (theirs) sfx.notify && sfx.notify();
      return;
    }
    case 'saved': downloadOnlineSave(msg); return;
    case 'chat': if (msg.msg) chatArrive(msg.msg); return;
    case 'error':
      if (msg.about === 'chat') { chatStatus(msg.msg + '.', true); return; }
      if (play.online && mode === 'play' && onlinePanel.hidden) setMsg('Online', msg.msg + '.', true);
      else onlineError(msg.msg + '.');
      return;
    case 'full': netClose(true); net.code = null; renderDesk(); onlineError('That room is full: every seat has been taken.'); return;
    case 'gone': netClose(true); if (store.rooms) { delete store.rooms[net.code]; save(); } net.code = null; renderDesk(); onlineError('There is no room with that code. It may have closed: a room is cleared a day after it was last used.'); return;
    case 'replaced': net.closing = true; onlineStatus('This room was opened in another tab or window, so this one has stepped away.'); return;
    default: return;
  }
}

// The server's game: a fresh start (a game accepted, the first game of a table's room, Play again, a saved game
// carried on), or the game as it is (after a lost connection, or coming back to the table from the desk).
async function onlineSnapshot(msg) {
  const snap = msg.snap, ex = STOPS.find(s => s.game === snap.id);
  if (!ex) return;
  Object.assign(net, { game: snap.id, settings: snap.settings, playing: snap.phase !== 'over' });
  if (msg.fresh) net.proposal = null;
  const seatedHere = play.online && mode === 'play' && play.ex === ex && play.online.code === net.code;
  if (seatedHere && !msg.fresh) { // catch up
    play.online.snap = snap; play.online.seat = snap.you ?? net.seat;
    const g = play.game;
    Object.assign(g, R.unpackState(snap.state)); play.P.setup(play.ex); updateScore();
    onlineTurnFrom(snap);
    return;
  }
  // In a desk room, the game as it is waits at the desk until the player chooses to go back to the table.
  if (!msg.fresh && net.lobby && !net.wantTable) { if (!onlinePanel.hidden) renderDesk(); return; }
  net.wantTable = false;
  closeOnlinePanel();
  const hello = !msg.fresh ? '' : msg.resumed ? 'Your saved game is back on the table, as it was. ' : net.lobby ? ((snap.you ?? net.seat) === 0 ? 'Your game begins: you move first. ' : 'Your game begins: your friend moves first. ') : null;
  play.online = { seat: snap.you ?? net.seat, code: net.code, game: snap.id, settings: snap.settings, snap, hello, people: snap.people || [0, 1], n: snap.seats || 2 };
  if (mode === 'play') {
    // Wait for the table to be laid out before the next message: the friend may move first (the elder at
    // Écarté), and that move must find the table ready, not be overtaken by the opening turn.
    if (play.ex === ex) { await restartTable(); return; }
    net.switching = true; leaveGame(); net.switching = false;
  }
  stopTour(); goStop(STOPS.indexOf(ex), false); showPlacard(false);
  await startGame(ex);
}
function backToTable() { net.wantTable = true; if (!netSend({ t: 'sync' })) net.wantTable = false; }
// Leaving the table of a desk room keeps the room: the game stays on, and the desk opens.
function onlineToDesk() { play.online = null; setTimeout(() => showDesk(true), 400); }
// Called by startGame once the table is laid out from the server's state.
function onlineSeated() {
  const snap = play.online.snap;
  // At a table for three or four, where you sit stays at the head of the messages until your first turn: the
  // Scribe's seats may move first, and their notes would push it away.
  if (MULTI()) play.online.greet = play.online.seatedAs = (play.online.hello || '') + multiHello(play.game);
  updateScore(); chatSeat();
  if (snap.phase === 'over' && snap.result) { finish(snap.result); return; }
  onlineTurnFrom(snap, true);
}
function onlineTurnFrom(snap, first) {
  if (snap.phase === 'over') return;
  onlineTurn({ seat: snap.cur, phase: snap.phase, moves: snap.moves, canPass: snap.canPass, note: '', first });
}
function seatWho(seat) { return seat === play.online.seat ? 'You' : seatName(seat); }
// The last move's note, then what to do now, without saying anything twice: at the end of a hand the note
// already tells the scores, and the prompt for "Next hand" begins with the same scores.
function mergeText(a, b) {
  a = a.trim(); b = b.trim();
  if (!a || a.includes(b)) return a || b;
  if (!b || b.includes(a)) return b;
  for (let k = Math.min(a.length, b.length); k >= 20; k--) if (a.endsWith(b.slice(0, k))) return a + b.slice(k);
  return a + ' ' + b;
}
function onlineTurn(e) {
  const g = play.game, P = play.P, me = play.online.seat;
  play.cur = e.seat; updateScore();
  const note = (net.lastNote ? net.lastNote + ' ' : '') + (e.note ? forSeat(e.note) + ' ' : ''); net.lastNote = '';
  const greet = MULTI() ? play.online.greet || '' : '';
  if (greet && e.seat === me) play.online.greet = '';
  const hello = MULTI() ? greet : !e.first ? '' : (play.online.hello != null ? play.online.hello : me === 0 ? 'Your friend has joined. ' : SEAT_LAID.has(g.id) ? 'You have joined your friend\'s table: your hand is the near one. ' : 'You have joined your friend\'s table, in the far seat. ');
  if (e.seat !== me) {
    play.phase = 'remote'; play.moves = []; clearHighlights();
    $('#lm-choices').hidden = true; $('#lm-throwBtn').disabled = true; $('#lm-passBtn').disabled = true;
    const who = seatName(e.seat);
    setMsg(`${who}'s turn`, hello + mergeText(note, e.phase === 'throw' ? `${who} is about to throw.` : `Waiting for ${MULTI() ? who : 'your friend'} to move…`), true);
    return;
  }
  if (e.phase === 'throw') {
    play.phase = 'throw'; $('#lm-throwBtn').disabled = false;
    setMsg('Your turn', hello + mergeText(note, asFriend(e.prompt || P.prompt())), true);
    $('#lm-throwBtn').focus({ preventScroll: true });
    return;
  }
  const moves = e.moves || [];
  let say;
  if (net.lastRoll && g.dice) { say = net.lastRoll + ' ' + (P.choosePrompt ? P.choosePrompt(moves) : `Choose a glowing piece${moves.length === 1 ? ' (only one can move)' : ''}.`); net.lastRoll = ''; }
  else say = asFriend(e.prompt || P.prompt()); // written for this player's seat (P.prompt reads ME())
  offer(moves, hello + mergeText(note, say), true);
  if (e.canPass) $('#lm-passBtn').disabled = false;
}
async function onlineEvent(e) {
  if (!play.online || mode !== 'play') return;
  const g = play.game, P = play.P, me = play.online.seat, tok = play.token;
  if (e.type === 'turn') return onlineTurn(e);
  if (e.type === 'roll') {
    play.phase = 'rolling'; $('#lm-throwBtn').disabled = true; clearHighlights();
    if (!(await showRoll(e.roll))) return;
    play.roll = e.roll;
    const text = `${seatWho(e.seat)} threw ${rollText(g, e.roll)}.`;
    if (e.seat === me) net.lastRoll = text; else setMsg(`${seatName(e.seat)}'s turn`, text, true);
    return;
  }
  if (e.type === 'nomove') {
    net.lastRoll = '';
    setMsg(e.seat === me ? 'Your turn' : `${seatName(e.seat)}'s turn`, `${seatWho(e.seat)} threw ${rollText(g, e.roll)}, and no piece can move. The turn passes.`, true);
    await wait(1500); return;
  }
  if (e.type === 'skip') { setMsg(e.seat === me ? 'Your turn' : `${seatName(e.seat)}'s turn`, forSeat(e.note), true); await wait(1600); return; }
  if (e.type === 'over') { net.lastNote = ''; finish(e.result); return; }
  if (e.type !== 'move') return;
  // A move: play it on this page's copy of the game, from the server's state just before it, then take the
  // server's state after it (they agree; if ever they do not, the table is laid out again from the server's).
  play.phase = 'anim'; clearHighlights(); $('#lm-choices').hidden = true; $('#lm-passBtn').disabled = true; $('#lm-throwBtn').disabled = true;
  // At a card table the "before" can show a card that was a back here until now (one played from the other hand):
  // lay the table out from it first, so the move starts from the right card.
  if (sameAsServer(g, e.before)) Object.assign(g, R.unpackState(e.before));
  else { Object.assign(g, R.unpackState(e.before)); P.setup(play.ex); }
  const remote = e.seat !== me, text = moveText(g, e.move);
  const from = remote && P.fromFor ? P.fromFor(e.move) : null, to = remote && P.ringFor ? P.ringFor(e.move) : null;
  clearLastMove();
  let res = {};
  try { res = (await P.play(Object.assign({}, e.move))) || {}; } catch (err) { res = {}; }
  if (tok !== play.token) return;
  if (remote) markLastMove(from, to);
  recordMove(e.seat, e.move, text, res);
  sfx.move(g, e.move, res);
  if (!sameAsServer(g, e.state)) { Object.assign(g, R.unpackState(e.state)); P.setup(play.ex); }
  updateScore();
  // The other player's note stays with the next message too (their move, or the end of a hand's scores, then
  // what to do or that the other player is to move), so it isn't lost when the turn message replaces it.
  if (e.note && remote) { net.lastNote = forSeat(e.note); setMsg(`${seatName(e.seat)}'s turn`, (MULTI() && play.online.greet || '') + net.lastNote, true); await wait(readTime(e.note)); }
  else if (e.note) { net.lastNote = forSeat(e.note); setMsg('Your turn', net.lastNote, true); }
}
// Does this page's game match the server's? Only the fields the server keeps: the page's engine also holds
// the rules' own definitions, which the server's copy inherits instead.
function sameAsServer(g, state) {
  const mine = engineState(g);
  return Object.keys(state).every(k => JSON.stringify(mine[k]) === JSON.stringify(state[k]));
}
// Leaving the table, or choosing the Scribe or a friend at this screen, gives up the seat.
function onlineLeave() {
  if (!play.online && !net.ws) return;
  netClose(false); play.online = null; net.code = null; chatReset();
}
// The player's own turn goes to the server instead of the table.
function onlineChoose(m) {
  const i = play.moves.indexOf(m);
  play.phase = 'sent'; clearHighlights(); $('#lm-choices').hidden = true; $('#lm-passBtn').disabled = true;
  if (!netSend(i >= 0 ? { t: 'choose', i } : { t: 'pass' })) { play.phase = 'choose'; highlight(play.moves); }
}
function onlineThrow() {
  play.phase = 'sent'; $('#lm-throwBtn').disabled = true;
  if (!netSend({ t: 'throw' })) { play.phase = 'throw'; $('#lm-throwBtn').disabled = false; }
}
function onlineAgain() { $('#lm-win').hidden = true; setMsg('Online', 'Starting a new game…', true); netSend({ t: 'again' }); }

$('#lm-onOpen').addEventListener('click', onlineOpenRoom);
$('#lm-onJoinForm').addEventListener('submit', e => { e.preventDefault(); onlineJoin($('#lm-onCode').value); });
// Closing the desk keeps the room: walk the hall while your friend joins, and come back to it at the desk.
$('#lm-onCancel').addEventListener('click', closeOnlinePanel);
$('#lm-onLeaveRoom').addEventListener('click', onlineLeaveRoom);
$('#lm-onBack').addEventListener('click', backToTable);
$('#lm-onAccept').addEventListener('click', () => netSend({ t: 'answer', yes: true }));
$('#lm-onDecline').addEventListener('click', () => netSend({ t: 'answer', yes: false }));
$('#lm-onWithdraw').addEventListener('click', () => netSend({ t: 'withdraw' }));
$('#lm-onPick').addEventListener('change', fillVariant);
$('#lm-onPlayers').addEventListener('change', () => renderSeats(GAMES[net.pendingGame], true));
$('#lm-onSuggest').addEventListener('submit', e => {
  e.preventDefault();
  const g = GAMES[$('#lm-onPick').value]; if (!g) return;
  const toggles = {}; for (const t of g.toggles || []) toggles[t.id] = toggleOn(g, t);
  const extra = g.seats > 2 ? { players: 2, partners: g.partnership ? $('#lm-onSugPartners').value === '1' : undefined, seats: g.seatCounts ? playersChosen(g).n : undefined } : {};
  netSend(Object.assign({ t: 'propose', game: g.id, variant: g.variants ? $('#lm-onVariant').value : null, toggles }, extra));
});
$('#lm-onCopy').addEventListener('click', () => {
  const link = joinLink($('#lm-onCodeShow').textContent), b = $('#lm-onCopy');
  const done = ok => { b.textContent = ok ? 'Link copied' : 'Copy failed: ' + link; setTimeout(() => { b.textContent = 'Copy the link'; }, 2500); };
  try { navigator.clipboard.writeText(link).then(() => done(true), () => done(false)); } catch (e) { done(false); }
});
$('#lm-onFileBtn').addEventListener('click', () => $('#lm-onFile').click());
$('#lm-onFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) openSaveFile(f); });
if (deskBtn) deskBtn.addEventListener('click', () => { if (onlinePanel.hidden) { hudMenu(false); openDesk(); } else closeOnlinePanel(); });
onlinePanel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeOnlinePanel(); } e.stopPropagation(); });
// Arriving with ?join=CODE: join that room once the hall is lit.
function onlineFromLink() {
  const code = (new URLSearchParams(location.search).get('join') || '').toUpperCase();
  if (!code || !onlineServer() || !CODE_RE.test(code)) return;
  openOnline(null); onlineJoin(code);
}

/* Saving to a file, and carrying on from one. A game against the Scribe or at one screen is saved as it is
 * (the engine's state, as the browser keeps it between visits, 22-saved-games.js); an online game is saved by
 * the server, sealed (server/seal.mjs), so the file cannot be read or changed. */
function toast(text) {
  const t = $('#lm-toast'); if (!t) return;
  t.textContent = text; t.hidden = false; t.classList.remove('out');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => { t.classList.add('out'); toast.timer = setTimeout(() => { t.hidden = true; }, 400); }, 4200);
}
function downloadFile(name, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }), url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.hidden = true;
  root.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
const fileStamp = iso => { const d = iso ? new Date(iso) : new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };
function downloadOnlineSave(m) {
  const name = `librarium-${m.game}-online-${fileStamp(m.at)}.json`;
  downloadFile(name, { librarium: 'online-save', v: 1, game: m.game, name: gameName(m.game), saved: m.at, seat: m.seat, turns: m.turns, settings: m.settings, sealed: m.sealed });
  toast(`Saved as ${name}. Bring it to the Games Desk to carry on.`);
}
function saveToFile() {
  if (play.online) {
    if (play.phase === 'over') { toast('The game is over: there is nothing to save.'); return; }
    netSend({ t: 'save' }); return;
  }
  const g = play.game, file = localSaveFile();
  if (!file) { toast(`${g.name} can be saved at the start of ${play.hotseat ? 'a' : 'your'} turn. Press Save again then.`); return; }
  const name = `librarium-${g.id}-${fileStamp()}.json`;
  downloadFile(name, file);
  toast(`Saved as ${name}. Bring it to the Games Desk to carry on.`);
}
$('#lm-saveBtn').addEventListener('click', () => { hudMenu(false); saveToFile(); });
// A save file brought to the desk.
async function openSaveFile(f) {
  $('#lm-onErr').hidden = true;
  let d;
  try { if (f.size > 2e6) throw new Error('big'); d = JSON.parse(await f.text()); } catch (e) { onlineError('That file is not a saved game from these Archives.'); return; }
  if (d && d.librarium === 'game-save') {
    const why = loadSaveFile(d);
    if (why) onlineError(why);
    return;
  }
  if (!d || d.librarium !== 'online-save' || typeof d.sealed !== 'string') { onlineError('That file is not a saved game from these Archives.'); return; }
  if (!onlineServer()) { onlineError('This is an online game, and online play is not switched on here.'); return; }
  if (net.code && net.ws && net.lobby) { netSend({ t: 'propose', save: d.sealed }); return; }
  if (net.code && !net.lobby) { onlineError(`This room is for ${gameName(net.game)} only. Leave it, then open the saved game here: a new room will open for it.`); return; }
  // No room yet: open one, and suggest the saved game as soon as it is open.
  net.pendingGame = null; net.pendingSave = d.sealed;
  await onlineOpenRoom();
  toast(`Your saved game of ${gameName(d.game)} will be suggested to your friend when they join.`);
}

/* Chat, online (23c): short messages between the people in a room, at the table (the Chat button and its panel)
 * and at the Games Desk (the same log under the room). The server keeps the last thirty and sends them again to a
 * player who comes back (server/room.mjs); it cleans each message to plain text, and the page only ever sets it
 * as text. A message that arrives while neither log is in view counts on the Chat button (and the desk's dot),
 * and shows for a moment under the bar, or as a passing note in the hall. Typing never reaches the hall's keys. */
const chat = { list: [], unread: 0, peekTimer: 0, statusTimer: 0, seenId: 0, ok: true };
const CHAT_MAX = 300;
const chatBtn = $('#lm-chatBtn'), chatPanel = $('#lm-chat'), chatPeek = $('#lm-chatPeek');
const CHAT_LOGS = [[$('#lm-chatLog'), $('#lm-chatForm'), $('#lm-chatText'), $('#lm-chatStatus')], [$('#lm-onChatLog'), $('#lm-onChatForm'), $('#lm-onChatText'), $('#lm-onChatStatus')]];

// Who wrote it: you; at a table for two, your friend; at a bigger table, the seat they play (or, before a game,
// the room's host or a guest in the order they joined).
function chatWho(m) {
  if (m.seat === net.seat) return 'You';
  if (!(net.players > 2)) return 'Your friend';
  if (m.gameSeat != null && play.online && play.game && play.game.who) { const w = play.game.who(m.gameSeat); if (w && w !== 'You') return w; }
  return m.seat === 0 ? 'The host' : `Guest ${m.seat}`;
}
const chatTime = at => { const d = new Date(at); return isNaN(d) ? '' : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
function chatItem(m, prev) {
  const li = document.createElement('li');
  li.classList.toggle('mine', m.seat === net.seat);
  li.classList.toggle('cont', !!prev && prev.seat === m.seat && m.at - prev.at < 120000);
  const who = document.createElement('span'); who.className = 'who';
  const name = document.createElement('span'); name.textContent = m.who;
  const t = document.createElement('time'); t.dateTime = new Date(m.at).toISOString(); t.textContent = chatTime(m.at);
  who.append(name, t);
  li.append(who, document.createTextNode(m.text)); // text, never markup
  return li;
}
// Whether a log is on screen: the table's panel, or the desk with a room open.
const chatInView = () => (!chatPanel.hidden && mode === 'play') || (!onlinePanel.hidden && !$('#lm-onWait').hidden);
function chatRender(all) {
  for (const [log] of CHAT_LOGS) {
    if (all) { log.textContent = ''; chat.list.forEach((m, i) => log.appendChild(chatItem(m, chat.list[i - 1]))); }
    else { const n = chat.list.length; if (n) log.appendChild(chatItem(chat.list[n - 1], chat.list[n - 2])); while (log.children.length > n) log.firstElementChild.remove(); }
    log.scrollTop = log.scrollHeight;
  }
}
function chatBadge(pop) {
  const u = $('#lm-chatUnread');
  u.hidden = !chat.unread; u.textContent = chat.unread > 9 ? '9+' : String(chat.unread);
  if (pop && chat.unread) { u.classList.remove('pop'); void u.offsetWidth; u.classList.add('pop'); }
  chatBtn.setAttribute('aria-label', chat.unread ? `Chat, ${chat.unread} new` : 'Chat');
  if (deskBtn) deskBtn.classList.toggle('asking', !!(net.proposal && net.proposal.by !== net.seat) || (chat.unread > 0 && !play.online));
}
function chatRead() { if (chat.unread) { chat.unread = 0; chatBadge(); } chat.seenId = chat.list.length ? chat.list[chat.list.length - 1].id : 0; if (net.code) rememberRoom(net.code, { seen: chat.seenId }); }

// The history, sent with welcome: everything after the last message this browser saw in the room counts as new.
// A server from before chat sends none: the chat says so, and its line is put away.
function chatHistory(list) {
  chat.ok = Array.isArray(list);
  for (const [, form] of CHAT_LOGS) form.hidden = !chat.ok;
  if (!chat.ok) { chat.list = []; chatRender(true); chatStatus('Chat needs a newer game server. Whoever runs it needs to deploy it again (see docs/online.md).', true, true); chatSeat(); return; }
  const seen = ((store.rooms || {})[net.code] || {}).seen || 0;
  chat.list = (list || []).map(m => Object.assign({}, m, { who: chatWho(m) }));
  chat.seenId = seen;
  chat.unread = chat.list.filter(m => m.id > seen && m.seat !== net.seat).length;
  chatRender(true); chatBadge();
  if (chatInView()) chatRead();
}
function chatArrive(m) {
  if (chat.list.some(x => x.id === m.id)) return;
  m = Object.assign({}, m, { who: chatWho(m) });
  chat.list.push(m); if (chat.list.length > 30) chat.list.shift();
  chatRender(false);
  if (m.seat === net.seat) { chatRead(); return; }
  sfx.notify && sfx.notify(true);
  if (chatInView()) { chatRead(); return; }
  chat.unread++; chatBadge(true);
  if (play.online && mode === 'play') chatPeekShow(m);
  else toast(`${m.who}: ${m.text.length > 90 ? m.text.slice(0, 88) + '…' : m.text}`);
}
function chatPeekShow(m) {
  clearTimeout(chat.peekTimer);
  chatPeek.textContent = '';
  const b = document.createElement('button'); b.type = 'button';
  const who = document.createElement('b'); who.textContent = m.who;
  b.append(who, document.createTextNode(m.text));
  b.setAttribute('aria-label', `${m.who} says: ${m.text}. Open the chat`);
  b.addEventListener('click', () => { chatPeekHide(true); chatShow(true); });
  chatPeek.appendChild(b);
  chat.peekTimer = setTimeout(() => chatPeekHide(), 6000);
}
function chatPeekHide(now) {
  clearTimeout(chat.peekTimer);
  const b = chatPeek.firstElementChild; if (!b) return;
  if (now) { chatPeek.textContent = ''; return; }
  b.classList.add('out'); chat.peekTimer = setTimeout(() => { chatPeek.textContent = ''; }, 380);
}
function chatStatus(text, warn, stay) {
  for (const [, , , st] of CHAT_LOGS) { st.textContent = text || ''; st.classList.toggle('warn', !!warn); }
  clearTimeout(chat.statusTimer); if (text && !stay) chat.statusTimer = setTimeout(() => chatStatus(''), 5000);
}

// The table's panel: it takes the place of the rules and the moves while it is open.
function chatShow(on) {
  if (on && !(play.online && mode === 'play')) return;
  chatPanel.hidden = !on; chatBtn.setAttribute('aria-expanded', String(on));
  if (on) {
    hudMenu(false); $('#lm-rules').hidden = true; $('#lm-moves').hidden = true; $('#lm-movesBtn').setAttribute('aria-expanded', 'false');
    chatPeekHide(true); chatRead();
    const log = $('#lm-chatLog'); log.scrollTop = log.scrollHeight;
    if (!matchMedia('(pointer: coarse)').matches) $('#lm-chatText').focus({ preventScroll: true }); // a phone keeps its keyboard down until asked
  }
  coachAside();
}
// The Chat button shows at an online table; the room's chat is put away when the room is left.
function chatSeat() {
  const on = !!(play.online && mode === 'play' && chat.ok);
  chatBtn.hidden = !on;
  if (!on) { chatShow(false); chatPeekHide(true); return; }
  for (const m of chat.list) m.who = chatWho(m); // at a bigger table, the names of the seats now taken
  chatRender(true); chatBadge();
}
function chatReset() { chat.list = []; chat.unread = 0; chat.seenId = 0; chat.ok = true; for (const [, form] of CHAT_LOGS) form.hidden = false; chatRender(true); chatBadge(); chatStatus(''); chatSeat(); }

chatBtn.addEventListener('click', () => chatShow(chatPanel.hidden));
$('#lm-chatClose').addEventListener('click', () => { chatShow(false); chatBtn.focus({ preventScroll: true }); });
for (const [, form, input] of CHAT_LOGS) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX);
    if (!text) return;
    if (!net.code) { chatStatus('You are not in a room.', true); return; }
    if (netSend({ t: 'chat', text })) { input.value = ''; chatStatus(''); }
    else chatStatus('Not connected. Your message was not sent.', true);
  });
  // Typing stays in the box: no key reaches the hall or the table (Escape puts the panel away).
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape' && form === $('#lm-chatForm')) { e.preventDefault(); chatShow(false); chatBtn.focus({ preventScroll: true }); }
  });
}
chatPanel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chatShow(false); chatBtn.focus({ preventScroll: true }); } });
new MutationObserver(() => { if (chatInView()) chatRead(); }).observe(onlinePanel, { attributes: true, attributeFilter: ['hidden'] });
/* ------------------------------------------------------------- input */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null; const keys = new Set();
function pickAt(x, y, objs) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObjects(objs, true)[0];
}
function playTargets() { return [...play.byMesh.keys(), ...play.rings]; }
function resolveTarget(hit) {
  if (!hit) return null;
  const set = new Set(playTargets());
  for (let o = hit.object; o; o = o.parent) if (set.has(o)) return o;
  return null;
}
function activateTarget(t) {
  if (play.rings.includes(t)) return choose(t.userData.move);
  // (A move whose ring stands under another piece that can itself be picked, a swap while setting out an army, is
  // played by a click on that piece: P.ringOnMesh.)
  if (play.selected && t !== play.selected && play.P.ringOnMesh) { const r = play.rings.find(x => play.P.ringOnMesh(x.userData.move, t)); if (r) return choose(r.userData.move); }
  const list = play.byMesh.get(t);
  if (!list) return;
  if (!play.twoStep || (list.length === 1 && play.P.oneClick)) return choose(list[0]); // (oneClick: a piece with one move goes there at once)
  select(t); play.kb = -1;
}
/* Keyboard play: the arrow keys step through what can be chosen (pieces first,
 * then, once a piece is picked, the rings it can go to) in reading order on
 * screen; Enter or Space plays it, and a screen reader hears where focus is. */
const srBox = (() => {
  const d = document.createElement('div'); d.setAttribute('aria-live', 'polite'); d.className = 'lm-sr';
  d.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
  root.appendChild(d); return d;
})();
function kbTargets() {
  const list = play.selected ? play.rings.slice() : playTargets();
  const v = new THREE.Vector3();
  const at = o => { o.getWorldPosition(v); v.project(camera); return [Math.round(-v.y * 12), v.x]; };
  return list.map(o => [o, at(o)]).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(x => x[0]);
}
function kbPlay(code) {
  const list = kbTargets(); if (!list.length) return false;
  if (code === 'Enter' || code === 'Space') {
    if (!play.hover || !list.includes(play.hover)) return false;
    activateTarget(play.hover); return true;
  }
  const step = code === 'ArrowRight' || code === 'ArrowDown' ? 1 : -1;
  play.kb = ((play.kb ?? -1) + step + list.length) % list.length;
  if (play.kb < 0) play.kb = list.length - 1;
  play.hover = list[play.kb];
  const isRing = play.rings.includes(play.hover), card = play.hover.userData.c;
  const what = card !== undefined && play.game.cardName ? asPack(play.game.cardName(card)) : isRing ? 'Move' : 'Piece';
  srBox.textContent = `${what} ${play.kb + 1} of ${list.length}. Enter to ${isRing || !play.twoStep ? 'play it' : 'pick it'}.`;
  return true;
}
function galleryTargets() { return STOPS.filter(s => s.group).map(s => s.group.userData.hit); }
function stopFromHit(o) { return STOPS.findIndex(s => s.group && s.group.userData.hit === o); }
/* ------------------------------------------------------------- touch & zoom
 * One finger drags to look in the hall, or pans a zoomed-in table. Two
 * fingers pinch to zoom (and pan at a table). The joystick walks: push up or
 * down to go forward or back, left or right to turn. A tap on the floor walks
 * to that spot. A mouse wheel or trackpad pinch zooms as well. */
const ZOOM = { gallery: [0.8, 2.6], play: [1, 3.2] };
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
function setZoom(z) { const [a, b] = ZOOM[mode === 'play' ? 'play' : 'gallery']; view.zoomTo = clampN(z, a, b); }
function resetView(instant) { view.zoomTo = 1; view.panX = view.panY = 0; if (instant) view.zoom = 1; }
function panLimit() { return (play.P ? play.P.camW : 1.5) * 0.5 * (1 - 1 / Math.max(1, view.zoom)); }
function panBy(dx, dy) {
  if (mode !== 'play') return;
  // One pixel of finger movement moves the view by one pixel's worth of table.
  const k = 2 * (play.camDist || 1.5) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) / (view.zoom * hostSize().h);
  const lim = panLimit();
  view.panX = clampN(view.panX - dx * k, -lim, lim);
  view.panY = clampN(view.panY + dy * k, -lim, lim);
}

const pointers = new Map();
let pinch = null;
function pinchState() {
  const [a, b] = [...pointers.values()];
  return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
}
canvas.addEventListener('pointerdown', e => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
  if (e.pointerType === 'touch' && !touchUI) { touchUI = true; touchCopy(); updateJoy(); }
  if (pointers.size === 1) { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false }; return; }
  if (pointers.size === 2) {
    const st = pinchState();
    pinch = { d0: st.d, z0: view.zoomTo, cx: st.cx, cy: st.cy };
    camTween = null;
    if (down) down.moved = true; // a pinch is never a tap
  }
});
canvas.addEventListener('pointermove', e => {
  const pt = pointers.get(e.pointerId);
  if (pt) { pt.x = e.clientX; pt.y = e.clientY; }
  if (pinch && pointers.size >= 2) {
    const st = pinchState();
    setZoom(pinch.z0 * st.d / pinch.d0);
    panBy(st.cx - pinch.cx, st.cy - pinch.cy);
    pinch.cx = st.cx; pinch.cy = st.cy;
    return;
  }
  if (down && pt) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 6) down.moved = true;
    const mx = e.clientX - down.lx, my = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY;
    if (down.moved) {
      if (mode === 'gallery') {
        camTween = null;
        const k = 1 / view.zoom; // look more finely when zoomed in
        const way = store.lookPull ? 1 : -1; // turns the way you drag, unless set to pull the hall (Help and settings)
        cam.yaw += way * mx * 0.0042 * k; cam.pitch += way * my * 0.0035 * k;
        cam.pitch = Math.max(-0.95, Math.min(0.7, cam.pitch));
      } else if (view.zoom > 1.02) panBy(mx, my);
    }
    return;
  }
  if (coarse) return;
  if (mode === 'play') {
    play.hover = play.phase === 'choose' ? resolveTarget(pickAt(e.clientX, e.clientY, playTargets())) : null;
    canvas.style.cursor = play.hover ? 'pointer' : 'default';
  } else {
    canvas.style.cursor = pickAt(e.clientX, e.clientY, galleryTargets()) ? 'pointer' : 'grab';
  }
});
// Returns true when the lifted finger was part of a pinch, so it must not count as a tap.
function releasePointer(e) {
  pointers.delete(e.pointerId);
  if (!pinch) return false;
  if (pointers.size < 2) {
    pinch = null;
    if (mode === 'play' && view.zoomTo < 1.05) resetView(false);
    const [rest] = [...pointers.values()];
    down = rest ? { x: rest.x, y: rest.y, lx: rest.x, ly: rest.y, moved: true } : null;
  }
  return true;
}
canvas.addEventListener('pointerup', e => {
  if (releasePointer(e)) return;
  const d = down; down = null;
  if (!d || d.moved || pointers.size) return;
  if (mode === 'play') {
    if (play.phase !== 'choose') return;
    const t = resolveTarget(pickAt(e.clientX, e.clientY, playTargets()));
    if (!t) { if (play.selected) select(play.selected); return; }
    return activateTarget(t);
  }
  const hit = pickAt(e.clientX, e.clientY, galleryTargets());
  if (hit) { const i = stopFromHit(hit.object); if (i >= 0) goStop(i); return; }
  const floorHit = floorMesh && pickAt(e.clientX, e.clientY, [floorMesh]);
  if (floorHit) walkTo(floorHit.point);
});
canvas.addEventListener('pointercancel', e => { releasePointer(e); pinch = pointers.size >= 2 ? pinch : null; down = null; });
canvas.addEventListener('wheel', e => {
  // Embedded in a page, a plain wheel scrolls the page; Ctrl + wheel (and a trackpad pinch) zooms.
  if (embedded && !e.ctrlKey && document.fullscreenElement !== root) return;
  e.preventDefault();
  camTween = null;
  setZoom(view.zoomTo * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)));
}, { passive: false });
// Stop Safari's own page zoom from fighting the Archives' pinch.
['gesturestart', 'gesturechange'].forEach(t => root.addEventListener(t, e => e.preventDefault()));

// Tap the floor to walk there, keeping the way you face.
function walkTo(p) {
  stopTour(); // walking off on your own ends the tour
  const x = clampN(p.x, -1.3, 1.3), z = clampN(p.z, HALL.zFar + 3.2, HALL.zNear - 0.8);
  if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 0.3) return;
  const mark = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: RING_COLOR.gold, transparent: true, opacity: 0.9, depthWrite: false }));
  mark.rotation.x = -Math.PI / 2; mark.position.set(p.x, 0.02, p.z); mark.scale.setScalar(3);
  scene.add(mark);
  tween(0.9, k => { mark.material.opacity = 0.9 * (1 - k); mark.scale.setScalar(3 + k * 2); }).then(() => { scene.remove(mark); mark.material.dispose(); });
  const to = V3(x, 1.62, z), cp = Math.cos(cam.pitch);
  $('#lm-hint').style.opacity = 0;
  flyTo(to, to.clone().add(V3(-Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), -Math.cos(cam.yaw) * cp)), 1.2).then(settleNearest);
}

// The walking joystick, shown on touch screens in the hall.
function updateJoy() {
  if (!joyEl) return;
  joyEl.hidden = !(touchUI && mode === 'gallery' && !(narrowHost() && placardOpen));
}
if (joyEl) {
  const knob = joyEl.querySelector('.knob');
  const joyMove = e => {
    const r = joyEl.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    joy.x = x; joy.y = y;
    knob.style.transform = `translate(${x * R * 0.55}px, ${y * R * 0.55}px)`;
  };
  joyEl.addEventListener('pointerdown', e => {
    e.preventDefault();
    joy.id = e.pointerId;
    try { joyEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    joyEl.classList.add('active'); camTween = null; stopTour(); joyMove(e);
    $('#lm-hint').style.opacity = 0;
  });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) joyMove(e); });
  const joyEnd = e => {
    if (e.pointerId !== joy.id) return;
    joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; joyEl.classList.remove('active');
    settleNearest();
  };
  joyEl.addEventListener('pointerup', joyEnd);
  joyEl.addEventListener('pointercancel', joyEnd);
}
// Instructions that match the device in hand.
function touchCopy() {
  const hint = $('#lm-hint');
  if (touchUI) {
    hint.textContent = 'Drag to look · Joystick or tap the floor to walk · Pinch to zoom';
    STOPS[0].facts = [['Look', 'Drag the view'], ['Walk', 'Use the joystick, or tap the floor'], ['Zoom', 'Pinch, here and at the tables'], ['Visit', 'Tap an exhibit or the timeline']];
  } else {
    hint.textContent = `Drag to look · WASD or arrows to walk · ${embedded ? 'Ctrl + scroll' : 'Scroll'} to zoom · Click an exhibit`;
    STOPS[0].facts = [['Look', 'Drag the view'], ['Walk', 'WASD or arrow keys, or click the floor'], ['Zoom', embedded ? 'Ctrl + scroll, or pinch' : 'Scroll, or pinch'], ['Visit', 'Click an exhibit or use the timeline']];
  }
  if (current === 0 && placardOpen) renderPlacard(STOPS[0]);
}
const KEYMAP = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
// On its own page the Archives always take the keyboard. Embedded, it only does so
// while the pointer is over it or focus is inside it, so the host page still scrolls.
let pointerInside = false;
root.addEventListener('pointerenter', () => { pointerInside = true; });
root.addEventListener('pointerleave', () => { pointerInside = false; keys.clear(); });
const keyboardOwned = () => !embedded || pointerInside || root.contains(document.activeElement) || document.fullscreenElement === root;
window.addEventListener('keydown', e => {
  if (!keyboardOwned()) return;
  if (!index.hidden && e.code === 'Escape') { openIndex(false); return; }
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (mode === 'gallery' && e.code === 'Escape' && tour.on) { stopTour(); e.preventDefault(); return; }
  if (mode === 'gallery' && (e.code === 'BracketLeft' || e.code === 'BracketRight')) { stepStop(e.code === 'BracketLeft' ? -1 : 1); e.preventDefault(); return; }
  if (mode === 'play') {
    if (e.code === 'Space' && play.phase === 'throw' && document.activeElement !== $('#lm-throwBtn')) { e.preventDefault(); humanThrow(); }
    const onButton = document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName);
    if (play.phase === 'choose' && /^Arrow/.test(e.code) && kbPlay(e.code)) { e.preventDefault(); return; }
    if (play.phase === 'choose' && !onButton && (e.code === 'Enter' || e.code === 'Space') && kbPlay(e.code)) { e.preventDefault(); return; }
    if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey && !e.altKey) { setMarks(!marksOn()); e.preventDefault(); return; }
    if (e.code === 'Escape' && hudMore.classList.contains('open')) { hudMenu(false); return; }
    if (e.code === 'Escape' && !$('#lm-rules').hidden) { $('#lm-rules').hidden = true; return; }
    if (e.code === 'Escape') { if (play.selected) { select(play.selected); play.kb = -1; play.hover = null; } else leaveGame(); }
    return;
  }
  if (KEYMAP[e.code]) { keys.add(KEYMAP[e.code]); camTween = null; stopTour(); e.preventDefault(); }
});
window.addEventListener('keyup', e => {
  if (KEYMAP[e.code]) { keys.delete(KEYMAP[e.code]); if (!keys.size && mode === 'gallery') settleNearest(); }
});
window.addEventListener('blur', () => keys.clear());
function settleNearest() {
  let best = -1, bd = 3.4;
  STOPS.forEach((s, i) => {
    if (s.id === 'hall' || /^wing\d$/.test(s.id)) return;
    const v = stopView(s); const d = Math.hypot(v.target.x - cam.pos.x, v.target.z - cam.pos.z);
    if (d < bd) { bd = d; best = i; }
  });
  if (best >= 0 && best !== current) {
    setActive(best);
    // On a narrow screen the placard would cover the view, so only light up the
    // exhibit on the timeline until the visitor taps it.
    if (narrowHost() && !placardOpen) return;
    renderPlacard(STOPS[best]); showPlacard(true);
  }
}

/* -------------------------------------------------------------- loop */
const clock = new THREE.Clock();
let t = 0;
let lastStep = 0;
// Beyond 46 m the fog has swallowed 97% of an exhibit, so it is not drawn at all; the hall is a corridor, so
// distance along it is enough. The camera's far plane is 60 m, where the fog is total.
const CULL = 46; let cullClock = 0;
function cullFar(dt) {
  cullClock -= dt; if (cullClock > 0) return; cullClock = 0.2;
  const z = camera.position.z;
  for (const s of STOPS) {
    const g = s.group; if (!g) continue;
    const near = (mode === 'play' && play.ex === s) || Math.abs(g.position.z - z) < CULL;
    if (g.visible !== near) g.visible = near;
  }
}
const fwd = new THREE.Vector3(), side = new THREE.Vector3(); // reused every frame, not allocated
/* Adaptive resolution. Shading cost grows with the square of the pixel ratio, so when frames run slow (under
 * about 45 a second, over two seconds) the ratio steps down, as far as 0.75; when they run fast again for six
 * seconds it steps back up, but never above a ratio that was too slow before. ?fixedres turns it off. */
const RES = { max: renderer.getPixelRatio(), min: 0.75, now: renderer.getPixelRatio(), ceil: renderer.getPixelRatio(), ema: 16.7, last: 0, judged: 0, fastFor: 0, off: /[?&]fixedres\b/.test(location.search) };
function adaptRes(now) {
  if (RES.off) return;
  const gap = RES.last ? now - RES.last : 16.7; RES.last = now;
  if (gap > 250) return; // a stall, a hidden tab or a breakpoint, not the steady rate
  RES.ema += (gap - RES.ema) * 0.05;
  if (now - RES.judged < 2000) return;
  RES.judged = now;
  if (RES.ema > 22 && RES.now > RES.min) { RES.ceil = RES.now; RES.now = Math.max(RES.min, +(RES.now - 0.15).toFixed(2)); RES.fastFor = 0; }
  else if (RES.ema < 14 && RES.now < Math.min(RES.max, RES.ceil)) { RES.fastFor += 2000; if (RES.fastFor >= 6000) { RES.now = Math.min(RES.max, RES.ceil, +(RES.now + 0.1).toFixed(2)); RES.fastFor = 0; } else return; }
  else { RES.fastFor = 0; return; }
  renderer.setPixelRatio(RES.now); // keeps the canvas's size; only the drawing buffer changes
}
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { RES.last = 0; return; }
  adaptRes(now || performance.now());
  step();
}
function step() {
  lastStep = performance.now();
  const raw = clock.getDelta(), dt = Math.min(0.05, raw); t += dt;
  // Animations keep to the clock (up to a quarter second a frame), so a slow machine plays a move in about the
  // same time as a fast one rather than stretching it over many slow frames. The walking still steps at most 0.05.
  const tdt = Math.min(0.25, raw);
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += tdt; const k = Math.min(1, tw.t / tw.dur);
    tw.fn(tw.e(k)); if (k >= 1) { tweens.splice(i, 1); tw.res(); }
  }
  let jf = 0, jt = 0;
  if (joy.id !== null) {
    const m = Math.hypot(joy.x, joy.y), dead = 0.14;
    if (m > dead) { const k = (m - dead) / (1 - dead) / m; jf = -joy.y * k; jt = joy.x * k; }
  }
  if (mode === 'gallery' && (keys.size || jf || jt)) {
    const sp = 3.2 * dt, f = fwd.set(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw)), r = side.set(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
    if (keys.has('f')) cam.pos.addScaledVector(f, sp); if (keys.has('b')) cam.pos.addScaledVector(f, -sp);
    if (keys.has('r')) cam.pos.addScaledVector(r, sp); if (keys.has('l')) cam.pos.addScaledVector(r, -sp);
    if (jf) cam.pos.addScaledVector(f, sp * jf);
    if (jt) cam.yaw -= jt * 1.7 * dt;
    cam.pos.x = Math.max(-1.3, Math.min(1.3, cam.pos.x)); cam.pos.z = Math.max(HALL.zFar + 3.2, Math.min(HALL.zNear - 0.8, cam.pos.z));
    cam.pos.y += (1.62 - cam.pos.y) * Math.min(1, dt * 4);
    $('#lm-hint').style.opacity = 0;
  }
  view.zoom += (view.zoomTo - view.zoom) * Math.min(1, dt * 14);
  if (Math.abs(view.zoom - view.zoomTo) < 1e-3) view.zoom = view.zoomTo;
  if (camera.zoom !== view.zoom) { camera.zoom = view.zoom; camera.updateProjectionMatrix(); }
  const lim = panLimit();
  view.panX = clampN(view.panX, -lim, lim); view.panY = clampN(view.panY, -lim, lim);
  camera.position.copy(cam.pos); camera.rotation.set(cam.pitch, cam.yaw, 0);
  if (view.panX || view.panY) { camera.translateX(view.panX); camera.translateY(view.panY); }
  updateViewShift(dt);
  updateLights(dt, t);
  if (!reduceMotion && dust) dust.userData.time.value = t;
  if (mode === 'play' && (play.glowing.size || play.rings.length)) {
    const pulse = 0.42 + 0.18 * Math.sin(t * 5), all = marksOn();
    const hoverMove = play.hover && play.hover.userData.move;
    play.glowing.forEach(ms => {
      const hot = ms === play.selected || ms === play.hover || (play.hintMove && play.byMesh.get(ms) && play.byMesh.get(ms).includes(play.hintMove)) || (hoverMove && play.byMesh.get(ms) && play.byMesh.get(ms).includes(hoverMove));
      // A card's pale face would wash out under the full glow, so it is only tinted; its halo marks it.
      const k = (hot ? 0.5 : all ? pulse : 0) * (ms.geometry === crGeo ? 0.3 : 1);
      glowMats(ms).forEach(x => x.emissive.setRGB(0.55 * k, 0.32 * k, 0.02));
      const h = play.halos.get(ms);
      if (h) { h.material.opacity = hot ? 1 : 0.7 + 0.25 * Math.sin(t * 5); h.scale.setScalar(h.userData.base * (hot ? 1.18 : 1)); }
    });
    play.rings.forEach(r => {
      const hot = play.hover === r || r.userData.move === play.hintMove || (play.hover && play.byMesh.get(play.hover) && play.byMesh.get(play.hover).includes(r.userData.move));
      r.material.opacity = hot ? 1 : (r.userData.op || 0.85) + 0.12 * Math.sin(t * 5);
      const show = hot || all; // with hints off the ring is still there to click, just not drawn
      if (r.material.visible !== show) { r.material.visible = show; r.children.forEach(c => { if (c.material !== MAT.hit) c.visible = show; }); }
      r.scale.setScalar(r.userData.base * (hot ? 1.25 : 1));
    });
  }
  cullFar(raw);
  renderer.render(scene, camera);
}

/* Print and play. The link on each playable placard to its PDF, and (for tools/build-pnp.mjs, which makes the
 * PDFs) the hall's own card, tile and square art, drawn at print size.
 * In ?debug only, as window.__archives.art(kind, args, scale, type), which returns { url, w, h }: a data URL (JPEG unless type says) and its size in pixels. Each kind draws
 * afresh (its cache emptied first), TEX_SCALE times larger than in the hall. */
const PRINT_ART = {
  card: (c, style) => { crFaceCache.clear(); return crFace(c, style); },
  tile: t => { for (const k of Object.keys(mjTileCache)) delete mjTileCache[k]; return mjTile(t); },
  ur: k => { buildUrTextures(); return urTiles[k]; },
  xiangqi: (pl, t) => { delete xqTexCache[pl * 8 + t]; return xqFace(pl, t); },
  janggi: (pl, t) => { delete jgTex[pl * 8 + t]; return jgFace(pl, t); },
  jungle: (pl, k) => { delete juTexCache[pl * 10 + k]; return juFace(pl, k); },
  shogi: (ch, red) => { delete shogiKanji[ch + (red ? 'r' : '')]; return shogiFace(ch, red); },
  rithmo: (pl, v) => { delete rmTexCache[pl + ':' + v]; return rmFace(pl, v); },
  domino: t => { delete DM_FACE[t]; return dmFace(t).map; }, // dmFace gives the material
  madiao: c => { mdFaceCache.delete(c); return mdFace(c); },
  tarot: c => { tcFaceCache.delete(c); return tcFace(c); },
  hanafuda: c => { hfFaceCache.delete(c); return hfFace(c); },
  ganjifa: c => { const r = c % 12; return gjFace((c / 12) | 0, r === 11 ? 12 : r === 10 ? 11 : r + 1); }, // drawn afresh each time
};
function printArt(kind, args, scale, type) {
  TEX_SCALE = scale || 4;
  try { const c = PRINT_ART[kind](...(args || [])).image; return { url: c.toDataURL(type || 'image/jpeg', 0.9), w: c.width, h: c.height }; }
  finally { TEX_SCALE = 1; }
}
// Where the print-and-play PDFs live: beside the site on GitHub Pages, and linked there from anywhere else (the
// WordPress plugin, the single-file page). Letter for the countries that use it, A4 for the rest.
const PRINT_BASE = /\.github\.io$/.test(location.hostname) ? new URL('print/', location.href).href : 'https://cptnope.github.io/Librarium-Archives/print/';
const printPaper = () => (/-(US|CA|MX|PH|CL|CO|VE|GT|CR|SV|PR)$/i.test(navigator.language || '') ? 'letter' : 'a4');
function printLinks(s) {
  const wrap = document.createElement('span'); wrap.className = 'printLinks';
  const paper = printPaper(), other = paper === 'letter' ? 'a4' : 'letter';
  const a = document.createElement('a'); a.className = 'btn'; a.href = `${PRINT_BASE}${s.id}-${paper}.pdf`; a.target = '_blank'; a.rel = 'noopener';
  a.textContent = 'Print and play'; a.title = `A PDF to print at home: the rules, the board, and the pieces or cards to cut out (${paper === 'letter' ? 'US Letter' : 'A4'})`;
  const b = document.createElement('a'); b.className = 'printAlt'; b.href = `${PRINT_BASE}${s.id}-${other}.pdf`; b.target = '_blank'; b.rel = 'noopener';
  b.textContent = other === 'letter' ? 'Letter' : 'A4'; b.title = `The same on ${other === 'letter' ? 'US Letter' : 'A4'} paper`;
  wrap.append(a, b);
  return wrap;
}
/* -------------------------------------------------------------- boot */
const bootTimes = {}; // how long the exhibits took to build (read with ?debug)
function buildExhibit(s) {
  if (!s || !s.build || s.built) return;
  s.built = true; s.surface = s.build(s.group); s.group.updateMatrixWorld(true);
  mergeExhibit(s);
}
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('64px "Almendra SC"'), document.fonts.load('20px "Amethysta"'), document.fonts.load('20px "Montserrat"')]), wait(2500)]); } catch (e) {}
  layoutHall();
  buildHall();
  buildUrTextures();
  // Every plinth goes up at once (they are plain blocks, and the walk, the camera and the lights need them).
  // What stands on them is built near the visitor first: the wing they start in before the loader lifts, the
  // rest a few at a time while the hall is already moving. Sitting down at a table builds it at once if needed.
  const startAt = STOPS.findIndex(s => s.id === root.dataset.start), first = STOPS[Math.max(0, startAt)];
  const queue = [];
  for (const s of STOPS) { if (!s.build) continue; s.group = makePlinth(s); queue.push(s); }
  const near = s => Math.abs(s.wing - first.wing) * 100 + Math.abs(s.z - (first.z || 0));
  queue.sort((a, b) => near(a) - near(b));
  const t0 = performance.now();
  while (queue.length && queue[0].wing === first.wing) buildExhibit(queue.shift());
  bootTimes.first = performance.now() - t0;
  const drip = () => {
    const t = performance.now();
    while (queue.length && performance.now() - t < 14) buildExhibit(queue.shift()); // a slice of a frame at a time
    if (queue.length) setTimeout(drip, 30); else bootTimes.all = performance.now() - t0;
  };
  setTimeout(drip, 400);
  buildLectern(HALL.zFar + 4.5);
  STOPS.find(s => s.id === 'next').group = lectern;
  STOPS.find(s => s.id === 'lobby').group = buildGamesDesk();
  const sconces = [];
  for (let z = -5, k = 0; z > HALL.zFar + 2; z -= 6, k++) if (HALL.dividers.every(d => Math.abs(z - d) > 1.5)) sconces.push([k % 2 ? 4.7 : -4.7, z]);
  sconces.forEach(([x, z]) => addCandle(x, z));
  // The hall's own shelves, beams and sconces, merged in stretches of twelve metres so culling still trims them.
  const exhibitGroups = new Set(STOPS.map(s => s.group).filter(Boolean));
  mergeStatic(scene, { only: c => !exhibitGroups.has(c) && !c.isLight && !c.isPoints, protect: [floorMesh], cell: p => Math.floor(p.z / 12) });
  buildLightPools();
  buildDust();
  resize();
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(root);
  const shop = root.dataset.shop;
  if (shop && /^https?:\/\//.test(shop)) STOPS.find(s => s.id === 'next').link[1] = shop;
  const v = stopView(STOPS[0]); const a = lookAngles(v.pos, v.target);
  cam.pos.copy(v.pos).add(V3(0, 0, 1.2)); cam.yaw = a.yaw; cam.pitch = a.pitch;
  touchCopy(); updateJoy();
  frame();
  setTimeout(() => {
    $('#lm-loader').classList.add('done');
    onlineFromLink(); // arriving by a friend's room link
    if (startAt > 0) goStop(startAt);
    else { goStop(0, false); flyTo(v.pos, v.target, 2.2); }
  }, 250);
  setTimeout(() => { $('#lm-hint').style.opacity = 0; }, 12000);
}
// Inspect the live state from the console with ?debug in the address.
if (/[?&]debug\b/.test(location.search)) {
  window.__archives = { crFace, art: printArt,
    renderer, scene, RES, mergeStats, play, GAMES, PRES, STOPS, cam, view, joy, camera, choose, humanThrow, startGame, leaveGame, goStop, scribe, bootTimes, select, music,
    // Put the camera at an exhibit straight away, without the glide (for slow test machines).
    jump(id) {
      const i = STOPS.findIndex(x => x.id === id); goStop(i, false); showPlacard(false);
      const v = stopView(STOPS[i]), a = lookAngles(v.pos, v.target);
      camTween = null; cam.pos.copy(v.pos); cam.yaw = a.yaw; cam.pitch = a.pitch; step();
    },
    // Render one frame and return a small JPEG of the 3D view.
    snap(w = 360) { step(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * canvas.height / canvas.width); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.55); },
  };
  // Keep the scene ticking when the browser starves animation frames (a hidden pane or tab).
  setInterval(() => { if (performance.now() - lastStep > 120) step(); }, 40);
}
boot();
})();

