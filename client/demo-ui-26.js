
{
const SECTIONS=[
{title:'Core rules',items:[['Průběh hry','flow'],['Akce','actions'],['Střelba a boj','combat'],['Klíčové pojmy','principles'],['Approved Ops','missions',['Approved Ops (PvP)','Iniciativa a karty*','Kill op a kill grade']],['Crit opy 2025','missions',['Crit opy 2025']],['Crit opy 2026','missions',['Crit opy 2026']],['Tac opy 2025','missions',['Tac opy 2025*']],['Tac opy 2026','missions',['Tac opy 2026*']],['Preliminary a Joint Ops','missions',['Crit op (Preliminary Ops)','Joint Ops (solo a co-op)']],['Vybavení','equip'],['Zbraně','weapons'],['Slovníček','gloss'],['Ovládání aplikace','ctl']]},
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
