import{createRng}from'./rng.js';import{shoot,attackPool,wrMap}from'./dice.js';import{initJoint,jointTargets,jointReinforce,jointCheck}from'./joint.js';import{initMission,missionStartTp,missionTargets,applyMissionAction,onIncapacitated,missionEndTp,MISSION_ACTIONS}from'./mission.js';
export const ACTIONS={reposition:{ap:1},dash:{ap:1},fallBack:{ap:2},charge:{ap:1},shoot:{ap:1},fight:{ap:1},sabotage:{ap:1},secure:{ap:1},loot:{ap:1},transmit:{ap:1},pickUpMarker:{ap:1,todo:true},placeMarker:{ap:1,todo:true}};
export const defaultGeo={contests:()=>false,distance:()=>0,within:()=>[],assists:()=>0,validateMove:()=>({ok:true}),inEnemyControlRange:()=>false,shootTargets:()=>[],fightTargets:()=>[],cover:()=>({cover:false,obscured:false})};
let GEO=null;
const MOVES=new Set(['reposition','dash','fallBack','charge']);
const ops=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed);
const readyOps=(s,p)=>ops(s,p).filter(o=>o.ready);
const nextP=(s,p)=>s.order[(s.order.indexOf(p)+1)%s.order.length];
const anyReady=s=>s.order.some(p=>readyOps(s,p).length>0);
const key=a=>[a.type,a.kind,a.operativeId,a.order,a.weapon,a.target,a.die,a.blocks,a.marker].join('|');
const aplEff=o=>o.apl-(o.stun?1:0);
const exhausted=(o,w)=>{const m=wrMap(w);return m.limited!==undefined&&((o.used||{})[w.name]||0)>=m.limited;};
const moved=o=>o.done.some(k=>MOVES.has(k));
const meleeIdx=o=>o.weapons.map((w,i)=>w.type==='melee'&&!exhausted(o,w)?i:-1).filter(i=>i>=0);
const seekOf=m=>m.seek?'all':m['seek-light']?'light':null;
function shootOpts(s,o,geo){const out=[],ty=s.mode==='counteract'?'counteract':'performAction';o.weapons.forEach((w,i)=>{if(w.type!=='ranged'||exhausted(o,w))return;const m=wrMap(w);if(o.order!=='engage'&&!m.silent)return;if(m.heavy&&moved(o))return;
let ts=geo.shootTargets(s,o.id,{seek:seekOf(m)});if(m.range!==undefined)ts=ts.filter(t=>geo.distance(s,o.id,t)<=m.range);for(const t of ts)out.push({type:ty,kind:'shoot',operativeId:o.id,weapon:i,target:t});});return out;}
export function createGame({seed=1,players,operatives,firstInitiative,turningPoints=4,mission=null,joint=null}){
const s={rng:seed>>>0,tp:0,maxTp:turningPoints,phase:'strategy',order:players.map(p=>p.id),cp:Object.fromEntries(players.map(p=>[p.id,0])),operatives:{},initiative:firstInitiative??players[0].id,passes:0,turn:null,active:null,current:null,mode:null};
for(const o of operatives)s.operatives[o.id]={...o,maxWounds:o.wounds,order:'conceal',ready:true,spent:0,done:[],counteracted:false,removed:false};
if(joint){initJoint(s,joint);if(firstInitiative===undefined){const rng=createRng(s.rng);let a=0,b=0;while(a===b){a=rng.d6();b=rng.d6();}s.rng=rng.state;s.initiative=a>b?s.order[0]:s.order[1];}}
if(mission){const rng=createRng(s.rng);const c=mission.critOp??Math.ceil(rng.d6()/2);s.rng=rng.state;initMission(s,{markers:mission.markers,critOp:c});}
beginTp(s,[]);return s;}
function beginTp(s,ev){s.tp++;if(s.mission)missionStartTp(s);
if(s.tp>1){const rng=createRng(s.rng);let w=null;
while(w===null){const r=s.order.map(p=>[p,rng.d6()]),top=Math.max(...r.map(x=>x[1])),win=r.filter(x=>x[1]===top);if(win.length===1)w=win[0][0];else if(win.length===r.length){w=nextP(s,s.initiative);}}
s.rng=rng.state;s.initiative=w;}
for(const p of s.order)s.cp[p]+=(s.tp>1&&p!==s.initiative)?2:1;
for(const o of Object.values(s.operatives)){if(!o.removed){o.ready=true;}o.counteracted=false;o.spent=0;o.done=[];}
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
case'secure':case'loot':case'transmit':return missionTargets(s,o,kind,geo).length>0;
case'sabotage':return jointTargets(s,o,kind,geo).length>0;default:return false;}};
function actionOpts(s,o,kind,geo){const ty=s.mode==='counteract'?'counteract':'performAction';if(kind==='fight'){const out=[];for(const t of geo.fightTargets(s,o.id))for(const i of meleeIdx(o))out.push({type:ty,kind,operativeId:o.id,weapon:i,target:t});return out;}if(kind==='shoot')return shootOpts(s,o,geo);if(kind==='sabotage')return jointTargets(s,o,kind,geo).map(mk=>({type:ty,kind,operativeId:o.id,marker:mk}));if(MISSION_ACTIONS[kind])return missionTargets(s,o,kind,geo).map(mk=>({type:ty,kind,operativeId:o.id,marker:mk}));
return[{type:s.mode==='counteract'?'counteract':'performAction',kind,operativeId:o.id}];}
export function legalActions(s,geo=defaultGeo){
if(s.phase==='ended')return[];
if(s.phase==='strategy')return[{type:'passGambit',player:s.turn}];
if(s.fight)return fightActions(s);
const p=s.active,out=[];
if(s.current){const o=s.operatives[s.current];for(const k of Object.keys(ACTIONS))if(canDo(s,o,k,geo))out.push(...actionOpts(s,o,k,geo));out.push({type:'endActivation',operativeId:o.id});return out;}
const r=readyOps(s,p);
if(r.length){for(const o of r)for(const order of['engage','conceal'])out.push({type:'activate',operativeId:o.id,order});return out;}
const saved=s.mode;s.mode='counteract';
for(const o of ops(s,p))if(!o.ready&&!o.counteracted&&o.order==='engage')for(const k of Object.keys(ACTIONS)){if(ACTIONS[k].ap!==1)continue;const tmp={...o,spent:0,done:[]};if(canDo(s,tmp,k,geo))out.push(...actionOpts(s,o,k,geo));}
s.mode=saved;out.push({type:'declineCounteract',player:p});return out;}
export function applyAction(state,action,geo=defaultGeo){
if(!legalActions(state,geo).some(a=>key(a)===key(action)))throw new Error('illegal action: '+key(action));
GEO=geo;const s=structuredClone(state),ev=[];
const afterActivation=()=>{removeDead(s,ev);advance(s,ev);};
switch(action.type){
case'passGambit':s.passes++;ev.push({t:'passGambit',player:s.turn});
if(s.passes>=s.order.length){s.phase='firefight';s.active=s.initiative;s.mode=null;ev.push({t:'firefight'});if(!anyReady(s))endFirefight(s,ev);else advanceFrom(s,s.active,ev,true);}else s.turn=nextP(s,s.turn);break;
case'activate':{const o=s.operatives[action.operativeId];o.order=action.order;o.spent=0;o.done=[];o.heavyUsed=false;o.stunActive=!!o.stun;s.current=o.id;ev.push({t:'activate',operativeId:o.id,order:o.order});break;}
case'performAction':{doAction(s,action,ev,geo);if(s.operatives[action.operativeId].escaped){s.current=null;advance(s,ev);}else if(action.kind!=='fight')settle(s,ev);break;}
case'endActivation':{const o=s.operatives[action.operativeId];if(o.stunActive){o.stun=false;o.stunActive=false;}o.ready=false;s.current=null;ev.push({t:'expended',operativeId:o.id});afterActivation();break;}
case'counteract':{const o=s.operatives[action.operativeId];o.counteracted=true;s.mode='counteract';doAction(s,action,ev,geo);if(action.kind!=='fight'){s.mode=null;afterActivation();}break;}
case'fightWeapon':{s.fight.dw=action.weapon;rollFight(s,ev,geo);break;}
case'fightStrike':fightResolve(s,ev,action,false);break;
case'fightBlock':fightResolve(s,ev,action,true);break;
case'declineCounteract':advance(s,ev);break;}
if(s.joint)jointCheck(s,ev);
return{state:s,events:ev};}
function doAction(s,a,ev,geo){const o=s.operatives[a.operativeId];
if(MOVES.has(a.kind)){const v=geo.validateMove(s,o.id,a.kind,a.path,{counteract:s.mode==='counteract'});if(!v.ok)throw new Error('illegal move: '+v.reason);if(v.end){o.pos={x:v.end[0],y:v.end[1]};ev.push({t:'move',operativeId:o.id,kind:a.kind,cost:v.cost,end:v.end,path:a.path});if(v.escaped){o.removed=true;o.escaped=true;o.ready=false;s.joint.escaped++;ev.push({t:'escaped',operativeId:o.id});}}}
if(s.mode!=='counteract'){o.spent+=ACTIONS[a.kind].ap;o.done.push(a.kind);}
ev.push({t:'action',operativeId:o.id,kind:a.kind});
if(a.kind==='fight'){const t=s.operatives[a.target];s.fight={attackerId:o.id,defenderId:t.id,aw:a.weapon,dw:null,step:'weapon',counteract:s.mode==='counteract'};const dws=meleeIdx(t);if(dws.length<=1){s.fight.dw=dws.length?dws[0]:null;rollFight(s,ev,geo);}}
if(a.kind==='sabotage'){s.joint.sabotaged[a.marker]=true;ev.push({t:'sabotage',marker:a.marker,operativeId:o.id});}
if(MISSION_ACTIONS[a.kind])applyMissionAction(s,ev,o,a.kind,a.marker);
if(a.kind==='shoot')doShoot(s,o,a,ev,geo);}
function advance(s,ev){if(!anyReady(s)){endFirefight(s,ev);return;}advanceFrom(s,s.active,ev,false);}
function advanceFrom(s,p,ev,stay){let q=stay?p:nextP(s,p);for(let i=0;i<s.order.length;i++){if(readyOps(s,q).length||opponentsReady(s,q)){s.active=q;return;}q=nextP(s,q);}s.active=q;}
const opponentsReady=(s,p)=>s.order.some(x=>x!==p&&readyOps(s,x).length>0);
function endFirefight(s,ev){if(s.mission)missionEndTp(s,ev,GEO||defaultGeo);if(s.tp>=s.maxTp){s.phase='ended';ev.push({t:'battleEnded'});}else beginTp(s,ev);}
function removeDead(s,ev){for(const o of Object.values(s.operatives))if(!o.removed&&o.wounds<=0){o.removed=true;o.ready=false;ev.push({t:'incapacitated',operativeId:o.id});onIncapacitated(s,ev,o);}}
function settle(s,ev){removeDead(s,ev);const c=s.current&&s.operatives[s.current];if(c&&c.removed){s.current=null;advance(s,ev);}}
function fightActions(s){const f=s.fight,out=[];
if(f.step==='weapon'){const d=s.operatives[f.defenderId];for(const i of meleeIdx(d))out.push({type:'fightWeapon',operativeId:d.id,weapon:i});return out;}
const isA=f.turn===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a;
for(const die of['n','c'])if(me[die]>0){out.push({type:'fightStrike',operativeId:f.turn,die});
for(const b of die==='n'?(opp.n&&!opp.brutal?['n']:[]):['n','c'].filter(k=>opp[k]>0))out.push({type:'fightBlock',operativeId:f.turn,die,blocks:b});}
return out;}
function rollFight(s,ev,geo){const f=s.fight,A=s.operatives[f.attackerId],D=s.operatives[f.defenderId],rng=createRng(s.rng);
const side=(me,opp,wi)=>{if(wi===null)return{n:0,c:0,rolls:[]};const w=me.weapons[wi],mm=wrMap(w),inj=me.wounds<me.maxWounds/2,as=geo.assists(s,me.id,opp.id),hit=Math.max(2,w.hit+(inj?1:0)-as);
const p=attackPool(rng,w,hit);if(mm.limited!==undefined){me.used=me.used||{};me.used[w.name]=(me.used[w.name]||0)+1;}
if(p.devastating)opp.wounds-=p.devastating;if(p.stun)opp.stun=true;
return{n:p.n,c:p.c,rolls:p.rolls,hit,assists:as,brutal:!!mm.brutal,shock:!!mm.shock,shockUsed:false,devastating:p.devastating};};
f.a=side(A,D,f.aw);f.d=side(D,A,f.dw);s.rng=rng.state;f.step='resolve';f.turn=f.attackerId;
ev.push({t:'fightRoll',attacker:A.id,defender:D.id,a:{...f.a},d:{...f.d}});
if(D.wounds<=0||A.wounds<=0){f.a.n=f.a.c=f.d.n=f.d.c=0;}stepFight(s,ev);}
function stepFight(s,ev){const f=s.fight;for(;;){const isA=f.turn===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a,mine=me.n+me.c,theirs=opp.n+opp.c;
if(mine&&theirs)return;
if(mine){const mo=s.operatives[f.turn],oo=s.operatives[isA?f.defenderId:f.attackerId],w=mo.weapons[isA?f.aw:f.dw];
for(const die of['c','n'])while(me[die]>0){me[die]--;const dmg=w.dmg[die==='n'?0:1];oo.wounds-=dmg;shock(me,opp,die);ev.push({t:'fightStrike',operativeId:mo.id,die,damage:dmg,auto:true});if(oo.wounds<=0){endFight(s,ev);return;}}
endFight(s,ev);return;}
if(theirs){f.turn=isA?f.defenderId:f.attackerId;continue;}
endFight(s,ev);return;}}
function fightResolve(s,ev,a,isBlock){const f=s.fight,isA=a.operativeId===f.attackerId,me=isA?f.a:f.d,opp=isA?f.d:f.a,mo=s.operatives[a.operativeId],oo=s.operatives[isA?f.defenderId:f.attackerId],wi=isA?f.aw:f.dw;
me[a.die]--;
if(isBlock){opp[a.blocks]--;ev.push({t:'fightBlock',operativeId:mo.id,die:a.die,blocks:a.blocks});}
else{const dmg=mo.weapons[wi].dmg[a.die==='n'?0:1];oo.wounds-=dmg;shock(me,opp,a.die);ev.push({t:'fightStrike',operativeId:mo.id,die:a.die,damage:dmg});if(oo.wounds<=0){endFight(s,ev);return;}}
f.turn=isA?f.defenderId:f.attackerId;stepFight(s,ev);}
function endFight(s,ev){const f=s.fight;s.fight=null;ev.push({t:'fightEnd',attacker:f.attackerId,defender:f.defenderId});removeDead(s,ev);
if(f.counteract){s.mode=null;advance(s,ev);return;}
if(s.operatives[f.attackerId].removed){s.current=null;advance(s,ev);}}
function doShoot(s,o,a,ev,geo){const w=o.weapons[a.weapon],m=wrMap(w),rng=createRng(s.rng),hit=o.wounds<o.maxWounds/2?w.hit+1:w.hit,prim=s.operatives[a.target],pc=geo.cover(s,o.id,prim.id),seq=[[prim,pc]],sec=a.secondary||[];
if(m.blast!==undefined)for(const id of geo.within(s,prim.id,m.blast,[o.id]))seq.push([s.operatives[id],pc]);
else if(m.torrent!==undefined||m['twin-torrent']){const valid=new Set(geo.shootTargets(s,o.id,{seek:seekOf(m)}));
if(m['twin-torrent']&&sec.length>1)throw new Error('illegal action: too many secondary targets');
if(m.torrent===0&&!m['twin-torrent']&&sec.length)throw new Error('illegal action: no secondary targets');
for(const id of sec){if(id===prim.id||!valid.has(id))throw new Error('illegal action: invalid secondary '+id);if(!m['twin-torrent']&&!(geo.distance(s,prim.id,id)<=m.torrent))throw new Error('illegal action: secondary out of range '+id);seq.push([s.operatives[id],geo.cover(s,o.id,id)]);}}
else if(sec.length)throw new Error('illegal action: weapon has no secondary targets');
for(const[t,c]of seq){const r=shoot(rng,{atk:w.atk,hit,dmg:w.dmg,wr:w.wr},{save:t.save,cover:c.cover,obscured:c.obscured});t.wounds-=r.damage;if(r.stun)t.stun=true;ev.push({t:'shoot',attacker:o.id,target:t.id,...r});}
if(m.hot){const d=rng.d6();if(d<hit){o.wounds-=d*2;ev.push({t:'hot',operativeId:o.id,damage:d*2});}}
if(m.limited!==undefined){o.used=o.used||{};o.used[w.name]=(o.used[w.name]||0)+1;}
if(m.heavy)o.heavyUsed=true;
s.rng=rng.state;}
function shock(me,opp,die){if(die==='c'&&me.shock&&!me.shockUsed){me.shockUsed=true;if(opp.n>0)opp.n--;else if(opp.c>0)opp.c--;}}
