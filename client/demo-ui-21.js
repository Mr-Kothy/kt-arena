
{
const PAL={stronghold:{ext:[[104,112,108],[118,126,122],[132,140,134]],plinth:[70,76,74],corn:[150,156,150],inn:[138,134,120],fl:[[88,92,92],[104,100,92],[120,116,104]],roof:[74,78,80],ceil:[64,66,66],frame:[74,78,78],door:[128,78,40],win:[70,90,104],ledge:[120,124,118]},
ruin:{ext:[[148,136,118],[160,148,128],[170,158,138]],plinth:[104,94,82],corn:[182,170,150],inn:[172,158,132],fl:[[118,108,92],[136,122,98],[150,136,110]],roof:[120,112,100],ceil:[92,86,78],frame:[96,86,72],door:[100,64,38],win:[74,88,98],ledge:[150,140,120]}};
const BT=['stronghold','large-ruin','small-ruin'];
const TCK=new Set([104*65536+120*256+110,112*65536+128*256+118,122*65536+136*256+126]);
let CTX=null;const ctxs=new WeakMap();
const hs=(x,y,z)=>{let h=(x*374761393+y*668265263+z*2147483647)|0;h=(h^(h>>>13))*1274126177|0;h^=h>>>16;return((h>>>0)%1000)/1000;};
function edgeInfo(p,poly){let bd=1e9,ex=1,ey=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const qx=a[0]+dx*t,qy=a[1]+dy*t,d=Math.hypot(p[0]-qx,p[1]-qy);if(d<bd){bd=d;const L=Math.sqrt(L2);ex=dx/L;ey=dy/L;}}return{d:bd,ex,ey};}
function mkCtx(place,V,mdl,key){const f=VOLKUS.features.find(x=>x.id===place.id);if(!f||!BT.includes(f.type))return null;const t=TERRAIN.find(q=>q.id===place.id);if(!t)return null;
const hIn=place.htCm/2.54;let lv=[];const L=typeof LEVELS!=='undefined'&&LEVELS[f.id];if(L&&L.levels&&L.levels.length)lv=L.levels.map(l=>l.z);else{try{lv=detectLevels(mdl,hIn,f.footprintCm[0]*f.footprintCm[1]/6.4516).map(l=>l.z);}catch(e){}}
lv.sort((a,b)=>a-b);
let sg=1,bz=-1e9;const T=mdl.t;for(let i=0;i<T.length;i+=3){const a=V[T[i]],b=V[T[i+1]],c=V[T[i+2]];if(Math.abs(a[2]-b[2])>0.02||Math.abs(a[2]-c[2])>0.02)continue;const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(!nz)continue;const z=(a[2]+b[2]+c[2])/3;if(z>bz){bz=z;sg=nz>0?1:-1;}}
{let o=0,n=0;for(let i=0;i<T.length;i+=3){const a=V[T[i]],b=V[T[i+1]],c=V[T[i+2]],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,L=Math.hypot(nx,ny,nz)||1;if(Math.abs(nz/L)>0.5)continue;const mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3;if(edgeInfo([mx,my],t.poly).d>0.5)continue;const hl=Math.hypot(nx,ny)||1;if(inPoly([mx+nx/hl*0.3,my+ny/hl*0.3],t.poly))n++;else o++;}sg=o>=n?1:-1;}
let F=null;try{F=bldFrame(f.id);}catch(e){}
return{pal:f.type==='stronghold'?PAL.stronghold:PAL.ruin,poly:t.poly,lv,sg,top:bz>-1e8?bz:hIn,F,doors:(typeof DOORS!=='undefined'&&DOORS[f.id])||[],cache:new Map()};}
const q=v=>(v*1000)|0,im=Math.imul;
const keyOf=P=>{const a=P[0],b=P[1],c=P[2];return im(q(a[0]),73856093)^im(q(a[1]),19349663)^im(q(a[2]),83492791)^im(q(b[0]),2654435761)^im(q(b[1]),40503)^im(q(b[2]),69069)^im(q(c[0]),12345)^im(q(c[1]),1013904223)^im(q(c[2]),1597334677);};
const sh=(c,h)=>{const f=0.94+0.12*h;return[Math.min(255,c[0]*f)|0,Math.min(255,c[1]*f)|0,Math.min(255,c[2]*f)|0];};
function cls(P,x){const a=P[0],b=P[1],c=P[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz)||1;nx=nx/L*x.sg;ny=ny/L*x.sg;nz=nz/L*x.sg;
const zc=(a[2]+b[2]+c[2])/3,mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3,p=x.pal,h=hs(Math.floor(mx*4),Math.floor(my*4),Math.floor(zc*4));
const band=()=>{let n=0;for(const z of x.lv)if(z<zc-0.05)n++;return Math.min(2,n);};
if(x.F&&x.doors.length&&zc<2.3){const F=x.F,dx=mx-F.x,dy=my-F.y,u=dx*F.c+dy*F.s,v=-dx*F.s+dy*F.c;for(const d of x.doors){const hw=(d.w||1.5)/2+0.15,t=d.t;const ok=d.side==='W'?Math.abs(u+F.w)<0.9&&Math.abs(v-t)<hw:d.side==='E'?Math.abs(u-F.w)<0.9&&Math.abs(v-t)<hw:d.side==='N'?Math.abs(v+F.h)<0.9&&Math.abs(u-t)<hw:Math.abs(v-F.h)<0.9&&Math.abs(u-t)<hw;if(ok)return sh(p.door,h);}}
const ei=edgeInfo([mx,my],x.poly);
if(Math.abs(nz)>0.85){const up=nz>0;if(!up)return sh(p.ceil,h);
if(zc<0.12)return sh(p.fl[0],h);
for(let i=0;i<x.lv.length;i++)if(Math.abs(zc-x.lv[i])<0.25)return sh(p.fl[Math.min(2,i)],h);
if(zc>=x.top-0.2)return sh(p.roof,h);
if(ei.d<0.4&&zc>0.3&&zc<x.top-0.3)return sh(p.frame,h);return sh(p.ledge,h);}
if(Math.abs(nz)>0.5)return sh(p.ledge,h);
const hl=Math.hypot(nx,ny)||1,hx=nx/hl,hy=ny/hl;
const out=!inPoly([mx+hx*0.3,my+hy*0.3],x.poly);
if(ei.d<0.5&&out){if(zc<0.3)return sh(p.plinth,h);if(zc>x.top-0.25)return sh(p.corn,h);return sh(p.ext[band()],h);}
if(ei.d<1.1){const par=Math.abs(hx*ei.ex+hy*ei.ey);if(par>0.8&&ei.d<0.5)return sh(p.frame,h);if(out&&ei.d>=0.5&&zc>0.5)return sh(p.win,h);}
return sh(p.inn,h);}
const _fv=fitVerts;fitVerts=function(mdl,rotQ,place,cm){const V=_fv(mdl,rotQ,place,cm);let sig='';try{sig=JSON.stringify([DOORS[place.id]||0,(LEVELS[place.id]&&LEVELS[place.id].levels||[]).map(l=>l.z)]);}catch(e){}let x=ctxs.get(V);if(x===undefined||x.sig!==sig){try{x=mkCtx(place,V,mdl);if(x)x.sig=sig;}catch(e){x=null;}ctxs.set(V,x||{sig,null:1});if(!x)x={sig};}CTX=x&&x.pal?x:null;return V;};
const _f=face;face=function(P,col,B){const x=CTX;if(x&&P.length===3&&window.__ui20&&window.__ui20.on()&&TCK.has(col[0]*65536+col[1]*256+col[2])){const k=keyOf(P);let c=x.cache.get(k);if(!c){c=cls(P,x);x.cache.set(k,c);}return _f(P,c,B);}return _f(P,col,B);};
window.__ui21={mkCtx,cls,ctx:()=>CTX};
}
