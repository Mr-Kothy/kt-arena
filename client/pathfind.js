import{blocksMove,inPoly,ptPoly}from'../packages/engine/geo2d.js';
import{legalActions,applyAction,ACTIONS}from'../packages/engine/game.js';
const PF_EPS=1e-9;
export const pfCost=(from,path)=>{let p=from,c=0;for(const q of path){c+=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])-PF_EPS);p=q;}return c;};
export const pfSegPt=(p,q,c)=>{const dx=q[0]-p[0],dy=q[1]-p[1],L=dx*dx+dy*dy;let t=L?((c[0]-p[0])*dx+(c[1]-p[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]+dx*t-c[0],p[1]+dy*t-c[1]);};
const pfX=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const pfCross=(a,b,c,d)=>{const d1=pfX(a,b,c),d2=pfX(a,b,d),d3=pfX(c,d,a),d4=pfX(c,d,b);return d1*d2<0&&d3*d4<0;};
export const pfSegSeg=(a,b,c,d)=>pfCross(a,b,c,d)?0:Math.min(pfSegPt(a,b,c),pfSegPt(a,b,d),pfSegPt(c,d,a),pfSegPt(c,d,b));
export const pfSegPoly=(p,q,poly)=>{if(inPoly(p,poly)||inPoly(q,poly))return 0;let m=Infinity;for(let i=0;i<poly.length;i++)m=Math.min(m,pfSegSeg(p,q,poly[i],poly[(i+1)%poly.length]));return m;};
export function pfCornerNodes(poly,d){const n=poly.length;let A=0;for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}const s=A>0?1:-1,out=[];
const nrm=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[s*dy/L,-s*dx/L];};
for(let i=0;i<n;i++){const p=poly[(i+n-1)%n],v=poly[i],q=poly[(i+1)%n],n1=nrm(p,v),n2=nrm(v,q);out.push([v[0]+n1[0]*d,v[1]+n1[1]*d],[v[0]+n2[0]*d,v[1]+n2[1]*d]);
const m=[n1[0]+n2[0],n1[1]+n2[1]],ml=Math.hypot(m[0],m[1]);if(ml>1e-6&&n1[0]*n2[0]+n1[1]*n2[1]<0.95)out.push([v[0]+m[0]/ml*d,v[1]+m[1]/ml*d]);}return out;}
export function pfWorld(S,geo,id,opts={}){const a=S.operatives[id],r=a.baseMm/2/25.4;
const polys=geo.terrain.filter(blocksMove).map(t=>t.poly),circles=[];const cl=geo.climbOn&&!opts.noClimb?geo.terrain.filter(t=>blocksMove(t)&&geo.climbable(t)):[];
for(const o of Object.values(S.operatives)){if(o.removed||o.id===id)continue;if(o.owner!==a.owner)circles.push({c:[o.pos.x,o.pos.y],r:o.baseMm/2/25.4,enemy:true});else circles.push({c:[o.pos.x,o.pos.y],r:o.baseMm/2/25.4,enemy:false});}
const B=geo.board||{w:30,h:22},x1=opts.escape?B.w+4:B.w-r;
return{r,rt:Math.min(r,geo.maxTerrainR||Infinity),polys,circles,climb:cl.map(t=>({poly:t.poly,h:t.h})),climbSet:new Set(cl.map(t=>t.poly)),bounds:{x0:r,y0:r,x1,y1:B.h-r},start:[a.pos.x,a.pos.y]};}
export function pfOk(W,p){const e=1e-6;return p[0]>=W.bounds.x0-e&&p[0]<=W.bounds.x1+e&&p[1]>=W.bounds.y0-e&&p[1]<=W.bounds.y1+e&&W.polys.every(P=>!inPoly(p,P)&&ptPoly(p,P)>=W.rt-e)&&W.circles.every(C=>Math.hypot(p[0]-C.c[0],p[1]-C.c[1])>=C.r+W.r-e);}
export function pfOkNode(W,p){const e=1e-6;return p[0]>=W.bounds.x0-e&&p[0]<=W.bounds.x1+e&&p[1]>=W.bounds.y0-e&&p[1]<=W.bounds.y1+e&&W.polys.every(P=>!inPoly(p,P)&&ptPoly(p,P)>=W.rt-e)&&W.circles.every(C=>!C.enemy||Math.hypot(p[0]-C.c[0],p[1]-C.c[1])>=C.r+W.r-e);}
const pfSolid=C=>C.enemy;
const pfEnters=(p,q,P)=>inPoly(p,P)||inPoly(q,P)||P.some((a,i)=>pfCross(p,q,a,P[(i+1)%P.length]));
export function pfEdge(W,p,q){let c=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])-PF_EPS);if(W.climb&&W.climb.length)for(const C of W.climb){if(inPoly(p,C.poly)||inPoly(q,C.poly))continue;if(C.poly.some((a,i)=>pfCross(p,q,a,C.poly[(i+1)%C.poly.length])))c+=Math.ceil(Math.max(2,C.h)-1e-9)+Math.ceil(Math.max(0,C.h-2)-1e-9);}return c;}
export function pfClear(W,p,q){const e=1e-6;for(const P of W.polys)if(pfSegPoly(p,q,P)<W.rt-e&&!(W.climbSet&&W.climbSet.has(P)&&pfEnters(p,q,P)))return false;for(const C of W.circles)if(pfSolid(C)&&pfSegPt(p,q,C.c)<C.r+W.r-e)return false;return true;}
export function pfNav(W,cap=14){const nodes=[W.start];
for(const P of W.polys)for(const n of pfCornerNodes(P,W.rt*1.1+0.02))if(pfOkNode(W,n))nodes.push(n);
for(const C of W.circles)if(C.enemy)for(let k=0;k<12;k++){const a=2*Math.PI*k/12,rr=(C.r+W.r)*1.05;const n=[C.c[0]+rr*Math.cos(a),C.c[1]+rr*Math.sin(a)];if(pfOkNode(W,n))nodes.push(n);}
const N=nodes.length,dist=new Array(N).fill(Infinity),prev=new Array(N).fill(-1),done=new Array(N).fill(false);dist[0]=0;
for(;;){let u=-1;for(let i=0;i<N;i++)if(!done[i]&&dist[i]<Infinity&&(u<0||dist[i]<dist[u]))u=i;if(u<0||dist[u]>cap)break;done[u]=true;
for(let j=0;j<N;j++){if(done[j])continue;const c=dist[u]+pfEdge(W,nodes[u],nodes[j]);if(c<dist[j]&&pfClear(W,nodes[u],nodes[j])){dist[j]=c;prev[j]=u;}}}
return{nodes,dist,prev,query(q){let best=null;if(pfClear(W,W.start,q))best={cost:pfEdge(W,W.start,q),via:0};
for(let i=1;i<N;i++){if(dist[i]===Infinity)continue;const lb=dist[i];if(best&&lb>=best.cost)continue;const c=lb+pfEdge(W,nodes[i],q);if((!best||c<best.cost)&&pfClear(W,nodes[i],q))best={cost:c,via:i};}
if(!best){let bi=-1,bs=Infinity;for(let i=1;i<N;i++){if(dist[i]===Infinity)continue;const s=Math.hypot(nodes[i][0]-q[0],nodes[i][1]-q[1])+dist[i]*0.1;if(s<bs){bs=s;bi=i;}}if(bi<0)return null;const ch=[];for(let i=bi;i>0;i=prev[i])ch.push(nodes[i]);ch.reverse();return{path:ch,cost:dist[bi],partial:true};}
const chain=[];for(let i=best.via;i>0;i=prev[i])chain.push(nodes[i]);chain.reverse();return{path:[...chain,q],cost:best.cost};}};}
export function pfSnap(W,q){let p=[Math.min(W.bounds.x1,Math.max(W.bounds.x0,q[0])),Math.min(W.bounds.y1,Math.max(W.bounds.y0,q[1]))];
for(let it=0;it<6;it++){let moved=false;
for(const P of W.polys){const ins=inPoly(p,P);if(!ins&&ptPoly(p,P)>=W.rt)continue;let bd=Infinity,bc=null;
for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy;let t=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));const c=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(p[0]-c[0],p[1]-c[1]);if(d<bd){bd=d;bc=c;}}
let dir=ins?[bc[0]-p[0],bc[1]-p[1]]:[p[0]-bc[0],p[1]-bc[1]];const dl=Math.hypot(dir[0],dir[1])||1;dir=[dir[0]/dl,dir[1]/dl];p=[bc[0]+dir[0]*(W.rt+0.02),bc[1]+dir[1]*(W.rt+0.02)];moved=true;}
for(const C of W.circles){const d=Math.hypot(p[0]-C.c[0],p[1]-C.c[1]);if(d<C.r+W.r){const k=d||1,ux=d?(p[0]-C.c[0])/k:1,uy=d?(p[1]-C.c[1])/k:0;p=[C.c[0]+ux*(C.r+W.r+0.02),C.c[1]+uy*(C.r+W.r+0.02)];moved=true;}}
p=[Math.min(W.bounds.x1,Math.max(W.bounds.x0,p[0])),Math.min(W.bounds.y1,Math.max(W.bounds.y0,p[1]))];if(!moved)break;}
return pfOk(W,p)?p:null;}
export function pfClip(from,path,budget){const out=[];let p=from,cost=0;for(const q of path){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),c=Math.ceil(L-PF_EPS);
if(cost+c<=budget){out.push(q);cost+=c;p=q;continue;}const rem=budget-cost;if(rem>0.05&&L>0){const k=(rem-1e-6)/L;out.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]);cost+=rem;}break;}
return{path:out,cost:pfCost(from,out)};}
export function pfSplit(from,path,t){const a=[],b=[];let p=from,acc=0,cut=false;for(const q of path){const L=Math.hypot(q[0]-p[0],q[1]-p[1]);
if(cut){b.push(q);}else if(acc+L<=t+1e-9){a.push(q);acc+=L;}else{const k=(t-acc)/L,m=[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];if(k>1e-6)a.push(m);b.push(q);cut=true;}p=q;}return[a,b];}
const MOVEK=['fallBack','charge','reposition','dash'];
export function pfPlan(S,geo,id,path){const o=S.operatives[id];if(!path||!path.length)return{ok:false,reason:'pf.noMove'};
const L=legalActions(S,geo).filter(a=>a.operativeId===id&&a.type==='performAction'&&MOVEK.includes(a.kind)),kinds=new Set(L.map(a=>a.kind));
if(!kinds.size)return{ok:false,reason:'pf.cantMove'};
const reasons=[];
for(const k of MOVEK){if(!kinds.has(k))continue;const v=geo.validateMove(S,id,k,path);if(v.ok)return{ok:true,steps:[{kind:k,path}],ap:ACTIONS[k].ap,cost:v.cost,end:v.end,escaped:v.escaped};reasons.push(v.reason);}
if(kinds.has('reposition')&&kinds.has('dash')){const inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move,from=[o.pos.x,o.pos.y];let tot=0,p=from;for(const q of path){tot+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q;}
for(let t=tot-0.1;t>0.4;t-=0.1){const[a,b]=pfSplit(from,path,t);if(!a.length||!b.length)continue;if(pfCost(from,a)>mv)continue;const e1=a[a.length-1];if(pfCost(e1,b)>3)continue;
const v1=geo.validateMove(S,id,'reposition',a);if(!v1.ok)continue;let S1;try{S1=applyAction(S,{type:'performAction',kind:'reposition',operativeId:id,path:a},geo).state;}catch(e){continue;}
const v2=geo.validateMove(S1,id,'dash',b);if(v2.ok)return{ok:true,steps:[{kind:'reposition',path:a},{kind:'dash',path:b}],ap:2,cost:v1.cost+v2.cost,end:v2.end,escaped:v2.escaped};}}
return{ok:false,reason:reasons[0]||'pf.farAway'};}
export function pfMaxBudget(S,geo,id){const o=S.operatives[id],inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move;
const kinds=new Set(legalActions(S,geo).filter(a=>a.operativeId===id&&a.type==='performAction'&&MOVEK.includes(a.kind)).map(a=>a.kind));
let m=0;if(kinds.has('reposition')||kinds.has('fallBack'))m=mv;if(kinds.has('charge'))m=Math.max(m,mv+2);if(kinds.has('dash'))m=Math.max(m,3);if(kinds.has('reposition')&&kinds.has('dash'))m=Math.max(m,mv+3);return m;}
export function pfGhost(S,geo,id,nav,W,q){const snap=pfSnap(W,q);if(!snap)return{ok:false,end:q,reason:'pf.cantGo'};
const r=nav.query(snap);if(!r)return{ok:false,end:snap,reason:'pf.unreachable'};
const full=pfPlan(S,geo,id,r.path);if(full.ok)return{ok:true,clipped:!!r.partial,plan:full,path:r.path,end:full.end?[full.end[0],full.end[1]]:snap,pointer:snap};
const mb=pfMaxBudget(S,geo,id);for(let b=Math.min(mb,Math.ceil(r.cost)-1);b>=1;b--){const c=pfClip([W.start[0],W.start[1]],r.path,b);if(!c.path.length)continue;const end=c.path[c.path.length-1];if(!pfOk(W,end))continue;const pl=pfPlan(S,geo,id,c.path);if(pl.ok)return{ok:true,clipped:true,plan:pl,path:c.path,full:r.path,end:[pl.end[0],pl.end[1]],pointer:snap,reason:full.reason};}
return{ok:false,end:snap,path:r.path,reason:full.reason};}
