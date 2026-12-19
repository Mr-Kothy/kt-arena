
{
const _uc=unitCard;unitCard=function(add,h,L){const add2=x=>{if(x&&String(x.className||'').split(' ').includes('abil'))return;add(x);};return _uc(add2,h,L.filter(a=>a.type!=='opAct'));};
const dr=document.getElementById('ployDr');let lastOwner=null;
function syncPloy(force){try{if(!dr||!dr.classList.contains('open')||!S||!S.cp||mode!=='game'||PG)return;const cur=typeof ownerNow==='function'?ownerNow():null;if(!cur)return;
if(force||cur!==lastOwner){lastOwner=cur;const b=[...dr.querySelectorAll('.ph .sw button')].find(x=>x.textContent.trim()===cur);if(b&&!b.classList.contains('on'))b.click();}}catch(e){}}
const _c48=chips;chips=function(){_c48();syncPloy(false);};
if(dr){try{new MutationObserver(()=>{if(dr.classList.contains('open'))setTimeout(()=>syncPloy(true),0);}).observe(dr,{attributes:true,attributeFilter:['class']});}catch(e){}}
}
