import{inPoly,ptPoly}from'./geo2d.js';
const CM_PER_IN=2.54;
export const TERRAIN_RULES={stronghold:{types:['heavy'],opaque:true},'large-ruin':{types:['heavy'],opaque:true},'small-ruin':{types:['heavy'],opaque:true},'heavy-rubble':{types:['heavy'],opaque:false},'light-rubble':{types:['light'],opaque:false},'fire-step':{types:['vantage','insignificant','exposed'],opaque:false}};
export const placementOf=(f,p)=>({id:f.id,x:p.x,y:p.y,rot:p.rot||0,wCm:p.wCm??f.footprintCm[0],hCm:p.hCm??f.footprintCm[1],htCm:p.htCm??f.heightCm});
export function placementPolygon(p){const w=p.wCm/CM_PER_IN/2,h=p.hCm/CM_PER_IN/2,a=(p.rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[p.x+x*c-y*s,p.y+x*s+y*c]);}
export function buildTerrain(kz,layout){const byId=Object.fromEntries(kz.features.map(f=>[f.id,f]));
return layout.map(p=>{const f=byId[p.id],r=TERRAIN_RULES[f.type],q=placementOf(f,p);return{id:p.id,featureType:f.type,types:[...r.types],opaque:r.opaque,poly:placementPolygon(q),h:q.htCm/CM_PER_IN};});}
export function polysOverlap(A,B){for(const P of[A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],nx=b[1]-a[1],ny=a[0]-b[0];
const d1=A.map(q=>q[0]*nx+q[1]*ny),d2=B.map(q=>q[0]*nx+q[1]*ny);if(Math.max(...d1)<=Math.min(...d2)+1e-9||Math.max(...d2)<=Math.min(...d1)+1e-9)return false;}return true;}
export function validateLayout(kz,layout,board={w:30,h:22},keepClear=[]){const byId=Object.fromEntries(kz.features.map(f=>[f.id,f])),out=[],P=layout.map(p=>placementPolygon(placementOf(byId[p.id],p)));
P.forEach((poly,i)=>{if(poly.some(([x,y])=>x<0||y<0||x>board.w||y>board.h))out.push({id:layout[i].id,kind:'outside'});
for(let j=i+1;j<P.length;j++)if(!layout[i].stacked&&!layout[j].stacked&&polysOverlap(poly,P[j]))out.push({id:layout[i].id,other:layout[j].id,kind:'overlap'});
for(const c of keepClear)if(ptPoly([c.x,c.y],poly)<c.r)out.push({id:layout[i].id,kind:'blocks-start',at:[c.x,c.y]});});
return out;}
