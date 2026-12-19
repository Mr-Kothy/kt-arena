
initLang();
const LS='kt-arena-volkus-layout-v1';let STARTS=[],CURMAP='custom';
const BOARD={w:30,h:22};
const SLOTS=[['A','Stronghold A','stronghold-a'],['B','Stronghold B','stronghold-b'],['C','Large ruin C','large-ruin-1'],['D','Large ruin D','large-ruin-2'],['E','Small ruin E','small-ruin-1'],['F','Small ruin F','small-ruin-2'],['G','Heavy rubble G','heavy-rubble-1'],['H','Heavy rubble H','heavy-rubble-2'],['I','Light rubble I','light-rubble-1'],['J','Light rubble J','light-rubble-2'],['K','Light rubble K','light-rubble-3'],['L','Fire step L','fire-step-1'],['M','Fire step M','fire-step-2'],['N','Fire step N','fire-step-3']];
const GUESS={"A":{"m":"M1","r":0,"y":-2.5,"p":0,"q":0},"B":{"m":"M2","r":0,"y":0,"p":0,"q":0},"C":{"m":"M9","r":0,"y":2.5,"p":0,"q":0},"D":{"m":"M3","r":0,"y":0.5,"p":0,"q":0},"E":{"m":"M5","r":0,"y":0,"p":0,"q":0},"F":{"m":"M6","r":0,"y":0,"p":0,"q":0},"G":{"m":"M7","r":0,"y":84.5,"p":0,"q":0},"H":{"m":"M10","r":0,"y":144.5,"p":0,"q":0},"I":{"m":"M11","r":0,"y":28.5,"p":0,"q":0},"J":{"m":"M4","r":0,"y":-7.5,"p":0,"q":0},"K":{"m":"M14","r":0,"y":170.5,"p":0,"q":0},"L":{"m":"M8","r":0,"y":158.5,"p":0,"q":0},"M":{"m":"M12","r":0,"y":121.5,"p":0,"q":0},"N":{"m":"M13","r":0,"y":-47,"p":0,"q":0}};
const defMap=()=>JSON.parse(JSON.stringify(GUESS));
const fixMap=m=>{for(const s of SLOTS){const e=m[s[0]];e.r=e.r||0;e.y=e.y||0;e.p=e.p||0;e.q=e.q||0;}return m;};
const omCache=new Map();const OM=e=>{const k=e.m+'|'+e.y+'|'+e.p+'|'+e.q;let o=omCache.get(k);if(!o){o=orient(MODELS[e.m],e);omCache.set(k,o);}return o;};
function loadMap(){try{const j=JSON.parse(localStorage.getItem(LS+'-models'));if(j&&j.map&&SLOTS.every(s=>j.map[s[0]])){fixMap(j.map);return j;}}catch(e){}return{map:defMap(),show:true};}
const MD=loadMap();let MAP=MD.map,SHOWM=MD.show,selSlot='A',thumbs={};
function saveMap(){try{localStorage.setItem(LS+'-models',JSON.stringify({map:MAP,show:SHOWM}));}catch(e){}}
function loadLayout(){try{const mp=localStorage.getItem(LS+'-map'),m=VOLKUS.maps.find(x=>x.id===mp);if(m){CURMAP=mp;return JSON.parse(JSON.stringify(m.layout));}const j=JSON.parse(localStorage.getItem(LS));if(Array.isArray(j)&&j.length===VOLKUS.features.length)return j;}catch(e){}return JSON.parse(JSON.stringify(VOLKUS.layout));}
function loadObj(){try{const m=VOLKUS.maps.find(x=>x.id===CURMAP);if(m)return JSON.parse(JSON.stringify(m.objectives));const j=JSON.parse(localStorage.getItem(LS+'-obj'));if(Array.isArray(j)&&j.length===3)return j;}catch(e){}return JSON.parse(JSON.stringify(VOLKUS.objectives));}
function saveLayout(){try{localStorage.setItem(LS,JSON.stringify(LAYOUT));localStorage.setItem(LS+'-obj',JSON.stringify(OBJ));localStorage.setItem(LS+'-map',CURMAP);}catch(e){}}
let selOp=null,mdrag=null,undoStack=[],gameKind='pvp',JM=1,LAYOUT=loadLayout(),OBJ=loadObj(),CRIT=0,TERRAIN,geo,problems=[],objProblems=[],mode='game',selId=null,selObj=null,edDrag=null;
function computeStarts(){const bl=TERRAIN.filter(t=>!t.types.includes('insignificant')),clear=(x,y,m)=>bl.every(t=>!inPoly([x,y],t.poly)&&ptPoly([x,y],t.poly)>m),out=[];
for(const side of['A','B']){const xs=side==='A'?[1.3,2.4,3.5,4.6]:[28.7,27.6,26.5,25.4],cand=[];for(const x of xs)for(let y=1.3;y<=20.8;y+=0.5)cand.push([x,y]);const chosen=[];
for(let i=0;i<5;i++){const ty=3.5+i*4,tx=side==='A'?3:27;let best=null;for(const[m,sp]of[[1.0,2.2],[0.5,1.8]]){for(const[x,y]of cand){if(!clear(x,y,m)||chosen.some(c=>Math.hypot(c[0]-x,c[1]-y)<sp))continue;const d=Math.hypot(x-tx,(y-ty)*0.6);if(!best||d<best[0])best=[d,x,y];}if(best)break;}if(best)chosen.push([best[1],best[2]]);}
chosen.forEach(c=>out.push({x:c[0],y:c[1],r:1,side}));}return out;}
const SS=(s,i)=>STARTS.filter(q=>q.side===s)[i]||{x:s==='A'?3:27,y:3.5+i*3.4};
const mkGeo=extra=>createGeo([...TERRAIN,...(extra||[])],{board:BOARD,escape:gameKind==='joint'&&JM===3?{owner:'A'}:undefined});
let geoSig='';
function syncGeo(){const ex=(S&&S.eq&&S.eq.terrain)||[],sig=ex.map(t=>t.id).join(',');if(sig!==geoSig){geoSig=sig;geo=mkGeo(ex);}}
function rebuild(){geoSig='';TERRAIN=buildTerrain(VOLKUS,LAYOUT);STARTS=computeStarts();geo=mkGeo();problems=CURMAP==='custom'?validateLayout(VOLKUS,LAYOUT,BOARD,[]):[];objProblems=CURMAP==='custom'?validateObjectives(OBJ,BOARD,TERRAIN):[];}
rebuild();
const pick=(team,id,names)=>{const t=team.operatives.find(o=>o.id===id);return{...t,weapons:names?t.weapons.filter(w=>names.includes(w.name)):t.weapons};};
const JNAMES={1:'Breach',2:'Sabotage',3:'Escape'};
const TEAMDEFS={sanctifiers:SANCT,'canoptek-circle':CANOP};let TEAMS_OF={A:'sanctifiers',B:'canoptek-circle',N:'N'},PG=null,pgDraft={},pgDraftEq={},pgUnlocked=null;
const teamName=p=>loc('team.'+(TEAMS_OF[p]||p));
const zonesNow=()=>gameKind==='joint'?VOLKUS.jointZones:VOLKUS.dropZones;
function shellGame(){const J=gameKind==='joint';return createGame({seed:1,players:J?[{id:'A'},{id:'N'}]:[{id:'A'},{id:'B'}],operatives:[],deploy:{zones:zonesNow(),owners:J?['A']:['A','B']}});}
let S=shellGame(),pend=null,path=[],msg='',log=[];
const SC=26,cv=document.getElementById('cv'),cx=cv.getContext('2d'),el=id=>document.getElementById(id);
const nm=id=>S.operatives[id].name+' ('+id+')';
function fmt(e){const n=id=>nm(id),pl=p=>p;switch(e.t){
case'turningPoint':return loc('log.tp',{tp:e.tp,init:e.initiative,a:e.cp.A,b:e.cp.B});
case'activate':return loc('log.activate',{n:n(e.operativeId),order:loc('order.'+e.order)});
case'move':return loc('log.move',{n:n(e.operativeId),kind:loc('act.'+e.kind),cost:e.cost});
case'shoot':return loc('log.shoot',{a:n(e.attacker),t:n(e.target),ar:e.attackRolls,dr:e.defenceRolls,d:e.damage});
case'fightRoll':return loc('log.fightRoll',{a:n(e.attacker),d:n(e.defender),an:e.a.n,ac:e.a.c,dn:e.d.n,dc:e.d.c});
case'fightStrike':return loc('log.strike',{n:n(e.operativeId),die:e.die==='c'?'crit':'normal',dmg:e.damage});
case'fightBlock':return loc('log.block',{n:n(e.operativeId)});
case'incapacitated':return loc('log.incap',{n:n(e.operativeId)});
case'hot':return loc('log.hot',{n:n(e.operativeId),d:e.damage});
case'battleEnded':return loc('log.battleEnded');
case'sabotage':return loc('log.sabotage',{m:e.marker});
case'escaped':return loc('log.escaped',{n:n(e.operativeId)});
case'reinforce':return loc('log.reinforce',{n:n(e.operativeId)});
case'jointResult':return e.result==='win'?loc('log.win'):loc('log.lose');
case'vp':return loc('log.vp',{p:e.player,vp:e.vp,why:locWhy(e.why),total:e.total});
case'secure':return loc('log.secure',{m:e.marker,p:e.player});
case'loot':return loc('log.loot',{m:e.marker,p:e.player});
case'transmit':return loc('log.transmit',{m:e.marker,p:e.player});
case'missionResult':return loc('log.result',{a:e.vp.A,b:e.vp.B,w:e.winner?loc('res.winner',{p:e.winner}):loc('res.draw')});
case'expended':return loc('log.done',{n:n(e.operativeId)});
case'gambit':return e.orator?loc('log.gambitOrator',{p:e.player,name:loc('ploy.'+e.gambit),o:e.orator}):loc('log.gambit',{p:e.player,name:loc('ploy.'+e.gambit)});
case'item':return loc('log.item',{p:e.player,name:loc('eqi.'+e.type)});
case'equipDone':return loc('log.equipDone');
case'ammo':return loc('log.ammo',{n:nm(e.operativeId)});
case'stunTest':return loc('log.stunTest',{n:nm(e.operativeId),r:e.roll,ok:e.ok?'✓':'✗'});
case'smoke':return loc('log.smoke',{n:nm(e.operativeId)});
case'mine':return loc('log.mine',{n:nm(e.operativeId),d:e.damage});
case'heal':return loc('log.heal',{n:nm(e.operativeId),a:e.amount});
case'eqCp':return loc('log.eqCp',{p:e.player,r:e.roll});
case'ploy':return loc('log.ploy',{p:e.player,name:loc('ploy.'+e.ploy)});
case'reroll':return loc('log.reroll',{p:e.player,n:e.dice?e.dice.length:1});
case'redirect':return loc('log.redirect',{name:loc('ploy.'+e.ploy),to:nm(e.to)});
case'nodes':return loc('log.nodes',{p:e.player});
case'nodal':return loc('log.nodal',{p:e.player,use:loc('ploy.'+e.use)});
case'crit':return loc('log.crit',{name:loc('crit.'+e.n)});
case'initRoll':return loc('log.initRoll',{pa:(e.pl||['A','B'])[0],pb:(e.pl||['A','B'])[1],a:e.a,b:e.b,w:e.w});
case'selectZone':return loc('log.zone',{p:e.player,z:loc('dz.'+e.zone)});
case'deploy':return loc('log.deploy',{n:n(e.operativeId)});
case'deployDone':return loc('log.deployDone');
default:return null;}}
const snap=()=>{const b={};for(const o of Object.values(S.operatives))b[o.id]=[o.pos.x,o.pos.y];return b;};
function absorb(events,before,now){for(const e of events){if(fmt(e))log.push(e);
if(e.t==='move'&&e.path){const a=anim[e.operativeId],pts=e.path;if(a&&now-a.t0<a.dur){a.pts.push(...pts);a.dur+=300+250*pts.length;}else anim[e.operativeId]={pts:[before[e.operativeId],...pts],t0:now,dur:Math.min(2200,300+250*pts.length+80*e.cost)};before[e.operativeId]=e.end;}
if(e.t==='shoot'){const A=S.operatives[e.attacker],T=S.operatives[e.target];fx.push({a:[A.pos.x,A.pos.y,1.2],b:[T.pos.x,T.pos.y,1.0],t0:now,ttl:700,col:'#ffd24a'});}
if(e.t==='fightRoll'){const A=S.operatives[e.attacker],T=S.operatives[e.defender];fx.push({a:[A.pos.x,A.pos.y,1.0],b:[T.pos.x,T.pos.y,1.0],t0:now,ttl:700,col:'#ff6a3a'});}}}
function npoTurn(){if(!S.joint)return;const before=snap(),r=runNpo(S,geo);S=r.state;absorb(r.events,before,performance.now());}
const MOVEKINDS=['reposition','dash','fallBack','charge'];
function doApply(a,keepUndo){const before=snap(),now=performance.now(),prevS=S,prevN=log.length;
try{const r=applyAction(S,a,geo);S=r.state;syncGeo();absorb(r.events,before,now);if((a.type==='performAction'&&MOVEKINDS.includes(a.kind))||a.type==='deploy'){if(!keepUndo)undoStack.push({S:prevS,n:prevN});}else undoStack.length=0;npoTurn();autoPassReactions();msg='';}catch(err){msg=loc('err.prefix',{m:locErr(err.message)});}pend=null;path=[];render();}
function undoMove(){const t=undoStack.pop();if(!t)return;S=t.S;log.length=t.n;anim={};msg='';render();}
function startMove(o){const esc=gameKind==='joint'&&JM===3&&o.owner==='A',budget=pfMaxBudget(S,geo,o.id);if(!budget){msg=loc('err.noAp');render();return false;}
const W=pfWorld(S,geo,o.id,{escape:esc});mdrag={id:o.id,W,nav:pfNav(W,budget+1),budget,ghost:null,moved:false};return true;}
function execPlan(plan){plan.steps.forEach((st,i)=>doApply({type:'performAction',kind:st.kind,operativeId:S.current,path:st.path},i>0));}

