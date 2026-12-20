// LADDER MODEL (build 124, direction changed in build 125). Ladders are drawn with the model "lesenka-niz" of the equipment library (client/models-team-equip.js, slug 'equip').
// Properties: height 3.25 inch (82.55 mm), a lean of 12 degrees from the vertical towards the wall, the foot at the marker, the FRONT (+X of the model, the orange arrow of the operative models editor) turned to the outward direction n.
// DIRECTION (build 125): always from the spots of the export (volkus-ladder-spots.json, demo-ui-93): n is perpendicular to the foot line and points from the top line to the foot line (window.__ktLadDir(x,y) of demo-ui-93, the nearest foot line within 0.6 inch of the marker).
// Only when the marker is not on any foot line (old markers) the stored marker.top is used, and without it the ladder faces -Y of the board.
// The orientation of the mesh itself is the calibration of the object eq-ladder in Menu > Settings > Operative models > Equipment (OPCAL['eq-ladder']).
(()=>{
const SL='equip',NAME='lesenka-niz',LEAN=Math.tan(12*Math.PI/180),H_IN=3.25;
let mdl=null;
function model(){try{if(!LIB[SL])libLoad(SL);const L=LIB[SL];if(!L||L.state!=='ready')return null;if(mdl)return mdl;const sg=s=>slugify(s||'');
 mdl=L.list.find(m=>m.id===NAME||sg(m.name)===NAME||(m.names||[]).some(n=>sg(n)===NAME))||L.list.find(m=>(sg(m.name)+' '+sg(m.id)+' '+(m.names||[]).map(sg).join(' ')).indexOf('lesenka')>=0)||null;if(mdl)texStart(mdl);return mdl;}catch(e){return null;}}
function put(x,y,n,B,dim){const m0=model();if(!m0)return false;const cal=opCal('eq-ladder',0),m=oriented(m0,cal),k=H_IN/m.ext[1],th=Math.atan2(n[1],n[0]),c=Math.cos(th),s=Math.sin(th),vs=new Array(m.v.length/3);
 for(let i=0,j=0;i<m.v.length;i+=3,j++){const vx=m.v[i]*k,vy=m.v[i+1]*k,vz=m.v[i+2]*k,bx=vx*c-vz*s,by=vx*s+vz*c;vs[j]=[x+bx-n[0]*vy*LEAN,y+by-n[1]*vy*LEAN,vy+0.03];}
 if(m.uv&&m.txh&&m.txh.mips){drawTexMesh(m,vs,B,dim);return true;}if(m.uv){texStart(m);return false;}
 for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],[205,190,165].map(v=>v*dim),B);return true;}
const dirOf=m=>{try{const d=window.__ktLadDir&&window.__ktLadDir(m.x,m.y);if(d)return d;}catch(e){}if(m.top){const dx=m.x-m.top[0],dy=m.y-m.top[1],L=Math.hypot(dx,dy);if(L>1e-6)return[dx/L,dy/L];}return[0,-1];};
const _de=drawEq;
drawEq=function(B){_de(B);try{if(!S||!S.eq)return;for(const m of S.eq.markers)if(m.type==='ladder')put(m.x,m.y,dirOf(m),B,1);
 const g=window.__ktLadGhost;if(g&&!g.rm)put(g.x,g.y,g.n||[0,-1],B,g.ok?1:0.55);}catch(e){}};
})();
