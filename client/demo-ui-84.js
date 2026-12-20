// XV26 Stealth Battlesuits, ploys part 2 (build 101). Written against packages/engine/game.js (runShoot, doShoot, reaction windows).
// - Holowave Countermeasures (strategy): when someone shoots an XV26 from more than 6 inches, one unresolved normal success is discarded in the Roll Attack Dice step (a critical one if there is no normal), not on top of Obscured.
//   plShootFx adds a marker rule 'holowave' to the weapon of that shot; finishPool (which gets that weapon) discards the success.
// - Saviour Protocols (firefight, 1 CP): when an XV26 (not a drone) is the target of a Shoot action without Blast or Torrent, a friendly drone that is visible to it and within 3 inches can become the target. This uses the engine's redirect window
//   (ffRedirect), which already keeps the cover and obscured of the original target.
// - Prepare Ambush (strategy, 1 CP): the button asks for a click on the board (in the own territory, more than 2 inches from enemy operatives); the marker lives in s.gam.ambush[player] (s.gam is rebuilt each turning point,
//   so it goes at the next Ready step). A ranged weapon of an XV26 operative can then shoot an enemy within 2 inches of the marker as if it had Seek (extra shoot actions are offered); using it removes the marker.
(()=>{
const XV='xv26-stealth-battlesuits';
PLOY_DEFS['holowave-countermeasures']={cost:1};PLOY_DEFS['prepare-ambush']={cost:1};
FF_PLOYS['saviour-protocols']={cost:1,team:XV};
const L={cs:{
'ploy.holowave-countermeasures.d':'Když na XV26 někdo střelí z víc než 6″, útočník při hodu útoku ztratí jeden normální úspěch (jinak krit). Nekumuluje se s obscured.',
'ploy.saviour-protocols.d':'Když je XV26 (ne dron) cílem střelby bez Blast a Torrent, může se cílem místo něj stát dron do 3″, který XV26 vidí. Dron je v krytu nebo obscured jen tehdy, byl-li původní cíl.',
'ploy.prepare-ambush.d':'Kliknutím na mapu položíš marker zálohy ve svém území, víc než 2″ od nepřátel. XV26 pak může střílet na nepřítele do 2″ od něj, jako by střelná zbraň měla Seek. Použitím marker mizí, jinak na začátku dalšího kola.'},
en:{
'ploy.holowave-countermeasures.d':'When someone shoots an XV26 from more than 6″, the attacker loses one normal success (a critical if none) in the attack roll. Not cumulative with obscured.',
'ploy.saviour-protocols.d':'When an XV26 (not a drone) is the target of a Shoot action without Blast or Torrent, a drone within 3″ that it sees can become the target instead. The drone is in cover or obscured only if the original target was.',
'ploy.prepare-ambush.d':'Click the board to place an Ambush marker in your territory, more than 2″ from enemies. An XV26 can then shoot an enemy within 2″ of it as if its ranged weapon had Seek. Using it removes the marker, otherwise it goes at the start of the next turning point.'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isXv=(s,p)=>(s.teams||{})[p]===XV,drone=o=>o.typeId==='marker-drone'||o.typeId==='gun-drone';
const rr=o=>o.baseMm/2/25.4,gapo=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rr(a)-rr(b);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return false;}};
const live=o=>!o.removed&&o.placed!==false;
// Holowave
const _fx=plShootFx;
plShootFx=function(s,att,tgt,w){const r=_fx(s,att,tgt,w);
 try{if(isXv(s,tgt.owner)&&plHas(s,tgt.owner,'holowave-countermeasures')&&gapo(att,tgt)>6&&!r.wr.some(x=>x.id==='holowave'))r.wr.push({id:'holowave'});}catch(e){}
 return r;};
const _fp=finishPool;
finishPool=function(pool,weapon,o){const r=_fp(pool,weapon,o);
 try{if((weapon.wr||[]).some(x=>x.id==='holowave')&&!(o&&o.obscured)){if(r.n>0)r.n--;else if(r.c>0)r.c--;}}catch(e){}
 return r;};
// Saviour Protocols
const _fr=ffRedirect;
ffRedirect=function(s,tgt,geo){const out=_fr(s,tgt,geo);
 try{const p=tgt.owner;if(isXv(s,p)&&!drone(tgt)&&s.react&&s.react.kind==='shoot'&&ffAvail(s,p,'saviour-protocols')){
  const c=geo.within(s,tgt.id,3,[]).filter(id=>{const q=s.operatives[id];return q&&q.id!==tgt.id&&q.owner===p&&live(q)&&drone(q)&&vis(geo,q,tgt);});
  if(c.length)out.push({ploy:'saviour-protocols',cands:c});}}catch(e){}
 return out;};
// Prepare Ambush
const MR=0.5,ownSide=(s,p,x)=>{const z=s.deploy&&s.deploy.assign&&s.deploy.assign[p];return z==='left'?x<=15-MR:z==='right'?x>=15+MR:true;};
const _da=doApply;
doApply=function(a,k){if(a&&a.type==='useGambit'&&a.gambit==='prepare-ambush'&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: polož marker zálohy (ve svém území, víc než 2″ od nepřátel).','Click the map to place the Ambush marker (in your territory, more than 2″ from enemies).');render();return;}return _da(a,k);};
const mk=(s,p)=>s.gam&&s.gam.ambush&&s.gam.ambush[p]||null;
const _la=legalActions;
legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||s.react||s.fight||s.free||s.rally||s.blazePend||s.netChoose||s.mode||!s.gam||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch)))return base;
  const o=s.operatives[s.current];if(!o||!live(o)||!isXv(s,o.owner))return base;const m=mk(s,o.owner);if(!m)return base;
  const g=geo||(typeof GEO!=='undefined'&&GEO)||defaultGeo;if(g.inEnemyControlRange(s,o.id)||aplEff(o)-o.spent<1||o.order!=='engage'||o.done.filter(x=>x==='shoot').length>=((o.repeat||{}).shoot||1))return base;
  const out=[],have=new Set(base.filter(a=>a.kind==='shoot'&&a.operativeId===o.id).map(a=>a.weapon+'|'+a.target)),mvd=(o.done||[]).some(d=>/reposition|dash|fall|charge/i.test(String(d)));
  const seekAll=g.shootTargets(s,o.id,{seek:'all'});
  o.weapons.forEach((w,i)=>{if(w.type!=='ranged')return;const wr={};for(const r of w.wr||[])wr[r.id]=r.x===undefined?true:r.x;if(wr.limited!==undefined&&((o.used||{})[w.name]||0)>=wr.limited)return;if(wr.heavy&&mvd)return;
   for(const t of seekAll){const q=s.operatives[t];if(!q||have.has(i+'|'+t)||q.owner===o.owner)continue;if(Math.hypot(q.pos.x-m.x,q.pos.y-m.y)-rr(q)>2)continue;if(wr.range!==undefined&&g.distance(s,o.id,t)>wr.range)continue;out.push({type:'performAction',kind:'shoot',operativeId:o.id,weapon:i,target:t});}});
  return out.length?[...base,...out]:base;}catch(e){return base;}};
