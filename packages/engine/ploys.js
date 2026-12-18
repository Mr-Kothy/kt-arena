import{ptPoly}from'./geo2d.js';
const plR=o=>o.baseMm/2/25.4,plGap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-plR(a)-plR(b),PL_MR=20/25.4/2,PL_CL=15;
export const TEAM_GAMBITS={sanctifiers:['ministorum-sermon','the-emperor-protects','fervent-brawl','zealous-persecution','rally-the-flock'],'canoptek-circle':['obelisk-node-matrix','hypershielding','cryptogravitic-repulsion','transdynamic-amplification','souldrain']};
export const PLOY_DEFS={'ministorum-sermon':{cost:0,faction:true},'the-emperor-protects':{cost:1},'fervent-brawl':{cost:1},'zealous-persecution':{cost:1},'rally-the-flock':{cost:1},
'obelisk-node-matrix':{cost:0,faction:true},'hypershielding':{cost:1},'cryptogravitic-repulsion':{cost:1},'transdynamic-amplification':{cost:1},'souldrain':{cost:1}};
const plTeam=(s,p)=>(s.teams||{})[p];
export const plHas=(s,p,id)=>!!(s.gam&&(s.gam.ploys[p]||[]).includes(id));
export function plInitState(s){s.gam={used:Object.fromEntries(s.order.map(p=>[p,[]])),ploys:Object.fromEntries(s.order.map(p=>[p,[]]))};}
const plSeg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;return Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy));};
export function plSegs(s,p){const n=[...((s.nodes&&s.nodes[p])||[])],g=s.manip&&s.manip[p]&&s.operatives[s.manip[p]];if(g&&!g.removed&&g.placed!==false)n.push({x:g.pos.x,y:g.pos.y});const out=[];for(let i=0;i<n.length;i++)for(let j=i+1;j<n.length;j++)if(Math.hypot(n[i].x-n[j].x,n[i].y-n[j].y)<=6)out.push([n[i],n[j]]);return out;}
export const plInMatrix=(s,p,o)=>o.placed!==false&&plSegs(s,p).some(([a,b])=>plSeg(o.pos,a,b)<=plR(o)+PL_MR);
const plCross=(p1,p2,p3,p4)=>{const d=(a,b,c)=>(c.x-a.x)*(b.y-a.y)-(b.x-a.x)*(c.y-a.y);const d1=d(p3,p4,p1),d2=d(p3,p4,p2),d3=d(p1,p2,p3),d4=d(p1,p2,p4);return d1*d2<0&&d3*d4<0;};
export const plIntervening=(s,p,from,to)=>plSegs(s,p).some(([a,b])=>plCross(from,to,a,b));
export function plWithin(s,o){const id=s.sermon&&s.sermon[o.owner],or=id&&s.operatives[id];if(!or||or.removed||or.placed===false)return false;if(or.id===o.id)return true;return plGap(o,or)<=(or.typeId==='confessor'?6:3);}
export const plBenefit=(s,o)=>plTeam(s,o.owner)==='sanctifiers'&&(!!o.sermonAct||plWithin(s,o));
export function plRefresh(s){for(const o of Object.values(s.operatives)){if(plTeam(s,o.owner)!=='canoptek-circle'||o.removed)continue;o.aplBonus=plInMatrix(s,o.owner,o)?Math.max(0,Math.min(3,o.apl+1)-o.apl):0;}}
function plCandidates(s,p){const ops=Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);const c=ops.find(o=>o.typeId==='confessor');return c?[c]:ops;}
export function rallyElig(s,p){const or=plOrator(s,p);return or?Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false&&o.id!==or.id&&plWithin(s,o)):[];}
export function gambitCatalog(s,p){const team=plTeam(s,p),ids=TEAM_GAMBITS[team]||[],out=[];if(!s.gam)return out;
for(const id of ids){const d=PLOY_DEFS[id];let reason=null;if(d.todo)reason='todo';else if(s.gam.used[p].includes(id))reason='used';else if(s.cp[p]<d.cost)reason='cp';
else if(id==='ministorum-sermon'&&!plCandidates(s,p).length)reason='none';
else if(id==='rally-the-flock'&&s.tp<2)reason='first';
else if(id==='rally-the-flock'&&!rallyElig(s,p).length)reason='none';
else if(id==='obelisk-node-matrix'){const has=s.nodes&&s.nodes[p];if(s.tp===1&&has)reason='used';else if(s.tp>1&&!has)reason='tp1';}
out.push({id,cost:d.cost,ok:!reason,reason,faction:!!d.faction});}return out;}
export function gambitActions(s,p){const out=[];for(const g of gambitCatalog(s,p)){if(!g.ok)continue;
if(g.id==='ministorum-sermon')for(const o of plCandidates(s,p))out.push({type:'useGambit',player:p,gambit:g.id,orator:o.id});else out.push({type:'useGambit',player:p,gambit:g.id});}return out;}
export function plCheckNodes(s,p,nodes,geo){if(!Array.isArray(nodes)||nodes.length!==3||nodes.some(n=>!n||!Number.isFinite(n.x)||!Number.isFinite(n.y)))return{ok:false,reason:'nodes'};
const old=s.nodes&&s.nodes[p],z=s.deploy&&s.deploy.assign&&s.deploy.assign[p];
for(let i=0;i<3;i++){const n=nodes[i];if(n.x<PL_MR||n.x>30-PL_MR||n.y<PL_MR||n.y>22-PL_MR)return{ok:false,reason:'board'};
if(!old){if(z==='left'&&n.x+PL_MR>PL_CL)return{ok:false,reason:'territory'};if(z==='right'&&n.x-PL_MR<PL_CL)return{ok:false,reason:'territory'};}
else if(Math.ceil(Math.hypot(n.x-old[i].x,n.y-old[i].y)-1e-9)>3)return{ok:false,reason:'distance'};
for(const t of(geo&&geo.terrain)||[])if(ptPoly([n.x,n.y],t.poly)<PL_MR)return{ok:false,reason:'terrain'};}return{ok:true};}
export function applyGambit(s,ev,a,geo){const d=PLOY_DEFS[a.gambit],p=a.player;
if(a.gambit==='obelisk-node-matrix'){const v=plCheckNodes(s,p,a.nodes,geo);if(!v.ok)throw new Error('illegal gambit: '+v.reason);s.nodes=s.nodes||{};s.nodes[p]=a.nodes.map(n=>({x:n.x,y:n.y}));}
s.cp[p]-=d.cost;s.gam.used[p].push(a.gambit);
if(a.gambit==='ministorum-sermon'){s.sermon=s.sermon||{};s.sermon[p]=a.orator;}
else if(a.gambit!=='obelisk-node-matrix')s.gam.ploys[p].push(a.gambit);
ev.push({t:'gambit',player:p,gambit:a.gambit,orator:a.orator,cost:d.cost});if(a.gambit==='rally-the-flock')s.rally={player:p,left:rallyElig(s,p).map(o=>o.id)};plRefresh(s);}
export function plMergeWr(wr,extra){const out=(wr||[]).map(r=>({...r}));for(const e of extra||[]){const ex=out.find(r=>r.id===e.id);if(e.id==='accurate'){if(ex)ex.x=2;else out.push({id:'accurate',x:1});}else if(e.id==='lethal'){if(ex)ex.x=Math.min(ex.x,e.x);else out.push({...e});}else if(!ex)out.push({...e});}return out;}
export function plShootFx(s,att,tgt,w){const wr=[],ap=att.owner,dp=tgt.owner;let defReroll=false;
if(plTeam(s,ap)==='canoptek-circle'){if(plInMatrix(s,ap,att))wr.push({id:'accurate',x:1});if(plHas(s,ap,'transdynamic-amplification')&&(plIntervening(s,ap,att.pos,tgt.pos)||plInMatrix(s,ap,tgt)))wr.push({id:'ceaseless'});}
if(plTeam(s,dp)==='sanctifiers'&&plHas(s,dp,'the-emperor-protects')&&plBenefit(s,tgt))defReroll=true;
if(plTeam(s,dp)==='canoptek-circle'&&plHas(s,dp,'hypershielding')&&(plIntervening(s,dp,att.pos,tgt.pos)||plInMatrix(s,dp,tgt)))defReroll=true;
if(att.ammoTp===s.tp&&w&&!w.eq)wr.push({id:'balanced'});
return{wr,defReroll};}
export function plMeleeFx(s,me,isAtt){const wr=[],mt=plTeam(s,me.owner);
if(mt==='sanctifiers'){if(plHas(s,me.owner,'fervent-brawl')&&plBenefit(s,me))wr.push({id:'ceaseless'});if(plHas(s,me.owner,'zealous-persecution')&&isAtt&&me.done.includes('charge'))wr.push({id:'lethal',x:5});}
if(mt==='canoptek-circle'&&plInMatrix(s,me.owner,me))wr.push({id:'accurate',x:1});return wr;}
export function plDmg(s,att,def,w,idx,melee){let d=w.dmg[idx];
if(melee)for(const q of s.order){if(!plHas(s,q,'souldrain')||att.owner===q)continue;if(plInMatrix(s,q,att)||(def.owner===q&&plInMatrix(s,q,def)))d=Math.max(Math.min(d,2),d-1);}
if(plBenefit(s,def)&&d>=4)d-=1;return d;}

