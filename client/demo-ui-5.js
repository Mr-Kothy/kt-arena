
const pfGhostRaw=pfGhost;
pfGhost=function(S_,geo_,id,nav,W_,q){const g=pfGhostRaw(S_,geo_,id,nav,W_,q);
if(g&&g.ok&&g.plan&&g.plan.steps.length===2&&g.plan.steps[0].kind==='reposition'){const p1=g.plan.steps[0].path,d=pfCost(p1[p1.length-1],g.plan.steps[1].path);
if(d<=2){const pl=pfPlan(S_,geo_,id,p1);if(pl.ok)return{ok:true,clipped:true,plan:pl,path:p1,end:[pl.end[0],pl.end[1]],pointer:g.pointer};}}
return g;};
let clickDown=null;
cv.addEventListener('pointerdown',e=>{clickDown=[e.clientX,e.clientY];});
cv.addEventListener('pointerup',e=>{if(!clickDown||Math.abs(e.clientX-clickDown[0])+Math.abs(e.clientY-clickDown[1])>6)return;clickDown=null;
if(mode!=='game'||PG||!S||S.phase!=='firefight'||!S.current||S.fight||S.react||S.blazePend||S.rally||pend||smokeMode||nodeMode||mdrag)return;
const q=ground(e);for(const o of Object.values(S.operatives))if(!o.removed&&o.placed!==false&&Math.hypot(q[0]-o.pos.x,q[1]-o.pos.y)<=o.baseMm/2/25.4+0.45)return;
const o=S.operatives[S.current];if(!o||o.removed||!startMove(o))return;const m=mdrag;mdrag=null;
const g=pfGhostRaw(S,geo,o.id,m.nav,m.W,[q[0],q[1]]);
if(g.ok&&g.plan&&!g.clipped)execPlan(g.plan);else{msg=loc('err.prefix',{m:g.reason?locErr(g.reason):loc('err.cantThere')});render();}});
(function(){
const st=document.createElement('style');
st.textContent='#wPanel.center{top:50%!important;left:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%);width:min(480px,92vw);max-height:86vh;z-index:30;box-shadow:0 0 0 100vmax rgba(0,0,0,.5),0 10px 40px rgba(0,0,0,.65)}'
+'#wPanel.center .wh{cursor:default}#wPanel,#top,#logo b,.chip{transition:border-color .3s,color .3s}';
document.head.appendChild(st);
const mix=c=>{const n=parseInt(c.slice(1),16),m=v=>Math.round(v+(255-v)*0.35);return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(m).map(v=>v.toString(16).padStart(2,'0')).join('');};
const decisionNow=()=>{if(PG)return PG.step!=='objectives';if(!S||mode!=='game')return false;if(S.react||S.blazePend||S.rally)return true;return S.phase==='deploy'&&!!S.deploy&&S.deploy.step==='zone';};
function theme(){try{const b=document.querySelector('#panel .banner');let c=b&&b.style.getPropertyValue('--c');
if((!c||c==='#888')&&S&&!PG&&mode==='game'){try{c=(OWN[ownerNow()]||{}).c;}catch(e){}}
if(!c||c.length!==7||c[0]!=='#')c='#f47d44';const r=document.documentElement.style;r.setProperty('--acc',c);r.setProperty('--acc2',mix(c));
const w=document.getElementById('wPanel');if(w){const d=decisionNow();w.classList.toggle('center',d);if(d)w.classList.remove('min');}}catch(e){}}
const _ch=chips;chips=function(){_ch();setTimeout(theme,0);};
})();
