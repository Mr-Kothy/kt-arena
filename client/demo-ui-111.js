// BUILD 173/175/179. FEEDBACK AFTER EVERY ACTION AND THE LIST OF INCAPACITATED UNITS.
// 0) Build 179: the info cards of the valid targets (#infoLayer of demo-ui-105) are hidden for as long as the shot window #sd of demo-ui-110 exists (body.sdOn, also body.sdDec). Before, they only stayed hidden for 3.5 s after the pick (body.tgtDone of demo-ui-109) and came back while the result was still open.
// 1) FEEDBACK CARD (#actFeed). Build 175: it sits at the LOG (top left, to the right of the LOG tab: left 44 px, top 62 px; while the log window is open it moves to the right of it) and EVERY message is also WRITTEN INTO THE LOG: a log event {t:'fb', text} is pushed after the events of the action and formatted by a wrapper of fmt as "> text" (the lines of one message are joined with a line break); the log text is refreshed at once.
//    doApply is wrapped: the state before is kept (state objects are replaced, never changed in place), and when the action has been applied the two states are compared (at once; polled up to 2 s when the state has not changed yet).
//    The result is a SHORT text, at most 4 lines, for example "Infiltrator dal jednotce Cherub 18 zranění." / "Cherub umírá." The actor is the operative of the action; for the last pass of a reaction window or a fight it is the attacker of the shot or fight kept in s.react / s.fight of the state before.
//    Lines: damage ("A dal jednotce B n zranění" when B belongs to the other player, "B: −n zranění" otherwise), healing, incapacitation ("B umírá"), Stun, Blaze, a move ("A: Dash 3.0″"), CP and VP changes, equipment markers and smoke, a shot that ended without damage ("A střílel na B, bez zranění"),
//    a special action without any visible effect. A step that changes nothing of this (a single pass of a reaction window, ordering, deploying) makes no card and no log line. At most 3 cards are shown, the newest on top, each fades out after 12 s or on a click.
//    The pulsing rings on the affected units come from demo-ui-106; its card in the panel (.actres) is hidden because this one says the same for every action.
// 2) The window "Akce" lists the INCAPACITATED units under the units that have already played (under "Už hráli"): a dimmed, crossed-out name in the colour of its player.
(()=>{
const css=document.createElement('style');
css.textContent='body.sdOn #infoLayer,body.sdDec #infoLayer{display:none!important}'
+'#actFeed{position:fixed;left:calc(44px + var(--sal,0px));top:calc(62px + var(--sat,0px));z-index:17;display:flex;flex-direction:column;gap:6px;align-items:stretch;width:min(340px,70vw);pointer-events:none}body:has(#wLog.open) #actFeed{left:calc(356px + var(--sal,0px))}'
+'#actFeed .fb{pointer-events:auto;cursor:pointer;background:rgba(14,16,19,.97);border:1px solid var(--line);border-left:4px solid var(--c,var(--acc));box-shadow:0 6px 24px rgba(0,0,0,.55);padding:6px 12px 7px;transition:opacity .5s;animation:fbin .25s ease-out}'
+'#actFeed .fb.out{opacity:0}#actFeed .fb .l{font:14px/1.4 var(--body);color:var(--text)}#actFeed .fb .l.bad{color:#f4a8a3}#actFeed .fb .l.good{color:#bff0c6}#actFeed .fb .l.warn{color:#f0dc9a}#actFeed .fb .l.dim{color:var(--dim)}#actFeed .fb .l.dead{color:#ff8a80;font-weight:700}'
+'@keyframes fbin{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}.actres{display:none!important}body.menuMode #actFeed{display:none}'
+'#panel .deadop{display:flex;align-items:center;height:30px;padding:0 10px;margin:0 0 4px;font-family:var(--hd);font-size:14px;letter-spacing:.05em;text-transform:uppercase;color:var(--dim);border:1px solid var(--line);border-left:3px solid var(--c,var(--line));background:rgba(255,255,255,.02);text-decoration:line-through;opacity:.8}';
document.head.appendChild(css);
const feed=document.createElement('div');feed.id='actFeed';document.body.appendChild(feed);
// the log line
const _fmt=fmt;fmt=function(e){if(e&&e.t==='fb')return '\u25b8 '+e.text;return _fmt(e);};
const refreshLog=()=>{try{const lg=document.getElementById('log');if(lg){lg.textContent=log.slice(-60).map(fmt).join('\n');lg.scrollTop=lg.scrollHeight;}}catch(e){}};
const nmOf=(s,o)=>{const dup=Object.values(s.operatives).some(q=>q.id!==o.id&&q.name===o.name&&q.owner===o.owner&&!q.removed);return dup?o.name+' ('+o.id+')':o.name;};
const MOVEK=['reposition','dash','fallBack','charge'];
function narrate(b,a,act){const L=[];const rb=b.react,fb=b.fight;
 const actId=(act&&act.operativeId)||(rb&&rb.attackerId)||(fb&&fb.attackerId)||null,A=actId&&a.operatives[actId]?a.operatives[actId]:null,A0=actId&&b.operatives[actId]?b.operatives[actId]:null;
 const hit=new Set();
 for(const id in a.operatives){const o1=a.operatives[id],o0=b.operatives[id];if(!o0)continue;const X=nmOf(a,o1),dw=o0.wounds-o1.wounds;
  if(dw>0){hit.add(id);if(A&&A.owner!==o1.owner)L.push([nmOf(a,A)+T2(' dal jednotce ',' dealt ')+X+' '+dw+T2(' zran\u011bn\u00ed.',' damage.'),'bad']);else L.push([X+': \u2212'+dw+T2(' zran\u011bn\u00ed.',' wounds.'),'bad']);}
  else if(dw<0){L.push([X+': +'+(-dw)+T2(' zran\u011bn\u00ed (l\u00e9\u010den\u00ed).',' wounds (healed).'),'good']);}
  if(!o0.removed&&o1.removed&&!o1.escaped){hit.add(id);L.push([X+T2(' um\u00edr\u00e1.',' is incapacitated.'),'dead']);}
  if(!!o1.stun!==!!o0.stun)L.push([X+(o1.stun?T2(' je omr\u00e1\u010den (\u22121 APL).',' is stunned (\u22121 APL).'):T2(': Stun pry\u010d.',': Stun removed.')),o1.stun?'bad':'good']);
  if(!!o1.blaze!==!!o0.blaze)L.push([X+(o1.blaze?T2(' ho\u0159\u00ed (Blaze).',' is burning (Blaze).'):T2(': Blaze zhasl.',': Blaze is out.')),o1.blaze?'bad':'good']);
  const da=(o1.aplBonus||0)-(o0.aplBonus||0)-((o1.aplPen||0)-(o0.aplPen||0));if(da&&id!==actId)L.push([X+': APL '+(da>0?'+':'')+da+'.',da>0?'good':'warn']);}
 if(act&&act.type==='performAction'&&MOVEK.includes(act.kind)&&A&&A0){const d=Math.hypot(A.pos.x-A0.pos.x,A.pos.y-A0.pos.y);if(d>0.05)L.push([nmOf(a,A)+': '+loc('act.'+act.kind)+' '+d.toFixed(1)+'\u2033','dim']);}
 const shotEnd=(act&&act.type==='performAction'&&act.kind==='shoot'&&!(a.react&&a.react.kind==='shoot'))||(rb&&rb.kind==='shoot'&&!(a.react&&a.react.kind==='shoot'));
 if(shotEnd){const tid=(act&&act.target)||(rb&&rb.seq&&rb.seq[rb.i]&&rb.seq[rb.i].id);if(tid&&A&&a.operatives[tid]&&!hit.has(tid))L.push([nmOf(a,A)+T2(' st\u0159\u00edlel na ',' shot at ')+nmOf(a,a.operatives[tid])+T2(', bez zran\u011bn\u00ed.',', no damage.'),'dim']);}
 for(const p in a.cp){const d=a.cp[p]-(b.cp[p]||0);if(d&&!(act&&act.type==='activate'))L.push(['CP '+p+': '+(d>0?'+':'')+d,'warn']);}
 try{if(a.mission&&b.mission)for(const p in a.mission.vp){const d=a.mission.vp[p]-(b.mission.vp[p]||0);if(d)L.push(['VP '+p+': '+(d>0?'+':'')+d+'.','good']);}}catch(e){}
 try{const c=(s,k)=>((s.eq&&s.eq[k])||[]).length,dm=c(a,'markers')-c(b,'markers'),ds=c(a,'smokes')-c(b,'smokes');if(act&&act.type==='performAction'){if(dm>0)L.push([T2('Polo\u017een marker vybaven\u00ed.','Equipment marker placed.'),'warn']);if(ds>0)L.push([T2('Vznikl kou\u0159.','Smoke created.'),'warn']);}}catch(e){}
 if(!L.length&&act&&act.type==='performAction'&&!['reposition','dash','fallBack','charge','shoot','fight'].includes(act.kind)&&A){let t='';try{t=lbl(act);}catch(e){t=act.kind;}L.push([nmOf(a,A)+': '+t+T2(' \u2013 bez viditeln\u00e9ho \u00fa\u010dinku.',' \u2013 no visible effect.'),'dim']);}
 return{L:L.slice(0,4),owner:A?A.owner:null};}
function push(r){if(!r.L.length)return;const c=document.createElement('div');c.className='fb';c.style.setProperty('--c',(OWN[r.owner]||{}).c||'#f47d44');for(const[t,k]of r.L){const l=document.createElement('div');l.className='l '+k;l.textContent=t;c.appendChild(l);}
 const kill=()=>{c.classList.add('out');setTimeout(()=>c.remove(),520);};c.onclick=kill;feed.insertBefore(c,feed.firstChild);while(feed.children.length>3)feed.lastChild.remove();setTimeout(kill,12000);
 try{log.push({t:'fb',text:r.L.map(x=>x[0]).join('\n   ')});refreshLog();}catch(e){}}
const _doB=doApply;doApply=function(a,k){const before=(typeof S!=='undefined')?S:null;const r=_doB.apply(this,arguments);
 try{if(before&&mode==='game'&&!PG){let n=0;const go=()=>{if(S!==before){push(narrate(before,S,a));return true;}return false;};if(!go()){const iv=setInterval(()=>{n++;if(go()||n>20)clearInterval(iv);},100);}}}catch(e){}
 return r;};
// ---- 2) incapacitated units under the used ones ----
const _uc=unitCard;unitCard=function(add,h,L){const r=_uc(add,h,L);
 try{if(mode==='game'&&!PG&&S&&S.operatives){const dead=Object.values(S.operatives).filter(o=>o.removed&&!o.escaped&&o.placed!==false);if(dead.length){h(T2('Vy\u0159azen\u00e9','Incapacitated'));for(const o of dead){const d=E('div','deadop',o.name);d.style.setProperty('--c',(OWN[o.owner]||{}).c||'#888');add(d);}}}}catch(e){}
 return r;};
})();
