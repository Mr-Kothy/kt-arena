import{wp,op}from'../lib.js';
const K=['XV26 STEALTH BATTLESUIT',"T'AU EMPIRE"];
const BC=[wp('Burst cannon (focused)','r',5,4,3,4,'ceaseless'),wp('Burst cannon (sweeping)','r',4,4,3,4,'ceaseless torrent:1')];
const FB=[wp('Fusion blaster (short range)','r',4,4,6,3,'range:6 devastating:4 piercing:2'),wp('Fusion blaster (long range)','r',4,4,4,5,'range:12 piercing:1')];
const FISTS=wp('Fists','m',3,4,3,4);
const SUIT=['burst cannon','fists'],SUITF=['fusion blaster','fists'];
export default{id:'xv26-stealth-battlesuits',name:'XV26 Stealth Battlesuits',ruleset:'kt3',faction:"T'AU EMPIRE",archetypes:['INFILTRATION','RECON'],source:'KT3 team rules, XV26 Stealth Battlesuits (Warhammer Community)',
selection:{fixed:['shasvre','marker-drone','gun-drone'],pick:{count:4,from:['designator','infiltrator','liberator','lodestar','neutraliser'],exceptions:{infiltrator:4}},
shasvreOptions:[['burst cannon','pulse pistol'],['fusion blaster','pulse pistol']],
designatorOptions:[SUIT,SUITF],infiltratorOptions:[SUIT,SUITF],lodestarOptions:[SUIT,SUITF],neutraliserOptions:[SUIT,SUITF],
liberatorOptions:[['burst cannon','fists','emp bomb','frag grenade','krak grenade'],['fusion blaster','fists','emp bomb','frag grenade','krak grenade']],
weaponLimits:[{id:'fusion',w:'fusion blaster',max:2}]},
factionRules:['markerlight'],strategyPloys:[],firefightPloys:[],equipment:[],tokens:[],
notes:['Stats, weapons and the roster follow the official team rules. Implemented: Markerlight (ranged weapons of the team have Severe against an enemy visible to a living Designator or MV75 Marker Drone). Not implemented: Bonds of Unity, Multitrackers, actions, ploys, equipment, the Ambush marker and the drone restrictions','Heavy (Reposition only) of the EMP bomb is approximated by Heavy'],
operatives:[
op('shasvre',"XV26 Shas'Vre",3,6,3,13,32,[...K,'LEADER',"SHAS'VRE"],[...BC,...FB,wp('Pulse pistol (ranged)','r',4,4,4,5,'range:8'),wp('Pulse pistol (point-blank)','r',3,4,4,5,'accurate:1')]),
op('marker-drone','MV75 Marker Drone',2,6,4,7,28,[...K,'MV75 MARKER','DRONE'],[wp('Ram','m',3,5,2,3)],['markerlight','drone']),
op('gun-drone','MV15 Gun Drone',2,6,4,7,28,[...K,'MV15 GUN','DRONE'],[wp('Twin pulse carbine','r',4,4,4,5,'ceaseless'),wp('Ram','m',3,5,2,3)],['drone']),
op('designator','XV26 Designator',3,6,3,12,32,[...K,'DESIGNATOR'],[...BC,...FB,FISTS],['markerlight']),
op('infiltrator','XV26 Infiltrator',3,6,3,12,32,[...K,'INFILTRATOR'],[...BC,...FB,FISTS]),
op('liberator','XV26 Liberator',3,6,3,12,32,[...K,'LIBERATOR'],[...BC,...FB,wp('EMP bomb','r',5,3,2,2,'range:4 blast:2 devastating:1 heavy lethal:4 limited:1 saturate'),FISTS,wp('Frag grenade','r',4,3,2,4,'range:6 blast:2 saturate'),wp('Krak grenade','r',4,3,4,5,'range:6 piercing:1 saturate')]),
op('lodestar','XV26 Lodestar',3,6,3,12,32,[...K,'LODESTAR'],[...BC,...FB,FISTS]),
op('neutraliser','XV26 Neutraliser',3,6,3,12,32,[...K,'NEUTRALISER'],[...BC,...FB,FISTS])]};
