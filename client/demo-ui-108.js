// BUILD 169. FIVE SMALL THINGS.
// 1) THE MOVEMENT WINDOW (#kcalc, demo-ui-66 / 100) is shown only while a move is being made: a drag with a ghost (mdrag.ghost), a picked place (clickPrev.ghost) or an unfinished move (pend). The class body.kmove is set by this file (every 100 ms); outside of it #kcalc is hidden by CSS. With ?debug in the address it stays as before.
// 2) THE CP POP-UP (the pop-up under the CP chip, demo-ui-22 / 45 / 80 and the Approved Ops files): the row "VP" is called "Victory points" and is the LAST row. The row "Communion" (demo-ui-80) belongs to the VESPID STINGWINGS: it exists only when a Vespid team plays and shows their Communion points
//    (each turning point D3, +1 with a living Oversight Drone; a Vespid may shoot only the closest enemy within 8″, any other target costs 1 point; the Strain Leader once per activation for free). It is now labelled so and has a tooltip.
// 3) THE MISSION IN THE TOP BAR: a chip "Mission: <crit op> · Kill op" (Joint Ops: the number of the mission) at the left of the bar, in the game only.
// 4) THE BUTTON END ACTIVATION (#endAct, demo-ui-51) is smaller (font, padding, auto width) and lies UNDER the info cards of the Sight view (#endAct z-index 13; #infoLayer of demo-ui-105 z-index 34), so it no longer covers their pop-ups.
// 5) IN THE PANEL "Akce" (demo-ui-97) a dimmed action does not say "not enough AP": the dimmed row is enough (other reasons stay).
(()=>{
const css=document.createElement('style');
css.textContent='body:not(.kmove):not(.ktdebug) #kcalc{display:none!important}'
+'#endAct{font-size:14px!important;padding:4px 12px!important;line-height:1.2!important;min-height:0!important;height:auto!important;width:auto!important;min-width:0!important;z-index:13!important}'
+'#infoLayer{z-index:34!important}'
+'#chips .msn{font-family:var(--hd);letter-spacing:.08em;text-transform:uppercase;border-left-color:var(--acc)}';
document.head.appendChild(css);

// ---- 1) movement window only while moving ----
const moving=()=>{try{return !!((typeof mdrag!=='undefined'&&mdrag&&mdrag.ghost)||(typeof clickPrev!=='undefined'&&clickPrev&&clickPrev.ghost)||(typeof pend!=='undefined'&&pend));}catch(e){return false;}};
setInterval(()=>{try{document.body.classList.toggle('kmove',moving());}catch(e){}},100);

// ---- 2) CP pop-up, 3) mission chip ----
function cpTidy(){const pop=document.querySelector('#chips .cppop');if(!pop)return;let vp=null;
 for(const rw of pop.querySelectorAll('.cprow')){const l=rw.querySelector('.cplab');if(!l)continue;const t=l.textContent.trim();
  if(t==='VP'||t==='Victory points'){l.textContent='Victory points';vp=rw;}
  else if(/^Communion/.test(t)){l.textContent=T2('Communion (body Vespidů)','Communion (Vespid points)');rw.title=T2('Společenství Vespid Stingwings: každé kolo D3 bodů (+1 se živým Oversight Dronem). Vespid smí střílet jen na nejbližší cíl do 8″, jiný cíl stojí 1 bod.','Vespid Stingwings Communion: D3 points each turning point (+1 with a living Oversight Drone). A Vespid may shoot only the closest enemy within 8″; any other target costs 1 point.');}}
 if(vp)pop.appendChild(vp);}
function missionName(){if(!S||PG||mode!=='game'||!S.operatives)return'';
 if(S.joint){let t='';try{t=loc('menu.j'+S.joint.mission);}catch(e){}if(!t||t==='menu.j'+S.joint.mission)t='Joint Ops '+S.joint.mission;return t;}
 const m=S.mission;if(!m)return'';const c=m.critOp;let t='';try{t=loc('crit.'+c);}catch(e){}if(!t||t==='crit.'+c)t=m.critName||('Crit op '+c);return t+' \u00b7 Kill op';}
function missionChip(){const c=document.getElementById('chips');if(!c||c.querySelector('.msn'))return;const n=missionName();if(!n)return;const s=document.createElement('span');s.className='chip msn';s.textContent=T2('Mise: ','Mission: ')+n;c.insertBefore(s,c.firstChild);}
const _ch=chips;chips=function(){const r=_ch.apply(this,arguments);try{cpTidy();missionChip();}catch(e){}return r;};

// ---- 5) no "not enough AP" text in the panel Akce ----
function clean(){try{for(const s of document.querySelectorAll('#panel .acts .ar.off .ab')){if(/^(nedost\. AP|not enough AP)/.test(s.textContent))s.textContent='';}}catch(e){}}
const _uc=unitCard;unitCard=function(add,h,L){const r=_uc(add,h,L);clean();return r;};
})();
