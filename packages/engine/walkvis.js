// 3D line of sight and (build 180) 3D COVER from the pieces that have a voxel model (data from tools/build-vis.mjs, content/kt3/killzones/volkus-vis.js).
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
// Build 180: cross(a, b, fn) calls fn(pieceId, x, y, z) (board inches, the centre of the cube) for every set cube (solid or barred) on the segment, stops when fn returns true;
// near(id, c, r, d) tells whether any set cube of the piece lies within d inches of the base {c, r} (a column test).
export function createVis(vis, places) {
  const cs = vis.cellIn, list = places.filter((pl) => vis.pieces[pl.id]), colc = new Map();
  const to = (pl, x, y, z) => { const [X, Z] = toPieceCm(pl, x, y); return [X / V_CM, z, Z / V_CM]; };
  const cols = (pl) => {
    let c = colc.get(pl.id);
    if (!c) {
      const P = vis.pieces[pl.id], solid = bitsOf(P, 'solid'), bar = bitsOf(P, 'bar'); c = new Uint8Array(P.nx * P.nz);
      if (solid || bar) for (let iy = 0; iy < P.ny; iy++) for (let iz = 0; iz < P.nz; iz++) { const r = (iy * P.nz + iz) * P.nx; for (let ix = 0; ix < P.nx; ix++) { const k = r + ix; if ((solid && vbit(solid, k)) || (bar && vbit(bar, k))) c[iz * P.nx + ix] = 1; } }
      colc.set(pl.id, c);
    }
    return c;
  };
  return {
    ids: list.map((pl) => pl.id),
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
    cross(a, b, fn) {
      for (const pl of list) {
        const P = vis.pieces[pl.id], solid = bitsOf(P, 'solid'), bar = bitsOf(P, 'bar'); if (!solid && !bar) continue;
        const hit = march(P, cs, to(pl, a[0], a[1], a[2]), to(pl, b[0], b[1], b[2]), (ix, iy, iz) => {
          const k = (iy * P.nz + iz) * P.nx + ix;
          if (!((solid && vbit(solid, k)) || (bar && vbit(bar, k)))) return false;
          const [x, y] = fromPieceCm(pl, (ix + 0.5) * cs * V_CM, (iz + 0.5) * cs * V_CM);
          return !!fn(pl.id, x, y, (iy + 0.5) * cs);
        });
        if (hit) return true;
      }
      return false;
    },
    near(id, c, r, d) {
      const pl = list.find((p) => p.id === id); if (!pl) return false;
      const P = vis.pieces[id], col = cols(pl), [X, Z] = toPieceCm(pl, c[0], c[1]), cx = X / V_CM, cz = Z / V_CM, R = r + d + cs * 0.75;
      const x0 = Math.max(0, Math.floor((cx - R) / cs)), x1 = Math.min(P.nx - 1, Math.floor((cx + R) / cs)), z0 = Math.max(0, Math.floor((cz - R) / cs)), z1 = Math.min(P.nz - 1, Math.floor((cz + R) / cs));
      for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) if (col[iz * P.nx + ix] && Math.hypot((ix + 0.5) * cs - cx, (iz + 0.5) * cs - cz) <= R) return true;
      return false;
    },
  };
}
// 3D COVER AND OBSCURED (build 180). The 2D rule of geo2d.js treats a whole piece (a stronghold) as one block: a line that touches the footprint is covered. Here the same rule is asked of the voxel model:
// for every origin on the base of the attacker (at the height of its eye) there are targeting lines to the facing points of the target base at four heights (1, 3/4, 1/2, 1/4 of its height above its floor).
//   cover:    the line meets a set cube of a Heavy or Light piece that has a set cube within 1" of the target base (same as the 2D test 'the piece is near the target');
//   obscured: the line meets a set cube of a Heavy piece, the cubes within 1" of the attacker or of the target base do not count.
// Like the 2D rule, one such line is enough for an origin; geo2d.js asks for ALL origins. Returns {cov:[bool per origin], obs:[bool per origin]}; acc = {floorIn(o), heightIn(o), eyeOf(o)} of walkworld.js.
export function createCover3(vv, terrain, acc) {
  const FR = [1, 0.75, 0.5, 0.25], byId = new Map(terrain.map((t) => [t.id, t]));
  const nearBase = (x, y, P) => Math.hypot(x - P.c[0], y - P.c[1]) - P.r <= 1;
  return (a, b, mo, origins, tg, A, B) => {
    mo = mo || {};
    const cv = new Set(), ob = new Set();
    for (const id of vv.ids) {
      const t = byId.get(id), ty = (t && t.types) || []; if (!t || ty.includes('exposed')) continue;
      if ((ty.includes('heavy') || ty.includes('light')) && mo.ignore !== 'all' && !(mo.ignore === 'light' && ty.includes('light')) && (!mo.only || ty.includes(mo.only)) && vv.near(id, B.c, B.r, 1)) cv.add(id);
      if (ty.includes('heavy')) ob.add(id);
    }
    const cov = origins.map(() => false), obs = origins.map(() => false);
    if (!cv.size && !ob.size) return { cov, obs };
    const zb = acc.floorIn(b), hb = acc.heightIn(b), E = acc.eyeOf(a), ze = acc.floorIn(a) + (E ? E.h : acc.heightIn(a)), tp = [];
    for (const q of tg) for (const f of FR) tp.push([q[0], q[1], zb + hb * f]);
    origins.forEach((o, i) => {
      const from = [o[0], o[1], ze];
      for (const q of tp) {
        if (!cov[i] && cv.size && vv.cross(from, q, (id) => cv.has(id))) cov[i] = true;
        if (!obs[i] && ob.size && vv.cross(from, q, (id, x, y) => ob.has(id) && !nearBase(x, y, A) && !nearBase(x, y, B))) obs[i] = true;
        if ((cov[i] || !cv.size) && (obs[i] || !ob.size)) break;
      }
    });
    return { cov, obs };
  };
}
