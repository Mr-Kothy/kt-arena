// Dragging an operative: (1) the places it can reach on the floors of buildings are tinted green, the highest floor of a stronghold (the small third floor) purple;
// (2) holding Shift the move always ends on a floor: the target snaps to the nearest reachable floor cell (on the floor under the pointer when there is one), stronger tint and a label.
{
const G=0.25;let shiftOn=false,lastEv=null;
function floors(m){const nav=m.nav;if(nav.__fl)return nav.__fl;const W=m.W,w=geo.walk,out=[];nav.__fl=out;
 if(!w||!W||!W.start||!nav.states)return out;
 let lim=1e9;try{lim=pfMaxBudget(S,geo,m.id);}catch(e){}
 const best=new Map(),info={};
 for(const s of nav.states.values()){const o=s.o;if(!o||o.piece===null||o.piece===undefined||s.c>lim+1e-9)continue;
  const pc=w.pieces[o.piece],L=pc&&pc.levels[o.level];if(!L||!(L.yCm>=1.5))continue;
  let f=info[o.piece];if(!f){let mx=0,n=0;pc.levels.forEach(l=>{if(l.yCm>=1.5){n++;if(l.yCm>mx)mx=l.yCm;}});const t=(typeof TERRAIN!=='undefined'?TERRAIN:[]).find(x=>x.id===o.piece);f=info[o.piece]={mx,n,ok:!t||t.featureType==='stronghold'};}
  const k=s.i+','+s.j+','+o.piece+'#'+o.level,e=best.get(k);if(e&&e.c<=s.c)continue;
  best.set(k,{i:s.i,j:s.j,c:s.c,x:W.start[0]+s.i*G,y:W.start[1]+s.j*G,z:L.yCm/2.54,piece:o.piece,level:o.level,top:f.ok&&f.n>=2&&L.yCm>=f.mx-1e-6});}
 for(const v of best.values())out.push(v);return out;}
const redo=()=>{const m=mdrag;if(!m||!lastEv||!m.nav||!m.ghost)return;try{const q=ground(lastEv);m.ghost=pfGhost(S,geo,m.id,m.nav,m.W,[q[0],q[1]]);}catch(e){}dirty=true;};
addEventListener('keydown',e=>{if(e.key==='Shift'&&!shiftOn){shiftOn=true;redo();}},true);
addEventListener('keyup',e=>{if(e.key==='Shift'&&shiftOn){shiftOn=false;redo();}},true);
addEventListener('blur',()=>{if(shiftOn){shiftOn=false;redo();}});
cv.addEventListener('pointermove',e=>{lastEv=e;shiftOn=!!e.shiftKey;},true);
const _g=pfGhost;
pfGhost=function(S0,g,id,nav,W,q){
 if(shiftOn&&mdrag&&nav&&nav.states&&W&&W.start&&g&&g.walk){const c=floors({nav,W,id});
  if(c.length){const pref=(typeof KT_WANT!=='undefined')?KT_WANT:null,cand=pref?c.filter(t=>t.piece===pref.piece&&t.level===pref.level):[],pool=cand.length?cand:c;
   let b=null,bd=1e9;for(const t of pool){const d=Math.hypot(t.x-q[0],t.y-q[1]);if(d<bd){bd=d;b=t;}}
   if(b){KT_WANT={piece:b.piece,level:b.level};const r=_g(S0,g,id,nav,W,[b.x,b.y]);if(r){r.shiftFloor=true;r.floorZ=b.z;}return r;}}}
 const r=_g(S0,g,id,nav,W,q);if(r&&shiftOn)r.shiftFloor=false;return r;};
const _dm=drawMove;
drawMove=function(B){const m=mdrag;
 if(m&&m.nav&&m.nav.states){try{const c=floors(m);if(c.length){cx.save();
  for(const top of[false,true]){cx.fillStyle=top?(shiftOn?'rgba(210,130,255,0.58)':'rgba(190,110,255,0.42)'):(shiftOn?'rgba(90,255,140,0.52)':'rgba(90,255,140,0.30)');cx.beginPath();let n=0;
   for(const t of c){if(t.top!==top||(t.i&1)||(t.j&1))continue;n++;const h=0.25,pts=[[t.x-h,t.y-h],[t.x+h,t.y-h],[t.x+h,t.y+h],[t.x-h,t.y+h]].map(p=>proj([p[0],p[1],t.z+0.03],B));pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();}
   if(n)cx.fill();}
  cx.restore();}}catch(e){}}
 _dm(B);
 try{const g=m&&m.ghost;if(shiftOn&&g&&g.end){const q=proj([g.end[0],g.end[1],(g.floorZ||0)+1.4],B),t=g.shiftFloor?T2('SHIFT \u00b7 c\u00edl jen na pat\u0159e','SHIFT \u00b7 floors only'):T2('SHIFT \u00b7 \u017e\u00e1dn\u00e9 patro v dosahu','SHIFT \u00b7 no floor in reach');
  cx.save();cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.fillStyle=g.shiftFloor?'#9f9':'#fb8';cx.strokeText(t,q[0],q[1]-44);cx.fillText(t,q[0],q[1]-44);cx.restore();}}catch(e){}
};
}
