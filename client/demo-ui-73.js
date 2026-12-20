// 1) Reach of a move for the active operative you have selected (and the one you drag): ROUND DASHED CIRCLES, like the disc of a flier. Build 108: only what is LEFT is shown, from the actions already done in the activation and the AP left:
//    Reposition (green, up to Move) is shown unless Reposition, Fall Back or Charge was done, Dash (blue, the next 3 inches beyond the Reposition circle; alone it is a circle of 3 inches) unless Dash or Charge was done,
//    inside an enemy's control range only Fall Back (green, up to Move, 2 AP). Nothing is shown without AP. The circles are cut by the edge of the board (the centre of a base cannot go closer than its radius to the edge) and
//    the dark red shading of places the operative cannot get to does not count the part outside the board. Where the operative clearly cannot get as far (walls, terrain, enemies; the search is cut into 72 sectors,
//    smoothed, and a shortfall under 1 inch is ignored) the missing part of the ring is shaded in dark red. Charge is not shown. The sectors come from the same search as the move preview.
//    A flier shows one disc of its Move instead (also cut by the board edge) while it can still fly. When a place has been picked (click preview) the reach disappears and the visibility from that place is shown instead (demo-ui-70).
//    The switch is the button "Reach" in the top bar (demo-ui-89); the old button of this file is hidden but still pressed by it.
// 2) An operative with the fly rule always flies: dragging it (or clicking the target place and confirming with a second click) uses Fly Reposition / Fall Back / Charge, picked from the situation
//    (it ends in an enemy's control range: Charge; it starts in one: Fall Back; otherwise Reposition). The preview is an arc with the ring of the landing place; floors are chosen as in the normal move.
{
const F=window.__fly,K=()=>window.__ktClip;
let reachOn=true,rc=null,justExec=0,dn=null;
const css=document.createElement('style');css.textContent='#reachBtn{position:fixed;left:12px;top:146px;z-index:36;width:auto!important;padding:6px 12px;display:none;font-size:14px}#ladderBtn{top:184px!important}';document.head.appendChild(css);
const rb=document.createElement('button');rb.id='reachBtn';document.body.appendChild(rb);
const lab=()=>{rb.textContent=T2('Dosah: ','Reach: ')+(reachOn?T2('zap','on'):T2('vyp','off'));rb.className=reachOn?'pri':'';};lab();
rb.onclick=()=>{reachOn=!reachOn;lab();dirty=true;};
if(window.__kt63)window.__kt63.tiles=()=>{};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{rb.style.display=(mode==='game'&&!PG&&S&&S.operatives)?'block':'none';}catch(e){}return r;};
const lvZ=lv=>{try{const L=lv&&geo.walk&&geo.walk.pieces[lv.piece]&&geo.walk.pieces[lv.piece].levels[lv.level];return L?L.yCm/2.54:0;}catch(e){return 0;}};
const activeSel=()=>{if(mode!=='game'||PG||!S||!S.operatives||S.phase!=='firefight'||!selOp||S.current!==selOp||S.fight||S.react||S.rally||S.blazePend||pend)return null;const o=S.operatives[selOp];return o&&!o.removed&&o.placed!==false?o:null;};
const picked=()=>typeof clickPrev!=='undefined'&&clickPrev&&clickPrev.ghost;
// what is left to do in this activation
const RE={repo:/repo/i,dash:/dash/i,fall:/fall/i,charge:/charge/i};
function avail(o){const done=(o.done||[]).map(String),has=r=>done.some(d=>r.test(d)),ap=(typeof aplEff==='function'?aplEff(o):o.apl)-o.spent;let inCr=false;try{inCr=geo.inEnemyControlRange(S,o.id);}catch(e){}
 return{repo:ap>=1&&!inCr&&!has(RE.repo)&&!has(RE.fall)&&!has(RE.charge),dash:ap>=1&&!inCr&&!has(RE.dash)&&!has(RE.charge),fall:ap>=2&&inCr&&!has(RE.fall)&&!has(RE.repo)&&!has(RE.charge),
  charge:ap>=1&&!inCr&&o.order==='engage'&&!has(RE.repo)&&!has(RE.dash)&&!has(RE.fall)&&!has(RE.charge)};}
