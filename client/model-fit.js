export function fitVerts(mdl,rotQ,place,cmPerIn=2.54){const[ex,ey,ez]=mdl.ext,odd=rotQ%2!==0,sw=odd?ez:ex,sd=odd?ex:ez;
const sx=place.wCm/cmPerIn/sw,sz=place.hCm/cmPerIn/sd,sy=place.htCm/cmPerIn/ey,a=(place.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),q=rotQ*Math.PI/2,cq=Math.cos(q),sq=Math.sin(q),out=[];
for(let i=0;i<mdl.v.length;i+=3){const x=mdl.v[i],y=mdl.v[i+1],z=mdl.v[i+2],rx=x*cq-z*sq,rz=x*sq+z*cq,lx=rx*sx,lz=rz*sz;out.push([place.x+lx*ca-lz*sa,place.y+lx*sa+lz*ca,y*sy]);}return out;}
export function viewVerts(mdl,size,cx,cy){const k=size/Math.max(mdl.ext[0],mdl.ext[1],mdl.ext[2]),out=[];for(let i=0;i<mdl.v.length;i+=3)out.push([cx+mdl.v[i]*k,cy+mdl.v[i+2]*k,mdl.v[i+1]*k]);return{verts:out,k};}
export function fitMismatch(mdl,rotQ,place){const[ex,ey,ez]=mdl.ext,odd=rotQ%2!==0,sw=odd?ez:ex,sd=odd?ex:ez;return{aspect:(sw/sd)/(place.wCm/place.hCm)-1,height:(ey/Math.max(sw,sd))/(place.htCm/Math.max(place.wCm,place.hCm))-1};}
export function bestRot(mdl,place){const[ex,,ez]=mdl.ext,t=place.wCm/place.hCm,d0=Math.abs(ex/ez/t-1),d1=Math.abs(ez/ex/t-1);return d1<d0?1:0;}
export function orient(mdl,o){const d=Math.PI/180,y=(o.y||0)*d,p=(o.p||0)*d,q=(o.q||0)*d;if(!y&&!p&&!q)return mdl;
const cp=Math.cos(p),sp=Math.sin(p),cq=Math.cos(q),sq=Math.sin(q),cy=Math.cos(y),sy=Math.sin(y),v=mdl.v,out=new Array(v.length);
for(let i=0;i<v.length;i+=3){const x=v[i],yy=v[i+1],z=v[i+2],y1=yy*cp-z*sp,z1=yy*sp+z*cp,x2=x*cq-y1*sq,y2=x*sq+y1*cq;out[i]=x2*cy+z1*sy;out[i+1]=y2;out[i+2]=-x2*sy+z1*cy;}
const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(let i=0;i<out.length;i+=3)for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],out[i+a]);mx[a]=Math.max(mx[a],out[i+a]);}
const cx=(mn[0]+mx[0])/2,cz=(mn[2]+mx[2])/2;for(let i=0;i<out.length;i+=3){out[i]=Math.round((out[i]-cx)*1000)/1000;out[i+1]=Math.round((out[i+1]-mn[1])*1000)/1000;out[i+2]=Math.round((out[i+2]-cz)*1000)/1000;}
return{ext:[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]].map(e=>Math.round(e*1000)/1000),v:out,t:mdl.t,src:mdl.src,uv:mdl.uv,txh:mdl.txh};}
export function autoYaw(mdl){let best=0,ba=Infinity;const v=mdl.v;for(let d=-45;d<=45;d+=0.5){const r=d*Math.PI/180,c=Math.cos(r),s=Math.sin(r);let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
for(let i=0;i<v.length;i+=3){const x=v[i]*c+v[i+2]*s,z=-v[i]*s+v[i+2]*c;if(x<a0)a0=x;if(x>a1)a1=x;if(z<b0)b0=z;if(z>b1)b1=z;}const A=(a1-a0)*(b1-b0);if(A<ba-1e-9){ba=A;best=d;}}return best;}
