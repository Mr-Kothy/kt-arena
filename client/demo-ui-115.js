// BUILD 187. SANCTIFIERS: THE RULES THAT WERE WRONG OR MISSING (audit of 22 Dec 2026 against Wahapedia, Sanctifiers Feb 2026). Wrappers only; an exception is reported with window.__ktReport and the unchanged result is used.
// FIXED: Medikit (the target must be within control range: visible and within 1 inch, no Comms Device bonus, not SUPPORT); HOLY RELIC (Missionary, always benefitting from the Sermon; it has a relic when its weapons do not include the melee brazier) and DEFEND THE FAITH (Preacher controlling an objective marker) via plWithin;
//  NULL SKULL (enemies within 4 inches of a Drill Abbot lose all positive APL changes: plRefresh and after every action); CHERUB (counts as APL 1 lower for control of a marker) and CULT ICON (Reliquant: +1 total APL for friendly Sanctifiers that contest a marker within 4 inches of it, if one does) in markerControl;
//  CONVERSION FIELD (Salvationist: the Save of a friendly Sanctifier within 6 inches of it is 1 better against a shooter more than 6 inches from it; the Save of the target is changed during the whole shooting sequence and restored afterwards);
//  SPREAD THE WORD (Missionary, no other friendly operative within 6 inches: Severe on its weapons); SANCTIFICATION RACK (the Conflagrator can use the Sanctification Orb action without the equipment, it does not count towards the limit of once per turning point);
//  MIRACLE (Miraculist: the first time it would be incapacitated it stays alive with 1 wound and may take a free Dash or Fall Back; the remaining attack dice of that action are NOT discarded separately - the damage of the action has already been applied);
//  MERCILESS CASTIGATION (Persecutor: after its first Fight of an activation, if nobody is incapacitated, one free Fight against the same enemy) and FANATICAL RETRIBUTION (Persecutor incapacitated in a Fight strikes the enemy with one unresolved success before it is removed);
//  COMMANDING DECLAMATION (Confessor): when an enemy visible within 6 inches would perform an action (Shoot, Fight, move, unique action) the Sanctifier player is asked once per battle: D6 higher than the APL of the enemy cancels the action (AP spent, not refunded); a counteraction ends. Only with reactions switched on, not against the NPO.
// NOT DONE: Lead the Procession (Confessor), Bladed Stance (Death Cult Assassin), Schola Progenium Disciplinarian (Drill Abbot), Cherub: no targeting under Conceal in cover, Imperial Cult Devotion (Reliquant), free Dash / Fall Back after Miracle is capped at 2 inches like the other free actions.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const isS=(s,o)=>!!o&&(s.teams||{})[o.owner]==='sanctifiers';
const rad=o=>o.baseMm/2/25.4;
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rad(a)-rad(b);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return true;}};
const liv=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const gOf=g=>g||GEO||defaultGeo;
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const MK_R=20/25.4;

// ---- legal actions: Medikit, kinds of free actions, Declamation question ----
function fix(s,g,base){if(!s)return base;let out=base;
 if(s.react&&s.react.kind==='declaim'){const p=s.react.player;return[{type:'passReaction',player:p},{type:'reaction',player:p,ploy:'commanding-declamation'}];}
 if(s.phase!=='firefight')return out;
 if(s.free&&!busy(s)){const f=s.free;
  if(f.kinds){out=out.filter(a=>a.type!=='freeAct'||f.kinds.includes(a.kind));if(f.target)out=out.filter(a=>a.type!=='freeAct'||a.kind!=='fight'||a.target===f.target);}
  return out;}
 if(!s.current||busy(s)||s.mode)return out;
 const o=s.operatives[s.current];if(!o||o.removed||!isS(s,o)||o.typeId!=='salvationist')return out;
 out=out.filter(a=>!(a.type==='opAct'&&a.kind==='medikit'&&a.operativeId===o.id));
 if(aplEff(o)-o.spent<1||g.inEnemyControlRange(s,o.id)||o.done.includes('medikit'))return out;
 for(const t of liv(s,o.owner))if(t.id!==o.id&&isS(s,t)&&t.wounds<t.maxWounds&&gap(o,t)<=1&&vis(g,o,t))out.push({type:'opAct',kind:'medikit',operativeId:o.id,player:o.owner,marker:t.id});
 return out;}
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);try{return fix(s,gOf(geo),base);}catch(e){rep('ui-115 legal',e);return base;}};

