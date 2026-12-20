// Model editors (terrain models and operative models): own sliders instead of the system ones, a Default button under the rotation that returns the model to its original orientation,
// and the library pictures in two columns over the full width of the panel. Done on the finished panel, so both editors are covered.
{
const css=document.createElement('style');
css.textContent='.cslider{position:relative;flex:1;height:28px;cursor:pointer;touch-action:none;min-width:80px}.cslider::before{content:"";position:absolute;left:0;right:0;top:12px;height:4px;border-radius:2px;background:var(--line)}'
+'.cslider i{position:absolute;left:0;top:12px;height:4px;border-radius:2px;background:var(--acc)}.cslider b{position:absolute;top:5px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--acc);border:2px solid #0c0d0f;box-shadow:0 0 0 1px var(--acc)}'
+'.cslider:hover b{filter:brightness(1.15)}.mgrid2{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}.mgrid2>div{width:100%!important;box-sizing:border-box}';
document.head.appendChild(css);
function custom(inp){const mn=+inp.min,mx=+inp.max,st=+inp.step||1,w=document.createElement('div'),fill=document.createElement('i'),th=document.createElement('b');w.className='cslider';w.appendChild(fill);w.appendChild(th);
 const paintS=()=>{const f=Math.min(1,Math.max(0,(+inp.value-mn)/((mx-mn)||1)));th.style.left=(f*100)+'%';fill.style.width=(f*100)+'%';};
 const setFrom=e=>{const r=w.getBoundingClientRect();const f=Math.min(1,Math.max(0,(e.clientX-r.left)/(r.width||1)));let v=mn+f*(mx-mn);v=Math.round(v/st)*st;v=Math.round(Math.min(mx,Math.max(mn,v))*100)/100;inp.value=v;paintS();if(inp.oninput)inp.oninput();};
 let on=false;w.addEventListener('pointerdown',e=>{on=true;try{w.setPointerCapture(e.pointerId);}catch(x){}e.preventDefault();e.stopPropagation();setFrom(e);});
 w.addEventListener('pointermove',e=>{if(on){e.stopPropagation();setFrom(e);}});
 const end=e=>{if(!on)return;on=false;if(e)e.stopPropagation();if(inp.onchange)inp.onchange();};w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
 paintS();inp.style.display='none';const p=inp.parentNode;p.insertBefore(w,inp);p.style.display='flex';p.style.alignItems='center';p.style.gap='8px';return w;}
function polish(P){
 const sl=[...P.querySelectorAll('input[type=range]')].map(custom);
 for(const d of P.querySelectorAll('div'))if(d.style.flexWrap==='wrap'&&d.style.gap==='4px')d.classList.add('mgrid2');
 if(sl.length>=3){const row=sl[2].parentNode,b=btn('Default',()=>{
   if(typeof opMode!=='undefined'&&opMode){const c=opCal(opSel);c.y=0;c.p=0;c.q=0;c.ox=0;c.oz=0;saveOpCal();opCam&&opCam();render();}
   else{const cur=MAP[selSlot],d=(typeof defMap==='function'?defMap()[selSlot]:null)||{};cur.y=d.y||0;cur.p=d.p||0;cur.q=d.q||0;cur.r=d.r||0;saveMap();modelCam(cur.m,cur);render();}});
   b.style.marginTop='6px';row.parentNode.insertBefore(b,row.nextSibling);}}
const _rm=renderModels;renderModels=function(P,add,h){_rm(P,add,h);try{polish(P);}catch(e){console.error('polish',e);}};
}
