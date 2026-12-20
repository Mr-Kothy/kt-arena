// Movement test map (menu: replaces the Army Painter placeholder): one operative with Move 99 and 6 AP, the terrain of the first map, a ladder against every building
// and a razor wire, a light barricade and a portable barricade near the start, to test what can be walked. The game goes on by itself (strategy phase, activation, counteract of the empty opponent).
{
const BLD=['stronghold','large-ruin','small-ruin'];
const _aa=applyAction;
// passes the strategy phase, lets the empty opponent decline to counteract and activates the Tester; when an engine action is refused (e.g. by the Approved Ops cards) the state is edited directly
function pump(s,g){let n=0;while(n++<10){
  if(s.phase==='strategy'){try{s=_aa(s,{type:'passGambit',player:s.turn},g).state;}catch(e){s.phase='firefight';s.active=s.initiative;s.mode=null;s.passes=0;}}
  else if(s.phase==='firefight'&&!s.current&&!s.react&&!s.fight&&s.active==='B'){try{s=_aa(s,{type:'declineCounteract',player:'B'},g).state;}catch(e){advance(s,[]);}}
  else if(s.phase==='firefight'&&!s.current&&!s.react&&!s.fight&&s.operatives.A0&&s.operatives.A0.ready&&s.active==='A'){try{s=_aa(s,{type:'activate',operativeId:'A0',order:'engage'},g).state;}catch(e){const o=s.operatives.A0;o.order='engage';o.spent=0;o.done=[];o.heavyUsed=false;o.stunActive=!!o.stun;o.sermonAct=false;s.current=o.id;}}
  else break;}
 return s;}
function startMoveTest(){
 gameKind='pvp';JM=1;const m=(VOLKUS.maps&&VOLKUS.maps[0])||null;
 LAYOUT=JSON.parse(JSON.stringify(m?m.layout:VOLKUS.layout));CURMAP=m?m.id:'custom';rebuild();
 const find=()=>{for(const x of[2.5,3.5,4.5])for(const y of[11,9,13,7,15,5,17,3,19])if(TERRAIN.every(t=>!inPoly([x,y],t.poly)&&ptPoly([x,y],t.poly)>1.2))return{x,y};return{x:2.5,y:11};};
 const sp=find();
 const op={id:'A0',owner:'A',typeId:'tester',name:'Tester',apl:6,move:99,save:3,wounds:20,baseMm:32,keywords:['TEST'],weapons:[],pos:{x:sp.x,y:sp.y}};
 const s=createGame({seed:7,players:[{id:'A'},{id:'B'}],operatives:[op],firstInitiative:'A',turningPoints:99,startCp:2,teams:{A:'sanctifiers',B:'canoptek-circle'}});
 s.moveTest=true;delete s.ao;
 // a ladder against every building at least 2 inches tall, on the side facing the middle of the board
 for(const t of TERRAIN){if(!BLD.includes(t.featureType)||!(t.h>=2))continue;
  const P=t.poly,c=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);let best=null;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2)continue;
   let nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;if(nx*(mx-c[0])+ny*(my-c[1])<0){nx=-nx;ny=-ny;}
   const x=mx+nx*0.6,y=my+ny*0.6;if(x<1||x>29||y<1||y>21||TERRAIN.some(u=>u!==t&&(inPoly([x,y],u.poly)||ptPoly([x,y],u.poly)<0.6)))continue;
   const d=Math.hypot(x-15,y-11);if(!best||d<best.d)best={x,y,d};}
  if(best)s.eq.markers.push({id:'eq-A-ladder-'+t.id,type:'ladder',owner:'A',x:best.x,y:best.y,rot:0,inside:false,against:t.id});}
 const put=(type,xs,y)=>{const pc=EQ_PIECES[type];for(const x of xs){const poly=eqPoly(pc,x,y,0);
  if(TERRAIN.every(t=>!polysOverlap(poly,t.poly)&&ptPoly([x,y],t.poly)>1.5)&&s.eq.terrain.every(t=>!polysOverlap(poly,t.poly))){s.eq.terrain.push({id:'eq-A-'+type,featureType:type,types:[...pc.types],opaque:pc.opaque,poly,h:pc.ht,owner:'A',eq:true});return;}}};
 put('razor-wire',[6,7,8,9],sp.y);put('light-barricade',[6,7,8,9,10],sp.y-3);put('portable-barricade',[6,7,8,9],sp.y+3);
 S=s;syncGeo();S=pump(S,geo);
 log=[];anim={};fx=[];pend=null;path=[];mdrag=null;undoStack.length=0;selOp='A0';msg='';PG=null;mode='game';CAM.T=[15,11,0];
 TEAMS_OF={A:'sanctifiers',B:'canoptek-circle',N:'N'};
 const mn=document.getElementById('menu');if(mn)mn.classList.remove('show');
 for(const id of['mresume','reset','mmain']){const e=document.getElementById(id);if(e)e.hidden=false;}
 dirty=true;render();}
// in the test map the game keeps itself going after every action
applyAction=function(st,a,g){const r=_aa(st,a,g);
 try{if(r.state.moveTest)r.state=pump(r.state,g);}catch(e){}
 return r;};
const b=document.getElementById('kmove');if(b)b.addEventListener('click',()=>{try{startMoveTest();}catch(err){console.error(err);msg=String(err&&err.message||err);try{render();}catch(e){}}});
}
