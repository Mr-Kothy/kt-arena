// BUILD 170/172/176. TWO THINGS ABOUT A SHOT.
// 1) STEP BAR AND "PASS" FOR THE REACTIONS OF A SHOT. The engine asks for a reaction in up to four windows of one shot (game.js, r.window): target (redirect), attack (re-roll of attack dice), defence (re-roll of defence dice), damage. Each is a separate decision of a player and stays so (the rules need them in this order).
//    reactPanel (demo-ui-2) is wrapped: after the first element (the banner) a bar with the four steps is added (the current one lit, the done ones ticked) and at the end a button "Pass – skip the rest of this shot" that passes all remaining windows of the same player in this shot at once.
//    Build 172: both are added through the `add` function that reactPanel gets, so they appear wherever the panel is drawn: in the panel "Akce" or (the default, demo-ui-110) inside the dice window #shotWin.
// 2) SHOT ANIMATION WITH A FOCUSED CAMERA. When a shot is resolved (event 'shoot' reaches absorb of demo-ui-5) the camera glides to the middle between the shooter and the target and zooms so that both are in view (yaw and pitch stay); a tracer runs from the shooter to the target in the colour of the shooter,
//    then an impact ring and a number (the damage, "no damage" or "incapacitated") rises above the target; a thin dashed line between both stays for about 1.6 s. For that time body.shotFx hides the info cards of valid targets (#infoLayer of demo-ui-105). An identical event handled within 2.5 s is ignored.
//    Build 176: the ids of the event are read as attacker / attackerId / operativeId and target / targetId; an exception is reported by the red error box of demo-ui-90 (window.__ktReport) instead of being swallowed.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const css=document.createElement('style');
css.textContent='.rxsteps{display:flex;gap:4px;margin:0 0 8px}.rxsteps span{flex:1;text-align:center;padding:3px 4px;font-family:var(--hd);font-size:13px;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--line);color:var(--dim);background:rgba(255,255,255,.03)}'
+'.rxsteps span.on{color:#0c0d0f;background:var(--acc);border-color:var(--acc)}.rxsteps span.dn{color:#9ad37a;border-color:#3d5a3d}'
+'body.shotFx #infoLayer{display:none!important}';
document.head.appendChild(css);

// ---- 1) step bar and pass ----
const WIN=[['target',T2('V\u00fdb\u011br c\u00edle','Target')],['attack',T2('\u00datok','Attack')],['defence',T2('Obrana','Defence')],['damage',T2('Zran\u011bn\u00ed','Damage')]];
const _rp=reactPanel;reactPanel=function(add,h,L){let bar=null,pass=null;
 try{const r=S.react;if(r&&r.kind==='shoot'){const cur=WIN.findIndex(w=>w[0]===r.window);bar=E('div','rxsteps');WIN.forEach((w,i)=>{bar.appendChild(E('span',i===cur?'on':(i<cur?'dn':''),(i<cur?'\u2713 ':'')+w[1]));});
  const p=r.player,att=r.attackerId;pass=btn(T2('Nereagovat \u2013 p\u0159esko\u010dit zbytek st\u0159elby','Pass \u2013 skip the rest of this shot'),()=>{let g=0;try{rxSel=[];}catch(e){}
   while(S.react&&S.react.kind==='shoot'&&S.react.player===p&&S.react.attackerId===att&&g++<8)doApply({type:'passReaction',player:p});},'ghost');}}catch(e){bar=null;pass=null;}
 let n=0;const add2=x=>{add(x);if(++n===1&&bar)add(bar);};
 const res=_rp(add2,h,L);if(pass)add(pass);return res;};

// ---- 2) shot animation ----
const FX=[],seen=new Map();let camTw=null,offT=0;
function focus(a,b){try{const mx=(a.pos.x+b.pos.x)/2,my=(a.pos.y+b.pos.y)/2,d=Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y),from=CAM.T.slice(),fd=CAM.dist,td=Math.min(60,Math.max(11,d*1.5+9)),t0=performance.now();camTw=t0;
  const step=now=>{if(camTw!==t0)return;const k=Math.min(1,(now-t0)/650),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;CAM.T=[from[0]+(mx-from[0])*e,from[1]+(my-from[1])*e,from[2]+(0-from[2])*e];CAM.dist=fd+(td-fd)*e;dirty=true;if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}catch(e){rep('ui-109 focus',e);}}
