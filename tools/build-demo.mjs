import fs from'node:fs';
import {fileURLToPath} from'node:url';
import {buildPwa} from'./pwa.mjs';
const R=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const BUILD=JSON.parse(R('client/build.json')).build;
const strip=s=>s.split('\n').filter(l=>!l.startsWith('import')).map(l=>l.replace('export const ','const ').replace('export function ','function ')).join('\n');
const iife=(n,s)=>`const ${n}=(()=>{\n${strip(s).replace('export default','const __D=')}\nreturn __D;})();`;
const eng=['rng','dice','geo2d','terrain','mission','ploys','equip','blaze','pregame','joint','game','npo'].map(f=>strip(R('packages/engine/'+f+'.js'))).join('\n');
const walk='const WALKENG=(()=>{\n'+['walkmask','walkgeo','walkmove','walkworld'].map(f=>strip(R('packages/engine/'+f+'.js'))).join('\n')+'\nreturn{createWalkGeo};})();\n'+iife('VOLKUS_WALK',R('content/kt3/killzones/volkus-walk.js'));
const cont=strip(R('content/kt3/lib.js'))+'\n'+iife('SANCT',R('content/kt3/teams/sanctifiers.js'))+'\n'+iife('CANOP',R('content/kt3/teams/canoptek-circle.js'))+'\n'+iife('VOLKUS',R('content/kt3/killzones/volkus.js'));
const css=R('client/shell.css'),body=R('client/shell.html');
const langs=fs.readdirSync(new URL('../client/loca/',import.meta.url)).filter(f=>f.endsWith('.js')).sort((x,y)=>(x.split('.').length-y.split('.').length)||(x<y?-1:1)).map(f=>`registerLang('${f.split('.')[0]}',(()=>{\n${strip(R('client/loca/'+f)).replace('export default','const __D=')}\nreturn __D;})());`).join('\n');
const head='<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#0c0d0f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="KT Arena"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">';
const UI=Array.from({length:51},(_,i)=>'demo-ui-'+(i+1));
const html=`<!doctype html><html lang="cs"><meta charset="utf-8">${head}<title>Kill Team Arena</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&family=Share+Tech+Mono&display=swap" rel="stylesheet"><style>${css}</style>
<body>${body}
<script>
const KT_BUILD=${BUILD};
${eng}
${walk}
${cont}
const OPDEF=${fs.existsSync(new URL('../client/operative-defaults.json',import.meta.url))?R('client/operative-defaults.json').trim():'{}'};
${fs.existsSync(new URL('../client/models-data.js',import.meta.url))?R('client/models-data.js'):'const MODELS={};'}
${strip(R('client/loca.js'))}
${langs}
${strip(R('client/model-fit.js'))}
${strip(R('client/pathfind.js'))}
${UI.map(f=>R('client/'+f+'.js')).join('\n')}
</script></html>`;
const dist=fileURLToPath(new URL('../dist',import.meta.url));
fs.mkdirSync(dist,{recursive:true});
fs.writeFileSync(dist+'/kt-arena-demo-3d.html',html);
fs.mkdirSync(dist+'/models',{recursive:true});for(const f of fs.readdirSync(new URL('../client/',import.meta.url)).filter(f=>/^models-team-.*\.js$/.test(f)))fs.copyFileSync(new URL('../client/'+f,import.meta.url),dist+'/models/'+f);
buildPwa(dist,BUILD);
console.log('built',html.length,'build',BUILD);
