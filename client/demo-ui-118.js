// BUILD 191. UI SCALE. The whole in-game interface is drawn at a chosen scale (default 85 percent = 15 percent smaller, so that more things fit). Settings > "UI size" changes it (50-130 percent), the choice is stored in localStorage (kt-arena-uiscale).
// This is the ONLY place where the scale is set; earlier attempts changed the sizes in single files and were lost when those files were rewritten. How it works: the CSS variable --uiz (0.85) and CSS zoom on the CONTENT of the windows (not on the draggable / slide-in boxes themselves, so their positions and the drag of demo-ui-3 stay right):
//  top bar children, the panel Akce (#wPanel), the cards of operatives (#cardL, #cardR), the log (#wLog), the Ploys drawer (#ployDr), and (zoomed as a whole, they are placed by CSS only) the shot window #sd, the dice cards #dice2 and the toast. The width of the boxes is multiplied by --uiz.
//  Pop-ups placed by script next to the mouse (#oppop, #terrTip, #gloss) are zoomed inside. NOT scaled: the main menu, the target cards #infoLayer, the feedback card of demo-ui-111 (their positions are set by script).
(()=>{
const KEY='kt-arena-uiscale';let pct=85;
try{const v=parseInt(localStorage.getItem(KEY),10);if(v>=50&&v<=130)pct=v;}catch(e){}
const st=document.createElement('style');st.id='uiScaleCss';
st.textContent='#top>*:not(#tgL):not(#tgR){zoom:var(--uiz)}'
+'#wPanel>.wh,#wPanel>.wbody,#wLog>.wh,#wLog>.wbody,#ployDr>.ph,#ployDr>.pb,.cardwin>.card{zoom:var(--uiz)}'
+'#wPanel:not(.center){width:calc(330px*var(--uiz))!important;top:calc(62px*var(--uiz))!important}'
+'#wPanel.center{width:calc(min(480px,92vw)*var(--uiz))!important}'
+'#wLog{width:calc(340px*var(--uiz));top:calc(62px*var(--uiz))!important}'
+'.cardwin{width:calc(min(560px,46vw)*var(--uiz))!important}.cardwin>.card{max-height:calc(72vh/var(--uiz))}'
+'#ployDr{width:calc(380px*var(--uiz))}'
+'#sd,#dice2,#toast{zoom:var(--uiz)}'
+'#oppop>*,#terrTip>*,#gloss>*{zoom:var(--uiz)}';
document.head.appendChild(st);
const apply=()=>{document.documentElement.style.setProperty('--uiz',String(pct/100));try{window.dispatchEvent(new Event('resize'));}catch(e){}};
apply();
try{const sec=document.querySelector('.sec[data-sec=settings]');
 if(sec){const lab=E('div','msec',''),row=E('div',''),sl=document.createElement('input'),val=E('span','',''),rs=btn('',()=>{pct=85;sl.value=pct;set(pct,true);},'ghost');
  sl.type='range';sl.min=50;sl.max=130;sl.step=5;sl.value=pct;sl.style.width='55%';row.style.cssText='display:flex;gap:10px;align-items:center;margin:6px 0';
  const txt=()=>{lab.textContent=T2('Velikost UI','UI size');val.textContent=pct+' %';rs.textContent=T2('V\u00fdchoz\u00ed (85 %)','Default (85 %)');rs.style.width='auto';};
  const set=(v,save)=>{pct=v;val.textContent=pct+' %';apply();if(save){try{localStorage.setItem(KEY,String(pct));}catch(e){}}};
  sl.oninput=()=>set(+sl.value,false);sl.onchange=()=>set(+sl.value,true);
  row.appendChild(sl);row.appendChild(val);row.appendChild(rs);txt();
  const ref=[...sec.querySelectorAll('.msec')].find(e=>e.getAttribute('data-i18n')==='menu.tools');
  if(ref){sec.insertBefore(lab,ref);sec.insertBefore(row,ref);}else{sec.appendChild(lab);sec.appendChild(row);}
  const ls=document.getElementById('lsel');if(ls)ls.addEventListener('change',()=>setTimeout(txt,0));}}catch(e){try{window.__ktReport&&window.__ktReport('ui-118 setting',e);}catch(x){}}
})();
