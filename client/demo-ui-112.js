// BUILD 180/181/183/184. TWO THINGS.
// 1) THE INFO CARDS OF THE TARGETS (#infoLayer of demo-ui-105) STAY CLOSED AFTER A SHOT until the action SHOOT is chosen again: a shoot / counteract-shoot action sets body.cardsHold (a CSS rule hides #infoLayer), a click on the Shoot action in the panels removes it.
//    Build 183: the Shoot action of the panel Akce (demo-ui-97) is a ROW (div.ar with the name in b.an), not a button; the click handler looked only for buttons, so after the first shot the cards never came back. Now a click on a button OR on a row that is not dimmed (.ar:not(.off)) counts when its name is Strelba / Shoot.
//    (Build 179 hid them only while the shot window was open.)
// 2) THE HOVER POP-UP OF THE TERRAIN, FROM THE MODEL (it replaces the answer of demo-ui-105 for the pieces that have a voxel model, i.e. strongholds and ruins).
//    The pieces are no longer blocks: the mouse is matched against the SURFACE OF THE MODEL (the set cubes of VOLKUS_VIS, their centres projected to the screen, the nearest one to the camera within about 9 px wins; the cubes are cached per piece and rebuilt when the piece is moved),
//    and the cube is described with the walk data of the piece (VOLKUS_WALK): FLOOR of a level (Ground floor / Level n, height above the table, under a roof or not, DOOR cell), WALL (with the heavy type of the piece and Blocks line of sight), BARRED window, LOW WALL that can be climbed (height in mm), TOP EDGE / ROOF, CEILING.
//    Where the mouse is over the empty part of the footprint (a courtyard, a gap in a wall) no pop-up is shown for the building itself.
//    BUILD 181: pieces WITHOUT a voxel model (rubble, fire steps, other flat pieces) are tested next to the model with their own footprint (the same convex-hull test as demo-ui-105, but every piece, not only the nearest one to the camera). The rubble that lies inside a building was never shown, because the building was nearer to the camera and won,
//    and the floor cubes of the building were hit under the mouse. Now such a piece wins when it is not farther from the camera than the cube under the mouse (plus 1.5 inch): a wall in front of it still wins, the floor and the empty space behind do not.
//    BUILD 184: nothing of this is shown while the hover pop-up of an operative (#oppop) is open (demo-ui-105 hides the terrain pop-up then; the flat pieces would have brought it back).
(()=>{
const css=document.createElement('style');
css.textContent='body.cardsHold #infoLayer{display:none!important}';
document.head.appendChild(css);
const isShoot=a=>a&&a.kind==='shoot'&&(a.type==='performAction'||a.type==='counteract');
const _da=doApply;doApply=function(a){try{if(isShoot(a))document.body.classList.add('cardsHold');}catch(e){}return _da.apply(this,arguments);};
const RE=/st[\u0159r]elb|shoot/i;
const onPick=e=>{try{const t=e.target&&e.target.closest?e.target.closest('button,.ar'):null;if(!t||t.closest('#sd')||t.closest('#actFeed'))return;
 if(t.classList.contains('ar')){if(t.classList.contains('off'))return;const n=t.querySelector('.an');if(n&&RE.test(n.textContent||''))document.body.classList.remove('cardsHold');return;}
 if(RE.test(t.textContent||''))document.body.classList.remove('cardsHold');}catch(x){}};
document.addEventListener('click',onPick,true);
// ---- 2) terrain pop-up ----
const WK=typeof VOLKUS_WALK!=='undefined'?VOLKUS_WALK:null,VS=typeof VOLKUS_VIS!=='undefined'?VOLKUS_VIS:null;
if(!WK||!VS||!VS.pieces)return;
const INCH=2.54,MMIN=25.4,cs=VS.cellIn||0.08;
const NAMES={stronghold:['Pevnost','Stronghold'],'large-ruin':['Velk\u00e1 ruina','Large ruin'],'small-ruin':['Mal\u00e1 ruina','Small ruin'],'heavy-rubble':['T\u011b\u017ek\u00e9 sutiny','Heavy rubble'],'light-rubble':['Lehk\u00e9 sutiny','Light rubble'],'fire-step':['Palebn\u00fd schod','Fire step']};
const TYPES={heavy:['T\u011b\u017ek\u00fd kryt (Heavy)','Heavy cover','#e5534b'],light:['Lehk\u00fd kryt (Light)','Light cover','#e8c34a'],vantage:['Vantage point','Vantage point','#7aa7c7'],insignificant:['Insignificant','Insignificant','#98a0a8'],exposed:['Exposed','Exposed','#98a0a8']};
const d64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
function unrle(s,total){const src=d64(s),out=new Uint8Array(total);let i=0,o=0;while(i<src.length){const v=src[i++];if(v){out[o++]=v;continue;}let n=0,sh=0,b;do{b=src[i++];n+=(b&127)*2**sh;sh+=7;}while(b&128);o+=n;}return out;}
function plOf(id){try{const e=LAYOUT.find(x=>x.id===id);if(!e)return null;const p=WK.pieces[id];let q=null;try{q=placementOf(VOLKUS.features.find(x=>x.id===id),e);}catch(_){}
 const wCm=(q&&q.wCm)||e.wCm||p.footprintCm[0],hCm=(q&&q.hCm)||e.hCm||p.footprintCm[1],gw=p.nx*WK.cellCm,odd=Math.abs(gw-p.footprintCm[1])<Math.abs(gw-p.footprintCm[0])-1e-6;return{id,x:e.x,y:e.y,rot:e.rot||0,wCm,hCm,odd};}catch(e){return null;}}
function fromCm(pl,X,Z){const a=pl.rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lx=pl.odd?pl.wCm/2-Z:X-pl.wCm/2,lz=pl.odd?X-pl.hCm/2:Z-pl.hCm/2,ix=lx/INCH,iz=lz/INCH;return[pl.x+ix*c-iz*s,pl.y+ix*s+iz*c];}
const SC=new Map();
function build(id){const P=VS.pieces[id],WP=WK.pieces[id],pl=plOf(id);if(!P||!P.solid||!WP||!pl)return null;
 const key=[pl.x,pl.y,pl.rot,pl.wCm,pl.hCm,pl.odd].join('|');let C=SC.get(id);if(C&&C.key===key)return C;
 const nx=P.nx,ny=P.ny,nz=P.nz,tot=nx*ny*nz,solid=unrle(P.solid,Math.ceil(tot/8)),bar=P.bar?unrle(P.bar,Math.ceil(tot/8)):null,bit=(a,k)=>(a[k>>3]>>(k&7))&1;
 const S=(ix,iy,iz)=>ix>=0&&iy>=0&&iz>=0&&ix<nx&&iy<ny&&iz<nz&&bit(solid,(iy*nz+iz)*nx+ix)===1;
 const bx=[],by=[],bz=[],vi=[],fl=[];
 for(let iy=0;iy<ny;iy++)for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){const k=(iy*nz+iz)*nx+ix,isB=!!(bar&&bit(bar,k)===1);if(!isB&&bit(solid,k)!==1)continue;
  const up=!S(ix,iy+1,iz),dn=!S(ix,iy-1,iz),sd=!S(ix-1,iy,iz)||!S(ix+1,iy,iz)||!S(ix,iy,iz-1)||!S(ix,iy,iz+1);if(!isB&&!up&&!dn&&!sd)continue;
  const q=fromCm(pl,(ix+0.5)*cs*INCH,(iz+0.5)*cs*INCH);bx.push(q[0]);by.push(q[1]);bz.push((iy+0.5)*cs);vi.push(ix,iy,iz);fl.push((up?1:0)|(dn?2:0)|(sd?4:0)|(isB?8:0));}
 const corners=[];for(const X of[0,nx*cs*INCH])for(const Z of[0,nz*cs*INCH])for(const y of[0,ny*cs]){const q=fromCm(pl,X,Z);corners.push([q[0],q[1],y]);}
 C={key,id,n:bx.length,bx:Float32Array.from(bx),by:Float32Array.from(by),bz:Float32Array.from(bz),vi:Int16Array.from(vi),fl:Uint8Array.from(fl),S,nx,ny,nz,WP,corners,
  cells:WP.levels.map(L=>d64(L.cells)),doors:WP.levels.map(L=>L.door?d64(L.door):null),ob:WP.ob?d64(WP.ob):null};
 SC.set(id,C);return C;}
const lvName=(WP,k)=>WP.levels[k].yCm<1.5?T2('P\u0159\u00edzem\u00ed','Ground floor'):T2('Patro ','Level ')+k;
function describe(C,i){const WP=C.WP,ix=C.vi[i*3],iy=C.vi[i*3+1],iz=C.vi[i*3+2],f=C.fl[i],Xc=(ix+0.5)*cs*INCH,Zc=(iz+0.5)*cs*INCH,mm=(iy+0.5)*cs*MMIN,gx=Math.floor(Xc/WK.cellCm),gz=Math.floor(Zc/WK.cellCm),gi=gz*WP.nx+gx,okc=gx>=0&&gz>=0&&gx<WP.nx&&gz<WP.nz;
 let lvl=0;WP.levels.forEach((L,k)=>{if(mm>=L.yCm*10-4)lvl=k;});
 let kind='wall',fk=-1;
 if(f&8)kind='bar';
 else if(f&1){WP.levels.forEach((L,k)=>{if(fk<0&&Math.abs(mm-L.yCm*10)<=4.5&&okc&&C.cells[k][gi]!==255)fk=k;});kind=fk>=0?'floor':'top';}
 else if(f&4)kind='wall';else kind='ceil';
 let low=0;if(kind==='wall'&&C.ob&&okc){const h=C.ob[gi];if(h>0&&mm<=h+4)low=h;}
 let door=false,under=false;
 if(kind==='floor'){door=!!(C.doors[fk]&&okc&&C.doors[fk][gi]===1);for(let y2=iy+8;y2<C.ny;y2++)if(C.S(ix,y2,iz)){under=true;break;}lvl=fk;}
 return{kind:low?'low':kind,level:lvl,mm,low,door,under};}
function pick(px,py,B,rad){let best=null;const r2=rad*rad;
 for(const id of Object.keys(VS.pieces)){let C=null;try{C=build(id);}catch(e){C=null;}if(!C)continue;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,all=true;for(const q of C.corners){const p=proj(q,B);if(p[2]<0.4){all=false;break;}if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
  if(all&&(px<x0-rad||px>x1+rad||py<y0-rad||py>y1+rad))continue;
  for(let i=0;i<C.n;i++){const p=proj([C.bx[i],C.by[i],C.bz[i]],B);if(p[2]<0.4)continue;const dx=p[0]-px,dy=p[1]-py;if(dx*dx+dy*dy<=r2&&(!best||p[2]<best.d))best={C,i,d:p[2]};}}
 return best;}
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 lo.pop();up.pop();return lo.concat(up);}
function inHull(H,x,y){for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<0)return false;}return H.length>2;}
function flatPick(px,py,B){let best=null;
 for(const t of(typeof TERRAIN!=='undefined'?TERRAIN:[])){if(VS.pieces[t.id])continue;const h=t.h||1,pts=[];let ok=true,cx0=0,cy0=0;
  for(const p of t.poly){cx0+=p[0]/t.poly.length;cy0+=p[1]/t.poly.length;for(const z of[0,h]){const q=proj([p[0],p[1],z],B);if(q[2]<0.4){ok=false;break;}pts.push([q[0],q[1]]);}if(!ok)break;}
  if(!ok||!inHull(hull(pts),px,py))continue;const d=proj([cx0,cy0,h/2],B)[2];if(!best||d<best.d)best={t,d};}
 return best;}
