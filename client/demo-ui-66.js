// Movement test and move preview.
// 1) The move line is drawn along the real floors: it climbs onto the upper floor in the line itself (vertical segment), with markers for climbing onto and dropping from a floor (cost), a ladder, climbing over low obstacles and doors.
// 2) Ladders (rewritten in build 134; this file used to have its own ladder: a wooden model turned by the nearest edge of the terrain and its own placing rule): there is ONE ladder system now, demo-ui-93 (placing on the ladder spots), demo-ui-94 (the model). Here only:
//    the button "Place a ladder" of the movement test (a click snaps to the nearest foot line, checked by the rule of demo-ui-93; a click on a ladder removes it; the ghost is the model of demo-ui-94), the ladders that the movement test starts with (one per piece that has spots),
//    and the hiding of ladder markers from drawEqModels. Climbing a ladder costs 1 inch (the cheaper route is taken by the searches).
//    Build 147: while drawEqModels runs, the ladder markers carry the flag gone (the old drawing skips them) AND __h; ladders() takes a marker with gone only when __h says it is our temporary flag. Build 148: ladders() also takes a marker without against when its spot 'piece:index' names the piece.
//    Build 150/151: ladders() reads the markers from window.__ktRealMarkers (published by demo-ui-100) first, then from S / realS (this file saw an S without markers while the preview was made; the reason is not known).
//    Build 153: (a) pfNav explored the search only up to the cost 14; the cap is raised to min(40, move + 3) when that is more (the movement test has Move 99). (b) trace2 takes a floor change for a ladder only by the test of the engine (hopOk: base within 1 inch of the foot, top within 1 inch).
//    Build 154: the window shows the distances of the floor change to the foot and top of the ladder and the engine cost with and without ladders (geo.__vm0 from demo-ui-100).
//    Build 155: simplify() (in the wrapper of pfNav) drops a point of the found path when geo.validateMove still accepts the shorter path and its cost is not higher (the cost of a path is the sum of its legs, each rounded UP: a chain of tiny steps along the grid cells of the upper floor was paid one inch per step); at most 40 checks per query, only for a path with at least 3 legs of up to 1.2 inches, cached per path.
//    BUILD 156: with the ladder half an inch away (the window: foot -0.08, top 0.25, both inside the limit of 1 inch) the engine still gave the same cost with and without ladders (25 / 25) and the line showed a plain climb of +4. hopDiag() replays the walk of walkmove.js routeWalk along the path (samples every 0.25 inch, the last standing sample before the landing) and writes for the FIRST landing on a floor:
//    the distance of the last standing sample to the foot, of the landing sample to the top, the level landed on against marker.topLevel, whether the table has a climb link to that level, and the height of the floor in inches (a ladder is used only for a climb of up to 3.5 inches, walkmove.js LAD_MAX). The line shows which of the conditions of ladderHop / stepCost fails.
// 3) The walk navigation gets the ladder markers of the game state.
// 4) THE WINDOW OF THE CALCULATION (build 141; shortened in build 144; build 148: refreshes when the ladders change): while a move is previewed, a window styled like the CP pop-up (classes cpwrap / cppop / cprow) shows ONE row per kind of cost: the total with the limit and AP, the ground (legs rounded up), climbs between floors, ladders, vaults, doors,
//    the difference between the preview and the game when there is one, one row about the NEAREST LADDER (why the search can or cannot use it), the floor-change distances, the replay of the first landing, the engine cost with / without ladders and one row with the cost the SEARCH finds for the pointed place without ladders and with the ladders of the game (a second search is run for the window only).
//    The window is placed by demo-ui-100 (bottom centre).
//    WHAT IS COMPUTED WHERE: the real move (the ghost of the preview, the check of the move, the test of the movement) = createWalkNav (walknav.js) for the path + createWalkGeo.validateMove (walkworld.js, walkmove.js routeWalk) for the cost, the same everywhere. The line drawn on the board and its labels (trace2 below, older trace in demo-ui-51) are a SEPARATE, simplified re-computation along the path
//    for drawing only; the window shows its rows next to the total of the engine and writes the difference.
{
const K=()=>typeof WALKENG==='undefined'?null:WALKENG;
const LMAX=3.5,LR=20/25.4/2;
let realS=null;
const sync=()=>{try{if(S&&S.eq)realS=S;}catch(e){}};
const SS=()=>((S&&S.eq&&S.eq.markers&&S.eq.markers.length)?S:(realS||S));
const mkAll=()=>{const w=window.__ktRealMarkers;if(w&&w.length)return w;const s=SS();return(s&&s.eq&&s.eq.markers)||[];};
setInterval(sync,200);
const agt=m=>m.against||(typeof m.spot==='string'&&m.spot.indexOf(':')>0?m.spot.slice(0,m.spot.indexOf(':')):null);
const ladders=()=>mkAll().filter(m=>m.type==='ladder'&&(!m.gone||m.__h)&&agt(m)).map(m=>m.against?m:Object.assign({},m,{against:agt(m)}));
// a state for the check of a path: the real state with the published markers
const mkS=()=>{const s0=SS(),real=window.__ktRealMarkers||[];return real.length&&s0&&s0.eq?Object.assign({},s0,{eq:Object.assign({},s0.eq,{markers:real})}):s0;};
const simpCache=new Map();
function pcost(s,id,p){try{const v=geo.validateMove(s,id,'reposition',p);return v.cost!==undefined?v.cost:(v.ok?0:null);}catch(e){return null;}}
function simplify(path,a){try{if(!path||path.length<4)return path;let tiny=0,p=[a.pos.x,a.pos.y];for(const q of path){if(Math.hypot(q[0]-p[0],q[1]-p[1])<=1.2)tiny++;p=q;}if(tiny<3)return path;
 const key=a.id+'|'+a.pos.x+','+a.pos.y+'|'+(window.__ktRealMarkers||[]).length+'|'+path.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(';');if(simpCache.has(key))return simpCache.get(key);
 const s0=mkS();let cur=path.slice(),c=pcost(s0,a.id,cur);if(c===null){return path;}
 let calls=0;for(let pass=0;pass<2;pass++){let ch=false;for(let i=cur.length-2;i>=0&&calls<40;i--){const t=cur.slice(0,i).concat(cur.slice(i+1));calls++;const c2=pcost(s0,a.id,t);if(c2!==null&&c2<=c){cur=t;c=c2;ch=true;}}if(!ch)break;}
 if(simpCache.size>300)simpCache.clear();simpCache.set(key,cur);return cur;}catch(e){return path;}}
const _pn=pfNav;pfNav=function(W,cap){const lad=ladders();const a=W.walkId?(S.operatives[W.walkId]||(SS()&&SS().operatives[W.walkId])):null;let nav;
 if(!lad.length||!W.walkId||!geo.walk||!K()||!a){nav=_pn(W,cap);}
 else{const base=cap===undefined?14:cap,cp=Math.max(base,Math.min(40,(a.move||0)+3));
  nav=K().createWalkNav(geo.walk,geo.places,W,a.baseMm,a.heightMm||0,geo.startFloor(a),cp,lad);const q0=nav.query;nav.query=(q)=>q0(q,KT_WANT);}
 if(a&&geo.walk){const q1=nav.query;nav.query=(q)=>{const r=q1(q);if(r&&r.path&&!r.partial)r.path=simplify(r.path,a);return r;};}
 return nav;};
// ladder markers are drawn by demo-ui-94 only: hide them from the old drawing of the equipment models
const _dem=drawEqModels;drawEqModels=function(B){const L=[];
 try{if(S&&S.eq)for(const m of S.eq.markers)if(m.type==='ladder'&&!m.gone){m.gone=true;m.__h=1;L.push(m);}}catch(e){}
 try{_dem(B);}finally{for(const m of L){delete m.gone;delete m.__h;}}};
// ---- ladders of the movement test ----
const owner=x=>x<15?'A':'B';
function autoLadders(){if(!S||!S.eq||!window.__ktLadSpots||!window.__ktLadFinish)return;
 const byPiece={};for(const s of window.__ktLadSpots()){(byPiece[s.id]=byPiece[s.id]||[]).push(s);}
 for(const id of Object.keys(byPiece)){const list=byPiece[id].slice().sort((a,b)=>Math.hypot((a.F[0][0]+a.F[1][0])/2-15,(a.F[0][1]+a.F[1][1])/2-11)-Math.hypot((b.F[0][0]+b.F[1][0])/2-15,(b.F[0][1]+b.F[1][1])/2-11));let done=false;
  for(const s of list){if(done)break;for(const t of[0.5,0.35,0.65,0.2,0.8]){const x=Math.round((s.F[0][0]+(s.F[1][0]-s.F[0][0])*t)*100)/100,y=Math.round((s.F[0][1]+(s.F[1][1]-s.F[0][1])*t)*100)/100;let r;try{r=eqCheck(S,owner(x),'ladder',x,y,0,geo);}catch(e){continue;}
   if(r.ok){const m={id:'eq-A-ladder-'+id,type:'ladder',owner:'A',x,y,rot:0,inside:false,against:r.against};window.__ktLadFinish(m);S.eq.markers.push(m);done=true;break;}}}}}
const kb=document.getElementById('kmove');if(kb)kb.addEventListener('click',()=>{try{if(S&&S.moveTest){S.eq.markers=S.eq.markers.filter(m=>m.type!=='ladder');autoLadders();sync();dirty=true;render();}}catch(e){console.error(e);}});
// ---- placing a ladder in the movement test ----
let ladderMode=false,ghost=null,dn=null;
const css=document.createElement('style');css.textContent='#ladderBtn{position:fixed;left:12px;top:150px;z-index:36;width:auto!important;padding:8px 14px;display:none}#kcalc{position:fixed;left:12px;top:300px;z-index:37;display:none;pointer-events:none}#kcalc .cppop{position:static!important;display:block!important;min-width:280px;max-width:380px;max-height:none!important;overflow:visible!important}#kcalc .cprow{gap:14px}#kcalc .cprow .cpval{text-align:right}#kcalc .sub{font-size:11px;opacity:.8;margin:2px 0 0;line-height:1.35}';document.head.appendChild(css);
const lb=document.createElement('button');lb.id='ladderBtn';document.body.appendChild(lb);
const setG=()=>{window.__ktLadGhost=ladderMode&&ghost?{x:ghost.x,y:ghost.y,n:ghost.n,lean:ghost.lean,ok:!!ghost.ok,rm:!!ghost.rm}:null;};
const upd=()=>{const on=mode==='game'&&!PG&&S&&S.moveTest;lb.style.display=on?'block':'none';if(!on&&ladderMode){ladderMode=false;ghost=null;setG();}
 lb.textContent=ladderMode?T2('Žebřík: hotovo','Ladder: done'):T2('Umístit žebřík','Place a ladder');lb.className=ladderMode?'pri':'';};
lb.onclick=()=>{ladderMode=!ladderMode;ghost=null;setG();if(ladderMode)toast(T2('Klikni poblíž čáry žebříku: žebřík se přichytí na nejbližší místo, kde smí stát. Klik na existující žebřík ho odstraní.','Click near a ladder line: the ladder snaps to the nearest place where it may stand. Clicking an existing ladder removes it.'));upd();dirty=true;};
const oldAt=q=>(S&&S.eq?S.eq.markers.find(m=>m.type==='ladder'&&!m.gone&&Math.hypot(m.x-q[0],m.y-q[1])<0.8):null);
const ghostAt=q=>{const old=oldAt(q);if(old){let n=old.dir||[0,-1],lean=12*Math.PI/180;try{const f=window.__ktLadFrame&&window.__ktLadFrame(old.x,old.y);if(f){n=old.dir||f.n;lean=f.lean;}}catch(e){}return{ok:true,rm:true,x:old.x,y:old.y,n,lean};}
 let sn=null;try{sn=window.__ktLadSnap&&window.__ktLadSnap(q,S);}catch(e){sn=null;}return sn;};
cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];},true);
let gt=0;cv.addEventListener('pointermove',e=>{if(!ladderMode||e.buttons)return;const n=performance.now();if(n-gt<60)return;gt=n;try{ghost=ghostAt(ground(e));setG();dirty=true;}catch(er){}});
cv.addEventListener('pointerup',e=>{if(!ladderMode||!dn||Math.abs(e.clientX-dn[0])+Math.abs(e.clientY-dn[1])>6)return;dn=null;
 try{const q=ground(e),old=oldAt(q);
  if(old){S.eq.markers=S.eq.markers.filter(m=>m!==old);}
  else{const c=ghostAt(q);if(!c){toast(T2('Tady není žádná čára žebříku.','No ladder line here.'));return;}if(!c.ok){toast((typeof locErr==='function'?locErr(c.reason):c.reason)||'');return;}
   const m={id:'eq-A-ladder-u'+Date.now(),type:'ladder',owner:owner(c.x),x:c.x,y:c.y,rot:0,inside:false,against:c.against};try{window.__ktLadFinish(m);}catch(er){}S.eq.markers.push(m);}
  ghost=ghostAt(q);setG();dirty=true;render();}catch(er){console.error(er);}});
