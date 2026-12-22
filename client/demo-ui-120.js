// BUILD 194. TOKEN ROSTER. In the token editor (demo-ui-117) every token can get a MODEL from the model libraries (the same textured 3D models as in the operative editor: Equipment, Sanctifiers, Canoptek Circle, Battleclade, Vespid Stingwings).
// The panel "Token model from the library" is inserted before the sizes: tabs of the libraries, a search box, a grid of thumbnails (30 per page), the view (from above / from the front), the rotation by 90 degrees and the zoom.
// The chosen model is rendered ONCE to a 128 x 128 picture (the textured rasteriser of demo-ui-49, as in the thumbnails) which is stored with the choice (localStorage kt-arena-tokenmdl-v1) and drawn on the token in the editor and in the game: demo-ui-117 asks window.KT_TOKART for
// the art of a token, and this file puts itself in front of it (a token without a chosen model keeps its old art / glyph). The shape and the size of the token (12 mm) stay as set in the editor. It needs window.__tk of demo-ui-117 (tkMode, tkSel).
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const KEY='kt-arena-tokenmdl-v1',PER=30;
let MD={};try{MD=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){MD={};}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(MD));}catch(e){rep('ui-120 save',e);}};
const LIBS=[['equip','Vybavení','Equipment'],['sanctifiers','Sanctifiers','Sanctifiers'],['canoptek-circle','Canoptek Circle','Canoptek Circle'],['battleclade','Battleclade','Battleclade'],['vespids-stingwing','Vespid Stingwings','Vespid Stingwings']];
let lib='equip',page=0,filt='';
const IMG=new Map();
const iconImg=u=>{if(!u)return null;let im=IMG.get(u);if(!im){im=new Image();im.onload=()=>{dirty=true;};im.src=u;IMG.set(u,im);}return im.complete&&im.naturalWidth?im:null;};
const A0=window.KT_TOKART,AW=Object.create(A0||Object.prototype);
const imgOf=k=>{const e=MD[k];return e&&e.img?iconImg(e.img):null;};
AW.has=function(k){return !!imgOf(k)||!!(A0&&A0.has&&A0.has(k));};
AW.draw=function(c,k,full){const im=imgOf(k);if(im){c.drawImage(im,-1,-1,2,2);return;}if(A0&&A0.draw)return A0.draw.apply(A0,arguments);};
window.KT_TOKART=AW;
function mkIcon(e){const m=libModel(e.k);if(!m)return false;if(!m.txh||!m.txh.mips){texStart(m);return false;}
 const saved={...CAM};let ok=false;
 try{const top=e.view!=='front',zm=e.zoom||1;Object.assign(CAM,{yaw:(e.yaw||0)*Math.PI/180,pitch:top?1.5:0.4,dist:14});
  const k=6.4*zm/(top?Math.max(m.ext[0],m.ext[2]):m.ext[1]);CAM.T=[15,11,top?0:m.ext[1]*k/2];
  const B=basis(),vs=[];for(let i=0;i<m.v.length;i+=3)vs.push([15+m.v[i]*k,11+m.v[i+2]*k,m.v[i+1]*k]);
  buf32.fill(0xff1c1812);zb.fill(0);
  if(drawTexMesh(m,vs,B,1)){cx.putImageData(img,0,0);const c=document.createElement('canvas');c.width=c.height=128;const ch=H*0.62;c.getContext('2d').drawImage(cv,W/2-ch/2,H/2-ch/2,ch,ch,0,0,128,128);e.img=c.toDataURL('image/png');ok=true;}}
 catch(err){rep('ui-120 icon',err);}
 Object.assign(CAM,saved);dirty=true;return ok;}
