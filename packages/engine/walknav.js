// Grid navigation over floors (used when buildings are enterable): Dijkstra on a 0.25" grid per standing option (table / floor of a piece),
// then straight-line simplification so the path has few segments. W = world of pfWorld (bounds, start, r, rt, polys, circles) without the walkable pieces.
// ladders (universal equipment, markers {x,y,against,top?,topLevel?}) add climbs from the table to the floor of the piece they lean on (a floor up to 3.5" high) and back down (see ladderHop in walkmove.js);
// the search takes the cheaper of the ladder and the plain climb. Build 137: a hop of two nodes over a low wall is also allowed between the table and an upper floor (climbing straight up the wall, see fineScan in walkgeo.js), so the search finds
// the cheaper way (one climb of the height of the floor) instead of a vault over the wall plus a climb inside.
import { inPoly, ptPoly } from './geo2d.js';
import { standOptions, canStep, inDoor, fineScan } from './walkgeo.js';
import { routeWalk, stepCost, vaultCost, ladderHop } from './walkmove.js';
const G = 0.25, EPS = 1e-6, LR = 20 / 25.4 / 2, okey = (o) => (o.piece || '') + '#' + o.level;
const segPt = (p, q, c) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy; let t = L ? ((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] + dx * t - c[0], p[1] + dy * t - c[1]); };
const xs = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const crosses = (a, b, c, d) => { const d1 = xs(a, b, c), d2 = xs(a, b, d), d3 = xs(c, d, a), d4 = xs(c, d, b); return d1 * d2 < 0 && d3 * d4 < 0; };
const segSeg = (a, b, c, d) => (crosses(a, b, c, d) ? 0 : Math.min(segPt(a, b, c), segPt(a, b, d), segPt(c, d, a), segPt(c, d, b)));
const segPoly = (p, q, P) => { if (inPoly(p, P) || inPoly(q, P)) return 0; let m = Infinity; for (let i = 0; i < P.length; i++) m = Math.min(m, segSeg(p, q, P[i], P[(i + 1) % P.length])); return m; };
const okPoint = (W, p) => p[0] >= W.bounds.x0 - EPS && p[0] <= W.bounds.x1 + EPS && p[1] >= W.bounds.y0 - EPS && p[1] <= W.bounds.y1 + EPS && W.polys.every((P) => !inPoly(p, P) && ptPoly(p, P) >= W.rt - EPS) && W.circles.every((C) => !C.enemy || Math.hypot(p[0] - C.c[0], p[1] - C.c[1]) >= C.r + W.r - EPS);
const clearSeg = (W, p, q) => W.polys.every((P) => segPoly(p, q, P) >= W.rt - EPS) && W.circles.every((C) => !C.enemy || segPt(p, q, C.c) >= C.r + W.r - EPS);
class Heap { constructor() { this.a = []; } get size() { return this.a.length; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].c <= a[i].c) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && a[l].c < a[m].c) m = l; if (r < a.length && a[r].c < a[m].c) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; } }
// start: the floor of the operative ({piece,level,yCm}); cap: largest cost to explore (inches).
export function createWalkNav(walk, places, W, baseMM, heightMM, start, cap, ladders = []) {
  const LADS = ladders || [], rr = baseMM / 2 / 25.4;
  const pos = (i, j) => [W.start[0] + i * G, W.start[1] + j * G], ncache = new Map();
  const optsAt = (i, j) => { const k = i + ',' + j; let v = ncache.get(k); if (v === undefined) { const p = pos(i, j); v = okPoint(W, p) ? standOptions(walk, places, p[0], p[1], baseMM, heightMM) : null; ncache.set(k, v); } return v; };
  // per ladder: the landing cell on an upper floor of its piece (a floor up to 3.5" high; with a top of the ladder spot: on the level of the spot within 1" of the top, otherwise the cell nearest to the marker within 2.4") and the foot cell on the table (within control range)
  const lcache = new Map();
  const ladderCells = (m) => { let v = lcache.get(m); if (v) return v; v = { top: null, foot: null };
    const I0 = Math.round((m.x - W.start[0]) / G), J0 = Math.round((m.y - W.start[1]) / G), R = Math.ceil(2.4 / G);
    for (let di = -R; di <= R; di++) for (let dj = -R; dj <= R; dj++) { const i = I0 + di, j = J0 + dj, p = pos(i, j), d = Math.hypot(p[0] - m.x, p[1] - m.y); if (d > 2.4) continue; const oo = optsAt(i, j); if (!oo) continue;
      const up = oo.options.filter((o) => o.piece === m.against && o.yCm >= 1.5 && o.yCm <= 3.5 * 2.54 + 1e-6 && (m.topLevel === undefined || o.level === m.topLevel)), tb = oo.options.filter((o) => o.piece === null), dt = m.top ? Math.hypot(p[0] - m.top[0], p[1] - m.top[1]) : d;
      if (up.length && (!m.top || dt <= 1.0) && (!v.top || dt < v.top.d)) v.top = { i, j, d: dt, opts: up };
      if (tb.length && d - rr - LR <= 1 && (!v.foot || d < v.foot.d)) v.foot = { i, j, d, opts: tb }; }
    lcache.set(m, v); return v; };
  const states = new Map(), byCell = new Map(), heap = new Heap();
  const add = (i, j, o, d, c, ex, prev) => { const k = i + ',' + j + ',' + okey(o) + (d ? 'D' : ''), e = states.get(k); if (e && e.c <= c) return; const s = { i, j, o, d, c, ex, prev, k }; states.set(k, s); const cl = i + ',' + j; if (!byCell.has(cl)) byCell.set(cl, []); const arr = byCell.get(cl), at = arr.findIndex((x) => x.k === k); if (at >= 0) arr[at] = s; else arr.push(s); heap.push(s); };
  add(0, 0, start, inDoor(walk, places, W.start[0], W.start[1], start), 0, 0, null);
  const dirs = []; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (di || dj) dirs.push([di, dj, G * Math.hypot(di, dj)]);
  while (heap.size) {
    const s = heap.pop(); if (states.get(s.k) !== s) continue; if (s.c > cap) break;
    const pa = pos(s.i, s.j), here = optsAt(s.i, s.j);
    for (const [di, dj, len] of dirs) {
      let ni = s.i + di, nj = s.j + dj, no = optsAt(ni, nj), hop = false;
      if (!no || !no.options.length) { ni = s.i + 2 * di; nj = s.j + 2 * dj; no = optsAt(ni, nj); hop = true; if (!no || !no.options.length) continue; } // two nodes ahead: over a thin low wall
      const pb = pos(ni, nj); if (!clearSeg(W, pa, pb)) continue;
      const near = no.onPiece || (here && here.onPiece);
      for (const q of no.options) {
        if (!canStep(walk, s.o, q)) continue; const fs = near || hop ? fineScan(walk, places, pa, pb, s.o, q) : { ok: true, vault: 0 }; const climbPair = (s.o.piece === null) !== (q.piece === null); if (!fs.ok || (hop && !fs.vault && !climbPair)) continue;
        const d = inDoor(walk, places, pb[0], pb[1], q), extra = stepCost(s.o, q) + (d && !s.d ? 1 : 0) + vaultCost(fs.vault), c = s.c + len * (hop ? 2 : 1) + extra; if (c > cap) continue;
        add(ni, nj, q, d, c, s.ex + extra, s);
      }
    }
    // ladders: up from the table next to the ladder to the landing cell, down from the area behind the wall to the foot of the ladder
    for (const m of LADS) {
      const cells = ladderCells(m), tgt = s.o.piece === null ? cells.top : s.o.piece === m.against ? cells.foot : null; if (!tgt) continue;
      const pb = pos(tgt.i, tgt.j);
      if (s.o.piece === null ? Math.hypot(pa[0] - m.x, pa[1] - m.y) - rr - LR > 1 : Math.hypot(pa[0] - m.x, pa[1] - m.y) > 2.4) continue;
      for (const q of tgt.opts) {
        if (!canStep(walk, s.o, q) || !ladderHop(LADS, rr, pa, pb, s.o, q)) continue;
        const d = inDoor(walk, places, pb[0], pb[1], q), extra = stepCost(s.o, q, true) + (d && !s.d ? 1 : 0), c = s.c + Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) + extra; if (c > cap) continue;
        add(tgt.i, tgt.j, q, d, c, s.ex + extra, s);
      }
    }
  }
  const chainOf = (s, tail) => { const N = []; for (let x = s; x; x = x.prev) N.push({ p: pos(x.i, x.j), o: x.o, ex: x.ex }); N.reverse(); if (tail) N.push(tail); return N; };
  const segOk = (a, b) => { if (!clearSeg(W, a.p, b.p)) return false; const r = routeWalk(walk, places, a.p, [b.p], a.o, baseMM, heightMM, { ladders: LADS }); return r.ok && okey(r.end) === okey(a.o) && r.extra === b.ex - a.ex; };
  function simplify(N) {
    const out = []; let a = 0;
    while (a < N.length) {
      let b = a; while (b + 1 < N.length && okey(N[b + 1].o) === okey(N[a].o)) b++;
      if (a > 0) out.push(N[a].p);
      let i = a; while (i < b) { let j = b; for (; j > i + 1; j--) if (segOk(N[i], N[j])) break; out.push(N[j].p); i = j; }
      a = b + 1;
    }
    return out.filter((p, k) => !k || Math.hypot(p[0] - out[k - 1][0], p[1] - out[k - 1][1]) > 1e-9);
  }
  return {
    states,
    // want = {piece,level}: end on that floor when it can be stood on at q (otherwise on any)
    // When q cannot be reached, the path goes as far as possible: on the wanted floor when any cell of it is reachable (wantMissed: not even that), never on the floor below just because it is nearer.
    query(q, want) {
      const qi = Math.round((q[0] - W.start[0]) / G), qj = Math.round((q[1] - W.start[1]) / G); let oq = okPoint(W, q) ? standOptions(walk, places, q[0], q[1], baseMM, heightMM).options : [];
      if (want) { const f = oq.filter((o) => o.piece === want.piece && o.level === want.level); if (f.length) oq = f; }
      let best = null;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (const s of byCell.get((qi + di) + ',' + (qj + dj)) || []) {
        const p = pos(s.i, s.j), dist = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dist > 2 * G || !clearSeg(W, p, q)) continue;
        for (const o of oq) { if (!canStep(walk, s.o, o)) continue; const fs = fineScan(walk, places, p, q, s.o, o); if (!fs.ok) continue; const d = inDoor(walk, places, q[0], q[1], o), extra = stepCost(s.o, o) + (d && !s.d ? 1 : 0) + vaultCost(fs.vault), c = s.c + dist + extra; if (!best || c < best.c) best = { c, s, tail: { p: q, o, ex: s.ex + extra } }; }
      }
      if (best) return { path: simplify(chainOf(best.s, best.tail)), cost: best.c };
      let pool = [...states.values()], wantMissed = false;
      if (want) { const w = pool.filter((s) => s.o.piece === want.piece && s.o.level === want.level); if (w.length) pool = w; else wantMissed = true; }
      let bs = null, bv = Infinity;
      for (const s of pool) { const p = pos(s.i, s.j), v = Math.hypot(p[0] - q[0], p[1] - q[1]) + s.c * 0.1; if (v < bv && (s.i || s.j)) { bv = v; bs = s; } }
      return bs ? { path: simplify(chainOf(bs)), cost: bs.c, partial: true, ...(wantMissed ? { wantMissed: true } : {}) } : null;
    },
  };
}
