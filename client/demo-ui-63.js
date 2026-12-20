// While an operative is dragged, the places it can reach on the floors of buildings (upper floors) are tinted green; drawn from the states of the walk navigation (0.5 inch tiles).
{
const G=0.25;
function cells(m){const nav=m.nav;if(nav.__hl)return nav.__hl;const W=m.W,w=geo.walk,out=[];
 if(!w||!W||!W.start||!nav.states){nav.__hl=out;return out;}
 let lim=1e9;try{lim=pfMaxBudget(S,geo,m.id);}catch(e){}
 const best=new Map();
 for(const s of nav.states.values()){const o=s.o;if(!o||o.piece===null||o.piece===undefined||s.c>lim+1e-9)continue;
  const L=w.pieces[o.piece]&&w.pieces[o.piece].levels[o.level];if(!L||!(L.yCm>=1.5))continue;
  if((s.i&1)||(s.j&1))continue;const k=s.i+','+s.j+','+o.piece+'#'+o.level;if(!best.has(k))best.set(k,{x:W.start[0]+s.i*G,y:W.start[1]+s.j*G,z:L.yCm/2.54});}
 for(const v of best.values())out.push(v);nav.__hl=out;return out;}
const _dm=drawMove;
drawMove=function(B){const m=mdrag;
 if(m&&m.nav&&m.nav.states){try{const c=cells(m);if(c.length){cx.save();cx.fillStyle='rgba(90,255,140,0.30)';cx.beginPath();
  for(const t of c){const h=0.25,pts=[[t.x-h,t.y-h],[t.x+h,t.y-h],[t.x+h,t.y+h],[t.x-h,t.y+h]].map(p=>proj([p[0],p[1],t.z+0.03],B));pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();}
  cx.fill();cx.restore();}}catch(e){}}
 _dm(B);};
}
