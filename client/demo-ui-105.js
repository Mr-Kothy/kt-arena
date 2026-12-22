// BUILD 164/165/168/169. FOUR THINGS, all independent.
// 1) The Engage half of a row in the list of ready operatives (demo-ui-98 / 104) is ORANGE (#f47d44) in every theme: before, it used the accent colour (var(--acc)), which turns blue when the blue player has the turn.
// 2) The two team boxes in the top bar (.tmbox, demo-ui-45) have the SAME width: the natural width of the longer team name (measured with the ellipsis switched off) plus the padding of the box. Measured after every chips() and when the fonts have loaded; on a phone at most 40 % of the width.
//    Build 168: the names were cut ("Vespid Stingwi..."): the box .cpwrap is absolutely placed at left:50%, so its shrink-to-fit width was at most half of the bar and the flex items shrank. Now .cpwrap is width:max-content and .tmbox is flex:none.
// 3) HOVER POP-UP OF TERRAIN (#terrTip). The mouse over a terrain piece (the 3D footprint, base and top, is projected to the screen and the convex hull is tested, so the roof of a tall building counts; the nearest piece wins) shows its name and what it is:
//    Heavy cover / Light cover / Vantage point / Insignificant / Exposed (types of TERRAIN_RULES in packages/engine/terrain.js) and the line "Blocks line of sight" for an opaque piece. Not shown while a button is held, over an operative, outside the game or while the menu is open.
// 4) INFO CARDS ABOVE THE VISIBLE VALID TARGETS (the Sight view of demo-ui-70): HTML elements in #infoLayer (z-index 14, under the windows of #hud), the look of the CP pop-up, opaque. demo-ui-70 hands over [operative, lines, lift, info] for each visible target.
//    Card: the name with the DISTANCE on the right, the four stats as columns (label above the number, like the small pop-up of an operative; build 169: narrower, max 220 px), then the rows: 1. valid target, 2. the order of the target (Engage orange, Conceal blue), 3. cover / obscured.
//    The cards do not overlap each other nor the open windows nor (build 169) the button End activation (#endAct) and the decision box (#ktHud), keep under the top bar and inside the screen; an SVG line leads from the card to a dot on the model.
//    Build 168: an enemy that is NOT a valid target has no card; instead the HOVER POP-UP OF THE OPERATIVE (#oppop of demo-ui-15) gets rows under the stats: Not a valid target, the order, cover / obscured and the REASON (window.__ktTargetInfo of demo-ui-70).
// 5) Build 168: the big dice cards of a shot (bigDiceCard of demo-ui-5, called for each event by absorb) were shown twice; a card for an event that is identical to one handled during the last 2.5 seconds is suppressed.
// 6) Build 169: the button End activation (#endAct, demo-ui-51) is smaller (smaller padding and font) so that it covers less.
(()=>{
const css=document.createElement('style');
css.textContent='#panel .rdyrow .ordov button:first-child{background:#f47d44!important;border-color:#ffb487!important;color:#0c0d0f!important}#panel .rdyrow .ordov button:first-child:hover:not(:disabled){background:#ffb487!important}#panel .rdyrow .ordov button:first-child:disabled{background:#6b4a38!important;color:#1b1b1b!important}'
+'html body .cpwrap{width:max-content!important;max-width:none!important}html body .tmbox{flex:none!important}'
+'#endAct{padding:4px 14px!important;font-size:14px!important;line-height:1.1!important;min-height:0!important}'
+'#terrTip{position:fixed;z-index:44;pointer-events:none;display:none;min-width:150px;max-width:260px;padding:8px 12px 9px;background:rgba(14,16,19,.96);border:1px solid var(--line);border-top:3px solid var(--acc);box-shadow:0 6px 24px rgba(0,0,0,.5)}'
+'#terrTip .tt{font-family:var(--hd);font-size:19px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text);line-height:1.1}'
+'#terrTip .tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#terrTip .tg span{font-family:var(--hd);font-size:13px;letter-spacing:.08em;text-transform:uppercase;padding:1px 8px;border:1px solid var(--c,var(--line));color:var(--c,var(--text));background:rgba(255,255,255,.04)}'
+'#terrTip .ts{font:12px/1.3 var(--body);color:var(--dim);margin-top:6px}'
+'#infoLayer{position:fixed;inset:0;z-index:14;pointer-events:none;display:none}body.menuMode #infoLayer{display:none!important}#infoSvg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}'
+'.icard{position:absolute;left:0;top:0;min-width:0;max-width:220px;padding:6px 10px 7px;background:rgba(14,16,19,.98);border:1px solid var(--line);border-top:3px solid var(--c,var(--acc));box-shadow:0 6px 24px rgba(0,0,0,.55);color:var(--text)}'
+'.icard .ich{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.icard .inm{font-family:var(--hd);font-size:18px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;line-height:1.1}.icard .idist{font-family:var(--mono);font-size:12px;white-space:nowrap}'
+'.icard .ist{display:flex;gap:11px;margin-top:4px;font-family:var(--hd)}.icard .ist span{display:block}.icard .ist i{display:block;font-style:normal;font-size:11px;letter-spacing:.12em;color:var(--dim);line-height:1.1}.icard .ist b{display:block;font-size:17px;line-height:1.1}.icard .ist .low b{color:var(--bad)}'
+'.irows{margin-top:6px;padding-top:5px;border-top:1px solid var(--line);font-family:var(--body);letter-spacing:0;text-transform:none}.irows .ir{display:flex;align-items:center;gap:7px;font-size:13px;line-height:1.5}.irows .ir:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--k,var(--dim));flex:none}'
+'.irows .ir.ok{--k:#7fdc8a;color:#bff0c6;font-weight:600}.irows .ir.bad{--k:#e5534b;color:#f4a8a3;font-weight:600}.irows .ir.eng{--k:#f47d44;color:var(--text)}.irows .ir.con{--k:#6fb4f0;color:var(--text)}.irows .ir.warn{--k:#e8c34a;color:#f0dc9a}'
+'.iwhy{margin-top:5px;padding-top:5px;border-top:1px solid var(--line);font:12.5px/1.35 var(--body);letter-spacing:0;text-transform:none;color:#f4a8a3}#oppop .tgt{margin-top:2px}';
document.head.appendChild(css);

// ---- 2) equal team boxes ----
function eqTeams(){try{const bx=[...document.querySelectorAll('.tmbox')];if(bx.length<2)return;let w=0;
 for(const b of bx){const tn=b.querySelector('.tn');if(!tn)continue;const sv=[tn.style.overflow,tn.style.textOverflow,tn.style.display,tn.style.width];
  tn.style.overflow='visible';tn.style.textOverflow='clip';tn.style.display='inline-block';tn.style.width='auto';
  const cs=getComputedStyle(b),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+parseFloat(cs.borderLeftWidth)+parseFloat(cs.borderRightWidth);
  w=Math.max(w,tn.getBoundingClientRect().width+pad+4);tn.style.overflow=sv[0];tn.style.textOverflow=sv[1];tn.style.display=sv[2];tn.style.width=sv[3];}
 if(!w)return;if(document.body.classList.contains('mob'))w=Math.min(w,innerWidth*0.4);
 for(const b of bx)b.style.width=Math.ceil(w)+'px';}catch(e){}}
const _ch=chips;chips=function(){const r=_ch.apply(this,arguments);eqTeams();return r;};
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(eqTeams);}catch(e){}
addEventListener('resize',eqTeams);

// ---- 3) terrain pop-up ----
const NAMES={stronghold:['Pevnost','Stronghold'],'large-ruin':['Velk\u00e1 ruina','Large ruin'],'small-ruin':['Mal\u00e1 ruina','Small ruin'],'heavy-rubble':['T\u011b\u017ek\u00e9 sutiny','Heavy rubble'],'light-rubble':['Lehk\u00e9 sutiny','Light rubble'],'fire-step':['Palebn\u00fd schod','Fire step']};
const TYPES={heavy:['T\u011b\u017ek\u00fd kryt (Heavy cover)','Heavy cover','#e5534b'],light:['Lehk\u00fd kryt (Light cover)','Light cover','#e8c34a'],vantage:['Vantage point','Vantage point','#7aa7c7'],insignificant:['Insignificant','Insignificant','#98a0a8'],exposed:['Exposed','Exposed','#98a0a8']};
const tip=document.createElement('div');tip.id='terrTip';document.body.appendChild(tip);
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 lo.pop();up.pop();return lo.concat(up);}
function inHull(H,x,y){for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<0)return false;}return H.length>2;}
function hitTerrain(px,py,B){let best=null,bd=1e9;
 for(const t of TERRAIN){const h=t.h||1,pts=[];let ok=true,cx0=0,cy0=0;for(const p of t.poly){cx0+=p[0]/t.poly.length;cy0+=p[1]/t.poly.length;for(const z of[0,h]){const q=proj([p[0],p[1],z],B);if(q[2]<0.4){ok=false;break;}pts.push([q[0],q[1]]);}if(!ok)break;}
  if(!ok)continue;if(!inHull(hull(pts),px,py))continue;const d=proj([cx0,cy0,h/2],B)[2];if(d<bd){bd=d;best=t;}}return best;}
