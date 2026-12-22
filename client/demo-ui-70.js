// Visibility view with rays. The operative you click (own or enemy) is the viewer. Rays are cast from the eyes of the model (o.eye, see demo-ui-75; the base centre when there are none) around it (720 at rest, 180 while moving)
// and each ray is searched for the farthest point that is still visible (bisection on the game's own visibility test, so walls, windows, floors and the 3D line of sight count, accuracy about 0.5 mm).
// The reach of the rays is drawn as a visibility area (green; the rest of the board red) with thin rays, cut at the camera's near plane (window.__ktClip from demo-ui-72). Info boxes (build 108): an enemy that is seen gets a small box above the model with its name,
// its stats as on the card (APL, Move, Save, Wounds) and below it, in the same style, how it is seen: distance, cover, obscured, valid target (and why not); an enemy that is not seen has only its red ring, no box. A friend gets a box only when
// the viewer can use an ability or action on it right now (it is the active operative and the game offers an action with that friend as the target); otherwise only the ring is drawn. While the move reach of the active operative is shown (demo-ui-73)
// only the boxes are drawn; once a place is picked (drag or click) everything is shown from the new place, recomputed about 7 times a second.
// BUILD 164: the boxes are no longer drawn here: drawVis hands the list to window.__ktInfoBoxes (demo-ui-105). infoBox below is the old canvas drawing, used only when demo-ui-105 is missing.
// BUILD 165: every entry handed over is [operative, lines, lift, info]; info = {enemy, dist, valid, why, order, cover, obscured, both} (a friend: {enemy:false, dist}). A target is VALID only when the game's shootTargets lists it AND at least one ranged weapon of the viewer can reach it:
//    weaponReach() goes through the ranged weapons (wrMap of dice.js, like shootOpts in game.js): a weapon with the rule Range X reaches only up to X inches (geo.distance), a weapon without Range reaches as far as the target is visible; on a Conceal order of the ACTIVE operative only Silent weapons count.
//    The engine already filters by Range when it offers the shoot action (shootOpts); this makes the preview agree with it. When nothing is drawn, window.__ktInfoHide() hides the cards.
// BUILD 167: a REASON for every invalid target: the shooter is in enemy control range; the target is in the control range of the shooter / of a friend of the shooter; the target is Concealed in cover; the viewer is not the active operative;
//    for a weapon out of range every ranged weapon is named with its Range and the distance (weaponReach); the last resort says that the game does not offer the target (line of sight or a rule).
// BUILD 168: an enemy that is NOT visible also gets an info ({enemy:true, valid:false, vis:false, why: not visible}); no card is drawn for it (lines are empty), but window.__ktTargetInfo(id) returns the info of any operative relative to the current viewer,
//    which demo-ui-105 appends to the hover pop-up of the operative (#oppop of demo-ui-15): that is where the reason of an invalid target is shown.
// The switch is the button "Sight" in the top bar (demo-ui-89); the old button of this file is hidden but still pressed by it.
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
// why the game does not offer the target at all (shootTargets does not list it)
function whyNot(vo,tg,S2,cover,active){try{
  if(geo.inEnemyControlRange(S2,vo.id))return T2('střelec je v dosahu kontroly nepřítele','the shooter is in enemy control range');
  if(geo.controlRange(tg,vo))return T2('střelec je v dosahu kontroly cíle','the shooter is in the control range of the target');
  if(Object.values(S.operatives).some(f=>!f.removed&&f.owner===vo.owner&&f.id!==vo.id&&geo.controlRange(tg,f)))return T2('u cíle je spojenec střelce (dosah kontroly)','a friend of the shooter is in control range of the target');
  if(tg.order==='conceal'&&cover&&cover.cover)return T2('cíl je na Conceal v krytu (lze jen z do 2″ nebo zbraní Seek)','the target is on Conceal in cover (only within 2″ or with a Seek weapon)');
 }catch(e){}
 if(!active)return T2('operativec teď není aktivní; hra cíl nenabízí','the operative is not the active one; the game does not offer the target');
 return T2('hra tento cíl nenabízí (dohled nebo pravidlo cíle)','the game does not offer this target (line of sight or a target rule)');}
