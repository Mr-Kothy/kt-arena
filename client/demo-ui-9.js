
const OPK='kt-arena-opcal-v1',OPZ=6;
let opMode=false,opSel=null,opVar=0,OPM={},OPCAL={},opMsg='';
try{OPCAL=JSON.parse(localStorage.getItem(OPK))||{};}catch(e){OPCAL={};}
const saveOpCal=()=>{try{localStorage.setItem(OPK,JSON.stringify(OPCAL));}catch(e){}};
const opTypes=()=>[[SANCT,'sanctifiers'],[CANOP,'canoptek-circle']].flatMap(([T,tid])=>T.operatives.map(o=>({id:o.id,name:o.name,baseMm:o.baseMm,team:tid})));
const opInfo=id=>opTypes().find(o=>o.id===id);
function opCal(id,v){if(v===undefined)v=(id===opSel?opVar:0);const key=v?id+'#'+v:id;const o=opInfo(id)||{baseMm:32};const d={y:0,p:0,q:0,hMm:Math.max(25,o.baseMm),ox:0,oz:0,ex:0,ez:0,eh:Math.round(Math.max(25,o.baseMm)*0.93*2)/2,eyeOk:false},c=OPCAL[key]||(OPCAL[key]=(v&&OPCAL[id])?{y:OPCAL[id].y,p:OPCAL[id].p,q:OPCAL[id].q,ox:OPCAL[id].ox,oz:OPCAL[id].oz}:{});for(const k in d)if(c[k]===undefined)c[k]=d[k];return c;}
const idbOpen=()=>new Promise((res,rej)=>{if(typeof indexedDB==='undefined')return rej(new Error('no idb'));const r=indexedDB.open('kt-arena-opmesh',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
async function idbPut(k,v){const d=await idbOpen();return new Promise((res,rej)=>{const t=d.transaction('m','readwrite');if(v===null)t.objectStore('m').delete(k);else t.objectStore('m').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error);});}
async function idbLoadAll(){try{const d=await idbOpen();await new Promise((res,rej)=>{const q=d.transaction('m').objectStore('m').openCursor();q.onsuccess=()=>{const c=q.result;if(c){OPM[c.key]=c.value;c.continue();}else res();};q.onerror=()=>rej(q.error);});dirty=true;if(mode==='models'&&opMode)render();}catch(e){}}
idbLoadAll();
function parseObj(text){const V=[],T=[];for(const line of text.split('\n')){const a=line.trim().split(' ').filter(Boolean);if(a[0]==='v'){V.push(+a[1],+a[2],+a[3]);}else if(a[0]==='f'){const ix=a.slice(1).map(t=>{const i=parseInt(t.split('/')[0],10);return i<0?V.length/3+i:i-1;});for(let i=1;i<ix.length-1;i++)T.push(ix[0],ix[i],ix[i+1]);}}return{V,T};}
function packMesh(V,T){const n=V.length/3,mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];for(let i=0;i<n;i++)for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],V[i*3+a]);mx[a]=Math.max(mx[a],V[i*3+a]);}
const big=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1,k=10/big,cx0=(mn[0]+mx[0])/2,cz0=(mn[2]+mx[2])/2,v=[];
for(let i=0;i<n;i++)v.push(Math.round((V[i*3]-cx0)*k*1000)/1000,Math.round((V[i*3+1]-mn[1])*k*1000)/1000,Math.round((V[i*3+2]-cz0)*k*1000)/1000);
return{ext:[(mx[0]-mn[0])*k,(mx[1]-mn[1])*k,(mx[2]-mn[2])*k].map(e=>Math.round(e*1000)/1000),v,t:T,src:'op'};}
function decimateMesh(P,maxT){const{V,T}=P;if(T.length/3<=maxT)return packMesh(V,T);const n=V.length/3,mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];
for(let i=0;i<n;i++)for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],V[i*3+a]);mx[a]=Math.max(mx[a],V[i*3+a]);}
const ext=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1;
for(let N=200;N>=12;N=Math.floor(N*0.85)){const cell=ext/N,map=new Map(),sum=[],cnt=[],idx=new Array(n);
for(let i=0;i<n;i++){const key=Math.floor((V[i*3]-mn[0])/cell)+','+Math.floor((V[i*3+1]-mn[1])/cell)+','+Math.floor((V[i*3+2]-mn[2])/cell);let c=map.get(key);if(c===undefined){c=sum.length;map.set(key,c);sum.push([0,0,0]);cnt.push(0);}idx[i]=c;sum[c][0]+=V[i*3];sum[c][1]+=V[i*3+1];sum[c][2]+=V[i*3+2];cnt[c]++;}
const t2=[];for(let i=0;i<T.length;i+=3){const a=idx[T[i]],b=idx[T[i+1]],c=idx[T[i+2]];if(a!==b&&b!==c&&a!==c)t2.push(a,b,c);}
if(t2.length/3<=maxT){const v2=[];for(let c=0;c<sum.length;c++)v2.push(sum[c][0]/cnt[c],sum[c][1]/cnt[c],sum[c][2]/cnt[c]);return packMesh(v2,t2);}}
return packMesh(V,T.slice(0,maxT*3));}
const opOriented=(()=>{let key='',val=null;return id=>{const c=opCal(id),m=OPM[id]||opLibFor(id,id===opSel?opVar:0);if(!m)return null;const k=id+'|'+c.y+'|'+c.p+'|'+c.q+'|'+m.t.length+'|'+(m.src||'');if(k!==key){val=orient(m,{y:c.y||1e-9,p:c.p,q:c.q});key=k;}return val;};})();
function opAutoEye(id){const m=opOriented(id),c=opCal(id);if(!m)return;const k=c.hMm/m.ext[1];let sx=0,sz=0,n=0;for(let i=0;i<m.v.length;i+=3)if(m.v[i+1]>m.ext[1]*0.9){sx+=m.v[i];sz+=m.v[i+2];n++;}
c.ex=n?Math.round(sx/n*k*2)/2:0;c.ez=n?Math.round(sz/n*k*2)/2:0;c.eh=Math.round(c.hMm*0.93*2)/2;saveOpCal();}
function opCam(){const c=opSel?opCal(opSel):{hMm:32};Object.assign(CAM,{yaw:0.6,pitch:0.45,dist:16});CAM.T=[15,11,c.hMm/25.4*OPZ/2];}
function paintOp(){const B=basis();studioFill();zb.fill(0);const id=opSel;if(B.eye[2]>-0.32)prism([[8,4],[22,4],[22,18],[8,18]],-0.66,-0.32,[58,60,70],B);
if(id){const c=opCal(id),o=opInfo(id)||{baseMm:32},m=opOriented(id),br=o.baseMm/2/25.4*OPZ;prism(circ(15,11,br,48),-0.32,0.02,[62,66,86],B);drawFrontArrow(15,11,br,B);
if(m){const k=(c.hMm/25.4*OPZ)/m.ext[1],ox=(c.ox||0)/25.4*OPZ,oz=(c.oz||0)/25.4*OPZ,vs=[];for(let i=0;i<m.v.length;i+=3)vs.push([15+m.v[i]*k+ox,11+m.v[i+2]*k+oz,m.v[i+1]*k+0.03]);
if(!(m.uv&&drawTexMesh(m,vs,B,1)))for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],[205,190,165],B);}}
cx.putImageData(img,0,0);if(!id)return;const c=opCal(id),o=opInfo(id)||{baseMm:32},m=opOriented(id);
const w=(x,y,z)=>proj([15+x/25.4*OPZ,11+y/25.4*OPZ,z/25.4*OPZ],B);
cx.save();cx.strokeStyle='#4fd';cx.lineWidth=2;cx.beginPath();for(let i=0;i<=32;i++){const a=i/32*Math.PI*2,q=w(Math.cos(a)*o.baseMm/2,Math.sin(a)*o.baseMm/2,0.1);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}cx.stroke();
cx.strokeStyle='rgba(255,255,255,0.35)';cx.lineWidth=1;cx.setLineDash([3,4]);for(let hh=10;hh<=c.hMm+0.1;hh+=10){const a=w(-o.baseMm/2-4,0,hh),b=w(-o.baseMm/2-8,0,hh);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke();cx.fillStyle='#fff';cx.font='10px sans-serif';cx.textAlign='right';cx.fillText(hh+' mm',b[0]-2,b[1]+3);}cx.setLineDash([]);
const e=w(c.ex,c.ez,c.eh),f=w(c.ex,c.ez,0.1);cx.strokeStyle='#ff4040';cx.lineWidth=2;cx.setLineDash([4,3]);cx.beginPath();cx.moveTo(e[0],e[1]);cx.lineTo(f[0],f[1]);cx.stroke();cx.setLineDash([]);
cx.fillStyle='rgba(255,60,60,0.9)';cx.beginPath();cx.arc(e[0],e[1],6,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();cx.fillStyle='#fff';cx.font='bold 12px sans-serif';cx.textAlign='left';cx.fillText(T2('oči','eyes')+' '+c.eh+' mm',e[0]+10,e[1]+4);
cx.font='bold 14px sans-serif';cx.fillText(o.name+' · '+o.baseMm+' mm',60,86);cx.font='12px sans-serif';
if(m){const k=c.hMm/m.ext[1],fw=m.ext[0]*k,fd=m.ext[2]*k;cx.fillText(T2('půdorys modelu ','model footprint ')+fw.toFixed(1)+' x '+fd.toFixed(1)+' mm'+(Math.max(fw,fd)>o.baseMm*1.15?T2('  – větší než podstavec','  – larger than the base'):''),60,104);}else cx.fillText(T2('Model není nahraný – nahraj OBJ.','No model loaded – import an OBJ.'),60,104);cx.restore();}
const _pt=paint;paint=function(now){if(mode==='models'&&opMode){paintOp();return;}_pt(now);};
const _em=enterModels;enterModels=function(){_em();if(opMode)opCam();};
function opSlider(add,label,key,mn,mx,st,unit){const c=opCal(opSel),w=E('div',''),sp=E('span','',label+' '),i=document.createElement('input'),v=E('span','',' '+(+c[key]).toFixed(1)+unit);i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=c[key];i.style.width='55%';
i.oninput=()=>{c[key]=+i.value;v.textContent=' '+(+c[key]).toFixed(1)+unit;dirty=true;};i.onchange=()=>{saveOpCal();render();};w.appendChild(sp);w.appendChild(i);w.appendChild(v);add(w);}
function renderOpModels(P,add,h){h(T2('Modely operativců','Operative models'));
add(E('p','hint',T2('Nahraj OBJ modelu, nastav natočení a velikost a umísti oči. Oči jsou bod, ze kterého pravidla počítají viditelnost („od hlavy“).','Import an OBJ, set orientation and size, and place the eyes. The eyes are the point visibility is measured from (“from its head”).')));
const row=E('div','row');for(const t of[SANCT,CANOP])for(const o of t.operatives){const done=!!OPM[o.id]||!!opLibFor(o.id,0),ok=opCal(o.id,0).eyeOk;add(btn((ok?'✔ ':done?'◐ ':'○ ')+o.name+' ('+o.baseMm+')',()=>{opSel=o.id;opVar=0;opCam();render();},o.id===opSel?'ok':''));}
if(!opSel){return;}const c=opCal(opSel),o=opInfo(opSel);h(o.name);if(typeof opVariantRow==='function')opVariantRow(add);
const fi=document.createElement('input');fi.type='file';fi.accept='.obj';fi.onchange=()=>{const f=fi.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{try{const P=parseObj(String(r.result));if(!P.V.length||!P.T.length)throw new Error('empty');const m=decimateMesh(P,8000);OPM[opSel]=m;await idbPut(opSel,m);opMsg=T2('Model nahrán: ','Model loaded: ')+(m.t.length/3)+' '+T2('trojúhelníků','triangles');}catch(err){opMsg=T2('Import selhal: ','Import failed: ')+err.message;}dirty=true;render();};r.readAsText(f);};add(fi);
if(opMsg)add(E('p','hint',opMsg));
if(!OPM[opSel]&&!opLibFor(opSel,0))return;

h(T2('Natočení','Orientation'));opSlider(add,T2('Otočení (yaw)','Yaw'),'y',-180,180,1,'°');opSlider(add,T2('Sklon (pitch)','Pitch'),'p',-180,180,1,'°');opSlider(add,T2('Naklopení (roll)','Roll'),'q',-180,180,1,'°');
add(btn(T2('Z nahoru → Y nahoru (pitch −90°)','Z-up → Y-up (pitch −90°)'),()=>{c.p=-90;saveOpCal();render();}));add(btn(T2('Otočit o 90°','Rotate 90°'),()=>{c.y=((c.y+90+540)%360)-180;saveOpCal();render();}));add(btn(T2('Obrátit hlavou dolů (roll 180°)','Flip upside down (roll 180°)'),()=>{c.q=c.q?0:180;saveOpCal();render();}));
h(T2('Velikost','Size'));const hw=E('div',''),hi=document.createElement('input');hi.type='number';hi.step=0.5;hi.value=c.hMm;hi.style.width='80px';hi.onchange=()=>{const v=parseFloat(hi.value);if(!isFinite(v)||v<5)return;c.hMm=v;saveOpCal();opCam();render();};hw.appendChild(E('span','',T2('Výška modelu (mm) ','Model height (mm) ')));hw.appendChild(hi);add(hw);
opSlider(add,T2('Posun X','Shift X'),'ox',-15,15,0.5,' mm');opSlider(add,T2('Posun Z','Shift Z'),'oz',-15,15,0.5,' mm');
h(T2('Oči','Eyes'));opSlider(add,T2('Výška očí','Eye height'),'eh',1,Math.round(c.hMm*1.3),0.5,' mm');opSlider(add,T2('Oči X','Eyes X'),'ex',-25,25,0.5,' mm');opSlider(add,T2('Oči Z','Eyes Z'),'ez',-25,25,0.5,' mm');
add(btn(T2('Oči automaticky na hlavu','Eyes on the head automatically'),()=>{opAutoEye(opSel);render();}));
add(btn(c.eyeOk?T2('Oči potvrzeny ✔','Eyes confirmed ✔'):T2('Potvrdit oči a model','Confirm eyes and model'),()=>{c.eyeOk=!c.eyeOk;saveOpCal();render();},c.eyeOk?'ok':''));
h(T2('Export','Export'));const ta=document.createElement('textarea');ta.rows=6;ta.style.width='100%';ta.readOnly=true;
add(btn(T2('Exportovat nastavení (kopíruje)','Export settings (copies)'),()=>{const j=JSON.stringify({operativeModels:OPCAL,library:(typeof OPLIB!=='undefined'?OPLIB:{})},null,1);ta.value=j;ta.select();try{navigator.clipboard.writeText(j);}catch(e){}}));add(ta);}
const _rm9=renderModels;renderModels=function(P,add,h){if(opMode){renderOpModels(P,add,h);return;}_rm9(P,add,h);};
