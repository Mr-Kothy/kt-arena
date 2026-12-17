import{createRng}from'./rng.js';import{shoot}from'./dice.js';
export const ACTIONS={reposition:{ap:1},dash:{ap:1},fallBack:{ap:2},charge:{ap:1},shoot:{ap:1},fight:{ap:1,todo:true},pickUpMarker:{ap:1,todo:true},placeMarker:{ap:1,todo:true}};
export const defaultGeo={validateMove:()=>({ok:true}),inEnemyControlRange:()=>false,shootTargets:()=>[],fightTargets:()=>[],cover:()=>({cover:false,obscured:false})};
const MOVES=new Set(['reposition','dash','fallBack','charge']);
const ops=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed);
const readyOps=(s,p)=>ops(s,p).filter(o=>o.ready);
const nextP=(s,p)=>s.order[(s.order.indexOf(p)+1)%s.order.length];
const anyReady=s=>s.order.some(p=>readyOps(s,p).length>0);
const key=a=>[a.type,a.kind,a.operativeId,a.order,a.weapon,a.target].join('|');
export function createGame({seed=1,players,operatives,firstInitiative,turningPoints=4}){
const s={rng:seed>>>0,tp:0,maxTp:turningPoints,phase:'strategy',order:players.map(p=>p.id),cp:Object.fromEntries(players.map(p=>[p.id,0])),operatives:{},initiative:firstInitiative??players[0].id,passes:0,turn:null,active:null,current:null,mode:null};
for(const o of operatives)s.operatives[o.id]={...o,maxWounds:o.wounds,order:'conceal',ready:true,spent:0,done:[],counteracted:false,removed:false};
beginTp(s,[]);return s;}
function beginTp(s,ev){s.tp++;
if(s.tp>1){const rng=createRng(s.rng);let w=null;
while(w===null){const r=s.order.map(p=>[p,rng.d6()]),top=Math.max(...r.map(x=>x[1])),win=r.filter(x=>x[1]===top);if(win.length===1)w=win[0][0];else if(win.length===r.length){w=nextP(s,s.initiative);}}
s.rng=rng.state;s.initiative=w;}
for(const p of s.order)s.cp[p]+=(s.tp>1&&p!==s.initiative)?2:1;
for(const o of Object.values(s.operatives)){if(!o.removed){o.ready=true;}o.counteracted=false;o.spent=0;o.done=[];}
s.phase='strategy';s.turn=s.initiative;s.passes=0;s.current=null;s.mode=null;ev.push({t:'turningPoint',tp:s.tp,initiative:s.initiative,cp:{...s.cp}});}
const canDo=(s,o,kind,geo)=>{if(ACTIONS[kind].todo)return false;const cap=o.apl-o.spent;if(ACTIONS[kind].ap>cap&&s.mode!=='counteract')return false;
if(o.done.includes(kind)&&s.mode!=='counteract')return false;
const inCr=geo.inEnemyControlRange(s,o.id),d=k=>o.done.includes(k);
switch(kind){case'reposition':return!inCr&&!d('fallBack')&&!d('charge');
case'dash':return!inCr&&!d('charge');
case'fallBack':return inCr&&!d('reposition')&&!d('charge');
case'charge':return o.order==='engage'&&!inCr&&!d('reposition')&&!d('dash')&&!d('fallBack');
case'shoot':return o.order==='engage'&&!inCr&&geo.shootTargets(s,o.id).length>0;
case'fight':return inCr;default:return false;}};
function actionOpts(s,o,kind,geo){if(kind==='shoot'){const out=[];for(const t of geo.shootTargets(s,o.id))o.weapons.forEach((w,i)=>{if(w.type==='ranged')out.push({type:s.mode==='counteract'?'counteract':'performAction',kind,operativeId:o.id,weapon:i,target:t});});return out;}
return[{type:s.mode==='counteract'?'counteract':'performAction',kind,operativeId:o.id}];}
export function legalActions(s,geo=defaultGeo){
if(s.phase==='ended')return[];
if(s.phase==='strategy')return[{type:'passGambit',player:s.turn}];
const p=s.active,out=[];
if(s.current){const o=s.operatives[s.current];for(const k of Object.keys(ACTIONS))if(canDo(s,o,k,geo))out.push(...actionOpts(s,o,k,geo));out.push({type:'endActivation',operativeId:o.id});return out;}
const r=readyOps(s,p);
if(r.length){for(const o of r)for(const order of['engage','conceal'])out.push({type:'activate',operativeId:o.id,order});return out;}
const saved=s.mode;s.mode='counteract';
for(const o of ops(s,p))if(!o.ready&&!o.counteracted&&o.order==='engage')for(const k of Object.keys(ACTIONS)){if(ACTIONS[k].ap!==1)continue;const tmp={...o,spent:0,done:[]};if(canDo(s,tmp,k,geo))out.push(...actionOpts(s,o,k,geo));}
s.mode=saved;out.push({type:'declineCounteract',player:p});return out;}
export function applyAction(state,action,geo=defaultGeo){
if(!legalActions(state,geo).some(a=>key(a)===key(action)))throw new Error('illegal action: '+key(action));
const s=structuredClone(state),ev=[];
const afterActivation=()=>{for(const o of Object.values(s.operatives))if(!o.removed&&o.wounds<=0){o.removed=true;o.ready=false;ev.push({t:'incapacitated',operativeId:o.id});}advance(s,ev);};
switch(action.type){
case'passGambit':s.passes++;ev.push({t:'passGambit',player:s.turn});
if(s.passes>=s.order.length){s.phase='firefight';s.active=s.initiative;s.mode=null;ev.push({t:'firefight'});if(!anyReady(s))endFirefight(s,ev);else advanceFrom(s,s.active,ev,true);}else s.turn=nextP(s,s.turn);break;
case'activate':{const o=s.operatives[action.operativeId];o.order=action.order;o.spent=0;o.done=[];s.current=o.id;ev.push({t:'activate',operativeId:o.id,order:o.order});break;}
case'performAction':{doAction(s,action,ev,geo);break;}
case'endActivation':{const o=s.operatives[action.operativeId];o.ready=false;s.current=null;ev.push({t:'expended',operativeId:o.id});afterActivation();break;}
case'counteract':{const o=s.operatives[action.operativeId];o.counteracted=true;s.mode='counteract';doAction(s,action,ev,geo);s.mode=null;afterActivation();break;}
case'declineCounteract':advance(s,ev);break;}
return{state:s,events:ev};}
function doAction(s,a,ev,geo){const o=s.operatives[a.operativeId];
if(MOVES.has(a.kind)){const v=geo.validateMove(s,o.id,a.kind,a.path,{counteract:s.mode==='counteract'});if(!v.ok)throw new Error('illegal move: '+v.reason);if(v.end){o.pos={x:v.end[0],y:v.end[1]};ev.push({t:'move',operativeId:o.id,kind:a.kind,cost:v.cost,end:v.end});}}
if(s.mode!=='counteract'){o.spent+=ACTIONS[a.kind].ap;o.done.push(a.kind);}
ev.push({t:'action',operativeId:o.id,kind:a.kind});
if(a.kind==='shoot'){const w=o.weapons[a.weapon],t=s.operatives[a.target],c=geo.cover(s,o.id,t.id),rng=createRng(s.rng);
const hit=o.wounds<o.maxWounds/2?w.hit+1:w.hit,acc=(w.wr.find(x=>x.id==='accurate')||{x:0}).x;
const r=shoot(rng,{atk:w.atk,hit,dmg:w.dmg},{save:t.save,cover:c.cover,obscured:c.obscured},{accurate:acc});s.rng=rng.state;t.wounds-=r.damage;ev.push({t:'shoot',attacker:o.id,target:t.id,...r});}}
function advance(s,ev){if(!anyReady(s)){endFirefight(s,ev);return;}advanceFrom(s,s.active,ev,false);}
function advanceFrom(s,p,ev,stay){let q=stay?p:nextP(s,p);for(let i=0;i<s.order.length;i++){if(readyOps(s,q).length||opponentsReady(s,q)){s.active=q;return;}q=nextP(s,q);}s.active=q;}
const opponentsReady=(s,p)=>s.order.some(x=>x!==p&&readyOps(s,x).length>0);
function endFirefight(s,ev){if(s.tp>=s.maxTp){s.phase='ended';ev.push({t:'battleEnded'});}else beginTp(s,ev);}
