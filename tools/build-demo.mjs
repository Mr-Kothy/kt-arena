import fs from'node:fs';
const R=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const strip=s=>s.split('\n').filter(l=>!l.startsWith('import')).map(l=>l.replace('export const ','const ').replace('export function ','function ')).join('\n');
const iife=(n,s)=>`const ${n}=(()=>{\n${strip(s).replace('export default','const __D=')}\nreturn __D;})();`;
const eng=['rng','dice','geo2d','terrain','mission','joint','game','npo'].map(f=>strip(R('packages/engine/'+f+'.js'))).join('\n');
const cont=strip(R('content/kt3/lib.js'))+'\n'+iife('SANCT',R('content/kt3/teams/sanctifiers.js'))+'\n'+iife('CANOP',R('content/kt3/teams/canoptek-circle.js'))+'\n'+iife('VOLKUS',R('content/kt3/killzones/volkus.js'));
const css="body{font-family:system-ui,sans-serif;margin:0;background:#1b1b17;color:#ddd}#wrap{display:flex;flex-wrap:wrap;gap:8px;padding:8px}canvas{max-width:100%;height:auto;border:1px solid #555}#side{flex:1;min-width:300px;max-width:520px}#panel button{display:block;margin:2px 0;padding:6px 8px;width:100%;text-align:left;background:#33332b;color:#eee;border:1px solid #555;border-radius:4px;font-size:13px}#panel .ok{background:#2d5a36}.h{margin-top:8px;font-weight:bold;color:#e8c34a}.err{color:#ff7a7a}#log{white-space:pre-wrap;font:12px monospace;background:#111;padding:6px;height:200px;overflow:auto;margin-top:8px}#note{font-size:12px;color:#aaa;padding:0 8px}canvas{touch-action:none;cursor:grab}#ctl button{padding:3px 10px;margin-right:4px}";
const note="<div id=\"note\">KT Arena \u2013 3D technick\u00e1 uk\u00e1zka. Ter\u00e9n a jeho v\u00fd\u0161ky jsou ilustra\u010dn\u00ed, ne skute\u010dn\u00fd layout Volkusu. \u017dlut\u00ed = Sanctifiers (A), zelen\u00ed = Canoptek Circle (B), \u010derven\u00fd krou\u017eek = Engage. T\u00e1hnut\u00edm ot\u00e1\u010d\u00ed\u0161 kameru, kole\u010dkem / dv\u011bma prsty p\u0159ibli\u017euje\u0161; p\u0159i pohybu klik\u00e1n\u00edm do mapy d\u00e1v\u00e1\u0161 body cesty. Hraje se st\u0159\u00eddav\u011b za oba hr\u00e1\u010de.\n<div id=\"ctl\"><button id=\"v3d\">3D pohled</button><button id=\"v2d\">Shora</button><button id=\"vrot\">Oto\u010dit o 90\u00b0</button><button id=\"kpvp\">PvP</button><button id=\"kj1\">Joint 1 Breach</button><button id=\"kj2\">Joint 2 Sabotage</button><button id=\"kj3\">Joint 3 Escape</button><button id=\"mmod\">Modely</button><button id=\"medit\">Editor ter\u00e9nu</button><button id=\"mgame\">Hra</button><select id=\"msel\"></select><button id=\"reset\">Nov\u00e1 hra</button></div></div>";
const html=`<!doctype html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KT Arena - 3D demo</title><style>${css}</style>
<body>${note}
<div id="wrap"><canvas id="cv" width="780" height="572"></canvas><div id="side"><div id="panel"></div><div id="log"></div></div></div>
<script>
${eng}
${cont}
${fs.existsSync(new URL('../client/models-data.js',import.meta.url))?R('client/models-data.js'):'const MODELS={};'}
${strip(R('client/model-fit.js'))}
${R('client/demo-ui.js')}
</script></html>`;
fs.mkdirSync(new URL('../dist/',import.meta.url),{recursive:true});
fs.writeFileSync(new URL('../dist/kt-arena-demo-3d.html',import.meta.url),html);
console.log('built',html.length);
