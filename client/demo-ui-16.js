
{
const st=document.createElement('style');
st.textContent='.ms{display:none!important}#kbuild{position:fixed;right:10px;bottom:6px;z-index:70;pointer-events:none;font-family:var(--mono);font-size:12px;color:rgba(233,229,220,.55);letter-spacing:.06em}';
document.head.appendChild(st);
const kb=document.createElement('div');kb.id='kbuild';kb.textContent='build 0.'+KT_BUILD;document.body.appendChild(kb);
let hiId=null;
const pnl=document.getElementById('panel');
if(pnl)pnl.addEventListener('click',e=>{const b=e.target&&e.target.closest?e.target.closest('button.opb'):null;if(!b||!b.dataset.opn)return;const id=b.dataset.opn;hiId=id;selOp=id;dirty=true;
if(window.__ui12&&mode==='game'&&S&&S.phase==='firefight'&&!S.current)window.__ui12.ordOpen(id);});
const _pt16=paint;paint=function(now){_pt16(now);if(!hiId||mode!=='game'||PG||!S||!S.operatives||(typeof bgClean==='function'&&bgClean()))return;
const o=S.operatives[hiId];if(!o||o.removed||o.placed===false||selOp!==hiId){if(selOp!==hiId)hiId=null;return;}
const B=basis(),r=o.baseMm/2/25.4,col=(OWN[o.owner]||{}).c||'#fff';
for(const[k,w,a]of[[0.55,7,0.25],[0.3,3,1]]){cx.save();cx.strokeStyle=col;cx.globalAlpha=a;cx.lineWidth=w;cx.beginPath();
for(let i=0;i<=32;i++){const t=i/32*Math.PI*2,q=proj([o.pos.x+Math.cos(t)*(r+k),o.pos.y+Math.sin(t)*(r+k),0.05],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}
cx.closePath();cx.stroke();cx.restore();}};
}
