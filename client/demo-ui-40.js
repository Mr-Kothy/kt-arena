
{
const MQ=window.matchMedia?window.matchMedia('(max-width: 900px), (max-height: 520px)'):null;
const css=[
'html,body{overscroll-behavior:none;-webkit-tap-highlight-color:transparent}body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text;user-select:text}',
'#fsbtn{display:none}body.mob #fsbtn{display:inline-block}',
'body.mob #logo{display:none}',
'body.mob #top{gap:6px;padding:max(4px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) 4px max(8px,env(safe-area-inset-left))}',
'body.mob .cpchip{padding:2px 12px!important;gap:10px!important}body.mob .cpchip b{font-size:24px!important}body.mob .cpchip small{font-size:12px!important}body.mob .chip{font-size:12px;padding:2px 7px}',
'body.mob #tools button{padding:3px 9px;font-size:13px;min-height:0}',
'body.mob button{min-height:34px}body.mob .ctab,body.mob #panTab,body.mob #ployTab,body.mob .wh button{min-height:0}',
'body.mob #wPanel:not(.center){width:min(300px,76vw)!important;top:44px!important;max-height:calc(100vh - 52px)!important}',
'body.mob #wLog{width:min(280px,76vw)!important;top:44px!important}body.mob #wLog #log{height:150px}',
'body.mob .cardwin{width:min(330px,78vw)!important}body.mob .cardwin>.card{max-height:62vh}',
'body.mob .ch .nm{font-size:19px}body.mob .stats b{font-size:21px}body.mob .stats i{font-size:10px}body.mob .wp{font-size:11px}body.mob .wp td,body.mob .wp th{padding:2px 6px}',
'body.mob #cardL.show.fold,body.mob #cardR.show.fold{transform:none!important}body.mob #cardL.show.mc{transform:translateX(-100%)!important}body.mob #cardR.show.mc{transform:translateX(100%)!important}',
'body.mob #ployDr{width:min(86vw,330px)}body.mob #cardR{right:30px!important}body.mob.ployOpen #cardR{right:calc(min(86vw,330px) + 34px)!important}',
'body.mob #mwrap{gap:12px;padding:3vh 4vw;align-items:stretch}body.mob #mleft{width:100%}body.mob .mt{font-size:30px}body.mob .ms{display:none}',
'body.mob #mnav{flex-direction:row;flex-wrap:wrap;margin-top:8px}body.mob #mnav button{font-size:15px;padding:7px 10px}body.mob #mright{max-width:none;padding:12px 14px}body.mob .sec h2{font-size:24px}body.mob .mg{grid-template-columns:1fr}',
'body.mob #mright.wide{height:78vh!important;max-height:78vh!important}body.mob .sec[data-sec=rules] .rl{flex-direction:column;gap:8px}',
'body.mob .sec[data-sec=rules] .rnav{flex:0 0 auto;max-height:34%;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start;overflow:auto}body.mob .rnav .rgh,body.mob .rnav .rsep{width:100%;margin:4px 0}',
'body.mob .rnav button{width:auto!important;margin:0!important;font-size:13px;padding:4px 8px}body.mob .rcards{grid-template-columns:1fr}',
'#rotHint{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:70;background:rgba(18,20,23,.96);border:1px solid var(--acc);padding:8px 12px;font-family:var(--hd);letter-spacing:.05em;display:none;align-items:center;gap:10px;max-width:92vw}#rotHint.show{display:flex}'
].join('');
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
let first=true;
function sync(){const m=MQ?MQ.matches:innerWidth<900;document.body.classList.toggle('mob',m);
if(m&&first){first=false;try{const wp=document.getElementById('wPanel');if(wp&&innerWidth<700&&localStorage.getItem('kt-arena-panopen')===null)wp.classList.remove('open');}catch(e){}}}
sync();addEventListener('resize',sync);if(MQ&&MQ.addEventListener)MQ.addEventListener('change',sync);
const mcOpen={L:false,R:false},lastSel={L:null,R:null};
const _rc40=renderCards;renderCards=function(){_rc40();try{for(const[id,key,get]of[['cardL','L',()=>selOp],['cardR','R',()=>selFoe]]){const h=document.getElementById(id),cur=get();if(cur!==lastSel[key]){lastSel[key]=cur;mcOpen[key]=!!cur;}h.classList.toggle('mc',!mcOpen[key]);}}catch(e){}};
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('.ctab');if(!t)return;const host=t.parentNode,key=host.id==='cardL'?'L':'R';mcOpen[key]=!mcOpen[key];host.classList.toggle('mc',!mcOpen[key]);},true);
const standalone=()=>(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const tools=document.getElementById('tools'),mb=document.getElementById('mbtn');
if(tools&&mb&&document.documentElement.requestFullscreen&&!standalone()){const b=document.createElement('button');b.id='fsbtn';b.textContent='⛶';b.title=T2('Celá obrazovka','Fullscreen');
b.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});};tools.insertBefore(b,mb);}
let wl=null;async function lock(){try{if(navigator.wakeLock&&document.visibilityState==='visible'&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null;});}}catch(e){}}
document.addEventListener('visibilitychange',lock);document.addEventListener('pointerdown',lock);lock();
cv.addEventListener('contextmenu',e=>e.preventDefault());
const sec=document.querySelector('.sec[data-sec=settings]');
if(sec){sec.appendChild(E('div','msec',T2('Mobil a instalace','Mobile and install')));
const ib=btn(T2('Nainstalovat aplikaci','Install app'),()=>{if(dip){dip.prompt();dip=null;ib.hidden=true;}},'pri');ib.hidden=true;let dip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;ib.hidden=false;});sec.appendChild(ib);
sec.appendChild(E('p','sd',T2('iPhone a iPad: Safari → Sdílet → Přidat na plochu. Android: menu prohlížeče → Nainstalovat aplikaci nebo Přidat na plochu. Z plochy se hra spustí na celou obrazovku.','iPhone and iPad: Safari → Share → Add to Home Screen. Android: browser menu → Install app or Add to Home Screen. Launched from the home screen the game runs fullscreen.')));}
const hint=document.createElement('div');hint.id='rotHint';const ht=E('span','',T2('Hra je nejpohodlnější na šířku – otoč telefon.','The game works best in landscape – rotate your phone.'));hint.appendChild(ht);
const hx=btn('✕',()=>{hint.classList.remove('show');try{sessionStorage.setItem('kt-rot','1');}catch(e){}},'ghost');hint.appendChild(hx);document.body.appendChild(hint);
setInterval(()=>{try{let d=false;try{d=sessionStorage.getItem('kt-rot')==='1';}catch(e){}hint.classList.toggle('show',!d&&inGame&&innerHeight>innerWidth&&innerWidth<700);}catch(e){}},1500);
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});
}
