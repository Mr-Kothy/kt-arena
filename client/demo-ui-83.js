// XV26 Patient Hunters, the fighting half (build 103). Rule: whenever a friendly XV26 is shooting against or FIGHTING against an expended enemy operative, its weapons have Balanced and its ranged weapons have Saturate.
// The shooting half is in demo-ui-85. In a fight the engine asks plMeleeFx(s, me, isAtt) for extra weapon rules; the opponent is the other side of s.fight.
(()=>{
const XV='xv26-stealth-battlesuits';
const _mf=plMeleeFx;
plMeleeFx=function(s,me,isAtt){const wr=_mf(s,me,isAtt);
 try{const f=s.fight;if(f&&(s.teams||{})[me.owner]===XV&&plHas(s,me.owner,'patient-hunters')){const oppId=me.id===f.attackerId?f.defenderId:f.attackerId,opp=s.operatives[oppId];
  if(opp&&opp.ready===false&&!wr.some(x=>x.id==='balanced'))wr.push({id:'balanced'});}}catch(e){}
 return wr;};
})();
