// BUILD 170/172/176/177. THREE THINGS ABOUT A SHOT.
// 1) STEP BAR AND "PASS" FOR THE REACTIONS OF A SHOT. The engine asks for a reaction in up to four windows of one shot (game.js, r.window): target (redirect), attack (re-roll of attack dice), defence (re-roll of defence dice), damage. Each is a separate decision of a player and stays so (the rules need them in this order).
//    reactPanel (demo-ui-2) is wrapped: after the first element (the banner) a bar with the four steps is added (the current one lit, the done ones ticked) and at the end a button "Pass – skip the rest of this shot" that passes all remaining windows of the same player in this shot at once.
//    Build 172: both are added through the `add` function that reactPanel gets, so they appear wherever the panel is drawn: in the panel "Akce" or (the default, demo-ui-110) inside the dice window #shotWin.
// 2) SHOT ANIMATION WITH A FOCUSED CAMERA (build 177: BOLDER). When a shot is resolved (event 'shoot' reaches absorb of demo-ui-5) the camera glides to the middle between the shooter and the target and zooms so that both are in view; then (3 s in all):
//    a bright muzzle flash at the shooter, three glowing tracers in a row (width 7 px, white core, glow in the colour of the shooter), a flash disc and two expanding rings at the target (red when it was hurt, grey when not), sparks when there is damage and a big number (44 px, with a thick outline) that rises above the target: "-n", "bez zraneni" or "VYRAZEN". A thin dashed line between both stays for about 2 s.
//    An identical event handled within 2.5 s is ignored. The ids of the event are read as attacker / attackerId / operativeId and target / targetId; an exception is reported by the red error box of demo-ui-90 (window.__ktReport).
// 3) THE TARGET POPUPS (#infoLayer of demo-ui-105, the cards of valid targets and the reasons) are hidden as soon as a target is PICKED (build 177): doApply of an action with a target or of a shoot / fight sets body.tgtDone; it stays for as long as a reaction window (s.react) exists and for 3.5 s after the last such step (a check every 500 ms) and also during the animation (body.shotFx).
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const css=document.createElement('style');
css.textContent='.rxsteps{display:flex;gap:4px;margin:0 0 8px}.rxsteps span{flex:1;text-align:center;padding:3px 4px;font-family:var(--hd);font-size:13px;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--line);color:var(--dim);background:rgba(255,255,255,.03)}'
+'.rxsteps span.on{color:#0c0d0f;background:var(--acc);border-color:var(--acc)}.rxsteps span.dn{color:#9ad37a;border-color:#3d5a3d}'
+'body.shotFx #infoLayer,body.tgtDone #infoLayer{display:none!important}';
document.head.appendChild(css);

// ---- 1) step bar and pass ----
const WIN=[['target',T2('V\u00fdb\u011br c\u00edle','Target')],['attack',T2('\u00datok','Attack')],['defence',T2('Obrana','Defence')],['damage',T2('Zran\u011bn\u00ed','Damage')]];
const _rp=reactPanel;reactPanel=function(add,h,L){let bar=null,pass=null;
 try{const r=S.react;if(r&&r.kind==='shoot'){const cur=WIN.findIndex(w=>w[0]===r.window);bar=E('div','rxsteps');WIN.forEach((w,i)=>{bar.appendChild(E('span',i===cur?'on':(i<cur?'dn':''),(i<cur?'\u2713 ':'')+w[1]));});
  const p=r.player,att=r.attackerId;pass=btn(T2('Nereagovat \u2013 p\u0159esko\u010dit zbytek st\u0159elby','Pass \u2013 skip the rest of this shot'),()=>{let g=0;try{rxSel=[];}catch(e){}
   while(S.react&&S.react.kind==='shoot'&&S.react.player===p&&S.react.attackerId===att&&g++<8)doApply({type:'passReaction',player:p});},'ghost');}}catch(e){bar=null;pass=null;}
 let n=0;const add2=x=>{add(x);if(++n===1&&bar)add(bar);};
 const res=_rp(add2,h,L);if(pass)add(pass);return res;};