// the centre of a base stays on the board
const clampTo=(o)=>{const m=o.baseMm/2/25.4;return p=>[Math.min(30-m,Math.max(m,p[0])),Math.min(22-m,Math.max(m,p[1])),p[2]];};
// ---- reach circles ----
function reachCells(nav,W,o){if(nav.__rc)return nav.__rc;const out=[];nav.__rc=out;const w=geo.walk;if(!nav.states||!W||!W.start)return out;
 const lim=F.range(o)+3,best=new Map();
 for(const s of nav.states.values()){if(s.c>lim+1e-9)continue;const op=s.o;let z=0,fk='T';
  if(op&&op.piece!==null&&op.piece!==undefined){const pc=w&&w.pieces[op.piece],L=pc&&pc.levels[op.level];if(!L)continue;z=L.yCm/2.54;fk=op.piece+'#'+op.level;}
  const key=fk+'|'+s.i+'|'+s.j,e=best.get(key);if(e&&e.c<=s.c)continue;best.set(key,{i:s.i,j:s.j,fk,x:W.start[0]+s.i*0.25,y:W.start[1]+s.j*0.25,z,c:s.c});}
 for(const v of best.values())out.push(v);return out;}
function source(o){if(mdrag&&mdrag.id===o.id&&mdrag.nav&&!mdrag.fly)return{nav:mdrag.nav,W:mdrag.W};
 const key=[o.id,o.pos.x,o.pos.y,JSON.stringify(o.lv||null),o.spent,o.done.join(','),o.wounds<o.maxWounds/2,((S.eq&&S.eq.terrain)||[]).length,((S.eq&&S.eq.markers)||[]).length].join('|');
 if(!rc||rc.k!==key){rc={k:key,nav:null,W:null};try{if(pfMaxBudget(S,geo,o.id)>0){const W=pfWorld(S,geo,o.id,{escape:gameKind==='joint'&&JM===3&&o.owner==='A'});rc.W=W;rc.nav=pfNav(W,Math.min(16,F.range(o)+3));}}catch(e){rc.nav=null;}}
 return rc.nav?{nav:rc.nav,W:rc.W}:null;}
// A0 = {rin: radius of the green circle (0 = none), cap: outer radius}
function sectors(B,o,src,A0){const c=reachCells(src.nav,src.W,o),k=K();if(!c.length||!k)return;const rin=A0.rin,cap=A0.cap,N=72,A=2*Math.PI/N,SS=3,ox=o.pos.x,oy=o.pos.y,rd=new Float32Array(N),cl=clampTo(o),m=o.baseMm/2/25.4;
 for(const t of c){const dx=t.x-ox,dy=t.y-oy,d=Math.hypot(dx,dy);let a=Math.atan2(dy,dx);if(a<0)a+=2*Math.PI;const i=Math.min(N-1,Math.floor(a/A)),e=d+0.125;if(e>rd[i])rd[i]=e;}
 const z=(typeof opLift==='function'?opLift(o):0)+0.04;
 const edgeAt=th=>{const cs=Math.cos(th),sn=Math.sin(th);let t=1e9;if(cs>1e-9)t=Math.min(t,(30-m-ox)/cs);else if(cs<-1e-9)t=Math.min(t,(m-ox)/cs);if(sn>1e-9)t=Math.min(t,(22-m-oy)/sn);else if(sn<-1e-9)t=Math.min(t,(m-oy)/sn);return Math.max(0,t);};
 let R=Array.from(rd,r=>Math.min(r,cap));
 for(let p=0;p<3;p++){const b=new Array(N);for(let i=0;i<N;i++)b[i]=(R[(i+N-1)%N]+2*R[i]+R[(i+1)%N])/4;R=b;}
 const eCap=Array.from({length:N},(_,i)=>Math.min(cap,edgeAt((i+0.5)*A)));
 const circ=r=>{const P=[];for(let i=0;i<96;i++){const th=i/96*2*Math.PI;P.push(cl([ox+Math.cos(th)*r,oy+Math.sin(th)*r,z]));}return P;};
 const C2=circ(cap),C1=rin>0?circ(rin):null;
 cx.save();cx.lineJoin='round';
 if(C1&&cap>rin+1e-6){cx.beginPath();k.addPoly(C2,B);k.addPoly(C1,B);cx.fillStyle='rgba(98,184,240,0.12)';cx.fill('evenodd');}
 else if(!C1){cx.beginPath();k.addPoly(C2,B);cx.fillStyle='rgba(98,184,240,0.12)';cx.fill();}
 if(C1){cx.beginPath();k.addPoly(C1,B);cx.fillStyle='rgba(111,208,140,0.12)';cx.fill();}
 const lack=i=>eCap[i]-R[i]>1;
 for(let i=0;i<N;){if(!lack(i)){i++;continue;}let j=i;while(j+1<N&&lack(j+1))j++;
  const P=[];for(let q=i;q<=j;q++)for(let s=0;s<SS;s++){const th=(q+s/SS)*A;P.push(cl([ox+Math.cos(th)*cap,oy+Math.sin(th)*cap,z]));}
  P.push(cl([ox+Math.cos((j+1)*A)*cap,oy+Math.sin((j+1)*A)*cap,z]));
  for(let q=j;q>=i;q--){const r=Math.max(R[q],0);P.push([ox+Math.cos((q+1)*A)*r,oy+Math.sin((q+1)*A)*r,z]);P.push([ox+Math.cos(q*A)*r,oy+Math.sin(q*A)*r,z]);}
  cx.beginPath();k.addPoly(P,B);cx.fillStyle='rgba(210,60,60,0.28)';cx.fill();i=j+1;}
 cx.setLineDash([8,6]);cx.lineWidth=2;
 if(C1&&cap>rin+1e-6){cx.beginPath();k.addPoly(C2,B);cx.strokeStyle='rgb(98,184,240)';cx.stroke();}
 else if(!C1){cx.beginPath();k.addPoly(C2,B);cx.strokeStyle='rgb(98,184,240)';cx.stroke();}
 if(C1){cx.beginPath();k.addPoly(C1,B);cx.strokeStyle='rgb(111,208,140)';cx.stroke();}
 cx.restore();}
