// BUILD 189. TOKEN MODELS: a third editor next to the terrain models and the operative models (Menu > Settings > Token models).
// Every token of the game has a SHAPE: trapezoid (like the official Engage / Conceal tokens) or circle. Both are 12 mm wide by default (the width of each shape can be changed). The trapezoid has a taper (short side / long side) and a height (as a part of the width); the preview shows the token as a small solid with a thickness.
// Defaults: Engage and Conceal = trapezoid, all other tokens = circle. The choice is stored in localStorage (kt-arena-tokenmodels-v1) and can be exported / imported as JSON.
// In the game demo-ui-18 draws the tokens around the operatives with window.__tkDraw (this file) when the switch "Use token models in the game" is on (default); otherwise (or when it returns null) the old round discs are drawn.
// Only the first 7 tokens are drawn in the game today (Engage, Conceal, Blaze, Doused, Reduced APL, Orator, Injured); the other tokens of the teams (Obelisk Node, Miracle ...) have a shape ready for the time they are used.
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const KEY='kt-arena-tokenmodels-v1',TZ=16;
const SL=[['engage','Engage (příkaz)','Engage (order)',1,'trap'],['conceal','Conceal (příkaz)','Conceal (order)',1,'trap'],['blaze','Blaze','Blaze',1],['doused','Doused','Doused',1],['stun','Snížené APL (Stun)','Reduced APL (Stun)',1],['orator','Orator','Orator',1],['injured','Injured','Injured',1],
['commanding-declamation','Commanding Declamation','Commanding Declamation',0],['burning-hands','Burning Hands','Burning Hands',0],['holy-light','Holy Light','Holy Light',0],['miracle','Miracle','Miracle',0],['wreathe-in-fire','Wreathe in Fire','Wreathe in Fire',0],['imperial-cult-devotion','Imperial Cult Devotion','Imperial Cult Devotion',0],['purity-seals','Purity Seals','Purity Seals',0],['imperial-cult-symbols','Imperial Cult Symbols','Imperial Cult Symbols',0],['sanctification-orbs','Sanctification Orbs','Sanctification Orbs',0],
['obelisk-node','Obelisk Node','Obelisk Node',0],['matrix-manipulator','Matrix Manipulator','Matrix Manipulator',0],['phase-shifter','Phase Shifter','Phase Shifter',0],['molecular-breach','Molecular Breach','Molecular Breach',0],['awakened-obelisk-node','Awakened Obelisk Node','Awakened Obelisk Node',0],['reanimate','Reanimate','Reanimate',0]];
const D={shapes:{},wTrap:12,wCirc:12,taper:0.72,hr:0.78,th:1.6,on:true};
function load(){let j=null;try{j=JSON.parse(localStorage.getItem(KEY));}catch(e){}const t=JSON.parse(JSON.stringify(D));
 if(j&&typeof j==='object'){if(j.shapes&&typeof j.shapes==='object')for(const k of Object.keys(j.shapes))if(j.shapes[k]==='trap'||j.shapes[k]==='circle')t.shapes[k]=j.shapes[k];
  for(const k of['wTrap','wCirc','taper','hr','th'])if(Number.isFinite(j[k]))t[k]=j[k];if(typeof j.on==='boolean')t.on=j.on;}return t;}
let TK=load(),tkMode=false,tkSel='engage',tkReady=true,tkMsg='';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(TK));}catch(e){}};
const defShape=id=>{const s=SL.find(x=>x[0]===id);return(s&&s[4])||'circle';};
const shapeOf=id=>TK.shapes[id]||defShape(id);
const wOf=sh=>sh==='trap'?TK.wTrap:TK.wCirc;
const nameOf=id=>{const s=SL.find(x=>x[0]===id);return s?T2(s[1],s[2]):id;};
const shapeName=sh=>sh==='trap'?T2('lichoběžník','trapezoid'):T2('kruh','circle');
function poly(sh,n){if(sh==='circle'){const a=[],m=n||40;for(let i=0;i<m;i++){const t=i/m*Math.PI*2;a.push([Math.cos(t),Math.sin(t)]);}return a;}const hh=TK.hr,tp=TK.taper;return[[-1,hh],[1,hh],[tp,-hh],[-tp,-hh]];}
function pathOf(c,sh){const p=poly(sh,40);c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}
const hexRgb=h=>{const n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];};
function colsOf(k,ready){const U=window.__ui18||{},ord=k==='engage'||k==='conceal',p=ord?(U.PAL||{})[k]:U.BONE;if(!p)return{fill:'#c4a690',ring:'#6e4a3a',ink:'#2a221d'};const r=ord?ready:true;return{fill:r?p.fill:p.dfill,ring:r?p.ring:p.dring,ink:r?p.ink:p.dink};}
function artOrGlyph(c,k,sh,cl,ready){const U=window.__ui18||{},art=window.KT_TOKART;c.save();pathOf(c,sh);c.clip();
 if(art&&art.has(k)){art.draw(c,k,true);if(!ready){c.globalAlpha=0.5;c.fillStyle='#14161a';c.fillRect(-1.3,-1.3,2.6,2.6);}}
 else if(U.glyph){const gs=sh==='trap'?0.72:0.9;c.scale(gs,gs);U.glyph(k,cl.ink);}
 c.restore();}

