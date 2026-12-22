// BUILD 185. CANOPTEK CIRCLE: THE RULES THAT WERE WRONG OR MISSING (audit of 22 Dec 2026 against the team rules, errata October 2026). Everything here is a wrapper around functions of the engine or of earlier layers (see docs/UI-LAYERS.md); an exception is reported with window.__ktReport and the unchanged result is used.
// 1) NODAL RESPONSE may also use / change Cryptogravitic Repulsion (it was missing from NODAL_PLOYS).
// 2) legalActions: (a) the first turning point: a Canoptek player cannot pass the gambits before the Obelisk Node markers are placed; (b) Overcharge / Cranial Overload / Nanoscarab Beam: the alternative "within your OBELISK NODE MATRIX" (when this operative is in the matrix), no Comms Device bonus (they are not SUPPORT), Overcharge cannot target the Geomancer (it has no CANOPTEK keyword), Nanoscarab Beam cannot target its own operative;
//    (c) Canoptek Control / Molecular Breach: a target in the matrix must also be visible; (d) Canoptek Control may give a free FIGHT; (e) the free Dash after Reanimate is the only free action offered then.
// 3) applyAction: (a) Geomantic Disturbance: the point must be visible (2D lines against opaque terrain, the terrain the point lies on does not block); (b) the free Dash after Reanimate must end within the Reanimator's control range or inside the matrix;
//    (c) DIMENSIONAL BANISHMENT (Tomb Crawler isolator): after the shot is over, if damage was inflicted or a critical success was retained and the target is still alive, 2D6 > its wounds incapacitates it (not Nemesis / NPO);
//    (d) REANIMATE (Reanimator): used AUTOMATICALLY (there is no question) when an operative of the team would be incapacitated, once per turning point, if rules allow: it stays alive with 1 wound, the kill is taken back (kills, kill grade), both get -1 APL for their next activation, and the free Dash is offered;
//    (e) AGGRESSIVE DEFENCE: a Warrior incapacitated by an enemy within 2 inches: D3, on a 2+ the enemy takes damage equal to the result; (f) EXPENDABLE CONSTRUCT: Warriors do not count for the enemy's kill op (not in the starting number of operatives, no kill when incapacitated). Preliminary-ops mission only; the Approved Ops kill op was not checked.
// 4) markerControl: STEADFAST (a Tomb Crawler counts as APL 3 for control; its other APL changes are ignored) and the OBELISK NODE markers control a marker within 1 inch that no enemy operative contests (if nodes of both players would, nobody).
// 5) WEAPON SENTINEL: an enemy that selects a valid target can target a Tomb Crawler with a Conceal order that is in LIGHT cover only (geo.shootTargets); the cover save stays.
// NOT DONE: A Ceaseless Scuttling (needs a placement step), Molecular Breach with Charge / Fall Back, the Geomancer's Obelisk Node Control for mission actions, the free Dash after Reanimate is capped at 2 inches like the other free actions, Souldrain after the enemy leaves the matrix, intervening measured from the whole base. See docs/CANOPTEK.md.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const isCan=(s,o)=>!!o&&(s.teams||{})[o.owner]==='canoptek-circle';
const rad=o=>o.baseMm/2/25.4;
const gap=(a,b)=>Math.hypot(a.pos.x-b.pos.x,a.pos.y-b.pos.y)-rad(a)-rad(b);
const vis=(g,a,b)=>{try{return g.visible(a,b)||g.visible(b,a);}catch(e){return true;}};
const inMx=(s,o)=>{try{return !!plInMatrix(s,o.owner,o);}catch(e){return false;}};
const liv=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed&&o.placed!==false);
const other=(s,p)=>s.order.find(x=>x!==p);
const gOf=g=>g||GEO||defaultGeo;
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));

// ---- 1) Nodal Response + Cryptogravitic Repulsion ----
try{if(typeof NODAL_PLOYS!=='undefined'&&!NODAL_PLOYS.includes('cryptogravitic-repulsion'))NODAL_PLOYS.push('cryptogravitic-repulsion');}catch(e){rep('ui-113 nodal',e);}

