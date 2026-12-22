import{wp,op}from'../lib.js';
const K=['CANOPTEK CIRCLE','NECRON','CANOPTEK'];
export default{id:'canoptek-circle',name:'Canoptek Circle',ruleset:'kt3',faction:'NECRON',archetypes:['RECON','SECURITY'],source:'KT3 team rules, errata Oct 2026',
selection:{fixed:['geomancer','accelerator','reanimator'],counts:{'tomb-crawler':2,warrior:3},tombCrawlerOptions:[['twin gauss reapers','claws'],['transdimensional isolator','claws']],warriorOptions:[['gauss scalpel','claws & tail'],['tesla caster','claws & tail']],limits:['max one transdimensional isolator']},
factionRules:['obelisk-node-matrix'],
strategyPloys:['hypershielding','cryptogravitic-repulsion','transdynamic-amplification','souldrain'],
firefightPloys:['shield-flare','nodal-response','animate-obelisk-nodes','sacrificial-thrall'],
equipment:['matrix-manipulator','nanoscarab-caskets','awakened-obelisk-nodes','phase-shifter'],
tokens:['obelisk-node','matrix-manipulator','phase-shifter','molecular-breach','awakened-obelisk-node','reanimate'],
notes:['Matrix grants Accurate 1 (errata overrides designer commentary saying Accurate 2)','Tomb Crawler wounds 18 (errata)','Tremorglaive (quake) is a ranged weapon (Blast and Seek Light are rules for shooting); the PDF shows no weapon icons, so this is inferred'],
operatives:[
op('geomancer','Canoptek Geomancer',3,6,3,14,50,[...K,'LEADER','CRYPTEK','GEOMANCER'],[wp('Tremorglaive (part matter)','m',4,3,4,5,'piercing:1 piercing-crits:2'),wp('Tremorglaive (quake)','r',5,3,1,2,'blast:2 seek-light stun'),wp('Tremorglaive (sweep)','m',4,4,4,5,'severe shock stun')],['obelisk-node-control'],['geomantic-disturbance','canoptek-control','molecular-breach']),
op('accelerator','Canoptek Macrocyte Accelerator',2,7,4,7,28,[...K,'MACROCYTE','ACCELERATOR'],[wp('Spark','r',4,4,2,3,'range:4 piercing:1'),wp('Claws & spark','m',3,4,3,4,'lethal:5 stun')],[],['overcharge','cranial-overload']),
op('reanimator','Canoptek Macrocyte Reanimator',2,7,4,7,28,[...K,'MACROCYTE','REANIMATOR'],[wp('Atomiser beam','r',4,4,3,4,'range:6 lethal:5'),wp('Claws & tail','m',4,4,3,4)],['reanimate'],['nanoscarab-beam']),
op('warrior','Canoptek Macrocyte Warrior',2,7,4,7,28,[...K,'MACROCYTE','WARRIOR'],[wp('Gauss scalpel','r',4,4,2,3,'piercing:1'),wp('Tesla caster (focused)','r',4,4,2,3),wp('Tesla caster (living lightning)','r',4,4,2,3,'blast:2'),wp('Claws & tail','m',3,4,3,4)],['aggressive-defence','expendable-construct','a-ceaseless-scuttling']),
op('tomb-crawler','Canoptek Tomb Crawler',2,5,3,18,50,[...K,'TOMB CRAWLER'],[wp('Transdimensional isolator','r',5,4,5,6,'dimensional-banishment'),wp('Twin gauss reapers (focused)','r',5,4,4,5,'piercing:1 severe'),wp('Twin gauss reapers (sweeping)','r',4,4,4,5,'piercing:1 severe torrent:1'),wp('Claws','m',4,4,4,4)],['weapon-sentinel','steadfast'])]};
