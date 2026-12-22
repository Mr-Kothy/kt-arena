// BUILD 186. CANOPTEK CIRCLE, SECOND PART (what demo-ui-113 left open). Wrappers only; an exception is reported with window.__ktReport and the unchanged result is used.
// 1) A CEASELESS SCUTTLING: a strategic gambit (turning point 2+): when fewer than three non-incapacitated Warriors are left, an incapacitated Warrior is set up again (ready, Conceal, full wounds, counts as a new operative) wholly in the drop zone. The place is chosen AUTOMATICALLY: the valid spot nearest to the Geomancer (geo.validateDeploy, a 0.5 inch grid); there is no click on the map.
// 2) MOLECULAR BREACH with CHARGE and FALL BACK: besides Reposition and Dash (demo-ui-43) the marked operative can be set up by a Charge (ends within enemy control range, 1 AP) or a Fall Back (ends outside it, 2 AP); the distance is its Move stat, the same checks as for the other two (click on the map).
// 3) OBELISK NODE CONTROL of the Geomancer: for Secure / Loot / Transmit (mission actions that need control of a marker) the Geomancer may use a marker that one of your Obelisk Node markers controls (within 1 inch, no enemy operative contests, the other player's nodes do not reach it); it does not have to stand next to the marker.
// 4) SOULDRAIN stays on an enemy for the rest of its activation (counteraction) once it has ended an action (or moved through) inside the matrix: its melee Dmg stays lowered even after it leaves the matrix.
// 5) Settings > Reanimate: automatic (default) / off. Off = the Reanimate rule of demo-ui-113 is never used (the Reanimator is treated as having used it). Key kt-arena-reanim = auto | off.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const isCan=(s,o)=>!!o&&(s.teams||{})[o.owner]==='canoptek-circle';
const rad=o=>o.baseMm/2/25.4;
const gOf=g=>g||GEO||defaultGeo;
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const KEY='kt-arena-reanim';let md='auto';try{if(localStorage.getItem(KEY)==='off')md='off';}catch(e){}

// ---- 1) A Ceaseless Scuttling ----
const SC='a-ceaseless-scuttling';
try{if(!TEAM_GAMBITS['canoptek-circle'].includes(SC))TEAM_GAMBITS['canoptek-circle'].push(SC);PLOY_DEFS[SC]={cost:0,faction:true};}catch(e){rep('ui-114 sc defs',e);}
const warriors=(s,p)=>Object.values(s.operatives).filter(o=>o.owner===p&&o.typeId==='warrior');
const _gc=gambitCatalog;gambitCatalog=function(s,p){const out=_gc.apply(this,arguments);
 try{for(const g of out)if(g.id===SC){let r=g.reason;if(!r){const w=warriors(s,p);if(s.tp<2)r='first';else if(w.filter(o=>!o.removed&&o.placed!==false).length>=3||!w.some(o=>o.removed&&!o.escaped))r='none';}g.reason=r;g.ok=!r;}}catch(e){rep('ui-114 catalog',e);}
 return out;};
function scSpot(s,w,geo){const g=gOf(geo),R=rad(w),p=w.owner,d=s.deploy,side=d&&d.assign&&d.assign[p],z=side&&d.zones&&d.zones[side];
 const geom=Object.values(s.operatives).find(o=>o.owner===p&&o.typeId==='geomancer'&&!o.removed&&o.placed!==false);
 let x0=0,x1=30,y0=0,y1=22;if(z){x0=z.x0;x1=z.x1;y0=z.y0;y1=z.y1;}else if(geom){if(geom.pos.x<15)x1=15;else x0=15;}
 const ref=geom?geom.pos:{x:(x0+x1)/2,y:(y0+y1)/2},c=[];
 for(let x=x0+R;x<=x1-R+1e-9;x+=0.5)for(let y=y0+R;y<=y1-R+1e-9;y+=0.5)c.push([x,y,Math.hypot(x-ref.x,y-ref.y)]);
 c.sort((a,b)=>a[2]-b[2]);
 const sv={removed:w.removed,placed:w.placed,pos:w.pos};w.removed=false;w.placed=false;w.pos={x:-10,y:-10};let res=null;
 try{for(const[x,y]of c){let v;try{v=g.validateDeploy(s,w.id,x,y);}catch(e){v={ok:false};}if(!v||!v.ok)continue;
   if(Object.values(s.operatives).some(o=>o.id!==w.id&&!o.removed&&o.placed!==false&&Math.hypot(o.pos.x-x,o.pos.y-y)<R+rad(o)+0.05))continue;res={x,y,lv:v.lv};break;}}
 finally{w.removed=sv.removed;w.placed=sv.placed;w.pos=sv.pos;}
 return res;}
