// FLY (team rule of e.g. the Sanctifier Cherub; every operative whose rules list contains 'fly'): whenever it performs Reposition, Fall Back or Charge it can FLY instead of moving: it is removed and set up again wholly within
// its Move (horizontally, a straight line, ignoring terrain, walls and enemies on the way; Charge gets no extra distance). The usual limits of the action stay (Charge must end in an enemy's control range, Reposition and Fall Back must not).
// The operative card gets the rows "Fly - Reposition / Fall Back / Charge"; click the row, then the place on the map.
{
const FK={flyRepo:'reposition',flyFall:'fallBack',flyCharge:'charge'};
const LB={flyRepo:'Reposition',flyFall:'Fall Back',flyCharge:'Charge'};
const rad=o=>o.baseMm/2/25.4,geoOf=g=>g||GEO||defaultGeo;
const busy=s=>s.react||s.fight||s.rally||s.blazePend||(s.ao&&(s.ao.ini||s.ao.sel||s.ao.plc||s.ao.ch));
const defFly=(s,o)=>{try{const t=TEAMDEFS[(s.teams||{})[o.owner]],d=t&&t.operatives.find(x=>x.id===o.typeId);return!!(d&&(d.rules||[]).includes('fly'))||(o.rules||[]).includes('fly');}catch(e){return false;}};
const mvOf=o=>o.wounds<o.maxWounds/2?Math.max(4,o.move-2):o.move;
function flyCheck(s,o,x,y,kind,g){const R=rad(o),mv=mvOf(o);
 if(Math.hypot(x-o.pos.x,y-o.pos.y)>mv+1e-9)return{err:'dál než '+mv+'″'};
 if(!(x-R>=0&&x+R<=30&&y-R>=0&&y+R<=22))return{err:'mimo hrací plochu'};
 for(const v of Object.values(s.operatives))if(v.id!==o.id&&!v.removed&&v.placed!==false&&Math.hypot(x-v.pos.x,y-v.pos.y)<R+rad(v)-1e-9)return{err:'překrývá '+v.id};
 let lv=null;
 if(g.walk&&typeof WALKENG!=='undefined'){let os=[];try{os=WALKENG.standOptions(g.walk,g.places,x,y,o.baseMm,o.heightMm||0).options||[];}catch(e){}
  if(!os.length)return{err:'tam nelze dosednout'};
  const w=(typeof KT_WANT!=='undefined')?KT_WANT:null,p=(w&&os.find(q=>q.piece===w.piece&&q.level===w.level))||os.find(q=>q.piece===null||q.piece===undefined)||os[0];
  lv=(p.piece!==null&&p.piece!==undefined)?{piece:p.piece,level:p.level}:null;}
 else for(const t of g.terrain||[])if(blocksMove(t)&&ptPoly([x,y],t.poly)<R-1e-9)return{err:'uvnitř terénu'};
 const old=o.pos;o.pos={x,y};const cr=g.inEnemyControlRange(s,o.id);o.pos=old;
 if(kind==='charge'&&!cr)return{err:'Charge musí skončit v dosahu kontroly nepřítele'};
 if(kind!=='charge'&&cr)return{err:'nesmí skončit v dosahu kontroly nepřítele'};
 return{lv};}
const _la=legalActions;legalActions=function(s,geo){const base=_la(s,geo);
 try{if(!s||s.phase!=='firefight'||!s.current||busy(s)||s.mode||s.free)return base;const o=s.operatives[s.current];if(!o||o.removed||!defFly(s,o))return base;
  const g=geoOf(geo),out=[];for(const k of Object.keys(FK))if(canDo(s,o,FK[k],g))out.push({type:'opAct',kind:k,operativeId:o.id,player:o.owner,needPos:true});
  return out.length?[...base,...out]:base;}catch(e){return base;}};
const _aa=applyAction;applyAction=function(state,action,geo){
 if(action&&action.type==='opAct'&&FK[action.kind]){
  if(!legalActions(state,geo).some(a=>a.type==='opAct'&&a.kind===action.kind&&a.operativeId===action.operativeId))throw new Error('illegal action: '+action.kind);
  if(typeof action.x!=='number'||typeof action.y!=='number')throw new Error('klikni na mapu');
  const s=structuredClone(state),ev=[],o=s.operatives[action.operativeId],g=geoOf(geo),kind=FK[action.kind],r=flyCheck(s,o,action.x,action.y,kind,g);
  if(r.err)throw new Error(r.err);
  const from=[o.pos.x,o.pos.y];o.pos={x:action.x,y:action.y};if(r.lv)o.lv=r.lv;else delete o.lv;o.spent+=ACTIONS[kind].ap;o.done.push(kind);
  ev.push({t:'move',operativeId:o.id,kind,cost:0,end:[action.x,action.y],path:[from,[action.x,action.y]]});ev.push({t:'opAct',kind:'flyMove',operativeId:o.id,act:kind});
  return{state:s,events:ev};}
 return _aa(state,action,geo);};
const _da=doApply;doApply=function(a,k){if(a&&a.type==='opAct'&&FK[a.kind]&&typeof a.x!=='number'){smokeMode={...a};msg=T2('Klikni na mapu: kam operativec přeletí (Fly: nejvýš Move vzdušnou čarou).','Click the map: where the operative flies (Fly: up to its Move in a straight line).');render();return;}return _da(a,k);};
const _fmt=fmt;fmt=function(e){if(e.t==='opAct'&&e.kind==='flyMove')return nm(e.operativeId)+' přeletěl (Fly: '+(LB[Object.keys(FK).find(k=>FK[k]===e.act)]||e.act)+')';return _fmt(e);};
const L2={cs:{},en:{}};for(const k of Object.keys(FK)){L2.cs['act.'+k]='Fly – '+LB[k];L2.en['act.'+k]='Fly – '+LB[k];}
for(const k of Object.keys(L2))LOCA[k]=Object.assign(LOCA[k]||{},L2[k]);
const _ce=cardEl;cardEl=function(o){const c=_ce(o);try{flyRows(c,o);}catch(e){}return c;};
function flyRows(card,o){if(!defFly(S,o))return;let L=[];try{if(S.phase==='firefight'&&S.current===o.id&&!S.react&&!S.fight)L=legalActions(S,geo);}catch(e){}
 let blk=card.querySelector('.acts');if(!blk){blk=E('div','acts');blk.appendChild(E('div','ah',T2('Akce operativce','Operative actions')));const tb=card.querySelector('table.wp');if(tb&&tb.nextSibling)card.insertBefore(blk,tb.nextSibling);else card.appendChild(blk);}
 for(const k of Object.keys(FK)){const list=L.filter(a=>a.type==='opAct'&&a.kind===k&&a.operativeId===o.id),row=E('div','ar'+(list.length?' on':' off'));
  row.appendChild(E('span','az','\u2708'));row.appendChild(E('b','an','Fly \u00b7 '+LB[k]));
  row.appendChild(E('span','ab',T2('Přelet: operativec se vyjme a postaví znovu do vzdálenosti Move (vzdušnou čarou, bez překážek).','Fly: the operative is removed and set up again within its Move (straight line, ignoring obstacles).')));
  row.appendChild(E('span','ap',ACTIONS[FK[k]].ap+' AP'));
  row.onclick=()=>{if(!list.length){toast(S.current!==o.id?T2('Operativec teď není aktivní.','This operative is not active now.'):T2('Teď nelze: AP, dosah nepřítele nebo omezení akce.','Not available now: AP, enemy range or action limit.'));return;}doApply(list[0]);};
  blk.appendChild(row);}}
const _del=drawEqLabels;drawEqLabels=function(B){_del(B);
 try{const a=smokeMode;if(a&&a.type==='opAct'&&FK[a.kind]){const o=S.operatives[a.operativeId],z=(typeof opLift==='function'?opLift(o):0),pts=ringPts(o.pos.x,o.pos.y,mvOf(o),B,0.07+z);
  cx.save();cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.fillStyle='rgba(120,220,255,0.10)';cx.fill();cx.setLineDash([8,6]);cx.strokeStyle='#7fd1ff';cx.lineWidth=2;cx.stroke();cx.restore();}}catch(e){}};
window.__fly={has:defFly,range:mvOf};
}
