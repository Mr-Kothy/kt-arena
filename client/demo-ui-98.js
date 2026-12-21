// ORDER BUTTONS BESIDE THE OPERATIVE (build 137; build 142: stable layout). In the panel "Průběh", before an activation, every operative that can still be activated is ONE row: on the left the button Engage, in the middle the name of the operative with the order it has NOW (the one of its last activation),
// on the right the button Conceal. The two order buttons are shown when the mouse is over the row (and stay on the selected row, so they work on a touch screen too); a click on a button activates the operative with that order at once.
// Build 142: the two buttons always take their place (visibility instead of display) and have the same fixed height as the name button, so the row no longer jumps when the mouse enters it (the jump moved Conceal away from the mouse). An order that the game does not offer is a disabled button.
// A click on the name only selects the operative (the card of the operative stays in the window as before). The list "Already played" keeps its look, the name buttons just get the order of the operative.
(()=>{
const st=document.createElement('style');
st.textContent='.rdyrow{position:relative;display:flex;align-items:stretch;gap:3px;margin:0 0 4px;height:36px}'
+'.rdyrow button{margin:0!important;height:36px!important;box-sizing:border-box;padding:0 10px!important;line-height:1!important;font-size:14px}'
+'.rdyrow .nb{flex:1 1 auto;width:auto;min-width:0;display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left}'
+'.rdyrow .oe,.rdyrow .oc{display:block;flex:0 0 96px;width:96px!important;visibility:hidden}'
+'.rdyrow:hover .oe,.rdyrow:hover .oc,.rdyrow.sel .oe,.rdyrow.sel .oc{visibility:visible}'
+'.rdyrow button:disabled{opacity:.45;cursor:not-allowed}'
+'.ordtag{font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.9;white-space:nowrap}'
+'.ordtag.eng{color:#f47d44}.ordtag.con{color:#6fb4f0}.ordtag.non{color:var(--dim)}';
document.head.appendChild(st);
const ordSpan=o=>{const k=o&&o.order;const s=E('span','ordtag '+(k==='engage'?'eng':k==='conceal'?'con':'non'),k?loc('order.'+k):'\u2014');return s;};
const _uc=unitCard;
unitCard=function(add,h,L){
 let rows=null,acts=null;
 try{if(mode==='game'&&!PG&&S&&S.phase==='firefight'&&!S.current&&!S.react&&!S.fight&&!S.free&&!S.rally&&!S.blazePend&&!S.netChoose&&!S.retro&&!pend&&!nodeMode){acts=L.filter(a=>a.type==='activate');if(acts.length)rows=[...new Set(acts.map(a=>a.operativeId))];}}catch(e){rows=null;}
 if(!rows){const r0=_uc(add,h,L);return r0;}
 try{h(loc('unit.ready'));
  for(const id of rows){const o=S.operatives[id];if(!o)continue;const row=E('div','rdyrow'+(id===selOp?' sel':'')),eng=acts.find(a=>a.operativeId===id&&a.order==='engage'),con=acts.find(a=>a.operativeId===id&&a.order==='conceal');
   const be=btn(loc('order.engage'),()=>{if(eng)doApply(eng);},'pri');be.classList.add('oe');if(!eng){be.disabled=true;be.title=T2('Engage teď nejde','Engage is not available now');}row.appendChild(be);
   const nb=btn('',()=>{selOp=id;render();},id===selOp?'pri':'');nb.classList.add('nb');nb.textContent='';nb.appendChild(E('span','',id+' '+o.name));nb.appendChild(ordSpan(o));row.appendChild(nb);
   const bc=btn(loc('order.conceal'),()=>{if(con)doApply(con);},'');bc.classList.add('oc');if(!con){bc.disabled=true;bc.title=T2('Conceal teď nejde','Conceal is not available now');}row.appendChild(bc);
   add(row);}
  if(!selOp||!rows.includes(selOp))add(E('p','hint',loc('unit.pick')));
 }catch(e){try{window.__ktReport&&window.__ktReport('ui-98',e);}catch(x){}}
 const r=_uc(add,h,L.filter(a=>a.type!=='activate'));
 try{const P=document.getElementById('panel');if(P)for(const b of P.querySelectorAll('button.opb.pl')){if(b.querySelector('.ordtag'))continue;const o=S.operatives[b.dataset.opn];if(!o)continue;const t=b.textContent;b.textContent='';b.style.display='flex';b.style.justifyContent='space-between';b.style.alignItems='center';b.appendChild(E('span','',t));b.appendChild(ordSpan(o));}}catch(e){}
 return r;};
})();