function hideTip(){tip.style.display='none';}
cv.addEventListener('pointerleave',hideTip);cv.addEventListener('pointerdown',hideTip);
cv.addEventListener('pointermove',e=>{try{
 if(e.buttons||mode!=='game'||typeof TERRAIN==='undefined'){hideTip();return;}
 const menu=document.getElementById('menu');if(menu&&menu.classList.contains('show')){hideTip();return;}
 const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height,B=basis(),k=W/(innerWidth||W);
 if(S&&S.operatives&&!PG)for(const o of Object.values(S.operatives)){if(o.removed||o.placed===false)continue;const q=proj([o.pos.x,o.pos.y,opH(o)/2],B);if(q[2]>0.4&&Math.hypot(q[0]-px,q[1]-py)<24*k){hideTip();return;}}
 const t=hitTerrain(px,py,B);if(!t){hideTip();return;}
 const nm=NAMES[t.featureType]||[t.featureType,t.featureType],en=(typeof getLang==='function'&&getLang()==='en');
 tip.innerHTML='';const tt=document.createElement('div');tt.className='tt';tt.textContent=nm[en?1:0];tip.appendChild(tt);
 const tg=document.createElement('div');tg.className='tg';for(const ty of(t.types||[])){const d=TYPES[ty]||[ty,ty,'#98a0a8'],s=document.createElement('span');s.textContent=d[en?1:0];s.style.setProperty('--c',d[2]);tg.appendChild(s);}tip.appendChild(tg);
 if(t.opaque){const s=document.createElement('div');s.className='ts';s.textContent=T2('Blokuje v\u00fdhled','Blocks line of sight');tip.appendChild(s);}
 tip.style.display='block';const w=tip.offsetWidth,h=tip.offsetHeight;let x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-12;if(y+h>innerHeight-8)y=e.clientY-h-12;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';
}catch(x){hideTip();}});