// ---- in the game (called by demo-ui-18) ----
window.__tkDraw=function(B,x,y,rad,t,col,th){try{if(!TK.on||!window.__ui18||!window.__ui18.glyph)return null;
 const sh=shapeOf(t.k),half=wOf(sh)/25.4/2,ang=Number.isFinite(th)?th:0,ex=[Math.sin(ang),-Math.cos(ang)],ey=[Math.cos(ang),Math.sin(ang)];
 const c=proj([x,y,0.05],B),px=proj([x+half*ex[0],y+half*ex[1],0.05],B),py=proj([x+half*ey[0],y+half*ey[1],0.05],B);
 const a=px[0]-c[0],b=px[1]-c[1],cc=py[0]-c[0],d=py[1]-c[1],ready=t.ready===undefined?true:!!t.ready,cl=colsOf(t.k,ready);
 cx.save();cx.transform(a,b,cc,d,c[0],c[1]);cx.globalAlpha=0.97;pathOf(cx,sh);cx.fillStyle=cl.fill;cx.fill();artOrGlyph(cx,t.k,sh,cl,ready);
 pathOf(cx,sh);cx.strokeStyle=col;cx.lineWidth=0.16;cx.lineJoin='round';cx.stroke();cx.restore();
 return{x:c[0],y:c[1],r:Math.max(5,(Math.hypot(a,b)+Math.hypot(cc,d))/2)};}catch(e){rep('ui-117 draw',e);return null;}};

// ---- the editor ----
function tkCam(){Object.assign(CAM,{yaw:0.6,pitch:0.85,dist:15});CAM.T=[15,11,0.2];}
function paintTk(){const B=basis();studioFill();zb.fill(0);if(B.eye[2]>-0.32)prism([[8,4],[22,4],[22,18],[8,18]],-0.66,-0.32,[58,60,70],B);
 prism([[10,6],[20,6],[20,16],[10,16]],-0.32,0,[62,66,86],B);
 const sh=shapeOf(tkSel),half=wOf(sh)/25.4/2*TZ,thk=TK.th/25.4*TZ,cl=colsOf(tkSel,tkReady),pts=poly(sh,48).map(q=>[15+q[0]*half,11+q[1]*half]);
 prism(pts,0,thk,hexRgb(cl.fill),B);cx.putImageData(img,0,0);
 const zt=thk+0.004,c=proj([15,11,zt],B),px=proj([15+half,11,zt],B),py=proj([15,11+half,zt],B);
 cx.save();cx.transform(px[0]-c[0],px[1]-c[1],py[0]-c[0],py[1]-c[1],c[0],c[1]);artOrGlyph(cx,tkSel,sh,cl,tkReady);pathOf(cx,sh);cx.strokeStyle=cl.ring;cx.lineWidth=0.08;cx.lineJoin='round';cx.stroke();cx.restore();
 const w=wOf(sh),hmm=sh==='trap'?w*TK.hr:w;
 cx.save();cx.fillStyle='#fff';cx.font='bold 14px sans-serif';cx.textAlign='left';cx.fillText(nameOf(tkSel)+' · '+shapeName(sh),60,86);cx.font='12px sans-serif';
 cx.fillText(T2('šířka ','width ')+w.toFixed(1)+' mm · '+T2('výška ','height ')+hmm.toFixed(1)+' mm · '+T2('tloušťka ','thickness ')+TK.th.toFixed(1)+' mm',60,104);cx.restore();}
const _pt=paint;paint=function(now){if(mode==='models'&&tkMode){try{paintTk();}catch(e){rep('ui-117 paint',e);}return;}_pt(now);};
function numField(add,label,get,set,mn,mx,st){const w=E('div',''),i=document.createElement('input');i.type='number';i.step=st;i.min=mn;i.max=mx;i.value=get();i.style.width='80px';
 i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v)||v<mn||v>mx)return;set(v);save();render();};w.appendChild(E('span','',label+' '));w.appendChild(i);w.appendChild(E('span','',' mm'));add(w);}
function slider(add,label,get,set,mn,mx,st,fmt2){const w=E('div',''),sp=E('span','',label+' '),i=document.createElement('input'),v=E('span','',' '+fmt2(get()));i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=get();i.style.width='55%';
 i.oninput=()=>{set(+i.value);v.textContent=' '+fmt2(get());dirty=true;};i.onchange=()=>{save();render();};w.appendChild(sp);w.appendChild(i);w.appendChild(v);add(w);}
