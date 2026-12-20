// Vespid Stingwings, second part of the ploys (build 99; the first part is demo-ui-86). Everything is done around the engine functions, the engine files are untouched.
// - Aerial Agility (strategy): a D6 for a normal hit on a Vespid; on 5+ the damage is ignored (once per Shoot action). It applies when the shooter counteracts or moved in its activation. Done inside plDmg with the engine random generator.
// - Sting (strategy): the Hit stat of Vespid claws is 1 better while the fight is resolved (the weapon is changed in a copy of the state before the action and put back after it).
// - Vicious Venom and Neutron Overload (firefight, 1 CP): the button "Use" ARMS the ploy (offered to the active Vespid; Vicious Venom in an enemy's control range, Neutron Overload after the operative moved and with a neutron weapon).
//   The next qualifying critical hit then spends 1 CP and inflicts D3 extra damage (Vicious Venom: a critical hit in a fight; Neutron Overload: a critical hit of a neutron weapon after moving or FLY, target within 4 inches). An armed ploy that
//   is not triggered expires at the next turning point, without a cost. The armed list is s.gam.armed[player] (s.gam is rebuilt each turning point).
{
const VP='vespids-stingwing';
PLOY_DEFS['aerial-agility']={cost:1};
FF_PLOYS['neutron-overload']={cost:1,team:VP};FF_PLOYS['vicious-venom']={cost:1,team:VP};
const L={cs:{
'ploy.aerial-agility.d':'Když na Vespida střelí operativec při counteract, nebo po svém pohybu či nasazení v té aktivaci, hází se D6 za normální zásah: na 5+ se zranění ignoruje (nejvýš jedna kostka na akci).',
'ploy.sting.d':'Drápy Vespidů mají Hit o 1 lepší (počítá se při boji) a pravidla Lethal 5+ a Shock.',
'ploy.neutron-overload.d':'Tlačítko ploy připraví. Další kritický zásah neutronové zbraně po pohybu nebo FLY na cíl do 4″ spotřebuje 1 CP a způsobí D3 zranění navíc. Nevyužitý vyprchá s koncem kola.',
'ploy.vicious-venom.d':'Tlačítko ploy připraví (v dosahu kontroly nepřátel). Další kritický zásah Vespida v boji spotřebuje 1 CP a způsobí D3 zranění navíc. Nevyužitý vyprchá s koncem kola.'},
en:{
'ploy.aerial-agility.d':'When a Vespid is shot while the shooter counteracts, or in an activation where the shooter moved or was set up, roll a D6 for a normal hit: on 5+ ignore that damage (at most one die per Shoot action).',
'ploy.sting.d':'Vespid claws have Hit 1 better (counted in a fight) and the Lethal 5+ and Shock rules.',
'ploy.neutron-overload.d':'The ploy button arms it. The next critical hit of a neutron weapon after moving or FLY on a target within 4″ spends 1 CP and inflicts D3 extra damage. An unused one expires at the end of the turning point.',
'ploy.vicious-venom.d':'The ploy button arms it (in an enemy control range). The next critical hit of a Vespid in a fight spends 1 CP and inflicts D3 extra damage. An unused one expires at the end of the turning point.'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isV=(s,p)=>(s.teams||{})[p]===VP,MOVED=/reposition|dash|fall|charge|fly|repo/i,moved=o=>(o.done||[]).some(d=>MOVED.test(String(d)));
const armed=(s,p,id)=>((s.gam&&s.gam.armed&&s.gam.armed[p])||[]).includes(id);
const rr=o=>o.baseMm/2/25.4,gapo=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rr(a)-rr(b);
function d3(s){const rng=createRng(s.rng),n=Math.ceil(rng.d6()/2);s.rng=rng.state;return n;}
function fire(s,p,id){s.cp[p]-=1;(s.gam.used[p]=s.gam.used[p]||[]).push(id);s.gam.armed[p]=s.gam.armed[p].filter(x=>x!==id);const n=d3(s);(s.fxLog=s.fxLog||[]).push({t:'plx',player:p,ploy:id,extra:n});return n;}
const _pd=plDmg;
plDmg=function(s,att,def,w,idx,melee){let d=_pd(s,att,def,w,idx,melee);
 try{
  if(!s.gam)return d;
  if(!melee&&idx===0&&d>0&&isV(s,def.owner)&&plHas(s,def.owner,'aerial-agility')&&(s.mode==='counteract'||moved(att))){
   const key=att.id+'|'+s.tp+'|'+att.spent+'|'+att.done.length+'|'+(s.mode||'');s.gam.aaDone=s.gam.aaDone||{};
   if(!s.gam.aaDone[key]){const rng=createRng(s.rng),r=rng.d6();s.rng=rng.state;(s.fxLog=s.fxLog||[]).push({t:'plx',player:def.owner,ploy:'aerial-agility',roll:r,ok:r>=5});if(r>=5){s.gam.aaDone[key]=1;d=0;}}}
  if(d>0&&idx===1&&isV(s,att.owner)&&s.cp[att.owner]>=1){
   if(melee&&att.typeId!=='oversight-drone'&&armed(s,att.owner,'vicious-venom'))d+=fire(s,att.owner,'vicious-venom');
   else if(!melee&&armed(s,att.owner,'neutron-overload')&&w&&/^neutron/i.test(w.name||'')&&moved(att)&&gapo(att,def)<=4)d+=fire(s,att.owner,'neutron-overload');}
 }catch(e){}
 return d;};
const _la=legalActions;
legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||s.react||s.fight||s.free||s.rally||s.blazePend||s.netChoose||s.mode||!s.gam||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch)))return base;
  const o=s.operatives[s.current];if(!o||o.removed||o.placed===false||!isV(s,o.owner)||o.typeId==='oversight-drone')return base;
  const p=o.owner,g=geo||(typeof GEO!=='undefined'&&GEO)||defaultGeo,out=[],can=id=>s.cp[p]>=1&&!(s.gam.used[p]||[]).includes(id)&&!armed(s,p,id);
  if(can('vicious-venom')&&g.inEnemyControlRange(s,o.id)&&o.weapons.some(w=>w.type==='melee'))out.push({type:'ploy',player:p,ploy:'vicious-venom',operativeId:o.id});
  if(can('neutron-overload')&&moved(o)&&o.weapons.some(w=>w.type==='ranged'&&/^neutron/i.test(w.name||'')))out.push({type:'ploy',player:p,ploy:'neutron-overload',operativeId:o.id});
  return out.length?[...base,...out]:base;}catch(e){return base;}};
