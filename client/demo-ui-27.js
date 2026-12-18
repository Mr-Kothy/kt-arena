
{
const st=document.createElement('style');
st.textContent='body.flip .cpchip{flex-direction:row-reverse}body.flip .cpval{flex-direction:row-reverse}#tgL.on,#tgR.on{animation-duration:6.8s!important}@keyframes tgp{0%,100%{filter:brightness(.7)}50%{filter:brightness(1.2)}}'
+'.cardwin{overflow:visible!important}.cardwin>.card{max-height:72vh;overflow:auto}'
+'#cardL{left:0!important;border-left:0}#cardR{right:0!important;border-right:0}#cardL.show.fold{transform:translateX(-100%)}#cardR.show.fold{transform:translateX(100%)}'
+'.ctab{position:absolute;bottom:10px;width:30px;padding:12px 0;writing-mode:vertical-rl;text-orientation:mixed;clip-path:none;background:rgba(18,20,23,.94);letter-spacing:.14em;font-size:14px;line-height:1;z-index:3}'
+'#cardL .ctab{right:-30px;border-left:0;border-right:3px solid var(--acc)}#cardR .ctab{left:-30px;border-right:0;border-left:3px solid var(--acc)}';
document.head.appendChild(st);
const tgL=document.getElementById('tgL'),tgR=document.getElementById('tgR');
const BLUE='rgba(70,140,230,.6)',ORANGE='rgba(245,130,55,.6)';
let flip=false;
function flipNow(){try{const B=basis(),a=proj([3,11,0],B),b=proj([27,11,0],B);return a[0]>b[0];}catch(e){return false;}}
function whoNow(){if(!S||!S.cp||S.phase==='ended')return null;return S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;}
function syncSides(){document.body.classList.toggle('flip',flip);if(!tgL||!tgR)return;tgL.className='';tgR.className='';tgL.style.background='';tgR.style.background='';
if(mode!=='game'||PG||!S||!S.cp)return;const who=whoNow();if(!who)return;const as=(S.deploy&&S.deploy.assign)||{},ps=Object.keys(S.cp);const bs=as[who]||(who===ps[0]?'left':'right');
const onLeft=(bs==='left')!==flip,col=onLeft?ORANGE:BLUE,el2=onLeft?tgL:tgR;el2.className='on';el2.style.background='linear-gradient('+(onLeft?'90deg':'270deg')+','+col+','+col.replace('.6)','0)')+')';}
function fitGlow(){const ch=document.querySelector('.cpchip'),tp=document.getElementById('top');if(!ch||!tp||!tgL)return;const a=ch.getBoundingClientRect(),b=tp.getBoundingClientRect();for(const g of[tgL,tgR]){g.style.top=(a.top-b.top)+'px';g.style.height=a.height+'px';}}
function tpToPopup(){const c=el('chips');if(!c||mode!=='game'||PG||!S||!S.cp)return;const w=c.querySelector('.cpwrap');const f=c.children[0];if(f&&f!==w&&f.classList.contains('chip'))c.removeChild(f);
const pop=c.querySelector('.cppop');if(!pop)return;const ph=pop.querySelector('.cpph');
if(ph){let t=S.phase==='deploy'?loc('chip.deploy')+' · '+(S.deploy.step==='zone'?T2('výběr zóny','zone choice'):S.deploy.step==='equip'?T2('vybavení','equipment'):T2('operativci','operatives')):S.phase==='strategy'?loc('chip.strategy'):S.phase==='firefight'?loc('chip.firefight'):loc('chip.ended');ph.textContent=t;}
if(S.phase!=='deploy'&&S.tp!==undefined){const rw=E('div','cprow');rw.appendChild(E('div','cplab','Turning Point'));const v=E('div','cpval');v.appendChild(E('b','',S.tp+'/'+S.maxTp));rw.appendChild(v);pop.insertBefore(rw,ph?ph.nextSibling:pop.firstChild);}}
const _c27=chips;chips=function(){_c27();try{tpToPopup();flip=flipNow();syncSides();fitGlow();}catch(e){}};
window.addEventListener('resize',()=>{try{fitGlow();}catch(e){}});
function decorate(id,key){const host=document.getElementById(id);if(!host)return;const showing=host.classList.contains('show'),cur=key==='L'?selOp:selFoe;
if(cur!==decorate.last[key]){decorate.last[key]=cur;decorate.fold[key]=false;}host.classList.toggle('fold',!!(showing&&decorate.fold[key]));
if(showing){const t=document.createElement('button');t.className='ctab';t.textContent=key==='L'?T2('OPERATIVEC','OPERATIVE'):T2('CÍL','TARGET');t.onclick=()=>{decorate.fold[key]=!decorate.fold[key];host.classList.toggle('fold',decorate.fold[key]);};host.appendChild(t);}}
decorate.last={L:null,R:null};decorate.fold={L:false,R:false};
const _rc27=renderCards;renderCards=function(){_rc27();try{decorate('cardL','L');decorate('cardR','R');}catch(e){}};
const _del27=drawEqLabels;drawEqLabels=function(B){if(!S||!S.eq)return _del27(B);const e=S.eq,m=e.markers,sm=e.smokes,t=e.terrain;e.markers=[];e.smokes=[];e.terrain=[];try{_del27(B);}finally{e.markers=m;e.smokes=sm;e.terrain=t;}};
let eqH=null;
cv.addEventListener('pointermove',e=>{if(e.buttons||mode!=='game'||PG||!S||!S.eq){if(eqH){eqH=null;dirty=true;}return;}
const q=ground(e);let best=null,bd=1e9;
for(const m of S.eq.markers){const d=Math.hypot(q[0]-m.x,q[1]-m.y);if(d<0.7&&d<bd){bd=d;best={x:m.x,y:m.y,t:loc('eqi.'+m.type),c:(OWN[m.owner]||{}).c};}}
for(const m of S.eq.smokes){const d=Math.hypot(q[0]-m.x,q[1]-m.y);if(d<1.1&&d<bd){bd=d;best={x:m.x,y:m.y,t:'smoke'+(m.left!==null&&m.left!==undefined?' '+m.left:''),c:'#ddd'};}}
for(const t of S.eq.terrain){if(ptPoly(q,t.poly)<0.25){const c=t.poly.reduce((a,p)=>[a[0]+p[0]/t.poly.length,a[1]+p[1]/t.poly.length],[0,0]);best={x:c[0],y:c[1],t:loc('eqi.'+t.featureType),c:(OWN[t.owner]||{}).c};}}
const k=best?best.t+'|'+best.x+'|'+best.y:null;if((eqH?eqH.k:null)!==k){eqH=best?{...best,k}:null;dirty=true;}});
cv.addEventListener('pointerleave',()=>{if(eqH){eqH=null;dirty=true;}});
const _pt27=paint;paint=function(now){_pt27(now);try{const f=flipNow();if(f!==flip){flip=f;syncSides();}}catch(e){}
if(!eqH||mode!=='game'||PG||!S||!S.operatives||(typeof bgClean==='function'&&bgClean()))return;
const B=basis(),p=proj([eqH.x,eqH.y,0.9],B),sc=cv.width/(innerWidth||cv.width),f=Math.max(10,Math.round(15*sc));
cx.save();cx.font='600 '+f+'px Barlow Condensed, DIN Condensed, Arial Narrow, sans-serif';cx.textAlign='center';cx.globalAlpha=1;
const w=cx.measureText(eqH.t).width+10*sc,hh=f+6*sc,x0=p[0]-w/2,y0=p[1]-f-1*sc;cx.fillStyle='rgba(10,12,14,.9)';cx.fillRect(x0,y0,w,hh);cx.strokeStyle=eqH.c||'#fff';cx.lineWidth=Math.max(1,2*sc);cx.strokeRect(x0,y0,w,hh);cx.fillStyle='#fff';cx.fillText(eqH.t,p[0],p[1]+3*sc);cx.restore();};
window.__ui27={syncSides,flipNow,decorate,setEq:v=>{eqH=v;}};
}
