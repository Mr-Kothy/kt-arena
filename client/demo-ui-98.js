// ORDER BUTTONS INSIDE THE OPERATIVE BUTTON (build 137; build 143: the two halves). In the panel "Průběh", before an activation, every operative that can still be activated is ONE button (name + the order it has NOW, the one of its last activation).
// When the mouse is over that button its two halves turn into the order buttons: the left half is Engage, the right half is Conceal; a click on a half activates the operative with that order at once. Nothing moves or changes size (the halves are laid over the button, the height is fixed).
// A click outside the halves is not possible while the mouse is over the button; the operative is selected by clicking its model on the map (the card stays in the window as before) or by a tap on a touch screen (no hover there: the first tap selects, the halves of the selected button stay visible, the second tap picks a half).
// An order that the game does not offer is a disabled half. The list "Already played" keeps its look, the name buttons just get the order of the operative.
(()=>{
const st=document.createElement('style');
st.textContent='.rdyrow{position:relative;height:36px;margin:0 0 4px}'
+'.rdyrow .nb{position:absolute;inset:0;width:100%!important;height:36px!important;margin:0!important;box-sizing:border-box;padding:0 12px!important;line-height:1!important;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left}'
+'.rdyrow .ordov{position:absolute;inset:0;display:flex;gap:0;opacity:0;pointer-events:none;z-index:2}'
+'.rdyrow .ordov button{flex:1 1 50%;width:50%!important;height:36px!important;margin:0!important;box-sizing:border-box;padding:0 8px!important;line-height:1!important;font-size:14px;font-weight:600;letter-spacing:.04em}'
+'.rdyrow .ordov button:first-child{border-radius:3px 0 0 3px}.rdyrow .ordov button:last-child{border-radius:0 3px 3px 0}'
+'.rdyrow:hover .ordov{opacity:1;pointer-events:auto}'
+'@media (hover:none){.rdyrow.sel .ordov{opacity:1;pointer-events:auto}}'
+'.rdyrow .ordov button:disabled{opacity:.45;cursor:not-allowed}'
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
   const nb=btn('',()=>{selOp=id;render();},id===selOp?'pri':'');nb.classList.add('nb');nb.textContent='';nb.appendChild(E('span','',id+' '+o.name));nb.appendChild(ordSpan(o));row.appendChild(nb);
   const ov=E('div','ordov'),be=btn(loc('order.engage'),()=>{if(eng)doApply(eng);},'pri'),bc=btn(loc('order.conceal'),()=>{if(con)doApply(con);},'pri');
   if(!eng){be.disabled=true;be.title=T2('Engage te\u010f nejde','Engage is not available now');}if(!con){bc.disabled=true;bc.title=T2('Conceal te\u010f nejde','Conceal is not available now');}
   ov.appendChild(be);ov.appendChild(bc);row.appendChild(ov);
   add(row);}
  if(!selOp||!rows.includes(selOp))add(E('p','hint',loc('unit.pick')));
 }catch(e){try{window.__ktReport&&window.__ktReport('ui-98',e);}catch(x){}}
 const r=_uc(add,h,L.filter(a=>a.type!=='activate'));
 try{const P=document.getElementById('panel');if(P)for(const b of P.querySelectorAll('button.opb.pl')){if(b.querySelector('.ordtag'))continue;const o=S.operatives[b.dataset.opn];if(!o)continue;const t=b.textContent;b.textContent='';b.style.display='flex';b.style.justifyContent='space-between';b.style.alignItems='center';b.appendChild(E('span','',t));b.appendChild(ordSpan(o));}}catch(e){}
 return r;};
})();