const _aa=applyAction;
applyAction=function(state,action,geo){
 if(action&&action.type==='ploy'&&(action.ploy==='vicious-venom'||action.ploy==='neutron-overload')){
  if(!legalActions(state,geo).some(a=>a.type==='ploy'&&a.ploy===action.ploy&&a.operativeId===action.operativeId&&a.player===action.player))throw new Error('illegal action: '+action.ploy);
  const s=structuredClone(state);s.gam.armed=s.gam.armed||{};(s.gam.armed[action.player]=s.gam.armed[action.player]||[]).push(action.ploy);
  return{state:s,events:[{t:'plx',player:action.player,ploy:action.ploy,arm:true}]};}
 let st=state,restore=null;
 try{if(action&&(((action.type==='performAction'||action.type==='counteract')&&action.kind==='fight')||action.type==='fightWeapon')){
  const ids=new Set();if(action.type==='fightWeapon'){ids.add(action.operativeId);if(state.fight)ids.add(state.fight.attackerId);}else{ids.add(action.operativeId);ids.add(action.target);}
  const mod=[...ids].filter(id=>{const o=state.operatives[id];return o&&isV(state,o.owner)&&plHas(state,o.owner,'sting');});
  if(mod.length){st=structuredClone(state);restore=[];for(const id of mod)st.operatives[id].weapons.forEach((w,i)=>{if(w.type==='melee'&&/^claws/i.test(w.name||'')){restore.push([id,i,w.hit]);w.hit=Math.max(2,w.hit-1);}});}}}catch(e){st=state;restore=null;}
 const r=_aa(st,action,geo);
 if(restore)for(const[id,i,h]of restore){const o=r.state.operatives[id];if(o&&o.weapons[i])o.weapons[i].hit=h;}
 if(r.state.fxLog){r.events.push(...r.state.fxLog);delete r.state.fxLog;}
 return r;};
const _fmt=fmt;
fmt=function(e){if(e&&e.t==='plx'){const n=loc('ploy.'+e.ploy);
  if(e.arm)return'Hráč '+e.player+' připravil ploy '+n+' (použije se na další kritický zásah)';
  if(e.roll!==undefined)return'Hráč '+e.player+': '+n+', hod '+e.roll+(e.ok?' – zranění ignorováno':' – bez efektu');
  return'Hráč '+e.player+' použil ploy '+n+': +'+e.extra+' zranění';}
 return _fmt(e);};
}
