// Universal equipment on the client: Portable Barricade (Move with Barricade action, Protective: Save +1 while in cover from it).
// Cover of a portable barricade is in geo2d.js, setting it up in equip.js; Ladders are priced in the walk geometry (walkmove.js).
{
const rad=o=>o.baseMm/2/25.4;
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const conn=(s,o)=>((s.eq&&s.eq.terrain)||[]).find(t=>t.types.includes('portable')&&t.owner===o.owner&&ptPoly([o.pos.x,o.pos.y],t.poly)-rad(o)<=0.15);
if(typeof MOVEKINDS!=='undefined'&&!MOVEKINDS.includes('barricadeMove'))MOVEKINDS.push('barricadeMove');
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||busy(s)||s.mode||s.free||s.netChoose)return base;const o=s.operatives[s.current];if(!o||o.removed||!conn(s,o))return base;
  if(!canDo(s,o,'reposition',geo||GEO||defaultGeo))return base;return[...base,{type:'opAct',kind:'barricadeMove',operativeId:o.id,player:o.owner}];}catch(e){return base;}};
const _aa=applyAction;applyAction=function(state,action,geo){
 if(action&&action.type==='opAct'&&action.kind==='barricadeMove'){
  if(!legalActions(state,geo).some(a=>a.type==='opAct'&&a.kind==='barricadeMove'&&a.operativeId===action.operativeId))throw new Error('illegal action: barricadeMove');
  if(!Array.isArray(action.path)||!action.path.length)throw new Error('illegal action: path required');
  const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],g=geo||GEO||defaultGeo,t=conn(s,o),from=[o.pos.x,o.pos.y];
  // the same as Reposition, but at most Move - 2", without climbing
  const inj=o.wounds<o.maxWounds/2,mv=inj?Math.max(4,o.move-2):o.move,v=g.validateMove(s,o.id,'reposition',action.path,{cap:Math.max(0,mv-2)});
  if(!v.ok)throw new Error('illegal move: '+v.reason);
  if(v.lv!==undefined&&JSON.stringify(v.lv)!==JSON.stringify(o.lv||null))throw new Error('illegal move: nelze šplhat');
  o.pos={x:v.end[0],y:v.end[1]};if(v.lv!==undefined)o.lv=v.lv;o.spent+=1;o.done.push('reposition');
  ev.push({t:'move',operativeId:o.id,kind:'reposition',cost:v.cost,end:v.end,path:action.path});
  // the barricade moves with the operative; it is not set up again when it would be within 2" of other equipment terrain or on other terrain
  const dx=v.end[0]-from[0],dy=v.end[1]-from[1],poly=t.poly.map(p=>[p[0]+dx,p[1]+dy]),others=s.eq.terrain.filter(x=>x!==t);
  const dist=(A,B)=>Math.min(...A.map(p=>ptPoly(p,B)),...B.map(p=>ptPoly(p,A)));
  const bad=poly.some(p=>p[0]<0||p[0]>30||p[1]<0||p[1]>22)||others.some(x=>polysOverlap(poly,x.poly)||dist(poly,x.poly)<=2)||(g.terrain||[]).some(x=>!x.eq&&polysOverlap(poly,x.poly));
  s.eq.terrain=s.eq.terrain.filter(x=>x!==t);
  if(!bad)s.eq.terrain.push({...t,id:t.id.replace(/#\d+$/,'')+'#'+((+(t.id.split('#')[1]||0))+1),poly});
  ev.push({t:'opAct',kind:'barricadeMove',operativeId:o.id,n:!bad});
  return{state:s,events:ev};}
 const r=_aa(state,action,geo);
 try{const s=r.state;if(!s.fight&&!s.react)for(const q of Object.values(s.operatives))if(q.saveBase!==undefined){q.save=q.saveBase;delete q.saveBase;}}catch(e){}
 return r;};
// Protective: the Save of the defender is improved by 1 (to 2+) while it is in cover from a protective terrain feature; undone when the action is over
const _psf=plShootFx;plShootFx=function(s,att,tgt,w){const r=_psf(s,att,tgt,w);
 try{if(s.eq&&s.eq.terrain.some(t=>t.types.includes('protective'))&&tgt.saveBase===undefined){const c=(GEO||defaultGeo).cover(s,att.id,tgt.id,{only:'protective'});if(c&&c.cover){tgt.saveBase=tgt.save;tgt.save=Math.max(2,tgt.save-1);}}}catch(e){}return r;};
const L2={cs:{'act.barricadeMove':'Move with Barricade (Reposition, Move − 2″, bariéra jde s tebou)'},en:{'act.barricadeMove':'Move with Barricade (Reposition, Move − 2″, the barricade comes along)'}};
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
const _fmt=fmt;fmt=function(e){if(e.t==='opAct'&&e.kind==='barricadeMove')return nm(e.operativeId)+': Move with Barricade'+(e.n?'':' (bariéra se znovu nepostavila)');return _fmt(e);};
}