// can any ranged weapon of the viewer reach the target? (Range X = at most X inches; no Range = as far as it is visible; Conceal = only Silent weapons)
function weaponReach(vo,tg,d,active){const ws=(vo.weapons||[]).filter(w=>w.type==='ranged');
 if(!ws.length)return{ok:false,why:T2('nemá střeleckou zbraň','has no ranged weapon')};
 const far=[];let quiet=0;
 for(const w of ws){let m={};try{m=wrMap(w)||{};}catch(e){}
  if(active&&vo.order!=='engage'&&!m.silent){quiet++;continue;}
  if(m.range!==undefined&&d>m.range+1e-9){far.push(String(w.name).replace(/\s*\(([^)]*)\)\s*$/,'')+' Range '+m.range+'″');continue;}
  return{ok:true};}
 if(far.length)return{ok:false,why:T2('mimo dosah: '+far.join(', ')+'; cíl je '+d.toFixed(1)+'″ daleko','out of range: '+far.join(', ')+'; the target is '+d.toFixed(1)+'″ away')};
 return{ok:false,why:quiet?T2('Conceal: střelba jen se zbraní Silent','Conceal: only Silent weapons shoot'):T2('žádná zbraň nemůže střílet','no weapon can shoot')};}
function labels(V){const t=performance.now();if(info&&info.id===V.o.id&&(info.k===V.key||(V.pre&&t-info.t<150)))return info.list;
 const vo=V.vo,S2=V.pre?{...S,operatives:{...S.operatives,[vo.id]:vo}}:S,list=[];let valids=[];try{valids=geo.shootTargets(S2,vo.id);}catch(e){}
 let _ints=null;const ints=()=>{if(_ints)return _ints;_ints=new Set();try{if(S.current===vo.id){for(const a of legalActions(S,geo))if(a.operativeId===vo.id)for(const k of['target','targetId','ally','friend'])if(a[k])_ints.add(a[k]);}}catch(e){}return _ints;};
 for(const tg of Object.values(S.operatives)){if(tg.id===vo.id||tg.removed||tg.placed===false)continue;const enemy=tg.owner!==vo.owner;let vis=false;try{vis=geo.visible(vo,tg);}catch(e){}
  const lines=[];let inf=null;
  if(enemy){if(vis){const d=geo.distance(S2,vo.id,tg.id),active=S.current===vo.id;lines.push([T2('vidí','visible')+' · '+d.toFixed(1)+'″'+(tg.order==='conceal'?' · Conceal':''),'#9f9']);
   let c={};try{c=geo.cover(S2,vo.id,tg.id)||{};}catch(e){}
   if(c.both)lines.push([T2('cover + obscured (vybírá obránce)','cover + obscured (defender picks)'),'#fc6']);else{if(c.cover)lines.push([T2('v krytu (cover)','in cover'),'#fc6']);if(c.obscured)lines.push(['obscured','#fc6']);}
   const inV=valids.includes(tg.id),rc=weaponReach(vo,tg,d,active),valid=inV&&rc.ok,whyT=valid?'':(!inV?whyNot(vo,tg,S2,c,active):rc.why);
   lines.push(valid?[T2('platný cíl','valid target'),'#9f9']:[T2('neplatný cíl: ','not a valid target: ')+whyT,'#f99']);
   inf={enemy:true,dist:d,valid,why:whyT,order:tg.order,cover:!!c.cover,obscured:!!c.obscured,both:!!c.both};}
   else{let d=0;try{d=geo.distance(S2,vo.id,tg.id);}catch(e){}inf={enemy:true,dist:d,valid:false,vis:false,why:T2('není vidět (zakrývá ho terén nebo je mimo zorné pole)','not visible (terrain is in the way)'),order:tg.order,cover:false,obscured:false,both:false};}}
  else if(vis&&ints().has(tg.id)){const d=geo.distance(S2,vo.id,tg.id);lines.push([T2('vidí','visible')+' · '+d.toFixed(1)+'″','#9f9']);inf={enemy:false,dist:d};}
  list.push({t:tg,vis,lines,info:inf});}
 info={id:V.o.id,k:V.key,t,list};return list;}
