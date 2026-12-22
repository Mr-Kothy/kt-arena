// Geometry with walkable floors: pieces that have walk data (walkgeo.js) stop being solid blocks. Everything else (visibility, cover,
// enemies, control range) is still the 2D geometry of geo2d.js. Operatives remember their floor in o.lv = {piece,level} (null = table);
// validateMove / validateDeploy return the end floor as v.lv (game.js stores it).
// Build 180: with voxel data (vis) the COVER and OBSCURED test is also done in 3D for those pieces (createCover3 of walkvis.js, passed to geo2d.js as opts.cover3): a stronghold is no longer one solid block for cover.
import { createGeo } from './geo2d.js';
import { walkPlacements, standOptions } from './walkgeo.js';
import { routeWalk } from './walkmove.js';
import { createVis, createCover3 } from './walkvis.js';
const MM = 25.4;
// vis (optional): voxel data of the pieces (walkvis.js). With it, visibility between operatives is a 3D line of sight: from the head of the
// active operative to points of the target (centre and ring of its body at several heights, never the base), through the pieces' surfaces.
// The head is the eye point of the model (a.eye = {x,y,h} in inches: offset from the centre of the base and the height above the floor, set by the client from the calibration of the model);
// without it the centre of the base at the height of the model is used.
export function createWalkGeo(terrain, opts, walk, layout, vis) {
  const places = walkPlacements(walk, layout), ids = new Set(places.map((p) => p.id)), vv = vis && vis.pieces ? createVis(vis, places) : null;
  const floorIn = (a) => { const lv = a.lv, L = lv && walk.pieces[lv.piece] && walk.pieces[lv.piece].levels[lv.level]; return L ? L.yCm / 2.54 : 0; };
  const heightIn = (a) => (a.heightMm > 0 ? a.heightMm : a.baseMm <= 25 ? 28 : a.baseMm <= 28 ? 30 : a.baseMm <= 32 ? 33 : a.baseMm <= 40 ? 45 : a.baseMm <= 50 ? 55 : 90) / MM;
  const eyeOf = (a) => (a.eye && Number.isFinite(a.eye.h) ? a.eye : null);
  const vis3d = (a, b, blocked2) => {
    const A = { c: [a.pos.x, a.pos.y], r: a.baseMm / 2 / MM }, B = { c: [b.pos.x, b.pos.y], r: b.baseMm / 2 / MM }, E = eyeOf(a), ec = [A.c[0] + (E ? E.x : 0), A.c[1] + (E ? E.y : 0)];
    const from = [ec[0], ec[1], floorIn(a) + (E ? E.h : heightIn(a))], zb = floorIn(b), hb = heightIn(b), pts = [];
    for (const f of [1, 0.75, 0.5, 0.25]) pts.push([B.c[0], B.c[1], zb + hb * f]);
    for (const f of [1, 0.5]) for (let k = 0; k < 8; k++) { const g = k * Math.PI / 4; pts.push([B.c[0] + B.r * 0.75 * Math.cos(g), B.c[1] + B.r * 0.75 * Math.sin(g), zb + hb * f]); }
    for (const q of pts) if (!blocked2(ec, [q[0], q[1]]) && !vv.blocked(from, q, A, B)) return true;
    return false;
  };
  const cover3 = vv ? createCover3(vv, terrain, { floorIn, heightIn, eyeOf }) : null;
  const geo = createGeo(terrain.map((t) => (ids.has(t.id) ? { ...t, standable: true, ...(vv && vis.pieces[t.id] ? { v3: true } : {}) } : t)), vv ? { ...opts, vis3d, cover3 } : opts);
  const floor = (lv) => (lv ? { piece: lv.piece, level: lv.level, yCm: walk.pieces[lv.piece].levels[lv.level].yCm } : { piece: null, level: 0, yCm: 0 });
  const startOf = (a) => {
    if (a.lv !== undefined) return floor(a.lv);
    const o = standOptions(walk, places, a.pos.x, a.pos.y, a.baseMm, a.heightMm || 0).options; return o.find((q) => q.piece === null) || o[0] || floor(null);
  };
  let want = null; // floor the player picked for the end of the move ({piece,level}); null = cheapest
  const lvOf = (f) => (f.piece ? { piece: f.piece, level: f.level } : null);
  const validateMove = (s, id, kind, path, mo = {}) => {
    const base = geo.validateMove(s, id, kind, path, mo); if (!base.ok) return base;
    const a = s.operatives[id], st = startOf(a), r = routeWalk(walk, places, [a.pos.x, a.pos.y], path, st, a.baseMm, a.heightMm || 0, { endAt: want, ladders: ((s.eq && s.eq.markers) || []).filter((m) => m.type === 'ladder') });
    if (!r.ok) return { ok: false, reason: 'no floor: ' + r.reason };
    if (kind === 'dash' && (r.vault || r.end.piece !== st.piece || r.end.level !== st.level)) return { ok: false, reason: 'dash cannot climb' };
    const inj = a.wounds < a.maxWounds / 2, mv = inj ? Math.max(4, a.move - 2) : a.move;
    let lim = kind === 'dash' ? 3 : kind === 'charge' ? mv + 2 : mv; if (mo.counteract) lim = Math.min(lim, 2); if (mo.cap) lim = Math.min(lim, mo.cap);
    const cost = base.cost + r.extra; if (cost > lim) return { ok: false, reason: 'too far: ' + cost + ' > ' + lim, cost };
    return { ...base, cost, lv: lvOf(r.end) };
  };
  const validateDeploy = (s, id, x, y) => {
    const base = geo.validateDeploy(s, id, x, y); if (!base.ok) return base;
    const a = s.operatives[id], o = standOptions(walk, places, x, y, a.baseMm, a.heightMm || 0).options;
    return o.some((q) => q.piece === null) ? { ...base, lv: null } : { ok: false, reason: 'blocked by terrain' };
  };
  return { ...geo, validateMove, validateDeploy, walk, places, startFloor: startOf, setWant: (w) => { want = w || null; } };
}