// ---- 2) legal actions ----
function fixLegal(s,g,base){if(!s)return base;let out=base;
 if(s.phase==='strategy'){if(s.tp===1){const p=s.turn;if((s.teams||{})[p]==='canoptek-circle'&&!(s.nodes&&s.nodes[p])&&base.some(a=>a.type==='useGambit'&&a.gambit==='obelisk-node-matrix'))out=out.filter(a=>a.type!=='passGambit');}return out;}
 if(s.phase!=='firefight')return out;
 if(s.free&&!busy(s)){const T=s.operatives[s.free.op];
  if(s.free.dashOnly)return out.filter(a=>a.type!=='freeAct'||a.kind==='dash');
  if(T&&!T.removed&&out.some(a=>a.type==='freeSkip')&&!out.some(a=>a.type==='freeAct'&&a.kind==='fight')){const saved=s.mode;s.mode='counteract';try{const tmp={...T,spent:0,done:[]};if(canDo(s,tmp,'fight',g))out=[...out,...actionOpts(s,T,'fight',g).map(a=>({...a,type:'freeAct'}))];}finally{s.mode=saved;}}
  return out;}
 if(!s.current||busy(s)||s.mode)return out;
 const o=s.operatives[s.current];if(!o||o.removed||!isCan(s,o))return out;
 let CB=0;try{CB=eqCommsBonus(s,o,g)||0;}catch(e){}
 out=out.filter(a=>{if(a.type!=='opAct'||a.operativeId!==o.id)return true;const t=a.marker&&s.operatives[a.marker];
  if(a.kind==='control'||a.kind==='breach')return !t||(vis(g,o,t)&&(gap(o,t)<=6+CB||inMx(s,t)));
  return !(a.kind==='overcharge'||a.kind==='cranial'||a.kind==='beam');});
 if(aplEff(o)-o.spent<1||g.inEnemyControlRange(s,o.id))return out;
 const add=(kind,t)=>out.push({type:'opAct',kind,operativeId:o.id,player:o.owner,marker:t.id}),mx=inMx(s,o),done=k=>o.done.includes(k),friends=liv(s,o.owner).filter(x=>x.id!==o.id);
 if(o.typeId==='accelerator'){
  if(!done('overcharge'))for(const t of friends)if(t.typeId!=='geomancer'&&((gap(o,t)<=3&&vis(g,o,t))||(mx&&inMx(s,t))))add('overcharge',t);
  if(!done('cranial'))for(const t of liv(s,other(s,o.owner)))if((gap(o,t)<=3&&vis(g,o,t))||(mx&&plInMatrix(s,o.owner,t)))add('cranial',t);}
 if(o.typeId==='reanimator'&&!done('beam')&&o.beamTp!==s.tp)for(const t of friends)if(t.wounds<t.maxWounds&&t.reanimTp!==s.tp&&((gap(o,t)<=6&&vis(g,o,t))||(mx&&inMx(s,t))))add('beam',t);
 return out;}
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);try{return fixLegal(s,gOf(geo),base);}catch(e){rep('ui-113 legal',e);return base;}};

// ---- 3) after an action ----
function unkill(s,D){const m=s.mission;if(!m||!m.kills)return;const k=other(s,D.owner);if(m.kills[k]>0)m.kills[k]--;
 try{while(m.grade[k]>0&&m.grade[k]>killGrade(m.startOps[D.owner],m.kills[k])){m.grade[k]--;m.vp[k]--;}}catch(e){}}
function revive(state,s,ev,g,D){if(s.reanimTp===s.tp)return false;
 const Rs=liv(s,D.owner).filter(x=>x.typeId==='reanimator'&&x.id!==D.id);let pick=null;D.removed=false;
 try{for(const R of Rs){if(g.inEnemyControlRange(s,R.id)||g.inEnemyControlRange(s,D.id))continue;if(ev.some(e=>e.t==='shoot'&&e.target===R.id))continue;
  if((gap(R,D)<=6&&vis(g,R,D))||(inMx(s,R)&&inMx(s,D))){pick=R;break;}}}catch(e){pick=null;}finally{D.removed=true;}
 if(!pick)return false;
 const was=state.operatives[D.id];D.removed=false;D.wounds=1;D.ready=(state.current===D.id)?false:!!(was&&was.ready);
 for(let i=ev.length-1;i>=0;i--)if(ev[i].t==='incapacitated'&&ev[i].operativeId===D.id)ev.splice(i,1);
 unkill(s,D);D.aplNext=(D.aplNext||0)-1;pick.aplNext=(pick.aplNext||0)-1;D.reanimTp=s.tp;s.reanimTp=s.tp;
 ev.push({t:'reanimate',operativeId:D.id,by:pick.id});
 if(!s.react&&!s.fight&&!s.free&&s.phase==='firefight')s.free={op:D.id,by:pick.id,dashOnly:true};
 return true;}
