// Orientation fix: large ruin C was shown about 3 degrees off (wall angle measured from the OBJ is -0.5, the old default was 2.5).
try{if(MAP&&MAP.C&&MAP.C.y===2.5){MAP.C.y=-0.5;saveMap();omCache.clear();dirty=true;}}catch(e){}
// Walkable buildings (opt-in: add ?walk=1 to the address). Moves and deployments then use the floors of strongholds and large/small ruins
// (engine: createWalkGeo) and the move ghost finds its path over floors and through doors (createWalkNav).
{
const on=()=>{try{return new URLSearchParams(location.search).get('walk')==='1';}catch(e){return false;}};
const wrap=()=>{if(!on()||typeof WALKENG==='undefined'||typeof VOLKUS_WALK==='undefined')return;
const ex=(S&&S.eq&&S.eq.terrain)||[],t=[...TERRAIN,...ex];geo=WALKENG.createWalkGeo(t,{board:BOARD,escape:gameKind==='joint'&&JM===3?{owner:'A'}:undefined},VOLKUS_WALK,LAYOUT);};
const _rb=rebuild,_sg=syncGeo,_pw=pfWorld,_pn=pfNav;
rebuild=function(){_rb();wrap();};
syncGeo=function(){const b=geo;_sg();if(geo!==b)wrap();};
pfWorld=function(S0,g,id,o){const W=_pw(S0,g,id,o);if(g&&g.walk)W.walkId=id;return W;};
pfNav=function(W,cap){if(!W.walkId||!geo.walk||typeof WALKENG==='undefined')return _pn(W,cap);const a=S.operatives[W.walkId];
return WALKENG.createWalkNav(geo.walk,geo.places,W,a.baseMm,a.heightMm||0,geo.startFloor(a),cap===undefined?14:cap);};
wrap();
window.__ktWalk=on();
}
// Choosing an order for an operative from the panel activates it (already the case) and the camera flies to it.
{
let camAnim=0;
const camTo=(x,y)=>{const f=[CAM.T[0],CAM.T[1]],t0=performance.now(),D=450;if(camAnim)cancelAnimationFrame(camAnim);
const step=(now)=>{const k=Math.min(1,(now-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;CAM.T[0]=f[0]+(x-f[0])*e;CAM.T[1]=f[1]+(y-f[1])*e;dirty=true;if(k<1)camAnim=requestAnimationFrame(step);else camAnim=0;};
camAnim=requestAnimationFrame(step);};
const _da=doApply;
doApply=function(a,k){const r=_da.apply(this,arguments);try{if(a&&a.type==='activate'&&S&&S.operatives&&S.operatives[a.operativeId]){const o=S.operatives[a.operativeId];if(o.pos)camTo(o.pos.x,o.pos.y);}}catch(e){}return r;};
}
// End activation: one button at the top centre of the screen instead of the panel.
{
const st=document.createElement('style');
st.textContent='#endAct{position:fixed;top:78px;left:50%;transform:translateX(-50%);z-index:36;width:auto!important;padding:9px 26px;font-family:var(--hd);font-size:17px;letter-spacing:.09em;text-transform:uppercase;background:var(--acc,#f47d44);color:#101214;border:0;cursor:pointer;box-shadow:0 6px 22px rgba(0,0,0,.6)}#endAct:hover{filter:brightness(1.12)}body.mob #endAct{top:64px;padding:7px 16px;font-size:14px}';
document.head.appendChild(st);
const sync=()=>{let b=document.getElementById('endAct');
const a=(mode==='game'&&!PG&&S&&S.phase==='firefight'&&S.current&&!S.fight&&!S.react&&!pend)?legalActions(S,geo).find(x=>x.type==='endActivation'):null;
if(!a){if(b)b.style.display='none';return;}
if(!b){b=document.createElement('button');b.id='endAct';document.body.appendChild(b);}
const t=loc('btn.endActivation');b.textContent=t;b._a=a;b.onclick=()=>doApply(b._a);b.style.display='block';
const P=el('panel');if(P)for(const x of P.querySelectorAll('button'))if(x!==b&&x.textContent===t)x.remove();};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{sync();}catch(e){}return r;};
}
// Climbing over low walls: the move preview marks every crossing with an up arrow (wall height and cost) and adds a line with the number of climbs.
{
const vaults=(o,plan)=>{const W=geo.walk,Pl=geo.places;if(!W||typeof WALKENG==='undefined'||!WALKENG.obstacleHeight)return[];const out=[];let from=[o.pos.x,o.pos.y],cur=null;
const flush=()=>{if(cur){out.push({x:cur.sx/cur.n,y:cur.sy/cur.n,h:cur.h});cur=null;}};
for(const st of plan.steps)for(const q of st.path){const L=Math.hypot(q[0]-from[0],q[1]-from[1]),n=Math.max(1,Math.ceil(L/0.04));
for(let i=1;i<=n;i++){const x=from[0]+(q[0]-from[0])*i/n,y=from[1]+(q[1]-from[1])*i/n,h=WALKENG.obstacleHeight(W,Pl,x,y);
if(h>0){if(!cur)cur={sx:0,sy:0,n:0,h:0};cur.sx+=x;cur.sy+=y;cur.n++;cur.h=Math.max(cur.h,h);}else flush();}from=q;}
flush();return out;};
const _dm=drawMove;
drawMove=function(B){_dm(B);try{const m=mdrag;if(!m||!m.ghost||!m.ghost.ok||!m.ghost.plan)return;const o=S.operatives[m.id];if(!o)return;const vs=vaults(o,m.ghost.plan);if(!vs.length)return;
let tot=0;cx.save();cx.textAlign='center';cx.font='bold 13px sans-serif';
for(const v of vs){const c=WALKENG.vaultCost(v.h);tot+=c;const q=proj([v.x,v.y,0.35],B),t='↑ '+(v.h/25.4).toFixed(1)+'″ · +'+c+'″';
cx.beginPath();cx.moveTo(q[0],q[1]-30);cx.lineTo(q[0]+11,q[1]-14);cx.lineTo(q[0]+4,q[1]-14);cx.lineTo(q[0]+4,q[1]-2);cx.lineTo(q[0]-4,q[1]-2);cx.lineTo(q[0]-4,q[1]-14);cx.lineTo(q[0]-11,q[1]-14);cx.closePath();cx.fillStyle='#ffd24a';cx.fill();cx.lineWidth=2;cx.strokeStyle='#000';cx.stroke();
cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]-36);cx.fillStyle='#ffd24a';cx.fillText(t,q[0],q[1]-36);}
const e=proj([m.ghost.end[0],m.ghost.end[1],0.9],B),s='↑ '+T2('přelezení překážky','climbing over')+' ×'+vs.length+' · +'+tot+'″';
cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(s,e[0],e[1]+16);cx.fillStyle='#ffd24a';cx.fillText(s,e[0],e[1]+16);cx.restore();}catch(err){}};
}
