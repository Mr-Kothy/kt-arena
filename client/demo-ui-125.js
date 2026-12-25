// BUILD 203. DROP ZONES PER MAP. Some Approved Ops maps have the drop zones on the LONG sides of the table (Approved Ops 2025 maps 4-6: 3 inch strips on the top and bottom edge), others on the short sides (maps 1-3: 6 inch strips, Approved Ops 2026: 4 inch strips). A map of volkus.js (maps[]) may carry its own dropZones:
//   dropZones:{left:{x0,y0,x1,y1},right:{x0,y0,x1,y1}}   (inches; 'left' = the zone of the first player / slot A, 'right' = the zone of the second player / slot B; the rectangles may lie anywhere, e.g. left:{x0:0,y0:19,x1:30,y1:22} and right:{x0:0,y0:0,x1:30,y1:3} for strips on the long sides)
// A map without dropZones uses the default of the killzone (VOLKUS.dropZones). This file copies the zones of the chosen map (CURMAP) into the shared object VOLKUS.dropZones whenever the map is rebuilt or a game is started (the rest of the game reads that object: zonesNow(), the deployment, the zone glow of demo-ui-22). The small plans of the menu cards (demo-ui-123) read the zones of their own map.
// NOT yet generic (written for zones on the short sides): the territories of the tac ops of demo-ui-35 (inTerr, the centreline x = 15), the flip of the sides of the top bar in demo-ui-22 (flipNow compares x = 3 and x = 27). They are the next step now that the first long-side maps are in the data.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const DEF=JSON.parse(JSON.stringify(VOLKUS.dropZones));
const mapOf=id=>(VOLKUS.maps||[]).find(m=>m.id===id)||null;
const zonesOf=id=>{const m=mapOf(id);return m&&m.dropZones?m.dropZones:DEF;};
function apply(){try{const z=zonesOf(typeof CURMAP==='string'?CURMAP:'custom');for(const k of['left','right']){const t=VOLKUS.dropZones[k],s=z[k];if(!t||!s)continue;t.x0=s.x0;t.y0=s.y0;t.x1=s.x1;t.y1=s.y1;}}catch(e){rep('ui-125 zones',e);}}
if(typeof rebuild==='function'){const _rb=rebuild;rebuild=function(){const r=_rb.apply(this,arguments);apply();return r;};}
if(typeof startKind==='function'){const _sk=startKind;startKind=function(){apply();return _sk.apply(this,arguments);};}
apply();
window.__zonesOf=zonesOf;
})();
