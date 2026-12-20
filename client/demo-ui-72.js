// Drawing close to the camera and the quality levels. (1) The projection no longer divides by a tiny or negative depth (points behind the camera used to land mirrored on the screen). (2) A textured triangle that is partly behind the near plane
// is cut at the plane instead of being dropped (the dropped triangles were the holes through which the sky - blue and orange stripes - showed). (3) Helpers for 2D overlays: window.__ktClip.addPoly / addSeg cut polygons and
// segments at the near plane before they are projected. (4) window.__ktQ (set by demo-ui-74): terrain without textures (Quality 1) and a coarser texture level for the medium model quality.
{
const NZ=0.32;
proj=function(P,B){const v=V3.sub(P,B.eye),z=V3.dot(v,B.f),zz=z<0.2?0.2:z;return[W/2+FOC*V3.dot(v,B.r)/zz,H/2-FOC*V3.dot(v,B.u)/zz,z];};
const dep=(p,B)=>(p[0]-B.eye[0])*B.f[0]+(p[1]-B.eye[1])*B.f[1]+(p[2]-B.eye[2])*B.f[2];
function clipP(P,B){const n=P.length,d=P.map(q=>dep(q,B));let any=false,all=true;for(const x of d){if(x<NZ)any=true;else all=false;}if(!any)return P;if(all)return[];const out=[];
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],da=d[i],db=d[(i+1)%n];if(da>=NZ)out.push(a);if((da>=NZ)!==(db>=NZ)){const t=(NZ-da)/(db-da);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}return out;}
function addPoly(P,B){const c=clipP(P,B);if(c.length<3)return;c.forEach((p,i)=>{const q=proj(p,B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.closePath();}
function addSeg(a,b,B){const da=dep(a,B),db=dep(b,B);if(da<NZ&&db<NZ)return;let p=a,q=b;
 if(da<NZ){const t=(NZ-da)/(db-da);p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}else if(db<NZ){const t=(NZ-da)/(db-da);q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
 const u=proj(p,B),w=proj(q,B);cx.moveTo(u[0],u[1]);cx.lineTo(w[0],w[1]);}
window.__ktClip={addPoly,addSeg,clipP};
drawTexMesh=function(m,V,B,dim){const h=m.txh;if(!TEXON||!h)return false;
 const Q=window.__ktQ;if(Q&&Q.flatTerrain&&LIB.volkus&&LIB.volkus.models&&LIB.volkus.models[m.id]===m)return false;
 if(!h.mips){texStart(m);return false;}
 let mips=h.mips;if(Q&&Q.bias&&mips.length>3){const kk='mb'+Q.bias;mips=h[kk]||(h[kk]=mips.slice(Q.bias));}
 const n=V.length,P=new Array(n),D=new Float32Array(n),t=m.t,uv=m.uv,e=B.eye,f=B.f,L=LIGHT,dm=dim==null?1:dim,NT=0.3;
 for(let i=0;i<n;i++){const v=V[i];D[i]=(v[0]-e[0])*f[0]+(v[1]-e[1])*f[1]+(v[2]-e[2])*f[2];P[i]=D[i]>=NT?proj(v,B):null;}
 for(let k=0;k<t.length;k+=3){const i0=t[k],i1=t[k+1],i2=t[k+2];if(D[i0]<NT&&D[i1]<NT&&D[i2]<NT)continue;
  const p0=V[i0],p1=V[i1],p2=V[i2],ax=p1[0]-p0[0],ay=p1[1]-p0[1],az=p1[2]-p0[2],bx=p2[0]-p0[0],by=p2[1]-p0[1],bz=p2[2]-p0[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  if(nx*(e[0]-p0[0])+ny*(e[1]-p0[1])+nz*(e[2]-p0[2])<0){nx=-nx;ny=-ny;nz=-nz;}
  const lt=0.5+0.5*Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),sh=Math.min(300,Math.round(256*lt*dm*1.15));
  if(D[i0]>=NT&&D[i1]>=NT&&D[i2]>=NT){ttri(P[i0],P[i1],P[i2],uv,i0,i1,i2,mips,sh);continue;}
  const ix=[i0,i1,i2],poly=[];
  for(let a=0;a<3;a++){const ia=ix[a],ib=ix[(a+1)%3],da=D[ia],db=D[ib];if(da>=NT)poly.push({u:uv[ia*2],w:uv[ia*2+1],p:P[ia]});
   if((da>=NT)!==(db>=NT)){const s=(NT-da)/(db-da),va=V[ia],vb=V[ib],nv=[va[0]+(vb[0]-va[0])*s,va[1]+(vb[1]-va[1])*s,va[2]+(vb[2]-va[2])*s];poly.push({u:uv[ia*2]+(uv[ib*2]-uv[ia*2])*s,w:uv[ia*2+1]+(uv[ib*2+1]-uv[ia*2+1])*s,p:proj(nv,B)});}}
  for(let j=1;j<poly.length-1;j++){const A=poly[0],Bq=poly[j],C=poly[j+1];ttri(A.p,Bq.p,C.p,[A.u,A.w,Bq.u,Bq.w,C.u,C.w],0,1,2,mips,sh);}}
 return true;};
}