export const FF_PLOYS={'command-reroll':{cost:1,any:true},'ardent-eradication':{cost:1,team:'sanctifiers'},'rosarius':{cost:1,team:'sanctifiers'},'unwavering-devotion':{cost:1,team:'sanctifiers'},'redeemed-through-fire':{cost:1,team:'sanctifiers'},
'shield-flare':{cost:1,team:'canoptek-circle'},'sacrificial-thrall':{cost:1,team:'canoptek-circle'},'nodal-response':{cost:1,team:'canoptek-circle'},'animate-obelisk-nodes':{cost:1,team:'canoptek-circle'}};
export const TEAM_FF={sanctifiers:['command-reroll','ardent-eradication','rosarius','unwavering-devotion','redeemed-through-fire'],'canoptek-circle':['command-reroll','shield-flare','sacrificial-thrall','nodal-response','animate-obelisk-nodes']};
export const ffCost=(s,p,id)=>id==='animate-obelisk-nodes'&&s.awk&&s.awk[p]>0?0:FF_PLOYS[id].cost;
export const ffAvail=(s,p,id)=>{const d=FF_PLOYS[id];if(!d||d.todo||!s.gam||!s.reactions)return false;if(s.cp[p]<ffCost(s,p,id))return false;if(!d.any&&s.gam.used[p].includes(id))return false;if(d.team&&(s.teams||{})[p]!==d.team)return false;return true;};
export function ffSpend(s,ev,p,id,cost){const d=FF_PLOYS[id];if(cost===undefined&&ffCost(s,p,id)===0&&d.cost>0)s.awk[p]--;s.cp[p]-=(cost===undefined?ffCost(s,p,id):cost);if(!d.any&&!s.gam.used[p].includes(id))s.gam.used[p].push(id);ev.push({t:'ploy',player:p,ploy:id});}
export function plOrator(s,p){const id=s.sermon&&s.sermon[p],o=id&&s.operatives[id];return o&&!o.removed&&o.placed!==false?o:null;}
export function ffArdentOk(s,att,tgt){const or=plOrator(s,att.owner);return!!or&&plGap(tgt,or)<=(or.typeId==='confessor'?6:3);}
export function ffRedirect(s,tgt,geo){const p=tgt.owner,t=(s.teams||{})[p],out=[];
if(t==='sanctifiers'&&ffAvail(s,p,'unwavering-devotion')){const or=s.sermon&&s.sermon[p];if(tgt.id===or||tgt.typeId==='miraculist'){const c=geo.within(s,tgt.id,3,[]).filter(id=>{const q=s.operatives[id];return q.owner===p&&!q.removed&&q.placed!==false&&!['confessor','miraculist'].includes(q.typeId)&&q.id!==or;});if(c.length)out.push({ploy:'unwavering-devotion',cands:c});}}
if(t==='canoptek-circle'&&ffAvail(s,p,'sacrificial-thrall')&&tgt.typeId==='geomancer'){const c=geo.within(s,tgt.id,3,[]).filter(id=>{const q=s.operatives[id];return q.owner===p&&!q.removed&&q.placed!==false&&q.typeId!=='geomancer';});if(c.length)out.push({ploy:'sacrificial-thrall',cands:c});}
return out;}
export function ffIgnoreOk(s,att,tgt){const p=tgt.owner,t=(s.teams||{})[p];if(t==='sanctifiers')return ffAvail(s,p,'rosarius')?'rosarius':null;
if(t==='canoptek-circle'&&ffAvail(s,p,'shield-flare')&&(plInMatrix(s,p,tgt)||plIntervening(s,p,att.pos,tgt.pos)))return'shield-flare';return null;}
export const NODAL_PLOYS=['hypershielding','transdynamic-amplification','souldrain'];
export function nodalOptions(s,p){if(!ffAvail(s,p,'nodal-response'))return[];const out=[],act=s.gam.ploys[p].filter(x=>NODAL_PLOYS.includes(x)),free=NODAL_PLOYS.filter(x=>!s.gam.used[p].includes(x));
for(const y of free){if(s.cp[p]>=2)out.push({use:y});for(const x of act)out.push({use:y,replace:x});}return out;}
export function plCheckAnimate(s,p,nodes,geo){const old=s.nodes&&s.nodes[p];if(!old||!Array.isArray(nodes)||nodes.length!==3||nodes.some(n=>!n||!Number.isFinite(n.x)||!Number.isFinite(n.y)))return{ok:false,reason:'nodes'};let tot=0;
for(let i=0;i<3;i++){const n=nodes[i];if(n.x<PL_MR||n.x>30-PL_MR||n.y<PL_MR||n.y>22-PL_MR)return{ok:false,reason:'board'};tot+=Math.ceil(Math.hypot(n.x-old[i].x,n.y-old[i].y)-1e-9);for(const t of(geo&&geo.terrain)||[])if(ptPoly([n.x,n.y],t.poly)<PL_MR)return{ok:false,reason:'terrain'};}
return tot>6?{ok:false,reason:'distance'}:{ok:true};}
