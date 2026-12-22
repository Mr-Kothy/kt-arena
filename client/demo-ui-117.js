// BUILD 191. TOKEN MODELS (editor next to the terrain and operative models: Menu > Settings > Token models), second version.
// Every token of the game has a SHAPE: the official ROUNDED TRAPEZOID of the Engage / Conceal tokens - a cut-out of a donut (a ring segment: a convex outer arc, a concave inner arc, two straight sides) - or a CIRCLE. Both are 12 mm wide by default (the width of each shape can be changed). The ring segment has a span (the angle of the cut) and an inner radius (as a part of the outer one).
// The tokens are divided by factions: General, Sanctifiers, Canoptek Circle, Battleclade, Vespid Stingwings, XV26 Stealth Battlesuits, Equipment. A dot marks the tokens that demo-ui-18 draws in the game today (Engage, Conceal, Injured, Reduced APL, Blaze, Doused, Orator).
// Defaults: Engage and Conceal = ring segment, all other tokens = circle. Stored in localStorage (kt-arena-tokenmodels-v2); export / import as JSON.
// Arrows in the preview: circle = where UP is (in the game up points away from the operative); rounded trapezoid = the side that adjoins the operative (the inner, concave arc) with the base it hugs drawn dashed.
// Build 194: window.__tk = {on, sel} (is the editor open, which token is selected) for the token roster of demo-ui-120, which also puts itself in front of window.KT_TOKART (the art of a token).
(()=>{
const rep=(t,e)=>{try{window.__ktReport&&window.__ktReport(t,e);}catch(x){}};
const KEY='kt-arena-tokenmodels-v2',TZ=16;
const G=[
{id:'all',cs:'Obecné (všechny týmy)',en:'General (all teams)',items:[['engage','Engage (příkaz)','Engage (order)',1,'trap'],['conceal','Conceal (příkaz)','Conceal (order)',1,'trap'],['injured','Injured','Injured',1],['stun','Snížené APL (Stun)','Reduced APL (Stun)',1]]},
{id:'sanct',cs:'Sanctifiers',en:'Sanctifiers',items:[['blaze','Blaze','Blaze',1],['doused','Doused','Doused',1],['orator','Orator','Orator',1],['commanding-declamation','Commanding Declamation','Commanding Declamation',0],['burning-hands','Burning Hands','Burning Hands',0],['holy-light','Holy Light','Holy Light',0],['miracle','Miracle','Miracle',0],['wreathe-in-fire','Wreathe in Fire','Wreathe in Fire',0],['imperial-cult-devotion','Imperial Cult Devotion','Imperial Cult Devotion',0],['purity-seals','Purity Seals','Purity Seals',0],['imperial-cult-symbols','Imperial Cult Symbols','Imperial Cult Symbols',0],['sanctification-orbs','Sanctification Orbs','Sanctification Orbs',0]]},
{id:'canop',cs:'Canoptek Circle',en:'Canoptek Circle',items:[['obelisk-node','Obelisk Node','Obelisk Node',0],['awakened-obelisk-node','Awakened Obelisk Node','Awakened Obelisk Node',0],['matrix-manipulator','Matrix Manipulator','Matrix Manipulator',0],['phase-shifter','Phase Shifter','Phase Shifter',0],['molecular-breach','Molecular Breach','Molecular Breach',0],['reanimate','Reanimate','Reanimate',0]]},
{id:'bclade',cs:'Battleclade',en:'Battleclade',items:[['omniscanner','Omniscanner','Omniscanner',0],['prioritised-acquisition','Prioritised Acquisition','Prioritised Acquisition',0],['gaze-of-the-omnissiah','Gaze of the Omnissiah','Gaze of the Omnissiah',0],['mechanosuture-array','Mechanosuture Array','Mechanosuture Array',0],['network-counteract','Network Counteract','Network Counteract',0],['breach','Breach','Breach',0]]},
{id:'vesp',cs:'Vespid Stingwings',en:'Vespid Stingwings',items:[['communion-point','Communion (body)','Communion points',0]]},
{id:'xv26',cs:'XV26 Stealth Battlesuits',en:'XV26 Stealth Battlesuits',items:[['markerlight','Markerlight','Markerlight',0],['ambush','Ambush marker','Ambush marker',0]]},
{id:'equip',cs:'Vybavení',en:'Equipment',items:[['eq-ammo','Ammo Cache','Ammo Cache',0],['eq-comms','Comms Device','Comms Device',0],['eq-mine','Mine','Mine',0],['eq-smoke','Smoke grenade','Smoke grenade',0],['eq-stun','Stun grenade','Stun grenade',0],['eq-frag','Frag grenade','Frag grenade',0],['eq-krak','Krak grenade','Krak grenade',0]]}];
const SL=G.flatMap(g=>g.items);
const D={shapes:{},wTrap:12,wCirc:12,span:70,inner:0.5,th:1.6,on:true};
function load(){let j=null;try{j=JSON.parse(localStorage.getItem(KEY));}catch(e){}const t=JSON.parse(JSON.stringify(D));
 if(j&&typeof j==='object'){if(j.shapes&&typeof j.shapes==='object')for(const k of Object.keys(j.shapes))if(j.shapes[k]==='trap'||j.shapes[k]==='circle')t.shapes[k]=j.shapes[k];
  for(const k of['wTrap','wCirc','span','inner','th'])if(Number.isFinite(j[k]))t[k]=j[k];if(typeof j.on==='boolean')t.on=j.on;}return t;}
let TK=load(),tkMode=false,tkSel='engage',tkReady=true,tkMsg='';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(TK));}catch(e){}};
const defShape=id=>{const s=SL.find(x=>x[0]===id);return(s&&s[4])||'circle';};
const shapeOf=id=>TK.shapes[id]||defShape(id);
const wOf=sh=>sh==='trap'?TK.wTrap:TK.wCirc;
const nameOf=id=>{const s=SL.find(x=>x[0]===id);return s?T2(s[1],s[2]):id;};
const shapeName=sh=>sh==='trap'?T2('zaoblený lichoběžník','rounded trapezoid'):T2('kruh','circle');
function poly(sh,n){const m0=n||40;
 if(sh==='circle'){const a=[];for(let i=0;i<m0;i++){const t=i/m0*Math.PI*2;a.push([Math.cos(t),Math.sin(t)]);}return a;}
 const al=Math.min(75,Math.max(20,TK.span/2))*Math.PI/180,R=1/Math.sin(al),r=R*Math.min(0.9,Math.max(0.1,TK.inner)),m=Math.max(6,Math.round(m0/2)),pts=[];
 for(let i=0;i<=m;i++){const t=-al+2*al*i/m;pts.push([R*Math.sin(t),R*Math.cos(t)]);}
 for(let i=m;i>=0;i--){const t=-al+2*al*i/m;pts.push([r*Math.sin(t),r*Math.cos(t)]);}
 const y0=(R+r*Math.cos(al))/2;return pts.map(q=>[q[0],q[1]-y0]);}
