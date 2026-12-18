
const bgClean=()=>!inGame&&menu.classList.contains('show');
const _pBg=paint;paint=function(now){if(!bgClean())return _pBg(now);cx.save();cx.beginPath();cx.rect(0,0,0,0);cx.clip();try{_pBg(now);}finally{cx.restore();}};
function menuBgSetup(){try{
const ids=Object.keys(TEAMDEFS),pick=()=>ids[Math.floor(Math.random()*ids.length)];const ta=pick();let tb=pick();if(ids.length>1)while(tb===ta)tb=pick();
const ops=[...buildOperatives(TEAMDEFS[ta],autoRoster(TEAMDEFS[ta]),'A'),...buildOperatives(TEAMDEFS[tb],autoRoster(TEAMDEFS[tb]),'B')];
const s0=createGame({seed:(Math.random()*1e6)|0,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A',turningPoints:4,startCp:0,equipment:{},teams:{A:ta,B:tb}});
const rnd=(a,b)=>a+Math.random()*(b-a),cA=[rnd(5,12),rnd(5,17)],cB=[rnd(18,25),rnd(5,17)];
for(const o of Object.values(s0.operatives)){const c=o.owner==='A'?cA:cB;let ok=false;for(let t=0;t<400&&!ok;t++){const rad=t<200?5:12,x=Math.min(28.5,Math.max(1.5,c[0]+rnd(-rad,rad))),y=Math.min(20.5,Math.max(1.5,c[1]+rnd(-rad*0.8,rad*0.8)));
if(pfOk(pfWorld(s0,geo,o.id),[x,y])){o.pos={x,y};ok=true;}}if(!ok)o.pos={x:1.5+Math.random()*27,y:1.5+Math.random()*19};}
S=s0;syncGeo();dirty=true;}catch(e){try{console.error('menuBg',e);}catch(x){}}}
const _rbg=randomBg;randomBg=function(){_rbg();menuBgSetup();};
el('qno').onclick=()=>showSec('');el('byeback').onclick=()=>{el('bye').classList.remove('show');showSec('');};
showSec('');menuBgSetup();
