// APPROVED OPS, TAC OPS (merged from the old demo-ui-36, 37 and 38): target selection (Seekers, Scout Ahead, Targeted for Elimination), actions and scoring of Sweep & Clear, Steal Intelligence,
// Scan Enemy Position, Trophies, Place Devices, Intercept Enemy Plans, and the placing of markers (Flare Signal, Blood Rites, Ritual, Sabotage). The helpers that all three files defined
// (oppo, rad, alive, side, reveal, pts, items, addItem, mk, dist) are now defined once. The wrappers keep the order 36, 37, 38.
{
const A=window.__ao;
if(A){
// ---- shared helpers ----
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const side=(s,p)=>{const as=(s.deploy&&s.deploy.assign)||{};return as[p]||(p===s.order[0]?'left':'right');};
const reveal=(s,ev,p)=>{const t=s.ao.tac[p];if(t&&!t.revealed){t.revealed=true;ev.push({t:'aoReveal',player:p,op:t.id});}};
const pts=(s,ev,p,n,cap)=>{const t=s.ao.tac[p];t.tpPts=t.tpPts||0;const k=Math.min(n,cap-t.tpPts);if(k<=0)return;t.tpPts+=k;reveal(s,ev,p);addVp(s,ev,p,k,'tac:'+t.id);};
const items=s=>{s.ao.items=s.ao.items||[];s.ao.iid=s.ao.iid||0;return s.ao.items;};
const addItem=(s,kind,owner,x,y,extra)=>{const it={id:'i'+(++s.ao.iid),kind,owner,x,y,carrier:null,...(extra||{})};items(s).push(it);return it;};
const mk=it=>({id:it.id,x:it.x,y:it.y});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// ---- part 36: selection of targets ----
const SEL=['seekers','scout-ahead','targeted-for-elimination'];
SEL.forEach(id=>{A.IMPL[id]={cap:2};});
const rectDist=(r,x,y)=>Math.hypot(Math.max(r.x0-x,0,x-r.x1),Math.max(r.y0-y,0,y-r.y1));
function selStart(s,ev){const q=s.order.filter(p=>s.ao.tac[p]&&SEL.includes(s.ao.tac[p].id));for(const p of q)s.ao.tac[p].targets=[];if(!q.length)return;s.ao.sel={queue:q,i:-1};selNext(s,ev);}
function selNext(s,ev){const X=s.ao.sel;for(;;){X.i++;if(X.i>=X.queue.length){delete s.ao.sel;return;}
const p=X.queue[X.i],t=s.ao.tac[p],tgt=t.id==='targeted-for-elimination'?oppo(s,p):p,el=alive(s,tgt).map(o=>o.id);
Object.assign(X,{p,tgt,elig:el,chosen:[],pool:null,stage:'pick'});
if(!el.length){t.targets=[];continue;}
if(el.length<=2){t.targets=el.slice();reveal(s,ev,p);ev.push({t:'aoTargets',player:p,ids:t.targets});continue;}
if(el.length===3){X.pool=el.slice();X.stage='opp';return;}
return;}}
const _la36=legalActions;legalActions=function(s,geo){if(s&&s.ao&&s.ao.sel&&!s.ao.ini&&s.phase!=='ended'){const x=s.ao.sel,out=[],actor=x.stage==='pick'?x.p:oppo(s,x.p),src=x.stage==='pick'?x.elig:x.pool;for(const id of src)if(!x.chosen.includes(id))out.push({type:'aoSel',player:actor,card:id});return out;}return _la36(s,geo);};
const _aa36=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoSel'){if(!legalActions(state,geo).some(a=>a.type==='aoSel'&&a.player===action.player&&a.card===action.card))throw new Error('illegal action: aoSel');
const s=structuredClone(state),ev=[],x=s.ao.sel;x.chosen.push(action.card);
if(x.stage==='pick'){if(x.chosen.length>=3){x.pool=x.chosen.slice();x.chosen=[];x.stage='opp';}}
else if(x.chosen.length>=2){const t=s.ao.tac[x.p];t.targets=x.chosen.slice();reveal(s,ev,x.p);ev.push({t:'aoTargets',player:x.p,ids:t.targets});selNext(s,ev);}
return{state:s,events:ev};}
const r=_aa36(state,action,geo);if(action&&action.type==='aoChoose'&&r.state.ao&&r.state.tp>1&&!r.state.ao.ini)selStart(r.state,r.events);return r;};
const _oi36=onIncapacitated;onIncapacitated=function(s,ev,o){_oi36(s,ev,o);if(!s.ao||!s.ao.tac)return;try{
const f=s.fight;let k=null;if(f&&f.attackerId&&f.defenderId){const id=o.id===f.attackerId?f.defenderId:o.id===f.defenderId?f.attackerId:null;k=id&&s.operatives[id];if(k&&k.owner===o.owner)k=null;}
if(!k){const c=s.current&&s.operatives[s.current];if(c&&c.owner!==o.owner&&!c.removed)k=c;}
if(!k)return;const t=s.ao.tac[k.owner];if(t&&t.id==='targeted-for-elimination'&&(t.targets||[]).includes(o.id))pts(s,ev,k.owner,1,99);}catch(e){s.ao.err=String(e&&e.message);}};
const _met36=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,m=s.mission;
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
const tg=(t.targets||[]).map(id=>s.operatives[id]).filter(o=>o&&!o.removed&&o.placed!==false);
if(t.id==='seekers'){const free=tg.filter(o=>!g.inEnemyControlRange(s,o.id)),sets=free.map(o=>m.markers.filter(mk=>g.contests(s,o.id,mk)).map(mk=>mk.id));let sc=0;
if(sets.length===2&&sets[0].length&&sets[1].length)sc=sets[0].some(a=>sets[1].some(b=>a!==b))?2:1;else if(sets.some(x=>x.length))sc=1;if(sc)pts(s,ev,p,sc,99);}
if(t.id==='scout-ahead'){const free=tg.filter(o=>!g.inEnemyControlRange(s,o.id));const gap=free.length===2?Math.hypot(free[0].pos.x-free[1].pos.x,free[0].pos.y-free[1].pos.y)-rad(free[0])-rad(free[1]):0;const apart=free.length===2&&gap>6;
const sd=side(s,q),terr=o=>sd==='left'?o.pos.x+rad(o)<=15:o.pos.x-rad(o)>=15;let sc=0;
if(tg.length===2&&free.length===2&&apart&&tg.every(o=>terr(o)))sc++;
const z=s.deploy.zones[side(s,q)];if(z&&apart)for(const o of free)if(rectDist(z,o.pos.x,o.pos.y)-rad(o)<=4)sc++;if(sc)pts(s,ev,p,sc,2);}}}catch(e){s.ao.err=String(e&&e.message);}}
return _met36(s,ev,geo);};
const _fmt36=fmt;fmt=function(e){if(e.t==='aoTargets')return'Hráč '+e.player+': vybrané cíle – '+e.ids.map(id=>nm(id)).join(', ');return _fmt36(e);};
function selPanel(add,h,L){const x=S.ao.sel,actor=x.stage==='pick'?x.p:oppo(S,x.p),t=S.ao.tac[x.p];
const nmT=((window.__ui33&&window.__ui33.TAC)||[]).find(y=>A.slug(y.n)===t.id);h((nmT?nmT.n:t.id)+' · '+T2('výběr cílů','target selection'));
const nc=x.chosen.length;add(E('p','hint',x.stage==='pick'?T2('Hráč '+x.p+' vybere tři operativce ('+nc+'/3).','Player '+x.p+' picks three operatives ('+nc+'/3).'):T2('Hráč '+actor+' vybere dva z nich ('+nc+'/2).','Player '+actor+' picks two of them ('+nc+'/2).')));
for(const a of L){const o=S.operatives[a.card];add(btn(a.card+' '+(o?o.name:''),()=>doApply(a),''));}}
const _gp36=gambitPanel;gambitPanel=function(add,h,L){if(S.ao&&S.ao.sel&&!S.ao.ini){selPanel(add,h,L);return;}_gp36(add,h,L);};
window.__ao36={selStart};

