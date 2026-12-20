// LADDER MODEL (build 124, direction in 125, diagnostics in 126, marker.dir in 127, mesh turn and arrows in 129, spots overlay and test ladders in 130). Ladders are drawn with the model "lesenka-niz" of the equipment library (client/models-team-equip.js, slug 'equip').
// Properties: height 3.25 inch (82.55 mm), a lean of 12 degrees from the vertical towards the wall, the foot at the marker, the FRONT of the model turned to the outward direction n.
// DIRECTION n of a placed ladder, in this order: 1) marker.dir (the direction of the ghost at the moment of the click, demo-ui-78), 2) the spots of the export (window.__ktLadDir of demo-ui-93: perpendicular to the foot line, from the top line to the foot line), 3) the stored marker.top, 4) -Y of the board.
// The placing code of the engine (equip.js eqPlace) keeps the marker exactly where the ghost was (x, y), so the only thing that can still differ between the ghost and a placed ladder is how the MESH of the model is turned inside its own file.
// MESH TURN (build 129): the front of the mesh is assumed to be +X of the model (the orange arrow of the editor of operative models); a fixed turn (0, 90, 180, 270 degrees; localStorage 'kt-arena-ladder-yaw') is added to every ladder, the button "Model turn" in the test changes it by 90 degrees.
// The yellow arrow on the table is the intended front (n) of every ladder and of the ghost. The orientation of the mesh itself is also the calibration of eq-ladder in Menu > Settings > Operative models > Equipment (OPCAL['eq-ladder']); both turns are added.
// TEST (?test=ladders, build 130): (a) the old purple edges of demo-ui-79 (build 111, no longer the data) are switched off (window.__ktLadDbg stays false); instead every spot of the export is drawn: FOOT line blue, TOP line green (at the height of the upper floor), the two ends joined by thin lines, the number of the spot on the foot line;
// (b) the two ladders that the test of demo-ui-79 builds on the old edges are replaced after 1.8 s by two ladders on the longest foot lines of stronghold A (in the middle of the line, or nearby when a rule forbids it), with their direction, and the first two operatives of player A are moved next to their feet.
// DIAGNOSTICS: window.__ktLadInfo() says what state the library is in; window.__ktLadOkT is the time of the last successful drawing of a ladder model (used by demo-ui-78).
(()=>{
const SL='equip',NAME='lesenka-niz',LEAN=Math.tan(12*Math.PI/180),H_IN=3.25,YK='kt-arena-ladder-yaw';
let TEST=false;try{TEST=new URLSearchParams(location.search).get('test')==='ladders';}catch(e){}
if(TEST){try{Object.defineProperty(window,'__ktLadDbg',{get:()=>false,set:()=>{},configurable:true});}catch(e){}}
let yawOff=0;try{yawOff=((parseInt(localStorage.getItem(YK),10)||0)%360+360)%360;}catch(e){}
let mdl=null;
function model(){try{if(!LIB[SL])libLoad(SL);const L=LIB[SL];if(!L||L.state!=='ready')return null;if(mdl)return mdl;const sg=s=>slugify(s||'');
 mdl=L.list.find(m=>m.id===NAME||sg(m.name)===NAME||(m.names||[]).some(n=>sg(n)===NAME))||L.list.find(m=>(sg(m.name)+' '+sg(m.id)+' '+(m.names||[]).map(sg).join(' ')).indexOf('lesenka')>=0)||null;if(mdl)texStart(mdl);return mdl;}catch(e){return null;}}
window.__ktLadInfo=()=>{try{const L=LIB[SL];if(!L)return'equip library: not requested';if(L.state!=='ready')return'equip library: '+L.state;const f=model();if(f)return'model '+(f.name||f.id)+(f.txh&&f.txh.mips?'':' (texture loading)');return'no lesenka among '+L.list.length+' models: '+L.list.slice(0,14).map(m=>m.name||m.id).join(', ');}catch(e){return'error: '+(e&&e.message||e);}};
window.__ktLadOkT=0;
function put(x,y,n,B,dim){const m0=model();if(!m0)return false;const cal=opCal('eq-ladder',0),m=oriented(m0,cal),k=H_IN/m.ext[1],th=Math.atan2(n[1],n[0])+yawOff*Math.PI/180,c=Math.cos(th),s=Math.sin(th),vs=new Array(m.v.length/3);
 for(let i=0,j=0;i<m.v.length;i+=3,j++){const vx=m.v[i]*k,vy=m.v[i+1]*k,vz=m.v[i+2]*k,bx=vx*c-vz*s,by=vx*s+vz*c;vs[j]=[x+bx-n[0]*vy*LEAN,y+by-n[1]*vy*LEAN,vy+0.03];}
 if(m.uv&&m.txh&&m.txh.mips){drawTexMesh(m,vs,B,dim);window.__ktLadOkT=performance.now();return true;}if(m.uv){texStart(m);return false;}
 for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],[205,190,165].map(v=>v*dim),B);window.__ktLadOkT=performance.now();return true;}
