// node tools/terrain-report.mjs [heightMM] [baseMM] [tolMM] -> floors per Volkus piece + PPM preview in local/walk/
import fs from 'fs'; globalThis.window = {}; (0, eval)(fs.readFileSync('client/terrain-walk.js', 'utf8')); const TW = window.TW; (0, eval)(fs.readFileSync('client/models-team-volkus.js', 'utf8'));
const H = +process.argv[2] || 40, B = +process.argv[3] || 32, T = +process.argv[4] || 3, cs = 0.08;
fs.mkdirSync('local/walk', { recursive: true });
for (const m of window.TEAM_MODELS.volkus) {
  const g = TW.grid(TW.decode(m), cs), w = TW.walk(g, { heightMM: H, tolMM: T, stepMM: +process.argv[5] || T, baseMM: B, slopeDeg: 30 }), lv = TW.levels(g, w);
  console.log(m.id, m.name || '', 'ext', m.bbox.ext.join('x'), 'levels:', lv.map((l) => `${l.y}" (${l.area} sq")`).join(', ') || '-');
  // preview: grey = highest surface, green shades = valid floors by height
  const { nx, nz } = g, buf = Buffer.alloc(nx * nz * 3);
  for (let i = 0; i < nx * nz; i++) {
    const h = g.cells[i], top = h.length ? h[h.length - 1].y : 0, v = w.valid[i];
    let c = [20 + (top / m.bbox.ext[1]) * 90, 20 + (top / m.bbox.ext[1]) * 90, 25 + (top / m.bbox.ext[1]) * 90];
    if (v.length) { const t = v[v.length - 1] / m.bbox.ext[1]; c = [40, 120 + t * 130, 60]; }
    buf.set(c.map(Math.round), i * 3);
  }
  const S = 6, big = Buffer.alloc(nx * S * nz * S * 3); for (let y = 0; y < nz * S; y++) for (let x = 0; x < nx * S; x++) buf.copy(big, (y * nx * S + x) * 3, ((y / S | 0) * nx + (x / S | 0)) * 3, ((y / S | 0) * nx + (x / S | 0)) * 3 + 3);
  fs.writeFileSync(`local/walk/${m.id}.ppm`, Buffer.concat([Buffer.from(`P6\n${nx * S} ${nz * S}\n255\n`), big]));
}
