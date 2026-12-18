
let camPan=null;
const camPanBegin=e=>{ptr.delete(e.pointerId);mdrag=null;ddrag=null;dgh=null;edrag=false;egh=null;edDrag=null;camPan={id:e.pointerId,A:ground(e)};try{cv.setPointerCapture(e.pointerId);}catch(x){}};
const wantsPan=e=>e.target===cv&&e.pointerType!=='touch'&&(e.button===1||(e.button===0&&e.ctrlKey));
const camPanStart=e=>{if(!wantsPan(e))return false;e.preventDefault();e.stopImmediatePropagation();camPanBegin(e);return true;};
const camPanMove=e=>{if(!camPan){if(e.target!==cv||e.pointerType==='touch'||!((e.buttons&4)||((e.buttons&1)&&e.ctrlKey)))return false;camPanBegin(e);}
if(e.pointerId!==camPan.id)return false;e.preventDefault();e.stopImmediatePropagation();const p=ground(e);
CAM.T[0]=Math.min(36,Math.max(-6,CAM.T[0]+camPan.A[0]-p[0]));CAM.T[1]=Math.min(28,Math.max(-6,CAM.T[1]+camPan.A[1]-p[1]));dirty=true;return true;};
const camPanEnd=e=>{if(!camPan||e.pointerId!==camPan.id)return false;e.stopImmediatePropagation();camPan=null;ptr.delete(e.pointerId);if(!ptr.size)drag=false;try{cv.releasePointerCapture(e.pointerId);}catch(x){}dirty=true;return true;};
window.addEventListener('pointerdown',camPanStart,true);
window.addEventListener('pointermove',camPanMove,true);
window.addEventListener('pointerup',camPanEnd,true);
window.addEventListener('pointercancel',camPanEnd,true);
cv.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();});
cv.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault();});
cv.addEventListener('contextmenu',e=>{if(e.ctrlKey||camPan)e.preventDefault();});
const _ssec=showSec;showSec=function(id){_ssec(id);const r=el('mright');if(r)r.hidden=!secs.some(q=>q.classList.contains('on'));};
showSec('');
