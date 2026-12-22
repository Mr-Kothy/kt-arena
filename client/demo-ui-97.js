// ACTION LIST IN THE PANEL "Akce" (build 136; renamed from "Průběh" in build 166). When the active operative is selected in the firefight, the panel shows what it can do now:
// 1) A line with its weapons: ONE ranged and ONE melee weapon (engine pregame.js keeps one melee and at most one ranged weapon of every operative, build 166/167). Profiles of one weapon, written as "name (profile)" (Plasma gun (standard) / (supercharge), Twin hand flamers (focused) / (twin torrent)),
//    are shown as ONE weapon with its profiles; the same name with a different TYPE in the brackets (Brazier of holy fire (ranged) / (melee)) is a ranged and a melee weapon, never merged.
// 2) The six basic actions in a fixed order: Reposition, Dash, Fall Back, Charge, Shoot, Fight. An action the engine offers (legalActions) is lit; an action it does not offer is dimmed and says why (Conceal, control range of an enemy, no AP, already done, no target, no weapon, build 167: targets out of the range of the weapon).
//    Movement actions are done by dragging the operative on the map (the preview chooses the combination, as before): a click on their row only reminds this.
//    BUILD 166: SHOOT is a two-step choice. A click on the row opens the list of TARGETS (step 1/2); a click on a target opens the WEAPONS that can shoot it (step 2/2; when only one weapon can, the shot is made at once). "Other target" goes back. The mouse over a target highlights it on the map (demo-ui-22 hover). Fight lists its targets as before.
//    BUILD 167: the clicks of the choice are guarded (an exception is reported by the error box of demo-ui-90 and as a message), so a failure of the choice is visible instead of silent.
// 3) Everything else the engine offers in this activation (markers, mission and equipment actions, special actions of the operative or of the map) is listed under "Special actions", one button each. BUILD 166: when such an action has several targets (or several weapons) the group is ONE button; its click shows the targets, then the weapons (the same two steps). A group with one possible target keeps its direct buttons.
// 4) End activation, Undo and the ploy buttons stay as they were. Before the activation (choosing Engage / Conceal) and during reactions, fights and other decisions the old panel is used.
(()=>{
const KINDS=['reposition','dash','fallBack','charge','shoot','fight'],MOVE=['reposition','dash','fallBack','charge'];
const base=n=>String(n).replace(/\s*\(([^)]*)\)\s*$/,''),prof=(n,type)=>{const m=/\(([^)]*)\)\s*$/.exec(n);const p=m?m[1]:'';return(p==='ranged'||p==='melee'||(type==='m'&&p==='melee'))?'':p;};
const stats=w=>'A'+w.atk+' · '+w.hit+'+ · '+w.dmg[0]+'/'+w.dmg[1]+((w.wr&&w.wr.length)?' · '+w.wr.map(r=>r.id+(r.x!==undefined?' '+r.x:'')).join(', '):'');
function families(o,type){const f=[];o.weapons.forEach((w,i)=>{if(w.type!==type)return;const b=base(w.name);let g=f.find(x=>x.base===b);if(!g){g={base:b,items:[]};f.push(g);}g.items.push({i,w,p:prof(w.name,type)});});return f;}
const ap=k=>{try{return ACTIONS[k].ap;}catch(e){return k==='fallBack'?2:1;}};
const NAME=k=>{try{const v=loc('act.'+k);return v&&v!=='act.'+k?v:k;}catch(e){return k;}};
function shootWhy(o){try{const ts=geo.shootTargets(S,o.id);if(!ts.length)return T2('žádný platný cíl','no valid target');
 const rs=o.weapons.filter(w=>w.type==='ranged').map(w=>{let m={};try{m=wrMap(w)||{};}catch(e){}return m.range;});
 if(rs.length&&rs.every(r=>r!==undefined)){const mx=Math.max(...rs),near=Math.min(...ts.map(t=>geo.distance(S,o.id,t)));if(near>mx+1e-9)return T2('cíle jsou mimo dosah zbraně (Range '+mx+'″, nejbližší cíl '+near.toFixed(1)+'″)','targets are out of weapon range (Range '+mx+'″, nearest target '+near.toFixed(1)+'″)');}}catch(e){}
 return T2('žádný platný cíl','no valid target');}