function showFlat(tp,e,T){const en=(typeof getLang==='function'&&getLang()==='en'),L=en?1:0,nm=NAMES[T.featureType]||[T.featureType,T.featureType];tp.innerHTML='';
 const tt=document.createElement('div');tt.className='tt';tt.textContent=nm[L];tp.appendChild(tt);
 const tg=document.createElement('div');tg.className='tg';for(const ty of(T.types||[])){const d=TYPES[ty]||[ty,ty,'#98a0a8'],s=document.createElement('span');s.textContent=d[L];s.style.setProperty('--c',d[2]);tg.appendChild(s);}tp.appendChild(tg);
 if(T.opaque){const s=document.createElement('div');s.className='ts';s.textContent=T2('Blokuje v\u00fdhled','Blocks line of sight');tp.appendChild(s);}
 place(tp,e);}
function place(t,e){t.style.display='block';const w=t.offsetWidth,h=t.offsetHeight;let x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-12;if(y+h>innerHeight-8)y=e.clientY-h-12;t.style.left=Math.max(8,x)+'px';t.style.top=Math.max(8,y)+'px';}
const voxNames=new Set();try{for(const t of TERRAIN)if(VS.pieces[t.id]){const n=NAMES[t.featureType];if(n){voxNames.add(n[0]);voxNames.add(n[1]);}}}catch(e){}
const tip=()=>document.getElementById('terrTip');
function show(t,e,res){const en=(typeof getLang==='function'&&getLang()==='en'),L=en?1:0;t.innerHTML='';
 const T=(typeof TERRAIN!=='undefined'?TERRAIN:[]).find(x=>x.id===res.C.id)||{},nm=NAMES[T.featureType]||[res.C.id,res.C.id],d=describe(res.C,res.i),WP=res.C.WP;
 const tt=document.createElement('div');tt.className='tt';tt.textContent=nm[L];t.appendChild(tt);
 const tg=document.createElement('div');tg.className='tg';const tag=(txt,col)=>{const s=document.createElement('span');s.textContent=txt;s.style.setProperty('--c',col||'#98a0a8');tg.appendChild(s);};
 const KIND={floor:[T2('Podlaha','Floor'),'#7fdc8a'],wall:[T2('Ze\u010f','Wall'),'#e5534b'],bar:[T2('Okno s m\u0159\u00ed\u017eemi (Barred)','Barred window'),'#e8c34a'],low:[T2('N\u00edzk\u00e1 ze\u010f','Low wall'),'#e8c34a'],top:[T2('Horn\u00ed hrana / st\u0159echa','Top edge / roof'),'#7aa7c7'],ceil:[T2('Strop / spodek podlahy','Ceiling / underside'),'#98a0a8']};
 if(d.door)tag(T2('Dve\u0159e','Door'),'#6fb4f0');else tag(KIND[d.kind][0],KIND[d.kind][1]);
 tag(lvName(WP,Math.min(d.level,WP.levels.length-1))+' \u00b7 '+(d.mm/MMIN).toFixed(1)+'\u2033','#98a0a8');
 if(d.under)tag(T2('Pod st\u0159echou','Under a roof'),'#98a0a8');
 if(d.kind==='wall'||d.kind==='bar')for(const ty of(T.types||[])){const x=TYPES[ty]||[ty,ty,'#98a0a8'];tag(x[L],x[2]);}
 t.appendChild(tg);
 const note=txt=>{const s=document.createElement('div');s.className='ts';s.textContent=txt;t.appendChild(s);};
 if(d.kind==='wall'&&T.opaque)note(T2('Blokuje v\u00fdhled','Blocks line of sight'));
 if(d.kind==='bar')note(T2('P\u0159es m\u0159\u00ed\u017ee je vid\u011bt jen ze vzd\u00e1lenosti do 1\u2033 od z\u00e1kladny','You can see through the bars only from within 1\u2033 of a base'));
 if(d.kind==='low')note(T2('Lze p\u0159el\u00e9zt (v\u00fd\u0161ka '+Math.round(d.low)+' mm, nejv\u00edce 78 mm)','Can be climbed over (height '+Math.round(d.low)+' mm, at most 78 mm)'));
 if(d.door)note(T2('Vstup do dve\u0159\u00ed ze zem\u011b stoj\u00ed 1\u2033 nav\u00edc','Entering a door from the ground costs 1\u2033 extra'));
 place(t,e);}
let last={t:0,x:-99,y:-99,res:null,fl:null};
cv.addEventListener('pointermove',e=>{try{if(e.buttons||mode!=='game'||typeof TERRAIN==='undefined')return;const t=tip();if(!t)return;
 const op=document.getElementById('oppop');if(op&&op.style.display==='block')return;
 const now=performance.now();let res=last.res,fl=last.fl;
 if(now-last.t>50||Math.hypot(e.clientX-last.x,e.clientY-last.y)>3){const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height,k=W/(innerWidth||W),B=basis();res=pick(px,py,B,9*k);fl=flatPick(px,py,B);last={t:now,x:e.clientX,y:e.clientY,res,fl};}
 if(fl&&(!res||fl.d<=res.d+1.5)){showFlat(t,e,fl.t);return;}
 if(t.style.display!=='block')return;
 if(res)show(t,e,res);else{const tt=t.querySelector('.tt');if(tt&&voxNames.has(tt.textContent))t.style.display='none';}}catch(x){}});
})();
