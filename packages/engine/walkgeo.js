// Bridge between board coordinates (inches, layout placements) and the walkable-floor data of terrain pieces (walkmask.js).
// Piece frame: x,z in cm from the minimum corner of the fitted model footprint, as in client/model-fit.js. Pieces whose model is turned a
// quarter (odd, e.g. stronghold A and large ruin D: grid 14 x 19 for a 19 x 14 footprint) map model x -> board +y side and model z -> board -x side.
// Pieces without walk data (rubble, fire steps) are ignored here and stay 2D footprints in the engine.
import { canStand, canClimb, doorAt, cellAt, obstacleAt } from './walkmask.js';
const CM = 2.54, GROUND_CM = 1.5;
const rot = (pl) => { const a = (pl.rot || 0) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
// pl: {x,y,rot,wCm,hCm,odd}; wCm,hCm = footprint on the board (rot 0). Returns [X,Z] in the piece frame (cm).
export function toPieceCm(pl, x, y) {
  const [c, s] = rot(pl), dx = x - pl.x, dy = y - pl.y, lx = (dx * c + dy * s) * CM, lz = (-dx * s + dy * c) * CM;
  return pl.odd ? [lz + pl.hCm / 2, pl.wCm / 2 - lx] : [lx + pl.wCm / 2, lz + pl.hCm / 2];
}
export function fromPieceCm(pl, X, Z) {
  const [c, s] = rot(pl), lx = pl.odd ? pl.wCm / 2 - Z : X - pl.wCm / 2, lz = pl.odd ? X - pl.hCm / 2 : Z - pl.hCm / 2, ix = lx / CM, iz = lz / CM;
  return [pl.x + ix * c - iz * s, pl.y + ix * s + iz * c];
}
// A piece is odd when its grid is turned against the footprint (grid width matches the footprint height). Squares are never odd.
export const isOdd = (walk, p) => { const gw = p.nx * walk.cellCm; return Math.abs(gw - p.footprintCm[1]) < Math.abs(gw - p.footprintCm[0]) - 1e-6; };
// layout: array of {id,x,y,rot}; keeps only pieces that can be entered (walk data with at least two levels: ground + a floor) or climbed over
// (a mask of low obstacles 'ob', e.g. the walls of the small ruins). Other pieces with only the ground level stay solid blocks. Size comes from the walk data unless the placement overrides it.
export const walkPlacements = (walk, layout) => layout.filter((p) => walk.pieces[p.id] && (walk.pieces[p.id].levels.length > 1 || walk.pieces[p.id].ob)).map((p) => ({ id: p.id, x: p.x, y: p.y, rot: p.rot || 0, wCm: p.wCm ?? walk.pieces[p.id].footprintCm[0], hCm: p.hCm ?? walk.pieces[p.id].footprintCm[1], odd: isOdd(walk, walk.pieces[p.id]) }));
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
// Cheap test: does the centre of the base lie on a floor cell of option o at (x,y)? (no base-size test). Table = level 0 of every piece.
export function floorAt(walk, places, x, y, o) {
  for (const pl of places) {
    if (o.piece !== null && o.piece !== pl.id) continue;
    const p = walk.pieces[pl.id], [X, Z] = toPieceCm(pl, x, y), ix = Math.floor(X / walk.cellCm), iz = Math.floor(Z / walk.cellCm);
    if (ix < 0 || iz < 0 || ix >= p.nx || iz >= p.nz) { if (o.piece !== null) return false; continue; }
    if (cellAt(walk, pl.id, o.piece === null ? 0 : o.level, ix, iz) === 255) return false;
  }
  return true;
}
// Low obstacle (climbable wall top) at a board point whose ground floor is missing: height in mm, or -1 when it cannot be climbed.
export const VAULT_MAX_MM = 78; // climbing reaches 3 inches vertically (with the model tolerance)
export function obstacleHeight(walk, places, x, y) {
  let h = 0;
  for (const pl of places) {
    const p = walk.pieces[pl.id], [X, Z] = toPieceCm(pl, x, y), ix = Math.floor(X / walk.cellCm), iz = Math.floor(Z / walk.cellCm);
    if (ix < 0 || iz < 0 || ix >= p.nx || iz >= p.nz || cellAt(walk, pl.id, 0, ix, iz) !== 255) continue;
    const o = obstacleAt(walk, pl.id, ix, iz); if (!o || o > VAULT_MAX_MM) return -1; h = Math.max(h, o);
  }
  return h > 0 ? h : -1;
}
// Between two sample points the centre must stay on a floor cell (of either option) every FINE inches, so thin walls cannot be hopped over.
// Exceptions: between two ground positions the centre may cross low obstacles (walls up to 3 inches high): a climb over and down again (vault, costs extra);
// and (build 137) between the table and an upper floor of a piece (a climb straight up the wall, or down) the centre may cross cells of a low obstacle too: the wall is the surface that is climbed, the vertical distance is paid by the step (stepCost),
// so there is no vault cost on top. A tall wall (no obstacle there) still stops it.
// Returns { ok, vault } where vault is the highest obstacle crossed in mm (0 = none; always 0 for the climb between the table and an upper floor).
export function fineScan(walk, places, a, b, p, q, fine = 0.04) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / fine), ground = p.piece === null && q.piece === null, climb = (p.piece === null) !== (q.piece === null); let vault = 0;
  for (let i = 1; i < n; i++) {
    const m = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n];
    if (floorAt(walk, places, m[0], m[1], p) || floorAt(walk, places, m[0], m[1], q)) continue;
    if (!ground && !climb) return { ok: false, vault: 0 };
    const h = obstacleHeight(walk, places, m[0], m[1]); if (h < 0) return { ok: false, vault: 0 }; if (ground) vault = Math.max(vault, h);
  }
  return { ok: true, vault };
}
export const fineOk = (walk, places, a, b, p, q, fine = 0.04) => fineScan(walk, places, a, b, p, q, fine).ok;
// Is the point a door cell of the floor the base stands on (option o)? The table counts as the ground level of every piece.
export function inDoor(walk, places, x, y, o) {
  for (const pl of places) { if (o.piece !== null && o.piece !== pl.id) continue; const [X, Z] = toPieceCm(pl, x, y); if (doorAt(walk, pl.id, o.piece === null ? 0 : o.level, X, Z)) return true; }
  return false;
}
// Can a base step from one standing option to the next? Same surface, or a climb/drop link of the piece (directional; the table counts as level 0).
export function canStep(walk, a, b) {
  if (a.piece === b.piece && a.level === b.level) return true;
  if (a.piece === b.piece) return a.piece !== null && canClimb(walk, a.piece, a.level, b.level);
  if (a.piece === null) return canClimb(walk, b.piece, 0, b.level);
  if (b.piece === null) return canClimb(walk, a.piece, a.level, 0);
  return false;
}