function heightUnits(){const al=Math.min(75,Math.max(20,TK.span/2))*Math.PI/180,R=1/Math.sin(al),r=R*Math.min(0.9,Math.max(0.1,TK.inner));return R-r*Math.cos(al);}
function pathOf(c,sh){const p=poly(sh,40);c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}
const hexRgb=h=>{const n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];};
function colsOf(k,ready){const U=window.__ui18||{},ord=k==='engage'||k==='conceal',p=ord?(U.PAL||{})[k]:U.BONE;if(!p)return{fill:'#c4a690',ring:'#6e4a3a',ink:'#2a221d'};const r=ord?ready:true;return{fill:r?p.fill:p.dfill,ring:r?p.ring:p.dring,ink:r?p.ink:p.dink};}
function artOrGlyph(c,k,sh,cl,ready){const U=window.__ui18||{},art=window.KT_TOKART;c.save();pathOf(c,sh);c.clip();
 if(art&&art.has(k)){art.draw(c,k,true);if(!ready){c.globalAlpha=0.5;c.fillStyle='#14161a';c.fillRect(-1.6,-1.6,3.2,3.2);}}
 else if(U.glyph){const gs=sh==='trap'?0.5:0.9;c.scale(gs,gs);U.glyph(k,cl.ink);}
 c.restore();}

// ---- in the game (called by demo-ui-18) ----
window.__tkDraw=function(B,x,y,rad,t,col,th){try{if(!TK.on||!window.__ui18||!window.__ui18.glyph)return null;
 const sh=shapeOf(t.k),half=wOf(sh)/25.4/2,ang=Number.isFinite(th)?th:0,sg=sh==='circle'?-1:1,ex=[sg*Math.sin(ang),-sg*Math.cos(ang)],ey=[sg*Math.cos(ang),sg*Math.sin(ang)];
 const c=proj([x,y,0.05],B),px=proj([x+half*ex[0],y+half*ex[1],0.05],B),py=proj([x+half*ey[0],y+half*ey[1],0.05],B);
 const a=px[0]-c[0],b=px[1]-c[1],cc=py[0]-c[0],d=py[1]-c[1],ready=t.ready===undefined?true:!!t.ready,cl=colsOf(t.k,ready);
 cx.save();cx.transform(a,b,cc,d,c[0],c[1]);cx.globalAlpha=0.97;pathOf(cx,sh);cx.fillStyle=cl.fill;cx.fill();artOrGlyph(cx,t.k,sh,cl,ready);
 pathOf(cx,sh);cx.strokeStyle=col;cx.lineWidth=0.16;cx.lineJoin='round';cx.stroke();cx.restore();
 return{x:c[0],y:c[1],r:Math.max(5,(Math.hypot(a,b)+Math.hypot(cc,d))/2)};}catch(e){rep('ui-117 draw',e);return null;}};

