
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
