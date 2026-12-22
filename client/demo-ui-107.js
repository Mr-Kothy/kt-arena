// BUILD 167. THREE THINGS.
// 1) WEAPON CHOICE (see packages/engine/pregame.js: weaponChoices, oneOfEachType, autoRoster). Every operative has ONE melee and at most ONE ranged weapon in the game.
//    QUICK START (button #mquick of demo-ui-61): the weapons are chosen at random among what the operative can have (autoRoster gets Math.random while the quick start runs; the flag window.__ktQuick is set around its click handler).
//    OTHER GAMES: the roster editor (rosterEditor of demo-ui-2) gets a section "Operative weapons" under the roster: for every operative that has a choice (more than one melee or ranged weapon after its option) a drop-down per type; the choice is kept in roster entry .w = {ranged, melee}.
//    Without a choice the first weapon of the datacard is used.
// 2) THE CARD OF AN OPERATIVE shows APL as REMAINING / MAXIMUM (maximum = aplEff: APL with bonus, Stun and penalty; remaining = maximum - spent action points of this activation).
// 3) SHOOT DIAGNOSTICS: the click handlers of the target / weapon choice of demo-ui-97 are guarded there; this file only adds nothing to the engine.
(()=>{
// ---- 1) quick start random, roster selects ----
const _ar=autoRoster;autoRoster=function(team,rnd){return _ar(team,rnd||(window.__ktQuick?Math.random:undefined));};
try{const q=document.getElementById('mquick');if(q&&q.onclick){const f=q.onclick;q.onclick=function(){window.__ktQuick=true;try{return f.apply(this,arguments);}finally{window.__ktQuick=false;}};}}catch(e){}
const _re=rosterEditor;rosterEditor=function(add,h,p){_re(add,h,p);
 try{const team=TEAMDEFS[PG.teams[p]],draft=pgDraft[p];if(!draft)return;const rows=[];for(const e of draft){const ch=weaponChoices(team,e);if(ch.ranged.length>1||ch.melee.length>1)rows.push([e,ch]);}
  if(!rows.length)return;h(T2('Zbraně operativců','Operative weapons'));
  add(E('p','hint',T2('Každý operativec použije jednu zbraň na blízko a nejvýš jednu na dálku. Bez výběru platí první v seznamu.','Each operative uses one melee weapon and at most one ranged weapon. Without a choice the first in the list is used.')));
  for(const[e,ch]of rows){const w=E('div','row');w.style.alignItems='center';const l=E('span','',opName(team,e.type));l.style.cssText='min-width:9em;font-family:var(--hd);font-size:16px';w.appendChild(l);
   for(const[t,lab]of[['ranged',T2('na dálku','ranged')],['melee',T2('na blízko','melee')]]){if(ch[t].length<2)continue;const sel=document.createElement('select');sel.style.width='auto';sel.title=lab;
    for(const n of ch[t]){const o=document.createElement('option');o.value=n;o.textContent=lab+': '+n;sel.appendChild(o);}
    sel.value=(e.w&&ch[t].includes(e.w[t]))?e.w[t]:ch[t][0];sel.onchange=()=>{e.w=Object.assign({},e.w,{[t]:sel.value});};w.appendChild(sel);}
   add(w);}}catch(er){try{window.__ktReport&&window.__ktReport('ui-107 roster',er);}catch(x){}}};
// ---- 2) APL remaining / maximum on the card ----
const _ce=cardEl;cardEl=function(o){const c=_ce(o);try{const b=c.querySelector('.stats b');if(b){const mx=(typeof aplEff==='function')?aplEff(o):o.apl,rem=Math.max(0,mx-(o.spent||0));b.textContent=rem+'/'+mx;b.title=T2('zbývající / maximální APL','remaining / maximum APL');}}catch(e){}return c;};
})();
