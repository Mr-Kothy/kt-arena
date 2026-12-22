// BUILD 169. FOUR THINGS.
// 1) THE WINDOW OF THE CALCULATION OF A MOVE (#kcalc, demo-ui-66 / 100) is shown ONLY WHILE A MOVE IS BEING MADE: a drag of the operative (mdrag), a clicked preview (clickPrev) or an unconfirmed move (pend). The rest of the time it carries the class ktOff (display none), checked 7 times a second.
// 2) THE CP POP-UP (top, centre; made by demo-ui-22 block 3 / 27, extended by demo-ui-80): the row "VP" is renamed to "Victory points" and moved to the very BOTTOM; a MISSION row is added at the top (the Crit op of the game, or the Joint Ops mission), and the same text is a small label under the CP chip, visible while the pop-up is closed.
//    The row "Communion" is the resource of the Vespid Stingwings (s.comm, demo-ui-80): points that a Vespid spends to shoot a target other than the closest one within 8 inches; every turning point the player gets D3 (+1 with a living Oversight Drone). It exists only when a Vespid team plays; the row is renamed "Communion (Vespid points)" so that it says what it is.
// 3) THE PANEL "Akce": a dimmed row of an action no longer says "not enough AP" (the greyed row is enough). Other reasons stay.
// 4) The small pieces of CSS for 1) and 2).
(()=>{
const css=document.createElement('style');
css.textContent='#kcalc.ktOff{display:none!important}'
+'.cpwrap .mlab{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:3px;white-space:nowrap;font:600 12px var(--hd);letter-spacing:.14em;text-transform:uppercase;color:var(--dim);pointer-events:none}.cpwrap:hover .mlab,.cpwrap.open .mlab{display:none}'
+'.cppop .cprow.mis .cpmv{font-family:var(--hd);font-size:18px;letter-spacing:.06em;text-transform:uppercase;color:var(--text)}';
document.head.appendChild(css);

// ---- 1) move window only while moving ----
setInterval(()=>{try{const k=document.getElementById('kcalc');if(!k)return;const mv=!!((typeof mdrag!=='undefined'&&mdrag)||(typeof clickPrev!=='undefined'&&clickPrev)||(typeof pend!=='undefined'&&pend));k.classList.toggle('ktOff',!mv);}catch(e){}},140);

// ---- 2) CP pop-up ----
function missionName(){try{if(!S)return'';if(S.joint){const k='menu.j'+S.joint.mission,v=loc(k);return T2('Joint Ops: ','Joint Ops: ')+(v&&v!==k?v:T2('mise ','mission ')+S.joint.mission);}
 if(S.mission){const c=S.mission.critOp,k='crit.'+c,v=loc(k);return 'Crit op: '+(v&&v!==k?v:c);}}catch(e){}return'';}
const _ch=chips;chips=function(){const r=_ch.apply(this,arguments);
 try{const c=document.getElementById('chips'),w=c&&c.querySelector('.cpwrap'),pop=c&&c.querySelector('.cppop');if(w&&pop){const m=missionName();
  if(m&&!w.querySelector('.mlab')){const l=document.createElement('div');l.className='mlab';l.textContent=m;w.appendChild(l);}
  for(const row of pop.querySelectorAll('.cprow')){const lab=row.querySelector('.cplab');if(!lab)continue;const t=lab.textContent.trim();
   if(t==='VP'){lab.textContent='Victory points';pop.appendChild(row);}
   else if(t==='Communion')lab.textContent=T2('Communion (body Vespid\u016f)','Communion (Vespid points)');}
  if(m&&!pop.querySelector('.cprow.mis')){const row=document.createElement('div');row.className='cprow mis';const lab=document.createElement('div');lab.className='cplab';lab.textContent=T2('Mise','Mission');const v=document.createElement('div');v.className='cpmv';v.textContent=m;row.appendChild(lab);row.appendChild(v);
   const h=pop.querySelector('.cpph');pop.insertBefore(row,h?h.nextSibling:pop.firstChild);}
  const vp=[...pop.querySelectorAll('.cprow')].find(r=>{const l=r.querySelector('.cplab');return l&&l.textContent==='Victory points';});if(vp)pop.appendChild(vp);}}catch(e){}
 return r;};

// ---- 3) no "not enough AP" text in the Akce panel ----
const fixAp=()=>{try{for(const s of document.querySelectorAll('#panel .acts .ar.off .ab')){if(/^(nedost\. AP|not enough AP)/i.test(s.textContent))s.textContent='';}}catch(e){}};
try{const P=document.getElementById('panel');if(P)new MutationObserver(fixAp).observe(P,{childList:true,subtree:true});}catch(e){}
setInterval(fixAp,500);
})();
