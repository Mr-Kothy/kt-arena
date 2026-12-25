// BUILD 202. DROP ZONES PER MAP. Some Approved Ops maps have the drop zones on the LONG sides of the table (top and bottom strips), not on the short sides. A map of volkus.js (maps[]) may now carry its own dropZones:
//   dropZones:{left:{x0,y0,x1,y1},right:{x0,y0,x1,y1}}   (inches; 'left' = the zone of the first player / slot A, 'right' = the zone of the second player / slot B; the rectangles may lie anywhere, e.g. left:{x0:0,y0:0,x1:30,y1:6} and right:{x0:0,y0:16,x1:30,y1:22} for zones on the long sides)
// A map without dropZones uses the default of the killzone (VOLKUS.dropZones). This file copies the zones of the chosen map (CURMAP) into the shared object VOLKUS.dropZones whenever the map is rebuilt or a game is started (the rest of the game reads that object: zonesNow(), the deployment, the zone glow of demo-ui-22), and draws the right zones in the small plans of the menu cards.
// NOT yet generic (written for zones on the short sides): the territories of the tac ops of demo-ui-35 (inTerr, the centreline x = 15), the flip of the sides of the top bar in demo-ui-22 (flipNow compares x = 3 and x = 27). When the first long-side map is in the data these two are the next step.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const DEF=JSON.parse(JSON.stringify(VOLKUS.dropZones));
const mapOf=id=>(VOLKUS.maps||[]).find(m=>m.id===id)||null;
const zonesOf=id=>{const m=mapOf(id);return m&&m.dropZones?m.dropZones:DEF;};
function apply(){try{const z=zonesOf(typeof CURMAP==='string'?CURMAP:'custom');for(const k of['left','right']){const t=VOLKUS.dropZones[k],s=z[k];if(!t||!s)continue;t.x0=s.x0;t.y0=s.y0;t.x1=s.x1;t.y1=s.y1;}}catch(e){rep('ui-125 zones',e);}}
if(typeof rebuild==='function'){const _rb=rebuild;rebuild=function(){const r=_rb.apply(this,arguments);apply();return r;};}
if(typeof startKind==='function'){const _sk=startKind;startKind=function(){apply();return _sk.apply(this,arguments);};}
apply();
const TC={stronghold:'#68786e','large-ruin':'#70806f','small-ruin':'#7a897e','heavy-rubble':'#808478','light-rubble':'#96988a','fire-step':'#be825a'};
const cache=new Map();
function plan(id){if(cache.has(id))return cache.get(id);let url='';
 try{const mp=mapOf(id);if(!mp)return'';const K=6,c=document.createElement('canvas');c.width=30*K;c.height=22*K;const g=c.getContext('2d');
  g.fillStyle='#14161a';g.fillRect(0,0,c.width,c.height);for(let i=0;i<30;i++)for(let j=0;j<22;j++)if((i+j)&1){g.fillStyle='rgba(255,255,255,0.03)';g.fillRect(i*K,j*K,K,K);}
  const Z=zonesOf(id),zr=(z,col)=>{if(!z)return;g.fillStyle=col;g.fillRect(z.x0*K,z.y0*K,(z.x1-z.x0)*K,(z.y1-z.y0)*K);};zr(Z.left,'rgba(70,140,230,0.25)');zr(Z.right,'rgba(245,130,55,0.25)');
  for(const t of buildTerrain(VOLKUS,mp.layout)){g.beginPath();t.poly.forEach((p,i)=>i?g.lineTo(p[0]*K,p[1]*K):g.moveTo(p[0]*K,p[1]*K));g.closePath();g.fillStyle=TC[t.featureType]||'#7b8a80';g.fill();g.strokeStyle='rgba(0,0,0,0.55)';g.lineWidth=1;g.stroke();}
  for(const m of mp.objectives||[]){g.beginPath();g.arc(m.x*K,m.y*K,3.2,0,7);g.fillStyle='#e8c34a';g.fill();g.strokeStyle='#14161a';g.lineWidth=1;g.stroke();}
  url=c.toDataURL('image/png');}catch(e){rep('ui-125 plan',e);}
 cache.set(id,url);return url;}
function fixCards(){try{for(const c of document.querySelectorAll('.kc')){const im=c.querySelector('.kb img');if(!im||im.dataset.z)continue;im.dataset.z='1';const nm=c.querySelector('.kh .nm'),n=parseInt(((nm&&nm.textContent)||'').replace(/[^0-9]/g,''),10);if(!(n>=1&&n<=6))continue;
 const u=plan(n<=3?'ao25-'+n:'ao26-'+(n-3));if(u)im.src=u;}}catch(e){rep('ui-125 cards',e);}}
try{const r=document.getElementById('mright');if(r)new MutationObserver(fixCards).observe(r,{childList:true,subtree:true});fixCards();}catch(e){rep('ui-125 observe',e);}
window.__zonesOf=zonesOf;
})();
