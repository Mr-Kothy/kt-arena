
{
const st=document.createElement('style');
st.textContent='.opgrid{grid-template-columns:1fr!important}#panel .opgrid button.opb.pl{opacity:.55;height:34px;font-size:14px!important;border-left-color:var(--line)}#panel .opgrid button.opb.pl:hover{opacity:.9}'
+'.cpwrap{position:absolute!important;left:50%;top:50%;transform:translate(-50%,-50%);display:block}'
+'.cpchip{font-size:26px!important;padding:5px 30px 5px 24px!important;letter-spacing:.1em;display:flex;align-items:baseline;gap:14px;border-left-width:4px}'
+'.cpchip b{font-size:30px;line-height:1;text-shadow:0 0 10px currentColor}.cpchip small{font-size:16px;color:var(--dim);letter-spacing:.2em}'
+'.cppop{left:50%!important;transform:translateX(-50%);min-width:260px}.cpph{font-family:var(--hd);font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:var(--text);margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid var(--line)}';
document.head.appendChild(st);
const ownC=p=>(OWN[p]||{}).c||'#fff';let cpOpen=false;
function topBar2(){const c=el('chips');if(!c||mode!=='game'||PG||!S||!S.operatives||!S.cp)return;c.innerHTML='';
const add=(t,cls,col)=>{const s=E('span','chip '+(cls||''),t);if(col)s.style.setProperty('--c',col);c.appendChild(s);return s;};
if(S.phase==='deploy')add(loc('chip.deploy'));else add(loc('chip.tp',{a:S.tp,b:S.maxTp}));
if(S.phase!=='ended'){const p=S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;if(p)add(loc('chip.turn',{p}),'who',ownC(p));}
const M=S.mission,J=S.joint;
if(J){const np=Object.values(S.operatives).filter(o=>o.owner==='N');add(loc('chip.npo',{a:np.filter(o=>!o.removed).length,b:np.length}));add(loc('chip.escaped',{a:J.escaped,b:J.startPlayerOps}));if(J.mission===2)add(loc('chip.sab',{a:Object.keys(J.sabotaged).length,b:J.markers.length}));}
const w=E('span','cpwrap'+(cpOpen?' open':'')),ch=E('span','chip cpchip');ch.appendChild(E('small','','CP'));
for(const p of Object.keys(S.cp)){const b=E('b','',p+' '+S.cp[p]);b.style.color=ownC(p);ch.appendChild(b);}
ch.onclick=()=>{cpOpen=!cpOpen;w.classList.toggle('open',cpOpen);};w.appendChild(ch);
const pop=E('div','cppop');const ph=S.phase==='deploy'?'chip.deploy':S.phase==='strategy'?'chip.strategy':S.phase==='firefight'?'chip.firefight':'chip.ended';pop.appendChild(E('div','cpph',loc(ph)));
const row=(lab,a,b)=>{const r=E('div','cprow');r.appendChild(E('div','cplab',lab));const v=E('div','cpval');const x=E('b','',String(a));x.style.color=ownC('A');const y=E('b','',String(b));y.style.color=ownC('B');v.appendChild(x);v.appendChild(E('i','',':'));v.appendChild(y);r.appendChild(v);const sb=E('div','cpsub');sb.appendChild(E('span','','A'));sb.appendChild(E('span','','B'));r.appendChild(sb);return r;};
if(M){pop.appendChild(row('VP',M.vp.A,M.vp.B));pop.appendChild(row('Kill grade',M.grade.A,M.grade.B));}
w.appendChild(pop);c.appendChild(w);}
const _c23=chips;chips=function(){_c23();try{topBar2();}catch(e){}};
const _uc=unitCard;unitCard=function(add,h,L){let done=false;const played=()=>{const own=S.active;if(!own)return;const ops=Object.values(S.operatives).filter(o=>o.owner===own&&!o.removed&&o.placed!==false&&!o.ready&&o.id!==S.current);if(!ops.length)return;
h(T2('Už hráli','Already played'));const row=E('div','row opgrid');for(const o of ops){const b=btn(o.name,()=>{selOp=o.id;render();},o.id===selOp?'pri':'');b.className+=' opb pl';b.dataset.opn=o.id;row.appendChild(b);}add(row);};
const has=L.some(a=>a.type==='activate');const add2=el=>{add(el);if(has&&!done&&el&&el.classList&&el.classList.contains('row')){done=true;played();}};
const r=_uc(add2,h,L);if(!done){done=true;played();}return r;};
let hv=null;const pnl=document.getElementById('panel');
if(pnl){pnl.addEventListener('mouseover',e=>{const b=e.target&&e.target.closest?e.target.closest('button.opb'):null;const id=b&&b.dataset?b.dataset.opn||null:null;if(id!==hv){hv=id;dirty=true;}});
pnl.addEventListener('mouseleave',()=>{if(hv){hv=null;dirty=true;}});pnl.addEventListener('click',()=>{hv=null;});}
const _pt23=paint;paint=function(now){_pt23(now);if(!hv||mode!=='game'||PG||!S||!S.operatives||(typeof bgClean==='function'&&bgClean()))return;
const o=S.operatives[hv];if(!o||o.removed||o.placed===false)return;const B=basis(),r=o.baseMm/2/25.4,col=(OWN[o.owner]||{}).c||'#fff';
cx.save();cx.lineCap='round';cx.strokeStyle=col;
for(const[k,w,a]of[[0.95,14,0.16],[0.65,8,0.34],[0.35,4,0.95]]){cx.globalAlpha=a;cx.lineWidth=w;cx.beginPath();for(let i=0;i<=32;i++){const t=i/32*Math.PI*2,q=proj([o.pos.x+Math.cos(t)*(r+k),o.pos.y+Math.sin(t)*(r+k),0.06],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}cx.closePath();cx.stroke();}
const p0=proj([o.pos.x,o.pos.y,opH(o)],B),p1=proj([o.pos.x,o.pos.y,opH(o)+2.2],B);cx.globalAlpha=0.9;cx.lineWidth=3;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();
cx.fillStyle=col;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p0[0]-9,p0[1]-15);cx.lineTo(p0[0]+9,p0[1]-15);cx.closePath();cx.fill();cx.restore();};
const noText=f=>{const hf=Object.prototype.hasOwnProperty.call(cx,'fillText'),pf=cx.fillText,hs=Object.prototype.hasOwnProperty.call(cx,'strokeText'),ps=cx.strokeText;cx.fillText=()=>{};cx.strokeText=()=>{};try{f();}finally{if(hf)cx.fillText=pf;else delete cx.fillText;if(hs)cx.strokeText=ps;else delete cx.strokeText;}};
const _dz=drawZones;drawZones=function(B){if(!(PG||mode!=='game'||(S&&S.phase==='deploy')))return;noText(()=>_dz(B));};
const _del=drawEqLabels;drawEqLabels=function(B){if(!S||!S.eq)return _del(B);const t=S.eq.terrain;S.eq.terrain=[];try{_del(B);}finally{S.eq.terrain=t;}};
window.__ui23={topBar2,setHv:id=>{hv=id;dirty=true;}};
}
