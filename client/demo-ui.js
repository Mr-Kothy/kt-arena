
const LS='kt-arena-volkus-layout-v1',STARTS=[...Array.from({length:5},(_,i)=>({x:3+(i%2)*1.5,y:3.5+i*3.4,r:1})),...Array.from({length:5},(_,i)=>({x:27-(i%2)*1.5,y:3.5+i*3.4,r:1}))];
const BOARD={w:30,h:22};
function loadLayout(){try{const j=JSON.parse(localStorage.getItem(LS));if(Array.isArray(j)&&j.length===VOLKUS.features.length)return j;}catch(e){}return JSON.parse(JSON.stringify(VOLKUS.layout));}
function saveLayout(){try{localStorage.setItem(LS,JSON.stringify(LAYOUT));}catch(e){}}
let LAYOUT=loadLayout(),TERRAIN,geo,problems=[],mode='game',selId=null,edDrag=null;
function rebuild(){TERRAIN=buildTerrain(VOLKUS,LAYOUT);geo=createGeo(TERRAIN,{board:BOARD});problems=validateLayout(VOLKUS,LAYOUT,BOARD,STARTS);}
rebuild();
const pick=(team,id,names)=>{const t=team.operatives.find(o=>o.id===id);return{...t,weapons:names?t.weapons.filter(w=>names.includes(w.name)):t.weapons};};
function setup(){const ops=[];
const add=(owner,t,i,x,y)=>ops.push({id:owner+i,owner,typeId:t.id,name:t.name.replace('Sanctifier ','').replace('Canoptek ','').replace('Macrocyte ',''),apl:t.apl,move:t.move,save:t.save,wounds:t.wounds,baseMm:t.baseMm,weapons:t.weapons,pos:{x,y}});
[pick(SANCT,'confessor'),pick(SANCT,'cherub'),pick(SANCT,'missionary',['Ministorum flamer','Chainsword','Gun butt']),pick(SANCT,'persecutor'),pick(SANCT,'preacher')].forEach((t,i)=>add('A',t,i,3+(i%2)*1.5,3.5+i*3.4));
[pick(CANOP,'geomancer'),pick(CANOP,'tomb-crawler',['Twin gauss reapers (focused)','Twin gauss reapers (sweeping)','Claws']),pick(CANOP,'warrior',['Gauss scalpel','Claws & tail']),pick(CANOP,'warrior',['Gauss scalpel','Claws & tail']),pick(CANOP,'accelerator')].forEach((t,i)=>add('B',t,i,27-(i%2)*1.5,3.5+i*3.4));
return createGame({seed:(Date.now()%1000000)|0,players:[{id:'A'},{id:'B'}],operatives:ops,turningPoints:4,firstInitiative:'A'});}
let S=setup(),pend=null,path=[],msg='',log=[];
const SC=26,cv=document.getElementById('cv'),cx=cv.getContext('2d'),el=id=>document.getElementById(id);
const nm=id=>S.operatives[id].name+' ('+id+')';
function fmt(e){switch(e.t){case'turningPoint':return'=== Turning point '+e.tp+' (iniciativa '+e.initiative+') CP A:'+e.cp.A+' B:'+e.cp.B;case'activate':return nm(e.operativeId)+' aktivace, '+e.order;case'move':return nm(e.operativeId)+' '+e.kind+' ('+e.cost+'")';
case'shoot':return nm(e.attacker)+' střílí na '+nm(e.target)+': útok ['+e.attackRolls+'] obrana ['+e.defenceRolls+'] zranění '+e.damage;
case'fightRoll':return'Boj '+nm(e.attacker)+' vs '+nm(e.defender)+': úspěchy útočníka '+e.a.n+'/'+e.a.c+'(crit), obránce '+e.d.n+'/'+e.d.c;
case'fightStrike':return nm(e.operativeId)+' úder '+(e.die==='c'?'crit':'normal')+' za '+e.damage;case'fightBlock':return nm(e.operativeId)+' blok';case'incapacitated':return'† '+nm(e.operativeId)+' vyřazen';case'hot':return nm(e.operativeId)+' Hot: '+e.damage;case'battleEnded':return'KONEC BITVY';case'expended':return nm(e.operativeId)+' hotovo';default:return null;}}
function doApply(a){const before={};for(const o of Object.values(S.operatives))before[o.id]=[o.pos.x,o.pos.y];const now=performance.now();
try{const r=applyAction(S,a,geo);const prev=S;S=r.state;for(const e of r.events){const t=fmt(e);if(t)log.push(t);
if(e.t==='move'&&a.path){anim[e.operativeId]={pts:[before[e.operativeId],...a.path],t0:now,dur:Math.min(2200,300+250*a.path.length+80*e.cost)};}
if(e.t==='shoot'){const A=S.operatives[e.attacker],T=S.operatives[e.target];fx.push({a:[A.pos.x,A.pos.y,1.2],b:[T.pos.x,T.pos.y,1.0],t0:now,ttl:700,col:'#ffd24a'});}
if(e.t==='fightRoll'){const A=S.operatives[e.attacker],T=S.operatives[e.defender];fx.push({a:[A.pos.x,A.pos.y,1.0],b:[T.pos.x,T.pos.y,1.0],t0:now,ttl:700,col:'#ff6a3a'});}}
msg='';}catch(err){msg='Nelze: '+err.message;}pend=null;path=[];render();}
const W=780,H=572,FOC=640,V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);}};
const CAM0={yaw:0,pitch:0.85,dist:36},CAM={...CAM0,T:[15,11,0]};
const img=cx.createImageData(W,H),buf32=new Uint32Array(img.data.buffer),zb=new Float32Array(W*H);
let dirty=true,anim={},fx=[],drag=false;
function basis(){const cp=Math.cos(CAM.pitch),T=CAM.T,eye=[T[0]+CAM.dist*cp*Math.sin(CAM.yaw),T[1]-CAM.dist*cp*Math.cos(CAM.yaw),T[2]+CAM.dist*Math.sin(CAM.pitch)];const f=V3.norm(V3.sub(T,eye)),r=V3.norm(V3.cross(f,[0,0,1])),u=V3.cross(r,f);return{eye,f,r,u};}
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
function paint(now){const B=basis();buf32.fill(0xff140f0f);zb.fill(0);
prism([[0,0],[30,0],[30,22],[0,22]],-0.6,-0.001,[70,50,35],B);
for(let i=0;i<30;i++)for(let j=0;j<22;j++)face([[i,j,0],[i+1,j,0],[i+1,j+1,0],[i,j+1,0]],((i+j)&1)?[76,76,62]:[68,68,56],B);
const TC={stronghold:[140,112,88],'large-ruin':[130,108,90],'small-ruin':[150,128,100],'heavy-rubble':[132,126,110],'light-rubble':[140,140,106]};
for(const t of TERRAIN)prism(t.poly,0,t.h,TC[t.featureType]||[130,120,100],B);
const live=Object.values(S.operatives).filter(o=>!o.removed),P={};
for(const o of live){const[x,y]=pos(o,now),r=o.baseMm/2/25.4,h=opH(o);P[o.id]=[x,y,h];const dim=o.ready?1:0.62,c=hex(o.owner==='A'?'#e8c34a':'#4ac27a').map(v=>v*dim);
face(circ(x,y,r*1.25).map(p=>[p[0],p[1],0.02]),[20,20,16],B);
prism(circ(x,y,r),0,0.18,c.map(v=>v*0.7),B);prism(circ(x,y,r*0.6),0.18,h,c,B);prism(circ(x,y,r*0.42),h,h+0.32,c.map(v=>Math.min(255,v*1.15)),B);}
cx.putImageData(img,0,0);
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
if(mode==='editor'){renderEditor(P,add,h);return;}
h('TP '+S.tp+'/'+S.maxTp+' | fáze: '+S.phase+' | CP A:'+S.cp.A+' B:'+S.cp.B+' | na tahu: '+(S.phase==='strategy'?S.turn:S.active));
if(msg){const d=document.createElement('div');d.className='err';d.textContent=msg;add(d);}
const L=legalActions(S,geo);
if(S.phase==='ended'){h('Bitva skončila.');}
else if(pend){h('Klikej na mapu = body cesty ('+pend.kind+'), pak potvrď');add(btn('Potvrdit pohyb',()=>doApply({...pend,path:path.slice()}),'ok'));add(btn('Zrušit',()=>{pend=null;path=[];render();}));}
else{const groups={};for(const a of L){const k=a.type==='activate'?'Aktivace':a.type==='passGambit'?'Gambit':(a.kind||a.type);(groups[k]=groups[k]||[]).push(a);}
for(const[k,arr]of Object.entries(groups)){h(k);for(const a of arr){const o=a.operativeId&&S.operatives[a.operativeId];
let t=a.type==='activate'?o.name+' ('+a.operativeId+') '+a.order:a.type==='passGambit'?'Pasovat gambit ('+a.player+')':a.type==='endActivation'?'Ukončit aktivaci':a.type==='declineCounteract'?'Bez counteractu':a.type.startsWith('fight')?(a.type+' '+(a.die||'')+(a.blocks?'→'+a.blocks:'')+(a.weapon!==undefined?' zbraň '+S.operatives[a.operativeId].weapons[a.weapon].name:'')):a.kind+' '+(o?o.name+' ('+o.id+')':'')+(a.weapon!==undefined&&a.target?(' '+o.weapons[a.weapon].name+' → '+nm(a.target)):'');
add(btn(t,()=>{if(['reposition','dash','fallBack','charge'].includes(a.kind)){pend=a;path=[];render();}else doApply(a);}));}}}
const lg=el('log');lg.textContent=log.slice(-40).join('\n');lg.scrollTop=lg.scrollHeight;}