// ---- the editor ----
function tkCam(){Object.assign(CAM,{yaw:0.6,pitch:0.85,dist:15});CAM.T=[15,11,0.2];}
function ring(){const al=Math.min(75,Math.max(20,TK.span/2))*Math.PI/180,R=1/Math.sin(al),r=R*Math.min(0.9,Math.max(0.1,TK.inner));return{al,R,r,y0:(R+r*Math.cos(al))/2,H:R-r*Math.cos(al)};}
function guide(B,zt,half,sh){const P=(x,y)=>proj([15+x*half,11+y*half,zt+0.03],B);
 const seg=(a,b,col,w,dash)=>{const p=P(a[0],a[1]),q=P(b[0],b[1]);cx.setLineDash(dash||[]);cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke();};
 const head=(a,b,col)=>{const p=P(a[0],a[1]),q=P(b[0],b[1]),an=Math.atan2(q[1]-p[1],q[0]-p[0]),L=16;cx.setLineDash([]);cx.fillStyle=col;cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(q[0]-L*Math.cos(an-0.4),q[1]-L*Math.sin(an-0.4));cx.lineTo(q[0]-L*Math.cos(an+0.4),q[1]-L*Math.sin(an+0.4));cx.closePath();cx.fill();};
 const txt=(a,t,col)=>{const p=P(a[0],a[1]);cx.setLineDash([]);cx.fillStyle=col;cx.font='bold 13px sans-serif';cx.textAlign='center';cx.fillText(t,p[0],p[1]-10);};
 cx.save();cx.lineCap='round';cx.lineJoin='round';
 if(sh==='circle'){const a=[0,0.3],b=[0,-1.9];seg(a,b,'#ffd23f',4);head(a,b,'#ffd23f');txt(b,T2('NAHORU (ve hře směřuje od operativce)','UP (points away from the operative in the game)'),'#ffd23f');}
 else{const g=ring(),c=[0,-g.y0];cx.setLineDash([6,5]);cx.strokeStyle='#8fd0ff';cx.lineWidth=2;cx.beginPath();for(let i=0;i<=48;i++){const t=i/48*Math.PI*2,q=P(c[0]+g.r*Math.cos(t),c[1]+g.r*Math.sin(t));i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}cx.stroke();
  const a=[0,0],b=[0,c[1]];seg(a,b,'#ffd23f',4);head(a,b,'#ffd23f');txt([0,c[1]-g.r-0.6],T2('K OPERATIVCI (touto stranou přilehne)','TOWARDS THE OPERATIVE (this side adjoins it)'),'#ffd23f');}
 cx.restore();}
function paintTk(){const B=basis();studioFill();zb.fill(0);if(B.eye[2]>-0.32)prism([[8,4],[22,4],[22,18],[8,18]],-0.66,-0.32,[58,60,70],B);
 prism([[10,6],[20,6],[20,16],[10,16]],-0.32,0,[62,66,86],B);
 const sh=shapeOf(tkSel),half=wOf(sh)/25.4/2*TZ,thk=TK.th/25.4*TZ,cl=colsOf(tkSel,tkReady),pts=poly(sh,48).map(q=>[15+q[0]*half,11+q[1]*half]);
 prism(pts,0,thk,hexRgb(cl.fill),B);cx.putImageData(img,0,0);
 const zt=thk+0.004,c=proj([15,11,zt],B),px=proj([15+half,11,zt],B),py=proj([15,11+half,zt],B);
 cx.save();cx.transform(px[0]-c[0],px[1]-c[1],py[0]-c[0],py[1]-c[1],c[0],c[1]);artOrGlyph(cx,tkSel,sh,cl,tkReady);pathOf(cx,sh);cx.strokeStyle=cl.ring;cx.lineWidth=0.08;cx.lineJoin='round';cx.stroke();cx.restore();
 guide(B,zt,half,sh);
 const w=wOf(sh),hmm=sh==='trap'?w/2*heightUnits():w;
 cx.save();cx.fillStyle='#fff';cx.font='bold 14px sans-serif';cx.textAlign='left';cx.fillText(nameOf(tkSel)+' · '+shapeName(sh),60,86);cx.font='12px sans-serif';
 cx.fillText(T2('šířka ','width ')+w.toFixed(1)+' mm · '+T2('výška ','height ')+hmm.toFixed(1)+' mm · '+T2('tloušťka ','thickness ')+TK.th.toFixed(1)+' mm',60,104);cx.restore();}