// ---- Holy relic, Defend the Faith: benefitting from the Sermon ----
const relic=o=>!o.weapons.some(w=>/brazier of holy fire \(melee\)/i.test(w.name))&&o.weapons.length<=4;
const _pw=plWithin;plWithin=function(s,o){if(_pw.apply(this,arguments))return true;
 try{if(!isS(s,o)||o.removed||o.placed===false)return false;
  if(o.typeId==='missionary'&&relic(o))return true;
  if(o.typeId==='preacher'&&s.mission){const g=GEO||(typeof geo!=='undefined'?geo:null);if(g)for(const mk of s.mission.markers||[])if(g.contests(s,o.id,mk)&&markerControl(s,g,mk)===o.owner)return true;}}catch(e){}
 return false;};

// ---- Null Skull ----
function nullSkull(s){const ab=Object.values(s.operatives).filter(o=>o.typeId==='drill-abbot'&&isS(s,o)&&!o.removed&&o.placed!==false);if(!ab.length)return;
 for(const e of Object.values(s.operatives)){if(e.removed||e.placed===false)continue;for(const a of ab){if(e.owner===a.owner)continue;if(gap(a,e)<=4){if(e.aplBonus>0)e.aplBonus=0;if((e.aplPen||0)<0)e.aplPen=0;break;}}}}
const _pr=plRefresh;plRefresh=function(s){const r=_pr.apply(this,arguments);try{nullSkull(s);}catch(e){}return r;};

// ---- Cherub and Cult Icon in the control of markers ----
const _mc=markerControl;markerControl=function(s,geo,mk){const sv=[];
 try{for(const o of Object.values(s.operatives))if(!o.removed&&isS(s,o)&&o.typeId==='cherub'){sv.push([o,o.apl]);o.apl=Math.max(0,o.apl-1);}
  if(mk&&Number.isFinite(mk.x))for(const rl of Object.values(s.operatives)){if(rl.typeId!=='reliquant'||!isS(s,rl)||rl.removed||rl.placed===false)continue;if(Math.hypot(rl.pos.x-mk.x,rl.pos.y-mk.y)-rad(rl)-MK_R>4)continue;
   const c=Object.values(s.operatives).find(o=>o.owner===rl.owner&&isS(s,o)&&!o.removed&&o.placed!==false&&geo.contests(s,o.id,mk));if(c){sv.push([c,c.apl]);c.apl=c.apl+1;}}}catch(e){}
 try{return _mc.apply(this,arguments);}finally{for(let i=sv.length-1;i>=0;i--)sv[i][0].apl=sv[i][1];}};

// ---- Conversion Field ----
function cfApply(s){const r=s.react;if(!r||r.kind!=='shoot')return;const att=s.operatives[r.attackerId];if(!att)return;
 const sv=Object.values(s.operatives).filter(o=>o.typeId==='salvationist'&&isS(s,o)&&!o.removed&&o.placed!==false);if(!sv.length)return;
 for(const e of r.seq){const t=s.operatives[e.id];if(!t||t.saveBase!==undefined||!isS(s,t))continue;if(sv.some(v=>gap(t,v)<=6&&gap(att,v)>6)){t.saveBase=t.save;t.save=Math.max(2,t.save-1);}}}
function cfRestore(s){for(const o of Object.values(s.operatives))if(o.saveBase!==undefined){o.save=o.saveBase;delete o.saveBase;}}
const _rs=runShoot;runShoot=function(s,ev,geo){try{cfApply(s);}catch(e){rep('ui-115 cf',e);}
 try{return _rs.apply(this,arguments);}finally{try{if(!s.react)cfRestore(s);}catch(e){}}};

