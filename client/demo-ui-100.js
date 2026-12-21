// SMALL ADDITIONS (build 142; build 145: marker repair).
// 1) The window of the calculation of a move (demo-ui-66, #kcalc) sits at the bottom centre of the screen and above the cards and windows (z-index 60), so nothing covers it; it is at most 45% of the height and scrolls.
// 2) In ?test=ladders every ladder shows, over its model, how far from the TOP point of its spot the nearest place is where a base of 32 mm can stand on the upper floor (searched up to 3 inches; computed once per ladder). The movement search lands only within 1 inch of the top (walknav.js, ladderCells; the same in
//    walkmove.js, landsOn): when this number is above 1, the ladder cannot be used by the search, however well it is placed.
// 3) (build 145) REPAIR OF THE MARKERS: the search (walknav.js) and the move check (walkmove.js, ladderHop) use a ladder only when its marker says which piece it leans on (marker.against); a marker that was made without it (e.g. by the scenario of the test, which gave it a direction, a top and a spot
//    but not the piece) was ignored, so the base walked round it. Before every render a ladder marker with a spot 'piece:index' and no against gets against = piece. (demo-ui-93 now sets it in its own finishing too.)
{
const st=document.createElement('style');
st.textContent='#kcalc{left:50%!important;top:auto!important;bottom:16px!important;transform:translateX(-50%);z-index:60!important;max-height:45vh;overflow:auto}';
document.head.appendChild(st);
const fixMk=()=>{try{for(const m of (S&&S.eq&&S.eq.markers)||[])if(m.type==='ladder'&&!m.against&&typeof m.spot==='string'&&m.spot.indexOf(':')>0)m.against=m.spot.slice(0,m.spot.indexOf(':'));}catch(e){}};
const _r=render;render=function(){fixMk();return _r.apply(this,arguments);};
const _da=doApply;doApply=function(){fixMk();return _da.apply(this,arguments);};
let isT=false;try{isT=new URLSearchParams(location.search).get('test')==='ladders';}catch(e){}
if(isT){
 const memo=new WeakMap();
 const topStand=m=>{if(memo.has(m))return memo.get(m);let best=null;
  try{if(m.top&&typeof WALKENG!=='undefined'&&geo&&geo.walk){for(let dx=-3;dx<=3.001;dx+=0.1)for(let dy=-3;dy<=3.001;dy+=0.1){const dd=Math.hypot(dx,dy);if(dd>3||(best!==null&&dd>=best))continue;let os=[];try{os=WALKENG.standOptions(geo.walk,geo.places,m.top[0]+dx,m.top[1]+dy,32,0).options||[];}catch(e){}
    if(os.some(q=>q.piece===m.against&&(m.topLevel===undefined||q.level===m.topLevel)))best=dd;}}}catch(e){}
  memo.set(m,best);return best;};
 const _dl=drawEqLabels;
 drawEqLabels=function(B){_dl(B);try{if(!S||!S.eq)return;cx.save();cx.font='bold 12px sans-serif';cx.textAlign='center';
  for(const m of S.eq.markers){if(m.type!=='ladder')continue;const v=topStand(m),q=proj([m.x,m.y,5.2],B);if(q[2]<0.4)continue;
   const t=T2('místo u vršku: ','standing place at the top: ')+(v===null?T2('žádné do 3″','none within 3″'):v.toFixed(2)+'″'+(v>1?T2(' (dál než 1″: hledání žebřík nevyužije)',' (more than 1″: the search cannot use it)'):' ✓'))+(m.against?'':' · '+T2('chybí against','against missing'));
   cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle=v!==null&&v<=1?'#7fffd4':'#ff9f7a';cx.fillText(t,q[0],q[1]);}
  cx.restore();}catch(e){}};
}
}
