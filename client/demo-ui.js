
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
let gameKind='pvp',JM=1,LAYOUT=loadLayout(),OBJ=loadObj(),CRIT=0,TERRAIN,geo,problems=[],objProblems=[],mode='game',selId=null,selObj=null,edDrag=null;
function computeStarts(){const bl=TERRAIN.filter(t=>!t.types.includes('insignificant')),clear=(x,y,m)=>bl.every(t=>!inPoly([x,y],t.poly)&&ptPoly([x,y],t.poly)>m),out=[];
for(const side of['A','B']){const xs=side==='A'?[1.3,2.4,3.5,4.6]:[28.7,27.6,26.5,25.4],cand=[];for(const x of xs)for(let y=1.3;y<=20.8;y+=0.5)cand.push([x,y]);const chosen=[];
for(let i=0;i<5;i++){const ty=3.5+i*4,tx=side==='A'?3:27;let best=null;for(const[m,sp]of[[1.0,2.2],[0.5,1.8]]){for(const[x,y]of cand){if(!clear(x,y,m)||chosen.some(c=>Math.hypot(c[0]-x,c[1]-y)<sp))continue;const d=Math.hypot(x-tx,(y-ty)*0.6);if(!best||d<best[0])best=[d,x,y];}if(best)break;}if(best)chosen.push([best[1],best[2]]);}
chosen.forEach(c=>out.push({x:c[0],y:c[1],r:1,side}));}return out;}
const SS=(s,i)=>STARTS.filter(q=>q.side===s)[i]||{x:s==='A'?3:27,y:3.5+i*3.4};
function rebuild(){TERRAIN=buildTerrain(VOLKUS,LAYOUT);STARTS=computeStarts();geo=createGeo(TERRAIN,{board:BOARD,escape:gameKind==='joint'&&JM===3?{owner:'A'}:undefined});problems=CURMAP==='custom'?validateLayout(VOLKUS,LAYOUT,BOARD,[]):[];objProblems=CURMAP==='custom'?validateObjectives(OBJ,BOARD,TERRAIN):[];}
rebuild();
const pick=(team,id,names)=>{const t=team.operatives.find(o=>o.id===id);return{...t,weapons:names?t.weapons.filter(w=>names.includes(w.name)):t.weapons};};
function playerOps(){const ops=[];
const add=(owner,t,i,x,y)=>ops.push({id:owner+i,owner,typeId:t.id,name:t.name.replace('Sanctifier ','').replace('Canoptek ','').replace('Macrocyte ',''),apl:t.apl,move:t.move,save:t.save,wounds:t.wounds,baseMm:t.baseMm,weapons:t.weapons,pos:{x,y}});
[pick(SANCT,'confessor'),pick(SANCT,'cherub'),pick(SANCT,'missionary',['Ministorum flamer','Chainsword','Gun butt']),pick(SANCT,'persecutor'),pick(SANCT,'preacher')].forEach((t,i)=>add('A',t,i,SS('A',i).x,SS('A',i).y));
if(gameKind==='pvp')[pick(CANOP,'geomancer'),pick(CANOP,'tomb-crawler',['Twin gauss reapers (focused)','Twin gauss reapers (sweeping)','Claws']),pick(CANOP,'warrior',['Gauss scalpel','Claws & tail']),pick(CANOP,'warrior',['Gauss scalpel','Claws & tail']),pick(CANOP,'accelerator')].forEach((t,i)=>add('B',t,i,SS('B',i).x,SS('B',i).y));
return ops;}
function setup(){if(gameKind==='joint')return setupJoint();
return createGame({seed:(Date.now()%1000000)|0,players:[{id:'A'},{id:'B'}],operatives:playerOps(),turningPoints:4,firstInitiative:'A',mission:{markers:JSON.parse(JSON.stringify(OBJ)),critOp:CRIT||undefined}});}
const JNAMES={1:'Breach',2:'Sabotage',3:'Escape'};
function setupJoint(){const seed=(Date.now()%1000000)|0,rng=createRng(seed),pl=playerOps(),npos=composeNpos(rng,JM===3?77:90).map((c,i)=>buildNpo(c,i,c==='trooper-marksman'&&rng.d6()<=2));
const s=createGame({seed:seed+1,players:[{id:'A'},{id:'N'}],operatives:[...pl,...npos],turningPoints:99,joint:{mission:JM,markers:JM===2?JSON.parse(JSON.stringify(OBJ)):[],reinforceMarkers:JM===1?[]:[{id:'r1',x:26,y:5},{id:'r2',x:26,y:17}],zones:{A:{x0:0,x1:8},N:{x0:22,x1:30}}}});
placeNpos(s,geo,{x0:22,x1:30},npos.map(o=>o.id));return s;}
let S=setup(),pend=null,path=[],msg='',log=[];
const SC=26,cv=document.getElementById('cv'),cx=cv.getContext('2d'),el=id=>document.getElementById(id);
const nm=id=>S.operatives[id].name+' ('+id+')';
function fmt(e){switch(e.t){case'turningPoint':return'=== Turning point '+e.tp+' (iniciativa '+e.initiative+') CP A:'+e.cp.A+' B:'+e.cp.B;case'activate':return nm(e.operativeId)+' aktivace, '+e.order;case'move':return nm(e.operativeId)+' '+e.kind+' ('+e.cost+'")';
case'shoot':return nm(e.attacker)+' střílí na '+nm(e.target)+': útok ['+e.attackRolls+'] obrana ['+e.defenceRolls+'] zranění '+e.damage;
case'fightRoll':return'Boj '+nm(e.attacker)+' vs '+nm(e.defender)+': úspěchy útočníka '+e.a.n+'/'+e.a.c+'(crit), obránce '+e.d.n+'/'+e.d.c;
case'fightStrike':return nm(e.operativeId)+' úder '+(e.die==='c'?'crit':'normal')+' za '+e.damage;case'fightBlock':return nm(e.operativeId)+' blok';case'incapacitated':return'† '+nm(e.operativeId)+' vyřazen';case'hot':return nm(e.operativeId)+' Hot: '+e.damage;case'battleEnded':return'KONEC BITVY';case'sabotage':return'Sabotáž: '+e.marker;case'escaped':return nm(e.operativeId)+' unikl z pole';case'reinforce':return'Posily: '+nm(e.operativeId);case'jointResult':return e.result==='win'?'VÝHRA – mise splněna':'PROHRA – mise selhala';case'vp':return'VP hráč '+e.player+' +'+e.vp+' ('+e.why+'), celkem '+e.total;case'secure':return'Secure: '+e.marker+' pro '+e.player;case'loot':return'Loot: '+e.marker+' ('+e.player+')';case'transmit':return'Přenos spuštěn na '+e.marker+' ('+e.player+')';case'missionResult':return'VÝSLEDEK: A '+e.vp.A+' VP, B '+e.vp.B+' VP, '+(e.winner?'vítěz '+e.winner:'remíza');case'expended':return nm(e.operativeId)+' hotovo';default:return null;}}
const snap=()=>{const b={};for(const o of Object.values(S.operatives))b[o.id]=[o.pos.x,o.pos.y];return b;};
function absorb(events,before,now){for(const e of events){const t=fmt(e);if(t)log.push(t);
if(e.t==='move'&&e.path){const a=anim[e.operativeId],pts=e.path;if(a&&now-a.t0<a.dur){a.pts.push(...pts);a.dur+=300+250*pts.length;}else anim[e.operativeId]={pts:[before[e.operativeId],...pts],t0:now,dur:Math.min(2200,300+250*pts.length+80*e.cost)};before[e.operativeId]=e.end;}
if(e.t==='shoot'){const A=S.operatives[e.attacker],T=S.operatives[e.target];fx.push({a:[A.pos.x,A.pos.y,1.2],b:[T.pos.x,T.pos.y,1.0],t0:now,ttl:700,col:'#ffd24a'});}
if(e.t==='fightRoll'){const A=S.operatives[e.attacker],T=S.operatives[e.defender];fx.push({a:[A.pos.x,A.pos.y,1.0],b:[T.pos.x,T.pos.y,1.0],t0:now,ttl:700,col:'#ff6a3a'});}}}
function npoTurn(){if(!S.joint)return;const before=snap(),r=runNpo(S,geo);S=r.state;absorb(r.events,before,performance.now());}
function doApply(a){const before=snap(),now=performance.now();
try{const r=applyAction(S,a,geo);S=r.state;absorb(r.events,before,now);npoTurn();msg='';}catch(err){msg='Nelze: '+err.message;}pend=null;path=[];render();}
const W=780,H=572,FOC=640,V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);}};
const CAM0={yaw:Math.PI,pitch:0.85,dist:36},CAM={...CAM0,T:[15,11,0]};
const img=cx.createImageData(W,H),buf32=new Uint32Array(img.data.buffer),zb=new Float32Array(W*H);
let dirty=true,anim={},fx=[],drag=false;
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
function paintModelView(mid,B,E){const m=E?OM(E):MODELS[mid];buf32.fill(0xff140f0f);zb.fill(0);const{verts}=viewVerts(m,9,15,11);prism([[10,6],[20,6],[20,16],[10,16]],-0.3,-0.001,[60,50,40],B);
for(let i=0;i<m.t.length;i+=3)face([verts[m.t[i]],verts[m.t[i+1]],verts[m.t[i+2]]],[205,190,165],B);cx.putImageData(img,0,0);}
function modelCam(mid,E){const m=E?OM(E):MODELS[mid],k=9/Math.max(m.ext[0],m.ext[1],m.ext[2]);CAM.T=[15,11,m.ext[1]*k/2];}
function paint(now){const B=basis();
if(mode==='models'){const sl=MAP[selSlot],m=OM(sl);paintModelView(sl.m,B,sl);const k=9/Math.max(m.ext[0],m.ext[1],m.ext[2]),hx=m.ext[0]*k/2,hz=m.ext[2]*k/2;
cx.lineWidth=2;cx.strokeStyle='#4fd';cx.beginPath();[[15-hx,11-hz],[15+hx,11-hz],[15+hx,11+hz],[15-hx,11+hz]].forEach((p,i)=>{const q=proj([p[0],p[1],0.02],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.closePath();cx.stroke();
cx.strokeStyle='#f84';cx.setLineDash([5,5]);for(const[a,b]of[[[10,11],[20,11]],[[15,6],[15,16]]]){const p=proj([a[0],a[1],0.02],B),q=proj([b[0],b[1],0.02],B);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();}cx.setLineDash([]);
cx.fillStyle='#fff';cx.font='bold 14px sans-serif';cx.textAlign='left';cx.fillText(sl.m+'  rozměry '+m.ext.map(v=>v.toFixed(2)).join(' x ')+' (x, výška, hloubka) | natočení yaw '+sl.y.toFixed(1)+'° sklon '+sl.p+'° naklopení '+sl.q+'°',10,22);cx.font='12px sans-serif';cx.fillText('azurový obdélník = půdorys modelu, oranžové čáry = osy stolu',10,40);return;}buf32.fill(0xff140f0f);zb.fill(0);
prism([[0,0],[30,0],[30,22],[0,22]],-0.6,-0.001,[70,50,35],B);
for(let i=0;i<30;i++)for(let j=0;j<22;j++)face([[i,j,0],[i+1,j,0],[i+1,j+1,0],[i,j+1,0]],((i+j)&1)?[76,76,62]:[68,68,56],B);
const TC={stronghold:[140,112,88],'large-ruin':[130,108,90],'small-ruin':[150,128,100],'heavy-rubble':[132,126,110],'light-rubble':[140,140,106],'fire-step':[120,130,140]};
for(const t of TERRAIN){const sl=SHOWM&&SLOTS.find(s=>s[2]===t.id),mm=sl&&MODELS[MAP[sl[0]].m]&&OM(MAP[sl[0]]);if(mm){const f=VOLKUS.features.find(x=>x.id===t.id),pl0=placementOf(f,layoutEntry(t.id)),V=fitVerts(mm,(bestRot(mm,pl0)+MAP[sl[0]].r)%4,pl0),col=TC[t.featureType]||[130,120,100];for(let i=0;i<mm.t.length;i+=3)face([V[mm.t[i]],V[mm.t[i+1]],V[mm.t[i+2]]],col,B);}else prism(t.poly,0,t.h,TC[t.featureType]||[130,120,100],B);}
const MKS=S.mission?S.mission.markers:(S.joint?S.joint.markers:[]);for(const mk of(S.joint&&S.joint.reinforceMarkers||[]))prism(circ(mk.x,mk.y,0.5,12),0,0.08,[170,90,200],B);
for(const mk of MKS){const c=markerControl(S,geo,mk);prism(circ(mk.x,mk.y,MARKER_R,20),0,0.08,c==='A'?[232,195,74]:c==='B'?[74,194,122]:[150,150,160],B);}
const live=Object.values(S.operatives).filter(o=>!o.removed),P={};
for(const o of live){const[x,y]=pos(o,now),r=o.baseMm/2/25.4,h=opH(o);P[o.id]=[x,y,h];const dim=o.ready?1:0.62,c=hex(o.owner==='A'?'#e8c34a':o.owner==='N'?'#d9534f':'#4ac27a').map(v=>v*dim);
face(circ(x,y,r*1.25).map(p=>[p[0],p[1],0.02]),[20,20,16],B);
prism(circ(x,y,r),0,0.18,c.map(v=>v*0.7),B);prism(circ(x,y,r*0.6),0.18,h,c,B);prism(circ(x,y,r*0.42),h,h+0.32,c.map(v=>Math.min(255,v*1.15)),B);}
cx.putImageData(img,0,0);
cx.textAlign='center';cx.font='bold 11px sans-serif';for(const mk of MKS){const q=proj([mk.x,mk.y,0.3],B),M2=S.mission,st=S.joint?(S.joint.sabotaged[mk.id]?'sabotovano':''):[M2.secured[mk.id]?'secured '+M2.secured[mk.id]:'',M2.transmitting[mk.id]?'TX':'',M2.looted[mk.id]?'looted':''].filter(Boolean).join(' ');cx.fillStyle='#fff';cx.fillText('◎ '+mk.id+(st?' ['+st+']':''),q[0],q[1]-4);if(mode==='editor'&&mk.id===selObj){cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(q[0],q[1]+6,14,0,7);cx.stroke();}}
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
function loop(t){if(dirty||Object.keys(anim).length||fx.length||drag){paint(t);dirty=false;}requestAnimationFrame(loop);}
const btn=(t,f,cls='')=>{const b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=f;return b;};
function render(){draw();const P=el('panel');P.innerHTML='';const add=(x)=>P.appendChild(x);const h=t=>{const d=document.createElement('div');d.className='h';d.textContent=t;add(d);};
if(mode==='models'){renderModels(P,add,h);return;}
if(mode==='editor'){renderEditor(P,add,h);return;}
h('TP '+S.tp+'/'+S.maxTp+' | fáze: '+S.phase+' | CP A:'+S.cp.A+' B:'+S.cp.B+' | na tahu: '+(S.phase==='strategy'?S.turn:S.active));
if(msg){const d=document.createElement('div');d.className='err';d.textContent=msg;add(d);}
const L=legalActions(S,geo),M=S.mission,J=S.joint;{const d=document.createElement('div');d.style.fontSize='12px';d.style.color='#cfc';if(J){const np=Object.values(S.operatives).filter(o=>o.owner==='N');d.textContent='Joint Ops – '+JNAMES[J.mission]+' | NPO v poli '+np.filter(o=>!o.removed).length+'/'+np.length+' | uniklo '+J.escaped+'/'+J.startPlayerOps+(J.mission===2?' | sabotováno '+Object.keys(J.sabotaged).length+'/'+J.markers.length:'');}else d.textContent='Mise: crit op '+M.critOp+' ('+CRIT_OP_NAMES[M.critOp]+') | VP A '+M.vp.A+' : B '+M.vp.B+' | kill grade A '+M.grade.A+' B '+M.grade.B+' | padlí A '+M.kills.A+' B '+M.kills.B;add(d);}
if(S.phase==='ended'){h(S.joint?(S.joint.result==='win'?'VÝHRA – mise splněna.':'PROHRA – mise selhala.'):'Bitva skončila: A '+S.mission.vp.A+' VP, B '+S.mission.vp.B+' VP – '+(S.mission.winner?'vítěz '+S.mission.winner:'remíza'));}
else if(pend){h('Klikej na mapu = body cesty ('+pend.kind+'), pak potvrď');add(btn('Potvrdit pohyb',()=>doApply({...pend,path:path.slice()}),'ok'));add(btn('Zrušit',()=>{pend=null;path=[];render();}));}
else{const groups={};for(const a of L){const k=a.type==='activate'?'Aktivace':a.type==='passGambit'?'Gambit':(a.kind||a.type);(groups[k]=groups[k]||[]).push(a);}
for(const[k,arr]of Object.entries(groups)){h(k);for(const a of arr){const o=a.operativeId&&S.operatives[a.operativeId];
let t=a.type==='activate'?o.name+' ('+a.operativeId+') '+a.order:a.type==='passGambit'?'Pasovat gambit ('+a.player+')':a.type==='endActivation'?'Ukončit aktivaci':a.type==='declineCounteract'?'Bez counteractu':a.type.startsWith('fight')?(a.type+' '+(a.die||'')+(a.blocks?'→'+a.blocks:'')+(a.weapon!==undefined?' zbraň '+S.operatives[a.operativeId].weapons[a.weapon].name:'')):a.kind+' '+(o?o.name+' ('+o.id+')':'')+(a.weapon!==undefined&&a.target?(' '+o.weapons[a.weapon].name+' → '+nm(a.target)):'')+(a.marker?' @ '+a.marker:'');
add(btn(t,()=>{if(['reposition','dash','fallBack','charge'].includes(a.kind)){pend=a;path=[];render();}else doApply(a);}));}}}
const lg=el('log');lg.textContent=log.slice(-40).join('\n');lg.scrollTop=lg.scrollHeight;}

function ensureThumbs(){if(Object.keys(thumbs).length)return;const saved={...CAM};try{for(const id of Object.keys(MODELS)){Object.assign(CAM,{yaw:0.6,pitch:0.55,dist:16});modelCam(id);paintModelView(id,basis());const c=document.createElement('canvas');c.width=130;c.height=95;c.getContext('2d').drawImage(cv,0,0,130,95);thumbs[id]=c.toDataURL();}}catch(e){}Object.assign(CAM,saved);}
function renderModels(P,add,h){h('Přiřazení modelů k dílům z manuálu (A–N)');
const nt=document.createElement('div');nt.style.fontSize='12px';nt.style.color='#aaa';nt.textContent='1) Vyber díl. 2) Klikni na miniaturu modelu, který mu odpovídá (velký náhled vlevo se dá točit). Tvar modelu se při zobrazení v hře roztáhne na rozměry dílu.';add(nt);
for(const s of SLOTS){const a=MAP[s[0]];add(btn(s[0]+' – '+s[1]+' → '+a.m+(a.r?' (ruční otočení +'+a.r*90+'°)':''),()=>{selSlot=s[0];modelCam(MAP[s[0]].m,MAP[s[0]]);render();},s[0]===selSlot?'ok':''));}
const cur=MAP[selSlot],mm=OM(cur),sd=SLOTS.find(s=>s[0]===selSlot);
h('Vybraný díl '+selSlot+', model '+cur.m);
if(sd[2]){const f=VOLKUS.features.find(x=>x.id===sd[2]),pl=placementOf(f,layoutEntry(sd[2])),mis=fitMismatch(mm,(bestRot(mm,pl)+cur.r)%4,pl);const d=document.createElement('div');d.style.fontSize='12px';d.textContent='Rozměr dílu '+pl.wCm+' x '+pl.hCm+' x '+pl.htCm+' cm. Odchylka poměru stran modelu: '+(mis.aspect*100).toFixed(0)+' %, poměru výšky: '+(mis.height*100).toFixed(0)+' % (blízko 0 = model sedí).';add(d);}
h('Natočení modelu (u našikmo stojících modelů)');
const sl=(label,key,mn,mx,st)=>{const w=document.createElement('div'),sp=document.createElement('span'),i=document.createElement('input'),v=document.createElement('span');sp.textContent=label+' ';i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=cur[key];i.style.width='55%';v.textContent=' '+(+cur[key]).toFixed(1)+'°';
i.oninput=()=>{cur[key]=+i.value;v.textContent=' '+(+cur[key]).toFixed(1)+'°';modelCam(cur.m,cur);dirty=true;};i.onchange=()=>{saveMap();render();};w.appendChild(sp);w.appendChild(i);w.appendChild(v);add(w);};
sl('Yaw (otočení kolem svislé osy)','y',-180,180,0.5);sl('Sklon dopředu/dozadu','p',-45,45,0.5);sl('Naklopení do strany','q',-45,45,0.5);
const row=document.createElement('div');row.style.display='flex';row.style.gap='3px';row.style.flexWrap='wrap';for(const dl of[-15,-5,-1,1,5,15]){const b=btn((dl>0?'+':'')+dl+'°',()=>{cur.y=Math.round(((cur.y+dl+540)%360-180)*10)/10;saveMap();render();});b.style.width='auto';b.style.display='inline-block';row.appendChild(b);}add(row);
add(btn('Automaticky srovnat (yaw podle nejmenšího půdorysu)',()=>{const t=orient(MODELS[cur.m],{y:0,p:cur.p,q:cur.q});cur.y=Math.round(autoYaw(t)*10)/10;saveMap();render();}));
add(btn('Automaticky srovnat všechny díly (jen kde se půdorys zmenší aspoň o 8 %)',()=>{for(const s of SLOTS){const e=MAP[s[0]],t=orient(MODELS[e.m],{y:0,p:e.p,q:e.q}),y=autoYaw(t),o=orient(t,{y});if(o.ext[0]*o.ext[2]<t.ext[0]*t.ext[2]*0.92)e.y=Math.round(y*10)/10;}saveMap();render();}));
add(btn('Vynulovat natočení',()=>{cur.y=0;cur.p=0;cur.q=0;saveMap();render();}));
add(btn('Přidat ruční otočení o 90° (model se jinak sám natočí podle poměru stran)',()=>{cur.r=(cur.r+1)%4;saveMap();render();}));
h('Modely (klikni = přiřadit k dílu '+selSlot+')');
const grid=document.createElement('div');grid.style.display='flex';grid.style.flexWrap='wrap';grid.style.gap='4px';
for(const id of Object.keys(MODELS)){const c=document.createElement('div');c.style.cssText='width:130px;cursor:pointer;border:2px solid '+(id===cur.m?'#e8c34a':'#444')+';font-size:11px;text-align:center';
if(thumbs[id]){const im=document.createElement('img');im.src=thumbs[id];im.style.width='100%';c.appendChild(im);}
const used=SLOTS.filter(s=>MAP[s[0]].m===id).map(s=>s[0]).join(',');const lb=document.createElement('div');lb.textContent=id+(used?' → '+used:'')+'  '+MODELS[id].ext.map(v=>v.toFixed(1)).join('x');c.appendChild(lb);
c.onclick=()=>{cur.m=id;cur.y=0;cur.p=0;cur.q=0;saveMap();modelCam(id,cur);render();};grid.appendChild(c);}add(grid);
h('Zobrazení a uložení');add(btn('Modely ve hře: '+(SHOWM?'ZAPNUTO':'vypnuto'),()=>{SHOWM=!SHOWM;saveMap();render();},SHOWM?'ok':''));
add(btn('Obnovit výchozí přiřazení',()=>{MAP=defMap();MD.map=MAP;saveMap();render();}));
const ta=document.createElement('textarea');ta.rows=4;ta.style.width='100%';add(btn('Export přiřazení (JSON)',()=>{ta.value=JSON.stringify(MAP);}));add(ta);
add(btn('Import přiřazení z pole',()=>{try{const j=JSON.parse(ta.value);if(!SLOTS.every(s=>j[s[0]]&&MODELS[j[s[0]].m]))throw new Error('neplatný formát');MAP=fixMap(j);MD.map=MAP;saveMap();render();}catch(err){const d=document.createElement('div');d.className='err';d.textContent='Import selhal: '+err.message;add(d);}}));
add(btn('Zpět do hry',()=>startKind(gameKind),'ok'));}
let keepMap=false;function syncMap(){const s=el('msel');if(s)s.value=CURMAP;}
function layoutEntry(id){return LAYOUT.find(l=>l.id===id);}
function changed(){if(!keepMap)CURMAP='custom';keepMap=false;syncMap();rebuild();saveLayout();render();}
function renderEditor(P,add,h){h('Editor terénu Volkus – táhni kus myší, rozměry jsou předběžné');
const note=document.createElement('div');note.textContent='Modré kroužky = výchozí pozice operativců. Červený okraj = překryv, kus mimo stůl nebo blokovaná pozice.';note.style.fontSize='12px';note.style.color='#aaa';add(note);
if(problems.length){h('Problémy ('+problems.length+')');for(const p of problems){const d=document.createElement('div');d.className='err';d.textContent=p.id+': '+(p.kind==='overlap'?'překryv s '+p.other:p.kind==='outside'?'mimo stůl':'blokuje výchozí pozici');add(d);}}else{const d=document.createElement('div');d.textContent='Rozložení terénu je v pořádku.';add(d);}
if(objProblems.length){h('Problémy cílů ('+objProblems.length+')');for(const p of objProblems){const d=document.createElement('div');d.className='err';d.textContent=p.id+': '+({edge:'blíž než 2" k okraji stolu','not-on-centreline':'není na středové čáře',territory:'není celý v území nebo je dál než 3" od středové čáry','too-close':'blíž než 5" k '+p.other,'in-terrain':'leží v terénu '+p.other})[p.kind];add(d);}}else{const d=document.createElement('div');d.textContent='Cíle splňují pravidla rozmístění.';add(d);}
h('Cíle (objective markers)');for(const o of OBJ)add(btn(o.id+' ('+o.role+')',()=>{selObj=o.id;selId=null;render();},o.id===selObj?'ok':''));
if(selObj){const o=OBJ.find(x=>x.id===selObj);for(const[k,l]of[['x','x (palce)'],['y','y (palce)']]){const w=document.createElement('div'),sp=document.createElement('span'),i=document.createElement('input');sp.textContent=l+' ';i.type='number';i.step=0.1;i.value=+o[k].toFixed(2);i.style.width='80px';i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v))return;o[k]=v;if(o.role==='centre')o.x=15;changed();};w.appendChild(sp);w.appendChild(i);add(w);}}
h('Crit op pro novou hru');for(const[v,l]of[[0,'náhodně (D3)'],[1,'1 Secure'],[2,'2 Loot'],[3,'3 Transmission']])add(btn(l+(CRIT===v?' ✓':''),()=>{CRIT=v;render();},CRIT===v?'ok':''));
h('Kusy');for(const f of VOLKUS.features)add(btn(f.id+' ('+f.type+')'+(f.provisional?' *':''),()=>{selId=f.id;selObj=null;render();},f.id===selId?'ok':''));
if(selId){const f=VOLKUS.features.find(x=>x.id===selId),e=layoutEntry(selId),q=placementOf(f,e);h('Vybráno: '+selId);
const field=(label,key,val,step)=>{const w=document.createElement('div');const l=document.createElement('span');l.textContent=label+' ';const i=document.createElement('input');i.type='number';i.step=step;i.value=val;i.style.width='80px';i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v))return;e[key]=v;changed();};w.appendChild(l);w.appendChild(i);add(w);};
field('x (palce)','x',+q.x.toFixed(2),0.1);field('y (palce)','y',+q.y.toFixed(2),0.1);field('otočení (°)','rot',q.rot,5);field('šířka (cm)','wCm',q.wCm,0.5);field('hloubka (cm)','hCm',q.hCm,0.5);field('výška (cm)','htCm',q.htCm,0.5);
add(btn('Otočit −15°',()=>{e.rot=((e.rot||0)-15+360)%360;changed();}));add(btn('Otočit +15°',()=>{e.rot=((e.rot||0)+15)%360;changed();}));add(btn('Otočit +90°',()=>{e.rot=((e.rot||0)+90)%360;changed();}));}
h('Rozložení');add(btn('Obnovit výchozí rozložení',()=>{CURMAP='custom';LAYOUT=JSON.parse(JSON.stringify(VOLKUS.layout));OBJ=JSON.parse(JSON.stringify(VOLKUS.objectives));selId=null;selObj=null;changed();}));
const ta=document.createElement('textarea');ta.rows=5;ta.style.width='100%';ta.placeholder='JSON rozložení pro import';
add(btn('Export JSON (zobrazit a stáhnout)',()=>{const s=JSON.stringify({layout:LAYOUT,objectives:OBJ},null,1);ta.value=s;try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='volkus-layout.json';a.click();}catch(err){}}));
add(ta);add(btn('Import JSON z pole',()=>{try{const raw=JSON.parse(ta.value),j=Array.isArray(raw)?raw:raw.layout,ob=Array.isArray(raw)?null:raw.objectives;if(!Array.isArray(j)||j.some(x=>!VOLKUS.features.some(f=>f.id===x.id)||!isFinite(x.x)||!isFinite(x.y)))throw new Error('neplatný formát');if(ob&&(!Array.isArray(ob)||ob.length!==3||ob.some(x=>!x.id||!x.role||!isFinite(x.x)||!isFinite(x.y))))throw new Error('neplatné cíle');LAYOUT=j;if(ob)OBJ=ob;msg='';changed();}catch(err){const d=document.createElement('div');d.className='err';d.textContent='Import selhal: '+err.message;add(d);}}));
add(btn('Hrát na tomto terénu',()=>setMode('game'),'ok'));}
function enterModels(){mode='models';pend=null;path=[];ensureThumbs();Object.assign(CAM,{yaw:0.6,pitch:0.55,dist:18});modelCam(MAP[selSlot].m,MAP[selSlot]);render();}
function setMode(m){mode=m;CAM.T=[15,11,0];pend=null;path=[];selId=null;selObj=null;rebuild();S=setup();log=[];msg='';npoTurn();if(m==='editor')Object.assign(CAM,{yaw:Math.PI,pitch:1.5,dist:38});else if(problems.length)msg='Pozor: rozložení má '+problems.length+' problém(ů), hra může fungovat divně.';render();}

