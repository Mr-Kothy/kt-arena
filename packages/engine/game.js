import{createRng}from'./rng.js';import{shoot,attackPool,wrMap,rollPool,finishPool,rerollDie,classify,bestBlock}from'./dice.js';import{initJoint,jointTargets,jointReinforce,jointCheck}from'./joint.js';import{eqInit,eqPlace,eqCheck,eqPending,eqAmmoTargets,eqStunTargets,eqSmokeOk,eqAction,eqSmoke,eqEndActivation,eqBeginTp,eqActivate,eqMines,eqHas,eqFree}from'./equip.js';import{plInitState,gambitActions,applyGambit,plRefresh,plShootFx,plMeleeFx,plMergeWr,plDmg,plBenefit,plWithin,ffAvail,ffSpend,ffArdentOk,ffRedirect,ffIgnoreOk,nodalOptions,plCheckAnimate,plOrator,FF_PLOYS}from'./ploys.js';import{blazeStart,blazeChoose,blazeActions,blazeOnDamage,dousedClear,isDoused,giveBlaze,orbTargets,orbAct,redeemCheck}from'./blaze.js';import{initMission,missionStartTp,missionTargets,applyMissionAction,onIncapacitated,missionEndTp,MISSION_ACTIONS}from'./mission.js';
export const ACTIONS={reposition:{ap:1},dash:{ap:1},fallBack:{ap:2},charge:{ap:1},shoot:{ap:1},fight:{ap:1},sabotage:{ap:1},secure:{ap:1},loot:{ap:1},transmit:{ap:1},ammoResupply:{ap:0},stunGrenade:{ap:1},smokeGrenade:{ap:1},sanctificationOrb:{ap:1},pickUpMarker:{ap:1,todo:true},placeMarker:{ap:1,todo:true}};
export const defaultGeo={contests:()=>false,distance:()=>0,within:()=>[],assists:()=>0,validateMove:()=>({ok:true}),validateDeploy:()=>({ok:true}),inEnemyControlRange:()=>false,shootTargets:()=>[],fightTargets:()=>[],cover:()=>({cover:false,obscured:false})};
let GEO=null;
const MOVES=new Set(['reposition','dash','fallBack','charge']);
const ops=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed);
const readyOps=(s,p)=>ops(s,p).filter(o=>o.ready);
const nextP=(s,p)=>s.order[(s.order.indexOf(p)+1)%s.order.length];
const anyReady=s=>s.order.some(p=>readyOps(s,p).length>0);
const key=a=>[a.type,a.kind,a.operativeId,a.order,a.weapon,a.target,a.die,a.blocks,a.marker,a.zone,a.gambit,a.orator,a.item,a.ploy,a.use,a.replace,a.choice].join('|');
const aplEff=o=>o.apl+(o.aplBonus||0)-(o.stun?1:0)-(o.aplPen||0);
const exhausted=(o,w)=>{const m=wrMap(w);return m.limited!==undefined&&((o.used||{})[w.name]||0)>=m.limited;};
const moved=o=>o.done.some(k=>MOVES.has(k));
const meleeIdx=o=>o.weapons.map((w,i)=>w.type==='melee'&&!exhausted(o,w)?i:-1).filter(i=>i>=0);
const seekOf=m=>m.seek?'all':m['seek-light']?'light':null;
function shootOpts(s,o,geo){const out=[],ty=s.mode==='counteract'?'counteract':'performAction';o.weapons.forEach((w,i)=>{if(w.type!=='ranged'||exhausted(o,w))return;const m=wrMap(w);if(o.order!=='engage'&&!m.silent)return;if(m.heavy&&moved(o))return;
let ts=geo.shootTargets(s,o.id,{seek:seekOf(m)});if(m.blaze){const ex=geo.shootTargets(s,o.id,{seek:'all'}).filter(t=>isDoused(s.operatives[t],o.owner));ts=[...new Set([...ts,...ex])];}if(m.range!==undefined)ts=ts.filter(t=>geo.distance(s,o.id,t)<=m.range);for(const t of ts)out.push({type:ty,kind:'shoot',operativeId:o.id,weapon:i,target:t});});return out;}
export function createGame({seed=1,players,operatives,firstInitiative,turningPoints=4,mission=null,joint=null,deploy=null,startCp=0,equipment=null,teams=null,reactions=false}){
const s={rng:seed>>>0,tp:0,maxTp:turningPoints,phase:'strategy',order:players.map(p=>p.id),cp:Object.fromEntries(players.map(p=>[p.id,startCp])),equipment:equipment||{},teams:teams||{},reactions:!!reactions,operatives:{},initiative:firstInitiative??players[0].id,passes:0,turn:null,active:null,current:null,mode:null};
plInitState(s);for(const o of operatives)s.operatives[o.id]={...o,maxWounds:o.wounds,order:'conceal',ready:true,spent:0,done:[],counteracted:false,removed:false};
if(joint){initJoint(s,joint);if(firstInitiative===undefined){const rng=createRng(s.rng);let a=0,b=0;while(a===b){a=rng.d6();b=rng.d6();}s.rng=rng.state;s.initiative=a>b?s.order[0]:s.order[1];}}
eqInit(s);
if(mission){const rng=createRng(s.rng);const c=mission.critOp??Math.ceil(rng.d6()/2);s.rng=rng.state;initMission(s,{markers:mission.markers,critOp:c});}
if(deploy){if(firstInitiative===undefined&&!joint){const rng=createRng(s.rng);let a=0,b=0;while(a===b){a=rng.d6();b=rng.d6();}s.rng=rng.state;s.initiative=a>b?s.order[0]:s.order[1];s.initRoll=[a,b];}
s.deploy={zones:deploy.zones,owners:deploy.owners,assign:deploy.assign||null,step:deploy.assign?'place':'zone',left:{},chunk:{},cur:null,size:0,inChunk:0};s.rollFirst=true;
for(const o of Object.values(s.operatives))if(deploy.owners.includes(o.owner)){o.placed=false;o.pos={x:-10,y:-10};}
s.phase='deploy';if(s.deploy.step==='place')startPlace(s);return s;}
beginTp(s,[]);return s;}
function startPlace(s){const d=s.deploy,pl=s.order.filter(p=>eqPending(s,p).length);if(pl.length){d.step='equip';d.cur=pl.includes(s.initiative)?s.initiative:pl[0];return;}startOps(s);}
function stepEquip(s,ev,p){const d=s.deploy,pl=s.order.filter(q=>eqPending(s,q).length);if(!pl.length){ev.push({t:'equipDone'});startOps(s);return;}const o=pl.filter(q=>q!==p);d.cur=o.length?o[0]:p;}
function startOps(s){const d=s.deploy;for(const p of d.owners){const n=Object.values(s.operatives).filter(o=>o.owner===p&&o.placed===false&&!o.removed).length;d.left[p]=n;d.chunk[p]=Math.max(1,Math.ceil(n/3));}
d.cur=d.owners.includes(s.initiative)?s.initiative:d.owners[0];d.size=Math.min(d.chunk[d.cur],d.left[d.cur]);d.inChunk=0;d.step='place';}
function stepDeploy(s,ev,p){const d=s.deploy;d.left[p]--;d.inChunk++;
if(Object.values(d.left).every(v=>v<=0)){d.step='done';s.tp=0;beginTp(s,ev);ev.push({t:'deployDone'});return;}
if(d.inChunk>=d.size||d.left[p]<=0){const others=d.owners.filter(q=>q!==p&&d.left[q]>0);const nxt=others.length?others[0]:p;d.cur=nxt;d.size=Math.min(d.chunk[nxt],d.left[nxt]);d.inChunk=0;}}
function beginTp(s,ev){s.tp++;if(s.mission)missionStartTp(s);
if(s.tp>1||s.rollFirst){s.rollFirst=false;const rng=createRng(s.rng);let w=null;
while(w===null){const r=s.order.map(p=>[p,rng.d6()]),top=Math.max(...r.map(x=>x[1])),win=r.filter(x=>x[1]===top);if(win.length===1)w=win[0][0];else if(win.length===r.length){w=nextP(s,s.initiative);}}
s.rng=rng.state;s.initiative=w;}
for(const p of s.order)s.cp[p]+=(s.tp>1&&p!==s.initiative)?2:1;
plInitState(s);for(const o of Object.values(s.operatives))o.sermonAct=false;plRefresh(s);eqBeginTp(s,ev);
for(const o of Object.values(s.operatives)){if(!o.removed){o.ready=true;}o.counteracted=false;o.spent=0;o.done=[];o.aplPen=0;}
s.phase='strategy';s.turn=s.initiative;s.passes=0;s.current=null;s.mode=null;ev.push({t:'turningPoint',tp:s.tp,initiative:s.initiative,cp:{...s.cp}});
if(s.joint&&s.tp>1)jointReinforce(s,ev,GEO||defaultGeo);}
const canDo=(s,o,kind,geo)=>{if(ACTIONS[kind].todo)return false;const cap=aplEff(o)-o.spent;if(ACTIONS[kind].ap>cap&&s.mode!=='counteract')return false;
if(o.done.filter(k=>k===kind).length>=((o.repeat||{})[kind]||1)&&s.mode!=='counteract')return false;
const inCr=geo.inEnemyControlRange(s,o.id),d=k=>o.done.includes(k);
if(MOVES.has(kind)&&o.heavyUsed)return false;
switch(kind){case'reposition':return!inCr&&!d('fallBack')&&!d('charge');
case'dash':return!inCr&&!d('charge');
case'fallBack':return inCr&&!d('reposition')&&!d('charge');
case'charge':return o.order==='engage'&&!inCr&&!d('reposition')&&!d('dash')&&!d('fallBack');
case'shoot':return!inCr&&shootOpts(s,o,geo).length>0;
case'fight':return inCr;
case'ammoResupply':return!inCr&&eqAmmoTargets(s,o,geo).length>0;
case'stunGrenade':return!inCr&&eqStunTargets(s,o,geo).length>0;
case'smokeGrenade':return!inCr&&eqSmokeOk(s,o);
case'sanctificationOrb':return!inCr&&orbTargets(s,o,geo).length>0;
case'secure':case'loot':case'transmit':return missionTargets(s,o,kind,geo).length>0;
case'sabotage':return jointTargets(s,o,kind,geo).length>0;default:return false;}};
function actionOpts(s,o,kind,geo){const ty=s.mode==='counteract'?'counteract':'performAction';if(kind==='fight'){const out=[];for(const t of geo.fightTargets(s,o.id))for(const i of meleeIdx(o))out.push({type:ty,kind,operativeId:o.id,weapon:i,target:t});return out;}if(kind==='shoot')return shootOpts(s,o,geo);if(kind==='ammoResupply')return eqAmmoTargets(s,o,geo).map(mk=>({type:ty,kind,operativeId:o.id,marker:mk}));if(kind==='sanctificationOrb')return orbTargets(s,o,geo).map(t=>({type:ty,kind,operativeId:o.id,target:t}));if(kind==='stunGrenade')return eqStunTargets(s,o,geo).map(t=>({type:ty,kind,operativeId:o.id,target:t}));if(kind==='sabotage')return jointTargets(s,o,kind,geo).map(mk=>({type:ty,kind,operativeId:o.id,marker:mk}));if(MISSION_ACTIONS[kind])return missionTargets(s,o,kind,geo).map(mk=>({type:ty,kind,operativeId:o.id,marker:mk}));
return[{type:s.mode==='counteract'?'counteract':'performAction',kind,operativeId:o.id}];}
function reactActions(s,geo){const r=s.react,out=[{type:'passReaction',player:r.player}];
if(r.kind==='shoot'){if(r.window==='target'){for(const x of r.red)for(const c of x.cands)out.push({type:'reaction',player:r.player,ploy:x.ploy,target:c});}else if(r.window==='attack')out.push(...rxAttackActions(s,r));else if(r.window==='defence')out.push(...rxDefenceActions(s,r));else if(r.window==='damage')out.push({type:'reaction',player:r.player,ploy:r.ploy});}
else if(r.kind==='fightTarget'){for(const x of r.red)for(const c of x.cands)out.push({type:'reaction',player:r.player,ploy:x.ploy,target:c});}
else if(r.kind==='fight')out.push(...rxFightActions(s,r.player));
else if(r.kind==='strike')out.push({type:'reaction',player:r.player,ploy:r.ploy});
else if(r.kind==='redeem')out.push({type:'reaction',player:r.player,ploy:'redeemed-through-fire'});
return out;}
function ployActions(s,p,cur,counter){const out=[],team=(s.teams||{})[p];if(team!=='canoptek-circle')return out;
if(cur){for(const x of nodalOptions(s,p))out.push({type:'ploy',player:p,ploy:'nodal-response',use:x.use,replace:x.replace});}
else if(s.nodes&&s.nodes[p]&&ffAvail(s,p,'animate-obelisk-nodes'))out.push({type:'ploy',player:p,ploy:'animate-obelisk-nodes'});
if((cur||counter)&&eqHas(s,p,'matrix-manipulator')&&!(s.manipUsed&&s.manipUsed[p])&&findGeo(s,p))out.push({type:'ploy',player:p,ploy:'matrix-manipulator'});return out;}
const findGeo=(s,p)=>Object.values(s.operatives).find(o=>o.owner===p&&o.typeId==='geomancer'&&!o.removed&&o.placed!==false);
export function legalActions(s,geo=defaultGeo){
if(s.phase==='ended')return[];
if(s.react)return reactActions(s,geo);
if(s.blazePend)return blazeActions(s);
if(s.rally)return rallyActions(s,geo);
if(s.phase==='deploy'){const d=s.deploy;if(d.step==='zone')return Object.keys(d.zones).map(z=>({type:'selectZone',player:s.initiative,zone:z}));
if(d.step==='equip'){const out=[];for(const it of eqPending(s,d.cur)){out.push({type:'placeItem',player:d.cur,item:it.id});out.push({type:'skipItem',player:d.cur,item:it.id});}return out;}
return Object.values(s.operatives).filter(o=>o.owner===d.cur&&o.placed===false&&!o.removed).map(o=>({type:'deploy',operativeId:o.id,player:d.cur}));}
if(s.phase==='strategy')return[{type:'passGambit',player:s.turn},...gambitActions(s,s.turn)];
if(s.fight)return fightActions(s);
const p=s.active,out=[];
if(s.current){const o=s.operatives[s.current];for(const k of Object.keys(ACTIONS))if(canDo(s,o,k,geo))out.push(...actionOpts(s,o,k,geo));out.push({type:'endActivation',operativeId:o.id});out.push(...ployActions(s,p,true));return out;}
const r=readyOps(s,p);
if(r.length){for(const o of r)for(const order of['engage','conceal'])out.push({type:'activate',operativeId:o.id,order});out.push(...ployActions(s,p,false));return out;}
const saved=s.mode;s.mode='counteract';
for(const o of ops(s,p))if(!o.ready&&!o.counteracted&&o.order==='engage')for(const k of Object.keys(ACTIONS)){if(ACTIONS[k].ap!==1)continue;const tmp={...o,spent:0,done:[]};if(canDo(s,tmp,k,geo))out.push(...actionOpts(s,o,k,geo));}
s.mode=saved;out.push({type:'declineCounteract',player:p});out.push(...ployActions(s,p,false,true));return out;}