function ringPts(x,y,r,B,z=0.06){const out=[];for(let i=0;i<=24;i++){const a=i/24*2*Math.PI;out.push(proj([x+r*Math.cos(a),y+r*Math.sin(a),z],B));}return out;}
function drawMove(B){const m=mdrag;if(!m)return;const o=S.operatives[m.id],g=m.ghost;if(!o||!g)return;const r=o.baseMm/2/25.4,start=[o.pos.x,o.pos.y];
const line=(pts,col,wd)=>{cx.strokeStyle=col;cx.lineWidth=wd;cx.beginPath();pts.forEach((p,i)=>{const q=proj([p[0],p[1],0.08],B);if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.stroke();};
const ring=(p,col,fill)=>{const pts=ringPts(p[0],p[1],r,B);cx.beginPath();pts.forEach((q,i)=>{if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.fillStyle=fill;cx.fill();cx.strokeStyle=col;cx.lineWidth=2;cx.stroke();};
let txt;
if(g.ok&&g.plan){let from=start;const cols=['#6f6','#fd4'];g.plan.steps.forEach((st,i)=>{line([from,...st.path],cols[i]||'#fd4',4);from=st.path[st.path.length-1];});
if(g.clipped)line([g.end,g.pointer],'#f55',2);ring(g.end,g.clipped?'#fd4':'#6f6',g.clipped?'rgba(255,220,80,0.25)':'rgba(100,255,100,0.25)');
txt=g.plan.steps.map(s=>loc('act.'+s.kind)).join(' + ')+' · '+g.plan.cost+'″ · '+g.plan.ap+' AP'+(g.clipped?loc('mv.limited'):'');}
else{line([start,g.end],'#f55',2);ring(g.end,'#f55','rgba(255,80,80,0.25)');txt=g.reason?locErr(g.reason):loc('err.cantGo');}
const q=proj([g.end[0],g.end[1],0.9],B);cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(txt,q[0],q[1]);cx.fillStyle=g.ok?'#fff':'#faa';cx.fillText(txt,q[0],q[1]);}

let W=780,H=572,FOC=640;const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);}};
const CAM0={yaw:Math.PI,pitch:0.85,dist:36},CAM={...CAM0,T:[15,11,0]};
let img=cx.createImageData(W,H),buf32=new Uint32Array(img.data.buffer),zb=new Float32Array(W*H);
let dirty=true,anim={},fx=[],drag=false;let BG=null;
function buildBG(){const b=new Uint32Array(W*H);let sd=12345;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
const st=[[0,[14,16,34]],[0.45,[34,26,44]],[0.62,[104,56,40]],[0.7,[42,30,32]],[1,[16,14,18]]];
for(let y=0;y<H;y++){const t=y/(H-1);let k=1;while(k<st.length-1&&st[k][0]<t)k++;const a=st[k-1],c=st[k],u=(t-a[0])/(c[0]-a[0]),col=[0,1,2].map(i=>a[1][i]+(c[1][i]-a[1][i])*u);
for(let x=0;x<W;x++){const v=1+(rnd()-0.5)*0.05,dx=(x/W-0.5)*2,m=v*(1-0.28*dx*dx);b[y*W+x]=(255<<24)|(Math.min(255,col[2]*m)<<16)|(Math.min(255,col[1]*m)<<8)|Math.min(255,col[0]*m);}}
for(let i=0;i<W*H/2200;i++){const x=(rnd()*W)|0,y=(rnd()*H*0.5)|0,l=(150+rnd()*105)|0;b[y*W+x]=(255<<24)|(l<<16)|(l<<8)|l;}
return b;}
const PROPS=(()=>{let sd=7;const r=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};const out=[];
while(out.length<80){const x=-16+r()*62,y=-14+r()*50;if(x>-2.5&&x<32.5&&y>-2.5&&y<24.5)continue;const k=r()<0.7?0:1,h=0.2+r()*(k?3.2:1.2),w=0.4+r()*1.0,a=r()*6.28;out.push({k,x,y,h,w,a,c:[(70+r()*40)|0,(62+r()*30)|0,(56+r()*26)|0]});}return out;})();
function drawSurround(B){for(let i=0;i<18;i++)for(let j=0;j<15;j++){const x0=-20+i*4,y0=-18+j*4,n=((i*73856093)^(j*19349663))&15,c=[36+n,32+n*0.8,33+n*0.8];face([[x0,y0,-0.7],[x0+4,y0,-0.7],[x0+4,y0+4,-0.7],[x0,y0+4,-0.7]],c,B);}
for(const p of PROPS){if(p.k){prism(circ(p.x,p.y,p.w*0.6,8),-0.7,p.h,p.c,B);}else{const ca=Math.cos(p.a)*p.w,sa=Math.sin(p.a)*p.w;prism([[p.x+ca,p.y+sa],[p.x-sa,p.y+ca],[p.x-ca,p.y-sa],[p.x+sa,p.y-ca]],-0.7,p.h-0.7,p.c,B);}}}

