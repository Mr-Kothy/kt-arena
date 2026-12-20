// TOP BAR AND SIDE PANELS (merged from the old demo-ui-22, 23, 25 and 27).
// Four blocks, in the order in which the old files ran. The two older copies of the top bar (topBar of 22 and topBar2 of 23) were removed: each of them rebuilt the whole top bar and the next one threw it away,
// only topBar3 (block 3) counts. What it holds: zone glow on the board, LOG tab, the "Already played" list and the hover highlight, the CP pop-up with VP and Kill grade, the GAME tab,
// the Ploys drawer, flipping of the sides, the OPERATIVE / TARGET card tabs and the hint above equipment.

// ---- block 1: zone glow, LOG tab (old 22) ----
{
const st=document.createElement('style');
st.textContent='#logo{display:none!important}#chips{align-items:center}#kbuild{display:none!important}#menu.show~#kbuild{display:block!important}'
+'.cpwrap{position:relative;display:inline-block}.cpchip{cursor:pointer}'
+'.cppop{display:none;position:absolute;left:0;top:calc(100% + 6px);z-index:40;min-width:230px;padding:10px 16px 12px;text-align:center;background:rgba(14,16,19,.96);border:1px solid var(--acc);border-top:3px solid var(--acc);box-shadow:0 0 22px rgba(244,125,68,.35),0 8px 24px rgba(0,0,0,.6)}'
+'.cpwrap:hover .cppop,.cpwrap.open .cppop{display:block}'
+'.cprow+.cprow{margin-top:10px;padding-top:8px;border-top:1px solid var(--line)}.cplab{font-family:var(--hd);letter-spacing:.2em;text-transform:uppercase;font-size:14px;color:var(--acc)}'
+'.cpval{display:flex;justify-content:center;align-items:baseline;gap:14px;font-family:var(--hd);font-weight:700}.cpval b{font-size:40px;line-height:1.05;text-shadow:0 0 12px currentColor}.cpval i{font-style:normal;font-size:28px;color:var(--dim)}'
+'.cpsub{display:flex;justify-content:center;gap:48px;font-family:var(--mono);font-size:11px;color:var(--dim)}'
+'#wLog{left:0!important;top:62px!important;transform:translateX(-100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);border-left:0;z-index:16}#wLog.open{transform:none}'
+'#wLog.min .wbody{display:block}#wLog .wc{display:none}#wLog .wh{cursor:default}#wLog #log{height:min(60vh,520px)}'
+'#logTab{position:absolute;right:-30px;top:10px;width:30px;padding:12px 0;writing-mode:vertical-rl;text-orientation:mixed;clip-path:none;border-left:0;border-right:3px solid var(--acc);background:rgba(18,20,23,.94);letter-spacing:.18em;font-size:15px;line-height:1}'
+'#logClose{padding:0 8px;font-size:16px;line-height:20px;clip-path:none;background:transparent;border:1px solid var(--line)}';
document.head.appendChild(st);
const wl=document.getElementById('wLog');
if(wl){wl.classList.remove('min');const hd=wl.querySelector('.wh'),tab=document.createElement('button');tab.id='logTab';tab.textContent='LOG';
const set=o=>{wl.classList.toggle('open',o);try{localStorage.setItem('kt-arena-logopen',o?'1':'0');}catch(e){}};
tab.onclick=()=>set(!wl.classList.contains('open'));wl.appendChild(tab);
if(hd){const cl=document.createElement('button');cl.id='logClose';cl.textContent='‹';cl.onclick=()=>set(false);hd.appendChild(cl);}
wl.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('.wh'))e.stopImmediatePropagation();},true);
try{if(localStorage.getItem('kt-arena-logopen')==='1')wl.classList.add('open');}catch(e){}}
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t|0,a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0];
const isL=c=>(c[0]===78&&c[1]===92&&c[2]===102)||(c[0]===70&&c[1]===84&&c[2]===94),isR=c=>(c[0]===120&&c[1]===82&&c[2]===60)||(c[0]===110&&c[1]===74&&c[2]===54);
const GL=[70,140,230],GR=[245,130,55];
const _f22=face;face=function(P,col,B){if(P.length===4&&P[0][2]===0&&P[2][2]===0&&col&&col.length===3&&(isL(col)||isR(col))){
const hl=PG||mode!=='game'||(S&&S.phase==='deploy');if(!hl){const left=isL(col),i=P[0][0],j=P[0][1],base=((i+j)&1)?[70,78,80]:[62,70,72],ZN=(S.deploy&&S.deploy.zones)||VOLKUS.dropZones,z=(left?ZN.left:ZN.right)||{x0:0,x1:6,y0:0,y1:22},xc=i+0.5,yc=j+0.5,ds=[];
if(z.x0<=0.01)ds.push(xc);if(z.x1>=29.99)ds.push(30-xc);if(z.y0<=0.01)ds.push(yc);if(z.y1>=21.99)ds.push(22-yc);const d=ds.length?Math.min(...ds):(left?xc:30-xc),a=0.62*Math.pow(Math.max(0,1-d/3.2),1.7);
return _f22(P,mixc(base,left?GL:GR,a),B);}}return _f22(P,col,B);};
window.__ui22={};
}

