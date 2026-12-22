// BUILD 168. THREE THINGS.
// 1) ONE WINDOW FOR THE DICE. A shot used to be resolved in three places: the decision window in the middle (#wPanel.center with reactPanel: dice rows, Command Re-roll, "No reaction"), the record #accRec and the big dice cards #dice2 (.bd, demo-ui-5; the best one, with the animation).
//    Now: (a) reactPanel builds its content into a card #rxDock (class bd, the look of the big dice cards) that is the LAST child of #dice2, so the decision stands directly under the dice it is about, in the same window; the middle window #wPanel.center is hidden (body.rxdock) together with its dimming; the dock goes away when the reaction ends.
//    (b) #accRec is hidden (its content repeats the summary of the big dice cards). The dice rows of the dock stay: they are what you click to re-roll a die.
// 2) THE REASON OF AN INVALID TARGET is written into the hover pop-up of the operative (#oppop of demo-ui-15): under the stats a row "Valid target" / "Not a valid target" and, for an invalid one, the reason (shooter in control range, Concealed in cover, Range of the weapons and the distance, ...). It uses the info of demo-ui-70 (window.__ktTI, kept here);
//    the separate hover card of invalid targets of demo-ui-105 is no longer used (the boxes of invalid targets are filtered out before they reach it), valid targets keep their cards with the leader line.
// 3) THE UI IS 20 % SMALLER (not on a phone, body.mob has its own sizes): the top bar, the panels, the log, the cards, the Ploys drawer, the big dice window, the order question, the hover pop-ups and the cards above targets are scaled with the CSS property scale (0.8) around the edge they hang on,
//    so they keep their place. Elements that are slid by a transform (the centred panel, the dice window) use translate instead (transform:none), otherwise the scale would shrink the shift. The menu uses zoom 0.85.
(()=>{
const css=document.createElement('style');
css.textContent='#accRec{display:none!important}body.rxdock #wPanel.center{display:none!important}'
+'#rxDock{text-align:left;cursor:default;min-width:340px;max-width:560px}#rxDock .banner{margin-bottom:6px}#rxDock .h{margin-top:8px}#rxDock button{display:block;width:100%;text-align:left;margin:4px 0}#rxDock .row button{display:inline-block;width:auto}'
+'#oppop{max-width:260px}#oppop .ptv{margin-top:6px;padding-top:5px;border-top:1px solid var(--line);font-family:var(--hd);font-size:15px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}#oppop .ptv.ok{color:#bff0c6}#oppop .ptv.bad{color:#f4a8a3}'
+'#oppop .ptw{font-family:var(--body);font-size:12px;letter-spacing:0;text-transform:none;font-weight:400;color:#f4a8a3;line-height:1.35;margin-top:2px}'
+'body:not(.mob) #top{width:125vw;right:auto;scale:.8;transform-origin:0 0}'
+'body:not(.mob) #wPanel{scale:.8;transform-origin:100% 0}'
+'body:not(.mob) #wPanel.center{transform:none!important;translate:-50% -50%;transform-origin:50% 50%}'
+'body:not(.mob) #wLog{scale:.8;transform-origin:0 0}'
+'body:not(.mob) #cardL{scale:.8;transform-origin:0 100%}body:not(.mob) #cardR{scale:.8;transform-origin:100% 100%}'
+'body:not(.mob) #ployDr{scale:.8;transform-origin:100% 100%}'
+'body:not(.mob) #dice2{transform:none;translate:-50% 0;scale:.8;transform-origin:50% 0}'
+'body:not(.mob) .oq-box{scale:.8}'
+'body:not(.mob) #oppop,body:not(.mob) #terrTip,body:not(.mob) #gloss,body:not(.mob) #actPick{scale:.8;transform-origin:0 0}'
+'body:not(.mob) .icard{padding:5px 9px 6px;min-width:140px;max-width:215px}body:not(.mob) .icard .inm{font-size:15px}body:not(.mob) .icard .idist{font-size:11px}body:not(.mob) .icard .ist b{font-size:13px}body:not(.mob) .icard .ist i{font-size:9px}body:not(.mob) .icard .ir{font-size:11px}body:not(.mob) .icard .iwhy{font-size:10px}'
+'body:not(.mob) #mwrap{zoom:.85}';
document.head.appendChild(css);

// ---- 1) reactions inside the big dice window ----
const dock=document.createElement('div');dock.id='rxDock';dock.className='bd';
function ensureDock(){const d2=document.getElementById('dice2');if(!d2)return false;if(dock.parentNode!==d2||d2.lastChild!==dock)d2.appendChild(dock);return true;}
function dockOff(){document.body.classList.remove('rxdock');if(dock.parentNode)dock.remove();}
const _rp=reactPanel;reactPanel=function(add,h,L){
 if(!ensureDock())return _rp(add,h,L);
 dock.innerHTML='';try{dock.style.setProperty('--c',(OWN[S.react.player]||{}).c||'#f47d44');}catch(e){}document.body.classList.add('rxdock');
 return _rp(x=>dock.appendChild(x),t=>dock.appendChild(E('div','h',t)),L);};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(!(S&&S.react&&!PG&&mode==='game'))dockOff();}catch(e){}return r;};
setInterval(()=>{try{if(S&&S.react&&!PG&&mode==='game'&&dock.childNodes.length)ensureDock();else if(dock.parentNode)dockOff();}catch(e){}},500);

// ---- 2) reason of an invalid target in the hover pop-up ----
window.__ktTI={};
const _ib=window.__ktInfoBoxes;window.__ktInfoBoxes=function(boxes,B){const m={};for(const b of boxes)if(b[3])m[b[0].id]=b[3];window.__ktTI=m;return _ib?_ib(boxes.filter(b=>!(b[3]&&b[3].enemy&&!b[3].valid)),B):undefined;};
const _ih=window.__ktInfoHide;window.__ktInfoHide=function(){window.__ktTI={};return _ih?_ih():undefined;};
cv.addEventListener('pointermove',e=>{try{const pop=document.getElementById('oppop');if(!pop||pop.style.display==='none'||!window.__ui15)return;const id=window.__ui15.hit(e),inf=id&&window.__ktTI[id];if(!inf||!inf.enemy)return;
 const d=document.createElement('div');d.className='ptv '+(inf.valid?'ok':'bad');d.textContent=(inf.valid?T2('Platn\u00fd c\u00edl','Valid target'):T2('Neplatn\u00fd c\u00edl','Not a valid target'))+' \u00b7 '+inf.dist.toFixed(1)+'\u2033';pop.appendChild(d);
 if(!inf.valid&&inf.why){const w=document.createElement('div');w.className='ptw';w.textContent=inf.why;pop.appendChild(w);}
 const r=pop.getBoundingClientRect();if(r.bottom>innerHeight-8)pop.style.top=Math.max(8,innerHeight-8-r.height)+'px';}catch(x){}});
})();
