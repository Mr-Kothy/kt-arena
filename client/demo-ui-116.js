// BUILD 188. SANCTIFIERS, SECOND PART (what demo-ui-115 left open). Wrappers only; an exception is reported with window.__ktReport and the unchanged result is used.
// 1) SCHOLA PROGENIUM DISCIPLINARIAN (Drill Abbot): a friendly Sanctifier within 6 inches of it ignores the effects of being injured (Move, Hit). While an action is applied, maxWounds of such an operative is set to twice its wounds (so it is not injured) and restored in the result. Not done for unique actions (heal would be cut).
// 2) CHERUB: with a Conceal order and in cover it cannot be selected as a valid target for Shoot (also not by Seek), unless the attacker is within 2 inches (geo.shootTargets).
// 3) LEAD THE PROCESSION (Confessor, an Orator, turning point 2+): when it performs Charge, Fall Back or Reposition, the other friendly Sanctifiers that benefit from the Sermon and are visible to it (determined before it moves) can each take a FREE Charge / Fall Back / Reposition of at most 3 inches, one after another (a panel with a skip button); the move must end where the operative still benefits from the Sermon. Automatic (no question).
// 4) IMPERIAL CULT DEVOTION (Reliquant, once per turning point): a ready friendly Sanctifier that is incapacitated visible to and within 6 inches of the Reliquant takes one free action (not Fight, the order becomes Engage) before it is removed. The operative stays on the table with 1 wound during that action and is incapacitated afterwards (the kill counts from the first removal).
// 5) free Fall Back is offered where the rules give it (Miracle, Lead the Procession); free moves of Miracle and Lead the Procession can be 3 inches (cap 3); panels of free actions get their own title.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const isS=(s,o)=>!!o&&(s.teams||{})[o.owner]==='sanctifiers';
const rad=o=>o.baseMm/2/25.4;
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rad(a)-rad(b);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return true;}};
const liv=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const gOf=g=>g||GEO||defaultGeo;
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const MOVEK=new Set(['reposition','dash','fallBack','charge']);

// ---- legal actions: free Fall Back, no Fight ----
function fix(s,g,base){if(!s||s.phase!=='firefight'||!s.free||busy(s))return base;const f=s.free;let out=base;
 if(f.kinds&&f.kinds.includes('fallBack')&&!out.some(a=>a.type==='freeAct'&&a.kind==='fallBack')){const T=s.operatives[f.op];
  if(T&&!T.removed){const saved=s.mode;s.mode='counteract';try{const tmp={...T,spent:0,done:[]};if(canDo(s,tmp,'fallBack',g))out=[...out,...actionOpts(s,T,'fallBack',g).map(a=>({...a,type:'freeAct'}))];}finally{s.mode=saved;}}}
 if(f.noFight)out=out.filter(a=>a.type!=='freeAct'||a.kind!=='fight');
 return out;}
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);try{return fix(s,gOf(geo),base);}catch(e){rep('ui-116 legal',e);return base;}};

// ---- Disciplinarian ----
function discOn(state){const sv=[];try{if(!state||!state.operatives)return sv;const ab=Object.values(state.operatives).filter(o=>o.typeId==='drill-abbot'&&isS(state,o)&&!o.removed&&o.placed!==false);if(!ab.length)return sv;
 for(const o of Object.values(state.operatives)){if(!isS(state,o)||o.removed||o.placed===false||o.wounds<=0||!(o.wounds<o.maxWounds/2))continue;if(ab.some(a=>a.owner===o.owner&&gap(a,o)<=6)){sv.push([o.id,o.maxWounds]);o.maxWounds=o.wounds*2;}}}catch(e){}return sv;}
function discOff(state,sv){try{for(const[id,m]of sv){const o=state&&state.operatives&&state.operatives[id];if(o)o.maxWounds=m;}}catch(e){}}

// ---- Lead the Procession (before the move) ----
function leadPre(state,action,geo){try{if(!state||!action||action.type!=='performAction'||!['charge','fallBack','reposition'].includes(action.kind)||state.tp<2||state.mode)return null;
 const A=state.operatives[action.operativeId];if(!A||A.typeId!=='confessor'||!isS(state,A)||!state.sermon||state.sermon[A.owner]!==A.id)return null;const g=gOf(geo);
 const ids=liv(state,A.owner).filter(o=>o.id!==A.id&&isS(state,o)&&plWithin(state,o)&&vis(g,A,o)).map(o=>o.id);return ids.length?ids:null;}catch(e){return null;}}

// ---- after an action ----
function post(state,action,r,geo,pre){const s=r.state,ev=r.events,g=gOf(geo);if(!s||!s.operatives||!ev)return;
 if(s.free&&s.free.kinds&&!s.free.cap&&s.free.kinds.includes('dash')&&s.free.kinds.includes('fallBack'))s.free.cap=3;
 if(pre&&!s.react&&!s.fight)s.leadQ=pre.slice();
 const quiet=!s.react&&!s.fight&&!s.free;
 if(quiet)for(const o of Object.values(s.operatives))if(o.icd){o.icd=false;o.wounds=0;o.removed=true;o.ready=false;ev.push({t:'incapacitated',operativeId:o.id});}
 if(quiet&&s.icdTp!==s.tp){const dead=Object.values(s.operatives).filter(o=>o.removed&&!o.escaped&&state.operatives[o.id]&&!state.operatives[o.id].removed&&state.operatives[o.id].ready&&isS(s,o));
  for(const D of dead){const rel=liv(s,D.owner).find(o=>o.typeId==='reliquant'&&o.id!==D.id&&gap(o,D)<=6&&vis(g,o,D));if(!rel)continue;
   D.removed=false;D.wounds=1;D.icd=true;D.order='engage';D.ready=false;for(let i=ev.length-1;i>=0;i--)if(ev[i].t==='incapacitated'&&ev[i].operativeId===D.id)ev.splice(i,1);
   s.icdTp=s.tp;s.free={op:D.id,by:rel.id,noFight:true,icd:true};ev.push({t:'icd',operativeId:D.id,by:rel.id});break;}}
 if(!s.free&&s.leadQ&&s.leadQ.length&&!s.react&&!s.fight&&s.phase==='firefight'){while(s.leadQ.length){const id=s.leadQ.shift(),o=s.operatives[id];if(!o||o.removed||o.placed===false)continue;s.free={op:id,by:id,kinds:['charge','fallBack','reposition'],cap:3,lead:true};break;}}}

