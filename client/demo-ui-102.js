// BUILD 160: SAFE AREAS (iPhone rounded corners and notch, iPad status bar) AND ONE LOOK FOR THE POP-UPS. CSS plus a little script; it changes no game logic.
// 1) SAFE AREAS. The page is made with viewport-fit=cover and a translucent status bar (tools/build-demo.mjs), so the game is drawn under the status bar, the notch, the home indicator and the rounded corners; only the top bar of demo-ui-40 (and only when body.mob) used env(safe-area-inset-*).
//    Here the four insets are CSS variables --sat --sar --sab --sal (the top one is at least 20 px on an iPad or iPhone launched from the home screen: iOS 15 and older report 0 there). #hud (all game windows: panel, log, the cards of operatives) is moved into the safe rectangle, the top bar and the menu get padding, the elements that sit in the body (toast, rotation hint, ploys drawer and tab, the ladder button) get a margin.
//    window.__ktSafe() gives the insets in pixels (the overlap guard of demo-ui-100 uses it).
// 2) THE SAME POP-UP LOOK: the CP pop-up (.cppop), the window of the calculation (#kcalc), the secret choice (#aoq), the closing card of the menu (#mcard) and the rotation hint have one background, one frame (1 px line, 3 px accent on top), one shadow and the same heading font.
// 3) LESS IN THE POP-UPS: the window of the calculation of a move keeps the cost rows (total, ground, floors, ladders, vaults, doors, difference); the explaining lines under them (.sub), the line S: ... (.dbg) and the rows Engine and Hledani (the search) are developer diagnostics and show only with ?debug in the address (or localStorage.ktdebug = '1').
(()=>{
const css=document.createElement('style');
css.textContent=':root{--sat:max(env(safe-area-inset-top,0px),var(--kt-top-min,0px));--sar:env(safe-area-inset-right,0px);--sab:env(safe-area-inset-bottom,0px);--sal:env(safe-area-inset-left,0px)}'
+'#hud{inset:var(--sat) var(--sar) var(--sab) var(--sal)!important}'
+'body #top,body.mob #top{padding-top:max(6px,var(--sat))!important;padding-left:max(10px,var(--sal))!important;padding-right:max(10px,var(--sar))!important}'
+'#mwrap{padding-top:max(3vh,var(--sat))!important;padding-bottom:max(3vh,var(--sab))!important;padding-left:max(4vw,var(--sal))!important;padding-right:max(4vw,var(--sar))!important}'
+'.ktSafe{margin:var(--sat) var(--sar) var(--sab) var(--sal)}'
+'#toast{margin-bottom:var(--sab)}#rotHint{margin-bottom:var(--sab)}'
+'.cppop,#kcalc .cppop,#aoq .oq-box,#mcard,#rotHint{background:rgba(18,20,23,.96)!important;border:1px solid var(--line)!important;border-top:3px solid var(--acc)!important;box-shadow:0 6px 24px rgba(0,0,0,.5)!important;border-radius:0!important;color:var(--text)}'
+'.cppop .cplab,#aoq .oq-q,#aoq .oq-h,#mcard .mt{font-family:var(--hd);letter-spacing:.1em;text-transform:uppercase}'
+'.cppop .cprow{padding:3px 0;border-bottom:1px solid rgba(255,255,255,.06)}.cppop .cprow:last-child{border-bottom:0}'
+'body.mob .cppop,body.mob #kcalc .cppop{font-size:13px}'
+'body:not(.ktdebug) #kcalc .sub,body:not(.ktdebug) #kcalc .dbg,body:not(.ktdebug) #kcalc .ktdbg{display:none!important}';
document.head.appendChild(css);
try{const dbg=/[?&]debug\b/.test(location.search)||localStorage.getItem('ktdebug')==='1';document.body.classList.toggle('ktdebug',dbg);}catch(e){}
const ua=navigator.userAgent||'',ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
document.documentElement.style.setProperty('--kt-top-min',(ios&&standalone)?'20px':'0px');
const probe=document.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--sat) var(--sar) var(--sab) var(--sal)';document.body.appendChild(probe);
window.__ktSafe=()=>{try{const c=getComputedStyle(probe);return{t:parseFloat(c.paddingTop)||0,r:parseFloat(c.paddingRight)||0,b:parseFloat(c.paddingBottom)||0,l:parseFloat(c.paddingLeft)||0};}catch(e){return{t:0,r:0,b:0,l:0};}};
const tag=()=>{try{for(const id of['ployDr','ployTab','panTab','ladderBtn','fsbtn']){const el=document.getElementById(id);if(el&&!el.closest('#hud')&&!el.closest('#top'))el.classList.add('ktSafe');}
 for(const r of document.querySelectorAll('#kcalc .cprow')){const l=r.firstChild&&r.firstChild.textContent||'';r.classList.toggle('ktdbg',/^(Engine|Hled\u00e1n\u00ed|Search)/.test(l));}}catch(e){}};
tag();setInterval(tag,400);
})();
