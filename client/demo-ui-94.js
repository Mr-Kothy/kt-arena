// LADDER MODEL (build 124; rewritten for the new placing in build 132; build 133: ghost in the real equipment step; build 134: height 9.5 cm as measured; build 139: the model is looked up by the id assigned in operative-defaults.json). Ladders are drawn with a model of the equipment library (client/models-team-equip.js, slug 'equip').
// This is the ONLY place that draws a ladder (the wooden provisional model of demo-ui-66 and its rotation by the nearest edge of the terrain were removed in build 134; demo-ui-66 only hides the ladder markers from drawEqModels).
// WHICH MODEL: the one assigned to 'eq-ladder' (EQ_ID below = the hash in lib['eq-ladder'] of operative-defaults.json, 'equip:EDE6E347'); if the library has no model with that id, the one named lesenka (the older way). A slug function of its own is used (build 139), so a missing global cannot silently stop the drawing.
// FIT: the foot of the model stands at the marker (on the foot line of its spot), it leans towards the TOP point of the spot (marker.top) by the angle given by the distance foot-top and the height of the upper floor (marker.topZ - marker.footZ), and its FRONT faces away from the wall (marker.dir).
// Height of the model 9.5 cm (measured by the author) = 3.74 inches. All numbers come from the marker that demo-ui-93 made when the ladder was placed (x, y, dir, top, topZ, footZ); a marker without them (old, not on a foot line) is looked up on the spots (window.__ktLadFrame) or drawn with 12 degrees, facing -Y of the board.
// GHOST: in the tests (window.__ktLadGhost, set by demo-ui-78 in ?test=ladders and by demo-ui-66 in the movement test) and in the real equipment step of the deployment (edrag / egh of demo-ui-2, snapped to the foot line by demo-ui-93); dimmer when it cannot stand there.
// MESH TURN: the front of the mesh is assumed to be +X of the model (the orange arrow of the editor of operative models); a fixed turn (0, 90, 180, 270 degrees; localStorage 'kt-arena-ladder-yaw') is added to every ladder, the button "Model turn" in ?test=ladders changes it by 90 degrees.
// The orientation of the mesh itself is also the calibration of eq-ladder in Menu > Settings > Operative models > Equipment (OPCAL['eq-ladder']); both turns are added.
// TEST (?test=ladders): every spot of the export is drawn: FOOT line blue, TOP line green (at the height of the upper floor), the two ends joined by thin lines, the number of the spot on the foot line; a yellow arrow on the table shows the front (dir) of every ladder and of the ghost, with a label (source, angle, mesh turn, lean).
// DIAGNOSTICS: window.__ktLadInfo() says what state the library is in (and why the model is missing); window.__ktLadErr is the last error of the drawing; window.__ktLadOkT is the time of the last successful drawing of a ladder model (used by demo-ui-78).
(()=>{
const SL='equip',NAME='lesenka-niz',EQ_ID='EDE6E347',H_IN=9.5/2.54,YK='kt-arena-ladder-yaw',LEAN0=12*Math.PI/180;
let TEST=false;try{TEST=new URLSearchParams(location.search).get('test')==='ladders';}catch(e){}
let yawOff=0;try{yawOff=((parseInt(localStorage.getItem(YK),10)||0)%360+360)%360;}catch(e){}
const sg=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
let mdl=null,why='';
function model(){try{if(typeof LIB==='undefined'||typeof libLoad!=='function'){why='LIB / libLoad missing';return null;}if(!LIB[SL])libLoad(SL);const L=LIB[SL];if(!L||L.state!=='ready'){why='equip library: '+(L?L.state:'not requested');return null;}if(mdl)return mdl;
 const idEnds=m=>String(m.id||'').toUpperCase().endsWith(EQ_ID)||String(m.hash||'').toUpperCase()===EQ_ID,names=m=>[m.name,m.id].concat(m.names||[]).map(sg);
 mdl=L.list.find(idEnds)||L.list.find(m=>names(m).includes(NAME))||L.list.find(m=>names(m).join(' ').indexOf('lesenka')>=0)||null;
 if(!mdl){why='no ladder model among '+L.list.length+' models: '+L.list.slice(0,14).map(m=>m.id||m.name).join(', ');return null;}
 why='';try{texStart(mdl);}catch(e){}return mdl;}catch(e){why='error: '+(e&&e.message||e);return null;}}
window.__ktLadInfo=()=>{const f=model();return f?'model '+(f.name||f.id)+(f.txh&&f.txh.mips?'':' (texture loading or none)'):why;};
window.__ktLadOkT=0;
function put(x,y,n,lean,B,dim){const m0=model();if(!m0)return false;const cal=opCal('eq-ladder',0),m=oriented(m0,cal),k=H_IN/m.ext[1],th=Math.atan2(n[1],n[0])+yawOff*Math.PI/180,c=Math.cos(th),s=Math.sin(th),tl=Math.tan(lean),vs=new Array(m.v.length/3);
 for(let i=0,j=0;i<m.v.length;i+=3,j++){const vx=m.v[i]*k,vy=m.v[i+1]*k,vz=m.v[i+2]*k,bx=vx*c-vz*s,by=vx*s+vz*c;vs[j]=[x+bx-n[0]*vy*tl,y+by-n[1]*vy*tl,vy+0.03];}
 if(m.uv&&m.txh&&m.txh.mips){drawTexMesh(m,vs,B,dim);window.__ktLadOkT=performance.now();return true;}if(m.uv){texStart(m);}
 for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],[205,190,165].map(v=>v*dim),B);window.__ktLadOkT=performance.now();return true;}