// ---- a free move with a longer cap (Miracle, Lead the Procession) ----
function capMove(state,action,geo){if(!legalActions(state,geo).some(a=>key(a)===key(action)))throw new Error('illegal action: '+action.kind);
 const g=gOf(geo),s=structuredClone(state),ev=[],T=s.operatives[action.operativeId],f=s.free;
 const v=g.validateMove(s,T.id,action.kind,action.path,{cap:f.cap});if(!v.ok)throw new Error('illegal move: '+v.reason);if(v.escaped)throw new Error('illegal move: escape');
 T.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)T.lv=v.lv;ev.push({t:'move',operativeId:T.id,kind:action.kind,cost:v.cost,end:v.end,path:action.path});
 plRefresh(s);if(f.lead&&!plWithin(s,T))throw new Error('mus\u00ed skon\u010dit v dosahu Sermonu / must end within the Sermon range');
 s.free=null;const r={state:s,events:ev};try{post(state,action,r,g,null);}catch(e){rep('ui-116 post',e);}return r;}
const _aa=applyAction;applyAction=function(state,action,geo){
 if(action&&action.type==='freeAct'&&state&&state.free&&state.free.cap&&MOVEK.has(action.kind))return capMove(state,action,geo);
 const pre=leadPre(state,action,geo),sv=(action&&action.type!=='opAct')?discOn(state):[];let r;
 try{r=_aa(state,action,geo);}finally{discOff(state,sv);}
 discOff(r.state,sv);try{post(state,action,r,geo,pre);}catch(e){rep('ui-116 post',e);}return r;};

// ---- Cherub under Conceal in cover ----
function patchGeo(){try{const g=geo;if(!g||g.__ch||typeof g.shootTargets!=='function')return;const st=g.shootTargets;g.__ch=1;
 g.shootTargets=function(s,id,so){const base=st.apply(this,arguments);
  try{const a=s.operatives[id];if(!a)return base;return base.filter(tid=>{const t=s.operatives[tid];if(!t||t.typeId!=='cherub'||!isS(s,t)||t.order!=='conceal')return true;if(gap(a,t)<=2)return true;try{return !g.cover(s,a.id,t.id).cover;}catch(e){return true;}});}catch(e){return base;}};}catch(e){rep('ui-116 cherub',e);}}
patchGeo();
try{if(typeof rebuild==='function'){const _rb=rebuild;rebuild=function(){const r=_rb.apply(this,arguments);patchGeo();return r;};}
 if(typeof syncGeo==='function'){const _sg=syncGeo;syncGeo=function(){const r=_sg.apply(this,arguments);patchGeo();return r;};}}catch(e){rep('ui-116 geo',e);}

// ---- titles of the free-action panel ----
const titleOf=f=>f.lead?'Lead the Procession':f.icd?'Imperial Cult Devotion':f.dashOnly?'Reanimate':(f.kinds&&f.kinds[0]==='fight')?'Merciless Castigation':(f.kinds&&f.kinds.includes('fallBack'))?'Miracle':null;
const hintOf=f=>f.lead?T2('Operativec smí zdarma provést Charge, Fall Back nebo Reposition (nejvýše 3\u2033) a musí skončit tam, kde ho Sermon stále zasahuje. Nebo akci přeskoč.','The operative may take a free Charge, Fall Back or Reposition (up to 3\u2033) and must end where the Sermon still applies. Or skip.'):
 f.icd?T2('Poražený operativec smí zdarma provést jednu akci (ne Fight), než bude odstraněn. Nebo ji přeskoč.','The incapacitated operative may take one free action (not Fight) before it is removed. Or skip.'):
 (f.kinds&&f.kinds[0]==='fight')?T2('Persecutor smí zdarma bojovat proti stejnému nepříteli. Nebo to přeskoč.','The Persecutor may fight the same enemy again for free. Or skip.'):
 (f.kinds&&f.kinds.includes('fallBack'))?T2('Miraculist smí zdarma provést Dash nebo Fall Back (nejvýše 3\u2033). Nebo to přeskoč.','The Miraculist may take a free Dash or Fall Back (up to 3\u2033). Or skip.'):null;
const _uc=unitCard;unitCard=function(add,h,L){try{if(S&&S.free){const f=S.free,ti=titleOf(f);if(ti){const hi=hintOf(f);
   const h2=t=>h(String(t).replace('Canoptek Control',ti)),add2=el=>{try{if(hi&&el&&el.className==='hint'&&/Vybran|chosen ally|ally may/i.test(el.textContent||''))el.textContent=hi;}catch(e){}add(el);};
   return _uc.call(this,add2,h2,L);}}}catch(e){rep('ui-116 panel',e);}
 return _uc.apply(this,arguments);};
const _fmt=fmt;fmt=function(e){if(e&&e.t==='icd')return nm(e.operativeId)+': Imperial Cult Devotion ('+nm(e.by)+') \u2013 voln\u00e1 akce p\u0159ed odstran\u011bn\u00edm';return _fmt(e);};
})();
