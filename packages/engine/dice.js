export const wrMap=w=>{const m={};for(const r of w.wr||[])m[r.id]=r.x===undefined?true:r.x;return m;};
export const classify=(rolls,target,lethal=6)=>{let n=0,c=0;for(const r of rolls){if(r===1)continue;if(r===6||(r>=target&&r>=lethal))c++;else if(r>=target)n++;}return{n,c};};
export const applyObscured=({n,c})=>({n:Math.max(0,n+c-1),c:0});
export function bestBlock(att,def,dmg){let best=null;
for(let x=0;x<=Math.min(def.c,att.c);x++)for(let y=0;y<=Math.min(Math.floor(def.n/2),att.c-x);y++){const dc=def.c-x,dn=def.n-2*y;
for(let z=0;z<=Math.min(dc,att.n);z++)for(let w=0;w<=Math.min(dn,att.n-z);w++){const rc=att.c-x-y,rn=att.n-z-w,damage=rc*dmg[1]+rn*dmg[0];if(!best||damage<best.damage)best={damage,critsLeft:rc,normalsLeft:rn};}}
return best;}
export function rollPool(rng,weapon,hit){const m=wrMap(weapon),lethal=m.lethal||6,acc=Math.min(m.accurate||0,weapon.atk);
const rolls=Array.from({length:weapon.atk-acc},()=>rng.d6()),done=rolls.map(()=>false);
const fails=()=>rolls.map((r,i)=>[r,i]).filter(([r,i])=>!done[i]&&(r===1||(r!==6&&r<hit)));
const rr=idx=>{for(const i of idx){rolls[i]=rng.d6();done[i]=true;}};
if(m.relentless)rr(fails().map(x=>x[1]));
if(m.ceaseless){const f=fails();if(f.length){const cnt={};for(const[r]of f)cnt[r]=(cnt[r]||0)+1;const best=+Object.entries(cnt).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];rr(f.filter(x=>x[0]===best).map(x=>x[1]));}}
if(m.balanced){const f=fails();if(f.length)rr([f[0][1]]);}
return{rolls,done,acc,lethal,hit};}
export function finishPool(pool,weapon,o={}){const m=wrMap(weapon),{rolls,acc,lethal,hit}=pool;
let{n,c}=classify(rolls,hit,lethal);const failCount=rolls.length-n-c;n+=acc;let purityUsed=false;if(o.purity&&failCount>=2){n++;purityUsed=true;}
if(o.obscured){const r=applyObscured({n,c});n=r.n;c=r.c;}
else if(c>0){if(m.rending&&n>0){n--;c++;}if(m.punishing&&failCount>0)n++;}
else if(m.severe&&n>0){n--;c++;}
return{n,c,rolls,purityUsed,devastating:c>0?(m.devastating||0)*c:0,stun:!!m.stun&&c>0,pierce:(m.piercing||0)+(c>0?(m['piercing-crits']||0):0)};}
export function attackPool(rng,weapon,hit,o={}){return finishPool(rollPool(rng,weapon,hit),weapon,o);}
export const rerollDie=(rng,rolls,done,i)=>{rolls[i]=rng.d6();done[i]=true;};
export function shoot(rng,weapon,target,opts={}){
const m=wrMap(weapon),pool=attackPool(rng,weapon,weapon.hit,{obscured:target.obscured,purity:target.purity});
let icUsed=false,psUsed=false,pierce=pool.pierce;if(target.icSymbols&&pool.c>0){pool.c--;pool.n++;icUsed=true;}if(target.pierceDown&&pierce>0){pierce--;psUsed=true;}
const att={n:pool.n,c:pool.c},dice=Math.max(0,3-pierce),free=target.cover&&!m.saturate&&dice>0?1:0;
let defenceRolls=Array.from({length:dice-free},()=>rng.d6());
if(target.defReroll){const f=defenceRolls.filter(r=>r===1||(r!==6&&r<target.save));if(f.length){const cnt={};for(const r of f)cnt[r]=(cnt[r]||0)+1;const v=+Object.entries(cnt).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0][0];defenceRolls=defenceRolls.map(r=>r===v?rng.d6():r);}}
const def=classify(defenceRolls,target.save);def.n+=free;
const r=bestBlock(att,def,weapon.dmg);
return{purityUsed:pool.purityUsed,icUsed,psUsed,attackRolls:pool.rolls,defenceRolls,attack:att,defence:def,damage:r.damage+pool.devastating,devastating:pool.devastating,stun:pool.stun};}
