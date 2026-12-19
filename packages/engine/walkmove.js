// Moving a base through terrain pieces that have floors (walkgeo.js): the path is sampled and every sample must be standable;
// changing floor needs a climb link. Returns the cheapest vertical cost (up: at least 2", rounded up; down: the first 2" are free) and the end floor.
import { standOptions, canStep, inDoor, fineOk } from './walkgeo.js';
const INCH_CM = 2.54, STEP = 0.25, key = (o) => (o.piece || '') + '#' + o.level;
const samples = (from, path) => { const out = []; let p = from; for (const q of path) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L / STEP)); for (let i = 1; i <= n; i++) out.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]); p = q; } return out; };
export const stepCost = (a, b) => { const dy = (b.yCm - a.yCm) / INCH_CM; return dy > 1e-6 ? Math.ceil(Math.max(2, dy) - 1e-9) : dy < -1e-6 ? Math.ceil(Math.max(0, -dy - 2) - 1e-9) || 0 : 0; };
// start: the floor the operative stands on ({piece,level,yCm}; null = table). Returns {ok, extra, end} or {ok:false, reason, at}.
// Each new door entered (from a non-door cell) costs 1 more (Accessible terrain); a door is only a door on its own floor.
// Between two samples the centre has to stay on floor cells (fineOk), so even a wall one cell thick cannot be crossed.
export function routeWalk(walk, places, from, path, start, baseMM, heightMM = 0, o = {}) {
  const s0 = start || { piece: null, level: 0, yCm: 0 }, d0 = inDoor(walk, places, from[0], from[1], s0);
  let cur = new Map([[key(s0) + (d0 ? 'D' : ''), { o: s0, c: 0, d: d0 }]]);
  let prev = from;
  for (const pt of samples(from, path)) {
    const opts = standOptions(walk, places, pt[0], pt[1], baseMM, heightMM, o).options, nxt = new Map();
    for (const q of opts) { const d = inDoor(walk, places, pt[0], pt[1], q); for (const { o: p, c, d: pd } of cur.values()) { if (!canStep(walk, p, q) || !fineOk(walk, places, prev, pt, p, q)) continue; const cc = c + stepCost(p, q) + (d && !pd ? 1 : 0), k = key(q) + (d ? 'D' : ''), e = nxt.get(k); if (!e || cc < e.c) nxt.set(k, { o: q, c: cc, d }); } }
    if (!nxt.size) return { ok: false, reason: opts.length ? 'no climb link' : 'no floor', at: pt };
    cur = nxt; prev = pt;
  }
  let best = null; for (const e of cur.values()) if (!best || e.c < best.c) best = e;
  return { ok: true, extra: best.c, end: best.o };
}
