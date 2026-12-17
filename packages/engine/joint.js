import{createRng}from'./rng.js';import{ptPoly}from'./geo2d.js';import{markerControl,MARKER_R}from'./mission.js';
const mkW=(name,type,atk,hit,n,c,wr=[])=>({name,type,atk,hit,dmg:[n,c],wr});
export const NPO_CARDS={
'trooper-brawler':{name:'Trooper Brawler',behaviour:'brawler',apl:2,move:6,save:5,wounds:7,weapons:[mkW('Blades','melee',4,4,3,4,[{id:'ceaseless'}])]},
'trooper-marksman':{name:'Trooper Marksman',behaviour:'marksman',apl:2,move:6,save:5,wounds:7,weapons:[mkW('Firearm','ranged',4,4,2,3),mkW('Knife','melee',3,4,2,3)],special:mkW('Special weapon','ranged',4,4,4,5,[{id:'piercing',x:1}])},
'tough-brawler':{name:'Tough Brawler',behaviour:'brawler',apl:2,move:6,save:4,wounds:10,weapons:[mkW('Blades','melee',4,4,4,5,[{id:'ceaseless'}])]},
'warrior-marksman':{name:'Warrior Marksman',behaviour:'marksman',apl:2,move:6,save:4,wounds:8,weapons:[mkW('Firearm','ranged',4,4,3,4),mkW('Knife','melee',3,4,2,3)]},
'heavy-brawler':{name:'Heavy Brawler',behaviour:'brawler',apl:3,move:6,save:3,wounds:14,heavy:true,repeat:{fight:2},weapons:[mkW('Blades','melee',5,3,4,5,[{id:'ceaseless'}])]},
'heavy-marksman':{name:'Heavy Marksman',behaviour:'marksman',apl:3,move:6,save:3,wounds:14,heavy:true,repeat:{shoot:2},weapons:[mkW('Firearm','ranged',4,3,3,4),mkW('Knife','melee',4,3,3,4)]}};
const CARD_IDS=Object.keys(NPO_CARDS);
export function composeNpos(rng,budget){const out=[];let left=budget,guard=0;while(guard++<200){const ok=CARD_IDS.filter(c=>NPO_CARDS[c].wounds<=left);if(!ok.length)break;const pick=CARD_IDS[rng.d6()-1];if(NPO_CARDS[pick].wounds>left)continue;out.push(pick);left-=NPO_CARDS[pick].wounds;}return out;}
export function buildNpo(cardId,i,special=false){const c=NPO_CARDS[cardId];const weapons=c.weapons.map(w=>({...w,wr:[...w.wr]}));if(special&&c.special)weapons.splice(1,0,{...c.special,wr:[...c.special.wr]});
return{id:'N'+i,owner:'N',typeId:cardId,name:c.name,behaviour:c.behaviour,apl:c.apl,move:c.move,save:c.save,wounds:c.wounds,baseMm:c.heavy?40:32,weapons,repeat:c.repeat,heavy:!!c.heavy,placed:false,pos:{x:0,y:0}};}
const jWithPos=(s,id,x,y)=>({...s,operatives:{...s.operatives,[id]:{...s.operatives[id],pos:{x,y}}}});
function freeSpot(s,geo,o,x,y){const r=o.baseMm/2/25.4;for(const t of geo.terrain||[])if(ptPoly([x,y],t.poly)<r+0.05)return false;
for(const q of Object.values(s.operatives))if(q.id!==o.id&&!q.removed&&q.placed!==false&&Math.hypot(q.pos.x-x,q.pos.y-y)<r+q.baseMm/2/25.4+0.1)return false;return true;}
export function pickSpot(s,geo,o,candidates,preferCover=true){let best=null;const targets=Object.values(s.operatives).filter(q=>q.owner!==o.owner&&!q.removed&&q.placed!==false);
for(const[x,y]of candidates){if(!freeSpot(s,geo,o,x,y))continue;const tmp=jWithPos(s,o.id,x,y);let cov=0;if(preferCover)for(const t of targets)if(geo.cover(tmp,t.id,o.id).cover)cov++;
const sp=Math.min(99,...Object.values(s.operatives).filter(q=>q.owner===o.owner&&q.id!==o.id&&!q.removed&&q.placed!==false).map(q=>Math.hypot(q.pos.x-x,q.pos.y-y)));const sc=cov*10+Math.min(sp,8);if(!best||sc>best.sc)best={sc,x,y};}
return best;}
export function gridIn(x0,x1,y0,y1,step=1){const out=[];for(let x=x0;x<=x1+1e-9;x+=step)for(let y=y0;y<=y1+1e-9;y+=step)out.push([x,y]);return out;}
export function placeNpos(s,geo,zone,ids){for(const id of ids)s.operatives[id].placed=false;for(const id of ids){const o=s.operatives[id],r=o.baseMm/2/25.4;o.placed=false;const spot=pickSpot(s,geo,o,gridIn(zone.x0+r,zone.x1-r,r+0.5,geo.board.h-r-0.5,1));if(!spot)throw new Error('no spot for '+id);o.pos={x:spot.x,y:spot.y};o.placed=true;o.order='conceal';}}
export const jointTargets=(s,o,kind,geo)=>{const j=s.joint;if(!j||kind!=='sabotage'||j.mission!==2||s.tp<2||o.owner!==j.player)return[];if(geo.inEnemyControlRange(s,o.id))return[];
return j.markers.filter(mk=>!j.sabotaged[mk.id]&&geo.contests(s,o.id,mk)&&markerControl(s,geo,mk)===o.owner).map(mk=>mk.id);};
export function initJoint(s,cfg){s.joint={pack:'joint',mission:cfg.mission,player:cfg.player||'A',npo:cfg.npo||'N',markers:cfg.markers||[],reinforceMarkers:cfg.reinforceMarkers||[],zones:cfg.zones,sabotaged:{},escaped:0,startPlayerOps:Object.values(s.operatives).filter(o=>o.owner===(cfg.player||'A')).length,result:null};}
export function jointReinforce(s,ev,geo){const j=s.joint;if(!j||j.mission===1||s.tp<2)return;const npos=Object.values(s.operatives).filter(o=>o.owner===j.npo),down=npos.filter(o=>o.removed);
if(!npos.length||down.length*2<npos.length)return;const rng=createRng(s.rng);const pool=down.slice(),chosen=[];
const first=pool.splice(rng.d6()%pool.length,1)[0];chosen.push(first);if(!first.heavy){const light=pool.filter(o=>!o.heavy);if(light.length)chosen.push(light[rng.d6()%light.length]);}
for(const o of chosen){const r=o.baseMm/2/25.4;let cands=[];
if(j.mission===2){const mk=j.reinforceMarkers[rng.d6()%j.reinforceMarkers.length];for(let a=0;a<24;a++)for(const d of[1,2,3])cands.push([mk.x+Math.cos(a*Math.PI/12)*(d+r),mk.y+Math.sin(a*Math.PI/12)*(d+r)]);}
else{const z=j.zones[j.npo];cands=gridIn(z.x0+r,z.x1-r,r+0.5,geo.board.h-r-0.5,1).filter(([x,y])=>Math.min(x,geo.board.w-x,y,geo.board.h-y)-r<=6&&Object.values(s.operatives).every(q=>q.owner!==j.player||q.removed||Math.hypot(q.pos.x-x,q.pos.y-y)-r-q.baseMm/2/25.4>6));}
cands=cands.filter(([x,y])=>x>=r&&x<=geo.board.w-r&&y>=r&&y<=geo.board.h-r);o.removed=false;o.placed=false;const spot=pickSpot(s,geo,o,cands,true);
if(!spot){o.removed=true;o.placed=true;continue;}o.wounds=o.maxWounds;o.pos={x:spot.x,y:spot.y};o.placed=true;o.order='conceal';o.ready=true;o.spent=0;o.done=[];o.stun=false;ev.push({t:'reinforce',operativeId:o.id,at:[spot.x,spot.y]});}
s.rng=rng.state;}
export function jointCheck(s,ev){const j=s.joint;if(!j||s.phase==='ended')return;const alive=p=>Object.values(s.operatives).filter(o=>o.owner===p&&!o.removed).length;
const pl=alive(j.player),np=alive(j.npo);let end=null;
if(j.mission===1){if(np===0)end=true;else if(pl===0)end=false;}
else if(j.mission===2){if(j.markers.length&&j.markers.every(m=>j.sabotaged[m.id]))end=true;else if(pl===0)end=false;}
else if(pl===0)end=j.escaped*2>j.startPlayerOps;
if(end!==null){s.phase='ended';s.fight=null;s.current=null;j.result=end?'win':'lose';ev.push({t:'jointResult',result:j.result,mission:j.mission,escaped:j.escaped});ev.push({t:'battleEnded'});}}