// ---- Spread the Word, Sanctification Rack ----
const lone=(s,a)=>a.typeId==='missionary'&&isS(s,a)&&!Object.values(s.operatives).some(f=>f.id!==a.id&&f.owner===a.owner&&!f.removed&&f.placed!==false&&gap(a,f)<=6);
const _sf=plShootFx;plShootFx=function(s,att,tgt,w){const r=_sf.apply(this,arguments);try{if(lone(s,att)&&!(r.wr||[]).some(x=>x.id==='severe'))r.wr.push({id:'severe'});}catch(e){}return r;};
const _mf=plMeleeFx;plMeleeFx=function(s,me,isAtt){const r=_mf.apply(this,arguments);try{if(lone(s,me)&&!r.some(x=>x.id==='severe'))r.push({id:'severe'});}catch(e){}return r;};
const _ot=orbTargets;orbTargets=function(s,o,geo){try{if(isS(s,o)&&o.typeId==='conflagrator')return geo.within(s,o.id,6,[]).filter(id=>s.operatives[id].owner!==o.owner);}catch(e){}return _ot.apply(this,arguments);};
const _oa=orbAct;orbAct=function(s,ev,o,a,geo){const had=s.eq&&s.eq.use&&s.eq.use[o.owner]&&Object.prototype.hasOwnProperty.call(s.eq.use[o.owner],'orb'),prev=had?s.eq.use[o.owner].orb:undefined;
 const r=_oa.apply(this,arguments);try{if(o.typeId==='conflagrator'&&isS(s,o)){if(had)s.eq.use[o.owner].orb=prev;else delete s.eq.use[o.owner].orb;}}catch(e){}return r;};

// ---- after an action: Fanatical Retribution, Miracle, Merciless Castigation ----
function unkill(s,D){const m=s.mission;if(!m||!m.kills)return;const k=s.order.find(x=>x!==D.owner);if(m.kills[k]>0)m.kills[k]--;
 try{while(m.grade[k]>0&&m.grade[k]>killGrade(m.startOps[D.owner],m.kills[k])){m.grade[k]--;m.vp[k]--;}}catch(e){}}
function post(state,action,r,geo){const s=r.state,ev=r.events;if(!s||!s.operatives||!ev)return;
 const sf=state.fight;
 if(sf&&sf.step==='resolve'&&(action.type==='fightStrike'||action.type==='fightBlock')){
  for(const id of[sf.attackerId,sf.defenderId]){const P=s.operatives[id];if(!P||!P.removed||P.typeId!=='persecutor'||!isS(s,P)||!state.operatives[id]||state.operatives[id].removed)continue;
   const isAtt=id===sf.attackerId,me=isAtt?sf.a:sf.d,E=s.operatives[isAtt?sf.defenderId:sf.attackerId];if(!me||!E||E.removed||E.wounds<=0)continue;
   const die=me.c>0?'c':(me.n>0?'n':null);if(!die)continue;const w=P.weapons[isAtt?sf.aw:sf.dw];if(!w)continue;
   const dmg=plDmg(s,P,E,w,die==='n'?0:1,true);E.wounds-=dmg;ev.push({t:'fightStrike',operativeId:P.id,die,damage:dmg,auto:true,retribution:true});
   if(die==='c'&&dmg>0){try{blazeOnDamage(s,ev,P,E,w,true);}catch(e){}}
   if(E.wounds<=0)settle(s,ev);}}
 const dead=Object.values(s.operatives).filter(o=>o.removed&&!o.escaped&&state.operatives[o.id]&&!state.operatives[o.id].removed).map(o=>o.id);
 if(!s.react&&!s.fight)for(const id of dead){const D=s.operatives[id];if(!D||D.typeId!=='miraculist'||!isS(s,D)||D.miracleUsed)continue;
  const was=state.operatives[id];D.removed=false;D.wounds=1;D.miracleUsed=true;D.ready=(state.current===id)?false:!!(was&&was.ready);
  for(let i=ev.length-1;i>=0;i--)if(ev[i].t==='incapacitated'&&ev[i].operativeId===id)ev.splice(i,1);
  unkill(s,D);ev.push({t:'miracle',operativeId:id});
  if(!s.free&&s.phase==='firefight')s.free={op:id,by:id,kinds:['dash','fallBack']};}
 const fe=ev.find(e=>e.t==='fightEnd');
 if(fe&&state.fight&&!state.fight.counteract&&!s.react&&!s.fight&&!s.free){const A=s.operatives[fe.attacker],D=s.operatives[fe.defender];
  if(A&&D&&A.typeId==='persecutor'&&isS(s,A)&&!A.removed&&A.wounds>0&&!D.removed&&D.wounds>0&&s.current===A.id&&!A.done.includes('mc')){A.done.push('mc');s.free={op:A.id,by:A.id,kinds:['fight'],target:D.id};}}
 nullSkull(s);}

