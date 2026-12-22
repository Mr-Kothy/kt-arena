// BUILD 171/172/174. WHERE THE REACTIONS OF A SHOT ARE DECIDED. The engine opens up to four reaction windows during one shot (s.react with kind 'shoot': target, attack, defence, damage; game.js). Three modes (Settings > "Reactions during a shot", localStorage kt-arena-rxshoot = win | skip | panel; the default is win; the old value 1 means panel):
//    WIN (default): the reactions are decided INSIDE THE DICE WINDOW and it is ONE WINDOW FROM THE FIRST QUESTION TO THE RESULT. reactPanel is wrapped: for a shot reaction its content (title shooter -> target . weapon, the small player line, the step bar and "Pass" of demo-ui-109, the dice with the clickable re-roll, the ploy buttons) is drawn into ONE card #shotWin in the container of the dice cards (#dice2 of demo-ui-5, class bd, the same look).
//          The card is the same element from the first window to the last. Build 174: when the shot is resolved, demo-ui-5 builds its result card (rolling dice, "Zraneni: n", the summary) as a new .bd element; a MutationObserver takes the CONTENT of that new card over into #shotWin and removes the new card, so the reaction card BECOMES the result card (no second window).
//          Because render() runs before the observer (it is a microtask), the card is not removed when s.react ends but marked data-pend for up to 1 s (pointer-events none); the result fills it (data-fin; click or 9 s closes it). Without any reaction window there is no #shotWin and the result card of demo-ui-5 simply appears alone.
//          The panel "Akce" only says that the shot is resolved in the dice window; the centred modal frame of the panel (#wPanel.center) and the decision box (#ktHud) are hidden meanwhile (body.shotWinOn).
//    SKIP: the windows are passed automatically (doApply passReaction, at most 16 times, in one JavaScript task, before the panel is drawn). Command Re-roll and the other reaction ploys of a shot cannot be used then.
//    PANEL: as before: the windows are drawn in the panel (with the step bar of demo-ui-109).
//    Other reactions (fight, redeem, strike) are not touched in any mode.
(()=>{
const KEY='kt-arena-rxshoot';let md='win';try{const v=localStorage.getItem(KEY);md=v==='skip'?'skip':(v==='panel'||v==='1')?'panel':'win';}catch(e){}
const css=document.createElement('style');
css.textContent='#shotWin{cursor:default;max-width:760px;text-align:left}#shotWin .bt{margin-bottom:6px;text-align:center}#shotWin .banner{display:flex;justify-content:center;background:transparent;border:0;padding:0 0 4px}#shotWin .banner b{display:none}#shotWin .banner span{font:12px var(--mono);color:var(--dim)}'
+'#shotWin .hint{color:var(--dim);font-size:13px;line-height:1.4;margin:4px 0}#shotWin button{margin:3px 4px 3px 0;width:auto}#shotWin .h{margin-top:8px}#shotWin .row{justify-content:center}#shotWin[data-pend]{pointer-events:none}#shotWin[data-fin]{text-align:center}'
+'body.shotWinOn #wPanel.center{display:none!important}body.shotWinOn #ktHud{display:none!important}';
document.head.appendChild(css);
let busy=false;
function autoPass(){if(md!=='skip'||busy||typeof S==='undefined'||!S||mode!=='game'||PG)return;let g=0;busy=true;try{while(S&&S.react&&S.react.kind==='shoot'&&g++<16){const p=S.react.player;try{rxSel=[];}catch(e){}doApply({type:'passReaction',player:p});}}catch(e){try{window.__ktReport&&window.__ktReport('ui-110',e);}catch(x){}}finally{busy=false;}}
const getCard=()=>{let c=document.getElementById('shotWin');if(c&&(c.dataset.fin||c.dataset.pend)){c.remove();c=null;}if(!c){c=document.createElement('div');c.id='shotWin';c.className='bd';(document.getElementById('dice2')||document.body).appendChild(c);}return c;};
const softDrop=()=>{document.body.classList.remove('shotWinOn');const c=document.getElementById('shotWin');if(!c||c.dataset.fin||c.dataset.pend)return;c.dataset.pend='1';setTimeout(()=>{if(c.isConnected&&!c.dataset.fin)c.remove();},1000);};
const hardDrop=()=>{const c=document.getElementById('shotWin');if(c)c.remove();document.body.classList.remove('shotWinOn');};
const _rp=reactPanel;reactPanel=function(add,h,L){const r=S.react;if(md!=='win'||!r||r.kind!=='shoot')return _rp(add,h,L);
 try{const c=getCard(),A=S.operatives[r.attackerId],e=r.seq&&r.seq[r.i],T=e&&S.operatives[e.id],W=A&&A.weapons[r.weapon];c.style.setProperty('--c',((OWN[S.react.player]||{}).c)||'#f47d44');c.innerHTML='';
  const addC=x=>c.appendChild(x),hC=t=>addC(E('div','h',t));
  if(A&&T)addC(E('div','bt',nm(A.id)+' \u2192 '+nm(T.id)+(W?' \u00b7 '+W.name:'')));
  const res=_rp(addC,hC,L);document.body.classList.add('shotWinOn');add(E('p','hint',T2('St\u0159elba se vyhodnocuje v okn\u011b s kostkami.','The shot is resolved in the dice window.')));return res;}
 catch(err){hardDrop();try{window.__ktReport&&window.__ktReport('ui-110 win',err);}catch(x){}return _rp(add,h,L);}};
const _r=render;render=function(){autoPass();if(!(S&&S.react&&S.react.kind==='shoot'))softDrop();return _r.apply(this,arguments);};
// the result card of demo-ui-5 is taken over by the reaction card
try{new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(!(n instanceof HTMLElement)||!n.classList.contains('bd')||n.id==='shotWin')continue;const sw=document.getElementById('shotWin');if(!sw||!sw.dataset.pend||sw.dataset.fin)continue;
  const col=n.style.getPropertyValue('--c');sw.innerHTML='';while(n.firstChild)sw.appendChild(n.firstChild);n.remove();if(col)sw.style.setProperty('--c',col);delete sw.dataset.pend;sw.dataset.fin='1';sw.style.cursor='pointer';sw.onclick=()=>sw.remove();
  setTimeout(()=>{if(sw.isConnected){sw.classList.add('out');setTimeout(()=>sw.remove(),400);}},9000);}}).observe(document.body,{childList:true,subtree:true});}catch(e){}
const sec=document.querySelector('.sec[data-sec=settings]');
if(sec){const lab=E('div','msec',T2('Reakce p\u0159i st\u0159elb\u011b','Reactions during a shot'));let bt;
 const NAMES={win:T2('v okn\u011b s kostkami (v\u00fdchoz\u00ed)','in the dice window (default)'),skip:T2('p\u0159eskakovat (bez reakc\u00ed)','skip (no reactions)'),panel:T2('v panelu (4 okna)','in the panel (4 windows)')};
 const refresh=()=>{bt.textContent=T2('Reakce p\u0159i st\u0159elb\u011b: ','Reactions during a shot: ')+NAMES[md];};
 bt=btn('',()=>{md=md==='win'?'skip':md==='skip'?'panel':'win';try{localStorage.setItem(KEY,md);}catch(e){}refresh();});refresh();sec.appendChild(lab);sec.appendChild(bt);}
})();
