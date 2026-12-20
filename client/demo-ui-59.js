// Menu: account, statistics, the "not signed in" line and online play are hidden for now. Solo and hot seat choose in steps with cards: first the rules
// (hot seat: Preliminary Ops / Approved Ops 2025 / 2026; solo: the Joint Ops mission), then the map, then Start. The original selects and buttons stay in the page (hidden)
// and are driven from the cards, so the existing handlers keep working.
{
const css=document.createElement('style');
css.textContent='.mcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin:0 0 14px}.mcard{display:block;width:100%;text-align:left;padding:10px 12px;line-height:1.25}'
+'.mcard small{display:block;margin-top:3px;font-family:var(--body);font-size:12px;letter-spacing:0;text-transform:none;color:var(--dim)}.mcard.on{background:var(--acc);color:#0c0d0f;border-color:var(--acc2,var(--acc))}.mcard.on small{color:#222}'
+'.mhide{display:none!important}.mstep{font-family:var(--hd);letter-spacing:.14em;text-transform:uppercase;color:var(--acc);margin:14px 0 6px;font-size:14px}'
+'#maccount,#accName,#accRec,#mnav button[data-sec=online],.sec[data-sec=online]{display:none!important}';
document.head.appendChild(css);
const cards=(host,items,cur,on)=>{const g=E('div','mcards');for(const[v,t,s]of items){const b=document.createElement('button');b.className='mcard'+(String(v)===String(cur)?' on':'');b.textContent=t;if(s)b.appendChild(E('small','',s));b.onclick=()=>on(v);g.appendChild(b);}host.appendChild(g);};
let rule='prelim',mission=null;
const flow=(sec)=>{sec.querySelectorAll('.msec,select,.mg,#jdesc').forEach(e=>e.classList.add('mhide'));let box=sec.querySelector('.mflow');if(box)box.remove();box=E('div','mflow');sec.appendChild(box);return box;};
const mapCards=(box,sel,again)=>{box.appendChild(E('div','mstep',T2('2. Mapa','2. Map')));cards(box,[...sel.options].map(o=>[o.value,o.textContent,'']),sel.value,v=>{sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));again();});};
function buildHot(){const sec=document.querySelector('.sec[data-sec=hot]'),sel=sec&&sec.querySelector('select.msel'),kpvp=document.getElementById('kpvp'),kao=document.getElementById('kao'),pack=document.getElementById('aopack');if(!sel||!kpvp)return;
 const box=flow(sec);box.appendChild(E('div','mstep',T2('1. Pravidla','1. Rules')));
 cards(box,[['prelim','Preliminary Ops',T2('Crit op, bez tajných tac opů a primary opů.','Crit op only, no secret tac or primary ops.')],
  [2025,'Approved Ops 2025',T2('Crit, kill a tajný tac op, primary op a initiative karty (balíček 2025).','Crit, kill and a secret tac op, primary op and initiative cards (2025 pack).')],
  [2026,'Approved Ops 2026',T2('Totéž s balíčkem 2026.','The same with the 2026 pack.')]].filter(r=>r[0]==='prelim'||(kao&&pack)),rule,v=>{rule=v;buildHot();});
 mapCards(box,sel,buildHot);
 box.appendChild(E('div','mstep',''));box.appendChild(btn(T2('Spustit hru','Start the game'),()=>{if(rule==='prelim'||!kao||!pack)kpvp.click();else{pack.value=String(rule);pack.dispatchEvent(new Event('change',{bubbles:true}));kao.click();}},'pri'));}
function buildSolo(){const sec=document.querySelector('.sec[data-sec=solo]'),sel=sec&&sec.querySelector('select.msel'),js=document.getElementById('jsel'),kj=document.getElementById('kjoint'),jd=document.getElementById('jdesc');if(!sel||!js||!kj)return;
 const box=flow(sec);if(mission===null)mission=js.value;js.value=mission;
 box.appendChild(E('div','mstep',T2('1. Pravidla: mise Joint Ops','1. Rules: Joint Ops mission')));
 cards(box,[...js.options].map(o=>[o.value,o.textContent,'']),mission,v=>{mission=v;js.value=v;js.dispatchEvent(new Event('change',{bubbles:true}));buildSolo();});
 if(jd&&jd.textContent)box.appendChild(E('p','sd',jd.textContent));
 mapCards(box,sel,buildSolo);
 box.appendChild(E('div','mstep',''));box.appendChild(btn(T2('Spustit hru','Start the game'),()=>kj.click(),'pri'));}
const _ss=showSec;showSec=function(id){_ss(id);try{if(id==='hot')buildHot();else if(id==='solo')buildSolo();}catch(e){}};
try{buildHot();buildSolo();}catch(e){}
}