const dirOf=m=>{if(Array.isArray(m.dir)&&Math.hypot(m.dir[0],m.dir[1])>1e-6)return{n:m.dir,src:'dir'};
 try{const d=window.__ktLadDir&&window.__ktLadDir(m.x,m.y);if(d)return{n:d,src:'spot'};}catch(e){}
 if(m.top){const dx=m.x-m.top[0],dy=m.y-m.top[1],L=Math.hypot(dx,dy);if(L>1e-6)return{n:[dx/L,dy/L],src:'top'};}return{n:[0,-1],src:'none'};};
const _de=drawEq;
drawEq=function(B){_de(B);try{if(!S||!S.eq)return;for(const m of S.eq.markers)if(m.type==='ladder')put(m.x,m.y,dirOf(m).n,B,1);
 const g=window.__ktLadGhost;if(g&&!g.rm)put(g.x,g.y,g.n||[0,-1],B,g.ok?1:0.55);}catch(e){window.__ktLadErr=String(e&&e.message||e);}};
const _dl=drawEqLabels;
drawEqLabels=function(B){_dl(B);try{if(!TEST||mode==='models'||!S||!S.eq)return;cx.save();cx.font='bold 11px sans-serif';cx.textAlign='center';
 const seg=(a,b,za,zb,col,w,dash)=>{const p=proj([a[0],a[1],za],B),q=proj([b[0],b[1],zb],B);if(p[2]<0.4||q[2]<0.4)return;cx.strokeStyle=col;cx.lineWidth=w;cx.setLineDash(dash||[]);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();};
 const sp=window.__ktLadSpots?window.__ktLadSpots():[];
 for(const s of sp){seg(s.F[0],s.F[1],0.06,0.06,'#35c9ff',3);seg(s.T[0],s.T[1],3.0,3.0,'#5be37a',3);seg(s.F[0],s.T[0],0.06,3.0,'rgba(255,255,255,0.35)',1,[3,4]);seg(s.F[1],s.T[1],0.06,3.0,'rgba(255,255,255,0.35)',1,[3,4]);
  const mx=(s.F[0][0]+s.F[1][0])/2,my=(s.F[0][1]+s.F[1][1])/2,q=proj([mx,my,0.3],B);if(q[2]>0.4){cx.setLineDash([]);cx.lineWidth=3;cx.strokeStyle='#000';const t=String(s.i+1);cx.strokeText(t,q[0],q[1]);cx.fillStyle='#35c9ff';cx.fillText(t,q[0],q[1]);}}
 cx.setLineDash([]);
 const arrow=(x,y,n)=>{const a=proj([x,y,0.08],B),b=proj([x+n[0]*1.3,y+n[1]*1.3,0.08],B),l=proj([x+n[0]*1.0-n[1]*0.22,y+n[1]*1.0+n[0]*0.22,0.08],B),r=proj([x+n[0]*1.0+n[1]*0.22,y+n[1]*1.0-n[0]*0.22,0.08],B);if(a[2]<0.4||b[2]<0.4)return;cx.lineWidth=3;cx.strokeStyle='#ffd24a';cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.moveTo(l[0],l[1]);cx.lineTo(b[0],b[1]);cx.lineTo(r[0],r[1]);cx.stroke();};
 for(const m of S.eq.markers){if(m.type!=='ladder')continue;const d=dirOf(m);arrow(m.x,m.y,d.n);const q=proj([m.x,m.y,H_IN+0.6],B);if(q[2]<0.4)continue;const a=Math.round(Math.atan2(d.n[1],d.n[0])*180/Math.PI),t=d.src+' '+a+'\u00b0 +'+yawOff+'\u00b0';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle='#ffd24a';cx.fillText(t,q[0],q[1]);}
 const g=window.__ktLadGhost;if(g&&!g.rm)arrow(g.x,g.y,g.n||[0,-1]);
 cx.restore();}catch(e){}};
