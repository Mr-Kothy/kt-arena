// XV26 Stealth Battlesuits: ploys (build 97, order fixed in build 105). The engine keeps its tables as plain objects (TEAM_GAMBITS, PLOY_DEFS, FF_PLOYS in packages/engine/ploys.js), so the team is added to them here and the Ploys drawer picks it up.
// This file runs BEFORE demo-ui-88 and AFTER demo-ui-84, so it must not mark ploys that those files make work as "todo" (build 105 fix: it did, and the drawer showed Prepare Ambush, Holowave and Saviour Protocols as not implemented).
// Here: the team lists, the names of all eight ploys, Patient Hunters (shooting; the fight half is demo-ui-83) and Ghostshroud (offered when the active operative has no AP left and an Engage order; once per operative per battle).
// Elsewhere: Holowave, Saviour Protocols, Prepare Ambush in demo-ui-84; Bonds of Unity and Darting Flight in demo-ui-88. Not implemented (todo): Vectored Retro-Thrusters, Engage Jet Pack.
{
const XV='xv26-stealth-battlesuits';
const STRAT=['patient-hunters','prepare-ambush','bonds-of-unity','holowave-countermeasures'],FF=['vectored-retro-thrusters','engage-jet-pack','ghostshroud','saviour-protocols'];
TEAM_GAMBITS[XV]=STRAT.slice();
Object.assign(PLOY_DEFS,{'patient-hunters':{cost:1},'prepare-ambush':{cost:1},'bonds-of-unity':{cost:1},'holowave-countermeasures':{cost:1}});
Object.assign(FF_PLOYS,{'vectored-retro-thrusters':{cost:1,team:XV,todo:true},'engage-jet-pack':{cost:1,team:XV,todo:true},'ghostshroud':{cost:1,team:XV},'saviour-protocols':{cost:1,team:XV}});
try{const T=TEAMDEFS[XV];if(T){T.strategyPloys=STRAT.slice();T.firefightPloys=FF.slice();}}catch(e){}
const L={cs:{
'ploy.patient-hunters':'Patient Hunters','ploy.patient-hunters.d':'Když XV26 střelí na vyčerpaného (expended) nepřátele nebo s ním bojuje, jeho zbraně mají Balanced a střelné navíc Saturate.',
'ploy.prepare-ambush':'Prepare Ambush','ploy.bonds-of-unity':'Bonds of Unity','ploy.holowave-countermeasures':'Holowave Countermeasures',
'ploy.vectored-retro-thrusters':'Vectored Retro-Thrusters','ploy.vectored-retro-thrusters.d':'Nepřítel ukončí Charge v dosahu kontroly XV26 (ne dron): XV26 zdarma Fall Back nejvýš o 3″, pak nepřítel zdarma Reposition se zbytkem vzdálenosti.',
'ploy.engage-jet-pack':'Engage Jet Pack','ploy.engage-jet-pack.d':'Při aktivaci nebo counteract XV26 (ne dron) se do konce aktivace ignoruje svislá vzdálenost jednoho výstupu a jednoho seskoku.',
'ploy.ghostshroud':'Ghostshroud','ploy.ghostshroud.d':'Na konci aktivace XV26 se Engage změní na Conceal. Jednou za bitvu na operativce. Hra to nabízí, až operativci došly AP.',
'ploy.saviour-protocols':'Saviour Protocols'},
en:{
'ploy.patient-hunters':'Patient Hunters','ploy.patient-hunters.d':'When an XV26 shoots or fights an expended enemy, its weapons have Balanced and its ranged weapons also Saturate.',
'ploy.prepare-ambush':'Prepare Ambush','ploy.bonds-of-unity':'Bonds of Unity','ploy.holowave-countermeasures':'Holowave Countermeasures',
'ploy.vectored-retro-thrusters':'Vectored Retro-Thrusters','ploy.vectored-retro-thrusters.d':'An enemy ends Charge within control range of an XV26 (not a drone): the XV26 makes a free Fall Back of up to 3″, then the enemy makes a free Reposition with its remaining distance.',
'ploy.engage-jet-pack':'Engage Jet Pack','ploy.engage-jet-pack.d':'When an XV26 (not a drone) is activated or counteracts, ignore the vertical distance of one climb and one drop until the end of it.',
'ploy.ghostshroud':'Ghostshroud','ploy.ghostshroud.d':'At the end of an XV26 activation, an Engage order changes to Conceal. Once per operative per battle. The game offers it once the operative has no AP left.',
'ploy.saviour-protocols':'Saviour Protocols'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isXv=(s,p)=>(s.teams||{})[p]===XV;
const _fx=plShootFx;
plShootFx=function(s,att,tgt,w){const r=_fx(s,att,tgt,w);
 try{if(isXv(s,att.owner)&&plHas(s,att.owner,'patient-hunters')&&tgt&&tgt.ready===false){if(!r.wr.some(x=>x.id==='balanced'))r.wr.push({id:'balanced'});if(w&&w.type==='ranged'&&!r.wr.some(x=>x.id==='saturate'))r.wr.push({id:'saturate'});}}catch(e){}
 return r;};
const _la=legalActions;
legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||s.react||s.fight||s.free||s.rally||s.blazePend||s.netChoose||s.mode||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch)))return base;
  const o=s.operatives[s.current];if(!o||o.removed||o.placed===false)return base;const p=o.owner;
  if(!isXv(s,p)||!s.gam||o.order!=='engage'||o.ghostUsed||s.cp[p]<1||(s.gam.used[p]||[]).includes('ghostshroud')||aplEff(o)-o.spent>=1)return base;
  return[...base,{type:'ploy',player:p,ploy:'ghostshroud',operativeId:o.id}];}catch(e){return base;}};
const _aa=applyAction;
applyAction=function(state,action,geo){
 if(action&&action.type==='ploy'&&action.ploy==='ghostshroud'){
  if(!legalActions(state,geo).some(a=>a.type==='ploy'&&a.ploy==='ghostshroud'&&a.operativeId===action.operativeId&&a.player===action.player))throw new Error('illegal action: ghostshroud');
  const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId];o.order='conceal';o.ghostUsed=true;ffSpend(s,ev,action.player,'ghostshroud');
  return{state:s,events:ev};}
 return _aa(state,action,geo);};
}
