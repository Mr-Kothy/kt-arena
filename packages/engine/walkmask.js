// Walkable-floor lookup for terrain pieces (data from tools/build-walkmasks.mjs). Base-independent: the base size is checked here.
// Piece frame: x,z in cm from the minimum corner of the fitted model footprint; levels are the floors of the piece (index into piece.levels).
const cache = new WeakMap();
const b64 = (s) => (typeof Buffer !== 'undefined' ? Uint8Array.from(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
function cellsOf(piece, k) { let c = cache.get(piece); if (!c) cache.set(piece, c = []); if (!c[k]) c[k] = b64(piece.levels[k].cells); return c[k]; }
// Can the centre of a base of baseMM stand at (xCm,zCm) on level k? At least (1 - overhang) of the base area must rest on floor
// (default overhang 0.5, tuned against hand-painted masks). Bases up to 50 mm may go under Ceiling terrain whatever the figure's height;
// bigger ones need the figure to fit (heightMM minus tolMM).
export function canStand(data, pieceId, k, xCm, zCm, baseMM, heightMM = 0, o = {}) {
  const p = data.pieces[pieceId]; if (!p || !p.levels[k]) return false;
  const cells = cellsOf(p, k), cs = data.cellCm, need = 1 - (o.overhang ?? 0.5), rFull = baseMM / 2 / 10, tol = o.tolMM ?? 3;
  const ground = p.levels[k].yCm < 1.5, cx = xCm / cs, cz = zCm / cs, rc = Math.ceil(rFull / cs);
  const ix = Math.floor(cx), iz = Math.floor(cz);
  if (ix < 0 || iz < 0 || ix >= p.nx || iz >= p.nz) { if (!ground) return false; } else if (cells[iz * p.nx + ix] === 255) return false; // the centre itself must be on a floor
  let n = 0, tot = 0;
  for (let dz = -rc; dz <= rc; dz++) for (let dx = -rc; dx <= rc; dx++) {
    const X = Math.floor(cx) + dx, Z = Math.floor(cz) + dz;
    if (Math.hypot(X + 0.5 - cx, Z + 0.5 - cz) * cs > rFull) continue;
    tot++;
    if (X < 0 || Z < 0 || X >= p.nx || Z >= p.nz) { if (ground) n++; continue; }
    const v = cells[Z * p.nx + X];
    if (v === 255) continue;
    if (baseMM > 50 && v < heightMM - tol) return false;
    n++;
  }
  return tot > 0 && n / tot >= need;
}
// Raw cell value of level k (255 = no floor), 255 outside the grid.
export function cellAt(data, pieceId, k, ix, iz) { const p = data.pieces[pieceId]; if (!p || !p.levels[k] || ix < 0 || iz < 0 || ix >= p.nx || iz >= p.nz) return 255; return cellsOf(p, k)[iz * p.nx + ix]; }
const dcache = new WeakMap();
// Is (xCm,zCm) a door cell of level k? Doors are painted per level (local/terrain-doors.html) and stored as an optional 'door' mask.
export function doorAt(data, pieceId, k, xCm, zCm) {
  const p = data.pieces[pieceId], L = p && p.levels[k]; if (!L || !L.door) return false;
  let c = dcache.get(L); if (!c) dcache.set(L, c = b64(L.door));
  const ix = Math.floor(xCm / data.cellCm), iz = Math.floor(zCm / data.cellCm);
  return ix >= 0 && iz >= 0 && ix < p.nx && iz < p.nz && c[iz * p.nx + ix] === 1;
}
// Can an operative climb from level a to level b of the same piece (within 1" horizontally and 3" vertically, with the model tolerance)?
export const canClimb = (data, pieceId, a, b) => !!data.pieces[pieceId]?.links.some((l) => l.from === a && l.to === b);
export const levelsOf = (data, pieceId) => (data.pieces[pieceId]?.levels || []).map((l, i) => ({ index: i, yCm: l.yCm }));
const ocache = new WeakMap();
// Height in mm (above the table) of the low obstacle (e.g. the top of a wall) in cell (ix,iz) of the ground level; 0 = none or too high to climb.
// Optional per-piece mask 'ob' (tools/build-walkmasks.mjs): only cells without a ground floor can carry one.
export function obstacleAt(data, pieceId, ix, iz) {
  const p = data.pieces[pieceId]; if (!p || !p.ob || ix < 0 || iz < 0 || ix >= p.nx || iz >= p.nz) return 0;
  let c = ocache.get(p); if (!c) ocache.set(p, c = b64(p.ob));
  return c[iz * p.nx + ix];
}
