// Terrain model editor: the section "Model cut and floors" (floor heights, detection, vantage/ceiling) is removed; floors come from the terrain data. The frames of the old floor data are not drawn any more.
{
try{LEVELS={};mdlCut=null;}catch(e){}
const _rm=renderModels;renderModels=function(P,add,h){mdlCut=null;_rm(P,add,h);
 try{if(typeof opMode!=='undefined'&&opMode)return;const kids=[...P.children],a=kids.findIndex(k=>k.className==='h'&&/^(\u0158ez modelu a patra|Model cut and floors)$/.test(k.textContent));
  if(a>=0){let b=a+1;while(b<kids.length&&!(kids[b].className==='h'&&/^(P\u0159enos dat|Data transfer)$/.test(kids[b].textContent)))b++;for(let i=a;i<b;i++)kids[i].remove();}}catch(e){}};
}
