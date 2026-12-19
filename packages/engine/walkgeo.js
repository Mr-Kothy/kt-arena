// Bridge between board coordinates (inches, layout placements) and the walkable-floor data of terrain pieces (walkmask.js).
// Piece frame: x,z in cm from the minimum corner of the fitted footprint (same mapping as client/model-fit.js: centre of the footprint,
// rotated by placement.rot). Pieces without walk data (rubble, fire steps) are ignored here and stay 2D footprints in the engine.
import { canStand, canClimb } from './walkmask.js';
const CM = 2.54, GROUND_CM = 1.5;
const rot = (pl) => { const a = (pl.rot || 0) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
export function toPieceCm(pl, x, y) { const [c, s] = rot(pl), dx = x - pl.x, dy = y - pl.y; return [(dx * c + dy * s) * CM + pl.wCm / 2, (-dx * s + dy * c) * CM + pl.hCm / 2]; }
export function fromPieceCm(pl, X, Z) { const [c, s] = rot(pl), lx = (X - pl.wCm / 2) / CM, lz = (Z - pl.hCm / 2) / CM; return [pl.x + lx * c - lz * s, pl.y + lx * s + lz * c]; }
// layout: array of {id,x,y,rot}; keeps only pieces that have walk data. Size comes from the walk data unless the placement overrides it.
export const walkPlacements = (walk, layout) => layout.filter((p) => walk.pieces[p.id]).map((p) => ({ id: p.id, x: p.x, y: p.y, rot: p.rot || 0, wCm: p.wCm ?? walk.pieces[p.id].footprintCm[0], hCm: p.hCm ?? walk.pieces[p.id].footprintCm[1] }));
// Where can the centre of a base stand at board point (x,y) inches? Ground counts only when every piece near the point has ground there.
// Returns { onPiece, options:[{piece,level,yCm}] }, piece === null means the table.
export function standOptions(walk, places, x, y, baseMM, heightMM = 0, o = {}) {
  const r = baseMM / 2 / 10, cs = walk.cellCm, upper = []; let near = false, ground = true;
  for (const pl of places) {
    const p = walk.pieces[pl.id], [X, Z] = toPieceCm(pl, x, y);
    if (X < -r || Z < -r || X > p.nx * cs + r || Z > p.nz * cs + r) continue;
    near = true;
    p.levels.forEach((L, k) => { const ok = canStand(walk, pl.id, k, X, Z, baseMM, heightMM, o); if (L.yCm < GROUND_CM) { if (!ok) ground = false; } else if (ok) upper.push({ piece: pl.id, level: k, yCm: L.yCm }); });
  }
  const options = ground ? [{ piece: null, level: 0, yCm: 0 }, ...upper] : upper;
  return { onPiece: near, options };
}
// Can a base move from one standing option to another (same surface, or a climb link on the same piece, or table to the ground level of a piece)?
export function canStep(walk, a, b) {
  if (a.piece === b.piece) return a.piece === null || a.level === b.level || canClimb(walk, a.piece, a.level, b.level) || canClimb(walk, a.piece, b.level, a.level);
  return false;
}