// ---- the move line over floors ----
const cache=new WeakMap(),same=(a,b)=>(a.piece||null)===(b.piece||null)&&a.level===b.level;
function trace2(o,g){let t=cache.get(g);if(t)return t;t={pts:[],ev:[],end:null};cache.set(g,t);
 const k=K(),W=geo.walk,Pl=geo.places;if(!k||!W||!g.plan)return t;
 const st0=geo.startFloor(o),lad=ladders(),smp=[{x:o.pos.x,y:o.pos.y,s:0}],rr=o.baseMm/2/25.4;let from=[o.pos.x,o.pos.y];
 const hopOk=(m,a,b)=>{const up=(c,d)=>Math.hypot(c.x-m.x,c.y-m.y)-rr-LR<=1&&(m.top?Math.hypot(d.x-m.top[0],d.y-m.top[1])<=1:Math.hypot(d.x-m.x,d.y-m.y)<=2.4);return up(a,b)||up(b,a);};
 const infoOf=(pcs,a,b)=>{let best=null;for(const m of lad){if(!pcs.includes(m.against))continue;const fa=Math.hypot(a.x-m.x,a.y-m.y)-rr-LR,fb=Math.hypot(b.x-m.x,b.y-m.y)-rr-LR,f=Math.min(fa,fb),tp=m.top?(fa<=fb?Math.hypot(b.x-m.top[0],b.y-m.top[1]):Math.hypot(a.x-m.top[0],a.y-m.top[1])):null;if(!best||f<best.foot)best={foot:f,top:tp};}return best;};
 g.plan.steps.forEach((st,si)=>{for(const q of st.path){const L=Math.hypot(q[0]-from[0],q[1]-from[1]),n=Math.max(1,Math.ceil(L/0.1));for(let i=1;i<=n;i++)smp.push({x:from[0]+(q[0]-from[0])*i/n,y:from[1]+(q[1]-from[1])*i/n,s:si});from=q;}});
 const n=smp.length,opts=smp.map((p,i)=>{if(!i)return[st0];try{return k.standOptions(W,Pl,p.x,p.y,o.baseMm,o.heightMm||0).options||[];}catch(e){return[];}});
 const nearLad=(p,pc)=>lad.some(m=>m.against===pc&&Math.hypot(p.x-m.x,p.y-m.y)<=2.6);
 const trans=(p,q,pt)=>{if(same(p,q))return 0;if(k.canStep(W,p,q))return 1;if((q.piece&&!p.piece&&nearLad(pt,q.piece))||(p.piece&&!q.piece&&nearLad(pt,p.piece)))return 1;return null;};
 const idx=[];for(let i=0;i<n;i++)if(opts[i].length)idx.push(i);if(!idx.length)return t;
 let cur=opts[idx[0]].map(()=>0);const bk=[opts[idx[0]].map(()=>-1)];
 for(let a=1;a<idx.length;a++){const i=idx[a],po=opts[idx[a-1]],qo=opts[i],nc=[],nb=[];
  for(const q of qo){let best=1e12,bj=0;for(let pj=0;pj<po.length;pj++){const tr=trans(po[pj],q,smp[i]),tot=(tr===null?1e6:tr)+cur[pj]+0.0005*((q.yCm||0)/2.54);if(tot<best){best=tot;bj=pj;}}nc.push(best);nb.push(bj);}
  cur=nc;bk.push(nb);}
 const want=(typeof KT_WANT!=='undefined')?KT_WANT:null,last=opts[idx[idx.length-1]];let qi=-1,bc=1e12;
 if(want)last.forEach((q,j)=>{if(q.piece===want.piece&&q.level===want.level&&cur[j]<bc){bc=cur[j];qi=j;}});
 if(qi<0){bc=1e12;cur.forEach((c,j)=>{if(c<bc){bc=c;qi=j;}});}
 const sel={};for(let a=idx.length-1;a>=0;a--){sel[idx[a]]=opts[idx[a]][qi];qi=bk[a][qi];}
 const ch=[];let prev=null;
 for(let i=0;i<n;i++){const o2=sel[i]||prev||st0,z=(o2.yCm||0)/2.54,p=smp[i];
  if(prev&&!same(prev,o2)){const z0=(prev.yCm||0)/2.54,dy=z-z0,pp0=smp[i-1]||p,ld=!k.canStep(W,prev,o2)||(lad.some(m=>(m.against===o2.piece||m.against===prev.piece)&&hopOk(m,pp0,p))&&Math.abs(dy)<=LMAX);t.ev.push({t:'floor',x:p.x,y:p.y,z0,z1:z,dy,ld,inf:infoOf([o2.piece,prev.piece],pp0,p)});t.pts.push({x:p.x,y:p.y,z:z0,s:p.s});}
  t.pts.push({x:p.x,y:p.y,z,s:p.s});ch[i]=o2;prev=o2;}
 let cl=null,door=false;const flush=()=>{if(cl){t.ev.push({t:'climb',x:cl.sx/cl.n,y:cl.sy/cl.n,z:cl.z,h:cl.h});cl=null;}};
 for(let i=0;i<n;i++){const p=smp[i],z=(ch[i].yCm||0)/2.54;let h=0;try{h=k.obstacleHeight(W,Pl,p.x,p.y);}catch(e){}
  if(h>0){if(!cl)cl={sx:0,sy:0,n:0,h:0,z};cl.sx+=p.x;cl.sy+=p.y;cl.n++;cl.h=Math.max(cl.h,h);}
  else{flush();try{const d=k.inDoor(W,Pl,p.x,p.y,ch[i]);if(d&&!door)t.ev.push({t:'door',x:p.x,y:p.y,z});door=d;}catch(e){}}}
 flush();t.ev=t.ev.filter(v=>v.t!=='climb'||!t.ev.some(f=>f.t==='floor'&&Math.hypot(f.x-v.x,f.y-v.y)<1.2));
 const lp2=t.pts[t.pts.length-1];t.end={x:lp2.x,y:lp2.y,z:lp2.z};return t;}
