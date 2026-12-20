// Equipment drawing for the newer equipment types (ladder, comms device) - the old drawEq threw on a marker type without a colour, which stopped the whole render loop (frozen picture,
// no camera) -, and a guard so that a drawing error never stops the render loop again (the error is shown as a message instead). Quick start now picks two different teams at random.
{
EQC.ladder=[200,165,90];EQC.comms=[70,200,210];
const _sh=eqDrawShape;eqDrawShape=function(B,type,x,y,rot){return(type==='comms'||type==='ladder')?ringPts(x,y,0.39,B,0.12):_sh(B,type,x,y,rot);};
// the ladder is 3.25" (83 mm) tall
const _dm=drawEqModels;drawEqModels=function(B){_dm(B);if(!S.eq)return;
 for(const m of S.eq.markers){if(m.gone)continue;const oc=hex((OWN[m.owner]||{}).c||'#888');
  if(m.type==='ladder'){prism(boxPoly(m.x,m.y,0.25,0.6,m.rot),0,3.1,[196,160,92],B);prism(boxPoly(m.x,m.y,0.3,0.7,m.rot),3.1,3.25,oc,B);}
  else if(m.type==='comms'){prism(boxPoly(m.x,m.y,0.7,0.5,m.rot),0.12,0.45,[60,70,80],B);prism(circ(m.x,m.y,0.05,6),0.45,1.1,[150,150,160],B);prism(circ(m.x,m.y,0.12,8),1.1,1.2,oc,B);}}};
const seen=new Set();
const guard=(name,f)=>function(...a){try{return f.apply(this,a);}catch(e){const k=name+':'+(e&&e.message);if(!seen.has(k)){seen.add(k);try{console.error(name,e);msg=T2('Chyba kreslení: ','Draw error: ')+name+' \u2013 '+(e&&e.message||e);toast(msg);}catch(x){}}}};
paint=guard('paint',paint);
function quickStartRandom(){inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];gameKind='pvp';mode='game';CAM.T=[15,11,0];Object.assign(CAM,CAM0);rebuild();pend=null;path=[];PG=null;
const ids=Object.keys(TEAMDEFS),pk=()=>ids[Math.floor(Math.random()*ids.length)],ta=pk();let tb=pk();while(ids.length>1&&tb===ta)tb=pk();TEAMS_OF={A:ta,B:tb,N:'N'};
const ops=[...buildOperatives(TEAMDEFS[ta],autoRoster(TEAMDEFS[ta]),'A'),...buildOperatives(TEAMDEFS[tb],autoRoster(TEAMDEFS[tb]),'B')];
const eqA=[{id:'mines'},{id:'ammo-cache'},{id:'light-barricades'}],eqB=[{id:'mines'},{id:'ammo-cache'},{id:'heavy-barricade'}];
let s=createGame({seed:(Date.now()%1000000)|0,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A',turningPoints:4,startCp:2,equipment:{A:eqA,B:eqB},teams:{A:ta,B:tb},reactions:el('rxon').checked!==false,mission:{markers:JSON.parse(JSON.stringify(OBJ)),critOp:1},deploy:{zones:zonesNow(),owners:['A','B'],assign:{A:'left',B:'right'}}});
let g=mkGeo(s.eq.terrain);const rnd=(a,b)=>a+Math.random()*(b-a);
for(let n=0;n<400&&s.phase==='deploy';n++){const d=s.deploy,p=d.cur;
if(d.step==='equip'){const it=eqPending(s,p)[0];if(!it)break;const x0=p==='A'?1.5:16.5;let done=false;
for(let y=2;y<=20&&!done;y+=1.5)for(let x=x0;x<x0+12&&!done;x+=1.5){const v=eqCheck(s,p,it.type,x,y,0,g);if(v.ok){s=applyAction(s,{type:'placeItem',player:p,item:it.id,x,y,rot:0},g).state;g=mkGeo(s.eq.terrain);done=true;}}
if(!done)break;}
else if(d.step==='place'){const o=Object.values(s.operatives).find(q=>q.placed===false&&q.owner===p&&!q.removed);if(!o)break;const z=d.zones[d.assign[p]];let done=false;
for(let t=0;t<300&&!done;t++){const x=rnd(z.x0+1,z.x1-1),y=rnd(z.y0+1,z.y1-1);if(g.validateDeploy(s,o.id,x,y).ok){s=applyAction(s,{type:'deploy',operativeId:o.id,player:o.owner,x,y},g).state;done=true;}}
if(!done)break;}else break;}
for(let n=0;n<10&&s.phase==='strategy';n++){const a=legalActions(s,g).find(x=>x.type==='passGambit');if(!a)break;s=applyAction(s,a,g).state;}
S=s;geoSig='';syncGeo();log=[];selOp=null;msg='';dirty=true;render();}
const q=document.getElementById('mquick');if(q)q.onclick=quickStartRandom;
}
