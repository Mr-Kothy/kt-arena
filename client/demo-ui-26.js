// RULES MENU (merged from the old demo-ui-26, 28 and 29): navigation of the rules, layout and scrollbars, operative cards in the rules.
// Build 159: the titles of the sections of the missions tab changed in demo-ui-37 (one section per crit op / tac op, explanations, Joint Ops of Nemesis Operatives); the entries of the navigation below use the same titles. A title that ends with * matches by its beginning.

// ---- block 1: navigation of the rules (old 26) ----
{
const SECTIONS=[
{title:'Core rules',items:[['Průběh hry','flow'],['Akce','actions'],['Střelba a boj','combat'],['Klíčové pojmy','principles'],['Approved Ops','missions',['Approved Ops (PvP)','Kill op a kill grade','Approved Ops ·*']],['Crit opy 2025','missions',['Crit opy 2025*','Crit op 2025*']],['Crit opy 2026','missions',['Crit opy 2026*','Crit op 2026*']],['Tac opy 2025','missions',['Tac opy 2025*','Tac op 2025*']],['Tac opy 2026','missions',['Tac opy 2026*','Tac op 2026*']],['Preliminary a Joint Ops','missions',['Crit op (Preliminary Ops)','Joint Ops (solo a co-op)']],['Joint Ops: Nemesis','missions',['Joint Ops (Nemesis*','Joint Ops 0*']],['Vybavení','equip'],['Zbraně','weapons'],['Slovníček','gloss'],['Ovládání aplikace','ctl']]},
{title:'Terén',items:[['Stůl a nasazení','volkus',['Stůl a nasazení']],['Pohyb a terén','volkus',['Pohyb a terén']],['Typy terénu','volkus',['Typy terénu']],['Volkus: stavby','volkus',['Stronghold','Large ruin a ostatní']],['Compound Siege','volkus',['Compound Siege (rozšíření)']],['Stav v aplikaci','volkus',['Stav v aplikaci']]]},
{title:'Týmy',items:[['Sanctifiers','sanct'],['Canoptek Circle','canop']]}
];
const sec=document.querySelector('.sec[data-sec=rules]');
if(sec){try{
const tabs=sec.querySelector('.rtabs'),q=sec.querySelector('.rsearch'),body=sec.querySelector('.rb');
if(tabs&&q&&body){
const st=document.createElement('style');
st.textContent='.rl{display:flex;gap:20px;align-items:flex-start}.rnav{flex:0 0 200px;position:sticky;top:0;align-self:flex-start}.rmain{flex:1;min-width:0}'
+'.rgh{font-family:var(--hd);letter-spacing:.16em;text-transform:uppercase;color:var(--acc);font-size:16px;margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid var(--line)}'
+'.rnav button{display:block;width:100%;text-align:left;margin:0 0 4px;padding:5px 10px;font-size:15px}.rnav button.on{background:var(--acc);color:#0c0d0f;border-color:var(--acc2)}'
+'.rsep{height:2px;background:linear-gradient(90deg,var(--acc),rgba(244,125,68,0));margin:16px 0 14px}';
document.head.appendChild(st);
const wrap=E('div','rl'),nav=E('div','rnav'),main=E('div','rmain');
sec.appendChild(wrap);wrap.appendChild(nav);wrap.appendChild(main);main.appendChild(q);main.appendChild(body);
let cur=null;const btns=[];
const applyOnly=only=>{let vis=true;for(const ch of[...body.children]){if(ch.tagName==='H3'){vis=!only||only.some(t=>t.endsWith('*')?ch.textContent.indexOf(t.slice(0,-1))===0:ch.textContent===t);}ch.style.display=vis?'':'none';}};
const pick=(item,b)=>{const tb=[...tabs.children].find(x=>x.dataset.id===item[1]);if(!tb)return;cur=item;tb.click();applyOnly(item[2]||null);btns.forEach(x=>x.classList.toggle('on',x===b));};
SECTIONS.forEach((s,i)=>{if(i)nav.appendChild(E('div','rsep'));nav.appendChild(E('div','rgh',s.title));for(const it of s.items){const b=btn(it[0],()=>pick(it,b));btns.push(b);nav.appendChild(b);if(!cur&&!btns.__first)btns.__first=[it,b];}});
q.addEventListener('input',()=>{if(q.value.trim().length>=2){btns.forEach(x=>x.classList.remove('on'));applyOnly(null);}else if(btns.__first){const f=cur?[cur,btns[SECTIONS.flatMap(s=>s.items).indexOf(cur)]]:btns.__first;pick(f[0],f[1]);}});
if(btns.__first)pick(btns.__first[0],btns.__first[1]);
tabs.style.display='none';
}}catch(e){}}
}

// ---- block 2: layout of the rules, scrollbars (old 28) ----
{
const st=document.createElement('style');
st.textContent='*{scrollbar-width:thin;scrollbar-color:var(--acc) rgba(255,255,255,.05)}'
+'*::-webkit-scrollbar{width:9px;height:9px}*::-webkit-scrollbar-track{background:rgba(255,255,255,.04);border-left:1px solid var(--line)}'
+'*::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--acc),var(--acc2));border:2px solid #15171a;min-height:40px}*::-webkit-scrollbar-thumb:hover{background:var(--acc2)}*::-webkit-scrollbar-corner{background:transparent}'
+'.sec[data-sec=rules]>h2,.sec[data-sec=rules]>p.sd{display:none}'
+'#mright.wide{height:86vh!important;max-height:86vh!important;overflow:hidden!important;padding-top:18px;padding-bottom:18px}'
+'#mright.wide .sec[data-sec=rules].on{height:100%}'
+'.sec[data-sec=rules] .rl{height:100%;align-items:stretch!important}'
+'.sec[data-sec=rules] .rnav{position:static!important;align-self:stretch;overflow-y:auto;padding-right:6px;flex:0 0 205px}'
+'.sec[data-sec=rules] .rmain{display:flex;flex-direction:column;height:100%;min-height:0}'
+'.sec[data-sec=rules] .rsearch{flex:none}'
+'.sec[data-sec=rules] .rb{flex:1;min-height:0;overflow-y:auto;padding-right:8px}';
document.head.appendChild(st);
}

// ---- block 3: operative cards in the rules (old 29) ----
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