const arrow=(q,col,up)=>{const d=up?1:-1;cx.beginPath();cx.moveTo(q[0],q[1]-30*d);cx.lineTo(q[0]+11,q[1]-14*d);cx.lineTo(q[0]+4,q[1]-14*d);cx.lineTo(q[0]+4,q[1]-2*d);cx.lineTo(q[0]-4,q[1]-2*d);cx.lineTo(q[0]-4,q[1]-14*d);cx.lineTo(q[0]-11,q[1]-14*d);cx.closePath();cx.fillStyle=col;cx.fill();cx.lineWidth=2;cx.strokeStyle='#000';cx.stroke();};
const doorIcon=(q,col)=>{cx.fillStyle=col;cx.fillRect(q[0]-8,q[1]-26,16,24);cx.lineWidth=2;cx.strokeStyle='#000';cx.strokeRect(q[0]-8,q[1]-26,16,24);cx.fillStyle='#000';cx.beginPath();cx.arc(q[0]+4,q[1]-14,2,0,7);cx.fill();};
const txt=(t,x,y,col)=>{cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y);};
const upCost=dy=>Math.ceil(Math.max(2,dy)-1e-9),downCost=dy=>Math.ceil(Math.max(0,-dy-2)-1e-9)||0;
// ---- the window of the calculation ----
const pp=document.createElement('div');pp.id='kcalc';pp.className='cpwrap open';const pbox=document.createElement('div');pbox.className='cppop';pp.appendChild(pbox);document.body.appendChild(pp);
let ppKey=null,ppSig='';
const hidePop=()=>{pp.style.display='none';ppKey=null;ppSig='';};
const crow=(l,v,col)=>{const r=E('div','cprow');r.appendChild(E('div','cplab',l));const x=E('div','cpval',v);if(col)x.style.color=col;r.appendChild(x);return r;};
const csub=t=>E('div','sub',t);
// replay of the walk of walkmove.js routeWalk along the first step of the plan: the first landing on a floor that the base was not on before
function hopDiag(o,g){const k=K(),L=ladders();if(!k||!geo.walk||!L.length||!g.plan||g.plan.steps.length<1)return null;const rr=o.baseMm/2/25.4;
 let p=[o.pos.x,o.pos.y],last=[o.pos.x,o.pos.y],lastOpts=[geo.startFloor(o)];const smp=[];
 for(const q of g.plan.steps[0].path){const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(d/0.25));for(let i=1;i<=n;i++)smp.push([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]);p=q;}
 for(const pt of smp){let os=[];try{os=k.standOptions(geo.walk,geo.places,pt[0],pt[1],o.baseMm,o.heightMm||0).options||[];}catch(e){}
  if(!os.length)continue;
  const nw=os.filter(q=>q.piece!==null&&q.yCm>=1.5&&!lastOpts.some(l=>l.piece===q.piece&&l.level===q.level));
  if(nw.length&&lastOpts.some(l=>l.piece===null)){const q=nw[0],ms=L.filter(m=>m.against===q.piece);
   if(!ms.length)return T2('první přistání na ','first landing on ')+q.piece+': '+T2('tam není žádný žebřík','no ladder there');
   const m=ms.slice().sort((a,b)=>Math.hypot(last[0]-a.x,last[1]-a.y)-Math.hypot(last[0]-b.x,last[1]-b.y))[0],foot=Math.hypot(last[0]-m.x,last[1]-m.y)-rr-LR,tp=m.top?Math.hypot(pt[0]-m.top[0],pt[1]-m.top[1]):null;
   let link=false;try{link=k.canStep(geo.walk,{piece:null,level:0,yCm:0},q);}catch(e){}
   return T2('první přistání: pata ','first landing: foot ')+foot.toFixed(2)+'″ · '+T2('vršek ','top ')+(tp===null?'—':tp.toFixed(2)+'″')+' · '+T2('patro ','level ')+q.level+' / '+(m.topLevel===undefined?'?':m.topLevel)+' · '+T2('odkaz ','link ')+(link?T2('ano','yes'):T2('ne','no'))+' · '+T2('výška ','height ')+(q.yCm/2.54).toFixed(2)+'″ ('+T2('max 3,5″ pro žebřík','max 3.5″ for a ladder')+')';}
  last=pt;lastOpts=os;}
 return null;}
