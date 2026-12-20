import{wp,op}from'../lib.js';
const K=['VESPID STINGWING',"T'AU EMPIRE"];
export default{id:'vespids-stingwing',name:'Vespid Stingwings',ruleset:'kt3',faction:"T'AU EMPIRE",archetypes:['SEEK & DESTROY','RECON'],source:'KT3 team rules, Vespid Stingwings (Warhammer Community)',
selection:{fixed:['strain-leader','oversight-drone'],pick:{count:8,from:['longsting','shadestrain','skyblast','swarmguard','warrior'],exceptions:{warrior:8}}},
factionRules:['neutron-weapons'],strategyPloys:[],firefightPloys:[],equipment:[],tokens:[],
notes:['Stats, weapons and the roster follow the official team rules. Implemented: Fly (every operative, as the generic Fly of demo-ui-69, Dash included), Piercing 1 of neutron weapons after the operative moved in the same activation (the rule says until the end of the turning point), the action limits and the lowered APL for marker control of the Oversight Drone. Not implemented: Communion points, the closest-target limit, ploys, equipment and the other special rules named on the datacards','Heavy (Dash only) is approximated by Heavy; Neutron Fragment, Neutron Bombardment and Skytorch are not implemented'],
operatives:[
op('strain-leader','Vespid Strain Leader',2,6,5,10,28,[...K,'STRAIN','LEADER'],[wp('Neutron blaster','r',4,3,3,3,'devastating:2'),wp('Claws','m',3,4,3,4)],['fly','communion-helm']),
op('oversight-drone','Vespid Oversight Drone',2,8,2,5,25,[...K,'OVERSIGHT','DRONE'],[wp('Ram','m',3,5,1,2)],['fly','evasive-drone']),
op('longsting','Vespid Longsting',2,6,5,9,28,[...K,'LONGSTING'],[wp('Neutron rail rifle (standard)','r',4,4,4,4,'devastating:2'),wp('Neutron rail rifle (aimed)','r',4,3,4,4,'devastating:2 heavy lethal:5'),wp('Claws','m',3,4,3,4)],['fly']),
op('shadestrain','Vespid Shadestrain',2,6,3,9,28,[...K,'SHADESTRAIN'],[wp('Neutron sting','r',4,4,3,3,'range:8 devastating:2'),wp('Neutron grenade','r',4,4,3,3,'range:6 blast:2 devastating:2 limited:1 saturate'),wp('Claws','m',3,4,3,4)],['fly','ghost-rig','camouflaged']),
op('skyblast','Vespid Skyblast',2,6,5,9,28,[...K,'SKYBLAST'],[wp('Neutron grenade launcher','r',4,4,3,3,'blast:2 devastating:2'),wp('Claws','m',3,4,3,4)],['fly']),
op('swarmguard','Vespid Swarmguard',2,6,5,9,28,[...K,'SWARMGUARD'],[wp('Flamer (standard)','r',4,2,3,3,'range:8 saturate torrent:2'),wp('Flamer (skytorch)','r',4,2,3,3,'saturate torrent:0'),wp('Claws','m',3,4,3,4)],['fly']),
op('warrior','Vespid Warrior',2,6,5,9,28,[...K,'WARRIOR'],[wp('Neutron blaster','r',4,4,3,3,'devastating:2'),wp('Claws','m',3,4,3,4)],['fly','warrior-instincts'])]};
