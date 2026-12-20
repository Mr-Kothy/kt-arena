// TEST SCENARIO ?test=ladders (build 131; moved here from demo-ui-79, which now only bakes the floor and door edits). Add ?test=ladders to the address: a game of two teams on the default layout, two ladders stand on the foot lines of the ladder spots of stronghold A
// (the two longest foot lines, in the middle or nearby when a rule forbids it; placed with window.__ktLadFinish like a real placing), the first operatives of player A stand at their feet. Pass the Strategy phase (both players Pass),
// then activate an operative of A and drag it onto the upper floor above the ladder: the preview should count 1 inch for the climb. The button "Place ladder" (demo-ui-78) builds more ladders. Press Menu > Restart or reload to leave the test.
(()=>{
let dbg=false;try{dbg=new URLSearchParams(location.search).get('test')==='ladders';}catch(_){}
if(!dbg)return;
const free=(x,y,r,placed)=>{if(x<r||y<r||x>30-r||y>22-r)return false;for(const t of TERRAIN)if(blocksMove(t)&&ptPoly([x,y],t.poly)<r+0.3)return false;for(const p of placed)if(Math.hypot(p.x-x,p.y-y)<p.r+r+0.35)return false;return true;};
function near(cx0,cy0,o,placed){const r=o.baseMm/2/25.4;for(let ring=0;ring<40;ring++){const n=ring?Math.max(8,ring*8):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.round((cx0+(ring?Math.cos(a)*ring*0.9:0))*10)/10,y=Math.round((cy0+(ring?Math.sin(a)*ring*0.9:0))*10)/10;if(free(x,y,r,placed)){placed.push({x,y,r});return{x,y};}}}return{x:cx0,y:cy0};}
function start(){
 const keys=Object.keys(TEAMDEFS),TA=keys[0],TB=keys[1];
 inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];gameKind='pvp';mode='game';applyMap('custom');Object.assign(CAM,CAM0);CAM.T=[9.5,6.5,1];CAM.dist=16;rebuild();pend=null;path=[];PG=null;
 TEAMS_OF={A:TA,B:TB,N:'N'};
 const ops=[...buildOperatives(TEAMDEFS[TA],autoRoster(TEAMDEFS[TA]),'A'),...buildOperatives(TEAMDEFS[TB],autoRoster(TEAMDEFS[TB]),'B')];
 const s=createGame({seed:(Date.now()%1000000)|0,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A',turningPoints:4,startCp:3,equipment:{A:[{id:'ladders'}],B:[]},teams:{A:TA,B:TB},reactions:true,mission:{markers:JSON.parse(JSON.stringify(OBJ)),critOp:1},deploy:{zones:zonesNow(),owners:['A','B'],assign:{A:'left',B:'right'}}});
 const placed=[],listA=Object.values(s.operatives).filter(o=>o.owner==='A'),listB=Object.values(s.operatives).filter(o=>o.owner==='B');
 s.eq.queue.A=[];
 const sp=(window.__ktLadSpots?window.__ktLadSpots():[]).filter(q=>q.id==='stronghold-a').map(q=>({q,len:Math.hypot(q.F[1][0]-q.F[0][0],q.F[1][1]-q.F[0][1])})).sort((a,b)=>b.len-a.len),mk=[];
 for(const{q}of sp){if(mk.length>=2)break;for(const t of[0.5,0.35,0.65,0.25,0.75]){const x=Math.round((q.F[0][0]+(q.F[1][0]-q.F[0][0])*t)*100)/100,y=Math.round((q.F[0][1]+(q.F[1][1]-q.F[0][1])*t)*100)/100;if(mk.some(m=>Math.hypot(m.x-x,m.y-y)<2.5))continue;let r;try{r=eqCheck(s,'A','ladder',x,y,0,geo);}catch(e){continue;}
  if(r.ok){const m={id:'eq-A-test-'+mk.length,type:'ladder',owner:'A',x,y,rot:0,inside:false,against:r.against};try{window.__ktLadFinish(m);}catch(e){}s.eq.markers.push(m);mk.push(m);break;}}}
 listA.forEach((o,i)=>{const m=mk[i],d=(m&&m.dir)||[0,-1],q=m?near(m.x+d[0]*1.4,m.y+d[1]*1.4,o,placed):near(4,11+i,o,placed);o.pos={x:q.x,y:q.y};});
 listB.forEach(o=>{const q=near(21,11,o,placed);o.pos={x:q.x,y:q.y};});
 for(const o of Object.values(s.operatives)){o.placed=true;o.order='conceal';}
 s.deploy.step='done';s.deploy.cur=null;s.tp=0;beginTp(s,[]);
 S=s;geoSig='';syncGeo();log=[];selOp=null;msg=mk.length?T2('TEST žebříků: dva žebříky stojí na patí vyznačených čar strongholdu A. Projdi fázi Strategy (Pass), aktivuj oper. hráče A a táhni ho na horní patro nad žebříkem.','LADDER TEST: two ladders stand on the foot lines of stronghold A. Pass the Strategy phase, activate an operative of A and drag it to the upper floor above a ladder.'):T2('TEST: žádný žebřík se nepodařilo postavit (zkontroluj rozložení).','TEST: no ladder could be placed (check the layout).');
 dirty=true;try{closeMenu();}catch(e){}render();}
setTimeout(()=>{try{start();}catch(e){console.error(e);}},700);
})();
