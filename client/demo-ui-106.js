// BUILD 166. TWO THINGS.
// 1) THE PANEL "Průběh" IS CALLED "Akce" (CS) / "Actions" (EN): the tab on the edge (#panTab, made by demo-ui-22) and the title of the window #wPanel. The data-i18n attribute of the title is removed so that applyLoca() does not bring the old name back; checked every 0.7 s (idempotent).
// 2) RESULT OF A SPECIAL ACTION. doApply is wrapped: for a special action (performAction other than the six basic ones, a ploy, a gambit) the state before is kept (state objects are replaced, never changed in place: applyAction clones), and after the action has been applied (polled up to 3 s) the two states are compared:
//    wounds (damage / healing), incapacitated, Stun, APL bonus or penalty, a change of order, a move of more than 0.05 inch, Blaze, CP of both players, VP, the number of equipment markers / smoke clouds and the new lines of the game log.
//    The result is shown as a card at the top of the panel (what the action was, one line per change, red = harm, green = help, yellow = other; "no visible effect" when nothing changed; a cross closes it; it also goes away at the next turning point) and every affected operative gets a pulsing ring and an arrow on the map for 6 seconds (the actor in white).
//    The RANGE of an action is not drawn (the engine does not return it with the action); only the units it affected are marked.
(()=>{
const css=document.createElement('style');
css.textContent='.actres{margin:0 0 8px;padding:7px 10px 8px;background:var(--panel2);border:1px solid var(--line);border-left:3px solid var(--acc)}.actres .at{display:flex;justify-content:space-between;align-items:center;font-family:var(--hd);letter-spacing:.08em;text-transform:uppercase;color:var(--acc);font-size:15px}'
+'.actres .at button{padding:0 8px;font-size:14px;line-height:18px;clip-path:none;background:transparent;border:1px solid var(--line)}.actres .al{font-size:13px;line-height:1.45}.actres .al.bad{color:#f4a8a3}.actres .al.good{color:#bff0c6}.actres .al.warn{color:#f0dc9a}.actres .ad{font:11px/1.35 var(--mono);color:var(--dim);margin-top:4px}';
document.head.appendChild(css);

// ---- 1) rename ----
function ren(){try{const t=document.getElementById('panTab');if(t&&t.textContent!==T2('AKCE','ACTIONS'))t.textContent=T2('AKCE','ACTIONS');
 const h=document.querySelector('#wPanel .wh');if(h){const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const s=n.nodeValue.trim();if(/^(Pr\u016fb\u011bh|Pr\u016fb\u011bh hry|Game|Game panel)$/i.test(s)){n.nodeValue=T2('Akce','Actions');if(n.parentNode&&n.parentNode.removeAttribute)n.parentNode.removeAttribute('data-i18n');}}}}catch(e){}}
ren();setInterval(ren,700);

// ---- 2) result of a special action ----
const BASIC=['reposition','dash','fallBack','charge','shoot','fight'];
let res=null;
const colr={bad:'#e5534b',good:'#5fb27a',warn:'#ffd24a'};
function summarize(b,a,act,log0){const L=[],ids=new Map(),mark=(id,k)=>{if(!ids.has(id)||k==='bad')ids.set(id,k);};
 for(const id in a.operatives){const o0=b.operatives[id],o1=a.operatives[id];if(!o0)continue;const n=o1.name+' ('+id+')';
  if(!o0.removed&&o1.removed){L.push([n+': '+T2('vyřazen','incapacitated'),'bad']);mark(id,'bad');continue;}
  const dw=o1.wounds-o0.wounds;if(dw<0){L.push([n+': '+dw+' '+T2('zranění','wounds')+' ('+o0.wounds+' \u2192 '+o1.wounds+')','bad']);mark(id,'bad');}else if(dw>0){L.push([n+': +'+dw+' '+T2('zranění','wounds')+' ('+o0.wounds+' \u2192 '+o1.wounds+')','good']);mark(id,'good');}
  if(!!o1.stun!==!!o0.stun){L.push([n+': '+(o1.stun?'Stun (\u22121 APL)':T2('Stun pryč','Stun removed')),o1.stun?'bad':'good']);mark(id,o1.stun?'bad':'good');}
  const da=(o1.aplBonus||0)-(o0.aplBonus||0)-((o1.aplPen||0)-(o0.aplPen||0));if(da){L.push([n+': APL '+(da>0?'+':'')+da,da>0?'good':'bad']);mark(id,da>0?'good':'bad');}
  if(o1.order!==o0.order&&id!==act.operativeId){L.push([n+': '+T2('příkaz ','order ')+loc('order.'+o1.order),'warn']);mark(id,'warn');}
  const mv=Math.hypot(o1.pos.x-o0.pos.x,o1.pos.y-o0.pos.y);if(mv>0.05&&id!==act.operativeId){L.push([n+': '+T2('přesunut o ','moved by ')+mv.toFixed(1)+'\u2033','warn']);mark(id,'warn');}
  if(!!o1.blaze!==!!o0.blaze){L.push([n+': Blaze '+(o1.blaze?T2('hoří','burning'):T2('zhasnul','out')),o1.blaze?'bad':'good']);mark(id,o1.blaze?'bad':'good');}}
 for(const p in a.cp){const d=a.cp[p]-(b.cp[p]||0);if(d)L.push(['CP '+p+': '+(d>0?'+':'')+d+' ('+(b.cp[p]||0)+' \u2192 '+a.cp[p]+')','warn']);}
 try{if(a.mission&&b.mission)for(const p in a.mission.vp){const d=a.mission.vp[p]-(b.mission.vp[p]||0);if(d)L.push(['VP '+p+': '+(d>0?'+':'')+d,'good']);}}catch(e){}
 try{const c=(s,k)=>((s.eq&&s.eq[k])||[]).length,dm=c(a,'markers')-c(b,'markers'),ds=c(a,'smokes')-c(b,'smokes');if(dm)L.push([dm>0?T2('Položen marker vybavení','Equipment marker placed'):T2('Odebrán marker vybavení','Equipment marker removed'),'warn']);if(ds)L.push([ds>0?T2('Vznikl kouř','Smoke created'):T2('Kouř zmizel','Smoke gone'),'warn']);}catch(e){}
 let extra=[];try{const nl=(typeof log!=='undefined'&&log.length>=log0)?log.slice(log0):log.slice(-3);extra=nl.map(e=>{try{return fmt(e);}catch(x){return'';}}).filter(Boolean).slice(0,4);}catch(e){}
 return{L,ids,extra};}
function watch(before,log0,act,title){let n=0;const iv=setInterval(()=>{n++;if(S!==before||n>25){clearInterval(iv);if(S===before)return;
  try{const r=summarize(before,S,act,log0);res={title,L:r.L,extra:r.extra,ids:r.ids,actor:act.operativeId,t0:performance.now(),tp:S.tp};dirty=true;render();}catch(e){}}},120);}
const _doB=doApply;doApply=function(a,k){let special=false,title='';try{special=!!a&&((a.type==='performAction'&&!BASIC.includes(a.kind))||a.type==='ploy'||a.type==='useGambit');if(special)title=lbl(a);}catch(e){}
 const before=special?S:null,log0=special&&typeof log!=='undefined'?log.length:0;const r=_doB.apply(this,arguments);if(special)watch(before,log0,a,title);return r;};
const _uc=unitCard;unitCard=function(add,h,L){try{if(res&&res.tp!==S.tp)res=null;if(res){const c=E('div','actres'),t=E('div','at');t.appendChild(E('span','',res.title));const x=document.createElement('button');x.textContent='\u2715';x.onclick=()=>{res=null;dirty=true;render();};t.appendChild(x);c.appendChild(t);
  if(!res.L.length)c.appendChild(E('div','al',T2('Akce proběhla, ale na jednotky neměla viditelný vliv.','The action was carried out, but it had no visible effect on the units.')));
  for(const[s,k]of res.L)c.appendChild(E('div','al '+k,s));
  if(res.extra.length&&res.L.length<3)for(const s of res.extra)c.appendChild(E('div','ad',s));
  add(c);}}catch(e){}
 return _uc(add,h,L);};
const _p=paint;paint=function(now){_p(now);try{if(!res||mode!=='game'||PG||!S||!S.operatives)return;const age=(performance.now()-res.t0)/1000;if(age>6)return;dirty=true;
 const B=basis(),al=age<4?1:(6-age)/2,pulse=0.65+0.35*Math.sin(age*7);cx.save();cx.lineCap='round';
 const show=[...res.ids.entries()];if(res.actor&&S.operatives[res.actor]&&!res.ids.has(res.actor))show.push([res.actor,'actor']);
 for(const[id,k]of show){const o=S.operatives[id];if(!o||o.removed||o.placed===false)continue;const col=k==='actor'?'#ffffff':colr[k]||'#ffd24a',r=o.baseMm/2/25.4,z=(typeof opLift==='function'?opLift(o):0);cx.strokeStyle=col;
  for(const[kk,w,a]of[[0.9,12,0.14],[0.6,7,0.32],[0.32,4,0.95]]){cx.globalAlpha=a*al*pulse;cx.lineWidth=w;cx.beginPath();for(let i=0;i<=32;i++){const t=i/32*Math.PI*2,q=proj([o.pos.x+Math.cos(t)*(r+kk),o.pos.y+Math.sin(t)*(r+kk),0.06+z],B);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]);}cx.closePath();cx.stroke();}
  const p0=proj([o.pos.x,o.pos.y,opH(o)+z],B),p1=proj([o.pos.x,o.pos.y,opH(o)+z+2],B);cx.globalAlpha=0.9*al;cx.lineWidth=3;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();
  cx.fillStyle=col;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p0[0]-9,p0[1]-15);cx.lineTo(p0[0]+9,p0[1]-15);cx.closePath();cx.fill();}
 cx.restore();}catch(e){}};
})();