// ---- 4) info cards (HTML) for visible VALID targets ----
const layer=document.createElement('div');layer.id='infoLayer';const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.id='infoSvg';layer.appendChild(svg);document.body.appendChild(layer);
const els=new Map();
function hide(){layer.style.display='none';for(const[,v]of els)v.el.remove();els.clear();svg.innerHTML='';}
window.__ktInfoHide=hide;
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function rowsHtml(tg,inf){let h='<div class="irows">';
 h+='<div class="ir '+(inf.valid?'ok':'bad')+'">'+(inf.valid?T2('Platn\u00fd c\u00edl','Valid target'):T2('Neplatn\u00fd c\u00edl','Not a valid target'))+'</div>';
 if(inf.vis!==false){if(tg.order==='engage'||tg.order==='conceal')h+='<div class="ir '+(tg.order==='engage'?'eng':'con')+'">'+esc(loc('order.'+tg.order))+'</div>';
  if(inf.both)h+='<div class="ir warn">'+T2('Cover + Obscured (vyb\u00edr\u00e1 obr\u00e1nce)','Cover + Obscured (defender picks)')+'</div>';else{if(inf.cover)h+='<div class="ir warn">'+T2('V krytu (Cover)','In cover')+'</div>';if(inf.obscured)h+='<div class="ir warn">Obscured</div>';}}
 h+='</div>';if(!inf.valid&&inf.why)h+='<div class="iwhy">'+esc(inf.why)+'</div>';return h;}
