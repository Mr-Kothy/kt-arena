
{
const rad=o=>o.baseMm/2/25.4;
const oppo=(s,p)=>s.order.find(x=>x!==p);
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rad(a)-rad(b);
const aliveOps=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return true;}};
const inMx=(s,o)=>{try{return !!plInMatrix(s,o.owner,o);}catch(e){return false;}};
const ok6=(s,g,a,b)=>(gap(a,b)<=6&&vis(g,a,b))||inMx(s,b);
const geoOf=geo=>geo||GEO||defaultGeo;
function freeList(s,geo){const T=s.operatives[s.free.op],out=[];if(!T||T.removed)return null;const saved=s.mode;s.mode='counteract';
for(const k of Object.keys(ACTIONS)){if(ACTIONS[k].ap!==1||k==='fight')continue;const tmp={...T,spent:0,done:[]};if(canDo(s,tmp,k,geoOf(geo)))out.push(...actionOpts(s,T,k,geoOf(geo)).map(a=>({...a,type:'freeAct'})));}
s.mode=saved;out.push({type:'freeSkip',player:T.owner});return out;}
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const _la=legalActions;legalActions=function(s,geo){
if(s&&s.free&&s.phase==='firefight'&&!busy(s)){const f=freeList(s,geo);if(f)return f;}
const base=_la(s,geo);
if(!s||s.phase!=='firefight'||!s.current||busy(s)||s.mode)return base;
const o=s.operatives[s.current];if(!o||o.removed)return base;const g=geoOf(geo),left=aplEff(o)-o.spent;if(left<1||g.inEnemyControlRange(s,o.id))return base;
const out=[],add=(kind,marker,extra)=>out.push({type:'opAct',kind,operativeId:o.id,player:o.owner,marker,...(extra||{})});
if(o.typeId==='geomancer'){const fr=aliveOps(s,o.owner).filter(x=>x.id!==o.id&&(s.teams||{})[x.owner]==='canoptek-circle'&&ok6(s,g,o,x));
if(!o.done.includes('control'))for(const t of fr)add('control',t.id);
if(!o.done.includes('breach'))for(const t of fr)add('breach',t.id);}
if(o.breach){if(canDo(s,o,'reposition',g))add('breachRepo',undefined,{needPos:true});if(canDo(s,o,'dash',g))add('breachDash',undefined,{needPos:true});}
return out.length?[...base,...out]:base;};
function breachCheck(s,o,x,y,kind,g){const R=rad(o),mv=o.wounds<o.maxWounds/2?Math.max(4,o.move-2):o.move,lim=kind==='breachDash'?3:mv;
if(Math.hypot(x-o.pos.x,y-o.pos.y)>lim)return'dál než '+lim+'″';
if(!(x-R>=0&&x+R<=30&&y-R>=0&&y+R<=22))return'mimo hrací plochu';
for(const t of TERRAIN)if((t.types||[]).includes('heavy')&&ptPoly([x,y],t.poly)<R)return'uvnitř terénu';
for(const v of Object.values(s.operatives))if(v.id!==o.id&&!v.removed&&v.placed!==false&&Math.hypot(x-v.pos.x,y-v.pos.y)<R+rad(v))return'překrývá '+v.id;
const old=o.pos;o.pos={x,y};const cr=g.inEnemyControlRange(s,o.id);o.pos=old;if(cr)return'v dosahu nepřítele';return null;}
const _aa=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='freeSkip'){if(!state.free)throw new Error('illegal action: freeSkip');const s=structuredClone(state);s.free=null;return{state:s,events:[]};}
if(action&&action.type==='freeAct'){const L=legalActions(state,geo);if(!L.some(a=>a.type==='freeAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.weapon===action.weapon&&a.target===action.target&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],T=s.operatives[action.operativeId],g=geoOf(geo),ap=ACTIONS[action.kind].ap;s.free=null;
if(MOVES.has(action.kind)){s.mode='counteract';try{doAction(s,{...action,type:'counteract'},ev,g);}finally{s.mode=null;}}
else{doAction(s,{...action,type:'performAction'},ev,g);T.spent-=ap;T.done.pop();}
if(T.escaped){}else if(!s.react&&!s.fight)settle(s,ev);return{state:s,events:ev};}
if(action&&action.type==='opAct'&&['control','breach','breachRepo','breachDash'].includes(action.kind)){
if(!legalActions(state,geo).some(a=>a.type==='opAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],g=geoOf(geo);
if(action.kind==='control'){o.spent+=1;o.done.push('control');s.free={op:action.marker,by:o.id};ev.push({t:'opAct',kind:'control',operativeId:o.id,target:action.marker});return{state:s,events:ev};}
if(action.kind==='breach'){o.spent+=1;o.done.push('breach');s.operatives[action.marker].breach=true;ev.push({t:'opAct',kind:'breach',operativeId:o.id,target:action.marker});return{state:s,events:ev};}
if(typeof action.x!=='number')throw new Error('klikni na mapu');const bad=breachCheck(s,o,action.x,action.y,action.kind,g);if(bad)throw new Error(bad);
const kind=action.kind==='breachDash'?'dash':'reposition',from=[o.pos.x,o.pos.y];o.pos={x:action.x,y:action.y};o.spent+=1;o.done.push(kind);o.breach=false;
ev.push({t:'move',operativeId:o.id,kind,cost:0,end:[action.x,action.y],path:[from,[action.x,action.y]]});ev.push({t:'opAct',kind:'breachMove',operativeId:o.id});return{state:s,events:ev};}
return _aa(state,action,geo);};
const _oi=onIncapacitated;onIncapacitated=function(s,ev,o){_oi(s,ev,o);if(s.free&&(s.free.op===o.id||s.free.by===o.id))s.free=null;};
const _da=doApply;doApply=function(a,k){if(a&&a.type==='opAct'&&(a.kind==='breachRepo'||a.kind==='breachDash')&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: kam se operativec přemístí (Molecular Breach).','Click the map: where the operative is placed (Molecular Breach).');render();return;}return _da(a,k);};
const _fmt=fmt;fmt=function(e){if(e.t==='opAct'){const o=nm(e.operativeId),t=e.target?nm(e.target):'';if(e.kind==='control')return o+': Canoptek Control → '+t+' provede volnú akci';if(e.kind==='breach')return o+': Molecular Breach → '+t+' (příští pohyb jako teleport)';if(e.kind==='breachMove')return o+' se přemístil skrz Molecular Breach';}return _fmt(e);};
const L2={cs:{'act.control':'Canoptek Control (volná akce spojenci)','act.breach':'Molecular Breach (teleport spojenci)','act.breachRepo':'Reposition – Molecular Breach','act.breachDash':'Dash – Molecular Breach'},en:{'act.control':'Canoptek Control (free action)','act.breach':'Molecular Breach','act.breachRepo':'Reposition – Molecular Breach','act.breachDash':'Dash – Molecular Breach'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
if(window.__opact&&window.__opact.KINDS){window.__opact.KINDS.control='canoptek-control';window.__opact.KINDS.breach='molecular-breach';}
const _lbl=lbl;lbl=function(a){if(a&&a.type==='freeAct'){const b=_lbl({...a,type:'counteract'});return b;}return _lbl(a);};
function freePanel(add,h,L){const T=S.operatives[S.free.op];if(T)selOp=T.id;h('Canoptek Control · '+(T?T.name:''));
add(E('p','hint',T2('Vybraný spojenec smí hned zdarma provést jednu akci za 1 AP (pohyb nejvýše 2″, bez Fight). Nebo ji přeskoč.','The chosen ally may immediately perform one free 1 AP action (move up to 2″, no Fight). Or skip it.')));
const groups={};for(const a of L.filter(x=>x.type==='freeAct'))(groups[a.kind]=groups[a.kind]||[]).push(a);
for(const[k,arr]of Object.entries(groups)){h(loc('act.'+k));const row=E('div','row');for(const a of arr){const b=btn(lbl(a),()=>{if(MOVEKINDS.includes(a.kind)){pend=a;path=[];render();}else if(a.kind==='smokeGrenade'){smokeMode=a;msg=loc('smoke.hint');render();}else doApply(a);});b.style.fontSize='14px';row.appendChild(b);}add(row);}
const sk=L.find(x=>x.type==='freeSkip');if(sk)add(btn(T2('Přeskočit volnou akci','Skip the free action'),()=>doApply(sk),'pri'));}
const _uc=unitCard;unitCard=function(add,h,L){if(S.free&&L.some(a=>a.type==='freeAct'||a.type==='freeSkip')){freePanel(add,h,L);return;}_uc(add,h,L);};
}
