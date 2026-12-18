
{
const st=document.createElement('style');
st.textContent='#cardR{right:34px!important;transition:right .28s cubic-bezier(.2,.8,.2,1),transform .28s cubic-bezier(.2,.8,.2,1),opacity .2s}body.ployOpen #cardR{right:414px!important}.ctab{max-height:70vh;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}';
document.head.appendChild(st);
try{const dr=document.getElementById('ployDr');if(dr){const sync=()=>document.body.classList.toggle('ployOpen',dr.classList.contains('open'));sync();new MutationObserver(sync).observe(dr,{attributes:true,attributeFilter:['class']});}}catch(e){}
const _rc30=renderCards;renderCards=function(){_rc30();try{for(const[id,get]of[['cardL',()=>selOp],['cardR',()=>selFoe]]){const h=document.getElementById(id),t=h&&h.querySelector('.ctab'),o=S&&S.operatives&&S.operatives[get()];if(t&&o){t.textContent=o.name;const c=(OWN[o.owner]||{}).c||'#888';t.style.color=c;t.style.borderColor=c;}}}catch(e){}};
}
