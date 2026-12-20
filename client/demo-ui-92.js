// EQUIPMENT PLACEMENT BY THE MODEL (build 114; the ladder rule was removed in build 131, ladders are placed by demo-ui-93). eqCheck of equip.js asks the rectangle of a piece (inPoly / ptPoly). For the pieces that have walk data (stronghold A and B, large ruins, small ruins: the ones that are no solid blocks
// for movement) the answer for the other equipment now comes from the model itself:
// - FLOOR: the ground level of the walk mask (VOLKUS_WALK, with the edits of demo-ui-79 baked in). 255 = no floor (wall, closed space), anything else = a base can stand there. A marker (ammo cache, mines, comms device) needs at least 80 % of its disk
//   (radius 20 mm) on floor; for barricades and razor wire a grid of points over the whole piece must be on floor. Outside the grid of a piece is table. So the courtyard of a stronghold is open ground, the wall is not, whatever the rectangle says.
// - Ladders are NOT handled here any more: a ladder goes to the original rule of equip.js (the rectangles of the buildings) unless demo-ui-93 decides it (a piece with ladder spots).
// Pieces of the layout that are not used by the model rule (no walk data) keep their rectangles in the original rule. The marker flag inside = the point lies in the rectangle of a model piece (as before; it only says where the marker is).
(()=>{
const WK=typeof VOLKUS_WALK!=='undefined'?VOLKUS_WALK:null;if(!WK)return;
const CELL=WK.cellCm||0.2032,IN=2.54,EQ_MR=20/25.4/2;
const b2u=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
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
function samplePoly(P){const c=[P.reduce((s,q)=>s+q[0],0)/P.length,P.reduce((s,q)=>s+q[1],0)/P.length],out=[c];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(const f of[0,0.5]){const q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];out.push([q[0]+(c[0]-q[0])*0.05,q[1]+(c[1]-q[1])*0.05]);}}return out;}
const _e=eqCheck;
eqCheck=function(s,p,type,x,y,rot,geo){
 try{if(type==='ladder')return _e(s,p,type,x,y,rot,geo);
  const pls=places();if(!pls.length)return _e(s,p,type,x,y,rot,geo);const mids=new Set(pls.map(q=>q.id)),pol=(geo&&geo.terrain)||[],geo2={...geo,terrain:pol.filter(t=>!mids.has(t.id))};
  const r=_e(s,p,type,x,y,rot,geo2);if(!r.ok)return r;
  const mk=type==='ammo'||type==='mine'||type==='comms';let pts;
  if(mk)pts=[[x,y]];else{const pc=EQ_PIECES[type];if(!pc)return r;pts=samplePoly(eqPoly(pc,x,y,rot));}
  for(const q of pts){const near=nearOf(pls,q[0],q[1]);if(near.length&&floorBad(q[0],q[1],mk?EQ_MR:0.04,near))return{ok:false,reason:'terrain'};}
  if(mk){const ins=pol.some(t=>mids.has(t.id)&&inPoly([x,y],t.poly));return{...r,inside:ins};}
  return r;}
 catch(e){return _e(s,p,type,x,y,rot,geo);}};
})();
