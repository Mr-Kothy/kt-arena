// BUILD 204. DROP ZONES PER MAP. Some Approved Ops maps have the drop zones on the LONG sides of the table (Approved Ops 2025 maps 4-6: 3 inch strips on the top and bottom edge), others on the short sides (maps 1-3: 6 inch strips, Approved Ops 2026: 4 inch strips). A map of volkus.js (maps[]) may carry its own dropZones:
//   dropZones:{left:{x0,y0,x1,y1},right:{x0,y0,x1,y1}}   (inches; 'left' = the zone of the first player / slot A, 'right' = the zone of the second player / slot B; the rectangles may lie anywhere, e.g. left:{x0:0,y0:19,x1:30,y1:22} and right:{x0:0,y0:0,x1:30,y1:3} for strips on the long sides)
// A map without dropZones uses the default of the killzone. This file puts the zones of the chosen map (CURMAP) in place of VOLKUS.dropZones (a NEW object: createGame freezes the object it gets, and the first game is created at the start of the page, so the old object cannot be changed) whenever the map is rebuilt, a pregame begins or a game is launched.
// Build 204: the first version (build 202/203) assigned to startKind, which is a const, and stopped with 'Attempted to assign to readonly property' before the zones were ever applied; every hook is now guarded. The names of the zones in the menus follow the orientation (left/right or bottom/top). demo-ui-126 adapts the equipment territory, the automatic deployment and the quick start.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const DEF=JSON.parse(JSON.stringify(VOLKUS.dropZones));
const mapOf=id=>(VOLKUS.maps||[]).find(m=>m.id===id)||null;
const zonesOf=id=>{const m=mapOf(id);return m&&m.dropZones?m.dropZones:DEF;};
const ORIG={};
function labels(hz){try{for(const lg of['cs','en']){const L=typeof LOCA!=='undefined'&&LOCA[lg];if(!L)continue;if(!ORIG[lg])ORIG[lg]={a:L['dz.left'],b:L['dz.right'],as:L['dz.left.s'],bs:L['dz.right.s']};const O=ORIG[lg],cs=lg==='cs';
 if(hz){L['dz.left']=cs?'Dolní zóna':'Bottom zone';L['dz.right']=cs?'Horní zóna':'Top zone';L['dz.left.s']=cs?'dolní okraj stolu (delší strana)':'bottom edge (long side)';L['dz.right.s']=cs?'horní okraj stolu (delší strana)':'top edge (long side)';}
 else{if(O.a!==undefined)L['dz.left']=O.a;if(O.b!==undefined)L['dz.right']=O.b;if(O.as!==undefined)L['dz.left.s']=O.as;if(O.bs!==undefined)L['dz.right.s']=O.bs;}}}catch(e){rep('ui-125 labels',e);}}
function apply(){try{const z=zonesOf(typeof CURMAP==='string'?CURMAP:'custom'),nz=JSON.parse(JSON.stringify(z));
 try{VOLKUS.dropZones=nz;}catch(e){for(const k of['left','right']){try{Object.assign(VOLKUS.dropZones[k],nz[k]);}catch(x){rep('ui-125 zones',x);}}}
 labels(!!(nz.left&&(nz.left.x1-nz.left.x0)>(nz.left.y1-nz.left.y0)));}catch(e){rep('ui-125 apply',e);}}
const hook=(get,set,wrap,name)=>{try{const f=get();if(typeof f!=='function')return;set(wrap(f));}catch(e){rep('ui-125 hook '+name,e);}};
hook(()=>rebuild,f=>{rebuild=f;},f=>function(){const r=f.apply(this,arguments);apply();return r;},'rebuild');
hook(()=>beginPregame,f=>{beginPregame=f;},f=>function(){apply();return f.apply(this,arguments);},'beginPregame');
hook(()=>launchGame,f=>{launchGame=f;},f=>function(){apply();return f.apply(this,arguments);},'launchGame');
apply();
window.__zonesOf=zonesOf;window.__zonesApply=apply;
})();
