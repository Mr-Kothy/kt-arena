// LADDER SPOTS IN THE GAME (build 121; build 122: new export of 20 Dec 2026, 22:08: stronghold A 8 spots, stronghold B 8 spots, large ruins unchanged; build 123: climbing moved into the engine; build 125: direction of the ladder from the spots; build 130: window.__ktLadSpots).
// The ranges drawn in the tool "Pieces" (demo-ui-77, export volkus-ladder-spots.json) are kept here as SPOTS: per piece [level of the top, top line a, top line b, foot line a, foot line b], cm in the frame of the piece.
// Meaning (as drawn): the FOOT line is the range of places where the standing ladder (its marker) may be, the TOP line is where its top rests, point for point (the same fraction along both lines). Pieces without spots (small ruins) keep the model rules of demo-ui-92.
// 1) PLACING (eqCheck): near a piece that has spots (within 4 cm of its grid) a ladder may only stand ON a foot line (within 0.15 inch, the marker is shown snapped to the line when you place it, see eqGhost below), not anywhere along a wall;
//    the other rules of the book stay: wholly in the territory, more than 2 inches from other ladders and from equipment terrain, and (new here, it was missing) MORE THAN 1 INCH FROM DOORS: the centre of the marker at least 1.26 inch (1 inch + half the width of the ladder, about 0.26 inch) from a door cell of the ground floor of the piece
//    (doors only; what else counts as an "access point" is not decided). Access points other than doors are not checked.
// 2) The marker remembers its TOP: after eqPlace (wrapped) the marker has top = [x, y] (the point of the top line that belongs to the place on the foot line) and topLevel = the level of the spot.
// 3) CLIMBING is in the engine (packages/engine/walkmove.js ladderHop and walknav.js ladderCells, build 123): a ladder with a top lets a base climb up when it starts within 1 inch of the ladder and lands on the level of the spot within 1 inch of the top, down the other way round;
//    a ladder without a top (old markers) works as before (within 2.4 inches of the marker). It could not be wrapped here: the walk engine is one closure (WALKENG in tools/build-demo.mjs), only createWalkGeo, createWalkNav, obstacleHeight, vaultCost, standOptions, inDoor and canStep leave it.
// 4) window.__ktLadSnap(q, state) (used by the test of demo-ui-78) gives the nearest allowed place on a foot line; window.__ktLadAttach(marker) puts the top into a marker placed by the test; window.__ktLadSpots() gives all spots in board coordinates ({id, i, lv, T: top line, F: foot line}), used by the overlay of the test in demo-ui-94.
// 5) DIRECTION: outN(spot, s) is the direction in which the ladder faces: perpendicular to the foot line, pointing from the top line to the foot line (the part of the vector top->foot that is not along the line). window.__ktLadDir(x, y) gives it for a point on a foot line (within 0.6 inch), used by the model of the ladder (demo-ui-94) and by the ghost.
(()=>{
const WK=typeof VOLKUS_WALK!=='undefined'?VOLKUS_WALK:null;if(!WK)return;
const CELL=WK.cellCm||0.2032,IN=2.54,EQ_MR=20/25.4/2,TOL=0.15,DOOR=1.26;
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
 for(const id of Object.keys(SPOTS)){const pl=plOf(id);if(!pl)continue;SPOTS[id].forEach((r,i)=>out.push({id,i,lv:r[0],pl,T:[fromCm(pl,r[1][0],r[1][1]),fromCm(pl,r[2][0],r[2][1])],F:[fromCm(pl,r[3][0],r[3][1]),fromCm(pl,r[4][0],r[4][1])]}));}
 sc={k:sig,v:out};return out;}
window.__ktLadSpots=()=>{try{return all().map(s=>({id:s.id,i:s.i,lv:s.lv,T:s.T,F:s.F}));}catch(e){return[];}};
function nearestFoot(q){let best=null;for(const sp of all()){const a=sp.F[0],b=sp.F[1],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9;let t=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const P=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(q[0]-P[0],q[1]-P[1]);if(!best||d<best.d)best={d,P,s:t,sp};}return best;}
const topAt=(sp,s)=>[sp.T[0][0]+(sp.T[1][0]-sp.T[0][0])*s,sp.T[0][1]+(sp.T[1][1]-sp.T[0][1])*s];
function outN(sp,s){const top=topAt(sp,s),a=sp.F[0],b=sp.F[1],tx=b[0]-a[0],ty=b[1]-a[1],L=Math.hypot(tx,ty)||1,ux=tx/L,uy=ty/L,P=[a[0]+tx*s,a[1]+ty*s];let dx=P[0]-top[0],dy=P[1]-top[1];const dot=dx*ux+dy*uy;dx-=dot*ux;dy-=dot*uy;const l=Math.hypot(dx,dy);return l>1e-6?[dx/l,dy/l]:[uy,-ux];}
window.__ktLadDir=(x,y)=>{try{const n=nearestFoot([x,y]);return n&&n.d<=0.6?outN(n.sp,n.s):null;}catch(e){return null;}};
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
  const side=s.deploy.assign[p];if(![x,y].every(Number.isFinite)||x-EQ_MR<0||x+EQ_MR>30||y-EQ_MR<0||y+EQ_MR>22)return{ok:false,reason:'board'};
  if(side==='left'&&x+EQ_MR>15)return{ok:false,reason:'territory'};if(side==='right'&&x-EQ_MR<15)return{ok:false,reason:'territory'};
  const n=nearestFoot([x,y]);if(!n||n.d>TOL)return{ok:false,reason:'ladderSpot'};
  if(nearDoor(n.sp,[x,y]))return{ok:false,reason:'door'};
  for(const m of s.eq.markers)if(m.type==='ladder'&&Math.hypot(m.x-x,m.y-y)<=2)return{ok:false,reason:'close'};
  for(const t of s.eq.terrain)if(ptPoly([x,y],t.poly)<=2)return{ok:false,reason:'close'};
  return{ok:true,poly:null,inside:false,against:n.sp.id};}
 catch(e){return _e(s,p,type,x,y,rot,geo);}};
