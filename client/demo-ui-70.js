// Visibility view with rays. The operative you click (own or enemy) is the viewer. Rays are cast from the eyes of the model (o.eye, see demo-ui-75; the base centre when there are none) around it (720 at rest, 180 while moving)
// and each ray is searched for the farthest point that is still visible (bisection on the game's own visibility test, so walls, windows, floors and the 3D line of sight count, accuracy about 0.5 mm).
// The reach of the rays is drawn as a visibility area (green; the rest of the board red) with thin rays, cut at the camera's near plane (window.__ktClip from demo-ui-72). Labels: an enemy that is seen gets distance, cover,
// obscured, valid target (and why not); an enemy that is not seen has only its red ring, no text. A friend gets a label only when the viewer can use an ability or action on it right now (it is the active operative and
// the game offers an action with that friend as the target); otherwise only the ring is drawn. While the move reach of the active operative is shown (demo-ui-73) only the labels are drawn; once a place is picked (drag or click)
// everything is shown from the new place, recomputed about 7 times a second.
// Build 87: the whole file runs in a function scope. Before, it was a plain block, and its function draw(B) was copied into the global name draw (a sloppy-mode rule), which replaced the core draw() that
// renderMain calls without arguments; render then failed with "undefined is not an object (evaluating 'B.eye')" and the rest of the screen (panels, End activation) was not drawn.
(()=>{
let on=true,vid=null,pOp=null,pFoe=null,cur=null,done=null,info=null,lastCalc=0;
const FULL=720,FAST=180;
const css=document.createElement('style');css.textContent='#visBtn{position:fixed;left:12px;top:112px;z-index:36;width:auto!important;padding:6px 12px;display:none;font-size:14px}';document.head.appendChild(css);
const vb=document.createElement('button');vb.id='visBtn';document.body.appendChild(vb);
const lab=()=>{vb.textContent=T2('Viditelnost: ','Visibility: ')+(on?T2('zap','on'):T2('vyp','off'));vb.className=on?'pri':'';};lab();
vb.onclick=()=>{on=!on;lab();dirty=true;};
function track(){const act=mode==='game'&&!PG&&S&&S.operatives;if(!act){vid=null;pOp=pFoe=null;vb.style.display='none';return;}vb.style.display='block';
 if(selFoe&&selFoe!==pFoe)vid=selFoe;else if(selOp&&selOp!==pOp)vid=selOp;
 pOp=selOp;pFoe=selFoe;if(!selOp&&!selFoe)vid=null;
 if(vid&&(!S.operatives[vid]||S.operatives[vid].removed||S.operatives[vid].placed===false))vid=null;dirty=true;}
const _r=render;render=function(){const r=_r.apply(this,arguments);try{track();}catch(e){}return r;};
function endLv(g,id){try{if(g.lv!==undefined)return g.lv;}catch(e){}try{if(typeof KT_WANT!=='undefined'&&KT_WANT)return{piece:KT_WANT.piece,level:KT_WANT.level};}catch(e){}
 try{const st=g.plan&&g.plan.steps;if(st&&st.length){const v=geo.validateMove(S,id,st[0].kind,st[0].path);if(v&&v.ok&&v.lv)return v.lv;}}catch(e){}return null;}
function viewer(){let id=vid,pos=null,lv,pre=false;
 if(mdrag&&mdrag.ghost&&mdrag.ghost.end&&S.operatives[mdrag.id]){id=mdrag.id;pre=true;pos=mdrag.ghost.end;lv=endLv(mdrag.ghost,mdrag.id);}
 else if(typeof clickPrev!=='undefined'&&clickPrev&&clickPrev.ghost&&clickPrev.ghost.end&&S.operatives[clickPrev.id]){id=clickPrev.id;pre=true;pos=clickPrev.ghost.end;lv=endLv(clickPrev.ghost,clickPrev.id);}
 if(!id)return null;const o=S.operatives[id];if(!o||o.removed||o.placed===false)return null;
 const vo=pre?{...o,pos:{x:pos[0],y:pos[1]},lv:lv===undefined?o.lv:lv}:o;
 return{o,vo,pre,key:id+'|'+vo.pos.x.toFixed(pre?1:2)+'|'+vo.pos.y.toFixed(pre?1:2)+'|'+JSON.stringify(vo.lv||null)+'|'+(((S.eq&&S.eq.terrain)||[]).length)};}
function start(V,n){const E=V.vo.eye;cur={k:V.key,id:V.o.id,n,d:new Float32Array(n),m:new Float32Array(n),i:0,vo:V.vo,ox:V.vo.pos.x+(E?E.x:0),oy:V.vo.pos.y+(E?E.y:0),t0:performance.now(),pre:V.pre};}
function step(ms){if(!cur||cur.i>=cur.n)return;const t0=performance.now(),vo=cur.vo,px=cur.ox,py=cur.oy;
 while(cur.i<cur.n&&performance.now()-t0<ms){const th=cur.i*2*Math.PI/cur.n,c=Math.cos(th),s=Math.sin(th);let mx=1e9;
  if(c>1e-9)mx=Math.min(mx,(30-px)/c);else if(c<-1e-9)mx=Math.min(mx,-px/c);if(s>1e-9)mx=Math.min(mx,(22-py)/s);else if(s<-1e-9)mx=Math.min(mx,-py/s);mx=Math.max(0,mx);
  const vis=d=>{try{return geo.visible(vo,{...vo,id:'__r',pos:{x:px+c*d,y:py+s*d},lv:null,baseMm:1});}catch(e){return false;}};
  let d;if(mx<0.03)d=0;else if(vis(mx))d=mx;else{let lo=0,hi=mx;for(let k=0;k<13&&hi-lo>0.012;k++){const m=(lo+hi)/2;if(vis(m))lo=m;else hi=m;}d=lo;}
  cur.m[cur.i]=mx;cur.d[cur.i++]=d;}
 if(cur.i>=cur.n){done=cur;}dirty=true;}
function drive(){if(!on||mode!=='game'||PG||window.__ktReachShown)return;const V=viewer();if(!V)return;const t=performance.now();
 if(!cur||cur.k!==V.key){if(V.pre){if(t-lastCalc<140)return;lastCalc=t;start(V,FAST);step(14);return;}start(V,FULL);}
 else if(cur.pre&&cur.n===FAST&&cur.i>=cur.n&&t-cur.t0>350){start(V,FULL);}
 step(8);}
const _p=paint;paint=function(now){try{drive();}catch(e){}_p(now);};
function why(vo,t){try{if(geo.controlRange(t,vo))return T2('střelec je v jeho dosahu kontroly','the shooter is in its control range');
  if(Object.values(S.operatives).some(f=>!f.removed&&f.owner===vo.owner&&f.id!==vo.id&&geo.controlRange(t,f)))return T2('u cíle je spojenec střelce','a friend of the shooter is in its control range');
  if(t.order==='conceal')return T2('Conceal a v krytu','Conceal and in cover');}catch(e){}return'?';}
function labels(V){const t=performance.now();if(info&&info.id===V.o.id&&(info.k===V.key||(V.pre&&t-info.t<150)))return info.list;
 const vo=V.vo,S2=V.pre?{...S,operatives:{...S.operatives,[vo.id]:vo}}:S,list=[];let valids=[];try{valids=geo.shootTargets(S2,vo.id);}catch(e){}
 let _ints=null;const ints=()=>{if(_ints)return _ints;_ints=new Set();try{if(S.current===vo.id){for(const a of legalActions(S,geo))if(a.operativeId===vo.id)for(const k of['target','targetId','ally','friend'])if(a[k])_ints.add(a[k]);}}catch(e){}return _ints;};
 for(const tg of Object.values(S.operatives)){if(tg.id===vo.id||tg.removed||tg.placed===false)continue;const enemy=tg.owner!==vo.owner;let vis=false;try{vis=geo.visible(vo,tg);}catch(e){}
  const lines=[];
  if(enemy){if(vis){lines.push([T2('vidí','visible')+' · '+geo.distance(S2,vo.id,tg.id).toFixed(1)+'″'+(tg.order==='conceal'?' · Conceal':''),'#9f9']);
   let c={};try{c=geo.cover(S2,vo.id,tg.id)||{};}catch(e){}
   if(c.both)lines.push([T2('cover + obscured (vybírá obránce)','cover + obscured (defender picks)'),'#fc6']);else{if(c.cover)lines.push([T2('v krytu (cover)','in cover'),'#fc6']);if(c.obscured)lines.push(['obscured','#fc6']);}
   lines.push(valids.includes(tg.id)?[T2('platný cíl','valid target'),'#9f9']:[T2('neplatný cíl: ','not a valid target: ')+why(vo,tg),'#f99']);}}
  else if(vis&&ints().has(tg.id))lines.push([T2('vidí','visible')+' · '+geo.distance(S2,vo.id,tg.id).toFixed(1)+'″','#9f9']);
  list.push({t:tg,vis,lines});}
 info={id:V.o.id,k:V.key,t,list};return list;}
function text(s,x,y,col){cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=col;cx.fillText(s,x,y);}
function drawVis(B){if(!on||mode!=='game'||PG)return;const V=viewer();if(!V)return;const vo=V.vo,lift=q=>(typeof opLift==='function'?opLift(q):0),K=window.__ktClip;
 if(done&&done.id===V.o.id&&K&&!window.__ktReachShown){const n=done.n,ox=done.ox,oy=done.oy,z0=0.03,O=[ox,oy,z0],Pp=[],Ep=[];
  for(let i=0;i<n;i++){const th=i*2*Math.PI/n,c=Math.cos(th),s=Math.sin(th);Pp.push([ox+c*done.d[i],oy+s*done.d[i],z0]);Ep.push([ox+c*done.m[i],oy+s*done.m[i],z0]);}
  cx.save();
  cx.beginPath();for(let i=0;i<n;i++){const j=(i+1)%n;K.addPoly([Pp[i],Ep[i],Ep[j],Pp[j]],B);}cx.fillStyle='rgba(255,70,70,0.16)';cx.fill();
  cx.beginPath();for(let i=0;i<n;i++){const j=(i+1)%n;K.addPoly([O,Pp[i],Pp[j]],B);}cx.fillStyle='rgba(110,255,150,0.12)';cx.fill();
  cx.beginPath();for(let i=0;i<n;i++){const j=(i+1)%n;K.addSeg(Pp[i],Pp[j],B);}cx.strokeStyle='rgba(150,255,190,0.55)';cx.lineWidth=1.5;cx.stroke();
  const k=Math.max(1,Math.round(n/120));cx.beginPath();for(let i=0;i<n;i+=k)K.addSeg(O,Pp[i],B);cx.strokeStyle='rgba(190,255,210,0.18)';cx.lineWidth=1;cx.stroke();cx.restore();}
 cx.save();cx.textAlign='center';cx.font='bold 12px sans-serif';
 {const z=lift(V.o),pr=V.o.baseMm/2/25.4+0.25;if(V.pre){const p0=ringPts(V.o.pos.x,V.o.pos.y,pr,B,0.06+z);cx.beginPath();p0.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.setLineDash([5,5]);cx.strokeStyle='rgba(127,209,255,0.5)';cx.lineWidth=2;cx.stroke();cx.setLineDash([]);}
  const pts=ringPts(vo.pos.x,vo.pos.y,pr,B,0.06+(V.pre?(vo.lv&&geo.walk&&geo.walk.pieces[vo.lv.piece]&&geo.walk.pieces[vo.lv.piece].levels[vo.lv.level]?geo.walk.pieces[vo.lv.piece].levels[vo.lv.level].yCm/2.54:0):z));cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.strokeStyle='#7fd1ff';cx.lineWidth=3;cx.stroke();}
 for(const it of labels(V)){const tg=it.t,z=lift(tg),pr=tg.baseMm/2/25.4,pts=ringPts(tg.pos.x,tg.pos.y,pr+0.12,B,0.06+z);cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.strokeStyle=it.vis?'#6f6':'#f66';cx.lineWidth=2;cx.stroke();
  if(!it.lines.length)continue;
  const base=proj([tg.pos.x,tg.pos.y,opH(tg)+z+0.5],B);if(base[2]<0.4)continue;let y=base[1]-it.lines.length*14+8;for(const[s,c]of it.lines){text(s,base[0],y,c);y+=14;}}
 cx.restore();}
const _del=drawEqLabels;drawEqLabels=function(B){_del(B);try{drawVis(B);}catch(e){}};
})();
