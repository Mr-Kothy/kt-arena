// Battleclade: team actions and rules (client-side layer over the engine, like demo-ui-42/43).
// Actions: Transfer Power + Network Counteract (Noospheric Network), Omniscanner, Gaze of the Omnissiah, Datacoronal Accumulator, Network Override, Expedient Repair.
// Rules: Omniscanner (Ceaseless), Achillan Eye (Saturate), Gaze (Seek Light, no Obscured), Mechanosuture Array, Electromantic Capacitors, Neurocyclic Reserve Cells.
// Not done yet: Seeker of Divine Arcana, Breach, Concealed Apparatus, Covert Guises and the strategy / firefight ploys.
{
const TM='battleclade';
const rad=o=>o.baseMm/2/25.4;
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rad(a)-rad(b);
const geoOf=g=>g||GEO||defaultGeo;
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return true;}};
const alive=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const isBC=(s,o)=>!!o&&(s.teams||{})[o.owner]===TM;
const kw=(o,k)=>(o.keywords||[]).includes(k);
const servitor=o=>kw(o,'SERVITOR');
const oppo=(s,p)=>s.order.find(x=>x!==p);
const D3=r=>Math.ceil(r.d6()/2);
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const gazeOn=(s,att,t)=>!!(t&&t.gaze&&t.gaze.owner===att.owner&&t.gaze.tp===s.tp&&isBC(s,att));
const eyeOn=(s,att,t,g)=>alive(s,att.owner).some(x=>x.typeId==='auto-proxy'&&!g.inEnemyControlRange(s,x.id)&&vis(g,x,t));
const NEURO=(s,p)=>eqHas(s,p,'neurocyclic-reserve-cells')&&!(s.neuroTp&&s.neuroTp[p]===s.tp);
// geometry wrapper: a target marked by Gaze of the Omnissiah can be shot despite Light cover and is never obscured
const withGaze=g=>{if(!g||g.__bc)return g;return{...g,__bc:true,
 cover:(s,aid,tid,mo)=>{const a=s.operatives[aid],t=s.operatives[tid],gz=gazeOn(s,a,t),r=g.cover(s,aid,tid,gz?{...(mo||{}),ignore:(mo&&mo.ignore)||'light'}:mo);return gz?{...r,obscured:false}:r;},
 shootTargets:(s,id,so={})=>{const base=g.shootTargets(s,id,so),a=s.operatives[id];if(!isBC(s,a))return base;const ex=g.shootTargets(s,id,{...so,seek:so.seek||'light'}).filter(t=>gazeOn(s,a,s.operatives[t]));return ex.length?[...new Set([...base,...ex])]:base;}};};
// ---- the list of extra actions ----
function extra(s,geo){const g=geoOf(geo),o=s.operatives[s.current];if(!o||o.removed||!isBC(s,o))return[];
const left=aplEff(o)-o.spent,out=[],done=k=>o.done.includes(k),add=(kind,marker,more)=>out.push({type:'opAct',kind,operativeId:o.id,player:o.owner,marker,...(more||{})});
const inCr=g.inEnemyControlRange(s,o.id),foes=alive(s,oppo(s,o.owner)),friends=alive(s,o.owner).filter(x=>x.id!==o.id&&isBC(s,x));
if(servitor(o)&&!o.transferred&&aplEff(o)>=2){if(NEURO(s,o.owner))add('transferPower',undefined,{free:true});if(left>=1)add('transferPower');}
if(left<1||inCr)return out;
if(o.typeId==='technoarcheologist'&&!done('omniscanner'))for(const t of foes)if(gap(o,t)<=8||vis(g,o,t))add('omniscanner',t.id);
if(o.typeId==='auto-proxy'&&!done('gaze'))for(const t of foes)if(vis(g,o,t))add('gaze',t.id);
if(o.typeId==='servitor-underseer'){const aps=alive(s,o.owner).filter(x=>x.typeId==='auto-proxy');
 if(!done('datacoronal'))add('datacoronal');
 const used=o.ovUsed||[];if(used.length<2)for(const t of friends)if(servitor(t)&&!used.includes(t.id)&&(gap(o,t)<=6||aps.some(a=>gap(a,t)<=6))){
  if(aplEff(t)>=2&&t.netTp!==s.tp&&!t.counteracted)for(const order of['engage','conceal'])add('override',t.id,{mode:'counter',order});
  add('override',t.id,{mode:'dash'});}}
if(o.typeId==='technomedic'&&!done('repair'))for(const t of alive(s,o.owner)){if(t.id!==o.id&&isBC(s,t)&&t.wounds<t.maxWounds&&t.mechaTp!==s.tp&&gap(o,t)<=1&&vis(g,o,t))add('repair',t.id);}
return out;}
function netList(s){const n=s.netChoose,out=[];for(const id of n.cands)for(const order of['engage','conceal'])out.push({type:'netPick',player:n.player,operativeId:id,order});out.push({type:'netSkip',player:n.player});return out;}
function freeDashList(s,geo){const T=s.operatives[s.free.op];if(!T||T.removed)return null;const g=geoOf(geo),out=actionOpts(s,T,'dash',g).map(a=>({...a,type:'freeAct'}));out.push({type:'freeSkip',player:T.owner});return out;}
const _la=legalActions;legalActions=function(s,geo){
 try{if(s&&s.phase==='firefight'&&s.netChoose&&s.netChoose.stage==='pick'&&!busy(s))return netList(s);
  if(s&&s.free&&s.free.dash&&s.phase==='firefight'&&!busy(s)){const f=freeDashList(s,geo);if(f)return f;}}catch(e){}
 const g=geo?withGaze(geo):geo,base=_la(s,g);
 try{if(s&&s.phase==='firefight'&&s.current&&!busy(s)&&!s.mode&&!s.free&&!s.netChoose){const ex=extra(s,geo);if(ex.length)return[...base,...ex];}}catch(e){}
 return base;};
