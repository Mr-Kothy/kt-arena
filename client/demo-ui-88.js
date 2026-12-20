// XV26 Stealth Battlesuits: Bonds of Unity (build 100), the Hit part. The ploy says: an activated XV26 (not a drone) that is visible to and within 6 inches of another friendly XV26 (not a drone) ignores APL changes and picks one of:
// ignore the Move penalty of being injured, or ignore the Hit penalty of being injured, until the end of the activation. The game picks the Hit part by itself: while a Shoot or Fight is resolved, an injured XV26 that fulfils the condition
// is treated as not injured (maxWounds is raised in a copy of the state for that one action and put back after it). The Move part is not implemented (the injured Move is in the move preview of the interface).
{
const XV='xv26-stealth-battlesuits';
PLOY_DEFS['bonds-of-unity']={cost:1};
const L={cs:{'ploy.bonds-of-unity.d':'Aktivovaný XV26 (ne dron), který vidí jiného XV26 (ne dron) do 6″, ignoruje postih Hit ze zranění při střelbě a boji. Hra volí variantu Hit sáma; varianta bez postihu Move zatím není.'},en:{'ploy.bonds-of-unity.d':'An activated XV26 (not a drone) that sees another XV26 (not a drone) within 6″ ignores the Hit penalty of being injured when shooting and fighting. The game picks the Hit option by itself; the Move option is not in yet.'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isX=(s,o)=>(s.teams||{})[o.owner]===XV&&o.typeId!=='marker-drone'&&o.typeId!=='gun-drone';
const rr=o=>o.baseMm/2/25.4,gapo=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rr(a)-rr(b);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return false;}};
const eligible=(s,o,g)=>isX(s,o)&&!o.removed&&o.placed!==false&&o.wounds<o.maxWounds/2&&plHas(s,o.owner,'bonds-of-unity')&&Object.values(s.operatives).some(q=>q.id!==o.id&&q.owner===o.owner&&!q.removed&&q.placed!==false&&isX(s,q)&&gapo(o,q)<=6&&vis(g,o,q));
const _aa=applyAction;
applyAction=function(state,action,geo){
 let st=state,restore=null;
 try{const g=geo||(typeof GEO!=='undefined'&&GEO)||defaultGeo;
  if(action&&state.gam&&(((action.type==='performAction'||action.type==='counteract')&&(action.kind==='shoot'||action.kind==='fight'))||action.type==='fightWeapon')){
   const ids=new Set([action.operativeId]);if(action.kind==='fight'&&action.target)ids.add(action.target);if(action.type==='fightWeapon'&&state.fight){ids.add(state.fight.attackerId);ids.add(state.fight.defenderId);}
   const mod=[...ids].filter(id=>state.operatives[id]&&eligible(state,state.operatives[id],g));
   if(mod.length){st=structuredClone(state);restore=[];for(const id of mod){const o=st.operatives[id];restore.push([id,o.maxWounds]);o.maxWounds=Math.min(o.maxWounds,o.wounds*2);}}}}catch(e){st=state;restore=null;}
 const r=_aa(st,action,geo);
 if(restore)for(const[id,m]of restore){const o=r.state.operatives[id];if(o)o.maxWounds=m;}
 return r;};
}