const _aa=applyAction;
applyAction=function(state,action,geo){
 let ambush=null;
 if(action&&action.type==='useGambit'&&action.gambit==='prepare-ambush'){
  const p=action.player;if(typeof action.x!=='number'||typeof action.y!=='number')throw new Error('illegal action: klikni na mapu');
  const x=action.x,y=action.y;if(!(x>MR&&x<30-MR&&y>MR&&y<22-MR))throw new Error('marker musí být na hrací ploše');if(!ownSide(state,p,x))throw new Error('marker musí být celý ve tvém území');
  for(const e of Object.values(state.operatives))if(e.owner!==p&&live(e)&&Math.hypot(e.pos.x-x,e.pos.y-y)-rr(e)<=2)throw new Error('marker musí být dál než 2″ od nepřátel');
  ambush={p,x,y};}
 let used=null;
 if(action&&(action.type==='performAction')&&action.kind==='shoot'&&state.gam){const o=state.operatives[action.operativeId],t=state.operatives[action.target],m=o&&mk(state,o.owner);if(o&&t&&m&&Math.hypot(t.pos.x-m.x,t.pos.y-m.y)-rr(t)<=2)used=o.owner;}
 const r=_aa(state,action,geo);
 if(ambush){r.state.gam.ambush=r.state.gam.ambush||{};r.state.gam.ambush[ambush.p]={x:ambush.x,y:ambush.y};r.events.push({t:'plx',player:ambush.p,ploy:'prepare-ambush',arm:true});}
 if(used&&r.state.gam&&r.state.gam.ambush)delete r.state.gam.ambush[used];
 return r;};
const _pt=paint;
paint=function(now){_pt(now);try{if(mode!=='game'||PG||!S||!S.gam||!S.gam.ambush)return;const B=basis(),sc=cv.width/(innerWidth||cv.width);cx.save();
 for(const p of Object.keys(S.gam.ambush)){const m=S.gam.ambush[p];if(!m)continue;const col=(OWN[p]||{}).c||'#fff',pts=ringPts(m.x,m.y,0.5,B,0.1);cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.setLineDash([4,3]);cx.lineWidth=Math.max(1.5,2*sc);cx.strokeStyle=col;cx.fillStyle='rgba(10,12,14,.3)';cx.fill();cx.stroke();
  const q=proj([m.x,m.y,0.3],B);cx.setLineDash([]);cx.font='bold '+Math.max(10,Math.round(12*sc))+'px sans-serif';cx.textAlign='center';cx.fillStyle=col;cx.fillText('AMBUSH',q[0],q[1]-8*sc);}
 cx.restore();}catch(e){}};
})();