function startShot(e){if(mode!=='game'||PG||!S||!S.operatives)return;const aid=e.attacker||e.attackerId||e.operativeId,tid=e.target||e.targetId,A=S.operatives[aid],T=S.operatives[tid];if(!A||!T)return;
 const key=JSON.stringify(e),t=performance.now();for(const[k,tt]of seen)if(t-tt>2500)seen.delete(k);if(seen.has(key))return;seen.set(key,t);
 FX.push({a:aid,b:tid,t0:t,dmg:e.damage||0,out:T.removed||T.wounds<=0});focus(A,T);
 document.body.classList.add('shotFx');clearTimeout(offT);offT=setTimeout(()=>document.body.classList.remove('shotFx'),2600);dirty=true;}
const _ab=absorb;absorb=function(events,before,now){const r=_ab.apply(this,arguments);try{for(const e of events)if(e&&e.t==='shoot')startShot(e);}catch(x){rep('ui-109 shot',x);}return r;};
const _p=paint;paint=function(now){_p(now);try{if(!FX.length||mode!=='game'||PG||!S||!S.operatives)return;const B=basis(),tn=performance.now(),sc=cv.width/(innerWidth||cv.width);cx.save();cx.lineCap='round';
 for(let i=FX.length-1;i>=0;i--){const f=FX[i],age=(tn-f.t0)/1000;if(age>2.2){FX.splice(i,1);continue;}dirty=true;
  const A=S.operatives[f.a],T=S.operatives[f.b];if(!A||!T)continue;const col=(OWN[A.owner]||{}).c||'#ffffff',zA=(typeof opLift==='function'?opLift(A):0),zT=(typeof opLift==='function'?opLift(T):0);
  const p0=proj([A.pos.x,A.pos.y,zA+opH(A)*0.7],B),p1=proj([T.pos.x,T.pos.y,zT+opH(T)*0.55],B);if(p0[2]<0.4||p1[2]<0.4)continue;
  const k=Math.min(1,age/0.45),hx=p0[0]+(p1[0]-p0[0])*k,hy=p0[1]+(p1[1]-p0[1])*k;
  if(age<1.6){cx.globalAlpha=0.35*(age<1.2?1:(1.6-age)/0.4);cx.strokeStyle=col;cx.lineWidth=Math.max(1,1.5*sc);cx.setLineDash([6*sc,6*sc]);cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();cx.setLineDash([]);}
  if(age<0.7){const tx=hx-(p1[0]-p0[0])*0.35*(k<1?1:0),ty=hy-(p1[1]-p0[1])*0.35*(k<1?1:0);cx.globalAlpha=age<0.45?1:Math.max(0,(0.7-age)/0.25);cx.strokeStyle=col;cx.lineWidth=Math.max(2,4*sc);cx.beginPath();cx.moveTo(Math.max(0,tx),ty);cx.lineTo(hx,hy);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(hx,hy,Math.max(3,5*sc),0,7);cx.fill();}
  if(age>=0.4&&age<1.9){const q=(age-0.4)/1.5,hitc=f.dmg>0?'#ff5a4d':'#aab3bd',ring=ringPts(T.pos.x,T.pos.y,T.baseMm/2/25.4+0.2+q*1.1,B,0.07+zT);cx.globalAlpha=Math.max(0,1-q);cx.strokeStyle=hitc;cx.lineWidth=Math.max(2,4*sc);cx.beginPath();ring.forEach((r,j)=>j?cx.lineTo(r[0],r[1]):cx.moveTo(r[0],r[1]));cx.closePath();cx.stroke();
   if(age<0.7){cx.globalAlpha=(0.7-age)/0.3*0.5;cx.fillStyle=hitc;cx.beginPath();cx.arc(p1[0],p1[1],Math.max(8,22*sc),0,7);cx.fill();}
   const up=proj([T.pos.x,T.pos.y,zT+opH(T)+0.5+q*1.4],B),txt=f.out?T2('VY\u0158AZEN','INCAPACITATED'):(f.dmg>0?'\u2212'+f.dmg:T2('bez zran\u011bn\u00ed','no damage'));cx.globalAlpha=Math.max(0,Math.min(1,(1.9-age)/0.6));cx.font='700 '+Math.round(22*sc)+'px Barlow Condensed, Arial Narrow, sans-serif';cx.textAlign='center';cx.lineWidth=Math.max(3,5*sc);cx.strokeStyle='rgba(0,0,0,.85)';cx.strokeText(txt,up[0],up[1]);cx.fillStyle=hitc;cx.fillText(txt,up[0],up[1]);}}
 cx.restore();}catch(e){try{cx.restore();}catch(x){}rep('ui-109 paint',e);}};
})();