// ---- Commanding Declamation ----
function declaimNeeded(state,action,geo){if(!state||!action||!state.reactions||state.phase!=='firefight'||state.react||state.fight)return null;
 if(action.type!=='performAction'&&action.type!=='counteract'&&action.type!=='opAct')return null;
 const A=state.operatives[action.operativeId];if(!A||A.removed||A.placed===false)return null;if(state.joint&&A.owner===state.joint.npo)return null;
 const g=gOf(geo);
 for(const p of state.order){if(p===A.owner||(state.teams||{})[p]!=='sanctifiers'||(state.declUsed&&state.declUsed[p]))continue;
  const c=liv(state,p).find(o=>o.typeId==='confessor'&&gap(o,A)<=6&&vis(g,o,A));if(c)return{p,c:c.id};}
 return null;}
const _aa=applyAction;
function run(state,action,geo){const r=_aa(state,action,geo);try{post(state,action,r,geo);}catch(e){rep('ui-115 post',e);}return r;}
function resolveDeclaim(state,action,geo){const s=structuredClone(state),r=s.react,pend=r.pending,p=r.player;s.react=null;
 if(action.type==='passReaction')return run(s,pend,geo);
 const rng=createRng(s.rng),roll=rng.d6();s.rng=rng.state;s.declUsed=s.declUsed||{};s.declUsed[p]=true;
 const A=s.operatives[pend.operativeId],apl=aplEff(A),ok=roll>apl,ev=[{t:'declaim',player:p,operativeId:r.confessor,target:A.id,roll,apl,ok}];
 if(!ok){const res=run(s,pend,geo);return{state:res.state,events:[...ev,...res.events]};}
 if(pend.type==='counteract'){A.counteracted=true;s.mode=null;advance(s,ev);}
 else{const ap=(typeof ACTIONS!=='undefined'&&ACTIONS[pend.kind])?ACTIONS[pend.kind].ap:1;A.spent+=ap;A.done.push(pend.kind);}
 return{state:s,events:ev};}
applyAction=function(state,action,geo){
 if(state&&state.react&&state.react.kind==='declaim'&&action&&(action.type==='passReaction'||action.type==='reaction'))return resolveDeclaim(state,action,geo);
 let d=null;try{d=declaimNeeded(state,action,geo);}catch(e){rep('ui-115 decl',e);}
 if(d){if(!legalActions(state,geo).some(a=>key(a)===key(action)))throw new Error('illegal action: '+key(action));
  const s=structuredClone(state);s.react={kind:'declaim',window:'declaim',player:d.p,confessor:d.c,actorId:action.operativeId,pending:action};return{state:s,events:[]};}
 return run(state,action,geo);};
const _rp=reactPanel;reactPanel=function(add,h,L){const r=S.react;if(!r||r.kind!=='declaim')return _rp.apply(this,arguments);
 const A=S.operatives[r.actorId];h('Commanding Declamation');
 add(E('p','hint',(A?A.name+' ('+A.id+')':'')+T2(' se chystá provést akci ',' is about to perform the action ')+(r.pending.kind||'')+'. '+T2('Použít Commanding Declamation (jednou za bitvu)? Hod D6 musí být vyšší než APL operativce: ','Use Commanding Declamation (once per battle)? The D6 must be higher than the operative\'s APL: ')+(A?aplEff(A):'?')));
 const use=L.find(a=>a.type==='reaction'),pass=L.find(a=>a.type==='passReaction'),row=E('div','row');
 if(use)row.appendChild(btn('Commanding Declamation',()=>doApply(use),'pri'));if(pass)row.appendChild(btn(T2('Nepoužít','Do not use'),()=>doApply(pass),'ghost'));add(row);};
const _fmt=fmt;fmt=function(e){if(e&&e.t==='declaim')return nm(e.operativeId)+': Commanding Declamation \u2192 '+nm(e.target)+' (D6 '+e.roll+' proti APL '+e.apl+')'+(e.ok?' \u2013 akce zru\u0161ena':' \u2013 bez \u00fa\u010dinku');
 if(e&&e.t==='miracle')return nm(e.operativeId)+': Miracle \u2013 nebyl vy\u0159azen, 1 zran\u011bn\u00ed, voln\u00fd Dash / Fall Back';
 return _fmt(e);};
})();