function why(o,k,L){const has=r=>(o.done||[]).some(d=>r.test(String(d))),left=(typeof aplEff==='function'?aplEff(o):o.apl)-o.spent;let inCr=false;try{inCr=geo.inEnemyControlRange(S,o.id);}catch(e){}
 if(left<ap(k))return T2('nedost. AP ('+left+' z '+ap(k)+')','not enough AP ('+left+' of '+ap(k)+')');
 if(k==='reposition'){if(inCr)return T2('v dosahu kontroly nepřítele','in enemy control range');if(has(/repo/i)||has(/fall/i)||has(/charge/i))return T2('už proběhl pohyb (Reposition / Fall Back / Charge)','a move was already made (Reposition / Fall Back / Charge)');}
 if(k==='dash'){if(inCr)return T2('v dosahu kontroly nepřítele','in enemy control range');if(has(/dash/i)||has(/charge/i))return T2('už byl Dash nebo Charge','Dash or Charge already done');}
 if(k==='fallBack'){if(!inCr)return T2('jen v dosahu kontroly nepřítele','only in enemy control range');if(has(/fall/i)||has(/repo/i)||has(/charge/i))return T2('už proběhl pohyb','a move was already made');}
 if(k==='charge'){if(o.order==='conceal')return T2('Conceal: bez Charge','Conceal: no Charge');if(inCr)return T2('v dosahu kontroly nepřítele','in enemy control range');if(has(/repo/i)||has(/dash/i)||has(/fall/i)||has(/charge/i))return T2('po jiném pohybu nejde','not after another move');}
 if(k==='shoot'){if(!o.weapons.some(w=>w.type==='ranged'))return T2('nemá střeleckou zbraň','no ranged weapon');if(o.order==='conceal')return T2('Conceal: střelba jen se zbraní Silent','Conceal: only Silent weapons shoot');if(inCr)return T2('v dosahu kontroly nepřítele','in enemy control range');return shootWhy(o);}
 if(k==='fight'){if(!o.weapons.some(w=>w.type==='melee'))return T2('nemá zbraň na blízko','no melee weapon');if(!inCr)return T2('nikdo v dosahu kontroly','nobody in control range');}
 return T2('teď nelze','not available now');}
// ---- build 166: two-step choice (target, then weapon) ----
let pick=null,pkKey='';
const tn=t=>(S.operatives[t]?nm(t):String(t));
const tkey=a=>a.target||a.marker||'';
const hv=(b,id)=>{if(!S.operatives[id])return;b.onmouseenter=()=>{try{window.__ui23.setHv(id);}catch(e){}};b.onmouseleave=()=>{try{window.__ui23.setHv(null);}catch(e){}};};
const wLabel=(o,a)=>{const w=o.weapons[a.weapon];if(!w)return lbl(a);const p=prof(w.name,w.type);return base(w.name)+(p?' ('+p+')':'')+' · '+stats(w);};
const guard=(f,tag)=>function(){try{return f.apply(this,arguments);}catch(e){try{window.__ktReport&&window.__ktReport(tag,e);}catch(x){}try{toast(T2('Chyba: ','Error: ')+(e&&e.message||e));}catch(x){}}};
const runAct=guard(a=>{pick=null;if(MOVEKINDS.includes(a.kind)){pend=a;path=[];render();}else if(a.kind==='smokeGrenade'){smokeMode=a;msg=loc('smoke.hint');render();}else doApply(a);},'ui-97 action');
function picker(o,list,withBack){const box=E('div','');box.style.cssText='margin:2px 0 6px 26px';
 const tg=[...new Set(list.map(tkey))];
 if(!pick.t){box.appendChild(E('div','hint','1/2 · '+T2('Vyber cíl','Pick a target')));const rw=E('div','row');
  for(const t of tg){const acts=list.filter(a=>tkey(a)===t),b=btn(tn(t),guard(()=>{if(acts.length===1)runAct(acts[0]);else{pick.t=t;render();}},'ui-97 target'));b.style.fontSize='14px';hv(b,t);rw.appendChild(b);}box.appendChild(rw);}
 else{box.appendChild(E('div','hint','2/2 · '+T2('Vyber zbraň proti ','Pick a weapon against ')+tn(pick.t)));const rw=E('div','row');
  for(const a of list.filter(a=>tkey(a)===pick.t)){const b=btn(a.weapon!==undefined?wLabel(o,a):lbl(a),()=>runAct(a));b.style.fontSize='14px';rw.appendChild(b);}box.appendChild(rw);
  const bk=btn('‹ '+T2('Jiný cíl','Other target'),()=>{pick.t=null;render();},'ghost');bk.style.fontSize='13px';box.appendChild(bk);}
 return box;}
function groupUI(o,k,arr){const tks=[...new Set(arr.map(tkey).filter(Boolean))],ws=[...new Set(arr.map(a=>a.weapon).filter(w=>w!==undefined))];
 if(tks.length<2&&ws.length<2)return null;if(!tks.length)return null;
 const box=E('div',''),key='g:'+k,open=!!(pick&&pick.k===key);box.appendChild(E('div','hint',k));
 const b=btn(k+(open?'':' …'),()=>{pick=open?null:{k:key,t:null};render();},open?'pri':'');b.style.fontSize='14px';box.appendChild(b);
 if(open)box.appendChild(picker(o,arr,true));return box;}