// ---- part 37: actions and scoring of the card tac ops ----
const CAP={'sweep-clear':2,'steal-intelligence':99,'scan-enemy-position':2,'trophies':2,'place-devices':2,'intercept-enemy-plans':99};
for(const k of Object.keys(CAP))A.IMPL[k]={cap:CAP[k]};
const cnt=(s,p,k)=>{const c=(s.ao.cnt=s.ao.cnt||{});const key=s.tp+':'+p+':'+k;return c[key]||0;};
const bump=(s,p,k)=>{const c=(s.ao.cnt=s.ao.cnt||{});const key=s.tp+':'+p+':'+k;c[key]=(c[key]||0)+1;};
const ctlOf=(s,g,it)=>{try{return markerControl(s,g,mk(it));}catch(e){return null;}};
function killerOf(s,v){const f=s.fight;if(f&&f.attackerId&&f.defenderId){const id=v.id===f.attackerId?f.defenderId:v.id===f.defenderId?f.attackerId:null;const k=id&&s.operatives[id];if(k&&k.owner!==v.owner)return k;}
const c=s.current&&s.operatives[s.current];return c&&c.owner!==v.owner&&!c.removed?c:null;}
const _oi37=onIncapacitated;onIncapacitated=function(s,ev,v){_oi37(s,ev,v);if(!s.ao||!s.ao.tac)return;try{const g=GEO||defaultGeo,k=killerOf(s,v);
for(const it of items(s))if(it.carrier===v.id){it.carrier=null;it.x=v.pos.x;it.y=v.pos.y;}
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;
if(t.id==='trophies'&&k&&k.owner===p&&(t.placed||0)<6){t.placed=(t.placed||0)+1;addItem(s,'trophy',p,v.pos.x,v.pos.y);reveal(s,ev,p);}
else if(t.id==='steal-intelligence'&&k&&k.owner===p){addItem(s,'intel',p,v.pos.x,v.pos.y);reveal(s,ev,p);}
else if(t.id==='sweep-clear'&&v.owner!==p){t.swept=t.swept||{};for(const m of s.mission.markers)if(g.contests(s,v.id,m)){t.swept[m.id]=1;reveal(s,ev,p);}}}}catch(e){s.ao.err=String(e&&e.message);}};
const _la37=legalActions;legalActions=function(s,geo){const base=_la37(s,geo);
if(!s||!s.ao||!s.ao.tac||s.ao.ini||s.ao.sel||s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||!s.mission||s.tp<2)return base;
const o=s.operatives[s.current];if(!o||o.removed||aplEff(o)-o.spent<1)return base;const p=o.owner,t=s.ao.tac[p],q=oppo(s,p),g=geo||GEO||defaultGeo,out=[];if(!t)return base;
const inCr=g.inEnemyControlRange(s,o.id),add=(kind,marker)=>out.push({type:'aoAct',kind,operativeId:o.id,player:p,marker});
const its=items(s);
if(!inCr){
if(t.id==='sweep-clear')for(const m of s.mission.markers)if(g.contests(s,o.id,m)&&markerControl(s,g,m)===p&&!(t.cleared||{})[m.id])add('clear',m.id);
if(t.id==='scan-enemy-position'&&cnt(s,p,'scan')<2&&!its.some(i=>i.kind==='scanner'&&i.owner===p&&dist(i,o.pos)<=6))add('scan');
if(t.id==='trophies')for(const i of its)if(i.kind==='trophy'&&i.owner===p&&!i.carrier&&g.contests(s,o.id,mk(i))&&ctlOf(s,g,i)===p)add('claim',i.id);
if(t.id==='place-devices'&&its.filter(i=>i.kind==='device'&&i.owner===p).length<2)add('device');
if(t.id==='intercept-enemy-plans'&&cnt(s,p,'intercept')<2&&!its.some(i=>i.carrier===o.id))for(const e of alive(s,q))if(!e.intercepted&&dist(e.pos,o.pos)-rad(e)-rad(o)<=3)add('intercept',e.id);
if(t.id==='steal-intelligence'){const mine=its.filter(i=>i.carrier===o.id);if(mine.length<2&&!mine.some(i=>i.kind!=='intel'))for(const i of its)if(i.kind==='intel'&&i.owner===p&&!i.carrier&&g.contests(s,o.id,mk(i)))add('pickup',i.id);}
}
if(!inCr)for(const i of its)if(i.kind==='device'&&i.owner===q&&s.ao.tac[q]&&g.contests(s,o.id,mk(i)))add('disarm',i.id);
return out.length?[...base,...out]:base;};
const _aa37=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoAct'){if(!legalActions(state,geo).some(a=>a.type==='aoAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=o.owner,t=s.ao.tac[p],its=items(s),g=geo||GEO||defaultGeo;
o.spent+=1;o.done.push(action.kind);
if(action.kind==='clear'){t.cleared=t.cleared||{};t.cleared[action.marker]=1;reveal(s,ev,p);}
else if(action.kind==='scan'){let n=0;for(const e of alive(s,oppo(s,p)))if(dist(e.pos,o.pos)-rad(e)<=4)n+=e.apl;addItem(s,'scanner',p,o.pos.x,o.pos.y,{pts:n});bump(s,p,'scan');reveal(s,ev,p);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'scan',n});}
else if(action.kind==='claim'){const i=its.findIndex(x=>x.id===action.marker);if(i>=0)its.splice(i,1);reveal(s,ev,p);pts(s,ev,p,1,2);}
else if(action.kind==='device'){addItem(s,'device',p,o.pos.x,o.pos.y);reveal(s,ev,p);}
else if(action.kind==='disarm'){const i=its.findIndex(x=>x.id===action.marker);if(i>=0){const own=its[i].owner;its.splice(i,1);reveal(s,ev,own);}}
else if(action.kind==='intercept'){const e=s.operatives[action.marker];e.intercepted=s.tp;addItem(s,'plan',p,o.pos.x,o.pos.y,{carrier:o.id});bump(s,p,'intercept');reveal(s,ev,p);ev.push({t:'aoAct',player:p,operativeId:o.id,kind:'intercept',target:e.id});}
else if(action.kind==='pickup'){const i=its.find(x=>x.id===action.marker);if(i)i.carrier=o.id;}
return{state:s,events:ev};}
return _aa37(state,action,geo);};
const _met37=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,m=s.mission,its=items(s);
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
if(t.id==='sweep-clear'){let sc=0;const ck=t.cleared||{},sw=t.swept||{};
for(const mkr of m.markers){const mid=mkr.role==='centre'||mkr.role===q;const enemyC=alive(s,q).some(e=>g.contests(s,e.id,mkr));
if(mid&&ck[mkr.id]&&!enemyC)sc+=sw[mkr.id]?2:1;else if(sw[mkr.id]&&markerControl(s,g,mkr)===p)sc+=1;}
if(sc)pts(s,ev,p,sc,2);t.cleared={};t.swept={};}
if(t.id==='scan-enemy-position'){let sum=0;for(let i=its.length-1;i>=0;i--){const it=its[i];if(it.kind==='scanner'&&it.owner===p&&!it.carrier&&ctlOf(s,g,it)===p){sum+=it.pts||0;its.splice(i,1);}}
if(sum>=8)pts(s,ev,p,2,2);else if(sum>=6)pts(s,ev,p,1,2);}
if(t.id==='place-devices'){const used=new Set();let sc=0;for(const it of its.filter(x=>x.kind==='device'&&x.owner===p)){const cand=alive(s,q).filter(e=>dist(e.pos,it)-rad(e)<=4&&m.markers.some(mm=>g.contests(s,e.id,mm))&&!used.has(e.id))[0];if(cand){used.add(cand.id);sc++;}}if(sc)pts(s,ev,p,sc,2);}
if(t.id==='intercept-enemy-plans'){let sc=0;for(const it of its)if(it.kind==='plan'&&it.owner===p&&it.carrier&&s.operatives[it.carrier]&&!s.operatives[it.carrier].removed)sc++;if(sc)pts(s,ev,p,sc,99);}
if(t.id==='steal-intelligence'){const car=its.filter(it=>it.kind==='intel'&&it.owner===p&&it.carrier&&s.operatives[it.carrier]&&!s.operatives[it.carrier].removed).length;if(car)pts(s,ev,p,s.tp>=s.maxTp?car+1:1,99);}}
s.ao.items=its.filter(it=>it.kind!=='plan');}catch(e){s.ao.err=String(e&&e.message);}}
return _met37(s,ev,geo);};
const L37={cs:{'act.clear':'Clear (vyčistit marker)','act.scan':'Scan Enemies (skenovat)','act.claim':'Claim Trophy (sebrat trofej)','act.device':'Place Device (položit zařízení)','act.disarm':'Zničit nepřátelské zařízení','act.intercept':'Intercept Enemy Plans (zachytit plány)','act.pickup':'Pick Up Marker (zvednout)'},en:{'act.clear':'Clear (clear marker)','act.scan':'Scan Enemies','act.claim':'Claim Trophy','act.device':'Place Device','act.disarm':'Destroy enemy device','act.intercept':'Intercept Enemy Plans','act.pickup':'Pick Up Marker'}};
for(const k of Object.keys(L37))LOCA[k]=Object.assign(LOCA[k]||{},L37[k]);
const _fmt37=fmt;fmt=function(e){if(e.t==='aoAct'){if(e.kind==='scan')return'Hráč '+e.player+' skenuje: '+e.n+' Scan bodů';if(e.kind==='intercept')return'Hráč '+e.player+' zachytil plány: '+nm(e.target);}return _fmt37(e);};
const IC={trophy:'T',intel:'I',scanner:'S',device:'D',plan:'P',flare:'F',ceremony:'C',ritual:'R',sabotage:'X'};
const _pt37=paint;paint=function(now){_pt37(now);try{if(mode!=='game'||PG||!S||!S.ao||!S.ao.items||!S.ao.items.length)return;const B=basis(),sc=cv.width/(innerWidth||cv.width),r=Math.max(6,Math.round(9*sc));
cx.save();cx.textAlign='center';cx.textBaseline='middle';cx.font='700 '+Math.round(r*1.2)+'px Barlow Condensed, Arial Narrow, sans-serif';
for(const it of S.ao.items){let x=it.x,y=it.y;if(it.carrier){const c=S.operatives[it.carrier];if(!c||c.removed)continue;x=c.pos.x+0.4;y=c.pos.y-0.4;}
const p=proj([x,y,0.1],B);cx.globalAlpha=(it.disabled||it.flared)?0.4:1;cx.beginPath();cx.arc(p[0],p[1],r,0,Math.PI*2);cx.fillStyle='rgba(12,13,15,.85)';cx.fill();cx.lineWidth=Math.max(1.5,2*sc);cx.strokeStyle=(OWN[it.owner]||{}).c||'#fff';cx.stroke();cx.fillStyle='#fff';cx.fillText(it.kind==='ceremony'?(it.anointed?'A':it.blooded?'B':'C'):(IC[it.kind]||'?'),p[0],p[1]+1);}
cx.restore();}catch(e){}};
window.__ao37={addItem};

