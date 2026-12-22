  /* --------------------------------------------------------------- Sprouts
   * John Conway and Michael Paterson's game of 1967. Spots on paper; a move draws a line from a spot to another, or
   * back to itself, crossing nothing, and puts a new spot on it. No spot may have more than three line ends, and
   * whoever cannot move loses.
   *
   * The drawing is a planar map kept as it is drawn: spots {x, y} on a sheet from -1 to 1, and lines as polylines.
   * From it sptMap reads the regions, each with its boundaries (one for every separate piece of drawing that touches
   * it) as the walk round them. Every move is then one of the topologically different ones: two corners of different
   * boundaries joined, or two of the same boundary joined with the region's other boundaries shared out between the
   * two sides. sptRoutes finds a real line for each on a grid, keeping clear of what is drawn; sptRelax then shifts the
   * drawing a little, never letting a line cross, so there is room for the next. The Scribe looks only at the
   * topology (sptGrundy), where the whole game from up to five spots is small. */
  const sptR = v => Math.round(v * 1e5) / 1e5;
  const sptSeg = (px, py, ax, ay, bx, by) => { // distance from a point to a segment
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
    const ex = ax + t * dx - px, ey = ay + t * dy - py; return Math.sqrt(ex * ex + ey * ey);
  };
  const sptIn = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const sptArea = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };

  // The regions of a drawing. Each region is a list of boundaries; each boundary a walk of corners {v, from, to}: at spot
  // v, the angle from the line going out to the line coming in, with the region on the left (none for a lone spot).
  function sptMap(spots, lines) {
    const n = spots.length, out = spots.map(() => []), deg = Array(n).fill(0);
    lines.forEach((l, e) => {
      const p = l.pts, k = p.length - 1;
      out[l.a].push({ h: 2 * e, ang: Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) });
      out[l.b].push({ h: 2 * e + 1, ang: Math.atan2(p[k - 1][1] - p[k][1], p[k - 1][0] - p[k][0]) });
      deg[l.a]++; deg[l.b]++;
    });
    out.forEach(o => o.sort((a, b) => a.ang - b.ang));
    const tail = h => (h & 1 ? lines[h >> 1].b : lines[h >> 1].a), head = h => tail(h ^ 1);
    const pts = h => (h & 1 ? lines[h >> 1].pts.slice().reverse() : lines[h >> 1].pts);
    const comp = spots.map((_, i) => i), find = i => { while (comp[i] !== i) i = comp[i]; return i; };
    lines.forEach(l => { comp[find(l.a)] = find(l.b); });
    const angOf = (v, h) => out[v].find(o => o.h === h).ang;
    const walks = [], seen = new Set();
    for (let h0 = 0; h0 < 2 * lines.length; h0++) {
      if (seen.has(h0)) continue;
      const hs = []; let h = h0;
      do { seen.add(h); hs.push(h); const v = head(h), o = out[v], i = o.findIndex(x => x.h === (h ^ 1)); h = o[(i + o.length - 1) % o.length].h; } while (h !== h0);
      const poly = []; hs.forEach(x => { poly.push(...pts(x).slice(0, -1)); });
      const corners = hs.map((x, i) => { const v = tail(x); return { v, h: x, from: angOf(v, x), to: angOf(v, hs[(i + hs.length - 1) % hs.length] ^ 1) }; });
      walks.push({ comp: find(tail(h0)), corners, poly, area: sptArea(poly) });
    }
    spots.forEach((s, v) => { if (!deg[v]) walks.push({ comp: v, corners: [{ v, h: -1, from: null, to: null }], poly: [[s.x, s.y]], area: 0 }); });
    const outer = new Map(); walks.forEach(w => { const o = outer.get(w.comp); if (!o || w.area < o.area) outer.set(w.comp, w); });
    const inner = walks.filter(w => outer.get(w.comp) !== w), regions = [[]]; inner.forEach(w => { w.region = regions.length; regions.push([w]); });
    outer.forEach((w, c) => {
      const s = spots[w.corners[0].v]; let best = null;
      for (const f of inner) if (f.comp !== c && (!best || f.area < best.area) && sptIn(s.x, s.y, f.poly)) best = f;
      regions[best ? best.region : 0].push(w);
    });
    return { regions, deg, pts };
  }

  /* -- The topology alone. A position is { life: [], regions: [[boundary, ...], ...] }, a boundary being its spots in order. */
  const sptAbstract = map => ({ life: map.deg.map(d => 3 - d), regions: map.regions.map(r => r.map(w => w.corners.map(c => c.v))) });
  // The position after joining corner i of boundary p to corner j of boundary q in region r; for p === q the boundaries
  // whose bit is set in side go with the corners from i to j.
  function sptApply(pos, r, p, i, q, j, side) {
    const life = pos.life.slice(), z = life.length, R0 = pos.regions[r], B = R0[p], C = R0[q];
    life[B[i]]--; life[C[j]]--; life.push(1);
    const round = (b, k) => (b.length === 1 && pos.life[b[k]] === 3 ? [b[k]] : [...b.slice(k), ...b.slice(0, k), b[k]]); // the whole walk from a corner back to it
    const rest = R0.filter((_, k) => k !== p && k !== q), regions = pos.regions.filter((_, k) => k !== r);
    if (p !== q) regions.push([[...round(B, i), z, ...round(C, j), z], ...rest]);
    else {
      const a = i <= j ? B.slice(i, j + 1) : [...B.slice(i), ...B.slice(0, j + 1)], b = i === j ? round(B, i) : j < i ? B.slice(j, i + 1) : [...B.slice(j), ...B.slice(0, i + 1)];
      const inS = [], outS = []; R0.forEach((x, k) => { if (k !== p) (side & (1 << k) ? inS : outS).push(x); });
      regions.push([[...a, z], ...inS], [[...b, z], ...outS]);
    }
    return { life, regions };
  }
  // A short name for a position, the same for positions that play the same (nearly always: a rare pair of equals may
  // get two names, which costs the search a little time and nothing else). Dead spots and dead regions drop out.
  function sptName(pos) {
    const { life } = pos;
    let rs = pos.regions.map(r => r.map(b => b.filter(v => life[v] > 0)).filter(b => b.length));
    rs = rs.filter(r => { const s = new Set(r.flat()); let t = 0; s.forEach(v => { t += life[v]; }); return t > 1; });
    const where = new Map(); rs.forEach((r, k) => r.forEach(b => b.forEach(v => { (where.get(v) || where.set(v, []).get(v)).push(k); })));
    // split into the parts that share no spot, each named by itself
    const part = rs.map((_, i) => i), find = i => { while (part[i] !== i) i = part[i]; return i; };
    where.forEach(w => { if (w.length > 1) part[find(w[0])] = find(w[1]); });
    const groups = new Map(); rs.forEach((r, k) => { const f = find(k); (groups.get(f) || groups.set(f, []).get(f)).push(r); });
    const names = [...groups.values()].map(g => {
      const kind = v => { const w = where.get(v); return life[v] === 3 ? '0' : life[v] === 2 ? '1' : w.length === 1 ? '2' : w[0] === w[1] ? 's' : 'x'; };
      const least = (b, code) => { let best = null, at = 0; for (let k = 0; k < b.length; k++) { const s = code([...b.slice(k), ...b.slice(0, k)]); if (best === null || s < best) { best = s; at = k; } } return [best, [...b.slice(at), ...b.slice(0, at)]]; };
      const code = b => { const ids = []; return b.map(v => { const k = kind(v); if (k !== 's') return k; let n = ids.indexOf(v); if (n < 0) { ids.push(v); n = ids.length - 1; } return 'a' + n; }).join(''); };
      const face = r => { const one = x => x.map(b => least(b, code)).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)), f = one(r), m = one(r.map(b => b.slice().reverse())); const s = f.map(x => x[0]).join('.'), t = m.map(x => x[0]).join('.'); return s <= t ? [s, f] : [t, m]; };
      const fs = g.map(face).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)), ids = new Map();
      return fs.map(([, bs]) => bs.map(([, b]) => { const own = []; return b.map(v => { const k = kind(v); if (k === 's') { let n = own.indexOf(v); if (n < 0) n = own.push(v) - 1; return 'a' + n; } if (k !== 'x') return k; if (!ids.has(v)) ids.set(v, ids.size); return 'x' + ids.get(v); }).join(','); }).join('.')).join('}');
    });
    return names.sort().join('!');
  }
  const sptRead = name => { // a position again, from the name of one part
    const life = [], ids = new Map();
    const regions = name.split('}').map((r, ri) => r.split('.').map((b, bi) => b.split(',').map(t => {
      if (t < 'a') return life.push(3 - +t) - 1;
      const k = t[0] === 'x' ? t : t + '/' + ri + '/' + bi; if (!ids.has(k)) ids.set(k, life.push(1) - 1); return ids.get(k);
    })));
    return { life, regions };
  };
  function sptMovesOf(pos) { // every topologically different move, as [r, p, i, q, j, side]
    const out = [];
    pos.regions.forEach((R0, r) => R0.forEach((B, p) => B.forEach((v, i) => {
      if (pos.life[v] < 1) return;
      for (let q = p; q < R0.length; q++) for (let j = q === p ? i : 0; j < R0[q].length; j++) {
        const w = R0[q][j]; if (pos.life[w] < 1 || (v === w && pos.life[v] < 2)) continue;
        if (q !== p) { out.push([r, p, i, q, j, 0]); continue; }
        const lone = i === j && pos.life[v] === 3; // a loop at a lone spot: its two sides are alike, so count each sharing once
        for (let s = 0; s < 1 << R0.length; s++) if (!(s & (1 << p)) && !(lone && (((1 << R0.length) - 1 - (1 << p)) ^ s) < s)) out.push([r, p, i, q, j, s]);
      }
    })));
    return out;
  }
  const sptMemo = new Map([['', 0]]);
  function sptGrundy(name) { // the Grundy value of a position: 0 when whoever moves next loses
    if (name.includes('!')) return name.split('!').reduce((a, n) => a ^ sptGrundy(n), 0);
    const h = sptMemo.get(name); if (h !== undefined) return h;
    const got = new Set(); sptAfter(name).forEach(n => got.add(sptGrundy(n)));
    let g = 0; while (got.has(g)) g++;
    sptMemo.set(name, g); return g;
  }
  // Every position one move on, the shortest names (the smallest games) first.
  const sptAfter = name => { const pos = sptRead(name), out = new Set(); for (const m of sptMovesOf(pos)) out.add(sptName(sptApply(pos, ...m))); return [...out].sort((a, b) => a.length - b.length); };
  // Does whoever moves next lose? Much quicker than the full value: one losing answer settles a position, and the
  // full values are wanted only where the game has fallen into separate parts.
  const sptLost = new Map([['', true]]);
  function sptLoses(name) {
    const h = sptLost.get(name); if (h !== undefined) return h;
    let v = sptMemo.get(name); if (v !== undefined) return v === 0;
    const parts = name.split('!');
    if (parts.length > 1) { // equal parts cancel: whatever is played in one can be answered in the other
      const odd = []; parts.forEach(q => { const k = odd.indexOf(q); if (k < 0) odd.push(q); else odd.splice(k, 1); });
      v = odd.length === 0 ? true : odd.length === 1 ? sptLoses(odd[0]) : sptGrundy(odd.join('!')) === 0;
    } else v = !sptAfter(name).some(sptLoses);
    sptLost.set(name, v); return v;
  }

  /* -- Room on the sheet: every point is drawn toward the middle of its neighbours and pushed off whatever else is
   * near, never by more than two fifths of the way to the nearest line, so nothing can cross. */
  function sptRelax(spots, lines, rounds) {
    const P = [], S = []; spots.forEach(s => P.push([s.x, s.y]));
    const L = lines.map(l => { const id = l.pts.map((q, k) => (k === 0 ? l.a : k === l.pts.length - 1 ? l.b : P.push(q.slice()) - 1)); return { a: l.a, b: l.b, id }; });
    const ns = spots.length, REACH = 0.2;
    for (let t = 0; t < rounds; t++) {
      // keep the points evenly spaced: halve a long step, and drop a point whose triangle is empty
      const used = i => P[i];
      for (const l of L) {
        for (let k = 0; k + 1 < l.id.length; k++) { const A = P[l.id[k]], B = P[l.id[k + 1]], d = Math.sqrt((A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2); if (d > 0.11) l.id.splice(k + 1, 0, P.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]) - 1); }
        for (let k = 1; k + 1 < l.id.length && l.id.length > 4; k++) {
          const A = P[l.id[k - 1]], M = P[l.id[k]], B = P[l.id[k + 1]]; if (Math.sqrt((A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2) > 0.075) continue;
          const tri = [A, M, B]; let clear = true;
          const box = [Math.min(A[0], M[0], B[0]) - 1e-4, Math.max(A[0], M[0], B[0]) + 1e-4, Math.min(A[1], M[1], B[1]) - 1e-4, Math.max(A[1], M[1], B[1]) + 1e-4];
          for (const o of L) for (const i of o.id) { const q = used(i); if (q !== A && q !== M && q !== B && q[0] > box[0] && q[0] < box[1] && q[1] > box[2] && q[1] < box[3]) { clear = false; } }
          for (let i = 0; i < ns && clear; i++) { const q = P[i]; if (q !== A && q !== M && q !== B && (sptIn(q[0], q[1], tri) || sptSeg(q[0], q[1], A[0], A[1], B[0], B[1]) < 0.02)) clear = false; }
          if (clear) l.id.splice(k, 1);
        }
      }
      S.length = 0; const on = new Map(); L.forEach((l, n) => { l.id.forEach((i, k) => { if (i >= ns) on.set(i, [n, k]); }); for (let k = 0; k + 1 < l.id.length; k++) S.push([l.id[k], l.id[k + 1], n, k]); });
      const live = new Set(); for (let i = 0; i < ns; i++) live.add(i); L.forEach(l => l.id.forEach(i => live.add(i)));
      const near = new Map(), F = new Map(); live.forEach(i => { near.set(i, 1); F.set(i, [0, 0]); });
      live.forEach(i => {
        const [x, y] = P[i], f = F.get(i), me = on.get(i), push = new Map(); // push: the nearest piece of each line, which alone pushes
        for (const [a, b, n, k] of S) {
          if (a === i || b === i) continue;
          const A = P[a], B = P[b], dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy || 1e-12, u = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / l2));
          const ex = x - A[0] - u * dx, ey = y - A[1] - u * dy, d = Math.sqrt(ex * ex + ey * ey) || 1e-9;
          if (d < near.get(i)) near.set(i, d); if (d < near.get(a)) near.set(a, d); if (d < near.get(b)) near.set(b, d);
          if (d >= REACH || (me && me[0] === n && Math.abs(me[1] - k) < 6)) continue; // a line does not push off its own next bend
          const o = push.get(n); if (!o || d < o[0]) push.set(n, [d, a, b, u, ex, ey]);
        }
        push.forEach(([d, a, b, u, ex, ey]) => {
          const w = 0.014 * (REACH - d) ** 2 / REACH / (d + 0.04), k = i < ns ? 1.5 : 1, fx = ex / d * w, fy = ey / d * w, ga = F.get(a), gb = F.get(b);
          f[0] += fx * k; f[1] += fy * k; ga[0] -= fx * (1 - u) * 0.5; ga[1] -= fy * (1 - u) * 0.5; gb[0] -= fx * u * 0.5; gb[1] -= fy * u * 0.5;
        });
        for (let j = 0; j < ns; j++) if (j !== i) { const ex = x - P[j][0], ey = y - P[j][1], d = Math.sqrt(ex * ex + ey * ey) || 1e-9; if (d < near.get(i)) near.set(i, d); if (i < ns && d < 0.32) { const w = 0.05 * (0.32 - d); f[0] += ex / d * w; f[1] += ey / d * w; } }
        for (const c of [0, 1]) { const lim = 0.86; if (P[i][c] > lim) f[c] -= P[i][c] - lim; if (P[i][c] < -lim) f[c] -= P[i][c] + lim; }
      });
      const pull = Array.from({ length: ns }, () => [0, 0, 0]);
      for (const l of L) {
        for (let k = 1; k + 1 < l.id.length; k++) { const A = P[l.id[k - 1]], M = P[l.id[k]], B = P[l.id[k + 1]], f = F.get(l.id[k]); f[0] += 0.45 * ((A[0] + B[0]) / 2 - M[0]); f[1] += 0.45 * ((A[1] + B[1]) / 2 - M[1]); }
        for (const [v, k] of [[l.a, 1], [l.b, l.id.length - 2]]) { const q = P[l.id[k]]; pull[v][0] += q[0] - P[v][0]; pull[v][1] += q[1] - P[v][1]; pull[v][2]++; }
      }
      pull.forEach((p, v) => { if (p[2] > 1) { const f = F.get(v); f[0] += 0.4 * p[0] / p[2]; f[1] += 0.4 * p[1] / p[2]; } });
      live.forEach(i => { const f = F.get(i), d = Math.sqrt(f[0] * f[0] + f[1] * f[1]), cap = Math.min(0.03, 0.4 * near.get(i)); const s = d > cap ? cap / d : 1; F.set(i, [f[0] * s, f[1] * s]); });
      live.forEach(i => { const f = F.get(i); P[i][0] += f[0]; P[i][1] += f[1]; });
    }
    return { spots: spots.map((_, i) => ({ x: sptR(P[i][0]), y: sptR(P[i][1]) })), lines: L.map(l => ({ a: l.a, b: l.b, pts: l.id.map(i => [sptR(P[i][0]), sptR(P[i][1])]) })) };
  }

  /* -- Routes: a real line for each topologically different move, found on a grid of N x N cells by a search that
   * carries, for every other boundary of the region, whether the line has passed above it an odd number of times. */
  function sptRoutes(spots, lines, map, pos, N, want, found) {
    const step = 2.04 / N, cx = i => -1.02 + (i + 0.5) * step, cell = x => Math.floor((x + 1.02) / step), NN = N * N;
    const near = new Float32Array(NN).fill(9); // cells' distance to the nearest line, spot or edge, in cells
    const LINE = 0.95, SPOT = 2.1, RIM = 3.6, FAR = 5;
    const stamp = (ax, ay, bx, by, less) => {
      const i0 = Math.max(0, cell(Math.min(ax, bx)) - FAR), i1 = Math.min(N - 1, cell(Math.max(ax, bx)) + FAR), j0 = Math.max(0, cell(Math.min(ay, by)) - FAR), j1 = Math.min(N - 1, cell(Math.max(ay, by)) + FAR);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = sptSeg(cx(i), cx(j), ax, ay, bx, by) / step - less; if (d < near[j * N + i]) near[j * N + i] = d; }
    };
    lines.forEach(l => { for (let k = 0; k + 1 < l.pts.length; k++) stamp(...l.pts[k], ...l.pts[k + 1], LINE); });
    spots.forEach(s => stamp(s.x, s.y, s.x, s.y, SPOT));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.min(i, j, N - 1 - i, N - 1 - j) - 0.5; if (d < near[j * N + i]) near[j * N + i] = d; }
    const dirs = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
    const costAt = c => { const d = near[c]; return d < 1 ? 14 : d < 2 ? 7 : d < 3 ? 3 : d < 4 ? 1 : 0; };
    // the cells at a corner's rim: within RIM of the spot, and in the angle the corner leaves open
    const rim = c => {
      const s = spots[c.v], out = [], span = c.from === null ? 7 : ((c.to - c.from) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) || 2 * Math.PI, ci = cell(s.x), cj = cell(s.y);
      for (let j = cj - 6; j <= cj + 6; j++) for (let i = ci - 6; i <= ci + 6; i++) {
        if (i < 0 || j < 0 || i >= N || j >= N) continue; const k = j * N + i; if (near[k] <= 0) continue;
        const dx = cx(i) - s.x, dy = cx(j) - s.y, d = Math.sqrt(dx * dx + dy * dy) / step; if (d > RIM + 1) continue;
        if (c.from !== null) { const g = ((Math.atan2(dy, dx) - c.from) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (g <= 0.02 || g >= span - 0.02) continue; }
        // and in plain sight of the spot
        let ok = true; for (const l of lines) { for (let q = 0; q + 1 < l.pts.length && ok; q++) { const A = l.pts[q], B = l.pts[q + 1]; if ((A[0] === s.x && A[1] === s.y) || (B[0] === s.x && B[1] === s.y)) continue; if (sptCross(s.x, s.y, cx(i), cx(j), A[0], A[1], B[0], B[1])) ok = false; } if (!ok) break; }
        if (ok) out.push(k);
      }
      return out;
    };
    // Dijkstra with small whole costs, in buckets. blocked: extra cells barred (a loop's way out, on its way back).
    const search = (starts, rays, blocked) => {
      const M = 1 << rays.length, dist = new Int32Array(NN * M).fill(-1), prev = new Int32Array(NN * M).fill(-1), B = [];
      const put = (s, d, p) => { if (dist[s] < 0 || d < dist[s]) { dist[s] = d; prev[s] = p; (B[d] || (B[d] = [])).push(s); } };
      for (const [k, d, sig] of starts) if (!(blocked && blocked[k])) put(sig * NN + k, d, -1);
      for (let d = 0; d < B.length; d++) {
        const b = B[d]; if (!b) continue;
        for (let n = 0; n < b.length; n++) {
          const s = b[n]; if (dist[s] !== d) continue;
          const sig = s / NN | 0, k = s - sig * NN, i = k % N, j = (k - i) / N;
          for (const [di, dj, w] of dirs) {
            const i2 = i + di, j2 = j + dj; if (i2 < 0 || j2 < 0 || i2 >= N || j2 >= N) continue;
            const k2 = j2 * N + i2; if (near[k2] <= 0 || (blocked && blocked[k2])) continue;
            let g = sig; if (di) { const c = di > 0 ? i : i2; for (let r = 0; r < rays.length; r++) if (rays[r][0] === c && (j + j2) / 2 > rays[r][1]) g ^= 1 << r; }
            put(g * NN + k2, d + w + costAt(k2), s);
          }
        }
        B[d] = null;
      }
      return { dist, prev };
    };
    const back = (r, s) => { const out = []; for (; s >= 0; s = r.prev[s]) out.push(s % NN); return out.reverse(); };
    const pt = k => [cx(k % N), cx(k / N | 0)];
    const line = (a, cells, b) => { // the grid path as a polyline, thinned
      const raw = [[spots[a].x, spots[a].y], ...cells.map(pt), [spots[b].x, spots[b].y]], out = [raw[0]], gap = Math.max(1, Math.round(0.05 / step));
      for (let k = 1; k + 1 < raw.length; k++) if (k === 1 || k === raw.length - 2 || k % gap === 0) out.push(raw[k]); out.push(raw[raw.length - 1]);
      // a straightened step must not cut a corner across something drawn
      const clear = p => { for (let k = 0; k + 1 < p.length; k++) for (const l of lines) for (let q = 0; q + 1 < l.pts.length; q++) { const A = l.pts[q], B = l.pts[q + 1]; if ((k === 0 && ((A[0] === p[0][0] && A[1] === p[0][1]) || (B[0] === p[0][0] && B[1] === p[0][1]))) || (k === p.length - 2 && ((A[0] === p[k + 1][0] && A[1] === p[k + 1][1]) || (B[0] === p[k + 1][0] && B[1] === p[k + 1][1])))) continue; if (sptCross(...p[k], ...p[k + 1], ...A, ...B)) return false; } return true; };
      const simple = p => { for (let k = 0; k + 1 < p.length; k++) for (let q = k + 2; q + 1 < p.length; q++) { if (a === b && k === 0 && q === p.length - 2) continue; if (sptCross(...p[k], ...p[k + 1], ...p[q], ...p[q + 1])) return false; } return true; };
      return clear(out) && simple(out) ? out : clear(raw) && simple(raw) ? raw : null;
    };
    const keep = (key, cost, pts) => { const f = found.get(key); if (!f || (f.N === N && cost < f.cost)) found.set(key, { cost, pts, N }); };
    pos.regions.forEach((R0, r) => {
      if (!want.some(w => w[0] === r)) return;
      const walks = map.regions[r], rayOf = w => { const s = spots[w.corners[0].v]; return [cell(s.x), cell(s.y)]; };
      const top = w => { let t = w.corners[0].v; w.corners.forEach(c => { if (spots[c.v].y > spots[t].y) t = c.v; }); return [cell(spots[t].x), cell(spots[t].y)]; };
      R0.forEach((B, p) => B.forEach((v, i) => {
        const mine = want.filter(w => w[0] === r && w[1] === p && w[2] === i); if (!mine.length) return;
        const need = mine.some(w => w[3] === p), others = R0.map((_, k) => k).filter(k => k !== p), rays = need ? [...others.map(k => rayOf(walks[k])), top(walks[p])] : [];
        const s0 = spots[v], from = rim(walks[p].corners[i]);
        const startOf = k => { const [x] = pt(k), i1 = k % N, j1 = k / N | 0, i0 = cell(s0.x), j0 = cell(s0.y); let g = 0; void x; rays.forEach(([c, h], n) => { if ((i0 <= c) !== (i1 <= c) && (j0 + j1) / 2 > h) g ^= 1 << n; }); return g; };
        const res = search(from.map(k => [k, 0, startOf(k)]), rays, null);
        // which side of the line each other boundary falls: i to j along the wall, and back by the line
        const sideOf = (pts, j) => {
          const w = walks[p], c = w.corners, poly = [];
          if (i !== j) for (let k = i; k !== j; k = (k + 1) % c.length) poly.push(...map.pts(c[k].h).slice(0, -1));
          poly.push(...pts.slice().reverse().slice(0, -1));
          // a loop may be drawn either way about: its own side is the one without the rest of the boundary
          const own = i === j && c[i].h >= 0 ? map.pts(c[i].h)[1] : null, inside = own ? !sptIn(own[0], own[1], poly) : sptArea(poly) > 0; let m = 0; others.forEach(k => { const s = spots[walks[k].corners[0].v]; if (sptIn(s.x, s.y, poly) === inside) m |= 1 << k; }); return m;
        };
        const ends = new Map();
        for (const w of mine) {
          const [, , , q, j] = w; if (i === j && p === q) continue;
          const at = q + ':' + j; if (ends.has(at)) continue; ends.set(at, 1);
          const to = rim(walks[q].corners[j]), M = 1 << rays.length, vb = R0[q][j]; let any = null;
          for (let g = 0; g < M; g++) {
            // each rim cell of the far corner may be reached with this sig: take the cheapest, for q === p in every class
            let best = -1; for (const k of to) { const s = g * NN + k; if (res.dist[s] >= 0 && (best < 0 || res.dist[s] < res.dist[best])) best = s; }
            if (best < 0) continue;
            if (q !== p) { if (!any || res.dist[best] < any[0]) any = [res.dist[best], best]; continue; }
            const pts = line(v, back(res, best), vb); if (pts) keep([r, p, i, q, j, sideOf(pts, j)].join(), res.dist[best], pts);
          }
          if (any) { const pts = line(v, back(res, any[1]), vb); if (pts) keep([r, p, i, q, j, 0].join(), any[0], pts); }
        }
        const loops = mine.filter(w => w[3] === p && w[4] === i); if (!loops.length) return;
        // A loop: out to some cell W one way, and home another way that keeps off the first.
        const M = 1 << rays.length, full = R0.map((_, k) => k).filter(k => k !== p).reduce((a, k) => a | (1 << k), 0), lone = pos.life[v] === 3;
        const tryLoop = (W, g1) => {
          const s = g1 * NN + W; if (res.dist[s] < 0) return; const outward = back(res, s); if (outward.length < 5) return;
          const bar = new Uint8Array(NN); outward.slice(0, -1).forEach(k => { const x = k % N, y = k / N | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (x + a >= 0 && x + a < N && y + b >= 0 && y + b < N) bar[(y + b) * N + x + a] = 1; }); bar[W] = 0;
          const x0 = W % N, y0 = W / N | 0, starts = []; for (const [a, b, w] of dirs) { const x = x0 + a, y = y0 + b, k = y * N + x; if (x >= 0 && y >= 0 && x < N && y < N && near[k] > 0 && !outward.includes(k)) { bar[k] = 0; let g = 0; if (a) { const c = a > 0 ? x0 : x; rays.forEach(([rc, h], n) => { if (rc === c && (y0 + y) / 2 > h) g ^= 1 << n; }); } starts.push([k, w, g]); } }
          const home = search(starts, rays, bar);
          for (let g = 0; g < M; g++) {
            let best = -1; for (const k of from) { const t = g * NN + k; if (home.dist[t] >= 0 && !bar[k] && (best < 0 || home.dist[t] < home.dist[best])) best = t; }
            if (best < 0) continue;
            const pts = line(v, [...outward, ...back(home, best)], v); if (!pts || pts.length < 5) continue;
            let m = sideOf(pts, i); if (lone && (full ^ m) < m) m ^= full;
            keep([r, p, i, p, i, m].join(), res.dist[s] + home.dist[best], pts);
          }
        };
        const missing = () => loops.some(w => !found.has(w.join()));
        // W: open cells at a few distances round about the corner, and near each other boundary
        const byDist = []; for (let g = 0; g < M; g++) for (let k = 0; k < NN; k += 1) { const s = g * NN + k; if (res.dist[s] > 0 && near[k] > 0.8) byDist.push(s); }
        const cand = []; const s0c = [cell(s0.x), cell(s0.y)];
        const open = (tx, ty, lo, hi) => { let best = -1, bd = 1e9; for (const s of byDist) { const k = s % NN, dx = k % N - tx, dy = (k / N | 0) - ty, e = Math.sqrt(dx * dx + dy * dy); if (e < lo || e > hi) continue; const c = res.dist[s] - 12 * Math.min(near[k], 4); if (c < bd) { bd = c; best = s; } } return best; };
        const small = Math.max(8, 0.2 / step); let sb = open(...s0c, small, small + 5); if (sb < 0) sb = open(...s0c, 5, 9); if (sb >= 0) cand.push(sb);
        others.forEach(k => { const [x, y] = rayOf(walks[k]); // beyond each other boundary, on the far side from the corner
          const dx = x - s0c[0], dy = y - s0c[1], d = Math.sqrt(dx * dx + dy * dy) || 1, ext = Math.max(...walks[k].poly.map(q => (cell(q[0]) - s0c[0]) * dx / d + (cell(q[1]) - s0c[1]) * dy / d));
          const b = open(s0c[0] + dx / d * (ext + 6), s0c[1] + dy / d * (ext + 6), 0, 7); if (b >= 0) cand.push(b); });
        let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
        for (let t = 0; t < 14 && byDist.length; t++) cand.push(byDist[rnd(byDist.length)]);
        for (const s of cand) { if (!missing()) break; tryLoop(s % NN, s / NN | 0); }
      }));
    });
  }
  const sptCross = (ax, ay, bx, by, cx, cy, dx, dy) => { // do two segments cross, or touch?
    if (Math.max(ax, bx) < Math.min(cx, dx) - 1e-6 || Math.max(cx, dx) < Math.min(ax, bx) - 1e-6 || Math.max(ay, by) < Math.min(cy, dy) - 1e-6 || Math.max(cy, dy) < Math.min(ay, by) - 1e-6) return false;
    const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px), a = o(ax, ay, bx, by, cx, cy), b = o(ax, ay, bx, by, dx, dy), c = o(cx, cy, dx, dy, ax, ay), d = o(cx, cy, dx, dy, bx, by);
    return ((a >= 0 && b <= 0) || (a <= 0 && b >= 0)) && ((c >= 0 && d <= 0) || (c <= 0 && d >= 0));
  };

  // Everything there is to know about a drawing, kept for the last few.
  const sptKept = new Map();
  function sptStudy(spots, lines) {
    const key = JSON.stringify([spots, lines]), h = sptKept.get(key); if (h) return h;
    const map = sptMap(spots, lines), pos = sptAbstract(map), all = sptMovesOf(pos), found = new Map();
    let want = all;
    for (const N of [56, 88, 132, 190]) { if (!want.length) break; sptRoutes(spots, lines, map, pos, N, want, found); want = all.filter(w => !found.has(w.join())); }
    const moves = all.filter(w => found.has(w.join())).map(w => {
      const f = found.get(w.join()), a = pos.regions[w[0]][w[1]][w[2]], b = pos.regions[w[0]][w[3]][w[4]];
      return { w, a, b, pts: f.pts, name: sptName(sptApply(pos, ...w)) };
    });
    // Where the new spot goes: well along the line, and clear of the other moves' marks from the same two spots.
    const marks = [];
    for (const m of moves) {
      let best = 0, bs = -1; const p = m.pts;
      for (let k = 1; k + 1 < p.length; k++) {
        let s = Math.min(k, p.length - 1 - k) / p.length * 0.25;
        for (const o of marks) if (o.a === m.a || o.b === m.b || o.a === m.b || o.b === m.a) s = Math.min(s, Math.sqrt((o.x - p[k][0]) ** 2 + (o.y - p[k][1]) ** 2));
        for (const o of spots) s = Math.min(s, 0.8 * Math.sqrt((o.x - p[k][0]) ** 2 + (o.y - p[k][1]) ** 2));
        if (s > bs) { bs = s; best = k; }
      }
      m.mid = best; m.x = p[best][0]; m.y = p[best][1]; marks.push(m);
    }
    const out = { map, pos, moves, all, missing: want };
    sptKept.set(key, out); if (sptKept.size > 12) sptKept.delete(sptKept.keys().next().value);
    return out;
  }
  const SPT_START = { 2: [[-0.42, 0], [0.42, 0]], 3: [[0, 0.46], [-0.44, -0.3], [0.44, -0.3]], 4: [[-0.42, 0.42], [0.42, 0.42], [-0.42, -0.42], [0.42, -0.42]], 5: [[0, 0.6], [-0.58, 0.16], [0.58, 0.16], [-0.36, -0.52], [0.36, -0.52]] };

  const SPROUTS = {
    id: 'sprouts', name: 'Sprouts', dice: false, first: 0,
    variants: [{ id: '2', label: '2 spots' }, { id: '3', label: '3 spots' }, { id: '4', label: '4 spots' }, { id: '5', label: '5 spots' }], variant: '3', variantLabel: 'Start with',
    setVariant(id) { this.variant = SPT_START[id] ? String(id) : '3'; },
    rules: [
      'A few spots are marked on a sheet of paper. Take turns: draw a line from one spot to another, or from a spot round and back to itself, and put a new spot somewhere on the line you have drawn.',
      'A line may not cross itself or any other line, or pass through a spot. No spot may have more than three lines meeting at it (a line that begins and ends at a spot counts twice).',
      'Whoever draws the last line wins: if you cannot move, you lose.',
      'Click a spot, then a ring: each ring is the new spot on a line you could draw, and the faint line shows its way. The hall offers one line for every way that makes a difference to the game, and moves the drawing a little after each turn to leave room.',
      'Starting with n spots, the game always ends within 3n - 1 moves. With perfect play the first player wins from 3, 4 or 5 spots, and the second from 2.'
    ],
    source: 'John H. Conway and Michael S. Paterson, Cambridge, 1967; Martin Gardner, Mathematical Games, Scientific American, July 1967; who wins from each number of spots from Julien Lemoine and Simon Viennot, "Computer analysis of Sprouts with nimbers" (2010), and checked by the hall\'s own search. The choice of lines, and the drawing\'s shifting to make room, are the hall\'s.',
    followPrompt: '',
    init() { this.spots = SPT_START[this.variant].map(([x, y]) => ({ x, y })); this.lines = []; this.turns = 0; this.last = -1; this.newest = -1; },
    study() { return sptStudy(this.spots, this.lines); },
    ends(v) { return this.lines.reduce((n, l) => n + (l.a === v) + (l.b === v), 0); },
    legal(pl) { return this.study().moves.map((m, id) => ({ pl, id, a: m.a, b: m.b })); },
    route(id) { return this.study().moves[id]; },
    // The drawing with a move's line on it, before anything is shifted.
    drawn(id) {
      const m = this.route(id), z = this.spots.length, p = m.pts;
      return { spots: [...this.spots, { x: sptR(m.x), y: sptR(m.y) }], lines: [...this.lines, { a: m.a, b: z, pts: p.slice(0, m.mid + 1).map(q => q.map(sptR)) }, { a: z, b: m.b, pts: p.slice(m.mid).map(q => q.map(sptR)) }] };
    },
    apply(m) {
      const d = this.drawn(m.id), r = sptRelax(d.spots, d.lines, 70);
      this.spots = r.spots; this.lines = r.lines; this.turns++; this.last = m.pl; this.newest = this.spots.length - 1;
      const who = m.pl === 0 ? 'You draw' : 'The Scribe draws';
      return { note: m.a === m.b ? `${who} a line from spot ${m.a + 1} round to itself.` : `${who} a line from spot ${m.a + 1} to spot ${m.b + 1}.` };
    },
    result() {
      if (this.last < 0 || this.study().moves.length) return null;
      return { winner: this.last, text: `${this.last === 0 ? 'You' : 'The Scribe'} drew the last line, after ${this.turns} moves.` };
    },
    snapshot() { return JSON.stringify([this.spots, this.lines, this.turns, this.last, this.newest]); },
    restore(s) { [this.spots, this.lines, this.turns, this.last, this.newest] = JSON.parse(s); },
    value(id) { return sptGrundy(id === undefined ? sptName(this.study().pos) : this.route(id).name); },
    // The first move that leaves the other player lost, looking through them in a random order; null if there is none.
    winning(ms) { const mix = ms.map(m => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return mix.find(m => sptLoses(this.route(m.id).name)) || null; },
    aiPlan(pl) {
      const ms = this.legal(pl); if (!ms.length) return [];
      const p = { gentle: 0.3, fair: 0.7, sharp: 1 }[LEVEL.name] ?? 0.7;
      if (Math.random() < p) { const win = this.winning(ms); if (win) return [win]; }
      return [ms[(Math.random() * ms.length) | 0]];
    },
    valueOf: sptGrundy, loses: n => sptLoses(Array(n).fill('0').join('.')), nameNow() { return sptName(this.study().pos); }, nameOf: d => sptName(sptAbstract(sptMap(d.spots, d.lines))),
    hintWhy(m) { return sptLoses(this.route(m.id).name) ? 'After it, whatever the other player draws, there is an answer: played perfectly, it wins.' : 'No line wins from here if the other player makes no mistake, so any line is as good as another.'; },
    grundyOf: n => sptGrundy(Array(n).fill('0').join('.')),
  };
