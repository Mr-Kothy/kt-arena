// LADDERS INSIDE BUILDINGS + SNAPPING (build 113). The footprint of a stronghold is a simplified solid block, but the real model has a ground floor inside and the ladder edges painted in the piece editor lie inside this footprint.
// The rule of eqCheck (equip.js) refuses a ladder marker inside a building ("terrain"). Here the rule is extended for pieces with marked ladder edges (VOLKUS_NOTES, see demo-ui-79):
// a ladder may stand at a place that the original rule refuses with "terrain" or "ladder" when it is within 1.2 inches of a marked edge of that building, and when the other rules hold: on the board, in the territory of the side,
// more than 2 inches from other ladders and from equipment terrain, not touching another building at least 2 inches tall. The ladder then leans on that piece (against = id of the piece), as before.
// window.__ktLadSnap(q, state) gives, for a point of the board, the nearest allowed ladder spot {x, y, t, n, ok, against}: next to the nearest marked edges, on the side where the point is first and then on the other side (used by the test of demo-ui-78).
(()=>{
const N=window.VOLKUS_NOTES,WK=typeof VOLKUS_WALK!=='undefined'?VOLKUS_WALK:null;if(!N||!WK)return;
const CELL=WK.cellCm||0.2032,IN=2.54,EQ_MR=20/25.4/2,REACH=1.2;
function plOf(id){let e=null;try{e=LAYOUT.find(x=>x.id===id);}catch(_){e=null;}if(!e||!WK.pieces[id])return null;const p=WK.pieces[id];let q=null;try{q=placementOf(VOLKUS.features.find(x=>x.id===id),e);}catch(_){q=null;}
 const wCm=(q&&q.wCm)||e.wCm||p.footprintCm[0],hCm=(q&&q.hCm)||e.hCm||p.footprintCm[1],gw=p.nx*CELL,odd=Math.abs(gw-p.footprintCm[1])<Math.abs(gw-p.footprintCm[0])-1e-6;return{id,x:e.x,y:e.y,rot:e.rot||0,wCm,hCm,odd};}
function fromCm(pl,X,Z){const a=pl.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lx=pl.odd?pl.wCm/2-Z:X-pl.wCm/2,lz=pl.odd?X-pl.hCm/2:Z-pl.hCm/2,ix=lx/IN,iz=lz/IN;return[pl.x+ix*c-iz*s,pl.y+ix*s+iz*c];}
let sc={k:'',v:null};
function allSegs(){let sig='';try{sig=JSON.stringify(LAYOUT.map(e=>[e.id,e.x,e.y,e.rot]));}catch(_){return{};}if(sc.k===sig)return sc.v;const out={};
 for(const id of Object.keys(N.pieces)){const L=(N.pieces[id].ladders||[]).filter(l=>l.fromYCm>1.5&&l.toYCm<1.5);if(!L.length)continue;const pl=plOf(id);if(!pl)continue;out[id]=L.map(l=>({a:fromCm(pl,l.a[0],l.a[1]),b:fromCm(pl,l.b[0],l.b[1])}));}
 sc={k:sig,v:out};return out;}
const cl=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1e-9;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));return[a[0]+dx*t,a[1]+dy*t];};
const dSeg=(p,a,b)=>{const c=cl(p,a,b);return Math.hypot(p[0]-c[0],p[1]-c[1]);};
function inner(s,p,x,y,geo){
 if(![x,y].every(Number.isFinite)||x<EQ_MR||x>30-EQ_MR||y<EQ_MR||y>22-EQ_MR)return null;
 const side=s.deploy.assign[p];if(side==='left'&&x+EQ_MR>15)return null;if(side==='right'&&x-EQ_MR<15)return null;
 const segs=allSegs();let id=null,bd=1e9;for(const k in segs)for(const g of segs[k]){const d=dSeg([x,y],g.a,g.b);if(d<bd){bd=d;id=k;}}
 if(id===null||bd>REACH)return null;
 const base=(geo&&geo.terrain)||[],terr=[...base,...s.eq.terrain.filter(t=>!base.includes(t))],own=terr.find(t=>t.id===id&&!t.eq);if(!own)return null;
 for(const t of terr){if(t===own)continue;if(t.eq){if(ptPoly([x,y],t.poly)<=2)return null;continue;}if(!EQ_BUILDINGS.includes(t.featureType)||!(t.h>=2))continue;const d=inPoly([x,y],t.poly)?0:ptPoly([x,y],t.poly);if(d<EQ_MR)return null;}
 for(const m of s.eq.markers)if(m.type==='ladder'&&Math.hypot(m.x-x,m.y-y)<=2)return null;
 return{ok:true,poly:null,inside:false,against:id};}
const _e=eqCheck;
eqCheck=function(s,p,type,x,y,rot,geo){const r=_e(s,p,type,x,y,rot,geo);if(type!=='ladder'||r.ok||!(r.reason==='terrain'||r.reason==='ladder'))return r;try{return inner(s,p,x,y,geo)||r;}catch(e){return r;}};
window.__ktLadSegs=allSegs;
window.__ktLadSnap=function(q,s){const segs=allSegs(),c=[];for(const k in segs)for(const g of segs[k]){const P=cl(q,g.a,g.b);c.push({d:Math.hypot(q[0]-P[0],q[1]-P[1]),P,g});}
 c.sort((a,b)=>a.d-b.d);if(!c.length||c[0].d>3)return null;let first=null;
 for(const e of c.slice(0,10)){if(e.d>3)break;const dx=e.g.b[0]-e.g.a[0],dy=e.g.b[1]-e.g.a[1],L=Math.hypot(dx,dy)||1,t=[dx/L,dy/L],n0=[-t[1],t[0]],sd=((q[0]-e.P[0])*n0[0]+(q[1]-e.P[1])*n0[1])>=0?1:-1;
  for(const sg of[sd,-sd])for(const dd of[0.45,0.6,0.3,0.75,0.2]){const n=[n0[0]*sg,n0[1]*sg],x=Math.round((e.P[0]+n[0]*dd)*100)/100,y=Math.round((e.P[1]+n[1]*dd)*100)/100;let r;try{r=eqCheck(s,x<15?'A':'B','ladder',x,y,0,geo);}catch(_){continue;}
   if(!first)first={ok:false,reason:r.reason,t,n};if(r.ok)return{ok:true,x,y,t,n,against:r.against,snapped:true};}}
 return first?{ok:false,reason:first.reason,x:q[0],y:q[1],t:first.t,n:first.n}:null;};
})();