// ---- applying ----
const sameAct=(a,b)=>a.type===b.type&&a.kind===b.kind&&a.operativeId===b.operativeId&&a.marker===b.marker&&a.mode===b.mode&&a.order===b.order&&!!a.free===!!b.free;
function endOf(s,ev,o){o.aplPen=0;s.manip={};if(o.stunActive){o.stun=false;o.stunActive=false;}o.sermonAct=false;eqEndActivation(s);o.ready=false;s.current=null;ev.push({t:'expended',operativeId:o.id});}
function mine(state,action,geo){const L=legalActions(state,geo);if(!L.some(a=>sameAct(a,action)))throw new Error('illegal action: '+action.kind);
 const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],t=action.marker?s.operatives[action.marker]:null,g=geoOf(geo),rng=createRng(s.rng);let n=null;
 const spend=()=>{o.spent+=1;o.done.push(action.kind);};
 switch(action.kind){
 case'transferPower':if(action.free){s.neuroTp=s.neuroTp||{};s.neuroTp[o.owner]=s.tp;}else o.spent+=1;o.transferred=true;break;
 case'omniscanner':spend();t.omni=[...new Set([...(t.omni||[]),o.owner])];break;
 case'gaze':spend();t.gaze={owner:o.owner,tp:s.tp};break;
 case'datacoronal':{spend();const aps=alive(s,o.owner).filter(x=>x.typeId==='auto-proxy'),grp=alive(s,o.owner).filter(x=>isBC(s,x)&&(x.id===o.id||gap(o,x)<=6||aps.some(a=>a.id===x.id||gap(a,x)<=6))),mk=(s.mission&&s.mission.markers)||(s.joint&&s.joint.markers)||[];
  const c=mk.filter(m=>grp.some(x=>g.contests(s,x.id,m))).length,r=D3(rng);n={roll:r,markers:c,cp:r<=c};if(n.cp)s.cp[o.owner]+=1;break;}
 case'override':{o.ovUsed=[...(o.ovUsed||[]),t.id];
  if(action.mode==='counter'){t.order=action.order;t.netTp=s.tp;t.counteracted=true;s.free={op:t.id,by:o.id,net:true};}else s.free={op:t.id,by:o.id,dash:true};
  spend();break;}
 case'repair':{spend();n=D3(rng)+3;t.wounds=Math.min(t.maxWounds,t.wounds+n);break;}}
 s.rng=rng.state;ev.push({t:'opAct',kind:action.kind,operativeId:o.id,target:action.marker,mode:action.mode,order:action.order,n});return{state:s,events:ev};}
