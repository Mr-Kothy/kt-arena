// Movement test and move preview.
// 1) The move line is drawn along the real floors: it climbs onto the upper floor in the line itself (vertical segment), with markers for climbing onto and dropping from a floor (cost), a ladder, climbing over low obstacles and doors.
// 2) Ladders: leaning on the wall, turned with the foot away from the wall, drawn leaning. A ladder makes sense only where a floor of 2 to 3.5 inches lies behind the wall within reach (not at a low wall,
//    not at the higher floors); in the movement test the button "Place a ladder" puts one on the nearest sensible place of the wall you click (more than 2 inches from other equipment terrain and ladders,
//    more than 1 inch from doors; clicking an existing ladder removes it). The test starts with one sensible ladder on every building. Climbing a ladder costs 1 inch (the cheaper route is taken by the searches).
// 3) The walk navigation gets the ladder markers of the game state.
{
const K=()=>typeof WALKENG==='undefined'?null:WALKENG;
const ladders=()=>((S&&S.eq&&S.eq.markers)||[]).filter(m=>m.type==='ladder'&&!m.gone&&m.against);
const _pn=pfNav;pfNav=function(W,cap){const lad=ladders();if(!lad.length||!W.walkId||!geo.walk||!K())return _pn(W,cap);const a=S.operatives[W.walkId];
 const nav=K().createWalkNav(geo.walk,geo.places,W,a.baseMm,a.heightMm||0,geo.startFloor(a),cap===undefined?14:cap,lad),q0=nav.query;nav.query=(q)=>q0(q,KT_WANT);return nav;};
// ---- geometry of ladders ----
const polyC=P=>P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);
function edgeOf(P,q){let best=null;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let u=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2;u=Math.max(0,Math.min(1,u));const px=a[0]+u*dx,py=a[1]+u*dy,d=Math.hypot(q[0]-px,q[1]-py);if(!best||d<best.d)best={d,px,py,dx,dy};}return best;}
function ladderRot(m){const t=TERRAIN.find(x=>x.id===m.against);if(!t)return m.rot||0;const e=edgeOf(t.poly,[m.x,m.y]);return Math.round(Math.atan2(m.y-e.py,m.x-e.px)*180/Math.PI);}
const LH=3.25,RUN=0.6,HW=0.3,LMIN=2,LMAX=3.5;
const lp=(m,f,s,z)=>{const a=(m.rot||0)*Math.PI/180,nx=Math.cos(a),ny=Math.sin(a);return[m.x-nx*RUN*f-ny*s,m.y-ny*RUN*f+nx*s,z];};
function drawLadder(m,B){const wood=[196,160,92],oc=hex((OWN[m.owner]||{}).c||'#888'),th=0.05;
 for(const s of[-HW,HW])face([lp(m,0,s-th,0),lp(m,0,s+th,0),lp(m,1,s+th,LH),lp(m,1,s-th,LH)],wood,B);
 for(let i=1;i<=6;i++){const f=i/7,z=LH*f;face([lp(m,f,-HW,z-0.03),lp(m,f,HW,z-0.03),lp(m,f,HW,z+0.03),lp(m,f,-HW,z+0.03)],[170,135,75],B);}
 face([lp(m,1,-HW-0.05,LH),lp(m,1,HW+0.05,LH),lp(m,1,HW+0.05,LH+0.12),lp(m,1,-HW-0.05,LH+0.12)],oc,B);}
const _dem=drawEqModels;drawEqModels=function(B){const L=[];
 try{if(S&&S.eq)for(const m of S.eq.markers)if(m.type==='ladder'&&m.against){m.rot=ladderRot(m);if(!m.gone){m.gone=true;L.push(m);}}}catch(e){}
 try{_dem(B);}finally{for(const m of L)delete m.gone;}
 for(const m of L)try{drawLadder(m,B);}catch(e){}};
// ---- where a ladder makes sense ----
// behind the wall, within 2.4 inches of the foot of the ladder, there has to be a floor of the same piece between 2 and 3.5 inches high
function landing(x,y,pid){const k=K(),W=geo.walk,Pl=geo.places;if(!k||!W)return null;let best=null;
 for(let dx=-2.4;dx<=2.41;dx+=0.5)for(let dy=-2.4;dy<=2.41;dy+=0.5){const d=Math.hypot(dx,dy);if(d>2.4)continue;let os=[];try{os=k.standOptions(W,Pl,x+dx,y+dy,32,0).options||[];}catch(e){}
  for(const o of os)if(o.piece===pid&&o.yCm>=LMIN*2.54-0.01&&o.yCm<=LMAX*2.54+0.01&&(!best||d<best.d))best={d,yCm:o.yCm};}
 return best;}
