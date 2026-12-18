import{createRng}from'./rng.js';import{wrMap}from'./dice.js';import{ffAvail}from'./ploys.js';import{eqHas,eqFree}from'./equip.js';
export const ORB_EXCLUDED=['cherub','death-cult-assassin','miraculist'];
export const hasBlaze=w=>!!wrMap(w).blaze;
export const hasBlazeTok=o=>!!o.blaze&&Object.values(o.blaze).some(Boolean);
export const isDoused=(o,p)=>!!(o.doused&&o.doused[p]);
export function giveBlaze(s,ev,o,from){o.blaze=o.blaze||{};if(!o.blaze[from]){o.blaze[from]=true;ev.push({t:'blazeToken',operativeId:o.id,player:from});}}
export function blazeOnDamage(s,ev,att,tgt,w,critDamage){if(critDamage&&hasBlaze(w))giveBlaze(s,ev,tgt,att.owner);}
export function dousedClear(att,tgt,w){if(hasBlaze(w)&&tgt.doused&&tgt.doused[att.owner])delete tgt.doused[att.owner];}
export function blazeChoose(s,ev,a){const o=s.operatives[a.operativeId];s.blazePend=null;
if(a.choice==='apl'){o.aplPen=(o.aplPen||0)+1;o.blaze={};ev.push({t:'blazeRemove',operativeId:o.id});return;}
const rng=createRng(s.rng),r=rng.d6();s.rng=rng.state;const ok=r>=3;if(ok)o.blaze={};ev.push({t:'blazeRoll',operativeId:o.id,roll:r,ok});}
export function blazeStart(s,ev,o){if(!hasBlazeTok(o))return false;const rng=createRng(s.rng),d=rng.d3();s.rng=rng.state;o.wounds-=d;ev.push({t:'blazeDamage',operativeId:o.id,damage:d});
if(o.wounds<=0)return true;if(s.joint&&o.owner===s.joint.npo){blazeChoose(s,ev,{operativeId:o.id,choice:'roll'});return true;}s.blazePend=o.id;return true;}
export function blazeActions(s){const o=s.operatives[s.blazePend],out=[{type:'blazeChoice',operativeId:o.id,choice:'roll'}];
if(o.apl+(o.aplBonus||0)-(o.stun?1:0)-(o.aplPen||0)>=1)out.push({type:'blazeChoice',operativeId:o.id,choice:'apl'});return out;}
export function orbTargets(s,o,geo){if((s.teams||{})[o.owner]!=='sanctifiers'||!eqHas(s,o.owner,'sanctification-orbs')||!eqFree(s,o.owner,'orb')||ORB_EXCLUDED.includes(o.typeId))return[];
return geo.within(s,o.id,6,[]).filter(id=>s.operatives[id].owner!==o.owner);}
export function orbAct(s,ev,o,a,geo){const rng=createRng(s.rng),t=s.operatives[a.target];s.eq.use[o.owner].orb=s.tp;
const grp=Object.values(s.operatives).filter(q=>!q.removed&&q.placed!==false&&q.owner!==o.owner&&(q.id===t.id||geo.distance(s,t.id,q.id)<=1));
for(const q of grp){const d=rng.d6(),ok=d>=3;if(ok){q.doused=q.doused||{};q.doused[o.owner]=true;}ev.push({t:'dousedTest',operativeId:q.id,roll:d,ok});}s.rng=rng.state;}
export function redeemCheck(s,o,geo){if(!s.reactions||(s.teams||{})[o.owner]!=='sanctifiers'||o.placed===false||!o.weapons.some(hasBlaze)||!ffAvail(s,o.owner,'redeemed-through-fire'))return null;
const targets=geo.within(s,o.id,2,[o.id]).filter(id=>s.operatives[id].owner!==o.owner);return targets.length?{kind:'redeem',window:'redeem',player:o.owner,opId:o.id,targets}:null;}