// why the search can or cannot use the nearest ladder (the same conditions as createWalkNav: ladderCells and the hop)
function ladWhy(o,t){const L=ladders();
 if(!L.length){const all=mkAll().filter(m=>m.type==='ladder');return{ok:false,s:T2('markery žebříků: '+all.length+', s against: '+all.filter(m=>m.against).length+', skrytých (gone): '+all.filter(m=>m.gone).length+' · markery celkem: '+mkAll().length,'ladder markers: '+all.length+', with against: '+all.filter(m=>m.against).length+', hidden (gone): '+all.filter(m=>m.gone).length+' · all markers: '+mkAll().length)};}
 const rr=o.baseMm/2/25.4,m=L.slice().sort((a,b)=>Math.hypot(o.pos.x-a.x,o.pos.y-a.y)-Math.hypot(o.pos.x-b.x,o.pos.y-b.y))[0],foot=Math.hypot(o.pos.x-m.x,o.pos.y-m.y)-rr-LR,k=K();
 const used=t.ev.some(v=>v.t==='floor'&&v.ld&&Math.hypot(v.x-m.x,v.y-m.y)<=2.6);if(used)return{ok:true,s:T2('použit','used')};
 let s=T2('základna od žebříku ','base to ladder ')+foot.toFixed(2)+'″';
 if(!m.top)return{ok:false,s:s+' · '+T2('žebřík nemá vršek (stará značka)','the ladder has no top (old marker)')};
 let Wd=null;try{Wd=pfWorld(S,geo,o.id,{});}catch(e){}
 if(!Wd||!k||!geo.walk)return{ok:false,s:s+' · '+T2('nelze zkontrolovat','cannot check')};
 const G=0.25,R=Math.ceil(2.4/G),I0=Math.round((m.x-Wd.start[0])/G),J0=Math.round((m.y-Wd.start[1])/G);let ns=0,nb=0,best=null;
 for(let di=-R;di<=R;di++)for(let dj=-R;dj<=R;dj++){const p=[Wd.start[0]+(I0+di)*G,Wd.start[1]+(J0+dj)*G];if(Math.hypot(p[0]-m.x,p[1]-m.y)>2.4)continue;const dt=Math.hypot(p[0]-m.top[0],p[1]-m.top[1]);if(dt>1)continue;
  let os=[];try{os=k.standOptions(geo.walk,geo.places,p[0],p[1],o.baseMm,o.heightMm||0).options||[];}catch(e){}
  if(!os.some(q=>q.piece===m.against&&q.yCm>=1.5&&(m.topLevel===undefined||q.level===m.topLevel)))continue;ns++;if(!pfOkNode(Wd,p)){nb++;continue;}if(best===null||dt<best)best=dt;}
 if(best===null)return{ok:false,s:s+' · '+T2('u vršku '+ns+' stojných buněk, '+nb+' z nich hledání bere jako zablokované','at the top '+ns+' standable cells, '+nb+' of them blocked for the search')};
 let cs=false;try{const up=geo.walk.pieces[m.against].levels[m.topLevel===undefined?1:m.topLevel];cs=k.canStep(geo.walk,{piece:null,level:0,yCm:0},{piece:m.against,level:m.topLevel===undefined?1:m.topLevel,yCm:up.yCm});}catch(e){}
 if(!cs)return{ok:false,s:s+' · '+T2('mezi deskou a patrem není odkaz pro lezení','no climb link between the table and the floor')};
 return{ok:false,s:s+' · '+T2('vršek ','top ')+best.toFixed(2)+'″ · '+(foot<=1?T2('dosažitelný, ale levnější cesta je jinudy','usable, but another way is cheaper'):T2('základna je dal než 1″ od žebříku: přijít blíž','the base is more than 1″ from the ladder: come closer'))};}
