export const classify=(rolls,target)=>{let n=0,c=0;for(const r of rolls){if(r===6)c++;else if(r!==1&&r>=target)n++;}return{n,c};};
export const applyObscured=({n,c})=>({n:Math.max(0,n+c-1),c:0});
export function bestBlock(att,def,dmg){let best=null;
for(let x=0;x<=Math.min(def.c,att.c);x++)for(let y=0;y<=Math.min(Math.floor(def.n/2),att.c-x);y++){const dc=def.c-x,dn=def.n-2*y;
for(let z=0;z<=Math.min(dc,att.n);z++)for(let w=0;w<=Math.min(dn,att.n-z);w++){const rc=att.c-x-y,rn=att.n-z-w,damage=rc*dmg[1]+rn*dmg[0];if(!best||damage<best.damage)best={damage,critsLeft:rc,normalsLeft:rn};}}
return best;}
export function shoot(rng,weapon,target,opts={}){
const acc=opts.accurate||0,rolled=Math.max(0,weapon.atk-acc);
const attackRolls=Array.from({length:rolled},()=>rng.d6());
let att=classify(attackRolls,weapon.hit);att.n+=Math.min(acc,weapon.atk);
if(target.obscured)att=applyObscured(att);
const free=target.cover?1:0,defenceRolls=Array.from({length:3-free},()=>rng.d6());
const def=classify(defenceRolls,target.save);def.n+=free;
const r=bestBlock(att,def,weapon.dmg);
return{attackRolls,defenceRolls,attack:att,defence:def,damage:r.damage};}