function post(state,action,r,geo){const s=r.state,ev=r.events,g=gOf(geo);if(!s||!s.operatives||!ev)return;
 if(s.mission&&!s.mission.expAdj){s.mission.expAdj=1;for(const p of s.order)if((s.teams||{})[p]==='canoptek-circle'&&s.mission.startOps&&s.mission.startOps[p]!==undefined){const n=Object.values(s.operatives).filter(o=>o.owner===p&&o.typeId==='warrior').length;s.mission.startOps[p]=Math.max(0,s.mission.startOps[p]-n);}}
 const actorId=action.operativeId||(state.react&&state.react.attackerId)||(state.fight&&state.fight.attackerId)||null,banished=new Set(),killer={};
 for(const e of ev){if(e.t!=='shoot')continue;const wi=(action.kind==='shoot'&&(action.type==='performAction'||action.type==='counteract'))?action.weapon:(state.react&&state.react.weapon),A=s.operatives[e.attacker],w=A&&A.weapons[wi];
  if(w&&wrMap(w)['dimensional-banishment'])(s.pendBan=s.pendBan||[]).push({a:A.id,t:e.target,hit:(e.damage>0)||!!(e.attack&&e.attack.c>0)});}
 if(!s.react&&s.pendBan&&s.pendBan.length){const rng=createRng(s.rng);let any=false;
  for(const b of s.pendBan){const T=s.operatives[b.t];if(!b.hit||!T||T.removed||T.wounds<=0||T.owner==='N'||T.npo||T.nemesis)continue;const roll=rng.d6()+rng.d6();ev.push({t:'banish',operativeId:b.a,target:T.id,roll,wounds:T.wounds});if(roll>T.wounds){T.wounds=0;banished.add(T.id);killer[T.id]=b.a;any=true;}}
  s.rng=rng.state;s.pendBan=[];if(any)settle(s,ev);}
 const dead=Object.values(s.operatives).filter(o=>o.removed&&!o.escaped&&state.operatives[o.id]&&!state.operatives[o.id].removed).map(o=>o.id);
 if(!dead.length)return;
 const revived=new Set();
 if(!s.react&&!s.fight)for(const id of dead){const D=s.operatives[id];if(!banished.has(id)&&isCan(s,D)&&revive(state,s,ev,g,D))revived.add(id);}
 let needSettle=false;
 for(const id of dead){if(revived.has(id))continue;const D=s.operatives[id];if(!isCan(s,D)||D.typeId!=='warrior')continue;unkill(s,D);
  const A=s.operatives[killer[id]||actorId];
  if(A&&A.owner!==D.owner&&!A.removed&&!s.react&&!s.fight&&gap(A,D)<=2){const rng=createRng(s.rng),d=rng.d3();s.rng=rng.state;ev.push({t:'aggDef',operativeId:D.id,target:A.id,roll:d});if(d>=2){A.wounds-=d;needSettle=true;}}}
 if(needSettle)settle(s,ev);}
const _aa=applyAction;applyAction=function(state,action,geo){
 try{if(action&&action.type==='opAct'&&action.kind==='disturb'&&typeof action.x==='number'){const o=state.operatives[action.operativeId],g=gOf(geo),x=action.x,y=action.y;
   if(o&&(g.terrain||[]).some(t=>t.opaque&&!inPoly([x,y],t.poly)&&polyX([o.pos.x,o.pos.y],[x,y],t.poly)))throw new Error('bod není viditelný / the point is not visible');}}
 catch(e){if(/viditeln/.test(String(e&&e.message)))throw e;rep('ui-113 pre',e);}
 const r=_aa(state,action,geo);
 try{post(state,action,r,geo);}catch(e){rep('ui-113 post',e);}
 if(action&&action.type==='freeAct'&&action.kind==='dash'&&state.free&&state.free.dashOnly){const D=r.state.operatives[action.operativeId],R=r.state.operatives[state.free.by],g=gOf(geo);
  if(D&&R&&!R.removed&&!(gap(D,R)<=1&&vis(g,D,R))&&!inMx(r.state,D))throw new Error('Dash musí skončit v dosahu kontroly Reanimatora nebo v matrici / the Dash must end within the Reanimator\'s control range or in the matrix');}
 return r;};

