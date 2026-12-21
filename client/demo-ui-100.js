// SMALL ADDITIONS (build 142; build 145: marker repair; build 146: the window is not shifted; build 149: state line; build 151: window.__ktRealMarkers; build 152: ladders for validateMove; build 154: geo.__vm0; build 158: the overlap guard; build 160: the guard respects the safe areas of demo-ui-102).
// 1) The window of the calculation of a move (demo-ui-66, #kcalc) sits at the bottom centre of the screen and above the cards and windows (z-index 60), so nothing covers it; it is at most 45% of the height and scrolls.
//    The class cppop (the CP pop-up under the chip at the top) shifts itself to the left by half of its width and has an arrow and offsets; inside #kcalc all of that is switched off (transform, left, right, top, margin, the arrow), otherwise the left half of the window was outside the screen.
//    Build 149: the last line of the window ("S: ...") is written here, every 0.3 s, from the state this file reads (S.eq, the number and types of S.eq.markers, S.moveTest, S.phase); pub = the number of markers published below; vm = patched when geo.validateMove is wrapped. Since build 160 the line is shown only with ?debug (demo-ui-102).
//    BUILD 151: in the movement test the line "S: ..." of this file saw 4 ladder markers while demo-ui-66 read none (the reason is not known). This file publishes the list of markers every 0.1 s and after every doApply as window.__ktRealMarkers; demo-ui-66 (mkAll) takes the ladders from it first.
//    BUILD 152: createWalkGeo.validateMove (packages/engine/walkworld.js) takes the ladders from the state it is CALLED with; the preview called it with a state without ladder markers. patchGeo() wraps geo.validateMove after every syncGeo: when the state has no ladder marker and window.__ktRealMarkers has, the call gets a shallow copy of the state whose eq.markers is the published list.
//    Build 154: geo.__vm0 keeps the original (unwrapped) validateMove, so the window of demo-ui-66 can ask the engine for the cost of the same path with and without the ladders.
//    BUILD 158: THE OVERLAP GUARD. The window of the calculation covered the PLOYS tab at the bottom centre (screenshot of build 144) and may cover the cards of the operatives (bottom left and right) and the top bar. Every 0.5 s, while #kcalc or #ladderBtn is visible, guard() measures all other visible floating elements (position fixed, not click-through, not a full-screen layer) and puts the element on the first of several places
//    (bottom centre above the tab, top centre under the bar, left, right, centre) where it overlaps nothing; when no place is free, on the one with the smallest overlapping area. The position is set inline with !important, so it wins over the style of this file and of demo-ui-66. Build 160: the places and the limits keep clear of window.__ktSafe() (rounded corners, status bar, home indicator).
// 2) In ?test=ladders every ladder shows, over its model, how far from the TOP point of its spot the nearest place is where a base of 32 mm can stand on the upper floor (searched up to 3 inches; computed once per ladder). The movement search lands only within 1 inch of the top (walknav.js, ladderCells; the same in
//    walkmove.js, landsOn): when this number is above 1, the ladder cannot be used by the search, however well it is placed.
// 3) (build 145) REPAIR OF THE MARKERS: the search (walknav.js) and the move check (walkmove.js, ladderHop) use a ladder only when its marker says which piece it leans on (marker.against); a marker that was made without it was ignored, so the base walked round it.
//    Before every render a ladder marker with a spot 'piece:index' and no against gets against = piece. window.__ktDump() (console) returns the markers of the equipment as text.
{
const st=document.createElement('style');
st.textContent='#kcalc{left:50%!important;right:auto!important;top:auto!important;bottom:16px!important;transform:translateX(-50%)!important;z-index:60!important;max-height:45vh;overflow:auto;width:max-content;max-width:92vw}'
+'#kcalc .cppop{transform:none!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;margin:0!important;position:static!important;display:block!important;width:auto!important;min-width:280px;max-width:min(420px,92vw)}'
+'#kcalc .cppop::before,#kcalc .cppop::after{display:none!important}';
document.head.appendChild(st);
const fixMk=()=>{try{for(const m of (S&&S.eq&&S.eq.markers)||[])if(m.type==='ladder'&&!m.against&&typeof m.spot==='string'&&m.spot.indexOf(':')>0)m.against=m.spot.slice(0,m.spot.indexOf(':'));}catch(e){}};
const pub=()=>{try{fixMk();window.__ktRealMarkers=(S&&S.eq&&S.eq.markers)?S.eq.markers:[];}catch(e){}};
const patchGeo=()=>{try{if(typeof geo==='undefined'||!geo||geo.__lp||typeof geo.validateMove!=='function')return;const vm=geo.validateMove;geo.__vm0=vm;
 geo.validateMove=function(s,id,kind,path,mo){let stt=s;try{const real=window.__ktRealMarkers||[],has=s&&s.eq&&s.eq.markers&&s.eq.markers.some(m=>m.type==='ladder');if(!has&&real.some(m=>m.type==='ladder'))stt=Object.assign({},s,{eq:Object.assign({},s.eq,{markers:real})});}catch(e){}
  return vm.call(this,stt,id,kind,path,mo);};geo.__lp=1;}catch(e){}};
const _sg=syncGeo;syncGeo=function(){const r=_sg.apply(this,arguments);patchGeo();return r;};
const _r=render;render=function(){pub();patchGeo();return _r.apply(this,arguments);};
const _da=doApply;doApply=function(){pub();const r=_da.apply(this,arguments);pub();return r;};
setInterval(()=>{pub();patchGeo();},100);
window.__ktDump=()=>{try{const mk=(S&&S.eq&&S.eq.markers)||[];return 'eq='+(S&&S.eq?'yes':'no')+' moveTest='+!!(S&&S.moveTest)+' phase='+(S&&S.phase)+' markers='+mk.length+'\n'+mk.map(m=>JSON.stringify({id:m.id,type:m.type,x:m.x,y:m.y,against:m.against,spot:m.spot,top:m.top,topLevel:m.topLevel,gone:m.gone})).join('\n');}catch(e){return 'error '+e;}};
setInterval(()=>{try{const box=document.getElementById('kcalc'),b=box&&box.querySelector('.cppop');if(!b||box.style.display==='none')return;let d=b.querySelector('.dbg');if(!d){d=document.createElement('div');d.className='sub dbg';b.appendChild(d);}
 const mk=(S&&S.eq&&S.eq.markers)||[];d.textContent='S: eq='+(S&&S.eq?'yes':'no')+' \u00b7 markers='+mk.length+' ['+mk.map(m=>m.type).join(',')+'] \u00b7 moveTest='+!!(S&&S.moveTest)+' \u00b7 phase='+(S&&S.phase)+' \u00b7 tp='+(S&&S.tp)+' \u00b7 pub='+((window.__ktRealMarkers||[]).length)+' \u00b7 vm='+(geo&&geo.__lp?'patched':'no')+' \u00b7 build '+(typeof KT_BUILD!=='undefined'?KT_BUILD:(window.KT_BUILD||'?'));}catch(e){}},300);
// ---- the overlap guard ----
const safe=()=>{try{return window.__ktSafe?window.__ktSafe():{t:0,r:0,b:0,l:0};}catch(e){return{t:0,r:0,b:0,l:0};}};
const others=(skip)=>{const vw=innerWidth,vh=innerHeight,out=[];for(const el of document.body.querySelectorAll('*')){if(skip.some(s=>s&&(s===el||s.contains(el))))continue;const cs=getComputedStyle(el);if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0||cs.pointerEvents==='none')continue;const r=el.getBoundingClientRect();if(r.width<8||r.height<8)continue;if(r.width>=vw*0.85&&r.height>=vh*0.85)continue;if(r.right<=0||r.bottom<=0||r.left>=vw||r.top>=vh)continue;out.push(r);}return out;};
const inter=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
const place=(el,cands,skip)=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;const vw=innerWidth,vh=innerHeight,sf=safe(),oth=others(skip);let best=null;
 for(const c of cands(w,h,vw,vh,sf)){const x=Math.max(4+sf.l,Math.min(vw-w-4-sf.r,c[0])),y=Math.max(4+sf.t,Math.min(vh-h-4-sf.b,c[1])),r={left:x,top:y,right:x+w,bottom:y+h};let a=0;for(const o of oth)a+=inter(r,o);if(!best||a<best.a){best={a,x,y};if(a===0)break;}}
 if(!best)return;const key=Math.round(best.x)+','+Math.round(best.y);if(el.__gk===key)return;el.__gk=key;
 for(const[k,v]of[['left',best.x+'px'],['top',best.y+'px'],['right','auto'],['bottom','auto'],['transform','none'],['margin','0']])el.style.setProperty(k,v,'important');};