if(TEST){
 setTimeout(()=>{try{const bar=document.getElementById('vtools');const b=document.createElement('button');b.id='vtYaw';const lab=()=>{b.textContent=T2('Otočení modelu: ','Model turn: ')+yawOff+'\u00b0';};lab();
  b.onclick=()=>{yawOff=(yawOff+90)%360;try{localStorage.setItem(YK,String(yawOff));}catch(e){}lab();dirty=true;};(bar||document.body).appendChild(b);}catch(e){}},50);
 setTimeout(()=>{try{if(!S||!S.eq||!window.__ktLadSpots)return;const r2=v=>Math.round(v*100)/100;
  S.eq.markers=S.eq.markers.filter(m=>!String(m.id).startsWith('eq-A-test-'));
  const sp=window.__ktLadSpots().filter(s=>s.id==='stronghold-a').map(s=>({s,len:Math.hypot(s.F[1][0]-s.F[0][0],s.F[1][1]-s.F[0][1])})).sort((a,b)=>b.len-a.len),made=[];
  for(const{s}of sp){if(made.length>=2)break;for(const t of[0.5,0.35,0.65,0.25,0.75]){const x=r2(s.F[0][0]+(s.F[1][0]-s.F[0][0])*t),y=r2(s.F[0][1]+(s.F[1][1]-s.F[0][1])*t);if(made.some(m=>Math.hypot(m.x-x,m.y-y)<2.5))continue;let r;try{r=eqCheck(S,'A','ladder',x,y,0,geo);}catch(e){continue;}
    if(r.ok){const mk={id:'eq-A-test-'+made.length,type:'ladder',owner:'A',x,y,rot:0,inside:false,against:r.against},d=window.__ktLadDir&&window.__ktLadDir(x,y);if(d)mk.dir=[+d[0].toFixed(4),+d[1].toFixed(4)];try{window.__ktLadAttach(mk);}catch(e){}S.eq.markers.push(mk);made.push(mk);break;}}}
  const ops=Object.values(S.operatives).filter(o=>o.owner==='A');
  made.forEach((m,i)=>{const o=ops[i];if(!o||!m.dir)return;const rr=o.baseMm/2/25.4;for(const d of[1.1,1.4,1.8,2.2]){const x=r2(m.x+m.dir[0]*d),y=r2(m.y+m.dir[1]*d);if(x<rr||y<rr||x>30-rr||y>22-rr)continue;if(TERRAIN.some(t=>blocksMove(t)&&ptPoly([x,y],t.poly)<rr+0.3))continue;
    if(Object.values(S.operatives).some(q=>q!==o&&q.pos&&Math.hypot(q.pos.x-x,q.pos.y-y)<rr+q.baseMm/2/25.4+0.3))continue;o.pos={x,y};break;}});
  geoSig='';try{syncGeo();}catch(e){}dirty=true;try{render();}catch(e){}}catch(e){console.error(e);}},1800);
}
})();
