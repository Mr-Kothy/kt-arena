
{
const sec=document.querySelector('.sec[data-sec=rules]'),body=sec&&sec.querySelector('.rb');
const st=document.createElement('style');
st.textContent='.rcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(370px,1fr));gap:14px;align-items:start}.rcards .card{width:auto!important;max-width:none!important;margin:0!important;position:relative!important;box-shadow:none!important;transform:none!important}.rcards .card .meta .tag{font-size:11px}';
document.head.appendChild(st);
function opCard(def,tid){const oid='__r'+tid;TEAMS_OF[oid]=tid;OWN[oid]={n:TEAMDEFS[tid].name,c:(typeof TEAMC!=='undefined'&&TEAMC[tid])||'#e3b341'};
const o={id:def.id,owner:oid,typeId:def.id,name:def.name.replace(PG_PREFIX,''),apl:def.apl,aplBonus:0,move:def.move,save:def.save,wounds:def.wounds,maxWounds:def.wounds,spent:0,done:[],ready:true,order:'engage',weapons:def.weapons.map(w=>({...w,wr:[...(w.wr||[])]})),keywords:def.keywords};
const c=cardEl(o),idEl=c.querySelector('.ch .id');if(idEl)idEl.textContent=teamName(oid)+' · '+def.baseMm+' mm';
const meta=c.querySelector('.meta');if(meta){meta.innerHTML='';for(const k of(def.keywords||[]))meta.appendChild(E('span','tag',k));}
return c;}
function conv(){if(!body)return;for(const r of[...body.querySelectorAll('.rop')]){const nm=r.firstChild&&r.firstChild.textContent;let def=null,tid=null;
for(const id of Object.keys(TEAMDEFS)){const d=TEAMDEFS[id].operatives.find(x=>x.name===nm);if(d){def=d;tid=id;break;}}
if(!def)continue;try{const c=opCard(def,tid);r.parentNode.classList.add('rcards');r.replaceWith(c);}catch(e){}}}
window.__ui29={opCard,conv};
try{if(body){let obs;const run=()=>{obs.disconnect();try{conv();}finally{obs.observe(body,{childList:true,subtree:true});}};obs=new MutationObserver(run);obs.observe(body,{childList:true,subtree:true});run();}}catch(e){}
}