function roster(add,h){const sel=window.__tk.sel(),e=MD[sel];
 h(T2('Model tokenu z knihovny','Token model from the library'));
 add(E('p','hint',T2('Vyber 3D model z knihovny, jeho obrázek se vykreslí na token v editoru i ve hře. Tvar a rozměr tokenu zůstává.','Pick a 3D model from the library; its picture is drawn on the token in the editor and in the game. The shape and size of the token stay.')));
 if(e&&!e.img)mkIcon(e);
 const tabs=E('div','row');for(const[sl,cs,en]of LIBS)tabs.appendChild(btn(T2(cs,en),()=>{lib=sl;page=0;render();},sl===lib?'ok':''));add(tabs);
 const L=libLoad(lib);
 if(L.state==='loading')add(E('p','hint',T2('Načítám modely…','Loading models…')));
 else if(L.state==='error')add(E('p','hint',T2('Modely se nepodařilo načíst (soubor models/models-team-'+lib+'.js).','Could not load the models (models/models-team-'+lib+'.js).')));
 else{
  const fi=document.createElement('input');fi.type='search';fi.placeholder=T2('Hledat model…','Search model…');fi.value=filt;fi.style.width='100%';fi.onchange=()=>{filt=fi.value.trim().toLowerCase();page=0;render();};add(fi);
  const list=L.list.filter(m=>!filt||String(m.name||m.id).toLowerCase().includes(filt)||(m.names||[]).some(n=>String(n).toLowerCase().includes(filt)));
  const pages=Math.max(1,Math.ceil(list.length/PER));page=Math.min(page,pages-1);
  add(E('p','hint',list.length+' '+T2('modelů','models')+' · '+(page+1)+'/'+pages));
  const grid=E('div','');grid.style.cssText='display:flex;flex-wrap:wrap;gap:4px';
  for(const m of list.slice(page*PER,(page+1)*PER)){const on=!!e&&e.k===lib+':'+m.id,c=E('div','');c.style.cssText='width:112px;cursor:pointer;border:2px solid '+(on?'#f47d44':'#444')+';font-size:11px;text-align:center;background:#1c1812';
   const t=libThumb(m);if(t){const im=document.createElement('img');im.src=t;im.style.width='100%';c.appendChild(im);}else{const ph=E('div','','…');ph.style.height='70px';c.appendChild(ph);}
   c.appendChild(E('div','',String(m.name||m.id).slice(0,22)));
   c.onclick=()=>{const p=MD[sel];MD[sel]={k:lib+':'+m.id,view:p?p.view:'top',yaw:p?p.yaw:0,zoom:p?p.zoom:1,img:''};mkIcon(MD[sel]);save();dirty=true;render();};grid.appendChild(c);}
  add(grid);
  const pr=E('div','row');pr.appendChild(btn('‹',()=>{page=Math.max(0,page-1);render();},page?'':'ghost'));pr.appendChild(btn('›',()=>{page=Math.min(pages-1,page+1);render();},page<pages-1?'':'ghost'));add(pr);}
 if(e){const mdl=libModel(e.k);add(E('p','hint',T2('Vybráno: ','Selected: ')+(mdl?(mdl.name||mdl.id):e.k)+(e.img?'':' · '+T2('textura se načítá…','texture is loading…'))));
  const ctl=E('div','row');
  ctl.appendChild(btn(e.view==='front'?T2('Pohled: zepředu','View: front'):T2('Pohled: shora','View: from above'),()=>{e.view=e.view==='front'?'top':'front';e.img='';mkIcon(e);save();render();}));
  ctl.appendChild(btn(T2('Otočit o 90°','Rotate 90°'),()=>{e.yaw=((e.yaw||0)+90)%360;e.img='';mkIcon(e);save();render();}));add(ctl);
  const w=E('div',''),sp=E('span','',T2('Přiblížení ','Zoom ')),zi=document.createElement('input'),zv=E('span','',' '+Math.round((e.zoom||1)*100)+' %');zi.type='range';zi.min=0.5;zi.max=1.8;zi.step=0.05;zi.value=e.zoom||1;zi.style.width='55%';
  zi.oninput=()=>{zv.textContent=' '+Math.round(+zi.value*100)+' %';};zi.onchange=()=>{e.zoom=+zi.value;e.img='';mkIcon(e);save();render();};w.appendChild(sp);w.appendChild(zi);w.appendChild(zv);add(w);
  add(btn(T2('Bez modelu (původní grafika)','No model (the old art)'),()=>{delete MD[sel];save();dirty=true;render();},'ghost'));}}
const _rm=renderModels;renderModels=function(P,add,h){if(!(window.__tk&&window.__tk.on()))return _rm.apply(this,arguments);
 let done=false;const h2=t=>{if(!done&&t===T2('Rozměry','Size')){done=true;try{roster(add,h);}catch(e){rep('ui-120 roster',e);}}return h(t);};
 const r=_rm.call(this,P,add,h2);if(!done){try{roster(add,h);}catch(e){rep('ui-120 roster',e);}}return r;};
})();