function build(o,L){const out=[],H=t=>out.push(['h',t]),A=e=>out.push(['e',e]);
 const kk=o.id+'|'+(o.done||[]).length+'|'+o.spent+'|'+S.tp;if(kk!==pkKey){pkKey=kk;pick=null;}
 const left=(typeof aplEff==='function'?aplEff(o):o.apl)-o.spent;
 H(T2('Akce operativce','Operative actions')+' · AP '+left+' · '+(o.order==='conceal'?'Conceal':'Engage'));
 // weapons
 const wl=E('div','hint');wl.style.fontSize='12px';
 for(const[type,lab]of[['ranged',T2('Střelná','Ranged')],['melee',T2('Na blízko','Melee')]]){const f=families(o,type);if(!f.length){const d=E('div','',lab+': —');wl.appendChild(d);continue;}
  for(const g of f){const d=E('div','');d.appendChild(E('b','',lab+': '+g.base));const t=g.items.map(it=>(it.p?it.p+' ':'')+stats(it.w)).join('  |  ');d.appendChild(E('span','',' — '+t));wl.appendChild(d);}}
 A(wl);
 // basic actions
 const cont=E('div','acts');
 for(const k of KINDS){const list=L.filter(a=>a.type==='performAction'&&a.kind===k&&a.operativeId===o.id),on=list.length>0;
  const row=E('div','ar '+(on?'on':'off'));row.appendChild(E('span','az',on?'▶':'·'));row.appendChild(E('b','an',NAME(k)));row.appendChild(E('span','ab',on?(MOVE.includes(k)?T2('táhni operativce na mapě','drag the operative on the map'):(k==='shoot'?T2('klikni a vyber cíl a zbraň','click, then pick a target and a weapon'):'')):why(o,k,L)));row.appendChild(E('span','ap',ap(k)+' AP'));cont.appendChild(row);
  if(MOVE.includes(k)){if(on)row.onclick=()=>toast(T2('Pohyb: táhni operativce na mapě (nebo klikni na místo a potvrď druhým kliknutím).','Move: drag the operative on the map (or click a spot and confirm with a second click).'));continue;}
  if(!on)continue;
  if(k==='shoot'){row.onclick=guard(()=>{pick=(pick&&pick.k==='shoot')?null:{k:'shoot',t:null};render();},'ui-97 shoot row');if(pick&&pick.k==='shoot')cont.appendChild(picker(o,list,true));}
  else{const box=E('div','');box.style.cssText='margin:2px 0 6px 26px';const rw=E('div','row');for(const a of list){const b=btn(a.target?'→ '+nm(a.target):lbl(a),()=>doApply(a));b.style.fontSize='14px';hv(b,a.target);rw.appendChild(b);}box.appendChild(rw);cont.appendChild(box);}}
 A(cont);
 // special actions
 const rest=L.filter(a=>a.type!=='activate'&&a.type!=='ploy'&&a.type!=='endActivation'&&a.type!=='declineCounteract'&&!(a.type==='performAction'&&KINDS.includes(a.kind))&&!(a.kind&&MOVEKINDS.includes(a.kind)&&a.type==='performAction'));
 const groups={};for(const a of rest){const k=(a.type==='counteract'?'Counteract: ':'')+NAME(a.kind||a.type);(groups[k]=groups[k]||[]).push(a);}
 const keys=Object.keys(groups);
 if(keys.length){H(T2('Speciální akce','Special actions'));for(const k of keys){const g=groupUI(o,k,groups[k]);if(g){A(g);continue;}
  const box=E('div','');box.appendChild(E('div','hint',k));const rw=E('div','row');for(const a of groups[k]){const b=btn(lbl(a),()=>runAct(a));b.style.fontSize='14px';rw.appendChild(b);}box.appendChild(rw);A(box);}}
 return out;}
const _uc=unitCard;
unitCard=function(add,h,L){
 let items=null;
 try{if(mode==='game'&&!PG&&S&&S.phase==='firefight'&&S.current&&selOp===S.current&&!pend&&!S.fight&&!S.react&&!S.free&&!S.rally&&!S.blazePend&&!S.netChoose&&!S.retro){const o=S.operatives[S.current];if(o&&!o.removed)items=build(o,L);}}catch(e){items=null;try{window.__ktReport&&window.__ktReport('ui-97',e);}catch(x){}}
 if(!items)return _uc(add,h,L);
 for(const[t,x]of items){if(t==='h')h(x);else add(x);}
 add(E('p','hint',loc('hint.drag')));
 for(const a of L)if(a.type==='endActivation')add(btn(lbl(a),()=>doApply(a),'pri'));
 if(undoStack.length)add(btn(loc('btn.undo'),undoMove,'ghost'));
 ployButtons(add,h,L);};
})();