const sideCache=new Map();
function sidesOf(t){let v=sideCache.get(t.id);if(v&&v.poly===t.poly)return v.list;const P=t.poly,c=polyC(P),list=[];
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1)continue;let nx=-dy/L,ny=dx/L;const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(nx*(mx-c[0])+ny*(my-c[1])<0){nx=-nx;ny=-ny;}
  for(let s=0.4;s<=L-0.3;s+=0.5)list.push({px:a[0]+dx*s/L,py:a[1]+dy*s/L,nx,ny});}
 sideCache.set(t.id,{poly:t.poly,list});return list;}
function mk(t,s){const x=s.px+s.nx*RUN,y=s.py+s.ny*RUN,r={x,y,rot:Math.round(Math.atan2(s.ny,s.nx)*180/Math.PI),against:t.id,ok:true,reason:''};
 const bad=m=>{if(r.ok){r.ok=false;r.reason=m;}};
 if(x<0.3||x>29.7||y<0.3||y>21.7)bad(T2('Mimo desku.','Off the board.'));
 if(TERRAIN.some(u=>inPoly([x,y],u.poly)||(u!==t&&ptPoly([x,y],u.poly)<0.35)))bad(T2('Tam je jiný terén.','Other terrain is in the way.'));
 if(((S.eq&&S.eq.terrain)||[]).some(u=>ptPoly([x,y],u.poly)<=2))bad(T2('Do 2″ od jiného vybavení.','Within 2″ of other equipment.'));
 if(ladders().some(u=>Math.hypot(u.x-x,u.y-y)<=2))bad(T2('Do 2″ od jiného žebříku.','Within 2″ of another ladder.'));
 try{if(typeof DOORS!=='undefined'&&DOORS[t.id]){const F=bldFrame(t.id);if(F)for(const d of DOORS[t.id]){const w=toWorld(F,...doorUV(F,d));if(Math.hypot(w[0]-x,w[1]-y)<=1+(d.w||1.5)/2)bad(T2('Do 1″ od dveří.','Within 1″ of a door.'));}}}catch(er){}
 if(r.ok&&!landing(x,y,t.id))bad(T2('Tady žebřík nedává smysl: za zdí není patro vysoké 2 až 3,5″ (nízká zeď nebo vyšší patra).','A ladder makes no sense here: no floor of 2 to 3.5″ behind the wall (low wall or higher floors).'));
 return r;}
function ladderAt(q){const cand=[];
 for(const t of TERRAIN){if(!(t.h>=2))continue;for(const s of sidesOf(t)){const d=Math.hypot(s.px-q[0],s.py-q[1]);if(d<=3)cand.push({t,s,d});}}
 if(!cand.length)return null;cand.sort((a,b)=>a.d-b.d);let first=null;
 for(let i=0;i<cand.length&&i<40;i++){const r=mk(cand[i].t,cand[i].s);if(!first)first=r;if(r.ok)return r;}
 return first;}
function autoLadders(){if(!S||!S.eq)return;
 for(const t of TERRAIN){if(!(t.h>=2)||!['stronghold','large-ruin','small-ruin'].includes(t.featureType))continue;
  const list=sidesOf(t).slice().sort((a,b)=>Math.hypot(a.px-15,a.py-11)-Math.hypot(b.px-15,b.py-11));
  for(let i=0;i<list.length;i++){const r=mk(t,list[i]);if(r.ok){S.eq.markers.push({id:'eq-A-ladder-'+t.id,type:'ladder',owner:'A',x:r.x,y:r.y,rot:r.rot,inside:false,against:t.id});break;}}}}
const kb=document.getElementById('kmove');if(kb)kb.addEventListener('click',()=>{try{if(S&&S.moveTest){S.eq.markers=S.eq.markers.filter(m=>m.type!=='ladder');autoLadders();dirty=true;render();}}catch(e){console.error(e);}});
// ---- placing a ladder in the movement test ----
let ladderMode=false,ghost=null,dn=null;
const css=document.createElement('style');css.textContent='#ladderBtn{position:fixed;left:12px;top:150px;z-index:36;width:auto!important;padding:8px 14px;display:none}';document.head.appendChild(css);
const lb=document.createElement('button');lb.id='ladderBtn';document.body.appendChild(lb);
const upd=()=>{const on=mode==='game'&&!PG&&S&&S.moveTest;lb.style.display=on?'block':'none';if(!on&&ladderMode){ladderMode=false;ghost=null;}
 lb.textContent=ladderMode?T2('Žebřík: hotovo','Ladder: done'):T2('Umístit žebřík','Place a ladder');lb.className=ladderMode?'pri':'';};
