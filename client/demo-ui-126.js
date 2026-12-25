// BUILD 204. EQUIPMENT TERRITORY, AUTOMATIC DEPLOYMENT AND QUICK START FOR ZONES ON THE LONG SIDES (Approved Ops 2025 maps 4-6; see demo-ui-125). Everything here switches to the new rules only when the zone of the player is a horizontal strip (wider than high); for the zones on the short sides nothing changes.
// 1) eqCheck (equip.js): the equipment (not the heavy barricade, which is measured from the zone) must lie in the OWN HALF of the table. With vertical strips that is x <= 15 / x >= 15 (the original); with horizontal strips it is y <= 11 (the top zone) / y >= 11 (the bottom zone). The original check is run with the territory test switched off.
// 2) zoneSpots (demo-ui-2): the places for the automatic deployment ('Auto: this operative / all') are spread along the LONG axis of the zone: along x for a horizontal strip, along y for a vertical one (before: always along y, so the operatives of a horizontal strip stood in a column).
// 3) quickStartRandom (demo-ui-61): the equipment is searched in the own half of the table (by the zone) and the button 'Quick start' is bound to the new function.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const horiz=z=>!!z&&(z.x1-z.x0)>(z.y1-z.y0);
try{const _ec=eqCheck;eqCheck=function(s,p,type,x,y,rot,geo){
 try{const z=s&&s.deploy&&s.deploy.zones&&s.deploy.zones[s.deploy.assign[p]];
  if(horiz(z)&&type!=='heavy-barricade'){const mk=type==='ammo'||type==='mine'||type==='comms'||type==='ladder',pts=mk?[[x-EQ_MR,y-EQ_MR],[x+EQ_MR,y+EQ_MR]]:eqPoly(EQ_PIECES[type],x,y,rot),ys=pts.map(q=>q[1]),zc=(z.y0+z.y1)/2;
   if(Number.isFinite(x)&&Number.isFinite(y)){if(zc<11&&Math.max(...ys)>11)return{ok:false,reason:'territory'};if(zc>=11&&Math.min(...ys)<11)return{ok:false,reason:'territory'};}
   const s2={...s,deploy:{...s.deploy,assign:{...s.deploy.assign,[p]:'none'}}};return _ec.call(this,s2,p,type,x,y,rot,geo);}}catch(e){rep('ui-126 eqCheck',e);}
 return _ec.apply(this,arguments);};}catch(e){rep('ui-126 eqCheck hook',e);}
try{zoneSpots=function(z,r,n){const bl=geo.terrain.filter(blocksMove),out=[],hz=horiz(z);
 for(let i=0;i<n;i++){const tx=hz?r+(30-2*r)*(i+0.5)/n:(z.x0+z.x1)/2,ty=hz?(z.y0+z.y1)/2:r+(22-2*r)*(i+0.5)/n;let best=null;
  for(let x=z.x0+r;x<=z.x1-r+1e-6;x+=0.5)for(let y=z.y0+r;y<=z.y1-r+1e-6;y+=0.5){if(!bl.every(t=>!inPoly([x,y],t.poly)&&ptPoly([x,y],t.poly)>=r+0.35))continue;if(out.some(c=>Math.hypot(c[0]-x,c[1]-y)<2.2))continue;
   const d=hz?Math.hypot((x-tx)*0.7,y-ty):Math.hypot(x-tx,(y-ty)*0.7);if(!best||d<best[0])best=[d,x,y];}
  if(best)out.push([best[1],best[2]]);}return out;};}catch(e){rep('ui-126 zoneSpots hook',e);}
try{quickStartRandom=function(){if(window.__zonesApply)window.__zonesApply();inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];gameKind='pvp';mode='game';CAM.T=[15,11,0];Object.assign(CAM,CAM0);rebuild();pend=null;path=[];PG=null;
 const ids=Object.keys(TEAMDEFS),pk=()=>ids[Math.floor(Math.random()*ids.length)],ta=pk();let tb=pk();while(ids.length>1&&tb===ta)tb=pk();TEAMS_OF={A:ta,B:tb,N:'N'};
 const ops=[...buildOperatives(TEAMDEFS[ta],autoRoster(TEAMDEFS[ta]),'A'),...buildOperatives(TEAMDEFS[tb],autoRoster(TEAMDEFS[tb]),'B')];
 const eqA=[{id:'mines'},{id:'ammo-cache'},{id:'light-barricades'}],eqB=[{id:'mines'},{id:'ammo-cache'},{id:'heavy-barricade'}];
 let s=createGame({seed:(Date.now()%1000000)|0,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A',turningPoints:4,startCp:2,equipment:{A:eqA,B:eqB},teams:{A:ta,B:tb},reactions:el('rxon').checked!==false,mission:{markers:JSON.parse(JSON.stringify(OBJ)),critOp:1},deploy:{zones:zonesNow(),owners:['A','B'],assign:{A:'left',B:'right'}}});
 let g=mkGeo(s.eq.terrain);const rnd=(a,b)=>a+Math.random()*(b-a);
 for(let n=0;n<400&&s.phase==='deploy';n++){const d=s.deploy,p=d.cur;
  if(d.step==='equip'){const it=eqPending(s,p)[0];if(!it)break;const z=d.zones[d.assign[p]],hz=horiz(z),X0=hz?2:((z.x0+z.x1)/2<15?1.5:16.5),XW=hz?26:12,Y0=hz?(((z.y0+z.y1)/2<11)?1.5:12.5):2,YH=hz?9:18;let done=false;
   for(let y=Y0;y<=Y0+YH&&!done;y+=1.5)for(let x=X0;x<X0+XW&&!done;x+=1.5){const v=eqCheck(s,p,it.type,x,y,0,g);if(v.ok){s=applyAction(s,{type:'placeItem',player:p,item:it.id,x,y,rot:0},g).state;g=mkGeo(s.eq.terrain);done=true;}}
   if(!done)break;}
  else if(d.step==='place'){const o=Object.values(s.operatives).find(q=>q.placed===false&&q.owner===p&&!q.removed);if(!o)break;const z=d.zones[d.assign[p]];let done=false;
   for(let t=0;t<300&&!done;t++){const x=rnd(z.x0+1,z.x1-1),y=rnd(z.y0+1,z.y1-1);if(g.validateDeploy(s,o.id,x,y).ok){s=applyAction(s,{type:'deploy',operativeId:o.id,player:o.owner,x,y},g).state;done=true;}}
   if(!done)break;}else break;}
 for(let n=0;n<10&&s.phase==='strategy';n++){const a=legalActions(s,g).find(x=>x.type==='passGambit');if(!a)break;s=applyAction(s,a,g).state;}
 S=s;geoSig='';syncGeo();log=[];selOp=null;msg='';dirty=true;render();};
 const q=document.getElementById('mquick');if(q)q.onclick=quickStartRandom;}catch(e){rep('ui-126 quickStart hook',e);}
})();
