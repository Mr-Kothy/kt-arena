// LATE PLOYS (build 106, ploy button labels in build 107). Everything here is installed with setTimeout(0), i.e. AFTER every other demo-ui file has run, so these wrappers are the outermost ones and the "todo" flags set by the earlier files are overridden.
// 1) XV26 Vectored Retro-Thrusters (firefight, 1 CP). Rule: use it when an enemy operative ends the Charge action within control range of a friendly XV26 (not a drone). Interrupt that action: that friendly operative can immediately perform
//    a free Fall Back of up to 3 inches; then the enemy operative can immediately perform a free Reposition with any remaining move distance it had from the Charge, even if it has performed an action that prevents Reposition.
//    Done as a small decision state s.retro: stage 'offer' (the XV26 player picks an operative or passes), 'fall' (click the board for the Fall Back, or skip), 'repo' (the enemy player clicks the board for the Reposition, or skips).
//    While s.retro is set the only legal actions are the ones of that state. Distances are validated with geo.validateMove (cap 3 for the Fall Back, the remaining distance for the Reposition).
// 2) Vespid Ocelli (firefight, 1 CP). Rule: use it when a friendly Vespid performs Shoot during an activation in which it used FLY; until the end of that action it gains all benefits from the first and second main features of Vantage terrain,
//    and for the height difference it counts as 3 inches higher. First feature: its ranged weapon has Accurate 1 against an operative with an Engage order that is at least 2 lower, Accurate 2 if at least 4 lower.
//    Second feature: an operative with a Conceal order at least 2 lower cannot use Light terrain for cover when valid targets are selected (so it can be targeted, but keeps its cover save, and the defender may retain it as a critical success
//    instead, or retain one additional cover save: the better of the two for the defender is taken). Done as a button that arms it (before the Shoot), extra Shoot actions for such targets, an Accurate rule in plShootFx and the improved cover
//    in the damage step. The armed flag goes after the Shoot action or at End activation. Heights come from the floor of the walkable pieces (geo.walk), 0 on the table.
// 3) ployButtons (demo-ui-2): the old code writes "name: <use> · 2 CP" for every firefight ploy, which only fits the Sanctifier ploys with a `use`/`replace` field. For all other ploy actions (XV26, Vespids) the button now reads "name · operative · cost".
// Not done: Engage Jet Pack (the climb and drop cost sits in the searches of the move preview and in createGeo/walknav, a change there needs testing in the game).
(()=>{
const XV='xv26-stealth-battlesuits',VP='vespids-stingwing';
setTimeout(()=>{
try{
FF_PLOYS['vectored-retro-thrusters']={cost:1,team:XV};FF_PLOYS['ocelli']={cost:1,team:VP};
const L={cs:{
'ploy.vectored-retro-thrusters.d':'Když nepřítel ukončí Charge v dosahu kontroly XV26 (ne dron), může XV26 zdarma Fall Back nejvýš o 3″. Pak nepřítel zdarma Reposition se zbytkem vzdálenosti, kterou mu Charge zůstal. Hra nabízí volbu po každém takovém Chargi.',
'ploy.ocelli.d':'Tlačítko připraví (po letu Vespida v té aktivaci). Jeho další Shoot má výhody Vantage: Accurate 1 (2) na Engage cíl o 2″ (4″) nižší, a Conceal cíle o 2″ nižší lze zaměřit i v lehkém krytu, ale mají lepší krycí záchranu. Počítá se, jako by byl o 3″ výš.'},
en:{
'ploy.vectored-retro-thrusters.d':'When an enemy ends Charge within control range of an XV26 (not a drone), the XV26 can make a free Fall Back of up to 3″; then the enemy makes a free Reposition with its remaining distance. The game offers it after every such Charge.',
'ploy.ocelli.d':'The button arms it (after the Vespid flew in that activation). Its next Shoot has the Vantage benefits: Accurate 1 (2) against an Engage target 2″ (4″) lower, and Conceal targets 2″ lower can be targeted through Light cover but get an improved cover save. It counts as 3″ higher.'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isX=(s,p)=>(s.teams||{})[p]===XV,isV=(s,p)=>(s.teams||{})[p]===VP,drone=o=>o.typeId==='marker-drone'||o.typeId==='gun-drone';
const live=o=>o&&!o.removed&&o.placed!==false,MOVEDRE=/reposition|dash|fall|charge|fly|repo/i,moved=o=>(o.done||[]).some(d=>MOVEDRE.test(String(d)));
const GG=geo=>geo||(typeof GEO!=='undefined'&&GEO)||defaultGeo;
const hOf=(g,o)=>{try{const lv=o.lv,L2=lv&&g.walk&&g.walk.pieces[lv.piece]&&g.walk.pieces[lv.piece].levels[lv.level];return L2?L2.yCm/2.54:0;}catch(e){return 0;}};
const busy=s=>s.react||s.fight||s.free||s.rally||s.blazePend||s.netChoose||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
// ---- Ocelli: legal actions ----
const _la=legalActions;
legalActions=function(s,geo){
 if(s&&s.retro&&s.phase!=='ended'){const R=s.retro,out=[];
  if(R.stage==='offer'){for(const id of R.cands)out.push({type:'retro',choice:'use',player:R.player,operativeId:id});out.push({type:'retro',choice:'pass',player:R.player});}
  else if(R.stage==='fall'){out.push({type:'retroFall',player:R.player,operativeId:R.xv});out.push({type:'retroFallSkip',player:R.player});}
  else{const e=s.operatives[R.enemy];out.push({type:'retroRepo',player:e.owner,operativeId:e.id});out.push({type:'retroRepoSkip',player:e.owner});}
  return out;}
 let base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||busy(s)||s.mode||!s.gam)return base;
  const o=s.operatives[s.current];if(!o||!live(o)||!isV(s,o.owner))return base;
  const p=o.owner,g=GG(geo),out=[];
  const ranged=o.weapons.some(w=>w.type==='ranged');
  if(!o.ocelli&&moved(o)&&ranged&&o.order==='engage'&&s.cp[p]>=1&&!(s.gam.used[p]||[]).includes('ocelli')&&aplEff(o)-o.spent>=1&&!g.inEnemyControlRange(s,o.id)&&!(o.done||[]).includes('shoot'))out.push({type:'ploy',player:p,ploy:'ocelli',operativeId:o.id});
  if(o.ocelli&&o.order==='engage'&&aplEff(o)-o.spent>=1&&!g.inEnemyControlRange(s,o.id)){
   const have=new Set(base.filter(a=>a.kind==='shoot'&&a.operativeId===o.id).map(a=>a.weapon+'|'+a.target)),seekL=g.shootTargets(s,o.id,{seek:'light'});
   o.weapons.forEach((w,i)=>{if(w.type!=='ranged')return;const m=wrMap(w);if(m.limited!==undefined&&((o.used||{})[w.name]||0)>=m.limited)return;if(m.heavy&&moved(o))return;
    for(const t of seekL){const q=s.operatives[t];if(!q||have.has(i+'|'+t)||q.owner===o.owner||q.order!=='conceal')continue;if(hOf(g,o)+3-hOf(g,q)<2)continue;if(m.range!==undefined&&g.distance(s,o.id,t)>m.range)continue;out.push({type:'performAction',kind:'shoot',operativeId:o.id,weapon:i,target:t});}});}
  return out.length?[...base,...out]:base;}catch(e){return base;}};
// ---- apply ----
const _aa=applyAction;
const isCharge=a=>a&&(((a.type==='performAction'||a.type==='counteract')&&a.kind==='charge')||(a.type==='opAct'&&a.kind==='flyCharge'));
applyAction=function(state,action,geo){
 const g=GG(geo);
 if(action&&state.retro&&(action.type==='retro'||action.type==='retroFall'||action.type==='retroFallSkip'||action.type==='retroRepo'||action.type==='retroRepoSkip')){
  if(!legalActions(state,geo).some(a=>a.type===action.type&&a.player===action.player&&a.operativeId===action.operativeId&&a.choice===action.choice))throw new Error('illegal action: '+action.type);
  const s=structuredClone(state),ev=[],R=s.retro,N=ploy=>loc('ploy.'+ploy);
  if(action.type==='retro'){if(action.choice==='pass'){s.retro=null;ev.push({t:'retro',msg:'Hráč '+R.player+' nepoužil '+N('vectored-retro-thrusters')});}
   else{ffSpend(s,ev,R.player,'vectored-retro-thrusters');R.stage='fall';R.xv=action.operativeId;R.cands=[];}}
  else if(action.type==='retroFallSkip'){R.stage='repo';if(R.remain<=0)s.retro=null;}
  else if(action.type==='retroFall'){const o=s.operatives[R.xv];if(typeof action.x!=='number'||typeof action.y!=='number')throw new Error('klikni na mapu');
   const v=g.validateMove(s,o.id,'fallBack',[[action.x,action.y]],{cap:3});if(!v.ok)throw new Error(loc('err.prefix',{m:locErr(v.reason)}));
   o.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)o.lv=v.lv;ev.push({t:'move',operativeId:o.id,kind:'fallBack',cost:v.cost,end:v.end,path:[[action.x,action.y]]});
   ev.push({t:'retro',msg:'Hráč '+R.player+': '+N('vectored-retro-thrusters')+' – '+o.name+' zdarma ustoupil (Fall Back)'});R.stage='repo';if(R.remain<=0)s.retro=null;}
  else if(action.type==='retroRepoSkip'){s.retro=null;}
  else{const e=s.operatives[R.enemy];if(typeof action.x!=='number'||typeof action.y!=='number')throw new Error('klikni na mapu');
   const v=g.validateMove(s,e.id,'reposition',[[action.x,action.y]],{cap:R.remain});if(!v.ok)throw new Error(loc('err.prefix',{m:locErr(v.reason)}));
   e.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)e.lv=v.lv;ev.push({t:'move',operativeId:e.id,kind:'reposition',cost:v.cost,end:v.end,path:[[action.x,action.y]]});
   ev.push({t:'retro',msg:'Hráč '+e.owner+': '+e.name+' zdarma Reposition se zbytkem Chargeu ('+R.remain+'″)'});s.retro=null;}
  return{state:s,events:ev};}
 if(action&&action.type==='ploy'&&action.ploy==='ocelli'){
  if(!legalActions(state,geo).some(a=>a.type==='ploy'&&a.ploy==='ocelli'&&a.operativeId===action.operativeId&&a.player===action.player))throw new Error('illegal action: ocelli');
  const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId];ffSpend(s,ev,action.player,'ocelli');o.ocelli=true;ev.push({t:'retro',msg:'Hráč '+action.player+' připravil Ocelli: '+o.name+' má výhody Vantage při dalším Shoot'});
  return{state:s,events:ev};}
 const r=_aa(state,action,geo);
 try{const id=action&&action.operativeId,o0=id&&state.operatives[id];
  if(o0&&o0.ocelli&&((action.kind==='shoot'&&(action.type==='performAction'||action.type==='counteract'))||action.type==='endActivation')){const o=r.state.operatives[id];if(o)o.ocelli=false;}
  if(isCharge(action)&&!r.state.react&&!r.state.fight&&r.state.gam){const s=r.state,e=s.operatives[action.operativeId];
   if(e&&live(e)&&!isX(s,e.owner)){const cands=g.fightTargets(s,e.id).filter(t=>{const q=s.operatives[t];return q&&live(q)&&isX(s,q.owner)&&!drone(q);});
    if(cands.length){const p=s.operatives[cands[0]].owner;
     if(ffAvail(s,p,'vectored-retro-thrusters')){
      const mv=e.wounds<e.maxWounds/2?Math.max(4,e.move-2):e.move,fly=action.type==='opAct',lim=s.mode==='counteract'||action.type==='counteract'?2:fly?mv:mv+2;
      const me=r.events.find(x=>x.t==='move'&&x.operativeId===e.id&&x.kind==='charge');let cost=me?me.cost:0;
      if(me&&!cost&&me.path&&me.path.length){let tot=0,pp=me.path[0];for(let i=1;i<me.path.length;i++){tot+=Math.hypot(me.path[i][0]-pp[0],me.path[i][1]-pp[1]);pp=me.path[i];}cost=Math.ceil(tot-1e-9);}
      s.retro={stage:'offer',player:p,enemy:e.id,cands:cands.filter(t=>s.operatives[t].owner===p),xv:null,remain:Math.max(0,lim-cost)};
      r.events.push({t:'retro',msg:'Hráč '+p+' může použít '+loc('ploy.vectored-retro-thrusters')+' (soupeř ukončil Charge u jeho XV26)'});}}}}
 }catch(e){}
 return r;};
// ---- Ocelli: Accurate rule, improved cover ----
const _fx=plShootFx;
plShootFx=function(s,att,tgt,w){const r=_fx(s,att,tgt,w);
 try{if(att.ocelli&&isV(s,att.owner)&&w&&w.type==='ranged'){const g=GG(null),d=hOf(g,att)+3-hOf(g,tgt);
  if(tgt.order==='engage'){if(d>=2)r.wr.push({id:'accurate',x:1});if(d>=4)r.wr.push({id:'accurate',x:1});}
  else if(tgt.order==='conceal'&&d>=2){let valid=true;try{valid=g.shootTargets(s,att.id,{seek:null}).includes(tgt.id);}catch(e){}if(!valid)r.ocelliCover=true;}}}catch(e){}
 return r;};
const _ie=ffIgnoreOk;
ffIgnoreOk=function(s,att,tgt){
 try{const r=s.react;if(r&&r.kind==='shoot'&&r.cur&&r.cur.stage==='damage'&&r.cur.res&&r.cur.fx&&r.cur.fx.ocelliCover&&!r.cur.ocDone&&r.cur.def&&r.cur.def.free>0&&r.cur.defc){
  const c=r.cur,d0=c.defc;c.ocDone=true;
  const orig=bestBlock(c.att,d0,c.wmod.dmg),A=bestBlock(c.att,{n:Math.max(0,d0.n-1),c:d0.c+1},c.wmod.dmg),B=bestBlock(c.att,{n:d0.n+1,c:d0.c},c.wmod.dmg);
  const best=Math.min(orig.damage,A.damage,B.damage);c.res.damage=Math.max(0,c.res.damage+(best-orig.damage));}}catch(e){}
 return _ie(s,att,tgt);};
// ---- panel ----
const _uc=unitCard;
unitCard=function(add,h,L2){
 if(S&&S.retro&&mode==='game'&&!PG){const R=S.retro,N=loc('ploy.vectored-retro-thrusters');h(N);
  if(R.stage==='offer'){add(E('p','hint',T2('Hráč '+R.player+': soupeř ukončil Charge v dosahu kontroly XV26. Použít '+N+' (1 CP)? Vyber operativce:','Player '+R.player+': an enemy ended Charge within control range of an XV26. Use '+N+' (1 CP)? Pick the operative:')));
   for(const a of L2){if(a.choice==='use'){const o=S.operatives[a.operativeId];add(btn(o.name+' ('+o.id+')',()=>doApply(a),'pri'));}else add(btn(T2('Nepoužít','Do not use'),()=>doApply(a),'ghost'));}}
  else if(R.stage==='fall'){const o=S.operatives[R.xv];add(E('p','hint',T2('Klikni na mapu: '+o.name+' zdarma ustoupí (Fall Back, nejvýš 3″, mimo dosah kontroly).','Click the map: '+o.name+' makes a free Fall Back (up to 3″, ending out of control range).')));
   if(!smokeMode||smokeMode.type!=='retroFall')smokeMode={type:'retroFall',player:R.player,operativeId:R.xv};add(btn(T2('Přeskočit Fall Back','Skip the Fall Back'),()=>{smokeMode=null;doApply({type:'retroFallSkip',player:R.player});},'ghost'));}
  else{const e=S.operatives[R.enemy];add(E('p','hint',T2('Hráč '+e.owner+': klikni na mapu, '+e.name+' zdarma Reposition až o '+R.remain+'″.','Player '+e.owner+': click the map, '+e.name+' makes a free Reposition of up to '+R.remain+'″.')));
   if(!smokeMode||smokeMode.type!=='retroRepo')smokeMode={type:'retroRepo',player:e.owner,operativeId:e.id};add(btn(T2('Přeskočit Reposition','Skip the Reposition'),()=>{smokeMode=null;doApply({type:'retroRepoSkip',player:e.owner});},'ghost'));}
  return;}
 return _uc(add,h,L2);};
// ---- ploy buttons (build 107) ----
const _pb=ployButtons;
ployButtons=function(add,h,L2){
 const mine=L2.filter(a=>a.type==='ploy'&&a.use===undefined&&a.replace===undefined&&a.ploy!=='animate-obelisk-nodes');
 if(!mine.length)return _pb(add,h,L2);
 const rest=L2.filter(a=>!mine.includes(a));
 if(rest.some(a=>a.type==='ploy'))_pb(add,h,rest);else h(loc('ff.title'));
 for(const a of mine){const o=S.operatives[a.operativeId];let c=1;try{c=ffCost(S,a.player,a.ploy);}catch(e){}
  add(btn(rxName(a.ploy)+(o?' · '+o.name:'')+' · '+loc('gm.cost',{n:c}),()=>doApply(a)));}};
const _fmt=fmt;
fmt=function(e){if(e&&e.t==='retro')return e.msg;return _fmt(e);};
}catch(e){try{window.__ktReport&&window.__ktReport('ui-81',e);}catch(x){}console.error(e);}
},0);
})();
