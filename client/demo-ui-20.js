
{
const TK='kt-arena-terrtex-v1';let on=true;try{on=localStorage.getItem(TK)!=='0';}catch(e){}
const BASE={[104*65536+120*256+110]:{n:'stronghold',c:[112,116,112],rust:1},[112*65536+128*256+118]:{n:'large',c:[138,126,110]},[122*65536+136*256+126]:{n:'small',c:[148,136,118]},[128*65536+132*256+120]:{n:'heavy',c:[120,110,98],dark:1},[150*65536+152*256+136]:{n:'light',c:[152,142,122]},[190*65536+130*256+90]:{n:'fire',c:[158,112,80]}};
const hs=(x,y,z)=>{let h=(x*374761393+y*668265263+z*2147483647)|0;h=(h^(h>>>13))*1274126177|0;h^=h>>>16;return((h>>>0)%1000)/1000;};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const RUST=[156,94,58],GRIME=[52,48,44],DUST=[190,178,150];
function shade(P,b){const z0=P[0][2],z1=P[1][2],z2=P[2][2],zc=(z0+z1+z2)/3,xc=(P[0][0]+P[1][0]+P[2][0])/3,yc=(P[0][1]+P[1][1]+P[2][1])/3;
const flat=Math.abs(z0-z1)<0.01&&Math.abs(z0-z2)<0.01;
const h1=hs(Math.floor(xc*3),Math.floor(yc*3),Math.floor(zc*3)),h2=hs(Math.floor(xc*0.9),Math.floor(yc*0.9),Math.floor(zc*0.9)+7);
let c=b.c.slice();
c=mix(c,[c[0]*(0.82+0.36*h2),c[1]*(0.82+0.36*h2),c[2]*(0.82+0.36*h2)],1);
const f=0.9+0.2*h1;c=[c[0]*f,c[1]*f,c[2]*f];
if(flat&&zc>0.3)c=mix(c,DUST,0.28);
const g=Math.max(0,1-zc/0.9);c=mix(c,GRIME,0.5*g*(flat?0.6:1));
if(b.rust&&h2>0.78&&!flat)c=mix(c,RUST,0.5+0.3*h1);
if(b.dark&&h1>0.7)c=mix(c,GRIME,0.3);
return[Math.max(0,Math.min(255,c[0]))|0,Math.max(0,Math.min(255,c[1]))|0,Math.max(0,Math.min(255,c[2]))|0];}
const cache=new Map(),q=v=>(v*1000)|0,im=Math.imul;
function key(P,ck){const a=P[0],b=P[1],c=P[2];return im(q(a[0]),73856093)^im(q(a[1]),19349663)^im(q(a[2]),83492791)^im(q(b[0]),2654435761)^im(q(b[1]),40503)^im(q(b[2]),69069)^im(q(c[0]),12345)^im(q(c[1]),1013904223)^im(q(c[2]),1597334677)^ck;}
const _f=face;face=function(P,col,B){if(on&&P.length===3){const ck=col[0]*65536+col[1]*256+col[2],b=BASE[ck];if(b){const k=key(P,ck);let c=cache.get(k);if(!c){if(cache.size>400000)cache.clear();c=shade(P,b);cache.set(k,c);}return _f(P,c,B);}}return _f(P,col,B);};
window.__ui20={shade,BASE,on:()=>on};
const sec=document.querySelector('.sec[data-sec=settings]');
if(sec){const row=E('div','mg'),lab=E('div','msec','');let bt;
const refresh=()=>{lab.textContent=T2('Barvy terénu','Terrain colours');bt.textContent=on?T2('Detailní barvy: zapnuto','Detailed colours: on'):T2('Detailní barvy: vypnuto','Detailed colours: off');};
bt=btn('',()=>{on=!on;try{localStorage.setItem(TK,on?'1':'0');}catch(e){}dirty=true;refresh();});row.appendChild(bt);
const ref=[...sec.querySelectorAll('.msec')].find(e=>e.getAttribute('data-i18n')==='menu.tools');
if(ref){sec.insertBefore(lab,ref);sec.insertBefore(row,ref);}else{sec.appendChild(lab);sec.appendChild(row);}
refresh();const _s20=showSec;showSec=function(id){_s20(id);if(id==='settings')refresh();};}
}
