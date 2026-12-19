// 3D line of sight through the terrain pieces that have a voxel model (data from tools/build-vis.mjs, content/kt3/killzones/volkus-vis.js).
// A piece is a grid of nx x ny x nz cubes of cellIn inches in its own frame (x,z from the minimum corner of the fitted model, y up); a cube is
// set when the surface of the model passes through it. 'solid' (and the optional 'bar' = Barred terrain, e.g. the unbroken windows) are
// bit sets stored run-length encoded: a zero byte is followed by the number of zero bytes it stands for (LEB128), every other byte is literal.
import { toPieceCm, fromPieceCm } from './walkgeo.js';
const V_CM = 2.54;
const v64 = (s) => (typeof Buffer !== 'undefined' ? Uint8Array.from(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
export function unrle(s, total) {
  const src = v64(s), out = new Uint8Array(total); let i = 0, o = 0;
  while (i < src.length) { const v = src[i++]; if (v) { out[o++] = v; continue; } let n = 0, sh = 0, b; do { b = src[i++]; n += (b & 127) * 2 ** sh; sh += 7; } while (b & 128); o += n; }
  return out;
}
const vcache = new WeakMap();
function bitsOf(p, key) { let c = vcache.get(p); if (!c) vcache.set(p, c = {}); if (!c[key] && p[key]) c[key] = unrle(p[key], Math.ceil(p.nx * p.ny * p.nz / 8)); return c[key] || null; }
const vbit = (a, i) => (a[i >> 3] >> (i & 7)) & 1;
// The segment p->q in the frame of piece P (inches). cb(ix,iy,iz) returns true to stop. Returns true when stopped.
function march(P, cs, p, q, cb) {
  const dim = [P.nx, P.ny, P.nz], d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  let t0 = 0, t1 = 1;
  for (let a = 0; a < 3; a++) {
    const hi = dim[a] * cs;
    if (Math.abs(d[a]) < 1e-12) { if (p[a] < 0 || p[a] >= hi) return false; continue; }
    let u = (0 - p[a]) / d[a], v = (hi - p[a]) / d[a]; if (u > v) { const w = u; u = v; v = w; }
    if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return false;
  }
  const s = [p[0] + d[0] * t0, p[1] + d[1] * t0, p[2] + d[2] * t0], i = [0, 0, 0], step = [0, 0, 0], tn = [Infinity, Infinity, Infinity], td = [Infinity, Infinity, Infinity];
  for (let a = 0; a < 3; a++) {
    i[a] = Math.min(dim[a] - 1, Math.max(0, Math.floor(s[a] / cs + (d[a] < 0 ? -1e-9 : 1e-9))));
    if (d[a] > 0) { step[a] = 1; tn[a] = ((i[a] + 1) * cs - p[a]) / d[a]; td[a] = cs / d[a]; } else if (d[a] < 0) { step[a] = -1; tn[a] = (i[a] * cs - p[a]) / d[a]; td[a] = -cs / d[a]; }
  }
  for (;;) {
    if (cb(i[0], i[1], i[2])) return true;
    const a = tn[0] < tn[1] ? (tn[0] < tn[2] ? 0 : 2) : (tn[1] < tn[2] ? 1 : 2);
    if (tn[a] > t1) return false;
    i[a] += step[a]; if (i[a] < 0 || i[a] >= dim[a]) return false; tn[a] += td[a];
  }
}
// places: walkPlacements(); vis: the data file. blocked(from, to, A, B): from/to = [x, y, z] in board inches (z up); A and B = {c,r} bases of the two operatives
// (Barred cubes are passable when the base of either of them is within 1" of them).
export function createVis(vis, places) {
  const cs = vis.cellIn, list = places.filter((pl) => vis.pieces[pl.id]);
  const to = (pl, x, y, z) => { const [X, Z] = toPieceCm(pl, x, y); return [X / V_CM, z, Z / V_CM]; };
  return {
    blocked(a, b, A, B) {
      for (const pl of list) {
        const P = vis.pieces[pl.id], solid = bitsOf(P, 'solid'), bar = bitsOf(P, 'bar'); if (!solid) continue;
        const hit = march(P, cs, to(pl, a[0], a[1], a[2]), to(pl, b[0], b[1], b[2]), (ix, iy, iz) => {
          const k = (iy * P.nz + iz) * P.nx + ix;
          if (bar && vbit(bar, k)) {
            const [x, y] = fromPieceCm(pl, (ix + 0.5) * cs * V_CM, (iz + 0.5) * cs * V_CM);
            return !(Math.hypot(A.c[0] - x, A.c[1] - y) - A.r <= 1 || Math.hypot(B.c[0] - x, B.c[1] - y) - B.r <= 1);
          }
          return !!vbit(solid, k);
        });
        if (hit) return true;
      }
      return false;
    },
  };
}
