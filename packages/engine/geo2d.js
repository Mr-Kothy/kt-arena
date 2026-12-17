const MM=25.4;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const ccw=(a,b,c)=>(c[1]-a[1])*(b[0]-a[0])-(b[1]-a[1])*(c[0]-a[0]);
const segX=(p,q,r,s)=>{const d1=ccw(p,q,r),d2=ccw(p,q,s),d3=ccw(r,s,p),d4=ccw(r,s,q);return((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0));};
export const polyX=(p,q,poly)=>poly.some((a,i)=>segX(p,q,a,poly[(i+1)%poly.length]));
const ptSeg=(p,a,b)=>{const ab=sub(b,a),ap=sub(p,a),t=Math.max(0,Math.min(1,(ap[0]*ab[0]+ap[1]*ab[1])/(ab[0]*ab[0]+ab[1]*ab[1]||1)));return Math.hypot(p[0]-a[0]-t*ab[0],p[1]-a[1]-t*ab[1]);};
const inPoly=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
export const ptPoly=(p,poly)=>inPoly(p,poly)?0:Math.min(...poly.map((a,i)=>ptSeg(p,a,poly[(i+1)%poly.length])));
export const base=o=>({c:[o.pos.x,o.pos.y],r:o.baseMm/2/MM});
export const gap=(A,B)=>Math.max(0,Math.hypot(A.c[0]-B.c[0],A.c[1]-B.c[1])-A.r-B.r);
const ring=(B,n=8)=>Array.from({length:n},(_,i)=>[B.c[0]+B.r*Math.cos(2*Math.PI*i/n),B.c[1]+B.r*Math.sin(2*Math.PI*i/n)]);
const facing=(B,from,n=9)=>{const a0=Math.atan2(from[1]-B.c[1],from[0]-B.c[0]);return Array.from({length:n},(_,i)=>{const a=a0-Math.PI/2+Math.PI*i/(n-1);return[B.c[0]+B.r*Math.cos(a),B.c[1]+B.r*Math.sin(a)];});};
export function createGeo(terrain=[]){
const near=(B,t,d)=>ptPoly(B.c,t.poly)-B.r<=d;
const blocks=(p,q,A,B)=>terrain.some(t=>t.opaque&&polyX(p,q,t.poly)&&!(t.barred&&(near(A,t,1)||near(B,t,1))));
const alive=(s,o)=>Object.values(s.operatives).filter(x=>!x.removed&&x.id!==o.id);
const visible=(a,b)=>{const A=base(a),B=base(b);return[B.c,...ring(B)].some(q=>!blocks(A.c,q,A,B));};
const controlRange=(a,b)=>gap(base(a),base(b))<=1&&(visible(a,b)||visible(b,a));
const enemiesOf=(s,a)=>alive(s,a).filter(x=>x.owner!==a.owner);
const cover=(s,aid,tid)=>{const a=s.operatives[aid],t=s.operatives[tid],A=base(a),B=base(t),tg=facing(B,A.c),origins=[A.c,...ring(A)];
const crossed=(o,t2)=>tg.some(q=>polyX(o,q,t2.poly));
const cp=terrain.filter(x=>(x.types.includes('heavy')||x.types.includes('light'))&&!x.types.includes('exposed')&&near(B,x,1));
const op=terrain.filter(x=>x.types.includes('heavy')&&!x.types.includes('exposed')&&!near(A,x,1)&&!near(B,x,1));
let c=gap(A,B)>2&&origins.every(o=>cp.some(x=>crossed(o,x)));
const ob=origins.every(o=>op.some(x=>crossed(o,x)));
const both=c&&ob;
return{cover:c,obscured:both?false:ob,both};};
return{visible,controlRange,cover,
inEnemyControlRange:(s,id)=>{const a=s.operatives[id];return enemiesOf(s,a).some(e=>controlRange(a,e));},
fightTargets:(s,id)=>{const a=s.operatives[id];return enemiesOf(s,a).filter(e=>controlRange(a,e)).map(e=>e.id);},
shootTargets:(s,id)=>{const a=s.operatives[id];return enemiesOf(s,a).filter(t=>{if(!visible(a,t))return false;
if(alive(s,t).some(f=>f.owner===a.owner&&controlRange(t,f))||controlRange(t,a))return false;
if(t.order==='conceal'&&cover(s,a.id,t.id).cover)return false;return true;}).map(t=>t.id);}};}
