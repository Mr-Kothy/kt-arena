// The sections "Model cut and floors" and "Data transfer" belong to the terrain model editor only: they are removed from the operative model editor (where they got appended by demo-ui-14).
{
const _rm=renderModels;renderModels=function(P,add,h){_rm(P,add,h);
 try{if(typeof opMode==='undefined'||!opMode)return;const kids=[...P.children],a=kids.findIndex(k=>k.className==='h'&&/^(\u0158ez modelu a patra|Model cut and floors)$/.test(k.textContent));
  if(a>=0)for(let i=a;i<kids.length;i++)kids[i].remove();}catch(e){}};
}
