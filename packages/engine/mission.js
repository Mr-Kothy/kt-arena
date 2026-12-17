import{ptPoly}from'./geo2d.js';
export const KILL_TABLE={5:[1,2,3,4,5],6:[1,2,3,5,6],7:[1,3,4,6,7],8:[2,3,5,6,8],9:[2,4,5,7,9],10:[2,4,6,8,10],11:[2,4,7,9,11],12:[2,5,7,10,12],13:[3,5,8,10,13],14:[3,6,8,11,14]};
export const killRow=n=>KILL_TABLE[Math.min(14,Math.max(5,n))];
export const killGrade=(startOps,kills)=>killRow(startOps).filter(t=>kills>=t).length;
export const MISSION_ACTIONS={secure:1,loot:2,transmit:3};
export const CRIT_OP_NAMES={1:'Secure',2:'Loot',3:'Transmission'};
export const MARKER_R=20/25.4;
export function initMission(s,{markers,critOp}){const m={pack:'preliminary',critOp,markers,vp:{},kills:{},grade:{},secured:{},looted:{},lootVp:{},transmitting:{},startOps:{}};
for(const p of s.order){m.vp[p]=0;m.kills[p]=0;m.grade[p]=0;m.lootVp[p]=0;m.startOps[p]=Object.values(s.operatives).filter(o=>o.owner===p).length;}s.mission=m;}
export function missionStartTp(s){const m=s.mission;m.looted={};m.transmitting={};for(const p of s.order)m.lootVp[p]=0;}
const other=(s,p)=>s.order.find(x=>x!==p);
function addVp(s,ev,p,n,why){const m=s.mission;m.vp[p]+=n;ev.push({t:'vp',player:p,vp:n,total:m.vp[p],why});}
export function markerControl(s,geo,mk){const t={};for(const o of Object.values(s.operatives)){if(o.removed)continue;if(geo.contests(s,o.id,mk))t[o.owner]=(t[o.owner]||0)+o.apl;}
const e=Object.entries(t).sort((a,b)=>b[1]-a[1]);if(!e.length)return null;if(e.length>1&&e[0][1]===e[1][1])return null;return e[0][0];}
export function missionTargets(s,o,kind,geo){const m=s.mission;if(!m||MISSION_ACTIONS[kind]!==m.critOp||s.tp<2)return[];if(geo.inEnemyControlRange(s,o.id))return[];
return m.markers.filter(mk=>geo.contests(s,o.id,mk)&&markerControl(s,geo,mk)===o.owner&&!(kind==='loot'&&m.looted[mk.id])).map(mk=>mk.id);}
export function applyMissionAction(s,ev,o,kind,markerId){const m=s.mission;
if(kind==='secure'){m.secured[markerId]=o.owner;ev.push({t:'secure',marker:markerId,player:o.owner});}
else if(kind==='loot'){m.looted[markerId]=true;ev.push({t:'loot',marker:markerId,player:o.owner});if(m.lootVp[o.owner]<2){m.lootVp[o.owner]++;addVp(s,ev,o.owner,1,'loot');}}
else if(kind==='transmit'){m.transmitting[markerId]=true;ev.push({t:'transmit',marker:markerId,player:o.owner});}}
export function onIncapacitated(s,ev,o){const m=s.mission;if(!m)return;const k=other(s,o.owner);m.kills[k]++;const g=killGrade(m.startOps[o.owner],m.kills[k]);
while(m.grade[k]<g){m.grade[k]++;addVp(s,ev,k,1,'kill grade '+m.grade[k]);}}
export function missionEndTp(s,ev,geo){const m=s.mission;
if(s.tp>1){const c=m.critOp;
if(c===1){const n={};for(const p of s.order)n[p]=m.markers.filter(x=>m.secured[x.id]===p).length;for(const p of s.order){if(n[p]>0)addVp(s,ev,p,1,'secure');if(n[p]>n[other(s,p)])addVp(s,ev,p,1,'more secured');}}
if(c===3){const n={};for(const p of s.order)n[p]=m.markers.filter(x=>m.transmitting[x.id]&&markerControl(s,geo,x)===p).length;for(const p of s.order){if(n[p]>0)addVp(s,ev,p,1,'transmission');if(n[p]>n[other(s,p)])addVp(s,ev,p,1,'more transmitting');}}}
if(s.tp>=s.maxTp){for(const p of s.order)if(m.grade[p]>m.grade[other(s,p)])addVp(s,ev,p,1,'higher kill grade');
const top=Math.max(...s.order.map(p=>m.vp[p])),w=s.order.filter(p=>m.vp[p]===top);m.winner=w.length===1?w[0]:null;ev.push({t:'missionResult',vp:{...m.vp},winner:m.winner});}}
export function validateObjectives(markers,board={w:30,h:22},terrain=[]){const out=[],R=MARKER_R,cl=board.w/2,by=Object.fromEntries(markers.map(x=>[x.id,x]));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)-2*R;
for(const mk of markers){if(mk.y-R<=2||mk.y+R>=board.h-2)out.push({id:mk.id,kind:'edge'});
if(mk.role==='centre'&&Math.abs(mk.x-cl)>1e-6)out.push({id:mk.id,kind:'not-on-centreline'});
if(mk.role==='A'&&!(mk.x+R<cl&&cl-mk.x-R<=3))out.push({id:mk.id,kind:'territory'});
if(mk.role==='B'&&!(mk.x-R>cl&&mk.x-cl-R<=3))out.push({id:mk.id,kind:'territory'});
for(const o of markers)if(o.id>mk.id&&gap(mk,o)<=5)out.push({id:mk.id,other:o.id,kind:'too-close'});
for(const t of terrain)if(ptPoly([mk.x,mk.y],t.poly)<R)out.push({id:mk.id,other:t.id,kind:'in-terrain'});}
return out;}