// the search run twice for the pointed place: without ladders and with the ladders of the game
function twoSearch(o,g){const k=K(),L=ladders();if(!k||!geo.walk||!g.pointer)return null;let W0=null;try{W0=pfWorld(S,geo,o.id,{});}catch(e){return null;}
 const mk=lad=>{try{const nav=k.createWalkNav(geo.walk,geo.places,W0,o.baseMm,o.heightMm||0,geo.startFloor(o),40,lad),r=nav.query(g.pointer,typeof KT_WANT!=='undefined'?KT_WANT:null);return r?r.cost:null;}catch(e){return null;}};
 return{without:mk([]),withL:L.length?mk(L):null};}
function pop(o,g,t){const sig=mkAll().length+':'+ladders().length;if(ppKey===g&&ppSig===sig){pp.style.display='block';return;}ppKey=g;ppSig=sig;pbox.innerHTML='';
 const mv=o.wounds<o.maxWounds/2?Math.max(4,o.move-2):o.move,LIM={reposition:mv,dash:3,charge:mv+2,fallBack:mv},k=K();
 let from=[o.pos.x,o.pos.y],horiz=0,lim=0;const legs=[];
 g.plan.steps.forEach(st=>{lim+=LIM[st.kind]||0;let p=from;for(const q of st.path){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),c=Math.ceil(L-1e-9);legs.push(c);horiz+=c;p=q;}from=p;});
 const gc=g.plan.cost;
 pbox.appendChild(crow(g.plan.steps.map(s=>loc('act.'+s.kind)).join(' + '),gc+'″ / '+lim+'″ · '+g.plan.ap+' AP',gc>lim?'#ef6b5b':'#6fd08c'));
 pbox.appendChild(crow(T2('Po zemi','On the ground'),legs.join(' + ')+(legs.length>1?' = ':' ')+horiz+'″'));
 const agg={fl:[0,0],ld:[0,0],vt:[0,0],dr:[0,0]};
 for(const v of t.ev){if(v.t==='floor'){const up=v.dy>0,c=v.ld?(up?1:0):(up?upCost(v.dy):downCost(v.dy)),a=v.ld?agg.ld:agg.fl;a[0]++;a[1]+=c;}
  else if(v.t==='climb'){let c=0;try{c=k.vaultCost(v.h);}catch(e){}agg.vt[0]++;agg.vt[1]+=c;}
  else if(v.t==='door'){agg.dr[0]++;agg.dr[1]+=1;}}
 const ex=agg.fl[1]+agg.ld[1]+agg.vt[1]+agg.dr[1];
 if(agg.fl[0])pbox.appendChild(crow(T2('Lezení po patrech ×','Climbing floors ×')+agg.fl[0],'+'+agg.fl[1]+'″','#ff9f43'));
 if(agg.ld[0])pbox.appendChild(crow(T2('Žebřík ×','Ladder ×')+agg.ld[0],'+'+agg.ld[1]+'″','#7fffd4'));
 if(agg.vt[0])pbox.appendChild(crow(T2('Přeskočení překážky ×','Vaulting ×')+agg.vt[0],'+'+agg.vt[1]+'″','#ffd24a'));
 if(agg.dr[0])pbox.appendChild(crow(T2('Dveře ×','Doors ×')+agg.dr[0],'+'+agg.dr[1]+'″','#7fd1ff'));
 if(horiz+ex!==gc)pbox.appendChild(crow(T2('Rozdíl náhledu a hry','Preview vs game'),(gc-horiz-ex>0?'+':'')+(gc-horiz-ex)+'″','#fbb040'));
 let lw=null;try{lw=ladWhy(o,t);}catch(e){lw={ok:false,s:'?'};}
 pbox.appendChild(crow(T2('Nejbližší žebřík','Nearest ladder'),lw.ok?T2('použit','used'):T2('nepoužit','not used'),lw.ok?'#6fd08c':'#c8c8c8'));
 if(!lw.ok)pbox.appendChild(csub(lw.s));
 try{const fe=t.ev.find(v=>v.t==='floor');if(fe&&fe.inf)pbox.appendChild(csub(T2('přechod mezi patry: pata ','floor change: foot ')+fe.inf.foot.toFixed(2)+'″ · '+T2('vršek ','top ')+(fe.inf.top===null?'—':fe.inf.top.toFixed(2)+'″')+' ('+T2('limit 1″ oboje','limit 1″ each')+')'));}catch(e){}
 try{const hd=hopDiag(o,g);if(hd)pbox.appendChild(csub(hd));}catch(e){}
 try{if(g.plan.steps.length===1){const st=g.plan.steps[0],s0=SS(),vm=geo.__vm0||geo.validateMove,real=window.__ktRealMarkers||[],mkS2=a=>Object.assign({},s0,{eq:Object.assign({},s0.eq,{markers:a})}),cw=vm(mkS2(real),o.id,st.kind,st.path),cn=vm(mkS2(real.filter(m=>m.type!=='ladder')),o.id,st.kind,st.path);
  pbox.appendChild(crow(T2('Engine: se / bez žebříků','Engine: with / without ladders'),(cw.ok?cw.cost+'″':'✗')+' / '+(cn.ok?cn.cost+'″':'✗')));}}catch(e){}
 try{const ts=twoSearch(o,g);if(ts)pbox.appendChild(crow(T2('Hledání: bez / se žebříky','Search: without / with ladders'),(ts.without===null?'—':ts.without.toFixed(1)+'″')+' / '+(ts.withL===null?'—':ts.withL.toFixed(1)+'″'),ts.withL!==null&&ts.without!==null&&ts.withL<ts.without-0.05?'#7fffd4':undefined));}catch(e){}
 pp.style.display='block';}
