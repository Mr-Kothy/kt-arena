// Near-plane clipping: a face that is partly behind the camera used to be dropped completely, so with the camera close to the table (a few dozen cm) holes appeared in the ground
// and the sky gradient (blue, orange, white stars) showed through as stripes. The face is now cut at the near plane instead.
{
const NZ=0.32,_f=face;
face=function(P,col,B){const e=B.eye,f=B.f,n=P.length;let any=false,all=true;
 for(let i=0;i<n;i++){const q=P[i];if((q[0]-e[0])*f[0]+(q[1]-e[1])*f[1]+(q[2]-e[2])*f[2]<NZ)any=true;else all=false;}
 if(!any)return _f(P,col,B);if(all)return;
 const d=P.map(q=>(q[0]-e[0])*f[0]+(q[1]-e[1])*f[1]+(q[2]-e[2])*f[2]),out=[];
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],da=d[i],db=d[(i+1)%n];if(da>=NZ)out.push(a);
  if((da>=NZ)!==(db>=NZ)){const t=(NZ-da)/(db-da);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}
 if(out.length>=3)_f(out,col,B);};
}
