// One-off patch: operatives remember which floor they stand on (o.lv), set from the move/deploy validation result (v.lv).
// Run from the repository root: node tools/patch-levels.mjs   (safe: stops without writing if a snippet is not found exactly once)
import fs from 'fs';
const F = 'packages/engine/game.js', src = fs.readFileSync(F, 'utf8');
const EDITS = [
  ['o.pos={x:action.x,y:action.y};o.placed=true;', 'o.pos={x:action.x,y:action.y};if(v.lv!==undefined)o.lv=v.lv;o.placed=true;'],
  ['o.pos={x:v.end[0],y:v.end[1]};if(!(geo.distance(', 'o.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)o.lv=v.lv;if(!(geo.distance('],
  ['if(v.end){o.pos={x:v.end[0],y:v.end[1]};', 'if(v.end){o.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)o.lv=v.lv;'],
];
let out = src;
for (const [a, b] of EDITS) {
  if (out.includes(b)) { console.log('already patched:', a.slice(0, 40)); continue; }
  const n = out.split(a).length - 1;
  if (n !== 1) { console.error('snippet found ' + n + ' times, nothing written:', a); process.exit(1); }
  out = out.replace(a, () => b);
}
if (out === src) console.log('nothing to do'); else { fs.writeFileSync(F, out); console.log('game.js patched'); }
