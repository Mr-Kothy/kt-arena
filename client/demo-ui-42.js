
{
const T=()=>(window.__ui12&&window.__ui12.TIPS)||{};
const cap=id=>String(id).split('-').map((w,i)=>w&&i&&['the','of','to'].includes(w)?w:(w?w[0].toUpperCase()+w.slice(1):w)).join(' ');
const oppo=(s,p)=>s.order.find(x=>x!==p);
const rad=o=>o.baseMm/2/25.4;
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rad(a)-rad(b);
const aliveOps=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const teamOfOp=(s,o)=>(s.teams||{})[o.owner];
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return true;}};
const NOTYET={'canoptek-control':1,'molecular-breach':1};
const KINDS={incentivise:'incentivise',changeOrder:'trained-assassin',medikit:'medikit',overcharge:'overcharge',cranial:'cranial-overload',beam:'nanoscarab-beam',disturb:'geomantic-disturbance'};
const D3=r=>Math.ceil(r.d6()/2);
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
if(!s||s.phase!=='firefight'||!s.current||s.react||s.fight||s.mode||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch)))return base;
const o=s.operatives[s.current];if(!o||o.removed||aplEff(o)-o.spent<1)return base;const g=geo||GEO||defaultGeo;if(g.inEnemyControlRange(s,o.id))return base;
const q=oppo(s,o.owner),tm=teamOfOp(s,o),out=[],done=k=>o.done.includes(k),add=(kind,target,extra)=>out.push({type:'opAct',kind,operativeId:o.id,player:o.owner,marker:target,...(extra||{})});
const friends=aliveOps(s,o.owner).filter(x=>x.id!==o.id);
if(o.typeId==='cherub'&&!done('incentivise')){let orId=null;try{const or=plOrator(s,o.owner);orId=or&&or.id;}catch(e){}
for(const t of friends)if(teamOfOp(s,t)==='sanctifiers'&&!['confessor','death-cult-assassin','miraculist'].includes(t.typeId)&&t.id!==orId&&gap(o,t)<=2&&vis(g,o,t))add('incentivise',t.id);}
if(o.typeId==='death-cult-assassin'&&!done('changeOrder'))add('changeOrder');
if(o.typeId==='salvationist'&&!done('medikit'))for(const t of friends)if(teamOfOp(s,t)==='sanctifiers'&&t.wounds<t.maxWounds&&gap(o,t)<=2)add('medikit',t.id);
if(o.typeId==='accelerator'){if(!done('overcharge'))for(const t of friends)if(teamOfOp(s,t)==='canoptek-circle'&&gap(o,t)<=3&&vis(g,o,t))add('overcharge',t.id);
if(!done('cranial'))for(const t of aliveOps(s,q))if(gap(o,t)<=3&&vis(g,o,t))add('cranial',t.id);}
if(o.typeId==='reanimator'&&!done('beam')&&o.beamTp!==s.tp)for(const t of[o,...friends])if(teamOfOp(s,t)==='canoptek-circle'&&t.wounds<t.maxWounds&&t.reanimTp!==s.tp&&(t.id===o.id||(gap(o,t)<=6&&vis(g,o,t))))add('beam',t.id);
if(o.typeId==='geomancer'&&o.order==='engage'&&!done('disturb'))add('disturb',undefined,{needPos:true});
return out.length?[...base,...out]:base;};
const _aa=applyAction;applyAction=function(state,action,geo){
if(action&&action.type==='opAct'){if(!legalActions(state,geo).some(a=>a.type==='opAct'&&a.kind===action.kind&&a.operativeId===action.operativeId&&a.marker===action.marker))throw new Error('illegal action: '+action.kind);
const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],t=action.marker?s.operatives[action.marker]:null,rng=createRng(s.rng);let n=null;
if(action.kind==='disturb'&&typeof action.x!=='number')throw new Error('klikni na mapu');
o.spent+=1;o.done.push(action.kind);
if(action.kind==='incentivise')t.aplNext=(t.aplNext||0)+1;
else if(action.kind==='overcharge')t.aplNext=(t.aplNext||0)+1;
else if(action.kind==='cranial')t.aplNext=(t.aplNext||0)-1;
else if(action.kind==='changeOrder')o.order=o.order==='engage'?'conceal':'engage';
else if(action.kind==='medikit'){n=D3(rng)+D3(rng);t.wounds=Math.min(t.maxWounds,t.wounds+n);}
else if(action.kind==='beam'){n=D3(rng)+D3(rng)+D3(rng);t.wounds=Math.min(t.maxWounds,t.wounds+n);o.beamTp=s.tp;}
else if(action.kind==='disturb'){const g=geo||GEO||defaultGeo,x=action.x,y=action.y;if(Math.hypot(o.pos.x-x,o.pos.y-y)-rad(o)>8)throw new Error('bod je dál než 8″');
if(!TERRAIN.some(tt=>ptPoly([x,y],tt.poly)<=0.3))throw new Error('bod musí ležet na terénu');
const hits=[];for(const v of Object.values(s.operatives)){if(v.removed||v.placed===false)continue;if(Math.hypot(v.pos.x-x,v.pos.y-y)-rad(v)<=2){const r=rng.d6()+rng.d6();hits.push({id:v.id,roll:r});if(r>v.wounds)v.wounds-=r-v.wounds;}}
n=hits;}
s.rng=rng.state;ev.push({t:'opAct',kind:action.kind,operativeId:o.id,target:action.marker,n});
if(action.kind==='disturb')settle(s,ev);
return{state:s,events:ev};}
const r=_aa(state,action,geo);
try{if(action&&action.type==='activate'){const o=r.state.operatives[action.operativeId];if(o&&o.aplNext){o.aplPen=(o.aplPen||0)-o.aplNext;o.aplNext=0;}}}catch(e){}
return r;};
const _lbl=lbl;lbl=function(a){if(a&&a.type==='opAct'){const t=a.marker&&S.operatives[a.marker];return loc('act.'+a.kind)+(t?' → '+t.name+' ('+t.id+')':'');}return _lbl(a);};
const _da=doApply;doApply=function(a,k){if(a&&a.type==='opAct'&&a.needPos&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: bod na terénu do 8″ od operativce.','Click the map: a terrain point within 8″ of the operative.');render();return;}return _da(a,k);};
const L2={cs:{'act.incentivise':'Incentivise (+1 APL spojenci)','act.changeOrder':'Trained Assassin (změnit příkaz)','act.medikit':'Medikit (léčit 2D3)','act.overcharge':'Overcharge (+1 APL)','act.cranial':'Cranial Overload (−1 APL nepříteli)','act.beam':'Nanoscarab Beam (léčit 3D3)','act.disturb':'Geomantic Disturbance (výbuch)'},en:{'act.incentivise':'Incentivise (+1 APL)','act.changeOrder':'Trained Assassin (change order)','act.medikit':'Medikit (heal 2D3)','act.overcharge':'Overcharge (+1 APL)','act.cranial':'Cranial Overload (-1 APL)','act.beam':'Nanoscarab Beam (heal 3D3)','act.disturb':'Geomantic Disturbance'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
const _fmt=fmt;fmt=function(e){if(e.t==='opAct'){const o=nm(e.operativeId),t=e.target?nm(e.target):'';switch(e.kind){case'incentivise':return o+': Incentivise → '+t+' (+1 APL při příští aktivaci)';case'overcharge':return o+': Overcharge → '+t+' (+1 APL při příští aktivaci)';case'cranial':return o+': Cranial Overload → '+t+' (−1 APL při příští aktivaci)';case'changeOrder':return o+' mění příkaz';case'medikit':return o+': Medikit → '+t+' (+'+e.n+' zranění)';case'beam':return o+': Nanoscarab Beam → '+t+' (+'+e.n+' zranění)';case'disturb':return o+': Geomantic Disturbance'+(e.n&&e.n.length?' – zásahy: '+e.n.map(h=>nm(h.id)+' ('+h.roll+')').join(', '):' – bez zásahu');}}return _fmt(e);};
const st=document.createElement('style');st.textContent='.abil{border:1px solid var(--line);border-left:3px solid var(--acc);background:var(--panel);padding:4px 8px;margin:0}.abil summary{cursor:pointer;font-family:var(--hd);letter-spacing:.08em;text-transform:uppercase;color:var(--acc)}.abil .ab{margin:5px 0;font-size:12.5px;line-height:1.35;color:#c4cad0}.abil .ab b{color:var(--text);font-family:var(--hd);letter-spacing:.05em;text-transform:uppercase}.abil .ab i{font-style:normal;color:var(--dim);font-size:11px}.abil .ab.off{opacity:.55}';document.head.appendChild(st);
function abilPanel(add,h,L){if(S.phase!=='firefight'||S.fight)return;const id=S.current||selOp,o=id&&S.operatives[id];if(!o||o.removed||o.owner!==S.active)return;
const team=teamOfOp(S,o),def=team&&TEAMDEFS[team]?TEAMDEFS[team].operatives.find(x=>x.id===o.typeId):null;if(!def)return;
const rules=def.rules||[],acts=def.actions||[];if(!rules.length&&!acts.length)return;
const d=E('details','abil');d.open=true;d.appendChild(E('summary','',T2('Schopnosti: ','Abilities: ')+o.name));
for(const a of acts){const kind=Object.keys(KINDS).find(k=>KINDS[k]===a),has=kind&&L.some(x=>x.type==='opAct'&&x.kind===kind&&x.operativeId===o.id);
const row=E('div','ab'+(has?'':' off'));row.appendChild(E('b','',cap(a)+' ⚡ '));const tp=T()[a];row.appendChild(E('span','',tp?tp.cs.replace(/^[^:]+: /,''):''));
row.appendChild(E('br'));row.appendChild(E('i','',has?T2('k dispozici v seznamu akcí výše','available in the action list above'):NOTYET[a]?T2('zatím neimplementováno','not implemented yet'):S.current===o.id?T2('teď nelze (AP, dosah nepřítele, cíl nebo limit)','not available now (AP, enemy range, target or limit)'):T2('aktivuj operativce, abys ji mohl použít','activate the operative to use it')));d.appendChild(row);}
for(const r of rules){const row=E('div','ab');row.appendChild(E('b','',cap(r)+' '));const tp=T()[r];row.appendChild(E('span','',tp?tp.cs.replace(/^[^:]+: /,''):''));d.appendChild(row);}
add(d);}
function counterPanel(add,h,L,cxs){const p=S.active;h('Counteract · '+T2('hráč ','player ')+p);
add(E('p','hint',T2('Vyčerpaný operativec s příkazem Engage smí po akci soupeře provést jednu akci za 1 AP (pohyb nejvýše 2″). Vyber operativce, pak akci, nebo counteract přeskoč.','An expended Engage operative may perform one 1 AP action (move up to 2″). Pick an operative, then an action, or skip.')));
const ids=[...new Set(cxs.map(a=>a.operativeId))];
if(!ids.length)add(E('p','hint',T2('Žádný operativec teď nemůže provést counteract.','No operative can counteract right now.')));
if(!ids.includes(selOp))selOp=ids[0]||null;
if(ids.length){const row=E('div','row');for(const id of ids){const o=S.operatives[id],b=btn(o.name+' ('+id+')',()=>{selOp=id;render();},id===selOp?'pri':'');b.style.fontSize='14px';row.appendChild(b);}add(row);}
const mine=cxs.filter(a=>a.operativeId===selOp),groups={};for(const a of mine)(groups[a.kind]=groups[a.kind]||[]).push(a);
for(const[k,arr]of Object.entries(groups)){h(loc('act.'+k));const row=E('div','row');for(const a of arr){const b=btn(_lbl(a),()=>{if(MOVEKINDS.includes(a.kind)){pend=a;path=[];render();}else if(a.kind==='smokeGrenade'){smokeMode=a;msg=loc('smoke.hint');render();}else doApply(a);});b.style.fontSize='14px';row.appendChild(b);}add(row);}
if(ids.length&&!mine.length)add(E('p','hint',T2('Tento operativec nemá žádnou dostupnou akci.','This operative has no available action.')));
const dec=L.find(a=>a.type==='declineCounteract');if(dec)add(btn(T2('Přeskočit counteract','Skip counteract'),()=>doApply(dec),'pri'));}
const _uc=unitCard;unitCard=function(add,h,L){if(!S.current){const cxs=L.filter(a=>a.type==='counteract');if(cxs.length||L.some(a=>a.type==='declineCounteract')){counterPanel(add,h,L,cxs);return;}}
_uc(add,h,L);try{abilPanel(add,h,L);}catch(e){}};
window.__opact={KINDS};
}