function legend(o,fly,av){const mv=F.range(o),rows=[];
 if(fly)rows.push(['rgb(98,184,240)','Fly ≤ '+mv+'″']);
 else{if(av.fall)rows.push(['rgb(111,208,140)','Fall Back ≤ '+mv+'″']);if(av.repo)rows.push(['rgb(111,208,140)','Reposition ≤ '+mv+'″']);if(av.dash)rows.push(['rgb(98,184,240)',av.repo?'Dash +3″ '+T2('(za kruhem)','(beyond the circle)'):'Dash ≤ 3″']);rows.push(['rgb(210,60,60)',T2('nedosažitelné','unreachable')]);}
 cx.save();cx.font='bold 12px sans-serif';cx.textAlign='left';let y=232;for(const[c,t]of rows){cx.fillStyle=c;cx.fillRect(12,y-10,12,12);cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,30,y);cx.fillStyle='#fff';cx.fillText(t,30,y);y+=17;}cx.restore();}
function flyDisc(B,o){const z=(typeof opLift==='function'?opLift(o):0)+0.07,cl=clampTo(o),r=F.range(o),pts=[];for(let i=0;i<96;i++){const th=i/96*2*Math.PI,p=cl([o.pos.x+Math.cos(th)*r,o.pos.y+Math.sin(th)*r,z]);pts.push(proj(p,B));}
 cx.save();cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.fillStyle='rgba(98,184,240,0.10)';cx.fill();cx.setLineDash([8,6]);cx.strokeStyle='rgb(98,184,240)';cx.lineWidth=2;cx.stroke();cx.restore();}
function reachDraw(B){window.__ktReachShown=false;if(!reachOn||picked())return;const o=activeSel();if(!o)return;const av=avail(o);
 if(F.has(S,o)){if(!(av.repo||av.fall||av.charge))return;flyDisc(B,o);legend(o,true,av);window.__ktReachShown=true;return;}
 if(!(av.repo||av.dash||av.fall))return;
 const src=source(o);if(!src)return;const mv=F.range(o),A0=av.fall?{rin:mv,cap:mv}:av.repo?{rin:mv,cap:av.dash?mv+3:mv}:{rin:0,cap:3};
 sectors(B,o,src,A0);legend(o,false,av);window.__ktReachShown=true;}
const _del=drawEqLabels;drawEqLabels=function(B){try{reachDraw(B);}catch(e){window.__ktReachShown=false;}_del(B);};
// ---- fliers always fly ----
function flyKinds(o){try{return legalActions(S,geo).filter(a=>a.type==='opAct'&&F.FK[a.kind]&&a.operativeId===o.id).map(a=>a.kind);}catch(e){return[];}}
function flyGhost(o,q){const mv=F.range(o);let x=q[0],y=q[1],clipped=false;const d=Math.hypot(x-o.pos.x,y-o.pos.y);
 if(d>mv){x=o.pos.x+(x-o.pos.x)/d*mv;y=o.pos.y+(y-o.pos.y)/d*mv;clipped=true;}x=Math.round(x*100)/100;y=Math.round(y*100)/100;
 const avail2=flyKinds(o);if(!avail2.length)return{ok:false,fly:true,reason:'no AP',end:[x,y]};
 const startCr=geo.inEnemyControlRange(S,o.id);let endCr=false;{const old=o.pos;o.pos={x,y};try{endCr=geo.inEnemyControlRange(S,o.id);}catch(e){}o.pos=old;}
 const order=endCr?['flyCharge','flyFall','flyRepo']:startCr?['flyFall','flyRepo','flyCharge']:['flyRepo','flyFall','flyCharge'];let err=null;
 for(const k of order.filter(k=>avail2.includes(k))){const r=F.check(S,o,x,y,F.FK[k],geo);
  if(!r.err)return{ok:true,fly:true,kind:k,end:[x,y],pointer:q,clipped,lv:r.lv,plan:{fly:true,actKind:k,x,y,cost:0,ap:ACTIONS[F.FK[k]].ap,steps:[{kind:F.FK[k],path:[[x,y]]}]}};
  if(err===null)err=r.err;}
 return{ok:false,fly:true,reason:err||'?',end:[x,y]};}
