// Moving a base through terrain pieces that have floors (walkgeo.js): the path is sampled and every sample must be standable;
// changing floor needs a climb link. Returns the cheapest vertical cost (up: at least 2", rounded up; down: the first 2" are free) and the end floor.
import { standOptions, canStep, inDoor, fineScan, obstacleHeight } from './walkgeo.js';
const INCH_CM = 2.54, STEP = 0.25, key = (o) => (o.piece || '') + '#' + o.level, LAD_R = 20 / 25.4 / 2, LAD_MAX = 3.5, TOP_R = 1.0;
const samples = (from, path) => { const out = []; let p = from; for (const q of path) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L / STEP)); for (let i = 1; i <= n; i++) out.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]); p = q; } return out; };
// lad: a ladder (universal equipment, 3.25" tall) stands against the climbed building within control range, so the vertical distance counts as 1" (up: 1", down: free); only for a climb of up to 3.5".
// The cheaper of the ladder and the plain climb is taken by the searches (a plain climb costs the height, at least 2", rounded up).
export const stepCost = (a, b, lad) => { const dy = (b.yCm - a.yCm) / INCH_CM; if (lad && Math.abs(dy) > 1e-6 && Math.abs(dy) <= LAD_MAX) return dy > 0 ? 1 : 0; return dy > 1e-6 ? Math.ceil(Math.max(2, dy) - 1e-9) : dy < -1e-6 ? Math.ceil(Math.max(0, -dy - 2) - 1e-9) || 0 : 0; };
// Climbing over a low obstacle (wall up to 3" high) and down again: up costs the height (at least 2", rounded up), the way down the part beyond 2".
export const vaultCost = (hMM) => (hMM > 0 ? stepCost({ yCm: 0 }, { yCm: hMM / 10 }) + stepCost({ yCm: hMM / 10 }, { yCm: 0 }) : 0);
// The landing of a ladder on its upper floor f at the point pt: a ladder with a TOP (marker.top = [x,y] and marker.topLevel, set by the ladder spots of the piece editor, client/demo-ui-93.js) lands on the level of the spot within 1" of the top;
// a ladder without a top (old markers) within 2.4" of the marker.
const landsOn = (m, pt, f) => (m.top ? (m.topLevel === undefined || f.level === m.topLevel) && Math.hypot(pt[0] - m.top[0], pt[1] - m.top[1]) <= TOP_R : Math.hypot(pt[0] - m.x, pt[1] - m.y) <= 2.4);
// Ladders (universal equipment, markers {x,y,against,top?,topLevel?}): a hop between the table and an upper floor of the piece the ladder leans on, over the wall that has no floor cells.
// Up: the base starts within 1" of the ladder and lands at the top of the ladder; down the other way round. rr = base radius in inches.
export const ladderHop = (L, rr, a, b, p, q) => {
  if (!L || !L.length) return false;
  if (p.piece === null && q.piece !== null) return L.some((m) => m.against === q.piece && Math.hypot(a[0] - m.x, a[1] - m.y) - rr - LAD_R <= 1 && landsOn(m, b, q));
  if (q.piece === null && p.piece !== null) return L.some((m) => m.against === p.piece && Math.hypot(b[0] - m.x, b[1] - m.y) - rr - LAD_R <= 1 && landsOn(m, a, p));
  return false;
};
// start: the floor the operative stands on ({piece,level,yCm}; null = table). Returns {ok, extra, end} or {ok:false, reason, at}.
// Each new door entered (from a non-door cell) costs 1 more (Accessible terrain); a door is only a door on its own floor.
// o.ladders: ladder markers of the universal equipment
export function routeWalk(walk, places, from, path, start, baseMM, heightMM = 0, o = {}) {
  const s0 = start || { piece: null, level: 0, yCm: 0 }, d0 = inDoor(walk, places, from[0], from[1], s0);
  const LADS = o.ladders || [], rr = baseMM / 2 / 25.4;
  const lad = (a, b, p, q) => LADS.length > 0 && (ladderHop(LADS, rr, a, b, p, q) || ((p.piece === null || q.piece === null) && LADS.some((m) => (m.against === p.piece || m.against === q.piece) && Math.hypot(b[0] - m.x, b[1] - m.y) - rr - LAD_R <= 1)));
  let cur = new Map([[key(s0) + (d0 ? 'D' : ''), { o: s0, c: 0, d: d0, v: false }]]);
  let prev = from, skip = 0;
  for (const pt of samples(from, path)) {
    const opts = standOptions(walk, places, pt[0], pt[1], baseMM, heightMM, o).options, nxt = new Map();
    // a sample that falls on the top of a low wall is not a standing place: skip it, the next scan from the last standing sample covers the climb over;
    // the same for the wall a ladder leans on (the ladder hop below)
    if (!opts.length) {
      if (skip < 2 && obstacleHeight(walk, places, pt[0], pt[1]) > 0) { skip++; continue; }
      if (skip < 9 && LADS.some((m) => Math.hypot(pt[0] - m.x, pt[1] - m.y) <= 2.4)) { skip++; continue; }
    }
    skip = 0;
    for (const q of opts) { const d = inDoor(walk, places, pt[0], pt[1], q); for (const { o: p, c, d: pd, v } of cur.values()) { if (!canStep(walk, p, q)) continue; const hop = ladderHop(LADS, rr, prev, pt, p, q), fs = hop ? { ok: true, vault: 0 } : fineScan(walk, places, prev, pt, p, q); if (!fs.ok) continue; const cc = c + stepCost(p, q, lad(prev, pt, p, q)) + (d && !pd ? 1 : 0) + vaultCost(fs.vault), k = key(q) + (d ? 'D' : ''), e = nxt.get(k); if (!e || cc < e.c) nxt.set(k, { o: q, c: cc, d, v: v || fs.vault > 0 }); } }
    if (!nxt.size) return { ok: false, reason: opts.length ? 'no climb link' : 'no floor', at: pt };
    cur = nxt; prev = pt;
  }
  if (skip) return { ok: false, reason: 'no floor', at: prev };
  // o.endAt = {piece,level}: the floor the base should end on (when it can be reached; otherwise the cheapest ending is used)
  const want = o.endAt; let best = null;
  if (want) for (const e of cur.values()) if (e.o.piece === want.piece && e.o.level === want.level && (!best || e.c < best.c)) best = e;
  const matched = !!best; if (!best) for (const e of cur.values()) if (!best || e.c < best.c) best = e;
  return { ok: true, extra: best.c, end: best.o, vault: best.v, matched };
}