// ---- 4) marker control: Steadfast and the Obelisk Node markers ----
const NODE_R=20/25.4/2,MK_R=20/25.4;
const _mc=markerControl;markerControl=function(s,geo,mk){const sv=[];
 try{for(const o of Object.values(s.operatives))if(o.typeId==='tomb-crawler'&&isCan(s,o)&&!o.removed){sv.push([o,o.apl,o.aplBonus,o.stun,o.aplPen]);o.apl=3;o.aplBonus=0;o.stun=false;o.aplPen=0;}}catch(e){}
 let res;try{res=_mc.apply(this,arguments);}finally{for(const[o,a,b,c,d]of sv){o.apl=a;o.aplBonus=b;o.stun=c;o.aplPen=d;}}
 try{if((res===null||res===undefined)&&s.nodes&&mk&&Number.isFinite(mk.x)){let contested=false;for(const o of Object.values(s.operatives)){if(o.removed||o.placed===false)continue;if(geo.contests(s,o.id,mk)){contested=true;break;}}
  if(!contested){const hit=s.order.filter(p=>(s.nodes[p]||[]).some(n=>Math.hypot(n.x-mk.x,n.y-mk.y)-NODE_R-MK_R<=1));if(hit.length===1)return hit[0];}}}catch(e){}
 return res===undefined?null:res;};

// ---- 5) Weapon Sentinel ----
function patchGeo(){try{const g=geo;if(!g||g.__ws||typeof g.shootTargets!=='function')return;const st=g.shootTargets;g.__ws=1;
 g.shootTargets=function(s,id,so){so=so||{};const base=st.apply(this,arguments);
  try{const a=s.operatives[id];if(!a)return base;const extra=[];
   for(const t of Object.values(s.operatives)){if(t.owner===a.owner||t.removed||t.placed===false||t.typeId!=='tomb-crawler'||t.order!=='conceal'||!isCan(s,t)||base.includes(t.id))continue;
    if(!g.visible(a,t))continue;if(g.controlRange(t,a)||Object.values(s.operatives).some(f=>f.id!==t.id&&!f.removed&&f.owner===a.owner&&g.controlRange(t,f)))continue;
    if(g.cover(s,a.id,t.id,{ignore:so.seek==='all'?'all':'light'}).cover)continue;extra.push(t.id);}
   return extra.length?[...base,...extra]:base;}catch(e){return base;}};}catch(e){rep('ui-113 sentinel',e);}}
patchGeo();
try{if(typeof rebuild==='function'){const _rb=rebuild;rebuild=function(){const r=_rb.apply(this,arguments);patchGeo();return r;};}
 if(typeof syncGeo==='function'){const _sg=syncGeo;syncGeo=function(){const r=_sg.apply(this,arguments);patchGeo();return r;};}}catch(e){rep('ui-113 geo',e);}

// ---- log lines ----
const _fmt=fmt;fmt=function(e){if(e&&e.t==='reanimate')return nm(e.operativeId)+': Reanimate ('+nm(e.by)+') – nebyl vyřazen, 1 zranění, −1 APL, volný Dash';
 if(e&&e.t==='banish')return nm(e.operativeId)+': Dimensional Banishment → '+nm(e.target)+' (2D6 = '+e.roll+' proti '+e.wounds+')'+(e.roll>e.wounds?' – vyřazen':'');
 if(e&&e.t==='aggDef')return nm(e.operativeId)+': Aggressive Defence → '+nm(e.target)+' (D3 = '+e.roll+')'+(e.roll>=2?' – '+e.roll+' zranění':'');
 return _fmt(e);};
})();