function rallyActions(s,geo){const out=[{type:'rallyEnd',player:s.rally.player}];for(const id of s.rally.left){out.push({type:'rallyMove',kind:geo.inEnemyControlRange(s,id)?'fallBack':'dash',operativeId:id});out.push({type:'rallySkip',operativeId:id});}return out;}
function rallyDone(s,id){if(id)s.rally.left=s.rally.left.filter(x=>x!==id);if(!s.rally.left.length){s.rally=null;s.turn=nextP(s,s.turn);}}
function chk(r,i,done){if(!Number.isInteger(i)||i<0||i>=done.length||done[i])throw new Error('illegal action: die');}
function reactApply(s,ev,a,geo){const r=s.react,rng=createRng(s.rng),p=a.player;
if(r.kind==='redeem'){ffSpend(s,ev,p,a.ploy);for(const id of r.targets){const q=s.operatives[id];if(q&&!q.removed)giveBlaze(s,ev,q,p);}s.react=null;return;}
if((r.kind==='shoot'&&r.window==='target')||r.kind==='fightTarget'){ffSpend(s,ev,p,a.ploy);
if(r.kind==='shoot'){const from=r.seq[0];r.seq=[{id:a.target,cover:from.cover,obscured:from.obscured}];ev.push({t:'redirect',ploy:a.ploy,to:a.target});r.window=null;s.rng=rng.state;runShoot(s,ev,geo);}
else{s.fight.defenderId=a.target;ev.push({t:'redirect',ploy:a.ploy,to:a.target});s.react=null;s.rng=rng.state;fightProceed(s,ev,geo);}return;}
if(r.kind==='shoot'){const c=r.cur;
if(r.window==='attack'){if(a.ploy==='command-reroll'){chk(r,a.die,c.pool.done);ffSpend(s,ev,p,a.ploy);rerollDie(rng,c.pool.rolls,c.pool.done,a.die);ev.push({t:'reroll',player:p,die:a.die});}
else{const idx=(a.dice||[]).filter((i,k,arr)=>arr.indexOf(i)===k);if(!idx.length)throw new Error('illegal action: die');idx.forEach(i=>chk(r,i,c.pool.done));ffSpend(s,ev,p,a.ploy);idx.forEach(i=>rerollDie(rng,c.pool.rolls,c.pool.done,i));ev.push({t:'reroll',player:p,dice:idx});}}
else if(r.window==='defence'){chk(r,a.die,c.def.done);ffSpend(s,ev,p,a.ploy);rerollDie(rng,c.def.rolls,c.def.done,a.die);ev.push({t:'reroll',player:p,die:a.die});}
else if(r.window==='damage'){ffSpend(s,ev,p,a.ploy);c.ignore=true;c.passed.damage=true;}
r.window=null;s.rng=rng.state;runShoot(s,ev,geo);return;}
if(r.kind==='fight'){const sd=rxFightSide(s,p),pool=r.pre[sd.key].pool;
if(a.ploy==='command-reroll'){chk(r,a.die,pool.done);ffSpend(s,ev,p,a.ploy);rerollDie(rng,pool.rolls,pool.done,a.die);ev.push({t:'reroll',player:p,die:a.die});}
else{const idx=(a.dice||[]).filter((i,k,arr)=>arr.indexOf(i)===k);if(!idx.length)throw new Error('illegal action: die');idx.forEach(i=>chk(r,i,pool.done));ffSpend(s,ev,p,a.ploy);idx.forEach(i=>rerollDie(rng,pool.rolls,pool.done,i));ev.push({t:'reroll',player:p,dice:idx});}
r.passes=0;r.idx++;s.rng=rng.state;fightWin(s,ev,geo);return;}
if(r.kind==='strike'){ffSpend(s,ev,p,a.ploy);strikeResume(s,ev,r,true);}}
function reactPass(s,ev,geo){const r=s.react;
if(r.kind==='redeem'){s.react=null;return;}
if((r.kind==='shoot'&&r.window==='target')||r.kind==='fightTarget'){if(r.kind==='shoot'){r.window=null;runShoot(s,ev,geo);}else{s.react=null;fightProceed(s,ev,geo);}return;}
if(r.kind==='shoot'){r.cur.passed[r.window]=true;r.window=null;runShoot(s,ev,geo);return;}
if(r.kind==='fight'){r.passes++;r.idx++;fightWin(s,ev,geo);return;}
if(r.kind==='strike')strikeResume(s,ev,r,false);}
function strikeResume(s,ev,r,ignore){const f=s.fight,mo=s.operatives[r.attackerId],oo=s.operatives[r.targetId];s.react=null;const dmg=ignore?0:r.dmg;oo.wounds-=dmg;
ev.push({t:'fightStrike',operativeId:mo.id,die:r.die,damage:dmg,auto:r.auto,ignored:ignore});if(oo.wounds<=0){endFight(s,ev);return;}if(r.turnAfter)f.turn=r.turnAfter;stepFight(s,ev);}
function ployApply(s,ev,a,geo){const p=a.player;
if(a.ploy==='matrix-manipulator'){s.manip=s.manip||{};s.manip[p]=findGeo(s,p).id;s.manipUsed=s.manipUsed||{};s.manipUsed[p]=true;ev.push({t:'ploy',player:p,ploy:a.ploy});return;}
if(a.ploy==='animate-obelisk-nodes'){const v=plCheckAnimate(s,p,a.nodes,geo);if(!v.ok)throw new Error('illegal gambit: '+v.reason);ffSpend(s,ev,p,a.ploy);s.nodes[p]=a.nodes.map(n=>({x:n.x,y:n.y}));ev.push({t:'nodes',player:p});plRefresh(s);advance(s,ev);return;}
if(a.ploy==='nodal-response'){const ok=nodalOptions(s,p).some(x=>x.use===a.use&&x.replace===a.replace);if(!ok)throw new Error('illegal action: nodal');ffSpend(s,ev,p,a.ploy,a.replace?1:2);
if(a.replace)s.gam.ploys[p]=s.gam.ploys[p].filter(x=>x!==a.replace);s.gam.ploys[p].push(a.use);if(!s.gam.used[p].includes(a.use))s.gam.used[p].push(a.use);ev.push({t:'nodal',player:p,use:a.use,replace:a.replace});}}
export function applyAction(state,action,geo=defaultGeo){
if(!legalActions(state,geo).some(a=>key(a)===key(action)))throw new Error('illegal action: '+key(action));
GEO=geo;const s=structuredClone(state),ev=[];
const afterActivation=()=>{removeDead(s,ev);advance(s,ev);};
switch(action.type){
case'selectZone':{const d=s.deploy,zs=Object.keys(d.zones),other=zs.find(z=>z!==action.zone);d.assign={};d.assign[s.initiative]=action.zone;for(const p of s.order)if(p!==s.initiative)d.assign[p]=other;ev.push({t:'selectZone',player:s.initiative,zone:action.zone});startPlace(s);break;}
case'deploy':{const o=s.operatives[action.operativeId],v=geo.validateDeploy(s,o.id,action.x,action.y);if(!v.ok)throw new Error('illegal deploy: '+v.reason);o.pos={x:action.x,y:action.y};if(v.lv!==undefined)o.lv=v.lv;o.placed=true;o.order='conceal';ev.push({t:'deploy',operativeId:o.id,at:[action.x,action.y]});stepDeploy(s,ev,o.owner);break;}
case'useGambit':applyGambit(s,ev,action,geo);s.passes=0;if(!s.rally)s.turn=nextP(s,s.turn);break;
case'rallyMove':{const o=s.operatives[action.operativeId],or=plOrator(s,o.owner),before=geo.distance(s,o.id,or.id),v=geo.validateMove(s,o.id,action.kind,action.path,{cap:3});if(!v.ok)throw new Error('illegal move: '+v.reason);if(v.escaped)throw new Error('illegal move: rally');
o.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)o.lv=v.lv;if(!(geo.distance(s,o.id,or.id)<before-1e-9&&(geo.visible(o,or)||geo.visible(or,o))))throw new Error('illegal move: rally');
ev.push({t:'move',operativeId:o.id,kind:action.kind,cost:v.cost,end:v.end,path:action.path});rallyDone(s,o.id);break;}
case'rallySkip':rallyDone(s,action.operativeId);break;
case'rallyEnd':s.rally.left=[];rallyDone(s,null);break;
case'placeItem':case'skipItem':eqPlace(s,ev,action,geo);stepEquip(s,ev,action.player);break;
case'reaction':reactApply(s,ev,action,geo);break;
case'passReaction':reactPass(s,ev,geo);break;
case'ploy':ployApply(s,ev,action,geo);break;
case'passGambit':s.passes++;ev.push({t:'passGambit',player:s.turn});
if(s.passes>=s.order.length){s.phase='firefight';s.active=s.initiative;s.mode=null;ev.push({t:'firefight'});if(!anyReady(s))endFirefight(s,ev);else advanceFrom(s,s.active,ev,true);}else s.turn=nextP(s,s.turn);break;
case'activate':{const o=s.operatives[action.operativeId];o.order=action.order;o.spent=0;o.done=[];o.heavyUsed=false;o.stunActive=!!o.stun;o.sermonAct=plWithin(s,o);eqActivate(s,ev,o);s.current=o.id;ev.push({t:'activate',operativeId:o.id,order:o.order});if(blazeStart(s,ev,o)&&o.wounds<=0){s.current=null;removeDead(s,ev);advance(s,ev);}break;}
case'performAction':{doAction(s,action,ev,geo);if(s.operatives[action.operativeId].escaped){s.current=null;advance(s,ev);}else if(action.kind!=='fight'&&!s.react)settle(s,ev);break;}
case'blazeChoice':blazeChoose(s,ev,action);break;
case'endActivation':{const o=s.operatives[action.operativeId];o.aplPen=0;s.manip={};if(o.stunActive){o.stun=false;o.stunActive=false;}o.sermonAct=false;eqEndActivation(s);o.ready=false;s.current=null;ev.push({t:'expended',operativeId:o.id});afterActivation();break;}
case'counteract':{const o=s.operatives[action.operativeId];o.counteracted=true;s.mode='counteract';doAction(s,action,ev,geo);if(action.kind!=='fight'&&!s.react){s.mode=null;afterActivation();}break;}
case'fightWeapon':{s.fight.dw=action.weapon;rollFight(s,ev,geo);break;}
case'fightStrike':fightResolve(s,ev,action,false);break;
case'fightBlock':fightResolve(s,ev,action,true);break;
case'declineCounteract':advance(s,ev);break;}
if(eqMines(s,ev,geo))removeDead(s,ev);
if(s.joint)jointCheck(s,ev);
plRefresh(s);
return{state:s,events:ev};}
function doAction(s,a,ev,geo){const o=s.operatives[a.operativeId];
if(MOVES.has(a.kind)){const v=geo.validateMove(s,o.id,a.kind,a.path,{counteract:s.mode==='counteract'});if(!v.ok)throw new Error('illegal move: '+v.reason);if(v.end){o.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)o.lv=v.lv;ev.push({t:'move',operativeId:o.id,kind:a.kind,cost:v.cost,end:v.end,path:a.path});if(v.escaped){o.removed=true;o.escaped=true;o.ready=false;s.joint.escaped++;ev.push({t:'escaped',operativeId:o.id});}}}
if(s.mode!=='counteract'){o.spent+=ACTIONS[a.kind].ap;o.done.push(a.kind);}
ev.push({t:'action',operativeId:o.id,kind:a.kind});
if(a.kind==='fight'){const t=s.operatives[a.target];s.fight={attackerId:o.id,defenderId:t.id,aw:a.weapon,dw:null,step:'weapon',counteract:s.mode==='counteract'};const red=ffRedirect(s,t,geo);if(red.length){s.react={kind:'fightTarget',window:'target',player:t.owner,red};}else fightProceed(s,ev,geo);}
if(a.kind==='sabotage'){s.joint.sabotaged[a.marker]=true;ev.push({t:'sabotage',marker:a.marker,operativeId:o.id});}
if(MISSION_ACTIONS[a.kind])applyMissionAction(s,ev,o,a.kind,a.marker);
if(a.kind==='shoot')doShoot(s,o,a,ev,geo);
if(a.kind==='ammoResupply'||a.kind==='stunGrenade'||a.kind==='smokeGrenade')eqAction(s,ev,o,a,geo);
if(a.kind==='sanctificationOrb')orbAct(s,ev,o,a,geo);}
function advance(s,ev){s.manip={};if(!anyReady(s)){endFirefight(s,ev);return;}advanceFrom(s,s.active,ev,false);}
function advanceFrom(s,p,ev,stay){let q=stay?p:nextP(s,p);for(let i=0;i<s.order.length;i++){if(readyOps(s,q).length||opponentsReady(s,q)){s.active=q;return;}q=nextP(s,q);}s.active=q;}
const opponentsReady=(s,p)=>s.order.some(x=>x!==p&&readyOps(s,x).length>0);
function endFirefight(s,ev){if(s.mission)missionEndTp(s,ev,GEO||defaultGeo);if(s.tp>=s.maxTp){s.phase='ended';ev.push({t:'battleEnded'});}else beginTp(s,ev);}
function removeDead(s,ev){for(const o of Object.values(s.operatives))if(!o.removed&&o.wounds<=0){const rd=s.react?null:redeemCheck(s,o,GEO||defaultGeo);o.removed=true;o.ready=false;ev.push({t:'incapacitated',operativeId:o.id});onIncapacitated(s,ev,o);if(rd)s.react=rd;}}
function settle(s,ev){removeDead(s,ev);const c=s.current&&s.operatives[s.current];if(c&&c.removed){s.current=null;advance(s,ev);}}
function fightActions(s){const f=s.fight,out=[];
if(f.step==='weapon'){const d=s.operatives[f.defenderId];for(const i of meleeIdx(d))out.push({type:'fightWeapon',operativeId:d.id,weapon:i});return out;}
const isA=f.turn===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a;
for(const die of['n','c'])if(me[die]>0){out.push({type:'fightStrike',operativeId:f.turn,die});
for(const b of die==='n'?(opp.n&&!opp.brutal?['n']:[]):['n','c'].filter(k=>opp[k]>0))out.push({type:'fightBlock',operativeId:f.turn,die,blocks:b});}
return out;}
function rollFight(s,ev,geo){const f=s.fight,A=s.operatives[f.attackerId],D=s.operatives[f.defenderId],rng=createRng(s.rng),oth=s.order.find(p=>p!==s.initiative)||s.initiative;
const mk=(me,opp,wi)=>{if(wi===null)return null;const w=me.weapons[wi],inj=me.wounds<me.maxWounds/2,as=geo.assists(s,me.id,opp.id),hit=Math.max(2,w.hit+(inj?1:0)-as),
pur=eqHas(s,me.owner,'purity-seals')&&eqFree(s,me.owner,'purity')&&(s.teams||{})[me.owner]==='sanctifiers',wmod={...w,wr:plMergeWr(w.wr,plMeleeFx(s,me,me.id===f.attackerId))};
return{wi,hit,as,pur,wmod,pool:rollPool(rng,wmod,hit)};};
s.react={kind:'fight',window:'attack',pre:{a:mk(A,D,f.aw),d:mk(D,A,f.dw)},order:[s.initiative,oth],idx:0,passes:0,player:null};s.rng=rng.state;fightWin(s,ev,geo);}
function rxFightSide(s,p){const f=s.fight,A=s.operatives[f.attackerId],D=s.operatives[f.defenderId];if(A.owner===p&&s.react.pre.a)return{key:'a',me:A,opp:D};if(D.owner===p&&s.react.pre.d)return{key:'d',me:D,opp:A};return null;}
function rxFightActions(s,p){const sd=rxFightSide(s,p);if(!sd)return[];const pool=s.react.pre[sd.key].pool,out=[];
if(ffAvail(s,p,'command-reroll'))pool.done.forEach((dn,i)=>{if(!dn)out.push({type:'reaction',player:p,ploy:'command-reroll',die:i});});
if(ffAvail(s,p,'ardent-eradication')&&ffArdentOk(s,sd.me,sd.opp)&&pool.done.some(x=>!x))out.push({type:'reaction',player:p,ploy:'ardent-eradication'});return out;}
function fightWin(s,ev,geo){const r=s.react;while(r.passes<2){const p=r.order[r.idx%2];if(rxFightActions(s,p).length){r.window='attack';r.player=p;return;}r.passes++;r.idx++;}fightFinal(s,ev,geo);}
function fightFinal(s,ev,geo){const f=s.fight,A=s.operatives[f.attackerId],D=s.operatives[f.defenderId],pre=s.react.pre;s.react=null;
const fin=(me,opp,x)=>{if(!x)return{n:0,c:0,rolls:[]};const mm=wrMap(me.weapons[x.wi]),p=finishPool(x.pool,x.wmod,{purity:x.pur});if(p.purityUsed)s.eq.use[me.owner].purity=s.tp;
if(mm.limited!==undefined){me.used=me.used||{};me.used[me.weapons[x.wi].name]=(me.used[me.weapons[x.wi].name]||0)+1;}
if(p.devastating)opp.wounds-=p.devastating;if(p.stun)opp.stun=true;
return{n:p.n,c:p.c,rolls:p.rolls,hit:x.hit,assists:x.as,brutal:!!mm.brutal,shock:!!mm.shock,shockUsed:false,devastating:p.devastating};};
f.a=fin(A,D,pre.a);f.d=fin(D,A,pre.d);if(pre.a)dousedClear(A,D,A.weapons[pre.a.wi]);if(pre.d)dousedClear(D,A,D.weapons[pre.d.wi]);f.step='resolve';f.turn=f.attackerId;
ev.push({t:'fightRoll',attacker:A.id,defender:D.id,a:{...f.a},d:{...f.d}});
if(D.wounds<=0||A.wounds<=0){f.a.n=f.a.c=f.d.n=f.d.c=0;}stepFight(s,ev);}
function fightProceed(s,ev,geo){const t=s.operatives[s.fight.defenderId],dws=meleeIdx(t);if(dws.length<=1){s.fight.dw=dws.length?dws[0]:null;rollFight(s,ev,geo);}}
function strikeOpt(s,mo,oo,dmg,die){if(die!=='n'||dmg<=0)return null;return ffIgnoreOk(s,mo,oo);}
function stepFight(s,ev){const f=s.fight;for(;;){const isA=f.turn===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a,mine=me.n+me.c,theirs=opp.n+opp.c;
if(mine&&theirs)return;
if(mine){const mo=s.operatives[f.turn],oo=s.operatives[isA?f.defenderId:f.attackerId],w=mo.weapons[isA?f.aw:f.dw];
for(const die of['c','n'])while(me[die]>0){me[die]--;const dmg=plDmg(s,mo,oo,w,die==='n'?0:1,true);shock(me,opp,die);const pl=strikeOpt(s,mo,oo,dmg,die);if(pl){s.react={kind:'strike',window:'strike',player:oo.owner,ploy:pl,attackerId:mo.id,targetId:oo.id,dmg,die,auto:true,turnAfter:null};return;}oo.wounds-=dmg;if(die==='c')blazeOnDamage(s,ev,mo,oo,w,dmg>0);ev.push({t:'fightStrike',operativeId:mo.id,die,damage:dmg,auto:true});if(oo.wounds<=0){endFight(s,ev);return;}}
endFight(s,ev);return;}
if(theirs){f.turn=isA?f.defenderId:f.attackerId;continue;}
endFight(s,ev);return;}}
function fightResolve(s,ev,a,isBlock){const f=s.fight,isA=a.operativeId===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a,mo=s.operatives[a.operativeId],oo=s.operatives[isA?f.defenderId:f.attackerId],wi=isA?f.aw:f.dw;
me[a.die]--;
if(isBlock){opp[a.blocks]--;ev.push({t:'fightBlock',operativeId:mo.id,die:a.die,blocks:a.blocks});}
else{const dmg=plDmg(s,mo,oo,mo.weapons[wi],a.die==='n'?0:1,true);shock(me,opp,a.die);const pl=strikeOpt(s,mo,oo,dmg,a.die);if(pl){s.react={kind:'strike',window:'strike',player:oo.owner,ploy:pl,attackerId:mo.id,targetId:oo.id,dmg,die:a.die,auto:false,turnAfter:isA?f.defenderId:f.attackerId};return;}oo.wounds-=dmg;if(a.die==='c')blazeOnDamage(s,ev,mo,oo,mo.weapons[wi],dmg>0);ev.push({t:'fightStrike',operativeId:mo.id,die:a.die,damage:dmg});if(oo.wounds<=0){endFight(s,ev);return;}}
f.turn=isA?f.defenderId:f.attackerId;stepFight(s,ev);}
function endFight(s,ev){const f=s.fight;s.fight=null;ev.push({t:'fightEnd',attacker:f.attackerId,defender:f.defenderId});removeDead(s,ev);
if(f.counteract){s.mode=null;advance(s,ev);return;}
if(s.operatives[f.attackerId].removed){s.current=null;advance(s,ev);}}
function doShoot(s,o,a,ev,geo){const w=o.weapons[a.weapon],m=wrMap(w),hit=o.wounds<o.maxWounds/2?w.hit+1:w.hit,prim=s.operatives[a.target],pc=geo.cover(s,o.id,prim.id),seq=[{id:prim.id,cover:pc.cover,obscured:pc.obscured}],sec=a.secondary||[];
if(m.blast!==undefined)for(const id of geo.within(s,prim.id,m.blast,[o.id]))seq.push({id,cover:pc.cover,obscured:pc.obscured});
else if(m.torrent!==undefined||m['twin-torrent']){const valid=new Set(geo.shootTargets(s,o.id,{seek:seekOf(m)}));
if(m['twin-torrent']&&sec.length>1)throw new Error('illegal action: too many secondary targets');
if(m.torrent===0&&!m['twin-torrent']&&sec.length)throw new Error('illegal action: no secondary targets');
for(const id of sec){if(id===prim.id||!valid.has(id))throw new Error('illegal action: invalid secondary '+id);if(!m['twin-torrent']&&!(geo.distance(s,prim.id,id)<=m.torrent))throw new Error('illegal action: secondary out of range '+id);const c2=geo.cover(s,o.id,id);seq.push({id,cover:c2.cover,obscured:c2.obscured});}}
else if(sec.length)throw new Error('illegal action: weapon has no secondary targets');
const r=s.react={kind:'shoot',attackerId:o.id,weapon:a.weapon,hit,counteract:s.mode==='counteract',seq,i:0,cur:null,window:null,player:null};
if(m.blast===undefined&&m.torrent===undefined&&!m['twin-torrent']){const red=ffRedirect(s,prim,geo);if(red.length){r.window='target';r.player=prim.owner;r.red=red;return;}}
runShoot(s,ev,geo);}
function rxAttackActions(s,r){const o=s.operatives[r.attackerId],p=o.owner,c=r.cur,t=s.operatives[r.seq[r.i].id],out=[];
if(ffAvail(s,p,'command-reroll'))c.pool.done.forEach((dn,i)=>{if(!dn)out.push({type:'reaction',player:p,ploy:'command-reroll',die:i});});
if(ffAvail(s,p,'ardent-eradication')&&ffArdentOk(s,o,t)&&c.pool.done.some(x=>!x))out.push({type:'reaction',player:p,ploy:'ardent-eradication'});return out;}
function rxDefenceActions(s,r){const t=s.operatives[r.seq[r.i].id],p=t.owner,c=r.cur,out=[];if(ffAvail(s,p,'command-reroll'))c.def.done.forEach((dn,i)=>{if(!dn)out.push({type:'reaction',player:p,ploy:'command-reroll',die:i});});return out;}
function runShoot(s,ev,geo){const r=s.react,o=s.operatives[r.attackerId],w=o.weapons[r.weapon],m=wrMap(w),rng=createRng(s.rng),tm=s.teams||{};
for(;;){
if(r.i>=r.seq.length){if(m.hot){const dd=rng.d6();if(dd<r.hit){o.wounds-=dd*2;ev.push({t:'hot',operativeId:o.id,damage:dd*2});}}
if(m.limited!==undefined){if(w.eq){for(const q of ops(s,o.owner)){q.used=q.used||{};q.used[w.name]=(q.used[w.name]||0)+1;}}else{o.used=o.used||{};o.used[w.name]=(o.used[w.name]||0)+1;}}
if(m.heavy)o.heavyUsed=true;s.rng=rng.state;const rr=s.react;s.react=null;if(rr.counteract){s.mode=null;removeDead(s,ev);advance(s,ev);}else settle(s,ev);return;}
const e=r.seq[r.i],t=s.operatives[e.id];
if(!r.cur){const fx=plShootFx(s,o,t,w),sm=eqSmoke(s,o,t),wmod={atk:w.atk,hit:r.hit,dmg:[plDmg(s,o,t,w,0,false),plDmg(s,o,t,w,1,false)],wr:plMergeWr(w.wr,fx.wr)};
r.cur={stage:'attack',wmod,fx,pool:rollPool(rng,wmod,r.hit),obscured:e.obscured||sm,passed:{},
purity:eqHas(s,o.owner,'purity-seals')&&eqFree(s,o.owner,'purity')&&tm[o.owner]==='sanctifiers',ic:eqHas(s,t.owner,'imperial-cult-symbols')&&eqFree(s,t.owner,'ic')&&plBenefit(s,t),ps:eqHas(s,t.owner,'phase-shifter')&&eqFree(s,t.owner,'ps')&&t.typeId==='geomancer'};}
const c=r.cur;
if(c.stage==='attack'){if(!c.passed.attack&&rxAttackActions(s,r).length){s.rng=rng.state;r.window='attack';r.player=o.owner;return;}c.stage='defence';
const pf=finishPool(c.pool,c.wmod,{obscured:c.obscured,purity:c.purity});c.pf=pf;let nn=pf.n,cc=pf.c,pierce=pf.pierce;c.icUsed=false;c.psUsed=false;
if(c.ic&&cc>0){cc--;nn++;c.icUsed=true;}if(c.ps&&pierce>0){pierce--;c.psUsed=true;}
const mm=wrMap(c.wmod),dice=Math.max(0,3-pierce),free=e.cover&&!mm.saturate&&dice>0?1:0;let dr=Array.from({length:dice-free},()=>rng.d6());const dd=dr.map(()=>false);
if(c.fx.defReroll){const f=dr.filter(x=>x===1||(x!==6&&x<t.save));if(f.length){const cnt={};for(const x of f)cnt[x]=(cnt[x]||0)+1;const v=+Object.entries(cnt).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0][0];dr=dr.map((x,i)=>{if(x===v){dd[i]=true;return rng.d6();}return x;});}}
c.def={rolls:dr,done:dd,free};c.att={n:nn,c:cc};}
if(c.stage==='defence'){if(!c.passed.defence&&rxDefenceActions(s,r).length){s.rng=rng.state;r.window='defence';r.player=t.owner;return;}c.stage='damage';
const def=classify(c.def.rolls,t.save);def.n+=c.def.free;c.defc=def;c.res=bestBlock(c.att,def,c.wmod.dmg);}
if(c.stage==='damage'){const ig=ffIgnoreOk(s,o,t);if(c.res.normalsLeft>0&&ig&&!c.passed.damage){s.rng=rng.state;r.window='damage';r.player=t.owner;r.ploy=ig;return;}}
const dmg=Math.max(0,c.res.damage-(c.ignore?c.wmod.dmg[0]:0))+c.pf.devastating;
if(c.pf.purityUsed)s.eq.use[o.owner].purity=s.tp;if(c.icUsed)s.eq.use[t.owner].ic=s.tp;if(c.psUsed)s.eq.use[t.owner].ps=s.tp;
t.wounds-=dmg;if(c.pf.stun)t.stun=true;blazeOnDamage(s,ev,o,t,w,c.res.critsLeft>0||c.pf.devastating>0);dousedClear(o,t,w);
ev.push({t:'shoot',attacker:o.id,target:t.id,purityUsed:c.pf.purityUsed,icUsed:c.icUsed,psUsed:c.psUsed,attackRolls:c.pf.rolls,defenceRolls:c.def.rolls,attack:c.att,defence:c.defc,damage:dmg,devastating:c.pf.devastating,stun:c.pf.stun,ignored:!!c.ignore});
r.i++;r.cur=null;}}
function shock(me,opp,die){if(die==='c'&&me.shock&&!me.shockUsed){me.shockUsed=true;if(opp.n>0)opp.n--;else if(opp.c>0)opp.c--;}}
