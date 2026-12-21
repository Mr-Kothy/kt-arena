// LADDERS: PLACING (rewritten from scratch in build 131; older builds 121 to 130 had this file with the same name; build 135: works also when the state has no deployment data). The ONLY rule for placing a ladder (universal equipment) near a piece that has ladder spots.
// Data: the ranges drawn in the tool "Pieces" (demo-ui-77, export volkus-ladder-spots.json, 20 Dec 2026, 22:08) are kept here as SPOTS: per piece one entry per spot [level of the top, top line a, top line b, foot line a, foot line b], cm in the frame of the piece.
// The FOOT line is the range of places where the standing ladder (its marker) may be, the TOP line is where its top rests, point for point (the same fraction s along both lines). Stronghold A 8 spots, stronghold B 8, large ruin 1 11, large ruin 2 8; the small ruins have none (the original rule of equip.js decides there).
// 1) RULE (eqCheck, ladder only): a ladder placed within 4 cm of the grid of a piece with spots must stand ON a foot line (within 0.15 inch), wholly in the territory of its side (left = player A, right = player B; only when the state has deployment data, so not in the movement test), more than 1 inch from a door (centre of the marker at least 1.26 inch
//    from a door cell of the ground floor: 1 inch + half the width of the ladder), more than 2 inches from other ladders and from equipment terrain. Access points other than doors are not checked.
// 2) THE MARKER (eqPlace, window.__ktLadFinish): the marker is snapped onto the foot line (x, y of the nearest point) and gets everything the other code needs: spot = 'piece:index', dir = [x, y] the unit direction in which the ladder faces (perpendicular to the foot line, from the top line to the foot line),
//    top = [x, y] the point of the top line that belongs to its place, topLevel = the level of the spot, topZ and footZ = heights in inches of the floor of the top and of the floor of the foot. The engine (walkmove.js ladderHop, walknav.js ladderCells) climbs by top and topLevel: start within 1 inch of the ladder, land on the level within 1 inch of the top.
// 3) THE MODEL (demo-ui-94) is drawn from the same numbers: foot at the marker, leaning to the top point, facing dir.
// 4) The ghost of the deployment step (eqGhost) and of the tests (window.__ktLadSnap) snap to the nearest foot line within 3 inches. window.__ktLadFrame(x, y) gives the numbers of a place on a foot line, window.__ktLadSpots() the lines in board coordinates (used by the overlay of the test and the movement test).
(()=>{
const WK=typeof VOLKUS_WALK!=='undefined'?VOLKUS_WALK:null;if(!WK)return;
const CELL=WK.cellCm||0.2032,IN=2.54,EQ_MR=20/25.4/2,TOL=0.15,DOOR=1.26,r2=v=>Math.round(v*100)/100;
const SPOTS={
'stronghold-a':[[1,[1.63,5.17],[4.52,7.42],[1.02,5.96],[3.91,8.21]],[1,[4.52,7.45],[6.14,7.15],[4.88,9.42],[6.5,9.12]],[1,[6.14,7.15],[8.41,8.9],[4.92,8.73],[7.19,10.48]],[1,[8.41,8.9],[8.77,10.9],[6.44,9.25],[6.8,11.25]],[1,[8.77,10.9],[10.78,11.84],[7.92,12.71],[9.93,13.65]],[1,[0.93,1.16],[3.3,1.17],[0.94,-0.84],[3.31,-0.83]],[1,[0.88,1.12],[0.93,5.19],[-1.12,1.14],[-1.07,5.21]],[1,[12.46,12.73],[12.43,10.27],[14.46,12.71],[14.43,10.25]]],
'stronghold-b':[[1,[12.51,1.94],[12.52,7.09],[10.51,1.94],[10.52,7.09]],[1,[12.47,7.17],[14.76,8.48],[11.48,8.91],[13.77,10.22]],[1,[14.76,8.48],[14.91,10.64],[12.76,8.62],[12.91,10.78]],[1,[14.8,10.68],[12.41,12.27],[13.69,9.01],[11.3,10.6]],[1,[12.41,12.27],[12,15.34],[10.43,12.01],[10.02,15.08]],[1,[12.35,18.06],[12.05,15.36],[10.36,18.28],[10.06,15.58]],[1,[19.35,11.17],[19.3,8.33],[21.35,11.13],[21.3,8.29]],[1,[12.51,1.9],[14.76,1.91],[12.52,-0.1],[14.77,-0.09]]],
'large-ruin-1':[[1,[2.38,9.07],[2.4,6.64],[0.38,9.05],[0.4,6.62]],[1,[2.35,6.89],[2.9,5.88],[0.59,5.93],[1.14,4.92]],[1,[2.9,5.88],[2.16,4.58],[1.16,6.87],[0.42,5.57]],[1,[2.16,4.58],[2.35,2.2],[0.17,4.42],[0.36,2.04]],[1,[2.35,2.2],[4.4,2.83],[2.94,0.29],[4.99,0.92]],[1,[4.41,2.88],[5.28,1.82],[2.86,1.61],[3.73,0.55]],[1,[5.17,1.84],[7.95,2.88],[5.87,-0.03],[8.65,1.01]],[1,[7.97,2.89],[8.78,2.25],[6.73,1.32],[7.54,0.68]],[1,[8.78,2.25],[12.03,3.48],[9.49,0.38],[12.74,1.61]],[1,[11.96,3.51],[13.38,2.54],[10.83,1.86],[12.25,0.89]],[1,[13.38,2.54],[14.17,2.53],[13.35,0.54],[14.14,0.53]]],
'large-ruin-2':[[1,[1.63,12.84],[2.4,8.72],[-0.34,12.47],[0.43,8.35]],[1,[2.4,8.72],[0.92,7.39],[1.06,10.21],[-0.42,8.88]],[1,[0.92,7.39],[1.78,5.48],[-0.9,6.57],[-0.04,4.66]],[1,[1.8,5.49],[4.38,6.1],[2.26,3.54],[4.84,4.15]],[1,[4.38,6.1],[4.61,5.13],[2.43,5.64],[2.66,4.67]],[1,[4.61,5.13],[7.19,4.02],[3.82,3.29],[6.4,2.18]],[1,[7.19,4.02],[6.88,1.75],[5.21,4.29],[4.9,2.02]],[1,[6.88,1.75],[8,0.87],[5.64,0.18],[6.76,-0.7]]]};
window.VOLKUS_LADDER_SPOTS=SPOTS;
function plOf(id){let e=null;try{e=LAYOUT.find(x=>x.id===id);}catch(_){e=null;}if(!e||!WK.pieces[id])return null;const p=WK.pieces[id];let q=null;try{q=placementOf(VOLKUS.features.find(x=>x.id===id),e);}catch(_){q=null;}
 const wCm=(q&&q.wCm)||e.wCm||p.footprintCm[0],hCm=(q&&q.hCm)||e.hCm||p.footprintCm[1],gw=p.nx*CELL,odd=Math.abs(gw-p.footprintCm[1])<Math.abs(gw-p.footprintCm[0])-1e-6;return{id,x:e.x,y:e.y,rot:e.rot||0,wCm,hCm,odd};}
function fromCm(pl,X,Z){const a=pl.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lx=pl.odd?pl.wCm/2-Z:X-pl.wCm/2,lz=pl.odd?X-pl.hCm/2:Z-pl.hCm/2,ix=lx/IN,iz=lz/IN;return[pl.x+ix*c-iz*s,pl.y+ix*s+iz*c];}
function toCm(pl,x,y){const a=pl.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),dx=x-pl.x,dy=y-pl.y,lx=(dx*c+dy*s)*IN,lz=(-dx*s+dy*c)*IN;return pl.odd?[lz+pl.hCm/2,pl.wCm/2-lx]:[lx+pl.wCm/2,lz+pl.hCm/2];}
let sc={k:'',v:[]};
function all(){let sig='';try{sig=JSON.stringify(LAYOUT.map(e=>[e.id,e.x,e.y,e.rot]));}catch(_){return[];}if(sc.k===sig)return sc.v;const out=[];
 for(const id of Object.keys(SPOTS)){const pl=plOf(id);if(!pl)continue;const lv=WK.pieces[id].levels;SPOTS[id].forEach((r,i)=>{const L1=lv[r[0]]||lv[lv.length-1],L0=lv[0];out.push({id,i,lv:r[0],pl,z0:L0.yCm/IN,z1:L1.yCm/IN,T:[fromCm(pl,r[1][0],r[1][1]),fromCm(pl,r[2][0],r[2][1])],F:[fromCm(pl,r[3][0],r[3][1]),fromCm(pl,r[4][0],r[4][1])]});});}
 sc={k:sig,v:out};return out;}
function nearestFoot(q){let best=null;for(const sp of all()){const a=sp.F[0],b=sp.F[1],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9;let t=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const P=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(q[0]-P[0],q[1]-P[1]);if(!best||d<best.d)best={d,P,s:t,sp};}return best;}
// the numbers of the place with the fraction s on the foot line of a spot: P foot, T top point, n facing, lean = angle from the vertical of the line from the foot to the top (radians)
function frame(sp,s){const a=sp.F[0],b=sp.F[1],P=[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],T=[sp.T[0][0]+(sp.T[1][0]-sp.T[0][0])*s,sp.T[0][1]+(sp.T[1][1]-sp.T[0][1])*s],tx=b[0]-a[0],ty=b[1]-a[1],L=Math.hypot(tx,ty)||1,ux=tx/L,uy=ty/L;
 let dx=P[0]-T[0],dy=P[1]-T[1];const dot=dx*ux+dy*uy;dx-=dot*ux;dy-=dot*uy;const l=Math.hypot(dx,dy),n=l>1e-6?[dx/l,dy/l]:[uy,-ux];return{P,T,n,lean:Math.atan2(l,Math.max(0.5,sp.z1-sp.z0)),z0:sp.z0,z1:sp.z1};}
window.__ktLadSpots=()=>{try{return all().map(s=>({id:s.id,i:s.i,lv:s.lv,T:s.T,F:s.F,z0:s.z0,z1:s.z1}));}catch(e){return[];}};
window.__ktLadFrame=(x,y)=>{try{const n=nearestFoot([x,y]);if(!n||n.d>0.6)return null;const f=frame(n.sp,n.s);return{n:f.n,lean:f.lean,top:f.T,z0:f.z0,z1:f.z1};}catch(e){return null;}};
const b2u=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const dcache={};
function nearDoor(sp,q){const L=WK.pieces[sp.id].levels[0];if(!L.door)return false;const p=WK.pieces[sp.id];let m=dcache[L.door];if(!m)m=dcache[L.door]=b2u(L.door);const [X,Z]=toCm(sp.pl,q[0],q[1]),cx=X/CELL,cz=Z/CELL,rc=Math.ceil(DOOR*IN/CELL),ix=Math.floor(cx),iz=Math.floor(cz);
 for(let dz=-rc;dz<=rc;dz++)for(let dx=-rc;dx<=rc;dx++){const a=ix+dx,b=iz+dz;if(a<0||b<0||a>=p.nx||b>=p.nz||m[b*p.nx+a]!==1)continue;if(Math.hypot(a+0.5-cx,b+0.5-cz)*CELL<=DOOR*IN)return true;}return false;}
const _e=eqCheck;
eqCheck=function(s,p,type,x,y,rot,geo){
 if(type!=='ladder')return _e(s,p,type,x,y,rot,geo);
 try{const list=all();if(!list.length)return _e(s,p,type,x,y,rot,geo);
  const inArea=list.some(a=>{const p0=WK.pieces[a.id],[X,Z]=toCm(a.pl,x,y);return X>-4&&Z>-4&&X<p0.nx*CELL+4&&Z<p0.nz*CELL+4;});
  if(!inArea)return _e(s,p,type,x,y,rot,geo);
  const side=(s.deploy&&s.deploy.assign)?s.deploy.assign[p]:null;if(![x,y].every(Number.isFinite)||x-EQ_MR<0||x+EQ_MR>30||y-EQ_MR<0||y+EQ_MR>22)return{ok:false,reason:'board'};
  if(side==='left'&&x+EQ_MR>15)return{ok:false,reason:'territory'};if(side==='right'&&x-EQ_MR<15)return{ok:false,reason:'territory'};
  const n=nearestFoot([x,y]);if(!n||n.d>TOL)return{ok:false,reason:'ladderSpot'};
  if(nearDoor(n.sp,[x,y]))return{ok:false,reason:'door'};
  const mk=(s.eq&&s.eq.markers)||[],tr=(s.eq&&s.eq.terrain)||[];
  for(const m of mk)if(m.type==='ladder'&&Math.hypot(m.x-x,m.y-y)<=2)return{ok:false,reason:'close'};
  for(const t of tr)if(ptPoly([x,y],t.poly)<=2)return{ok:false,reason:'close'};
  return{ok:true,poly:null,inside:false,against:n.sp.id};}
 catch(e){return _e(s,p,type,x,y,rot,geo);}};
// the marker: snapped onto the foot line, with direction, top and heights
function finish(m){const n=nearestFoot([m.x,m.y]);if(!n||n.d>0.6)return m;const f=frame(n.sp,n.s);m.x=r2(f.P[0]);m.y=r2(f.P[1]);m.dir=[+f.n[0].toFixed(4),+f.n[1].toFixed(4)];m.top=[+f.T[0].toFixed(3),+f.T[1].toFixed(3)];m.topLevel=n.sp.lv;m.topZ=+f.z1.toFixed(3);m.footZ=+f.z0.toFixed(3);m.spot=n.sp.id+':'+n.sp.i;return m;}
window.__ktLadFinish=m=>{try{return finish(m);}catch(e){return m;}};
const _ep=eqPlace;eqPlace=function(s,ev,a,geo){const n0=s.eq.markers.length,r=_ep(s,ev,a,geo);try{if(a.type==='placeItem')for(let i=n0;i<s.eq.markers.length;i++){const m=s.eq.markers[i];if(m.type==='ladder')finish(m);}}catch(e){}return r;};
// the nearest place on a foot line for a point (within 3 inches) with the answer of eqCheck; used by the ghost of the tests
window.__ktLadSnap=function(q,s){const n=nearestFoot(q);if(!n||n.d>3)return null;const f=frame(n.sp,n.s),x=r2(f.P[0]),y=r2(f.P[1]);
 let r;try{r=eqCheck(s,x<15?'A':'B','ladder',x,y,0,geo);}catch(e){r={ok:false,reason:String(e&&e.message||e)};}
 return{ok:!!r.ok,reason:r.reason,x,y,n:f.n,lean:f.lean,against:r.against,snapped:true};};
// the ghost of the equipment step of the deployment snaps to the nearest foot line (within 3 inches)
try{if(typeof eqGhost==='function'){const _g=eqGhost;eqGhost=function(q){try{if(S&&S.phase==='deploy'&&S.deploy.step==='equip'&&eqSel){const it=(S.eq.queue[S.deploy.cur]||[]).find(i=>i.id===eqSel);if(it&&it.type==='ladder'){const n=nearestFoot(q);if(n&&n.d<=3)q=[r2(n.P[0]),r2(n.P[1])];}}}catch(e){}return _g(q);};}}catch(e){}
try{for(const L of['cs','en']){LOCA[L]=LOCA[L]||{};}Object.assign(LOCA.cs,{'err.door':'\u017deb\u0159\u00edk mus\u00ed b\u00fdt d\u00e1l ne\u017e 1\u2033 od dve\u0159\u00ed','err.ladderSpot':'\u017deb\u0159\u00edk lze postavit jen na vyzna\u010den\u00e9 \u010d\u00e1\u0159e'});Object.assign(LOCA.en,{'err.door':'A ladder must be more than 1\u2033 from doors','err.ladderSpot':'A ladder can only stand on a marked line'});}catch(e){}
})();
