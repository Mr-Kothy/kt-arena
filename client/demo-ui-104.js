// BUILD 162/163: THE LIST OF READY OPERATIVES (panel "Průběh", built by demo-ui-98 on top of demo-ui-3 / demo-ui-22) AND THE TURN GLOW UNDER THE VIEW BUTTONS.
// 1) Before the mouse comes over a row, the order of the operative is an ICON instead of the blue / orange word: Engage = a crosshair (orange), Conceal = an eye crossed out (blue). The same two icons in grey with a green tick mark the units that have already played (the list "Už hráli"): four icons in all.
//    An operative with no order yet (no activation so far) shows no icon.
// 2) When the mouse is over a row the halves appear as before (left Engage, right Conceal); the Conceal half is BLUE. Build 163: the text of both halves is CENTRED (the rule #panel button {text-align:left} of shell.css made it left-aligned) and the camera button is a REAL third item of the row (34 px wide, between the halves, in the flow of the flex row), not a button laid over the halves; the halves share the rest equally.
// 3) The camera button selects the operative and moves the camera onto it (a short smooth move of CAM.T, the distance and the angle stay); it does not activate the operative.
// 4) Build 163: the pulsing glow of the turn (#tgL, #tgR, demo-ui-22 / 89) is an absolutely positioned layer and was painted OVER the view buttons Outlines / Sight / Reach / Scenery (#vtools, demo-ui-89) and the tools; the glow gets z-index 0 and #vtools, #tools position relative with z-index 2, so the glow lies under them.
// The rows are made by demo-ui-98 on every render; this file wraps unitCard once more, lets it finish and then changes the DOM of #panel (rows are marked by data-kt-ic so each is done once).
(()=>{
const css=document.createElement('style');
css.textContent='.ordic{display:inline-flex;align-items:center;line-height:0}.ordic svg{width:20px;height:20px;display:block}'
+'#panel .rdyrow .ordov{gap:3px}'
+'#panel .rdyrow .ordov button{flex:1 1 0!important;width:auto!important;min-width:0;text-align:center!important;display:flex!important;align-items:center;justify-content:center}'
+'#panel .rdyrow .ordov button:last-child{background:#2f7fd1!important;border-color:#6fb4f0!important;color:#fff!important}#panel .rdyrow .ordov button:last-child:hover:not(:disabled){background:#4a95e6!important}#panel .rdyrow .ordov button:last-child:disabled{background:#2a3b50!important}'
+'#panel .rdyrow .ordov button.ordcam{position:static!important;flex:0 0 34px!important;width:34px!important;height:36px!important;margin:0!important;padding:0!important;clip-path:none!important;background:var(--panel2)!important;border:1px solid var(--line)!important;border-left:3px solid var(--acc)!important;border-radius:3px!important}'
+'#panel .rdyrow .ordov button.ordcam:hover{background:#262a30!important;border-color:var(--acc)!important}.ordcam svg{width:18px;height:18px;display:block}'
+'#tgL,#tgR{z-index:0}#vtools,#tools{position:relative;z-index:2}';
document.head.appendChild(css);
const svg=(inner,col,extra)=>'<svg viewBox="0 0 20 20" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+inner+(extra||'')+'</svg>';
const ENG='<circle cx="10" cy="10" r="6"/><path d="M10 1.5v5M10 13.5v5M1.5 10h5M13.5 10h5"/>';
const CON='<path d="M2 10c2.500-4 5-6 8-6s5.500 2 8 6c-2.500 4-5 6-8 6s-5.500-2-8-6z"/><circle cx="10" cy="10" r="2.300"/><path d="M3 17L17 3"/>';
const TICK='<path d="M12.500 15.500l2.200 2.200 4-5" stroke="#9ad37a" stroke-width="2"/>';
const CAMSVG='<svg viewBox="0 0 20 20" fill="none" stroke="#e9e5dc" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 6.500h3l1.500-2h6l1.500 2h3v9h-15z"/><circle cx="10" cy="11" r="3"/></svg>';
function icon(order,used){if(order!=='engage'&&order!=='conceal')return null;const s=document.createElement('span');s.className='ordic'+(used?' used':'');
 const col=used?'#8a929a':order==='engage'?'#f47d44':'#6fb4f0';s.innerHTML=svg(order==='engage'?ENG:CON,col,used?TICK:'');
 try{s.title=loc('order.'+order)+(used?' \u00b7 '+T2('ji\u017e hr\u00e1l','already played'):'');}catch(e){}return s;}
function focusOp(id){const o=S.operatives[id];if(!o||o.placed===false||o.removed)return;selOp=id;
 const a=CAM.T.slice(),b=[o.pos.x,o.pos.y,(typeof opLift==='function'?opLift(o):0)],t0=performance.now();render();
 const step=now=>{const k=Math.min(1,(now-t0)/320),e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;CAM.T=[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e];dirty=true;if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
function process(){const P=document.getElementById('panel');if(!P||typeof S==='undefined'||!S||!S.operatives)return;
 for(const row of P.querySelectorAll('.rdyrow')){if(row.dataset.ktIc)continue;row.dataset.ktIc='1';
  const nb=row.querySelector('.nb'),tag=nb&&nb.querySelector('.ordtag'),id=((nb&&nb.firstChild&&nb.firstChild.textContent)||'').split(' ')[0],o=S.operatives[id];
  if(tag&&o){const ic=icon(o.order,false);if(ic)tag.replaceWith(ic);else tag.remove();}
  const ov=row.querySelector('.ordov');if(ov&&o&&!ov.querySelector('.ordcam')){const b=document.createElement('button');b.type='button';b.className='ordcam';b.title=T2('P\u0159ibl\u00ed\u017eit kameru na operativce','Focus the camera on the operative');b.innerHTML=CAMSVG;
   b.onclick=e=>{e.stopPropagation();e.preventDefault();focusOp(id);};ov.insertBefore(b,ov.children[1]||null);}}
 for(const b of P.querySelectorAll('button.opb.pl')){if(b.dataset.ktIc)continue;b.dataset.ktIc='1';const tag=b.querySelector('.ordtag'),o=S.operatives[b.dataset.opn];
  if(tag&&o){const ic=icon(o.order,true);if(ic)tag.replaceWith(ic);else tag.remove();}}}
const _uc=unitCard;unitCard=function(add,h,L){const r=_uc(add,h,L);try{process();}catch(e){}return r;};
})();