const _ag=applyGambit;applyGambit=function(s,ev,a,geo){
 if(a&&a.gambit===SC){const w=warriors(s,a.player).find(o=>o.removed&&!o.escaped);if(!w)throw new Error('illegal gambit: none');
  const spot=scSpot(s,w,geo);if(!spot)throw new Error('illegal gambit: no place in the drop zone');
  Object.assign(w,{removed:false,escaped:false,wounds:w.maxWounds,ready:true,order:'conceal',spent:0,done:[],placed:true,stun:false,stunActive:false,aplPen:0,aplNext:0,aplBonus:0,counteracted:false,used:{},breach:false,heavyUsed:false,sermonAct:false,pos:{x:spot.x,y:spot.y}});
  if(spot.lv!==undefined)w.lv=spot.lv;delete w.beamTp;delete w.reanimTp;ev.push({t:'scuttle',operativeId:w.id,at:[spot.x,spot.y]});}
 return _ag.apply(this,arguments);};

// ---- 2) Molecular Breach: Charge / Fall Back ----
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||busy(s)||s.mode)return base;const o=s.operatives[s.current];if(!o||o.removed||!o.breach)return base;const g=gOf(geo),out=[...base];
  for(const[k,kind]of[['charge','breachCharge'],['fallBack','breachFall']])if(canDo(s,o,k,g))out.push({type:'opAct',kind,operativeId:o.id,player:o.owner,marker:undefined,needPos:true});
  return out;}catch(e){rep('ui-114 legal',e);return base;}};
function breachMove(state,action,geo){const g=gOf(geo);
 if(!legalActions(state,geo).some(a=>a.type==='opAct'&&a.kind===action.kind&&a.operativeId===action.operativeId))throw new Error('illegal action: '+action.kind);
 if(typeof action.x!=='number')throw new Error('klikni na mapu');
 const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],x=action.x,y=action.y,charge=action.kind==='breachCharge',R=rad(o),mv=o.wounds<o.maxWounds/2?Math.max(4,o.move-2):o.move;
 if(Math.hypot(x-o.pos.x,y-o.pos.y)>mv)throw new Error('dál než '+mv+'″');
 if(!(x-R>=0&&x+R<=30&&y-R>=0&&y+R<=22))throw new Error('mimo hrací plochu');
 for(const t of TERRAIN)if((t.types||[]).includes('heavy')&&ptPoly([x,y],t.poly)<R)throw new Error('uvnitř terénu');
 for(const v of Object.values(s.operatives))if(v.id!==o.id&&!v.removed&&v.placed!==false&&Math.hypot(x-v.pos.x,y-v.pos.y)<R+rad(v))throw new Error('překrývá '+v.id);
 const from=[o.pos.x,o.pos.y];o.pos={x,y};const cr=g.inEnemyControlRange(s,o.id);
 if(charge&&!cr)throw new Error('Charge musí skončit v dosahu nepřítele');
 if(!charge&&cr)throw new Error('v dosahu nepřítele');
 o.spent+=charge?1:2;o.done.push(charge?'charge':'fallBack');o.breach=false;
 ev.push({t:'move',operativeId:o.id,kind:charge?'charge':'fallBack',cost:0,end:[x,y],path:[from,[x,y]]});ev.push({t:'opAct',kind:'breachMove',operativeId:o.id});
 plRefresh(s);return{state:s,events:ev};}
