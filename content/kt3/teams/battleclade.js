import{wp,op}from'../lib.js';
const K=['BATTLECLADE','IMPERIUM','ADEPTUS MECHANICUS'];
export default{id:'battleclade',name:'Battleclade',ruleset:'kt3',faction:'IMPERIUM',archetypes:['INFILTRATION','RECON'],source:'KT3 team rules, Battleclade (Warhammer Community, 2025-2026)',
selection:{fixed:['technoarcheologist','servitor-underseer'],pick:{count:8,from:['auto-proxy','breacher','combat','gun','technomedic'],exceptions:{combat:8}},
combatOptions:[['servo-claw','incendine igniter'],['servo-claw','meltagun'],['servo-claw','phosphor blaster']],
gunOptions:[['heavy arc rifle','augmetic claw'],['heavy bolter','augmetic claw']],
weaponLimits:[{id:'meltagun',w:'meltagun',max:1},{id:'igniter',w:'incendine igniter',max:3}]},
factionRules:['noospheric-network'],
strategyPloys:[],firefightPloys:[],
ployList:{strategy:['noospheric-possession','duty-of-reclamation','incantation-of-the-iron-soul','prioritised-acquisition'],firefight:['system-exorcism','remote-access','auto-ferric-supplication','servile-surrogacy']},
equipment:['covert-guises','electromantic-capacitors','concealed-apparatus','neurocyclic-reserve-cells'],
tokens:['omniscanner','prioritised-acquisition','gaze-of-the-omnissiah','mechanosuture-array','network-counteract','breach'],
notes:['Weapon rules, stats and options follow the official team rules; special rules, actions, ploys and equipment are listed but not yet implemented in the engine','Heavy (Dash only) is approximated by Heavy'],
operatives:[
op('technoarcheologist','Battleclade Technoarcheologist',3,6,3,9,32,[...K,'TECH-PRIEST','LEADER','TECHNOARCHEOLOGIST'],[wp('Eradication pistol','r',4,3,4,2,'range:8 devastating:3 lethal:5'),wp('Servo-arc claw','m',4,3,3,4,'severe shock')],['noospheric-network','seeker-of-divine-arcana'],['omniscanner']),
op('servitor-underseer','Battleclade Servitor Underseer',3,6,3,9,32,[...K,'TECH-PRIEST','SERVITOR','SERVITOR UNDERSEER'],[wp('Master-crafted radium pistol','r',4,3,2,4,'range:8 balanced rending'),wp('Dataspikes','m',3,5,2,3)],['noospheric-network'],['datacoronal-accumulator','network-override']),
op('auto-proxy','Battleclade Auto-Proxy Servitor',2,5,4,8,25,[...K,'SERVITOR','AUTO-PROXY'],[wp('Taser goad','m',4,4,3,4,'lethal:5 shock')],['noospheric-network','achillan-eye'],['gaze-of-the-omnissiah']),
op('breacher','Battleclade Breacher Servitor',2,5,4,8,25,[...K,'SERVITOR','BREACHER'],[wp('Lascutter (close range)','r',4,3,4,5,'range:2 lethal:5 piercing:2'),wp('Lascutter (short range)','r',4,3,4,5,'range:6 lethal:5'),wp('Hydraulic pincer & lascutter','m',4,4,4,6,'lethal:5')],['noospheric-network'],['breach']),
op('combat','Battleclade Combat Servitor',2,5,4,8,25,[...K,'SERVITOR','COMBAT'],[wp('Incendine igniter','r',4,2,4,4,'range:6 saturate torrent:1'),wp('Meltagun','r',4,4,6,3,'range:6 devastating:4 piercing:2'),wp('Phosphor blaster','r',4,4,3,4,'blast:1 severe'),wp('Servo-claw','m',3,4,3,4)],['noospheric-network']),
op('gun','Battleclade Gun Servitor',2,5,4,11,32,[...K,'SERVITOR','GUN'],[wp('Heavy arc rifle','r',5,4,4,6,'heavy piercing:1 stun'),wp('Heavy bolter (focused)','r',5,4,4,5,'heavy piercing-crits:1'),wp('Heavy bolter (sweeping)','r',4,4,4,5,'heavy piercing-crits:1 torrent:1'),wp('Augmetic claw','m',3,4,4,5,'brutal')],['noospheric-network']),
op('technomedic','Battleclade Technomedic Servitor',2,5,4,8,25,[...K,'SERVITOR','MEDIC','TECHNOMEDIC'],[wp('Servo-chirurgic claw','m',4,4,3,4,'rending')],['noospheric-network','mechanosuture-array'],['expedient-repair'])]};
