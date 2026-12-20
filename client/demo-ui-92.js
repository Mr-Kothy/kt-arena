// EQUIPMENT PLACEMENT BY THE MODEL (build 114). eqCheck of equip.js asks the rectangle of a piece (inPoly / ptPoly). For the pieces that have walk data (stronghold A and B, large ruins, small ruins: the ones that are no solid blocks
// for movement) the answer now comes from the model itself:
// - FLOOR: the ground level of the walk mask (VOLKUS_WALK, with the edits of demo-ui-79 baked in). 255 = no floor (wall, closed space), anything else = a base can stand there. A marker (ammo cache, mines, comms device, ladder) needs at least 80 % of its disk
//   (radius 20 mm) on floor; for barricades and razor wire a grid of points over the whole piece must be on floor. Outside the grid of a piece is table. So the courtyard of a stronghold is open ground, the wall is not, whatever the rectangle says.
// - WALL: the voxels of the model (VOLKUS_VIS, cubes through which the surface passes): a column counts as wall when a cube between 45 and 55 mm above the table is set, i.e. the surface goes up at least to about 2 inches.
// Ladder: upright against a wall of a piece (centre 0.30 to 0.83 inch from the wall, the same reach as the rule of the book that it touches the wall of a building at least 2 inches tall), on floor, more than 2 inches from other ladders and from equipment terrain,
// and, when the piece has ladder edges painted in the editor (demo-ui-79 / demo-ui-91), within 1.2 inches of such an edge (reason ladderSpot). Where no piece with walk data is near the point, the old rules decide (rubble, fire steps, buildings without walk data).
// Pieces of the layout that are not used by the model rule (no walk data) keep their rectangles in the original rule. The marker flag inside = the point lies in the rectangle of a model piece (as before; it only says where the marker is).
(()=>{
const WK=typeof VOLKUS_WALK!=='undefined'?VOLKUS_WALK:null,VS=typeof VOLKUS_VIS!=='undefined'?VOLKUS_VIS:null;if(!WK)return;
const CELL=WK.cellCm||0.2032,IN=2.54,EQ_MR=20/25.4/2;
const b2u=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
function unrle(s,total){const src=b2u(s),out=new Uint8Array(total);let i=0,o=0;while(i<src.length){const v=src[i++];if(v){out[o++]=v;continue;}let n=0,sh=0,b;do{b=src[i++];n+=(b&127)*2**sh;sh+=7;}while(b&128);o+=n;}return out;}
const isModel=id=>{const p=WK.pieces[id];return !!p&&(p.levels.length>1||!!p.ob);};
function plOf(id){let e=null;try{e=LAYOUT.find(x=>x.id===id);}catch(_){e=null;}if(!e||!WK.pieces[id])return null;const p=WK.pieces[id];let q=null;try{q=placementOf(VOLKUS.features.find(x=>x.id===id),e);}catch(_){q=null;}
 const wCm=(q&&q.wCm)||e.wCm||p.footprintCm[0],hCm=(q&&q.hCm)||e.hCm||p.footprintCm[1],gw=p.nx*CELL,odd=Math.abs(gw-p.footprintCm[1])<Math.abs(gw-p.footprintCm[0])-1e-6;return{id,x:e.x,y:e.y,rot:e.rot||0,wCm,hCm,odd};}
function toCm(pl,x,y){const a=pl.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=x-pl.x,dy=y-pl.y,lx=(dx*c+dy*s)*IN,lz=(-dx*s+dy*c)*IN;return pl.odd?[lz+pl.hCm/2,pl.wCm/2-lx]:[lx+pl.wCm/2,lz+pl.hCm/2];}
function places(){try{return LAYOUT.filter(e=>isModel(e.id)).map(e=>plOf(e.id)).filter(Boolean);}catch(_){return[];}}
const c0={};const L0=id=>c0[id]||(c0[id]=b2u(WK.pieces[id].levels[0].cells));
// the point is within 3 cm of the grid of the piece (the piece decides about it)
const nearOf=(pls,x,y,m=3)=>pls.filter(pl=>{const p=WK.pieces[pl.id],[X,Z]=toCm(pl,x,y);return X>-m&&Z>-m&&X<p.nx*CELL+m&&Z<p.nz*CELL+m;});
// disk of radius r (inches) on ground floor? returns the id of the piece that blocks it, or null
function floorBad(x,y,r,pls){for(const pl of pls){const p=WK.pieces[pl.id],[X,Z]=toCm(pl,x,y),cx=X/CELL,cz=Z/CELL,rc=Math.ceil(r*IN/CELL);if(cx<-rc||cz<-rc||cx>p.nx+rc||cz>p.nz+rc)continue;const cells=L0(pl.id),ix=Math.floor(cx),iz=Math.floor(cz);
  if(ix>=0&&iz>=0&&ix<p.nx&&iz<p.nz&&cells[iz*p.nx+ix]===255)return pl.id;let tot=0,n=0;
  for(let dz=-rc;dz<=rc;dz++)for(let dx=-rc;dx<=rc;dx++){const Xc=ix+dx,Zc=iz+dz;if(Math.hypot(Xc+0.5-cx,Zc+0.5-cz)*CELL>r*IN)continue;tot++;if(Xc<0||Zc<0||Xc>=p.nx||Zc>=p.nz||cells[Zc*p.nx+Xc]!==255)n++;}
  if(tot&&n/tot<0.8)return pl.id;}return null;}
const wc={};
function wallMap(id){if(id in wc)return wc[id];const V=VS&&VS.pieces&&VS.pieces[id];if(!V||!V.solid)return wc[id]=null;const solid=unrle(V.solid,Math.ceil(V.nx*V.ny*V.nz/8)),cell=VS.cellIn||0.08,i0=Math.floor(45/25.4/cell),i1=Math.min(V.ny-1,Math.floor(55/25.4/cell)),m=new Uint8Array(V.nx*V.nz);
 for(let iy=i0;iy<=i1;iy++)for(let z=0;z<V.nz;z++)for(let x=0;x<V.nx;x++){const k=(iy*V.nz+z)*V.nx+x;if((solid[k>>3]>>(k&7))&1)m[z*V.nx+x]=1;}return wc[id]={nx:V.nx,nz:V.nz,m,cell};}
// distance in inches from the point to the nearest wall column of the piece (null = no model of walls, 9 = none within reach)
function wallDist(pl,x,y){const w=wallMap(pl.id);if(!w)return null;const [X,Z]=toCm(pl,x,y),cx=X/CELL,cz=Z/CELL,R=Math.ceil(0.9/w.cell),ix=Math.floor(cx),iz=Math.floor(cz);let best=9;
 for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const a=ix+dx,b=iz+dz;if(a<0||b<0||a>=w.nx||b>=w.nz||!w.m[b*w.nx+a])continue;const d=Math.hypot(a+0.5-cx,b+0.5-cz)*w.cell;if(d<best)best=d;}return best;}
const dSeg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);};
function samplePoly(P){const c=[P.reduce((s,q)=>s+q[0],0)/P.length,P.reduce((s,q)=>s+q[1],0)/P.length],out=[c];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(const f of[0,0.5]){const q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];out.push([q[0]+(c[0]-q[0])*0.05,q[1]+(c[1]-q[1])*0.05]);}}return out;}
const _e=eqCheck;
function ladder(s,p,x,y,rot,geo,geo2,pls){
 const side=s.deploy.assign[p];if(![x,y].every(Number.isFinite)||x-EQ_MR<0||x+EQ_MR>30||y-EQ_MR<0||y+EQ_MR>22)return{ok:false,reason:'board'};
 if(side==='left'&&x+EQ_MR>15)return{ok:false,reason:'territory'};if(side==='right'&&x-EQ_MR<15)return{ok:false,reason:'territory'};
 const near=nearOf(pls,x,y);if(!near.length)return _e(s,p,'ladder',x,y,rot,geo);
 if(near.some(pl=>!wallMap(pl.id)))return _e(s,p,'ladder',x,y,rot,geo);
 if(floorBad(x,y,EQ_MR,near))return{ok:false,reason:'terrain'};
 let best=null;for(const pl of near){const d=wallDist(pl,x,y);if(d!==null&&d>=0.3&&d<=0.83&&(!best||d<best.d))best={d,id:pl.id};}
 for(const t of geo2.terrain||[]){if(t.eq||!EQ_BUILDINGS.includes(t.featureType)||!(t.h>=2))continue;const d=inPoly([x,y],t.poly)?0:ptPoly([x,y],t.poly);if(d<EQ_MR)return{ok:false,reason:'terrain'};if(d<=EQ_MR+0.4&&(!best||d<best.d))best={d,id:t.id};}
 if(!best)return{ok:false,reason:'ladder'};
 const segs=window.__ktLadSegs?window.__ktLadSegs()[best.id]:null;if(segs&&segs.length){let m=1e9;for(const g of segs)m=Math.min(m,dSeg([x,y],g.a,g.b));if(m>1.2)return{ok:false,reason:'ladderSpot'};}
 for(const m of s.eq.markers)if(m.type==='ladder'&&Math.hypot(m.x-x,m.y-y)<=2)return{ok:false,reason:'close'};
 for(const t of s.eq.terrain)if(ptPoly([x,y],t.poly)<=2)return{ok:false,reason:'close'};
 return{ok:true,poly:null,inside:false,against:best.id};}
eqCheck=function(s,p,type,x,y,rot,geo){
 try{const pls=places();if(!pls.length)return _e(s,p,type,x,y,rot,geo);const mids=new Set(pls.map(q=>q.id)),pol=(geo&&geo.terrain)||[],geo2={...geo,terrain:pol.filter(t=>!mids.has(t.id))};
  if(type==='ladder')return ladder(s,p,x,y,rot,geo,geo2,pls);
  const r=_e(s,p,type,x,y,rot,geo2);if(!r.ok)return r;
  const mk=type==='ammo'||type==='mine'||type==='comms';let pts;
  if(mk)pts=[[x,y]];else{const pc=EQ_PIECES[type];if(!pc)return r;pts=samplePoly(eqPoly(pc,x,y,rot));}
  for(const q of pts){const near=nearOf(pls,q[0],q[1]);if(near.length&&floorBad(q[0],q[1],mk?EQ_MR:0.04,near))return{ok:false,reason:'terrain'};}
  if(mk){const ins=pol.some(t=>mids.has(t.id)&&inPoly([x,y],t.poly));return{...r,inside:ins};}
  return r;}
 catch(e){return _e(s,p,type,x,y,rot,geo);}};
})();
