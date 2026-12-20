// CARD TABS AND DRAWER (merged from the old demo-ui-30 and 31): position of the target card next to the open Ploys drawer, names on the card tabs, no close button on the card windows, colour of the drawer by the active player.
// Block 3 (build 92, fixed in build 104): the operative card (left) and the target card (right) are anchored. The drag of demo-ui-3 (dragWin) starts on `.wh` OR on `.ch` (the header of the card itself), so both are blocked.
// They still slide in and out with their tab (demo-ui-22, block 4).

// ---- block 1 (old 30) ----
{
const st=document.createElement('style');
st.textContent='#cardR{right:34px!important;transition:right .28s cubic-bezier(.2,.8,.2,1),transform .28s cubic-bezier(.2,.8,.2,1),opacity .2s}body.ployOpen #cardR{right:414px!important}.ctab{max-height:70vh;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}';
document.head.appendChild(st);
try{const dr=document.getElementById('ployDr');if(dr){const sync=()=>document.body.classList.toggle('ployOpen',dr.classList.contains('open'));sync();new MutationObserver(sync).observe(dr,{attributes:true,attributeFilter:['class']});}}catch(e){}
const _rc30=renderCards;renderCards=function(){_rc30();try{for(const[id,get]of[['cardL',()=>selOp],['cardR',()=>selFoe]]){const h=document.getElementById(id),t=h&&h.querySelector('.ctab'),o=S&&S.operatives&&S.operatives[get()];if(t&&o){t.textContent=o.name;const c=(OWN[o.owner]||{}).c||'#888';t.style.color=c;t.style.borderColor=c;}}}catch(e){}};
}

// ---- block 2 (old 31) ----
{
const st=document.createElement('style');
st.textContent='.cardwin .xb{display:none!important}';
document.head.appendChild(st);
const dr=document.getElementById('ployDr');
function tint(){try{if(!dr||!S||!S.cp)return;const on=dr.querySelector('.ph button.on');let p=on?on.textContent:null;if(!p||!OWN[p])p=(typeof ownerNow==='function'?ownerNow():null);const c=(OWN[p]||{}).c;if(c)dr.style.setProperty('--acc',c);}catch(e){}}
if(dr){try{new MutationObserver(tint).observe(dr,{childList:true,subtree:true});}catch(e){}
const _c31=chips;chips=function(){_c31();tint();};tint();}
}

// ---- block 3 (build 92 and 104): anchored cards ----
{
const st=document.createElement('style');
st.textContent='#cardL .wh,#cardR .wh,#cardL .ch,#cardR .ch{cursor:default!important;touch-action:auto!important}#cardL,#cardR{left:auto;right:auto}#cardL{left:0!important}';
document.head.appendChild(st);
const stop=e=>{if(e.target&&e.target.closest&&e.target.closest('.wh,.ch'))e.stopImmediatePropagation();};
for(const id of['cardL','cardR']){const c=document.getElementById(id);if(!c)continue;for(const ev of['pointerdown','mousedown','touchstart'])c.addEventListener(ev,stop,true);}
}