function resizeCanvas(){const iw=(typeof innerWidth==='number'&&innerWidth)||1024,ih=(typeof innerHeight==='number'&&innerHeight)||576;H=Math.max(360,Math.round(ih));W=Math.max(480,Math.round(iw));FOC=H*1.12;cv.width=W;cv.height=H;img=cx.createImageData(W,H);buf32=new Uint32Array(img.data.buffer);zb=new Float32Array(W*H);BG=buildBG();dirty=true;}
resizeCanvas();if(typeof addEventListener==='function')addEventListener('resize',resizeCanvas);
function basis(){const cp=Math.cos(CAM.pitch),T=CAM.T,eye=[T[0]+CAM.dist*cp*Math.sin(CAM.yaw),T[1]-CAM.dist*cp*Math.cos(CAM.yaw),T[2]+CAM.dist*Math.sin(CAM.pitch)];const f=V3.norm(V3.sub(T,eye)),r0=V3.norm(V3.cross(f,[0,0,1])),u=V3.cross(r0,f),r=r0.map(x=>-x);return{eye,f,r,u};}
function proj(P,B){const v=V3.sub(P,B.eye),z=V3.dot(v,B.f);return[W/2+FOC*V3.dot(v,B.r)/z,H/2-FOC*V3.dot(v,B.u)/z,z];}
function unproj(sx,sy,B){const d=[0,1,2].map(i=>B.f[i]+(sx-W/2)/FOC*B.r[i]-(sy-H/2)/FOC*B.u[i]),t=-B.eye[2]/d[2];return[B.eye[0]+t*d[0],B.eye[1]+t*d[1]];}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const LIGHT=V3.norm([-0.35,-0.5,0.8]);
function tri(a,b,c,rgb){const minx=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxx=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))),miny=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxy=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-9)return;const ia=1/a[2],ib=1/b[2],ic=1/c[2];
for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const px=x+0.5,py=y+0.5,w0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d,w1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const iz=w0*ia+w1*ib+w2*ic,i=y*W+x;if(iz>zb[i]){zb[i]=iz;buf32[i]=rgb;}}}
function face(P,col,B){const p=P.map(q=>proj(q,B));if(p.some(q=>q[2]<0.3))return;let n=V3.norm(V3.cross(V3.sub(P[1],P[0]),V3.sub(P[2],P[0])));if(V3.dot(n,V3.sub(B.eye,P[0]))<0)n=n.map(x=>-x);
const k=0.42+0.58*Math.max(0,V3.dot(n,LIGHT)),rgb=(255<<24)|((col[2]*k)<<16)|((col[1]*k)<<8)|(col[0]*k);for(let i=1;i<p.length-1;i++)tri(p[0],p[i],p[i+1],rgb);}
function prism(poly,z0,z1,col,B){const n=poly.length;for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];face([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],col,B);}face(poly.map(p=>[p[0],p[1],z1]),col,B);}
const circ=(x,y,r,n=16)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(6.2832*i/n),y+r*Math.sin(6.2832*i/n)]);
const opH=o=>1.0+o.baseMm/40*0.6;
function pos(o,now){const a=anim[o.id];if(!a)return[o.pos.x,o.pos.y];const p=(now-a.t0)/a.dur;if(p>=1){delete anim[o.id];return[o.pos.x,o.pos.y];}
let tot=0;const seg=[];for(let i=1;i<a.pts.length;i++){const l=Math.hypot(a.pts[i][0]-a.pts[i-1][0],a.pts[i][1]-a.pts[i-1][1]);seg.push(l);tot+=l;}let d=Math.max(0,p)*tot;
for(let i=0;i<seg.length;i++){if(d<=seg[i]||i===seg.length-1){const t=seg[i]?Math.min(1,d/seg[i]):1;return[a.pts[i][0]+(a.pts[i+1][0]-a.pts[i][0])*t,a.pts[i][1]+(a.pts[i+1][1]-a.pts[i][1])*t];}d-=seg[i];}return[o.pos.x,o.pos.y];}
function paintModelView(mid,B,E){const m=E?OM(E):MODELS[mid];studioFill();zb.fill(0);const{verts}=viewVerts(m,9,15,11);if(B.eye[2]>0)prism([[10,6],[20,6],[20,16],[10,16]],-0.3,-0.001,[60,50,40],B);
for(let i=0;i<m.t.length;i+=3)face([verts[m.t[i]],verts[m.t[i+1]],verts[m.t[i+2]]],[205,190,165],B);cx.putImageData(img,0,0);}
function modelCam(mid,E){const m=E?OM(E):MODELS[mid],k=9/Math.max(m.ext[0],m.ext[1],m.ext[2]);CAM.T=[15,11,m.ext[1]*k/2];}
function paint(now){const B=basis();
if(mode==='models'){const sl=MAP[selSlot],m=OM(sl);paintModelView(sl.m,B,sl);const k=9/Math.max(m.ext[0],m.ext[1],m.ext[2]),hx=m.ext[0]*k/2,hz=m.ext[2]*k/2;
cx.lineWidth=2;cx.strokeStyle='#4fd';cx.beginPath();[[15-hx,11-hz],[15+hx,11-hz],[15+hx,11+hz],[15-hx,11+hz]].forEach((p,i)=>{const q=proj([p[0],p[1],0.02],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.closePath();cx.stroke();
cx.strokeStyle='#f84';cx.setLineDash([5,5]);for(const[a,b]of[[[10,11],[20,11]],[[15,6],[15,16]]]){const p=proj([a[0],a[1],0.02],B),q=proj([b[0],b[1],0.02],B);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();}cx.setLineDash([]);
cx.fillStyle='#fff';cx.font='bold 14px sans-serif';cx.textAlign='left';cx.fillText(loc('mdl.viewInfo',{m:sl.m,e:m.ext.map(v=>v.toFixed(2)).join(' x '),y:sl.y.toFixed(1),p:sl.p,q:sl.q}),10,22);cx.font='12px sans-serif';cx.fillText(loc('mdl.viewHelp'),10,40);return;}buf32.set(BG);zb.fill(0);drawSurround(B);
prism([[-0.9,-0.9],[30.9,-0.9],[30.9,22.9],[-0.9,22.9]],-0.62,-0.05,[104,100,96],B);prism([[0,0],[30,0],[30,22],[0,22]],-0.6,-0.001,[70,50,35],B);
const ZN=(S.deploy&&S.deploy.zones)||VOLKUS.dropZones,inZ=(z,x,y)=>x>=z.x0&&x<=z.x1&&y>=z.y0&&y<=z.y1;for(let i=0;i<30;i++)for(let j=0;j<22;j++){const ck=(i+j)&1,cxm=i+0.5,cym=j+0.5,c=inZ(ZN.left,cxm,cym)?(ck?[78,92,102]:[70,84,94]):inZ(ZN.right,cxm,cym)?(ck?[120,82,60]:[110,74,54]):(ck?[70,78,80]:[62,70,72]);face([[i,j,0],[i+1,j,0],[i+1,j+1,0],[i,j+1,0]],c,B);}
const TC={stronghold:[104,120,110],'large-ruin':[112,128,118],'small-ruin':[122,136,126],'heavy-rubble':[128,132,120],'light-rubble':[150,152,136],'fire-step':[190,130,90]};
for(const t of TERRAIN){const sl=SHOWM&&SLOTS.find(s=>s[2]===t.id),mm=sl&&MODELS[MAP[sl[0]].m]&&OM(MAP[sl[0]]);if(mm){const f=VOLKUS.features.find(x=>x.id===t.id),pl0=placementOf(f,layoutEntry(t.id)),V=fitVerts(mm,(bestRot(mm,pl0)+MAP[sl[0]].r)%4,pl0),col=TC[t.featureType]||[130,120,100];if(!(mm.uv&&drawTexMesh(mm,V,B,1)))for(let i=0;i<mm.t.length;i+=3)face([V[mm.t[i]],V[mm.t[i+1]],V[mm.t[i+2]]],col,B);}else prism(t.poly,0,t.h,TC[t.featureType]||[130,120,100],B);}
const MKS=PG?PG.markers:mode==='editor'?OBJ:S.mission?S.mission.markers:(S.joint?S.joint.markers:[]);for(const mk of(S.joint&&S.joint.reinforceMarkers||[]))prism(circ(mk.x,mk.y,0.5,12),0,0.08,[170,90,200],B);
for(const mk of MKS){const c=markerControl(S,geo,mk);prism(circ(mk.x,mk.y,MARKER_R,20),0,0.08,c==='A'?[232,195,74]:c==='B'?[74,194,122]:[150,150,160],B);}
if(!PG)drawEq(B);
const live=Object.values(S.operatives).filter(o=>!o.removed&&o.placed!==false),P={};
for(const o of live){const[x,y]=pos(o,now),r=o.baseMm/2/25.4,h=opH(o);P[o.id]=[x,y,h];const dim=o.ready?1:0.62,c=hex(o.owner==='A'?'#e8c34a':o.owner==='N'?'#d9534f':'#4ac27a').map(v=>v*dim);
if(o.id===selOp)face(circ(x,y,r*1.6).map(p=>[p[0],p[1],0.03]),[255,255,255],B);face(circ(x,y,r*1.25).map(p=>[p[0],p[1],o.id===selOp?0.04:0.02]),[20,20,16],B);
if(!drawOpModel(o,x,y,r,c,dim,B)){prism(circ(x,y,r),0,0.18,c.map(v=>v*0.7),B);prism(circ(x,y,r*0.6),0.18,h,c,B);prism(circ(x,y,r*0.42),h,h+0.32,c.map(v=>Math.min(255,v*1.15)),B);}}
cx.putImageData(img,0,0);drawZones(B);drawGambitFx(B);drawEqLabels(B);if(mdrag)drawMove(B);if(ddrag)drawDeployGhost(B);
cx.textAlign='center';cx.font='bold 11px sans-serif';for(const mk of MKS){const q=proj([mk.x,mk.y,0.3],B),M2=S.mission,st=(PG||(!M2&&!S.joint))?'':S.joint?(S.joint.sabotaged[mk.id]?loc('mk.sabotaged'):''):[M2.secured[mk.id]?'secured '+M2.secured[mk.id]:'',M2.transmitting[mk.id]?'TX':'',M2.looted[mk.id]?'looted':''].filter(Boolean).join(' ');cx.fillStyle='#fff';cx.fillText('◎ '+mk.id+(st?' ['+st+']':''),q[0],q[1]-4);if(mode==='editor'&&mk.id===selObj){cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(q[0],q[1]+6,14,0,7);cx.stroke();}}
if(mode==='editor'){const bad=new Set();problems.forEach(p=>{bad.add(p.id);if(p.other)bad.add(p.other);});
for(const t of TERRAIN){const sel=t.id===selId,b=bad.has(t.id);if(!sel&&!b)continue;cx.strokeStyle=sel?'#fff':'#f44';cx.lineWidth=sel?3:2;cx.beginPath();t.poly.forEach((p,i)=>{const q=proj([p[0],p[1],t.h+0.02],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.closePath();cx.stroke();}
cx.textAlign='center';cx.font='11px sans-serif';cx.fillStyle='#fff';for(const t of TERRAIN){const c=t.poly.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]),q=proj([c[0],c[1],t.h+0.1],B);cx.fillText(t.id,q[0],q[1]);}
for(const s of STARTS){const q=proj([s.x,s.y,0.05],B);cx.strokeStyle='#8cf';cx.beginPath();cx.arc(q[0],q[1],5,0,7);cx.stroke();}}
const ring=(x,y,r,col,w)=>{cx.beginPath();circ(x,y,r,28).forEach((p,i)=>{const q=proj([p[0],p[1],0.05],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.closePath();cx.strokeStyle=col;cx.lineWidth=w;cx.stroke();};
for(const o of live){const[x,y]=P[o.id],r=o.baseMm/2/25.4;if(o.order==='engage')ring(x,y,r+0.15,'#e33',2);if(o.id===S.current)ring(x,y,r+0.4,'#fff',3);}
if(pend&&path.length){const o=S.operatives[pend.operativeId];cx.strokeStyle='#fff';cx.lineWidth=2;cx.setLineDash([6,4]);cx.beginPath();[[o.pos.x,o.pos.y],...path].forEach((p,i)=>{const q=proj([p[0],p[1],0.06],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.stroke();cx.setLineDash([]);}
fx=fx.filter(f=>now-f.t0<f.ttl);for(const f of fx){const k=(now-f.t0)/f.ttl,a=proj(f.a,B),b=proj(f.b,B);cx.strokeStyle=f.col;cx.globalAlpha=1-k;cx.lineWidth=3;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(a[0]+(b[0]-a[0])*Math.min(1,k*3),a[1]+(b[1]-a[1])*Math.min(1,k*3));cx.stroke();cx.globalAlpha=1;}
cx.textAlign='center';cx.font='bold 12px sans-serif';
for(const o of live){const p=P[o.id],q=proj([p[0],p[1],p[2]+0.9],B),f=o.wounds/o.maxWounds;cx.fillStyle='#000';cx.fillRect(q[0]-16,q[1]-4,32,5);cx.fillStyle=f>0.5?'#5c5':f>0.25?'#ec4':'#e44';cx.fillRect(q[0]-15,q[1]-3,Math.max(0,30*f),3);cx.fillStyle='#fff';cx.fillText(o.name.slice(0,9)+' '+o.id,q[0],q[1]-8);}
}
function draw(){dirty=true;}
let lastT=0,bgSpin=true;
function loop(t){const dt=lastT?Math.min(100,t-lastT):0;lastT=t;if(bgSpin){CAM.yaw+=dt*0.00005;dirty=true;}if(dirty||Object.keys(anim).length||fx.length||drag){paint(t);dirty=false;}requestAnimationFrame(loop);}
const btn=(t,f,cls='')=>{const b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=f;return b;};



let autoReact={},rxSel=[];
function diceRow(rolls,done,hit,onClick,sel){const row=E('div','row');rolls.forEach((r,i)=>{const ok=r!==1&&(r===6||r>=hit),b=document.createElement('button');b.textContent=r+(done[i]?' ⟲':'');b.style.cssText='width:auto;min-width:42px;text-align:center;font-size:18px;padding:4px 8px;border-color:'+(ok?'#6c6':'#a55')+(sel&&sel.includes(i)?';background:#444':'');if(done[i]||!onClick){b.disabled=!onClick;if(done[i])b.style.opacity=0.5;}else b.onclick=()=>onClick(i);row.appendChild(b);});return row;}
function rxName(id){return loc('ploy.'+id);}