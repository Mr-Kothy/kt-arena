// Textured 3D models: lazy-loaded model sets, textured triangle rasteriser, Volkus terrain upgrade, operative models in game and in the editor.
const TXK='kt-arena-textures-v1',OLK='kt-arena-oplib-v1';
let TEXON=true;try{TEXON=localStorage.getItem(TXK)!=='0';}catch(e){}
let OPLIB={};try{OPLIB=JSON.parse(localStorage.getItem(OLK))||{};}catch(e){OPLIB={};}
const saveOpLib=()=>{try{localStorage.setItem(OLK,JSON.stringify(OPLIB));}catch(e){}};
const LIB={};// slug -> {state, models:{id:model}, list:[model]}
const b64a=(s,T)=>{const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new T(u.buffer);};
function libDecode(r){const q=b64a(r.p,Int16Array),qu=b64a(r.uv,Uint16Array),t=b64a(r.t,Uint16Array),n=q.length/3,mn=r.bbox.min,ex=r.bbox.ext,v=new Float32Array(n*3),uv=new Float32Array(n*2);
for(let i=0;i<n;i++)for(let a=0;a<3;a++){const raw=(q[i*3+a]+32768)/65535*ex[a]+mn[a];v[i*3+a]=a===1?raw-mn[1]:raw-(mn[a]+ex[a]/2);}
for(let i=0;i<n*2;i++)uv[i]=qu[i]/65535;
return{id:r.id,name:r.name,names:r.names||[],ext:ex.slice(),v,uv,t,src:r.id,baseDia:r.baseDia||0,tris:r.tris,texUrl:r.tex,txh:{mips:null,started:false}};}
function texStart(m){const h=m.txh;if(!h||h.started||!m.texUrl)return;h.started=true;const im=new Image();im.onload=()=>{try{let w=im.width,hh=im.height,cur=document.createElement('canvas');cur.width=w;cur.height=hh;cur.getContext('2d').drawImage(im,0,0);const mips=[];
for(;;){const d=cur.getContext('2d').getImageData(0,0,w,hh);mips.push({w,h:hh,d:new Uint32Array(d.data.buffer)});if(w<=16||hh<=16)break;const nx=document.createElement('canvas');w>>=1;hh>>=1;nx.width=w;nx.height=hh;const g=nx.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cur,0,0,w,hh);cur=nx;}
h.mips=mips;dirty=true;if(typeof libThumbs!=='undefined')libThumbs={};if(mode==='models')render();}catch(e){h.started=false;}};im.src=m.texUrl;}
function libLoad(slug){let L=LIB[slug];if(L)return L;L=LIB[slug]={state:'loading',models:{},list:[]};
const done=()=>{try{const arr=(window.TEAM_MODELS||{})[slug];if(!arr)throw 0;L.list=arr.map(libDecode);for(const m of L.list)L.models[m.id]=m;L.state='ready';libReady(slug);}catch(e){L.state='error';}dirty=true;if(mode==='models')render();};
const s=document.createElement('script');s.src='models/models-team-'+slug+'.js';s.onload=done;s.onerror=()=>{L.state='error';};document.head.appendChild(s);return L;}
function libReady(slug){if(slug==='volkus'){const L=LIB.volkus;for(const k of Object.keys(MODELS)){const n=L.models[MODELS[k].src];if(n){MODELS[k]=Object.assign(n,{src:MODELS[k].src});texStart(n);}}try{omCache.clear();}catch(e){}thumbs={};}
else{if(typeof opDefaults==='function')opDefaults(slug);}}
const teamSlug=o=>(typeof S!=='undefined'&&S&&S.teams&&S.teams[o.owner])||null;
// ---- operative -> library model assignment ----
const slugify=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function opDefaults(slug){const L=LIB[slug];if(!L||L.state!=='ready')return;const T=[SANCT,CANOP].find(t=>t.id===slug);if(!T)return;
for(const o of T.operatives){if(OPLIB[o.id])continue;const ids=L.list.filter(m=>m.tris>400&&m.names.some(n=>{const s=slugify(n);return s===o.id||s.startsWith(o.id+'-');})).map(m=>m.id);if(ids.length){OPLIB[o.id]=ids.map(id=>slug+':'+id);opAutoSize(o.id,slug,ids[0]);}}saveOpLib();dirty=true;}
function opAutoSize(typeId,slug,id,v){const m=LIB[slug]&&LIB[slug].models[id],o=opInfo(typeId);if(!m||!o||!m.baseDia)return;const c=opCal(typeId,v||0);if(c.hSet)return;c.hMm=Math.round(m.ext[1]*(o.baseMm/m.baseDia)*2)/2;c.hSet=true;saveOpCal();}
function libModel(key){if(!key)return null;const[sl,id]=key.split(':'),L=LIB[sl];return L&&L.state==='ready'?L.models[id]||null:null;}
function opLibFor(typeId,variant){const a=OPLIB[typeId];if(!a||!a.length)return null;return libModel(a[(variant||0)%a.length]);}
const ovCache=new Map();
function opModelFor(o){const m=TEXON?opLibFor(o.typeId,opVariant(o)):null;if(m){texStart(m);return m;}return OPM[o.typeId]||null;}
const varMemo=new Map();
function opVariant(o){if(!S||!S.operatives)return 0;const k=o.id;if(varMemo.has(k)&&varMemo.get(k).s===S)return varMemo.get(k).v;const same=Object.values(S.operatives).filter(q=>q.owner===o.owner&&q.typeId===o.typeId).map(q=>q.id).sort(),v=Math.max(0,same.indexOf(o.id));varMemo.set(k,{s:S,v});return v;}
function oriented(m,c){const k=(m.src||m.id||'op')+'|'+c.y+'|'+c.p+'|'+c.q+'|'+m.t.length;let v=ovCache.get(k);if(!v){if(ovCache.size>80)ovCache.clear();v=orient(m,{y:c.y||1e-9,p:c.p,q:c.q});ovCache.set(k,v);}return v;}
// ---- textured rasteriser ----
function ttri(a,b,c,uv,i0,i1,i2,mips,sh){const x0=a[0],y0=a[1],x1=b[0],y1=b[1],x2=c[0],y2=c[1],d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(d>-1e-6&&d<1e-6)return;
const minx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxx=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2))),miny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxy=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));if(minx>maxx||miny>maxy)return;
const u0=uv[i0*2],v0=uv[i0*2+1],u1=uv[i1*2],v1=uv[i1*2+1],u2=uv[i2*2],v2=uv[i2*2+1],m0=mips[0],ua=Math.abs((u1-u0)*(v2-v0)-(u2-u0)*(v1-v0))*0.5,sa=Math.abs(d)*0.5;
let lv=0;if(ua>0&&sa>0){const rho=Math.sqrt(ua*m0.w*m0.h/sa);lv=rho>1?Math.min(mips.length-1,Math.floor(Math.log2(rho))):0;}
const mp=mips[lv],mw=mp.w,mh=mp.h,md=mp.d,id=1/d,A0=(y1-y2)*id,B0=(x2-x1)*id,A1=(y2-y0)*id,B1=(x0-x2)*id,ia=1/a[2],ib=1/b[2],ic=1/c[2],
ua_=u0*ia,ub_=u1*ib,uc_=u2*ic,va_=v0*ia,vb_=v1*ib,vc_=v2*ic,mw1=mw-1,mh1=mh-1;
for(let y=miny;y<=maxy;y++){const py=y+0.5;let w0=A0*(minx+0.5-x2)+B0*(py-y2),w1=A1*(minx+0.5-x2)+B1*(py-y2);let i=y*W+minx;
for(let x=minx;x<=maxx;x++,i++,w0+=A0,w1+=A1){const w2=1-w0-w1;if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;const iz=w0*ia+w1*ib+w2*ic;if(iz<=zb[i])continue;zb[i]=iz;
let u=(w0*ua_+w1*ub_+w2*uc_)/iz,v=(w0*va_+w1*vb_+w2*vc_)/iz;let tx=(u*mw1+0.5)|0,ty=((1-v)*mh1+0.5)|0;if(tx<0)tx=0;else if(tx>mw1)tx=mw1;if(ty<0)ty=0;else if(ty>mh1)ty=mh1;
const t=md[ty*mw+tx];buf32[i]=0xff000000|((((t>>16)&255)*sh>>8)<<16)|((((t>>8)&255)*sh>>8)<<8)|(((t&255)*sh)>>8);}}}
// draws a whole textured mesh; V = projected-ready 3D vertices [x,y,z]; returns false when the texture is not ready yet
function drawTexMesh(m,V,B,dim){const h=m.txh;if(!TEXON||!h)return false;if(!h.mips){texStart(m);return false;}const mips=h.mips,n=V.length,P=new Array(n),Z=new Uint8Array(n),t=m.t,uv=m.uv,e=B.eye,L=LIGHT,dm=dim==null?1:dim;
for(let i=0;i<n;i++){const p=proj(V[i],B);P[i]=p;if(p[2]<0.3)Z[i]=1;}
for(let k=0;k<t.length;k+=3){const i0=t[k],i1=t[k+1],i2=t[k+2];if(Z[i0]|Z[i1]|Z[i2])continue;const p0=V[i0],p1=V[i1],p2=V[i2],
ax=p1[0]-p0[0],ay=p1[1]-p0[1],az=p1[2]-p0[2],bx=p2[0]-p0[0],by=p2[1]-p0[1],bz=p2[2]-p0[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
if(nx*(e[0]-p0[0])+ny*(e[1]-p0[1])+nz*(e[2]-p0[2])<0){nx=-nx;ny=-ny;nz=-nz;}
const lt=0.5+0.5*Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),sh=Math.min(300,Math.round(256*lt*dm*1.15));ttri(P[i0],P[i1],P[i2],uv,i0,i1,i2,mips,sh);}return true;}
// operative model in the game; returns false when no model is available (the caller draws the cylinders instead)
function drawOpModel(o,x,y,r,c,dim,B){if(!TEXON&&!OPM[o.typeId])return false;const sl=teamSlug(o);if(sl&&!LIB[sl])libLoad(sl);const m0=opModelFor(o);if(!m0)return false;
const nv=(OPLIB[o.typeId]||[]).length,vi=(m0&&m0.uv&&nv)?opVariant(o)%nv:0,cal=opCal(o.typeId,vi),m=oriented(m0,cal),k=(cal.hMm/25.4)/m.ext[1],ox=(cal.ox||0)/25.4,oz=(cal.oz||0)/25.4,vs=new Array(m.v.length/3);
for(let i=0,j=0;i<m.v.length;i+=3,j++)vs[j]=[x+m.v[i]*k+ox,y+m.v[i+2]*k+oz,m.v[i+1]*k+0.03];
if(m.uv&&m.txh&&m.txh.mips){face(circ(x,y,r*1.14,24).map(p=>[p[0],p[1],0.035]),c.map(v=>v*0.85),B);drawTexMesh(m,vs,B,dim);return true;}
if(m.uv)return false;// texture still loading: show the cylinders
for(let i=0;i<m.t.length;i+=3)face([vs[m.t[i]],vs[m.t[i+1]],vs[m.t[i+2]]],c.map(v=>Math.min(255,v*1.1)),B);return true;}
// load what the current screen needs
const _p49=paint;paint=function(now){try{if(mode==='game'||mode==='models'||mode==='editor'){if(!LIB.volkus)libLoad('volkus');if(mode==='game'&&S&&S.teams)for(const p of Object.keys(S.teams)){const t=S.teams[p];if(t&&!LIB[t])libLoad(t);}}}catch(e){}_p49(now);};
// ---- library picker in the operative model editor ----
let libThumbs={};
function libThumb(m){if(libThumbs[m.id])return libThumbs[m.id];if(!m.txh||!m.txh.mips){texStart(m);return null;}
const saved={...CAM},B0=basis;try{Object.assign(CAM,{yaw:0.7,pitch:0.4,dist:14});CAM.T=[15,11,3.2];const B=basis();buf32.fill(0xff1c1812);zb.fill(0);const k=6.4/m.ext[1],vs=[];for(let i=0;i<m.v.length;i+=3)vs.push([15+m.v[i]*k,11+m.v[i+2]*k,m.v[i+1]*k]);drawTexMesh(m,vs,B,1);cx.putImageData(img,0,0);
const c=document.createElement('canvas');c.width=120;c.height=104;{const ch=H*0.62,cw=ch*120/104;c.getContext('2d').drawImage(cv,W/2-cw/2,H/2-ch/2,cw,ch,0,0,120,104);};libThumbs[m.id]=c.toDataURL();}catch(e){}Object.assign(CAM,saved);dirty=true;return libThumbs[m.id]||null;}
const _ro49=renderOpModels;renderOpModels=function(P,add,h){_ro49(P,add,h);if(!opSel)return;const o=opInfo(opSel),slug=o.team,L=libLoad(slug);
h(T2('Knihovna modelů (s texturou)','Model library (textured)'));
const asg=(OPLIB[opSel]||[]).map(k=>k.split(':')[1]);
if(L.state==='loading'){add(E('p','hint',T2('Načítám modely týmu…','Loading team models…')));return;}if(L.state==='error'){add(E('p','hint',T2('Modely týmu se nepodařilo načíst (soubor models/models-team-'+slug+'.js).','Could not load team models (models/models-team-'+slug+'.js).')));return;}
add(E('p','hint',T2('Klikni na model, který patří této postavě. Postavy s více kusy (např. Preacher) mohou mít víc variant: přidej další modely tlačítkem „Přidat variantu“.','Click the model for this operative. Operatives fielded several times (e.g. Preacher) can have several variants: add more with “Add variant”.')));
const grid=E('div','');grid.style.cssText='display:flex;flex-wrap:wrap;gap:4px';let addMode=false;
const mk=(m)=>{const c=E('div','');const on=asg.includes(m.id);c.style.cssText='width:120px;cursor:pointer;border:2px solid '+(on?'#f47d44':'#444')+';font-size:11px;text-align:center;background:#1c1812';const t=libThumb(m);if(t){const im=document.createElement('img');im.src=t;im.style.width='100%';c.appendChild(im);}else{const ph=E('div','','…');ph.style.height='80px';c.appendChild(ph);}
const used=Object.keys(OPLIB).filter(q=>OPLIB[q].some(k=>k.split(':')[1]===m.id&&k.startsWith(slug+':')));const lb=E('div','',(m.name||m.id)+(used.length?' → '+used.join(','):'')+' · '+Math.round(m.baseDia/ (m.baseDia?0.0348:1))+'mm');c.appendChild(lb);
c.onclick=ev=>{const key=slug+':'+m.id,cur=OPLIB[opSel]||[];if(ev.shiftKey||ev.metaKey||ev.ctrlKey){OPLIB[opSel]=cur.includes(key)?cur.filter(k=>k!==key):[...cur,key];}else OPLIB[opSel]=[key];const ix=Math.max(0,(OPLIB[opSel]||[]).indexOf(key));opVar=ix;const cal=opCal(opSel,ix);cal.hSet=false;opAutoSize(opSel,slug,m.id,ix);saveOpLib();opCam();dirty=true;render();};return c;};
for(const m of L.list.filter(m=>m.tris>400))grid.appendChild(mk(m));add(grid);
add(E('p','hint',T2('Shift/Ctrl+klik přidá nebo odebere variantu. Velikost se nastaví podle podstavy, pak ji můžeš upravit výše.','Shift/Ctrl+click adds or removes a variant. Size is set from the base; adjust it above if needed.')));
add(btn(T2('Odebrat model z knihovny','Remove library model'),()=>{OPLIB[opSel]=[];saveOpLib();dirty=true;render();},'ghost'));};
// settings toggle
(()=>{const sec=document.querySelector('.sec[data-sec=settings]');if(!sec)return;const row=E('div','mg'),lab=E('div','msec','');let bt;const refresh=()=>{lab.textContent=T2('Textury modelů','Model textures');bt.textContent=TEXON?T2('Textury: zapnuto','Textures: on'):T2('Textury: vypnuto','Textures: off');};
bt=btn('',()=>{TEXON=!TEXON;try{localStorage.setItem(TXK,TEXON?'1':'0');}catch(e){}dirty=true;refresh();});row.appendChild(bt);
const ref=[...sec.querySelectorAll('.msec')].find(e=>e.getAttribute('data-i18n')==='menu.tools');if(ref){sec.insertBefore(lab,ref);sec.insertBefore(row,ref);}else{sec.appendChild(lab);sec.appendChild(row);}
refresh();const _s49=showSec;showSec=function(id){_s49(id);if(id==='settings')refresh();};})();

