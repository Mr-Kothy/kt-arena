import{wp,op}from'../lib.js';
const K=['SANCTIFIER','IMPERIUM','ADEPTUS MINISTORUM'];
const HF='range:6 saturate torrent:1 blaze';
export default{id:'sanctifiers',name:'Sanctifiers',ruleset:'kt3',faction:'IMPERIUM',archetypes:['SECURITY','SEEK & DESTROY'],source:'KT3 team rules, errata Feb 2026',
selection:{fixed:['confessor','cherub'],pick:{count:9,from:['conflagrator','death-cult-assassin','drill-abbot','miraculist','missionary','persecutor','preacher','reliquant','salvationist'],unique:true,exceptions:{preacher:4,missionary:2}},
missionaryGroups:[[0,1],[2,3]],missionaryOptions:[['ministorum flamer','brazier of holy fire (melee)'],['ministorum flamer','gun butt','holy relic'],['meltagun','chainsword','holy relic'],['plasma gun','chainsword','brazier of holy fire (melee)']],limits:['brazier option max once per battle']},
factionRules:['blaze','ministorum-sermon'],
strategyPloys:['the-emperor-protects','fervent-brawl','zealous-persecution','rally-the-flock'],
firefightPloys:['rosarius','ardent-eradication','redeemed-through-fire','unwavering-devotion'],
equipment:['sanctification-orbs','purity-seals','ecclesiarchy-texts','imperial-cult-symbols'],
tokens:['blaze','commanding-declamation','burning-hands','orator','holy-light','miracle','purity-seals','imperial-cult-symbols','sanctification-orbs','doused','wreathe-in-fire','imperial-cult-devotion'],
operatives:[
op('confessor','Sanctifier Confessor',2,6,5,10,32,[...K,'LEADER','CONFESSOR'],[wp('Mace of Censure','m',4,3,5,5,'brutal shock')],['commanding-declamation','lead-the-procession']),
op('cherub','Sanctifier Cherub',2,7,5,5,25,[...K,'CHERUB'],[wp('Incentiviser','m',3,5,1,3,'shock')],['cherub','fly'],['incentivise']),
op('death-cult-assassin','Sanctifier Death Cult Assassin',3,6,5,8,25,[...K,'DEATH CULT ASSASSIN'],[wp('Throwing knives','r',4,3,2,5,'range:6 silent'),wp('Ritual blades','m',4,2,4,6)],['bladed-stance'],['trained-assassin']),
op('persecutor','Sanctifier Persecutor',2,6,5,7,25,[...K,'PERSECUTOR'],[wp('Hand flamer','r',4,3,3,3,HF),wp('Eviscerator','m',4,4,5,6,'brutal')],['merciless-castigation','fanatical-retribution']),
op('conflagrator','Sanctifier Conflagrator',2,6,5,7,25,[...K,'CONFLAGRATOR'],[wp('Twin hand flamers (focused)','r',4,2,3,3,'range:6 saturate torrent:2 blaze'),wp('Twin hand flamers (twin torrent)','r',4,2,3,3,'range:6 saturate torrent:0 twin-torrent blaze'),wp('Gun butts','m',4,4,2,3)],['sanctification-rack']),
op('drill-abbot','Sanctifier Drill Abbot',2,6,5,7,25,[...K,'DRILL ABBOT'],[wp('Great hammer','m',4,4,4,4,'brutal shock')],['schola-progenium-disciplinarian','null-skull']),
op('miraculist','Sanctifier Miraculist',2,6,4,7,25,[...K,'MIRACULIST'],[wp('Holy light','r',4,2,4,3,'range:8 devastating:3 limited:1 piercing:1 saturate blaze'),wp('Wreathe in fire','r',4,2,4,4,'blast:1 limited:1 wreathed blaze'),wp('Burning hands','m',1,2,7,8,'brutal limited:1 blaze'),wp('Fists','m',2,5,1,2)],['wreathed','miracle']),
op('missionary','Sanctifier Missionary',2,6,5,8,25,[...K,'MISSIONARY'],[wp('Brazier of holy fire (ranged)','r',4,2,4,4,'range:4 saturate torrent:1 blaze'),wp('Meltagun','r',4,4,6,3,'range:6 devastating:4 piercing:2'),wp('Ministorum flamer','r',4,2,4,4,'range:8 saturate torrent:2 blaze'),wp('Plasma gun (standard)','r',4,4,4,6,'piercing:1'),wp('Plasma gun (supercharge)','r',4,4,5,6,'hot lethal:5 piercing:1'),wp('Brazier of holy fire (melee)','m',4,4,4,4,'shock blaze'),wp('Chainsword','m',4,4,4,5),wp('Gun butt','m',3,4,2,3)],['holy-relic','spread-the-word']),
op('preacher','Sanctifier Preacher',2,6,5,7,25,[...K,'PREACHER'],[wp('Hand flamer','r',4,2,3,3,HF),wp('Chainsword','m',4,4,4,5)],['defend-the-faith']),
op('reliquant','Sanctifier Reliquant',2,6,5,7,25,[...K,'RELIQUANT'],[wp('Hand flamer','r',4,2,3,3,HF),wp('Gun butt','m',3,4,2,3)],['cult-icon','imperial-cult-devotion']),
op('salvationist','Sanctifier Salvationist',2,6,5,7,25,[...K,'MEDIC','SALVATIONIST'],[wp('Soulstave','m',3,5,2,3)],['conversion-field'],['medikit'])]};
