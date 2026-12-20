// Build 102. Strict to the rules text.
// 1) XV26 Bonds of Unity (strategy ploy, in demo-ui-85). Rule: whenever a friendly XV26 (not a drone) is activated and is visible to and within 6 inches of another friendly XV26 (not a drone), you can ignore any changes to its APL and SELECT ONE:
//    ignore the Move penalty of being injured until the end of the activation, OR ignore the Hit penalty of being injured until the end of the activation.
//    Done as two free choices, offered in the Ploys drawer (as "Bonds of Unity - Move" / "- Hit") to the active injured XV26 before it has done anything in its activation; once one is picked, the other is gone.
//    Move: the Move stat is raised by 2 until the end of the activation (the injured formula max(4, Move - 2) then gives the normal Move again), put back at End activation.
//    Hit: while a Shoot or Fight of that operative is resolved, it is treated as not injured (maxWounds is raised in a copy of the state for that one action and put back after it).
// 2) Vespid Darting Flight (firefight ploy, 1 CP). Rule: use it when a friendly Vespid performs the Reposition action; until the end of that action it can move an additional D3 inches (or be set up D3 inches further away if it uses FLY);
//    in either case it cannot perform Shoot or Fight for the rest of the turning point. Done as: the button is offered when a Reposition is possible; it costs 1 CP, rolls the D3, raises the Move stat by it, forbids the other moves
//    (Dash, Fall Back, Charge, and the Fly versions) and Shoot and Fight for the turning point. The raise is put back after the Reposition (or at End activation).
{
const XV='xv26-stealth-battlesuits',VP='vespids-stingwing';
PLOY_DEFS['bonds-of-unity']={cost:1};
FF_PLOYS['bonds-move']={cost:0,team:XV};FF_PLOYS['bonds-hit']={cost:0,team:XV};FF_PLOYS['darting-flight']={cost:1,team:VP};
try{const T=TEAMDEFS[XV];if(T){T.firefightPloys=T.firefightPloys||[];for(const id of['bonds-move','bonds-hit'])if(!T.firefightPloys.includes(id))T.firefightPloys.push(id);}}catch(e){}
const L={cs:{
'ploy.bonds-of-unity.d':'Aktivovaný XV26 (ne dron), který vidí jiného XV26 (ne dron) do 6″, ignoruje změny APL a vybere JEDNU možnost: ignoruje postih Move ze zranění, NEBO ignoruje postih Hit ze zranění, do konce aktivace. Volba je ve výsuvné zásuvce jako „Bonds of Unity – Move/Hit“.',
'ploy.bonds-move':'Bonds of Unity – Move','ploy.bonds-move.d':'Zdarma, na začátku aktivace zraněného XV26: ignoruje postih Move ze zranění do konce aktivace. Vylučuje volbu Hit.',
'ploy.bonds-hit':'Bonds of Unity – Hit','ploy.bonds-hit.d':'Zdarma, na začátku aktivace zraněného XV26: ignoruje postih Hit ze zranění do konce aktivace. Vylučuje volbu Move.',
'ploy.darting-flight.d':'Při Reposition se Vespid pohne o D3″ dál (nebo je nasazen o D3″ dál s FLY). Po zbytek kola nemůže provádět Shoot ani Fight. Hra nabízí tlačítko, když je Reposition možný; do Repositionu pak nejde Dash, Fall Back ani Charge.'},
en:{
'ploy.bonds-of-unity.d':'An activated XV26 (not a drone) that sees another XV26 (not a drone) within 6″ ignores APL changes and selects ONE: ignore the Move penalty of being injured, OR ignore the Hit penalty of being injured, until the end of the activation. The choice is in the drawer as "Bonds of Unity - Move/Hit".',
'ploy.bonds-move':'Bonds of Unity - Move','ploy.bonds-move.d':'Free, at the start of an injured XV26 activation: ignore the Move penalty of being injured until the end of the activation. Excludes the Hit option.',
'ploy.bonds-hit':'Bonds of Unity - Hit','ploy.bonds-hit.d':'Free, at the start of an injured XV26 activation: ignore the Hit penalty of being injured until the end of the activation. Excludes the Move option.',
'ploy.darting-flight.d':'On Reposition a Vespid moves D3″ further (or is set up D3″ further with FLY). It cannot Shoot or Fight for the rest of the turning point. The button is offered when a Reposition is possible; Dash, Fall Back and Charge are then unavailable for that Reposition.'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isX=(s,o)=>(s.teams||{})[o.owner]===XV&&o.typeId!=='marker-drone'&&o.typeId!=='gun-drone',isV=(s,p)=>(s.teams||{})[p]===VP;
const rr=o=>o.baseMm/2/25.4,gapo=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rr(a)-rr(b);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return false;}};
const nearFriend=(s,o,g)=>Object.values(s.operatives).some(q=>q.id!==o.id&&q.owner===o.owner&&!q.removed&&q.placed!==false&&isX(s,q)&&gapo(o,q)<=6&&vis(g,o,q));
const busy=s=>s.react||s.fight||s.free||s.rally||s.blazePend||s.netChoose||s.mode||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const BAN=['dash','fallBack','charge','flyFall','flyCharge'];
const _la=legalActions;
legalActions=function(s,geo){let base=_la(s,geo);
 try{if(!s||!s.operatives)return base;
  base=base.filter(a=>{const o=a&&a.operativeId&&s.operatives[a.operativeId];if(!o)return true;
   if(o.dartLock===s.tp&&(a.kind==='shoot'||a.kind==='fight'))return false;
   if(o.dartBonus&&(a.type==='performAction'||a.type==='opAct'||a.type==='counteract')&&BAN.includes(a.kind))return false;return true;});
  if(s.phase!=='firefight'||!s.current||busy(s)||!s.gam)return base;
  const o=s.operatives[s.current];if(!o||o.removed||o.placed===false)return base;
  const p=o.owner,g=geo||(typeof GEO!=='undefined'&&GEO)||defaultGeo,out=[];
  if(isX(s,o)&&o.wounds<o.maxWounds/2&&plHas(s,p,'bonds-of-unity')&&!o.bondsPick&&!(o.done||[]).length&&!o.spent&&nearFriend(s,o,g)){out.push({type:'ploy',player:p,ploy:'bonds-move',operativeId:o.id});out.push({type:'ploy',player:p,ploy:'bonds-hit',operativeId:o.id});}
  if(isV(s,p)&&s.cp[p]>=1&&!(s.gam.used[p]||[]).includes('darting-flight')&&!o.dartBonus&&o.dartLock!==s.tp&&base.some(a=>a.operativeId===o.id&&(a.kind==='reposition'||a.kind==='flyRepo')))out.push({type:'ploy',player:p,ploy:'darting-flight',operativeId:o.id});
  return out.length?[...base,...out]:base;}catch(e){return base;}};
const REP=a=>(a.type==='performAction'&&a.kind==='reposition')||(a.type==='opAct'&&a.kind==='flyRepo');
const _aa=applyAction;
applyAction=function(state,action,geo){
 if(action&&action.type==='ploy'&&(action.ploy==='bonds-move'||action.ploy==='bonds-hit'||action.ploy==='darting-flight')){
  if(!legalActions(state,geo).some(a=>a.type==='ploy'&&a.ploy===action.ploy&&a.operativeId===action.operativeId&&a.player===action.player))throw new Error('illegal action: '+action.ploy);
  const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=action.player;
  if(action.ploy==='darting-flight'){ffSpend(s,ev,p,'darting-flight');const rng=createRng(s.rng),d=Math.ceil(rng.d6()/2);s.rng=rng.state;o.move+=d;o.dartBonus=d;o.dartLock=s.tp;ev.push({t:'dart',player:p,operativeId:o.id,d});}
  else{const pick=action.ploy==='bonds-move'?'move':'hit';o.bondsPick=pick;if(pick==='move'){o.move+=2;o.bondsMoveApplied=true;}ev.push({t:'bond',player:p,operativeId:o.id,pick});}
  return{state:s,events:ev};}
 let st=state,restore=null;
 try{const g=geo||(typeof GEO!=='undefined'&&GEO)||defaultGeo;
  if(action&&state.gam&&(((action.type==='performAction'||action.type==='counteract')&&(action.kind==='shoot'||action.kind==='fight'))||action.type==='fightWeapon')){
   const ids=new Set([action.operativeId]);if(action.kind==='fight'&&action.target)ids.add(action.target);if(action.type==='fightWeapon'&&state.fight){ids.add(state.fight.attackerId);ids.add(state.fight.defenderId);}
   const mod=[...ids].filter(id=>{const o=state.operatives[id];return o&&o.bondsPick==='hit'&&o.wounds<o.maxWounds/2;});
   if(mod.length){st=structuredClone(state);restore=[];for(const id of mod){const o=st.operatives[id];restore.push([id,o.maxWounds]);o.maxWounds=Math.min(o.maxWounds,o.wounds*2);}}}}catch(e){st=state;restore=null;}
 const r=_aa(st,action,geo);
 if(restore)for(const[id,m]of restore){const o=r.state.operatives[id];if(o)o.maxWounds=m;}
 try{const id=action&&action.operativeId,o=id&&r.state.operatives[id];
  if(o){const end=action.type==='endActivation';
   if(o.dartBonus&&(end||REP(action))){o.move-=o.dartBonus;o.dartBonus=0;}
   if(end){if(o.bondsMoveApplied){o.move-=2;o.bondsMoveApplied=false;}o.bondsPick=null;}}}catch(e){}
 return r;};
const _fmt=fmt;
fmt=function(e){if(e&&e.t==='dart')return'Hráč '+e.player+' použil Darting Flight: '+nm(e.operativeId)+' má +'+e.d+'″ k Repositionu a do konce kola nestřílí ani nebojuje';
 if(e&&e.t==='bond')return'Hráč '+e.player+': Bonds of Unity – '+nm(e.operativeId)+' ignoruje postih '+(e.pick==='move'?'Move':'Hit')+' ze zranění';
 return _fmt(e);};
}
