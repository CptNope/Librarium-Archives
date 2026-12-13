/* --- Sungka (Wing VI): the Philippine board, carved from one piece of wood in the shape of a boat, with seven holes a
 * side and a big store (ulo, "head") at each end; cowrie shells to sow. Holes 0-6 the visitor's (near row, 0 at
 * the right); 7 the visitor's store, at the left end; 8-14 the Scribe's (far row, 8 at the left); 15 its store. */
const SU_DX = 0.088, SU_ROW = 0.058, SU_END = 0.43;
function suHole(i) {
  if (i === 7) return { x: -SU_END, z: 0, store: true };
  if (i === 15) return { x: SU_END, z: 0, store: true };
  return i < 7 ? { x: (3 - i) * SU_DX, z: SU_ROW } : { x: (i - 11) * SU_DX, z: -SU_ROW };
}
const suShellGeo = new THREE.SphereGeometry(0.0085, 10, 8);
let suShellMats = null;
function suShell(k) {
  if (!suShellMats) suShellMats = [0xf4ead2, 0xeadcc0, 0xf8f0de].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 }));
  const m = new THREE.Mesh(suShellGeo, suShellMats[k % 3]); m.scale.set(0.8, 0.55, 1.2); m.rotation.y = k * 2.1; return m;
}
// A burnt hole, in later rounds: a disc of char laid in it.
function suBurnt() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.003, 22), new THREE.MeshStandardMaterial({ color: 0x141010, roughness: 1 })); return m; }
function buildSungka(group) {
  // The boat: a long board with pointed ends, extruded from its outline.
  const L = 0.5, Wd = 0.12, sh = new THREE.Shape();
  sh.moveTo(-L - 0.06, 0); sh.quadraticCurveTo(-L, Wd, -L + 0.12, Wd); sh.lineTo(L - 0.12, Wd); sh.quadraticCurveTo(L, Wd, L + 0.06, 0);
  sh.quadraticCurveTo(L, -Wd, L - 0.12, -Wd); sh.lineTo(-L + 0.12, -Wd); sh.quadraticCurveTo(-L, -Wd, -L - 0.06, 0);
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b3a1c, roughness: 0.45 });
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
  const boat = new THREE.Mesh(geo, wood); boat.rotation.x = -Math.PI / 2; boat.position.y = TOP; group.add(boat);
  const y = TOP + 0.056, pits = [], dark = () => new THREE.MeshStandardMaterial({ color: 0x2a140a, roughness: 0.9 });
  for (let i = 0; i < 16; i++) {
    const p = suHole(i), mat = dark(), r = p.store ? 0.055 : 0.033;
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.004, 28), mat);
    if (p.store) d.scale.z = 1.45;
    d.position.set(p.x, y, p.z); d.userData.mats = [mat]; group.add(d); pits[i] = d;
  }
  group.userData.pits = pits;
  const shown = [];
  for (let i = 0; i < 16; i++) { if (i === 7 || i === 15) continue; const p = suHole(i); for (let k = 0; k < 7; k++) { const s = suShell(i + k), a = k * 2.4, r = k ? 0.012 + (k % 2) * 0.006 : 0; s.position.set(p.x + Math.cos(a) * r, y + 0.006, p.z + Math.sin(a) * r); group.add(s); shown.push(s); } }
  group.userData.display = shown;
  return y + 0.002;
}