lb.onclick=()=>{ladderMode=!ladderMode;ghost=null;if(ladderMode)toast(T2('Klikni poblíž zdi budovy: žebřík se opře o nejbližší místo, kde dává smysl. Klik na existující žebřík ho odstraní.','Click near the wall of a building: the ladder leans on the nearest place where it makes sense. Clicking an existing ladder removes it.'));upd();dirty=true;};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{upd();}catch(e){}return r;};
cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];},true);
let gt=0;cv.addEventListener('pointermove',e=>{if(!ladderMode||e.buttons)return;const n=performance.now();if(n-gt<120)return;gt=n;try{ghost=ladderAt(ground(e));dirty=true;}catch(er){}});
cv.addEventListener('pointerup',e=>{if(!ladderMode||!dn||Math.abs(e.clientX-dn[0])+Math.abs(e.clientY-dn[1])>6)return;dn=null;
 try{const q=ground(e),mkr=S.eq.markers.find(m=>m.type==='ladder'&&!m.gone&&Math.hypot(m.x-q[0],m.y-q[1])<0.8);
  if(mkr){S.eq.markers=S.eq.markers.filter(m=>m!==mkr);}
  else{const c=ladderAt(q);if(!c){toast(T2('Tady není žádná dost vysoká zeď.','No tall enough wall here.'));return;}if(!c.ok){toast(c.reason);return;}
   S.eq.markers.push({id:'eq-A-ladder-u'+Date.now(),type:'ladder',owner:'A',x:c.x,y:c.y,rot:c.rot,inside:false,against:c.against});}
  dirty=true;render();}catch(er){console.error(er);}});
const _del=drawEqLabels;drawEqLabels=function(B){_del(B);
 try{if(ladderMode&&ghost){const m=ghost,col=m.ok?'#6f6':'#f55',pr=p=>proj(p,B);cx.save();cx.strokeStyle=col;cx.lineWidth=3;
  for(const s of[-HW,HW]){const a=pr(lp(m,0,s,0)),b=pr(lp(m,1,s,LH));cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();}
  for(let i=1;i<=6;i++){const f=i/7,a=pr(lp(m,f,-HW,LH*f)),b=pr(lp(m,f,HW,LH*f));cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();}
  if(!m.ok){const q=pr(lp(m,0.5,0,LH+0.6));cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.fillStyle='#faa';cx.strokeText(m.reason,q[0],q[1]);cx.fillText(m.reason,q[0],q[1]);}
  cx.restore();}}catch(e){}};
// ---- the move line over floors ----
const cache=new WeakMap(),same=(a,b)=>(a.piece||null)===(b.piece||null)&&a.level===b.level;
function trace2(o,g){let t=cache.get(g);if(t)return t;t={pts:[],ev:[],end:null};cache.set(g,t);
 const k=K(),W=geo.walk,Pl=geo.places;if(!k||!W||!g.plan)return t;
 const st0=geo.startFloor(o),lad=ladders(),smp=[{x:o.pos.x,y:o.pos.y,s:0}];let from=[o.pos.x,o.pos.y];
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
  if(prev&&!same(prev,o2)){const z0=(prev.yCm||0)/2.54,dy=z-z0,ld=!k.canStep(W,prev,o2)||(lad.some(m=>(m.against===o2.piece||m.against===prev.piece)&&Math.hypot(p.x-m.x,p.y-m.y)<=2.6)&&Math.abs(dy)<=LMAX);t.ev.push({t:'floor',x:p.x,y:p.y,z0,z1:z,dy,ld});t.pts.push({x:p.x,y:p.y,z:z0,s:p.s});}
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
 cx.restore();return true;}
const _dm=drawMove;
drawMove=function(B){const m=mdrag,g=m&&m.ghost,o=g&&S.operatives[m.id];
 try{if(window.__kt63)window.__kt63.tiles(B,m);}catch(e){}
 let done=false;if(o&&g.ok&&g.plan&&geo.walk){try{done=draw2(B,m,o,g);}catch(e){console.error('draw2',e);}}
 if(!done)_dm(B);
 try{if(window.__kt63)window.__kt63.label(B,g);}catch(e){}};
}