// Network Counteract after an activation of a servitor that used Transfer Power
function endWithNet(state,action,geo){const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId];endOf(s,ev,o);
 const c=alive(s,o.owner).filter(x=>x.id!==o.id&&isBC(s,x)&&servitor(x)&&aplEff(x)>=2&&x.netTp!==s.tp&&!x.counteracted&&!x.removed).map(x=>x.id);
 if(!c.length){removeDead(s,ev);advance(s,ev);return{state:s,events:ev};}
 s.netChoose={stage:'pick',player:o.owner,from:o.id,cands:c};return{state:s,events:ev};}
function net(state,action){const L=legalActions(state);if(!L.some(a=>a.type===action.type&&a.operativeId===action.operativeId&&a.order===action.order))throw new Error('illegal action: '+action.type);
 const s=structuredClone(state),ev=[];
 if(action.type==='netSkip'){s.netChoose=null;removeDead(s,ev);advance(s,ev);return{state:s,events:ev};}
 const t=s.operatives[action.operativeId];t.order=action.order;t.netTp=s.tp;t.counteracted=true;s.free={op:t.id,by:s.netChoose.from,net:true};s.netChoose.stage='act';ev.push({t:'opAct',kind:'netCounter',operativeId:t.id,order:t.order});return{state:s,events:ev};}
function freeDash(state,action,geo){const L=legalActions(state,geo);if(!L.some(a=>a.type==='freeAct'&&a.kind==='dash'&&a.operativeId===action.operativeId))throw new Error('illegal action: dash');
 const s=structuredClone(state),ev=[],T=s.operatives[action.operativeId],g=geoOf(geo),v=g.validateMove(s,T.id,'dash',action.path,{cap:3});if(!v.ok)throw new Error('illegal move: '+v.reason);
 T.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)T.lv=v.lv;ev.push({t:'move',operativeId:T.id,kind:'dash',cost:v.cost,end:v.end,path:action.path});s.free=null;settle(s,ev);return{state:s,events:ev};}
const KINDS=new Set(['transferPower','omniscanner','gaze','datacoronal','override','repair']);
function finish(r){try{const s=r.state;
 if(s.netChoose&&s.netChoose.stage==='act'&&!s.free&&!s.react&&!s.fight&&!s.blazePend){s.netChoose=null;removeDead(s,r.events);advance(s,r.events);}
 if(!s.fight&&!s.react)for(const o of Object.values(s.operatives))if(o.mechaImm)o.mechaImm=false;}catch(e){}return r;}
const _aa=applyAction;applyAction=function(state,action,geo){
 const g=geo?withGaze(geo):geo;
 if(action&&action.type==='opAct'&&KINDS.has(action.kind))return finish(mine(state,action,g));
 if(action&&(action.type==='netPick'||action.type==='netSkip'))return finish(net(state,action));
 if(action&&action.type==='freeAct'&&state.free&&state.free.dash)return finish(freeDash(state,action,g));
 if(action&&action.type==='endActivation'&&state.current&&!state.netChoose){const o=state.operatives[state.current];if(o&&isBC(state,o)&&o.transferred)return endWithNet(state,action,g);}
 const r=_aa(state,action,g);
 try{if(action&&action.type==='activate'){const o=r.state.operatives[action.operativeId];if(o){o.transferred=false;o.ovUsed=[];}}}catch(e){}
 return finish(r);};
// ---- passive rules ----
const _psf=plShootFx;plShootFx=function(s,att,tgt,w){const r=_psf(s,att,tgt,w);
 try{if(isBC(s,att)){const g=GEO||defaultGeo;if(tgt.omni&&tgt.omni.includes(att.owner))r.wr.push({id:'ceaseless'});if(w&&w.type==='ranged'){if(eyeOn(s,att,tgt,g))r.wr.push({id:'saturate'});if(gazeOn(s,att,tgt))r.wr.push({id:'seek-light'});}}}catch(e){}return r;};
const _pmf=plMeleeFx;plMeleeFx=function(s,me,isAtt){const wr=_pmf(s,me,isAtt);
 try{if(isBC(s,me)&&s.fight){const f=s.fight,opp=s.operatives[me.id===f.attackerId?f.defenderId:f.attackerId];if(opp&&opp.omni&&opp.omni.includes(me.owner))wr.push({id:'ceaseless'});if(eqHas(s,me.owner,'electromantic-capacitors')&&!isAtt)wr.push({id:'severe'});}}catch(e){}return wr;};
