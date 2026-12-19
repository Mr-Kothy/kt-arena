// node tools/build-walkmasks.mjs  ->  content/kt3/killzones/volkus-walk.js
// Base-independent walkable-floor data per terrain piece. Per level: one byte per cell (255 = no floor, else headroom in mm, capped at 254).
// The engine decides at runtime whether a given base size fits (see packages/engine/walkmask.js).
// Optional: content/kt3/killzones/volkus-doors.json (from local/terrain-doors.html) marks door cells per level: they become floor (254) and get a door flag.
// 'ob' (per piece): height in mm of low obstacles (wall tops up to 3 inches) on cells that have no ground floor: the engine lets a base climb over them.
import fs from 'fs'; globalThis.window = {}; (0, eval)(fs.readFileSync('client/terrain-walk.js', 'utf8')); const TW = window.TW; (0, eval)(fs.readFileSync('client/models-team-volkus.js', 'utf8'));
const kz = (await import('../content/kt3/killzones/volkus.js')).default, M = window.TEAM_MODELS.volkus, cm = 2.54, MM = 25.4, cs = 0.08;
const DOORS_FILE = 'content/kt3/killzones/volkus-doors.json', DOORS = fs.existsSync(DOORS_FILE) ? JSON.parse(fs.readFileSync(DOORS_FILE, 'utf8')) : null;
const MAP = { 'stronghold-a': 'BCDFC344', 'stronghold-b': '4E6F5ACB', 'large-ruin-1': '72A20EFD', 'large-ruin-2': '1FB6DD27', 'small-ruin-1': '6092B9D8', 'small-ruin-2': '96ABDBBD' };
// yaw per piece: A-D hand-aligned; E and F are 0 (orientation confirmed in volkus-models.json: y = 0), the automatic angle gave -22.75 / 15 and misplaced the walls
const YAW = { 'stronghold-a': -2.2, 'stronghold-b': -0.5, 'large-ruin-1': -0.5, 'large-ruin-2': -0.5, 'small-ruin-1': 0, 'small-ruin-2': 0 };
function autoYaw(m) { const mesh = TW.decode(m); let best = 0, ba = 1e9; for (let d = -25; d <= 25; d += .25) { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let i = 0; i < mesh.pos.length; i += 3) { const x = mesh.pos[i] * c + mesh.pos[i + 2] * s, z = -mesh.pos[i] * s + mesh.pos[i + 2] * c; a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, z); b1 = Math.max(b1, z); } const ar = (a1 - a0) * (b1 - b0); if (ar < ba) { ba = ar; best = d; } } return best; }
const out = { version: 1, cellCm: +(cs * cm).toFixed(4), pieces: {} };
for (const f of kz.features) {
  const id = MAP[f.id]; if (!id) continue; const m = M.find((x) => x.id === id), yaw = YAW[f.id] ?? autoYaw(m);
  const me = TW.decode(m, null, { wCm: f.footprintCm[0], hCm: f.footprintCm[1], htCm: f.heightCm, yaw }), g = TW.grid(me, cs);
  const w = TW.walk(g, { heightMM: 0, tolMM: 3, stepMM: 6, baseMM: 0, slopeDeg: 30, ceilingMM: 0 }), tol = w.tol + .01;
  // levels = peaks of the floor-height histogram (1 mm bins), so ramps/debris do not chain different floors together
  const bins = new Map(); for (let i = 0; i < g.nx * g.nz; i++) for (const y of w.valid[i]) { const b = Math.round(y * MM); bins.set(b, (bins.get(b) || 0) + 1); }
  const mass = (b) => { let t = 0; for (let d = -6; d <= 6; d++) t += bins.get(b + d) || 0; return t; }, lv = [], cand = [...bins.keys()].sort((a, b) => mass(b) - mass(a));
  for (const b of cand) { if (mass(b) * cs * cs * cm * cm < 12) break; if (lv.some((l) => Math.abs(l.b - b) <= 9)) continue; lv.push({ b, y: b / MM, m: mass(b) * cs * cs * cm * cm }); } lv.sort((a, b) => a.b - b.b);
  // headroom per floor cell (mm): rerun with a very tall requirement to learn the actual clearance
  const levels = lv.map((l) => ({ yIn: l.y, cells: new Uint8Array(g.nx * g.nz).fill(255) }));
  const clear = (h, y) => { for (const q of h) if (q.ny < -0.2 && q.y > y + 0.03) return q.y - y; return Infinity; };
  for (let i = 0; i < g.nx * g.nz; i++) for (const y of w.valid[i]) { let k = -1, bd = 1e9; levels.forEach((L, n) => { const d = Math.abs(L.yIn - y); if (d <= tol && d < bd) { bd = d; k = n; } }); if (k < 0) continue; const c = y <= 0.02 ? (() => { for (const q of g.cells[i]) if (q.y > 0.02) return q.ny < -0.2 ? q.y : 0; return Infinity; })() : clear(g.cells[i], y); levels[k].cells[i] = Math.min(254, Math.round(c * MM)); }
  // doors painted in local/terrain-doors.html: floor (254 mm headroom) plus a door flag, per level only
  const dj = DOORS && DOORS.pieces && DOORS.pieces[f.id];
  if (dj) for (const [k, d] of Object.entries(dj.levels || {})) {
    const L = levels[+k];
    if (!L || Math.abs(L.yIn * cm - d.yCm) > 0.6 || dj.nx !== g.nx || dj.nz !== g.nz) { console.warn('doors skipped (level or grid changed):', f.id, 'level', k); continue; }
    L.door = new Uint8Array(g.nx * g.nz); for (const i of d.cells) { L.cells[i] = 254; L.door[i] = 1; } console.log('doors', f.id, 'level', k, d.cells.length, 'cells');
  }
  // low obstacles on the ground level: a cell without ground floor whose highest upward-facing surface is at most 3 inches above the table (wall tops)
  const g0 = levels.findIndex((L) => L.yIn * cm < 1.5); let ob = null, obN = 0, obTall = 0, hs = [];
  if (g0 >= 0) {
    ob = new Uint8Array(g.nx * g.nz);
    for (let i = 0; i < g.nx * g.nz; i++) {
      if (levels[g0].cells[i] !== 255) continue;
      let top = 0; for (const q of g.cells[i]) if (q.ny > 0.1 && q.y > top) top = q.y;
      const mm = top * MM; if (mm > 3 && mm <= 78) { ob[i] = Math.max(1, Math.min(254, Math.round(mm))); obN++; hs.push(mm); } else if (mm > 78) obTall++;
    }
  }
  // climb links: B reachable from A when a cell of B lies within 1" of a cell of A and rises <= 3"
  const links = [], rr = Math.ceil(1 / cs);
  levels.forEach((A, a) => levels.forEach((B, b) => { if (a === b || B.yIn - A.yIn > 3.4) return; let ok = false;
    for (let i = 0; i < g.nx * g.nz && !ok; i++) { if (A.cells[i] === 255) continue; const x = i % g.nx, z = (i / g.nx) | 0; for (let dz = -rr; dz <= rr && !ok; dz++) for (let dx = -rr; dx <= rr && !ok; dx++) { if (Math.hypot(dx, dz) * cs > 1) continue; const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= g.nx || Z >= g.nz) continue; if (B.cells[Z * g.nx + X] !== 255) ok = true; } }
    if (ok) links.push({ from: a, to: b, dyCm: +((B.yIn - A.yIn) * cm).toFixed(2) }); }));
  out.pieces[f.id] = { model: id, yaw, footprintCm: f.footprintCm, heightCm: f.heightCm, nx: g.nx, nz: g.nz, scaleMmPerUnit: me.info.sc.map((v) => +(v * MM).toFixed(2)), levels: levels.map((L) => ({ yCm: +(L.yIn * cm).toFixed(2), cells: Buffer.from(L.cells).toString('base64'), ...(L.door ? { door: Buffer.from(L.door).toString('base64') } : {}) })), ...(obN ? { ob: Buffer.from(ob).toString('base64') } : {}), links };
  hs.sort((a, b) => a - b);
  console.log(f.id.padEnd(14), 'yaw', yaw, 'grid', g.nx + 'x' + g.nz, 'levels', levels.map((L) => (L.yIn * cm).toFixed(1)).join(', '), 'links', links.map((l) => `${l.from}->${l.to}`).join(' '), '| low obstacles', obN, 'cells' + (obN ? ' (' + hs[0].toFixed(0) + '-' + hs[hs.length - 1].toFixed(0) + ' mm, median ' + hs[hs.length >> 1].toFixed(0) + ')' : ''), '| too tall to climb', obTall, 'cells');
}
fs.writeFileSync('content/kt3/killzones/volkus-walk.js', '// generated by tools/build-walkmasks.mjs - do not edit\nexport default ' + JSON.stringify(out) + ';\n');
console.log('written', (fs.statSync('content/kt3/killzones/volkus-walk.js').size / 1024).toFixed(0) + ' KB');