// ---- block 2: Already played list, hover highlight, zone labels (old 23) ----
{
const st=document.createElement('style');
st.textContent='.opgrid{grid-template-columns:1fr!important}#panel .opgrid button.opb.pl{opacity:.55;height:34px;font-size:14px!important;border-left-color:var(--line)}#panel .opgrid button.opb.pl:hover{opacity:.9}'
+'.cpwrap{position:absolute!important;left:50%;top:50%;transform:translate(-50%,-50%);display:block}'
+'.cpchip{font-size:26px!important;padding:5px 30px 5px 24px!important;letter-spacing:.1em;display:flex;align-items:baseline;gap:14px;border-left-width:4px}'
+'.cpchip b{font-size:30px;line-height:1;text-shadow:0 0 10px currentColor}.cpchip small{font-size:16px;color:var(--dim);letter-spacing:.2em}'
+'.cppop{left:50%!important;transform:translateX(-50%);min-width:260px}.cpph{font-family:var(--hd);font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:var(--text);margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid var(--line)}';
document.head.appendChild(st);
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
window.__ui23={setHv:id=>{hv=id;dirty=true;}};
}

// ---- block 3: the top bar that counts, GAME tab, Ploys drawer (old 25) ----
{
const st=document.createElement('style');
st.textContent='#top:before{display:none!important}'
+'.cpwrap{display:block}.cpchip{padding:4px 24px!important;border:1px solid var(--line)!important;border-left-width:1px!important;clip-path:none!important;background:rgba(18,20,23,.88)!important;justify-content:center;align-items:center!important;gap:18px!important}.cpchip b{font-size:36px!important}.cpchip small{font-size:15px!important}'
+'#tgL,#tgR{position:absolute;top:0;width:34%;height:78px;pointer-events:none;opacity:0;transition:opacity .4s}#tgL{left:0;background:linear-gradient(90deg,rgba(70,140,230,.6),rgba(70,140,230,0))}#tgR{right:0;background:linear-gradient(270deg,rgba(245,130,55,.6),rgba(245,130,55,0))}'
+'#tgL.on,#tgR.on{opacity:1;animation:tgp 1.7s ease-in-out infinite}@keyframes tgp{0%,100%{filter:brightness(.55)}50%{filter:brightness(1.35)}}'
+'#wPanel:not(.center){right:0!important;top:62px!important;width:330px!important;border-right:0;transition:transform .28s cubic-bezier(.2,.8,.2,1);z-index:16}#wPanel:not(.center):not(.open){transform:translateX(100%)}#wPanel.min .wbody{display:block}#wPanel .wc{display:none}#wPanel .wh{cursor:default}#wPanel.center #panTab,#wPanel.center #panClose{display:none}'
+'#panTab{position:absolute;left:-30px;top:10px;width:30px;padding:12px 0;writing-mode:vertical-rl;text-orientation:mixed;clip-path:none;border-left:3px solid var(--acc);border-right:0;background:rgba(18,20,23,.94);letter-spacing:.18em;font-size:15px;line-height:1}'
+'#panClose{padding:0 8px;font-size:16px;line-height:20px;clip-path:none;background:transparent;border:1px solid var(--line)}'
+'.cardwin{width:min(560px,46vw)!important;max-height:72vh!important}'
+'#ployDr{position:fixed;right:0;bottom:12px;width:380px;max-height:68vh;z-index:18;display:flex;flex-direction:column;background:rgba(18,20,23,.96);border:1px solid var(--line);border-right:0;border-top:3px solid var(--acc);box-shadow:0 6px 24px rgba(0,0,0,.5);transform:translateX(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}#ployDr.open{transform:none}body.menuMode #ployDr,body.menuMode #ployTab{display:none}'
+'#ployTab{position:absolute;left:-30px;bottom:10px;width:30px;padding:12px 0;writing-mode:vertical-rl;clip-path:none;border-left:3px solid var(--acc);border-right:0;background:rgba(18,20,23,.94);letter-spacing:.18em;font-size:15px;line-height:1}'
+'#ployDr .ph{display:flex;gap:6px;align-items:center;padding:6px 10px;border-bottom:1px solid var(--line);font-family:var(--hd);letter-spacing:.1em;text-transform:uppercase;color:var(--acc)}#ployDr .ph button{padding:2px 10px;font-size:14px}#ployDr .ph button.on{background:var(--acc);color:#0c0d0f}#ployDr .ph .cpn{margin-left:auto;color:var(--text)}'
+'#ployDr .pb{overflow:auto;padding:8px 10px}#ployDr h4{font-family:var(--hd);letter-spacing:.12em;text-transform:uppercase;color:var(--dim);font-size:13px;margin:8px 0 4px;border-bottom:1px solid var(--line)}'
+'.pl{border:1px solid var(--line);border-left:3px solid var(--acc);padding:5px 9px;margin:0 0 6px;background:var(--panel)}.pl.dim{opacity:.55}.pl .n{display:flex;justify-content:space-between;font-family:var(--hd);font-size:16px;letter-spacing:.05em;text-transform:uppercase}.pl .n i{font-style:normal;color:var(--acc)}.pl .d{font-size:12.5px;color:#c4cad0;line-height:1.35;margin:2px 0}.pl .s{font-size:12px;color:var(--dim)}.pl button{margin:3px 4px 0 0;padding:3px 10px;font-size:14px}';
document.head.appendChild(st);
const top=document.getElementById('top');let tgL=null,tgR=null;
if(top){tgL=document.createElement('div');tgL.id='tgL';tgR=document.createElement('div');tgR.id='tgR';top.insertBefore(tgR,top.firstChild);top.insertBefore(tgL,top.firstChild);}
const ownC=p=>(OWN[p]||{}).c||'#fff';let cpOpen=false;
const sides=()=>{const as=(S.deploy&&S.deploy.assign)||{},ps=Object.keys(S.cp);let l=ps.find(p=>as[p]==='left');if(!l)l=ps[0];let r=ps.find(p=>p!==l);if(!r)r=l;return{l,r,as};};
function topBar3(){const c=el('chips');if(!c||mode!=='game'||PG||!S||!S.operatives||!S.cp){if(tgL){tgL.className='';tgR.className='';}return;}c.innerHTML='';
const add=(t,cls)=>{const s=E('span','chip '+(cls||''),t);c.appendChild(s);return s;};
const{l,r,as}=sides();
add(S.phase==='deploy'?loc('chip.deploy'):loc('chip.tp',{a:S.tp,b:S.maxTp}));
const M=S.mission,J=S.joint;
if(J){const np=Object.values(S.operatives).filter(o=>o.owner==='N');add(loc('chip.npo',{a:np.filter(o=>!o.removed).length,b:np.length}));add(loc('chip.escaped',{a:J.escaped,b:J.startPlayerOps}));if(J.mission===2)add(loc('chip.sab',{a:Object.keys(J.sabotaged).length,b:J.markers.length}));}
const w=E('span','cpwrap'+(cpOpen?' open':'')),ch=E('span','chip cpchip');
const bl=E('b','',String(S.cp[l]));bl.style.color=ownC(l);const br=E('b','',String(S.cp[r]));br.style.color=ownC(r);ch.appendChild(bl);ch.appendChild(E('small','','CP'));ch.appendChild(br);
ch.onclick=()=>{cpOpen=!cpOpen;w.classList.toggle('open',cpOpen);};w.appendChild(ch);
const pop=E('div','cppop');const ph=S.phase==='deploy'?'chip.deploy':S.phase==='strategy'?'chip.strategy':S.phase==='firefight'?'chip.firefight':'chip.ended';pop.appendChild(E('div','cpph',loc(ph)));
const row=(lab,a,b)=>{const rw=E('div','cprow');rw.appendChild(E('div','cplab',lab));const v=E('div','cpval');const x=E('b','',String(a));x.style.color=ownC(l);const y=E('b','',String(b));y.style.color=ownC(r);v.appendChild(x);v.appendChild(E('i','',':'));v.appendChild(y);rw.appendChild(v);return rw;};
if(M){pop.appendChild(row('VP',M.vp[l],M.vp[r]));pop.appendChild(row('Kill grade',M.grade[l],M.grade[r]));}
w.appendChild(pop);c.appendChild(w);
if(tgL){const who=S.phase==='ended'?null:S.phase==='deploy'?(S.deploy.step==='zone'?S.initiative:S.deploy.cur):S.phase==='strategy'?S.turn:S.active;
const side=who?(as[who]||(who===l?'left':'right')):null;tgL.className=side==='left'?'on':'';tgR.className=side==='right'?'on':'';}}
const _c25=chips;chips=function(){_c25();try{topBar3();}catch(e){}try{ployRefresh();}catch(e){}};
const wp=document.getElementById('wPanel');
if(wp){wp.classList.remove('min');let o=true;try{o=localStorage.getItem('kt-arena-panopen')!=='0';}catch(e){}if(o)wp.classList.add('open');
const hd=wp.querySelector('.wh'),tab=document.createElement('button');tab.id='panTab';tab.textContent=T2('PRŮBĚH','GAME');
const set=v=>{wp.classList.toggle('open',v);try{localStorage.setItem('kt-arena-panopen',v?'1':'0');}catch(e){}};
tab.onclick=()=>set(!wp.classList.contains('open'));wp.appendChild(tab);
if(hd){const cl=document.createElement('button');cl.id='panClose';cl.textContent='›';cl.onclick=()=>set(false);hd.appendChild(cl);}
wp.addEventListener('pointerdown',e=>{if(!wp.classList.contains('center')&&e.target&&e.target.closest&&e.target.closest('.wh'))e.stopImmediatePropagation();},true);}
const dr=document.createElement('div');dr.id='ployDr';const dph=E('div','ph'),dpb=E('div','pb');dr.appendChild(dph);dr.appendChild(dpb);document.body.appendChild(dr);
const ptab=document.createElement('button');ptab.id='ployTab';ptab.textContent='PLOYS';dr.appendChild(ptab);
let pv=null,dOpen=false;try{dOpen=localStorage.getItem('kt-arena-ployopen')==='1';}catch(e){}if(dOpen)dr.classList.add('open');
ptab.onclick=()=>{dOpen=!dr.classList.contains('open');dr.classList.toggle('open',dOpen);try{localStorage.setItem('kt-arena-ployopen',dOpen?'1':'0');}catch(e){}if(dOpen)ployRefresh();};
const nm2=id=>{try{const v=loc('ploy.'+id);return v&&v!=='ploy.'+id?v:id;}catch(e){return id;}};
const ds2=id=>{try{const v=loc('ploy.'+id+'.d');return v&&v!=='ploy.'+id+'.d'?v:'';}catch(e){return'';}};
function ployRefresh(){if(!dr.classList.contains('open'))return;dph.innerHTML='';dpb.innerHTML='';
if(mode!=='game'||PG||!S||!S.cp||!S.gam){dpb.appendChild(E('div','hint',T2('Ploys budou dostupné po začátku hry.','Ploys become available once the game starts.')));return;}
const ps=Object.keys(S.cp).filter(p=>(S.teams||{})[p]&&TEAMDEFS[S.teams[p]]),cur=(typeof ownerNow==='function'?ownerNow():null)||ps[0];const p=pv&&ps.includes(pv)?pv:(ps.includes(cur)?cur:ps[0]);if(!p)return;
const sw=E('div','sw');for(const q of ps){const b=btn(q,()=>{pv=q;ployRefresh();},'');b.dataset.n=teamName(q);b.classList.toggle('on',q===p);b.style.borderLeftColor=ownC(q);sw.appendChild(b);}
dph.appendChild(E('span',''));dph.appendChild(sw);dph.appendChild(E('span','cpn','CP '+S.cp[p]));
const team=S.teams[p],T=TEAMDEFS[team],L=legalActions(S,geo),used=(S.gam.used[p]||[]);
const sect=(title,ids,strat,cls)=>{const sec=E('div','psec '+(cls||''));dpb.appendChild(sec);sec.appendChild(E('h4','',title));const row=E('div','pcs');sec.appendChild(row);for(const id of ids){const cost=strat?((PLOY_DEFS[id]||{}).cost??1):(()=>{try{return ffCost(S,p,id);}catch(e){return 1;}})();
const acts=L.filter(a=>a.player===p&&((strat&&a.type==='useGambit'&&a.gambit===id)||(!strat&&a.type==='ploy'&&a.ploy===id)));
const isUsed=used.includes(id),todo=!strat&&typeof FF_PLOYS!=='undefined'&&FF_PLOYS[id]&&FF_PLOYS[id].todo;
const card=E('div','pl'+((!acts.length&&(isUsed||todo))?' dim':''));const n=E('div','n');n.appendChild(E('span','',nm2(id)));n.appendChild(E('i','',(strat&&cost===0)?'AUTO':cost+' CP'));card.appendChild(n);if(strat&&PLOY_DEFS[id]&&PLOY_DEFS[id].faction)card.classList.add('fac');if(acts.length)card.classList.add('use');
let cs0='';try{cs0=(LOCA.cs||{})['ploy.'+id+'.d']||ds2(id)||TIPS_G(id);const en0=(LOCA.en||{})['ploy.'+id+'.d']||cs0;window.__ui12.TIPS['pl:'+id]={cs:cs0,en:en0};card.dataset.tip='pl:'+id;card.dataset.t=nm2(id);}catch(e){}
card.appendChild(E('div','d',cs0));
let status='';
if(acts.length){for(const a of acts){const b=btn(acts.length>1?(a.orator&&S.operatives[a.orator]?S.operatives[a.orator].name:(a.use||a.replace||T2('Použít','Use'))):T2('Použít','Use'),()=>doApply(a),'pri');card.appendChild(b);}}
else if(isUsed)status=loc('ploy.r.used');else if(todo)status=loc('ploy.r.todo');else if(S.cp[p]<cost)status=loc('ploy.r.cp');
else if(strat)status=S.phase==='strategy'?(S.turn===p?T2('teď nelze použít','not usable right now'):T2('čeká na soupeře','waiting for the opponent')):T2('jen ve fázi Strategy','Strategy phase only');
else status=T2('nabídne se ve správný okamžik','offered at the right moment');
if(status)card.appendChild(E('div','s',status));row.appendChild(card);}};
const gl=TEAM_GAMBITS[team]||[],isF=id=>!!(PLOY_DEFS[id]&&PLOY_DEFS[id].faction);
sect(T2('Strategy ploys','Strategy ploys'),gl.filter(id=>!isF(id)),true,'s-strat');
sect(T2('Firefight ploys','Firefight ploys'),T.firefightPloys||[],false,'s-ff');
}
const TIPS_G=id=>{const t=window.__ui12&&window.__ui12.TIPS&&window.__ui12.TIPS[id];return t?t.cs:'';};
window.__ui25={topBar3,ployRefresh,dr};
}

// ---- block 4: flipping of the sides, OPERATIVE / TARGET card tabs, hint above equipment (old 27) ----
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
