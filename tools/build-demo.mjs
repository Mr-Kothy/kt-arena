import fs from'node:fs';
import {fileURLToPath} from'node:url';
import {buildPwa} from'./pwa.mjs';
const R=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const BUILD=JSON.parse(R('client/build.json')).build;
const strip=s=>s.split('\n').filter(l=>!l.startsWith('import')).map(l=>l.replace('export const ','const ').replace('export function ','function ')).join('\n');
const iife=(n,s)=>`const ${n}=(()=>{\n${strip(s).replace('export default','const __D=')}\nreturn __D;})();`;
const eng=['rng','dice','geo2d','terrain','mission','ploys','equip','blaze','pregame','joint','game','npo'].map(f=>strip(R('packages/engine/'+f+'.js'))).join('\n');
const cont=strip(R('content/kt3/lib.js'))+'\n'+iife('SANCT',R('content/kt3/teams/sanctifiers.js'))+'\n'+iife('CANOP',R('content/kt3/teams/canoptek-circle.js'))+'\n'+iife('VOLKUS',R('content/kt3/killzones/volkus.js'));
const css=R('client/shell.css'),body=R('client/shell.html');
const langs=fs.readdirSync(new URL('../client/loca/',import.meta.url)).filter(f=>f.endsWith('.js')).sort((x,y)=>(x.split('.').length-y.split('.').length)||(x<y?-1:1)).map(f=>`registerLang('${f.split('.')[0]}',(()=>{\n${strip(R('client/loca/'+f)).replace('export default','const __D=')}\nreturn __D;})());`).join('\n');
const head='<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#0c0d0f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="KT Arena"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">';
const html=`<!doctype html><html lang="cs"><meta charset="utf-8">${head}<title>Kill Team Arena</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&family=Share+Tech+Mono&display=swap" rel="stylesheet"><style>${css}</style>
<body>${body}
<script>
const KT_BUILD=${BUILD};
${eng}
${cont}
const OPDEF=${fs.existsSync(new URL('../client/operative-defaults.json',import.meta.url))?R('client/operative-defaults.json').trim():'{}'};
${fs.existsSync(new URL('../client/models-data.js',import.meta.url))?R('client/models-data.js'):'const MODELS={};'}
${strip(R('client/loca.js'))}
${langs}
${strip(R('client/model-fit.js'))}
${strip(R('client/pathfind.js'))}
${['demo-ui-1','demo-ui-2','demo-ui-3','demo-ui-4','demo-ui-5','demo-ui-6','demo-ui-7','demo-ui-8','demo-ui-9','demo-ui-10','demo-ui-11','demo-ui-12','demo-ui-13','demo-ui-14','demo-ui-15','demo-ui-16','demo-ui-17','demo-ui-18','demo-ui-19','demo-ui-20','demo-ui-21','demo-ui-22','demo-ui-23','demo-ui-24','demo-ui-25','demo-ui-26','demo-ui-27','demo-ui-28','demo-ui-29','demo-ui-30','demo-ui-31','demo-ui-32','demo-ui-33','demo-ui-34','demo-ui-35','demo-ui-36','demo-ui-37','demo-ui-38','demo-ui-39','demo-ui-40','demo-ui-41','demo-ui-42','demo-ui-43','demo-ui-44','demo-ui-45','demo-ui-46','demo-ui-47','demo-ui-48','demo-ui-49','demo-ui-50'].map(f=>R('client/'+f+'.js')).join('\n')}
</script></html>`;
const dist=fileURLToPath(new URL('../dist',import.meta.url));
fs.mkdirSync(dist,{recursive:true});
fs.writeFileSync(dist+'/kt-arena-demo-3d.html',html);
fs.mkdirSync(dist+'/models',{recursive:true});for(const f of fs.readdirSync(new URL('../client/',import.meta.url)).filter(f=>/^models-team-.*\.js$/.test(f)))fs.copyFileSync(new URL('../client/'+f,import.meta.url),dist+'/models/'+f);
buildPwa(dist,BUILD);
console.log('built',html.length,'build',BUILD);
