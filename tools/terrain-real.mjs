// Real-scale walkability of Volkus pieces: node tools/terrain-real.mjs [heightMM] [baseMM] [tolMM]
// Per-axis scale comes from measured footprints (content/kt3/killzones/volkus.js), same as the in-game fit.
import fs from 'fs'; globalThis.window = {}; (0, eval)(fs.readFileSync('client/terrain-walk.js', 'utf8')); const TW = window.TW; (0, eval)(fs.readFileSync('client/models-team-volkus.js', 'utf8'));
const kz = (await import('../content/kt3/killzones/volkus.js')).default, M = window.TEAM_MODELS.volkus;
const MAP = { 'stronghold-a': 'BCDFC344', 'stronghold-b': '4E6F5ACB', 'large-ruin-1': '72A20EFD', 'large-ruin-2': '1FB6DD27', 'small-ruin-1': '6092B9D8', 'small-ruin-2': '96ABDBBD' };
const H = +process.argv[2] || 40, B = +process.argv[3] || 32, T = +process.argv[4] || 3, cm = 2.54;
for (const f of kz.features) {
  const id = MAP[f.id]; if (!id) continue; const m = M.find((x) => x.id === id), [e0, e1, e2] = m.bbox.ext, [w, d] = f.footprintCm;
  const odd = Math.abs(e0 / e2 / (w / d) - 1) > Math.abs(e2 / e0 / (w / d) - 1);
  const sc = [(odd ? d : w) / cm / e0, f.heightCm / cm / e1, (odd ? w : d) / cm / e2]; // inches per model unit, per axis
  const mm = sc.map((v) => +(v * cm * 10).toFixed(1)), g = TW.grid(TW.decode(m, sc), 0.08), wk = TW.walk(g, { heightMM: H, tolMM: T, stepMM: 6, baseMM: B, slopeDeg: 30 }), lv = TW.levels(g, wk);
  console.log(f.id.padEnd(14), 'mm/unit x,y,z =', mm.join(', '), odd ? '(rot90)' : '', '\n   floors (cm above ground, area cm2):', lv.map((l) => `${(l.y * cm).toFixed(1)} (${(l.area * cm * cm).toFixed(0)})`).join('  ') || '-');
}