window.__ktTargetInfo=id=>{try{if(!on||mode!=='game'||PG)return null;const V=viewer();if(!V)return null;const it=labels(V).find(x=>x.t.id===id);return it?it.info:null;}catch(e){return null;}};
// stats line as on the card
function statsOf(o){const inj=o.wounds<o.maxWounds/2,apl=o.apl+(o.aplBonus||0)-(o.stun?1:0),mv=inj?Math.max(4,o.move-2):o.move;
 return loc('stat.apl')+' '+apl+' · '+loc('stat.move')+' '+mv+'″ · '+loc('stat.save')+' '+o.save+'+ · '+loc('stat.wounds')+' '+o.wounds+'/'+o.maxWounds;}
// old canvas box (fallback only)
function infoBox(tg,lines,B,z){const base=proj([tg.pos.x,tg.pos.y,opH(tg)+z+0.4],B);if(base[2]<0.4)return;
 const sc=cv.width/(innerWidth||cv.width),f1=Math.max(11,Math.round(13*sc)),f2=Math.max(10,Math.round(11*sc)),pad=6*sc,col=(OWN[tg.owner]||{}).c||'#fff',st=statsOf(tg);
 cx.save();cx.textAlign='left';
 cx.font='bold '+f1+'px sans-serif';let w=cx.measureText(tg.name).width;
 cx.font=f2+'px sans-serif';w=Math.max(w,cx.measureText(st).width);for(const[s]of lines)w=Math.max(w,cx.measureText(s).width);
 const lh=f2+3*sc,h=pad*2+f1+3*sc+lh+(lines.length?4*sc+lines.length*lh:0),bw=w+pad*2+4*sc;
 let x0=Math.round(base[0]-bw/2),y0=Math.round(base[1]-h);x0=Math.max(2,Math.min(cv.width-bw-2,x0));y0=Math.max(2,y0);
 cx.fillStyle='rgba(10,12,14,.9)';cx.fillRect(x0,y0,bw,h);cx.fillStyle=col;cx.fillRect(x0,y0,3*sc,h);cx.strokeStyle='rgba(255,255,255,.22)';cx.lineWidth=Math.max(1,sc);cx.strokeRect(x0,y0,bw,h);
 let y=y0+pad+f1;cx.font='bold '+f1+'px sans-serif';cx.fillStyle='#fff';cx.fillText(tg.name,x0+pad+3*sc,y);
 y+=lh;cx.font=f2+'px sans-serif';cx.fillStyle='#aab3bd';cx.fillText(st,x0+pad+3*sc,y);
 if(lines.length){y+=2*sc;cx.strokeStyle='rgba(255,255,255,.15)';cx.beginPath();cx.moveTo(x0+pad,y);cx.lineTo(x0+bw-pad,y);cx.stroke();y+=2*sc;
  for(const[s,c]of lines){y+=lh;cx.fillStyle=c;cx.fillText(s,x0+pad+3*sc,y-2*sc);}}
 cx.restore();}
function hideInfo(){try{if(window.__ktInfoHide)window.__ktInfoHide();}catch(e){}}
function drawVis(B){if(!on||mode!=='game'||PG){hideInfo();return;}const V=viewer();if(!V){hideInfo();return;}const vo=V.vo,lift=q=>(typeof opLift==='function'?opLift(q):0),K=window.__ktClip;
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
 const boxes=[];
 for(const it of labels(V)){const tg=it.t,z=lift(tg),pr=tg.baseMm/2/25.4,pts=ringPts(tg.pos.x,tg.pos.y,pr+0.12,B,0.06+z);cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.strokeStyle=it.vis?'#6f6':'#f66';cx.lineWidth=2;cx.stroke();
  if(it.lines.length)boxes.push([tg,it.lines,z,it.info]);}
 cx.restore();
 if(window.__ktInfoBoxes)window.__ktInfoBoxes(boxes,B);else for(const[tg,lines,z]of boxes)infoBox(tg,lines,B,z);}
const _del=drawEqLabels;drawEqLabels=function(B){_del(B);try{drawVis(B);}catch(e){}};
})();
