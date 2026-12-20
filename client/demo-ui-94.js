// LADDER MODEL (build 124, direction changed in build 125, diagnostics in build 126, marker.dir in build 127). Ladders are drawn with the model "lesenka-niz" of the equipment library (client/models-team-equip.js, slug 'equip').
// Properties: height 3.25 inch (82.55 mm), a lean of 12 degrees from the vertical towards the wall, the foot at the marker, the FRONT (+X of the model, the orange arrow of the operative models editor) turned to the outward direction n.
// DIRECTION of a placed ladder, in this order: 1) marker.dir = [x, y], the direction of the ghost at the moment of the click (set by the test of demo-ui-78), 2) the spots of the export (window.__ktLadDir(x,y) of demo-ui-93: perpendicular to the foot line, from the top line to the foot line, nearest foot line within 0.6 inch),
// 3) the stored marker.top (from the top to the marker), 4) -Y of the board. In the test (?test=ladders) a small label above every placed ladder says which of the four was used (dir / spot / top / none) and the angle in degrees.
// The orientation of the mesh itself is the calibration of the object eq-ladder in Menu > Settings > Operative models > Equipment (OPCAL['eq-ladder']).
// DIAGNOSTICS: window.__ktLadInfo() says what state the library is in; window.__ktLadOkT is the time of the last successful drawing of a ladder model (used by demo-ui-78).
(()=>{
const SL='equip',NAME='lesenka-niz',LEAN=Math.tan(12*Math.PI/180),H_IN=3.25;
let mdl=null;
function model(){try{if(!LIB[SL])libLoad(SL);const L=LIB[SL];if(!L||L.state!=='ready')return null;if(mdl)return mdl;const sg=s=>slugify(s||'');
 mdl=L.list.find(m=>m.id===NAME||sg(m.name)===NAME||(m.names||[]).some(n=>sg(n)===NAME))||L.list.find(m=>(sg(m.name)+' '+sg(m.id)+' '+(m.names||[]).map(sg).join(' ')).indexOf('lesenka')>=0)||null;if(mdl)texStart(mdl);return mdl;}catch(e){return null;}}
window.__ktLadInfo=()=>{try{const L=LIB[SL];if(!L)return'equip library: not requested';if(L.state!=='ready')return'equip library: '+L.state;const f=model();if(f)return'model '+(f.name||f.id)+(f.txh&&f.txh.mips?'':' (texture loading)');return'no lesenka among '+L.list.length+' models: '+L.list.slice(0,14).map(m=>m.name||m.id).join(', ');}catch(e){return'error: '+(e&&e.message||e);}};
window.__ktLadOkT=0;
function put(x,y,n,B,dim){const m0=model();if(!m0)return false;const cal=opCal('eq-ladder',0),m=oriented(m0,cal),k=H_IN/m.ext[1],th=Math.atan2(n[1],n[0]),c=Math.cos(th),s=Math.sin(th),vs=new Array(m.v.length/3);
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
drawEqLabels=function(B){_dl(B);try{if(!window.__ktLadDbg||mode==='models'||!S||!S.eq)return;cx.save();cx.font='bold 11px sans-serif';cx.textAlign='center';cx.lineWidth=3;
 for(const m of S.eq.markers){if(m.type!=='ladder')continue;const d=dirOf(m),q=proj([m.x,m.y,H_IN+0.6],B);if(q[2]<0.4)continue;const a=Math.round(Math.atan2(d.n[1],d.n[0])*180/Math.PI),t=d.src+' '+a+'\u00b0';cx.strokeStyle='#000';cx.strokeText(t,q[0],q[1]);cx.fillStyle='#ffd24a';cx.fillText(t,q[0],q[1]);}
 cx.restore();}catch(e){}};
})();
