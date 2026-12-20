// LADDER MODEL (build 124). Ladders are drawn with the model "lesenka-niz" of the equipment library (client/models-team-equip.js, slug 'equip'), no longer with the simple lines of the earlier builds.
// It gets the properties of the provisional model: height 3.25 inch (82.55 mm), a lean of 12 degrees from the vertical towards the wall (the top is moved against the outward direction n), its foot at the marker, and its FRONT (+X of the model, as in the editor of operative models, the orange arrow)
// turned to the outward direction n = from the top of the ladder to its foot (marker.top -> marker.x, marker.y); a ladder without a top (old marker) faces -Y of the board. The orientation of the mesh itself (yaw, pitch, roll) is the calibration of the object eq-ladder
// in Menu > Settings > Operative models > Equipment (OPCAL['eq-ladder']); if the model lies or is turned there, correct it in that editor (Pitch -90 for a Z-up OBJ, Yaw by 90 steps), the direction on the board is then added to it.
// It is drawn in the raster stage by wrapping drawEq (ui-2): the placed ladders and, in the test ?test=ladders, the ghost under the cursor (window.__ktLadGhost = {x, y, n, ok, rm}, set by demo-ui-78; red = it cannot stand there is shown with a ring, the model is dimmer then).
(()=>{
const SL='equip',NAME='lesenka-niz',LEAN=Math.tan(12*Math.PI/180),H_IN=3.25;
let mdl=null;
function model(){try{if(!LIB[SL])libLoad(SL);const L=LIB[SL];if(!L||L.state!=='ready')return null;if(mdl)return mdl;const sg=s=>slugify(s||'');
 mdl=L.list.find(m=>m.id===NAME||sg(m.name)===NAME||(m.names||[]).some(n=>sg(n)===NAME))||L.list.find(m=>(sg(m.name)+' '+sg(m.id)+' '+(m.names||[]).map(sg).join(' ')).indexOf('lesenka')>=0)||null;if(mdl)texStart(mdl);return mdl;}catch(e){return null;}}
function put(x,y,n,B,dim){const m0=model();if(!m0)return false;const cal=opCal('eq-ladder',0),m=oriented(m0,cal),k=H_IN/m.ext[1],th=Math.atan2(n[1],n[0]),c=Math.cos(th),s=Math.sin(th),vs=new Array(m.v.length/3);
 for(let i=0,j=0;i<m.v.length;i+=3,j++){const vx=m.v[i]*k,vy=m.v[i+1]*k,vz=m.v[i+2]*k,bx=vx*c-vz*s,by=vx*s+vz*c;vs[j]=[x+bx-n[0]*vy*LEAN,y+by-n[1]*vy*LEAN,vy+0.03];}
 if(m.uv&&m.txh&&m.txh.mips){drawTexMesh(m,vs,B,dim);return true;}if(m.uv){texStart(m);return false;}
 for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],[205,190,165].map(v=>v*dim),B);return true;}
const dirOf=m=>{if(m.top){const dx=m.x-m.top[0],dy=m.y-m.top[1],L=Math.hypot(dx,dy);if(L>1e-6)return[dx/L,dy/L];}return[0,-1];};
const _de=drawEq;
drawEq=function(B){_de(B);try{if(!S||!S.eq)return;for(const m of S.eq.markers)if(m.type==='ladder')put(m.x,m.y,dirOf(m),B,1);
 const g=window.__ktLadGhost;if(g&&!g.rm)put(g.x,g.y,g.n||[0,-1],B,g.ok?1:0.55);}catch(e){}};
})();
