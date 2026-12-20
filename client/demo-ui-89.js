// Right mouse button = cancel (a click without moving; a drag still turns the camera). What it cancels, in this order: the terrain annotation editor, the open game menu, a move in progress (drag, picked place, unfinished move,
// placing mode), the Ploys drawer, the CP pop-up, the selected target. The browser context menu is switched off (except in text fields). Must run before demo-ui-90 (the safety net).
{
let rd=null;
const ann=()=>[...document.body.children].find(el=>el.style&&el.style.position==='fixed'&&el.style.zIndex==='1000'&&el.style.display!=='none')||null;
const isField=e=>{const t=e.target&&e.target.tagName;return t==='INPUT'||t==='TEXTAREA'||t==='SELECT';};
function cancelNow(){
 const a=ann();if(a){a.style.display='none';return;}
 const menu=document.getElementById('menu');
 if(menu&&menu.classList.contains('show')&&typeof inGame!=='undefined'&&inGame){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return;}
 let did=false;
 if(typeof mdrag!=='undefined'&&mdrag){mdrag=null;did=true;}
 if(typeof clickPrev!=='undefined'&&clickPrev){clickPrev=null;did=true;}
 if(typeof pend!=='undefined'&&pend){pend=null;path=[];did=true;}
 if(typeof smokeMode!=='undefined'&&smokeMode){smokeMode=null;did=true;}
 if(did){try{KT_WANT=null;if(geo&&geo.setWant)geo.setWant(null);}catch(e){}msg='';dirty=true;render();return;}
 const dr=document.getElementById('ployDr');
 if(dr&&dr.classList.contains('open')){dr.classList.remove('open');try{localStorage.setItem('kt-arena-ployopen','0');}catch(e){}return;}
 const cp=document.querySelector('.cpwrap.open .cpchip');if(cp){cp.click();return;}
 if(typeof selFoe!=='undefined'&&selFoe){selFoe=null;dirty=true;render();}
}
addEventListener('contextmenu',e=>{if(!isField(e))e.preventDefault();},true);
addEventListener('pointerdown',e=>{if(e.button===2&&!isField(e))rd=[e.clientX,e.clientY];},true);
addEventListener('pointerup',e=>{if(e.button!==2||!rd)return;const mv=Math.abs(e.clientX-rd[0])+Math.abs(e.clientY-rd[1]);rd=null;if(mv>6)return;try{cancelNow();}catch(x){}},true);
window.__ktCancel=cancelNow;
}
