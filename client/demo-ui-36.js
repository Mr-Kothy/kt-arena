
{
const A=window.__ao;
if(A){
const SEL=['seekers','scout-ahead','targeted-for-elimination'];
SEL.forEach(id=>{A.IMPL[id]={cap:2};});
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const side=(s,p)=>{const as=(s.deploy&&s.deploy.assign)||{};return as[p]||(p===s.order[0]?'left':'right');};
const rectDist=(r,x,y)=>Math.hypot(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1));
const reveal=(s,ev,p)=>{const t=s.ao.tac[p];if(t&&!t.revealed){t.revealed=true;ev.push({t:'aoReveal',player:p,op:t.id});}};
const pts=(s,ev,p,n,cap)=>{const t=s.ao.tac[p];t.tpPts=t.tpPts||0;const k=Math.min(n,cap-t.tpPts);if(k<=0)return;t.tpPts+=k;reveal(s,ev,p);addVp(s,ev,p,k,'tac:'+t.id);};
function selStart(s,ev){const q=s.order.filter(p=>s.ao.tac[p]&&SEL.includes(s.ao.tac[p].id));for(const p of q)s.ao.tac[p].targets=[];if(!q.length)return;s.ao.sel={queue:q,i:-1};selNext(s,ev);}
function selNext(s,ev){const X=s.ao.sel;for(;;){X.i++;if(X.i>=X.queue.length){delete s.ao.sel;return;}
const p=X.queue[X.i],t=s.ao.tac[p],tgt=t.id==='targeted-for-elimination'?oppo(s,p):p,el=alive(s,tgt).map(o=>o.id);
Object.assign(X,{p,tgt,elig:el,chosen:[],pool:null,stage:'pick'});
if(!el.length){t.targets=[];continue;}
if(el.length<=2){t.targets=el.slice();reveal(s,ev,p);ev.push({t:'aoTargets',player:p,ids:t.targets});continue;}
if(el.length===3){X.pool=el.slice();X.stage='opp';return;}
return;}}
const _la=legalActions;legalActions=function(s,geo){if(s&&s.ao&&s.ao.sel&&!s.ao.ini&&s.phase!=='ended'){const x=s.ao.sel,out=[],actor=x.stage==='pick'?x.p:oppo(s,x.p),src=x.stage==='pick'?x.elig:x.pool;for(const id of src)if(!x.chosen.includes(id))out.push({type:'aoSel',player:actor,card:id});return out;}return _la(s,geo);};
const _aa=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoSel'){if(!legalActions(state,geo).some(a=>a.type==='aoSel'&&a.player===action.player&&a.card===action.card))throw new Error('illegal action: aoSel');
const s=structuredClone(state),ev=[],x=s.ao.sel;x.chosen.push(action.card);
if(x.stage==='pick'){if(x.chosen.length>=3){x.pool=x.chosen.slice();x.chosen=[];x.stage='opp';}}
else if(x.chosen.length>=2){const t=s.ao.tac[x.p];t.targets=x.chosen.slice();reveal(s,ev,x.p);ev.push({t:'aoTargets',player:x.p,ids:t.targets});selNext(s,ev);}
return{state:s,events:ev};}
const r=_aa(state,action,geo);if(action&&action.type==='aoChoose'&&r.state.ao&&r.state.tp>1&&!r.state.ao.ini)selStart(r.state,r.events);return r;};
const _oi=onIncapacitated;onIncapacitated=function(s,ev,o){_oi(s,ev,o);if(!s.ao||!s.ao.tac)return;try{
const f=s.fight;let k=null;if(f&&f.attackerId&&f.defenderId){const id=o.id===f.attackerId?f.defenderId:o.id===f.defenderId?f.attackerId:null;k=id&&s.operatives[id];if(k&&k.owner===o.owner)k=null;}
if(!k){const c=s.current&&s.operatives[s.current];if(c&&c.owner!==o.owner&&!c.removed)k=c;}
if(!k)return;const t=s.ao.tac[k.owner];if(t&&t.id==='targeted-for-elimination'&&(t.targets||[]).includes(o.id))pts(s,ev,k.owner,1,99);}catch(e){s.ao.err=String(e&&e.message);}};
const _met=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,m=s.mission;
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
const tg=(t.targets||[]).map(id=>s.operatives[id]).filter(o=>o&&!o.removed&&o.placed!==false);
if(t.id==='seekers'){const free=tg.filter(o=>!g.inEnemyControlRange(s,o.id)),sets=free.map(o=>m.markers.filter(mk=>g.contests(s,o.id,mk)).map(mk=>mk.id));let sc=0;
if(sets.length===2&&sets[0].length&&sets[1].length)sc=sets[0].some(a=>sets[1].some(b=>a!==b))?2:1;else if(sets.some(x=>x.length))sc=1;if(sc)pts(s,ev,p,sc,99);}
if(t.id==='scout-ahead'){const free=tg.filter(o=>!g.inEnemyControlRange(s,o.id));const gap=free.length===2?Math.hypot(free[0].pos.x-free[1].pos.x,free[0].pos.y-free[1].pos.y)-rad(free[0])-rad(free[1]):0;const apart=free.length===2&&gap>6;
const sd=side(s,q),terr=o=>sd==='left'?o.pos.x+rad(o)<=15:o.pos.x-rad(o)>=15;let sc=0;
if(tg.length===2&&free.length===2&&apart&&tg.every(o=>terr(o)))sc++;
const z=s.deploy.zones[side(s,q)];if(z&&apart)for(const o of free)if(rectDist(z,o.pos.x,o.pos.y)-rad(o)<=4)sc++;if(sc)pts(s,ev,p,sc,2);}}}catch(e){s.ao.err=String(e&&e.message);}}
return _met(s,ev,geo);};
const _fmt=fmt;fmt=function(e){if(e.t==='aoTargets')return'Hráč '+e.player+': vybrané cíle – '+e.ids.map(id=>nm(id)).join(', ');return _fmt(e);};
function selPanel(add,h,L){const x=S.ao.sel,actor=x.stage==='pick'?x.p:oppo(S,x.p),t=S.ao.tac[x.p];
const nmT=((window.__ui33&&window.__ui33.TAC)||[]).find(y=>A.slug(y.n)===t.id);h((nmT?nmT.n:t.id)+' · '+T2('výběr cílů','target selection'));
const nc=x.chosen.length;add(E('p','hint',x.stage==='pick'?T2('Hráč '+x.p+' vybere tři operativce ('+nc+'/3).','Player '+x.p+' picks three operatives ('+nc+'/3).'):T2('Hráč '+actor+' vybere dva z nich ('+nc+'/2).','Player '+actor+' picks two of them ('+nc+'/2).')));
for(const a of L){const o=S.operatives[a.card];add(btn(a.card+' '+(o?o.name:''),()=>doApply(a),''));}}
const _gp=gambitPanel;gambitPanel=function(add,h,L){if(S.ao&&S.ao.sel&&!S.ao.ini){selPanel(add,h,L);return;}_gp(add,h,L);};
window.__ao36={selStart};
}
}
