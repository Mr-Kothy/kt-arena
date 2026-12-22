// BUILD 164. FOUR THINGS, all independent.
// 1) The Engage half of a row in the list of ready operatives (demo-ui-98 / 104) is ORANGE (#f47d44) in every theme: before, it used the accent colour (var(--acc)), which turns blue when the blue player has the turn.
// 2) The two team boxes in the top bar (.tmbox, demo-ui-45) have the SAME width: the natural width of the longer team name (measured with the ellipsis switched off) plus the padding of the box. Measured after every chips() and when the fonts have loaded; on a phone at most 40 % of the width.
// 3) HOVER POP-UP OF TERRAIN (#terrTip). The mouse over a terrain piece (the 3D footprint, base and top, is projected to the screen and the convex hull is tested, so the roof of a tall building counts; the nearest piece wins) shows its name and what it is:
//    Heavy cover / Light cover / Vantage point / Insignificant / Exposed (types of TERRAIN_RULES in packages/engine/terrain.js) and the line "Blocks line of sight" for an opaque piece. Not shown while a button is held, over an operative, outside the game or while the menu is open.
// 4) INFO CARDS ABOVE THE VISIBLE OPERATIVES (the Sight view of demo-ui-70). demo-ui-70 gathers the boxes and now hands them to window.__ktInfoBoxes (here) instead of drawing them itself. The new cards: dark panel with a cut corner, a stripe of the colour of the owner at the top, the name in the heading font,
//    the four stats as label + value (wounds red when the operative is injured), a divider and the lines of how it is seen with a coloured dot. The cards do not overlap: for each card the free place is searched (above the model, higher up, up-left / up-right, aside, below), farther from the model if need be, always inside the screen and under the top bar;
//    a line leads from the card to a dot on the model. When no free place exists the one with the smallest overlap is used.
(()=>{
const css=document.createElement('style');
css.textContent='#panel .rdyrow .ordov button:first-child{background:#f47d44!important;border-color:#ffb487!important;color:#0c0d0f!important}#panel .rdyrow .ordov button:first-child:hover:not(:disabled){background:#ffb487!important}#panel .rdyrow .ordov button:first-child:disabled{background:#6b4a38!important;color:#1b1b1b!important}'
+'#terrTip{position:fixed;z-index:44;pointer-events:none;display:none;min-width:150px;max-width:260px;padding:8px 12px 9px;background:rgba(14,16,19,.96);border:1px solid var(--line);border-top:3px solid var(--acc);box-shadow:0 6px 24px rgba(0,0,0,.5)}'
+'#terrTip .tt{font-family:var(--hd);font-size:19px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text);line-height:1.1}'
+'#terrTip .tg{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#terrTip .tg span{font-family:var(--hd);font-size:13px;letter-spacing:.08em;text-transform:uppercase;padding:1px 8px;border:1px solid var(--c,var(--line));color:var(--c,var(--text));background:rgba(255,255,255,.04)}'
+'#terrTip .ts{font:12px/1.3 var(--body);color:var(--dim);margin-top:6px}';
document.head.appendChild(css);

// ---- 2) equal team boxes ----
function eqTeams(){try{const bx=[...document.querySelectorAll('.tmbox')];if(bx.length<2)return;let w=0;
 for(const b of bx){const tn=b.querySelector('.tn');if(!tn)continue;const sv=[tn.style.overflow,tn.style.textOverflow,tn.style.display,tn.style.width];
  tn.style.overflow='visible';tn.style.textOverflow='clip';tn.style.display='inline-block';tn.style.width='auto';
  const cs=getComputedStyle(b),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+parseFloat(cs.borderLeftWidth)+parseFloat(cs.borderRightWidth);
  w=Math.max(w,tn.getBoundingClientRect().width+pad+2);tn.style.overflow=sv[0];tn.style.textOverflow=sv[1];tn.style.display=sv[2];tn.style.width=sv[3];}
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

// ---- 4) info cards ----
const FH='"Barlow Condensed","DIN Condensed","Arial Narrow",sans-serif',FB='Barlow,"Segoe UI",Arial,sans-serif';
function card(tg,lines,B,z,sc){const base=proj([tg.pos.x,tg.pos.y,opH(tg)+z+0.4],B);if(base[2]<0.4)return null;
 const f1=Math.round(17*sc),f2=Math.round(11*sc),f3=Math.round(13*sc),pad=9*sc,lh=Math.round(17*sc),gap=14*sc,col=(OWN[tg.owner]||{}).c||'#fff';
 const inj=tg.wounds<tg.maxWounds/2,apl=tg.apl+(tg.aplBonus||0)-(tg.stun?1:0),mv=inj?Math.max(4,tg.move-2):tg.move;
 const st=[[loc('stat.apl'),String(apl),false],[loc('stat.move'),mv+'\u2033',inj],[loc('stat.save'),tg.save+'+',false],[loc('stat.wounds'),tg.wounds+'/'+tg.maxWounds,inj]];
 cx.save();cx.textAlign='left';
 cx.font='700 '+f1+'px '+FH;const nameW=cx.measureText(String(tg.name).toUpperCase()).width;let rowW=0;const cw=[];
 for(const[l,v]of st){cx.font='600 '+f2+'px '+FH;const a=cx.measureText(String(l).toUpperCase()).width;cx.font='700 '+f1+'px '+FH;const b=cx.measureText(v).width;cw.push([a,b]);rowW+=a+4*sc+b;}rowW+=gap*(st.length-1);
 cx.font=f3+'px '+FB;let lw=0;for(const[s]of lines)lw=Math.max(lw,cx.measureText(s).width+12*sc);
 const bw=Math.ceil(Math.max(nameW,rowW,lw)+pad*2),bh=Math.ceil(pad+f1+5*sc+f1+(lines.length?7*sc+lines.length*lh:0)+pad);cx.restore();
 return{tg,lines,ax:base[0],ay:base[1],bw,bh,col,f1,f2,f3,pad,lh,gap,st,cw,sc,x0:0,y0:0};}
function place(cards){const sc=cards.length?cards[0].sc:1,top=(()=>{const t=document.getElementById('top');return((t?t.getBoundingClientRect().bottom:60)+6)*sc;})(),M=4*sc,placed=[];
 const ov=(a,b,p)=>Math.max(0,Math.min(a.x+a.w+p,b.x+b.w)-Math.max(a.x-p,b.x))*Math.max(0,Math.min(a.y+a.h+p,b.y+b.h)-Math.max(a.y-p,b.y));
 for(const c of cards.slice().sort((a,b)=>b.ay-a.ay)){const cand=[];
  for(const g of[30,70,115,165,220])for(const dx of[0,-0.62,0.62,-1.15,1.15])cand.push([c.ax-c.bw/2+dx*c.bw,c.ay-g*sc-c.bh]);
  for(const dx of[-1.05,1.05])for(const dy of[0.5,0,-0.5,-1])cand.push([c.ax-c.bw/2+dx*c.bw,c.ay-c.bh/2+dy*c.bh]);
  for(const dx of[0,-0.62,0.62])cand.push([c.ax-c.bw/2+dx*c.bw,c.ay+60*sc]);
  let best=null;for(const q of cand){const x=Math.max(M,Math.min(W-c.bw-M,q[0])),y=Math.max(top,Math.min(H-c.bh-M,q[1])),r={x,y,w:c.bw,h:c.bh};let a=0;for(const p of placed)a+=ov(r,p,5*sc);
   const away=Math.hypot(x+c.bw/2-c.ax,y+c.bh/2-c.ay);if(!best||a<best.a-1e-6||(a===0&&best.a===0&&false)){best={a,x,y};if(a===0)break;}}
  c.x0=best.x;c.y0=best.y;placed.push({x:c.x0,y:c.y0,w:c.bw,h:c.bh});}}
function drawCard(c){const{x0,y0,bw,bh,sc,col}=c,ch=7*sc;cx.save();
 const ex=Math.max(x0+8*sc,Math.min(x0+bw-8*sc,c.ax)),ey=c.ay<y0?y0:(c.ay>y0+bh?y0+bh:y0+bh/2),sx=(c.ay>=y0&&c.ay<=y0+bh)?(c.ax<x0?x0:x0+bw):ex;
 cx.strokeStyle=col;cx.lineWidth=Math.max(1.5,1.7*sc);cx.globalAlpha=0.9;cx.beginPath();cx.moveTo(c.ax,c.ay);cx.lineTo(sx,ey);cx.stroke();cx.globalAlpha=1;
 cx.fillStyle=col;cx.strokeStyle='rgba(10,12,14,.95)';cx.lineWidth=Math.max(1,1.5*sc);cx.beginPath();cx.arc(c.ax,c.ay,3.6*sc,0,7);cx.fill();cx.stroke();
 cx.shadowColor='rgba(0,0,0,.6)';cx.shadowBlur=14*sc;cx.shadowOffsetY=3*sc;
 cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x0+bw,y0);cx.lineTo(x0+bw,y0+bh-ch);cx.lineTo(x0+bw-ch,y0+bh);cx.lineTo(x0,y0+bh);cx.closePath();cx.fillStyle='rgba(14,16,19,.95)';cx.fill();
 cx.shadowColor='transparent';cx.shadowBlur=0;cx.shadowOffsetY=0;cx.strokeStyle='rgba(255,255,255,.14)';cx.lineWidth=Math.max(1,sc);cx.stroke();
 cx.fillStyle=col;cx.fillRect(x0,y0,bw,3*sc);
 cx.textAlign='left';let y=y0+3*sc+c.pad*0.7+c.f1*0.78;
 cx.font='700 '+c.f1+'px '+FH;cx.fillStyle='#e9e5dc';try{cx.letterSpacing=(1*sc)+'px';}catch(e){}cx.fillText(String(c.tg.name).toUpperCase(),x0+c.pad,y);try{cx.letterSpacing='0px';}catch(e){}
 y+=5*sc+c.f1*0.95;let x=x0+c.pad;
 c.st.forEach(([l,v,bad],i)=>{cx.font='600 '+c.f2+'px '+FH;cx.fillStyle='#98a0a8';cx.fillText(String(l).toUpperCase(),x,y);x+=c.cw[i][0]+4*sc;cx.font='700 '+c.f1+'px '+FH;cx.fillStyle=bad?'#e5534b':'#e9e5dc';cx.fillText(v,x,y);x+=c.cw[i][1]+c.gap;});
 if(c.lines.length){y+=7*sc;cx.strokeStyle='rgba(255,255,255,.14)';cx.lineWidth=Math.max(1,sc);cx.beginPath();cx.moveTo(x0+c.pad,y-c.lh*0.55);cx.lineTo(x0+bw-c.pad,y-c.lh*0.55);cx.stroke();
  cx.font=c.f3+'px '+FB;for(const[s,k]of c.lines){y+=c.lh;cx.fillStyle=k;cx.beginPath();cx.arc(x0+c.pad+2.5*sc,y-c.f3*0.35,2.5*sc,0,7);cx.fill();cx.fillStyle='#d6dbe0';cx.fillText(s,x0+c.pad+10*sc,y);}}
 cx.restore();}
window.__ktInfoBoxes=function(boxes,B){try{const sc=cv.width/(innerWidth||cv.width),cards=[];for(const[tg,lines,z]of boxes){const c=card(tg,lines,B,z,sc);if(c)cards.push(c);}
 if(!cards.length)return;place(cards);for(const c of cards)drawCard(c);}catch(e){}};
})();