function renderTk(P,add,h){h(T2('Modely tokenů','Token models'));
 add(E('p','hint',T2('Každému tokenu ve hře přiřaď tvar: lichoběžník (jako oficiální tokeny Engage a Conceal) nebo kruh. Šířka obou tvarů je 12 mm. Vybraný token vidíš vpravo, táhnutím otáčíš pohled.','Assign a shape to every token in the game: trapezoid (like the official Engage and Conceal tokens) or circle. Both are 12 mm wide. The selected token is shown on the right; drag to rotate the view.')));
 h(T2('Tokeny ve hře dnes','Tokens drawn in the game today'));
 for(const s of SL.filter(x=>x[3]))add(btn(nameOf(s[0])+' – '+shapeName(shapeOf(s[0])),()=>{tkSel=s[0];render();},s[0]===tkSel?'ok':''));
 h(T2('Tokeny týmů (zatím se nekreslí)','Team tokens (not drawn yet)'));
 for(const s of SL.filter(x=>!x[3]))add(btn(nameOf(s[0])+' – '+shapeName(shapeOf(s[0])),()=>{tkSel=s[0];render();},s[0]===tkSel?'ok':''));
 h(nameOf(tkSel));const cur=shapeOf(tkSel),row=E('div','row');
 for(const sh of['trap','circle'])row.appendChild(btn((sh===cur?'✔ ':'')+shapeName(sh),()=>{TK.shapes[tkSel]=sh;save();render();},sh===cur?'ok':''));add(row);
 if(tkSel==='engage'||tkSel==='conceal')add(btn(tkReady?T2('Náhled: připravený (světlá strana)','Preview: ready (light side)'):T2('Náhled: vyčerpaný (tmavá strana)','Preview: expended (dark side)'),()=>{tkReady=!tkReady;render();}));
 add(btn(T2('Vrátit výchozí tvar','Reset to the default shape'),()=>{delete TK.shapes[tkSel];save();render();},'ghost'));
 h(T2('Rozměry','Size'));
 numField(add,T2('šířka lichoběžníku','trapezoid width'),()=>TK.wTrap,v=>{TK.wTrap=v;},4,40,0.5);
 numField(add,T2('průměr kruhu','circle width'),()=>TK.wCirc,v=>{TK.wCirc=v;},4,40,0.5);
 slider(add,T2('Zkušení lichoběžníku (krátká / dlouhá strana)','Trapezoid taper (short / long side)'),()=>TK.taper,v=>{TK.taper=v;},0.4,0.95,0.01,v=>Math.round(v*100)+' %');
 slider(add,T2('Výška lichoběžníku (z šířky)','Trapezoid height (of the width)'),()=>TK.hr,v=>{TK.hr=v;},0.5,1.2,0.01,v=>Math.round(v*100)+' %');
 slider(add,T2('Tloušťka','Thickness'),()=>TK.th,v=>{TK.th=v;},0.5,4,0.1,v=>v.toFixed(1)+' mm');
 h(T2('Ve hře','In the game'));
 add(btn(T2('Použít modely tokenů ve hře: ','Use token models in the game: ')+(TK.on?T2('zapnuto','on'):T2('vypnuto (staré kulaté tokeny)','off (old round discs)')),()=>{TK.on=!TK.on;save();dirty=true;render();},TK.on?'ok':''));
 h(T2('Export','Export'));const ta=document.createElement('textarea');ta.rows=5;ta.style.width='100%';
 add(btn(T2('Exportovat nastavení (kopíruje)','Export settings (copies)'),()=>{const j=JSON.stringify(TK,null,1);ta.value=j;ta.select();try{navigator.clipboard.writeText(j);}catch(e){}}));add(ta);
 add(btn(T2('Importovat nastavení z pole','Import settings from the box'),()=>{try{const j=JSON.parse(ta.value);if(!j||typeof j!=='object')throw new Error('JSON');localStorage.setItem(KEY,JSON.stringify(j));TK=load();save();tkMsg=T2('Nastavení načteno.','Settings imported.');dirty=true;render();}catch(e){tkMsg=T2('Import selhal: ','Import failed: ')+e.message;render();}}));
 if(tkMsg)add(E('p','hint',tkMsg));
 add(btn(T2('Zpět do hry','Back to the game'),()=>{tkMode=false;startKind(gameKind);},'ok'));}
const _rm=renderModels;renderModels=function(P,add,h){if(tkMode){try{renderTk(P,add,h);}catch(e){rep('ui-117 panel',e);}return;}_rm.apply(this,arguments);};

// ---- the button in the settings ----
try{const mm=document.getElementById('mmop');
 if(mm&&mm.parentNode){const b=document.createElement('button');b.id='mmtk';b.setAttribute('data-close','1');const sp=document.createElement('span'),sm=document.createElement('small');b.appendChild(sp);b.appendChild(sm);mm.parentNode.appendChild(b);
  const lab=()=>{sp.textContent=T2('Modely tokenů','Token models');sm.textContent=T2('Tvary tokenů: lichoběžník a kruh, 12 mm','Token shapes: trapezoid and circle, 12 mm');};lab();
  b.onclick=()=>{inGame=true;opMode=false;tkMode=true;mode='models';pend=null;path=[];tkCam();render();};
  const ls=document.getElementById('lsel');if(ls)ls.addEventListener('change',()=>setTimeout(lab,0));
  for(const id of['mmod','mmop']){const e2=document.getElementById(id);if(e2)e2.addEventListener('click',()=>{tkMode=false;},true);}}}catch(e){rep('ui-117 button',e);}
})();
