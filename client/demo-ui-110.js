// BUILD 171. THE DICE WINDOW IS THE ONLY WINDOW OF A SHOT. The engine opens up to four reaction windows during one shot (s.react with kind 'shoot': target, attack, defence, damage; game.js). By default they are now PASSED AUTOMATICALLY, before the panel is drawn:
//    render is wrapped; while s.react is a shot reaction, doApply({type:'passReaction', player}) is called for the player who is asked (at most 16 times), all inside one JavaScript task, so no "Reakce" window is ever drawn, and then the shot is resolved and the event 'shoot' makes the dice card of demo-ui-5 (and the animation of demo-ui-109).
//    The price: Command Re-roll and the other reaction ploys of a shot cannot be used. Settings > "Reactions during a shot" switches the windows back on (localStorage kt-arena-rxshoot = 1); then the one-card version of demo-ui-109 applies.
//    Other reactions (fight, redeem, strike) are not touched.
(()=>{
const KEY='kt-arena-rxshoot';let on=false;try{on=localStorage.getItem(KEY)==='1';}catch(e){}
let busy=false;
function autoPass(){if(on||busy||typeof S==='undefined'||!S||mode!=='game'||PG)return;let g=0;busy=true;try{while(S&&S.react&&S.react.kind==='shoot'&&g++<16){const p=S.react.player;try{rxSel=[];}catch(e){}doApply({type:'passReaction',player:p});}}catch(e){try{window.__ktReport&&window.__ktReport('ui-110',e);}catch(x){}}finally{busy=false;}}
const _r=render;render=function(){autoPass();return _r.apply(this,arguments);};
const sec=document.querySelector('.sec[data-sec=settings]');
if(sec){const lab=E('div','msec',T2('Reakce p\u0159i st\u0159elb\u011b','Reactions during a shot'));let bt;const refresh=()=>{bt.textContent=on?T2('Okna reakc\u00ed: zapnuto','Reaction windows: on'):T2('Okna reakc\u00ed: vypnuto (st\u0159elba se vyhodnot\u00ed v jednom okn\u011b)','Reaction windows: off (a shot resolves in one window)');};
 bt=btn('',()=>{on=!on;try{localStorage.setItem(KEY,on?'1':'0');}catch(e){}refresh();});refresh();sec.appendChild(lab);sec.appendChild(bt);}
})();
