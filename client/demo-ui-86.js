// Vespid Stingwings: ploys (build 98), added to the engine tables like demo-ui-85 does for XV26.
// Strategy ploys (1 CP): Hardened Exoskeleton (works: in a fight, Normal Dmg 4+ inflicts 1 less on a Vespid that is not the Oversight Drone), Airborne Predators (works: Balanced on shooting and fighting weapons after the operative moved or flew
// in the activation), Sting (partly: Lethal 5+ and Shock on melee weapons; the Hit +1 of the claws is not applied), Aerial Agility (listed as not implemented: it needs a D6 per attack die inside the damage step).
// Firefight ploys (1 CP): Ocelli, Darting Flight, Neutron Overload, Vicious Venom are listed as "not implemented" (they need Vantage terrain bonuses, extra move, or extra damage rolled on a critical hit).
// The two stimulants (Convergence, Aggression) are equipment, not ploys, and are not here.
{
const VP='vespids-stingwing';
const STRAT=['hardened-exoskeleton','aerial-agility','airborne-predators','sting'],FF=['ocelli','darting-flight','neutron-overload','vicious-venom'];
TEAM_GAMBITS[VP]=STRAT.slice();
Object.assign(PLOY_DEFS,{'hardened-exoskeleton':{cost:1},'aerial-agility':{cost:1,todo:true},'airborne-predators':{cost:1},'sting':{cost:1}});
Object.assign(FF_PLOYS,{'ocelli':{cost:1,team:VP,todo:true},'darting-flight':{cost:1,team:VP,todo:true},'neutron-overload':{cost:1,team:VP,todo:true},'vicious-venom':{cost:1,team:VP,todo:true}});
try{const T=TEAMDEFS[VP];if(T){T.strategyPloys=STRAT.slice();T.firefightPloys=FF.slice();}}catch(e){}
const L={cs:{
'ploy.hardened-exoskeleton':'Hardened Exoskeleton','ploy.hardened-exoskeleton.d':'Když se Vespid (ne Oversight Drone) brání nebo bojuje zblizka, normální zranění 4 a víc mu způsobí o 1 méně.',
'ploy.aerial-agility':'Aerial Agility','ploy.aerial-agility.d':'Když na Vespida střelí operativec při counteract/interrupt, nebo po pohybu či nasazení, hází se D6 za každý normální zásah: na 5+ se zranění ignoruje (nejvýš jedna kostka na akci).',
'ploy.airborne-predators':'Airborne Predators','ploy.airborne-predators.d':'Když se Vespid v aktivaci pohnul nebo letel, jeho zbraně mají do konce aktivace Balanced.',
'ploy.sting':'Sting','ploy.sting.d':'Drápy Vespidů mají Hit o 1 lepší a pravidla Lethal 5+ a Shock. Hra zatím přidává jen Lethal 5+ a Shock, lepší Hit ne.',
'ploy.ocelli':'Ocelli','ploy.ocelli.d':'Při Shoot po použití FLY získá Vespid výhody Vantage terénu a pro rozdíl výšky se počítá o 3″ výše.',
'ploy.darting-flight':'Darting Flight','ploy.darting-flight.d':'Při Reposition se Vespid může pohnout o D3″ dál (nebo být nasazen o D3″ dál s FLY), ale po zbytek kola nemůže Shoot ani Fight.',
'ploy.neutron-overload':'Neutron Overload','ploy.neutron-overload.d':'Krit při střelbě neutronovou zbraní po pohybu nebo FLY: pokud je cíl do 4″, způsobí D3 zranění navíc.',
'ploy.vicious-venom':'Vicious Venom','ploy.vicious-venom.d':'Krit při boji Vespida (ne Oversight Drone): D3 zranění navíc.'},
en:{
'ploy.hardened-exoskeleton':'Hardened Exoskeleton','ploy.hardened-exoskeleton.d':'When a Vespid (not the Oversight Drone) is fighting or retaliating, Normal Dmg of 4 or more inflicts 1 less on it.',
'ploy.aerial-agility':'Aerial Agility','ploy.aerial-agility.d':'When a Vespid is shot while counteracting or interrupting, or in an activation where the shooter moved or was set up, roll a D6 for each normal hit: on 5+ ignore that damage (at most one die per Shoot action).',
'ploy.airborne-predators':'Airborne Predators','ploy.airborne-predators.d':'When a Vespid moved or flew during its activation, its weapons have Balanced until the end of the activation.',
'ploy.sting':'Sting','ploy.sting.d':'Vespid claws get Hit better by 1 and the Lethal 5+ and Shock rules. The game adds only Lethal 5+ and Shock so far, not the better Hit.',
'ploy.ocelli':'Ocelli','ploy.ocelli.d':'When shooting after using FLY, the Vespid gets the benefits of Vantage terrain and counts 3″ higher for the height difference.',
'ploy.darting-flight':'Darting Flight','ploy.darting-flight.d':'On Reposition a Vespid can move D3″ further (or be set up D3″ further with FLY), but cannot Shoot or Fight for the rest of the turning point.',
'ploy.neutron-overload':'Neutron Overload','ploy.neutron-overload.d':'A critical hit when shooting with a neutron weapon after moving or FLY: if the target is within 4″, inflict D3 extra damage.',
'ploy.vicious-venom':'Vicious Venom','ploy.vicious-venom.d':'A critical hit when a Vespid (not the Oversight Drone) fights: inflict D3 extra damage.'}};
for(const k of Object.keys(L))LOCA[k]=Object.assign(LOCA[k]||{},L[k]);
const isV=(s,p)=>(s.teams||{})[p]===VP,MOVED=/reposition|dash|fall|charge|fly|repo/i,moved=o=>(o.done||[]).some(d=>MOVED.test(String(d)));
const _fx=plShootFx;
plShootFx=function(s,att,tgt,w){const r=_fx(s,att,tgt,w);
 try{if(isV(s,att.owner)&&plHas(s,att.owner,'airborne-predators')&&moved(att)&&!r.wr.some(x=>x.id==='balanced'))r.wr.push({id:'balanced'});}catch(e){}
 return r;};
const _mf=plMeleeFx;
plMeleeFx=function(s,me,isAtt){const wr=_mf(s,me,isAtt);
 try{if(isV(s,me.owner)){if(plHas(s,me.owner,'airborne-predators')&&moved(me)&&!wr.some(x=>x.id==='balanced'))wr.push({id:'balanced'});
  if(plHas(s,me.owner,'sting')){if(!wr.some(x=>x.id==='lethal'))wr.push({id:'lethal',x:5});if(!wr.some(x=>x.id==='shock'))wr.push({id:'shock'});}}}catch(e){}
 return wr;};
const _pd=plDmg;
plDmg=function(s,att,def,w,idx,melee){let d=_pd(s,att,def,w,idx,melee);
 try{if(melee&&idx===0&&isV(s,def.owner)&&def.typeId!=='oversight-drone'&&plHas(s,def.owner,'hardened-exoskeleton')&&w.dmg[idx]>=4)d=Math.max(0,d-1);}catch(e){}
 return d;};
}