function cardHtml(tg,inf){const inj=tg.wounds<tg.maxWounds/2,apl=tg.apl+(tg.aplBonus||0)-(tg.stun?1:0),mv=inj?Math.max(4,tg.move-2):tg.move;
 let h='<div class="ich"><span class="inm">'+esc(tg.name)+'</span><span class="idist">'+inf.dist.toFixed(1)+'\u2033</span></div>'
 +'<div class="ist"><span><i>'+esc(loc('stat.apl'))+'</i><b>'+apl+'</b></span><span class="'+(inj?'low':'')+'"><i>'+esc(loc('stat.move'))+'</i><b>'+mv+'\u2033</b></span><span><i>'+esc(loc('stat.save'))+'</i><b>'+tg.save+'+</b></span><span class="'+(inj?'low':'')+'"><i>'+esc(loc('stat.wounds'))+'</i><b>'+tg.wounds+'/'+tg.maxWounds+'</b></span></div>';
 if(inf.enemy)h+=rowsHtml(tg,inf);else h+='<div class="irows"><div class="ir ok">'+T2('Spojenec \u2013 lze pou\u017e\u00edt akci','Friendly \u2013 an action can target it')+'</div></div>';
 return h;}
const isShown=(id,cls)=>{const e=document.getElementById(id);if(!e||!e.classList.contains(cls)||e.classList.contains('fold')||e.classList.contains('mc'))return null;const r=e.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth?{x:r.left,y:r.top,w:r.width,h:r.height}:null;};
const visRect=id=>{const e=document.getElementById(id);if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=e.getBoundingClientRect();return r.width>0&&r.height>0?{x:r.left,y:r.top,w:r.width,h:r.height}:null;};
window.__ktInfoBoxes=function(boxes,B){try{
 if(mode!=='game'||PG){hide();return;}
 const k=innerWidth/(cv.width||innerWidth),cards=[];
 for(const[tg,lines,z,inf]of boxes){if(!inf)continue;if(inf.enemy&&!inf.valid)continue;const a=proj([tg.pos.x,tg.pos.y,opH(tg)+z+0.4],B);if(a[2]<0.4)continue;
  cards.push({tg,inf,ax:a[0]*k,ay:a[1]*k,col:(OWN[tg.owner]||{}).c||'#fff'});}
 if(!cards.length){layer.style.display='block';for(const[,v]of els)v.el.remove();els.clear();svg.innerHTML='';return;}
 layer.style.display='block';
 const live=new Set();
 for(const c of cards){live.add(c.tg.id);const key=JSON.stringify([c.inf.dist.toFixed(1),c.inf.valid,c.inf.why,c.tg.order,c.inf.cover,c.inf.obscured,c.inf.both,c.tg.wounds,c.tg.name,loc('stat.apl')]);let v=els.get(c.tg.id);
  if(!v){const el=document.createElement('div');el.className='icard';layer.appendChild(el);v={el,key:''};els.set(c.tg.id,v);}
  if(v.key!==key){v.el.innerHTML=cardHtml(c.tg,c.inf);v.key=key;}v.el.style.setProperty('--c',c.col);c.el=v.el;c.w=v.el.offsetWidth;c.h=v.el.offsetHeight;}
 for(const[id,v]of els)if(!live.has(id)){v.el.remove();els.delete(id);}
 const tp=document.getElementById('top'),top=(tp?tp.getBoundingClientRect().bottom:60)+6,M=6,placed=[];
 for(const c of[['wPanel','open'],['cardL','show'],['cardR','show'],['wLog','open'],['ployDr','open']].map(q=>isShown(q[0],q[1])).filter(Boolean))placed.push(c);
 for(const id of['endAct','ktHud']){const r=visRect(id);if(r)placed.push(r);}
 const ov=(a,b,p)=>Math.max(0,Math.min(a.x+a.w+p,b.x+b.w)-Math.max(a.x-p,b.x))*Math.max(0,Math.min(a.y+a.h+p,b.y+b.h)-Math.max(a.y-p,b.y));
 for(const c of cards.slice().sort((a,b)=>b.ay-a.ay)){const cand=[];
  for(const g of[26,60,100,150,210])for(const dx of[0,-0.62,0.62,-1.15,1.15])cand.push([c.ax-c.w/2+dx*c.w,c.ay-g-c.h]);
  for(const dx of[-1.05,1.05])for(const dy of[0.5,0,-0.5,-1])cand.push([c.ax-c.w/2+dx*c.w,c.ay-c.h/2+dy*c.h]);
  for(const dx of[0,-0.62,0.62])cand.push([c.ax-c.w/2+dx*c.w,c.ay+54]);
  let best=null;for(const q of cand){const x=Math.max(M,Math.min(innerWidth-c.w-M,q[0])),y=Math.max(top,Math.min(innerHeight-c.h-M,q[1])),r={x,y,w:c.w,h:c.h};let a=0;for(const p of placed)a+=ov(r,p,6);if(!best||a<best.a){best={a,x,y};if(a===0)break;}}
  c.x=best.x;c.y=best.y;placed.push({x:c.x,y:c.y,w:c.w,h:c.h});c.el.style.transform='translate('+Math.round(c.x)+'px,'+Math.round(c.y)+'px)';}
 let sv='';for(const c of cards){const ex=Math.max(c.x+10,Math.min(c.x+c.w-10,c.ax)),inY=c.ay>=c.y&&c.ay<=c.y+c.h,sx=inY?(c.ax<c.x?c.x:c.x+c.w):ex,sy=c.ay<c.y?c.y:(c.ay>c.y+c.h?c.y+c.h:c.ay);
  sv+='<line x1="'+c.ax.toFixed(1)+'" y1="'+c.ay.toFixed(1)+'" x2="'+sx.toFixed(1)+'" y2="'+sy.toFixed(1)+'" stroke="'+c.col+'" stroke-width="1.8" opacity=".9"/><circle cx="'+c.ax.toFixed(1)+'" cy="'+c.ay.toFixed(1)+'" r="4" fill="'+c.col+'" stroke="#0e1013" stroke-width="1.5"/>';}
 svg.innerHTML=sv;}catch(e){}};
