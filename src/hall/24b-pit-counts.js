/* ------------------------------------------------------------- how many in a pit
 * At the sowing games the number in a pit decides everything, and a heap of seeds is hard to count by eye. Point at any
 * pit or store, on either side, and a small label says how many it holds; on a touch screen the first tap on a pit shows
 * the number and a second tap sows it. A table takes part by listing its pits: P.pits() gives { x, z, n, r } (or rx and
 * rz), and P.seedWord what is in them. */
const pitTip = (() => {
  const el = document.createElement('div'); el.className = 'pittip'; el.hidden = true; el.setAttribute('aria-hidden', 'true'); root.appendChild(el);
  const plane = new THREE.Plane(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), v = new THREE.Vector3();
  let now = -1, said = '';
  const has = () => mode === 'play' && play.P && play.P.pits && play.ex;
  const near = p => { // the pit a point of the table lies in
    let best = -1, bd = 1;
    play.P.pits().forEach((q, i) => { const d = Math.hypot((p.x - q.x) / (q.rx || q.r), (p.z - q.z) / (q.rz || q.r)); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const find = (x, y) => {
    if (!has()) return -1;
    pickAt(x, y, []); // aims the ray
    play.ex.group.updateWorldMatrix(true, false);
    plane.setFromNormalAndCoplanarPoint(up, at.set(0, play.ex.surface, 0).applyMatrix4(play.ex.group.matrixWorld));
    return ray.ray.intersectPlane(plane, at) ? near(play.ex.group.worldToLocal(at)) : -1;
  };
  const words = n => `${n} ${play.P.seedWord[n === 1 ? 0 : 1]}`;
  function draw() { // every frame while it shows: the count and the camera may both have moved
    if (now < 0) return;
    const q = has() && play.phase !== 'anim' ? play.P.pits()[now] : null;
    if (!q || q.n < 0) { hide(); return; }
    v.set(q.x, play.ex.surface + 0.03, q.z - (q.rz || q.r)); play.ex.group.localToWorld(v); v.project(camera);
    const r = canvas.getBoundingClientRect(), o = root.getBoundingClientRect();
    el.style.left = `${r.left - o.left + (v.x + 1) / 2 * r.width}px`; el.style.top = `${r.top - o.top + (1 - v.y) / 2 * r.height}px`;
    if (said !== words(q.n)) { said = words(q.n); el.innerHTML = ''; const b = document.createElement('b'); b.textContent = q.n; el.append(b, ' ' + play.P.seedWord[q.n === 1 ? 0 : 1]); }
    el.hidden = false;
  }
  function show(i) { if (i < 0) return hide(); now = i; draw(); }
  function hide() { now = -1; said = ''; el.hidden = true; }
  return {
    draw, hide,
    point(x, y) { if (has()) show(find(x, y)); else if (now >= 0) hide(); },
    // A tap: true when it only showed a number, so nothing should be played yet.
    tap(x, y) {
      if (!has()) return false;
      const i = find(x, y), again = i === now; show(i);
      return i >= 0 && !again && !play.twoStep; // (where a tap only picks the pit up, as at Bao, it picks and shows at once)
    },
    // For the keyboard and a screen reader: the count at a pit or ring being stepped to.
    focus(o) { if (!has()) return ''; const i = near(o.position); show(i); return i < 0 ? '' : ` ${words(play.P.pits()[i].n)}.`; },
  };
})();