// Mechanosuture Array (used automatically): a Battleclade operative that would be incapacitated stays at 1 wound for the rest of the action
const _rd=removeDead;removeDead=function(s,ev){
 try{const g=GEO||defaultGeo;for(const o of Object.values(s.operatives)){if(o.removed||o.wounds>0||!isBC(s,o))continue;if(o.mechaImm){o.wounds=1;continue;}
  if(g.inEnemyControlRange(s,o.id))continue;
  const med=Object.values(s.operatives).find(m=>m.owner===o.owner&&m.typeId==='technomedic'&&!m.removed&&m.placed!==false&&m.id!==o.id&&m.mechaTp!==s.tp&&gap(m,o)<=3&&vis(g,m,o)&&!g.inEnemyControlRange(s,m.id));
  if(med){o.wounds=1;o.mechaImm=true;med.mechaTp=s.tp;ev.push({t:'opAct',kind:'mecha',operativeId:med.id,target:o.id});}}}catch(e){}
 return _rd(s,ev);};
// Electromantic Capacitors: melee weapons of the team get Shock for the whole battle (Severe when retaliating is added in plMeleeFx)
const _cg=createGame;createGame=function(o){const s=_cg(o);
 try{for(const x of Object.values(s.operatives))if(isBC(s,x)&&eqHas(s,x.owner,'electromantic-capacitors'))for(const w of x.weapons)if(w.type==='melee'&&!(w.wr||[]).some(r=>r.id==='shock'))w.wr=[...(w.wr||[]),{id:'shock'}];}catch(e){}return s;};
// ---- texts ----
const _lbl=lbl;lbl=function(a){
 if(a&&a.type==='netPick'){const t=S.operatives[a.operativeId];return loc('act.netPick')+': '+t.name+' ('+t.id+') · '+loc('order.'+a.order);}
 if(a&&a.type==='netSkip')return loc('act.netSkip');
 if(a&&a.type==='opAct'&&a.kind==='override'){const t=S.operatives[a.marker];return loc('act.override')+' → '+(t?t.name+' ('+t.id+')':'')+' · '+(a.mode==='dash'?'Dash':'Network Counteract '+loc('order.'+a.order));}
 if(a&&a.type==='opAct'&&a.kind==='transferPower')return loc('act.transferPower')+(a.free?' (0 AP)':'');
 return _lbl(a);};
