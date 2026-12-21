/* Injected by tools/layout/export-models.mjs into the hall page (?debug), after three.js's GLTFExporter. Builds export
 * scenes from the live hall and hands each GLB back through window.__save. The live scene is never changed: meshes are
 * re-wrapped (sharing geometry where they can), instanced meshes are baked (books as plain boxes, one mesh per colour),
 * Lambert materials become standard ones, and sprites, lights, the dust and the invisible click targets are left out. */
(function () {
  const { scene, STOPS } = window.__archives;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const WING_NAME = ['The Dawn of Play', 'Strategy Takes the Table', 'Kings, Cards and Courts', 'Printed Boards and Parlour Tables', 'The Modern Board Game', 'Games of the World', 'Games of Reason'];
  scene.updateMatrixWorld(true);

  // Wing edges in z: the entrance wall, the five arches, the closed arch (from tools/layout/layout-data.cjs).
  const EDGES = window.__EDGES;

  // ---- materials: one export material per live material
  const matCache = new Map();
  function exportMat(m) {
    if (!m) return m;
    if (Array.isArray(m)) return m.map(exportMat);
    if (matCache.has(m)) return matCache.get(m);
    let out = m;
    if (m.isMeshLambertMaterial || m.isMeshPhongMaterial) {
      out = new THREE.MeshStandardMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity,
        transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors, roughness: 0.85, metalness: 0 });
    }
    if (out === m && !m.name) { out = m.clone(); }
    out.name = m.name || nameOfMat(m);
    matCache.set(m, out);
    return out;
  }
  let matN = 0;
  function nameOfMat(m) { return (m.map ? 'textured ' : '') + (m.color ? '#' + m.color.getHexString() : m.type) + ' ' + (++matN); }

  // ---- baking instanced meshes
  const colorMats = new Map();
  function tinted(base, c) {
    const k = base.uuid + c.getHexString();
    if (!colorMats.has(k)) { const m = exportMat(base).clone(); m.color = (m.color || new THREE.Color(1, 1, 1)).clone().multiply(c); m.name = 'tint #' + m.color.getHexString(); colorMats.set(k, m); }
    return colorMats.get(k);
  }
  // Merge copies of one geometry, each placed by a matrix, into one geometry (position, normal, uv only).
  function bake(geo, mats) {
    const names = ['position', 'normal', 'uv'].filter(n => geo.attributes[n]);
    const n = geo.attributes.position.count, idx = geo.index ? geo.index.array : null, ni = idx ? idx.length : n;
    const out = new THREE.BufferGeometry(), arr = {};
    for (const a of names) arr[a] = new Float32Array(n * mats.length * geo.attributes[a].itemSize);
    const index = new Uint32Array(ni * mats.length), v = new THREE.Vector3(), nm = new THREE.Matrix3();
    mats.forEach((m, k) => {
      nm.getNormalMatrix(m);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(geo.attributes.position, i).applyMatrix4(m); v.toArray(arr.position, (k * n + i) * 3);
        if (arr.normal) { v.fromBufferAttribute(geo.attributes.normal, i).applyMatrix3(nm).normalize(); v.toArray(arr.normal, (k * n + i) * 3); }
        if (arr.uv) { arr.uv[(k * n + i) * 2] = geo.attributes.uv.getX(i); arr.uv[(k * n + i) * 2 + 1] = geo.attributes.uv.getY(i); }
      }
      for (let j = 0; j < ni; j++) index[k * ni + j] = k * n + (idx ? idx[j] : j);
    });
    for (const a of names) out.setAttribute(a, new THREE.BufferAttribute(arr[a], a === 'uv' ? 2 : 3));
    out.setIndex(new THREE.BufferAttribute(index, 1));
    return out;
  }
  // Books: 8 shared corners and only the faces a visitor can see (spine, top, both sides), no normals (flat-shaded on import).
  function bakeBooks(mats) {
    const pos = new Float32Array(mats.length * 8 * 3), index = new Uint32Array(mats.length * 24), v = new THREE.Vector3();
    const C = [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, .5, -.5], [-.5, .5, -.5], [-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]];
    // Faces of a unit box by corner index: +x, -x, +y, +z, -z (both x faces: books on either wall face opposite ways).
    const F = [[1, 2, 6, 5], [0, 4, 7, 3], [3, 7, 6, 2], [4, 5, 6, 7], [0, 3, 2, 1]];
    let ii = 0;
    mats.forEach((m, k) => {
      C.forEach((c, i) => { v.set(c[0], c[1], c[2]).applyMatrix4(m); v.toArray(pos, (k * 8 + i) * 3); });
      // Which x face looks into the hall: the one pointing toward x = 0.
      const toAisle = new THREE.Vector3(1, 0, 0).transformDirection(m).x * v.setFromMatrixPosition(m).x < 0 ? 0 : 1;
      for (const [f, face] of F.entries()) {
        if (f === 0 && toAisle !== 0) continue;
        if (f === 1 && toAisle !== 1) continue;
        const [a, b, c, d] = face.map(i => k * 8 + i);
        index.set([a, b, c, a, c, d], ii); ii += 6;
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(index.subarray(0, ii), 1));
    return g;
  }
  // An instanced mesh → one mesh per colour (instance colours become material colours).
  function expandInstanced(o, filterZ) {
    const out = new THREE.Group(); out.name = (o.name || 'pieces');
    const groups = new Map(), m = new THREE.Matrix4(), c = new THREE.Color();
    const books = o.count > 2000 && o.geometry.attributes.position.count === 24;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m);
      if (filterZ) { const z = new THREE.Vector3().setFromMatrixPosition(m).applyMatrix4(o.matrixWorld).z; if (!filterZ(z)) continue; }
      let key = 'x';
      if (o.instanceColor) {
        o.getColorAt(i, c);
        // Books are tinted by a palette at random brightness: cluster them to a few dozen colours.
        if (books) { const q = 10; key = [c.r, c.g, c.b].map(x => Math.round(x * q) / q).join(','); }
        else key = c.getHexString();
      }
      if (!groups.has(key)) groups.set(key, { mats: [], col: o.instanceColor ? (books ? new THREE.Color(...key.split(',').map(Number)) : c.clone()) : null });
      groups.get(key).mats.push(m.clone());
    }
    for (const [key, gr] of groups) {
      const geo = books ? bakeBooks(gr.mats) : bake(o.geometry, gr.mats);
      const mat = gr.col ? tinted(Array.isArray(o.material) ? o.material[0] : o.material, gr.col) : exportMat(o.material);
      const mesh = new THREE.Mesh(geo, mat); mesh.name = (books ? 'books ' : 'pieces ') + (gr.col ? '#' + gr.col.getHexString() : '');
      out.add(mesh);
    }
    return out;
  }

  // ---- cutting the hall's long meshes (walls, floor, ceiling, runner, shelves) to a stretch of z
  function clipLong(geo, za, zb) {
    const g = geo.clone(), P = g.attributes.position, N = g.attributes.normal;
    let zmax = -Infinity, zmin = Infinity;
    for (let i = 0; i < P.count; i++) { zmax = Math.max(zmax, P.getZ(i)); zmin = Math.min(zmin, P.getZ(i)); }
    const key = i => [P.getX(i).toFixed(3), P.getY(i).toFixed(3), N ? [N.getX(i), N.getY(i), N.getZ(i)].map(x => x.toFixed(2)).join(',') : ''].join('|');
    const ends = { max: new Map(), min: new Map() };
    for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (Math.abs(z - zmax) < 0.01) ends.max.set(key(i), i); else if (Math.abs(z - zmin) < 0.01) ends.min.set(key(i), i); }
    const src = {}; for (const a in geo.attributes) src[a] = geo.attributes[a].array.slice();
    for (let i = 0; i < P.count; i++) {
      const z = geo.attributes.position.getZ(i), atMax = Math.abs(z - zmax) < 0.01;
      const nz = atMax ? Math.min(z, za) : Math.max(z, zb);
      const j = (atMax ? ends.min : ends.max).get(key(i));
      if (j != null) {
        const zj = geo.attributes.position.getZ(j), t = (z - nz) / (z - zj);
        for (const a in g.attributes) { const s = g.attributes[a].itemSize, arr = g.attributes[a].array;
          for (let k = 0; k < s; k++) arr[i * s + k] = src[a][i * s + k] + (src[a][j * s + k] - src[a][i * s + k]) * t; }
      }
      P.setZ(i, nz);
    }
    P.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
  // Keep only triangles whose centre lies in a stretch of z (world-space geometry).
  function filterTris(geo, za, zb) {
    const P = geo.attributes.position, idx = geo.index ? geo.index.array : null, n = idx ? idx.length : P.count, keep = [];
    for (let t = 0; t < n; t += 3) {
      const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2;
      const z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3;
      if (z <= za && z >= zb) keep.push(a, b, c);
    }
    if (!keep.length) return null;
    if (keep.length === n) return geo;
    const g = geo.clone(); g.setIndex(keep); return g;
  }

  // ---- the hall's own architecture (everything outside the exhibit groups)
  const exhibitGroups = new Map();
  for (const s of STOPS) if (s.group) exhibitGroups.set(s.group, s);
  const unseen = m => !m || m.visible === false || (m.transparent && m.opacity === 0);
  function skip(o) {
    if (o.isLight || o.isPoints || o.isSprite || o.isCamera || o.visible === false) return true;
    if (o.material) return Array.isArray(o.material) ? o.material.every(unseen) : unseen(o.material);
    return false;
  }
  function architecture(za, zb) {
    const hall = new THREE.Group(); hall.name = 'Hall';
    const books = new THREE.Group(); books.name = 'Books';
    const zin = z => (za == null || (z <= za && z >= zb));
    const visit = o => {
      if (skip(o) || exhibitGroups.has(o)) return;
      if (o.isInstancedMesh) { const g = expandInstanced(o, za == null ? null : zin); if (g.children.length) (o.count > 2000 ? books : hall).add(g); return; }
      if ((o.isMesh || o.isLine) && o.geometry && o.geometry.attributes.position) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
        let mesh;
        if (za == null) {
          mesh = o.isLine ? new THREE.LineSegments(o.geometry, exportMat(o.material)) : new THREE.Mesh(o.geometry, exportMat(o.material));
          o.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
        } else {
          if (bb.max.z < zb || bb.min.z > za) { /* outside */ }
          else {
            const world = o.geometry.clone().applyMatrix4(o.matrixWorld);
            const g = (bb.max.z - bb.min.z > 30) ? clipLong(world, za, zb) : filterTris(world, za, zb);
            if (g) mesh = o.isLine ? new THREE.LineSegments(g, exportMat(o.material)) : new THREE.Mesh(g, exportMat(o.material));
          }
        }
        if (mesh) { mesh.name = o.name || (o.material && !Array.isArray(o.material) && o.material.map ? 'sign' : 'hall'); hall.add(mesh); }
      }
      for (const c of o.children) visit(c);
    };
    for (const c of scene.children) visit(c);
    return [hall, books];
  }

  // ---- exhibits: each group cloned, with its own pieces kept as they are, instanced pieces baked
  function tagOf(s) {
    const list = STOPS.filter(x => x.build && x.wing === s.wing);
    return s.wing * 100 + list.indexOf(s) + 1;
  }
  function exhibit(s) {
    const g = s.group.clone(true);
    g.matrixAutoUpdate = true;
    g.visible = true; // the hall hides exhibits far from the visitor; all of them belong in the file
    s.group.matrixWorld.decompose(g.position, g.quaternion, g.scale);
    const label = s.id === 'lobby' ? 'Games Desk' : s.id === 'next' ? 'Finale lectern' : `${tagOf(s)} ${s.short || s.title}`;
    g.name = label;
    const drop = [];
    g.traverse(o => {
      if (o === g) return;
      if (skip(o)) { drop.push(o); return; }
      if (o.isInstancedMesh) { drop.push(o); const e = expandInstanced(o); e.position.copy(o.position); e.quaternion.copy(o.quaternion); e.scale.copy(o.scale); o.parent.add(e); return; }
      if (o.isMesh || o.isLine) o.material = exportMat(o.material);
    });
    for (const o of drop) if (o.parent) o.parent.remove(o);
    g.userData = { id: s.id, title: s.title || '', date: s.date || '', game: s.game || '' };
    return g;
  }
  function wingOfZ(z) { for (let w = 0; w < 6; w++) if (z <= EDGES[w] && z >= EDGES[w + 1]) return w + 1; return z > EDGES[0] ? 1 : 6; }
  const exhibitStops = [...exhibitGroups.values()];
  function wingGroup(w) {
    const grp = new THREE.Group(); grp.name = `Wing ${ROMAN[w - 1]} · ${WING_NAME[w - 1]}`;
    for (const s of exhibitStops) {
      const z = new THREE.Vector3().setFromMatrixPosition(s.group.matrixWorld).z;
      if (wingOfZ(z) === w) grp.add(exhibit(s));
    }
    return grp;
  }

  window.__buildExport = function (which) {
    const root = new THREE.Scene(); root.name = 'Librarium Archives';
    if (which === 'all') {
      const [hall, books] = architecture(null, null);
      root.add(hall, books);
      const ex = new THREE.Group(); ex.name = 'Exhibits';
      for (let w = 1; w <= 6; w++) ex.add(wingGroup(w));
      root.add(ex);
    } else {
      const w = which, m = 0.6;
      const [hall, books] = architecture(EDGES[w - 1] + (w === 1 ? 0.5 : m), EDGES[w] - (w === 6 ? 0.5 : m));
      root.add(hall, books, wingGroup(w));
      root.name = `Librarium Archives · Wing ${ROMAN[w - 1]}`;
    }
    let meshes = 0, verts = 0; root.traverse(o => { if (o.isMesh) { meshes++; verts += o.geometry.attributes.position.count; } });
    window.__exportRoot = root;
    return { meshes, verts };
  };
  window.__runExport = function (name) {
    return new Promise((resolve, reject) => {
      const ex = new THREE.GLTFExporter();
      ex.parse(window.__exportRoot, async glb => {
        const u8 = new Uint8Array(glb), CH = 4 << 20;
        for (let i = 0; i < u8.length; i += CH) {
          const part = u8.subarray(i, i + CH); let s = '';
          for (let j = 0; j < part.length; j += 0x8000) s += String.fromCharCode.apply(null, part.subarray(j, j + 0x8000));
          await window.__save(name, btoa(s), i === 0);
        }
        resolve(u8.length);
      }, { binary: true, onlyVisible: true, maxTextureSize: 1024, trs: true });
    });
  };
})();
