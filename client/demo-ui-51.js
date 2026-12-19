let KT_WANT=null; // floor the player picked as the end of a move ({piece,level}) or null
// Orientation fix: large ruin C was shown about 3 degrees off (wall angle measured from the OBJ is -0.5, the old default was 2.5).
try{if(MAP&&MAP.C&&MAP.C.y===2.5){MAP.C.y=-0.5;saveMap();omCache.clear();dirty=true;}}catch(e){}
// Walkable buildings (default; add ?walk=0 to the address to switch off). Moves and deployments then use the floors of strongholds and large/small ruins
// (engine: createWalkGeo) and the move ghost finds its path over floors and through doors (createWalkNav).
// Visibility between operatives is a 3D line of sight through the pieces (needs content/kt3/killzones/volkus-vis.js, built by tools/build-demo.mjs); ?vis=2d switches it off.
{
const on=()=>{try{return new URLSearchParams(location.search).get('walk')!=='0';}catch(e){return true;}};
const vo=()=>{try{return new URLSearchParams(location.search).get('vis')!=='2d'&&typeof VOLKUS_VIS!=='undefined'&&!!VOLKUS_VIS;}catch(e){return false;}};
const wrap=()=>{if(!on()||typeof WALKENG==='undefined'||typeof VOLKUS_WALK==='undefined')return;
const ex=(S&&S.eq&&S.eq.terrain)||[],t=[...TERRAIN,...ex];geo=WALKENG.createWalkGeo(t,{board:BOARD,escape:gameKind==='joint'&&JM===3?{owner:'A'}:undefined},VOLKUS_WALK,LAYOUT,vo()?VOLKUS_VIS:null);};
const _rb=rebuild,_sg=syncGeo,_pw=pfWorld,_pn=pfNav;
rebuild=function(){_rb();wrap();};
syncGeo=function(){const b=geo;_sg();if(geo!==b)wrap();};
pfWorld=function(S0,g,id,o){const W=_pw(S0,g,id,o);if(g&&g.walk)W.walkId=id;return W;};
pfNav=function(W,cap){if(!W.walkId||!geo.walk||typeof WALKENG==='undefined')return _pn(W,cap);const a=S.operatives[W.walkId];
const nav=WALKENG.createWalkNav(geo.walk,geo.places,W,a.baseMm,a.heightMm||0,geo.startFloor(a),cap===undefined?14:cap),q0=nav.query;nav.query=(q)=>q0(q,KT_WANT);return nav;};
wrap();
window.__ktWalk=on();window.__ktVis=vo();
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
// Floors: click the floor of a building to move there; operatives and the move preview are drawn at the height of their floor.
{
const K=()=>(typeof WALKENG==='undefined'?null:WALKENG);
LIFTFN=o=>{const w=geo&&geo.walk;if(!w||!o.lv)return 0;const p=w.pieces[o.lv.piece],L=p&&p.levels[o.lv.level];return L?L.yCm/2.54:0;};
const unprojZ=(sx,sy,B,z)=>{const d=[0,1,2].map(i=>B.f[i]+(sx-W/2)/FOC*B.r[i]-(sy-H/2)/FOC*B.u[i]);const t=(z-B.eye[2])/d[2];return[B.eye[0]+t*d[0],B.eye[1]+t*d[1]];};
const _un=unproj;
unproj=function(sx,sy,B){const r0=_un(sx,sy,B);KT_WANT=null;
try{const k=K();if(k&&geo.walk&&geo.setWant&&mode==='game'&&!PG&&S&&S.phase==='firefight'&&S.current&&S.operatives[S.current]){const o=S.operatives[S.current],Ls=[];
for(const pl of geo.places)geo.walk.pieces[pl.id].levels.forEach((L,i)=>{if(L.yCm>=1.5)Ls.push({piece:pl.id,level:i,z:L.yCm/2.54});});
Ls.sort((a,b)=>b.z-a.z);
for(const L of Ls){const q=unprojZ(sx,sy,B,L.z);if(k.standOptions(geo.walk,geo.places,q[0],q[1],o.baseMm,o.heightMm||0).options.some(z=>z.piece===L.piece&&z.level===L.level)){KT_WANT={piece:L.piece,level:L.level};geo.setWant(KT_WANT);return q;}}}
if(geo.setWant)geo.setWant(null);}catch(e){}
return r0;};
const _dom=drawOpModel;
drawOpModel=function(o,x,y,r,c,dim,B){const z=opLift(o);if(!z)return _dom.apply(this,arguments);const _p=proj;proj=function(P,Bb){return _p([P[0],P[1],P[2]+z],Bb);};try{return _dom.apply(this,arguments);}finally{proj=_p;}};
}
// Move preview: the path is drawn at the height of the floors it runs on; climbs over low walls (up arrow, wall height and cost) and doors (+1" each) are marked, with a summary line each.
{
const cache=new WeakMap();
const trace=(o,g)=>{let t=cache.get(g);if(t)return t;t={ev:[],samples:[]};cache.set(g,t);const W=geo.walk,Pl=geo.places,K=typeof WALKENG==='undefined'?null:WALKENG;if(!W||!K||!K.obstacleHeight||!K.inDoor||!g.plan)return t;
let from=[o.pos.x,o.pos.y],cur=null,opt=geo.startFloor(o),door=K.inDoor(W,Pl,from[0],from[1],opt),k=0;
const flush=()=>{if(cur){t.ev.push({t:'climb',x:cur.sx/cur.n,y:cur.sy/cur.n,h:cur.h});cur=null;}};
t.samples.push({x:from[0],y:from[1],z:(opt.yCm||0)/2.54});
for(const st of g.plan.steps)for(const q of st.path){const L=Math.hypot(q[0]-from[0],q[1]-from[1]),n=Math.max(1,Math.ceil(L/0.04));
for(let i=1;i<=n;i++,k++){const x=from[0]+(q[0]-from[0])*i/n,y=from[1]+(q[1]-from[1])*i/n,h=K.obstacleHeight(W,Pl,x,y);
if(h>0){if(!cur)cur={sx:0,sy:0,n:0,h:0};cur.sx+=x;cur.sy+=y;cur.n++;cur.h=Math.max(cur.h,h);}else{flush();
if(k%3===0){const os=K.standOptions(W,Pl,x,y,o.baseMm,o.heightMm||0).options;
if(os.length){opt=os.find(z=>z.piece===opt.piece&&z.level===opt.level)||os.find(z=>K.canStep(W,opt,z))||os[0];const d=K.inDoor(W,Pl,x,y,opt);if(d&&!door)t.ev.push({t:'door',x,y});door=d;t.samples.push({x,y,z:(opt.yCm||0)/2.54});}}}}from=q;}
flush();return t;};
const liftAt=(sm,x,y)=>{let bd=2.25,z=0;for(const s of sm){const d=(s.x-x)*(s.x-x)+(s.y-y)*(s.y-y);if(d<bd){bd=d;z=s.z;}}return z;};
const arrow=(q,col)=>{cx.beginPath();cx.moveTo(q[0],q[1]-30);cx.lineTo(q[0]+11,q[1]-14);cx.lineTo(q[0]+4,q[1]-14);cx.lineTo(q[0]+4,q[1]-2);cx.lineTo(q[0]-4,q[1]-2);cx.lineTo(q[0]-4,q[1]-14);cx.lineTo(q[0]-11,q[1]-14);cx.closePath();cx.fillStyle=col;cx.fill();cx.lineWidth=2;cx.strokeStyle='#000';cx.stroke();};
const doorIcon=(q,col)=>{cx.fillStyle=col;cx.fillRect(q[0]-8,q[1]-26,16,24);cx.lineWidth=2;cx.strokeStyle='#000';cx.strokeRect(q[0]-8,q[1]-26,16,24);cx.fillStyle='#000';cx.beginPath();cx.arc(q[0]+4,q[1]-14,2,0,7);cx.fill();};
const txt=(t,x,y,col)=>{cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y);};
const _dm=drawMove;
drawMove=function(B){const m=mdrag,g=m&&m.ghost,o=g&&g.ok&&g.plan&&S.operatives[m.id];if(!o){_dm(B);return;}
let T;try{T=trace(o,g);}catch(e){T={ev:[],samples:[]};}
const _p=proj;if(T.samples.some(s=>s.z>0.01))proj=function(P,Bb){const z=liftAt(T.samples,P[0],P[1]);return _p(z?[P[0],P[1],P[2]+z]:P,Bb);};
try{_dm(B);if(!T.ev.length)return;
let ct=0,cn=0,dn=0;cx.save();cx.textAlign='center';cx.font='bold 13px sans-serif';
for(const v of T.ev){const q=proj([v.x,v.y,0.35],B);
if(v.t==='climb'){const c=WALKENG.vaultCost(v.h);ct+=c;cn++;arrow(q,'#ffd24a');txt('↑ '+(v.h/25.4).toFixed(1)+'″ · +'+c+'″',q[0],q[1]-36,'#ffd24a');}
else{dn++;doorIcon(q,'#7fd1ff');txt('+1″',q[0],q[1]-32,'#7fd1ff');}}
const e=proj([g.end[0],g.end[1],0.9],B);let ly=e[1]+16;
if(cn){txt('↑ '+T2('přelezení překážky','climbing over')+' ×'+cn+' · +'+ct+'″',e[0],ly,'#ffd24a');ly+=16;}
if(dn)txt(T2('průchod dveřmi','through doors')+' ×'+dn+' · +'+dn+'″',e[0],ly,'#7fd1ff');
cx.restore();}catch(err){}finally{proj=_p;}};
}
