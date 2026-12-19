
const LVK='kt-arena-levels-v1';let LEVELS={};try{LEVELS=JSON.parse(localStorage.getItem(LVK))||{};}catch(e){LEVELS={};}
const saveLevels=()=>{try{localStorage.setItem(LVK,JSON.stringify(LEVELS));}catch(e){}};
let mdlCut=null,lvSel=0;
function detectLevels(m,hIn,footIn2){const v=m.v,t=m.t,sc=hIn/m.ext[1],tri=[];
for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],wx=v[c]-v[a],wy=v[c+1]-v[a+1],wz=v[c+2]-v[a+2];
const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,L=Math.hypot(nx,ny,nz);if(!L)continue;const up=ny/L;if(Math.abs(up)<0.85)continue;
tri.push({up,area:L/2*sc*sc,z:(v[a+1]+v[b+1]+v[c+1])/3*sc,x0:Math.min(v[a],v[b],v[c])*sc,x1:Math.max(v[a],v[b],v[c])*sc,z0:Math.min(v[a+2],v[b+2],v[c+2])*sc,z1:Math.max(v[a+2],v[b+2],v[c+2])*sc});}
if(!tri.length)return[];
let top=tri[0];for(const q of tri)if(q.z>top.z+1e-6||(Math.abs(q.z-top.z)<1e-6&&q.area>top.area))top=q;const sg=top.up>0?1:-1,up=tri.filter(q=>q.up*sg>0).sort((p,q)=>p.z-q.z);
const out=[];let cur=null;const flush=()=>{if(cur&&cur.area>=Math.max(0.8,0.03*footIn2))out.push({z:Math.round(cur.zs/cur.area*20)/20,area:Math.round(cur.area*10)/10,bbox:[cur.x0,cur.x1,cur.z0,cur.z1].map(n=>Math.round(n*100)/100),auto:true});cur=null;};
for(const q of up){if(cur&&q.z-cur.zl>0.12)flush();if(!cur)cur={area:0,zs:0,zl:q.z,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};cur.area+=q.area;cur.zs+=q.z*q.area;cur.zl=q.z;cur.x0=Math.min(cur.x0,q.x0);cur.x1=Math.max(cur.x1,q.x1);cur.z0=Math.min(cur.z0,q.z0);cur.z1=Math.max(cur.z1,q.z1);}
flush();return out.map((l,i)=>({...l,vantage:l.z>=1.5,ceiling:l.z>=1.5}));}
const slotFeat=()=>{const sd=SLOTS.find(s=>s[0]===selSlot);return sd&&sd[2]?VOLKUS.features.find(f=>f.id===sd[2]):null;};
const _pmv=paintModelView;paintModelView=function(mid,B,E){if(mdlCut==null)return _pmv(mid,B,E);
const m=E?OM(E):MODELS[mid];studioFill();zb.fill(0);const{verts}=viewVerts(m,9,15,11);if(B.eye[2]>0)prism([[10,6],[20,6],[20,16],[10,16]],-0.3,-0.001,[60,50,40],B);
const lim=mdlCut*m.ext[1]*9/Math.max(m.ext[0],m.ext[1],m.ext[2])+1e-6;
for(let i=0;i<m.t.length;i+=3){const a=verts[m.t[i]],b=verts[m.t[i+1]],c=verts[m.t[i+2]];if((a[2]+b[2]+c[2])/3>lim)continue;face([a,b,c],[205,190,165],B);}cx.putImageData(img,0,0);};
const _ptL=paint;paint=function(now){_ptL(now);if(mode!=='models'||(typeof opMode!=='undefined'&&opMode))return;try{const f=slotFeat(),L=f&&LEVELS[f.id];if(!L||!L.levels.length)return;const m=OM(MAP[selSlot]),kv=9/Math.max(m.ext[0],m.ext[1],m.ext[2]),sc=(f.heightCm/2.54)/m.ext[1],B=basis(),g=kv/sc;
L.levels.forEach((lv,i)=>{const bb=lv.bbox||[-m.ext[0]*sc/2,m.ext[0]*sc/2,-m.ext[2]*sc/2,m.ext[2]*sc/2],z=lv.z*g,P=[[bb[0],bb[2]],[bb[1],bb[2]],[bb[1],bb[3]],[bb[0],bb[3]]].map(p=>proj([15+p[0]*g,11+p[1]*g,z],B));
cx.save();cx.strokeStyle=i===lvSel?'#ffd23f':'#6df';cx.lineWidth=i===lvSel?3:1.5;cx.beginPath();P.forEach((q,j)=>j?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.stroke();
cx.fillStyle='#000';cx.fillRect(P[0][0]-2,P[0][1]-16,74,15);cx.fillStyle=i===lvSel?'#ffd23f':'#6df';cx.font='bold 12px sans-serif';cx.textAlign='left';cx.fillText((i+1)+': '+lv.z.toFixed(2)+'″'+(lv.vantage?' V':'')+(lv.ceiling?' C':''),P[0][0]+1,P[0][1]-4);cx.restore();});}catch(e){}};
const _rmd=renderModels;renderModels=function(P,add,h){_rmd(P,add,h);const f=slotFeat();if(!f)return;
h(T2('Řez modelu a patra','Model cut and floors'));
add(E('p','hint',T2('Posuvník skryje vše nad zvolenou výškou, takže uvidíš podlahy uvnitř budovy.','The slider hides everything above the chosen height so you can see the floors inside the building.')));
const sl=document.createElement('input');sl.type='range';sl.min=0;sl.max=100;sl.value=mdlCut==null?100:Math.round(mdlCut*100);sl.style.width='100%';sl.oninput=()=>{mdlCut=+sl.value>=100?null:(+sl.value)/100;dirty=true;};add(sl);
if(!BLD_T.includes(f.type)){add(E('p','hint',T2('Patra se zadávají jen u budov (stronghold, velká a malá ruina).','Floors are set only for buildings (stronghold, large and small ruin).')));return;}
const hIn=f.heightCm/2.54,L=LEVELS[f.id]=LEVELS[f.id]||{heightIn:Math.round(hIn*100)/100,levels:[]},m=OM(MAP[selSlot]);
add(E('p','hint',T2('Výška budovy ','Building height ')+L.heightIn+'″. '+T2('Tlačítko níže najde podlahy v modelu. Pak je zkontroluj podle modrých rámečků v pohledu a oprav výšky.','The button below finds the floors in the model. Then check them against the blue frames in the view and fix the heights.')));
add(btn(T2('Zjistit patra z modelu','Detect floors from the model'),()=>{L.levels=detectLevels(m,hIn,f.footprintCm[0]*f.footprintCm[1]/6.4516);lvSel=0;saveLevels();render();},'pri'));
add(btn(T2('Přidat patro ručně','Add a floor manually'),()=>{L.levels.push({z:Math.round(hIn*50)/100,vantage:true,ceiling:true,bbox:null,area:0,auto:false});lvSel=L.levels.length-1;saveLevels();render();}));
L.levels.forEach((lv,i)=>{const hd=E('div','h',(i+1)+'. '+T2('patro','floor')+' · '+lv.z.toFixed(2)+'″'+(lv.area?' · '+lv.area+'″²':''));hd.style.cursor='pointer';hd.onclick=()=>{lvSel=i;dirty=true;render();};if(i===lvSel)hd.style.color='#ffd23f';add(hd);
const row=E('div','row');const st=(d)=>btn((d>0?'+':'−')+Math.abs(d),()=>{lv.z=Math.max(0,Math.round((lv.z+d)*100)/100);lvSel=i;saveLevels();render();});for(const d of[-0.5,-0.05,0.05,0.5])row.appendChild(st(d));
row.appendChild(btn(lv.vantage?'Vantage ✓':'Vantage',()=>{lv.vantage=!lv.vantage;saveLevels();render();},lv.vantage?'ok':''));row.appendChild(btn(lv.ceiling?'Ceiling ✓':'Ceiling',()=>{lv.ceiling=!lv.ceiling;saveLevels();render();},lv.ceiling?'ok':''));
row.appendChild(btn('✕',()=>{L.levels.splice(i,1);lvSel=0;saveLevels();render();},'ghost'));add(row);});
h(T2('Přenos dat','Data transfer'));
const ta=document.createElement('textarea');ta.rows=6;ta.style.width='100%';
add(btn(T2('Exportovat vše (patra, dveře, modely)','Export all (floors, doors, models)'),()=>{const j=JSON.stringify({levels:LEVELS,doors:DOORS,models:MAP},null,1);ta.value=j;ta.select();try{navigator.clipboard.writeText(j);}catch(e){}}));
add(btn(T2('Načíst z textového pole','Load from the text box'),()=>{try{const j=JSON.parse(ta.value);if(j.levels){LEVELS=j.levels;saveLevels();}if(j.doors){DOORS=j.doors;saveDoors();}if(j.models&&SLOTS.every(s=>j.models[s[0]])){MAP=fixMap(j.models);saveMap();}msg=T2('Data načtena.','Data loaded.');}catch(e){msg=T2('Neplatný JSON.','Invalid JSON.');}render();}));add(ta);};
