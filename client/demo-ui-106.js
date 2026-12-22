// BUILD 166/182. TWO THINGS.
// 1) THE PANEL "Průběh" IS CALLED "Akce" (CS) / "Actions" (EN): the tab on the edge (#panTab, made by demo-ui-22) and the title of the window #wPanel. The data-i18n attribute of the title is removed so that applyLoca() does not bring the old name back; checked every 0.7 s (idempotent).
// 2) RINGS ON THE UNITS AFFECTED BY A SPECIAL ACTION. doApply is wrapped: for a special action (performAction other than the six basic ones, a ploy, a gambit) the state before is kept (state objects are replaced, never changed in place: applyAction clones), and after the action has been applied (polled up to 3 s) the two states are compared:
//    wounds (damage / healing), incapacitated, Stun, APL bonus or penalty, a change of order, a move of more than 0.05 inch, Blaze. Every affected operative gets a pulsing ring and an arrow on the map for 6 seconds (red = harm, green = help, yellow = other, the actor in white).
//    Build 182: the result CARD in the panel (.actres, with the list of changes and the new log lines) was removed: demo-ui-111 writes the same text for every action into the card at the log and into the log itself.
//    The RANGE of an action is not drawn (the engine does not return it with the action); only the units it affected are marked.
(()=>{
function ren(){try{const t=document.getElementById('panTab');if(t&&t.textContent!==T2('AKCE','ACTIONS'))t.textContent=T2('AKCE','ACTIONS');
 const h=document.querySelector('#wPanel .wh');if(h){const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const s=n.nodeValue.trim();if(/^(Průběh|Průběh hry|Game|Game panel)$/i.test(s)){n.nodeValue=T2('Akce','Actions');if(n.parentNode&&n.parentNode.removeAttribute)n.parentNode.removeAttribute('data-i18n');}}}}catch(e){}}
ren();setInterval(ren,700);

const BASIC=['reposition','dash','fallBack','charge','shoot','fight'];
let res=null;
const colr={bad:'#e5534b',good:'#5fb27a',warn:'#ffd24a'};
function marks(b,a,act){const ids=new Map(),mark=(id,k)=>{if(!ids.has(id)||k==='bad')ids.set(id,k);};
 for(const id in a.operatives){const o0=b.operatives[id],o1=a.operatives[id];if(!o0)continue;
  if(!o0.removed&&o1.removed){mark(id,'bad');continue;}
  const dw=o1.wounds-o0.wounds;if(dw<0)mark(id,'bad');else if(dw>0)mark(id,'good');
  if(!!o1.stun!==!!o0.stun)mark(id,o1.stun?'bad':'good');
  const da=(o1.aplBonus||0)-(o0.aplBonus||0)-((o1.aplPen||0)-(o0.aplPen||0));if(da)mark(id,da>0?'good':'bad');
  if(o1.order!==o0.order&&id!==act.operativeId)mark(id,'warn');
  if(Math.hypot(o1.pos.x-o0.pos.x,o1.pos.y-o0.pos.y)>0.05&&id!==act.operativeId)mark(id,'warn');
  if(!!o1.blaze!==!!o0.blaze)mark(id,o1.blaze?'bad':'good');}
 return ids;}
function watch(before,act){let n=0;const iv=setInterval(()=>{n++;if(S!==before||n>25){clearInterval(iv);if(S===before)return;
  try{res={ids:marks(before,S,act),actor:act.operativeId,t0:performance.now()};dirty=true;}catch(e){}}},120);}
const _doB=doApply;doApply=function(a,k){let special=false;try{special=!!a&&((a.type==='performAction'&&!BASIC.includes(a.kind))||a.type==='ploy'||a.type==='useGambit');}catch(e){}
 const before=special?S:null;const r=_doB.apply(this,arguments);if(special)watch(before,a);return r;};
const _p=paint;paint=function(now){_p(now);try{if(!res||mode!=='game'||PG||!S||!S.operatives)return;const age=(performance.now()-res.t0)/1000;if(age>6)return;dirty=true;
 const B=basis(),al=age<4?1:(6-age)/2,pulse=0.65+0.35*Math.sin(age*7);cx.save();cx.lineCap='round';
 const show=[...res.ids.entries()];if(res.actor&&S.operatives[res.actor]&&!res.ids.has(res.actor))show.push([res.actor,'actor']);
 for(const[id,k]of show){const o=S.operatives[id];if(!o||o.removed||o.placed===false)continue;const col=k==='actor'?'#ffffff':colr[k]||'#ffd24a',r=o.baseMm/2/25.4,z=(typeof opLift==='function'?opLift(o):0);cx.strokeStyle=col;
  for(const[kk,w,a]of[[0.9,12,0.14],[0.6,7,0.32],[0.32,4,0.95]]){cx.globalAlpha=a*al*pulse;cx.lineWidth=w;cx.beginPath();for(let i=0;i<=32;i++){const t=i/32*Math.PI*2,q=proj([o.pos.x+Math.cos(t)*(r+kk),o.pos.y+Math.sin(t)*(r+kk),0.06+z],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}cx.closePath();cx.stroke();}
  const p0=proj([o.pos.x,o.pos.y,opH(o)+z],B),p1=proj([o.pos.x,o.pos.y,opH(o)+z+2],B);cx.globalAlpha=0.9*al;cx.lineWidth=3;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();
  cx.fillStyle=col;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p0[0]-9,p0[1]-15);cx.lineTo(p0[0]+9,p0[1]-15);cx.closePath();cx.fill();}
 cx.restore();}catch(e){}};
})();