function draw2(B,m,o,g){const t=trace2(o,g);if(!t.pts.length)return false;const r=o.baseMm/2/25.4,cols=['#6f6','#fd4'],steps=[...new Set(t.pts.map(p=>p.s))];
 cx.save();cx.lineJoin='round';let prev=null;
 for(const sp of steps){cx.strokeStyle=cols[sp]||'#fd4';cx.lineWidth=4;cx.beginPath();let first=true;if(prev){const q=proj([prev.x,prev.y,prev.z+0.08],B);cx.moveTo(q[0],q[1]);first=false;}
  for(const p of t.pts.filter(p=>p.s===sp)){const q=proj([p.x,p.y,p.z+0.08],B);if(first){cx.moveTo(q[0],q[1]);first=false;}else cx.lineTo(q[0],q[1]);prev=p;}cx.stroke();}
 const E2=t.end;if(g.clipped&&g.pointer){const a=proj([E2.x,E2.y,E2.z+0.08],B),b=proj([g.pointer[0],g.pointer[1],E2.z+0.08],B);cx.strokeStyle='#f55';cx.lineWidth=2;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();}
 const rp=ringPts(E2.x,E2.y,r,B,E2.z+0.06);cx.beginPath();rp.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.fillStyle=g.clipped?'rgba(255,220,80,0.25)':'rgba(100,255,100,0.25)';cx.fill();cx.strokeStyle=g.clipped?'#fd4':'#6f6';cx.lineWidth=2;cx.stroke();
 cx.textAlign='center';cx.font='bold 13px sans-serif';let ct=0,cn=0,dn2=0,fn=0,fc=0;
 for(const v of t.ev){const zz=v.t==='floor'?Math.max(v.z0,v.z1):(v.z||0),q=proj([v.x,v.y,zz+0.35],B);
  if(v.t==='climb'){const c=WALKENG.vaultCost(v.h);ct+=c;cn++;arrow(q,'#ffd24a',true);txt('↑ '+(v.h/25.4).toFixed(1)+'″ · +'+c+'″',q[0],q[1]-36,'#ffd24a');}
  else if(v.t==='door'){dn2++;doorIcon(q,'#7fd1ff');txt('+1″',q[0],q[1]-32,'#7fd1ff');}
  else{const up=v.dy>0,c=v.ld?(up?1:0):(up?upCost(v.dy):downCost(v.dy)),col=v.ld?'#7fffd4':up?'#ff9f43':'#c8c8c8';fn++;fc+=c;arrow(q,col,up);
   txt((v.ld?T2('žebřík ','ladder '):'')+(up?'↑ ':'↓ ')+Math.abs(v.dy).toFixed(1)+'″ · +'+c+'″',q[0],q[1]-(up?36:-18),col);}}
 const txtMain=g.plan.steps.map(s=>loc('act.'+s.kind)).join(' + ')+' · '+g.plan.cost+'″ · '+g.plan.ap+' AP'+(g.clipped?loc('mv.limited'):''),e=proj([E2.x,E2.y,E2.z+0.9],B);
 txt(txtMain,e[0],e[1],'#fff');let ly=e[1]+16;
 if(fn){txt(T2('lezení po patrech','climbing between floors')+' ×'+fn+' · +'+fc+'″',e[0],ly,'#ff9f43');ly+=16;}
 if(cn){txt('↑ '+T2('přelezení překážky','climbing over')+' ×'+cn+' · +'+ct+'″',e[0],ly,'#ffd24a');ly+=16;}
 if(dn2){txt(T2('průchod dveřmi','through doors')+' ×'+dn2+' · +'+dn2+'″',e[0],ly,'#7fd1ff');ly+=16;}
 if(g.why){txt(g.why,e[0],ly+4,'#ffe58a');}
 cx.restore();try{pop(o,g,t);}catch(er){console.error('pop',er);}return true;}
const _dm=drawMove;
drawMove=function(B){const m=mdrag,g=m&&m.ghost,o=g&&S.operatives[m.id];
 try{if(window.__kt63)window.__kt63.tiles(B,m);}catch(e){}
 let done=false;if(o&&g.ok&&g.plan&&geo.walk){try{done=draw2(B,m,o,g);}catch(e){console.error('draw2',e);}}
 if(!done){hidePop();_dm(B);}
 try{if(window.__kt63)window.__kt63.label(B,g);}catch(e){}};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{sync();upd();if(!mdrag)hidePop();}catch(e){}return r;};
const _da66=doApply;doApply=function(){const r=_da66.apply(this,arguments);sync();return r;};
}