const guard=()=>{try{const box=document.getElementById('kcalc'),lb=document.getElementById('ladderBtn');
 if(box&&box.style.display!=='none')place(box,(w,h,vw,vh,sf)=>[[(vw-w)/2,vh-h-76-sf.b],[(vw-w)/2,64+sf.t],[12+sf.l,Math.max(64+sf.t,(vh-h)/2)],[vw-w-12-sf.r,Math.max(64+sf.t,(vh-h)/2)],[(vw-w)/2,(vh-h)/2]],[box,lb]);
 if(lb&&lb.style.display!=='none')place(lb,(w,h,vw,vh,sf)=>[[12+sf.l,150+sf.t],[12+sf.l,210+sf.t],[12+sf.l,270+sf.t],[vw-w-12-sf.r,150+sf.t],[vw-w-12-sf.r,210+sf.t]],[box,lb]);}catch(e){}};
setInterval(guard,500);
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
   const t=T2('m\u00edsto u vr\u0161ku: ','standing place at the top: ')+(v===null?T2('\u017e\u00e1dn\u00e9 do 3\u2033','none within 3\u2033'):v.toFixed(2)+'\u2033'+(v>1?T2(' (d\u00e1l ne\u017e 1\u2033: hled\u00e1n\u00ed \u017eeb\u0159\u00edk nevyu\u017eije)',' (more than 1\u2033: the search cannot use it)'):' \u2713'))+(m.against?'':' \u00b7 '+T2('chyb\u00ed against','against missing'));
   cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle=v!==null&&v<=1?'#7fffd4':'#ff9f7a';cx.fillText(t,q[0],q[1]);}
  cx.restore();}catch(e){}};
}
}
