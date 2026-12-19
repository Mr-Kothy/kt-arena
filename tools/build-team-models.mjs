// Builds textured, simplified team/terrain models for the game from OBJ + texture folders (see usage below)
// Usage: node tools/build-team-models.mjs "<folder>" [tris=3000] [texSize=512] [--pairs pairs.json] [--big-tris N] [--big-tex N]
// Pairs OBJ with textures via the Tabletop Simulator JSONs in Models/ (or --pairs), simplifies keeping UVs, shrinks textures with sips.
// Writes client/models-team-<slug>.js and a WebGL preview in local/preview-<slug>.html.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { MeshoptSimplifier } from './vendor/meshoptimizer/index.js';

// Usage: node tools/build-team-models.mjs "<folder>" [tris=3000] [texSize=512] [--pairs pairs.json] [--big-tris N] [--big-tex N]
// --pairs: obj/texture pairing from tools/pair-textures.mjs (for sets without a Tabletop Simulator JSON mapping)
// --big-*: separate budget for large source models (> 8000 triangles, e.g. Volkus buildings)
const args = process.argv.slice(2), flag = (n, d) => { const i = args.indexOf('--' + n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const discs = []; for (let i; (i = args.indexOf('--disc')) >= 0;) { discs.push(args[i + 1]); args.splice(i, 2); }
const pairsFile = flag('pairs', null), BIG_TRIS = +flag('big-tris', 0), BIG_TEX = +flag('big-tex', 0);
const teamDir = path.resolve(args[0] || '');
const TRIS = +(args[1] || 3000);
const TEX = +(args[2] || 512);
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const pairByHash = new Map();
if (!fs.existsSync(path.join(teamDir, 'Models'))) { console.error('Folder has no Models/ subfolder:', teamDir); process.exit(1); }
const hasJson = (d) => fs.existsSync(d) && fs.readdirSync(d).some((f) => f.endsWith('.json'));
const modelsRoot = [path.resolve(teamDir, '..', '..'), path.resolve(teamDir, '..')].find(hasJson) || path.resolve(teamDir, '..');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const slug = path.basename(teamDir).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const san = (u) => (u || '').replace(/[^A-Za-z0-9]/g, '');
const clean = (s) => (s || '').replace(/\[[0-9a-fA-F]{6}\]|\[-\]|\[\/?[a-z]\]/g, '').replace(/\{\d+\/\d+\}/g, '').replace(/^\s*[EC]\s+/, '').trim();

// 1) index JSONs by sanitized mesh URL
const idx = new Map();
for (const f of fs.readdirSync(modelsRoot).filter((f) => f.endsWith('.json'))) {
  const j = JSON.parse(fs.readFileSync(path.join(modelsRoot, f), 'utf8'));
  (function walk(o) {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (o.CustomMesh && o.CustomMesh.MeshURL) {
        const k = san(o.CustomMesh.MeshURL);
        if (!idx.has(k)) idx.set(k, []);
        idx.get(k).push({ name: clean(o.Nickname || ''), tex: san(o.CustomMesh.DiffuseURL), desc: (o.Description || '').split('\n')[0] });
      }
      for (const k in o) walk(o[k]);
    }
  })(j);
}

// 2) OBJ parser keeping UVs; vertices split on (position, uv)
function parseObj(txt) {
  const P = [], UV = [], map = new Map(), pos = [], uv = [], tri = [];
  for (const l of txt.split('\n')) {
    if (l.startsWith('v ')) { const p = l.trim().split(/\s+/); P.push([+p[1], +p[2], +p[3]]); }
    else if (l.startsWith('vt ')) { const p = l.trim().split(/\s+/); UV.push([+p[1], +p[2]]); }
    else if (l.startsWith('f ')) {
      const ix = l.trim().split(/\s+/).slice(1).map((t) => {
        const a = t.split('/'); let vi = parseInt(a[0]); vi = vi > 0 ? vi - 1 : P.length + vi;
        let ti = a[1] ? parseInt(a[1]) : NaN; ti = isNaN(ti) ? -1 : ti > 0 ? ti - 1 : UV.length + ti;
        const key = vi + '/' + ti; let id = map.get(key);
        if (id === undefined) { id = pos.length; map.set(key, id); pos.push(P[vi]); uv.push(ti >= 0 ? UV[ti] : [0, 0]); }
        return id;
      });
      for (let k = 1; k < ix.length - 1; k++) tri.push(ix[0], ix[k], ix[k + 1]);
    }
  }
  return { pos, uv, tri };
}

await MeshoptSimplifier.ready;
function simplify(m, target) {
  const n = m.pos.length;
  const P = new Float32Array(n * 3), A = new Float32Array(n * 2);
  m.pos.forEach((p, i) => P.set(p, i * 3)); m.uv.forEach((u, i) => A.set(u, i * 2));
  let idx0 = Uint32Array.from(m.tri), best = idx0;
  if (idx0.length / 3 > target) {
    const [out] = MeshoptSimplifier.simplifyWithAttributes(idx0, P, 3, A, 2, [4, 4], null, target * 3, 1, ['Prune']);
    best = out;
  }
  // compact
  const remap = new Map(), pos = [], uv = [], tri = [];
  for (const i of best) { let j = remap.get(i); if (j === undefined) { j = pos.length; remap.set(i, j); pos.push(m.pos[i]); uv.push(m.uv[i]); } tri.push(j); }
  return { pos, uv, tri };
}

const b64 = (typed) => Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength).toString('base64');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-tex-'));
const models = [], report = [];
if (pairsFile) for (const p of JSON.parse(fs.readFileSync(path.resolve(pairsFile), 'utf8'))) pairByHash.set(md5(fs.readFileSync(path.join(teamDir, 'Models', p.obj))), p.tex);
const seenHash = new Set();
const objs = fs.readdirSync(path.join(teamDir, 'Models')).filter((f) => f.toLowerCase().endsWith('.obj')).sort();
const texDir = path.join(teamDir, 'Textures');
for (const f of objs) {
  const key = f.slice(0, -4), info = idx.get(key) || [];
  const raw = fs.readFileSync(path.join(teamDir, 'Models', f)), hash = md5(raw);
  if (seenHash.has(hash)) { report.push([f.slice(-12), 'duplicate of an earlier file - skipped']); continue; }
  seenHash.add(hash);
  const m0 = parseObj(raw.toString('utf8'));
  const big = BIG_TRIS && m0.tri.length / 3 > 8000, tris = big ? BIG_TRIS : TRIS, texSize = big && BIG_TEX ? BIG_TEX : TEX;
  const mtl = (raw.subarray(0, 300).toString().match(/mtllib\s+(\S+)\.mtl/) || [])[1];
  if (!m0.tri.length) { report.push([f.slice(-12), 'EMPTY OBJ - skipped']); continue; }
  const texKey = pairByHash.get(hash)?.replace(/\.(jpg|png)$/, '') || (info.map((x) => x.tex).find((t) => t && (fs.existsSync(path.join(texDir, t + '.jpg')) || fs.existsSync(path.join(texDir, t + '.png')))));
  const texFile = texKey ? (fs.existsSync(path.join(texDir, texKey + '.jpg')) ? texKey + '.jpg' : texKey + '.png') : null;
  const names = [...new Set([...info.map((x) => x.name), mtl && mtl !== '3DModel_LowPoly' ? mtl : null].filter((n) => n && n !== 'Custom_Model'))];
  const mn = [0, 1, 2].map((a) => Math.min(...m0.pos.map((p) => p[a]))), mx = [0, 1, 2].map((a) => Math.max(...m0.pos.map((p) => p[a])));
  const s = simplify(m0, tris);
  // quantize positions to int16 inside the bounding box, uv to uint16
  const ext = mx.map((v, i) => v - mn[i]);
  const q = new Int16Array(s.pos.length * 3), qu = new Uint16Array(s.pos.length * 2);
  s.pos.forEach((p, i) => { for (let a = 0; a < 3; a++) q[i * 3 + a] = Math.round(((p[a] - mn[a]) / (ext[a] || 1)) * 65535 - 32768); });
  s.uv.forEach((u, i) => { qu[i * 2] = Math.round(Math.min(1, Math.max(0, u[0])) * 65535); qu[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, u[1])) * 65535); });
  const ind = s.pos.length < 65536 ? Uint16Array.from(s.tri) : null;
  if (!ind) { report.push([f.slice(-12), 'too many vertices']); continue; }
  let tex = null;
  if (texFile) {
    const out = path.join(tmp, key + '.jpg');
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '72', '-Z', String(texSize), path.join(texDir, texFile), '--out', out], { stdio: 'ignore' });
    tex = 'data:image/jpeg;base64,' + fs.readFileSync(out).toString('base64');
  }
  const low = m0.pos.filter((p) => p[1] < mn[1] + 0.04 * ext[1]);
  const baseDia = low.length ? Math.max(Math.max(...low.map((p) => p[0])) - Math.min(...low.map((p) => p[0])), Math.max(...low.map((p) => p[2])) - Math.min(...low.map((p) => p[2]))) : 0;
  models.push({ id: key.slice(-8), baseDia: +baseDia.toFixed(4), name: names[0] || null, names, bbox: { min: mn.map((x) => +x.toFixed(4)), ext: ext.map((x) => +x.toFixed(4)) }, srcTris: m0.tri.length / 3, tris: s.tri.length / 3, verts: s.pos.length, p: b64(q), uv: b64(qu), t: b64(ind), tex });
  report.push([key.slice(-8), (names[0] || '(bez jména)').padEnd(28), `${m0.tri.length / 3}->${s.tri.length / 3} tris`, texFile ? 'tex ok' : 'BEZ TEXTURY', `${Math.round((q.byteLength + qu.byteLength + ind.byteLength) * 1.34 / 1024 + (tex ? tex.length / 1024 : 0))} KB`]);
}
// procedural round tokens: --disc "<texture file suffix>|<name>|<diameter mm>|<height mm>" (flat cylinder, texture on the top face)
const UNIT_MM = 28.7;
for (const spec of discs) {
  const [suffix, name, dMm, hMm] = spec.split('|'), r = +dMm / 2 / UNIT_MM, h = +hMm / UNIT_MM, N = 48, pos = [], uv = [], tri = [];
  const texFile = fs.readdirSync(texDir).find((f) => f.replace(/\.[a-z]+$/i, '').endsWith(suffix));
  const add = (p, u) => { pos.push(p); uv.push(u); return pos.length - 1; };
  const topC = add([0, h, 0], [0.5, 0.5]), bot = add([0, 0, 0], [0.06, 0.5]), top = [], side = [], bsd = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); top.push(add([r * c, h, r * sn], [0.5 + 0.495 * c, 0.5 + 0.495 * sn])); side.push(add([r * c, h, r * sn], [0.06, 0.5])); bsd.push(add([r * c, 0, r * sn], [0.06, 0.5])); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri.push(topC, top[j], top[i]); tri.push(side[i], side[j], bsd[j]); tri.push(side[i], bsd[j], bsd[i]); tri.push(bot, bsd[i], bsd[j]); }
  const ex = [2 * r, h, 2 * r], mn = [-r, 0, -r], q = new Int16Array(pos.length * 3), qu = new Uint16Array(pos.length * 2);
  pos.forEach((p, i) => { for (let a = 0; a < 3; a++) q[i * 3 + a] = Math.round(((p[a] - mn[a]) / (ex[a] || 1)) * 65535 - 32768); });
  uv.forEach((u, i) => { qu[i * 2] = Math.round(Math.min(1, Math.max(0, u[0])) * 65535); qu[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, u[1])) * 65535); });
  let tex = null;
  if (texFile) { const out = path.join(tmp, 'disc-' + name + '.jpg'); execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', path.join(texDir, texFile), '--out', out], { stdio: 'ignore' }); tex = 'data:image/jpeg;base64,' + fs.readFileSync(out).toString('base64'); }
  models.push({ id: 'disc-' + name, baseDia: +(2 * r).toFixed(4), name, names: [name], bbox: { min: mn.map((x) => +x.toFixed(4)), ext: ex.map((x) => +x.toFixed(4)) }, srcTris: tri.length / 3, tris: tri.length / 3, verts: pos.length, p: b64(q), uv: b64(qu), t: b64(Uint16Array.from(tri)), tex });
  report.push(['disc-' + name, name.padEnd(28), tri.length / 3 + ' tris', tex ? 'tex ok' : 'BEZ TEXTURY', '']);
}
fs.rmSync(tmp, { recursive: true, force: true });
const js = `/* generated by tools/build-team-models.mjs from ${path.basename(teamDir)} */\n(window.TEAM_MODELS=window.TEAM_MODELS||{})[${JSON.stringify(slug)}]=${JSON.stringify(models)};\n`;
const outFile = path.join(root, 'client', `models-team-${slug}.js`);
fs.writeFileSync(outFile, js);
console.log(report.map((r) => r.join('  ')).join('\n'));
console.log(`\nwritten ${outFile}  ${(js.length / 1048576).toFixed(2)} MB, ${models.length} models`);

// 3) local WebGL preview
fs.mkdirSync(path.join(root, 'local'), { recursive: true });
const prev = fs.readFileSync(new URL('./preview-template.html', import.meta.url), 'utf8').replace('/*DATA*/', js);
const pf = path.join(root, 'local', `preview-${slug}.html`);
fs.writeFileSync(pf, prev);
console.log('preview:', pf);