function layoutEntry(id){return LAYOUT.find(l=>l.id===id);}
function changed(){rebuild();saveLayout();render();}
function renderEditor(P,add,h){h('Editor terénu Volkus – táhni kus myší, rozměry jsou předběžné');
const note=document.createElement('div');note.textContent='Modré kroužky = výchozí pozice operativců. Červený okraj = překryv, kus mimo stůl nebo blokovaná pozice.';note.style.fontSize='12px';note.style.color='#aaa';add(note);
if(problems.length){h('Problémy ('+problems.length+')');for(const p of problems){const d=document.createElement('div');d.className='err';d.textContent=p.id+': '+(p.kind==='overlap'?'překryv s '+p.other:p.kind==='outside'?'mimo stůl':'blokuje výchozí pozici');add(d);}}else{const d=document.createElement('div');d.textContent='Rozložení je v pořádku.';add(d);}
h('Kusy');for(const f of VOLKUS.features)add(btn(f.id+' ('+f.type+')'+(f.provisional?' *':''),()=>{selId=f.id;render();},f.id===selId?'ok':''));
if(selId){const f=VOLKUS.features.find(x=>x.id===selId),e=layoutEntry(selId),q=placementOf(f,e);h('Vybráno: '+selId);
const field=(label,key,val,step)=>{const w=document.createElement('div');const l=document.createElement('span');l.textContent=label+' ';const i=document.createElement('input');i.type='number';i.step=step;i.value=val;i.style.width='80px';i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v))return;e[key]=v;changed();};w.appendChild(l);w.appendChild(i);add(w);};
field('x (palce)','x',+q.x.toFixed(2),0.1);field('y (palce)','y',+q.y.toFixed(2),0.1);field('otočení (°)','rot',q.rot,5);field('šířka (cm)','wCm',q.wCm,0.5);field('hloubka (cm)','hCm',q.hCm,0.5);field('výška (cm)','htCm',q.htCm,0.5);
add(btn('Otočit −15°',()=>{e.rot=((e.rot||0)-15+360)%360;changed();}));add(btn('Otočit +15°',()=>{e.rot=((e.rot||0)+15)%360;changed();}));add(btn('Otočit +90°',()=>{e.rot=((e.rot||0)+90)%360;changed();}));}
h('Rozložení');add(btn('Obnovit výchozí rozložení',()=>{LAYOUT=JSON.parse(JSON.stringify(VOLKUS.layout));selId=null;changed();}));
const ta=document.createElement('textarea');ta.rows=5;ta.style.width='100%';ta.placeholder='JSON rozložení pro import';
add(btn('Export JSON (zobrazit a stáhnout)',()=>{const s=JSON.stringify(LAYOUT,null,1);ta.value=s;try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='volkus-layout.json';a.click();}catch(err){}}));
add(ta);add(btn('Import JSON z pole',()=>{try{const j=JSON.parse(ta.value);if(!Array.isArray(j)||j.some(x=>!VOLKUS.features.some(f=>f.id===x.id)||!isFinite(x.x)||!isFinite(x.y)))throw new Error('neplatný formát');LAYOUT=j;msg='';changed();}catch(err){const d=document.createElement('div');d.className='err';d.textContent='Import selhal: '+err.message;add(d);}}));
add(btn('Hrát na tomto terénu',()=>setMode('game'),'ok'));}
function setMode(m){mode=m;pend=null;path=[];selId=null;S=setup();log=[];msg='';if(m==='editor')Object.assign(CAM,{yaw:0,pitch:1.5,dist:38});else if(problems.length)msg='Pozor: rozložení má '+problems.length+' problém(ů), hra může fungovat divně.';render();}

