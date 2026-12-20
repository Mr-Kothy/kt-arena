// Visibility view: the operative you click (own or enemy) becomes the viewer. The board is tinted green where it sees and red where it does not (1 inch cells, computed in small slices),
// and every other operative gets a label: seen or not, distance, cover, obscured, valid target (and why not). Button "Visibility" switches it on and off.
{
let on=true,vid=null,pOp=null,pFoe=null,st=null;
const css=document.createElement('style');css.textContent='#visBtn{position:fixed;left:12px;top:112px;z-index:36;width:auto!important;padding:6px 12px;display:none;font-size:14px}';document.head.appendChild(css);
const vb=document.createElement('button');vb.id='visBtn';document.body.appendChild(vb);
const lab=()=>{vb.textContent=T2('Viditelnost: ','Visibility: ')+(on?T2('zap','on'):T2('vyp','off'));vb.className=on?'pri':'';};lab();
vb.onclick=()=>{on=!on;lab();dirty=true;};
const key=o=>o.id+'|'+o.pos.x.toFixed(2)+'|'+o.pos.y.toFixed(2)+'|'+JSON.stringify(o.lv||null)+'|'+(((S.eq&&S.eq.terrain)||[]).length);
function track(){const act=mode==='game'&&!PG&&S&&S.operatives;if(!act){vid=null;pOp=pFoe=null;vb.style.display='none';return;}vb.style.display='block';
 if(selFoe&&selFoe!==pFoe)vid=selFoe;else if(selOp&&selOp!==pOp)vid=selOp;
 pOp=selOp;pFoe=selFoe;if(!selOp&&!selFoe)vid=null;
 if(vid&&(!S.operatives[vid]||S.operatives[vid].removed||S.operatives[vid].placed===false))vid=null;dirty=true;}
const _r=render;render=function(){const r=_r.apply(this,arguments);try{track();}catch(e){}return r;};
function work(){if(!on||!vid||mode!=='game'||PG)return;const o=S.operatives[vid];if(!o)return;const k=key(o);if(!st||st.k!==k)st={k,cells:[],i:0};
 if(st.i>=660)return;const t0=performance.now();
 while(st.i<660&&performance.now()-t0<6){const gx=st.i%30,gy=Math.floor(st.i/30),x=gx+0.5,y=gy+0.5;st.i++;let v=false;
  if(Math.hypot(x-o.pos.x,y-o.pos.y)<0.05)v=true;else{try{v=geo.visible(o,{...o,id:'__vis',pos:{x,y},lv:null});}catch(e){v=false;}}
  st.cells.push([x,y,v]);}
 dirty=true;}
const _p=paint;paint=function(now){try{work();}catch(e){}_p(now);};
function why(o,t){try{if(geo.controlRange(t,o))return T2('střelec je v jeho dosahu kontroly','the shooter is in its control range');
  if(Object.values(S.operatives).some(f=>!f.removed&&f.owner===o.owner&&f.id!==o.id&&geo.controlRange(t,f)))return T2('u cíle je spojenec střelce','a friend of the shooter is in its control range');
  if(t.order==='conceal')return T2('Conceal a v krytu','Conceal and in cover');}catch(e){}return'?';}
function text(t,x,y,col){cx.lineWidth=3;cx.strokeStyle='#000';cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y);}
function draw(B){if(!on||!vid||mode!=='game'||PG)return;const o=S.operatives[vid];if(!o||o.removed||o.placed===false)return;
 if(st&&st.k===key(o)&&st.cells.length){cx.save();
  for(const vis of[true,false]){cx.fillStyle=vis?'rgba(110,255,150,0.13)':'rgba(255,70,70,0.15)';cx.beginPath();let n=0;
   for(const[x,y,v]of st.cells){if(v!==vis)continue;n++;const pts=[[x-.5,y-.5],[x+.5,y-.5],[x+.5,y+.5],[x-.5,y+.5]].map(p=>proj([p[0],p[1],0.03],B));pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();}
   if(n)cx.fill();}
  cx.restore();}
 const lift=t=>(typeof opLift==='function'?opLift(t):0);
 cx.save();cx.textAlign='center';cx.font='bold 12px sans-serif';
 {const z=lift(o),pts=ringPts(o.pos.x,o.pos.y,o.baseMm/2/25.4+0.25,B,0.06+z);cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.strokeStyle='#7fd1ff';cx.lineWidth=3;cx.stroke();}
 for(const t of Object.values(S.operatives)){if(t.id===o.id||t.removed||t.placed===false)continue;
  const enemy=t.owner!==o.owner;let vis=false;try{vis=geo.visible(o,t);}catch(e){}
  const lines=[];
  if(!vis)lines.push([T2('nevidí','not visible'),'#ff8a8a']);
  else{lines.push([T2('vidí','visible')+' \u00b7 '+geo.distance(S,o.id,t.id).toFixed(1)+'\u2033'+(t.order==='conceal'?' \u00b7 Conceal':''),'#9f9']);
   if(enemy){let c={};try{c=geo.cover(S,o.id,t.id)||{};}catch(e){}
    if(c.both)lines.push([T2('cover + obscured (vybírá obránce)','cover + obscured (defender picks)'),'#fc6']);else{if(c.cover)lines.push([T2('v krytu (cover)','in cover'),'#fc6']);if(c.obscured)lines.push(['obscured','#fc6']);}
    let valid=false;try{valid=geo.shootTargets(S,o.id).includes(t.id);}catch(e){}
    lines.push(valid?[T2('platný cíl','valid target'),'#9f9']:[T2('neplatný cíl: ','not a valid target: ')+why(o,t),'#f99']);}}
  const z=lift(t),pr=t.baseMm/2/25.4,pts=ringPts(t.pos.x,t.pos.y,pr+0.12,B,0.06+z);cx.beginPath();pts.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.strokeStyle=vis?'#6f6':'#f66';cx.lineWidth=2;cx.stroke();
  const base=proj([t.pos.x,t.pos.y,opH(t)+z+0.5],B);let y=base[1]-lines.length*14+8;
  for(const[s,c]of lines){text(s,base[0],y,c);y+=14;}}
 cx.restore();}
const _del=drawEqLabels;drawEqLabels=function(B){_del(B);try{draw(B);}catch(e){}};
}
