import fs from'node:fs';
import {fileURLToPath} from'node:url';
import {spawnSync} from'node:child_process';
import {buildPwa} from'./pwa.mjs';
const R=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const BUILD=JSON.parse(R('client/build.json')).build;
const strip=s=>s.split('\n').filter(l=>!l.startsWith('import')).map(l=>l.replace('export const ','const ').replace('export function ','function ')).join('\n');
const iife=(n,s)=>`const ${n}=(()=>{\n${strip(s).replace('export default','const __D=')}\nreturn __D;})();`;
const eng=['rng','dice','geo2d','terrain','mission','ploys','equip','blaze','pregame','joint','game','npo'].map(f=>strip(R('packages/engine/'+f+'.js'))).join('\n');
const walk='const WALKENG=(()=>{\n'+['walkmask','walkgeo','walkmove','walkvis','walkworld','walknav'].map(f=>strip(R('packages/engine/'+f+'.js'))).join('\n')+'\nreturn{createWalkGeo,createWalkNav,obstacleHeight,vaultCost,standOptions,inDoor,canStep};})();\n'+iife('VOLKUS_WALK',R('content/kt3/killzones/volkus-walk.js'));
// 3D line of sight data (tools/build-vis.mjs, used with ?vis=3d): built here when it is missing or older than the model, the Barred list or the tools
const ROOT=fileURLToPath(new URL('../',import.meta.url)),VIS_F='content/kt3/killzones/volkus-vis.js';
const visStale=()=>{const f=new URL('../'+VIS_F,import.meta.url);if(!fs.existsSync(f))return true;const t=fs.statSync(f).mtimeMs;return['client/models-team-volkus.js','content/kt3/killzones/volkus-barred.json','tools/vis-lib.mjs','tools/build-vis.mjs','client/terrain-walk.js','content/kt3/killzones/volkus.js'].some(p=>{const u=new URL('../'+p,import.meta.url);return fs.existsSync(u)&&fs.statSync(u).mtimeMs>t;});};
if(fs.existsSync(new URL('../client/models-team-volkus.js',import.meta.url))&&visStale()){const r=spawnSync(process.execPath,['tools/build-vis.mjs'],{cwd:ROOT,encoding:'utf8'});console.log(r.status===0?r.stdout.trim():'build-vis FAILED (3D visibility stays off)\n'+r.stderr);}
const vis=fs.existsSync(new URL('../'+VIS_F,import.meta.url))?iife('VOLKUS_VIS',R(VIS_F)):'const VOLKUS_VIS=null;';
const cont=strip(R('content/kt3/lib.js'))+'\n'+iife('SANCT',R('content/kt3/teams/sanctifiers.js'))+'\n'+iife('CANOP',R('content/kt3/teams/canoptek-circle.js'))+'\n'+iife('BCLADE',R('content/kt3/teams/battleclade.js'))+'\n'+iife('VESP',R('content/kt3/teams/vespids-stingwing.js'))+'\n'+iife('XV26',R('content/kt3/teams/xv26-stealth-battlesuits.js'))+'\n'+iife('VOLKUS',R('content/kt3/killzones/volkus.js'));
const css=R('client/shell.css'),body=R('client/shell.html');
const langs=fs.readdirSync(new URL('../client/loca/',import.meta.url)).filter(f=>f.endsWith('.js')).sort((x,y)=>(x.split('.').length-y.split('.').length)||(x<y?-1:1)).map(f=>`registerLang('${f.split('.')[0]}',(()=>{\n${strip(R('client/loca/'+f)).replace('export default','const __D=')}\nreturn __D;})());`).join('\n');
const head='<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#0c0d0f"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="KT Arena"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">';
// Text patches applied to older UI files while bundling (warns when a pattern is not found)
// demo-ui-1: operatives standing on an upper floor are drawn at the height of that floor (opLift() is set by demo-ui-51); the third, fourth and fifth team are registered in TEAMDEFS;
//   no names above the models and no health bar while an operative has full wounds.
// demo-ui-9: the operative model editor lists the factions (Sanctifiers, Canoptek Circle, Battleclade, Vespid Stingwings, XV26 Stealth Battlesuits and the Equip objects) under a dropdown; Equip objects have their own default height and no eyes.
// demo-ui-49: the operative model defaults look the team up in a list; the library shows every model of the Equip set (also the small and untextured ones); Equip objects are not sized from a base.
// demo-ui-42/43/53: distances of SUPPORT actions get the +3 inch of a controlled Comms Device marker (eqCommsBonus in equip.js).
// every file: the list of the teams that have a model library [SANCT,CANOP,BCLADE] also gets VESP and XV26 (see patchUi)
const CB='+eqCommsBonus(s,o,g)';
const EQUIP_OBJ="const EQUIP_OBJ={id:'equip',operatives:[{id:'eq-ammo',name:'Ammo Cache',baseMm:40},{id:'eq-mine',name:'Mine',baseMm:40},{id:'eq-comms',name:'Comms Device',baseMm:40},{id:'eq-razor-wire',name:'Razor Wire',baseMm:50},{id:'eq-light-barricade',name:'Light Barricade',baseMm:50},{id:'eq-heavy-barricade',name:'Heavy Barricade',baseMm:70},{id:'eq-portable-barricade',name:'Portable Barricade',baseMm:50},{id:'eq-ladder',name:'Ladder',baseMm:50,hMm:83},{id:'eq-token-smoke',name:'Smoke grenade token',baseMm:25},{id:'eq-token-stun',name:'Stun grenade token',baseMm:25},{id:'eq-token-frag',name:'Frag grenade token',baseMm:25},{id:'eq-token-krak',name:'Krak grenade token',baseMm:25}]};\n"
+"const OPFAC=()=>[[SANCT,'sanctifiers'],[CANOP,'canoptek-circle'],[BCLADE,'battleclade'],[VESP,'vespids-stingwing'],[XV26,'xv26-stealth-battlesuits'],[EQUIP_OBJ,'equip']];\n"
+"const opTypes=()=>OPFAC().flatMap(([T,tid])=>T.operatives.map(o=>({id:o.id,name:o.name,baseMm:o.baseMm,hMm:o.hMm,team:tid})));\n"
+"let opFac='sanctifiers';const opFacOps=()=>(OPFAC().find(f=>f[1]===opFac)||OPFAC()[0])[0].operatives;\n"
+"function opFacSelect(add){const cur=opSel&&opInfo(opSel);if(cur&&cur.team!==opFac)opFac=cur.team;const w=E('div','row'),s=document.createElement('select');s.style.cssText='background:var(--panel2);color:var(--text);border:1px solid var(--line);padding:6px;font-family:var(--body);width:100%';\n"
+"for(const[T,id]of OPFAC()){const o=document.createElement('option');o.value=id;o.textContent=id==='equip'?T2('Vybaven\u00ed (Equip)','Equipment (Equip)'):loc('team.'+id);if(id===opFac)o.selected=true;s.appendChild(o);}\n"
+"s.onchange=()=>{opFac=s.value;const f=opFacOps()[0];opSel=f&&f.id;opVar=0;opCam();render();};w.appendChild(s);add(E('div','msec',T2('Frakce','Faction')));add(w);}";
const PATCH={
'demo-ui-1':[
["h=opH(o);P[o.id]=[x,y,h];","h=opH(o),zl=opLift(o);P[o.id]=[x,y,h+zl];"],
["[p[0],p[1],0.03]),[255,255,255],B)","[p[0],p[1],0.03+zl]),[255,255,255],B)"],
["[p[0],p[1],o.id===selOp?0.04:0.02]),[20,20,16],B)","[p[0],p[1],(o.id===selOp?0.04:0.02)+zl]),[20,20,16],B)"],
["prism(circ(x,y,r),0,0.18,c.map(v=>v*0.7),B);prism(circ(x,y,r*0.6),0.18,h,c,B);prism(circ(x,y,r*0.42),h,h+0.32,c.map(v=>Math.min(255,v*1.15)),B);","prism(circ(x,y,r),zl,0.18+zl,c.map(v=>v*0.7),B);prism(circ(x,y,r*0.6),0.18+zl,h+zl,c,B);prism(circ(x,y,r*0.42),h+zl,h+0.32+zl,c.map(v=>Math.min(255,v*1.15)),B);"],
["const ring=(x,y,r,col,w)=>{cx.beginPath();circ(x,y,r,28).forEach((p,i)=>{const q=proj([p[0],p[1],0.05],B);","const ring=(x,y,r,col,w,zz=0)=>{cx.beginPath();circ(x,y,r,28).forEach((p,i)=>{const q=proj([p[0],p[1],0.05+zz],B);"],
["ring(x,y,r+0.15,'#e33',2);if(o.id===S.current)ring(x,y,r+0.4,'#fff',3);","ring(x,y,r+0.15,'#e33',2,opLift(o));if(o.id===S.current)ring(x,y,r+0.4,'#fff',3,opLift(o));"],
["const TEAMDEFS={sanctifiers:SANCT,'canoptek-circle':CANOP};","const TEAMDEFS={sanctifiers:SANCT,'canoptek-circle':CANOP,battleclade:BCLADE,'vespids-stingwing':VESP,'xv26-stealth-battlesuits':XV26};"],
["cx.fillStyle='#000';cx.fillRect(q[0]-16,q[1]-4,32,5);","if(f<1){cx.fillStyle='#000';cx.fillRect(q[0]-16,q[1]-4,32,5);"],
["cx.fillRect(q[0]-15,q[1]-3,Math.max(0,30*f),3);cx.fillStyle='#fff';cx.fillText(o.name.slice(0,9)+' '+o.id,q[0],q[1]-8);}","cx.fillRect(q[0]-15,q[1]-3,Math.max(0,30*f),3);}}"]],
'demo-ui-9':[
["const opTypes=()=>[[SANCT,'sanctifiers'],[CANOP,'canoptek-circle']].flatMap(([T,tid])=>T.operatives.map(o=>({id:o.id,name:o.name,baseMm:o.baseMm,team:tid})));",EQUIP_OBJ],
["for(const t of[SANCT,CANOP])for(const o of t.operatives){","opFacSelect(add);for(const o of opFacOps()){"],
["hMm:Math.max(25,o.baseMm),ox:0","hMm:o.hMm||Math.max(25,o.baseMm),ox:0"],
["const e=w(c.ex,c.ez,c.eh),f=w(c.ex,c.ez,0.1);cx.strokeStyle='#ff4040';","const noEye=String(id).startsWith('eq-'),e=noEye?[-99,-99]:w(c.ex,c.ez,c.eh),f=noEye?[-99,-99]:w(c.ex,c.ez,0.1);cx.strokeStyle='#ff4040';"]],
'demo-ui-49':[["[SANCT,CANOP].find(t=>t.id===slug)","[SANCT,CANOP,BCLADE].find(t=>t.id===slug)"],
["qu=b64a(r.uv,Uint16Array)","qu=r.uv?b64a(r.uv,Uint16Array):new Uint16Array(0)"],
["uv[i]=qu[i]/65535;","uv[i]=(qu[i]||0)/65535;"],
["if(!m||!o||!m.baseDia)return;","if(!m||!o||!m.baseDia||String(typeId).startsWith('eq-'))return;"],
["if(!m.txh||!m.txh.mips){texStart(m);return null;}","if(m.texUrl&&(!m.txh||!m.txh.mips)){texStart(m);return null;}"],
["drawTexMesh(m,vs,B,1);cx.putImageData(img,0,0);","if(!drawTexMesh(m,vs,B,1))for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],[205,190,165],B);cx.putImageData(img,0,0);"],
["for(const m of L.list.filter(m=>m.tris>400))grid.appendChild(mk(m));","for(const m of L.list.filter(m=>slug==='equip'||m.tris>400))grid.appendChild(mk(m));"]],
'demo-ui-42':[
["gap(o,t)<=2&&vis(g,o,t))add('incentivise'","gap(o,t)<=2"+CB+"&&vis(g,o,t))add('incentivise'"],
["gap(o,t)<=2)add('medikit'","gap(o,t)<=2"+CB+")add('medikit'"],
["gap(o,t)<=3&&vis(g,o,t))add('overcharge'","gap(o,t)<=3"+CB+"&&vis(g,o,t))add('overcharge'"],
["(gap(o,t)<=6&&vis(g,o,t))))add('beam'","(gap(o,t)<=6"+CB+"&&vis(g,o,t))))add('beam'"]],
'demo-ui-43':[["const ok6=(s,g,a,b)=>(gap(a,b)<=6&&vis(g,a,b))||inMx(s,b);","const ok6=(s,g,a,b)=>(gap(a,b)<=6+eqCommsBonus(s,a,g)&&vis(g,a,b))||inMx(s,b);"]],
'demo-ui-53':[
["const inCr=g.inEnemyControlRange(s,o.id),foes=","const cb=eqCommsBonus(s,o,g),inCr=g.inEnemyControlRange(s,o.id),foes="],
["(gap(o,t)<=6||aps.some(a=>gap(a,t)<=6))){","(gap(o,t)<=6+cb||aps.some(a=>gap(a,t)<=6+cb))){"],
["x.id===o.id||gap(o,x)<=6||aps.some(a=>a.id===x.id||gap(a,x)<=6)","x.id===o.id||gap(o,x)<=6"+CB+"||aps.some(a=>a.id===x.id||gap(a,x)<=6"+CB+")"]]};
const patchUi=(f,s)=>{for(const[a,b]of PATCH[f]||[]){if(!s.includes(a))console.warn(f+' patch missed: '+a.slice(0,50));s=s.split(a).join(b);}s=s.split('[SANCT,CANOP,BCLADE]').join('[SANCT,CANOP,BCLADE,VESP,XV26]');return f==='demo-ui-1'?'let LIFTFN=null;const opLift=o=>{try{return LIFTFN?LIFTFN(o):0;}catch(e){return 0;}};\n'+s:s;};
// every client/demo-ui-N.js, in numeric order
const UI=fs.readdirSync(new URL('../client/',import.meta.url)).filter(f=>/^demo-ui-\d+\.js$/.test(f)).map(f=>f.replace(/\.js$/,'')).sort((a,b)=>+a.slice(8)-+b.slice(8));
const html=`<!doctype html><html lang="cs"><meta charset="utf-8">${head}<title>Kill Team Arena</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600&family=Share+Tech+Mono&display=swap" rel="stylesheet"><style>${css}</style>\n<body>${body}\n<script>\nconst KT_BUILD=${BUILD};\n${eng}\n${walk}\n${vis}\n${cont}\nconst OPDEF=${fs.existsSync(new URL('../client/operative-defaults.json',import.meta.url))?R('client/operative-defaults.json').trim():'{}'};\n${fs.existsSync(new URL('../client/models-data.js',import.meta.url))?R('client/models-data.js'):'const MODELS={};'}\n${strip(R('client/loca.js'))}\n${langs}\n${strip(R('client/model-fit.js'))}\n${strip(R('client/pathfind.js'))}\n${UI.map(f=>patchUi(f,R('client/'+f+'.js'))).join('\n')}\n</script></html>`;
const dist=fileURLToPath(new URL('../dist',import.meta.url));
fs.mkdirSync(dist,{recursive:true});
fs.writeFileSync(dist+'/kt-arena-demo-3d.html',html);
fs.mkdirSync(dist+'/models',{recursive:true});for(const f of fs.readdirSync(new URL('../client/',import.meta.url)).filter(f=>/^models-team-.*\.js$/.test(f)))fs.copyFileSync(new URL('../client/'+f,import.meta.url),dist+'/models/'+f);
// game boards (photographs of the mats, client/boards/*.jpg) are copied next to the page as boards/*
const BDIR=new URL('../client/boards/',import.meta.url);if(fs.existsSync(BDIR)){fs.mkdirSync(dist+'/boards',{recursive:true});for(const f of fs.readdirSync(BDIR))fs.copyFileSync(new URL(f,BDIR),dist+'/boards/'+f);}
buildPwa(dist,BUILD);
console.log('built',html.length,'build',BUILD);
