// TEST SCENARIO for the XV26 and Vespid ploys (build 104). Open the game with ?test=ploys at the end of the address, e.g. https://mr-kothy.github.io/kt-arena/?test=ploys (or http://localhost:8080/?test=ploys).
// Optional: &cp=12 sets the starting Command Points (default 8).
// What it does: player A = XV26 Stealth Battlesuits (orange), player B = Vespid Stingwings; the full rosters are placed in two groups in the middle of the board (A on the left, B on the right, about 6-10 inches apart),
// the deployment is skipped, the game starts in the Strategy phase of turning point 1 with the Command Points set, reactions on. Two XV26 operatives (designator, liberator) and two Vespids (strain leader, warrior)
// start injured so that Bonds of Unity can be tried at once. A small bar at the bottom left offers: +5 CP for both players, injure the selected operative, and a fresh start of the test.
// Nothing here changes the normal game; without the parameter this file does nothing.
(()=>{
let want=null,CP=8;try{const q=new URLSearchParams(location.search);want=q.get('test');CP=+q.get('cp')||8;}catch(e){}
if(want!=='ploys')return;
const TA='xv26-stealth-battlesuits',TB='vespids-stingwing';
const free=(s,x,y,r,placed)=>{if(x<r||y<r||x>30-r||y>22-r)return false;for(const t of TERRAIN)if(blocksMove(t)&&ptPoly([x,y],t.poly)<r+0.3)return false;for(const p of placed)if(Math.hypot(p.x-x,p.y-y)<p.r+r+0.35)return false;return true;};
function spots(cx,cy,list,placed){const out={};for(const o of list){const r=o.baseMm/2/25.4;let done=false;for(let ring=0;ring<40&&!done;ring++){const pts=ring===0?[[0,0]]:[];if(ring>0){const n=Math.max(8,ring*8);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push([Math.cos(a)*ring*1.0,Math.sin(a)*ring*0.8]);}}
 for(const[dx,dy]of pts){const x=Math.round((cx+dx)*10)/10,y=Math.round((cy+dy)*10)/10;if(free(null,x,y,r,placed)){placed.push({x,y,r});out[o.id]={x,y};done=true;break;}}}if(!done)out[o.id]={x:cx,y:cy};}return out;}
function start(){
 if(!TEAMDEFS[TA]||!TEAMDEFS[TB]){alert('Test: tým XV26 nebo Vespidi chybí v knihovně týmů.');return;}
 inGame=true;bgSpin=false;selFoe=null;selOp=null;mdrag=null;undoStack=[];gameKind='pvp';mode='game';CAM.T=[15,11,0];Object.assign(CAM,CAM0);rebuild();pend=null;path=[];PG=null;
 TEAMS_OF={A:TA,B:TB,N:'N'};
 const ops=[...buildOperatives(TEAMDEFS[TA],autoRoster(TEAMDEFS[TA]),'A'),...buildOperatives(TEAMDEFS[TB],autoRoster(TEAMDEFS[TB]),'B')];
 let s=createGame({seed:(Date.now()%1000000)|0,players:[{id:'A'},{id:'B'}],operatives:ops,firstInitiative:'A',turningPoints:4,startCp:CP,equipment:{A:[],B:[]},teams:{A:TA,B:TB},reactions:true,mission:{markers:JSON.parse(JSON.stringify(OBJ)),critOp:1},deploy:{zones:zonesNow(),owners:['A','B'],assign:{A:'left',B:'right'}}});
 const placed=[],listA=Object.values(s.operatives).filter(o=>o.owner==='A'),listB=Object.values(s.operatives).filter(o=>o.owner==='B');
 const pa=spots(11.5,11,listA,placed),pb=spots(19.5,11,listB,placed);
 for(const o of Object.values(s.operatives)){const p=pa[o.id]||pb[o.id];o.pos={x:p.x,y:p.y};o.placed=true;o.order='conceal';
  if(['designator','liberator','strain-leader','warrior'].includes(o.typeId)&&!o.__t){o.__t=1;o.wounds=Math.max(1,Math.ceil(o.maxWounds/2)-1);}}
 s.deploy.step='done';s.deploy.cur=null;s.tp=0;beginTp(s,[]);
 S=s;geoSig='';syncGeo();log=[];selOp=null;msg='TEST: XV26 (A) proti Vespidům (B), '+CP+' CP. Začíná fáze Strategy; dva operativci každého týmu jsou zranění.';dirty=true;try{closeMenu();}catch(e){}render();}
const bar=document.createElement('div');bar.id='testBar';bar.style.cssText='position:fixed;left:12px;bottom:60px;z-index:60;display:flex;gap:6px;flex-wrap:wrap;max-width:420px;background:rgba(14,16,19,.92);border:1px solid #f47d44;padding:6px 8px;font:12px sans-serif;color:#ddd';
const lab=document.createElement('span');lab.textContent='TEST ploys';lab.style.cssText='font-weight:bold;color:#f47d44;align-self:center';bar.appendChild(lab);
const B=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='width:auto;padding:4px 10px;font-size:13px';b.onclick=f;bar.appendChild(b);};
B('+5 CP oba',()=>{if(!S||!S.cp)return;for(const p of Object.keys(S.cp))S.cp[p]+=5;dirty=true;render();});
B('Zranit vybraného',()=>{const o=S&&S.operatives&&S.operatives[selFoe||selOp];if(!o)return;o.wounds=Math.max(1,Math.ceil(o.maxWounds/2)-1);dirty=true;render();});
B('Obnovit životy vybraného',()=>{const o=S&&S.operatives&&S.operatives[selFoe||selOp];if(!o)return;o.wounds=o.maxWounds;dirty=true;render();});
B('Nový test',()=>start());
document.body.appendChild(bar);
setTimeout(()=>{try{start();}catch(e){try{window.__ktReport&&window.__ktReport('test',e);}catch(x){}console.error(e);}},500);
})();