const _da=doApply;doApply=function(a,k){if(a&&a.type==='opAct'&&(a.kind==='breachCharge'||a.kind==='breachFall')&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: kam se operativec přemístí (Molecular Breach).','Click the map: where the operative is placed (Molecular Breach).');render();return;}return _da(a,k);};
const L2={cs:{'act.breachCharge':'Charge – Molecular Breach','act.breachFall':'Fall Back – Molecular Breach'},en:{'act.breachCharge':'Charge – Molecular Breach','act.breachFall':'Fall Back – Molecular Breach'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);

// ---- 3) Obelisk Node Control of the Geomancer ----
const NODE_R=20/25.4/2,MK_R=20/25.4;
function nodeCtl(s,geo,mk,p){const near=q=>(s.nodes[q]||[]).some(n=>Math.hypot(n.x-mk.x,n.y-mk.y)-NODE_R-MK_R<=1);
 if(!near(p)||s.order.some(q=>q!==p&&near(q)))return false;
 for(const o of Object.values(s.operatives)){if(o.removed||o.placed===false||o.owner===p)continue;if(geo.contests(s,o.id,mk))return false;}return true;}
const _mt=missionTargets;missionTargets=function(s,o,kind,geo){const base=_mt.apply(this,arguments);
 try{if(o.typeId!=='geomancer'||!isCan(s,o)||!s.nodes||!s.nodes[o.owner])return base;const m=s.mission;if(!m||MISSION_ACTIONS[kind]!==m.critOp||s.tp<2||geo.inEnemyControlRange(s,o.id))return base;
  const add=m.markers.filter(mk=>!base.includes(mk.id)&&!(kind==='loot'&&m.looted[mk.id])&&nodeCtl(s,geo,mk,o.owner)).map(mk=>mk.id);return add.length?[...base,...add]:base;}catch(e){return base;}};

// ---- 4) Souldrain for the rest of the activation ----
const _pd=plDmg;plDmg=function(s,att,def,w,idx,melee){let d=_pd.apply(this,arguments);
 try{if(melee&&att.sdMark){const q=att.sdMark;if(q!==att.owner&&plHas(s,q,'souldrain')&&!(plInMatrix(s,q,att)||(def.owner===q&&plInMatrix(s,q,def))))d=Math.max(Math.min(d,2),d-1);}}catch(e){}
 return d;};
function mark(state,action,r){const s=r.state;if(!s||!s.operatives)return;
 if(action.type==='endActivation'||action.type==='activate'||(action.type==='counteract'&&!s.mode&&!s.react&&!s.fight))for(const o of Object.values(s.operatives))if(o.sdMark)delete o.sdMark;
 const a=action.operativeId&&s.operatives[action.operativeId];if(!a||a.removed||a.placed===false)return;
 for(const q of s.order){if(q===a.owner||!plHas(s,q,'souldrain'))continue;let hit=plInMatrix(s,q,a);
  if(!hit){const mv=(r.events||[]).find(e=>e.t==='move'&&e.operativeId===a.id&&Array.isArray(e.path));
   if(mv){for(let i=1;i<mv.path.length&&!hit;i++){const p0=mv.path[i-1],p1=mv.path[i],n=Math.max(1,Math.ceil(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/0.25));for(let k=0;k<=n;k++){const t=k/n;if(plInMatrix(s,q,{...a,pos:{x:p0[0]+(p1[0]-p0[0])*t,y:p0[1]+(p1[1]-p0[1])*t},placed:true})){hit=true;break;}}}}}
  if(hit)a.sdMark=q;}}
const _aa=applyAction;applyAction=function(state,action,geo){
 if(action&&action.type==='opAct'&&(action.kind==='breachCharge'||action.kind==='breachFall'))return breachMove(state,action,geo);
 let st=state;try{if(md==='off'&&state&&state.tp)st=Object.assign(structuredClone(state),{reanimTp:state.tp});}catch(e){}
 const r=_aa(st,action,geo);try{mark(state,action,r);}catch(e){rep('ui-114 mark',e);}return r;};

// ---- 5) setting ----
try{const sec=document.querySelector('.sec[data-sec=settings]');
 if(sec){const lab=E('div','msec',T2('Reanimate (Canoptek)','Reanimate (Canoptek)'));let bt;const NAMES={auto:T2('automaticky (výchozí)','automatic (default)'),off:T2('vypnuto','off')};
  const refresh=()=>{bt.textContent=T2('Reanimate: ','Reanimate: ')+NAMES[md];};
  bt=btn('',()=>{md=md==='auto'?'off':'auto';try{localStorage.setItem(KEY,md);}catch(e){}refresh();});refresh();sec.appendChild(lab);sec.appendChild(bt);}}catch(e){rep('ui-114 setting',e);}

const _fmt=fmt;fmt=function(e){if(e&&e.t==='scuttle')return nm(e.operativeId)+': A Ceaseless Scuttling – nový Warrior nasazen v drop zone';return _fmt(e);};
})();
