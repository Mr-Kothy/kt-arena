const MM=25.4,OBJ_R=20/25.4;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const ccw=(a,b,c)=>(c[1]-a[1])*(b[0]-a[0])-(b[1]-a[1])*(c[0]-a[0]);
const segX=(p,q,r,s)=>{const d1=ccw(p,q,r),d2=ccw(p,q,s),d3=ccw(r,s,p),d4=ccw(r,s,q);return((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0));};
export const polyX=(p,q,poly)=>poly.some((a,i)=>segX(p,q,a,poly[(i+1)%poly.length]));
const ptSeg=(p,a,b)=>{const ab=sub(b,a),ap=sub(p,a),t=Math.max(0,Math.min(1,(ap[0]*ab[0]+ap[1]*ab[1])/(ab[0]*ab[0]+ab[1]*ab[1]||1)));return Math.hypot(p[0]-a[0]-t*ab[0],p[1]-a[1]-t*ab[1]);};
export const inPoly=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
export const ptPoly=(p,poly)=>inPoly(p,poly)?0:Math.min(...poly.map((a,i)=>ptSeg(p,a,poly[(i+1)%poly.length])));
export const base=o=>({c:[o.pos.x,o.pos.y],r:o.baseMm/2/MM});
export const gap=(A,B)=>Math.max(0,Math.hypot(A.c[0]-B.c[0],A.c[1]-B.c[1])-A.r-B.r);
const ring=(B,n=8)=>Array.from({length:n},(_,i)=>[B.c[0]+B.r*Math.cos(2*Math.PI*i/n),B.c[1]+B.r*Math.sin(2*Math.PI*i/n)]);
const facing=(B,from,n=9)=>{const a0=Math.atan2(from[1]-B.c[1],from[0]-B.c[0]);return Array.from({length:n},(_,i)=>{const a=a0-Math.PI/2+Math.PI*i/(n-1);return[B.c[0]+B.r*Math.cos(a),B.c[1]+B.r*Math.sin(a)];});};
import{plInMatrix}from'./ploys.js';
const EPS=1e-9,STEP=0.25;
const segD=(p,q,r,s)=>segX(p,q,r,s)?0:Math.min(ptSeg(p,r,s),ptSeg(q,r,s),ptSeg(r,p,q),ptSeg(s,p,q));
const segPoly=(p,q,poly)=>inPoly(p,poly)||inPoly(q,poly)?0:Math.min(...poly.map((a,i)=>segD(p,q,a,poly[(i+1)%poly.length])));
export const blocksMove=t=>t.passable===false||t.types.includes('wall')||(['heavy','light','vantage','blocking'].some(k=>t.types.includes(k))&&!t.types.includes('accessible')&&!t.types.includes('insignificant')&&!t.standable);
const samples=(from,path)=>{const out=[];let p=from;for(const q of path){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(L/STEP));for(let i=1;i<=n;i++)out.push([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]);p=q;}return out;};
export function createGeo(terrain=[],opts={}){
const MTR=opts.maxTerrainR>0?opts.maxTerrainR:Infinity,CLIMB=!!opts.climb,climbable=t=>CLIMB&&blocksMove(t)&&Number.isFinite(t.h)&&t.h<=3&&!t.types.includes('wall')&&!t.types.includes('blocking');
const enters=(p,q,poly)=>inPoly(p,poly)||inPoly(q,poly)||polyX(p,q,poly);
const climbCost=(cl,from,path)=>{const sm=[from,...samples(from,path)],inn=cl.map(t=>inPoly(from,t.poly));let U=0,D=0;
for(let i=1;i<sm.length;i++)cl.forEach((t,j)=>{const now=inPoly(sm[i],t.poly);if(now&&!inn[j])U+=Math.max(2,t.h);else if(!now&&inn[j])D+=t.h;inn[j]=now;});
return Math.ceil(U-EPS)+Math.ceil(Math.max(0,D-2)-EPS);};
const near=(B,t,d)=>ptPoly(B.c,t.poly)-B.r<=d;
const repulsion=(s,a,from,path)=>{if(!s.gam||!s.nodes)return 0;const at=(x,y)=>({...a,pos:{x,y},placed:true});
for(const q of Object.keys(s.nodes)){if(q===a.owner||!(s.gam.ploys[q]||[]).includes('cryptogravitic-repulsion')||plInMatrix(s,q,a))continue;if(samples(from,path).some(([x,y])=>plInMatrix(s,q,at(x,y))))return 1;}return 0;};
const blocks=(p,q,A,B)=>terrain.some(t=>t.opaque&&polyX(p,q,t.poly)&&!(t.barred&&(near(A,t,1)||near(B,t,1))));
const alive=(s,o)=>Object.values(s.operatives).filter(x=>!x.removed&&x.id!==o.id);
// opts.vis3d(a,b,blocked2d): 3D line of sight (walkworld.js); the terrain pieces it covers carry v3 and are then left out of the 2D test
const blocksV=(p,q,A,B)=>terrain.some(t=>t.opaque&&!(opts.vis3d&&t.v3)&&polyX(p,q,t.poly)&&!(t.barred&&(near(A,t,1)||near(B,t,1))));
const visible=(a,b)=>{const A=base(a),B=base(b);if(opts.vis3d)return opts.vis3d(a,b,(p,q)=>blocksV(p,q,A,B));return[B.c,...ring(B)].some(q=>!blocks(A.c,q,A,B));};
const controlRange=(a,b)=>gap(base(a),base(b))<=1&&(visible(a,b)||visible(b,a));
const enemiesOf=(s,a)=>alive(s,a).filter(x=>x.owner!==a.owner);
// mo.ignore: 'light' / 'all' (Seek); mo.only: only terrain of this type counts (e.g. 'protective' to ask whether a Portable barricade gives cover).
// Portable terrain (portable barricade) gives cover only while the target is connected to it (touching it).
// Build 180: opts.cover3(a,b,mo,origins,tg,A,B) (walkvis.js, createCover3) answers the same question in 3D for the pieces that carry v3 (a voxel model): {cov,obs} = one boolean per origin;
// those pieces are then left out of the 2D footprint test (a stronghold is no longer one solid block) and an origin counts when either test says so.
const cover=(s,aid,tid,mo={})=>{const a=s.operatives[aid],t=s.operatives[tid],A=base(a),B=base(t),tg=facing(B,A.c),origins=[A.c,...ring(A)];
const x3=opts.cover3?opts.cover3(a,t,mo,origins,tg,A,B):null,flat=x=>!(x3&&x.v3);
const crossed=(o,t2)=>tg.some(q=>polyX(o,q,t2.poly));
const cp=terrain.filter(x=>flat(x)&&(x.types.includes('heavy')||x.types.includes('light'))&&!x.types.includes('exposed')&&mo.ignore!=='all'&&!(mo.ignore==='light'&&x.types.includes('light'))&&(!mo.only||x.types.includes(mo.only))&&(!x.types.includes('portable')||near(B,x,0.15))&&near(B,x,1));
const op=terrain.filter(x=>flat(x)&&x.types.includes('heavy')&&!x.types.includes('exposed')&&!near(A,x,1)&&!near(B,x,1));
let c=gap(A,B)>2&&origins.every((o,i)=>cp.some(x=>crossed(o,x))||!!(x3&&x3.cov[i]));
const ob=origins.every((o,i)=>op.some(x=>crossed(o,x))||!!(x3&&x3.obs[i]));
const both=c&&ob;
return{cover:c,obscured:both?false:ob,both};};
const crAt=(s,a,pos,e)=>controlRange({...a,pos:{x:pos[0],y:pos[1]}},e);
const validateMove=(s,id,kind,path,mo={})=>{const a=s.operatives[id];
if(!Array.isArray(path)||!path.length)return{ok:false,reason:'path required'};
const inj=a.wounds<a.maxWounds/2,mv=inj?Math.max(4,a.move-2):a.move;
let lim=kind==='dash'?3:kind==='charge'?mv+2:mv;if(mo.counteract)lim=Math.min(lim,2);if(mo.cap)lim=Math.min(lim,mo.cap);
const from=[a.pos.x,a.pos.y],r=base(a).r,rt=Math.min(r,MTR),others=alive(s,a),enemies=others.filter(x=>x.owner!==a.owner);
let p=from,cost=0;
for(const q of path){cost+=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])-EPS);
const esc=opts.escape&&a.owner===opts.escape.owner;
if(opts.board&&(q[0]<r-EPS||q[1]<r-EPS||q[0]>opts.board.w-r+EPS||q[1]>opts.board.h-r+EPS)&&!(esc&&q[1]>=r-EPS&&q[1]<=opts.board.h-r+EPS&&q[0]>=r-EPS&&q[0]<=opts.board.w+4))return{ok:false,reason:'outside killzone'};
for(const t of terrain)if(blocksMove(t)&&segPoly(p,q,t.poly)<rt-EPS&&!(kind!=='dash'&&climbable(t)&&enters(p,q,t.poly)))return{ok:false,reason:'blocked by terrain '+t.id};
for(const e of enemies)if(ptSeg([e.pos.x,e.pos.y],p,q)<r+base(e).r-EPS)return{ok:false,reason:'blocked by enemy '+e.id};
p=q;}
// Accessible and Obstructing terrain (razor wire): +1 inch for every such terrain feature the move crosses
for(const t of terrain)if((t.types.includes('accessible')||t.types.includes('obstructing'))&&path.some((q,i)=>{const s0=i?path[i-1]:from;return polyX(s0,q,t.poly)||inPoly(q,t.poly);}))cost+=1;
if(CLIMB&&kind!=='dash'){const cl=terrain.filter(climbable);if(cl.length){cost+=climbCost(cl,from,path);const e0=path[path.length-1];for(const t of terrain)if(blocksMove(t)&&ptPoly(e0,t.poly)<rt-EPS)return{ok:false,reason:'cannot finish on terrain '+t.id};}}
cost+=repulsion(s,a,from,path);
if(cost>lim)return{ok:false,reason:'too far: '+cost+' > '+lim,cost};
const end=path[path.length-1];
const escaped=!!(opts.escape&&a.owner===opts.escape.owner&&opts.board&&end[0]>opts.board.w-r+EPS);
if(escaped&&end[0]-r<opts.board.w-EPS)return{ok:false,reason:'partly over the killzone edge'};
for(const o of others)if(!escaped&&Math.hypot(end[0]-o.pos.x,end[1]-o.pos.y)<r+base(o).r-EPS)return{ok:false,reason:'overlaps '+o.id};
const sm=samples(from,path),friends=others.filter(x=>x.owner===a.owner);
const startCr=e=>friends.some(f=>controlRange(f,e));
const entered=new Set();
if(kind==='reposition'||kind==='dash'){for(const e of enemies){if(startCr(e))continue;if(sm.some(pt=>crAt(s,a,pt,e)))return{ok:false,reason:'enters control range of '+e.id};}}
if(kind==='charge'){for(const e of enemies){if(startCr(e))continue;let inside=false;for(const pt of sm){const c=crAt(s,a,pt,e);if(c)inside=true;else if(inside)return{ok:false,reason:'leaves control range of '+e.id};}}}
const endIn=!escaped&&enemies.some(e=>crAt(s,a,end,e));
if(kind==='charge'&&!endIn)return{ok:false,reason:'charge must end in control range'};
if(kind!=='charge'&&endIn)return{ok:false,reason:'cannot finish in control range'};
return{ok:true,cost,end,escaped};};
const validateDeploy=(s,id,x,y)=>{const a=s.operatives[id],d=s.deploy;if(!d||d.step!=='place')return{ok:false,reason:'not deploying'};if(![x,y].every(Number.isFinite))return{ok:false,reason:'path required'};
const z=d.zones[d.assign[a.owner]],r=base(a).r;if(!z||x-r<z.x0-EPS||x+r>z.x1+EPS||y-r<z.y0-EPS||y+r>z.y1+EPS)return{ok:false,reason:'outside drop zone'};
for(const t of terrain)if(blocksMove(t)&&ptPoly([x,y],t.poly)<Math.min(r,MTR)-EPS)return{ok:false,reason:'blocked by terrain '+t.id};
for(const o of alive(s,a))if(o.placed!==false&&Math.hypot(x-o.pos.x,y-o.pos.y)<r+base(o).r-EPS)return{ok:false,reason:'overlaps '+o.id};
return{ok:true,end:[x,y]};};
const assists=(s,fid,oid)=>{const f=s.operatives[fid],o=s.operatives[oid];return alive(s,f).filter(x=>x.owner===f.owner&&controlRange(x,o)&&!enemiesOf(s,x).some(e=>e.id!==oid&&controlRange(x,e))).length;};
const blocksIn=(p,q,A,mk)=>terrain.some(t=>t.opaque&&!inPoly([mk.x,mk.y],t.poly)&&polyX(p,q,t.poly)&&!(t.barred&&near(A,t,1)));
const contests=(s,oid,mk)=>{const a=s.operatives[oid],A=base(a);if(Math.hypot(A.c[0]-mk.x,A.c[1]-mk.y)-A.r-OBJ_R>1)return false;return!(mk.inside?blocksIn(A.c,[mk.x,mk.y],A,mk):blocks(A.c,[mk.x,mk.y],A,{c:[mk.x,mk.y],r:OBJ_R}));};
const distance=(s,aid,bid)=>gap(base(s.operatives[aid]),base(s.operatives[bid]));
const within=(s,pid,x,ex=[])=>{const p=s.operatives[pid];return alive(s,p).filter(o=>!ex.includes(o.id)&&distance(s,pid,o.id)<=x&&visible(p,o)).map(o=>o.id);};
return{maxTerrainR:MTR,climbOn:CLIMB,climbable,visible,controlRange,cover,validateMove,validateDeploy,assists,distance,within,contests,terrain,board:opts.board,
inEnemyControlRange:(s,id)=>{const a=s.operatives[id];return enemiesOf(s,a).some(e=>controlRange(a,e));},
fightTargets:(s,id)=>{const a=s.operatives[id];return enemiesOf(s,a).filter(e=>controlRange(a,e)).map(e=>e.id);},
shootTargets:(s,id,so={})=>{const a=s.operatives[id];return enemiesOf(s,a).filter(t=>{if(!visible(a,t))return false;
if(alive(s,t).some(f=>f.owner===a.owner&&controlRange(t,f))||controlRange(t,a))return false;
if(t.order==='conceal'&&cover(s,a.id,t.id,{ignore:so.seek}).cover)return false;return true;}).map(t=>t.id);}};}
