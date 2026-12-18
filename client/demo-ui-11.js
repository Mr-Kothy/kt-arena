
function quickStart(){inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];gameKind='pvp';mode='game';CAM.T=[15,11,0];Object.assign(CAM,CAM0);rebuild();pend=null;path=[];PG=null;
const ids=Object.keys(TEAMDEFS),ta=ids[0],tb=ids[1]||ids[0];TEAMS_OF={A:ta,B:tb,N:'N'};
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
{const b=document.createElement('button');b.id='mquick';b.setAttribute('data-close','1');b.textContent=T2('Rychlý start (test)','Quick start (test)');b.onclick=quickStart;const nav=el('mnav'),first=nav.querySelector('button[data-sec]');if(first)nav.insertBefore(b,first);else nav.appendChild(b);}