setInterval(()=>{if((mode!=='game'||PG)&&layer.style.display!=='none')hide();},500);

// ---- 4b) reason of an invalid target in the hover pop-up of the operative ----
cv.addEventListener('pointermove',e=>{try{if(e.buttons)return;const pop=document.getElementById('oppop');if(!pop||pop.style.display!=='block')return;
 const id=window.__ui15&&window.__ui15.hit?window.__ui15.hit(e):null;if(!id||!window.__ktTargetInfo)return;const o=S&&S.operatives&&S.operatives[id],inf=window.__ktTargetInfo(id);if(!o||!inf||!inf.enemy)return;
 for(const old of pop.querySelectorAll('.tgt'))old.remove();
 const box=document.createElement('div');box.className='tgt';box.innerHTML=rowsHtml(o,inf).replace('<div class="irows">','<div class="irows"><div class="ir" style="color:var(--dim)">'+inf.dist.toFixed(1)+'\u2033 '+T2('od aktivn\u00edho','from the viewer')+'</div>');pop.appendChild(box);
 const w=pop.offsetWidth,hgt=pop.offsetHeight;pop.style.left=Math.min(innerWidth-w-8,e.clientX+16)+'px';pop.style.top=Math.min(innerHeight-hgt-8,e.clientY+16)+'px';}catch(x){}});

// ---- 5) duplicate dice cards ----
try{if(typeof bigDiceCard==='function'){const _b=bigDiceCard,seen=new Map();bigDiceCard=function(e){try{const k=JSON.stringify(e),t=performance.now();for(const[kk,tt]of seen)if(t-tt>2500)seen.delete(kk);if(seen.has(k))return;seen.set(k,t);}catch(x){}return _b.apply(this,arguments);};}}catch(e){}
})();
