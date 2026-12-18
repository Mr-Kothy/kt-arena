
{
const KEYS=['engage','conceal','blaze','commanding-declamation','burning-hands','orator','holy-light','miracle','doused','wreathe-in-fire','imperial-cult-devotion','purity-seals','imperial-cult-symbols','sanctification-orbs','obelisk-node','matrix-manipulator','phase-shifter','molecular-breach','awakened-obelisk-node','reanimate'];
const AK='kt-arena-tokenart-v1',COLS=6,CELL=100;
let img=null;
const art={has:k=>!!img&&KEYS.includes(k),draw(c,k,ready){const i=KEYS.indexOf(k);c.drawImage(img,(i%COLS)*CELL,Math.floor(i/COLS)*CELL,CELL,CELL,-1,-1,2,2);if(ready===false){c.save();c.globalAlpha=0.5;c.fillStyle='#14161a';c.beginPath();c.arc(0,0,0.97,0,7);c.fill();c.restore();}}};
window.KT_TOKART=art;
function load(url,done){const im=new Image();im.onload=()=>{if(im.width!==COLS*CELL||im.height<CELL){done(false);return;}img=im;dirty=true;done(true);};im.onerror=()=>done(false);im.src=url;}
try{const u=localStorage.getItem(AK);if(u)load(u,()=>{});}catch(e){}
const sec=document.querySelector('.sec[data-sec=settings]');
if(sec){const lab=E('div','msec',''),note=E('p','sd',''),row=E('div','mg'),fi=document.createElement('input');fi.type='file';fi.accept='image/png';fi.style.display='none';
const refresh=()=>{lab.textContent=T2('Oficiální grafika tokenů','Official token art');note.textContent=img?T2('Nahráno. Tokeny na mapě používají obrázky z pravidel.','Loaded. Tokens on the map use the artwork from the rules.'):T2('Nenahráno. Tokeny se kreslí vlastními ikonami. Nahraj soubor kt-token-art.png, který jsem ti vytvořil z tvých PDF.','Not loaded. Tokens use built-in icons. Load the kt-token-art.png file made from your PDFs.');};
fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{load(r.result,ok=>{if(ok){try{localStorage.setItem(AK,r.result);msg=T2('Grafika tokenů nahrána.','Token art loaded.');}catch(e){msg=T2('Grafika se nahrála, ale nešla uložit natrvalo.','The art loaded but could not be stored permanently.');}}else msg=T2('Soubor nemá správný formát (600 px na šířku).','The file has the wrong format (600 px wide).');refresh();toast(msg||'');msg='';});};r.readAsDataURL(f);fi.value='';};
row.appendChild(fi);row.appendChild(btn(T2('Nahrát grafiku tokenů (PNG)','Load token art (PNG)'),()=>fi.click()));
row.appendChild(btn(T2('Odebrat grafiku tokenů','Remove token art'),()=>{img=null;try{localStorage.removeItem(AK);}catch(e){}dirty=true;refresh();},'ghost'));
const ref=[...sec.querySelectorAll('.msec')].find(e=>e.getAttribute('data-i18n')==='menu.tools');
if(ref){sec.insertBefore(lab,ref);sec.insertBefore(note,ref);sec.insertBefore(row,ref);}else{sec.appendChild(lab);sec.appendChild(note);sec.appendChild(row);}
refresh();const _s19=showSec;showSec=function(id){_s19(id);if(id==='settings')refresh();};}
}