const L2={cs:{'act.transferPower':'Transfer Power (1 AP, pak Network Counteract)','act.omniscanner':'Omniscanner (Ceaseless proti cíli)','act.gaze':'Gaze of the Omnissiah (Seek Light, bez Obscured)','act.datacoronal':'Datacoronal Accumulator (možný 1 CP)','act.override':'Network Override','act.repair':'Expedient Repair (léčit D3+3)','act.netPick':'Network Counteract','act.netSkip':'Přeskočit Network Counteract'},
 en:{'act.transferPower':'Transfer Power (1 AP, then Network Counteract)','act.omniscanner':'Omniscanner (Ceaseless against the target)','act.gaze':'Gaze of the Omnissiah (Seek Light, no Obscured)','act.datacoronal':'Datacoronal Accumulator (maybe 1 CP)','act.override':'Network Override','act.repair':'Expedient Repair (heal D3+3)','act.netPick':'Network Counteract','act.netSkip':'Skip Network Counteract'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
const _fmt=fmt;fmt=function(e){if(e.t==='opAct'){const o=nm(e.operativeId),t=e.target?nm(e.target):'';switch(e.kind){
 case'transferPower':return o+': Transfer Power';
 case'netCounter':return nm(e.operativeId)+': Network Counteract ('+loc('order.'+e.order)+')';
 case'omniscanner':return o+': Omniscanner → '+t+' (Ceaseless pro tým)';
 case'gaze':return o+': Gaze of the Omnissiah → '+t+' (Seek Light, bez Obscured do konce kola)';
 case'datacoronal':return o+': Datacoronal Accumulator – D3 '+(e.n?e.n.roll:'?')+' vs. markery '+(e.n?e.n.markers:'?')+(e.n&&e.n.cp?' → +1 CP':' → nic');
 case'override':return o+': Network Override → '+t+' ('+(e.mode==='dash'?'Dash':'Network Counteract, '+loc('order.'+e.order))+')';
 case'repair':return o+': Expedient Repair → '+t+' (+'+e.n+' zranění)';
 case'mecha':return o+': Mechanosuture Array zachránil '+t+' (1 zranění zůstává)';}}return _fmt(e);};
if(window.__opact&&window.__opact.KINDS){Object.assign(window.__opact.KINDS,{omniscanner:'omniscanner',gaze:'gaze-of-the-omnissiah',datacoronal:'datacoronal-accumulator',override:'network-override',repair:'expedient-repair'});}
try{const T=window.__ui12&&window.__ui12.TIPS;if(T)Object.assign(T,{
 'omniscanner':{cs:'Omniscanner: 1 AP, nepřítel viditelný nebo do 8″ dostane token; tvoji Battleclade proti němu mají Ceaseless.',en:'Omniscanner: 1 AP, an enemy visible or within 8″ gets a token; your Battleclade have Ceaseless against it.'},
 'gaze-of-the-omnissiah':{cs:'Gaze of the Omnissiah: 1 AP, viditelný nepřítel do konce kola: dálkové zbraně Battleclade mají Seek Light a cíl nemůže být Obscured.',en:'Gaze of the Omnissiah: 1 AP, a visible enemy until the end of the turning point: Battleclade ranged weapons have Seek Light and it cannot be obscured.'},
 'datacoronal-accumulator':{cs:'Datacoronal Accumulator: 1 AP, hoď D3; je-li výsledek nejvýš tolik, kolik markerů drží Battleclade do 6″ od Underseera / Auto-Proxy, získáš 1 CP.',en:'Datacoronal Accumulator: 1 AP, roll a D3; if it is at most the number of objective markers contested by Battleclade within 6″ of the Underseer / Auto-Proxy, gain 1 CP.'},
 'network-override':{cs:'Network Override: 1 AP, Servitor do 6″ od Underseera nebo Auto-Proxy hned provede Network Counteract, nebo zdarma Dash. Dvakrát za aktivaci, pokaždé jiný Servitor.',en:'Network Override: 1 AP, a Servitor within 6″ of the Underseer or an Auto-Proxy takes a Network Counteract or a free Dash. Twice per activation, each time a different Servitor.'},
 'expedient-repair':{cs:'Expedient Repair: 1 AP, spojenec Battleclade v dosahu kontroly se vyléčí o D3+3.',en:'Expedient Repair: 1 AP, a friendly Battleclade operative in control range heals D3+3.'},
 'achillan-eye':{cs:'Achillan Eye: když střílíš na nepřítele, kterého vidí Auto-Proxy (mimo dosah nepřítele), mají dálkové zbraně Saturate.',en:'Achillan Eye: ranged weapons have Saturate against an enemy visible to an Auto-Proxy (not in enemy control range).'},
 'mechanosuture-array':{cs:'Mechanosuture Array: jednou za kolo místo vyřazení spojence do 3″ zůstane 1 zranění do konce akce (používá se automaticky).',en:'Mechanosuture Array: once per turning point an ally within 3″ stays at 1 wound for the rest of the action instead of being incapacitated (used automatically).'}});}catch(e){}

const _uc=unitCard;unitCard=function(add,h,L){
 if(S.netChoose&&S.netChoose.stage==='pick'&&L.some(a=>a.type==='netPick'||a.type==='netSkip')){
  h(loc('act.netPick'));add(E('p','hint',T2('Po aktivaci smí jiný Servitor zdarma provést akci za 1 AP (pohyb nejvýše 2″). Nejdřív zvol jeho příkaz.','After the activation another Servitor may take a free 1 AP action (move up to 2″). Choose its order first.')));
  const groups={};for(const a of L.filter(x=>x.type==='netPick'))(groups[a.operativeId]=groups[a.operativeId]||[]).push(a);
  for(const[id,arr]of Object.entries(groups)){const t=S.operatives[id],row=E('div','row');row.appendChild(E('span','',t.name+' ('+id+')  '));for(const a of arr){const b=btn(loc('order.'+a.order),()=>doApply(a));b.style.fontSize='14px';row.appendChild(b);}add(row);}
  const sk=L.find(x=>x.type==='netSkip');if(sk)add(btn(loc('act.netSkip'),()=>doApply(sk),'pri'));return;}
 _uc(add,h,L);};
}
