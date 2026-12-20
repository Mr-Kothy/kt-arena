// Graphics: (1) three qualities (the old cube mode is gone): Quality 1 = render 66 %, terrain without textures, no scenery around the board; Quality 2 = render 80 %, medium models (half-size textures), textured terrain;
// Quality 3 = render 100 %, best models. Chosen in Settings (and by the Q button at the top); the choice is kept in this browser.
// (2) One colour palette for every overlay (visibility, reach, move line, labels, rings): every green / red / yellow / orange / blue / purple set on the canvas is mapped to the palette; team colours stay.
{
const KQK='kt-arena-quality-v2',QD=[{rs:0.66,flat:true,bias:1,surround:false},{rs:0.8,flat:false,bias:1,surround:true},{rs:1,flat:false,bias:0,surround:true}];
let KQ=1;try{const v=parseInt(localStorage.getItem(KQK),10);if(v>=0&&v<=2)KQ=v;}catch(e){}
const old=document.getElementById('qsel');
if(old){try{old.value='1';if(old.onchange)old.onchange();}catch(e){}const lb=old.previousElementSibling;old.remove();if(lb&&lb.classList&&lb.classList.contains('msec'))lb.remove();}
const ob=document.getElementById('vq');if(ob)ob.remove();
const names=()=>[T2('Kvalita 1 · 66 % (nejrychlejší, terén bez textur)','Quality 1 · 66 % (fastest, untextured terrain)'),T2('Kvalita 2 · 80 % (střední modely, texturovaný terén)','Quality 2 · 80 % (medium models, textured terrain)'),T2('Kvalita 3 · 100 % (nejlepší modely)','Quality 3 · 100 % (best models)')];
const sel=document.createElement('select');sel.id='qsel2';const js=document.getElementById('jsel');if(js)sel.style.cssText=js.style.cssText;
const lab=E('div','msec','');const sec=document.querySelector(".sec[data-sec='settings']"),ref=sec&&sec.querySelector(".msec[data-i18n='menu.tools']");
if(sec&&ref){sec.insertBefore(lab,ref);sec.insertBefore(sel,ref);}
const tb=document.getElementById('tools'),qb=document.createElement('button');qb.id='vq2';if(tb)tb.insertBefore(qb,document.getElementById('mbtn'));
function apply(){const q=QD[KQ];window.__ktQ={flatTerrain:q.flat,bias:q.bias,surround:q.surround};const iw=(typeof innerWidth==='number'&&innerWidth)||1024,ih=(typeof innerHeight==='number'&&innerHeight)||576;
 H=Math.max(300,Math.round(ih*q.rs));W=Math.max(400,Math.round(iw*q.rs));FOC=H*1.12;cv.width=W;cv.height=H;img=cx.createImageData(W,H);buf32=new Uint32Array(img.data.buffer);zb=new Float32Array(W*H);BG=buildBG();dirty=true;}
function refresh(){lab.textContent=T2('Kvalita grafiky','Graphics quality');sel.innerHTML='';names().forEach((n,i)=>{const o=document.createElement('option');o.value=i;o.textContent=n;sel.appendChild(o);});sel.value=KQ;qb.textContent='Q'+(KQ+1);qb.title=names()[KQ];}
function setQ(n){KQ=n;try{localStorage.setItem(KQK,String(n));}catch(e){}apply();refresh();}
sel.onchange=()=>setQ(+sel.value);qb.onclick=()=>setQ((KQ+1)%3);
const ls=document.getElementById('lsel');if(ls)ls.addEventListener('change',()=>setTimeout(refresh,0));
addEventListener('resize',apply);
const _ds=drawSurround;drawSurround=function(B){if(window.__ktQ&&window.__ktQ.surround)_ds(B);};
refresh();apply();
// ---- palette ----
const PAL={ok:[111,208,140],bad:[239,107,91],warn:[243,192,79],info:[98,184,240],acc:[244,125,68],top:[181,140,240]};
const KEEP=new Set([0xf47d44,0x4a9be8,0xd9534f]);
const cache=new Map();
function remap(s){if(typeof s!=='string')return s;let v=cache.get(s);if(v!==undefined)return v;v=s;
 try{let r,g,b,a=1;const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if(m){let h=m[1];if(h.length===3)h=h.split('').map(c=>c+c).join('');r=parseInt(h.slice(0,2),16);g=parseInt(h.slice(2,4),16);b=parseInt(h.slice(4,6),16);}
  else{const q=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);if(q){r=+q[1];g=+q[2];b=+q[3];a=q[4]===undefined?1:+q[4];}else{cache.set(s,s);return s;}}
  if(!KEEP.has((r<<16)|(g<<8)|b)){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/510,d=mx-mn,sat=d===0?0:d/(255-Math.abs(mx+mn-255));
   if(sat>=0.25&&l>=0.15&&l<=0.93){let h;if(mx===r)h=((g-b)/d+(g<b?6:0))*60;else if(mx===g)h=((b-r)/d+2)*60;else h=((r-g)/d+4)*60;
    const p=(h<18||h>=320)?PAL.bad:h<40?PAL.acc:h<68?PAL.warn:h<165?PAL.ok:h<235?PAL.info:PAL.top;
    v=a<1?'rgba('+p[0]+','+p[1]+','+p[2]+','+a+')':'rgb('+p[0]+','+p[1]+','+p[2]+')';}}}catch(e){}
 cache.set(s,v);return v;}
for(const k of['strokeStyle','fillStyle']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,k);if(d&&d.set)Object.defineProperty(CanvasRenderingContext2D.prototype,k,{get(){return d.get.call(this);},set(v){d.set.call(this,remap(v));},configurable:true});}
const rs=document.documentElement.style;rs.setProperty('--ok','rgb('+PAL.ok+')');rs.setProperty('--bad','rgb('+PAL.bad+')');rs.setProperty('--warn','rgb('+PAL.warn+')');rs.setProperty('--info','rgb('+PAL.info+')');
window.__ktPal=PAL;
}