const ptr=new Map();let mv0=0,pd=0;
const ground=e=>{const r=cv.getBoundingClientRect();return unproj((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,basis());};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);mv0=0;
if(mode==='editor'&&ptr.size===1){const q=ground(e);const om=OBJ.find(o=>Math.hypot(q[0]-o.x,q[1]-o.y)<=MARKER_R+0.4);if(om){selObj=om.id;selId=null;edDrag={kind:'obj',id:om.id,dx:om.x-q[0],dy:om.y-q[1]};render();return;}let hit=null;for(const t of TERRAIN)if(inPoly(q,t.poly))hit=t;if(hit){const en=layoutEntry(hit.id);selId=hit.id;selObj=null;edDrag={kind:'terrain',id:hit.id,dx:en.x-q[0],dy:en.y-q[1]};render();return;}}
if(ptr.size===2){const[a,b]=[...ptr.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;
if(edDrag){const q=ground(e),en=edDrag.kind==='obj'?OBJ.find(o=>o.id===edDrag.id):layoutEntry(edDrag.id);en.x=Math.round((q[0]+edDrag.dx)*10)/10;en.y=Math.round((q[1]+edDrag.dy)*10)/10;if(edDrag.kind==='obj'&&en.role==='centre')en.x=15;rebuild();render();return;}
const o=ptr.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);mv0+=Math.abs(dx)+Math.abs(dy);
if(ptr.size===1&&mv0>6){drag=true;CAM.yaw-=dx*0.008;CAM.pitch=Math.min(1.5,Math.max(0.25,CAM.pitch+dy*0.006));dirty=true;}
else if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd){CAM.dist=Math.min(60,Math.max(7,CAM.dist*pd/d));dirty=true;}pd=d;drag=true;}});
const up=e=>{if(edDrag){edDrag=null;ptr.delete(e.pointerId);saveLayout();render();return;}const was=ptr.size===1&&mv0<=6&&!drag;ptr.delete(e.pointerId);if(!ptr.size)drag=false;if(was&&pend){const r=cv.getBoundingClientRect(),q=unproj((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,basis());if(q[0]>=0&&q[0]<=(gameKind==='joint'&&JM===3?33:30)&&q[1]>=0&&q[1]<=22){path.push(q);render();}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=false;});
cv.addEventListener('wheel',e=>{e.preventDefault();CAM.dist=Math.min(60,Math.max(7,CAM.dist*Math.exp(e.deltaY*0.001)));dirty=true;},{passive:false});
el('v3d').onclick=()=>{Object.assign(CAM,CAM0);dirty=true;};
el('v2d').onclick=()=>{Object.assign(CAM,{yaw:Math.PI,pitch:1.5,dist:38});dirty=true;};
el('vrot').onclick=()=>{CAM.yaw+=Math.PI/2;dirty=true;};
const startKind=(k,m)=>{gameKind=k;JM=m||JM;mode='game';CAM.T=[15,11,0];Object.assign(CAM,CAM0);rebuild();pend=null;path=[];S=setup();log=[];msg='';anim={};fx=[];npoTurn();render();};
el('mmod').onclick=()=>{if(!Object.keys(MODELS).length){msg='Modely nejsou nahrané: spusť node tools/decimate-obj.mjs <složka s OBJ> a znovu sestav demo.';render();return;}enterModels();};el('medit').onclick=()=>setMode('editor');el('mgame').onclick=()=>startKind(gameKind);
el('kpvp').onclick=()=>startKind('pvp');el('kj1').onclick=()=>startKind('joint',1);el('kj2').onclick=()=>startKind('joint',2);el('kj3').onclick=()=>startKind('joint',3);
el('reset').onclick=()=>startKind(gameKind);
const ms=el('msel');ms.innerHTML='<option value="custom">Mapa: vlastní / ilustrační</option>'+VOLKUS.maps.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join('');ms.value=CURMAP;
ms.onchange=()=>{const m=VOLKUS.maps.find(x=>x.id===ms.value);if(m){LAYOUT=JSON.parse(JSON.stringify(m.layout));OBJ=JSON.parse(JSON.stringify(m.objectives));CURMAP=m.id;keepMap=true;}else{CURMAP='custom';try{const j=JSON.parse(localStorage.getItem(LS+'-custom'));LAYOUT=Array.isArray(j)&&j.length===VOLKUS.features.length?j:JSON.parse(JSON.stringify(VOLKUS.layout));}catch(e){LAYOUT=JSON.parse(JSON.stringify(VOLKUS.layout));}OBJ=JSON.parse(JSON.stringify(VOLKUS.objectives));keepMap=true;}selId=null;selObj=null;changed();startKind(gameKind);};
render();

requestAnimationFrame(loop);