function attach(m){const n=nearestFoot([m.x,m.y]);if(n&&n.d<=TOL){const t=topAt(n.sp,n.s);m.top=[+t[0].toFixed(3),+t[1].toFixed(3)];m.topLevel=n.sp.lv;}}
window.__ktLadAttach=m=>{try{attach(m);}catch(e){}};
const _ep=eqPlace;eqPlace=function(s,ev,a,geo){const n0=s.eq.markers.length,r=_ep(s,ev,a,geo);try{if(a.type==='placeItem')for(let i=n0;i<s.eq.markers.length;i++){const m=s.eq.markers[i];if(m.type==='ladder'&&!m.top)attach(m);}}catch(e){}return r;};
window.__ktLadSnap=function(q,s){const n=nearestFoot(q);if(!n||n.d>3)return null;const sp=n.sp,x=Math.round(n.P[0]*100)/100,y=Math.round(n.P[1]*100)/100,tx=sp.F[1][0]-sp.F[0][0],ty=sp.F[1][1]-sp.F[0][1],Lt=Math.hypot(tx,ty)||1,on=outN(sp,n.s);
 let r;try{r=eqCheck(s,x<15?'A':'B','ladder',x,y,0,geo);}catch(e){r={ok:false,reason:String(e&&e.message||e)};}
 return{ok:!!r.ok,reason:r.reason,x,y,t:[tx/Lt,ty/Lt],n:on,against:r.against,snapped:true};};
// placing in the equipment step of the deployment: the ghost of a ladder snaps to the nearest foot line (within 3 inches)
try{if(typeof eqGhost==='function'){const _g=eqGhost;eqGhost=function(q){try{if(S&&S.phase==='deploy'&&S.deploy.step==='equip'&&eqSel){const it=(S.eq.queue[S.deploy.cur]||[]).find(i=>i.id===eqSel);if(it&&it.type==='ladder'){const n=nearestFoot(q);if(n&&n.d<=3)q=[Math.round(n.P[0]*100)/100,Math.round(n.P[1]*100)/100];}}}catch(e){}return _g(q);};}}catch(e){}
try{for(const L of['cs','en']){LOCA[L]=LOCA[L]||{};}Object.assign(LOCA.cs,{'err.door':'\u017deb\u0159\u00edk mus\u00ed b\u00fdt d\u00e1l ne\u017e 1\u2033 od dve\u0159\u00ed','err.ladderSpot':'\u017deb\u0159\u00edk lze postavit jen na vyzna\u010den\u00e9 \u010d\u00e1\u0159e'});Object.assign(LOCA.en,{'err.door':'A ladder must be more than 1\u2033 from doors','err.ladderSpot':'A ladder can only stand on a marked line'});}catch(e){}
})();