// ---- part 38: placing of markers (Flare Signal, Blood Rites, Ritual, Sabotage) ----
for(const k of['flare-signal','blood-rites','ritual','sabotage'])A.IMPL[k]={cap:2};
const inSide=(sd,x,m)=>sd==='left'?x<=15-m:x>=15+m;
function plcStart(s,ev){const q=[];if(s.tp<2)return;for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;
if(t.id==='flare-signal')q.push({p,kind:'flare',need:2});
if(t.id==='blood-rites'&&s.tp===2)q.push({p,kind:'ceremony',need:3});
if(t.id==='ritual'&&s.tp===2)q.push({p,kind:'ritual',need:1});}
if(q.length)s.ao.plc={q};else delete s.ao.plc;}
function plcCheck(s,p,kind,x,y){const q=oppo(s,p),sq=side(s,q),its=items(s);
if(!(x>0.5&&x<29.5&&y>0.5&&y<21.5))return'mimo hrací plochu';
if(kind==='flare'){if(!inSide(sq,x,2))return'Flare Site musí být celý v soupeřově území a víc než 2″ od centerline';if(y<=2||y>=20)return'víc než 2″ od neutrálních okrajů';if(its.some(i=>i.kind==='flare'&&i.owner===p&&dist(i,{x,y})<=3))return'víc než 3″ od tvých dalších Flare Site';}
if(kind==='ceremony'&&its.some(i=>i.kind==='ceremony'&&i.owner===p&&dist(i,{x,y})<4))return'Ceremony markery musí být aspoň 4″ od sebe';
if(kind==='ritual'){if(!inSide(sq,x,0.5))return'Ritual Site musí být celý v soupeřově území';if(y<5||y>17)return'nejméně 5″ od neutrálního okraje';}
return null;}
const _la38=legalActions;legalActions=function(s,geo){
if(s&&s.ao&&s.ao.plc&&!s.ao.ini&&!s.ao.sel&&s.phase!=='ended'){const e=s.ao.plc.q[0];return[{type:'aoPlace',player:e.p,kind:e.kind}];}
const base=_la38(s,geo);
if(!s||!s.ao||!s.ao.tac||s.ao.ini||s.ao.sel||s.ao.plc||s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||!s.mission||s.tp<2)return base;
const o=s.operatives[s.current];if(!o||o.removed||aplEff(o)-o.spent<1)return base;const p=o.owner,t=s.ao.tac[p];if(!t)return base;const g=geo||GEO||defaultGeo;if(g.inEnemyControlRange(s,o.id))return base;
const its=items(s),out=[],add=(kind,marker,extra)=>out.push({type:'aoAct',kind,operativeId:o.id,player:p,marker,...(extra||{})});
if(t.id==='flare-signal')for(const i of its)if(i.kind==='flare'&&i.owner===p&&!i.flared&&g.contests(s,o.id,mk(i)))add('flare',i.id);
if(t.id==='blood-rites')for(const i of its)if(i.kind==='ceremony'&&i.owner===p&&i.blooded&&!i.anointed&&g.contests(s,o.id,mk(i))&&markerControl(s,g,mk(i))===p)add('ritual',i.id);
if(t.id==='sabotage'&&its.filter(i=>i.kind==='sabotage'&&i.owner===p).length<2)add('sabotage',undefined,{needPos:true});
return out.length?[...base,...out]:base;};
const _aa38=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='aoPlace'){if(!legalActions(state,geo).some(a=>a.type==='aoPlace'&&a.player===action.player&&a.kind===action.kind))throw new Error('illegal action: aoPlace');
if(typeof action.x!=='number')throw new Error('illegal action: klikni na mapu');
const s=structuredClone(state),ev=[],e=s.ao.plc.q[0],bad=plcCheck(s,e.p,e.kind,action.x,action.y);if(bad)throw new Error(bad);
addItem(s,e.kind,e.p,action.x,action.y);reveal(s,ev,e.p);e.need--;if(e.need<=0)s.ao.plc.q.shift();if(!s.ao.plc.q.length)delete s.ao.plc;return{state:s,events:ev};}
if(action&&action.type==='aoAct'&&(action.kind==='flare'||action.kind==='ritual'||action.kind==='sabotage')){
if(!legalActions(state,geo).some(a=>a.type==='aoAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],p=o.owner,its=items(s),g=geo||GEO||defaultGeo;
if(action.kind==='sabotage'){if(typeof action.x!=='number')throw new Error('klikni na mapu');const q=oppo(s,p),x=action.x,y=action.y;
if(dist(o.pos,{x,y})-rad(o)>2)throw new Error('marker musí být v control range operativce');if(!inSide(side(s,q),x,0.5))throw new Error('marker musí být celý v soupeřově území');
const ter=TERRAIN.filter(tt=>(tt.types||[]).includes('heavy')&&ptPoly([x,y],tt.poly)<=1);if(!ter.length)throw new Error('marker musí být do 1″ od Heavy terénu');
const free=ter.find(tt=>!its.some(i=>i.kind==='sabotage'&&i.owner===p&&i.terr===tt.id));if(!free)throw new Error('u tohoto terénu už máš Sabotage marker');
addItem(s,'sabotage',p,x,y,{terr:free.id});o.spent+=1;o.done.push('sabotage');reveal(s,ev,p);return{state:s,events:ev};}
o.spent+=1;o.done.push(action.kind);const i=its.find(x=>x.id===action.marker);
if(action.kind==='flare'&&i){i.flared=true;reveal(s,ev,p);pts(s,ev,p,1,2);}
if(action.kind==='ritual'&&i){i.anointed=true;reveal(s,ev,p);}
return{state:s,events:ev};}
const r=_aa38(state,action,geo);if(action&&action.type==='aoChoose'&&r.state.ao&&r.state.tp>1&&!r.state.ao.ini)plcStart(r.state,r.events);return r;};
const _oi38=onIncapacitated;onIncapacitated=function(s,ev,v){_oi38(s,ev,v);if(!s.ao||!s.ao.tac)return;try{for(const p of s.order){const t=s.ao.tac[p];if(!t||t.id!=='blood-rites'||v.owner===p)continue;
let best=null,bd=3;for(const i of items(s))if(i.kind==='ceremony'&&i.owner===p&&!i.blooded){const d=dist(i,v.pos);if(d<=bd){bd=d;best=i;}}if(best){best.blooded=true;reveal(s,ev,p);}}}catch(e){s.ao.err=String(e&&e.message);}};
const _met38=missionEndTp;missionEndTp=function(s,ev,geo){if(s.ao&&s.mission&&s.ao.tac&&s.tp>1){try{const g=geo||GEO||defaultGeo,its=items(s);
for(const p of s.order){const t=s.ao.tac[p];if(!t)continue;const q=oppo(s,p);
if(t.id==='sabotage'){let sc=0;for(const i of its)if(i.kind==='sabotage'&&i.owner===p){const c=markerControl(s,g,mk(i));if(c===q)i.disabled=true;else if(c===p)i.disabled=false;if(!i.disabled)sc++;}if(sc)pts(s,ev,p,sc,99);}
if(t.id==='ritual'){for(const i of its)if(i.kind==='ritual'&&i.owner===p){const sum=(list,own)=>list.filter(o=>g.contests(s,o.id,mk(i))&&(!own||!g.inEnemyControlRange(s,o.id))).reduce((a,o)=>a+o.apl,0);
const mine=sum(alive(s,p),true),theirs=sum(alive(s,q),false);if(mine>theirs){let n=1;if(!alive(s,q).some(o=>g.contests(s,o.id,mk(i))))n=2;pts(s,ev,p,n,2);}}}
if(t.id==='blood-rites'&&s.tp>=s.maxTp){let n=0;for(const i of its)if(i.kind==='ceremony'&&i.owner===p&&i.blooded)n+=i.anointed?2:1;if(n)pts(s,ev,p,n,99);}}}catch(e){s.ao.err=String(e&&e.message);}}
return _met38(s,ev,geo);};
const _da38=doApply;doApply=function(a,k){if(a&&a.type==='aoAct'&&a.needPos&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: umísti Sabotage marker (do 2″ od operativce, v soupeřově území, do 1″ od Heavy terénu).','Click the map to place the Sabotage marker.');render();return;}return _da38(a,k);};
const PL={flare:['Flare Site',2],ceremony:['Ceremony marker',3],ritual:['Ritual Site',1]};
const _gp38=gambitPanel;gambitPanel=function(add,h,L){if(S.ao&&S.ao.plc&&!S.ao.ini&&!S.ao.sel){const e=S.ao.plc.q[0],n=PL[e.kind];h(n[0]+' · '+T2('umístění','placement'));
add(E('p','hint',T2('Hráč '+e.p+': klikni na mapu a polož marker ('+e.need+' zbývá).','Player '+e.p+': click the map to place a marker ('+e.need+' left).')));
if(!smokeMode)smokeMode={type:'aoPlace',player:e.p,kind:e.kind};return;}_gp38(add,h,L);};
const L38={cs:{'act.flare':'Flare (vystřelit)','act.ritual':'Blood Ritual (pomazat)'},en:{'act.flare':'Flare','act.ritual':'Blood Ritual'}};
for(const k of Object.keys(L38))LOCA[k]=Object.assign(LOCA[k]||{},L38[k]);
window.__ao38={plcStart};
}
}
