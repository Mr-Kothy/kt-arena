
const DK='kt-arena-doors-v1',BLD_T=['stronghold','large-ruin','small-ruin'];
let DOORS={},doorTool=false;
try{DOORS=JSON.parse(localStorage.getItem(DK))||{};}catch(e){DOORS={};}
const saveDoors=()=>{try{localStorage.setItem(DK,JSON.stringify(DOORS));}catch(e){}};
function bldFrame(id){const f=VOLKUS.features.find(x=>x.id===id),e=layoutEntry(id);if(!f||!e)return null;const q=placementOf(f,e),a=(q.rot||0)*Math.PI/180;return{x:q.x,y:q.y,c:Math.cos(a),s:Math.sin(a),w:q.wCm/2.54/2,h:q.hCm/2.54/2};}
const toLocal=(F,p)=>{const dx=p[0]-F.x,dy=p[1]-F.y;return[dx*F.c+dy*F.s,-dx*F.s+dy*F.c];};
const toWorld=(F,u,v)=>[F.x+u*F.c-v*F.s,F.y+u*F.s+v*F.c];
const doorUV=(F,d,k)=>{const t=d.t+(k||0);return d.side==='W'?[-F.w,t]:d.side==='E'?[F.w,t]:d.side==='N'?[t,-F.h]:[t,F.h];};
function snapDoor(F,p){const[u,v]=toLocal(F,p),cu=Math.max(-F.w,Math.min(F.w,u)),cv=Math.max(-F.h,Math.min(F.h,v));
const d={N:Math.abs(v+F.h),S:Math.abs(v-F.h),W:Math.abs(u+F.w),E:Math.abs(u-F.w)},side=Object.keys(d).sort((a,b)=>d[a]-d[b])[0];
return{side,t:Math.round((side==='N'||side==='S'?cu:cv)*10)/10,w:1.5};}
function doorAt(q){let best=null,bd=1e9;for(const t of TERRAIN){if(!BLD_T.includes(t.featureType))continue;const d=ptPoly(q,t.poly);if(d<bd){bd=d;best=t;}}return best&&bd<=1.5?best:null;}
function doorToggle(q){const b=doorAt(q);if(!b)return false;const F=bldFrame(b.id);if(!F)return false;const list=DOORS[b.id]=DOORS[b.id]||[];
const i=list.findIndex(d=>{const[u,v]=doorUV(F,d),w=toWorld(F,u,v);return Math.hypot(w[0]-q[0],w[1]-q[1])<1.2;});
if(i>=0)list.splice(i,1);else list.push(snapDoor(F,q));if(!list.length)delete DOORS[b.id];selId=b.id;saveDoors();return true;}
cv.addEventListener('pointerdown',e=>{if(mode!=='editor'||!doorTool)return;if(!doorAt(ground(e)))return;e.stopImmediatePropagation();doorToggle(ground(e));dirty=true;render();},true);
const _dl=drawEqLabels;drawEqLabels=function(B){_dl(B);if(mode!=='editor')return;
if(doorTool)for(const t of TERRAIN){if(!BLD_T.includes(t.featureType))continue;cx.strokeStyle='rgba(120,220,255,0.8)';cx.lineWidth=2;cx.setLineDash([5,4]);cx.beginPath();t.poly.forEach((p,i)=>{const q=proj([p[0],p[1],t.h+0.02],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);});cx.closePath();cx.stroke();cx.setLineDash([]);}
for(const id of Object.keys(DOORS)){const F=bldFrame(id);if(!F)continue;for(const d of DOORS[id]){const hw=(d.w||1.5)/2,a=toWorld(F,...doorUV(F,d,-hw)),b=toWorld(F,...doorUV(F,d,hw)),pa=proj([a[0],a[1],0.5],B),pb=proj([b[0],b[1],0.5],B);
cx.strokeStyle='#000';cx.lineWidth=9;cx.beginPath();cx.moveTo(pa[0],pa[1]);cx.lineTo(pb[0],pb[1]);cx.stroke();cx.strokeStyle='#ffd23f';cx.lineWidth=5;cx.beginPath();cx.moveTo(pa[0],pa[1]);cx.lineTo(pb[0],pb[1]);cx.stroke();
cx.fillStyle='#fff';cx.font='bold 11px sans-serif';cx.textAlign='center';cx.fillText('D',(pa[0]+pb[0])/2,(pa[1]+pb[1])/2-8);}}};
const _re=renderEditor;renderEditor=function(P,add,h){_re(P,add,h);h(T2('Dveře budov','Building doors'));
add(E('p','hint',T2('Zapni nástroj a klikni na stěnu budovy, kde jsou dveře. Kliknutí na existující dveře je smaže. Dveře se vážou k budově, takže se otáčí a posouvá s ní.','Turn the tool on and click the wall of a building where its door is. Clicking an existing door removes it. Doors are attached to the building, so they move and rotate with it.')));
add(btn(doorTool?T2('Nástroj Dveře: ZAP','Door tool: ON'):T2('Nástroj Dveře: VYP','Door tool: OFF'),()=>{doorTool=!doorTool;render();},doorTool?'ok':''));
for(const id of Object.keys(DOORS))DOORS[id].forEach((d,i)=>add(btn(id+' · '+d.side+' '+d.t+'″  ✕',()=>{DOORS[id].splice(i,1);if(!DOORS[id].length)delete DOORS[id];saveDoors();render();})));
const ta=document.createElement('textarea');ta.rows=6;ta.style.width='100%';ta.readOnly=true;
add(btn(T2('Exportovat dveře (zkopíruje do schránky)','Export doors (copies to clipboard)'),()=>{const j=JSON.stringify({doors:DOORS},null,1);ta.value=j;ta.select();try{navigator.clipboard.writeText(j);}catch(e){}}));add(ta);};