const _em49=enterModels;enterModels=function(){_em49();try{const w=document.getElementById('wPanel');if(w){w.classList.remove('center');w.classList.add('open');}}catch(e){}if(typeof theme==='function')theme();};
const _r49=render;render=function(){const r=_r49.apply(this,arguments);if(mode==='models')dirty=true;return r;};

// ---- model editor extras: studio background, front arrow, separate menu entries ----
let _stu=null;
function studioFill(){if(!_stu||_stu.length!==W*H||_stu.w!==W){const b=new Uint32Array(W*H);for(let y=0;y<H;y++){const t=y/(H-1);for(let x=0;x<W;x++){const dx=(x/W-0.5)*2,dy=(y/H-0.45)*2,v=Math.max(0,1-0.32*(dx*dx+dy*dy)),r=(30+22*(1-t))*v,g=(34+24*(1-t))*v,bl=(44+30*(1-t))*v;b[y*W+x]=0xff000000|((bl|0)<<16)|((g|0)<<8)|(r|0);}}b.w=W;_stu=b;}buf32.set(_stu);}
function drawFrontArrow(cx0,cy0,br,B){const c=[244,125,68],a=br,tri3=(p)=>face(p,c,B);
// flat arrow on the ground plane next to the base, pointing +X; small notch on the top edge of the base
const zg=-0.31,shaft=[[cx0+a*1.15,cy0-a*0.1],[cx0+a*1.55,cy0-a*0.1],[cx0+a*1.55,cy0+a*0.1],[cx0+a*1.15,cy0+a*0.1]],head=[[cx0+a*1.55,cy0-a*0.32],[cx0+a*2.0,cy0],[cx0+a*1.55,cy0+a*0.32]];
face(shaft.map(p=>[p[0],p[1],zg]),c,B);face(head.map(p=>[p[0],p[1],zg]),c,B);
face([[cx0+a*0.64,cy0-a*0.14,0.03],[cx0+a*1.0,cy0,0.03],[cx0+a*0.64,cy0+a*0.14,0.03]],c,B);}
{const _po=paintOp;paintOp=function(){_po();try{if(!opSel)return;const o=opInfo(opSel)||{baseMm:32},br=o.baseMm/2/25.4*OPZ,B=basis(),q=proj([15+br*2.1,11,-0.2],B);cx.save();cx.font='bold 13px sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';const t=T2('VPŘEDU','FRONT');cx.strokeText(t,q[0],q[1]-8);cx.fillStyle='#f47d44';cx.fillText(t,q[0],q[1]-8);cx.restore();}catch(e){}};}
{const m1=document.getElementById('mmod'),m2=document.getElementById('mmop');if(m1&&m2){const h1=m1.onclick;m1.onclick=()=>{opMode=false;h1();};m2.onclick=()=>{inGame=true;opMode=true;if(!opSel){const f=opTypes()[0];opSel=f&&f.id;}enterModels();};}}
// ---- variants of one operative (different models/equipment), repository defaults, settings import ----
function opVariantRow(add){const a=OPLIB[opSel]||[];if(a.length<2)return;add(E('div','msec',T2('Varianta modelu (každá má vlastní otočení, velikost a oči)','Model variant (each has its own rotation, size and eyes)')));const row=E('div','row');
a.forEach((k,i)=>{const[sl,id]=k.split(':'),m=libModel(k);row.appendChild(btn((i+1)+(m&&m.name&&i===0?' · '+m.name.slice(0,12):''),()=>{opVar=i;if(m)opAutoSize(opSel,sl,id,i);opCam();render();},i===opVar?'ok':''));});add(row);}
(()=>{if(typeof OPDEF==='undefined'||!OPDEF)return;let ch=false;for(const k in (OPDEF.cal||{}))if(!OPCAL[k]){OPCAL[k]=JSON.parse(JSON.stringify(OPDEF.cal[k]));ch=true;}for(const k in (OPDEF.lib||{}))if(OPLIB[k]===undefined){OPLIB[k]=OPDEF.lib[k].slice();ch=true;}if(ch){saveOpLib();saveOpCal();}})();
{const _ro2=renderOpModels;renderOpModels=function(P,add,h){_ro2(P,add,h);
h(T2('Načíst nastavení','Import settings'));add(E('p','hint',T2('Vlož JSON z Exportu (kalibrace i přiřazení modelů). Existující hodnoty se přepíšou.','Paste the JSON from Export (calibration and model assignments). Existing values are overwritten.')));
const ta=document.createElement('textarea');ta.rows=4;ta.style.width='100%';add(ta);const msg=E('p','hint','');
add(btn(T2('Načíst nastavení','Import settings'),()=>{try{const j=JSON.parse(ta.value),c=j.operativeModels||{},l=j.library||{};let n=0;for(const k in c){OPCAL[k]=c[k];n++;}for(const k in l){OPLIB[k]=l[k];n++;}saveOpCal();saveOpLib();opVar=0;dirty=true;render();}catch(e){msg.textContent=T2('Neplatný JSON: ','Invalid JSON: ')+e.message;}}));add(msg);};}