const _sm=startMove;startMove=function(o){if(F.has(S,o)){let ev=null;try{ev=window.event;}catch(e){}if(ev&&ev.type==='pointerup')return false;
  if(!flyKinds(o).length){msg=loc('err.noAp');render();return false;}mdrag={id:o.id,W:null,nav:null,budget:1,ghost:null,moved:false,fly:true};return true;}return _sm(o);};
const _pg=pfGhost;pfGhost=function(S0,g,id,nav,W,q){if(mdrag&&mdrag.fly&&mdrag.id===id){const o=S.operatives[id];if(o)return flyGhost(o,q);}return _pg(S0,g,id,nav,W,q);};
const _ex=execPlan;execPlan=function(plan){if(plan&&plan.fly){justExec=performance.now();doApply({type:'opAct',kind:plan.actKind,operativeId:S.current,player:S.operatives[S.current].owner,needPos:true,x:plan.x,y:plan.y});return;}return _ex(plan);};
function drawFly(B,o,g){if(!o||!g||!g.end)return;const k=K(),z0=lvZ(o.lv),z1=g.ok&&g.lv?lvZ(g.lv):0,col=!g.ok?'#f55':g.kind==='flyCharge'?'#f84':g.kind==='flyFall'?'#fd4':'#6f6',N=24;
 cx.save();cx.lineWidth=4;cx.strokeStyle=col;cx.setLineDash([9,6]);cx.beginPath();let prev=null;
 for(let i=0;i<=N;i++){const t=i/N,p=[o.pos.x+(g.end[0]-o.pos.x)*t,o.pos.y+(g.end[1]-o.pos.y)*t,z0+(z1-z0)*t+0.1+Math.sin(Math.PI*t)*1.1];if(prev&&k)k.addSeg(prev,p,B);prev=p;}cx.stroke();cx.setLineDash([]);
 const rp=ringPts(g.end[0],g.end[1],o.baseMm/2/25.4,B,z1+0.06);cx.beginPath();rp.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.fillStyle=g.ok?'rgba(100,255,100,0.25)':'rgba(255,80,80,0.25)';cx.fill();cx.strokeStyle=col;cx.lineWidth=2;cx.stroke();
 const e=proj([g.end[0],g.end[1],z1+0.9],B);if(e[2]>0.4){cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';
  const t=g.ok?'Fly · '+F.LB[g.kind]+' · '+g.plan.ap+' AP'+(g.clipped?T2(' (nejvýše Move)',' (up to Move)'):''):(typeof locErr==='function'?locErr(g.reason):g.reason);cx.strokeText(t,e[0],e[1]);cx.fillStyle=g.ok?'#fff':'#faa';cx.fillText(t,e[0],e[1]);}
 cx.restore();}
const _dm=drawMove;drawMove=function(B){const m=mdrag,g=(m&&m.ghost)||null;if(g&&g.fly){try{drawFly(B,S.operatives[m.id],g);}catch(e){}return;}_dm(B);};
// click flow (first click shows the flight, a second click on the same spot confirms it - the confirmation itself is done by the click-preview of the game)
cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];},true);
cv.addEventListener('pointerup',e=>{if(!dn)return;const moved=Math.abs(e.clientX-dn[0])+Math.abs(e.clientY-dn[1])>6;dn=null;if(moved||performance.now()-justExec<150)return;
 if(mode!=='game'||PG||!S||S.phase!=='firefight'||!S.current||S.fight||S.react||S.blazePend||S.rally||pend||smokeMode||mdrag)return;
 const o=S.operatives[S.current];if(!o||o.removed||!F.has(S,o))return;const q=ground(e);
 for(const t of Object.values(S.operatives))if(!t.removed&&t.placed!==false&&Math.hypot(q[0]-t.pos.x,q[1]-t.pos.y)<=t.baseMm/2/25.4+0.45)return;
 const g=flyGhost(o,[q[0],q[1]]);clickPrev={id:o.id,ghost:g};msg=g.ok?T2('Klikni znovu na stejné místo pro potvrzení přeletu.','Click the same spot again to confirm the flight.'):'';dirty=true;render();});
}