const _pt=paint;paint=function(now){if(mode==='models'&&tkMode){try{paintTk();}catch(e){rep('ui-117 paint',e);}return;}_pt(now);};
function numField(add,label,get,set,mn,mx,st){const w=E('div',''),i=document.createElement('input');i.type='number';i.step=st;i.min=mn;i.max=mx;i.value=get();i.style.width='80px';
 i.onchange=()=>{const v=parseFloat(i.value);if(!isFinite(v)||v<mn||v>mx)return;set(v);save();render();};w.appendChild(E('span','',label+' '));w.appendChild(i);w.appendChild(E('span','',' mm'));add(w);}
function slider(add,label,get,set,mn,mx,st,fmt2){const w=E('div',''),sp=E('span','',label+' '),i=document.createElement('input'),v=E('span','',' '+fmt2(get()));i.type='range';i.min=mn;i.max=mx;i.step=st;i.value=get();i.style.width='55%';
 i.oninput=()=>{set(+i.value);v.textContent=' '+fmt2(get());dirty=true;};i.onchange=()=>{save();render();};w.appendChild(sp);w.appendChild(i);w.appendChild(v);add(w);}
function renderTk(P,add,h){h(T2('Modely tokenů','Token models'));
 add(E('p','hint',T2('Každému tokenu přiřaď tvar: zaoblený lichoběžník (výiseč z donutu, jako oficiální tokeny Engage a Conceal) nebo kruh. Šířka obou tvarů je 12 mm. Tečka ● značí tokeny, které hra dnes kreslí. Vybraný token vidíš vpravo, šípka ukazuje, kde je nahoru (kruh) a která strana přilehne k operativci (lichoběžník). Táhnutím otáčíš pohled.','Assign a shape to every token: rounded trapezoid (a cut-out of a donut, like the official Engage and Conceal tokens) or circle. Both are 12 mm wide. A dot ● marks the tokens the game draws today. The selected token is shown on the right; the arrow shows where up is (circle) and which side adjoins the operative (trapezoid). Drag to rotate the view.')));
 for(const g of G){h(T2(g.cs,g.en));for(const s of g.items)add(btn((s[3]?'● ':'')+nameOf(s[0])+' – '+shapeName(shapeOf(s[0])),()=>{tkSel=s[0];render();},s[0]===tkSel?'ok':''));}
 h(nameOf(tkSel));const cur=shapeOf(tkSel),row=E('div','row');
 for(const sh of['trap','circle'])row.appendChild(btn((sh===cur?'✔ ':'')+shapeName(sh),()=>{TK.shapes[tkSel]=sh;save();render();},sh===cur?'ok':''));add(row);
 if(tkSel==='engage'||tkSel==='conceal')add(btn(tkReady?T2('Náhled: připravený (světlá strana)','Preview: ready (light side)'):T2('Náhled: vyčerpaný (tmavá strana)','Preview: expended (dark side)'),()=>{tkReady=!tkReady;render();}));
 add(btn(T2('Vrátit výchozí tvar','Reset to the default shape'),()=>{delete TK.shapes[tkSel];save();render();},'ghost'));
 h(T2('Rozměry','Size'));
 numField(add,T2('šířka lichoběžníku','trapezoid width'),()=>TK.wTrap,v=>{TK.wTrap=v;},4,40,0.5);
 numField(add,T2('průměr kruhu','circle width'),()=>TK.wCirc,v=>{TK.wCirc=v;},4,40,0.5);
 slider(add,T2('Úhel výseče (rozevření)','Span of the cut-out'),()=>TK.span,v=>{TK.span=v;},40,140,1,v=>Math.round(v)+'°');
 slider(add,T2('Vnitřní poloměr (z vnějšího)','Inner radius (of the outer one)'),()=>TK.inner,v=>{TK.inner=v;},0.2,0.8,0.01,v=>Math.round(v*100)+' %');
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
  const lab=()=>{sp.textContent=T2('Modely tokenů','Token models');sm.textContent=T2('Tvary tokenů podle frakcí: zaoblený lichoběžník a kruh, 12 mm','Token shapes by faction: rounded trapezoid and circle, 12 mm');};lab();
  b.onclick=()=>{inGame=true;opMode=false;tkMode=true;mode='models';pend=null;path=[];tkCam();render();};
  const ls=document.getElementById('lsel');if(ls)ls.addEventListener('change',()=>setTimeout(lab,0));
  for(const id of['mmod','mmop']){const e2=document.getElementById(id);if(e2)e2.addEventListener('click',()=>{tkMode=false;},true);}}}catch(e){rep('ui-117 button',e);}
window.__tk={on:()=>tkMode,sel:()=>tkSel};
})();
