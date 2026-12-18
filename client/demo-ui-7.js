
const EQM={ammo:[96,110,70],mine:[70,72,78],'light-barricade':[165,145,100],'heavy-barricade':[120,120,135]};
const boxPoly=(x,y,w,h,rot)=>{const a=(rot||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]);};
const polyMid=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0]);
function drawEqModels(B){if(!S.eq)return;
for(const m of S.eq.markers){if(m.inside||m.gone)continue;const oc=hex((OWN[m.owner]||{}).c||'#888');
if(m.type==='ammo'){prism(boxPoly(m.x,m.y,0.9,0.6,m.rot),0.12,0.5,EQM.ammo,B);prism(boxPoly(m.x,m.y,0.94,0.2,m.rot),0.5,0.58,oc,B);}
else if(m.type==='mine'){prism(circ(m.x,m.y,0.39,14),0.12,0.2,EQM.mine,B);prism(circ(m.x,m.y,0.16,10),0.2,0.3,oc,B);}}
for(const t of S.eq.terrain){if(!t.eq)continue;const oc=hex((OWN[t.owner]||{}).c||'#888'),h=t.h||1,c=polyMid(t.poly),sm=k=>t.poly.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k]);
if(t.featureType==='light-barricade'){prism(t.poly,0,h*0.55,EQM['light-barricade'],B);prism(sm(0.8),h*0.55,h,[190,170,120],B);}
else{prism(t.poly,0,h,EQM['heavy-barricade'],B);prism(sm(0.9),h,h+0.12,oc,B);}}}
const _dEq=drawEq;drawEq=function(B){_dEq(B);try{drawEqModels(B);}catch(e){}};
let eqSelId=null,eqMv=null,eqLastQ=[15,11];
const eqPhase=()=>mode==='game'&&!PG&&!!S&&S.phase==='deploy'&&!!S.deploy&&S.deploy.step==='equip'&&!!S.eq;
function eqItems(){if(!eqPhase())return[];const cur=S.deploy.cur;
return[...S.eq.markers.filter(m=>m.owner===cur&&!m.gone).map(m=>({k:'m',id:m.id,type:m.type,x:m.x,y:m.y,rot:m.rot||0})),
...S.eq.terrain.filter(t=>t.owner===cur&&t.eq).map(t=>{const c=polyMid(t.poly),p=t.poly;return{k:'t',id:t.id,type:t.featureType,x:c[0],y:c[1],rot:Math.round(Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])*180/Math.PI+360)%360,poly:p};})];}
function eqHit(q){for(const it of eqItems()){if(it.k==='m'){if(Math.hypot(q[0]-it.x,q[1]-it.y)<=0.9)return it;}else if(inPoly(q,it.poly)||ptPoly(q,it.poly)<0.35)return it;}return null;}
function eqCheckMove(it,x,y,rot){const s2={...S,eq:{...S.eq,markers:S.eq.markers.filter(m=>m.id!==it.id),terrain:S.eq.terrain.filter(t=>t.id!==it.id)}};return eqCheck(s2,S.deploy.cur,it.type,x,y,rot,{terrain:geo.terrain.filter(t=>t.id!==it.id)});}
function eqApplyMove(it,x,y,rot,v){const S2={...S,eq:{...S.eq}};
if(it.k==='m')S2.eq.markers=S.eq.markers.map(m=>m.id===it.id?{...m,x,y,rot,inside:!!v.inside}:m);else S2.eq.terrain=S.eq.terrain.map(t=>t.id===it.id?{...t,poly:v.poly}:t);
S=S2;geoSig='';syncGeo();dirty=true;render();}
function eqRotateSel(){const it=eqItems().find(i=>i.id===eqSelId);if(!it)return false;const rot=(it.rot+45)%360,v=eqCheckMove(it,it.x,it.y,rot);
if(!v.ok){msg=loc('err.prefix',{m:locErr(v.reason)});render();return true;}eqApplyMove(it,it.x,it.y,rot,v);return true;}
function eqGhostMv(){const m=eqMv,q=eqLastQ,v=eqCheckMove(m.it,q[0],q[1],m.rot);m.ghost={x:q[0],y:q[1],type:m.it.type,rot:m.rot,ok:v.ok,reason:v.ok?null:locErr(v.reason)};dirty=true;}
cv.addEventListener('pointerdown',e=>{if(!eqPhase())return;const q=ground(e),it=eqHit(q);if(!it)return;e.stopImmediatePropagation();
eqSelId=it.id;eqLastQ=q;eqMv={it,sx:e.clientX,sy:e.clientY,moved:false,ghost:null,rot:it.rot};edrag=false;egh=null;try{cv.setPointerCapture(e.pointerId);}catch(x){}dirty=true;render();},true);
cv.addEventListener('pointermove',e=>{if(!eqMv)return;e.stopImmediatePropagation();eqLastQ=ground(e);if(Math.abs(e.clientX-eqMv.sx)+Math.abs(e.clientY-eqMv.sy)>6)eqMv.moved=true;if(eqMv.moved)eqGhostMv();},true);
cv.addEventListener('pointerup',e=>{if(!eqMv)return;e.stopImmediatePropagation();const m=eqMv;eqMv=null;
if(m.moved&&m.ghost){if(m.ghost.ok){const v=eqCheckMove(m.it,m.ghost.x,m.ghost.y,m.ghost.rot);eqApplyMove(m.it,m.ghost.x,m.ghost.y,m.ghost.rot,v);return;}msg=loc('err.prefix',{m:m.ghost.reason||loc('err.cantThere')});}
dirty=true;render();},true);
addEventListener('keydown',e=>{if(!eqPhase()||(e.key!=='r'&&e.key!=='R'))return;
if(eqMv){eqMv.rot=(eqMv.rot+45)%360;eqGhostMv();return;}
if(edrag&&egh){eqRot=(eqRot+45)%180;egh=eqGhost([egh.x,egh.y]);dirty=true;return;}
if(eqSelId&&eqRotateSel())return;if(eqSel){eqRot=(eqRot+45)%180;render();}});
const _eqL3=drawEqLabels;drawEqLabels=function(B){_eqL3(B);if(!S||!S.eq)return;
for(const m of S.eq.markers)if(m.inside&&!m.gone){const q=proj([m.x,m.y,0.4],B),col=(OWN[m.owner]||{}).c||'#fff';cx.save();cx.setLineDash([4,3]);cx.lineWidth=2;cx.strokeStyle=col;cx.fillStyle='rgba(0,0,0,.6)';cx.beginPath();cx.arc(q[0],q[1],11,0,7);cx.fill();cx.stroke();cx.setLineDash([]);cx.fillStyle=col;cx.font='bold 12px sans-serif';cx.textAlign='center';cx.fillText(m.type==='mine'?'✸':'▣',q[0],q[1]+4);cx.restore();}
if(!eqPhase()){eqSelId=null;return;}
const shape=(g,fill,stroke,dash)=>{const pts=eqDrawShape(B,g.type,g.x,g.y,g.rot);cx.save();cx.beginPath();pts.forEach((q,i)=>{if(i)cx.lineTo(q[0],q[1]);else cx.moveTo(q[0],q[1]);});cx.closePath();if(fill){cx.fillStyle=fill;cx.fill();}cx.strokeStyle=stroke;cx.lineWidth=2;if(dash)cx.setLineDash([6,4]);cx.stroke();cx.restore();};
const sel=eqItems().find(i=>i.id===eqSelId);if(sel&&!(eqMv&&eqMv.moved))shape(sel,null,'#ffffff',true);
if(eqMv&&eqMv.ghost){const g=eqMv.ghost;shape(g,g.ok?'rgba(100,255,100,0.35)':'rgba(255,80,80,0.35)',g.ok?'#6f6':'#f55',false);}};
const _eqP2=equipPanel;equipPanel=function(add,h,L){_eqP2(add,h,L);const own=eqItems();if(!own.some(i=>i.id===eqSelId))eqSelId=null;
h(T2('Umístěné vybavení','Placed equipment'));add(E('p','hint',T2('Klikni na své vybavení na mapě a přetáhni ho jinam. Klávesa R nebo tlačítko ho otočí o 45°.','Click your equipment on the map and drag it elsewhere. The R key or the button rotates it by 45°.')));
for(const it of own)add(btn(loc('eqi.'+it.type)+' · '+(Math.round(it.x*10)/10)+', '+(Math.round(it.y*10)/10)+(it.rot?' · '+it.rot+'°':''),()=>{eqSelId=it.id;dirty=true;render();},it.id===eqSelId?'pri':''));
if(eqSelId)add(btn(T2('Otočit o 45° (R)','Rotate 45° (R)'),()=>{eqRotateSel();}));};