const ptr=new Map();let mv0=0,pd=0;
const ground=e=>{const r=cv.getBoundingClientRect();return unproj((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,basis());};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);mv0=0;
if(mode==='editor'&&ptr.size===1){const q=ground(e);let hit=null;for(const t of TERRAIN)if(inPoly(q,t.poly))hit=t;if(hit){const en=layoutEntry(hit.id);selId=hit.id;edDrag={id:hit.id,dx:en.x-q[0],dy:en.y-q[1]};render();return;}}
if(ptr.size===2){const[a,b]=[...ptr.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;
if(edDrag){const q=ground(e),en=layoutEntry(edDrag.id);en.x=Math.round((q[0]+edDrag.dx)*10)/10;en.y=Math.round((q[1]+edDrag.dy)*10)/10;rebuild();render();return;}
const o=ptr.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);mv0+=Math.abs(dx)+Math.abs(dy);
if(ptr.size===1&&mv0>6){drag=true;CAM.yaw-=dx*0.008;CAM.pitch=Math.min(1.5,Math.max(0.25,CAM.pitch+dy*0.006));dirty=true;}
else if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd){CAM.dist=Math.min(60,Math.max(14,CAM.dist*pd/d));dirty=true;}pd=d;drag=true;}});
const up=e=>{if(edDrag){edDrag=null;ptr.delete(e.pointerId);saveLayout();render();return;}const was=ptr.size===1&&mv0<=6&&!drag;ptr.delete(e.pointerId);if(!ptr.size)drag=false;if(was&&pend){const r=cv.getBoundingClientRect(),q=unproj((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,basis());if(q[0]>=0&&q[0]<=30&&q[1]>=0&&q[1]<=22){path.push(q);render();}}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);drag=false;});
cv.addEventListener('wheel',e=>{e.preventDefault();CAM.dist=Math.min(60,Math.max(14,CAM.dist*Math.exp(e.deltaY*0.001)));dirty=true;},{passive:false});
el('v3d').onclick=()=>{Object.assign(CAM,CAM0);dirty=true;};
el('v2d').onclick=()=>{Object.assign(CAM,{yaw:0,pitch:1.5,dist:38});dirty=true;};
el('vrot').onclick=()=>{CAM.yaw+=Math.PI/2;dirty=true;};
el('medit').onclick=()=>setMode('editor');el('mgame').onclick=()=>setMode('game');
el('reset').onclick=()=>{S=setup();log=[];pend=null;path=[];msg='';render();};
render();

requestAnimationFrame(loop);
