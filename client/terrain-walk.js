/* Walkable-floor analysis of terrain meshes (units = game inches, y up).
   TW.decode(model) -> mesh; TW.grid(mesh, cs) -> per-cell surface hits; TW.walk(grid, opts) -> per-cell valid floors.
   A floor is valid when: surface is nearly horizontal, headroom >= operative height - tolerance, and the whole base disc fits on the same level. */
(function (root) {
  const MM = 25.4;
  function u8(b64) { if (typeof Buffer !== 'undefined') { const b = Buffer.from(b64, 'base64'); return new Uint8Array(b.buffer, b.byteOffset, b.byteLength); } const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  // decode(model, scale) or decode(model, null, {wCm,hCm,htCm,yaw}) : the second form rotates the model by yaw (deg, about the vertical axis),
  // then fits its bounding box to the measured footprint (per-axis scale, like the in-game fit). Result is in inches.
  function decode(m, sc, fit) {
    const q = new Int16Array(u8(m.p).slice().buffer), t = new Uint16Array(u8(m.t).slice().buffer), pos = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) { const a = i % 3; pos[i] = m.bbox.min[a] + ((q[i] + 32768) / 65535) * m.bbox.ext[a]; }
    let info = null;
    if (fit) {
      const cx = m.bbox.min[0] + m.bbox.ext[0] / 2, cz = m.bbox.min[2] + m.bbox.ext[2] / 2, r = ((fit.yaw || 0) * Math.PI) / 180, c = Math.cos(r), s2 = Math.sin(r);
      for (let i = 0; i < pos.length; i += 3) { const x = pos[i] - cx, z = pos[i + 2] - cz; pos[i] = x * c + z * s2; pos[i + 2] = -x * s2 + z * c; }
      const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i++) { const a = i % 3; if (pos[i] < mn[a]) mn[a] = pos[i]; if (pos[i] > mx[a]) mx[a] = pos[i]; }
      const e = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]], t2 = fit.wCm / fit.hCm, odd = Math.abs(e[0] / e[2] / t2 - 1) > Math.abs(e[2] / e[0] / t2 - 1), CM = 2.54;
      sc = [(odd ? fit.hCm : fit.wCm) / CM / e[0], fit.htCm / CM / e[1], (odd ? fit.wCm : fit.hCm) / CM / e[2]]; info = { sc, odd };
      for (let i = 0; i < pos.length; i++) { const a = i % 3; pos[i] = (pos[i] - mn[a]) * sc[a]; }
      return { pos, tri: t, min: [0, 0, 0], ext: e.map((v, a) => v * sc[a]), info };
    }
    sc = sc || [1, 1, 1];
    for (let i = 0; i < pos.length; i++) pos[i] *= sc[i % 3];
    return { pos, tri: t, min: m.bbox.min.map((v, a) => v * sc[a]), ext: m.bbox.ext.map((v, a) => v * sc[a]) };
  }
  function grid(mesh, cs) {
    const { pos, tri, min, ext } = mesh, nx = Math.ceil(ext[0] / cs), nz = Math.ceil(ext[2] / cs), cells = new Array(nx * nz);
    for (let i = 0; i < cells.length; i++) cells[i] = [];
    for (let k = 0; k < tri.length; k += 3) {
      const A = tri[k] * 3, B = tri[k + 1] * 3, C = tri[k + 2] * 3;
      const ax = pos[A], ay = pos[A + 1], az = pos[A + 2], bx = pos[B], by = pos[B + 1], bz = pos[B + 2], cx = pos[C], cy = pos[C + 1], cz = pos[C + 2];
      const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(det) < 1e-9) continue;
      const up = det < 0 ? 1 : 0; // orientation sign resolved below with real normal
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
      const nyv = uz * vx - ux * vz, len = Math.hypot(uy * vz - uz * vy, nyv, ux * vy - uy * vx) || 1, ny = nyv / len;
      const x0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - min[0]) / cs)), x1 = Math.min(nx - 1, Math.floor((Math.max(ax, bx, cx) - min[0]) / cs));
      const z0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - min[2]) / cs)), z1 = Math.min(nz - 1, Math.floor((Math.max(az, bz, cz) - min[2]) / cs));
      for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) {
        const px = min[0] + (ix + 0.5) * cs, pz = min[2] + (iz + 0.5) * cs;
        const l1 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / det, l2 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / det, l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        cells[iz * nx + ix].push({ y: l1 * ay + l2 * by + l3 * cy - min[1], ny });
      }
    }
    for (const c of cells) c.sort((a, b) => a.y - b.y);
    return { nx, nz, cs, cells, min, ext };
  }
  // opts: heightMM (operative height), tolMM (3), baseMM, slopeDeg
  function walk(g, o) {
    const { nx, nz, cs, cells } = g, tol = (o.stepMM || o.tolMM) / MM, need = Math.max(0, (o.heightMM - o.tolMM) / MM), needH = o.ceilingMM !== undefined && o.baseMM <= 50 ? Math.min(need, o.ceilingMM / MM) : need, cosS = Math.cos((o.slopeDeg * Math.PI) / 180);
    const floors = new Array(nx * nz), low = new Array(nx * nz);
    for (let i = 0; i < cells.length; i++) {
      const h = cells[i], out = [], lo = [];
      const nextDown = (y0) => { for (let k = 0; k < h.length; k++) if (h[k].y > y0 && h[k].ny < -0.2) return h[k].y; return Infinity; };
      // table surface (y = 0) is a floor when the first surface above it is a ceiling/underside, not the inside of a solid
      let first = null; for (let k = 0; k < h.length; k++) if (h[k].y > 0.02) { first = h[k]; break; }
      if (!first || first.ny < -0.2) { const ceil = first ? first.y : Infinity; if (ceil >= needH) out.push(0); else lo.push(0); }
      for (let j = 0; j < h.length; j++) {
        if (h[j].ny < cosS) continue; // not up-facing / too steep
        if (h[j].y <= 0.02) continue;
        if (out.length && h[j].y - out[out.length - 1] < 0.02) continue;
        const ceil = nextDown(h[j].y + 0.03);
        if (ceil - h[j].y >= needH) out.push(h[j].y); else lo.push(h[j].y);
      }
      floors[i] = out; low[i] = lo;
    }
    const r = Math.max(0, o.baseMM / 2 / MM), over = Math.min(r, (o.overhang || 0) * 2 * r), rcore = r - over, rc = Math.ceil(r / cs), core = [], ring = [];
    for (let dz = -rc; dz <= rc; dz++) for (let dx = -rc; dx <= rc; dx++) { const d = Math.hypot(dx * cs, dz * cs); if (d <= rcore + 1e-6) core.push([dx, dz]); else if (d <= r + 1e-6) ring.push([dx, dz]); }
    // overhanging part of the base may hang over a drop, but not into a wall or under a low ceiling
    const body = (o.bodyMM || 0) / MM, blockedAt = (X, Z, y) => { if (!o.wallBlock) return false; const h = cells[Z * nx + X]; for (const q of h) { if (q.ny < -0.2 && q.y >= y - 0.12 && q.y <= y + body) return true; if (q.y > y + tol && q.y < y + body) return true; } return false; };
    const full = core.concat(ring), valid = new Array(nx * nz), sf = o.supportFrac;
    for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
      const out = [];
      for (const y of floors[iz * nx + ix]) {
        let ok = true;
        if (sf !== undefined) { // share of the base disc that has floor under it (physical support)
          let n = 0, tot = 0; for (const d of full) { const X = ix + d[0], Z = iz + d[1]; tot++; if (X < 0 || Z < 0 || X >= nx || Z >= nz) { if (y <= tol) n++; continue; } for (const y2 of floors[Z * nx + X]) if (Math.abs(y2 - y) <= tol) { n++; break; } }
          ok = n / tot >= sf;
        } else {
        for (const [dx, dz] of core) {
          const X = ix + dx, Z = iz + dz;
          if (X < 0 || Z < 0 || X >= nx || Z >= nz) { if (y > tol) { ok = false; break; } continue; }
          let f = false; for (const y2 of floors[Z * nx + X]) if (Math.abs(y2 - y) <= tol) { f = true; break; }
          if (!f) { ok = false; break; }
        }
        if (ok) for (const [dx, dz] of ring) { const X = ix + dx, Z = iz + dz; if (X < 0 || Z < 0 || X >= nx || Z >= nz) continue; if (blockedAt(X, Z, y)) { ok = false; break; } } }
        if (ok) out.push(y);
      }
      valid[iz * nx + ix] = out;
    }
    return { floors, valid, low, tol };
  }
  // levels: cluster all valid floor heights (1D, within tol), count cells
  function levels(g, w, o) {
    const ys = []; for (const v of w.valid) for (const y of v) ys.push(y);
    ys.sort((a, b) => a - b);
    const out = []; for (const y of ys) { const l = out[out.length - 1]; if (l && y - l.max <= w.tol) { l.max = y; l.n++; l.sum += y; } else out.push({ min: y, max: y, n: 1, sum: y }); }
    return out.filter((l) => l.n * g.cs * g.cs >= (o && o.minArea || 0.5)).map((l) => ({ y: +(l.sum / l.n).toFixed(3), min: +l.min.toFixed(3), max: +l.max.toFixed(3), area: +(l.n * g.cs * g.cs).toFixed(2) }));
  }
  // connected walkable areas (components) and climb links (rule: within 1" horizontally and 3" vertically; min 2" per climb)
  function components(g, w, o) {
    o = o || {}; const { nx, nz, cs } = g, tol = w.tol, id = new Map(), comps = [];
    const key = (i, y) => i + ':' + y.toFixed(3);
    for (let i = 0; i < nx * nz; i++) for (const y of w.valid[i]) {
      if (id.has(key(i, y))) continue;
      const c = { id: comps.length, cells: [], sy: 0 }, st = [[i, y]]; id.set(key(i, y), c.id);
      while (st.length) { const [ci, cy] = st.pop(); c.cells.push([ci, cy]); c.sy += cy; const x = ci % nx, z = (ci / nx) | 0;
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= nx || Z >= nz) continue; const ni = Z * nx + X;
          for (const y2 of w.valid[ni]) if (Math.abs(y2 - cy) <= tol && !id.has(key(ni, y2))) { id.set(key(ni, y2), c.id); st.push([ni, y2]); } } }
      comps.push(c);
    }
    const out = comps.map((c) => ({ id: c.id, y: c.sy / c.cells.length, area: c.cells.length * cs * cs, cells: c.cells })).filter((c) => c.area >= (o.minArea || 0.05));
    const keep = new Set(out.map((c) => c.id)), rr = Math.ceil((o.reach || 1) / cs), links = [], seen = new Set();
    for (const c of out) for (const [ci, cy] of c.cells) { const x = ci % nx, z = (ci / nx) | 0;
      for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) { if (Math.hypot(dx, dz) * cs > (o.reach || 1)) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= nx || Z >= nz) continue;
        for (const y2 of w.valid[Z * nx + X]) { const d = id.get(key(Z * nx + X, y2)); if (d === c.id || !keep.has(d)) continue; const up = y2 - cy; if (up > (o.maxClimb || 3)) continue; const k = c.id + '>' + d; if (seen.has(k)) continue; seen.add(k); links.push({ from: c.id, to: d, dy: +up.toFixed(3) }); } } }
    return { comps: out, links };
  }
  root.TW = { decode, grid, walk, levels, components, MM };
  if (typeof module !== 'undefined') module.exports = root.TW;
})(typeof window !== 'undefined' ? window : globalThis);