// ---- 3) popups of the targets hidden once the target is picked ----
let pickT=0;
const _da=doApply;doApply=function(a){try{if(a&&(a.target||a.kind==='shoot'||a.kind==='fight')){pickT=Date.now();document.body.classList.add('tgtDone');}}catch(e){}return _da.apply(this,arguments);};
setInterval(()=>{try{const b=document.body;if(typeof S!=='undefined'&&S&&S.react)pickT=Date.now();if(b.classList.contains('tgtDone')&&Date.now()-pickT>3500)b.classList.remove('tgtDone');}catch(e){}},500);

// ---- 2) shot animation ----
const FX=[],seen=new Map();let camTw=null,offT=0;
function focus(a,b){try{const mx=(a.pos.x+b.pos.x)/2,my=(a.pos.y+b.pos.y)/2,d=Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y),from=CAM.T.slice(),fd=CAM.dist,td=Math.min(60,Math.max(11,d*1.5+9)),t0=performance.now();camTw=t0;
  const step=now=>{if(camTw!==t0)return;const k=Math.min(1,(now-t0)/650),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;CAM.T=[from[0]+(mx-from[0])*e,from[1]+(my-from[1])*e,from[2]+(0-from[2])*e];CAM.dist=fd+(td-fd)*e;dirty=true;if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}catch(e){rep('ui-109 focus',e);}}
function startShot(e){if(mode!=='game'||PG||!S||!S.operatives)return;const aid=e.attacker||e.attackerId||e.operativeId,tid=e.target||e.targetId,A=S.operatives[aid],T=S.operatives[tid];if(!A||!T)return;
 const key=JSON.stringify(e),t=performance.now();for(const[k,tt]of seen)if(t-tt>2500)seen.delete(k);if(seen.has(key))return;seen.set(key,t);
 FX.push({a:aid,b:tid,t0:t,dmg:e.damage||0,out:T.removed||T.wounds<=0});focus(A,T);
 document.body.classList.add('shotFx');clearTimeout(offT);offT=setTimeout(()=>document.body.classList.remove('shotFx'),3400);dirty=true;}
