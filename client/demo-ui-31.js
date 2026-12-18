
{
const st=document.createElement('style');
st.textContent='.cardwin .xb{display:none!important}';
document.head.appendChild(st);
const dr=document.getElementById('ployDr');
function tint(){try{if(!dr||!S||!S.cp)return;const on=dr.querySelector('.ph button.on');let p=on?on.textContent:null;if(!p||!OWN[p])p=(typeof ownerNow==='function'?ownerNow():null);const c=(OWN[p]||{}).c;if(c)dr.style.setProperty('--acc',c);}catch(e){}}
if(dr){try{new MutationObserver(tint).observe(dr,{childList:true,subtree:true});}catch(e){}
const _c31=chips;chips=function(){_c31();tint();};tint();}
}
