// Operative models: (1) the automatic assignment (when a team library has loaded) matches a model to an operative also when the model name only contains the operative id
// ("Sanctifier Miraculist", "Canoptek Reanimator", ids with several words). (2) The assignments and calibrations are also kept in the shared database (opmodels), so they survive
// a cleared browser storage and follow you across devices; missing local entries are filled in from there at start.
{
const nameMatch=(m,id)=>{const parts=id.split('-');return(m.names||[]).concat([m.name||'']).some(n=>{const s=slugify(n);return s===id||s.startsWith(id+'-')||s.endsWith('-'+id)||s.includes('-'+id+'-')||(parts.length>1&&parts.every(t=>s.includes(t)));});};
opDefaults=function(slug){const L=LIB[slug];if(!L||L.state!=='ready')return;const T=[SANCT,CANOP,BCLADE].find(t=>t.id===slug);if(!T)return;
 for(const o of T.operatives){if(OPLIB[o.id])continue;const ids=L.list.filter(m=>m.tris>400&&nameMatch(m,o.id)).map(m=>m.id);if(ids.length){OPLIB[o.id]=ids.map(id=>slug+':'+id);opAutoSize(o.id,slug,ids[0]);}}saveOpLib();dirty=true;};
for(const s of Object.keys(LIB))if(LIB[s].state==='ready')opDefaults(s);
const url=()=>{try{return(window.__ktDb&&window.__ktDb.url())||'';}catch(e){return'';}};
let last='',ready=false,busy=false;
const snap=()=>JSON.stringify([OPLIB,OPCAL]);
async function start(){const u=url();if(!u)return;try{const r=await fetch(u+'/opmodels.json');if(!r.ok)return;const db=await r.json();let ch=false;
  if(db){for(const k in(db.lib||{}))if(OPLIB[k]===undefined){OPLIB[k]=db.lib[k];ch=true;}
   for(const k in(db.cal||{})){const l=OPCAL[k],d=db.cal[k];if(!l||(l.hSet!==true&&d&&d.hSet===true)){OPCAL[k]=d;ch=true;}}}
  if(ch){saveOpLib();saveOpCal();dirty=true;if(mode==='models')render();}ready=true;}catch(e){}}
setTimeout(start,1500);
setInterval(async()=>{if(!ready||busy)return;const s=snap();if(s===last)return;const u=url();if(!u)return;busy=true;
 try{const r=await fetch(u+'/opmodels.json',{method:'PUT',body:JSON.stringify({t:Date.now(),lib:OPLIB,cal:OPCAL})});if(r.ok)last=s;}catch(e){}busy=false;},4000);
}