const _ab=absorb;absorb=function(events,before,now){const r=_ab.apply(this,arguments);try{for(const e of events)if(e&&e.t==='shoot')startShot(e);}catch(x){rep('ui-109 shot',x);}return r;};
const _p=paint;paint=function(now){_p(now);try{if(!FX.length||mode!=='game'||PG||!S||!S.operatives)return;const B=basis(),tn=performance.now(),sc=cv.width/(innerWidth||cv.width);cx.save();cx.lineCap='round';
 for(let i=FX.length-1;i>=0;i--){const f=FX[i],age=(tn-f.t0)/1000;if(age>3.1){FX.splice(i,1);continue;}dirty=true;
  const A=S.operatives[f.a],T=S.operatives[f.b];if(!A||!T)continue;const col=(OWN[A.owner]||{}).c||'#ffffff',zA=(typeof opLift==='function'?opLift(A):0),zT=(typeof opLift==='function'?opLift(T):0);
  const p0=proj([A.pos.x,A.pos.y,zA+opH(A)*0.7],B),p1=proj([T.pos.x,T.pos.y,zT+opH(T)*0.55],B);if(p0[2]<0.4||p1[2]<0.4)continue;
  const dx=p1[0]-p0[0],dy=p1[1]-p0[1],hitc=f.dmg>0?'#ff4a3d':'#b8c2cc';
  if(age<2.2){cx.globalAlpha=0.45*(age<1.8?1:(2.2-age)/0.4);cx.strokeStyle=col;cx.lineWidth=Math.max(1.5,2*sc);cx.setLineDash([8*sc,6*sc]);cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();cx.setLineDash([]);}
  if(age<0.3){cx.globalAlpha=1-age/0.3;cx.fillStyle='#fff6c8';cx.shadowColor=col;cx.shadowBlur=34*sc;cx.beginPath();cx.arc(p0[0],p0[1],(10+16*(age/0.3))*sc,0,7);cx.fill();cx.shadowBlur=0;}
  for(let j=0;j<3;j++){const kk=Math.min(1,Math.max(0,(age-j*0.1)/0.32));if(kk<=0||kk>=1)continue;const hx=p0[0]+dx*kk,hy=p0[1]+dy*kk,tk=Math.max(0,kk-0.3),tx=p0[0]+dx*tk,ty=p0[1]+dy*tk;cx.globalAlpha=1;cx.shadowColor=col;cx.shadowBlur=22*sc;cx.strokeStyle=col;cx.lineWidth=Math.max(3,8*sc);cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(hx,hy);cx.stroke();cx.shadowBlur=0;cx.strokeStyle='#ffffff';cx.lineWidth=Math.max(1.5,3*sc);cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(hx,hy);cx.stroke();}
  const ia=age-0.4;
  if(ia>=0&&ia<2.6){const q=ia/2.6,r0=T.baseMm/2/25.4+0.2;
   if(ia<0.5){const s=ia/0.5;cx.globalAlpha=0.7*(1-s);cx.fillStyle=hitc;cx.shadowColor=hitc;cx.shadowBlur=40*sc;cx.beginPath();cx.arc(p1[0],p1[1],(18+56*s)*sc,0,7);cx.fill();cx.shadowBlur=0;}
   for(let rr=0;rr<2;rr++){const qq=q-rr*0.12;if(qq<0)continue;const ring=ringPts(T.pos.x,T.pos.y,r0+qq*2.2,B,0.07+zT);cx.globalAlpha=Math.max(0,1-qq*1.15);cx.strokeStyle=hitc;cx.lineWidth=Math.max(3,(f.out?9:6)*sc);cx.beginPath();ring.forEach((r,j)=>j?cx.lineTo(r[0],r[1]):cx.moveTo(r[0],r[1]));cx.closePath();cx.stroke();}
   if(f.dmg>0&&ia<0.7){const s=ia/0.7;cx.globalAlpha=1-s;cx.strokeStyle='#ffd27a';cx.lineWidth=Math.max(2,3*sc);for(let n=0;n<10;n++){const an=n*0.628+0.3,r1=(14+70*s)*sc,r2=(14+70*s+16*(1-s))*sc;cx.beginPath();cx.moveTo(p1[0]+Math.cos(an)*r1,p1[1]+Math.sin(an)*r1*0.7);cx.lineTo(p1[0]+Math.cos(an)*r2,p1[1]+Math.sin(an)*r2*0.7);cx.stroke();}}
   const up=proj([T.pos.x,T.pos.y,zT+opH(T)+0.6+q*2.0],B),txt=f.out?T2('VY\u0158AZEN','INCAPACITATED'):(f.dmg>0?'\u2212'+f.dmg:T2('bez zran\u011bn\u00ed','no damage'));
   cx.globalAlpha=Math.max(0,Math.min(1,(2.6-ia)/0.7));const sz=Math.round((f.out?52:44)*sc),pop=ia<0.2?1+(0.2-ia)*3:1;cx.font='700 '+Math.round(sz*pop)+'px Barlow Condensed, Arial Narrow, sans-serif';cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=Math.max(5,9*sc);cx.strokeStyle='rgba(0,0,0,.9)';cx.strokeText(txt,up[0],up[1]);cx.fillStyle=f.out?'#ff5a4d':(f.dmg>0?'#ffd27a':'#cfd6dd');cx.fillText(txt,up[0],up[1]);}}
 cx.restore();}catch(e){try{cx.restore();}catch(x){}rep('ui-109 paint',e);}};
})();