const frameOf=m=>{let n=null,lean=null,src='none';
 if(Array.isArray(m.dir)&&Math.hypot(m.dir[0],m.dir[1])>1e-6){n=m.dir;src='dir';if(Array.isArray(m.top)&&m.topZ!==undefined){const d=Math.max(0,(m.x-m.top[0])*n[0]+(m.y-m.top[1])*n[1]);lean=Math.atan2(d,Math.max(0.5,m.topZ-(m.footZ||0)));}}
 if(!n){try{const f=window.__ktLadFrame&&window.__ktLadFrame(m.x,m.y);if(f){n=f.n;lean=f.lean;src='spot';}}catch(e){}}
 if(!n){n=[0,-1];src='none';}if(lean===null)lean=LEAN0;return{n,lean,src};};
const _de=drawEq;
drawEq=function(B){_de(B);try{if(!S||!S.eq)return;for(const m of S.eq.markers)if(m.type==='ladder'){const f=frameOf(m);put(m.x,m.y,f.n,f.lean,B,1);}
 const g=window.__ktLadGhost;if(g&&!g.rm)put(g.x,g.y,g.n||[0,-1],g.lean===undefined?LEAN0:g.lean,B,g.ok?1:0.55);
 if(typeof edrag!=='undefined'&&edrag&&typeof egh!=='undefined'&&egh&&egh.type==='ladder'){const f=frameOf({x:egh.x,y:egh.y});put(egh.x,egh.y,f.n,f.lean,B,egh.ok?1:0.55);}}catch(e){window.__ktLadErr=String(e&&e.message||e);}};
if(!TEST)return;
const _dl=drawEqLabels;
drawEqLabels=function(B){_dl(B);try{if(mode==='models'||!S||!S.eq)return;cx.save();cx.font='bold 11px sans-serif';cx.textAlign='center';
 const seg=(a,b,za,zb,col,w,dash)=>{const p=proj([a[0],a[1],za],B),q=proj([b[0],b[1],zb],B);if(p[2]<0.4||q[2]<0.4)return;cx.strokeStyle=col;cx.lineWidth=w;cx.setLineDash(dash||[]);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();};
 const sp=window.__ktLadSpots?window.__ktLadSpots():[];
 for(const s of sp){seg(s.F[0],s.F[1],s.z0+0.04,s.z0+0.04,'#35c9ff',3);seg(s.T[0],s.T[1],s.z1,s.z1,'#5be37a',3);seg(s.F[0],s.T[0],s.z0+0.04,s.z1,'rgba(255,255,255,0.35)',1,[3,4]);seg(s.F[1],s.T[1],s.z0+0.04,s.z1,'rgba(255,255,255,0.35)',1,[3,4]);
  const mx=(s.F[0][0]+s.F[1][0])/2,my=(s.F[0][1]+s.F[1][1])/2,q=proj([mx,my,0.3],B);if(q[2]>0.4){cx.setLineDash([]);cx.lineWidth=3;cx.strokeStyle='#000';const t=String(s.i+1);cx.strokeText(t,q[0],q[1]);cx.fillStyle='#35c9ff';cx.fillText(t,q[0],q[1]);}}
 cx.setLineDash([]);
 const arrow=(x,y,n)=>{const a=proj([x,y,0.08],B),b=proj([x+n[0]*1.3,y+n[1]*1.3,0.08],B),l=proj([x+n[0]*1.0-n[1]*0.22,y+n[1]*1.0+n[0]*0.22,0.08],B),r=proj([x+n[0]*1.0+n[1]*0.22,y+n[1]*1.0-n[0]*0.22,0.08],B);if(a[2]<0.4||b[2]<0.4)return;cx.lineWidth=3;cx.strokeStyle='#ffd24a';cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.moveTo(l[0],l[1]);cx.lineTo(b[0],b[1]);cx.lineTo(r[0],r[1]);cx.stroke();};
 for(const m of S.eq.markers){if(m.type!=='ladder')continue;const f=frameOf(m);arrow(m.x,m.y,f.n);const q=proj([m.x,m.y,H_IN+0.6],B);if(q[2]<0.4)continue;const a=Math.round(Math.atan2(f.n[1],f.n[0])*180/Math.PI),t=f.src+' '+a+'\u00b0 +'+yawOff+'\u00b0 lean '+Math.round(f.lean*180/Math.PI)+'\u00b0';cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle='#ffd24a';cx.fillText(t,q[0],q[1]);}
 const g=window.__ktLadGhost;if(g&&!g.rm)arrow(g.x,g.y,g.n||[0,-1]);
 cx.restore();}catch(e){}};
setTimeout(()=>{try{const bar=document.getElementById('vtools');const b=document.createElement('button');b.id='vtYaw';const lab=()=>{b.textContent=T2('Otočení modelu: ','Model turn: ')+yawOff+'\u00b0';};lab();
 b.onclick=()=>{yawOff=(yawOff+90)%360;try{localStorage.setItem(YK,String(yawOff));}catch(e){}lab();dirty=true;};(bar||document.body).appendChild(b);}catch(e){}},50);
})();
